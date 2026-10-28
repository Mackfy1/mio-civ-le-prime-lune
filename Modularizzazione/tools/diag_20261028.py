from pathlib import Path
import subprocess,tempfile,html as h,re,shutil
root=Path('Modularizzazione/dist/MioCiv_Gioco_Modulare_CANDIDATO.html').read_text()
candidate=Path('Candidati/IMPORT_TEMP_GIOCO_20261028.html').read_text()
marker='/* MIO CIV — PROTOTIPO'
def segment(v):
 start=v.index(marker)
 end=v.rfind('</script>')
 return v[start:end]
a=segment(candidate);b=segment(root)
for ii in range(17542,17551):
 print('SOURCE_LINE',ii,repr(root.splitlines()[ii-1][:280]))
print('DIAGNOSTIC candidate JS',len(a),'generated JS',len(b),'equal',a==b)
if a!=b:
 from itertools import zip_longest
 idx=next(i for i,(x,y) in enumerate(zip_longest(a,b)) if x!=y)
 print('FIRST_DIFFERENCE_OFFSET',idx)
 print('candidate',repr(a[max(0,idx-220):idx+400]))
 print('generated',repr(b[max(0,idx-220):idx+400]))
capture="""window.addEventListener('error',e=>{document.body.dataset.bootError=(e.message||'')+' at '+e.filename+':'+e.lineno+':'+e.colno});window.addEventListener('unhandledrejection',e=>{document.body.dataset.bootRejection=String(e.reason)});"""
instrumented=root.replace(marker,capture+'\n'+marker,1)
with tempfile.TemporaryDirectory() as folder:
 p=Path(folder)/'game.html';p.write_text(instrumented)
 chrome=shutil.which('google-chrome') or shutil.which('chromium')
 run=subprocess.run([chrome,'--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--virtual-time-budget=3500','--dump-dom',p.as_uri()],capture_output=True,text=True,timeout=30)
 print('CHROME_EXIT',run.returncode,'DOM_BYTES',len(run.stdout),'STDERR_TAIL',run.stderr[-500:])
 m=re.search('data-boot-error="([^"]+)"',run.stdout)
 print('BOOT_ERROR',h.unescape(m.group(1)) if m else 'none caught')
 m=re.search('data-boot-rejection="([^"]+)"',run.stdout)
 print('BOOT_REJECTION',h.unescape(m.group(1)) if m else 'none caught')
