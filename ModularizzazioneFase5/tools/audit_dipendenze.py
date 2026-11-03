#!/usr/bin/env python3
"""Audit strutturale della Fase 5: fonti, ordine, script e accoppiamenti conservativi.
Non prova l'indipendenza dei moduli o il gameplay.
"""
from __future__ import annotations
import collections
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
import sys
sys.path.insert(0, str(ROOT / 'tools'))
from build import compile_html

class Scripts(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=False)
        self.script = None
        self.scripts = []
    def handle_starttag(self, tag, attrs):
        if tag.lower() == 'script':
            self.script = {'attrs':dict(attrs), 'source':''}
    def handle_data(self, data):
        if self.script is not None:
            self.script['source'] += data
    def handle_endtag(self,tag):
        if tag.lower() == 'script' and self.script is not None:
            self.scripts.append(self.script)
            self.script = None

def main():
    manifest, data = compile_html()
    sha = hashlib.sha256(data).hexdigest()
    assert len(data) == manifest.get('release_bytes',manifest['bytes'])
    assert sha == manifest.get('release_sha256',manifest['official_sha256'])
    parts = manifest['parts']
    assert len(set(parts)) == len(parts), 'File duplicati nel manifest'
    assert all((ROOT/p).is_file() for p in parts), 'File di sorgente mancante'
    assert all(p.startswith('src/') and '..' not in Path(p).parts for p in parts)
    assert sum((ROOT/p).stat().st_size for p in parts) >= len(data)//2
    outer = Scripts()
    outer.feed(data.decode('utf-8'))
    scripts = []
    embedded = []
    for i,s in enumerate(outer.scripts):
        typ = (s['attrs'].get('type') or '').lower()
        sid = s['attrs'].get('id','')
        if sid in ('gameHtmlTemplate','atlasHtmlTemplate'):
            try: decoded = json.loads(s['source'])
            except json.JSONDecodeError as exc:
                raise AssertionError('Template '+sid+' non decodificabile') from exc
            p = Scripts()
            p.feed(decoded)
            embedded.append({'id':sid,'bytes':len(decoded.encode()),'script_count':len(p.scripts)})
            scripts += [(sid+'_'+str(j),z['source']) for j,z in enumerate(p.scripts) if (z['attrs'].get('type') or '').lower() not in ('application/json','application/ld+json','text/plain')]
        elif typ not in ('application/json','application/ld+json','text/plain'):
            scripts.append(('shell_'+str(i),s['source']))
    checked = 0
    with tempfile.TemporaryDirectory() as tmp:
        for name,source in scripts:
            if not source.strip():
                continue
            f=Path(tmp)/(name+'.js')
            f.write_text(source,encoding='utf-8')
            outcome=subprocess.run(['node','--check',str(f)],capture_output=True,text=True)
            if outcome.returncode:
                raise AssertionError('Sintassi JS '+name+': '+outcome.stderr[-1800:])
            checked+=1
    # Mappa prudente: assegnazioni globali nominali e riferimenti testuali.
    # Il rilevamento per regex non risolve scope, IIFE, accessi dinamici o proprietà.
    modules = []
    for index,path in enumerate(parts):
        if not path.endswith('.jsfrag'): continue
        txt=(ROOT/path).read_text(encoding='utf-8')
        declares=set(re.findall(r'\b(?:class|function|const|let|var)\s+([A-Za-z_$][\w$]*)',txt))
        if not declares:continue
        modules.append((index,path,declares,txt))
    defs=collections.defaultdict(list)
    for idx,p,declared,src in modules:
        for name in declared:defs[name].append(p)
    unique={k:v[0] for k,v in defs.items() if len(v)==1 and len(k)>4}
    deps=collections.Counter()
    examples=[]
    for idx,p,declared,src in modules:
        # Un passaggio lessicale per file, non una ricerca regex per ogni simbolo.
        identifiers=set(re.findall(r'(?<![.\w$])([A-Za-z_$][\w$]*)(?![\w$])',src))
        for symbol in identifiers.intersection(unique.keys()):
            origin=unique[symbol]
            if origin==p or symbol in declared:continue
            deps[(p,origin)]+=1
            if len(examples)<30:examples.append({'consumer':p,'provider':origin,'symbol':symbol})
    report={'official_sha256':sha,'html_bytes':len(data),'ordered_parts':len(parts),
            'js_source_fragments':sum(p.endswith('.jsfrag') for p in parts),
            'js_syntax_checked':checked,'embedded_templates':embedded,
            'estimated_cross_file_relations':len(deps),
            'possible_duplicate_declarations':{k:v[:8] for k,v in defs.items() if len(v)>1 and len(v)<8 and k in ('CivEngine','TechnologyEngine','EventAdapter','FoodDistributionEngine','SocialEngine')},
            'dependency_examples':examples,
            'limitations':'Relazioni euristiche: non provano API isolate né completezza. La compilazione deve mantenere l ordine attuale. Non sono test di simulazione, browser interattivo o persistenza.'}
    result=ROOT/'reports'/'audit_dipendenze.json'
    result.parent.mkdir(exist_ok=True)
    result.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\\n',encoding='utf-8')
    print('PASS build SHA',sha,'script validati',checked,'relazioni indicative',len(deps))
    print('REPORT',result.relative_to(ROOT))
if __name__=='__main__':
    main()
