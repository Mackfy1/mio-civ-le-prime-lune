#!/usr/bin/env python3
"""Q05.1-E: audit dinamico su candidata FIX-01; fixture sintetiche esplicite.

Non certifica P05 né copertura completa di ogni callback. Le divergenze
osservate sono FINDING, non PASS del comportamento richiesto. Il report
JSON distingue le verifiche di sicurezza dai requisiti ancora da attuare.
"""
import json
import sys
import os
import pathlib
import subprocess
import tempfile
from playwright.sync_api import sync_playwright

from build import compile_html

_, HTML = compile_html()
results, errors = [], []

# Static evidence is independent of the browser and never authorizes a runtime change.
try:
    repo=pathlib.Path(__file__).resolve().parents[2]
    audit_out=pathlib.Path(os.environ.get('RUNNER_TEMP',tempfile.gettempdir()))/'p051e'/'final-inventory.json'
    audit_out.parent.mkdir(parents=True,exist_ok=True)
    subprocess.run(['node','--expose-internals',str(repo/'docs/audit/tools/p051e_final_inventory.cjs'),str(audit_out)],cwd=repo,check=True)
except Exception as exc:
    results.append({'id':'FINAL-STATIC','status':'FINDING','expectedBlocked':False,'evidence':{'inventoryError':str(exc)}})

def record(label, data, expected=True):
    ok = bool(data) if isinstance(data, bool) else bool(data.get('unchanged'))
    if isinstance(data, dict):
        if label == 'E07-atlante-bridge':
            ok = ok and data.get('error') == 'Completa prima la decisione corrente'
        else:
            ok = ok and data.get('error') is None
        if label == 'E08-save-manuale-attuale':
            ok = ok and data.get('returned') is True
        if label in {'E04-direttiva-operativa','E05-eventlab','E18-import-diretto-pendente','E19-import-catena'}:
            ok = ok and data.get('returned') is False
    status = 'PASS' if ok else 'FINDING'
    results.append({'id': label, 'status': status, 'expectedBlocked': expected, 'evidence': data})
    print(status, label, json.dumps(data, ensure_ascii=False), flush=True)

