#!/usr/bin/env python3
"""RICERCA-01 residual regressions, shared with the full DEV suite."""
import argparse
import json
from pathlib import Path
from playwright.sync_api import sync_playwright
from browser_operation_wait import OPERATION_WAIT_JS

ROOT=Path(__file__).resolve().parents[1]
READY="() => window.MioCivShell?.status().gameReady && window.MioCivShell?.status().editorReady && !window.MioCivOperations.status().busy"

def verify_deposits(page,game,errors,reload_candidate):
    # Controlled stocks, real policy engine, real export/import and native storage.
    treatment = game.evaluate("""async () => {
      mainMenuHide();closeModal();
      const r=devRegion();
      r.foodLots=[];r.wood=1;
      TechnologyEngine.discover('affumicatura');
      FoodLotEngine.add(r,'gathering','rootsTubers',20,'fresh',null,{quality:85,damage:9});
      FoodLotEngine.sync(r);
      r.foodPreservation.rootsTubers='firePreserved';
      r.storagePriorities=DedicatedStorageEngine.priorityOrder(['rootsTubers']);
      const other=Object.values(S.regions).find(x=>x.id!==r.id&&x.pop===0);
      const send=()=>deliverMigration({from:r.id,to:other.id,people:2,founding:true,started:S.day,
        ageManifest:CivEngine.takePeople(r,2,'adult'),cargo:{},travelDays:1});
      send();
      if(other.pop!==2||other.foodPreservation.rootsTubers!=='firePreserved'||other.foodPreservation===r.foodPreservation)
        throw Error('Eredità del campo assente');
      if(other.storagePriorities[0]!=='rootsTubers'||other.storagePriorities===r.storagePriorities)
        throw Error('Priorità della colonia non ereditata');
      other.foodPreservation.rootsTubers='fresh';
      other.storagePriorities=DedicatedStorageEngine.priorityOrder(['meat']);
      send();
      if(other.pop!==4||other.foodPreservation.rootsTubers!=='fresh'||other.storagePriorities[0]!=='meat')throw Error('Direttiva sovrascritta dai rinforzi');
      const result=FoodLotEngine.preserveSurplus(r,100,S.settings,await EnvironmentEngine.read(S.environment,r.id),S);
      showPolicies();
      return {region:r.id,other:other.id,result,lots:r.foodLots,
        applications:r.foodPreservationExperience.applications,observations:S.foodPreservationObservations};
    }""")
    assert treatment['result']['failed']==8
    game.evaluate("() => {TechnologyEngine.discover('depositi-dedicati');showPolicies();document.getElementById('storagePriorityPanel').open=true;}")
    game.locator('#storagePriorityRegion').select_option(treatment['region'])
    assert 'protette' in game.locator('#storagePriorityPanel li').first.inner_text()
    game.get_by_role('button',name='Abbassa la priorità di Radici e tuberi').click()
    game.wait_for_function('!parent.MioCivOperations.status().busy')
    assert game.evaluate("ids => S.regions[ids[0]].storagePriorities[0]==='fish' && S.regions[ids[1]].storagePriorities[0]==='meat'",
                         [treatment['region'],treatment['other']])
    game.locator('#storagePriorityRegion').select_option(treatment['other'])
    assert 'Carne' in game.locator('#storagePriorityPanel li').first.inner_text()

    game.evaluate("document.getElementById('policyFoodPreservation').open=true")
    game.locator('#foodPreservationRegion').select_option(treatment['other'])
    game.locator('#preserve-rootsTubers').select_option('firePreserved')
    game.locator('#saveFoodPreservation').click()
    game.wait_for_function('!parent.MioCivOperations.status().busy')
    assert 'In attesa di alimenti' in game.locator('.region-block').filter(has=game.locator('#preserve-rootsTubers')).inner_text()
    assert 'Trattamento fallito' in game.locator('.region-block').filter(has=game.locator('#preserve-rootsTubers')).inner_text()
    game.locator('#preserve-rootsTubers').select_option('fresh')
    game.locator('#saveFoodPreservation').click()
    game.wait_for_function('!parent.MioCivOperations.status().busy')
    assert game.evaluate("ids => S.regions[ids[0]].foodPreservation.rootsTubers==='firePreserved' && S.regions[ids[1]].foodPreservation.rootsTubers==='fresh'",
                         [treatment['region'],treatment['other']])
    assert any(lot.get('treated') and lot['method']=='fresh' for lot in treatment['lots'])
    assert game.evaluate("""(async()=>{return (await saveAsync(true));})()""")
    with page.expect_download() as downloaded:
        game.evaluate("exportGame()")
    exported = downloaded.value.path()
    game.locator('#importFile').set_input_files(str(exported))
    game.wait_for_function("document.getElementById('toast').textContent==='Partita importata correttamente.' && !Operations.status().busy")
    page=reload_candidate(page)
    game=page.frame(name='gameFrame')
    assert game
    persisted=game.evaluate("""id => ({lots:S.regions[id].foodLots,
      applications:S.regions[id].foodPreservationExperience.applications,observations:S.foodPreservationObservations})""",treatment['region'])
    assert persisted=={key:treatment[key] for key in ('lots','applications','observations')}
    with page.expect_download() as downloaded_backup:
        page.locator('#exportPortable').click()
    backup_path=downloaded_backup.value.path()
    game.evaluate("ids => S.regions[ids[1]].foodPreservation.rootsTubers='firePreserved'",
                  [treatment['region'],treatment['other']])
    game.evaluate("id => S.regions[id].storagePriorities=DedicatedStorageEngine.priorityOrder(['seedsGrains'])",treatment['other'])
    assert game.evaluate("""(async()=>{return (await saveAsync(true));})()""")
    with page.expect_event('framenavigated',predicate=lambda frame: frame==page.main_frame):
        page.locator('#portableFile').set_input_files(str(backup_path))
    page.wait_for_function("() => window.MioCivShell?.status().gameReady && window.MioCivShell?.status().editorReady && !window.MioCivOperations.status().busy",polling=100)
    game=page.frame(name='gameFrame')
    assert game
    assert game.evaluate("ids => S.regions[ids[0]].foodPreservation.rootsTubers==='firePreserved' && S.regions[ids[1]].foodPreservation.rootsTubers==='fresh'",
                         [treatment['region'],treatment['other']])
    assert game.evaluate("() => S.foodPreservationObservations")==treatment['observations']
    assert game.evaluate("ids => S.regions[ids[0]].storagePriorities[0]==='fish' && S.regions[ids[1]].storagePriorities[0]==='meat'",
                         [treatment['region'],treatment['other']])
    print('PASS RICERCA-01 depositi, modifica UI, colonie e ripristino delle priorità')

    assert game.evaluate("""id => {
      const r=S.regions[id], result=FoodLotEngine.preserveSurplus(r,100,S.settings,null,S);
      return result.failed===12 && r.foodLots.every(lot=>lot.treated===true);
    }""",treatment['region'])
    print('PASS RICERCA-01, esportazione/importazione, ricarica e prosecuzione del trattamento')
    assert not errors,errors
    return page,game

