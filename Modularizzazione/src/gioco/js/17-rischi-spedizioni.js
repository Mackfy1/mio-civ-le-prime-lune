const DANGER_V070={
 climateRisk:{Temperato:.14,Freddo:.38,Tropicale:.37,Arido:.52,Artico:.77},
 terrainRisk:{Prateria:.12,Pianura:.08,Collina:.32,Montagna:.75,Deserto:.68,Tundra:.61,Palude:.72,Costa:.22,Mare:.72,Oceano:.87},
 seasonByClimate:{
  Temperato:{Primavera:.8,Estate:.7,Autunno:1,Inverno:1.5},
  Freddo:{Primavera:1,Estate:.65,Autunno:1.25,Inverno:1.9},
  Tropicale:{Primavera:1.25,Estate:1.5,Autunno:1.15,Inverno:.8},
  Arido:{Primavera:.8,Estate:1.75,Autunno:1,Inverno:.7},
  Artico:{Primavera:1.35,Estate:.8,Autunno:1.55,Inverno:2.2}},
 weights:{terreno:.15,clima:.13,stagione:.17,acqua:.11,orientamento:.14,fauna:.21,isolamento:.09}
};
const DangerEngine={
 // Percorso minimo per adiacenze reali. La distanza non dipende dagli ID regionali.
 hops(from,to){
  if(!from||!to||!EXCEL_REGION_MODEL.regions[from]||!EXCEL_REGION_MODEL.regions[to])return Infinity;
  if(from===to)return 0;
  const queue=[[from,0]],seen=new Set([from]);
  for(let i=0;i<queue.length;i++)for(const n of EXCEL_REGION_MODEL.regions[queue[i][0]].collegamenti||[]){
   if(n===to)return queue[i][1]+1;
   if(!seen.has(n)&&EXCEL_REGION_MODEL.regions[n]){seen.add(n);queue.push([n,queue[i][1]+1]);}
  }
  return Infinity;
 },
 profile(id,opt={}){
  const m=EXCEL_REGION_MODEL.regions[id],r=S?.regions?.[id];if(!m||!r)return null;
  const ter=EXCEL_CIV_MODEL.terrain[m.terreno]||{};
  const currentSeason=opt.seasonName||seasons[season()];
  const seasonMultiplier=DANGER_V070.seasonByClimate[m.clima]?.[currentSeason]??1;
  const terrain=clamp(.56*(DANGER_V070.terrainRisk[m.terreno]??.4)+.44*(1-clamp(ter.accessibilita??.6,0,1)),0,1);
  const climate=clamp(DANGER_V070.climateRisk[m.clima]??.4,0,1);
  const seasonal=clamp((seasonMultiplier-.55)/1.7,0,1);
  const waterLevel=FishingEngine.waterLevel(m);
  // Non si presume che l'acqua sia potabile; la scarsità è un ostacolo logistico.
  // Gli ambienti palustri possono essere difficili da attraversare, senza
  // inventare alluvioni o guadi non presenti nel modello.
  const water=clamp(([.58,.35,.16,.10][waterLevel]??.58)+(m.terreno==='Palude'&&waterLevel>=2?.18:0),0,1);
  const paths=clamp(Number(r.knowledge?.percorsi?.level)||0,0,3);
  const orientation=clamp(.68*(1-clamp(ter.esplorabilita??.7,0,1))+.32*(1-paths/3),0,1);
  const area=Math.max(1,Number(m.areaKm2)||1);
  let safeProduct=1;const animalSources=[];
  for(const [name,p] of Object.entries(r.faunaState?.populations||{})){
   const n=Math.max(0,Number(p?.value)||0),species=EXCEL_FAUNA_MODEL.species[name];
   if(n<=0||!species||species.aggressivita<20)continue;
   // La pressione dipende dal numero REALE di animali per km².
   const density=clamp(Math.sqrt((n/area)/.04),0,1);
   const pressure=clamp((species.aggressivita/100)*density*.55,0,.70);
   if(pressure<=0)continue;
   safeProduct*=1-pressure;
   animalSources.push({name,count:n,pressure:Number((pressure*100).toFixed(3))});
  }
  const fauna=clamp(1-safeProduct,0,1);
  const origin=opt.from||Object.values(S.regions).find(x=>x.pop>0)?.id||'r1';
  const hops=this.hops(origin,id),travel=Math.max(0,Number(opt.travelDays)||0);
  const isolation=Number.isFinite(hops)?clamp(Math.max(0,hops-1)*.17+travel*.023,0,1):1;
  const components={terreno:terrain,clima:climate,stagione:seasonal,acqua:water,orientamento:orientation,fauna,isolamento:isolation};
  const base=100*Object.entries(DANGER_V070.weights).reduce((v,[k,w])=>v+w*components[k],0);
  return {region:id,origin,season:currentSeason,seasonMultiplier,waterLevel,pathKnowledge:paths,hops,animalSources,
   components:Object.fromEntries(Object.entries(components).map(([k,v])=>[k,Number((v*100).toFixed(3))])),
   baseIndex:Number(base.toFixed(3))};
 },
 assess(id,opt={}){
  const p=this.profile(id,opt);if(!p)return null;
  const crew=Math.max(1,Number(opt.crew)||3),src=S?.regions?.[p.origin]?.civ||{},skill=clamp(Number(opt.skill??src.skills?.esplorazione)||0,0,100);
  const equipment=clamp(Number(opt.equipment??((src.tools?.esplorazione||0)/crew)),0,1);
  const duration=Math.max(0,Number(opt.duration)||0),travelDays=Math.max(0,Number(opt.travelDays)||0);
  const depth=opt.depth==='approfondita'?.17:opt.depth==='rapida'?-.12:0;
  const exposure=clamp(.70+duration*.012+travelDays*.012+depth,.55,2.0);
  const injury=clamp((Number(opt.injured)||0)/crew,0,1);
  // Scorte come rapporto fra cibo posseduto e fabbisogno della parte restante.
  const remaining=Math.max(1,Number(opt.remainingDays??duration)||1),foodNeed=crew*EXCEL_CIV_MODEL.baseFood*remaining;
  const supply=opt.food===undefined?1:clamp((Number(opt.food)||0)/foodNeed,0,1);
  const vulnerability=clamp(.64+(1-equipment)*.27+(1-skill/100)*.24+(crew<=2?.12:0)+injury*.43+(1-supply)*.33, .40,2.25);
  const index=clamp(p.baseIndex*exposure*vulnerability,0,100);
  return {...p,crew,skill,equipment,exposure:Number(exposure.toFixed(4)),vulnerability:Number(vulnerability.toFixed(4)),
   rationCoverage:Number(supply.toFixed(4)),index:Number(index.toFixed(3))};
 }
};
function dangerTechnicalMarkup(a){
 if(!a)return '';
 const names={terreno:'Terreno',clima:'Clima',stagione:'Stagione',acqua:'Acqua',orientamento:'Orientamento',fauna:'Fauna',isolamento:'Isolamento'};
 return `<details class="report-disclosure" style="margin:9px 0"><summary>PERICOLOSITÀ DINAMICA · SOLO VISTA TECNICA</summary><div class="report-disclosure-body"><div class="region-data"><span>Indice diagnostico</span><strong>${fmt(a.index,1)} / 100</strong></div><div class="region-data"><span>Ambiente regionale</span><strong>${fmt(a.baseIndex,1)} / 100</strong></div>${Object.entries(a.components).map(([k,v])=>`<div class="region-data"><span>${names[k]}</span><strong>${fmt(v,1)} / 100</strong></div>`).join('')}<div class="region-data"><span>Esposizione / Vulnerabilità</span><strong>×${fmt(a.exposure,2)} / ×${fmt(a.vulnerability,2)}</strong></div><div class="region-data"><span>Provviste residue / previste</span><strong>${fmt(a.rationCoverage*100,0)}%</strong></div><div class="region-data"><span>Distanza per collegamenti</span><strong>${Number.isFinite(a.hops)?a.hops:'irraggiungibile'}</strong></div><p class="option-desc">Indice diagnostico sperimentale: non è una probabilità di incidente. Il motore eventi usa pressione accumulata e cause regionali reali, oltre alla preparazione del gruppo.</p></div></details>`;
}