with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True)
    context = browser.new_context()
    page = context.new_page()
    page.set_default_timeout(30000)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('dialog', lambda d: d.accept())
    page.route('**/*', lambda r: r.fulfill(body=HTML, content_type='text/html') if r.request.url == 'http://127.0.0.1/p051e' else r.abort())
    def idle():
        page.wait_for_function('window.MioCivShell?.status().gameReady && MioCivShell.status().editorReady && !MioCivOperations.status().busy')
    page.goto('http://127.0.0.1/p051e', wait_until='commit')
    idle()
    g = page.frame(name='gameFrame')
    g.evaluate("""async()=>{
      window.auditCatalog=MioCivUnifiedGame.currentProject();
      pause();S=baseState('excel');S.speed=0;S.origin.seen=true;
      S.unifiedCatalog=structuredClone(auditCatalog.events);S.technologyCatalog=structuredClone(auditCatalog.technologies);
      mainMenuHide();ui.modal=null;ui.reportOpen=false;ui.pendingConsultation=false;ui.decisionChainActive=false;PauseCoordinator.cancelResume();
      closeModal();if(!await saveAsync(true))throw Error('baseline save');
      window.auditBase=structuredClone(S);
      window.auditFixture=async()=>{
        pause();S=structuredClone(auditBase);S.speed=0;ui.modal=null;ui.reportOpen=false;ui.pendingConsultation=false;ui.decisionChainActive=false;PauseCoordinator.cancelResume();
        const e=structuredClone(auditCatalog.events.events.find(x=>x.id==='cucitura-pelli-primo-tentativo'));
        e.id='ui01-p051e-fixture';e.title='Decisione di collaudo';e.delivery='decision';e.deferrable=false;delete e.projectCategory;
        e.conditions=[{op:'state.check',param:'tempo.alba',compare:'gte',target:'global',value:1,context:''}];
        e.activation={mode:'once',chance:100,cooldownDays:0,maxOccurrences:1,cooldownFrom:'resolved'};
        e.choices=[{id:'consume',label:'Usare legna',description:'Costo controllato',actions:[{op:'stock.wood.delta',target:'main',value:-1}]}];
        S.unifiedCatalog.events[0]=e;S.regions.r1.wood=20;S.eventLab={enabled:true,ledger:{},deferred:[]};
        S.eventLab.ledger[e.id]=EventSchedule59.pending(null,'p051e:1',S.day);
        S.pending={kind:'registry-lab',eventId:e.id,ledgerId:e.id,occurrenceKey:'p051e:1'};
        if(!await saveAsync(true))throw Error('fixture save');modalEvent();renderRight();closeModal();
      };
      await auditFixture();
      window.auditProbe=async(source)=>{
        const before=JSON.stringify(S),raw=SaveManager.readRaw(),rng=Math.random;
        let calls=0,value=null,error=null;
        Math.random=()=>{calls++;return rng();};
        try{value=await source();}catch(e){error=String(e.message||e);}
        finally{Math.random=rng;}
        return {unchanged:JSON.stringify(S)===before&&SaveManager.readRaw()===raw&&calls===0,
          liveSame:JSON.stringify(S)===before,rawSame:SaveManager.readRaw()===raw,rngCalls:calls,
          pending:S.pending?.occurrenceKey||null,day:S.day,wood:S.regions.r1.wood,
          returned:value===undefined?null:value,error};
      };
    }""")
    cases = [
      ('E01-letture', "async()=>{showInfo('food');closeModal();showInfo('population');closeModal();CommunitySignals.current();return true;}"),
      ('E02-tempo-manuale-rapido-bridge', "async()=>{setSpeed(5);await advanceAsync(7);await MioCivUnifiedGame.tickAsync();return true;}"),
      ('E03-tutorial', "async()=>{await WorkTutorial.observeAsync();return true;}"),
      ('E04-direttiva-operativa', "async()=>{let entered=false;const r=await MioCivOrdinaryCommands.run('audit-reject',()=>{entered=true;return(function*(){S.regions.r1.wood+=100;return yield* ordinarySaveFlow(true);})();});if(entered||r!==false)throw Error('generator entered');return r;}"),
      ('E05-eventlab', "async()=>await EventLab.enableAsync()"),
      ('E06-prove-sospese', "async()=>{await SuspendedTrials.resumeAsync(0);await SuspendedTrials.abandonAsync(0);return true;}"),
      ('E07-atlante-bridge', "async()=>await MioCivUnifiedGame.applyAsync(structuredClone(auditCatalog))"),
      ('E08-save-manuale-attuale', "async()=>await saveAsync(false)"),
    ]
    for label, fn in cases:
        g.evaluate('auditFixture()')
        data = g.evaluate('auditProbe('+fn+')')
        record(label, data)
    # Exercise actual delegated DOM event paths, including stale controls.
    # A fixture control is explicitly not a statement that it is visible to the player.
    for label, attrs in [
        ('E09-click-politica', {'data-policy':'tutto'}),
        ('E10-click-riserva', {'data-stock-open':'r1'}),
        ('E11-click-impostazioni', {'data-setting':'technical'}),
        ('E12-click-direttiva-locale', {'data-action':'set-local'}),
        ('E13-change-priorita', {'data-p':'caccia'}),
        ('E14-click-tutorial', {'data-work-tutorial':'observe'}),
    ]:
        g.evaluate('auditFixture()')
        data = g.evaluate("""attrs=>auditProbe(async()=>{
          ui.selected='r1';const change=Object.hasOwn(attrs,'data-p');
          const el=document.createElement(change?'select':'button');
          for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
          if(change){el.innerHTML='<option value="4">4</option>';el.value='4';}
          document.body.append(el);
          try{el.dispatchEvent(new Event(change?'change':'click',{bubbles:true}));await new Promise(r=>setTimeout(r,100));
            const deadline=performance.now()+15000;while(Operations.status().busy){if(performance.now()>deadline)throw Error('busy timeout');await new Promise(r=>setTimeout(r,25));}
          }finally{el.remove();}
          return true;
        })""", attrs)
        record(label, data)
    # Actual file callback begins before the mandatory event, finishes after it.
    # The promise is held only in this test fixture, never in the game runtime.
    g.evaluate("""async()=>{
      S=structuredClone(auditBase);S.speed=0;ui.modal=null;ui.pendingConsultation=false;
      if(!await saveAsync(true))throw Error('pre-import save');
      const incoming=structuredClone(S);incoming.regions.r1.wood=77;
      window.auditIncoming=JSON.stringify(incoming);
      window.auditImportPromise=$('importFile').onchange({target:{value:'',files:[{text:()=>new Promise(r=>window.auditReleaseFile=r)}]}});
      await auditFixture();
    }""")
    race = g.evaluate("""()=>auditProbe(async()=>{auditReleaseFile(auditIncoming);await auditImportPromise;return true;})""")
    record('E15-import-lettura-iniziata-prima-del-pending', race)
    # Direct entry and stale callbacks must enforce the same authorization.
    g.evaluate('auditFixture()')
    record('E18-import-diretto-pendente', g.evaluate("()=>auditProbe(()=>GameInitialization.importGame(structuredClone(auditBase)))"))
    g.evaluate("""async()=>{
      S=structuredClone(auditBase);S.speed=0;ui.modal=null;ui.pendingConsultation=false;
      ui.decisionChainActive=false;if(!await saveAsync(true))throw Error('chain fixture');
      ui.decisionChainActive=true;
    }""")
    record('E19-import-catena', g.evaluate("()=>auditProbe(()=>GameInitialization.importGame(structuredClone(auditBase)))"))
    g.evaluate('ui.decisionChainActive=false')
    g.evaluate('auditFixture()')
    record('E20-callback-pendente-prima-lettura', g.evaluate("""()=>auditProbe(async()=>{
      let read=false;const target={value:'fixture',files:[{text:async()=>{read=true;return JSON.stringify(auditBase);}}]};
      await $('importFile').onchange({target});
      if(read||target.value!=='')throw Error('blocked callback read file or failed reset');
      return true;
    })"""))
    # Incoming pending is allowed when the current game is not blocked.
    g.evaluate("""async()=>{
      window.auditIncomingPending=structuredClone(S);
      S=structuredClone(auditBase);S.speed=0;ui.modal=null;ui.pendingConsultation=false;ui.decisionChainActive=false;
      if(!await saveAsync(true))throw Error('positive fixture save');
    }""")
    record('E21-import-file-con-pendente', g.evaluate("""async()=>{
      const ok=await GameInitialization.importGame(structuredClone(auditIncomingPending));
      const raw=JSON.parse(SaveManager.readRaw());
      return ok===true&&S.pending?.occurrenceKey==='p051e:1'&&raw.pending?.occurrenceKey==='p051e:1'&&S.regions.r1.wood===20&&S.speed===0;
    }"""), False)
    g.evaluate("""async()=>{
      S=structuredClone(auditBase);S.speed=0;ui.modal=null;ui.pendingConsultation=false;ui.decisionChainActive=false;
      if(!await saveAsync(true))throw Error('normal fixture save');
    }""")
    record('E22-import-ordinario', g.evaluate("""async()=>{
      const incoming=structuredClone(S);incoming.regions.r1.wood=77;
      const target={value:'fixture',files:[new File([JSON.stringify(incoming)],'normal.json')]};
      await $('importFile').onchange({target});
      return !S.pending&&S.regions.r1.wood===77&&JSON.parse(SaveManager.readRaw()).regions.r1.wood===77&&target.value==='';
    }"""), False)

    # FINAL-AUDIT-01: residual paths, each fixture explicitly labelled.
    # A probe checks the actual IndexedDB export as well as RAM/cached raw.
    g.evaluate("""()=>{
      window.finalProbe=async(source,allowRandom=false)=>{
        const before=await SaveManager.exportPersistedAsync();
        const result=await auditProbe(source);
        const after=await SaveManager.exportPersistedAsync();
        result.authoritativeSame=before===after;
        result.unchanged=result.liveSame&&result.rawSame&&result.authoritativeSame&&(allowRandom||result.rngCalls===0);
        return result;
      };
      window.finalClick=async(attrs)=>{
        const el=document.createElement('button');
        for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
        document.body.append(el);
        try{
          el.dispatchEvent(new Event('click',{bubbles:true}));
          await new Promise(r=>setTimeout(r,120));
          const deadline=performance.now()+10000;
          while(Operations.status().busy){if(performance.now()>deadline)throw Error('delegate busy timeout');await new Promise(r=>setTimeout(r,25));}
        }finally{el.remove();}
      };
      window.finalTrial=async(blocked=false,chain=false)=>{
        await auditFixture();
        const e=S.unifiedCatalog.events.find(x=>x.id===S.pending.eventId);
        e.deferrable=true;
        if(!await saveAsync(true))throw Error('deferrable fixture not persisted');
        const ok=await SuspendedTrials.suspendAsync(0);
        if(ok!==true||S.pending||S.suspendedTrials?.length!==1)throw Error('real suspension failed');
        const row=S.suspendedTrials[0],l=S.eventLab.ledger[row.ledgerId];
        if(row.choiceId!=='consume'||row.occurrenceKey!=='p051e:1'||l?.status!=='pending'||l.key!==row.occurrenceKey||S.regions.r1.wood!==20)throw Error('invalid suspended row');
        window.parent.MioCivPortableV4.checkGame(S);
        const raw=JSON.parse(await SaveManager.exportPersistedAsync());
        if(JSON.stringify(raw.suspendedTrials)!==JSON.stringify(S.suspendedTrials)||raw.pending)throw Error('suspended row not authoritative');
        if(blocked){
          const blocker=structuredClone(e);blocker.id='ui01-p051e-blocker';blocker.deferrable=false;
          S.unifiedCatalog.events.push(blocker);
          S.eventLab.ledger[blocker.id]=EventSchedule59.pending(null,'p051e:blocker',S.day);
          S.pending={kind:'registry-lab',eventId:blocker.id,ledgerId:blocker.id,occurrenceKey:'p051e:blocker'};
          window.parent.MioCivPortableV4.checkGame(S);
          if(!await saveAsync(true))throw Error('second mandatory fixture not persisted');
          modalEvent();closeModal();
        }
        if(chain)ui.decisionChainActive=true;
        return true;
      };
      window.finalChain=async()=>{
        pause();S=structuredClone(auditBase);S.speed=0;ui.modal=null;ui.reportOpen=false;ui.pendingConsultation=false;ui.decisionChainActive=false;PauseCoordinator.cancelResume();
        if(!await saveAsync(true))throw Error('chain fixture not persisted');
        ui.decisionChainActive=true;
        return true;
      };
    }""")
    def final_result(label, ok, evidence, blocked=True):
        status='PASS' if ok else 'FINDING'
        results.append({'id':label,'status':status,'expectedBlocked':blocked,'evidence':evidence})
        print(status,label,json.dumps(evidence,ensure_ascii=False),flush=True)

    def final_case(label, prepare, expression, verify=None, blocked=True):
        try:
            g.evaluate(prepare)
            data=g.evaluate(expression)
            ok=verify(data) if verify else (bool(data.get('unchanged')) and data.get('error') is None if isinstance(data,dict) else data is True)
            final_result(label,ok,data,blocked)
        except Exception as exc:
            final_result(label,False,{'fixtureOrProbeError':str(exc)[:1800]},blocked)
        finally:
            # The flag is a test-only fixture when no decision is active.
            g.evaluate('ui.decisionChainActive=false')

    final_case('F01-valid-suspension-persisted','auditFixture()','finalTrial()',blocked=False)
    final_case('F02-valid-resume-blocked-by-other-pending','finalTrial(true)','finalProbe(()=>SuspendedTrials.resumeAsync(0))',lambda d:d['unchanged'] and d['returned'] is False and d['error'] is None)
    final_case('F03-valid-abandon-blocked-by-other-pending','finalTrial(true)','finalProbe(()=>SuspendedTrials.abandonAsync(0))',lambda d:d['unchanged'] and d['returned'] is False and d['error'] is None)
    final_case('F04-stale-delegated-resume','finalTrial(true)',"""finalProbe(async()=>{await finalClick({'data-trial-resume':'0'});return true;})""")
    final_case('F05-stale-delegated-abandon','finalTrial(true)',"""finalProbe(async()=>{await finalClick({'data-trial-abandon':'0'});return true;})""")
    final_case('F06-authorized-resume-one-effect','finalTrial()',"""async()=>{
      const ok=await SuspendedTrials.resumeAsync(0),raw=JSON.parse(await SaveManager.exportPersistedAsync()),l=raw.eventLab.ledger['ui01-p051e-fixture'];
      const data={returned:ok,pending:raw.pending,rows:raw.suspendedTrials?.length,wood:raw.regions.r1.wood,ledger:l?.status,history:l?.history?.length,liveWood:S.regions.r1.wood};
      data.ok=ok===true&&!raw.pending&&data.rows===0&&data.wood===19&&data.liveWood===19&&data.ledger==='done'&&data.history===1;return data;
    }""",lambda d:d['ok'],False)
    final_case('F07-authorized-abandon-no-effect','finalTrial()',"""async()=>{
      const ok=await SuspendedTrials.abandonAsync(0),raw=JSON.parse(await SaveManager.exportPersistedAsync()),l=raw.eventLab.ledger['ui01-p051e-fixture'];
      const data={returned:ok,pending:raw.pending,rows:raw.suspendedTrials?.length,wood:raw.regions.r1.wood,ledger:l?.status,history:l?.history?.length,delivery:l?.history?.at(-1)?.delivery};
      data.ok=ok===true&&!raw.pending&&data.rows===0&&data.wood===20&&S.regions.r1.wood===20&&data.ledger==='done'&&data.history===1;return data;
    }""",lambda d:d['ok'],False)
    final_case('F08-new-world-direct-pending','auditFixture()','finalProbe(()=>GameInitialization.confirmNewWorld())',lambda d:d['unchanged'] and d['returned'] is False and d['error'] is None)
    final_case('F09-stale-reset-and-confirm','auditFixture()',"""finalProbe(async()=>{await finalClick({id:'resetBtn'});await finalClick({id:'confirmNewWorld'});return true;})""")
    final_case('F10-new-world-chain-flag','finalChain()','finalProbe(()=>GameInitialization.confirmNewWorld())',lambda d:d['unchanged'] and d['returned'] is False and d['error'] is None)
    final_case('F11-legacy-import-callbacks-before-read','auditFixture()',"""finalProbe(async()=>{
      const observations=[];
      for(const id of ['unifiedCatalogFile44','eventLabFile','unifiedEventsFile','stableTextFile','nativeTextFile','eventPackFile']){
        let read=false;const target={value:'fixture',files:[{size:2,name:'audit.json',text:async()=>{read=true;return '{}';}}]};
        await $(id).onchange({target});observations.push({id,read,reset:target.value===''});
      }
      return observations;
    })""",lambda d:d['unchanged'] and d['error'] is None and len(d['returned'] or [])==6 and all(not x['read'] and x['reset'] for x in d['returned']))
    final_case('F12-shell-sync-pending','auditFixture()',"""finalProbe(()=>window.parent.MioCivShell.syncAsync(true))""",lambda d:d['unchanged'] and d['returned'] is False and d['error'] is None)
    final_case('F13-shell-sync-protects-suspended-id','finalTrial()',"""finalProbe(()=>window.parent.MioCivShell.syncAsync(true))""",lambda d:d['unchanged'] and d['returned'] is False and d['error'] is None)
    final_case('F14-dev-chain-direct-pending','auditFixture()',"""finalProbe(async()=>{
      const a=await MioCivEventTestV5.advanceChainAsync(),b=await MioCivEventTestV5.openChainDecisionAsync();
      return {advance:a,open:b};
    })""",lambda d:d['unchanged'] and d['error'] is None and d['returned']['advance']['ok'] is False and d['returned']['open']['ok'] is False)
    final_case('F15-dev-stale-mutating-controls',"""async()=>{await auditFixture();S.devMode=true;if(!await saveAsync(true))throw Error('DEV fixture save');}""","""finalProbe(async()=>{
      for(const attrs of [{id:'devApplyResource'},{id:'devAuthorizeSowing'},{id:'devSow'},{id:'devSaveSkills'},{id:'devAddSeeds'},{'data-dev-tech':'semina-intenzionale'},{'data-dev-botany':'fixture'},{id:'devAdvanceChain'},{id:'devOpenChainDecision'}])await finalClick(attrs);
      return true;
    })""")
    final_case('F16-dev-isolated-sandbox-pending','auditFixture()',"""finalProbe(async()=>{
      const result=await window.parent.MioCivShell.testEvent('ui01-p051e-fixture','guided');
      return {id:result.id,supported:result.supported,activated:result.activated,isolation:result.isolation,choices:result.choices?.length};
    },true)""",lambda d:d['unchanged'] and d['error'] is None and d['returned']['id']=='ui01-p051e-fixture' and d['returned']['supported'] is True,False)
    final_case('F17-chain-flag-time-and-dev','finalChain()',"""finalProbe(async()=>{
      const speed=setSpeed(5),advance=await advanceAsync(7),a=await MioCivEventTestV5.advanceChainAsync(),b=await MioCivEventTestV5.openChainDecisionAsync();
      return {speed:speed??null,advance:advance??null,devAdvance:a,devOpen:b};
    })""",lambda d:d['unchanged'] and d['error'] is None and d['returned']['devAdvance']['ok'] is False and d['returned']['devOpen']['ok'] is False)
    # A deliberately held real Operations lease, not an idle-chain reachability claim.
    final_case('F18-chain-held-lease-rejects-foreign-calls','finalChain()',"""async()=>{
      const before=await SaveManager.exportPersistedAsync();
      let release,entered=false;const barrier=new Promise(r=>release=r);
      const held=Operations.async('audit-chain-held',async owner=>{Operations.assertOwner(owner);entered=true;await barrier;return true;});
      if(!entered||!Operations.status().busy){release();await held;throw Error('lease fixture not acquired');}
      let data;
      try{data=await auditProbe(async()=>{
        let generatorEntered=false;
        const ordinary=await OrdinaryCommands.run('audit-foreign-command',()=>{generatorEntered=true;return(function*(){return true;})();});
        const dev=await MioCivEventTestV5.advanceChainAsync();
        const sync=await window.parent.MioCivShell.syncAsync(true);
        const newWorld=await GameInitialization.confirmNewWorld();
        return {ordinary,dev,sync,newWorld,generatorEntered,stillHeld:Operations.status().operation==='audit-chain-held'};
      });}finally{release();await held;}
      data.authoritativeSame=before===await SaveManager.exportPersistedAsync();
      data.unchanged=data.unchanged&&data.authoritativeSame&&!Operations.status().busy;
      return data;
    }""",lambda d:d['unchanged'] and d['error'] is None and d['returned']['ordinary'] is False and d['returned']['dev']['busy'] is True and d['returned']['sync'] is False and d['returned']['newWorld'] is False and not d['returned']['generatorEntered'] and d['returned']['stillHeld'])
    # The next probes deliberately stage chain=true, pending=null, lease idle.
    # A mutation is an authorization gap in this synthetic boundary, not proof
    # that the UI naturally exposes the exact intermediate state.
    final_case('F19-synthetic-idle-chain-suspended-resume','finalTrial(false,true)','finalProbe(()=>SuspendedTrials.resumeAsync(0))',lambda d:d['unchanged'] and d['returned'] is False and d['error'] is None)
    final_case('F20-synthetic-idle-chain-suspended-abandon','finalTrial(false,true)','finalProbe(()=>SuspendedTrials.abandonAsync(0))',lambda d:d['unchanged'] and d['returned'] is False and d['error'] is None)
    final_case('F21-synthetic-idle-chain-atlas-bridge','finalChain()',"""finalProbe(async()=>{
      const pack=structuredClone(auditCatalog);pack.events.events[0].title+=' · audit fixture';
      return MioCivUnifiedGame.applyAsync(pack);
    })""",lambda d:d['unchanged'] and (d['returned'] is False or bool(d['error'])))
    final_case('F22-synthetic-idle-chain-time-bridge','finalChain()','finalProbe(()=>MioCivUnifiedGame.tickAsync())',lambda d:d['unchanged'] and d['returned'] is False and d['error'] is None)

    # Verify a valid mandatory occurrence still commits exactly once and reloads.
    g.evaluate('auditFixture()')
    g.evaluate('PauseCoordinator.reopen()')
    g.locator('[data-choice="0"]').click()
    idle()
    record('E16-scelta-canonica-una-volta', g.evaluate("!S.pending&&S.regions.r1.wood===19&&JSON.parse(SaveManager.readRaw()).regions.r1.wood===19"), False)
    page.reload(wait_until='commit')
    idle()
    g=page.frame(name='gameFrame')
    record('E17-reload', g.evaluate("!S.pending&&S.regions.r1.wood===19&&S.speed===0"), False)
    browser.close()

report={'checks':results,'findings':[x['id'] for x in results if x['status']=='FINDING'],'pageErrors':errors}
print('Q051E_REPORT',json.dumps(report,ensure_ascii=False),flush=True)
# Audit outcome: no finding is suppressed or promoted to PASS.
# E08 is the ratified stable authoritative checkpoint exception; negative cases remain protected.
if report['findings'] or errors:
    sys.exit(1)
