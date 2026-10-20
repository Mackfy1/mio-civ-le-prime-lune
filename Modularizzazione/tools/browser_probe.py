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
 check("native_registry", () => Object.keys(NativeSlotRegistry).length >= 43);

 check("social_all_11_tuning_and_rejection", () => {
  const old = S.unifiedCatalog;
  const data = JSON.parse(JSON.stringify(old));
  const byId = id => { const item=data.events.find(e=>e.id===id);if(!item)throw Error("missing "+id);return item; };
  byId("prima-voce").foundation={
   authorityPoints:{chief:-2,council:2,assembly:3,guides:1},
   criteria:{chief:{forza:{deltas:{force:-2,openness:1},learningFactor:1.03}}}
  };
  byId("prima-voce").nativeStartDay=15;
  byId("criteri-guide").title="I criteri modificabili";
  byId("primo-patto").customRules={scorte_comuni:"fragili",sostegno_giovani:"adulti"};
  byId("primo-patto").tutelaPriority=2;
  byId("primo-patto").nativeStartDay=195;
  byId("primo-boccone").foodChoiceRules={pari:"giovani",giovani:"fragili",adulti:"pari",fragili:"adulti"};
  byId("primo-boccone").nativeStartDay=255;
  byId("memoria-scorte").reserveDays={stagionale:17,inverno:48,emergenza:34};
  byId("memoria-scorte").nativeStartDay=4;
  byId("oltre-visibile").nativeStartDay=101;
  byId("uno-molti").philosophyPoints={comune:3,autonomia:-3,reciprocita:1,aperto:0};
  byId("uno-molti").collectiveGuaranteePercent=41;
  byId("uno-molti").nativeStartDay=735;
  byId("confini").philosophyPoints={apertura:3,prudenza:1,chiusura:-3,aperto:0};
  byId("confini").nativeStartDay=1820;
  byId("via-forza").philosophyPoints={determinazione:-3,mediazione:3,misura:1,aperto:0};
  byId("via-forza").nativeStartDay=2900;
  byId("peso-scelta").traditionWeights={razioni:2,garanzia:1,cacciatori:-1,accesso_lavoro:2,scorte:3,tutela:1};
  byId("peso-riforma").nativeStartDay=3190;
  byId("peso-riforma").workReform={adapt:"femmine",reform:"maschi"};
  byId("peso-riforma").rationReform={adapt:"adulti",reform:"giovani"};
  byId("peso-riforma").guaranteeReform={adapt:18,reform:39};
  byId("peso-riforma").hunterReform={adapt:21,reform:0};
  byId("peso-riforma").stockReform={adapt:"stagionale",reform:"inverno"};
  byId("peso-riforma").protectionReform={adapt:3,reform:null};
  try {
   const valid=UnifiedCatalog44.clean(data);
   S.unifiedCatalog=valid;
   if(SocialEngine.activationDay("uno-molti",720)!==735 ||
      SocialEngine.activationDay("peso-riforma",3150)!==3190 ||
      SocialEngine.leadershipConfiguration().authorityPoints.chief!==-2)return false;
   const saved=JSON.parse(JSON.stringify(S));
   if(saved.unifiedCatalog.events.find(e=>e.id==="primo-boccone")?.foodChoiceRules?.pari!=="giovani")return false;
   const malformed=JSON.parse(JSON.stringify(valid));
   malformed.events.find(e=>e.id==="peso-riforma").guaranteeReform.adapt=101;
   try { UnifiedCatalog44.clean(malformed);return false; }catch(_){}
   return true;
  } finally {S.unifiedCatalog=old;}
 });

 check("social_real_engine_tuned_choices", () => {
  const original=S;
  try {
   S=JSON.parse(JSON.stringify(original)); S.social=SocialEngine.initial();
   S.unifiedCatalog=JSON.parse(JSON.stringify(original.unifiedCatalog));
   const set=(id,key,val)=>{const e=S.unifiedCatalog.events.find(e=>e.id===id);if(!e)throw Error(id);e[key]=val;};
   set("prima-voce","foundation",{authorityPoints:{chief:-2,council:1,assembly:2,guides:3},
    criteria:{chief:{forza:{deltas:{force:-2,openness:1},learningFactor:1.03}}}});
   set("via-forza","philosophyPoints",{determinazione:-3,mediazione:3,misura:0,aperto:0});
   set("confini","philosophyPoints",{apertura:3,prudenza:0,chiusura:-3,aperto:0});
   set("uno-molti","philosophyPoints",{comune:3,autonomia:-3,reciprocita:0,aperto:0});
   set("uno-molti","collectiveGuaranteePercent",41);
   SocialEngine.adoptInstitution("chief");
   if(S.social.philosophyScores.authority!==-2)return false;
   SocialEngine.adoptInstitutionSelection("forza");
   if(S.social.philosophyScores.force!==-2||S.social.philosophyScores.openness!==1)return false;
   SocialEngine.adoptForce("mediazione",{regionId:"r1",kind:"test",dangers:{encounters:1,wounded:0,fatalities:0,expeditionFauna:0,lost:0,injured:0,disputes:0}});
   if(S.social.philosophyScores.force!==1)return false;
   SocialEngine.adoptForeign("apertura",{regionId:"r1"});
   if(S.social.philosophyScores.openness!==4)return false;
   const context={regionId:"r1",recordedDays:4,scarcityDays:1,popular:[],pact:{choice:"scorte_comuni"},foodRule:"pari"};
   SocialEngine.adoptCollective("comune",context);
   if(S.social.collectiveChoice?.effect?.floor!==0.41 ||
    S.social.philosophyScores.individualism!==3)return false;
   const before=S.social.philosophyScores.individualism;
   SocialEngine.adoptCollective("comune",context);
   return S.social.philosophyScores.individualism===before;
  } finally { S=original; }
 });

 check("social_food_stock_pact_and_reforms", () => {
  const original=S;
  try {
   S=JSON.parse(JSON.stringify(original));S.social=SocialEngine.initial();
   S.unifiedCatalog=JSON.parse(JSON.stringify(original.unifiedCatalog));
   const config=(id,key,value)=>{const e=S.unifiedCatalog.events.find(e=>e.id===id);if(!e)throw Error(id);e[key]=value;};
   config("memoria-scorte","reserveDays",{stagionale:17,inverno:48,emergenza:34});
   config("primo-patto","customRules",{sostegno_giovani:"adulti"});
   config("primo-boccone","foodChoiceRules",{pari:"fragili",giovani:"giovani",adulti:"adulti",fragili:"pari"});
   config("peso-scelta","traditionWeights",{razioni:3,garanzia:0,cacciatori:0,accesso_lavoro:0,scorte:0,tutela:0});
   config("peso-riforma","workReform",{adapt:"femmine",reform:"maschi"});
   config("peso-riforma","rationReform",{adapt:"giovani",reform:"fragili"});
   config("peso-riforma","guaranteeReform",{adapt:42,reform:17});
   config("peso-riforma","hunterReform",{adapt:23,reform:0});
   config("peso-riforma","stockReform",{adapt:"stagionale",reform:"inverno"});
   config("peso-riforma","protectionReform",{adapt:3,reform:null});
   if(StockEngine.days("stagionale")!==17||StockEngine.days("inverno")!==48||StockEngine.days("emergenza")!==34)return false;
   SocialEngine.adoptFirstPact("sostegno_giovani",{regionId:"r1",kind:"test",scarcityDays:2});
   if(S.foodCustom?.rule!=="adulti")return false;
   SocialEngine.resolve({eventId:"food-rights"},0,["Condivisione","", "pari"]);
   if(S.foodCustom?.rule!=="fragili")return false;
   const ration=SocialEngine.traditionChanges({kind:"razioni",rule:"fragili"});
   const guarantee=SocialEngine.traditionChanges({kind:"garanzia",floor:0.25});
   const hunters=SocialEngine.traditionChanges({kind:"cacciatori"});
   const work=SocialEngine.traditionChanges({kind:"accesso_lavoro",job:"raccolta",mode:"tutti"});
   if(ration.adapt.rule!=="giovani"||ration.reform.rule!=="fragili"||
      guarantee.adapt.floor!==0.42||guarantee.reform.floor!==0.17||
      hunters.adapt.floor!==0.23||hunters.reform.floor!==0||
      work.adapt.rule!=="femmine"||work.reform.rule!=="maschi")return false;
   StockEngine.choose("stagionale"); // Sblocca le politiche tramite la scelta nativa, non mediante bypass.
   const stock=SocialEngine.traditionChanges({kind:"scorte",regionId:"r1"});
   const protection=SocialEngine.traditionChanges({kind:"tutela",regionId:"r1",species:"Lupo"});
   if(stock.adapt.policy!=="stagionale"||stock.reform.policy!=="inverno"||
      protection.adapt.priority!==3||protection.reform.priority!==null)return false;
   const withWeights=SocialEngine.traditionCandidates().find(x=>x.id==="razioni")?.weight;
   config("peso-scelta","traditionWeights",{razioni:0,garanzia:0,cacciatori:0,accesso_lavoro:0,scorte:0,tutela:0});
   const noWeights=SocialEngine.traditionCandidates().find(x=>x.id==="razioni")?.weight;
   return typeof withWeights==="number"&&Math.abs((withWeights-noWeights)-3)<0.00001;
  } finally {S=original;}
 });

 check("social_tradition_actual_reform", () => {
  const original=S;
  try {
   S=JSON.parse(JSON.stringify(original)); S.social=SocialEngine.initial();
   S.unifiedCatalog=JSON.parse(JSON.stringify(original.unifiedCatalog));
   const e=S.unifiedCatalog.events.find(e=>e.id==="peso-riforma");
   e.rationReform={adapt:"adulti",reform:"giovani"};
   S.foodCustom=FoodDistributionEngine.normalize(S.foodCustom);
   S.foodCustom.rule="pari";S.foodCustom.decided=true;S.foodCustom.day=S.day;
   const ctx=SocialEngine.traditionContext("razioni");
   if(ctx?.target?.kind!=="razioni")return false;
   SocialEngine.adoptTradition("adattare",ctx);
   const rule=S.foodCustom.rule;
   const once=S.social.formative.tradition;
   SocialEngine.adoptTradition("adattare",ctx);
   return rule==="adulti"&&once===true&&S.foodCustom.rule==="adulti";
  } finally { S=original; }
 });

 check("social_import_and_save_roundtrip", () => {
  const original=S, key="miociv-v162-unified-pilot-local",old=localStorage.getItem(key);
  try {
   S=JSON.parse(JSON.stringify(original));S.pending=null;S.eventLab.enabled=false;
   const catalogue=JSON.parse(JSON.stringify(S.unifiedCatalog));
   catalogue.events.find(e=>e.id==="prima-voce").nativeStartDay=21;
   catalogue.events.find(e=>e.id==="uno-molti").collectiveGuaranteePercent=47;
   catalogue.events.find(e=>e.id==="primo-boccone").foodChoiceRules={
    pari:"adulti",giovani:"giovani",adulti:"pari",fragili:"fragili"};
   const n=UnifiedCatalog44.install(catalogue);
   const disk=JSON.parse(localStorage.getItem(key)||"null");
   const restored=load();
   return n>=44&&disk?.unifiedCatalog?.events?.find(e=>e.id==="prima-voce")?.nativeStartDay===21&&
    disk?.unifiedCatalog?.events?.find(e=>e.id==="uno-molti")?.collectiveGuaranteePercent===47&&
    restored?.unifiedCatalog?.events?.find(e=>e.id==="primo-boccone")?.foodChoiceRules?.pari==="adulti";
  } finally {
   S=original;
   if(old===null)localStorage.removeItem(key);else localStorage.setItem(key,old);
  }
 });

 check("predator_3_cards_effects_save_and_validation", () => {
  const original=S, oldRandom=PredatorIncidentEngine.random;
  const kinds=[["campo","uscite"],["caccia","ritirata"],["raccolta","prudenza"]];
  try {
   const baseline=JSON.parse(JSON.stringify(original));
   for(const [location,choiceId] of kinds){
    S=JSON.parse(JSON.stringify(baseline));S.pending=null;
    const id="predatore-"+location, card=S.unifiedCatalog.events.find(e=>e.id===id);
    if(!card||card.kind!=="predator")return false;
    card.predatorRiskPercent=0;
    if(!UnifiedCatalog44.clean(S.unifiedCatalog).events.find(e=>e.id===id))return false;
    const event=PredatorIncidentEngine.event({regionId:"r1",species:"Lupo",location});
    const index=event.choices.findIndex(ch=>ch[2]===choiceId);
    if(index<0)return false;
    const before=S.regions.r1.pop;
    PredatorIncidentEngine.random=()=>0;
    const result=PredatorIncidentEngine.resolve({regionId:"r1",species:"Lupo",aggression:100,location},index,event.choices[index]);
    if(!result||result.injured!==0||result.dead!==0||S.regions.r1.pop!==before)return false;
    const interruptions=S.regions.r1.civ?.predatorInterruptions||[];
    if(!interruptions.some(e=>e.activity===(choiceId==="uscite"?"esterno":location)))return false;
    if(!JSON.parse(JSON.stringify(S)).unifiedCatalog.events.some(e=>e.id===id&&e.predatorRiskPercent===0))return false;
    card.predatorRiskPercent=201;
    try {UnifiedCatalog44.clean(S.unifiedCatalog);return false;}catch(_){}
   }
   return true;
  } finally {PredatorIncidentEngine.random=oldRandom; S=original;}
 });

 check("predator_risk_nondefault_changes_native_outcome", () => {
  const original=S, oldRandom=PredatorIncidentEngine.random;
  try {
   const state=JSON.parse(JSON.stringify(original));
   const outcomes=[];
   for(const percent of [0,200]){
    S=JSON.parse(JSON.stringify(state));S.pending=null;
    S.unifiedCatalog.events.find(e=>e.id==="predatore-campo").predatorRiskPercent=percent;
    const p={regionId:"r1",species:"Lupo",aggression:100,location:"campo"};
    const event=PredatorIncidentEngine.event(p);
    const decision=event.choices[0];
    PredatorIncidentEngine.random=()=>0.05;
    const before=S.regions.r1.pop;
    const result=PredatorIncidentEngine.resolve(p,0,decision);
    outcomes.push({percent,injured:result?.injured,dead:result?.dead,before,after:S.regions.r1.pop});
   }
   return outcomes[0].injured===0&&outcomes[0].dead===0 &&
    (outcomes[1].injured>0||outcomes[1].dead>0) &&
    outcomes[1].after<=outcomes[1].before;
  } finally {PredatorIncidentEngine.random=oldRandom; S=original;}
 });

 check("expedition_five_extra_delay_and_observations", () => {
  const before=S;
  const events=["sentiero","acqua","orientamento","fauna","isolamento"];
  try {
   const baseline=JSON.parse(JSON.stringify(before));
   for(const key of events){
    S=JSON.parse(JSON.stringify(baseline));
    const card=S.unifiedCatalog.events.find(x=>x.id==="sped-"+key);
    if(!card||card.kind!=="expedition")return false;
    card.expeditionExtraDelay=4;
    if(!UnifiedCatalog44.clean(S.unifiedCatalog).events.some(x=>x.id===card.id&&x.expeditionExtraDelay===4))return false;
    const region="r1",crew=4;
    const exp={region,from:region,phase:"travel",delay:0,survivors:crew,crew,injured:0,
      carriedEquipment:2,started:S.day,triggered:[],eventObservations:[],
      food:50,departureSkill:50,departureEquipment:1,riskLastIndex:20,foragingDays:0};
    const p={eventId:key,context:{region,species:"Lupo",phase:"travel"}};
    applyExpeditionEventChoice(exp,p,0);
    if(exp.delay<4||!exp.triggered.includes(key)||exp.survivors!==crew)return false;
    if(["sentiero","acqua","orientamento"].includes(key)&&exp.eventObservations.length!==1)return false;
    if(key==="isolamento"&&(!exp.foragingSession||exp.foragingDays!==2))return false;
    card.expeditionExtraDelay=6;
    try{UnifiedCatalog44.clean(S.unifiedCatalog);return false;}catch(_){}
   }
   return true;
  } finally {S=before;}
 });

 check("expedition_five_delay_difference", () => {
  const original=S;
  try {
   for(const name of ["sentiero","acqua","orientamento","fauna","isolamento"]){
    const values=[];
    for(const delay of [0,5]){
     S=JSON.parse(JSON.stringify(original));
     S.unifiedCatalog.events.find(x=>x.id==="sped-"+name).expeditionExtraDelay=delay;
     const e={region:"r1",phase:"travel",delay:0,survivors:4,crew:4,started:S.day,triggered:[],eventObservations:[],food:50,carriedEquipment:2,departureSkill:40,departureEquipment:1,riskLastIndex:20};
     applyExpeditionEventChoice(e,{eventId:name,context:{region:"r1",phase:"travel",species:"Lupo"}},0);
     values.push({delay:e.delay,observations:JSON.stringify(e.eventObservations)});
    }
    if(values[1].delay-values[0].delay!==5||values[1].observations!==values[0].observations)return false;
   }
   return true;
  }finally{S=original;}
 });

 check("return_and_signal_catalog_validation", () => {
  const catalog=JSON.parse(JSON.stringify(S.unifiedCatalog));
  const ret=catalog.events.find(e=>e.id==="campo-abbandonato");
  if(!ret)return false;
  ret.returnSurvival={minimumPercent:62};
  const limits={"prede-non-trovate":5,"morale-fragile":40,
    "spedizione-richiede-attenzione":90,"avvicinarsi-dell-inverno-v1-42":18,
    "la-fame-si-avvicina":4,"condizioni-avverse":5,
    "tracce-nel-territorio":6,"materiali-superficiali-osservati":7};
  for(const [id,value] of Object.entries(limits)){
   const entry=catalog.events.find(e=>e.id===id);if(!entry)return false;
   entry.nativeThreshold=value;
  }
  const valid=UnifiedCatalog44.clean(catalog);
  if(valid.events.find(e=>e.id==="campo-abbandonato")?.returnSurvival?.minimumPercent!==62)return false;
  for(const [id,value] of Object.entries(limits))if(valid.events.find(e=>e.id===id)?.nativeThreshold!==value)return false;
  const broken=JSON.parse(JSON.stringify(valid));
  broken.events.find(e=>e.id==="campo-abbandonato").returnSurvival.minimumPercent=101;
  try{UnifiedCatalog44.clean(broken);return false;}catch(_){}
  broken.events.find(e=>e.id==="campo-abbandonato").returnSurvival.minimumPercent=62;
  broken.events.find(e=>e.id==="morale-fragile").nativeThreshold=101;
  try{UnifiedCatalog44.clean(broken);return false;}catch(_){}
  return ["origine-esploratori","origine-mandrie","origine-nuove-terre","origine-oltre-orizzonte"]
    .every(id=>valid.events.some(e=>e.id===id&&e.kind==="origin"));
 });

 check("last_11_native_catalog_and_contracts", () => {
  const ids=["un-animale-nei-dintorni","la-vita-segue-il-suo-corso","prelievo-scorte-spedizione","rimedi-insufficienti","fame-cibo-disponibile-ma-protetto","tutorial-lavoro","resoconto-spedizione","il-cambio-di-stagione","situazioni-correnti-v1-41","arrivi-ritorni-trasferimenti","prede-tornate"];
  const raw=JSON.parse(JSON.stringify(S.unifiedCatalog));
  const old=new Map(ids.map(id=>[id,raw.events.find(e=>e.id===id)]));
  if([...old.values()].some(e=>!e||e.mode!=="native-presentation"||e.choices.length!==0))return false;
  const cloned=UnifiedCatalog44.clean(raw);
  if(!ids.every(id=>cloned.events.some(e=>e.id===id)))return false;
  for(const id of ids){
   const modified=JSON.parse(JSON.stringify(raw));
   const card=modified.events.find(e=>e.id===id);
   card.title="Avviso modificabile "+id;
   card.text="Testo personalizzato di prova";
   const clean=UnifiedCatalog44.clean(modified);
   if(clean.events.find(e=>e.id===id).title!==card.title)return false;
   const attack=JSON.parse(JSON.stringify(modified));
   attack.events.find(e=>e.id===id).activation.engine="fake";
   try{UnifiedCatalog44.clean(attack);return false;}catch(_){}
  }
  return true;
 });

 check("return_survival_real_migration", () => {
  const original=S, oldRoute=moveRoute;
  try {
   const outcomes=[];
   for(const percentage of [0,70]){
    S=JSON.parse(JSON.stringify(original));
    S.unifiedCatalog.events.find(e=>e.id==="campo-abbandonato").returnSurvival={minimumPercent:percentage};
    S.migrations=[];
    const src=S.regions.r1;src.food=0;
    const destination=Object.keys(S.regions).find(id=>id!=="r1");
    if(!destination)return false;
    moveRoute=()=>({days:4,path:["r1",destination]});
    const group={from:"r1",target:destination,people:10,started:S.day,ageManifest:null,tools:{}};
    const pending={kind:"abandoned-return",group};
    const presentation=abandonedReturnEvent(pending);
    if(!presentation?.choices?.[1])return false;
    resolveAbandonedReturn(1,pending);
    const arrival=S.migrations.at(-1);
    outcomes.push({survivors:arrival?.survivors,hungerLoss:arrival?.hungerLoss,days:arrival?.travelDays});
   }
   return outcomes[0].survivors===0&&outcomes[1].survivors===7&&
    outcomes[1].hungerLoss===3&&outcomes[0].days===4;
  }finally{moveRoute=oldRoute;S=original;}
 });
 check("dynamic_hunting_warning_threshold", () => {
  const original=S;
  try {
   S=JSON.parse(JSON.stringify(original));
   const card=S.unifiedCatalog.events.find(e=>e.id==="prede-non-trovate");
   card.nativeThreshold=7;
   if(HuntingWatch.threshold!==7)return false;
   card.nativeThreshold=2;
   return HuntingWatch.threshold===2;
  }finally{S=original;}
 });

 check("signal_morale_and_expedition_thresholds_real", () => {
  const original=S;
  try {
   S=JSON.parse(JSON.stringify(original));
   const card=id=>S.unifiedCatalog.events.find(e=>e.id===id);
   S.morale=47;card("morale-fragile").nativeThreshold=48;
   if(!CommunitySignals.morale().low)throw Error("morale true threshold failed");
   card("morale-fragile").nativeThreshold=40;
   if(CommunitySignals.morale().low)throw Error("morale false threshold failed");
   S.expeditions=[{crew:3,survivors:3,food:999,injured:0,hungerDays:0,
    phase:"return",phaseProgress:0,travelDays:3,expectedDays:2,delay:0,remainingDays:3}];
   const e=S.expeditions[0],remaining=remainingExpeditionDays(e);
   const required=e.survivors*DAILY_RATION*Math.max(1,remaining);
   e.food=required*0.6;
   card("spedizione-richiede-attenzione").nativeThreshold=80;
   const yes=CommunitySignals.expedition().some(x=>x.expedition===e&&x.lowFood);
   card("spedizione-richiede-attenzione").nativeThreshold=40;
   const no=CommunitySignals.expedition().some(x=>x.expedition===e&&x.lowFood);
   if(!(yes&&!no))throw Error("expedition yes="+yes+" no="+no+" need="+required+" food="+e.food+" n="+remaining+" outcomes="+JSON.stringify(CommunitySignals.expedition()));return true;
  }finally{S=original;}
 });
 check("automatic_expedition_observation_thresholds", () => {
  const original=S;
  try{
   S=JSON.parse(JSON.stringify(original));
   const cfg={condizioni:{"id":"condizioni-avverse",value:9,key:"pericoli"},
    materiali:{"id":"materiali-superficiali-osservati",value:8,key:"materiali"}};
   for(const [event,test] of Object.entries(cfg)){
    S.unifiedCatalog.events.find(e=>e.id===test.id).nativeThreshold=test.value;
    const exp={region:"r1",delay:0,eventObservations:[],started:S.day,triggered:[],log:[]};
    resolveAutomaticExpeditionEvent(exp,event,{id:"r1",unknown:[]});
    if(!exp.eventObservations.some(o=>o.key===test.key&&o.progress===test.value))return false;
   }
   return true;
  }finally{S=original;}
 });

 check("signal_hunger_threshold_real", () => {
  const original=S;
  try{
   S=JSON.parse(JSON.stringify(original));
   const r=S.regions.r1,c=CivEngine.ensure(r),need=CivEngine.ration(c);
   if(r.pop<=0||need<=0)return false;
   c.last={...(c.last||{}),lastAlba:S.day,rationShortfall:false,stockRestricted:false};
   S.policy="libero";r.local??={};r.local.policy="libero";
   r.food=need*4;
   const card=S.unifiedCatalog.events.find(e=>e.id==="la-fame-si-avvicina");
   card.nativeThreshold=5;
   const yes=CommunitySignals.food().some(x=>x.region==="r1");
   card.nativeThreshold=3;
   const no=CommunitySignals.food().some(x=>x.region==="r1");
   return yes&&!no;
  }finally{S=original;}
 });
 check("signal_winter_threshold_real", () => {
  const original=S,oldNext=SeasonalPlanning.next;
  try{
   S=JSON.parse(JSON.stringify(original));
   SeasonalPlanning.next=()=>({index:3,left:20});
   const r=S.regions.r1;r.food=0;r.pop=Math.max(1,r.pop);
   const card=S.unifiedCatalog.events.find(e=>e.id==="avvicinarsi-dell-inverno-v1-42");
   card.nativeThreshold=21;
   const yes=!!SeasonalPlanning.signal();
   card.nativeThreshold=19;
   const no=!!SeasonalPlanning.signal();
   return yes&&!no;
  }finally{SeasonalPlanning.next=oldNext;S=original;}
 });

 check("origin_four_native_eligibility_preserved", () => {
  const world=WorldGen.generate("test-origin-20261020");
  const eligible=OriginEngine.eligible(world);
  if(!eligible||!Array.isArray(eligible.dangerous)||!Array.isArray(eligible.herds))return false;
  for(const requested of ["nuove-terre","oltre-orizzonte","esploratori","mandrie"]){
   const w=WorldGen.generate("test-origin-20261020");
   const possible=OriginEngine.eligible(w);
   const result=OriginEngine.assign(w,requested);
   const allowed=requested==="nuove-terre"||requested==="oltre-orizzonte"||
    requested==="esploratori"&&possible.dangerous.length>0||
    requested==="mandrie"&&possible.herds.length>0;
   if(allowed&&result.id!==requested)return false;
   if(!allowed&&result.id===requested)return false;
   if(result.id==="mandrie"&&(!result.species||!result.target||result.transfer<=0))return false;
   if(result.id==="esploratori"&&!possible.dangerous.includes(result.target))return false;
  }
  return true;
 });

 check("dynamic_fauna_traces_progress", () => {
  const original=S;
  try {
   S=JSON.parse(JSON.stringify(original));
   const config=S.unifiedCatalog.events.find(e=>e.id==="tracce-nel-territorio");
   config.nativeThreshold=7;
   const expedition={region:"r1",started:S.day,delay:0,eventObservations:[],triggered:[],log:[]};
   resolveAutomaticExpeditionEvent(expedition,"tracce",{id:"r1",unknown:[["Lupo",{value:8}],["Volpe",{value:3}]]});
   const obs=expedition.eventObservations;
   if(obs.length!==1||obs[0].key!=="fauna"||obs[0].progress!==7||obs[0].species!=="Lupo")return false;
   config.nativeThreshold=2;
   const next={region:"r1",started:S.day,delay:0,eventObservations:[],triggered:[],log:[]};
   resolveAutomaticExpeditionEvent(next,"tracce",{id:"r1",unknown:[["Lupo",{value:8}]]});
   return next.eventObservations[0]?.progress===2;
  }finally{S=original;}
 });

 check("collaudo_39_catalog_roundtrip_save_load", () => {
  const original=S,key="miociv-v162-unified-pilot-local",previous=localStorage.getItem(key);
  try {
   S=JSON.parse(JSON.stringify(original));
   S.pending=null;
   const document=JSON.parse(JSON.stringify(S.unifiedCatalog));
   const native=document.events.filter(e=>e.mode==="native-presentation"&&e.kind!=="origin");
   if(native.length!==39||new Set(native.map(e=>e.id)).size!==39)return false;
   const ids=new Set(native.map(e=>e.id));
   const baseline=JSON.parse(JSON.stringify(document.events));
   native.forEach((e,i)=>{e.title="Collaudo "+(i+1)+" "+e.id;e.text="Testo di collaudo "+e.id;});
   const validated=UnifiedCatalog44.clean(document);
   if(native.some(e=>validated.events.find(x=>x.id===e.id)?.title!==e.title))return false;
   if(!validated.events.filter(e=>e.kind==="origin").every(e=>{
      const original=baseline.find(x=>x.id===e.id);return JSON.stringify(original)===JSON.stringify(e);
   }))return false;
   const after=validated.events.filter(e=>ids.has(e.id));
   if(after.length!==39||after.some(e=>!e.activation||!e.resolution))return false;
   const installed=UnifiedCatalog44.install(validated);
   if(!installed)return false;
   const disk=JSON.parse(localStorage.getItem(key)||"null");
   if(!disk?.unifiedCatalog||disk.unifiedCatalog.events.filter(e=>ids.has(e.id)).length!==39)return false;
   const restored=load();
   const actual=(restored?.unifiedCatalog||S.unifiedCatalog)?.events||[];
   return actual.filter(e=>ids.has(e.id)).length===39&&
    actual.every(e=>!ids.has(e.id)||e.title.startsWith("Collaudo "))&&
    actual.filter(e=>e.kind==="origin").every(e=>JSON.stringify(e)===JSON.stringify(baseline.find(x=>x.id===e.id)));
  } finally {S=original;if(previous===null)localStorage.removeItem(key);else localStorage.setItem(key,previous);}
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
 const probe = document.createElement("pre");
 probe.id = "miociv-runtime-probe"; probe.textContent = JSON.stringify(result);
 document.body.appendChild(probe);
})();
'''
ATLAS = r'''
(function() {
 const result = {};
 function check(id, fn) { try { result[id] = !!fn(); } catch (e) { result[id] = "ERROR: " + e.message; } }
 check("atlas_data_json", () => {
  const data = JSON.parse(document.getElementById("atlasData").textContent);
  return Array.isArray(data.events) && data.events.length >= 43;
 });
 check("atlas_editor", () => typeof AtlasEditor === "object" &&
  typeof AtlasEditor.exportProject === "function" && typeof AtlasEditor.validate === "function");
 check("atlas_native_slots", () => AtlasEditor.nativeSlotIds().length >= 43);
 check("atlas_local_storage", () => {
  const key = "__miociv_smoke", old = localStorage.getItem(key);
  try { localStorage.setItem(key, "ok"); return localStorage.getItem(key) === "ok"; }
  finally { if (old === null) localStorage.removeItem(key); else localStorage.setItem(key, old); }
 });

 check("atlas_social_11_editor_and_roundtrip", () => {
  const bridge=window.AtlasBridge519;
  if(!bridge||typeof bridge.openNative!=="function")return false;
  const expected={
   "prima-voce":"Autorità · Capo","criteri-guide":"chief · forza · force",
   "primo-patto":"Tutela locale · priorità di caccia","primo-boccone":"Scelta pari · applica regola",
   "memoria-scorte":"Riserva stagionale · albe","oltre-visibile":"Prima alba evento",
   "uno-molti":"Garanzia comune · %","confini":"Scelta apertura · punti",
   "via-forza":"Scelta determinazione · punti","peso-scelta":"Rilevanza · Diritto alimentare",
   "peso-riforma":"Adattare · permesso lavorativo"
  };
  for(const [id,label] of Object.entries(expected)){
   if(bridge.openNative(id)!==true)return false;
   const editor=document.getElementById("catalog44Editor");
   if(!editor||![...editor.querySelectorAll("label")].some(el=>el.textContent.includes(label)))return false;
  }
  const key="miociv-atlante-catalogo-v529",old=localStorage.getItem(key);
  try {
   bridge.openNative("oltre-visibile");
   const inp=[...document.querySelectorAll("#catalog44Editor label")]
    .find(l=>l.textContent.includes("Prima alba evento"))?.querySelector("input");
   if(!inp)return false;
   inp.value="113"; inp.dispatchEvent(new Event("change",{bubbles:true}));
   const data=JSON.parse(localStorage.getItem(key)||"null");
   if(data?.events?.find(e=>e.id==="oltre-visibile")?.nativeStartDay!==113)return false;
   return !!AtlasEditor.validate(data);
  } finally {
   if(old===null)localStorage.removeItem(key);else localStorage.setItem(key,old);
  }
 });

 check("atlas_predator_three_editor_and_persistence", () => {
  const bridge=window.AtlasBridge519, storage="miociv-atlante-catalogo-v529";
  const old=localStorage.getItem(storage);
  try {
   for(const [id,percent] of [["predatore-campo",70],["predatore-caccia",135],["predatore-raccolta",190]]){
    if(bridge.openNative(id)!==true)return false;
    const label=[...document.querySelectorAll("#catalog44Editor label")]
      .find(l=>l.textContent.includes("Predatore · rischio ferite e morte (%)"));
    const inp=label?.querySelector("input");
    if(!inp)return false;
    inp.value=String(percent);inp.dispatchEvent(new Event("change",{bubbles:true}));
    const data=JSON.parse(localStorage.getItem(storage)||"null");
    if(data?.events?.find(e=>e.id===id)?.predatorRiskPercent!==percent)return false;
   }
   return true;
  } finally {if(old===null)localStorage.removeItem(storage);else localStorage.setItem(storage,old);}
 });

 check("atlas_five_expedition_editors", () => {
  const bridge=window.AtlasBridge519,key="miociv-atlante-catalogo-v529";
  const prior=localStorage.getItem(key);
  try {
   for(const [id,delay] of [["sped-sentiero",1],["sped-acqua",2],["sped-orientamento",3],["sped-fauna",4],["sped-isolamento",5]]){
    if(bridge.openNative(id)!==true)return false;
    const label=[...document.querySelectorAll("#catalog44Editor label")]
      .find(el=>el.textContent.includes("Spedizione · albe aggiuntive"));
    const input=label?.querySelector("input");
    if(!input)return false;
    input.value=String(delay);input.dispatchEvent(new Event("change",{bubbles:true}));
    const saved=JSON.parse(localStorage.getItem(key)||"null");
    if(saved?.events?.find(e=>e.id===id)?.expeditionExtraDelay!==delay)return false;
   }
   return true;
  } finally {if(prior===null)localStorage.removeItem(key);else localStorage.setItem(key,prior);}
 });

 check("atlas_return_and_signal_editors", () => {
  const bridge=window.AtlasBridge519,key="miociv-atlante-catalogo-v529";
  const old=localStorage.getItem(key);
  const edits=[["campo-abbandonato","Ritorno · sopravvivenza minima (%)",62],
   ["prede-non-trovate","Caccia · battute infruttuose",5],
   ["morale-fragile","Morale · limite avviso",40],
   ["spedizione-richiede-attenzione","Scorte spedizione · copertura %",90],
   ["avvicinarsi-dell-inverno-v1-42","Inverno · anticipo avviso (albe)",18],
   ["la-fame-si-avvicina","Fame · autonomia massima (albe)",4],
   ["condizioni-avverse","Condizioni · progresso pericoli",5],
   ["tracce-nel-territorio","Tracce · progresso fauna",6],
   ["materiali-superficiali-osservati","Materiali · progresso osservazioni",7]];
  try{
   for(const [id,title,num] of edits){
    if(!bridge.openNative(id))return false;
    const input=[...document.querySelectorAll("#catalog44Editor label")]
     .find(l=>l.textContent.includes(title))?.querySelector("input");
    if(!input)return false;
    input.value=String(num);input.dispatchEvent(new Event("change",{bubbles:true}));
    const stored=JSON.parse(localStorage.getItem(key)||"null")?.events?.find(e=>e.id===id);
    if((id==="campo-abbandonato"?stored?.returnSurvival?.minimumPercent:stored?.nativeThreshold)!==num)return false;
   }
   return ["origine-esploratori","origine-mandrie","origine-nuove-terre","origine-oltre-orizzonte"]
    .every(id=>bridge.openNative(id));
  }finally{if(old===null)localStorage.removeItem(key);else localStorage.setItem(key,old);}
 });

 check("atlas_last_11_native_editors", () => {
  const ids=["un-animale-nei-dintorni","la-vita-segue-il-suo-corso","prelievo-scorte-spedizione","rimedi-insufficienti","fame-cibo-disponibile-ma-protetto","tutorial-lavoro","resoconto-spedizione","il-cambio-di-stagione","situazioni-correnti-v1-41","arrivi-ritorni-trasferimenti","prede-tornate"],bridge=window.AtlasBridge519,key="miociv-atlante-catalogo-v529";
  const old=localStorage.getItem(key);
  try {
   for(const id of ids){
    if(bridge.openNative(id)!==true)return false;
    const inp=[...document.querySelectorAll("#catalog44Editor label")]
     .find(l=>l.textContent.startsWith("Titolo"))?.querySelector("input");
    if(!inp)return false;
    inp.value="Titolo verificato "+id;inp.dispatchEvent(new Event("change",{bubbles:true}));
    const data=JSON.parse(localStorage.getItem(key)||"null");
    if(data?.events?.find(e=>e.id===id)?.title!==inp.value)return false;
   }
   return true;
  }finally{if(old===null)localStorage.removeItem(key);else localStorage.setItem(key,old);}
 });

 check("collaudo_39_editor_individuali", () => {
  const bridge=window.AtlasBridge519;
  const data=JSON.parse(document.getElementById("unifiedCatalogData").textContent);
  const natives=data.events.filter(e=>e.mode==="native-presentation"&&e.kind!=="origin");
  if(natives.length!==39)return false;
  for(const native of natives) {
   if(bridge.openNative(native.id)!==true)return false;
   const editor=document.getElementById("catalog44Editor");
   if(!editor||!editor.querySelector("input,textarea"))return false;
  }
  return true;
 });
 check("atlante_comandi_principali_e_editor_persistente", () => {
  const area=document.querySelector(".atlas-editor-actions");
  if(!area||!area.textContent.includes("Gestisci eventi"))return false;
  const shown=[...area.querySelectorAll("button")].filter(b=>!b.closest("[hidden]")&&getComputedStyle(b).display!=="none");
  const expected=["catalog44Add","catalog44Import","catalog44Export","catalog44Reset"];
  const panel=document.getElementById("catalog44Dialog");
  const original=document.getElementById("atlasLegacyControls");
  return shown.length===4&&shown.every((b,i)=>b.id===expected[i])&&!!document.getElementById("catalog44NewType")&&
   getComputedStyle(panel).display!=="none"&&getComputedStyle(original).display==="none"&&
   getComputedStyle(document.getElementById("inspector")).display==="none";
 });
 check("atlante_click_mappa_edita_prima_voce", () => {
  window.AtlasBridge519?.onCatalogChanged();
  const node=[...document.querySelectorAll(".graphnode")].find(g=>g.querySelector(".node-title")?.textContent.includes("La Prima Voce"));
  if(!node)return false;
  node.dispatchEvent(new MouseEvent("click",{bubbles:true}));
  const pane=document.getElementById("catalog44Editor");
  const labels=[...pane.querySelectorAll("label")];
  const text=labels.find(l=>l.firstChild?.textContent?.includes("Narrazione personalizzata"))?.querySelector("textarea");
  const name=document.getElementById("catalog44Selection").textContent;
  if(!text||text.value.includes("{{originale}}")||!name.includes("La Prima Voce"))return false;
  text.value="La Prima Voce: narrazione personalizzata nel collaudo.";
  text.dispatchEvent(new Event("change",{bubbles:true}));
  const key="miociv-atlante-catalogo-v529";
  const saved=JSON.parse(localStorage.getItem(key)||"null");
  if(saved?.events?.find(e=>e.id==="prima-voce")?.text!==text.value)return false;
  const reset=[...document.querySelectorAll("#catalog44Editor button")].find(b=>b.textContent.includes("Ripristina la narrazione dinamica"));
  if(!reset)return false;
  reset.click();
  const current=JSON.parse(localStorage.getItem(key)||"null");
  return current?.events?.find(e=>e.id==="prima-voce")?.text==="{{originale}}";
 });
 check("atlante_elenco_completo_43_nativi_e_nuovi", () => {
  const dropdown=document.getElementById("catalog44KindFilter"),search=document.getElementById("catalog44Search");
  const data=JSON.parse(document.getElementById("unifiedCatalogData").textContent).events;
  const target=mode=>new Set(data.filter(e=>mode==="all"||e.mode===(mode==="native"?"native-presentation":"registry")).map(e=>e.id));
  const seen=()=>[...document.querySelectorAll("#catalog44List button[title]")].map(b=>b.title);
  const checkMode=mode=>{
   dropdown.value=mode;dropdown.dispatchEvent(new Event("change",{bubbles:true}));
   const expected=target(mode),actual=seen();
   return actual.length===expected.size&&new Set(actual).size===actual.length&&actual.every(id=>expected.has(id));
  };
  search.value="";search.dispatchEvent(new Event("input",{bubbles:true}));
  const total=checkMode("all"),native=checkMode("native"),custom=checkMode("registry");
  checkMode("all");
  return data.length===45&&data.filter(e=>e.mode==="native-presentation").length===43&&
   data.filter(e=>e.mode==="registry").length===2&&total&&native&&custom;
 });
 check("atlas_export_project", () => {
  const click = HTMLAnchorElement.prototype.click;
  let captured = null;
  try {
   HTMLAnchorElement.prototype.click = function() { captured = this.download; };
   AtlasEditor.exportProject();
   return typeof captured === "string" && captured.endsWith(".json");
  } finally { HTMLAnchorElement.prototype.click = click; }
 });
 const probe = document.createElement("pre");
 probe.id = "miociv-runtime-probe"; probe.textContent = JSON.stringify(result);
 document.body.appendChild(probe);
})();
'''

def main():
    chrome = (shutil.which("google-chrome") or shutil.which("chromium")
              or shutil.which("chromium-browser"))
    if not chrome:
        print("SKIP: Chromium non installato")
        return 0
    for label, filename, probe in [
        ("gioco", "MioCiv_Gioco_Catalogo_Canonico_CANDIDATO.html", GAME),
        ("atlante", "MioCiv_Atlante_Catalogo_Canonico_CANDIDATO.html", ATLAS),
    ]:
        original = (ROOT / "dist" / filename).read_bytes()
        idx = original.rfind(b"</body>")
        if idx == -1:
            raise ValueError(label + " privo di </body>")
        injected = original[:idx] + ("<script>" + probe + "</script>").encode("utf-8") + original[idx:]
        with tempfile.TemporaryDirectory(prefix="miociv-browser-probe-") as folder:
            temp = Path(folder) / filename
            temp.write_bytes(injected)
            args = [
                chrome, "--headless=new", "--no-sandbox", "--disable-gpu",
                "--disable-dev-shm-usage", "--disable-background-networking",
                "--no-first-run", "--no-default-browser-check", "--dump-dom", temp.as_uri(),
            ]
            run = subprocess.run(args, capture_output=True, text=True, timeout=60)
            if run.returncode:
                raise RuntimeError(label + " chromium status " + str(run.returncode) +
                                   " " + run.stderr[-1500:])
            match = re.search(r'<pre id="miociv-runtime-probe">([\s\S]*?)</pre>', run.stdout)
            if not match:
                raise RuntimeError(label + ": runtime probe non eseguita")
            findings = json.loads(html.unescape(match.group(1)))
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
