// Nessun contratto evento nativo. Le operazioni universali restano disponibili.
const NativeContracts53=Object.freeze({approved:Object.freeze([]),templates(){return [];}});
/* v5.9: ripetibilità, cap, probabilità per alba, cronologia senza codice JSON. */
const UnifiedConditionBridge511={
 specs:{"tempo.alba":{"type":"number","scope":"global","label":"Alba corrente","group":"Tempo"},"tempo.anno":{"type":"number","scope":"global","label":"Anno di gioco","group":"Tempo"},"tempo.stagione":{"type":"enum","scope":"global","label":"Stagione","group":"Tempo","values":["Primavera","Estate","Autunno","Inverno"]},"tempo.albe_alla_stagione":{"type":"number","scope":"global","label":"Albe al cambio stagione","group":"Tempo"},"civ.popolazione":{"type":"number","scope":"global","label":"Popolazione complessiva","group":"Demografia"},"civ.morale":{"type":"number","scope":"global","label":"Spirito complessivo / Morale","group":"Società"},"civ.campi":{"type":"number","scope":"global","label":"Campi abitati","group":"Demografia"},"civ.cibo_totale":{"type":"number","scope":"global","label":"Cibo posseduto totale","group":"Scorte"},"civ.politica_scorte":{"type":"enum","scope":"global","label":"Politica generale delle scorte","group":"Politiche","values":["libero","stagionale","inverno","emergenza"]},"civ.politiche_scoperte":{"type":"set","scope":"global","label":"Politiche di scorta note","group":"Politiche","values":["libero","stagionale","inverno","emergenza"]},"civ.scorte_prologo":{"type":"boolean","scope":"global","label":"Prologo delle scorte svolto","group":"Storia"},"civ.diritto_alimentare":{"type":"enum","scope":"global","label":"Diritto alimentare attuale","group":"Politiche","values":["pari","giovani","adulti","fragili"]},"civ.diritto_deciso":{"type":"boolean","scope":"global","label":"Diritto alimentare formalizzato","group":"Politiche"},"civ.priorita_raccolta":{"type":"number","scope":"global","label":"Priorità Raccolta","group":"Direttive"},"civ.priorita_caccia":{"type":"number","scope":"global","label":"Priorità Caccia","group":"Direttive"},"civ.priorita_artigianato":{"type":"number","scope":"global","label":"Priorità Artigianato","group":"Direttive"},"civ.priorita_estrazione":{"type":"number","scope":"global","label":"Priorità Estrazione","group":"Direttive"},"civ.priorita_commestibile":{"type":"number","scope":"global","label":"Priorità Commestibile","group":"Direttive"},"civ.priorita_legname":{"type":"number","scope":"global","label":"Priorità Legname","group":"Direttive"},"civ.priorita_medicinali":{"type":"number","scope":"global","label":"Priorità Medicinali","group":"Direttive"},"civ.priorita_foraggio":{"type":"number","scope":"global","label":"Priorità Foraggio","group":"Direttive"},"civ.formativa_istituzione":{"type":"boolean","scope":"global","label":"Istituzione formativa completata","group":"Cultura"},"civ.formativa_religione":{"type":"boolean","scope":"global","label":"Interpretazione spirituale formativa completata","group":"Cultura"},"civ.formativa_patto":{"type":"boolean","scope":"global","label":"Primo Patto completato","group":"Cultura"},"civ.formativa_collettivo":{"type":"boolean","scope":"global","label":"L’Uno e i Molti completato","group":"Cultura"},"civ.formativa_confini":{"type":"boolean","scope":"global","label":"Orientamento sui Confini completato","group":"Cultura"},"civ.formativa_forza":{"type":"boolean","scope":"global","label":"Via della Forza completata","group":"Cultura"},"civ.formativa_tradizioni":{"type":"boolean","scope":"global","label":"Il Peso delle Tradizioni completato","group":"Cultura"},"civ.filosofia_authority":{"type":"number","scope":"global","label":"Potere accentrato ↔ condiviso","group":"Cultura"},"civ.filosofia_force":{"type":"number","scope":"global","label":"Militarismo ↔ pacifismo","group":"Cultura"},"civ.filosofia_individualism":{"type":"number","scope":"global","label":"Individualismo ↔ collettivismo","group":"Cultura"},"civ.filosofia_openness":{"type":"number","scope":"global","label":"Chiusura ↔ apertura","group":"Cultura"},"civ.filosofia_tradition":{"type":"number","scope":"global","label":"Conservatorismo ↔ riformismo","group":"Cultura"},"civ.spedizioni_concluse":{"type":"number","scope":"global","label":"Spedizioni concluse ricordate","group":"Memoria"},"civ.morti_predatori":{"type":"number","scope":"global","label":"Morti per predatori ricordate","group":"Memoria"},"civ.feriti_predatori":{"type":"number","scope":"global","label":"Feriti per predatori ricordati","group":"Memoria"},"civ.episodi_predatori":{"type":"number","scope":"global","label":"Incontri con predatori ricordati","group":"Memoria"},"civ.spedizioni_attive":{"type":"number","scope":"global","label":"Spedizioni in corso","group":"Spedizioni"},"civ.trasferimenti_attivi":{"type":"number","scope":"global","label":"Trasferimenti in corso","group":"Spostamenti"},"regione.abitanti":{"type":"number","scope":"regional","label":"Abitanti del campo","group":"Demografia"},"regione.cibo":{"type":"number","scope":"regional","label":"Cibo del campo","group":"Scorte"},"regione.medicinali":{"type":"number","scope":"regional","label":"Piante medicinali del campo","group":"Scorte"},"regione.legname":{"type":"number","scope":"regional","label":"Legname posseduto","group":"Scorte"},"regione.materiali":{"type":"number","scope":"regional","label":"Materiali posseduti","group":"Scorte"},"regione.foraggio":{"type":"number","scope":"regional","label":"Foraggio stoccato","group":"Scorte"},"regione.morale":{"type":"number","scope":"regional","label":"Morale del campo","group":"Società"},"regione.feriti":{"type":"number","scope":"regional","label":"Feriti attualmente presenti","group":"Salute"},"regione.feriti_gravi":{"type":"number","scope":"regional","label":"Feriti gravi","group":"Salute"},"regione.conoscenza":{"type":"number","scope":"regional","label":"Grado conoscenza territorio","group":"Conoscenza"},"regione.nome_conosciuto":{"type":"boolean","scope":"regional","label":"Nome regionale noto","group":"Conoscenza"},"regione.abilita_piante":{"type":"number","scope":"regional","label":"Abilità Piante del campo","group":"Abilità"},"regione.abilita_caccia":{"type":"number","scope":"regional","label":"Abilità Caccia del campo","group":"Abilità"},"regione.abilita_esplorazione":{"type":"number","scope":"regional","label":"Abilità Esplorazione del campo","group":"Abilità"},"regione.riserve_locali":{"type":"enum","scope":"regional","label":"Politica scorte locale","group":"Politiche","values":["libero","stagionale","inverno","emergenza"]},"regione.terreno":{"type":"enum","scope":"regional","label":"Terreno conosciuto","group":"Ambiente","values":["Prateria","Pianura","Collina","Montagna","Deserto","Tundra","Palude","Costa"]},"regione.clima":{"type":"enum","scope":"regional","label":"Clima conosciuto","group":"Ambiente","values":["Freddo","Temperato","Tropicale","Arido","Artico"]},"regione.ecologia_commestibile_stock":{"type":"number","scope":"regional","label":"Alimenti naturali · disponibili","group":"Ecologia"},"regione.ecologia_commestibile_max":{"type":"number","scope":"regional","label":"Alimenti naturali · capacità massima","group":"Ecologia"},"regione.ecologia_commestibile_percento":{"type":"number","scope":"regional","label":"Alimenti naturali · disponibilità %","group":"Ecologia"},"regione.ecologia_foraggio_stock":{"type":"number","scope":"regional","label":"Foraggio naturale · disponibili","group":"Ecologia"},"regione.ecologia_foraggio_max":{"type":"number","scope":"regional","label":"Foraggio naturale · capacità massima","group":"Ecologia"},"regione.ecologia_foraggio_percento":{"type":"number","scope":"regional","label":"Foraggio naturale · disponibilità %","group":"Ecologia"},"regione.ecologia_legname_stock":{"type":"number","scope":"regional","label":"Legname naturale · disponibili","group":"Ecologia"},"regione.ecologia_legname_max":{"type":"number","scope":"regional","label":"Legname naturale · capacità massima","group":"Ecologia"},"regione.ecologia_legname_percento":{"type":"number","scope":"regional","label":"Legname naturale · disponibilità %","group":"Ecologia"},"regione.ecologia_medicinale_stock":{"type":"number","scope":"regional","label":"Piante medicinali · disponibili","group":"Ecologia"},"regione.ecologia_medicinale_max":{"type":"number","scope":"regional","label":"Piante medicinali · capacità massima","group":"Ecologia"},"regione.ecologia_medicinale_percento":{"type":"number","scope":"regional","label":"Piante medicinali · disponibilità %","group":"Ecologia"},"regione.coltura_giorni":{"type":"number","scope":"regional","label":"Giorni di coltivazione accumulati","group":"Agricoltura"},"regione.coltura_potenziale":{"type":"number","scope":"regional","label":"Produzione potenziale del raccolto","group":"Agricoltura"},"regione.coltura_maturazione":{"type":"number","scope":"regional","label":"Maturazione della coltura (0–1)","group":"Agricoltura"},"regione.pesca_acque_interne":{"type":"number","scope":"regional","label":"Riserva ittica nelle acque interne","group":"Pesca"},"regione.pesca_mare":{"type":"number","scope":"regional","label":"Riserva ittica marina","group":"Pesca"},"regione.pesca_ultima":{"type":"number","scope":"regional","label":"Ultimo pescato registrato","group":"Pesca"},"regione.lavoro_raccolta":{"type":"number","scope":"regional","label":"Lavoratori assegnati alla raccolta","group":"Produzione"},"regione.lavoro_coltivazione":{"type":"number","scope":"regional","label":"Lavoratori assegnati alla coltivazione","group":"Produzione"},"regione.lavoro_pesca":{"type":"number","scope":"regional","label":"Lavoratori assegnati alla pesca","group":"Produzione"},"regione.produzione_commestibile":{"type":"number","scope":"regional","label":"Commestibili raccolti nell’ultima alba","group":"Produzione"},"regione.produzione_foraggio":{"type":"number","scope":"regional","label":"Foraggio raccolto nell’ultima alba","group":"Produzione"},"regione.produzione_legname":{"type":"number","scope":"regional","label":"Legname raccolto nell’ultima alba","group":"Produzione"},"regione.produzione_medicinali":{"type":"number","scope":"regional","label":"Medicinali raccolti nell’ultima alba","group":"Produzione"},"regione.raccolta_alba":{"type":"number","scope":"regional","label":"Cibo da raccolta nell’ultima alba","group":"Produzione"},"regione.pescato_alba":{"type":"number","scope":"regional","label":"Pescato nell’ultima alba","group":"Produzione"},"regione.raccolto_agricolo_alba":{"type":"number","scope":"regional","label":"Raccolto agricolo nell’ultima alba","group":"Produzione"},"regione.lavoro_estrazione":{"type":"number","scope":"regional","label":"Lavoratori assegnati all’estrazione","group":"Artigianato e infrastrutture"},"regione.lavoro_artigianato":{"type":"number","scope":"regional","label":"Lavoratori assegnati all’artigianato","group":"Artigianato e infrastrutture"},"regione.materiali_estratti_alba":{"type":"number","scope":"regional","label":"Materiali estratti nell’alba","group":"Artigianato e infrastrutture"},"regione.strumenti_prodotti_alba":{"type":"number","scope":"regional","label":"Strumenti prodotti nell’alba","group":"Artigianato e infrastrutture"},"regione.costruzione_alba":{"type":"number","scope":"regional","label":"Lavoro di costruzione nell’alba","group":"Artigianato e infrastrutture"},"regione.strumenti_raccolta":{"type":"number","scope":"regional","label":"Strumenti per la raccolta posseduti","group":"Artigianato e infrastrutture"},"regione.strumenti_pesca":{"type":"number","scope":"regional","label":"Strumenti per la pesca posseduti","group":"Artigianato e infrastrutture"},"regione.infrastruttura_abitazioni":{"type":"number","scope":"regional","label":"Unità infrastruttura abitazioni","group":"Artigianato e infrastrutture"},"regione.infrastruttura_stoccaggio":{"type":"number","scope":"regional","label":"Unità infrastruttura stoccaggio","group":"Artigianato e infrastrutture"},"regione.strumenti_coltivazione":{"type":"number","scope":"regional","label":"Strumenti per coltivazione posseduti","group":"Attrezzature e usura"},"regione.strumenti_caccia":{"type":"number","scope":"regional","label":"Strumenti per caccia posseduti","group":"Attrezzature e usura"},"regione.strumenti_artigianato":{"type":"number","scope":"regional","label":"Strumenti per artigianato posseduti","group":"Attrezzature e usura"},"regione.strumenti_estrazione":{"type":"number","scope":"regional","label":"Strumenti per estrazione posseduti","group":"Attrezzature e usura"},"regione.infrastruttura_contenimento":{"type":"number","scope":"regional","label":"Unità infrastruttura contenimento","group":"Attrezzature e usura"},"regione.usura_raccolta_alba":{"type":"number","scope":"regional","label":"Usura strumenti raccolta nell’alba","group":"Attrezzature e usura"},"regione.usura_pesca_alba":{"type":"number","scope":"regional","label":"Usura strumenti pesca nell’alba","group":"Attrezzature e usura"},"regione.usura_estrazione_alba":{"type":"number","scope":"regional","label":"Usura strumenti estrazione nell’alba","group":"Attrezzature e usura"},"regione.allevamento_animali":{"type":"number","scope":"regional","label":"Animali allevati registrati","group":"Allevamento"},"regione.allevamento_pastori":{"type":"number","scope":"regional","label":"Lavoro effettivo dei pastori","group":"Allevamento"},"regione.allevamento_foraggio":{"type":"number","scope":"regional","label":"Fabbisogno di foraggio della mandria","group":"Allevamento"},"regione.allevamento_cibo":{"type":"number","scope":"regional","label":"Cibo prodotto dall’allevamento nell’alba","group":"Allevamento"},"regione.allevamento_nascite":{"type":"number","scope":"regional","label":"Nascite animali nell’alba","group":"Allevamento"},"regione.allevamento_fughe":{"type":"number","scope":"regional","label":"Animali fuggiti nell’alba","group":"Allevamento"},"regione.allevamento_morti_fame":{"type":"number","scope":"regional","label":"Animali morti di fame nell’alba","group":"Allevamento"},"regione.allevamento_foraggio_obiettivo":{"type":"number","scope":"regional","label":"Foraggio obiettivo della mandria","group":"Allevamento"},"regione.allevamento_pascolo":{"type":"number","scope":"regional","label":"Foraggio ottenuto dal pascolo","group":"Allevamento"},"regione.allevamento_foraggio_scorte":{"type":"number","scope":"regional","label":"Foraggio prelevato dalle scorte","group":"Allevamento"},"regione.allevamento_carne":{"type":"number","scope":"regional","label":"Carne prodotta nell’alba","group":"Allevamento"},"regione.allevamento_macellazione_gestita":{"type":"number","scope":"regional","label":"Animali macellati secondo gestione","group":"Allevamento"},"regione.allevamento_macellazione_emergenza":{"type":"number","scope":"regional","label":"Animali macellati in emergenza","group":"Allevamento"},"regione.allevamento_morti_naturali":{"type":"number","scope":"regional","label":"Morti naturali della mandria","group":"Allevamento"},"regione.allevamento_copertura_contenimento":{"type":"number","scope":"regional","label":"Copertura del contenimento","group":"Allevamento"}},
 spec(k){return Object.hasOwn(this.specs,k)?this.specs[k]:null;},
 operators(s){return s.type==='number'?['eq','ne','gt','gte','lt','lte']:['boolean','enum','string'].includes(s.type)?['eq','ne']:['contains','not_contains'];},
 valid(c){
  if(!c||typeof c!=='object'||Array.isArray(c)||Object.keys(c).length!==6||!['op','param','compare','target','value','context'].every(k=>Object.hasOwn(c,k))||c.op!=='state.check')return false;
  const s=this.spec(c.param);
  if(!s||!this.operators(s).includes(c.compare)||!(s.contextKey?(typeof c.context==='string'&&c.context.trim().length>0&&c.context.length<=160):c.context===''))return false;
  if(s.scope==='global'?c.target!=='global':!(['main',...Array.from({length:10},(_,i)=>'r'+(i+1))].includes(c.target)))return false;
  return s.type==='number'?typeof c.value==='number'&&Number.isFinite(c.value)&&Math.abs(c.value)<=1e9:s.type==='boolean'?typeof c.value==='boolean':typeof c.value==='string'&&c.value.length>0&&c.value.length<=160&&(s.type==='string'||Array.isArray(s.values)&&s.values.includes(c.value));
 },
 default(param='tempo.stagione'){
  const s=this.spec(param);if(!s)throw Error('Parametro sconosciuto');
  return {op:'state.check',param,compare:s.type==='set'?'contains':'eq',target:s.scope==='regional'?'main':'global',value:s.type==='number'?0:s.type==='boolean'?true:s.type==='string'?'nessuna':s.values[0],context:s.contextKey?'Cervo':''};
 },
 observe(c,reader){
  if(!this.valid(c))return {op:'condizione non valida',actual:null,target:c?.value,pass:false};
  const s=this.spec(c.param),v=reader(c),usable=s.type==='number'?typeof v==='number'&&Number.isFinite(v):s.type==='boolean'?typeof v==='boolean':s.type==='set'?Array.isArray(v):typeof v==='string'&&(s.type==='string'||s.values.includes(v));
  let pass=false;
  if(usable){if(s.type==='set')pass=c.compare==='contains'?v.includes(c.value):!v.includes(c.value);
   else if(c.compare==='eq')pass=v===c.value;else if(c.compare==='ne')pass=v!==c.value;
   else if(s.type==='number')pass=c.compare==='gte'?v>=c.value:c.compare==='lte'?v<=c.value:c.compare==='gt'?v>c.value:c.compare==='lt'?v<c.value:false;}
  return {op:s.label+' ('+c.target+') '+c.compare,actual:usable?v:null,target:c.value,pass};
 },
 readGame(c){
  const s=this.spec(c.param);if(!s)return undefined;
  let regionId=null;
  if(s.scope==='regional'){
   const occupied=Object.values(S.regions||{}).filter(r=>Number(r?.pop)>0).sort((a,b)=>b.pop-a.pop||String(a.id).localeCompare(String(b.id)));
   const r=c.target==='main'?occupied[0]:S.regions?.[c.target];
   if(!r||!(r.pop>0))return undefined;regionId=r.id;
  }
  if(c.param.startsWith('civ.agri_')){
   const inhabited=Object.values(S.regions||{}).filter(r=>r&&Number(r.pop)>0);
   const fields=inhabited.flatMap(r=>Object.entries(r.fieldCrops||{}).filter(([id,c])=>TerritorialCrops.species[id]&&c).map(([id,c])=>({id,c})));
   const histories=Object.values(S.regions||{}).map(r=>r?.agricultureExperience||{});
   if(c.param==='civ.agri_reproduction_ready')return inhabited.some(r=>r.civ&&Object.keys(TerritorialCrops.species).some(id=>BotanicalKnowledge.knows(r.civ,id,'reproduction')));
   if(c.param==='civ.agri_field_active')return fields.length>0;
   if(c.param==='civ.agri_germination_observed')return Object.values(S.regions||{}).some(r=>Array.isArray(r?.agricultureExperience?.germinations)&&r.agricultureExperience.germinations.some(g=>Number.isInteger(g.observedDay)&&g.observedDay<=S.day));
   if(c.param==='civ.agri_cultivation_known')return TechnologyEngine.known('coltivazione-semplice');
   if(c.param==='civ.agri_care_evidence')return Object.values(S.regions||{}).some(r=>{
    const history=r.agricultureExperience||{};
    const germinations=Array.isArray(history.germinations)?history.germinations:[];
    const interventions=Array.isArray(history.interventions)?history.interventions:[];
    const witnessed=interventions.filter(x=>x&&Number.isFinite(x.day)&&
      ['weeding','watering','mulching','loosening'].includes(x.mode)&&
      Number(x.workDone)>=.999&&x.effect&&
      germinations.some(g=>g.speciesId===x.speciesId&&
        g.startedDay===x.startedDay&&g.observedDay<=x.day));
    return new Set(witnessed.map(x=>x.day)).size>=2;
   });
   if(c.param==='civ.agri_water_soil_observed')return Object.values(S.regions||{}).some(r=>{
    if(r.pop<=0)return false;
    const obs=r.agricultureExperience?.waterSoilObservations||[];
    return obs.some(o=>r.fieldCrops?.[o.speciesId]?.startedDay===o.startedDay&&
      obs.some(other=>other.speciesId===o.speciesId&&other.startedDay===o.startedDay&&other.day!==o.day));
   });
   if(c.param==='civ.agri_field_pressure')return fields.some(({c:crop})=>Object.values(crop.pressures||{}).some(x=>Number(x)>=.22));
   if(c.param==='civ.agri_field_mature')return fields.some(({id,c:crop})=>crop.age>=TerritorialCrops.species[id].growthDays);
   if(c.param==='civ.agri_completed_cycles')return histories.reduce((n,h)=>n+(Number(h.cycles)||0),0);
   if(c.param==='civ.agri_harvested_total')return histories.reduce((n,h)=>n+(Number(h.harvestedTotal)||0),0);
  }
  if(c.param==='civ.botanica_pronta'){
   if(TechnologyEngine.available('semina-intenzionale')||TechnologyEngine.known('semina-intenzionale'))return false;
   return Object.values(S.regions||{}).some(r=>r?.pop>0&&r.civ&&
    Object.keys(BotanicalSpeciesCatalog).some(id=>BotanicalKnowledge.knows(r.civ,id,'reproduction')&&
     TerritorialCrops.availableSeeds(r,id)>0.009));
  }
  return EventAdapter.readParam(c.param,{regionId},{contextKey:c.context});
 }
};
// Tutti i parametri del Registro Universale sono esposti come state.check.
// Le stringhe senza un dominio enumerato richiedono confronto letterale validato;
// i lettori contestuali hanno un identificatore esplicito, senza eval.
Object.assign(UnifiedConditionBridge511.specs,{
 'civ.carestie_registrate':{type:'number',scope:'global',label:'Carestie documentate',group:'Memoria'},
 'civ.esperienze_registrate':{type:'number',scope:'global',label:'Esperienze documentate',group:'Memoria'},
 'civ.evento_pendente':{type:'boolean',scope:'global',label:'Decisione in sospeso',group:'Eventi'},
 'civ.botanica_pronta':{type:'boolean',scope:'global',label:'Osservazione botanica e sementi disponibili',group:'Botanica'},
 'civ.agri_reproduction_ready':{type:'boolean',scope:'global',label:'civ.agri_reproduction_ready',group:'Agricoltura'},
 'civ.agri_field_active':{type:'boolean',scope:'global',label:'civ.agri_field_active',group:'Agricoltura'},
 'civ.agri_germination_observed':{type:'boolean',scope:'global',label:'Germinazione realmente osservata',group:'Agricoltura'},
 'civ.agri_water_soil_observed':{type:'boolean',scope:'global',label:'Osservazioni reali di acqua e terreno sul campo',group:'Agricoltura'},
 'civ.agri_care_evidence':{type:'boolean',scope:'global',label:'Esperienza verificata di cure agricole',group:'Agricoltura'},
  'civ.agri_cultivation_known':{type:'boolean',scope:'global',label:'Coltivazione semplice acquisita dal motore',group:'Agricoltura'},
 'civ.agri_field_pressure':{type:'boolean',scope:'global',label:'civ.agri_field_pressure',group:'Agricoltura'},
 'civ.agri_field_mature':{type:'boolean',scope:'global',label:'civ.agri_field_mature',group:'Agricoltura'},
 'civ.agri_completed_cycles':{type:'number',scope:'global',label:'civ.agri_completed_cycles',group:'Agricoltura'},
 'civ.agri_harvested_total':{type:'number',scope:'global',label:'civ.agri_harvested_total',group:'Agricoltura'},
 'regione.cibo_accessibile':{type:'number',scope:'regional',label:'Cibo realmente accessibile',group:'Scorte'},
 'regione.autonomia':{type:'number',scope:'regional',label:'Autonomia alimentare',group:'Scorte'},
 'civ.cure':{type:'string',scope:'global',label:'Politica delle cure',group:'Politiche'},
 'civ.istituzione':{type:'string',scope:'global',label:'Istituzione corrente',group:'Società'},
 'civ.esperienza_caccia':{type:'number',scope:'global',label:'Albe di esperienza nella caccia',group:'Esperienza'},
 'civ.specie_venerata_disponibile':{type:'boolean',scope:'global',label:'Specie venerata mai cacciata disponibile',group:'Fauna e credenze'},
 'civ.criterio_guida':{type:'string',scope:'global',label:'Criterio di guida corrente',group:'Società'},
 'civ.evento_completato':{type:'boolean',scope:'global',label:'Evento precedente completato',group:'Collegamenti',contextKey:true},
 'regione.fauna_conosciuta':{type:'string',scope:'regional',label:'Conoscenza della specie',group:'Fauna',contextKey:true}
});

