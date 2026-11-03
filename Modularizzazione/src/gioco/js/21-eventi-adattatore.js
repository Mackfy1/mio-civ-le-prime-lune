const EventAdapter={
 schema:'miociv-event-pack/2.0',
 actions:new Set(['morale_varia','filosofia_varia','ricorda','scorte_sblocca','scorte_applica','razioni_applica','cibo_consuma','medicinali_consuma','ferita_aggiungi']),
 globalParams:new Set(['tempo.alba','tempo.anno','tempo.stagione','tempo.albe_alla_stagione','civ.popolazione','civ.morale','civ.campi','civ.cibo_totale','civ.politica_scorte','civ.politiche_scoperte','civ.scorte_prologo','civ.diritto_alimentare','civ.diritto_deciso','civ.cure','civ.priorita_raccolta','civ.priorita_caccia','civ.priorita_artigianato','civ.priorita_estrazione','civ.priorita_commestibile','civ.priorita_legname','civ.priorita_medicinali','civ.priorita_foraggio','civ.formativa_istituzione','civ.criterio_guida','civ.formativa_religione','civ.formativa_patto','civ.formativa_collettivo','civ.formativa_confini','civ.formativa_forza','civ.formativa_tradizioni','civ.istituzione','civ.filosofia_authority','civ.filosofia_force','civ.filosofia_individualism','civ.filosofia_openness','civ.filosofia_tradition','civ.carestie_registrate','civ.esperienze_registrate','civ.esperienza_caccia','civ.specie_venerata_disponibile','civ.spedizioni_concluse','civ.morti_predatori','civ.feriti_predatori','civ.episodi_predatori','civ.spedizioni_attive','civ.trasferimenti_attivi','civ.evento_pendente','civ.evento_completato']),
 regionalParams:new Set(['regione.abitanti','regione.cibo','regione.medicinali','regione.legname','regione.materiali','regione.foraggio','regione.cibo_accessibile','regione.autonomia','regione.morale','regione.feriti','regione.feriti_gravi','regione.conoscenza','regione.nome_conosciuto','regione.abilita_piante','regione.abilita_caccia','regione.abilita_esplorazione','regione.riserve_locali','regione.fauna_conosciuta','regione.terreno','regione.clima','regione.ecologia_commestibile_stock','regione.ecologia_commestibile_max','regione.ecologia_commestibile_percento','regione.ecologia_foraggio_stock','regione.ecologia_foraggio_max','regione.ecologia_foraggio_percento','regione.ecologia_legname_stock','regione.ecologia_legname_max','regione.ecologia_legname_percento','regione.ecologia_medicinale_stock','regione.ecologia_medicinale_max','regione.ecologia_medicinale_percento','regione.coltura_giorni','regione.coltura_potenziale','regione.coltura_maturazione','regione.pesca_acque_interne','regione.pesca_mare','regione.pesca_ultima','regione.lavoro_raccolta','regione.lavoro_coltivazione','regione.lavoro_pesca','regione.produzione_commestibile','regione.produzione_foraggio','regione.produzione_legname','regione.produzione_medicinali','regione.raccolta_alba','regione.pescato_alba','regione.raccolto_agricolo_alba','regione.lavoro_estrazione','regione.lavoro_artigianato','regione.materiali_estratti_alba','regione.strumenti_prodotti_alba','regione.costruzione_alba','regione.strumenti_raccolta','regione.strumenti_pesca','regione.infrastruttura_abitazioni','regione.infrastruttura_stoccaggio','regione.strumenti_coltivazione','regione.strumenti_caccia','regione.strumenti_artigianato','regione.strumenti_estrazione','regione.infrastruttura_contenimento','regione.usura_raccolta_alba','regione.usura_pesca_alba','regione.usura_estrazione_alba','regione.allevamento_animali','regione.allevamento_pastori','regione.allevamento_foraggio','regione.allevamento_cibo','regione.allevamento_nascite','regione.allevamento_fughe','regione.allevamento_morti_fame','regione.allevamento_foraggio_obiettivo','regione.allevamento_pascolo','regione.allevamento_foraggio_scorte','regione.allevamento_carne','regione.allevamento_macellazione_gestita','regione.allevamento_macellazione_emergenza','regione.allevamento_morti_naturali','regione.allevamento_copertura_contenimento']),
 paramTypes:{"tempo.alba":"number","tempo.anno":"number","tempo.stagione":"enum","tempo.albe_alla_stagione":"number","civ.popolazione":"number","civ.morale":"number","civ.campi":"number","civ.cibo_totale":"number","civ.politica_scorte":"enum","civ.politiche_scoperte":"set","civ.scorte_prologo":"boolean","civ.diritto_alimentare":"enum","civ.diritto_deciso":"boolean","civ.cure":"enum","civ.priorita_raccolta":"number","civ.priorita_caccia":"number","civ.priorita_artigianato":"number","civ.priorita_estrazione":"number","civ.priorita_commestibile":"number","civ.priorita_legname":"number","civ.priorita_medicinali":"number","civ.priorita_foraggio":"number","civ.formativa_istituzione":"boolean","civ.formativa_religione":"boolean","civ.formativa_patto":"boolean","civ.formativa_collettivo":"boolean","civ.formativa_confini":"boolean","civ.formativa_forza":"boolean","civ.formativa_tradizioni":"boolean","civ.istituzione":"enum","civ.filosofia_authority":"number","civ.filosofia_force":"number","civ.filosofia_individualism":"number","civ.filosofia_openness":"number","civ.filosofia_tradition":"number","civ.carestie_registrate":"number","civ.esperienze_registrate":"number","civ.spedizioni_concluse":"number","civ.morti_predatori":"number","civ.feriti_predatori":"number","civ.episodi_predatori":"number","civ.spedizioni_attive":"number","civ.trasferimenti_attivi":"number","civ.evento_pendente":"boolean","civ.evento_completato":"boolean","regione.abitanti":"number","regione.cibo":"number","regione.medicinali":"number","regione.legname":"number","regione.materiali":"number","regione.foraggio":"number","regione.cibo_accessibile":"number","regione.autonomia":"number","regione.morale":"number","regione.feriti":"number","regione.feriti_gravi":"number","regione.conoscenza":"number","regione.nome_conosciuto":"boolean","regione.fauna_conosciuta":"enum","regione.ecologia_commestibile":"number","regione.fauna_reale":"number","regione.terreno":"enum","regione.clima":"enum","regione.ecologia_medicinale_percento":"number","regione.coltura_giorni":"number","regione.coltura_potenziale":"number","regione.coltura_maturazione":"number","regione.pesca_acque_interne":"number","regione.pesca_mare":"number","regione.pesca_ultima":"number","regione.lavoro_raccolta":"number","regione.lavoro_coltivazione":"number","regione.lavoro_pesca":"number","regione.produzione_commestibile":"number","regione.produzione_foraggio":"number","regione.produzione_legname":"number","regione.produzione_medicinali":"number","regione.raccolta_alba":"number","regione.pescato_alba":"number","regione.raccolto_agricolo_alba":"number","regione.lavoro_estrazione":"number","regione.lavoro_artigianato":"number","regione.materiali_estratti_alba":"number","regione.strumenti_prodotti_alba":"number","regione.costruzione_alba":"number","regione.strumenti_raccolta":"number","regione.strumenti_pesca":"number","regione.infrastruttura_abitazioni":"number","regione.infrastruttura_stoccaggio":"number","regione.strumenti_coltivazione":"number","regione.strumenti_caccia":"number","regione.strumenti_artigianato":"number","regione.strumenti_estrazione":"number","regione.infrastruttura_contenimento":"number","regione.usura_raccolta_alba":"number","regione.usura_pesca_alba":"number","regione.usura_estrazione_alba":"number","regione.allevamento_animali":"number","regione.allevamento_pastori":"number","regione.allevamento_foraggio":"number","regione.allevamento_cibo":"number","regione.allevamento_nascite":"number","regione.allevamento_fughe":"number","regione.allevamento_morti_fame":"number","regione.allevamento_foraggio_obiettivo":"number","regione.allevamento_pascolo":"number","regione.allevamento_foraggio_scorte":"number","regione.allevamento_carne":"number","regione.allevamento_macellazione_gestita":"number","regione.allevamento_macellazione_emergenza":"number","regione.allevamento_morti_naturali":"number","regione.allevamento_copertura_contenimento":"number","regione.ecologia_medicinale_max":"number","regione.ecologia_medicinale_stock":"number","regione.ecologia_legname_percento":"number","regione.ecologia_legname_max":"number","regione.ecologia_legname_stock":"number","regione.ecologia_foraggio_percento":"number","regione.ecologia_foraggio_max":"number","regione.ecologia_foraggio_stock":"number","regione.ecologia_commestibile_percento":"number","regione.ecologia_commestibile_max":"number","regione.ecologia_commestibile_stock":"number","regione.abilita_piante":"number","regione.abilita_caccia":"number","regione.abilita_esplorazione":"number","regione.riserve_locali":"enum","spedizione.sopravvissuti":"number","spedizione.provviste":"number","spedizione.fase":"enum","spedizione.feriti":"number"},
 normalize(){if(!S.eventPack||typeof S.eventPack!=='object')S.eventPack={schema:this.schema,name:'',events:[],ledger:{},skipped:[],importDay:null};const p=S.eventPack;if(!Array.isArray(p.events))p.events=[];if(!p.ledger||typeof p.ledger!=='object'||Array.isArray(p.ledger))p.ledger={};if(!Array.isArray(p.skipped))p.skipped=[];return p;},
 hasRegionRules(e){return [...e.trigger.conditions,...e.choices.flatMap(c=>c.availableWhen)].some(r=>this.regionalParams.has(r.param))||e.choices.some(c=>c.actions.some(a=>['cibo_consuma','medicinali_consuma','ferita_aggiungi'].includes(a.type)));},
 readParam(key,ctx,rule={}){

  if(key.startsWith('civ.tecnologia_')){
    const id=key.slice('civ.tecnologia_'.length).replaceAll('_','-');
    if(!['cucitura-pelli','prime-abitazioni','ripari-durevoli','essiccazione','affumicatura','salatura','fermentazione'].includes(id))return undefined;
    return TechnologyEngine.known(id);
  }
  if(key.startsWith('regione.esperienza_')||key==='regione.ripari_capacita'){
    const rr=reg(ctx.regionId);if(!rr||!(rr.pop>0))return undefined;
    if(key==='regione.ripari_capacita')return Math.max(0,Number(rr.civ?.infrastructure?.ripari)||0);
    if(key==='regione.esperienza_conservazione_albe')return Math.max(0,Number(rr.foodPreservationExperience?.observedDays)||0);
    const code=key.slice('regione.esperienza_'.length);
    const mapping={pelli_recuperate:'animalRecovered',pelli_manufatti:'roughProduced',pelli_albe:'roughDays',ripari_costruiti:'shelterBuilt',ripari_lavoro:'shelterWork',ripari_smontati:'shelterDismantled',ripari_albe_smontaggio:'dismantleDays',ripari_materiali_recuperati:'recoveredMaterials',ripari_albe_recupero:'recoveryDays',ripari_albe_occupazione:'shelterOccupiedDays'};
    if(!Object.hasOwn(mapping,code))return undefined;
    return Math.max(0,Number(rr.civ?.technologyExperience?.[mapping[code]])||0);
  }
  const r=reg(ctx.regionId),social=S.social||{},exp=social.experiences||{};
  if(key.startsWith('regione.')){
   if(!r)return undefined;
    // Ecologia regionale: lettura pura, protetta da conoscenza e stato già inizializzato.
    if(key.startsWith('regione.ecologia_')){
     if(!(r.known>=2))return undefined;
     const m=/^regione\.ecologia_(commestibile|foraggio|legname|medicinale)_(stock|max|percento)$/.exec(key);
     if(!m)return undefined;
     const item=r.ecology?.resources?.[m[1]],stock=item?.stock,max=item?.max;
     if(!Number.isFinite(stock)||!Number.isFinite(max)||stock<0||max<0||stock>max)return undefined;
     if(m[2]==='stock')return stock;
     if(m[2]==='max')return max;
     return max>0?100*stock/max:undefined;
    }
    // Blocco 9: soli dati persistenti, senza step di agricoltura o pesca.
    if(key.startsWith('regione.coltura_')||key.startsWith('regione.pesca_')){
     if(!(r.known>=2))return undefined;
     const crops=Object.values(r.fieldCrops||{}).filter(x=>x&&TerritorialCrops.species[x.speciesId]);
     const fields={'regione.coltura_giorni':crops.length?Math.max(...crops.map(x=>x.age||0)):undefined,'regione.coltura_potenziale':crops.length?crops.reduce((n,x)=>n+(x.harvestRemaining===undefined?x.seeds*(TerritorialCrops.species[x.speciesId]?.baseYield||0)*x.condition:x.harvestRemaining),0):undefined,'regione.coltura_maturazione':crops.length?crops.reduce((n,x)=>n+Math.min(1,x.age/TerritorialCrops.species[x.speciesId].growthDays),0)/crops.length:undefined,'regione.pesca_acque_interne':r.fishing?.inland,'regione.pesca_mare':r.fishing?.marine,'regione.pesca_ultima':r.fishing?.lastCatch};
     if(!Object.hasOwn(fields,key))return undefined;
     const value=fields[key];return typeof value==='number'&&Number.isFinite(value)&&value>=0?value:undefined;
    }
    // Blocco 9, secondo incremento: risultati dell'ultima alba senza simulare produzione.
    if(['regione.lavoro_raccolta','regione.lavoro_coltivazione','regione.lavoro_pesca','regione.produzione_commestibile','regione.produzione_foraggio','regione.produzione_legname','regione.produzione_medicinali','regione.raccolta_alba','regione.pescato_alba','regione.raccolto_agricolo_alba'].includes(key)){
     if(!(r.known>=2)||!r.civ?.last||r.civ.last.lastAlba!==S.day)return undefined;
     const last=r.civ.last,fields={
      'regione.lavoro_raccolta':last.workPlan?.planned?.raccolta,
      'regione.lavoro_coltivazione':last.workPlan?.planned?.coltivazione,
      'regione.lavoro_pesca':last.workPlan?.planned?.pesca,
      'regione.produzione_commestibile':last.harvestByType?.commestibile,
      'regione.produzione_foraggio':last.harvestByType?.foraggio,
      'regione.produzione_legname':last.harvestByType?.legname,
      'regione.produzione_medicinali':last.harvestByType?.medicinali,
      'regione.raccolta_alba':last.harvested,
      'regione.pescato_alba':last.fish,
      'regione.raccolto_agricolo_alba':last.farming?.harvest
     };
     const v=fields[key];return typeof v==='number'&&Number.isFinite(v)&&v>=0?v:undefined;
    }
    // Blocco 10: letture osservabili; nessuna esecuzione di produzione o crafting.
    if(['regione.lavoro_estrazione','regione.lavoro_artigianato','regione.materiali_estratti_alba','regione.strumenti_prodotti_alba','regione.costruzione_alba','regione.strumenti_raccolta','regione.strumenti_pesca','regione.infrastruttura_abitazioni','regione.infrastruttura_stoccaggio'].includes(key)){
     const direct={'regione.strumenti_raccolta':r.civ?.tools?.raccolta,'regione.strumenti_pesca':r.civ?.tools?.pesca,'regione.infrastruttura_abitazioni':r.civ?.infrastructure?.abitazioni,'regione.infrastruttura_stoccaggio':r.civ?.infrastructure?.stoccaggio};
     const recent=r.civ?.last?.lastAlba===S.day;
     const daily=recent?{'regione.lavoro_estrazione':r.civ.last.workPlan?.planned?.estrazione,'regione.lavoro_artigianato':r.civ.last.workPlan?.planned?.artigianato,'regione.materiali_estratti_alba':r.civ.last.extracted,'regione.strumenti_prodotti_alba':r.civ.last.toolProduction,'regione.costruzione_alba':r.civ.last.construction}:{};
     const val=Object.hasOwn(direct,key)?direct[key]:daily[key];
     if(!(r.known>=2)||typeof val!=='number'||!Number.isFinite(val)||val<0)return undefined;
     return val;
    }
    // Blocco 10 parte 2: inventario persistente e usura registrata, letture pure.
    if(key.startsWith('regione.usura_')||key==='regione.infrastruttura_contenimento'||['regione.strumenti_coltivazione','regione.strumenti_caccia','regione.strumenti_artigianato','regione.strumenti_estrazione'].includes(key)){
     if(!(r.known>=2))return undefined;
     const persistent={'regione.strumenti_coltivazione':r.civ?.tools?.coltivazione,'regione.strumenti_caccia':r.civ?.tools?.caccia,'regione.strumenti_artigianato':r.civ?.tools?.artigianato,'regione.strumenti_estrazione':r.civ?.tools?.estrazione,'regione.infrastruttura_contenimento':r.civ?.infrastructure?.contenimento};
     const wear=r.civ?.last?.lastAlba===S.day?{'regione.usura_raccolta_alba':r.civ.last.equipment?.wearLoss?.raccolta,'regione.usura_pesca_alba':r.civ.last.equipment?.wearLoss?.pesca,'regione.usura_estrazione_alba':r.civ.last.equipment?.wearLoss?.estrazione}:{};
     const value=Object.hasOwn(persistent,key)?persistent[key]:wear[key];
     return typeof value==='number'&&Number.isFinite(value)&&value>=0?value:undefined;
    }
    // Blocco 11 parte 2: solo risultati dell'alba registrati da LivestockEngine.
    if(Object.hasOwn({"regione.allevamento_foraggio_obiettivo":"forageTarget","regione.allevamento_pascolo":"pasture","regione.allevamento_foraggio_scorte":"fromStock","regione.allevamento_carne":"meatProduced","regione.allevamento_macellazione_gestita":"managedSlaughter","regione.allevamento_macellazione_emergenza":"emergencySlaughter","regione.allevamento_morti_naturali":"naturalDeaths","regione.allevamento_copertura_contenimento":"containmentCoverage"},key)){
     if(!(r.known>=2)||r.civ?.last?.lastAlba!==S.day)return undefined;
     const field={"regione.allevamento_foraggio_obiettivo":"forageTarget","regione.allevamento_pascolo":"pasture","regione.allevamento_foraggio_scorte":"fromStock","regione.allevamento_carne":"meatProduced","regione.allevamento_macellazione_gestita":"managedSlaughter","regione.allevamento_macellazione_emergenza":"emergencySlaughter","regione.allevamento_morti_naturali":"naturalDeaths","regione.allevamento_copertura_contenimento":"containmentCoverage"}[key],v=r.civ.last.livestock?.[field];
     return typeof v==='number'&&Number.isFinite(v)&&v>=0?v:undefined;
    }
    // Blocco 11: indicatori dell'alba già registrati, senza chiamare LivestockEngine.
    if(key.startsWith('regione.allevamento_')){
     if(!(r.known>=2)||r.civ?.last?.lastAlba!==S.day)return undefined;
     const values={'regione.allevamento_animali':r.civ.last.livestock?.contained,'regione.allevamento_pastori':r.civ.last.livestock?.shepherds,'regione.allevamento_foraggio':r.civ.last.livestock?.forageNeed,'regione.allevamento_cibo':r.civ.last.livestock?.foodProduced,'regione.allevamento_nascite':r.civ.last.livestock?.births,'regione.allevamento_fughe':r.civ.last.livestock?.escaped,'regione.allevamento_morti_fame':r.civ.last.livestock?.hungerDeaths};
     const v=values[key];return typeof v==='number'&&Number.isFinite(v)&&v>=0?v:undefined;
    }
   switch(key){
    case 'regione.abitanti':return r.pop;case 'regione.cibo':return r.food;case 'regione.medicinali':return r.medicinal;
    case 'regione.legname':return r.wood;case 'regione.materiali':return r.material;case 'regione.foraggio':return r.forage;
    case 'regione.cibo_accessibile':{const need=CivEngine.ration(CivEngine.ensure(r));return StockEngine.plan(r.id,need,r.food,seasons[season()]).accessibleStart;}
    case 'regione.autonomia':{const need=CivEngine.ration(CivEngine.ensure(r));return need>0?StockEngine.plan(r.id,need,r.food,seasons[season()]).accessibleStart/need:0;}
    case 'regione.morale':return r.civ?.morale;case 'regione.feriti':return r.civ?.wounds?.length||0;
    case 'regione.feriti_gravi':return (r.civ?.wounds||[]).filter(w=>w.severity==='grave').length;
    case 'regione.conoscenza':return r.known;case 'regione.nome_conosciuto':return !!r.nameKnown;
    case 'regione.abilita_piante':return r.civ?.skills?.piante;case 'regione.abilita_caccia':return r.civ?.skills?.caccia;
    case 'regione.abilita_esplorazione':return r.civ?.skills?.esplorazione;case 'regione.riserve_locali':return r.local?.policy??null;
    case 'regione.fauna_conosciuta':return typeof rule.contextKey==='string'&&rule.contextKey?r.faunaKnowledge?.[rule.contextKey]:undefined;
    case 'regione.terreno':return r.known>=2?EXCEL_REGION_MODEL.regions[r.id]?.terreno:undefined;
    case 'regione.clima':return r.known>=2?EXCEL_REGION_MODEL.regions[r.id]?.clima:undefined;


   }
   return undefined;
  }
  switch(key){
   case 'tempo.alba':return S.day;case 'tempo.anno':return Math.floor((S.day-1)/360)+1;
   case 'tempo.stagione':return seasons[season()];case 'tempo.albe_alla_stagione':return 90-((S.day-1)%90);
   case 'civ.popolazione':return populations();case 'civ.morale':return S.morale;
   case 'civ.campi':return Object.values(S.regions).filter(v=>v.pop>0).length;
   case 'civ.cibo_totale':return foodTotal();case 'civ.politica_scorte':return S.policy;
   case 'civ.politiche_scoperte':return S.stockTradition?.known||[];
   case 'civ.scorte_prologo':return !!S.stockTradition?.originDone;
   case 'civ.diritto_alimentare':return S.foodCustom?.rule;case 'civ.diritto_deciso':return !!S.foodCustom?.decided;
   case 'civ.cure':return S.carePolicy;
   case 'civ.priorita_raccolta':return S.priorities.raccolta;case 'civ.priorita_caccia':return S.priorities.caccia;
   case 'civ.priorita_artigianato':return S.priorities.artigianato;case 'civ.priorita_estrazione':return S.priorities.estrazione;
   case 'civ.priorita_commestibile':return S.harvest.commestibile;case 'civ.priorita_legname':return S.harvest.legname;
   case 'civ.priorita_medicinali':return S.harvest.medicinali;case 'civ.priorita_foraggio':return S.harvest.foraggio;
   case 'civ.formativa_istituzione':return !!social.formative?.institution;
   case 'civ.formativa_religione':return !!social.formative?.religion;
   case 'civ.formativa_patto':return !!social.formative?.customs;
   case 'civ.formativa_collettivo':return !!social.formative?.collective;
   case 'civ.formativa_confini':return !!social.formative?.foreign;
   case 'civ.formativa_forza':return !!social.formative?.force;
   case 'civ.formativa_tradizioni':return !!social.formative?.tradition;
   case 'civ.istituzione':return social.institution?.id||'nessuna';
   case 'civ.esperienza_caccia':return Number(ExperienceEngine.ensure().work?.caccia)||0;
   case 'civ.specie_venerata_disponibile':return !!SacredSpeciesSelector.find(S);
   case 'civ.criterio_guida':return social.institution?.selection?.id||'nessuno';
   case 'civ.filosofia_authority':case 'civ.filosofia_force':case 'civ.filosofia_individualism':case 'civ.filosofia_openness':case 'civ.filosofia_tradition':return social.philosophyScores?.[key.split('_')[1]]||0;
   case 'civ.carestie_registrate':return Number(exp.scarcityDays??ExperienceEngine.ensure()?.scarcityDays)||0;
   case 'civ.esperienze_registrate':return Number(ExperienceEngine.ensure()?.recordedDays)||0;
   case 'civ.spedizioni_concluse':return Number(exp.expeditions?.completed)||0;
   case 'civ.morti_predatori':return Number(exp.predatorIncidents?.dead)||0;
   case 'civ.feriti_predatori':return Number(exp.predatorIncidents?.injured)||0;
   case 'civ.episodi_predatori':return Number(exp.predatorIncidents?.encounters)||0;
   case 'civ.spedizioni_attive':return S.expeditions.length;
   case 'civ.trasferimenti_attivi':return S.migrations.length+S.transfers.length;
   case 'civ.evento_pendente':return !!S.pending;
   case 'civ.evento_completato':{
    const key=rule.contextKey;
    if(typeof key!=='string'||!key)return undefined;
    // Forma base: "id-evento". Variante di ramo: "id-evento#id-scelta".
    // I rami sono verificati attraverso le scelte realmente concluse nel ledger.
    const separator=key.indexOf('#');
    const id=separator<0?key:key.slice(0,separator);
    const chosen=separator<0?null:key.slice(separator+1);
    if(!id||chosen==='')return undefined;
    const lab=S.eventLab?.ledger||{};
    const entries=Object.entries(lab).filter(([entry])=>entry===id||entry.startsWith(id+'@'))
      .map(([,record])=>record);
    if(chosen!==null)return entries.some(record=>EventSchedule59.history(record).some(h=>h.choiceId===chosen));
    return !!(S.eventDone?.includes(id)||S.eventPack?.ledger?.[id]||
      entries.some(record=>record?.status==='done'||EventSchedule59.history(record).length>0));

   }
  }
  return undefined;
 },
 compare(rule,ctx){const val=this.readParam(rule.param,ctx,rule);if(val===undefined||val===null)return false;
  const op=rule.op,raw=rule.value;if(op==='contains')return Array.isArray(val)&&val.includes(raw);
  if(op==='not_contains')return Array.isArray(val)&&!val.includes(raw);
  const a=typeof val==='number'?val:val,b=typeof val==='number'?Number(raw):typeof val==='boolean'?(raw===true||raw==='true'):raw;
  return op==='eq'?a===b:op==='ne'?a!==b:op==='gt'?a>b:op==='gte'?a>=b:op==='lt'?a<b:op==='lte'?a<=b:false;
 },
 match(conditions,logic,ctx){if(!conditions.length)return true;return logic==='any'?conditions.some(r=>this.compare(r,ctx)):conditions.every(r=>this.compare(r,ctx));},
 validateRule(r){if(!r||typeof r!=='object'||typeof r.param!=='string')return 'condizione non valida';
  if(!this.globalParams.has(r.param)&&!this.regionalParams.has(r.param))return 'parametro non collegato: '+r.param;
  if(this.regionalParams.has(r.param)&&r.scopeRef&&!['evento','regione'].includes(r.scopeRef))return 'contesto regionale non supportato: '+r.scopeRef;
  const op=r.op;if(!['eq','ne','gt','gte','lt','lte','contains','not_contains'].includes(op))return 'operatore non ammesso';
  const t=this.paramTypes[r.param]||'unknown';if(t==='set'&& !['contains','not_contains'].includes(op))return 'operatore incompatibile con insieme';
  if(t==='boolean'&& !['eq','ne'].includes(op))return 'operatore incompatibile con booleano';
  if(t==='enum'&& !['eq','ne'].includes(op))return 'operatore incompatibile con opzione';
  if(t==='number'&&(!['eq','ne','gt','gte','lt','lte'].includes(op)||!Number.isFinite(Number(r.value))))return 'numero o operatore non valido';
  if(['regione.fauna_conosciuta','civ.evento_completato'].includes(r.param)&&!r.contextKey)return 'manca specie o ID di evento';
  if(typeof r.contextKey==='string'&&r.contextKey.length>100)return 'contesto troppo lungo';
  return '';
 },
 validateAction(a){if(!a||!this.actions.has(a.type))return 'azione non collegata: '+(a?.type||'?');const p=a.args||{},n=k=>Number.isFinite(Number(p[k]));
  if(a.type==='morale_varia')return n('delta')&&Math.abs(Number(p.delta))<=20&&typeof p.causa==='string'?'':'morale: delta massimo ±20 e causa richiesta';
  if(a.type==='filosofia_varia')return ['authority','force','individualism','openness','tradition'].includes(p.asse)&&n('delta')&&Math.abs(Number(p.delta))<=20&&Number.isInteger(Number(p.delta))&&Number(p.delta)!==0?'':'filosofia: asse o delta non validi';
  if(a.type==='ricorda')return typeof p.tipo==='string'&&!!p.tipo.trim()&&typeof p.testo==='string'&&!!p.testo.trim()?'':'memoria: tipo e testo richiesti';
  if(['scorte_sblocca','scorte_applica'].includes(a.type))return ['libero','stagionale','inverno','emergenza'].includes(p.politica)?'':'politica di scorte non valida';
  if(a.type==='razioni_applica')return ['pari','giovani','adulti','fragili'].includes(p.regola)?'':'diritto alimentare non valido';
  if(['cibo_consuma','medicinali_consuma'].includes(a.type))return n('quantita')&&Number(p.quantita)>0&&Number(p.quantita)<=10000&&typeof p.regione==='string'?'':'prelievo: quantità positiva e regione obbligatorie';
  if(a.type==='ferita_aggiungi')return ['lieve','seria','grave'].includes(p.gravita)&&typeof p.causa==='string'?'':'gravità o causa della ferita non valide';
  return '';
 },
 sanitize(raw){const skips=[],good=[],used=new Set();if(raw?.schema!==this.schema||!Array.isArray(raw.events))throw Error('Serve un pacchetto «miociv-event-pack/2.0» esportato dall’Atlante.');
  if(raw.events.length>150)throw Error('Troppi eventi (massimo 150).');
  for(const e of raw.events){let why='';
   if(!e||typeof e.id!=='string'||! /^(?!__)[a-z0-9][a-z0-9._-]{0,79}$/i.test(e.id)||used.has(e.id)||['constructor','prototype','toString','stock-first-memory','food-rights','first-voice','institution-selection','beyond-visible','first-pact','one-and-many','beyond-our-borders','the-way-of-force','tradition-focus','weight-of-traditions'].includes(e.id))why='ID assente, non valido, riservato o duplicato';
   else used.add(e.id);
   if(!why&&e.origin!=='structured')why='scheda legacy descrittiva: resta gestita dal motore originale';
   if(!why&&e.status==='futuro')why='funzionalità futura';
   if(!why&&e.display?.interruption!=='decisione')why='prima integrazione: solo eventi decisionali';
   if(!why&&(!e.title||typeof e.title!=='string'||!e.display?.intro?.trim()||e.title.length>140||e.display.intro.length>4500))why='mancano titolo o incipit narrativo valido';
   const t=e.trigger||{},cond=t.conditions||[];
   if(!why&&(!Array.isArray(cond)||cond.length>12||!['all','any'].includes(t.logic)))why='condizioni o logica non valide';
   if(!why&&t.dayMin!=null&&(!Number.isInteger(Number(t.dayMin))||Number(t.dayMin)<1))why='alba minima non valida';
   const rec=t.recurrence||{mode:'once',minGapDays:0};
   if(!why&&!['once','cooldown','continuous'].includes(rec.mode||'once'))why='ricorrenza sconosciuta';
   if(!why&&rec.mode!=='once'&&(!Number.isInteger(Number(rec.minGapDays))||Number(rec.minGapDays)<1))why='gli eventi ripetibili richiedono almeno un’alba di intervallo';
   if(!why)for(const x of cond){const v=this.validateRule(x);if(v){why=v;break;}}
   if(!why&&(!Array.isArray(e.choices)||!e.choices.length||e.choices.length>12))why='scelte assenti o troppe';
   if(!why){const ids=new Set();for(const c of e.choices){if(typeof c.id!=='string'||ids.has(c.id)||!c.label||typeof c.label!=='string'||c.label.length>180||!Array.isArray(c.actions)||c.actions.length>6||!Array.isArray(c.availableWhen)||c.availableWhen.length>12){why='scelta incompleta o duplicata';break;}if(c.choiceTexts!==undefined){if(!c.choiceTexts||typeof c.choiceTexts!=='object'||Array.isArray(c.choiceTexts)||Object.keys(c.choiceTexts).some(k=>!['spiriti','divinita','sacro','simbolico'].includes(k)||!c.choiceTexts[k]||typeof c.choiceTexts[k].label!=='string'||typeof c.choiceTexts[k].description!=='string'||c.choiceTexts[k].label.length>180||c.choiceTexts[k].description.length>1200))throw Error('Variante di scelta religiosa non valida: '+c.id);}ids.add(c.id);for(const r of c.availableWhen){why=this.validateRule(r);if(why)break;}if(why)break;for(const a of c.actions){why=this.validateAction(a);if(why)break;}if(why)break;}}
   if(!why&&!e.choices.some(c=>c.actions.length))why='nessun effetto strutturato: descrizione non eseguibile';
   if(!why&&!cond.length&&t.dayMin==null)why='evento privo di condizioni o alba minima';
   if(why){skips.push({id:String(e?.id||'?').slice(0,90),title:String(e?.title||'Senza titolo').slice(0,140),reason:why});continue;}
   good.push({id:e.id,title:e.title,display:{intro:e.display.intro},trigger:{dayMin:t.dayMin==null?null:Number(t.dayMin),logic:t.logic,conditions:cond.map(x=>({param:x.param,op:x.op,value:x.value,scopeRef:x.scopeRef||'evento',contextKey:x.contextKey||''})),recurrence:{mode:rec.mode||'once',minGapDays:Math.max(0,Number(rec.minGapDays)||0)}},choices:e.choices.map(c=>({id:c.id,label:c.label,description:String(c.description||'').slice(0,1000),availableWhen:c.availableWhen.map(x=>({param:x.param,op:x.op,value:x.value,scopeRef:x.scopeRef||'evento',contextKey:x.contextKey||''})),actions:c.actions.map(a=>({type:a.type,args:Object.fromEntries(Object.entries(a.args||{}).map(([k,v])=>[k,typeof v==='string'?v.slice(0,500):v]))}))}))});
  }
  return {good,skips};
 },
 install(raw,label){const {good,skips}=this.sanitize(raw);if(!good.length)throw Error('Nessun evento nuovo eseguibile. Le 33 schede originali sono documentali.');
  const pack=this.normalize();pack.events=good;pack.skipped=skips;pack.ledger={};pack.name=String(label||'Pacchetto dell’Atlante').slice(0,100);pack.importDay=S.day;return {accepted:good.length,skipped:skips.length};
 },
 entryKey(e,ctx){return e.id+(this.hasRegionRules(e)?'@'+ctx.regionId:'');},
 available(e,ctx){if(e.trigger.dayMin!=null&&S.day<e.trigger.dayMin)return false;
  const ledger=this.normalize().ledger,entry=this.entryKey(e,ctx),record=Object.hasOwn(ledger,entry)?ledger[entry]:null;const matched=this.match(e.trigger.conditions,e.trigger.logic,ctx);if(record){if(e.trigger.recurrence.mode==='once')return false;const gap=Math.max(1,Number(e.trigger.recurrence.minGapDays)||1);if(e.trigger.recurrence.mode==='continuous'){if(!matched)record.rearmed=true;if(!record.rearmed)return false;}if(S.day-record.day<gap)return false;}
  return matched&&e.choices.some(c=>this.match(c.availableWhen,'all',ctx));
 },
 evaluateNow(){if(S.pending||S.expeditionReports?.length||populations()<=0)return false;const p=this.normalize();for(const e of p.events){const contexts=this.hasRegionRules(e)?Object.values(S.regions).filter(r=>r.pop>0).map(r=>({regionId:r.id})):[{regionId:null}];for(const ctx of contexts){if(!this.available(e,ctx))continue;
    S.pending={kind:'atlas',eventId:e.id,regionId:ctx.regionId,startedDay:S.day,packName:p.name};note('decisioni',e.title,'La comunità attende una decisione.',ctx.regionId);return true;
  }}return false;
 },
 event(p){const e=this.normalize().events.find(x=>x.id===p?.eventId);if(!e)return null;const ctx={regionId:p.regionId},choices=e.choices.filter(c=>this.match(c.availableWhen,'all',ctx));return {id:e.id,title:e.title,text:e.display.intro,choices:choices.map(c=>[c.label,c.description,c.id,'Evento progettato nell’Atlante; effetti verificati dal motore.'])};},
 regionFor(a,ctx){const v=a.args?.regione;return v==='regionId'||v==='evento'?reg(ctx.regionId):reg(v);},
 checkChoice(e,choice,ctx){if(!choice||!this.match(choice.availableWhen,'all',ctx))return 'Scelta non più disponibile.';
  let foodTaken={},medicineTaken={},wounds={};for(const a of choice.actions){const err=this.validateAction(a);if(err)return err;const p=a.args||{};let r;
   if(['cibo_consuma','medicinali_consuma','ferita_aggiungi'].includes(a.type)){r=a.type==='ferita_aggiungi'?reg(ctx.regionId):this.regionFor(a,ctx);if(!r||r.pop<=0)return 'La scelta richiede un campo realmente abitato.';}
   if(a.type==='scorte_applica'&&!StockEngine.known(p.politica)&&!choice.actions.some(x=>x.type==='scorte_sblocca'&&x.args?.politica===p.politica))return 'La politica non è stata ancora scoperta.';
   if(a.type==='cibo_consuma'){foodTaken[r.id]=(foodTaken[r.id]||0)+Number(p.quantita);if(foodTaken[r.id]>r.food+1e-7)return 'Il campo non possiede il cibo richiesto.';
     const need=CivEngine.ration(CivEngine.ensure(r));const free=StockEngine.plan(r.id,need,r.food,seasons[season()]).accessibleStart;if(foodTaken[r.id]>free+1e-7)return 'Le riserve protette non sono prelevabili.';
   }
   if(a.type==='medicinali_consuma'){medicineTaken[r.id]=(medicineTaken[r.id]||0)+Number(p.quantita);if(medicineTaken[r.id]>r.medicinal+1e-7)return 'Il campo non possiede medicinali sufficienti.';}
   if(a.type==='ferita_aggiungi'){wounds[r.id]=(wounds[r.id]||0)+1;const c=CivEngine.ensure(r);const adult=DemographyV119.summary(c).slice(3).reduce((n,b)=>n+b.persons,0);if((c.wounds?.length||0)+wounds[r.id]>adult)return 'Non ci sono persone disponibili per questa ferita.';}
  }return '';
 },
 apply(a,ctx){const p=a.args||{};switch(a.type){
  case 'morale_varia':SocialEngine.adjustMorale(Number(p.delta),String(p.causa));return;
  case 'filosofia_varia':SocialEngine.addPhilosophy(p.asse,Number(p.delta));return;
  case 'ricorda':SocialEngine.remember(String(p.tipo),String(p.testo));return;
  case 'scorte_sblocca':{const known=S.stockTradition.known;if(!known.includes(p.politica))known.push(p.politica);return;}
  case 'scorte_applica':S.policy=p.politica;return;
  case 'razioni_applica':S.foodCustom.rule=p.regola;S.foodCustom.decided=true;S.foodCustom.day=S.day;return;
  case 'cibo_consuma':this.regionFor(a,ctx).food=Math.max(0,this.regionFor(a,ctx).food-Number(p.quantita));return;
  case 'medicinali_consuma':this.regionFor(a,ctx).medicinal=Math.max(0,this.regionFor(a,ctx).medicinal-Number(p.quantita));return;
  case 'ferita_aggiungi':HealthEngine.add(reg(ctx.regionId),p.gravita,String(p.causa));return;
 }},
 resolve(choiceId,pending){const pack=this.normalize(),e=pack.events.find(x=>x.id===pending.eventId);if(!e)return {ok:false,message:'Evento non disponibile nel pacchetto.'};const ctx={regionId:pending.regionId},choice=e.choices.find(c=>c.id===choiceId);const error=this.checkChoice(e,choice,ctx);if(error)return {ok:false,message:error};
  for(const a of choice.actions)this.apply(a,ctx);
  const id=this.entryKey(e,ctx),old=Object.hasOwn(pack.ledger,id)?pack.ledger[id]:null;pack.ledger[id]={day:S.day,choice:choice.id,count:(old?.count||0)+1,rearmed:false};
  SocialEngine.remember('atlante',`${e.title}: ${choice.label}.`);
  return {ok:true,message:choice.description||'La scelta è stata applicata.'};
 },
 status(){const p=this.normalize();return `${p.events.length} eseguibili · ${p.skipped.length} escluse · ${Object.keys(p.ledger).length} occorrenze registrate`;},
 showManager(){const p=this.normalize(),h=`<p>Importa il <b>Pacchetto integrazione JSON</b> esportato dall’Atlante v2.0. Le schede legacy rimangono affidate al motore esistente. L’importazione non modifica gli eventi formativi già attivi.</p><div class="notice"><b>${esc(p.name||'Nessun pacchetto importato')}</b><br>${esc(this.status())}<br>La sostituzione del pacchetto azzera la sua cronologia di attivazione; esporta prima la partita se vuoi conservarla.</div><div class="modal-actions"><button class="btn-main" id="installEventPack" ${S.pending?'disabled':''}>Importa pacchetto JSON</button><button class="btn-outline" id="removeEventPack" ${!p.events.length?'disabled':''}>Disattiva pacchetto</button></div><details class="report-disclosure"><summary>Eventi attivi e scartati</summary><div class="report-disclosure-body">${p.events.map(e=>`<p><b>${esc(e.title)}</b> · ${esc(e.id)}</p>`).join('')||'<p>Nessun evento esterno attivo.</p>'}${p.skipped.slice(0,40).map(e=>`<p>${esc(e.title)}: ${esc(e.reason)}</p>`).join('')}</div></details><p class="option-desc">I trigger regionali vengono valutati soltanto nei campi abitati. Le condizioni che richiedono luoghi disabitati o spedizioni sono riservate a un’estensione futura.</p><p class="option-desc">Trigger e scelte usano parametri verificati e azioni a lista chiusa. Nessuna priorità di lavoro può essere modificata dal pacchetto. Le funzioni non ancora supportate vengono escluse, non improvvisate.</p>`;
  openModal(modalShell('ATLANTE · V1.43','Pacchetti eventi',h));
 },
};


/* Mio Civ v1.59 — narratore modificabile tramite Atlante v2.8.
 * Agisce SOLO sulla copia mostrata di un evento nativo. Nessun eval, nessun
 * nuovo trigger o scelta, nessuna scrittura di azioni/meccaniche dal JSON.
 * Le interpolazioni ${...} sono soltanto segnaposto da riempire con il
 * testo GIA' prodotto in memoria dal motore originale. */
