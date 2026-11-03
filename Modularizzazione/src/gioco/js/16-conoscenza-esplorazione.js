const KNOWLEDGE_KEYS=['territorio','percorsi','acqua','flora','fauna','materiali','pericoli'];
const KNOWLEDGE_LABELS={territorio:'Territorio',percorsi:'Percorsi',acqua:'Acqua disponibile',flora:'Flora',fauna:'Fauna',materiali:'Materiali',pericoli:'Pericoli'};
const EXP_OBJECTIVES={
 generale:{label:'Ricognizione generale',desc:'Costruisce un quadro equilibrato della regione.',weights:{territorio:1.30,percorsi:1.15,acqua:1.10,flora:.75,fauna:.75,materiali:.55,pericoli:1}},
 percorsi:{label:'Tracciare percorsi',desc:'Privilegia attraversamento, collegamenti e difficoltà di movimento.',weights:{territorio:.65,percorsi:1.80,acqua:.45,flora:.20,fauna:.25,materiali:.20,pericoli:1.15}},
 acqua:{label:'Cercare acqua',desc:'Valuta la disponibilità idrica già presente nel modello regionale.',weights:{territorio:.45,percorsi:.55,acqua:1.90,flora:.45,fauna:.25,materiali:.15,pericoli:.85}},
 flora:{label:'Studiare la flora',desc:'Osserva cibo naturale, foraggio, legname e risorse medicinali.',weights:{territorio:.40,percorsi:.35,acqua:.50,flora:1.90,fauna:.25,materiali:.15,pericoli:.65}},
 fauna:{label:'Osservare la fauna',desc:'Cerca tracce, avvistamenti e segnali di specie aggressive.',weights:{territorio:.35,percorsi:.40,acqua:.40,flora:.25,fauna:1.90,materiali:.10,pericoli:.90}},
 materiali:{label:'Cercare materiali',desc:'Valuta materiali superficiali e, se comprensibili, depositi già esistenti.',weights:{territorio:.45,percorsi:.50,acqua:.20,flora:.15,fauna:.15,materiali:1.90,pericoli:.85}},
 pericoli:{label:'Studiare i pericoli',desc:'Approfondisce terreno, clima, stagione, fauna aggressiva e isolamento.',weights:{territorio:.50,percorsi:.85,acqua:.55,flora:.15,fauna:.60,materiali:.10,pericoli:1.90}}
};
const EXP_DEPTH={rapida:{label:'Rapida',factor:.72,days:.65},ordinaria:{label:'Ordinaria',factor:1,days:1},approfondita:{label:'Approfondita',factor:1.28,days:1.55}};
function emptyKnowledge(){return Object.fromEntries(KNOWLEDGE_KEYS.map(k=>[k,{level:0,progress:0,lastObserved:-1,reliability:0}]));}
function initialKnowledgeForRegion(d){const k=emptyKnowledge();if(d.pop>0){for(const key of KNOWLEDGE_KEYS)k[key]={level:3,progress:62,lastObserved:1,reliability:.90};}else if(d.known>0){k.territorio={level:1,progress:12,lastObserved:1,reliability:.50};}return k;}
function ensureKnowledge(r){if(!r.knowledge||typeof r.knowledge!=='object')r.knowledge=emptyKnowledge();for(const k of KNOWLEDGE_KEYS){const x=r.knowledge[k];if(typeof x==='number')r.knowledge[k]={level:clamp(Math.floor(x),0,3),progress:0,lastObserved:r.lastObserved??-1,reliability:.5};else if(!x||typeof x!=='object')r.knowledge[k]={level:0,progress:0,lastObserved:-1,reliability:0};else{for(const n of ['level','progress','lastObserved','reliability'])x[n]=Number(x[n])||0;x.level=clamp(Math.floor(x.level),0,3);x.progress=Math.max(0,x.progress);x.reliability=clamp(x.reliability,0,1);}}return r.knowledge;}
function knowledgeLevelText(n){return ['Ignoto','Indizi','Discreta','Approfondita'][clamp(Math.floor(n||0),0,3)];}
function resourceStockRatio(r,key){const x=r.ecology?.resources?.[key];return x?.max>0?clamp(x.stock/x.max,0,1):0;}
function resourceRatio(r,key){const x=r.ecology?.resources?.[key];if(!x)return 0;const maxima=Object.values(S.regions||{}).map(q=>q.ecology?.resources?.[key]?.max||0).filter(v=>v>0).sort((a,b)=>a-b);if(!maxima.length)return 0;const reference=maxima[Math.min(maxima.length-1,Math.floor((maxima.length-1)*.8))]||maxima.at(-1)||1;return clamp((x.max/reference)*(.55+.45*resourceStockRatio(r,key)),0,1);}
function abundanceLevel(x){return x<.06?0:x<.18?1:x<.38?2:x<.65?3:x<.86?4:5;}
function abundanceText(x,gender='f',plural=true){const i=abundanceLevel(x),forms=plural?(gender==='m'?['quasi assenti','scarsi','limitati','disponibili','abbondanti','molto abbondanti']:['quasi assenti','scarse','limitate','disponibili','abbondanti','molto abbondanti']):(gender==='m'?['quasi assente','scarso','limitato','disponibile','abbondante','molto abbondante']:['quasi assente','scarsa','limitata','disponibile','abbondante','molto abbondante']);return forms[i];}
function observedVegetationProfile(r){const food=resourceRatio(r,'commestibile'),forage=resourceRatio(r,'foraggio'),wood=resourceRatio(r,'legname'),med=resourceRatio(r,'medicinale');return {food,forage,wood,med,index:.15*food+.4*forage+.4*wood+.05*med};}
function seasonTravelFactor(d,seasonName=null){const c=EXCEL_REGION_MODEL.regions[d.id]?.clima||d.climate,ss=seasonName||seasons[season()];const table={Temperato:{Primavera:1,Estate:1.05,Autunno:.9,Inverno:.72},Freddo:{Primavera:.88,Estate:1.08,Autunno:.78,Inverno:.5},Tropicale:{Primavera:.85,Estate:.72,Autunno:.88,Inverno:1.05},Arido:{Primavera:1.05,Estate:.58,Autunno:.92,Inverno:1.08},Artico:{Primavera:.68,Estate:.95,Autunno:.55,Inverno:.32}};return table[c]?.[ss]??1;}
function specificSkill(c,key){const sk=c.skills||{};if(key==='flora')return ((sk.piante||0)+(sk.raccolta||0))/2;if(key==='fauna')return ((sk.animali||0)+(sk.caccia||0))/2;if(key==='materiali')return ((sk.materiali||0)+(sk.manualita||0))/2;return sk.esplorazione||0;}
function expeditionKnowledgeGain(e,d,r,key){const src=CivEngine.ensure(reg(e.from)),obj=EXP_OBJECTIVES[e.objective]||EXP_OBJECTIVES.generale,depth=EXP_DEPTH[e.depth]||EXP_DEPTH.ordinaria,terrain=EXCEL_CIV_MODEL.terrain[EXCEL_REGION_MODEL.regions[d.id]?.terreno||d.type]||{},explore=terrain.esplorabilita??.7,coverage=clamp(Number(e.departureEquipment??((src.tools?.esplorazione||0)/Math.max(1,e.crew))),0,1),equipEffect=.82+.18*coverage,skill=.55+(specificSkill(src,key)/100),days=Math.max(1,e.searchProgress||1),mode=(EXP_MODES[e.mode]||EXP_MODES.ordinaria).info;return days*e.crew*.95*skill*explore*equipEffect*(obj.weights[key]||.2)*depth.factor*mode*seasonTravelFactor(d);}
/* v1.54 — L'esperienza di allevamento rimane nascosta fino alla scoperta
 * della pratica. Nessun punteggio 0/100 o voce diagnostica ne anticipa l'esistenza.
 * La presenza documentata di mandrie gestite in un vecchio salvataggio conserva
 * lo sblocco, anche quando la mandria si sia successivamente estinta. */