/* v0.71 — PRESSIONE DI RISCHIO GIORNALIERA
 * Indice diagnostico NON probabilistico. Il sistema v1.05 usa la pressione per valutare eventi.
 * Il profilo di v0.70 resta puro; questa componente aggiorna solo lo stato
 * persistente della spedizione. In futuro, dopo un evento reale, la specifica
 * prevede un residuo pari al 35% della pressione accumulata.
 * Durante il viaggio usiamo il profilo della destinazione come proxy: non
 * disponiamo ancora di pericoli localizzati lungo ogni tratto del percorso.
 */
const RISK_V071={dailyScale:3.5,phaseFactor:{outbound:1.08,search:1.0,return:1.05},delayFactor:1.12,eventResidual:.35};
const RiskPressureEngine={
 normalize(e){
  const positive=v=>Number.isFinite(Number(v))?Math.max(0,Number(v)):0;
  e.riskPressure=positive(e.riskPressure);
  e.riskDays=Math.floor(positive(e.riskDays));
  e.riskLastDaily=positive(e.riskLastDaily);
  e.riskLastIndex=positive(e.riskLastIndex);
  e.riskPeakDaily=positive(e.riskPeakDaily);
  e.riskMaxIndex=positive(e.riskMaxIndex);
  if(!e.riskByPhase||typeof e.riskByPhase!=='object')e.riskByPhase={};
  for(const k of ['outbound','search','return'])e.riskByPhase[k]=positive(e.riskByPhase[k]);
  return e;
 },
 band(p){
  if(p<20)return {label:'Bassa',description:'Evento improbabile secondo le soglie provvisorie.'};
  if(p<40)return {label:'Moderata',description:'Possibili difficoltà: frequenza degli eventi sperimentale.'};
  if(p<65)return {label:'Elevata',description:'Esposizione elevata, con eventi più plausibili.'};
  if(p<85)return {label:'Grave',description:'Esposizione grave, soprattutto se il gruppo è vulnerabile.'};
  return {label:'Critica',description:'Esposizione critica; non implica automaticamente una crisi mortale.'};
 },
 calculate(risk,phase,delayed=false){
  if(!risk)return 0;
  const index=clamp(Number(risk.index)||0,0,100);
  const phaseFactor=RISK_V071.phaseFactor[phase]??1;
  return Math.max(0,index/100*RISK_V071.dailyScale*phaseFactor*(delayed?RISK_V071.delayFactor:1));
 },
 preview(plan){
  const p=plan?.danger;if(!p)return 0;
  const t=Math.max(0,Number(plan.travelDays)||0),r=Math.max(0,Number(plan.searchDays)||0);
  if(!plan.route)return this.calculate(p,'outbound')*t+this.calculate(p,'search')*r+this.calculate(p,'return')*t;
  const route=plan.route,params={from:route.path[0],crew:p.crew,depth:plan.depth,duration:plan.totalDays,travelDays:t,food:plan.food,remainingDays:plan.totalDays,skill:plan.exploration,equipment:plan.equipment};
  let result=this.calculate(p,'search')*r;
  for(const phase of ['outbound','return'])for(const region of route[phase]||[])
   result+=this.calculate(DangerEngine.assess(region,params),phase);
  return result;
 },
 accrue(e){
  this.normalize(e);
  if((Number(e.survivors)||0)<=0)return 0;
  const phase=e.phase;
  const actualRegion=RouteEngine.dailyRegion(e);
  const risk=DangerEngine.assess(actualRegion,{
   from:e.from,crew:e.survivors,depth:e.depth,
   travelDays:e.travelDays,duration:e.expectedDays,
   remainingDays:remainingExpeditionDays(e),food:e.food,injured:e.injured,
   skill:e.departureSkill,equipment:e.departureEquipment
  });
  const amount=this.calculate(risk,phase,(Number(e.delay)||0)>0);
  e.riskPressure+=amount;
  e.riskLastDaily=amount;
  e.riskLastIndex=risk?.index||0;
  e.riskPeakDaily=Math.max(e.riskPeakDaily,amount);
  e.riskMaxIndex=Math.max(e.riskMaxIndex,e.riskLastIndex);
  e.riskDays++;
  e.riskByPhase[phase]=(e.riskByPhase[phase]||0)+amount;
  return amount;
 }
};
function riskPressureTechnicalMarkup(e){
 RiskPressureEngine.normalize(e);
 const pressure=e.riskPressure,band=RiskPressureEngine.band(pressure);
 return `<details class="report-disclosure" style="margin:9px 0"><summary>PRESSIONE DI RISCHIO · SOLO VISTA TECNICA</summary><div class="report-disclosure-body"><div class="region-data"><span>Pressione accumulata</span><strong>${fmt(pressure,2)} punti</strong></div><div class="region-data"><span>Fascia attuale</span><strong>${band.label}</strong></div><div class="region-data"><span>Ultimo incremento giornaliero</span><strong>+${fmt(e.riskLastDaily,3)}</strong></div><div class="region-data"><span>Giorni contabilizzati</span><strong>${e.riskDays}</strong></div><div class="region-data"><span>Ultimo indice diagnostico</span><strong>${fmt(e.riskLastIndex,1)} / 100</strong></div><div class="region-data"><span>Andata / Ricerca / Ritorno</span><strong>${['outbound','search','return'].map(k=>fmt(e.riskByPhase[k],1)).join(' / ')}</strong></div><p class="option-desc">${band.description} Le soglie 20, 40, 65 e 85 sono fasce diagnostiche sperimentali, non percentuali. Gli eventi dipendono anche dalle condizioni effettive. ${e.route?'Durante il viaggio è usato il profilo della regione attraversata ogni giorno.':'Per questa spedizione avviata prima della v0.72 resta la precedente approssimazione della destinazione.'}</p></div></details>`;
}

