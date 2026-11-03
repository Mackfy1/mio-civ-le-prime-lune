/* v5.11: ripetibilità, cap, probabilità per alba, cronologia senza codice JSON. */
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