/* Allevamento A: registro progressione per specie, nessun effetto produttivo. */
const DomesticationProgressA={
 thresholds:[['selvatica',0],['gestita',10],['contenuta',30],['allevata',50],['domestica',80]],
 stage(value){const n=Number(value)||0;return [...this.thresholds].reverse().find(([,min])=>n>=min)?.[0]||'selvatica';},
 initial(){return {version:1,species:Object.fromEntries(Object.keys(EXCEL_FAUNA_MODEL.species).map(name=>[name,{unlocked:false,progress:0,route:null,completedRoutes:[],controlledGenerations:0,controlledBirths:0,generationCredit:0}]))};},
 normalize(state){
  const src=state.domestication&&typeof state.domestication==='object'&&!Array.isArray(state.domestication)?state.domestication:{};
  const old=src.species&&typeof src.species==='object'&&!Array.isArray(src.species)?src.species:{},species={};
  for(const name of Object.keys(EXCEL_FAUNA_MODEL.species)){
   const item=old[name]&&typeof old[name]==='object'&&!Array.isArray(old[name])?old[name]:{};
   const legacy=Object.values(state.regions||{}).some(r=>{const h=r?.civ?.herds?.[name];return (typeof h==='number'?h:Number(h?.count)||0)>0||(Number(h?.historicMax)||0)>0;});
   const value=x=>typeof x==='number'&&Number.isFinite(x)?x:0;
   species[name]={
    unlocked:item.unlocked===true||legacy,
    progress:clamp(value(item.progress),0,100),
    route:['preda','commensale','diretta'].includes(item.route)?item.route:null,
    completedRoutes:Array.isArray(item.completedRoutes)?[...new Set(item.completedRoutes.filter(x=>['preda','commensale','diretta'].includes(x)))]:[],
    controlledGenerations:Math.max(0,Math.floor(value(item.controlledGenerations))),
    controlledBirths:Math.max(0,value(item.controlledBirths)),
    generationCredit:clamp(value(item.generationCredit),0,0.999999999)
   };
  }
  state.domestication={version:1,species};
  return state.domestication;
 },
 get(state,name){if(!Object.hasOwn(EXCEL_FAUNA_MODEL.species,name))return null;return this.normalize(state).species[name];},
 // Un solo registro di ricambio per specie per alba: due mandrie non valgono due generazioni.
 beginDay(){this._daily=Object.create(null);},
 observeBirths(name,births,baseline,care){
  if(!Number.isFinite(births)||births<0||!Number.isFinite(baseline)||baseline<=0||!Object.hasOwn(EXCEL_FAUNA_MODEL.species,name))return;
  if(!this._daily)this.beginDay();
  const d=this._daily[name]||(this._daily[name]={births:0,baseline:0,careWeighted:0});
  d.births+=births;d.baseline+=baseline;d.careWeighted+=births*clamp(care,0,1);
 },
 finishDay(){
  const daily=this._daily||Object.create(null);
  for(const [name,record] of Object.entries(S.domestication?.species||{})){
   if(!record?.unlocked)continue;
   // Una linea interrotta non puo' trasferire ricambio genetico a una futura mandria.
   const exists=Object.values(S.regions||{}).some(r=>(Number(r.civ?.herds?.[name]?.count)||0)>=1);
   if(!exists){record.generationCredit=0;continue;}
   const d=daily[name];if(!d||!(d.baseline>0))continue;
   const share=clamp(d.births/d.baseline,0,1);
   const credit=clamp(Number(record.generationCredit)||0,0,0.999999999)+share;
   const completed=Math.floor(credit+1e-12);
   record.generationCredit=Math.max(0,credit-completed);
   if(completed>0){
    record.controlledGenerations=Math.max(0,Math.floor(Number(record.controlledGenerations)||0))+completed;
    // D5: meccanica provvisoria per generazioni equivalenti, NON formula VBA.
    const aptitude=clamp(Number(EXCEL_FAUNA_MODEL.species[name].addomesticabilita)||0,0,1);
    const competence=clamp(SpeciesExperience.breeding(name)/100,0,1);
    const care=clamp(d.careWeighted/d.births,0,1);
    if((Number(record.progress)||0)>=30&&aptitude>0&&competence>0&&care>0)     record.progress=clamp((Number(record.progress)||0)+completed*aptitude*competence*care,0,100);
   }
  }
  this._daily=null;
 }
};
const BreedingDiscovery={
 known(state=S){
  if(!state)return false;
  if(state.unlocked?.allevamento===true||state.discoveries?.allevamento===true)return true;
  if(Object.values(state.speciesExperience?.breeding||{}).some(x=>Number(x)>0))return true;
  return Object.values(state.regions||{}).some(r=>Object.values(r.civ?.herds||{}).some(h=>{
   const count=typeof h==='number'?Number(h):Number(h?.count)||0;
   const historical=typeof h==='number'?0:Number(h?.historicMax)||0;
   return count>0||historical>0;
  }));
 },
 normalize(state){
  if(!state.discoveries||typeof state.discoveries!=='object')state.discoveries={};
  if(this.known(state)){
   state.discoveries.allevamento=true;
   if(!state.unlocked||typeof state.unlocked!=='object')state.unlocked={};
   state.unlocked.allevamento=true;
  }
 },
 mark(){
  if(!S.discoveries||typeof S.discoveries!=='object')S.discoveries={};
  if(!S.unlocked||typeof S.unlocked!=='object')S.unlocked={};
  S.discoveries.allevamento=true;
  S.unlocked.allevamento=true;
 }
};
/* v1.53 — Tre domini distinti: rilevamento regionale (faunaKnowledge),
 * sapere condiviso (speciesExperience.knowledge, 0–100) e pratica zootecnica
 * condivisa (speciesExperience.breeding, 0–100). Animali/Caccia/Pesca rimangono
 * abilità generali della singola comunità e NON sono rinominate o duplicate. */
