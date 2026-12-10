#!/usr/bin/env python3
"""Explicit F5 gate closure; no adaptive selection or workflow activation."""
import argparse,hashlib,json,os,shutil,subprocess,time
from pathlib import Path
import yaml
ROOT=Path(__file__).resolve().parents[2]
def sha(path):return hashlib.sha256(path.read_bytes()).hexdigest()
def contract(root=ROOT):
    root=Path(root);d=json.loads((root/'docs/collaudi/f5-gates.json').read_text())
    if d['execution_authorized'] is not False or d['exclusion_authorized'] is not False:raise ValueError('adaptive authorization forbidden')
    for path,expected in d['workflow_sources'].items():
        if sha(root/path)!=expected:raise ValueError('unreviewed gate source: '+path)
    return d

def commands(root=ROOT):
    root=Path(root);d=contract(root)
    ref=json.loads((root/'docs/collaudi/riferimento-cert.json').read_text())
    if (root/ref['workflow']).read_text()!=ref['workflow_source']:raise ValueError('reference workflow drift')
    if hashlib.sha256(json.dumps(ref['steps'],sort_keys=True).encode()).hexdigest()!=d['reference_39_sha256']:raise ValueError('historical 39 command drift')
    result=[{'id':x['id'],'cwd':x['cwd'],'shell':x['shell']} for x in ref['steps']]
    result.append({'id':'gate.infrastructure.differential-configuration','cwd':'.','shell':'python3 docs/collaudi/certifica-differenziale.py --out "$RUNNER_TEMP/test01-differential-config"'})
    path='.github/workflows/collaudo-ui01-p01-2.yml';job=yaml.safe_load((root/path).read_text())['jobs']['p01-2']
    for i,step in enumerate(job['steps']):
        if 'run' not in step:continue
        shell=step['run']
        if step['name']=='Installa Chromium Playwright':
            if shell!='python3 -m pip install playwright==1.56.0\npython3 -m playwright install --with-deps chromium\n':raise ValueError('unreviewed browser setup')
            continue # Already qualified; identity checked by the existing phase binding.
        if 'if' in step:raise ValueError('unreviewed conditional gate')
        if step.get('env'):
            if step['env']!={'EXPECTED_SHA':'${{ inputs.release_sha || github.sha }}'}:raise ValueError('unreviewed gate environment')
            shell='export EXPECTED_SHA="$(git rev-parse HEAD)"\n'+shell
        result.append({'id':'gate.ui01.step_'+str(i),'cwd':step.get('working-directory','.'),'shell':shell})
    for name in ('verifica-build','prova-browser'):
        result.append({'id':'gate.legacy.'+name,'cwd':'.','argv':['python3','docs/collaudi/f5-gates.py','legacy',name]})
    if len(result)!=d['expected_commands']:raise ValueError('gate cardinality drift')
    for row in result:
        if row['id'] in ('fase5.test_territorio_regressioni', 'fase5.test_migrazione01_trasferimenti', 'fase5.test_dev_avanzamento_ordinario_ui', 'fase5.test_dev_ripari_interfaccia', 'fase5.test_ricerca03_naturale'):row['env']={'MIOCIV_TEST_REPORT_DIR':'${RUNNER_TEMP}/reports'}
    return result

def legacy(name):
    contract();head=subprocess.check_output(['git','rev-parse','HEAD'],cwd=ROOT,text=True).strip()
    base=Path(os.environ['RUNNER_TEMP'])/'legacy-gates';base.mkdir(parents=True,exist_ok=True)
    # Separate job working copies preserve the canonical checkout and exact transferred artifacts.
    work=base/name
    if work.exists():raise ValueError('legacy job already attempted; no automatic replay')
    subprocess.run(['git','clone','--shared','--no-checkout',str(ROOT),str(work)],check=True)
    subprocess.run(['git','checkout','--detach',head],cwd=work,check=True)
    binpath=base/('bin-'+name);binpath.mkdir()
    (binpath/'python3').symlink_to('/usr/bin/python3') # Legacy build workflow requires Python 3.12.
    chrome=Path.home()/'.cache/ms-playwright/chromium-1194/chrome-linux/chrome'
    if not chrome.is_file():raise ValueError('qualified Chromium unavailable; no SKIP')
    (binpath/'google-chrome').symlink_to(chrome)
    env={**os.environ,'PATH':str(binpath)+os.pathsep+os.environ['PATH']}
    version=subprocess.check_output([str(binpath/'python3'),'--version'],text=True).strip()
    if not version.startswith('Python 3.12.'):raise ValueError('legacy Python3.12 prerequisite absent')
    transferred=['Modularizzazione/config/gioco.json','Modularizzazione/config/atlante.json','Modularizzazione/dist/MioCiv_Gioco_Modulare_CANDIDATO.html','Modularizzazione/dist/MioCiv_Atlante_Modulare_CANDIDATO.html']
    if name=='prova-browser':
        record=json.loads((base/'artifact.json').read_text())
        if record['head']!=head:raise ValueError('foreign build artifact')
        for path,expected in record['files'].items():
            source=base/'verifica-build'/path
            if sha(source)!=expected:raise ValueError('build artifact drift')
            target=work/path;target.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(source,target)
            if sha(target)!=expected:raise ValueError('artifact transfer mismatch')
    job=yaml.safe_load((ROOT/'.github/workflows/verifica-rilascio-fix42.yml').read_text())['jobs'][name]
    receipts=[]
    try:
        for i,step in enumerate(job['steps']):
            if 'run' not in step:continue
            start=time.monotonic();log=base/(name+'-'+str(i)+'.log')
            with log.open('x') as out:
                done=subprocess.run(['bash','-eo','pipefail','-c',step['run']],cwd=work,env=env,stdout=out,stderr=subprocess.STDOUT)
            row={'head':head,'job':name,'step':i,'name':step['name'],'shell':step['run'],'cwd':'.','exit_code':done.returncode,'seconds':round(time.monotonic()-start,3),'log_sha256':sha(log),'python':version,'chromium_sha256':sha(chrome)}
            receipts.append(row);print('LEGACY_GATE '+json.dumps(row),flush=True)
            if done.returncode:raise RuntimeError('legacy gate failed: '+step['name'])
        if name=='verifica-build':
            (base/'artifact.json').write_text(json.dumps({'head':head,'files':{x:sha(work/x) for x in transferred}},indent=2)+'\n')
    finally:(base/(name+'-receipts.json')).write_text(json.dumps(receipts,indent=2)+'\n')

if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('action',choices=['list','legacy']);parser.add_argument('job',nargs='?',choices=['verifica-build','prova-browser']);a=parser.parse_args()
    if a.action=='list':print(json.dumps(commands(),indent=2))
    elif a.job:legacy(a.job)
    else:parser.error('legacy requires job')