/* v1.05 — Eventi verticali: le condizioni derivano dalla regione effettivamente
 * attraversata; gli effetti vengono applicati alla spedizione e le scoperte
 * arrivano alla comunità soltanto al rientro di almeno un superstite.
 * I coefficienti che seguono sono sperimentali, non dati storici. */
const EXP_EVENTS={
 sentiero:{title:'Il cammino si fa difficile',component:'terreno',kind:'decision',
  text:'Il gruppo incontra un tratto di territorio che richiede più attenzione del previsto. Aggirarlo costerà tempo; forzare il passaggio espone gli esploratori a incidenti.',
  choices:[['Cercare un percorso meno impegnativo','Rallenta il viaggio, ma riduce i rischi immediati.'],['Affrontare il passaggio','Più rapido, ma esiste il rischio di ferite e, nei casi peggiori, di una perdita.'],['Interrompere la ricerca e tornare','Rientro anticipato quando possibile; durante il ritorno si procede con estrema cautela.']]},
 condizioni:{title:'Condizioni avverse',component:'stagione',kind:'auto'},
 acqua:{title:'L’acqua è difficile da trovare',component:'acqua',kind:'decision',
  text:'In queste terre le acque interne risultano scarse o limitate. Il gruppo deve decidere quanto tempo e quante energie dedicare alla ricerca di condizioni più favorevoli.',
  choices:[['Cercare un itinerario meno esposto','Si impiegano altre albe, aumentando il consumo di provviste.'],['Proseguire senza deviazioni','Si risparmia tempo, accettando un rischio maggiore di difficoltà fisiche.'],['Interrompere la ricerca e rientrare','Se si è già sulla via del ritorno, ci si muove con cautela.']]},
 orientamento:{title:'Riferimenti incerti',component:'orientamento',kind:'decision',
  text:'Il territorio è poco leggibile e i riferimenti per orientarsi sono incerti. Una deviazione potrebbe allungare il viaggio.',
  choices:[['Fermarsi e ricostruire la direzione','Occorre più tempo, ma si possono apprendere informazioni sui percorsi.'],['Continuare cercando di orientarsi','Esito incerto: possibile ritardo o incidente.'],['Rinunciare alla ricerca e rientrare','Si interrompe la ricerca quando è ancora possibile.']]},
 tracce:{title:'Tracce nel territorio',component:'fauna',kind:'auto'},
 fauna:{title:'Animali potenzialmente pericolosi',component:'fauna',kind:'decision',
  text:'Il gruppo incontra animali che potrebbero reagire in modo aggressivo. Osservarli, aggirarli o tentare di passare vicino a loro comporta rischi differenti.',
  choices:[['Allontanarsi senza provocare gli animali','Un percorso più lungo, ma minore rischio di contatto.'],['Osservare da una distanza prudente','Possibile conoscenza del comportamento, ma con rischio moderato.'],['Tentare di passare rapidamente','Possibile risparmio di tempo, con rischio di ferite o morte.']]},
 isolamento:{title:'Provviste e distanza',component:'isolamento',kind:'decision',
  text:'La distanza e le provviste rimaste rendono incerta la continuazione della missione. Il gruppo deve rivedere le proprie priorità.',
  choices:[['Dedicare due albe alla ricerca di cibo','Il gruppo si ferma a raccogliere risorse commestibili realmente presenti. Il risultato può anche non compensare il cibo consumato.'],['Procedere senza soste','Risparmio di tempo, ma possibile esaurimento e incidenti.'],['Alleggerire il carico e concentrarsi sul ritorno','Si abbandona una parte dell’attrezzatura per agevolare il viaggio.']]},
 materiali:{title:'Materiali superficiali osservati',component:'materiali',kind:'auto'}
};
const EXP_EVENT_RULES={minPressure:12,maxDecisionEvents:3,postEventResidual:RISK_V071.eventResidual};