const SPECIES_KNOWLEDGE_STAGE_LABEL={ignoto:'Ignota',tracce:'Tracce',avvistamento:'Avvistata',conosciuta:'Conosciuta',studiata:'Studiata'};
const SPECIES_KNOWLEDGE_STAGE_BY_RANK=['ignoto','tracce','avvistamento','conosciuta','studiata'];
function speciesKnowledgeLabel(stage){return SPECIES_KNOWLEDGE_STAGE_LABEL[stage]||SPECIES_KNOWLEDGE_STAGE_LABEL.ignoto;}
function civilizationSpeciesRecognition(name){
 const rank={ignoto:0,tracce:1,avvistamento:2,conosciuta:3,studiata:4};let best=0;
 for(const r of Object.values(S.regions||{}))best=Math.max(best,rank[r.faunaKnowledge?.[name]||'ignoto']||0);
 return best;
}
const SpeciesExperience={
 initial(regions){const e={knowledge:{},breeding:{},model:1};
  // Il popolo vive qui da generazioni, ma non riconosce automaticamente tutte le specie ecologiche.
  for(const r of Object.values(regions||{}))if(r.pop>0)for(const [name,stage] of Object.entries(r.faunaKnowledge||{})){
   if(!EXCEL_FAUNA_MODEL.species[name])continue;
   const base={avvistamento:30,conosciuta:42,studiata:58}[stage]||0;
   if(base>0)e.knowledge[name]=Math.max(e.knowledge[name]||0,base);
  }
  return e;
 },
 normalize(state){
  if(!state.speciesExperience||typeof state.speciesExperience!=='object'){
   const migrated={knowledge:{},breeding:{},model:1};
   // Migrazione prudente v1.52: recuperiamo solo un minimo attestato dai gradi
   // già ottenuti. 'Tracce' non equivalgono alla conoscenza della specie.
   for(const r of Object.values(state.regions||{}))for(const [name,stage] of Object.entries(r.faunaKnowledge||{})){
    if(!EXCEL_FAUNA_MODEL.species[name])continue;
    const base={avvistamento:18,conosciuta:36,studiata:55}[stage]||0;
    if(base>0)migrated.knowledge[name]=Math.max(migrated.knowledge[name]||0,base);
   }
   // L'esperienza preesistente delle mandrie non viene perduta, ma non
   // attribuiamo esperienza di allevamento alle specie soltanto osservate.
   for(const r of Object.values(state.regions||{}))for(const [name,h] of Object.entries(r.civ?.herds||{})){
    if(EXCEL_FAUNA_MODEL.species[name]&&h&&typeof h==='object'&&Number(h.historicMax||h.count)>0)
      migrated.breeding[name]=Math.max(migrated.breeding[name]||0,clamp(Number(h.breedingSkill)||0,0,100));
   }
   state.speciesExperience=migrated;
  }
  const x=state.speciesExperience;
  for(const category of ['knowledge','breeding']){
   if(!x[category]||typeof x[category]!=='object')x[category]={};
   for(const [name,value] of Object.entries(x[category])){
    if(!EXCEL_FAUNA_MODEL.species[name]){delete x[category][name];continue;}
    x[category][name]=clamp(Number(value)||0,0,100);
   }
  }
  x.model=1;
  return x;
 },
 value(name,type='knowledge'){return clamp(Number(S.speciesExperience?.[type]?.[name])||0,0,100);},
 knowledge(name){return this.value(name,'knowledge');},
 breeding(name){return this.value(name,'breeding');},
 raise(name,type,amount){if(!EXCEL_FAUNA_MODEL.species[name]||!(amount>0))return;
  const x=this.normalize(S),old=this.value(name,type);
  x[type][name]=clamp(old+amount*(1-.50*old/100),0,100);
 },
 // Un singolo contatto produce solo un piccolo passo, non una conoscenza
 // immediatamente 'studiata'. Segni non identificabili NON danno punti globali.
 testimony(name,kind,source){if(kind!=='avvistamento')return;
  if(this.knowledge(name)===0)this.raise(name,'knowledge',8);
  this.raise(name,'knowledge',source==='spedizione'?.30:source==='caccia'?.18:source==='campo'?.14:.20);
 },
 hunt(name,kills){if(!(kills>0))return;
  const points=Math.min(.09,.012+.025*Math.sqrt(Math.max(0,kills)));
  this.raise(name,'knowledge',points);
 },
 // Accumula pratica per specie: il valore comune non si aggiorna per ogni regione.
 beginBreedingDay(){this._breedingDaily=Object.create(null);this._careKnowledgeDaily=Object.create(null);},
 care(name,count,care,assigned){
  if(!(count>0)||!(care>0)||!(assigned>0))return;
  const sp=EXCEL_FAUNA_MODEL.species[name];if(!sp)return;
  const practice=clamp(count*Math.max(0,Number(sp.consumo)||0)/assigned,0,1);
  const use=clamp(practice*care*Math.min(1,count/10),0,1);
  if(!this._breedingDaily)this._breedingDaily=Object.create(null);
  this._breedingDaily[name]=Math.max(this._breedingDaily[name]||0,use);
  const points=Math.min(.16,.018*Math.sqrt(assigned)*care*Math.min(1,count/2));
  if(!this._careKnowledgeDaily)this._careKnowledgeDaily=Object.create(null);
   this._careKnowledgeDaily[name]=Math.max(this._careKnowledgeDaily[name]||0,points*.13);
 },
 finishBreedingDay(){
  const practice=this._breedingDaily||Object.create(null);
  const state=this.normalize(S);
  for(const name of Object.keys(EXCEL_FAUNA_MODEL.species)){
   const current=clamp(Number(state.breeding[name])||0,0,100);
   const use=clamp(Number(practice[name])||0,0,1);
   const loss=Math.max(0,1-use/0.05);
   const next=clamp(current+0.01*use*(1-current/100)-0.002*loss*(current/100),0,100);
   if(current>0||use>0)state.breeding[name]=next;
  }
for(const [name,gain] of Object.entries(this._careKnowledgeDaily||{}))this.raise(name,'knowledge',gain);
   this._breedingDaily=null;this._careKnowledgeDaily=null;
  },
  knowledgeLabel(v){return v<=0?'Nessuna esperienza':v<12?'Prime osservazioni':v<30?'Conoscenza limitata':v<55?'Conoscenza pratica':v<80?'Conoscenza approfondita':'Conoscenza molto ampia';},
 breedingLabel(v){return v<=0?'Mai praticato':v<12?'Primi tentativi':v<30?'Pratica iniziale':v<55?'Esperienza consolidata':v<80?'Grande esperienza':'Esperienza molto ampia';},
 format(name,type='knowledge'){
  const n=this.value(name,type),label=type==='breeding'?this.breedingLabel(n):this.knowledgeLabel(n);
  return label+(S.settings?.technical?` · ${fmt(n,2)}/100`:'');
 },
 panel(){
  const breedingKnown=BreedingDiscovery.known();
  const names=Object.keys(EXCEL_FAUNA_MODEL.species).filter(n=>this.knowledge(n)>0||(breedingKnown&&this.breeding(n)>0)||civilizationSpeciesRecognition(n)>=2).sort((a,b)=>a.localeCompare(b,'it'));
  const klass=breedingKnown?'':' mc-species-shared-row--knowledge';
  const rows=names.map(n=>`<div class="mc-species-shared-row${klass}"><strong>${esc(n)}</strong><span>${esc(this.format(n))}</span>${breedingKnown?`<span>${esc(this.format(n,'breeding'))}</span>`:''}</div>`).join('');
  const heading=breedingKnown?'Conoscenza e allevamento delle specie':'Conoscenza delle specie';
  const intro='La comunità conserva un sapere condiviso su ogni specie incontrata. Il rilevamento di un animale rimane invece legato alla regione.'+(breedingKnown?' L’esperienza nell’allevamento cresce soltanto prendendosi cura di animali effettivamente allevati.':'');
  return `<h3 class="craft-heading">Sapere sugli animali</h3><div class="social-identity"><p>${intro}</p><details class="report-disclosure"><summary>${heading} · ${names.length}</summary><div class="report-disclosure-body"><div class="mc-species-shared-header${breedingKnown?'':' mc-species-shared-header--knowledge'}"><b>Specie</b><b>Conoscenza</b>${breedingKnown?'<b>Allevamento</b>':''}</div>${rows||'<p>Nessuna specie identificata.</p>'}</div></details><p class="belief-status">Animali, Caccia e Pesca restano abilità generali distinte. I valori numerici da 0 a 100 sono consultabili nel Laboratorio tecnico.</p></div>`;
 }
};
function civilizationSpeciesKnowledge(name){return SpeciesExperience.knowledge(name);}
function civilizationSpeciesKnowledgeFactor(name){return civilizationSpeciesKnowledge(name)/100;}
function speciesRecognitionFactor(name){const k=civilizationSpeciesRecognition(name);return [1,1.12,1.38,1.65,1.85][k]||1;}