Object.assign(UnifiedConditionBridge511.specs,{
 'regione.esperienza_conservazione_albe':{type:'number',scope:'regional',label:'Albe di esperienza sulla conservazione',group:'Esperienza tecnologica'},
 'civ.tecnologia_essiccazione':{type:'boolean',scope:'global',label:'Essiccazione conosciuta',group:'Esperienza tecnologica'},
 'civ.tecnologia_affumicatura':{type:'boolean',scope:'global',label:'Affumicatura conosciuta',group:'Esperienza tecnologica'},
 'civ.tecnologia_salatura':{type:'boolean',scope:'global',label:'Salatura conosciuta',group:'Esperienza tecnologica'},
 'civ.tecnologia_fermentazione':{type:'boolean',scope:'global',label:'Fermentazione conosciuta',group:'Esperienza tecnologica'},
 'regione.esperienza_pelli_recuperate':{type:'number',scope:'regional',label:'regione.esperienza_pelli_recuperate',group:'Esperienza tecnologica'},
 'regione.esperienza_pelli_manufatti':{type:'number',scope:'regional',label:'regione.esperienza_pelli_manufatti',group:'Esperienza tecnologica'},
 'regione.esperienza_pelli_albe':{type:'number',scope:'regional',label:'regione.esperienza_pelli_albe',group:'Esperienza tecnologica'},
 'regione.esperienza_ripari_costruiti':{type:'number',scope:'regional',label:'regione.esperienza_ripari_costruiti',group:'Esperienza tecnologica'},
 'regione.esperienza_ripari_lavoro':{type:'number',scope:'regional',label:'regione.esperienza_ripari_lavoro',group:'Esperienza tecnologica'},
 'regione.esperienza_ripari_smontati':{type:'number',scope:'regional',label:'regione.esperienza_ripari_smontati',group:'Esperienza tecnologica'},
 'regione.esperienza_ripari_albe_smontaggio':{type:'number',scope:'regional',label:'regione.esperienza_ripari_albe_smontaggio',group:'Esperienza tecnologica'},
 'regione.esperienza_ripari_materiali_recuperati':{type:'number',scope:'regional',label:'regione.esperienza_ripari_materiali_recuperati',group:'Esperienza tecnologica'},
 'regione.esperienza_ripari_albe_recupero':{type:'number',scope:'regional',label:'regione.esperienza_ripari_albe_recupero',group:'Esperienza tecnologica'},
 'regione.esperienza_ripari_albe_occupazione':{type:'number',scope:'regional',label:'regione.esperienza_ripari_albe_occupazione',group:'Esperienza tecnologica'},
 'regione.ripari_capacita':{type:'number',scope:'regional',label:'regione.ripari_capacita',group:'Esperienza tecnologica'},
 'civ.tecnologia_cucitura_pelli':{type:'boolean',scope:'global',label:'civ.tecnologia_cucitura_pelli',group:'Esperienza tecnologica'},
 'civ.tecnologia_prime_abitazioni':{type:'boolean',scope:'global',label:'civ.tecnologia_prime_abitazioni',group:'Esperienza tecnologica'},
 'civ.tecnologia_ripari_durevoli':{type:'boolean',scope:'global',label:'civ.tecnologia_ripari_durevoli',group:'Esperienza tecnologica'}
});
const EventSchedule59={
 defaults(){return {mode:'once',chance:100,cooldownDays:0,maxOccurrences:1,cooldownFrom:'resolved'};},
 valid(x){return !!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===5&&
  ['mode','chance','cooldownDays','maxOccurrences','cooldownFrom'].every(k=>Object.hasOwn(x,k))&&
  ['once','repeat'].includes(x.mode)&&['resolved','triggered'].includes(x.cooldownFrom)&&
  Number.isInteger(x.chance)&&x.chance>=0&&x.chance<=100&&
  Number.isInteger(x.cooldownDays)&&x.cooldownDays>=0&&x.cooldownDays<=7200&&
  ((x.maxOccurrences===null&&x.mode==='repeat')||(Number.isInteger(x.maxOccurrences)&&x.maxOccurrences>=1&&x.maxOccurrences<=1000))&&
  (x.mode==='repeat'||x.maxOccurrences===1);},
 count(r){return Number.isInteger(r?.count)&&r.count>=1?r.count:r?.status==='done'||r?.status==='pending'?1:0;},
 lastDay(r,pol){let v=pol?.cooldownFrom==='triggered'?(r?.lastTriggeredDay??r?.day):(r?.lastResolvedDay??r?.resolvedDay??r?.day);return Number.isInteger(v)?v:null;},
 roll(seed,id,day){
  const str='eventlab-v510|'+String(seed??'')+'|'+id+'|'+day;
  if(typeof WorldGen!=='undefined')return Math.floor(WorldGen.rng(str)()*100);
  let a=2166136261>>>0;for(const c of str)a=Math.imul(a^c.charCodeAt(0),16777619)>>>0;
  a=(a||1);a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);
  t^=t+Math.imul(t^(t>>>7),t|61);return Math.floor(((t^(t>>>14))>>>0)/4294967296*100);
 },
 assess(e,r,day,seed){
  const pol=e.activation||this.defaults();
  if(!this.valid(pol)||!Number.isInteger(day)||day<1)return {eligible:false,reason:'Pianificazione o alba non valida.'};
  if(r?.status==='pending')return {eligible:false,reason:'Decisione ancora in sospeso.'};
  const count=this.count(r),max=pol.mode==='once'?1:pol.maxOccurrences;
  if(max!==null&&count>=max)return {eligible:false,reason:'Limite di '+max+' occorrenze raggiunto.',count,max};
  const last=this.lastDay(r,pol),earliest=last===null?1:last+Math.max(1,pol.cooldownDays);
  if(day<earliest)return {eligible:false,reason:'Ripetizione ammessa dall’alba '+earliest+'.',count,max,earliest};
  const roll=this.roll(seed,e.id,day);
  return roll>=pol.chance?{eligible:false,reason:'Probabilità non superata (estrazione '+roll+'/99, chance '+pol.chance+'%).',count,max,roll}:{eligible:true,reason:'Attivabile',count,max,earliest,roll};
 },
 history(r){
  if(Array.isArray(r?.history))return r.history.slice();
  if(r?.status==='done')return [{key:r.key,day:r.day,resolvedDay:r.resolvedDay??r.day,choiceId:r.choiceId??null,delivery:r.delivery??'decision',resourceChanges:r.resourceChanges??[],demographicChanges:r.demographicChanges??[]}];
  return [];
 },
 pending(r,key,day){return {...(r||{}),key,day,status:'pending',lastTriggeredDay:day,count:this.count(r)+1,lastResolvedDay:r?.lastResolvedDay??r?.resolvedDay??null,resolvedDay:null,history:this.history(r)};},
 done(r,day,choiceId=null,delivery='decision',resourceChanges=[],demographicChanges=[]){
  return {...r,status:'done',resolvedDay:day,lastResolvedDay:day,choiceId,delivery,resourceChanges,demographicChanges,
    history:[...this.history(r),{key:r.key,day:r.day,resolvedDay:day,choiceId,delivery,resourceChanges,demographicChanges}]};
 },
 migrateLedger(source){
  if(!source||typeof source!=='object'||Array.isArray(source))return {};
  const ledger={},groups=new Map();
  for(const [k,v] of Object.entries(source)){
   if(!v||typeof v!=='object'||Array.isArray(v)){ledger[k]=v;continue;}
   const match=/^registry:([-a-z0-9]{3,60}):([1-9][0-9]*)$/.exec(v.key||'');
   if(!match||(k!==match[1]&&k!==v.key)){ledger[k]=v;continue;}
   const id=match[1],all=groups.get(id)||[];
   all.push({v,key:v.key,ordinal:Number(match[2])});groups.set(id,all);
  }
  for(const [id,items] of groups){
   const previous=items.find(x=>Array.isArray(x.v.history));
   const unique=new Map();
   if(previous)for(const item of previous.v.history)if(item?.key&&item?.resolvedDay!=null)unique.set(item.key,item);
   for(const {v,key} of items)if(v.status==='done'&&v.resolvedDay!=null&&!unique.has(key))
     unique.set(key,{key,day:v.day,resolvedDay:v.resolvedDay,choiceId:v.choiceId??null,delivery:v.delivery??'decision',resourceChanges:v.resourceChanges??[],demographicChanges:v.demographicChanges??[]});
   const history=[...unique.values()].sort((x,y)=>Number(x.key.split(':').at(-1))-Number(y.key.split(':').at(-1)));
   const pending=items.find(x=>x.v.status==='pending'),latest=pending||items.reduce((q,x)=>!q||x.ordinal>q.ordinal?x:q,null);
   const final={...latest.v};
   final.count=Math.max(history.length,...items.map(x=>Math.max(x.ordinal,Number.isInteger(x.v.count)?x.v.count:0)));
   final.history=history;
   final.lastTriggeredDay=Math.max(...items.map(x=>Number(x.v.lastTriggeredDay??x.v.day)||0));
   const resolved=history.map(x=>Number(x.resolvedDay)).filter(Number.isFinite);
   final.lastResolvedDay=resolved.length?Math.max(...resolved):null;
   ledger[id]=final;
  }
  return ledger;
 }
};