// Stessa razione quotidiana della comunità: 0,20 Cibo per persona.
const DAILY_RATION=EXCEL_CIV_MODEL.baseFood;
const EXP_SUPPLIES={
 scarse:{label:'Scarse',factor:.62,desc:'Provviste limitate. Il gruppo dovrà cercare presto sostentamento sul territorio.'},
 moderate:{label:'Moderate',factor:.88,desc:'Provviste adatte a una missione regolare, integrate quando necessario.'},
 abbondanti:{label:'Abbondanti',factor:1.16,desc:'Una riserva generosa che offre un buon margine per ritardi e imprevisti.'},
 copiose:{label:'Molto abbondanti',factor:1.48,desc:'Un carico molto ampio, più sicuro ma gravoso per il campo di partenza.'}
};
const EXP_MIN=2;
// v0.69 — turni di pratica dell'Esplorazione ricavati dalle spedizioni REALI.
// Le persone non rientrano nei lavoratori del campo. Il contributo 0,9
// converte i soli adulti assenti in equivalenti di lavoro per l'apprendimento.
function explorationDutyForRegion(from){
 let travellingWorkers=0,researchWorkers=0;
 for(const e of (S.expeditions||[])){
  if(e.from!==from||!reg(e.region))continue;
  const survivors=Math.max(0,Math.min(Number(e.crew)||0,Number(e.survivors)||0));
  if(survivors<=0)continue;
  const equivalent=survivors*EXCEL_CIV_MODEL.adultWork;
  travellingWorkers+=equivalent;
  if(e.phase==='search'&&(Number(e.delay)||0)<=0&&(Number(e.searchProgress)||0)<(Number(e.searchTarget)||0))
   researchWorkers+=equivalent;
 }
 return {travellingWorkers,researchWorkers};
}
// Accumula pratica soltanto nei giorni REALMENTE trascorsi in ricerca.
// Il progresso entra nelle abilità collettive solo quando sopravvissuti rientrano:
// una spedizione perduta non trasmette al villaggio la propria esperienza.
function accrueExpeditionLearning(e){
 const home=reg(e.from),target=reg(e.region),targetDef=def(e.region);if(!home||!(e.survivors>0)||!target||!targetDef||!regionHasKnowledgeAdvances(targetDef,target))return 0;
 const c=CivEngine.ensure(home),all=explorationDutyForRegion(e.from);
 const work=CivEngine.workers(c)*clamp(.9+c.morale/500,.9,1.1);
 const equivalent=Math.max(0,Math.min(Number(e.crew)||0,Number(e.survivors)||0))*EXCEL_CIV_MODEL.adultWork;
 const share=work+all.travellingWorkers>0?clamp(equivalent/(work+all.travellingWorkers),0,1):0;
 const previous=clamp(Number(c.skills.esplorazione)||0,0,100);
 const already=Math.max(0,Number(e.trainingGain)||0);
 const step=SkillsEngine.evolve(clamp(previous+already,0,100),share,share,{moraleFactor:SkillsEngine.moraleFactor(c.morale)});
 const gain=Math.max(0,step.change);
 e.trainingGain=already+gain;
 e.trainingDays=Math.max(0,Number(e.trainingDays)||0)+1;
 return gain;
}
const initialFeed=[]; // nessuna cronaca o avviso precompilato

