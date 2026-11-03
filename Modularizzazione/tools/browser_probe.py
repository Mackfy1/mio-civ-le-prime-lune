#!/usr/bin/env python3
"""Sonda browser reale su COPIE temporanee strumentate (non modifica dist)."""
import html
import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GAME = r'''
(function() {
 const result = {};
 function check(id, fn) { try { result[id] = !!fn(); } catch (e) { result[id] = "ERROR: " + e.message; } }
 check("game_state", () => typeof S === "object" && Number.isInteger(S.day) && !!S.regions.r1);
 check("engine_order", () => typeof SocialEngine === "object" && typeof StockEngine === "object" &&
  typeof WorkCohorts === "object" && typeof NutritionCohorts === "object" &&
  typeof FoodDistributionEngine === "object" && typeof UnifiedCatalogRules44 === "object");
 check("social_state", () => !!SocialEngine.normalize(S.social).philosophy);
 check("native_slots_import_empty", () => NativeSlots.clean(NativeSlots.empty()).patches.length === 0);
 check("no_legacy_event_registry", () => Object.keys(NativeSlotRegistry).length === 0 && S.unifiedCatalog.events.length === 64 && S.eventLab.enabled===true);
 check("catalogo_ufficiale_64_eventi", () => {
  const raw=JSON.parse(document.getElementById('officialAtlasProjectData').textContent);
  return raw.catalog.events.length===64&&S.eventLab.enabled===true&&S.unifiedCatalog.events.length===64;
 });
 check("100_albe_catalogo_eventi_e_decisioni", () => {
  const original=S,random=Math.random;
  try {
   S=baseState('excel');S.pending=null;S.expeditionReports=[];S.returnDecisions=[];
   S.eventLab.enabled=true;S.eventLab.ledger={};S.eventLab.lastActivationDay=-1;
   let decisions=0,seen=new Set(),stops=0;
   Math.random=()=>.11;
   for(let n=0;n<110;n++){
    let chain=0;
    while(S.pending){
     if(++chain>16)throw Error("Catena eventi eccessiva: "+JSON.stringify(S.pending));
     stops++;
     const p=S.pending;
     if(p.kind==='registry-discovery'){
      const ev=EventLab.event(p);
      if(!ev||!Array.isArray(ev.choices)||ev.choices.length!==0||!acknowledgeDiscovery())throw Error("Scoperta non risolvibile: "+JSON.stringify(p));
      seen.add(ev.id);decisions++;
     } else {
      const ev=pendingEventData();
      if(!ev||!Array.isArray(ev.choices)||!ev.choices.length)throw Error("Evento non risolvibile: "+JSON.stringify(p));
      seen.add(ev.id);resolveEvent(0);decisions++;
     }
     if(S.pending?.eventId===p.eventId&&S.pending?.occurrenceKey===p.occurrenceKey)throw Error("Evento non risolto: "+JSON.stringify(S.pending));
    }
    if(S.expeditionReports?.length){S.expeditionReports=[];}
    const start=S.day;
    tick();
    if(S.day!==start+1)throw Error("Alba ferma: "+S.day+" giorno "+n);
   }
   if(!(S.day===111&&decisions>0&&stops>0&&seen.size>0&&S.unifiedCatalog.events.length===64))throw Error("Stato conclusivo "+JSON.stringify({day:S.day,decisions,stops,seen:[...seen],events:S.unifiedCatalog.events.length}));return true;
  } finally {Math.random=random;S=original;WorldGen.install(original.world);closeModal();}
 });
 check("legna_integrata_nove_direttive_108_albe", () => {
  const original=S,rand=Math.random;
  const savedReserve=WoodAllocationEngine.reserve,savedTopUp=WoodAllocationEngine.topUp,savedRelease=WoodAllocationEngine.release;
  let reservations=0,returns=0;
  try{
   Math.random=()=>.11;
   WoodAllocationEngine.reserve=function(...args){const a=savedReserve.apply(this,args);reservations++;return a;};
   WoodAllocationEngine.topUp=function(...args){const before=args[0].wood,amount=args[1].amount;const paid=savedTopUp.apply(this,args);if(Math.abs(before-args[0].wood-paid)>1e-7||args[1].amount<amount)throw Error("Prenotazione nuova legna incoerente");return paid;};
   WoodAllocationEngine.release=function(...args){const a=args[1],old=args[0].wood,refund=savedRelease.apply(this,args);if(Math.abs(args[0].wood-old-refund)>1e-7)throw Error("Rimborso legna incoerente");if(refund)returns++;return refund;};
   for(const general of ['domestic','balanced','production'])for(const domestic of ['cooking','balanced','heating']){
    S=baseState('excel');S.pending=null;
    if(!S.settings)S.settings={};S.settings.woodAllocation={general,domestic};
    S.expeditionReports=[];S.returnDecisions=[];
    for(let n=0;n<12;n++){
     let chain=0;
     while(S.pending){
      if(++chain>16)throw Error("Eventi pendenti "+general+"/"+domestic);
      const p=S.pending;
      if(p.kind==='registry-discovery'){if(!acknowledgeDiscovery())throw Error("Scoperta non risolta");}
      else {const ev=pendingEventData();if(!ev?.choices?.length)throw Error("Evento senza scelta");resolveEvent(0);}
     }
     S.expeditionReports=[];
     const before=S.day;tick();
     if(S.day!==before+1)throw Error("Alba bloccata");
     for(const [id,r] of Object.entries(S.regions)){
      if(!Number.isFinite(Number(r.wood))||Number(r.wood)<-1e-8)throw Error("Legna negativa o NaN "+id);
      const wood=r.civ?.lastWoodLedger;
      if(r.pop>0){
       if(!wood||!Array.isArray(wood.entries)||!Number.isFinite(wood.closing))throw Error("Registro legna assente "+id);
       if(Math.abs(wood.unattributed)>1e-5)throw Error("Legna non attribuita "+id+": "+wood.unattributed);
       const spent=wood.entries.reduce((n,e)=>n+e.spent,0);
       const gained=wood.entries.reduce((n,e)=>n+e.gained,0);
       if(Math.abs(wood.opening+wood.gathered+gained-spent-wood.closing)>1e-5)throw Error("Bilancio legna incoerente "+id);
       if(Math.abs(wood.closing-r.wood)>1e-5)throw Error("Saldo scorte differente "+id);
       if(wood.entries.some(e=>e.spent<0||e.work<0||e.output<0))throw Error("Lavoro o produzione negativa "+id);
      }
      const ledger=r.fuelHistory?.last;
      if(ledger?.day===S.day&&ledger.consumed>ledger.requested+1e-8)throw Error("Doppia spesa combustibile "+id);
     }
    }
   }
   if(reservations<100||returns<1)throw Error("Prenotazioni non attraversate "+reservations+"/"+returns);
   return true;
  }finally{
   WoodAllocationEngine.reserve=savedReserve;WoodAllocationEngine.topUp=savedTopUp;WoodAllocationEngine.release=savedRelease;
   Math.random=rand;S=original;WorldGen.install(original.world);closeModal();
  }
 });
 check("import_progetto_atlante_tecnologie", () => {
  const original=S,stored=localStorage.getItem("miociv-v162-unified-pilot-local");
  try {
   S=JSON.parse(JSON.stringify(original));S.pending=null;
   const raw=JSON.parse(document.getElementById('officialAtlasProjectData').textContent);
   const project={schema:'miociv-atlas-project/1.0',institutions:raw.institutions,events:raw.catalog,religions:raw.religions,technologies:__TECH_CATALOG__};
   const validated=MioCivAtlasProject.validate(project);
   if(!validated.technologies||!validated.technologies.technologies.some(t=>t.id==='ripari-durevoli'&&t.effects.some(e=>e.status==='implementato')))return false;
   MioCivAtlasProject.install(project);
   return S.unifiedCatalog.events.length===64&&S.eventLab.enabled===true;
  } finally {
   if(stored===null)localStorage.removeItem("miociv-v162-unified-pilot-local");else localStorage.setItem("miociv-v162-unified-pilot-local",stored);
   S=original;WorldGen.install(original.world);
  }
 });
 check("game_save_json", () => {
  const ok = save(true);
  const raw = localStorage.getItem("miociv-v162-unified-pilot-local");
  return ok && raw && JSON.parse(raw).day === S.day;
 });
 check("game_legacy_load", () => {
  const nowKey = "miociv-v162-unified-pilot-local", oldKey = "miociv-v110-social-local";
  const prevNow = localStorage.getItem(nowKey), prevOld = localStorage.getItem(oldKey);
  try {
   localStorage.removeItem(nowKey);
   localStorage.setItem(oldKey, JSON.stringify(S));
   const restored = load();
   return restored && restored.regions.r1 && restored.day === S.day;
  } finally {
   if (prevNow === null) localStorage.removeItem(nowKey); else localStorage.setItem(nowKey, prevNow);
   if (prevOld === null) localStorage.removeItem(oldKey); else localStorage.setItem(oldKey, prevOld);
  }
 });
 check("cucitura_due_eventi_integrati", () => {
  const original=S,store=localStorage.getItem("miociv-v162-unified-pilot-local");
  try {
   S=JSON.parse(JSON.stringify(original));
   S.pending=null;S.expeditionReports=[];
   const catalogForTest=__CUCITURA_EVENTS__;catalogForTest.events.forEach(e=>e.activation.chance=100);
   S.unifiedCatalog=UnifiedCatalog44.clean(catalogForTest);
   S.eventLab.enabled=true;S.eventLab.ledger={};S.eventLab.lastActivationDay=-1;
   S.day=Math.max(20,S.day);
   S.technologyProgress={'cucitura-pelli':{knowledge:'unknown',evidence:0,craftPractice:0,attempts:0,use:0}};
   const region=S.regions.r1,c=CivEngine.ensure(region);
    // Fixture esplicita: l'evento richiede esperienza reale, non basta il lavoro dell'alba.
    c.technologyExperience={...(c.technologyExperience||{}),animalRecovered:10,roughProduced:5,roughDays:30};
   c.last={...c.last,lastAlba:S.day,workByActivity:{caccia:2,artigianato:2}};
   const before={material:region.material,animalMaterial:region.animalMaterial,pop:region.pop};
   if(!EventLab.evaluateNow()||S.pending?.eventId!=='cucitura-pelli-caccia')return false;
   const first=S.pending,selected=EventLab.commit(first,1,[null,null,'osservare']);
   if(!selected.ok||S.technologyProgress['cucitura-pelli'].evidence!==1||S.technologyProgress['cucitura-pelli'].experimentAvailable||S.pending)return false;
   if(EventLab.commit(first,1,[null,null,'osservare']).ok)return false;
   S.day++;S.eventLab.lastActivationDay=-1;
   S.regions.r1.civ.technologyExperience.roughProduced=8;
   S.regions.r1.civ.last.lastAlba=S.day;
   if(!EventLab.evaluateNow()||S.pending?.eventId!=='cucitura-pelli-artigianato')return false;
   const second=EventLab.commit(S.pending,1,[null,null,'prova']);
   const t=S.technologyProgress['cucitura-pelli'],end=S.regions.r1;
   return second.ok&&t.evidence===1&&t.craftPractice===1&&t.experimentAvailable===true&&t.knowledge==='unknown'&&
    end.material===before.material&&end.animalMaterial===before.animalMaterial&&end.pop===before.pop;
  } finally {
   if(store===null)localStorage.removeItem("miociv-v162-unified-pilot-local");else localStorage.setItem("miociv-v162-unified-pilot-local",store);
   S=original;WorldGen.install(original.world);
  }
 });
 check("artigianato_sperimentazione_globale", () => {
  const original=S,stored=localStorage.getItem("miociv-v162-unified-pilot-local");
  try {
   S=JSON.parse(JSON.stringify(original));S.pending=null;
   S.technologyProgress={};TechnologyEngine.unlockExperiment('cucitura-pelli');
   let first=craftRegionSettings('r1');
   if(!first.includes('data-experiment-technology="cucitura-pelli"'))return false;
   showCraftDirective('r1');
   let el=document.querySelector('[data-experiment-technology="cucitura-pelli"]');
   if(!el||el.value!=='0')return false;
   el.value='1';el.dispatchEvent(new Event('change',{bubbles:true}));
   if(!TechnologyEngine.ensure('cucitura-pelli').experimentEnabled)return false;
   const saved=JSON.parse(localStorage.getItem("miociv-v162-unified-pilot-local")||'{}');
   if(!saved.technologyProgress?.['cucitura-pelli']?.experimentEnabled)return false;
   el=document.querySelector('[data-experiment-technology="cucitura-pelli"]');
   if(!el||el.value!=='1')return false;
   el.value='0';el.dispatchEvent(new Event('change',{bubbles:true}));
   if(TechnologyEngine.ensure('cucitura-pelli').experimentEnabled)return false;
   const before=TechnologyEngine.ensure('cucitura-pelli').progress;
   if(before!==TechnologyEngine.ensure('cucitura-pelli').progress)return false;
   TechnologyEngine.discover('cucitura-pelli');
   return !craftRegionSettings('r1').includes('data-experiment-technology="cucitura-pelli"');
  } finally {
   if(stored===null)localStorage.removeItem("miociv-v162-unified-pilot-local");else localStorage.setItem("miociv-v162-unified-pilot-local",stored);
   S=original;WorldGen.install(original.world);closeModal();
  }
 });
 check("smontaggio_collettivo_interfaccia", () => {
  const original=S,selected=ui.selected,stored=localStorage.getItem("miociv-v162-unified-pilot-local");
  try {
   S=JSON.parse(JSON.stringify(original));S.pending=null;ui.selected='r1';
   const r=S.regions.r1,c=CivEngine.ensure(r);EquipmentEngine.ensure(c);
   if(!(r.pop>0))return false;
   c.infrastructure.ripari=Math.max(8,c.infrastructure.ripari);
   c.shelterRecovery={wood:6,material:3};
   if(craftRegionSettings('r1').includes('data-shelter-dismantle'))return false;
   showDismantleShelters();
   let selector=document.querySelector('[data-shelter-dismantle="r1"]');
   if(!selector)return false;
   selector.value='2';selector.dispatchEvent(new Event('change',{bubbles:true}));
   if(Math.abs(c.shelterDismantleTarget-2)>1e-9||!c.shelterConstructionSuspended)return false;
   c.shelterDismantleTarget=0;showDismantleShelters();
   const resume=document.querySelector('[data-resume-shelters="r1"]');
   if(!resume)return false;
   resume.click();
   return c.shelterDismantleTarget===0&&!c.shelterConstructionSuspended;
  } finally {
   if(stored===null)localStorage.removeItem("miociv-v162-unified-pilot-local");else localStorage.setItem("miociv-v162-unified-pilot-local",stored);
   S=original;ui.selected=selected;WorldGen.install(original.world);closeModal();
  }
 });
 check("smontaggio_collettivo_alba", () => {
  const original=S,random=Math.random;
  try {
   S=JSON.parse(JSON.stringify(original));S.pending=null;S.unifiedCatalog.events=[];S.eventPack.events=[];
   const r=S.regions.r1,c=CivEngine.ensure(r);EquipmentEngine.ensure(c);
   if(!(r.pop>0)||!(CivEngine.workers(c)>0))return false;
   r.food=Math.max(1000,r.food);r.wood=Math.max(100,r.wood);r.material=Math.max(100,r.material);
   c.infrastructure.ripari=8;c.shelterRecovery={wood:8,material:4};
   c.shelterDismantleTarget=4;c.shelterConstructionSuspended=true;
   S.priorities={...S.priorities,artigianato:0};
   S.day+=1;Math.random=()=>.95;
   const before=c.infrastructure.ripari;
   CivEngine.workRegion(r,'r1',seasons[season()]);
   const used=c.last?.workByActivity?.smontaggio||0;
   return used>0&&c.infrastructure.ripari<before&&c.shelterDismantleTarget<4&&
      (c.last?.equipment?.dismantling?.workUsed||0)===used &&
      !(c.last?.equipment?.infrastructureWork?.ripari>0) &&
      Number.isFinite(r.material)&&Number.isFinite(r.wood);
  } finally {Math.random=random;S=original;WorldGen.install(original.world);}
 });
 check("preparazione_migrazione_collettiva", () => {
  const original=S,selected=ui.selected,originalPlan=RouteEngine.plan,originalMarine=RouteEngine.marine,stored=localStorage.getItem("miociv-v162-unified-pilot-local");
  try {
   S=JSON.parse(JSON.stringify(original));S.pending=null;ui.selected='r1';
   const r=S.regions.r1,c=CivEngine.ensure(r);EquipmentEngine.ensure(c);
   const population=r.pop;
   if(!(population>0))return false;
   c.infrastructure.ripari=6;c.shelterRecovery={wood:6,material:3};
   RouteEngine.plan=()=>({days:2,path:['r1','r2'],km:10});
   RouteEngine.marine=()=>false;
   showRelocateCamp();
   const mode=document.getElementById('relocatePrepMode');
   if(!mode)return false;
   mode.value='thorough';
   const submit=document.getElementById('confirmRelocate');
   if(!submit||submit.disabled)return false;
   submit.click();
   if(c.shelterRelocation?.mode!=='thorough'||Math.abs(c.shelterDismantleTarget-6)>1e-9||!c.shelterConstructionSuspended||r.pop!==population)return false;
   showRelocateCamp();
   const blocked=!!document.getElementById('confirmRelocate')?.disabled;
   const cancel=document.getElementById('cancelRelocatePreparation');
   if(!blocked||!cancel)return false;
   cancel.click();
   return !c.shelterRelocation&&c.shelterDismantleTarget===0&&r.pop===population;
  } finally {
   RouteEngine.plan=originalPlan;RouteEngine.marine=originalMarine;
   if(stored===null)localStorage.removeItem("miociv-v162-unified-pilot-local");else localStorage.setItem("miociv-v162-unified-pilot-local",stored);
   S=original;ui.selected=selected;WorldGen.install(original.world);closeModal();
  }
 });
 check("game_export_json", () => {
  const click = HTMLAnchorElement.prototype.click, pending = S.pending,
   chain = ui.decisionChainActive;
  let captured = null;
  try {
   S.pending = null; ui.decisionChainActive = false;
   HTMLAnchorElement.prototype.click = function() { captured = this.download; };
   exportGame();
   return typeof captured === "string" && captured.endsWith(".json");
  } finally {
   HTMLAnchorElement.prototype.click = click;
   S.pending = pending; ui.decisionChainActive = chain;
  }
 });
 check("15_albe_senza_eventi_nativi", () => {
  const before=S;
  try {
   S=JSON.parse(JSON.stringify(before));
   S.pending=null;S.expeditions=[];S.expeditionReports=[];S.returnDecisions=[];S.unifiedCatalog.events=[];
   const initial=S.day;
   for(let i=0;i<15;i++)if(!tick()||S.pending)return false;
   return S.day===initial+15 && S.unifiedCatalog.events.length===0;
  } finally { S=before;WorldGen.install(before.world); }
 });
 check("720_albe_demografia_reale", () => {
  // Scenario Excel artico (r10), alimentazione uguale e controllata ogni alba
  // per isolare il freddo dalla fame. Il resto usa tick e motori reali.
  const original=S,random=Math.random,discoveryStep=ClothingDiscovery.step,results=[];
  const originalClimate=EXCEL_REGION_MODEL.regions.r10.clima;
  let seed=1945;
  function fixedRandom(){seed=(seed*1664525+1013904223)>>>0;return seed/4296167296;}
  try {
   ClothingDiscovery.step=()=>false;
   for(const climate of ['Temperato','Freddo','Artico'])for(const kind of ['none','rudimentary','sewn']){
    S=baseState('excel');
    EXCEL_REGION_MODEL.regions.r10.clima=climate;
    S.pending=null;S.expeditions=[];S.expeditionReports=[];S.returnDecisions=[];
    S.unifiedCatalog.events=[];S.eventPack.events=[];
    S.regions.r1.pop=0;S.regions.r1.civ=CivEngine.createState(0);
    const region=S.regions.r10;
    region.pop=200;region.civ=CivEngine.createState(200);region.known=2;
    region.material=3000;region.animalMaterial=3000;region.wood=1200;region.food=5000;
    const c=CivEngine.ensure(region);
    c.clothing={rudimentary:kind==='rudimentary'?200:0,sewn:kind==='sewn'?200:0};
    c.craftGroupPriorities.clothing=kind==='none'?0:1;
    c.craftGroupPriorities.equipment=2;
    S.unlocked.infrastrutture=false;
    S.priorities={...S.priorities,caccia:0,raccolta:0,estrazione:0,artigianato:1};
    S.technologyProgress={'cucitura-pelli':{knowledge:kind==='sewn'?'known':'unknown',evidence:0,craftPractice:0,attempts:0,use:0}};
    S.demographySeason=DemographySeasonEngine.initial();
    let deaths=0,expectedExposure=0,materialsCrafted=0,forcedDecisions=0;
    seed=1945;Math.random=fixedRandom;
    for(let day=0;day<720;day++){
     if(S.pending){forcedDecisions++;S.pending=null;}
     // Razione esterna identica nei tre gruppi; non è produzione spontanea.
     FoodLotEngine.add(region,'collaudo-razioni-controllate','vegetal',Math.max(1000,region.pop*10),'naturalDried');FoodLotEngine.sync(region);
     const before=S.day;
     tick();
     if(S.day!==before+1)throw Error('Alba non avanzata a '+day+' nello scenario '+kind);
     deaths+=Math.max(0,Number(region.civ?.last?.exposureDeaths)||0);
     materialsCrafted+=Math.max(0,Number(region.civ?.last?.clothing?.usedMaterials)||0);
     const risk=clamp(region.civ.last?.coldExposure?.rate||0,0,1);
     const distribution=ClothingEngine.distribution(region.civ,risk);
     const sexes=DemographySex.ensure(region.civ);
     for(const sex of ['m','f'])for(let month=0;month<sexes[sex].length;month++)
      expectedExposure+=(sexes[sex][month]||0)*(distribution.rates[sex][month]||0)*DemographyV119.vulnerability(month);
    }
    results.push({climate,kind,days:720,exposureDeaths:deaths,expectedExposure,
      pop:region.pop,food:region.food,material:region.material,
      animalMaterial:region.animalMaterial,materialsCrafted,forcedDecisions});
   }
   const report=document.createElement('pre');report.id='miociv-720-report';
   report.textContent=JSON.stringify(results);document.body.appendChild(report);
   return results.length===9 && results.every(x=>x.days===720&&x.pop>0&&x.expectedExposure>0&&Number.isFinite(x.exposureDeaths)&&Number.isFinite(x.materialsCrafted))
     &&['Temperato','Freddo','Artico'].every(climate=>{
      const sample=results.filter(x=>x.climate===climate);
      return sample.length===3 && sample[0].expectedExposure>sample[1].expectedExposure
       &&sample[1].expectedExposure>sample[2].expectedExposure
       &&sample[0].materialsCrafted===0&&sample[1].materialsCrafted>=sample[2].materialsCrafted;
     })
     &&results.filter(x=>x.kind==='none')[0].expectedExposure<
       results.filter(x=>x.kind==='none')[1].expectedExposure
     &&results.filter(x=>x.kind==='none')[1].expectedExposure<
       results.filter(x=>x.kind==='none')[2].expectedExposure;
  } finally {Math.random=random;ClothingDiscovery.step=discoveryStep;S=original;WorldGen.install(original.world);EXCEL_REGION_MODEL.regions.r10.clima=originalClimate;}
 });
 const probe = document.createElement("pre");
 probe.id = "miociv-runtime-probe"; probe.textContent = JSON.stringify(result);
 document.body.appendChild(probe);
})();
'''
ATLAS = r'''
(function() {
 const result = {};
 if(window.__miocivEarlyErrors?.length)result.boot_exception=window.__miocivEarlyErrors.join(" | ");
 function check(id,fn){try{result[id]=!!fn();}catch(e){result[id]="ERROR: "+e.message;}}
 check("studio_visible",()=>document.body.classList.contains("atlas-studio-mode") && !!document.getElementById("atlasStudioApp"));
 check("catalog_api",()=>typeof AtlasCatalogAPI==="object" && typeof AtlasCatalogAPI.snapshot==="function" && typeof AtlasCatalogAPI.validate==="function");
 check("embedded_events",()=>{const x=JSON.parse(document.getElementById("atlasEmbeddedProjectData").textContent);return x.catalog.events.length===64 && x.institutions.institutions.length===4 && x.religions.contexts.length===20;});
 check("project_contract",()=>typeof MioCivAtlasProject==="object" && typeof MioCivAtlasProject.exportProject==="function" && typeof MioCivAtlasProject.validate==="function");
 check("project_export",()=>{const x=MioCivAtlasProject.exportProject();return !!x && x.events.events.length===64 && x.institutions.institutions.length===4 && x.religions.contexts.length===20;});
 check("universal_registry",()=>AtlasUniversalRegistry.valid() && AtlasUniversalRegistry.data.parameters.length===128 && AtlasUniversalRegistry.data.operations.length===32);
 check("local_storage",()=>{const k="__miociv_smoke",old=localStorage.getItem(k);try{localStorage.setItem(k,"ok");return localStorage.getItem(k)==="ok";}finally{if(old===null)localStorage.removeItem(k);else localStorage.setItem(k,old);}});
 const probe=document.createElement("pre");probe.id="miociv-runtime-probe";probe.textContent=JSON.stringify(result);document.body.appendChild(probe);
})();
'''

