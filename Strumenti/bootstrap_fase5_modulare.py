#!/usr/bin/env python3
"""Bootstrap reversibile da HTML ufficiale: scrive soltanto ModularizzazioneFase5/."""
from pathlib import Path
import json,re,hashlib
root=Path(__file__).resolve().parents[2]
target=root/'ModularizzazioneFase5'
source=root/'Gioco/MioCiv_Le_Prime_Lune_Fase5_DEFINITIVO_2026-11-02.html'
expected='c02e340d3ea946af86a7eba1469ac559b8d417f656458b4339811fb9d86e07ee'
raw=source.read_bytes()
assert len(raw)==3072645 and hashlib.sha256(raw).hexdigest()==expected
if (target/'manifest.json').exists():raise SystemExit('FAIL: sorgenti presenti, bootstrap vietato')
s=raw.decode('utf8');parts=[];files={}
def add(name,content):
 if name in files:raise ValueError(name)
 files[name]=content.encode('utf8') if isinstance(content,str) else content
 parts.append(name)
pattern=re.compile(r'<style\\b[^>]*>[\\s\\S]*?</style>|<script\\b[^>]*>[\\s\\S]*?</script>',re.I)
last=0
for number,m in enumerate(pattern.finditer(s)):
 if m.start()>last:add(f'src/{number:02d}-shell.htmlpart',s[last:m.start()])
 tag=m.group()
 if 'id="gameHtmlTemplate"' in tag or 'id="atlasHtmlTemplate"' in tag:
  domain='gioco' if 'gameHtmlTemplate' in tag else 'atlante'
  pos=tag.index('>')+1
  before=tag[:pos]; payload=tag[pos:-9]
  assert payload.startswith('"') and payload.endswith('"')
  encoded=payload[1:-1]
  markers=[0]+[x.start() for x in re.finditer(r'\\u003c(?:/)?(?:script|style)\\b',encoded,re.I) if x.start()>0]+[len(encoded)]
  segments=[encoded[markers[i]:markers[i+1]] for i in range(len(markers)-1)]
  sub=[]
  for seg in segments:
   while len(seg)>130000:
    cut=seg.rfind(r'\\n',35000,110000)
    if cut<0:break
    cut+=2;sub.append(seg[:cut]);seg=seg[cut:]
   if seg:sub.append(seg)
  expanded=[]
  a,b=(15,23) if domain=='gioco' else (23,26)
  for i,seg in enumerate(sub):
   if a<=i<=b:
    matches=list(re.finditer(r'\\n(?=(?:const|function|class)\\s+[A-Z][A-Za-z0-9_$]*)',seg))
    bounds=[0]+[t.end() for t in matches]+[len(seg)]
    expanded.extend((seg[bounds[j]:bounds[j+1]],True) for j in range(len(bounds)-1))
   else:expanded.append((seg,False))
  assert ''.join(v for v,_ in expanded)==encoded
  add(f'src/{domain}/_prefix.htmlpart',before+'"')
  for i,(v,sem) in enumerate(expanded):
   decoded=json.loads('"'+v+'"')
   if domain=='gioco':back=json.dumps(decoded,ensure_ascii=True)[1:-1].replace('<',r'\\u003c')
   else:back=json.dumps(decoded,ensure_ascii=False)[1:-1].replace('<',r'\\u003c').replace('>',r'\\u003e').replace('&',r'\\u0026')
   if back!=v:raise ValueError(f'Encoding differente: {domain} #{i}')
   if sem:
    found=re.search(r'^(?:const|function|class)\\s+([A-Za-z_$][\\w$]*)',decoded)
    label=re.sub('[^a-z0-9_-]','-',found.group(1).lower() if found else 'runtime')[:40]
    path=f'src/{domain}/runtime/{i:03d}-{label}.jsfrag'
   else:path=f'src/{domain}/{i:03d}-part.'+('jsfrag' if '<script' in decoded or '</script' in decoded else 'htmlfrag')
   add(path,decoded)
  add(f'src/{domain}/_suffix.htmlpart','"</script>')
 else:
  add(f'src/{number:02d}-'+('style' if tag.startswith('<style') else 'script')+'.htmlpart',tag)
 last=m.end()