/* v5.12: contratto condiviso; solo gli handler storici già realmente supportati. */
const UnifiedSocialContract512={
 kinds:['atlante','consuetudini-lavoro','criterio-guida','diritti-alimentari','filosofia-esterni','filosofia-forza','filosofia-individuo-collettivo','filosofia-tradizione','institution','morale','origine','origine-culturale','primo-patto','riforma-primo-patto','riforma-uno-molti','scorte'],
 axes:['authority','force','individualism','openness','tradition'],
 policies:['libero','stagionale','inverno','emergenza'],
 rights:['pari','giovani','adulti','fragili'],
 fields(op){return ({
  'social.morale':['op','delta','cause'],
  'social.philosophy':['op','axis','delta'],
  'social.remember':['op','kind','text'],
  'social.precedent.record':['op','kind','name','text'],
  'social.collective.adopt':['op','choice'],
  'social.foreign.adopt':['op','choice'],
  'social.force.adopt':['op','choice'],
  'social.tradition.adopt':['op','choice'],
  'social.belief.adopt':['op','choice'],
  'social.rite.adopt':['op','choice'],
  'stock.policy.unlock':['op','policy'],
  'stock.policy.apply':['op','policy'],
  'food.rights.apply':['op','rule'],
  'institution.found':['op','government'],
  'institution.leadership.select':['op','government','criterion'],
  'learning.modify':['op','percent','durationType','durationDays','conditionMode','activeWhile']
 })[op]||null;},
 supported(op){return !!this.fields(op);},
 valid(a){
  if(!a||typeof a!=='object'||Array.isArray(a)||!this.supported(a.op))return false;
  const keys=this.fields(a.op);
  if(Object.keys(a).length!==keys.length||keys.some(k=>!Object.prototype.hasOwnProperty.call(a,k)))return false;
  const words=(v,max)=>typeof v==='string'&&v.trim().length>0&&v.length<=max&&!v.includes('{{')&&!v.includes('}}');
  if(a.op==='social.morale')return Number.isInteger(a.delta)&&Math.abs(a.delta)<=20&&a.delta!==0&&words(a.cause,160);
  if(a.op==='social.philosophy')return this.axes.includes(a.axis)&&Number.isSafeInteger(a.delta)&&a.delta!==0&&Math.abs(a.delta)<=20;
  if(a.op==='social.remember')return this.kinds.includes(a.kind)&&words(a.text,500);
  if(a.op==='social.precedent.record')return a.kind==='first-pact'&&words(a.name,120)&&words(a.text,500);
  if(a.op==='social.collective.adopt')return ['comune','autonomia','reciprocita','aperto'].includes(a.choice);
  if(a.op==='social.foreign.adopt')return ['apertura','prudenza','chiusura','aperto'].includes(a.choice);
  if(a.op==='social.force.adopt')return ['determinazione','mediazione','misura','aperto'].includes(a.choice);
  if(a.op==='social.tradition.adopt')return ['custodire','adattare','riformare','aperto'].includes(a.choice);
  if(a.op==='social.belief.adopt')return ['spiriti','divinita','sacro','simbolico'].includes(a.choice);
  if(a.op==='social.rite.adopt')return ['comune','libero','custodi','nessuno'].includes(a.choice);
  if(a.op==='stock.policy.unlock'||a.op==='stock.policy.apply')return this.policies.includes(a.policy);
  if(a.op==='food.rights.apply')return this.rights.includes(a.rule);
  if(a.op==='institution.found')return InstitutionCatalog.knownGovernment(a.government);
  if(a.op==='institution.leadership.select')return InstitutionCatalog.knownGovernment(a.government)&&InstitutionCatalog.knownCriterion(a.government,a.criterion);
  if(a.op==='learning.modify')return Number.isFinite(a.percent)&&a.percent!==0&&['permanent','days','condition'].includes(a.durationType)&&Number.isInteger(a.durationDays)&&a.durationDays>=0&&(a.durationType==='days'?a.durationDays>=1:a.durationDays===0)&&['and','or'].includes(a.conditionMode)&&(a.durationType!=='condition'||(Array.isArray(a.activeWhile)&&a.activeWhile.length>=1&&a.activeWhile.length<=5&&a.activeWhile.every(c=>UnifiedConditionBridge511.valid(c))));
  return false;
 },
 default(op){const values={
  'social.morale':{op,delta:1,cause:'Decisione condivisa'},
  'social.philosophy':{op,axis:'openness',delta:1},
  'social.remember':{op,kind:'atlante',text:'La comunità conserva memoria della decisione.'},
  'social.precedent.record':{op,kind:'first-pact',name:'Un precedente comune',text:'La comunità riconosce un nuovo precedente.'},
  'social.collective.adopt':{op,choice:'comune'},
  'social.foreign.adopt':{op,choice:'prudenza'},
  'social.force.adopt':{op,choice:'misura'},
  'social.tradition.adopt':{op,choice:'custodire'},
  'social.belief.adopt':{op,choice:'sacro'},
  'social.rite.adopt':{op,choice:'comune'},
  'stock.policy.unlock':{op,policy:'stagionale'},
  'stock.policy.apply':{op,policy:'libero'},
  'food.rights.apply':{op,rule:'pari'},
  'institution.found':{op,government:'council'},
  'institution.leadership.select':{op,government:'council',criterion:'memoria'},
  'learning.modify':{op,percent:2,durationType:'permanent',durationDays:0,conditionMode:'and',activeWhile:[]}
 };return values[op]||null;},
 legacy(a){switch(a.op){
  case 'social.morale':return {type:'morale_varia',args:{delta:a.delta,causa:a.cause}};
  case 'social.philosophy':return {type:'filosofia_varia',args:{asse:a.axis,delta:a.delta}};
  case 'social.remember':return {type:'ricorda',args:{tipo:a.kind,testo:a.text}};
  case 'stock.policy.unlock':return {type:'scorte_sblocca',args:{politica:a.policy}};
  case 'stock.policy.apply':return {type:'scorte_applica',args:{politica:a.policy}};
  case 'food.rights.apply':return {type:'razioni_applica',args:{regola:a.rule}};
  default:return null;
 }}
};

