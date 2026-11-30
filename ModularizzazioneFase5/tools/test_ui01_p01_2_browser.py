#!/usr/bin/env python3
"""UI-01 P01.2: real compiled shell, read-only surfaces and calendar boundaries.
Synthetic fixtures; does not certify every panel, natural campaigns or the P01 gate.
"""
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
from build import compile_html

_, HTML = compile_html()
checks, errors = [], []

def check(label, result):
    assert result is True, (label, result)
    checks.append(label)
    print('PASS', label, flush=True)

with sync_playwright() as pw:
    browser = pw.chromium.launch(headless=True)
    context = browser.new_context()
    context.route('**/*', lambda r: r.fulfill(body=HTML, content_type='text/html') if r.request.url == 'http://127.0.0.1/ui01' else r.abort())
    page = context.new_page()
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('dialog', lambda d: d.accept())
    page.set_default_timeout(30000)
    def idle():
        page.wait_for_function('window.MioCivShell?.status().gameReady && MioCivShell.status().editorReady && !MioCivOperations.status().busy')
    page.goto('http://127.0.0.1/ui01', wait_until='commit')
    idle()
    game = page.frame(name='gameFrame')
    game.evaluate('window.p01Catalog={events:structuredClone(S.unifiedCatalog),technologies:structuredClone(S.technologyCatalog)}')
    game.evaluate("""async()=>{
      pause();S=baseState('excel');S.speed=0;S.unifiedCatalog=structuredClone(p01Catalog.events);
      S.technologyCatalog=structuredClone(p01Catalog.technologies);S.origin.seen=true;
      ui.selected='r1';ui.modal=null;ui.reportOpen=false;ui.previousSpeed=null;ui.resumeOnClose=false;
      mainMenuHide();closeModal();if(!await saveAsync(true))throw Error('fixture save');
      window.p01Initial=structuredClone(S);
    }""")
    check('real readers with missing legacy registers, both views, stable live and persisted state', game.evaluate("""()=>{
      const live=S,raw=SaveManager.readRaw();
      try{S=structuredClone(live);const r=S.regions.r1;
        TechnologyEngine.discover('essiccazione');TechnologyEngine.discover('depositi-dedicati');
        delete S.social.experiences;delete r.technologyAttempts;
        delete r.civ.equipmentConfig;delete r.civ.craftGroups;delete r.civ.shelterRecovery;
        for(const technical of [false,true]){S.settings.technical=technical;const before=JSON.stringify(S);
          for(let i=0;i<2;i++){
            socialExperiencePanel();craftRegionSettings(r.id);TechnologyAttemptEngine.preservationNarrative(r);
            TechnologyAttemptEngine.preservationClue(r);ProjectCenter.sampleNotice(r,'salt-rub');
            moveRoute('r1','r2',10,true);relocationPlan('r1','r2',{food:10,wood:2});
            if(!foodPreservationPanel()||!storagePriorityPanel())throw Error('fixture panels absent');
            devDraftFromState();CommunitySignals.current();
            if(JSON.stringify(S)!==before)throw Error('legacy read mutated state');
          }
        }return SaveManager.readRaw()===raw;
      }finally{S=live;}
    }"""))
    check('real shelter and relocation modal open and close without state or storage changes', game.evaluate("""()=>{
      const before=JSON.stringify(S),raw=SaveManager.readRaw();
      showDismantleShelters();if(!$('shelterDismantleSelect'))throw Error('shelter panel absent');closeModal();
      showRelocateCamp();if(!$('relocatePreview'))throw Error('relocation preview absent');closeModal();
      return JSON.stringify(S)===before&&SaveManager.readRaw()===raw;
    }"""))
    # Use a single actual catalog bulletin to avoid unrelated narrative events in this fixture.
    game.evaluate("""async()=>{
      S=structuredClone(p01Initial);
      for(let d=S.day+1;d<=10;d++)EnvironmentEngine.step(S.environment,S.world,d);
      S.day=10;S.morale=20;S.regions.r1.civ.morale=20;S.speed=0;
      const e=structuredClone(S.unifiedCatalog.events.find(x=>x.triggerSource==='community.warning.fragile-morale'));
      e.activation={mode:'repeat',chance:100,cooldownDays:2,maxOccurrences:null,cooldownFrom:'triggered'};
      S.unifiedCatalog.events=S.unifiedCatalog.events.map(x=>x.id===e.id?e:x);S.eventLab={enabled:false,ledger:{}};
      window.p01Key=e.id+'@global';window.p01Calendar=structuredClone(S);
      if(!await saveAsync(true))throw Error('fixture calendar save');
    }""")
    check('ordinary save and consultation do not consume an occurrence', game.evaluate("""async()=>{
      const before=JSON.stringify(S);CommunitySignals.current();CommunitySignals.current();
      return JSON.stringify(S)===before&&await saveAsync(true)&&!S.eventLab.ledger[p01Key];
    }"""))
    check('operational transaction registers one occurrence, persists it and repeated reading is pure', game.evaluate("""async()=>{
      const raw=SaveManager.readRaw();
      const ok=await MioCivOrdinaryCommands.run('ui01-calendar-fixture',()=> (function*(){S.morale=19;return yield* ordinarySaveFlow(true);})());
      const before=JSON.stringify(S);CommunitySignals.current();CommunitySignals.current();
      return ok===true&&SaveManager.readRaw()!==raw&&S.eventLab.ledger[p01Key]?.count===1&&JSON.parse(SaveManager.readRaw()).eventLab.ledger[p01Key]?.count===1&&before===JSON.stringify(S);
    }"""))
    # Exercise the actual advance coordinator with a deterministic RNG fixture.
    check('real advance: single and batch register the same bulletin schedule', game.evaluate("""async()=>{
      const saved=structuredClone(S),originalRandom=Math.random;
      try{
        async function run(batch){
          S=structuredClone(p01Calendar);S.unifiedCatalog.events=S.unifiedCatalog.events.filter(e=>e.triggerSource==='community.warning.fragile-morale');
          let seed=19;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
          if(batch)await advanceAsync(3);else for(let i=0;i<3;i++)await advanceAsync(1);
          if(S.day!==13||S.pending||SaveManager.status().blocked)throw Error('fixture advance stopped '+S.day);
          const ledger=S.eventLab.ledger[p01Key];
          if(!ledger?.count||ledger.history[0].day!==11)throw Error('no real bulletin '+JSON.stringify(ledger));
          return JSON.stringify(ledger);
        }
        return await run(true)===await run(false);
      }finally{Math.random=originalRandom;S=saved;await saveAsync(true);}
    }"""))
    timings=game.evaluate("""()=>{
      const before=JSON.stringify(S),start=performance.now();
      for(let i=0;i<20;i++)CommunitySignals.current();
      return {iterations:20,totalMs:performance.now()-start,stateUnchanged:before===JSON.stringify(S),stateChars:before.length};
    }""")
    check('repeated reads during benchmark leave state unchanged', timings['stateUnchanged'])
    print('UI01_BENCHMARK', json.dumps(timings), flush=True)
    # Real IDB reload: compare the ledger, not normalization of unrelated fields.
    expected=game.evaluate('S.eventLab.ledger[p01Key]')
    key=game.evaluate('p01Key')
    page.reload(wait_until='commit')
    idle()
    game=page.frame(name='gameFrame')
    check('real reload preserves occurrence and repeated consultation consumes nothing', game.evaluate("""({key,expected})=>{
      const before=JSON.stringify(S),raw=SaveManager.readRaw();CommunitySignals.current();
      return JSON.stringify(S.eventLab.ledger[key])===JSON.stringify(expected)&&before===JSON.stringify(S)&&raw===SaveManager.readRaw();
    }""", {'key':key,'expected':expected}))
    check('no uncaught browser errors', not errors)
    browser.close()
print(json.dumps({'count':len(checks),'checks':checks,'pageErrors':errors},ensure_ascii=False))
