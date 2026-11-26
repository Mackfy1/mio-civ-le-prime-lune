"""A10: read methods must preserve the input, including sparse and populated records."""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html
_,html=compile_html()
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    ctx=browser.new_context()
    ctx.route('**/*',lambda r:r.fulfill(body=html,content_type='text/html') if r.request.url=='http://127.0.0.1/audit' else r.abort())
    page=ctx.new_page()
    page.goto('http://127.0.0.1/audit',wait_until='commit')
    page.wait_for_function('()=>{try{return MioCivShell.status().gameReady&&MioCivShell.status().editorReady&&!MioCivOperations.status().busy}catch(e){return false}}')
    g=page.frame(name='gameFrame')
    result=g.evaluate("""()=>{
      const check=(v,m)=>{if(!v)throw Error(m)};
      const state={day:9,regions:{r1:{id:'r1',pop:40,wood:3,clay:1,ecology:{deposits:{sale:{kind:'brine',scoperto:true}}}}},technologyProgress:{},workDirectives:{production:{method:'sole',priority:1}}};
      const r=state.regions.r1,t=TechnologyEngine,e=SaltEvaporationEngine;
      const before=JSON.stringify(state);
      check(!t.known('salatura',state)&&!t.available('prime-abitazioni',state),'false default');
      check(t.read('salatura',state).progress===0&&t.progressive.read('prime-abitazioni',state).paidProgress===0,'default virtuale');
      t.progressive.status('prime-abitazioni',state);t.progressive.noticeReady('prime-abitazioni-rami',state);
      e.main(state);e.busy(state);e.pendingReview(state);e.familiar(state);e.repeated(state);e.trialRequest(r,state);e.productionDemand(r,9,state);e.narrative(r);
      check(JSON.stringify(state)===before,'lettura ha creato registri');
      state.technologyProgress.salatura={knowledge:'known',evidence:3};
      state.technologyProgress['prime-abitazioni']={progress:4,experimentAvailable:true,experimentEnabled:true,progressive:{paidProgress:3,observations:1,milestones:{},contributions:{},totalWork:7}};
      state.technologyProgress['evaporazione-sale']={discovered:true};
      r.saltResearch={trials:[{id:'p',status:'done',reviewed:false,method:'sole',outcome:'useful',startedDay:1}],active:null,queued:null,familiarityDays:5};
      const populated=JSON.stringify(state);
      check(t.known('salatura',state)&&t.read('salatura',state).progress===3,'normalizzazione virtuale preesistente');
      check(t.progressive.read('prime-abitazioni',state).paidProgress===3&&t.progressive.enabled('prime-abitazioni',state)===t.progressive.prerequisites('prime-abitazioni',state),'progressi conservati');
      check(e.unreviewed(r).id==='p'&&e.familiar(state)&&e.productionDemand(r,9,state)===1,'ricerca e produzione lette');
      check(JSON.stringify(state)===populated,'lettura modifica registri acquisiti');
      check(e.review(state,'r1','p').ok&&r.saltResearch.trials[0].reviewed===true,'scrittura esplicita eseguita');
      check(t.unlockExperiment('affumicatura',state)&&state.technologyProgress.affumicatura.experimentAvailable,'inizializzazione operativa conservata');
      return {missing:'PASS',populated:'PASS',explicitWrites:'PASS'};
    }""")
    print(json.dumps(result),flush=True)
    browser.close()
(Path(__file__).resolve().parents[1]/'reports'/'save02c-readers.json').write_text(json.dumps(result,indent=2))