/* v1.13 — Nucleo sociale, prima istituzione e prima interpretazione
   spirituale. Nessun evento attribuisce poteri soprannaturali al mondo. */
const SOCIAL_INSTITUTIONS={
 chief:{name:'Capo tribù',authority:'Prevalentemente accentrato',legitimacy:'Riconoscimento della comunità',duration:'Stabile, riformabile',scope:'Coordinamento delle attività ed emergenze',reaction:'Le contestazioni riguardano la fiducia nella guida e le responsabilità che le sono state affidate.',orientation:'accentrato'},
 council:{name:'Consiglio degli esperti',authority:'Condiviso fra poche figure',legitimacy:'Esperienza e riconoscimento',duration:'Stabile, composizione variabile',scope:'Esperienze precedenti, scelte comuni e controversie',reaction:'Le richieste di compromesso richiamano conoscenze e precedenti conservati dal consiglio.',orientation:'condiviso'},
 assembly:{name:'Assemblea comunitaria',authority:'Condiviso nella comunità',legitimacy:'Partecipazione riconosciuta',duration:'Continua, convocata quando necessario',scope:'Decisioni importanti e responsabilità comuni',reaction:'Le contestazioni possono essere espresse come richieste collettive di revisione.',orientation:'condiviso'},
 guides:{name:'Guide temporanee',authority:'Distribuito secondo i compiti',legitimacy:'Competenza nella situazione concreta',duration:'Temporanea, secondo il compito',scope:'Caccia, esplorazione, raccolta e altri incarichi',reaction:'Eventuali difficoltà emergono tra incarichi e responsabilità differenti.',orientation:'distribuito'}
};
const SOCIAL_FORMATIVE=[['institution','La Prima Voce'],['religion','Oltre il Visibile'],['customs','Il Primo Patto'],['collective','L’Uno e i Molti'],['foreign','Oltre i Nostri Confini'],['force','La Via della Forza'],['tradition','Il Peso delle Tradizioni']];