/* Solo effetti sincroni verificati: S provvisorio punta a next, mai allo stato vivo.
   Nessun handler può essere lanciato dal JSON direttamente senza questa whitelist. */
const UnifiedSocialEffects512={
 apply(next,a){
  if(!UnifiedSocialContract512.valid(a))return {ok:false,message:'Conseguenza sociale non valida.'};
  if(a.op==='stock.policy.apply'&&a.policy!=='libero'&&!(next.stockTradition?.known||[]).includes(a.policy))
   return {ok:false,message:'Politica delle scorte non ancora sbloccata.'};
  if(a.op==='learning.modify'){
   const social=next.social=SocialEngine.normalize(next.social),factor=1+Number(a.percent)/100;
   if(!Number.isFinite(factor)||factor<=0)return {ok:false,message:'Moltiplicatore di apprendimento non valido'};
   const start=Number(next.day)||0,expires=a.durationType==='days'?start+a.durationDays:null;
   social.learningModifiers.push({id:'learning-'+start+'-'+social.learningModifiers.length,percent:a.percent,factor,startDay:start,expiresDay:expires,durationType:a.durationType,conditionMode:a.conditionMode,activeWhile:JSON.parse(JSON.stringify(a.activeWhile||[])),endedDay:null,endedReason:null});
   return {ok:true};
  }
  if(a.op==='institution.found'||a.op==='institution.leadership.select'){
   const social=SocialEngine.normalize(next.social);
   if(a.op==='institution.found'&&(social.formative.institution||social.institution))return {ok:false,message:'Istituzione già fondata'};
   if(a.op==='institution.leadership.select'&&(!social.formative.institution||social.formative.institutionSelection||social.institution?.id!==a.government))return {ok:false,message:'Governo non idoneo alla scelta'};
   const live=S;try{
    S=next;
    if(a.op==='institution.found'){const current=Number(S.social?.philosophyScores?.authority)||0;SocialEngine.adoptInstitution(a.government,current);}
    else SocialEngine.adoptInstitutionSelection(a.criterion);
    if(a.op==='institution.found'&&(!S.social.formative.institution||S.social.institution?.id!==a.government))return {ok:false,message:'Fondazione non avvenuta'};
    if(a.op==='institution.leadership.select'&&!S.social.formative.institutionSelection)return {ok:false,message:'Criterio non applicato'};
    return {ok:true};
   }catch(err){return {ok:false,message:String(err?.message||err)};}finally{S=live;}
  }
  if(a.op==='social.rite.adopt'){
   const social=next.social=SocialEngine.normalize(next.social);
   const belief=(social.beliefs||[]).find(b=>b.id==='prima-interpretazione');
   if(!social.formative.religion||!belief||!social.religiousOrigin)return {ok:false,message:'Il primo rapporto con il sacro deve essere già avvenuto.'};
   if(social.firstRite)return {ok:false,message:'Il Primo Rito è già stato deciso.'};
   const record={choice:a.choice,day:Number(next.day)||0,originId:social.religiousOrigin.id||null,beliefType:belief.type};
   social.firstRite=record;
   belief.practices=belief.practices||[];
   if(a.choice!=='nessuno')belief.practices.push({id:'primo-rito',type:a.choice,day:record.day,originId:record.originId});
   const descriptions={comune:'Il popolo ha scelto una cerimonia comune.',libero:'Il popolo lascia libere le pratiche personali.',custodi:'Alcuni custodi trasmetteranno i gesti e i racconti.',nessuno:'Il popolo conserva la propria credenza senza istituire un rito.'};
   social.memory.push({day:record.day,kind:'rito',text:descriptions[a.choice]});
   if(social.memory.length>100)social.memory.shift();
   return {ok:true};
  }
  if(a.op==='social.belief.adopt'){
   const social=SocialEngine.normalize(next.social);
   if(social.formative.religion)return {ok:false,message:'Una prima interpretazione è già stata registrata.'};
   const settlements=Object.values(next.regions||{}).filter(r=>Number.isInteger(r?.pop)&&r.pop>0);
   if(!settlements.length)return {ok:false,message:'Nessuna comunità abitata disponibile.'};
   const main=settlements.sort((x,y)=>y.pop-x.pop||String(x.id).localeCompare(String(y.id)))[0];
   const live=S;
   try{S=next;
    const context=next.pending?.sacredContext||SocialEngine.religiousContext()||{kind:'seasons',theme:'seasons',subject:'il ritorno delle stagioni',regionId:main.id};
    SocialEngine.adoptBelief(a.choice,context);
    if(!S.social?.formative?.religion||!S.social?.beliefs?.some(b=>b.id==='prima-interpretazione'&&b.type===a.choice))return {ok:false,message:'Interpretazione non registrata.'};
    return {ok:true};
   }catch(err){return {ok:false,message:String(err?.message||err)};}finally{S=live;}
  }
  if(a.op==='social.tradition.adopt'){
   const social=SocialEngine.normalize(next.social);
   if(social.formative.tradition||social.traditionChoice)return {ok:false,message:'La questione delle tradizioni è già stata affrontata.'};
   const live=S;
   try{S=next;
    const context=SocialEngine.traditionContext();
    if(!context)return {ok:false,message:'Contesto delle consuetudini non disponibile.'};
    SocialEngine.adoptTradition(a.choice,{...context,declarativePhilosophy:true});
    if(!S.social?.formative?.tradition||S.social.traditionChoice?.choice!==a.choice)return {ok:false,message:'Scelta sulle tradizioni non registrata.'};
    return {ok:true};
   }catch(err){return {ok:false,message:String(err?.message||err)};}finally{S=live;}
  }
  if(a.op==='social.force.adopt'){
   const social=SocialEngine.normalize(next.social);
   if(social.formative.force||social.forceChoice)return {ok:false,message:'La Via della Forza è già stata affrontata.'};
   // L’orientamento verso la forza è indipendente da quello verso gli esterni.
   const live=S;
   try{S=next;
    const context=SocialEngine.forceContext();
    if(!context)return {ok:false,message:'Nessun insediamento abitato.'};
    SocialEngine.adoptForce(a.choice,{...context,declarativePhilosophy:true});
    if(!S.social?.formative?.force||S.social.forceChoice?.choice!==a.choice)return {ok:false,message:'Orientamento sulla forza non registrato.'};
    return {ok:true};
   }catch(err){return {ok:false,message:String(err?.message||err)};}finally{S=live;}
  }
  if(a.op==='social.foreign.adopt'){
   const social=SocialEngine.normalize(next.social);
   if(social.formative.foreign||social.foreignChoice)return {ok:false,message:'L’orientamento verso gli esterni è già stato scelto.'};
   if(!social.formative.collective)return {ok:false,message:'L’Uno e i Molti deve essere completato.'};
   const live=S;
   try{S=next;
    const context=SocialEngine.foreignContext();
    if(!context)return {ok:false,message:'Nessun insediamento abitato.'};
    SocialEngine.adoptForeign(a.choice,{...context,declarativePhilosophy:true});
    if(!S.social?.formative?.foreign||S.social.foreignChoice?.choice!==a.choice)return {ok:false,message:'Orientamento non registrato.'};
    return {ok:true};
   }catch(err){return {ok:false,message:String(err?.message||err)};}finally{S=live;}
  }
  if(a.op==='social.collective.adopt'){
   const social=SocialEngine.normalize(next.social);
   if(social.formative.collective||social.collectiveChoice)return {ok:false,message:'L’Uno e i Molti è già stato affrontato.'};
   if(!social.formative.customs||!next.foodCustom?.decided)return {ok:false,message:'Il Primo Patto deve essere stato completato.'};
   const live=S;
   try{S=next;
    const context=SocialEngine.collectiveContext();
    if(!context)return {ok:false,message:'Nessun insediamento abitato per l’accordo.'};
    SocialEngine.adoptCollective(a.choice,{...context,declarativePhilosophy:true});
    if(!S.social?.formative?.collective||S.social.collectiveChoice?.choice!==a.choice)return {ok:false,message:'Accordo non applicato.'};
    return {ok:true};
   }catch(err){return {ok:false,message:String(err?.message||err)};}finally{S=live;}
  }
  if(a.op==='social.precedent.record'){
   const social=next.social=SocialEngine.normalize(next.social),pact={id:'first-pact',name:a.name,kind:'diritto alimentare',chosenDay:Number(next.day)||0,choice:null,origin:{kind:'atlante'},consequence:a.text,effect:{type:'ripartizione_alimentare',rule:next.food?.distributionRule||'pari'},status:'precedente',established:false};
   if(social.formative.customs||social.firstPact)return {ok:false,message:'Primo Patto già registrato: nessun precedente duplicato.'};social.firstPact=pact;if(!Array.isArray(social.customs))social.customs=[];social.customs.push(pact);social.formative.customs=true;return {ok:true};
  }
  const legacy=UnifiedSocialContract512.legacy(a),error=EventAdapter.validateAction(legacy);
  if(error)return {ok:false,message:error};
  const live=S;
  try{
   S=next;
   EventAdapter.apply(legacy,{regionId:null});
   return {ok:true};
  }catch(err){return {ok:false,message:'Conseguenza non applicata: '+String(err?.message||err)};}
  finally{S=live;}
 }
};


