"""Controlled opening stocks, real dawns and canonical dispatch with all 91 events.
No DEV event activation, no technology flags, no probability override.
"""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import json
import tempfile
import threading
from playwright.sync_api import sync_playwright
from browser_operation_wait import OPERATION_WAIT_JS

ROOT=Path(__file__).resolve().parents[1]
MANIFEST=json.loads((ROOT/'manifest.json').read_text())
HTML=ROOT/MANIFEST['output']
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=HTML.parent))
threading.Thread(target=server.serve_forever,daemon=True).start()
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    context=browser.new_context(accept_downloads=True)
    context.add_init_script(OPERATION_WAIT_JS)
    candidate_bytes=HTML.read_bytes()
    def route_candidate(route):
        if route.request.url.startswith('http://127.0.0.1:'):
            route.fulfill(status=200,content_type='text/html; charset=utf-8',body=candidate_bytes)
        else:
            route.abort()
    context.route('**/*',route_candidate)
    page=context.new_page()
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.on('dialog',lambda dialog:dialog.accept())
    page.goto(f'http://127.0.0.1:{server.server_port}/{HTML.name}')
    page.wait_for_function("() => window.MioCivShell?.status().gameReady && window.MioCivShell?.status().editorReady && !window.MioCivOperations.status().busy")
    game=page.frame(name='gameFrame')
    assert game
    # Opening stock fixture only. Every subsequent mutation uses the ordinary UI.
    game.evaluate("""() => {
      const catalog=S.unifiedCatalog;
      S=baseState('excel',null,'auto',40);
      S.unifiedCatalog=catalog;S.origin.seen=true;
      const r=S.regions.r1;
      r.foodLots=[];
      for(const category of ['rootsTubers','seedsGrains','meat','milkDairy'])
        FoodLotEngine.add(r,'gathering',category,1000);
      FoodLotEngine.sync(r);
      r.wood=100;r.material=100;r.fibers=100;
      mainMenuHide();closeModal();renderAll();
    }""")
    sample_matrix=game.evaluate("""() => {
      const outcomes={};let count=0;
      for(const method of Object.keys(TechnologyAttemptEngine.recipes['conservazione-alimenti'])){
       for(const category of Object.keys(FoodLotEngine.categoryDecay)){
        for(const quality of [20,100]){
         const draft=structuredClone(S),r=draft.regions.r1;
         r.foodLots=[];
         FoodLotEngine.add(r,'gathering',category,2,'fresh',null,{quality});
         FoodLotEngine.sync(r);
         const before={food:r.food,wood:r.wood,fibers:r.fibers,material:r.material};
         const result=TechnologyAttemptEngine.start(draft,'conservazione-alimenti',method);
         if(!result.ok||result.attempt.sample.category!==category)throw Error('Campione escluso '+category+' '+method);
         const a=result.attempt,c=a.cost;
         if(Math.abs(before.food-r.food-a.sample.quantity)>1e-8||Math.abs(before.wood-r.wood-c.wood)>1e-8||
            Math.abs(before.fibers-r.fibers-c.fiber)>1e-8||Math.abs(before.material-r.material-c.material)>1e-8)
           throw Error('Costi duplicati '+method);
         if(quality===20&&a.plannedOutcome!=='poor')throw Error('Campione alterato con esito utile');
         count++;
        }
       }
      }
      return count;
    }""")
    assert sample_matrix==112
    assert game.evaluate("""() => {
      const live=S;
      try{
        S=structuredClone(live);
        const r=S.regions.r1,t=TechnologyAttemptEngine.ensure(r,'conservazione-alimenti');
        t.attempts=[{status:'done',method:'sealed',environmentProfile:'mild',outcome:'poor',
          sample:{category:'meat',quality:20}}];
        const event=S.unifiedCatalog.events.find(e=>e.id==='conservazione-alimenti-esito');
        const variant=event.textVariants.find(v=>v.conditions?.some(c=>c.param==='regione.tentativo_tecnologico_esito'&&c.value==='poor'));
        S.eventLab.ledger[event.id]={key:'feedback-render-test',status:'pending'};
        const rendered=EventLab.event({kind:'registry-lab',eventId:event.id,variantId:variant.id,occurrenceKey:'feedback-render-test'});
        return rendered.text.includes('già molto alterato')&&!rendered.text.includes('{{');
      }finally{S=live;}
    }""")

    print('PASS 112 avvii reali in copia, campioni e costi',flush=True)
    read="""() => {
      const r=S.regions.r1,t=r.technologyAttempts?.['conservazione-alimenti'];
      return {day:S.day,pop:r.pop,pending:S.pending?.eventId,kind:S.pending?.kind,
        weather:EnvironmentEngine.read(S.environment,r.id),observations:r.foodPreservationExperience,
        attempts:t?.attempts||[],active:t?.active,confirmed:t?.confirmed||{},
        known:Object.fromEntries(['essiccazione','affumicatura','fermentazione'].map(id=>[id,TechnologyEngine.known(id)])),
        technologies:S.technologyProgress,ledger:S.eventLab.ledger,wood:r.wood,material:r.material,fibers:r.fibers,
        lots:r.foodLots,catalog:S.unifiedCatalog.events.length};
    }"""
    events=[]
    saved=set()
    def roundtrip(label):
        global game,page
        before=game.evaluate(read)
        with page.expect_download() as download:
            page.locator('#exportPortable').click()
        with page.expect_event('framenavigated',predicate=lambda frame:frame==page.main_frame):
            page.locator('#portableFile').set_input_files(str(download.value.path()))
        url=page.url
        page.close()
        page=context.new_page()
        page.on('pageerror',lambda error:errors.append(str(error)))
        page.on('dialog',lambda dialog:dialog.accept())
        page.goto(url,wait_until='commit')
        page.wait_for_function("() => window.MioCivShell?.status().gameReady && window.MioCivShell?.status().editorReady && !window.MioCivOperations.status().busy",polling=100)
        game=page.frame(name='gameFrame')
        assert game
        assert game.evaluate(read)==before,label
        if game.locator('#menuContinue').is_visible():
            game.locator('#menuContinue').click()
            game.wait_for_function('!parent.MioCivOperations.status().busy')
        print('PASS persistente',label,before['day'],flush=True)
    for iteration in range(700):
        before=game.evaluate(read)
        if all(before['known'].values()) and not before['pending']:
            break
        assert before['day']<240 and before['pop']>0,{k:before[k] for k in ('day','pop','weather','known','confirmed')}
        if before['active'] and 'active' not in saved:
            roundtrip('prova attiva')
            saved.add('active')
        if before['pending']=='conservazione-alimenti-esito':
            assert before['attempts'][-1]['reviewed'] is True, 'risultato non registrato al resoconto'
            if game.locator('[data-trial-defer]').count() and 'deferred-result' not in saved and game.evaluate('!S.eventLab.informationQueue?.length'):
                original=game.evaluate('structuredClone(S.pending.reviewedResult)')
                assert original and original['attemptId']==before['attempts'][-1]['id']
                game.locator('[data-trial-defer]').click()
                game.wait_for_function('!parent.MioCivOperations.status().busy')
                assert game.evaluate('S.pending===null && S.suspendedTrials.some(x=>x.eventId==="conservazione-alimenti-esito" && x.pending.reviewedResult?.occurrenceKey)')
                after_defer=game.evaluate(read)
                for key in ('attempts','wood','material','fibers','lots','technologies'):
                    assert before[key]==after_defer[key],key
                roundtrip('risultato esaminato, scelta rimandata')
                assert game.evaluate('S.suspendedTrials.find(x=>x.eventId==="conservazione-alimenti-esito")?.pending.reviewedResult')==original
                game.evaluate("ProjectCenter.show('suspended')")
                game.locator('[data-project-resume]').first.click()
                game.wait_for_function('!parent.MioCivOperations.status().busy')
                assert game.evaluate('S.pending.reviewedResult')==original
                assert game.evaluate(read)==before
                saved.add('deferred-result')
            if game.evaluate("EventLab.resultInformationOnly(ProjectCenter.record(S.pending))"):
                assert game.locator('[data-choice]').count()==1
                assert game.locator('[data-trial-defer],[data-sample-family],[data-sample-choice]').count()==0
                assert 'Prima di avviare una prova' not in game.locator('#overlay').inner_text()
        outcome=game.evaluate("""async () => {
          const visible=e=>e&&e.getClientRects().length;
          const tutorial=document.getElementById('tutorialSkip');
          if(visible(tutorial)){tutorial.click();await waitForMioCivOperation();return {type:'tutorial'};}
          const close=document.getElementById('closeModal');
          if(visible(close)&&ui.modal!=='event'){close.click();await waitForMioCivOperation();return {type:'close'};}
          if(S.expeditionReports?.length){
            const b=document.querySelector('#ackExpedition,#continueExpedition');
            if(b){b.click();await waitForMioCivOperation();return {type:'report'};}
          }
          if(!S.pending){document.getElementById('dayBtn').click();await waitForMioCivOperation();return {type:'dawn'};}
          const id=S.pending.eventId,kind=S.pending.kind;
          const ack=document.querySelector('[data-ack-discovery]');
          if(kind==='registry-discovery'&&visible(ack)){
            if(document.querySelector('[data-choice]'))throw Error('Scelta manuale in una scoperta');
            ack.click();await waitForMioCivOperation();return {type:'discovery',id};
          }
          const options=[...document.querySelectorAll('[data-choice]')].filter(visible);
          const event=S.unifiedCatalog.events.find(e=>e.id===id);
          if(id?.startsWith('conservazione-alimenti')){
            const r=S.regions.r1,track=r.technologyAttempts?.['conservazione-alimenti'];
            const target=['essiccazione','affumicatura','fermentazione'].find(key=>!TechnologyEngine.known(key));
            const ready=track?.confirmed?.[target]===true;
            const last=track?.attempts?.at(-1);
            if(last&&['partial','poor'].includes(last.outcome)){
              const clue=TechnologyAttemptEngine.preservationClue(structuredClone(r));
              const text=document.getElementById('overlay').textContent;
              if(!text.includes(clue)||text.includes('{{indizio_prova}}'))
                throw Error('Indizio canonico non mostrato '+last.outcome);
            }
            const preferred=target==='essiccazione'?['air','air-raised','sun-thin','sun']:
              target==='affumicatura'?['hearth','hearth-distant']:['sealed','sealed-short'];
            const displayed=pendingEventData();
            const visibleChoices=event.choices.filter(c=>options.some(b=>displayed.choices[Number(b.dataset.choice)]?.[2]===c.id));
            const pick=ready?visibleChoices.find(c=>c.id==='rinviare'):
              preferred.map(method=>visibleChoices.find(c=>c.actions?.some(a=>a.op==='technology.attempt.start'&&a.method===method))).find(Boolean);
            const method=pick?.actions?.find(a=>a.op==='technology.attempt.start')?.method;
            const button=pick&&options.find(b=>displayed.choices[Number(b.dataset.choice)]?.[2]===pick.id);
            if(!button)throw Error('Scelta di prova assente '+id+' '+target+' '+JSON.stringify({ready,confirmed:track?.confirmed,buttons:options.map(b=>b.querySelector('strong')?.textContent),choices:event.choices.map(c=>[c.label,c.actions])}));
            const select=document.querySelector('[data-sample-family]')||document.querySelector('[data-sample-choice="'+button.dataset.choice+'"]');
            if(select){
              const rows=TechnologyAttemptEngine.sampleOptions(structuredClone(r),method);
              const category=target==='affumicatura'?'meat':'rootsTubers';
              const available=rows.filter(x=>!x.reason);
              const group=available.filter(x=>x.lot.category===category);
              const fallback=target==='affumicatura'?available.filter(x=>x.lot.category==='fish'):
                available.filter(x=>['freshPlants','seedsGrains','milkDairy','rootsTubers'].includes(x.lot.category));
              const sample=(group.length?group:fallback).sort((a,b)=>b.lot.quality-a.lot.quality)[0];
              if(!sample)throw Error('Campione mancante '+category);
              select.value='category:'+sample.lot.category;select.dispatchEvent(new Event('change',{bubbles:true}));await waitForMioCivOperation();
            }
            // La selezione del campione ricostruisce il popup: recuperare il pulsante corrente.
            const currentData=pendingEventData();
            const currentButton=[...document.querySelectorAll('[data-choice]')].filter(visible).find(b=>currentData.choices[Number(b.dataset.choice)]?.[2]===pick.id);
            if(!currentButton||!currentButton.isConnected||currentButton.disabled)throw Error('Scelta non disponibile dopo selezione '+id+' '+pick.id);
            currentButton.click();await waitForMioCivOperation();
            if(S.pending?.eventId===id)throw Error('Scelta rifiutata '+id+' '+pick.id+' '+document.getElementById('toast').textContent);
            return {type:'choice',id,choice:pick.id,target};
          }
          if(!options.length)throw Error('Decisione senza opzioni '+id+' '+kind);
          options[0].click();await waitForMioCivOperation();
          if(S.pending?.eventId===id)throw Error('Decisione bloccata '+id);
          return {type:'other',id};
        }""")
        after=game.evaluate(read)
        if outcome['type']!='dawn':
            events.append({'day':before['day'],**outcome})
        if outcome['type']=='discovery' and outcome['id'].startswith('conservazione-consolidamento-'):
            branch=outcome['id'].replace('conservazione-consolidamento-','')
            assert after['known'][branch]
            for key in ('wood','material','fibers','lots','attempts','technologies'):
                assert after[key]==before[key],('presa visione altera lo stato',key)
            assert after['ledger'][outcome['id']]['count']==1
            assert after['ledger'][outcome['id']]['choiceId'] is None
            roundtrip(branch)
    final=game.evaluate(read)
    assert all(final['known'].values()),final
    assert 'deferred-result' in saved, 'rinvio del risultato non esercitato'
    assert len(final['attempts'])>=6
    for branch in ('essiccazione','affumicatura','fermentazione'):
        useful=[a for a in final['attempts'] if a['branch']==branch and a['outcome']=='useful']
        assert len(useful)>=2,(branch,useful)
        assert all(a['reviewed'] for a in useful)
        discovery=final['ledger']['conservazione-consolidamento-'+branch]
        assert discovery['count']==1 and discovery['status']=='done' and discovery['choiceId'] is None
        assert final['technologies'][branch]['discoveredDay']==discovery['day']
        assert 'scoperta-'+branch not in final['ledger']
    assert final['catalog']==MANIFEST.get('candidate_event_count',91) and not errors,errors
    # The next ordinary dawn cannot restart a fully known preservation chain.
    assert not final['active']
    roundtrip('tre tecniche')
    assert game.evaluate("""async () => {
      document.getElementById('dayBtn').click();await waitForMioCivOperation();
      return !S.pending?.eventId?.startsWith('conservazione-alimenti');
    }""")
    report={'fixture':True,'world':'excel','day':final['day'],'events':events,
      'attempts':final['attempts'],'known':final['known'],'errors':errors}
    output=Path(tempfile.gettempdir())/'miociv-feedback-e2e.json'
    output.write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf8')
    print('PASS tre tecniche nello stesso mondo, tutte le albe e i popup canonici',final['day'],events,flush=True)
    browser.close()
server.shutdown()