def main():
    chrome = (shutil.which("google-chrome") or shutil.which("chromium")
              or shutil.which("chromium-browser"))
    if not chrome:
        print("SKIP: Chromium non installato")
        return 0
    for label, filename, probe in [
        ("gioco", "MioCiv_Gioco_Modulare_CANDIDATO.html", GAME),
        ("atlante", "MioCiv_Atlante_Modulare_CANDIDATO.html", ATLAS),
    ]:
        original = (ROOT / "dist" / filename).read_bytes()
        if label == "gioco":
            project = json.loads((ROOT / "src/atlante/dati/atlasEmbeddedProjectData.json").read_text(encoding="utf-8"))
            events = [x for x in project["catalog"]["events"] if x["id"] in ("cucitura-pelli-caccia", "cucitura-pelli-artigianato")]
            if len(events) != 2:
                raise ValueError("Mancano i due eventi Cucitura nel progetto Atlante")
            probe = probe.replace("__CUCITURA_EVENTS__", json.dumps({"schema":project["catalog"]["schema"], "version":"collaudo-cucitura", "events":events},ensure_ascii=False))
            tech = json.loads((ROOT / "src/atlante/dati/technologyCatalogData.json").read_text(encoding="utf-8"))
            probe = probe.replace("__TECH_CATALOG__", json.dumps(tech,ensure_ascii=False))

        idx = original.rfind(b"</body>")
        if idx == -1:
            raise ValueError(label + " privo di </body>")
        if label == "atlante":
            capture = b'<script>window.__miocivEarlyErrors=[];window.addEventListener("error",function(e){window.__miocivEarlyErrors.push(e.message+" @ "+e.lineno+":"+e.colno)});window.addEventListener("unhandledrejection",function(e){window.__miocivEarlyErrors.push(String(e.reason))});</script>'
            original = original.replace(b"<head>",b"<head>"+capture,1)
            idx = original.rfind(b"</body>")
        injected = original[:idx] + ("<script>" + probe + "</script>").encode("utf-8") + original[idx:]
        with tempfile.TemporaryDirectory(prefix="miociv-browser-probe-") as folder:
            temp = Path(folder) / filename
            temp.write_bytes(injected)
            args = [
                chrome, "--headless=new", "--no-sandbox", "--disable-gpu",
                "--disable-dev-shm-usage", "--disable-background-networking",
                "--no-first-run", "--no-default-browser-check", "--dump-dom", temp.as_uri(),
            ]
            run = subprocess.run(args, capture_output=True, text=True, timeout=180)
            if run.returncode:
                raise RuntimeError(label + " chromium status " + str(run.returncode) +
                                   " " + run.stderr[-1500:])
            match = re.search(r'<pre id="miociv-runtime-probe">([\s\S]*?)</pre>', run.stdout)
            if not match:
                raise RuntimeError(label + ": runtime probe non eseguita")
            findings = json.loads(html.unescape(match.group(1)))
            if label == "gioco":
                comparison = re.search(r'<pre id="miociv-720-report">([\s\S]*?)</pre>', run.stdout)
                if comparison:
                    print("RISULTATI 720 ALBE:", html.unescape(comparison.group(1)))
            for k, v in findings.items():
                print(("PASS" if v is True else "FAIL") + " BROWSER " + label + " " + k +
                      " " + str(v))
            if not findings or any(value is not True for value in findings.values()):
                raise AssertionError(label + ": una o piu verifiche funzionali non superate")
    return 0

if __name__ == "__main__":
    try:
        sys.exit(main())
    except (ValueError, RuntimeError, AssertionError, subprocess.TimeoutExpired) as err:
        print("FAIL BROWSER: " + str(err), file=sys.stderr)
        sys.exit(1)
