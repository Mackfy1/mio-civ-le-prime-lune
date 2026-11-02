from pathlib import Path
import subprocess,tempfile,shutil
root=Path(__file__).resolve().parents[1]
subprocess.run(['python3',str(root/'tools/build.py'),'--strict-baseline','--check'],check=True)
with tempfile.TemporaryDirectory() as td:
 tmp=Path(td)/'mod';shutil.copytree(root,tmp)
 source=tmp/'src/gioco/runtime/055-technologyengine.jsfrag'
 original=source.read_bytes()
 anchor=b'const TechnologyEngine={'
 assert original.count(anchor)==1, 'Ancora del motore modificata'
 source.write_bytes(original.replace(anchor,anchor+b'/* test modifica solo sorgente tecnologico */',1))
 subprocess.run(['python3',str(tmp/'tools/build.py')],check=True)
 output=(tmp/'dist/MioCiv_Fase5_MODULARE_CANDIDATO.html').read_bytes()
 assert output!= (root/'dist/MioCiv_Fase5_MODULARE_CANDIDATO.html').read_bytes(), 'Mutazione non propagata'
 assert b'test modifica solo sorgente tecnologico' in output, 'Mutazione del motore non propagata'
 done=subprocess.run(['python3',str(tmp/'tools/build.py'),'--strict-baseline','--check'],capture_output=True)
 assert done.returncode!=0,'Baseline strict deve rifiutare la candidata modificata'
 assert source.read_bytes()!=original
 assert (root/'src/gioco/runtime/055-technologyengine.jsfrag').read_bytes()==original
subprocess.run(['node',str(root/'tools/test_contratti_motori.cjs')],check=True)
print('PASS modifica mirata del TechnologyEngine in copia e regressione contratti')