/* v5.13. Contratto sanitario dichiarativo identico in Gioco e Atlante. */
const UnifiedHealthContract513={
 bands:[['0-5','0–5 anni'],['6-11','6–11 anni'],['12-15','12–15 anni'],['16-49','16–49 anni'],['50-59','50–59 anni'],['60+','60 anni o più']],
 severities:[['lieve','Lieve · 7 albe'],['seria','Seria · 20 albe'],['grave','Grave · 42 albe']],
 targets:[['main','Insediamento più popoloso'],...Array.from({length:10},(_,i)=>['r'+(i+1),'Regione '+(i+1)+' (abitata)'])],
 targetOk(t){return t==='main'||/^r(?:[1-9]|10)$/.test(t);},
 fields(op){return ({
  'health.food.consume':['op','target','amount'],
  'health.medicinal.consume':['op','target','amount'],
  'health.wound.add':['op','target','severity','cause']
 })[op]||null;},
 supports(op){return !!this.fields(op);},
 exact(x,fields){return !!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===fields.length&&fields.every(k=>Object.hasOwn(x,k));},
 validAction(x){
  const f=this.fields(x?.op);if(!f||!this.exact(x,f)||!this.targetOk(x.target))return false;
  if(x.op==='health.wound.add')return this.severities.some(v=>v[0]===x.severity)&&typeof x.cause==='string'&&!!x.cause.trim()&&x.cause.length<=160&&!x.cause.includes('{{')&&!x.cause.includes('}}');
  return Number.isInteger(x.amount)&&x.amount>=1&&x.amount<=1000;
 },
 defaultAction(op){return ({
  'health.food.consume':{op,target:'main',amount:5},
  'health.medicinal.consume':{op,target:'main',amount:1},
  'health.wound.add':{op,target:'main',severity:'lieve',cause:'Incidente durante una decisione'}
 })[op]||null;},
 validCondition(c){return this.exact(c,['op','target','band','compare','value'])&&c.op==='nutrition.debt'&&this.targetOk(c.target)&&this.bands.some(x=>x[0]===c.band)&&['gte','lte'].includes(c.compare)&&Number.isInteger(c.value)&&c.value>=0&&c.value<=80;},
 defaultCondition(){return {op:'nutrition.debt',target:'main',band:'16-49',compare:'gte',value:5};},
 settlement(s,t){const settled=Object.values(s?.regions||{}).filter(r=>Number.isInteger(r?.pop)&&r.pop>0).sort((x,y)=>y.pop-x.pop||String(x.id).localeCompare(String(y.id)));return t==='main'?settled[0]||null:settled.find(x=>x.id===t)||null;},
 readDebt(s,c){
  if(!this.validCondition(c))return null;
  const r=this.settlement(s,c.target),i=this.bands.findIndex(x=>x[0]===c.band),v=r?.civ?.hungerDebt;
  if(i<0||!Array.isArray(v)||v.length!==6||v.some(x=>typeof x!=='number'||!Number.isFinite(x)||x<0||x>80))return null;
  return v[i];
 },
 observe(s,c){const actual=this.readDebt(s,c);return {op:c.op,target:c.value,actual,pass:actual!==null&&(c.compare==='gte'?actual>=c.value:actual<=c.value)};}
};