/* v1.23 — Secondo passo istituzionale. Ogni scelta definisce il criterio di
   legittimazione, non un personaggio specifico o un ruolo imposto dal sesso.
   Nei punteggi: potere + accentrato, forza + militarista,
   individualismo + individualista, apertura + chiusura,
   tradizione + conservatrice. Nessuna decisione cambia le direttive. */
const SOCIAL_AXES={
 authority:{negative:'Potere condiviso',positive:'Potere accentrato'},
 force:{negative:'Pacifista',positive:'Militarista'},
 individualism:{negative:'Collettivista',positive:'Individualista'},
 openness:{negative:'Apertura',positive:'Chiusura'},
 tradition:{negative:'Riformatrice',positive:'Conservatrice'}
};
const INSTITUTION_AUTHORITY_POINTS={chief:3,council:-1,assembly:-2,guides:-3};
const SOCIAL_LEADERSHIP_CRITERIA={
 chief:{title:'Chi guiderà il nostro popolo?',intro:'È stato riconosciuto il bisogno di un capo. Ma da cosa dovrà nascere il suo prestigio? La comunità conosce già persone capaci di affrontare difficoltà diverse, e ora deve decidere quali qualità desidera riconoscere in una guida.',choices:[
  {id:'forza',name:'Il più forte fra noi',text:'La capacità di fronteggiare un pericolo e difendere il gruppo conta più delle altre qualità.',deltas:{force:1}},
  {id:'saggezza',name:'Il più saggio fra noi',text:'La capacità di ascoltare, giudicare con misura e cercare un accordo guiderà la scelta.',deltas:{force:-1}},
  {id:'generosita',name:'Il più generoso',text:'Il popolo riconoscerà chi condivide le risorse e non abbandona chi ha bisogno.',deltas:{individualism:-1}},
  {id:'abilita',name:'Il più abile',text:'La guida verrà scelta fra chi sa affrontare i compiti quotidiani e trasmettere ciò che ha imparato.',deltas:{},learningFactor:1}
 ]},
 council:{title:'Chi prenderà posto nel consiglio?',intro:'La comunità ha affidato le decisioni a un consiglio. Non basta però riunire alcune persone attorno al fuoco: bisogna decidere perché una voce meriti di essere ascoltata più di un’altra.',choices:[
  {id:'memoria',name:'Chi custodisce la memoria del popolo',text:'I racconti e le esperienze tramandate saranno la prima fonte di autorevolezza.',deltas:{tradition:1}},
  {id:'capacita',name:'Chi ha dimostrato maggiori capacità',text:'Il riconoscimento dipenderà dalle competenze mostrate nel lavoro e nelle difficoltà.',deltas:{},learningFactor:1},
  {id:'fiducia',name:'Chi gode della fiducia della comunità',text:'Le persone riconosciute per correttezza e attenzione agli altri avranno voce nel consiglio.',deltas:{individualism:-1}},
  {id:'incarichi',name:'Chi rappresenta i diversi incarichi',text:'Nessuna esperienza pratica dovrebbe restare sempre esclusa dalle decisioni comuni.',deltas:{authority:-1}}
 ]},
 assembly:{title:'Come ascolteremo tutte le voci?',intro:'La comunità ha scelto di discutere le decisioni in assemblea. Ma stare insieme non significa ancora sapere come prendere la parola, come affrontare un contrasto o a chi affidare la preparazione delle scelte.',choices:[
  {id:'parola',name:'Ogni adulto avrà pari diritto di parola',text:'La partecipazione sarà riconosciuta a tutte le persone adulte, senza riservarla a un gruppo ristretto.',deltas:{authority:-1}},
  {id:'accordo',name:'Cercheremo un accordo prima di decidere',text:'I contrasti dovranno essere discussi finché sarà possibile trovare una soluzione condivisa.',deltas:{force:-1}},
  {id:'coinvolti',name:'Ascolteremo soprattutto chi è coinvolto',text:'Chi subirà direttamente le conseguenze di una decisione riceverà particolare attenzione.',deltas:{individualism:1}},
  {id:'portavoce',name:'Affideremo a turno il compito di parlare',text:'Portavoce diversi prepareranno e riferiranno le questioni, senza appropriarsi stabilmente della guida.',deltas:{tradition:-1}}
 ]},
 guides:{title:'Come riconosceremo una guida temporanea?',intro:'Il popolo ha scelto guide diverse per compiti diversi. Quando una difficoltà richiederà una decisione rapida, come verrà individuata la persona da ascoltare?',choices:[
  {id:'esperienza',name:'Chi conosce meglio il compito',text:'L’esperienza diretta sarà il primo motivo per affidare una responsabilità, e le conoscenze saranno trasmesse ad altri.',deltas:{},learningFactor:1},
  {id:'coraggio',name:'Chi ha mostrato coraggio nelle difficoltà',text:'Chi sa affrontare il pericolo senza tirarsi indietro potrà guidare gli altri quando occorre.',deltas:{force:1}},
  {id:'fiducia',name:'Chi ottiene la fiducia delle persone coinvolte',text:'La guida dovrà essere accettata da coloro che prenderanno parte al compito.',deltas:{individualism:-1}},
  {id:'rotazione',name:'A turno, perché più persone imparino',text:'Le responsabilità passeranno fra le persone, evitando che restino sempre nelle stesse mani.',deltas:{authority:-1,tradition:-1}}
 ]}
};

/* v1.12 — Prima conseguenza operativa delle istituzioni: una scelta sulle
   priorità del lavoro può creare una controversia e un compromesso reale.
   Nessun modificatore produttivo viene attribuito all'istituzione. */

/* v1.14 — Memoria delle esperienze: cumulativi realmente osservati dalla
   simulazione, non una cronaca ricostruita. Le partite precedenti iniziano
   la raccolta dal caricamento della nuova versione. */
/* v1.27: pericoli reali del territorio. Le visite dei predatori derivano
   esclusivamente dalle popolazioni faunistiche presenti, dalla loro aggressività
   e dalla superficie regionale. Non vengono generati nemici umani fittizi. */
/* v1.29 — Due luoghi reali di pericolo: uscite per caccia/raccolta e campo.
   Un avvistamento non produce vittime; soltanto uno scontro imminente richiede
   una decisione, senza azioni automatiche attribuite al giocatore. */