def verify_travel(page,game,errors,reload_candidate):
    journey=game.evaluate("""async () => {
      mainMenuHide();closeModal();
      const catalog=S.unifiedCatalog;
      S=baseState('excel',null,'auto',40);S.unifiedCatalog=catalog;S.settings.technical=true;
      const src=reg('r1'),dst=reg('r2');
      dst.known=2;ensureKnowledge(dst).territorio.level=2;
      src.foodLots=[];
      FoodLotEngine.add(src,'hunting','meat',100,'firePreserved',null,{quality:75,damage:12});
      FoodLotEngine.sync(src);
      src.protectedFood=20;src.storagePriorities=DedicatedStorageEngine.priorityOrder(['meat']);
      src.foodPreservation.meat='firePreserved';
      ui.selected=dst.id;
      showMovePeople(true,src.id);
      document.querySelector('[data-cargo="food"]').value=30;
      await confirmSettleAsync();
      const savedSrc=reg(src.id);
      const travel=S.migrations.at(-1);
      if(!travel||savedSrc.food!==70||travel.cargo.food!==30||savedSrc.protectedFood!==20)
        throw Error('Partenza non riconciliata: '+$('toast').textContent);
      return {src:src.id,dst:dst.id,food:travel.cargo.food,need:moveFoodNeed(travel.people,travel.travelDays)};
    }""")
    assert journey['food']==30 and journey['need']<30
    assert game.evaluate("""(async()=>{return (await saveAsync(true));})()""")
    with page.expect_download() as travel_backup:
        page.locator('#exportPortable').click()
    game.evaluate("""(async()=>{S.migrations=[];return await saveAsync(true)
})()""")
    with page.expect_event('framenavigated',predicate=lambda frame: frame==page.main_frame):
        page.locator('#portableFile').set_input_files(str(travel_backup.value.path()))
    page.wait_for_function("() => window.MioCivShell?.status().gameReady && window.MioCivShell?.status().editorReady && !window.MioCivOperations.status().busy",polling=100)
    game=page.frame(name='gameFrame')
    assert game and game.evaluate("S.migrations.at(-1)?.foodManifest?.quantity===30")

    with page.expect_download() as travel_export:
        game.evaluate("exportGame()")
    game.locator('#importFile').set_input_files(str(travel_export.value.path()))
    game.wait_for_function("document.getElementById('toast').textContent==='Partita importata correttamente.' && !Operations.status().busy")
    page=reload_candidate(page)
    game=page.frame(name='gameFrame')
    assert game
    arrival=game.evaluate("""() => {
      mainMenuHide();
      const m=S.migrations.at(-1),src=reg(m.from),dst=reg(m.to);
      const before=dst.food;
      deliverMigration(m);
      const amount=dst.food-before;
      deliverMigration(m);
      if(dst.food!==before+amount)throw Error('Doppia consegna');
      S.migrations=S.migrations.filter(x=>!x.delivered);
      return {amount,src:src.food,dst:dst.food,lots:dst.foodLots,bySource:dst.foodBySource,
        byCategory:dst.foodByCategory,priority:dst.storagePriorities[0],policy:dst.foodPreservation.meat};
    }""")
    assert abs(arrival['amount']-(30-journey['need']))<1e-8 and arrival['src']==70
    assert arrival['priority']=='meat' and arrival['policy']=='firePreserved'
    assert all(l['treated'] and l['method']=='firePreserved' and l['quality']==75 and l['damage']==12 for l in arrival['lots'])
    assert abs(arrival['bySource']['hunting']-arrival['dst'])<1e-8
    assert abs(arrival['byCategory']['meat']-arrival['dst'])<1e-8
    assert game.evaluate("""async () => {
      const src=reg('r1'),dst=reg('r2'),opening=src.food,destOpening=dst.food;
      ui.selected=src.id;showTransfer();
      $('transferTo').value=dst.id;
      document.querySelector('[data-cargo="food"]').value=10;
      await confirmTransferAsync();
      const savedSrc=reg(src.id),savedDst=reg(dst.id);
      const t=S.transfers.at(-1);
      if(!t||savedSrc.food!==opening-10)throw Error('Partenza del carico non riconciliata: '+$('toast').textContent);
      const expected=Math.max(0,10-moveFoodNeed(t.carriers,transferTravelDays(t),2));
      deliverTransfer(t);deliverTransfer(t);
      return Math.abs(savedDst.food-destOpening-expected)<1e-8;
    }""")
    assert game.evaluate("""async () => {
      const catalog=S.unifiedCatalog;
      S=baseState('excel',null,'auto',40);S.unifiedCatalog=catalog;S.settings.technical=true;
      const src=reg('r1'),target=Object.values(S.regions).find(r=>r.id!==src.id&&canExplore(r.id));
      if(!target)throw Error('Nessuna rotta esplorativa nella fixture');
      ui.selected=target.id;showExplore();
      const opening=src.food;
      src.protectedFood=opening;
      await startExpeditionAsync();
      if(S.expeditions.length||reg(src.id).food!==opening||reg(src.id).pop!==40)throw Error('Spedizione senza autorizzazione');
      await releaseExpeditionFoodAsync();
      await startExpeditionAsync();
      const savedSrc=reg(src.id);
      const e=S.expeditions.at(-1);
      if(!e||!(e.food>0)||Math.abs(savedSrc.food+e.food-opening)>1e-8)throw Error('Prelievo spedizione');
      const carried=e.food;
      processExpeditionDay(e);
      if(!(e.food<carried+(e.foraged||0)))throw Error('Consumo spedizione assente');
      const beforeReturn=savedSrc.food;
      resolveExpedition(e);
      return savedSrc.food===beforeReturn&&Math.abs(savedSrc.food-savedSrc.foodLots.reduce((sum,l)=>sum+l.quantity,0))<1e-8;
    }""")
    assert game.evaluate("""async () => {
      const catalog=S.unifiedCatalog;
      S=baseState('excel',null,'auto',40);S.unifiedCatalog=catalog;S.settings.technical=true;
      const src=reg('r1'),dst=reg('r2'),opening=src.food;
      src.protectedFood=20;
      ui.selected=src.id;showRelocateCamp();
      $('relocateTo').value=dst.id;
      document.querySelector('[data-cargo="food"]').value=30;
      await confirmRelocateCampAsync();
      const savedSrc=reg(src.id);
      const m=S.migrations.at(-1);
      if(!m||!m.total||savedSrc.pop!==0||savedSrc.food!==opening-30||savedSrc.protectedFood!==20)
        throw Error('Migrazione totale non riconciliata: '+$('toast').textContent);
      return m.cargo.food===30&&Math.abs(savedSrc.food-savedSrc.foodLots.reduce((sum,l)=>sum+l.quantity,0))<1e-8;
    }""")
    assert not errors,errors
    print('PASS RICERCA-01 viaggi: partenza, esportazione/importazione, ricarica, colonia, consegna unica, spedizione e migrazione totale')
    return page,game

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--group",choices=("deposits","travel","all"),default="all")
    args=parser.parse_args()
    output=ROOT/json.loads((ROOT/'manifest.json').read_text())['output']
    errors=[]
    with sync_playwright() as pw:
        browser=pw.chromium.launch()
        for name,verify in (("deposits",verify_deposits),("travel",verify_travel)):
            if args.group not in ("all",name):continue
            context=browser.new_context(viewport={"width":1280,"height":780})
            context.add_init_script(OPERATION_WAIT_JS)
            def open_page(url,viewport=None):
                page=context.new_page()
                if viewport:page.set_viewport_size(viewport)
                page.on("pageerror",lambda error:errors.append(str(error)))
                page.on("dialog",lambda dialog:dialog.accept())
                page.goto(url)
                page.wait_for_function(READY)
                return page
            def reload_candidate(page):
                url,viewport=page.url,page.viewport_size
                page.close()
                return open_page(url,viewport)
            page=open_page(output.as_uri())
            game=page.frame(name="gameFrame")
            assert game
            game.evaluate("""() => {
                const catalog=S.unifiedCatalog,tech=S.technologyCatalog;
                S=baseState('excel',null,'auto',40);S.unifiedCatalog=catalog;S.technologyCatalog=tech;
                S.origin.seen=true;S.pending=null;S.devMode=false;S.settings.technical=false;
                ui.selected='r1';mainMenuHide();closeModal();
            }""")
            verify(page,game,errors,reload_candidate)
            context.close()
            print("PASS extracted RICERCA-01 group",name,flush=True)
        browser.close()
    assert not errors,errors

if __name__=="__main__":main()