/* Effetto sulla sola copia next, protezioni locali e ripristino di S in ogni percorso. */
const UnifiedHealthEffects513={
 apply(next,a){
  if(!UnifiedHealthContract513.validAction(a))return {ok:false,message:'Azione sanitaria non valida.'};
  const r=UnifiedHealthContract513.settlement(next,a.target);
  if(!r||!r.civ)return {ok:false,message:'Insediamento abitato e coorti richiesti.'};
  const legacy=a.op==='health.food.consume'?{type:'cibo_consuma',args:{quantita:a.amount,regione:r.id}}:
   a.op==='health.medicinal.consume'?{type:'medicinali_consuma',args:{quantita:a.amount,regione:r.id}}:
   {type:'ferita_aggiungi',args:{gravita:a.severity,causa:a.cause}};
  const err=EventAdapter.validateAction(legacy);if(err)return {ok:false,message:err};
  const live=S;
  try{
   S=next;
   if(a.op==='health.food.consume'){
    if(typeof r.food!=='number'||!Number.isFinite(r.food)||r.food<0||
       typeof r.protectedFood!=='number'||!Number.isFinite(r.protectedFood)||r.protectedFood<0||r.protectedFood>r.food)
     return {ok:false,message:'Cibo o riserva protetta incoerenti.'};
    if(ResourceEventDelta57.free(r,'food')+1e-8<a.amount)return {ok:false,message:'Cibo non protetto insufficiente.'};
   }else if(a.op==='health.medicinal.consume'){
    if(typeof r.medicinal!=='number'||!Number.isFinite(r.medicinal)||r.medicinal<0||r.medicinal+1e-8<a.amount)
     return {ok:false,message:'Medicinali insufficienti.'};
   }else{
    if(!DemographySex.valid(r.civ)||DemographySex.total(r.civ)!==r.pop)return {ok:false,message:'Coorti invalide.'};
    const adults=DemographyV119.summary(r.civ).slice(3).reduce((sum,b)=>sum+b.persons,0);
    const wounds=HealthEngine.normalize(r.civ,r.pop);
    if(!adults||wounds.length>=adults)return {ok:false,message:'Nessun adulto disponibile per la nuova ferita.'};
   }
   const before=a.op==='health.wound.add'?r.civ.wounds.length:null;
   EventAdapter.apply(legacy,{regionId:r.id});
   if(a.op==='health.wound.add'&&r.civ.wounds.length!==before+1)return {ok:false,message:'Ferita non registrata.'};
   return {ok:true,regionId:r.id,op:a.op};
  }catch(err){return {ok:false,message:'Impossibile applicare la scelta: '+String(err?.message||err)};}
  finally{S=live;}
 }
};


/* v5.14: lavoro: nessun numero di persone viene creato o assegnato dal JSON.
 * Solo direttive reali + lettura della ultima alba effettivamente simulata. */
const UnifiedWorkContract514={
 activities:[['raccolta','Raccolta'],['coltivazione','Coltivazione'],['caccia','Caccia'],['pesca','Pesca'],['allevamento','Allevamento'],['artigianato','Artigianato'],['estrazione','Estrazione']],
 accesses:[['tutti','Tutti possono partecipare'],['maschi','Riservata ai maschi'],['femmine','Riservata alle femmine'],['nessuno','Attività vietata']],
 metrics:[['planned','Lavoro pianificato'],['performed','Lavoro effettivamente svolto'],['unused','Capacità di lavoro inutilizzata']],
 targets:[['main','Insediamento più popoloso'],...Array.from({length:10},(_,i)=>['r'+(i+1),'Regione '+(i+1)+' (abitata)'])],
 activityOk(k){return this.activities.some(x=>x[0]===k);},
 targetOk(k){return k==='main'||/^r(?:[1-9]|10)$/.test(k);},
 exact(o,keys){return !!o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));},
 supports(op){return op==='work.access.set'||op==='work.priority.set';},
 validAction(a){if(!this.supports(a?.op)||!this.activityOk(a.activity))return false;
  if(a.op==='work.access.set')return this.exact(a,['op','activity','access'])&&this.accesses.some(x=>x[0]===a.access);
  return this.exact(a,['op','activity','priority'])&&Number.isInteger(a.priority)&&a.priority>=0&&a.priority<=4;
 },
 defaultAction(op){return op==='work.access.set'?{op,activity:'raccolta',access:'nessuno'}:
   op==='work.priority.set'?{op,activity:'raccolta',priority:2}:null;},
 validCondition(c){return this.exact(c,['op','target','metric','activity','compare','value'])&&c.op==='work.observed'&&
  this.targetOk(c.target)&&this.metrics.some(x=>x[0]===c.metric)&&['gte','lte'].includes(c.compare)&&
  Number.isFinite(c.value)&&c.value>=0&&c.value<=100000&&
  (c.metric==='unused'?c.activity==='all':this.activityOk(c.activity));},
 defaultCondition(){return {op:'work.observed',target:'main',metric:'performed',activity:'raccolta',compare:'gte',value:1};},
 settlement(s,t){const entries=Object.values(s?.regions||{}).filter(r=>Number.isInteger(r?.pop)&&r.pop>0).sort((x,y)=>y.pop-x.pop||String(x.id).localeCompare(String(y.id)));return t==='main'?entries[0]||null:entries.find(r=>r.id===t)||null;},
 read(s,c){
  if(!this.validCondition(c)||!Number.isInteger(s?.day))return null;
  const r=this.settlement(s,c.target),last=r?.civ?.last;
  if(!last||last.lastAlba!==s.day)return null;
  const value=c.metric==='unused'?last.unusedWork:
   c.metric==='planned'?last.workPlan?.planned?.[c.activity]:last.workByActivity?.[c.activity];
  return typeof value==='number'&&Number.isFinite(value)&&value>=0?value:null;
 },
 observe(s,c){const actual=this.read(s,c);return {op:c.op,target:c.value,actual,pass:actual!==null&&(c.compare==='gte'?actual>=c.value:actual<=c.value)};}
};

/* Una modifica dell'accesso riutilizza WorkCustom.change (consuetudini,
 * cronaca e memoria); non aggira WorkCohorts o WorkEngine. */
const UnifiedWorkEffects514={
 apply(next,a){
  if(!UnifiedWorkContract514.validAction(a))return {ok:false,message:'Conseguenza sul lavoro non valida.'};
  const live=S;
  try{
   S=next;
   if(!S.unlocked?.[a.activity])return {ok:false,message:'Attività non ancora sbloccata nel villaggio.'};
   if(a.op==='work.access.set'){
    const before=WorkCustom.rule(a.activity);
    if(before===a.access)return {ok:true,changed:false};
    if(!WorkCustom.change(a.activity,a.access,true))return {ok:false,message:'Consuetudine non applicabile.'};
    return {ok:true,changed:true};
   }
   if(!S.priorities||!Object.hasOwn(S.priorities,a.activity))return {ok:false,message:'Direttiva non presente nel motore.'};
   if(!Number.isInteger(S.priorities[a.activity])||S.priorities[a.activity]<0||S.priorities[a.activity]>4)
    return {ok:false,message:'La direttiva corrente non è valida.'};
   const old=S.priorities[a.activity];S.priorities[a.activity]=a.priority;
   return {ok:true,changed:old!==a.priority};
  }catch(err){return {ok:false,message:'Modifica del lavoro rifiutata: '+String(err?.message||err)};}
  finally{S=live;}
 }
};


/* v5.15. Il catalogo delle specie NON e' un censimento dei territori.
 * Ogni condizione richiede testimonianze o azioni registrate dal Gioco. */
