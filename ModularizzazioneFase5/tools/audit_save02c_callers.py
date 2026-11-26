"""Inventory bridge call sites in canonical sources, without changing runtime."""
import re,json
from pathlib import Path
root=Path(__file__).resolve().parents[1]
pattern=re.compile(r'\b(?:MioCivShell\??\.|MioCivUnifiedGame\??\.)\s*(syncAsync|sync|ingestAsync|ingest|testEventSync|testEvent|prepareEventScenarioSync|prepareEventScenario|applyAsync|apply|flushSnapshotAsync|flushSnapshot|tickAsync|tick)\s*\(')
rows=[]
for p in sorted((root/'src').rglob('*')):
    if not p.is_file():continue
    for i,line in enumerate(p.read_text(encoding='utf-8').splitlines(),1):
        for m in pattern.finditer(line):
            rows.append({'file':str(p.relative_to(root)),'line':i,'method':m.group(1),'text':line.strip()})
out=root/'reports'/'save02c-callers.json'
out.write_text(json.dumps(rows,ensure_ascii=False,indent=2))
for r in rows:print(json.dumps(r,ensure_ascii=False))
print('Call sites:',len(rows))
assert rows,'No bridge call sites found'