if last<len(s):add('src/99-shell.htmlpart',s[last:])
def encode(name,data):
 if name.startswith('src/gioco/') and name.endswith(('.htmlfrag','.jsfrag')):
  return json.dumps(data.decode('utf8'),ensure_ascii=True)[1:-1].replace('<',r'\\u003c').encode()
 if name.startswith('src/atlante/') and name.endswith(('.htmlfrag','.jsfrag')):
  return json.dumps(data.decode('utf8'),ensure_ascii=False)[1:-1].replace('<',r'\\u003c').replace('>',r'\\u003e').replace('&',r'\\u0026').encode()
 return data
assert b''.join(encode(k,files[k]) for k in parts)==raw
for key,value in files.items():
 path=target/key;path.parent.mkdir(parents=True,exist_ok=True);path.write_bytes(value)
manifest=dict(schema='miociv-editable-sources/5.0',source_of_truth=str(source.relative_to(root)),official_sha256=expected,bytes=len(raw),output='dist/MioCiv_Fase5_MODULARE_CANDIDATO.html',parts=parts)
(target/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\\n')
(target/'dist').mkdir(exist_ok=True)
(target/manifest['output']).write_bytes(raw)
(target/'README.md').write_text('# Mio Civ Fase 5 — sorgenti modulari candidati\\n\\nBuild offline e identica byte per byte al file ufficiale. Le sezioni JavaScript restano frammenti classici in ordine vincolato, non moduli ESM con API isolate. Non modificare dist a mano.\\n')
build='''#!/usr/bin/env python3
from pathlib import Path
import json,hashlib,argparse
ROOT=Path(__file__).resolve().parents[1]
def compile_html():
 m=json.loads((ROOT/'manifest.json').read_text())
 result=[]
 for name in m['parts']:
  f=(ROOT/name).resolve()
  if not f.is_relative_to(ROOT) or not f.is_file():raise ValueError(name)
  data=f.read_bytes()
  if name.startswith('src/gioco/') and name.endswith(('.jsfrag','.htmlfrag')):
   data=json.dumps(data.decode('utf8'),ensure_ascii=True)[1:-1].replace('<',r'\\u003c').encode('utf8')
  elif name.startswith('src/atlante/') and name.endswith(('.jsfrag','.htmlfrag')):
   data=json.dumps(data.decode('utf8'),ensure_ascii=False)[1:-1].replace('<',r'\\u003c').replace('>',r'\\u003e').replace('&',r'\\u0026').encode('utf8')
  result.append(data)
 return m,b''.join(result)
if __name__=='__main__':
 p=argparse.ArgumentParser()
 p.add_argument('--check',action='store_true');p.add_argument('--strict-baseline',action='store_true')
 a=p.parse_args()
 m,data=compile_html();sha=hashlib.sha256(data).hexdigest()
 if a.strict_baseline and (sha!=m['official_sha256'] or len(data)!=m['bytes']):raise SystemExit('FAIL: sha baseline')
 out=ROOT/m['output']
 if a.check:
  if not out.is_file() or out.read_bytes()!=data:raise SystemExit('FAIL: dist incoerente')
 else:
  out.parent.mkdir(parents=True,exist_ok=True);out.write_bytes(data)
 print('PASS',len(m['parts']),len(data),sha)
'''
(target/'tools').mkdir(exist_ok=True)
(target/'tools/build.py').write_text(build)
(target/'tools/test_integrita.py').write_text("from build import compile_html\\nimport hashlib\\nm,b=compile_html()\\nassert len(b)==m['bytes'] and hashlib.sha256(b).hexdigest()==m['official_sha256']\\nprint('PASS baseline')\\n")
(target/'tools/test_build_pipeline.py').write_text("""from pathlib import Path
import subprocess,tempfile,shutil
root=Path(__file__).resolve().parents[1]
subprocess.run(['python3',str(root/'tools/build.py'),'--strict-baseline','--check'],check=True)
with tempfile.TemporaryDirectory() as td:
 tmp=Path(td)/'mod';shutil.copytree(root,tmp)
 source=next(tmp.glob('src/*script.htmlpart'))
 source.write_bytes(source.read_bytes()+b'/* test-candidata */')
 subprocess.run(['python3',str(tmp/'tools/build.py')],check=True)
 assert b'test-candidata' in (tmp/'dist/MioCiv_Fase5_MODULARE_CANDIDATO.html').read_bytes()
 done=subprocess.run(['python3',str(tmp/'tools/build.py'),'--strict-baseline','--check'],capture_output=True)
 assert done.returncode!=0
print('PASS test modifica minima')
""")
print('PASS bootstrap:',len(parts),'sorgenti, SHA-256',expected)
