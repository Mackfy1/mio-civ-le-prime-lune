const FishingEngine={
  waterLevel(d){const x=d?.acqueInterne;if(Number.isFinite(Number(x)))return clamp(Math.round(Number(x)),0,3);const t=String(x||'').trim().toLowerCase();if(!t||t==='nessuna'||t==='assente')return 0;if(t.includes('grandi')||t.includes('zona umida')||t.includes('estuario'))return 3;if(t.includes('fiume')||t.includes('fiumi')||t.includes('lago')||t.includes('laghi'))return 2;if(t.includes('ruscell')||t.includes('stagno')||t.includes('stagni')||t.includes('corso stagionale')||t.includes('corso'))return 1;return 0;},
  inlandTable(level){return [{stockKg:0,factor:0},{stockKg:1500,factor:.15},{stockKg:45000,factor:.5},{stockKg:225000,factor:1}][clamp(level,0,3)];},
  proceduralData(id,d){const p=EXCEL_FISHING_MODEL.params,level=this.waterLevel(d),tab=this.inlandTable(level),area=Math.max(0,Number(d?.areaKm2)||0);
    const inlandMax=tab.stockKg*area/(1000*p.kgPerFood),coastKm=d?.terreno==='Costa'?Math.max(1,Math.round(Math.sqrt(area)/4)):0;
    const marineHabitat=coastKm*p.coastBandKm,marineMax=marineHabitat*100*p.coastBiomassKgHa/p.kgPerFood;
    return {waterLevel:level,factorInland:Math.max(Number(d?.risorseTerritoriali?.pesca)||0,tab.factor),inlandMax,inland:inlandMax*p.initialFraction,coastKm,marineHabitat,marineMax,marine:marineMax*p.initialFraction,marineGrowth:coastKm?p.coastGrowth:0};
  },
  createState(id){const d=EXCEL_REGION_MODEL.regions[id],raw=(Object.keys(EXCEL_REGION_MODEL.regions).length===10&&EXCEL_FISHING_MODEL.regions[id])?EXCEL_FISHING_MODEL.regions[id]:null,x=raw||this.proceduralData(id,d),p=EXCEL_FISHING_MODEL.params;
    return {...x,inlandGrowth:p.inlandGrowth,lastCatch:0,lastPotential:0,lastSkillFactor:0};},
  ensure(r,id){if(!r.fishing)r.fishing=this.createState(id);return r.fishing;},
  regenerate(r,id){const f=this.ensure(r,id),grow=(stock,max,annual)=>max<=0?0:Math.min(max,stock+Math.max(0,stock*(annual/365)*(1-stock/max)));
    f.inland=grow(f.inland,f.inlandMax,f.inlandGrowth);f.marine=grow(f.marine,f.marineMax,f.marineGrowth);return f;},
  harvest(r,id,fishers,tool,skill,seasonAccess=1){const f=this.regenerate(r,id),p=EXCEL_FISHING_MODEL.params,sf=.2+1.3*clamp(Number(skill)||0,0,100)/100;
    const wi=f.inlandMax>0?f.factorInland*f.inland/f.inlandMax:0,wm=f.marineMax>0?p.coastFactor*f.marine/f.marineMax:0,total=wi+wm;
    if(fishers<=0||total<=0){f.lastCatch=0;f.lastPotential=0;f.lastSkillFactor=sf;return 0;}
    const yieldPerFisher=(p.kgPerFisher/p.kgPerFood)*sf*Math.max(0,seasonAccess)*Math.max(0,tool||1);
    const potential=Math.max(0,fishers)*yieldPerFisher,pI=potential*(wi/total)*wi,pM=potential*(wm/total)*wm;
    const takeI=Math.min(f.inland,pI),takeM=Math.min(f.marine,pM);f.inland-=takeI;f.marine-=takeM;
    f.lastPotential=potential;f.lastCatch=takeI+takeM;f.lastSkillFactor=sf;return f.lastCatch;
  }
};

