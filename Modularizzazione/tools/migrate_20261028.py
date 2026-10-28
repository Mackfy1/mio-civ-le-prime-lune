#!/usr/bin/env python3
from pathlib import Path
import json
root=Path('Modularizzazione')
cfg=json.loads((root/'config/gioco.json').read_text())
modules=[p for section in cfg['sections'] if section['marker']=='__MIOCIV_GAME_JS_1__' for p in section['files']]
html=Path('Candidati/IMPORT_TEMP_GIOCO_20261028.html').read_text()
begin=html.index('/* MIO CIV — PROTOTIPO')
end=html.rfind('</script>')
s=html[begin:end]
def find_anchor(path,src,prev):
 if path.endswith('05-agricoltura.js'):
  k=s.find('/* MIO CIV v0.35 — modAgricoltura.bas',prev)
  if k>=0:return k
 for line in src.splitlines()[:18]:
  line=line.strip()
  if len(line)<18:continue
  anchor=line[:min(len(line),110)]
  k=s.find(anchor,prev)
  if k>=0 and s.find(anchor,k+1)<0:
   return s.rfind('\n',0,k)+1
 return None
positions=[]
for path in modules:
 original=(root/path).read_text()
 p=find_anchor(path,original,positions[-1][1] if positions else 0)
 if p is None:
  print('ANCHOR_MISSING',path,'previous',positions[-1] if positions else 'none')
  raise SystemExit(2)
 positions.append((path,p))
if any(positions[i][1]>=positions[i+1][1] for i in range(len(positions)-1)):
 raise SystemExit('ORDER_ERROR')
print('MAPPED',len(positions),'segments')
for i,(path,p) in enumerate(positions):
 stop=positions[i+1][1] if i+1<len(positions) else len(s)
 content=s[p:stop].rstrip()+'\n'
 old=(root/path).read_text()
 if not content.strip() or len(content)<20:raise SystemExit('EMPTY '+path)
 (root/path).write_text(content)
 if content!=old:print('UPDATED',path,len(old),'->',len(content))
print('MIGRATED')