const UnifiedFaunaContract515={
 species:["Bisonte","Cammello","Capra","Cavallo","Cervo","Cinghiale","Coniglio","Elefante","Gatto selvatico","Gazzella","Ghepardo","Leone","Leopardo","Lepre Artica","Lupo","Mammut","Mucca","Orso","Tigre","Tigre dai Denti a Sciabola","Topo","Renna","Volpe"],
 targets:[['main','Insediamento più popoloso'],...Array.from({length:10},(_,i)=>['r'+(i+1),'Regione '+(i+1)+' (abitata)'])],
 metrics:[['identified','Specie identificata nella regione'],['recent','Albe dall’ultimo avvistamento'],['hunted','Cattura stimata dell’ultima alba (esemplari equivalenti)'],['missed','Battute infruttuose consecutive documentate'],['predator-encounters','Incontri con predatori registrati'],['predator-injured','Feriti da predatori registrati'],['predator-dead','Morti da predatori registrati']],
 validSpecies(s){return s==='dynamic'||this.species.includes(s);},
 validTarget(t){return t==='main'||t==='sacred'||/^r(?:[1-9]|10)$/.test(t);},
 exact(obj,keys){return !!obj&&typeof obj==='object'&&!Array.isArray(obj)&&Object.keys(obj).length===keys.length&&keys.every(k=>Object.hasOwn(obj,k));},
 supports(op){return op==='fauna.hunt.priority';},
 validAction(a){return this.exact(a,['op','target','species','priority'])&&this.supports(a.op)&&this.validTarget(a.target)&&this.validSpecies(a.species)&&Number.isInteger(a.priority)&&a.priority>=0&&a.priority<=4;},
 defaultAction(){return {op:'fauna.hunt.priority',target:'main',species:'Cervo',priority:2};},
 validCondition(c){return this.exact(c,['op','target','species','metric','compare','value'])&&c.op==='fauna.evidence'&&this.validTarget(c.target)&&
  this.metrics.some(x=>x[0]===c.metric)&&(c.metric.startsWith('predator-')?c.species==='all':this.validSpecies(c.species))&&
  ['gte','lte'].includes(c.compare)&&Number.isFinite(c.value)&&c.value>=0&&c.value<=10000&&
  (c.metric==='hunted'||Number.isInteger(c.value));},
 defaultCondition(){return {op:'fauna.evidence',target:'main',species:'Cervo',metric:'identified',compare:'gte',value:1};},
 region(state,target){const inhabited=Object.values(state?.regions||{}).filter(r=>Number.isInteger(r?.pop)&&r.pop>0).sort((a,b)=>b.pop-a.pop||String(a.id).localeCompare(String(b.id)));return target==='main'?inhabited[0]||null:inhabited.find(r=>r.id===target)||null;},
 identified(r,species){return !!r&&Number(r.known)>0&&['avvistamento','conosciuta','studiata'].includes(r.faunaKnowledge?.[species]);},
 read(state,c){
  if(!this.validCondition(c)||!Number.isInteger(state?.day))return null;
  const r=this.region(state,c.target);if(!r||Number(r.known)<=0)return null;
  if(c.metric.startsWith('predator-')){
   const metric={'predator-encounters':'encounters','predator-injured':'injured','predator-dead':'dead'}[c.metric];
   const summary=state.social?.experiences?.predatorIncidents?.regions?.[r.id],value=summary?.[metric];
   return Number.isInteger(value)&&value>=0?value:null;
  }
  if(!this.identified(r,c.species))return null; // Non rivelare specie note solo dalle tracce.
  if(c.metric==='identified')return 1;
  if(c.metric==='recent'){
   const row=r.faunaSightings?.last?.[c.species];
   return row?.kind==='avvistamento'&&Number.isInteger(row.day)&&row.day>=1&&row.day<=state.day?state.day-row.day:null;
  }
  if(c.metric==='hunted'){
   const last=r.civ?.last;
   if(!last||last.lastAlba!==state.day||!(Number(last.workByActivity?.caccia)>0.01))return null;
   const count=last.huntBySpecies?.[c.species]??0;
   return typeof count==='number'&&Number.isFinite(count)&&count>=0?count:null;
  }
  if(c.metric==='missed'){
   const row=r.huntWatch?.[c.species];
   if(!row||row.lastAttempt!==state.day||!Number.isInteger(row.missed)||row.missed<0||!row.notified)return null;
   return row.missed;
  }
  return null;
 },
 observe(state,c){const actual=this.read(state,c);return {op:c.op,target:c.value,actual,pass:actual!==null&&(c.compare==='gte'?actual>=c.value:actual<=c.value)};}
};

/* Direttiva locale di caccia. Nessuna popolazione animale o evento predatore alterato. */
const UnifiedFaunaEffects515={
 apply(next,a){
  if(!UnifiedFaunaContract515.validAction(a))return {ok:false,message:'Direttiva di caccia non valida.'};
  const r=UnifiedFaunaContract515.region(next,a.target);
  if(!r||!r.local||typeof r.local!=='object'||!UnifiedFaunaContract515.identified(r,a.species))
   return {ok:false,message:'Specie non identificata in un insediamento abitato.'};
  if(!next.unlocked?.caccia||!next.hunt||!Object.hasOwn(next.hunt,a.species)&&!Object.hasOwn(r.local.hunt||{},a.species))
   return {ok:false,message:'Caccia o direttiva di specie non disponibile.'};
  const live=S;
  try{
   S=next;
   if(!r.local.hunt||typeof r.local.hunt!=='object'||Array.isArray(r.local.hunt))return {ok:false,message:'Direttive regionali non valide.'};
   const old=Object.hasOwn(r.local.hunt,a.species)?r.local.hunt[a.species]:null;
   if(old!==null&&(!Number.isInteger(old)||old<0||old>4))return {ok:false,message:'Priorità locale non valida.'};
   if(old===a.priority)return {ok:true,changed:false,regionId:r.id};
   // Equivale al comando manuale della direttiva regionale, con reset dell'avviso.
   r.local.hunt[a.species]=a.priority;
   HuntingWatch.reset(r.id,a.species);
   return {ok:true,changed:true,regionId:r.id};
  }catch(err){return {ok:false,message:'Direttiva non applicata: '+String(err?.message||err)};}
  finally{S=live;}
 }
};

const UnifiedExpeditionContract516={
 metrics:['knowledge','reports','returns','casualties','injured','advances','recent','active'],chapters:['territorio','percorsi','acqua','flora','materiali','pericoli'],
 targets:[['main','Campo principale'],...Array.from({length:10},(_,i)=>['r'+(i+1),'Regione '+(i+1)])],
 valid(c){return !!c&&typeof c==='object'&&!Array.isArray(c)&&Object.keys(c).length===6&&['op','target','metric','chapter','compare','value'].every(k=>Object.hasOwn(c,k))&&c.op==='expedition.evidence'&&(c.target==='main'||/^r(?:[1-9]|10)$/.test(c.target))&&this.metrics.includes(c.metric)&&(c.metric==='knowledge'?this.chapters.includes(c.chapter):c.chapter==='all')&&['gte','lte'].includes(c.compare)&&Number.isInteger(c.value)&&c.value>=(c.metric==='knowledge'?1:0)&&c.value<=(c.metric==='knowledge'?3:10000);},
 defaultCondition(){return {op:'expedition.evidence',target:'r2',metric:'knowledge',chapter:'percorsi',compare:'gte',value:2};},
 region(s,t){return t==='main'?Object.values(s.regions||{}).filter(r=>Number.isInteger(r.pop)&&r.pop>0).sort((a,b)=>b.pop-a.pop||String(a.id).localeCompare(String(b.id)))[0]:s.regions?.[t];},
 read(s,c){if(!this.valid(c)||!Number.isInteger(s?.day)||s.day<1)return null;const r=this.region(s,c.target);if(!r)return null;
 if(c.metric==='knowledge'){const t=r.knowledge?.territorio?.level,v=r.knowledge?.[c.chapter]?.level;return Number.isInteger(t)&&t>=1&&t<=3&&Number.isInteger(v)&&v>=1&&v<=3?v:null;}
 if(c.metric==='active'){const n=(Array.isArray(s.expeditions)?s.expeditions:[]).filter(e=>e?.region===r.id&&typeof e.id==='string'&&Number.isInteger(e.started)&&e.started>=1&&e.started<=s.day).length;return n||null;}
 const rows=(Array.isArray(s.expeditionArchive)?s.expeditionArchive:[]).filter(x=>x?.region===r.id&&Number.isInteger(x.day)&&x.day>=1&&x.day<=s.day&&Number.isInteger(x.data?.crew)&&x.data.crew>0&&Number.isInteger(x.data?.survivors)&&x.data.survivors>=0&&x.data.survivors<=x.data.crew);if(!rows.length)return null;
 if(c.metric==='reports')return rows.length;if(c.metric==='returns')return rows.filter(x=>x.data.survivors>0).length;if(c.metric==='casualties')return rows.reduce((n,x)=>n+x.data.crew-x.data.survivors,0);
 if(c.metric==='injured')return rows.reduce((n,x)=>n+(Number.isInteger(x.data.injured)&&x.data.injured>=0?Math.min(x.data.injured,x.data.survivors):0),0);
 if(c.metric==='advances')return rows.reduce((n,x)=>n+(x.data.survivors>0&&Array.isArray(x.data.knowledgeChanges)?x.data.knowledgeChanges.filter(y=>this.chapters.includes(y?.key)&&Number.isInteger(y.from)&&Number.isInteger(y.to)&&y.from>=0&&y.to<=3&&y.to>y.from).length:0),0);
 if(c.metric==='recent')return s.day-Math.max(...rows.map(x=>x.day));return null;},
 observe(s,c){const actual=this.read(s,c);return {op:c.op,target:c.value,actual,pass:actual!==null&&(c.compare==='gte'?actual>=c.value:actual<=c.value)};}
};

/* Atlante v5.17 — condizioni storiche di insediamento, trasferimento e viaggio:
 * lettura del salvataggio, mai di world.model, dati geologici o meccaniche nascoste. */