/* v1.49 — La conoscenza specifica della fauna deriva soltanto da tracce e
 * avvistamenti registrati. Il progresso astratto dell'esplorazione non può
 * presentare come 'discreta' una fauna mai osservata. */
function faunaDocumentedLevel(r){
 const stages=Object.values(r.faunaKnowledge||{}),seen=stages.filter(x=>['avvistamento','conosciuta','studiata'].includes(x)).length;
 const tracks=stages.filter(x=>x==='tracce').length;
 if(!seen)return tracks?1:0;
 const repeated=(r.faunaSightings?.reports||[]).filter(x=>x.kind==='avvistamento').length;
 return seen>=3&&repeated>=4?3:2;
}
function faunaKnowledgeIncomplete(d,r){return Object.values(r.faunaKnowledge||{}).some(stage=>stage==='tracce');}
function dynamicKnowledgeGaps(d,r){return {fauna:faunaKnowledgeIncomplete(d,r)};}
function regionHasKnowledgeAdvances(d,r){
 // Ricognizioni ripetute possono portare osservazioni fresche di fauna anche
 // dopo che i 7 capitoli generali del territorio hanno raggiunto il livello 3.
 // Una regione non diventa 'esaurita' per il solo progresso astratto.
 return !!d&&!!r;
}
function refreshDynamicKnowledgeState(d,r){const gaps=dynamicKnowledgeGaps(d,r);if(gaps.fauna&&ensureKnowledge(r).fauna.level>=3){r.knowledge.fauna.reliability=Math.min(r.knowledge.fauna.reliability,.72);r.knowledgeNovelty=r.knowledgeNovelty||{};r.knowledgeNovelty.fauna=true;}return gaps;}
function derivedKnownLevel(r){const k=ensureKnowledge(r),d=def(r.id),levels=KNOWLEDGE_KEYS.map(x=>k[x].level),useful=levels.filter(x=>x>=2).length,deep=levels.filter(x=>x>=3).length,dynamicGap=d?Object.values(dynamicKnowledgeGaps(d,r)).some(Boolean):false;if(k.territorio.level<=0)return 0;if(k.territorio.level<2)return 1;if(!dynamicGap&&useful===KNOWLEDGE_KEYS.length&&deep>=5)return 3;if(useful>=3)return 2;return 1;}
function forageLandscapeText(d,r){const f=abundanceLevel(observedVegetationProfile(r).forage),terrain=EXCEL_REGION_MODEL.regions[d.id]?.terreno||d.type,grassland=['Prateria','Pianura'].includes(terrain);
 if(f<=0)return 'La vegetazione utilizzabile come foraggio è quasi assente.';
 if(f===1)return 'La vegetazione utilizzabile come foraggio è scarsa.';
 if(f===2)return grassland?'Il manto erboso appare discontinuo e offre pascoli limitati.':'Le aree con vegetazione utilizzabile come foraggio sono limitate.';
 if(f===3)return grassland?'Un manto erboso abbastanza esteso offre possibilità di pascolo.':'La vegetazione offre discrete possibilità di reperire foraggio.';
 return grassland?(f===5?'Un florido manto erboso copre gran parte della pianura e offre ampie possibilità di pascolo.':'La pianura presenta ampie distese erbose adatte al pascolo.'):(f===5?'La vegetazione permette di procurarsi grandi quantità di foraggio.':'Le risorse vegetali utilizzabili come foraggio sono diffuse.');
}
function foodResourceText(v){const a=abundanceLevel(v);return [
 'Le opportunità di raccolta di alimenti naturali sono pressoché assenti.',
 'Si trovano soltanto poche risorse vegetali commestibili.',
 'La raccolta di alimenti naturali offre possibilità limitate.',
 'La vegetazione offre risorse alimentari utilizzabili dalla comunità.',
 'La raccolta di alimenti naturali può essere abbondante.',
 'La vegetazione offre numerose opportunità di raccolta alimentare.'
 ][a];}
