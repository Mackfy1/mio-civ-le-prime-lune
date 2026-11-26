#!/usr/bin/env python3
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
  for marker,dependency in m.get('embedded_sources',{}).get(name,{}).items():
   dep=(ROOT/dependency).resolve()
   if not dep.is_relative_to(ROOT) or not dep.is_file():raise ValueError(dependency)
   token=marker.encode('utf8')
   if data.count(token)!=1:raise ValueError('Marker incorporamento non univoco: '+marker)
   source=dep.read_bytes()
   classic=m.get('embedded_classic_exports',{}).get(marker)
   if classic:
    declaration=('export '+classic).encode('utf8')
    if source.count(declaration)!=1:raise ValueError('Export classico non univoco: '+marker)
    source=source.replace(declaration,classic.encode('utf8'),1)
   if name.startswith('src/atlante/') and b'</script' in source.lower():raise ValueError('Sorgente Atlante non serializzabile: '+dependency)
   data=data.replace(token,source)
  if name.startswith('src/gioco/') and name.endswith(('.jsfrag','.htmlfrag')):
   s=data.decode('utf8')
   if m.get('release_serialization')=='html-safe-unicode':
    data=json.dumps(s,ensure_ascii=False)[1:-1].replace('<',r'\u003c').replace('>',r'\u003e').replace('&',r'\u0026').encode('utf8')
   else:
    data=json.dumps(s,ensure_ascii=True)[1:-1].replace('<',r'\u003c').encode('utf8')
  elif name.startswith('src/atlante/') and name.endswith(('.jsfrag','.htmlfrag')):
   data=json.dumps(data.decode('utf8'),ensure_ascii=False)[1:-1].replace('<',r'\u003c').replace('>',r'\u003e').replace('&',r'\u0026').encode('utf8')
  result.append(data)
 return m,b''.join(result)
if __name__=='__main__':
 p=argparse.ArgumentParser()
 p.add_argument('--check',action='store_true');p.add_argument('--strict-baseline',action='store_true');p.add_argument('--strict-release',action='store_true')
 a=p.parse_args()
 m,data=compile_html();sha=hashlib.sha256(data).hexdigest()
 if a.strict_baseline and (sha!=m['official_sha256'] or len(data)!=m['bytes']):raise SystemExit('FAIL: sha baseline')
 if a.strict_release and (sha!=m.get('release_sha256',m['official_sha256']) or len(data)!=m.get('release_bytes',m['bytes'])):raise SystemExit('FAIL: sha release')
 out=ROOT/m['output']
 if a.check:
  if not out.is_file() or out.read_bytes()!=data:raise SystemExit('FAIL: dist incoerente')
 else:
  out.parent.mkdir(parents=True,exist_ok=True);out.write_bytes(data)
 print('PASS',len(m['parts']),len(data),sha)