const UnifiedSettlementContract517={
 targets:[['global','Tutte le comunità (solo memoria aggregata)'],['main','Campo più popoloso'],...Array.from({length:10},(_,i)=>['r'+(i+1),'Regione '+(i+1)+' (anche disabitata)'])],
 peers:[['none','Nessuna seconda regione'],...Array.from({length:10},(_,i)=>['r'+(i+1),'Regione '+(i+1)])],
 metrics:[
  ['inhabitants','Abitanti del popolo presenti nella regione'],
  ['settled','Presenza di un campo abitato (0/1)'],
  ['land-known','Livello di conoscenza del territorio (0–3)'],
  ['name-known','Nome effettivamente conosciuto (0/1)'],
  ['migration-in','Migrazioni attive verso la regione'],
  ['migration-out','Migrazioni attive dalla regione'],
  ['transfer-in','Invii risorse attivi verso la regione'],
  ['transfer-out','Invii risorse attivi dalla regione'],
  ['arrival-reports','Arrivi conservati nella memoria storica'],
  ['arrival-recent','Albe dall’ultimo arrivo documentato'],
  ['migrations-completed','Migrazioni concluse nella memoria globale'],
  ['migrants-arrived','Persone arrivate da migrazioni registrate'],
  ['migrants-lost','Perdite da migrazioni registrate'],
  ['expedition-route','Rotte con ritorno documentato tra due regioni'],
  ['migration-route','Migrazioni attive tra due regioni'],
  ['transfer-route','Trasporti attivi tra due regioni']
 ],
 globalMetrics:['migrations-completed','migrants-arrived','migrants-lost'],
 routeMetrics:['expedition-route','migration-route','transfer-route'],
 exact(o,keys){return !!o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));},
 regionId(id){return /^r(?:[1-9]|10)$/.test(id);},
 valid(c){
  if(!this.exact(c,['op','target','peer','metric','compare','value'])||c.op!=='settlement.evidence'||
     !this.metrics.some(x=>x[0]===c.metric)||!['gte','lte'].includes(c.compare)||
     !Number.isInteger(c.value)||c.value<0||c.value>1000000)return false;
  const global=this.globalMetrics.includes(c.metric),route=this.routeMetrics.includes(c.metric);
  if(global?c.target!=='global'||c.peer!=='none':!((c.target==='main'||this.regionId(c.target))&&(route?this.regionId(c.peer):c.peer==='none')))return false;
  if(['settled','name-known'].includes(c.metric)&&c.value>1)return false;
  if(c.metric==='land-known'&&c.value>3)return false;
  if(c.metric==='arrival-recent'&&c.value>7200)return false;
  return true;
 },
 defaultCondition(){return {op:'settlement.evidence',target:'r2',peer:'none',metric:'settled',compare:'gte',value:1};},
 region(s,target){
  if(target==='main')return Object.values(s?.regions||{}).filter(r=>Number.isInteger(r?.pop)&&r.pop>0)
   .sort((a,b)=>b.pop-a.pop||String(a.id).localeCompare(String(b.id)))[0]||null;
  return s?.regions?.[target]||null;
 },
 routeEndpoints(row,from,to){
  return !!row&&typeof row==='object'&&row.from===from&&row.to===to&&
   Array.isArray(row.route?.path)&&row.route.path.length>=2&&row.route.path.length<=20&&
   row.route.path[0]===from&&row.route.path[row.route.path.length-1]===to;
 },
 read(state,c){
  if(!this.valid(c)||!Number.isInteger(state?.day)||state.day<1)return null;
  if(this.globalMetrics.includes(c.metric)){
   const m=state.social?.experiences?.migrations;
   const key={'migrations-completed':'completed','migrants-arrived':'people','migrants-lost':'lost'}[c.metric];
   const n=m?.[key];return Number.isInteger(n)&&n>=0?n:null;
  }
  const r=this.region(state,c.target);if(!r||!this.regionId(r.id))return null;
  const id=r.id;
  if(c.metric==='inhabitants')return Number.isInteger(r.pop)&&r.pop>=0?r.pop:null;
  if(c.metric==='settled')return Number.isInteger(r.pop)&&r.pop>=0?Number(r.pop>0):null;
  if(c.metric==='land-known'){
   const k=r.knowledge?.territorio?.level;
   return Number.isInteger(k)&&k>=0&&k<=3?k:null;
  }
  if(c.metric==='name-known')return typeof r.nameKnown==='boolean'?Number(r.nameKnown):null;
  if(this.routeMetrics.includes(c.metric)){
   const to=c.peer,dest=state.regions?.[to];
   if(!dest||to===id)return null;
   if(c.metric==='expedition-route'){
    // Solo un gruppo rientrato può comunicare un itinerario.
    if(!(Number(r.knowledge?.territorio?.level)>=1&&Number(dest.knowledge?.territorio?.level)>=1))return null;
    const reports=Array.isArray(state.expeditionArchive)?state.expeditionArchive:[];
    const documented=reports.filter(x=>x?.region===to&&Number.isInteger(x.day)&&x.day>=1&&x.day<=state.day&&
      Number.isInteger(x.data?.crew)&&x.data.crew>0&&Number.isInteger(x.data?.survivors)&&
      x.data.survivors>0&&x.data.survivors<=x.data.crew&&
      Array.isArray(x.data.route?.path)&&x.data.route.path.length>=2&&
      x.data.route.path[0]===id&&x.data.route.path[x.data.route.path.length-1]===to);
    return documented.length||null; // archivio max 120: assenza non prova 0.
   }
   const list=c.metric==='migration-route'?state.migrations:state.transfers;
   if(!Array.isArray(list))return null;
   const n=list.filter(x=>this.routeEndpoints(x,id,to)&&Number.isInteger(x.started)&&x.started>=1&&x.started<=state.day&&
      Number.isInteger(x.end)&&x.end>=x.started&&x.end>=state.day).length;
   return n||null;
  }
  if(['migration-in','migration-out','transfer-in','transfer-out'].includes(c.metric)){
   const transfer=c.metric.startsWith('transfer-'),list=transfer?state.transfers:state.migrations;
   if(!Array.isArray(list))return null;
   const key=c.metric.endsWith('-in')?'to':'from';
   return list.filter(x=>x?.[key]===id&&Number.isInteger(x.started)&&x.started>=1&&x.started<=state.day&&
     Number.isInteger(x.end)&&x.end>=x.started&&(transfer?!x.returned:x.end>=state.day)).length;
  }
  if(c.metric==='arrival-reports'||c.metric==='arrival-recent'){
   // Registro delle cronache significative: massimo 36 annotazioni, non storico completo.
   const hist=state.social?.experiences?.significant;
   if(!Array.isArray(hist))return null;
   const hits=hist.filter(x=>x?.kind==='migrazione'&&x.regionId===id&&Number.isInteger(x.day)&&x.day>=1&&x.day<=state.day);
   if(!hits.length)return null;
   return c.metric==='arrival-reports'?hits.length:state.day-Math.max(...hits.map(x=>x.day));
  }
  return null;
 },
 observe(state,c){const actual=this.read(state,c);return {op:c.op,target:c.value,actual,pass:actual!==null&&
  (c.compare==='gte'?actual>=c.value:actual<=c.value)};}
};

/* v5.29 - Evento faunistico universale: tutti i vincoli appartengono alla stessa specie.
 * Contratto dichiarativo; nessuna simulazione di albe pregresse in Atlante. */
const EventSpeciesContract529={
 species:UnifiedFaunaContract515.species,
 targets:UnifiedFaunaContract515.targets,
 defaultCondition(){return {op:'species.match',target:'main',species:'any',minCoexistDays:30,minKnowledge:25,
  requirePresence:true,requireHunted:true,requireLocked:true,minAptitude:0.4};},
 valid(c){return !!c&&typeof c==='object'&&!Array.isArray(c)&&
  Object.keys(c).length===9&&['op','target','species','minCoexistDays','minKnowledge','requirePresence','requireHunted','requireLocked','minAptitude'].every(k=>Object.hasOwn(c,k))&&
  c.op==='species.match'&&UnifiedFaunaContract515.validTarget(c.target)&&
  (c.species==='any'||this.species.includes(c.species))&&
  Number.isInteger(c.minCoexistDays)&&c.minCoexistDays>=0&&c.minCoexistDays<=7200&&
  Number.isInteger(c.minKnowledge)&&c.minKnowledge>=0&&c.minKnowledge<=100&&
  ['requirePresence','requireHunted','requireLocked'].every(k=>typeof c[k]==='boolean')&&
  typeof c.minAptitude==='number'&&Number.isFinite(c.minAptitude)&&c.minAptitude>=0&&c.minAptitude<=1;},
 validAction(a){return !!a&&typeof a==='object'&&!Array.isArray(a)&&Object.keys(a).length===2&&a.op==='breeding.unlock'&&['preda','commensale','diretta'].includes(a.route);},

 // Classificazione qualitativa delle vie candidate; NON e' un nuovo parametro biologico.
 routes:{
  preda:['Bisonte','Cammello','Capra','Cavallo','Cervo','Cinghiale','Coniglio','Elefante','Gazzella','Lepre Artica','Mammut','Mucca','Renna'],
  commensale:['Cinghiale','Gatto selvatico','Lupo','Orso','Topo','Volpe'],
  diretta:['Bisonte','Cammello','Capra','Cavallo','Cervo','Cinghiale','Coniglio','Elefante','Gatto selvatico','Gazzella','Ghepardo','Leone','Leopardo','Lupo','Mammut','Mucca','Orso','Renna','Tigre','Tigre dai Denti a Sciabola','Volpe']
 },
 compatible(e,name){const routes=[...new Set((e?.choices||[]).flatMap(c=>c.actions||[]).filter(a=>a.op==='breeding.unlock').map(a=>a.route))];
  return routes.length<=1&&(routes.length===0||this.routes[routes[0]]?.includes(name)===true);},
 defaultAction(){return {op:'breeding.unlock',route:'preda'};},
 matchAll(state,c){
  if(!this.valid(c))return [];
  const r=UnifiedFaunaContract515.region(state,c.target);
  if(!r?.id||Number(r.pop)<=0)return [];
  const names=c.species==='any'?this.species:[c.species];
  return names.filter(name=>{
   // La fauna nascosta nel motore non diventa una scoperta narrativa.
   if(!UnifiedFaunaContract515.identified(r,name))return false;
   const sp=EXCEL_FAUNA_MODEL.species[name];if(!sp||Number(sp.addomesticabilita)<c.minAptitude)return false;
   const living=Number(r.faunaState?.populations?.[name]?.value)||0;
   if(c.requirePresence&&living<1)return false;
   const days=Number(state.speciesCoexistDays?.[r.id]?.[name])||0;
   if(days<c.minCoexistDays)return false;
   if((Number(state.speciesExperience?.knowledge?.[name])||0)<c.minKnowledge)return false;
   const hunt=Number(state.social?.experiences?.species?.[name]?.regions?.[r.id]?.hunted)||0;
   if(c.requireHunted&&hunt<=0)return false;
   if(c.requireLocked&&state.domestication?.species?.[name]?.unlocked===true)return false;
   return true;
  });
 },
 observe(state,c,e=null){const list=this.matchAll(state,c).filter(name=>this.compatible(e,name));return {op:'species.match',actual:list[0]||null,target:'specie con tutti i requisiti',pass:list.length>0,candidates:list};}
};

/* Blocco 13A: apprendimento della specie selezionata. */
const SpeciesKnowledgeContract13={
 valid(a){return !!a&&typeof a==='object'&&!Array.isArray(a)&&Object.keys(a).length===2&&a.op==='species.knowledge.gain'&&Number.isInteger(a.value)&&a.value>=1&&a.value<=5;},
 defaultAction(){return {op:'species.knowledge.gain',value:1};}
};