function timberResourceText(v){return [
 'Procurarsi legname risulta molto difficile.',
 'Il legname utilizzabile si trova soltanto in quantità ridotte.',
 'Le possibilità di recuperare legname sono limitate.',
 'Il territorio permette di procurarsi legname senza particolari difficoltà.',
 'Il territorio offre ampie possibilità di recuperare legname.',
 'È possibile procurarsi quantità considerevoli di legname.'
 ][abundanceLevel(v)];}
function medicineResourceText(v){return [
 'Non sono emerse risorse vegetali medicinali significative.',
 'Le risorse vegetali utilizzabili a scopo medicinale sono rare.',
 'Le piante utilizzabili a scopo medicinale sono poco diffuse.',
 'Sono presenti piante utilizzabili a scopo medicinale.',
 'Le piante utilizzabili a scopo medicinale sono diffuse.',
 'La vegetazione offre numerose risorse potenzialmente medicinali.'
 ][abundanceLevel(v)];}
function floraNarrative(d,r,level,forageAlreadyTold=false){const p=observedVegetationProfile(r);if(level<=0)return 'Non esistono informazioni attendibili.';
 if(level===1)return forageAlreadyTold?'Si intravedono risorse vegetali, ma non è ancora possibile valutarle con sicurezza.':`${forageLandscapeText(d,r)} Le altre risorse vegetali non sono ancora state comprese con sicurezza.`;
 return [forageAlreadyTold?'':forageLandscapeText(d,r),foodResourceText(p.food),timberResourceText(p.wood),medicineResourceText(p.med)].filter(Boolean).join(' ');
}
function seasonAtDay(day){return seasons[Math.floor(((Math.max(1,Number(day)||1)-1)%360)/90)];}
function seasonalJourneyContext(report,regionId){const m=EXCEL_REGION_MODEL.regions[regionId]||{},from=seasonAtDay(report.startedDay||Math.max(1,S.day-(report.duration||0))),to=seasons[report.seasonIndex??season()],name=seasonNames[report.seasonIndex??season()],fromName=seasonNames[seasons.indexOf(from)]||seasonNames[0];
 if(from!==to)return `La spedizione ha attraversato il passaggio dalla ${fromName.toLowerCase()} alla ${name.toLowerCase()}, affrontando condizioni stagionali diverse.`;
 const tf=seasonTravelFactor({id:regionId},to),context=tf>=1.03?'generalmente favorevoli agli spostamenti':tf<=.75?'che rendono gli spostamenti più impegnativi':'che richiedono le consuete precauzioni di viaggio';
 return `La spedizione si è svolta durante la ${name.toLowerCase()}; in questo periodo, il clima ${String(m.clima||'locale').toLowerCase()} presenta condizioni ${context}.`;
}
function knowledgeNarrative(d,r,key,level){
 const m=EXCEL_REGION_MODEL.regions[d.id],terrain=m?.terreno||d.type,climate=m?.clima||d.climate;if(level<=0)return 'Non esistono informazioni attendibili.';
 if(key==='territorio'){const forms={Prateria:'una prateria',Pianura:'una pianura',Collina:'un territorio collinare',Montagna:'un territorio montuoso',Palude:'un territorio paludoso',Costa:'un territorio costiero',Deserto:'un territorio desertico',Tundra:'una distesa di tundra'},place=forms[terrain]||`un territorio ${String(terrain).toLowerCase()}`,size=regionNarrativeSize(d.id),sizeText=/media/i.test(size)?'di media estensione':size==='piccola'||size==='piccolo'?'di piccola estensione':size==='vasta'||size==='vasto'?'molto esteso':size==='immensa'||size==='immenso'?'di enorme estensione':size;return level===1?`Da lontano si riconosce ${place}.`:`L’esplorazione ha confermato ${place} ${sizeText}, con clima ${String(climate).toLowerCase()} e piovosità ${m.piovosita>=70?'elevata':m.piovosita>=35?'moderata':'scarsa'}.`; }
 if(key==='percorsi'){const t=EXCEL_CIV_MODEL.terrain[terrain]||{},access=t.accessibilita??.5;
 if(level===1)return 'Sono stati individuati possibili modi di attraversare la regione.';
 const movement=access>=.7?'Il terreno permette di muoversi senza grandi difficoltà':access>=.45?'Attraversare il territorio richiede attenzione e tempo':'Gli spostamenti sono difficoltosi a causa delle caratteristiche del terreno';
 return `${movement}. Gli esploratori hanno riconosciuto collegamenti con ${m.collegamenti.length} regioni confinanti.`;}

 if(key==='acqua'){const f=FishingEngine.ensure(r,d.id),water=FishingEngine.waterLevel(m);if(level===1)return water<=0?'Non si distinguono corsi o bacini d’acqua interni.':water===1?'Sono state individuate poche presenze d’acqua, probabilmente stagionali o di modesta estensione.':water===2?'Si distinguono corsi d’acqua o bacini interni di una certa importanza.':'La regione mostra una presenza abbondante e diffusa di acque interne.';return water<=0?'Non sono emerse acque interne significative.':`L'acqua è ${water>=3?'abbondante e diffusa':water===2?'presente in quantità apprezzabile':'limitata'}; le risorse ittiche conosciute risultano ${abundanceText((f.inland+f.marine)/Math.max(1,f.inlandMax+f.marineMax))}.`;}
 if(key==='flora')return floraNarrative(d,r,level,false);
 if(key==='fauna'){const seen=faunaVisibile(d,r),tracks=tracceVisibili(d,r);return seen.length?`Specie riconosciute in passato: ${seen.join(', ')}${tracks.length?`. Sono note anche impronte non ancora identificate.`:'.'}`:tracks.length?'Sono state rilevate impronte non ancora identificate.':'Non sono stati raccolti indizi sufficientemente chiari per identificare la fauna presente. Il progresso generale dell’esplorazione non equivale a un avvistamento.';}
 if(key==='materiali'){const mat=(r.material||0)>8?'disponibili':(r.material||0)>0?'limitati':'scarsi';const metals=Object.entries(m.deposits||{}).filter(([,x])=>x.scoperto&&S.unlocked?.estrazioneMineraria&&x.stock>0).map(([x])=>x);return `I materiali superficiali utili risultano ${mat}${metals.length?`; depositi compresi: ${metals.join(', ')}`:'. Non sono state scoperte altre risorse'}.`;}
 const aggressive=Object.entries(r.faunaState?.populations||{}).filter(([n,p])=>(p.value||0)>=1&&(EXCEL_FAUNA_MODEL.species[n]?.aggressivita||0)>=30).length,t=EXCEL_CIV_MODEL.terrain[terrain]||{},issues=[];if((t.accessibilita||1)<.55)issues.push(terrain==='Palude'?'terreno cedevole e passaggi difficili':terrain==='Montagna'?'pendii ripidi e passaggi impervi':'terreno difficile da attraversare');if(climate==='Artico'||climate==='Freddo')issues.push('temperature rigide');if(climate==='Arido')issues.push('scarsità d’acqua e forte esposizione');if(aggressive)issues.push('indizi di fauna potenzialmente pericolosa');return level===1?(issues.length?`Sono emerse alcune difficoltà: ${issues.join(', ')}. Il quadro complessivo dei rischi resta incompleto.`:'Non sono emersi pericoli evidenti, ma il quadro dei rischi resta incompleto.'):`L’attraversamento ${terrain==='Montagna'?'richiede di affrontare pendii e passaggi impervi':terrain==='Palude'?'è rallentato dal terreno cedevole e dai passaggi incerti':terrain==='Deserto'?'espone il gruppo alla scarsità d’acqua e alla mancanza di riparo':terrain==='Tundra'?'è reso difficile dal freddo e dalla scarsa protezione':terrain==='Costa'?'permette di avanzare seguendo i tratti più aperti tra la vegetazione costiera':'non presenta ostacoli naturali rilevanti oltre alle normali difficoltà del viaggio'}${aggressive?`; restano inoltre indizi di fauna potenzialmente pericolosa`:''}.`;
}
function normalizeReportText(t){return String(t||'').replace(/\s+/g,' ').trim().toLowerCase().replace(/[.;:,]+$/,'');}
/* Il riconoscimento di una fonte salina e' una conseguenza della ricognizione
 * dei materiali, non una scoperta tecnologica ne' un evento obbligatorio.
 * I depositi rocciosi richiedono indagini piu' approfondite delle croste
 * superficiali. La salamoia puo' essere riconosciuta ma non estratta. */
