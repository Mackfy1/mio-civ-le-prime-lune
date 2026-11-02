from pathlib import Path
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
