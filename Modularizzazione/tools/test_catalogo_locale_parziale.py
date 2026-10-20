#!/usr/bin/env python3
"""Regressione Chromium: un catalogo locale di 18 eventi non nasconde 26 nativi."""
import html
import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
NAME="MioCiv_Atlante_Catalogo_Canonico_CANDIDATO.html"
PRESEED=r"""
{
 const source=JSON.parse(document.getElementById('unifiedCatalogData').textContent);
 const native=source.events.filter(e=>e.mode==='native-presentation').slice(0,17);
 native.find(e=>e.id==='prima-voce').text='TESTO PERSONALIZZATO CONSERVATO';
 const custom=source.events.find(e=>e.id==='laboratorio-fuoco');
 localStorage.setItem('miociv-atlante-catalogo-v529',JSON.stringify({
   schema:source.schema,version:source.version,events:[...native,custom]
 }));
}
"""
TEST=r"""
(function(){
 const items=[...document.querySelectorAll('#catalog44List button[title]')];
 const names=items.map(x=>x.title);
 const unique=new Set(names);
 const label=document.getElementById('catalog44Count').textContent;
 const select=window.AtlasBridge519?.selectFromMap('prima-voce');
 const textfield=[...document.querySelectorAll('#catalog44Editor label')].find(
   x=>x.firstChild?.textContent?.includes('Narrazione personalizzata'))?.querySelector('textarea');
 const storage=JSON.parse(localStorage.getItem('miociv-atlante-catalogo-v529'));
 const check={
  catalog_historical_local_18:storage.events.length===18,
  restored_all_43_natives:names.filter(x=>x.startsWith('origine-')).length===4 &&
   names.filter(x=>x!=='laboratorio-fuoco').length===43,
  registry_preserved:unique.has('laboratorio-fuoco'),
  no_duplicate:unique.size===items.length,
  count_correct:label.startsWith('44 / 44'),
  selection_direct:select===true,
  personal_narrative_preserved:textfield?.value==='TESTO PERSONALIZZATO CONSERVATO'
 };
 const out=document.createElement('pre');out.id='miociv-sparse-probe';
 out.textContent=JSON.stringify(check);document.body.append(out);
})();
"""
def run():
 chrome=next((x for n in ('google-chrome','chromium','chromium-browser') if (x:=shutil.which(n))),None)
 if not chrome: raise RuntimeError('Chromium obbligatorio per la prova locale')
 source=(ROOT/'dist'/NAME).read_text('utf-8')
 marker='const UnifiedCatalogRules44={'
 if source.count(marker)!=1: raise AssertionError('Iniezione fixture non sicura')
 source=source.replace(marker,PRESEED+'\n'+marker,1)
 anchor='</body>'
 if source.count(anchor)!=1: raise AssertionError('Chiusura HTML duplicata')
 source=source.replace(anchor,'<script>'+TEST+'</script>'+anchor,1)
 with tempfile.TemporaryDirectory(prefix='miociv-catalogo-18-') as temp:
  p=Path(temp)/NAME;p.write_text(source,encoding='utf-8')
  cmd=[chrome,'--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage',
       '--disable-background-networking','--no-first-run','--no-default-browser-check',
       '--virtual-time-budget=9000','--dump-dom',p.as_uri()]
  proc=subprocess.run(cmd,stdout=subprocess.PIPE,stderr=subprocess.PIPE,encoding='utf-8',timeout=90)
  if proc.returncode: raise RuntimeError('Chrome exit '+str(proc.returncode))
  m=re.search(r'<pre id="miociv-sparse-probe">([\s\S]*?)</pre>',proc.stdout)
  if not m: raise RuntimeError('Fixture 18 eventi non eseguita: '+proc.stderr[-800:])
  checks=json.loads(html.unescape(m.group(1)))
  for k,v in checks.items():print(('PASS' if v else 'FAIL')+' SPARSE-CATALOG '+k,flush=True)
  if not all(checks.values()):raise AssertionError('catalogo incompleto: '+str(checks))
  print('PASS SPARSE-CATALOG: 18 locali -> 44 senza perdita della narrazione personalizzata',flush=True)
if __name__=='__main__':
 try:run()
 except (RuntimeError,AssertionError,subprocess.TimeoutExpired) as e:
  print('FAIL SPARSE-CATALOG: '+str(e),file=sys.stderr);sys.exit(1)