function recognizeSaltFromExploration(r){
 const deposit=r?.ecology?.deposits?.sale;
 if(!deposit||deposit.stock<=0||deposit.scoperto)return false;
 const level=Number(r.knowledge?.materiali?.level)||0;
 const minimum=deposit.kind==='rock'?2:1;
 if(level<minimum)return false;
 deposit.scoperto=true;
 return true;
}
function advanceKnowledgeFromExpedition(e,r,d){
 const k=ensureKnowledge(r),thresholds=[0,12,30,62],rows=[],objective=e.objective||'generale',weights=(EXP_OBJECTIVES[objective]||EXP_OBJECTIVES.generale).weights;
 for(const key of KNOWLEDGE_KEYS){const before=k[key].level,beforeProgress=k[key].progress,gain=expeditionKnowledgeGain(e,d,r,key),candidate=before<3&&beforeProgress+gain>=thresholds[before+1];rows.push({key,before,beforeProgress,gain,candidate,weight:weights[key]||0});}
 const secondary={percorsi:'pericoli',acqua:'territorio',flora:'acqua',fauna:'pericoli',materiali:'pericoli',pericoli:'percorsi'};
 let eligible=rows.filter(x=>x.candidate),maxAdvances;
 if(objective==='generale')maxAdvances=e.depth==='rapida'?2:e.depth==='approfondita'?6:6;
 else{const allowedKeys=new Set([objective,secondary[objective]]);if(objective==='pericoli')allowedKeys.add('territorio');eligible=eligible.filter(x=>allowedKeys.has(x.key));maxAdvances=objective==='pericoli'?(e.depth==='approfondita'?3:2):(e.depth==='approfondita'?2:1);}
 // Studiare i pericoli richiede osservare anche il territorio: il peso rimane quello della specifica.
 if(objective==='pericoli')eligible.sort((a,b)=>({pericoli:0,territorio:1,percorsi:2}[a.key]??3)-({pericoli:0,territorio:1,percorsi:2}[b.key]??3));
 const allowed=new Set((objective==='pericoli'?eligible:eligible.sort((a,b)=>b.weight*b.gain-a.weight*a.gain)).slice(0,maxAdvances).map(x=>x.key)),changes=[];
 for(const row of rows){const x=k[row.key],next=thresholds[Math.min(3,row.before+1)];x.progress+=row.gain;if(row.candidate&&!allowed.has(row.key))x.progress=Math.min(x.progress,next-.01);while(x.level<3&&x.progress>=thresholds[x.level+1])x.level++;if(x.level>row.before){const beforeText=knowledgeNarrative(d,r,row.key,row.before),afterText=knowledgeNarrative(d,r,row.key,x.level);changes.push({key:row.key,from:row.before,to:x.level,beforeProgress:row.beforeProgress,afterProgress:x.progress,beforeText,afterText,text:afterText,narrativeChanged:normalizeReportText(beforeText)!==normalizeReportText(afterText)});}x.lastObserved=S.day;x.reliability=clamp(.45+.15*x.level,0,1);}
 recognizeSaltFromExploration(r);
 r.known=derivedKnownLevel(r);r.lastObserved=S.day;r.observedFlora=r.flora;return changes;
}