const CaptureEngine={
  available(r){return Object.entries(r?.faunaState?.populations||{}).filter(([n,p])=>{const sp=EXCEL_FAUNA_MODEL.species[n];return sp&&p.value>=2&&(sp.addomesticabilita||0)>0&&S.domestication?.species?.[n]?.unlocked===true;});},
  attempt(r,id,name,people=2){const c=CivEngine.ensure(r),p=r.faunaState?.populations?.[name],sp=EXCEL_FAUNA_MODEL.species[name];
    if(!p||!sp||p.value<2)return {ok:false,text:'Non ci sono abbastanza esemplari.'};
    if(!S.domestication?.species?.[name]?.unlocked)return {ok:false,text:'La specie richiede prima uno sblocco specifico tramite eventi.'};
    const k=r.faunaKnowledge?.[name]||'ignoto',localKnowledge={ignoto:0,tracce:.15,avvistamento:.5,conosciuta:.8,studiata:1}[k]||0,sharedKnowledge=civilizationSpeciesKnowledgeFactor(name),knowledge=clamp(.55*localKnowledge+.45*sharedKnowledge,0,1);if(localKnowledge<.45)return {ok:false,text:'La presenza della specie non è ancora stata confermata abbastanza da organizzare una cattura.'};
    const skill=clamp(Number(c.skills?.animali)||0,0,100)/100,hunt=clamp(Number(c.skills?.caccia)||0,0,100)/100;
    const chance=clamp((sp.addomesticabilita||0)*(.15+.45*knowledge+.25*skill+.15*hunt),.02,.85);
    const roll=rand(id+':capture:'+name+':'+S.day);const wounded=roll>chance&&roll<chance+.12;
    if(roll<=chance){const h=LivestockEngine.herd(c,name);if(!h)return {ok:false,text:'Specie non valida.'};const count=Math.min(p.value,Math.max(1,Math.floor(1+chance*3)));p.value-=count;h.count+=count;h.historicMax=Math.max(h.historicMax,h.count);h.state='Contenuta';h.management=true;h.grazing=false;BreedingDiscovery.mark();return {ok:true,count,text:`${count} esemplari di ${name} sono stati catturati e trasferiti alla mandria.`};}
    if(wounded)c.morale=clamp(c.morale-.5,0,100);return {ok:false,text:wounded?'La cattura fallisce e alcuni partecipanti riportano ferite leggere.':'Gli animali sfuggono al tentativo di cattura.'};
  }
};

/* v1.62.57 candidata — via diretta: iniziativa intenzionale, non una scelta di via negli eventi.
 * Il tentativo sblocca soltanto l'accesso alla cattura, mai animali o progresso biologico.
 * L'esperienza precedente richiede una mandria effettivamente gestita, non un flag narrativo. */
const DirectBreedingAttempt557={
 threshold:80,
 materialCost:1,
 workCost:1,
 priorHerd(state,name){
  return Object.values(state.regions||{}).some(r=>Object.entries(r.civ?.herds||{}).some(([other,h])=>
   other!==name&&Math.max(Number(typeof h==='number'?h:h?.historicMax)||0,Number(typeof h==='number'?h:h?.count)||0)>0));
 },
 eligible(state,r,name){
  const species=EXCEL_FAUNA_MODEL.species[name],p=r?.faunaState?.populations?.[name];
  return !!(species&&r&&Number(r.pop)>0&&Number(r.material)>=this.materialCost&&Number(p?.value)>=2&&Number(species.addomesticabilita)>0&&
   Number(state.speciesExperience?.knowledge?.[name])>=this.threshold&&
   r.faunaKnowledge?.[name]&&['conosciuta','studiata'].includes(r.faunaKnowledge[name])&&
   this.priorHerd(state,name)&&state.domestication?.species?.[name]?.unlocked!==true&&
   state.directBreedingAttempts?.[r.id+'@'+name]!==state.day);
 },
 available(state,r){return Object.keys(EXCEL_FAUNA_MODEL.species).filter(name=>this.eligible(state,r,name));},
 attempt(state,r,name){
  if(!this.eligible(state,r,name))return {ok:false,invalid:true,text:'Requisiti del tentativo diretto non soddisfatti.'};
  const species=EXCEL_FAUNA_MODEL.species[name];
  // Stessi pesi epistemici e zootecnici di CaptureEngine: la via diretta resta
  // un tentativo separato dalla cattura, ma non usa una seconda curva arbitraria.
  const localStage={ignoto:0,tracce:.15,avvistamento:.5,conosciuta:.8,studiata:1}[r.faunaKnowledge?.[name]]||0;
  const shared=clamp((Number(state.speciesExperience.knowledge[name])||0)/100,0,1);
  const knowledge=clamp(.55*localStage+.45*shared,0,1);
  const skill=clamp((Number(r.civ?.skills?.animali)||0)/100,0,1);
  const hunt=clamp((Number(r.civ?.skills?.caccia)||0)/100,0,1);
  const chance=clamp(species.addomesticabilita*(.15+.45*knowledge+.25*skill+.15*hunt),.02,.85);
  const roll=rand(r.id+':direct-breeding:'+name+':'+state.day);
  if(!state.directBreedingAttempts||typeof state.directBreedingAttempts!=='object')state.directBreedingAttempts={};
  state.directBreedingAttempts[r.id+'@'+name]=state.day;
  r.material-=this.materialCost;

  if(roll<chance){
   state.domestication.species[name].unlocked=true;
   state.domestication.species[name].route='diretta';
   return {ok:true,chance,text:'L’avvicinamento intenzionale a '+name+' riesce: ora è possibile tentare la cattura. Nessun animale è stato acquisito. Impiegati 1 materiale e 1 unità di lavoro disponibile.'};
  }
  return {ok:false,chance,text:'Il tentativo di avvicinamento a '+name+' fallisce. Nessun animale è stato catturato e nessuna abilità è stata aggiunta. Impiegati 1 materiale e 1 unità di lavoro disponibile.'};
 }
};