const EXP_MODES={
 prudente:{travelDays:5,searchDays:8,info:.90,risk:.55,forage:.45,label:'Ricognizione prudente',desc:'Il gruppo privilegia la sicurezza, cerca regolarmente acqua e cibo e rinuncia più facilmente alle opportunità pericolose.'},
 ordinaria:{travelDays:4,searchDays:7,info:.82,risk:1,forage:.30,label:'Esplorazione ordinaria',desc:'Il gruppo mantiene un equilibrio tra avanzamento, osservazione e sostentamento.'},
 approfondita:{travelDays:5,searchDays:14,info:.98,risk:.90,forage:.55,label:'Esplorazione approfondita',desc:'Il gruppo resta più a lungo sul territorio, osserva con cura e cerca spesso risorse per sostenersi.'},
 avventurosa:{travelDays:3,searchDays:5,info:.67,risk:1.65,forage:.10,label:'Ricognizione avventurosa',desc:'Il gruppo privilegia velocità e scoperta, usa soprattutto le provviste e accetta rischi elevati.'},
 risorse:{travelDays:5,searchDays:12,info:.92,risk:1.05,forage:.50,label:'Ricerca di risorse',desc:'Il gruppo devia per individuare acqua, piante, materiali e luoghi utili.'}
};
/* Mio Civ v0.70 — PROFILO DI PERICOLOSITÀ DINAMICA (SOLO DIAGNOSTICO)
 * Specifica Esplorazione §11: sette cause reali, stagionalità per clima.
 * L'indice 0–100 NON è una probabilità; NON attiva eventi o danni.
 * Il modello non crea nuovi elementi geografici, malattie o animali.
 * Deriva i dati dallo stato reale della regione, non dalle conoscenze del giocatore.
 * Le funzioni di valutazione non modificano lo stato della partita.
 */