/* Mio Civ v1.19.1 — Il ciclo della vita.
 * Le sei fasce e i coefficienti di lavoro/consumo derivano dal foglio Demografia.
 * Le coorti mensili (30 albe = un mese; 360 albe = un anno) permettono
 * di calcolare nascita, crescita e mortalità per età senza NPC individuali.
 * Mortalità e fertilità naturali: curve MODELLISTICHE ispirate alla
 * demografia di popolazioni di sussistenza, NON misure dirette di una
 * specifica popolazione preistorica. Non simuliamo ancora il sesso:
 * la fertilità usa una quota femminile stimata del 50% per coorte.
 * Riferimenti: Gurven & Kaplan 2007 (doi:10.1111/j.1728-4457.2007.00171.x);
 * Gurven, Biodemography of Ageing and Longevity, 2024;
 * Demographic uniformitarianism, 2020 (PMCID: PMC7741105).
 */
const AGE_BANDS_V119=[
  {name:'0–5',from:0,to:6,work:0,food:.45},
  {name:'6–11',from:6,to:12,work:.25,food:.65},
  {name:'12–15',from:12,to:16,work:.60,food:.85},
  {name:'16–49',from:16,to:50,work:1,food:1},
  {name:'50–59',from:50,to:60,work:.80,food:.90},
  {name:'60+',from:60,to:101,work:.50,food:.80}
];
// Probabilità annue di morte naturale, prima di fame ed esposizione.
// I rischi sono particolarmente elevati nel primo anno e aumentano dopo i 40,
// ma non esiste alcun limite automatico a 40 anni.
const DEMOGRAPHY_NATURAL_MORTALITY=[
 {from:0,to:1,rate:.17}, {from:1,to:5,rate:.050},
 {from:5,to:12,rate:.022}, {from:12,to:16,rate:.008},
 {from:16,to:40,rate:.011}, {from:40,to:50,rate:.018},
 {from:50,to:60,rate:.035}, {from:60,to:70,rate:.070},
 {from:70,to:80,rate:.140}, {from:80,to:90,rate:.240},
 {from:90,to:101,rate:.380}
];
// Nascite annue per donna nell'intervallo d'età; sommando la curva si
// ottiene ~4,1 nati per donna sull'intera vita in condizioni ottimali.
const DEMOGRAPHY_FERTILITY=[
 {from:16,to:20,rate:.050}, {from:20,to:25,rate:.180},
 {from:25,to:30,rate:.225}, {from:30,to:35,rate:.205},
 {from:35,to:40,rate:.130}, {from:40,to:45,rate:.040},
 {from:45,to:50,rate:.004}
];
const DEMOGRAPHY_INITIAL_RATIOS={
 young:[[0,6,18],[6,12,13],[12,16,9]],
 adult:[[16,40,40],[40,50,10],[50,60,7],[60,70,2.1],[70,80,.75],[80,90,.15]]
};
/* v1.22 — Donne e uomini.
 * Le probabilità restano continue, ma nascite, morti e movimenti sono
 * eventi INTERI. PRNG per alba/insediamento/fase: riproducibile dai salvataggi.
 * Le partite precedenti con individui frazionari sono convertite una volta.
 */
