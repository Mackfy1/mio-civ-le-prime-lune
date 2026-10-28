const UnifiedCatalogRules44={
 schema:'miociv-unified-events/3.5',
 clone(x){return JSON.parse(JSON.stringify(x));},
 exact(x,fields){return x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===fields.length&&fields.every(k=>Object.hasOwn(x,k));},
 text(x,n){return typeof x==='string'&&x.length>0&&x.length<=n&&x.trim().length>0;},
 template(x){
  if(typeof x!=='string'||x.length>16000)return false;
  const tokens=x.match(/\{\{[^{}]*\}\}/g)||[];
  const rest=x.replace(/\{\{[^{}]*\}\}/g,'');
  return !rest.includes('{{')&&!rest.includes('}}')&&tokens.every(t=>['{{originale}}','{{giorno}}','{{regione}}','{{specie}}','{{luogo}}','{{segnale}}'].includes(t));
 },
 clean(raw,reference,restricted,authorized=[]){
  if(!this.exact(raw,['schema','version','events'])||!['miociv-unified-events/2.0','miociv-unified-events/2.1','miociv-unified-events/2.2','miociv-unified-events/2.3','miociv-unified-events/2.4','miociv-unified-events/2.5','miociv-unified-events/2.6','miociv-unified-events/2.7','miociv-unified-events/2.8','miociv-unified-events/2.9','miociv-unified-events/3.0','miociv-unified-events/3.1','miociv-unified-events/3.2','miociv-unified-events/3.3','miociv-unified-events/3.4',this.schema].includes(raw.schema)||!this.text(raw.version,70)||!Array.isArray(raw.events)||raw.events.length>reference.length+authorized.length+95)throw Error('Schema, versione o numero eventi non valido.');
  if(raw.schema==='miociv-unified-events/3.4')raw={...raw,schema:this.schema};
  if(!Array.isArray(reference)||reference.length>43||!Array.isArray(authorized)||authorized.length>43)throw Error('Baseline nativa non disponibile.');
  const eligible=[...reference,...authorized];
  if(new Set(eligible.map(e=>e.id)).size!==eligible.length||authorized.some(e=>!restricted||!Object.hasOwn(restricted,e.id)))throw Error('Registro autorizzazioni native non valido.');
  const base=new Map(eligible.map(e=>[e.id,e])),nativeSeen=new Set(),registrySeen=new Set(),natives=[],custom=[];
  for(const e of raw.events){
   if(!e||typeof e!=='object'||Array.isArray(e))throw Error('Record evento non valido.');
   if(e.mode==='native-presentation'){
    const expected=base.get(e.id);
    const nativeShape=Object.hasOwn(e,'disabled')?Object.fromEntries(Object.entries(e).filter(([key])=>key!=='disabled')):e;
    if(Object.hasOwn(e,'disabled')&&(e.kind!=='predator'||typeof e.disabled!=='boolean'))throw Error('Disattivazione effettiva non certificata per '+e.id);
    if(!expected||nativeSeen.has(e.id)||!this.exact(nativeShape,Array.from(new Set((['uno-molti','via-forza','confini'].includes(e.id)&&Object.hasOwn(e,'philosophyPoints')?['id','mode','kind','runtime','title','text','choices','variants','activation','resolution','philosophyPoints',...(e.id==='uno-molti'&&Object.hasOwn(e,'collectiveGuaranteePercent')?['collectiveGuaranteePercent']:[])]:e.id==='uno-molti'&&Object.hasOwn(e,'collectiveGuaranteePercent')?['id','mode','kind','runtime','title','text','choices','variants','activation','resolution','collectiveGuaranteePercent']:['memoria-scorte','prima-voce','oltre-visibile','primo-patto','primo-boccone','uno-molti','confini','via-forza','peso-riforma'].includes(e.id)&&Object.hasOwn(e,'nativeStartDay')?['id','mode','kind','runtime','title','text','choices','variants','activation','resolution','nativeStartDay']:e.id==='peso-scelta'&&Object.hasOwn(e,'traditionWeights')?['id','mode','kind','runtime','title','text','choices','variants','activation','resolution','traditionWeights']:e.id==='primo-boccone'&&Object.hasOwn(e,'foodChoiceRules')?['id','mode','kind','runtime','title','text','choices','variants','activation','resolution','foodChoiceRules']:e.id==='memoria-scorte'&&Object.hasOwn(e,'reserveDays')?['id','mode','kind','runtime','title','text','choices','variants','activation','resolution','reserveDays']:['prede-non-trovate','morale-fragile','spedizione-richiede-attenzione','avvicinarsi-dell-inverno-v1-42','la-fame-si-avvicina','condizioni-avverse','tracce-nel-territorio','materiali-superficiali-osservati'].includes(e.id)&&Object.hasOwn(e,'nativeThreshold')?['id','mode','kind','runtime','title','text','choices','variants','activation','resolution','nativeThreshold']:e.kind==='expedition'&&Object.hasOwn(e,'expeditionExtraDelay')?['id','mode','kind','runtime','title','text','choices','variants','activation','resolution','expeditionExtraDelay']:e.kind==='predator'&&Object.hasOwn(e,'predatorRiskPercent')?['id','mode','kind','runtime','title','text','choices','variants','activation','resolution','predatorRiskPercent']:e.id==='campo-abbandonato'&&Object.hasOwn(e,'returnSurvival')?['id','mode','kind','runtime','title','text','choices','variants','activation','resolution','returnSurvival']:e.id==='prima-voce'&&Object.hasOwn(e,'foundation')?['id','mode','kind','runtime','title','text','choices','variants','activation','resolution','foundation']:e.id==='primo-patto'&&(Object.hasOwn(e,'customRules')||Object.hasOwn(e,'tutelaPriority'))?['id','mode','kind','runtime','title','text','choices','variants','activation','resolution',...(Object.hasOwn(e,'customRules')?['customRules']:[]),...(Object.hasOwn(e,'tutelaPriority')?['tutelaPriority']:[])]:e.id==='peso-riforma'&&(Object.hasOwn(e,'workReform')||Object.hasOwn(e,'rationReform')||Object.hasOwn(e,'guaranteeReform')||Object.hasOwn(e,'hunterReform')||Object.hasOwn(e,'stockReform')||Object.hasOwn(e,'protectionReform'))?['id','mode','kind','runtime','title','text','choices','variants','activation','resolution',...(Object.hasOwn(e,'workReform')?['workReform']:[]),...(Object.hasOwn(e,'rationReform')?['rationReform']:[]),...(Object.hasOwn(e,'guaranteeReform')?['guaranteeReform']:[]),...(Object.hasOwn(e,'hunterReform')?['hunterReform']:[]),...(Object.hasOwn(e,'stockReform')?['stockReform']:[]),...(Object.hasOwn(e,'protectionReform')?['protectionReform']:[])]:['id','mode','kind','runtime','title','text','choices','variants','activation','resolution']).concat((({"uno-molti":["philosophyPoints","collectiveGuaranteePercent","nativeStartDay"],"via-forza":["philosophyPoints","nativeStartDay"],"confini":["philosophyPoints","nativeStartDay"],"prima-voce":["foundation","nativeStartDay"],"primo-patto":["customRules","tutelaPriority","nativeStartDay"],"primo-boccone":["foodChoiceRules","nativeStartDay"],"memoria-scorte":["reserveDays","nativeStartDay"],"oltre-visibile":["nativeStartDay"],"peso-scelta":["traditionWeights"],"predatore-campo":["nativeStartDay"],"predatore-caccia":["nativeStartDay"],"predatore-raccolta":["nativeStartDay"],"peso-riforma":["workReform","rationReform","guaranteeReform","hunterReform","stockReform","protectionReform","nativeStartDay"]})[e.id]||[]).filter(key=>Object.hasOwn(e,key))))))||e.kind!==expected.kind||e.runtime!==expected.runtime||!this.template(e.title)||!this.template(e.text))throw Error('Binding nativo non valido: '+e.id);
    nativeSeen.add(e.id);
    if(Object.hasOwn(e,'collectiveGuaranteePercent')&&(e.id!=='uno-molti'||!Number.isInteger(e.collectiveGuaranteePercent)||e.collectiveGuaranteePercent<0||e.collectiveGuaranteePercent>100))throw Error('Garanzia collettiva non valida: '+e.id);
    if(Object.hasOwn(e,'nativeStartDay')&&(!["memoria-scorte","prima-voce","oltre-visibile","primo-patto","primo-boccone","uno-molti","confini","via-forza","peso-riforma","predatore-campo","predatore-caccia","predatore-raccolta"].includes(e.id)||!Number.isInteger(e.nativeStartDay)||e.nativeStartDay<1||e.nativeStartDay>3600))throw Error('Attivazione sociale non valida: '+e.id);
    if(Object.hasOwn(e,'traditionWeights')&&(e.id!=='peso-scelta'||!this.exact(e.traditionWeights, ['razioni','garanzia','cacciatori','accesso_lavoro','scorte','tutela'])||!Object.values(e.traditionWeights).every(n=>Number.isInteger(n)&&n>=-5&&n<=5)))throw Error('Pesi precedenti non validi: '+e.id);
    if(Object.hasOwn(e,'foodChoiceRules')&&(e.id!=='primo-boccone'||!this.exact(e.foodChoiceRules,['pari','giovani','adulti','fragili'])||!Object.values(e.foodChoiceRules).every(v=>['pari','giovani','adulti','fragili'].includes(v))))throw Error('Mappatura Primo Boccone non valida: '+e.id);
    if(Object.hasOwn(e,'reserveDays')&&(e.id!=='memoria-scorte'||!this.exact(e.reserveDays,['stagionale','inverno','emergenza'])||!Object.values(e.reserveDays).every(n=>Number.isInteger(n)&&n>=1&&n<=90)))throw Error('Giorni riserva non validi: '+e.id);
    if(Object.hasOwn(e,'philosophyPoints')){const ids={'uno-molti':['comune','autonomia','reciprocita','aperto'],'via-forza':['determinazione','mediazione','misura','aperto'],'confini':['apertura','prudenza','chiusura','aperto']}[e.id];if(!ids||!this.exact(e.philosophyPoints,ids)||!Object.values(e.philosophyPoints).every(n=>Number.isInteger(n)&&n>=-3&&n<=3))throw Error('Punteggi sociali non validi: '+e.id);}
    if(Object.hasOwn(e,'nativeThreshold')){const limits={'prede-non-trovate':[1,30],'morale-fragile':[0,100],'spedizione-richiede-attenzione':[0,200],'avvicinarsi-dell-inverno-v1-42':[1,89],'la-fame-si-avvicina':[1,30],'condizioni-avverse':[0,20],'tracce-nel-territorio':[0,20],'materiali-superficiali-osservati':[0,20]}[e.id];if(!limits||!Number.isInteger(e.nativeThreshold)||e.nativeThreshold<limits[0]||e.nativeThreshold>limits[1])throw Error('Soglia nativa non valida: '+e.id);}
    if(Object.hasOwn(e,'expeditionExtraDelay')&&(e.kind!=='expedition'||!Number.isInteger(e.expeditionExtraDelay)||e.expeditionExtraDelay<0||e.expeditionExtraDelay>5))throw Error('Ritardo di spedizione non valido: '+e.id);
    if(Object.hasOwn(e,'predatorRiskPercent')&&(e.kind!=='predator'||!Number.isInteger(e.predatorRiskPercent)||e.predatorRiskPercent<0||e.predatorRiskPercent>200))throw Error('Rischio predatori non valido: '+e.id);
    if(Object.hasOwn(e,'returnSurvival')&&(e.id!=='campo-abbandonato'||!this.exact(e.returnSurvival,['minimumPercent'])||!Number.isInteger(e.returnSurvival.minimumPercent)||e.returnSurvival.minimumPercent<0||e.returnSurvival.minimumPercent>100))throw Error('Sopravvivenza di ritorno non valida: '+e.id);
    if(Object.hasOwn(e,'foundation')&&(e.id!=='prima-voce'||!this.exact(e.foundation,Object.hasOwn(e.foundation,'criteria')?['authorityPoints','criteria']:['authorityPoints'])||!this.exact(e.foundation.authorityPoints,['chief','council','assembly','guides'])||!Object.values(e.foundation.authorityPoints).every(v=>Number.isInteger(v)&&v>=-9&&v<=9)||(e.foundation.criteria!==undefined&&(!e.foundation.criteria||typeof e.foundation.criteria!=='object'||Array.isArray(e.foundation.criteria)||Object.keys(e.foundation.criteria).some(k=>!['chief','council','assembly','guides'].includes(k)||Object.keys(e.foundation.criteria[k]||{}).some(id=>!{"chief":["forza","saggezza","generosita","abilita"],"council":["memoria","capacita","fiducia","incarichi"],"assembly":["parola","accordo","coinvolti","portavoce"],"guides":["esperienza","coraggio","fiducia","rotazione"]}[k].includes(id)))||Object.values(e.foundation.criteria).some(group=>!group||typeof group!=='object'||Array.isArray(group)||Object.values(group).some(config=>!this.exact(config,['deltas','learningFactor'])||!config.deltas||typeof config.deltas!=='object'||Array.isArray(config.deltas)||Object.keys(config.deltas).some(axis=>!['authority','force','individualism','openness','tradition'].includes(axis))||Object.values(config.deltas).some(v=>!Number.isInteger(v)||v < -3||v > 3)||typeof config.learningFactor!=='number'||!Number.isFinite(config.learningFactor)||config.learningFactor<1||config.learningFactor>1.05))))))throw Error('Parametri fondativi non validi: '+e.id);
    if(Object.hasOwn(e,'customRules')){
     const permitted={scorte_comuni:'pari',sostegno_giovani:'giovani',sostegno_adulti:'adulti',sostegno_fragili:'fragili'};
     const value=e.customRules;
     if(e.id!=='primo-patto'||!value||typeof value!=='object'||Array.isArray(value)||Object.entries(value).some(([key,rule])=>!Object.hasOwn(permitted,key)||!['pari','giovani','adulti','fragili'].includes(rule)))throw Error('Regole del Primo Patto non valide: '+e.id);
    }
    if(Object.hasOwn(e,'tutelaPriority')&&(e.id!=='primo-patto'||!Number.isInteger(e.tutelaPriority)||e.tutelaPriority<0||e.tutelaPriority>4))throw Error('Priorità tutela locale non valida: '+e.id);
    if(Object.hasOwn(e,'workReform')&&(e.id!=='peso-riforma'||!this.exact(e.workReform,['adapt','reform'])||!['tutti','maschi','femmine','nessuno'].includes(e.workReform.adapt)||!['tutti','maschi','femmine','nessuno'].includes(e.workReform.reform)))throw Error('Riforma lavoro non valida: '+e.id);
    if(Object.hasOwn(e,'rationReform')&&(e.id!=='peso-riforma'||!this.exact(e.rationReform,['adapt','reform'])||!['pari','giovani','adulti','fragili'].includes(e.rationReform.adapt)||!['pari','giovani','adulti','fragili'].includes(e.rationReform.reform)))throw Error('Riforma razioni non valida: '+e.id);
    if(Object.hasOwn(e,'guaranteeReform')&&(e.id!=='peso-riforma'||!this.exact(e.guaranteeReform,['adapt','reform'])||![e.guaranteeReform.adapt,e.guaranteeReform.reform].every(v=>Number.isInteger(v)&&v>=0&&v<=100)))throw Error('Riforma garanzia non valida: '+e.id);
    if(Object.hasOwn(e,'hunterReform')&&(e.id!=='peso-riforma'||!this.exact(e.hunterReform,['adapt','reform'])||![e.hunterReform.adapt,e.hunterReform.reform].every(v=>Number.isInteger(v)&&v>=0&&v<=100)))throw Error('Riforma precedenza cacciatori non valida: '+e.id);
    if(Object.hasOwn(e,'stockReform')&&(e.id!=='peso-riforma'||!this.exact(e.stockReform,['adapt','reform'])||![e.stockReform.adapt,e.stockReform.reform].every(v=>['libero','stagionale','inverno','emergenza'].includes(v))))throw Error('Riforma scorte non valida: '+e.id);
    if(Object.hasOwn(e,'protectionReform')&&(e.id!=='peso-riforma'||!this.exact(e.protectionReform,['adapt','reform'])||![e.protectionReform.adapt,e.protectionReform.reform].every(v=>v===null||Number.isInteger(v)&&v>=0&&v<=4)))throw Error('Riforma tutela non valida: '+e.id);
    for(const prop of ['activation','resolution']){
     const val=e[prop],ref=expected[prop];
     if(!this.exact(val,Object.keys(ref))||Object.keys(ref).some(k=>val[k]!==ref[k]))throw Error('Contratto nativo alterato: '+e.id);
    }
    if(!Array.isArray(e.choices)||e.choices.length!==expected.choices.length)throw Error('Numero scelte native modificato: '+e.id);
    for(let k=0;k<e.choices.length;k++){
     const ch=e.choices[k];
     if(!this.exact(ch,['id','label','description'])||ch.id!==expected.choices[k].id||!this.template(ch.label)||!this.template(ch.description))throw Error('ID/testo scelta nativa non valido: '+e.id);
    }
    if(!Array.isArray(e.variants)||e.variants.length>3)throw Error('Varianti native non valide: '+e.id);
    const ids=new Set(),phases=new Set();
    for(const v of e.variants){
     if(e.kind!=='expedition'||!this.exact(v,['id','when','choices'])||!this.text(v.id,60)||ids.has(v.id)||!this.exact(v.when,['phase'])||!['travel','search','return'].includes(v.when.phase)||phases.has(v.when.phase)||!Array.isArray(v.choices)||!v.choices.length||v.choices.length>e.choices.length)throw Error('Variante nativa non valida: '+e.id);
     ids.add(v.id);phases.add(v.when.phase);
     const visited=new Set();
     for(const c of v.choices){if(!this.exact(c,['id','label','description'])||visited.has(c.id)||!e.choices.some(x=>x.id===c.id)||!this.template(c.label)||!this.template(c.description))throw Error('Scelta di variante non valida: '+e.id);visited.add(c.id);}
    }
    natives.push(this.clone(e));
   }else if(e.mode==='registry'){
    if(!this.exact(e,raw.schema==='miociv-unified-events/2.0'?['mode','id','title','text','conditions','choices']:['miociv-unified-events/2.6','miociv-unified-events/2.7','miociv-unified-events/2.8','miociv-unified-events/2.9','miociv-unified-events/3.0','miociv-unified-events/3.1','miociv-unified-events/3.2','miociv-unified-events/3.3',this.schema].includes(raw.schema)?raw.schema==='miociv-unified-events/2.6'&&Object.hasOwn(e,'activationPolicy')?['mode','id','title','text','conditions','choices','delivery','activationPolicy']:['mode','id','title','text','conditions','choices','delivery','activation',...(raw.schema===this.schema&&Object.hasOwn(e,'conditionMode')?['conditionMode']:[]),...(raw.schema===this.schema&&Object.hasOwn(e,'triggerSource')?['triggerSource']:[]),...(raw.schema===this.schema&&Object.hasOwn(e,'foodDaysThreshold')?['foodDaysThreshold']:[])]:['mode','id','title','text','conditions','choices','delivery'])||typeof e.id!=='string'||!/^[-a-z0-9]{3,60}$/.test(e.id)||registrySeen.has(e.id)||base.has(e.id)||(restricted&&Object.hasOwn(restricted,e.id))||!this.text(e.title,100)||!this.text(e.text,2500))throw Error('ID o testo evento nuovo non valido: '+e.id);
    if(e.id!=='avvistamento-fauna'&&(e.title.includes('{{luogo}}')||e.text.includes('{{luogo}}')))throw Error('Variabile luogo disponibile solo nel contesto avvistamento fauna: '+e.id);
    if(Object.hasOwn(e,'triggerSource')&&(raw.schema!==this.schema||e.delivery!=='chronicle'||!['predator.sighting.safe','community.signal.food-shortage','community.signal.health-shortage','community.signal.morale-fragile'].includes(e.triggerSource)))throw Error('Sorgente di attivazione non supportata: '+e.id);
    if(e.triggerSource&&raw.events.some(x=>x!==e&&x.mode==='registry'&&x.triggerSource===e.triggerSource))throw Error('Sorgente contestuale già associata a un altro evento: '+e.triggerSource);
    if(Object.hasOwn(e,'foodDaysThreshold')&&(e.triggerSource!=='community.signal.food-shortage'||typeof e.foodDaysThreshold!=='number'||!Number.isFinite(e.foodDaysThreshold)||e.foodDaysThreshold<0||e.foodDaysThreshold>365))
     throw Error('Soglia scorte in albe non valida: '+e.id);
    registrySeen.add(e.id);
    let activation=EventSchedule59.defaults();
    if(raw.schema==='miociv-unified-events/2.6'&&Object.hasOwn(e,'activationPolicy')){
     const p=e.activationPolicy;
     if(!p||!this.exact(p,['repeat','probability','intervalDays','maxOccurrences'])||!['once','repeat'].includes(p.repeat)||
       !Number.isInteger(p.probability)||p.probability<0||p.probability>100||!Number.isInteger(p.intervalDays)||
       p.intervalDays<0||p.intervalDays>7200||!(p.maxOccurrences===null&&p.repeat==='repeat'||
       Number.isInteger(p.maxOccurrences)&&p.maxOccurrences>=1&&p.maxOccurrences<=1000))
      throw Error('Politica Attivazioni v2.6 non valida: '+e.id);
     activation={mode:p.repeat,chance:p.probability,cooldownDays:p.intervalDays,maxOccurrences:p.maxOccurrences,cooldownFrom:'triggered'};
    }else if(['miociv-unified-events/2.6','miociv-unified-events/2.7','miociv-unified-events/2.8','miociv-unified-events/2.9','miociv-unified-events/3.0','miociv-unified-events/3.1','miociv-unified-events/3.2','miociv-unified-events/3.3',this.schema].includes(raw.schema)){
     if(!e.activation)throw Error('Programmazione mancante: '+e.id);
     activation=['miociv-unified-events/2.7','miociv-unified-events/2.8','miociv-unified-events/2.9','miociv-unified-events/3.0','miociv-unified-events/3.1','miociv-unified-events/3.2','miociv-unified-events/3.3',this.schema].includes(raw.schema)?e.activation:{...e.activation,cooldownFrom:'resolved'};
    }
    if(!EventSchedule59.valid(activation))throw Error('Programmazione evento non valida: '+e.id);
    const delivery=raw.schema==='miociv-unified-events/2.0'?'decision':e.delivery;
    if(!['decision','chronicle','discovery'].includes(delivery))throw Error('Tipologia evento programmabile non valida: '+e.id);
    if(!Array.isArray(e.conditions)||e.conditions.length<1||e.conditions.length>5||!Array.isArray(e.choices)||(delivery==='decision'&&(e.choices.length<1||e.choices.length>(e.id==='governo-riconoscimento'?80:e.id==='governo-fondazione'?40:e.id==='primo-patto'?8:e.id==='agri-piante-contese'?5:4)))||(['chronicle','discovery'].includes(delivery)&&e.choices.length!==0))throw Error('Condizioni/scelte del nuovo evento non valide: '+e.id);
    if(Object.hasOwn(e,'conditionMode')&&!['and','or'].includes(e.conditionMode))throw Error('Operatore condizioni non valido: '+e.id);
    const condSeen=new Set(),chSeen=new Set();
    for(const c of e.conditions){
     if(c?.op==='nutrition.debt'&&['miociv-unified-events/3.0','miociv-unified-events/3.1','miociv-unified-events/3.2','miociv-unified-events/3.3',this.schema].includes(raw.schema)){
      const key='nutrition.debt:'+c.target+':'+c.band+':'+c.compare;
      if(condSeen.has(key)||!UnifiedHealthContract513.validCondition(c))throw Error('Condizione nutrizionale non valida: '+e.id);
      condSeen.add(key);continue;
     }
     if(c?.op==='work.observed'&&['miociv-unified-events/3.1','miociv-unified-events/3.2','miociv-unified-events/3.3',this.schema].includes(raw.schema)){
      const key='work.observed:'+c.target+':'+c.metric+':'+c.activity+':'+c.compare;
      if(condSeen.has(key)||!UnifiedWorkContract514.validCondition(c))throw Error('Condizione lavoro non valida: '+e.id);
      condSeen.add(key);continue;
     }
     if(c?.op==='fauna.evidence'&&['miociv-unified-events/3.2','miociv-unified-events/3.3',this.schema].includes(raw.schema)){
      const key='fauna.evidence:'+c.target+':'+c.species+':'+c.metric+':'+c.compare;
      if(condSeen.has(key)||!UnifiedFaunaContract515.validCondition(c))throw Error('Indizio faunistico non valido: '+e.id);
      condSeen.add(key);continue;
     }
     if(c?.op==='species.match'&&raw.schema===this.schema){
      if(condSeen.has('species.match')||!EventSpeciesContract529.valid(c))throw Error('Criteri dinamici della specie non validi: '+e.id);
      condSeen.add('species.match');continue;
     }
     if(c?.op==='state.check'&&['miociv-unified-events/2.8','miociv-unified-events/2.9','miociv-unified-events/3.0','miociv-unified-events/3.1','miociv-unified-events/3.2','miociv-unified-events/3.3',this.schema].includes(raw.schema)){
      const key='state.check:'+c.param+':'+c.target+':'+c.compare+':'+(UnifiedConditionBridge511.spec(c.param)?.contextKey?c.context:'');
      if(condSeen.has(key)||!UnifiedConditionBridge511.valid(c))throw Error('Condizione non valida: '+e.id);
      condSeen.add(key);continue;
     }
     if(c?.op==='expedition.evidence'&&['miociv-unified-events/3.3',this.schema].includes(raw.schema)){const key='expedition.evidence:'+c.target+':'+c.metric+':'+c.chapter+':'+c.compare;if(condSeen.has(key)||!UnifiedExpeditionContract516.valid(c))throw Error('Condizione spedizione non valida: '+e.id);condSeen.add(key);continue;}
     if(c?.op==='settlement.evidence'&&raw.schema===this.schema){
      const key='settlement.evidence:'+c.target+':'+c.peer+':'+c.metric+':'+c.compare;
      if(condSeen.has(key)||!UnifiedSettlementContract517.valid(c))throw Error('Testimonianza territoriale non valida: '+e.id);
      condSeen.add(key);continue;
     }
     const bounds=({'day.gte':[1,7200],'day.lte':[1,7200],'population.gte':[0,100000],'population.lte':[0,100000],'morale.lte':[0,100],'morale.gte':[0,100],'stock.food.gte':[0,1000000],'stock.food.lte':[0,1000000],'stock.wood.gte':[0,1000000],'stock.wood.lte':[0,1000000],'stock.material.gte':[0,1000000],'stock.material.lte':[0,1000000],'stock.medicinal.gte':[0,1000000],'stock.medicinal.lte':[0,1000000]})[c?.op];
     if(!this.exact(c,['op','value'])||!bounds||condSeen.has(c.op)||typeof c.value!=='number'||!Number.isInteger(c.value)||c.value<bounds[0]||c.value>bounds[1])throw Error('Condizione non supportata: '+e.id);
     condSeen.add(c.op);
    }
    for(const c of e.choices){
     if(!this.exact(c,Object.hasOwn(c||{},'when')?['id','label','description','actions','when']:['id','label','description','actions'])||typeof c.id!=='string'||!/^[-a-z0-9]{2,60}$/.test(c.id)||chSeen.has(c.id)||!this.text(c.label,100)||!this.text(c.description,500)||!Array.isArray(c.actions)||c.actions.length>4)throw Error('Scelta nuovo evento non valida: '+e.id);
     chSeen.add(c.id);
     // Requisiti opzionali per mostrare una scelta: solo condizioni reali certificate.
     if(Object.hasOwn(c,'when')&&(!Array.isArray(c.when)||c.when.length<1||c.when.length>3||
       c.when.some(rule=>rule?.op!=='state.check'||!UnifiedConditionBridge511.valid(rule))||
       new Set(c.when.map(rule=>rule.param+':'+rule.target+':'+rule.context)).size!==c.when.length))
      throw Error('Requisiti della scelta non validi: '+e.id+' / '+c.id);
     if(c.actions.some(a=>a.op==='morale.delta')&&c.actions.some(a=>a.op==='social.morale'))throw Error('Non combinare morale globale e morale comunitario nella stessa scelta: '+e.id);
     for(const a of c.actions){
      // Differimento controllato: soltanto operazioni già certificate, nessun interprete parallelo.
      if(Object.hasOwn(a||{},'delayDays')){
       const op=a.op,stock=/^stock\.(food|wood|material|medicinal|forage)\.delta$/.test(op);
       const keys=Object.hasOwn(a,'target')?['op','value','target','delayDays']:['op','value','delayDays'];
       if(raw.schema!==this.schema||!this.exact(a,keys)||!Number.isInteger(a.delayDays)||a.delayDays<1||a.delayDays>720||
          !(op==='morale.delta'||stock)||
          !(op==='morale.delta'?Number.isInteger(a.value)&&a.value>=-5&&a.value<=5&&!Object.hasOwn(a,'target'):
            Number.isInteger(a.value)&&a.value!==0&&a.value>=-1000&&a.value<=1000&&
            (Object.hasOwn(a,'target')?ResourceEventDelta57.targetOk(a.target):op!=='stock.forage.delta')))
        throw Error('Effetto differito non valido (solo morale e scorte, 1–720 albe): '+e.id);
       continue;
      }


      if(a?.op==='agriculture.harvest.priority'){
       if(raw.schema!==this.schema||!this.exact(a,['op','mode'])||!['temporary','unchanged'].includes(a.mode))throw Error('Priorita mietitura non valida: '+e.id);
       continue;
      }
      if(a?.op==='agriculture.seeds.policy'){
       if(raw.schema!==this.schema||!this.exact(a,['op','mode'])||!['reserve','free'].includes(a.mode))throw Error('Politica sementi non valida: '+e.id);
       continue;
      }
      if(a?.op==='agriculture.care.policy'){
       if(raw.schema!==this.schema||!this.exact(a,['op','mode'])||!['regular','paused','declined'].includes(a.mode))throw Error('Politica di cure agricole non valida: '+e.id);
       continue;
      }
      if(a?.op==='agriculture.intervention.plan'){
       if(raw.schema!==this.schema||!this.exact(a,['op','mode'])||!['weeding','watering','mulching','loosening','observe'].includes(a.mode))throw Error('Intervento agricolo non valido: '+e.id);
       continue;
      }
      if(a?.op==='technology.experiment.unlock'){
       if(raw.schema!==this.schema||!this.exact(a,['op','technology'])||
          !['cucitura-pelli','prime-abitazioni','ripari-durevoli','depositi-dedicati','semina-intenzionale'].includes(a.technology))
        throw Error('Sblocco sperimentazione non valido: '+e.id);
       continue;
      }
      if(a?.op==='technology.progress.gain'){
       if(raw.schema!==this.schema||!this.exact(a,['op','technology','value'])||
          !['cucitura-pelli','prime-abitazioni','ripari-durevoli','depositi-dedicati','semina-intenzionale'].includes(a.technology)||
          !Number.isInteger(a.value)||a.value<1||a.value>2)
        throw Error('Progresso tecnologico non valido: '+e.id);
       continue;
      }
      if(a?.op==='technology.cucitura.experience'){
       if(raw.schema!==this.schema||!this.exact(a,['op','kind','value'])||
          !['evidence','craftPractice'].includes(a.kind)||!Number.isInteger(a.value)||
          a.value<1||a.value>2)throw Error('Esperienza Cucitura non valida: '+e.id);
       continue;
      }
      if(a?.op==='species.knowledge.gain'){
       if(raw.schema!==this.schema||!e.conditions.some(c=>c.op==='species.match')||!SpeciesKnowledgeContract13.valid(a))throw Error('Conoscenza specie senza condizione coerente: '+e.id);
       continue;
      }
      if(a?.op==='breeding.unlock'){
       if(raw.schema!==this.schema||!e.conditions.some(c=>c.op==='species.match')||!EventSpeciesContract529.validAction(a))throw Error('Sblocco specifico allevamento senza specie associata: '+e.id);
       continue;
      }
      if(UnifiedSocialContract512.supported(a?.op)){
       if(!['miociv-unified-events/2.9','miociv-unified-events/3.0','miociv-unified-events/3.1','miociv-unified-events/3.2','miociv-unified-events/3.3',this.schema].includes(raw.schema)||!UnifiedSocialContract512.valid(a))throw Error('Conseguenza sociale non valida: '+e.id);
       continue;
      }
      if(UnifiedHealthContract513.supports(a?.op)){
       if(!['miociv-unified-events/3.0','miociv-unified-events/3.1','miociv-unified-events/3.2','miociv-unified-events/3.3',this.schema].includes(raw.schema)||!UnifiedHealthContract513.validAction(a))throw Error('Conseguenza sanitaria non valida: '+e.id);
       continue;
      }
      if(UnifiedWorkContract514.supports(a?.op)){
       if(!['miociv-unified-events/3.1','miociv-unified-events/3.2','miociv-unified-events/3.3',this.schema].includes(raw.schema)||!UnifiedWorkContract514.validAction(a))throw Error('Conseguenza sul lavoro non valida: '+e.id);
       continue;
      }
      if(UnifiedFaunaContract515.supports(a?.op)){
       if(!['miociv-unified-events/3.2','miociv-unified-events/3.3',this.schema].includes(raw.schema)||!UnifiedFaunaContract515.validAction(a))throw Error('Direttiva fauna non valida: '+e.id);
       continue;
      }
      const stock=/^stock\.(food|wood|material|medicinal|forage)\.delta$/.test(a?.op);
      const targeted=stock&&Object.hasOwn(a,'target'),demo=a?.op==='population.delta';
      const valid=a?.op==='morale.delta'?Number.isInteger(a.value)&&a.value>=-5&&a.value<=5:
       a?.op==='chronicle.add'?this.text(a.value,180):
       demo?['miociv-unified-events/2.5','miociv-unified-events/2.6','miociv-unified-events/2.7','miociv-unified-events/2.8','miociv-unified-events/2.9','miociv-unified-events/3.0','miociv-unified-events/3.1','miociv-unified-events/3.2','miociv-unified-events/3.3',this.schema].includes(raw.schema)&&DemographicEventDelta58.valid(a):
       stock&&['miociv-unified-events/2.3','miociv-unified-events/2.4','miociv-unified-events/2.5','miociv-unified-events/2.6','miociv-unified-events/2.7','miociv-unified-events/2.8','miociv-unified-events/2.9','miociv-unified-events/3.0','miociv-unified-events/3.1','miociv-unified-events/3.2','miociv-unified-events/3.3',this.schema].includes(raw.schema)?
        Number.isInteger(a.value)&&a.value!==0&&a.value>=-1000&&a.value<=1000&&
        (a.op!=='stock.forage.delta'||(raw.schema===this.schema&&targeted&&a.target!=='global'))&&
        (!targeted||(['miociv-unified-events/2.4','miociv-unified-events/2.5','miociv-unified-events/2.6','miociv-unified-events/2.7','miociv-unified-events/2.8','miociv-unified-events/2.9','miociv-unified-events/3.0','miociv-unified-events/3.1','miociv-unified-events/3.2','miociv-unified-events/3.3',this.schema].includes(raw.schema)&&ResourceEventDelta57.targetOk(a.target))):false;
      if(!this.exact(a,demo?['op','value','target','sex','band']:targeted?['op','value','target']:['op','value'])||!valid)
       throw Error('Azione del registro non consentita: '+e.id);
     }
    }
    const selector=e.conditions.find(c=>c.op==='species.match');
    if(selector&&selector.species!=='any'&&!EventSpeciesContract529.compatible(e,selector.species))throw Error('Via di allevamento non compatibile con la specie: '+e.id);
    const entry=this.clone(e);delete entry.activationPolicy;custom.push({...entry,delivery,activation:this.clone(activation)});
   }else throw Error('Modalità evento non ammessa: '+e.id);
  }
  // Catene causali esplicite: i cicli di prerequisiti tra eventi nuovi
  // non possono attivarsi spontaneamente e devono essere respinti all'import.
  const customIds=new Set(custom.map(e=>e.id));
  const linkedPrerequisite=c=>c.op==='state.check'&&c.param==='civ.evento_completato'&&
    (c.compare==='eq'&&c.value===true||c.compare==='ne'&&c.value===false);
  const dependencies=new Map(custom.map(e=>[e.id,e.conditions.filter(linkedPrerequisite)
    .map(c=>c.context.split('#')[0]).filter(id=>customIds.has(id))]));
  const finished=new Set(),walking=new Set();
  function visitDependency(id){
   if(walking.has(id))throw Error('Collegamenti fra eventi ciclici senza ingresso: '+id);
   if(finished.has(id))return;
   walking.add(id);
   for(const dependency of dependencies.get(id)||[])visitDependency(dependency);
   walking.delete(id);finished.add(id);
  }
  for(const id of customIds)visitDependency(id);
  // La rimozione editoriale elimina soltanto il binding; l'engine originale rimane invariato.
  if(custom.length>95)throw Error('Troppi eventi nuovi nel catalogo.');
  return {schema:this.schema,version:raw.version,events:[...reference.flatMap(x=>{const found=natives.find(y=>y.id===x.id);return found?[found]:['origin','tutorial'].includes(x.kind)?[this.clone(x)]:[];}),...authorized.flatMap(x=>{const found=natives.find(y=>y.id===x.id);return found?[found]:[]}),...custom]};
 },
 asNative(c){return {schema:'miociv-unified-events/1.1',version:'4.4',name:'Catalogo unificato',sourceGameVersion:'1.61',events:c.events.filter(e=>e.mode==='native-presentation')};},
 asRegistry(c){return {schema:'miociv-event-lab/0.2',mode:'registry-ready',drafts:c.events.filter(e=>e.mode==='registry').map(({mode,...e})=>this.clone(e))};}
};
 const $=id=>document.getElementById(id),copy=x=>JSON.parse(JSON.stringify(x));
 const embeddedNode=$('atlasEmbeddedProjectData');
 const embeddedProject=embeddedNode?JSON.parse(embeddedNode.textContent):null;
 const base=embeddedProject?embeddedProject.catalog:JSON.parse($('unifiedCatalogData').textContent);
 const baseline=[];
 const key=embeddedProject?'miociv-atlante-progetto-'+embeddedProject.id:'miociv-atlante-studio-v2-pulito',previousKey='miociv-atlante-catalogo-v528';
 const reserved=Object.fromEntries(AtlasEditor.nativeSlotIds().map(id=>[id,true]));
 const validate=p=>UnifiedCatalogRules44.clean(Array.isArray(p?.events)?{...p,events:p.events.filter(e=>e.mode!=='native-presentation')}:p,[],{},[]);
 let catalog=validate(base),chosen=catalog.events[0]?.id??null,phase='travel';
 const msg=text=>$('catalog44Message').textContent=text;
 const eNode=(tag,value)=>{const e=document.createElement(tag);if(value!==undefined)e.textContent=value;return e;};
 function commit(change){
  const old=copy(catalog);
  try{change();catalog=validate(catalog);localStorage.setItem(key,JSON.stringify(catalog));display();window.AtlasBridge519?.onCatalogChanged();msg('Modifica validata e salvata. Esporta un solo JSON per il gioco.');}
  catch(err){catalog=old;display();msg('Modifica rifiutata: '+err.message);}
 }
 function field(root,title,value,cb,type='text'){
  const label=eNode('label',title),i=eNode(type==='multiline'?'textarea':'input');
  if(i.tagName==='INPUT')i.type=type==='number'?'number':'text';
  i.value=String(value);label.append(i);root.append(label);
  i.onchange=()=>commit(()=>cb(type==='number'?Number(i.value):i.value));
 }
 function picker(root,title,options,value,onchange){
  const label=eNode('label',title),sel=eNode('select');
  options.forEach(([k,v])=>{const opt=eNode('option',v);opt.value=k;opt.selected=k===value;sel.append(opt)});
  sel.onchange=()=>commit(()=>onchange(sel.value));label.append(sel);root.append(label);
 }
 function button(root,title,callback){
  const b=eNode('button',title);b.type='button';b.onclick=callback;root.append(b);
 }
 function display(){
  const list=$('catalog44List'),ed=$('catalog44Editor');list.replaceChildren();ed.replaceChildren();
  const sel=$('catalog44NativeSelect');sel.replaceChildren();
  const candidates=NativeContracts53.templates().filter(x=>!catalog.events.some(y=>y.id===x.id));
  for(const e of candidates){const opt=eNode('option',e.id);opt.value=e.id;sel.append(opt);}
  $('catalog44ConnectNative').disabled=!candidates.length;
  // Registro condiviso: la UI usa esattamente le operazioni dichiarate per il Gioco.
  // La validazione degli argomenti resta affidata a UnifiedCatalogRules44.clean.
  const universal=JSON.parse(document.getElementById('universalRegistryData').textContent);
  if(universal.schema!=='miociv-universal-registry/0.1'||universal.operations.length!==24)
   throw Error('Registro operazioni non coerente col Gioco');
  const actionOptions56=[...universal.operations.map(op=>[op.id,op.label+' · '+op.area]),['technology.cucitura.experience','Esperienza Cucitura delle pelli · Conoscenze']];
  const conditionOptions55=[['day.gte','Alba almeno'],['day.lte','Alba al massimo'],['population.gte','Popolazione almeno'],['population.lte','Popolazione al massimo'],['morale.gte','Morale almeno'],['morale.lte','Morale al massimo'],['stock.food.gte','Cibo in scorta almeno'],['stock.food.lte','Cibo in scorta al massimo'],['stock.wood.gte','Legname in scorta almeno'],['stock.wood.lte','Legname in scorta al massimo'],['stock.material.gte','Materiali in scorta almeno'],['stock.material.lte','Materiali in scorta al massimo'],['stock.medicinal.gte','Medicinali in scorta almeno'],['stock.medicinal.lte','Medicinali in scorta al massimo']];
  const conditionDefault55=op=>op.startsWith('day.')?10:op.startsWith('population.')?20:op.startsWith('morale.')?60:op.startsWith('stock.food.')?100:op.startsWith('stock.wood.')?10:op.startsWith('stock.material.')?10:0;
  const groups=[['social','Decisioni sociali'],['predator','Incontri con predatori'],['expedition','Eventi di spedizione'],['signal','Avvisi e segnali'],['chronicle','Cronache']];
  const query=String($('catalog44Search').value||'').trim().toLocaleLowerCase('it');
  const filter=$('catalog44KindFilter').value||'all';
  const visible=e=>(filter==='all'||(filter==='native'?e.mode==='native-presentation':e.mode==='registry'))&&
   (!query||[e.id,e.title,e.text,...(e.choices||[]).map(ch=>ch.label)].join(' ').toLocaleLowerCase('it').includes(query));
  const shown=catalog.events.filter(visible);
  $('catalog44Count').textContent=shown.length+' / '+catalog.events.length+' eventi · '+catalog.events.filter(e=>e.mode==='native-presentation').length+' nativi collegati';
  function item(e){
   const b=eNode('button',e.title==='{{originale}}'?(e.runtime||e.id):e.title);
   b.type='button';b.title=e.id;b.setAttribute('aria-current',e.id===chosen?'true':'false');
   b.onclick=()=>{chosen=e.id;display();window.AtlasBridge519?.onCatalogChanged()};list.append(b);
  }
  for(const [kind,name] of groups){
   const group=shown.filter(e=>e.mode==='native-presentation'&&e.kind===kind);
   if(!group.length)continue;list.append(eNode('h4',name+' · '+group.length));group.forEach(item);
  }
  const custom=shown.filter(e=>e.mode==='registry');
  if(custom.length){list.append(eNode('h4','Eventi nuovi · '+custom.length));custom.forEach(item);}
  if(!shown.length)list.append(eNode('p','Nessun evento trovato: modifica i filtri.'));
  const event=catalog.events.find(x=>x.id===chosen);
  if(!event){if(!catalog.events.length){chosen=null;$('catalog44Selection').textContent='Catalogo vuoto';ed.append(eNode('p','Crea il primo evento nello Studio.'));return;}chosen=catalog.events[0].id;display();return;}
  $('catalog44Selection').textContent=(event.title==='{{originale}}'?(event.runtime||event.id):event.title)+(event.mode==='native-presentation'?' · Testi nativi protetti':' · Evento programmabile');
  ed.append(eNode('h3',event.title==='{{originale}}'?(event.runtime||event.id):event.title));
  ed.append(eNode('p',event.id+' · '+(event.mode==='native-presentation'?'Contratto nativo protetto: puoi cambiare la narrazione, non gli effetti':'Evento programmabile: usa solo condizioni e operazioni consentite dal motore.')));
  if(event.mode==='native-presentation')ed.append(eNode('p','Usa {{originale}} per conservare dettagli generati dalla partita; scegli un testo diverso solo quando non nasconde informazioni essenziali.'));
  field(ed,'Titolo',event.title,v=>{event.title=v});
  field(ed,'Narrazione',event.text,v=>{event.text=v},'multiline');
  if(event.mode==='native-presentation'){
   if(event.id==='prima-voce'||event.id==='criteri-guide'){
    // Un solo contratto: entrambe le schede editano sempre la matrice di prima-voce.
    const matrixEvent=catalog.events.find(x=>x.id==='prima-voce');
    if(!matrixEvent)throw Error('Contratto prima-voce mancante');
    if(event.id==='criteri-guide')ed.append(eNode('p','Matrice condivisa con La Prima Voce: le modifiche sono salvate esclusivamente su prima-voce e usate dal SocialEngine.'));
    ed.append(eNode('h4','Fondazione · influenza dell’istituzione'));
    ed.append(eNode('p','Punteggi autorità applicati una sola volta dal motore SocialEngine quando la comunità fonda la forma di governo. Intervallo -9…+9.'));
    const defaults={chief:-3,council:1,assembly:2,guides:3};
    const conf=matrixEvent.foundation?.authorityPoints||defaults;
    for(const [id,label] of [['chief','Capo'],['council','Consiglio'],['assembly','Assemblea'],['guides','Guide temporanee']])field(ed,'Autorità · '+label,conf[id],v=>{matrixEvent.foundation??={authorityPoints:{...defaults}};matrixEvent.foundation.authorityPoints[id]=v;},'number');
    ed.append(eNode('h4','Criteri di scelta della guida'));
    ed.append(eNode('p','Configura gli effetti delle singole opzioni. La fondazione rimane gestita da SocialEngine; valori vuoti conservano i parametri originali.'));
    const criterionDefaults={"chief":{"forza":{"force":-1},"saggezza":{"force":1},"generosita":{"individualism":1},"abilita":{}},"council":{"memoria":{"tradition":-1},"capacita":{},"fiducia":{"individualism":1},"incarichi":{"authority":1}},"assembly":{"parola":{"authority":1},"accordo":{"force":1},"coinvolti":{"individualism":-1},"portavoce":{"tradition":1}},"guides":{"esperienza":{},"coraggio":{"force":-1},"fiducia":{"individualism":1},"rotazione":{"authority":1,"tradition":1}}};
    const axes=['authority','force','individualism','openness','tradition'];
    const learningChoices={"chief":["abilita"],"council":["capacita"],"assembly":[],"guides":["esperienza"]};
    for(const [institution,choices] of Object.entries(criterionDefaults))for(const [choice,baseDeltas] of Object.entries(choices)){
     ed.append(eNode('h4',institution+' · '+choice));
     const read=()=>matrixEvent.foundation?.criteria?.[institution]?.[choice];
     const ensure=()=>{matrixEvent.foundation??={authorityPoints:{...defaults}};matrixEvent.foundation.criteria??={};matrixEvent.foundation.criteria[institution]??={};matrixEvent.foundation.criteria[institution][choice]??={deltas:{...baseDeltas},learningFactor:learningChoices[institution].includes(choice)?1.02:1};return matrixEvent.foundation.criteria[institution][choice];};
     for(const axis of axes){
      field(ed,institution+' · '+choice+' · '+axis,read()?.deltas?.[axis]??baseDeltas[axis]??0,v=>{ensure().deltas[axis]=v;},'number');
     }
     field(ed,institution+' · '+choice+' · learningFactor',read()?.learningFactor??(learningChoices[institution].includes(choice)?1.02:1),v=>{ensure().learningFactor=v;},'number');
    }
   }
   if(event.id==='primo-patto'){
    ed.append(eNode('h4','Consuetudini fondative · diritto alimentare'));
    ed.append(eNode('p','Ogni scelta alimentare fonda un diritto persistente. Scegli una delle quattro regole già eseguite da FoodDistributionEngine; non vengono aggiunti effetti o alimenti. Le altre scelte del Patto rimangono native.'));
    const defaults={scorte_comuni:'pari',sostegno_giovani:'giovani',sostegno_adulti:'adulti',sostegno_fragili:'fragili'};
    const names={scorte_comuni:'Provviste comuni',sostegno_giovani:'Sostegno ai giovani',sostegno_adulti:'Sostegno agli adulti',sostegno_fragili:'Protezione dei fragili'};
    picker(ed,'Tutela locale · priorità di caccia',[['0','0 · Vietata'],['1','1 · Massima'],['2','2 · Alta'],['3','3 · Media'],['4','4 · Minima']],String(event.tutelaPriority??0),v=>{event.tutelaPriority=Number(v)});
    for(const [id,original] of Object.entries(defaults)){
     picker(ed,names[id],[['pari','Stessa percentuale di fabbisogno per tutti'],['giovani','Prima i giovani fino a 15 anni'],['adulti','Prima gli adulti dai 16 ai 59 anni'],['fragili','Prima piccoli e anziani (60+)']],event.customRules?.[id]??original,v=>{
      event.customRules??={};event.customRules[id]=v;
     });
    }
   }
   const socialStartDays={"memoria-scorte":3,"prima-voce":12,"oltre-visibile":100,"primo-patto":180,"primo-boccone":240,"uno-molti":720,"confini":1800,"via-forza":2880,"peso-riforma":3150};
   if(Object.hasOwn(socialStartDays,event.id)){
    ed.append(eNode('h4','Attivazione temporale nativa'));
    ed.append(eNode('p','Prima alba ammessa (1–3600). Restano obbligatori gli altri prerequisiti nativi, inclusi precedenti, esperienze e intervalli tra decisioni. Non forza mai eventi senza contesto.'));
    field(ed,'Prima alba evento',event.nativeStartDay??socialStartDays[event.id],value=>{event.nativeStartDay=value},'number');
   }
   if(event.id==='peso-scelta'){
    ed.append(eNode('h4','Rilevanza dei precedenti realmente esistenti'));
    ed.append(eNode('p','Modifica la priorità di presentazione senza creare precedenti nuovi. Ogni correzione va da -5 a +5; default 0. I fatti registrati dal motore restano obbligatori.'));
    const kinds=[['razioni','Diritto alimentare'],['garanzia','Garanzia comune'],['cacciatori','Precedenza cacciatori'],['accesso_lavoro','Permessi lavoro'],['scorte','Politiche riserve'],['tutela','Tutela animale']];
    for(const [id,label] of kinds)field(ed,'Rilevanza · '+label,event.traditionWeights?.[id]??0,v=>{event.traditionWeights??={razioni:0,garanzia:0,cacciatori:0,accesso_lavoro:0,scorte:0,tutela:0};event.traditionWeights[id]=v},'number');
   }
   if(event.id==='primo-boccone'){
    ed.append(eNode('h4','Primo Boccone · diritto alimentare effettivo'));
    ed.append(eNode('p','Le scelte conservano ID e ordine; ognuna può applicare una delle quattro regole del FoodDistributionEngine. Il gioco mostra la regola effettiva prima della decisione.'));
    const defaults={pari:'pari',giovani:'giovani',adulti:'adulti',fragili:'fragili'};
    const options=[['pari','Condivisione proporzionale'],['giovani','Priorità giovani'],['adulti','Priorità adulti'],['fragili','Priorità piccoli e anziani']];
    for(const id of Object.keys(defaults))picker(ed,'Scelta '+id+' · applica regola',options,event.foodChoiceRules?.[id]??defaults[id],v=>{event.foodChoiceRules??={...defaults};event.foodChoiceRules[id]=v});
   }
   if(event.id==='uno-molti'){
    ed.append(eNode('h4','Garanzia alimentare collettiva'));
    ed.append(eNode('p','Percentuale massima del fabbisogno per coorte per la scelta comune (0–100). Preleva solo cibo realmente disponibile, tramite FoodDistributionEngine. Default 35%.'));
    field(ed,'Garanzia comune · %',event.collectiveGuaranteePercent??35,v=>{event.collectiveGuaranteePercent=v},'number');
   }
   if(event.id==='memoria-scorte'){
    ed.append(eNode('h4','Obiettivi delle riserve alimentari'));
    ed.append(eNode('p','Limite obiettivo in albe di fabbisogno per ciascuna politica, applicato da StockEngine senza produrre nuove provviste (1–90).'));
    const defaults={stagionale:15,inverno:45,emergenza:30};
    for(const id of Object.keys(defaults))field(ed,'Riserva '+id+' · albe',event.reserveDays?.[id]??defaults[id],v=>{event.reserveDays??={...defaults};event.reserveDays[id]=v},'number');
   }
   const nativeThresholdSpecs={'prede-non-trovate':['Caccia · battute infruttuose',4],'morale-fragile':['Morale · limite avviso',43],'spedizione-richiede-attenzione':['Scorte spedizione · copertura %',85],'avvicinarsi-dell-inverno-v1-42':['Inverno · anticipo avviso (albe)',21],'la-fame-si-avvicina':['Fame · autonomia massima (albe)',3],'condizioni-avverse':['Condizioni · progresso pericoli',3],'tracce-nel-territorio':['Tracce · progresso fauna',4],'materiali-superficiali-osservati':['Materiali · progresso osservazioni',4]};
   if(nativeThresholdSpecs[event.id]){const [name,base]=nativeThresholdSpecs[event.id];ed.append(eNode('h4','Parametro del motore nativo'));field(ed,name,event.nativeThreshold??base,v=>{event.nativeThreshold=v},'number');}
   if(event.kind==='expedition'){
    ed.append(eNode('h4','Decisioni della spedizione · ritardo aggiuntivo'));
    ed.append(eNode('p','Aggiunge da 0 a 5 albe di ritardo alla risoluzione di questo evento, oltre agli effetti nativi delle scelte. 0 conserva le regole storiche. Non trasferisce conoscenze in anticipo.'));
    field(ed,'Spedizione · albe aggiuntive',event.expeditionExtraDelay??0,v=>{event.expeditionExtraDelay=v},'number');
   }
   if(event.kind==='predator'){
    ed.append(eNode('h4','Incontro con predatore · intensità dei rischi'));
    ed.append(eNode('p','Modifica soltanto le probabilità native di ferita e morte relative alle scelte di questo incontro, mantenendo le penalità lavorative e la logica del PredatorIncidentEngine. 100% = comportamento storico.'));
    field(ed,'Predatore · rischio ferite e morte (%)',event.predatorRiskPercent??100,v=>{event.predatorRiskPercent=v},'number');
   }
   const socialPoints={'uno-molti':[['comune',2],['autonomia',-2],['reciprocita',0],['aperto',0]],'via-forza':[['determinazione',-2],['mediazione',2],['misura',0],['aperto',0]],'confini':[['apertura',2],['prudenza',0],['chiusura',-2],['aperto',0]]};
   if(socialPoints[event.id]){
    ed.append(eNode('h4','Punteggi delle scelte sociali'));
    ed.append(eNode('p','Intervallo ammesso: da -3 a +3; applicazione esclusiva nel SocialEngine.'));
    const defaults=Object.fromEntries(socialPoints[event.id]);
    for(const [key,base] of socialPoints[event.id])field(ed,'Scelta '+key+' · punti',event.philosophyPoints?.[key]??base,v=>{event.philosophyPoints??={...defaults};event.philosophyPoints[key]=v},'number');
   }
   if(event.id==='campo-abbandonato'){
    ed.append(eNode('h4','Ritorno al campo · sopravvivenza del viaggio'));
    ed.append(eNode('p','Quota minima di superstiti (0–100%) in caso di scarsità totale durante il ricongiungimento. Il cibo e la rotta restano gestiti dal motore originale. Valore storico: 35%.'));
    field(ed,'Ritorno · sopravvivenza minima (%)',event.returnSurvival?.minimumPercent??35,v=>{event.returnSurvival={minimumPercent:v}},'number');
   }
   if(event.id==='peso-riforma'){
    ed.append(eNode('h4','Riforme · precedenza alimentare dei cacciatori'));
    ed.append(eNode('p','Quando il precedente è la precedenza dei cacciatori effettivamente assegnati, una quota comune positiva (1–100%) la sostituisce; 0 la abolisce e ripristina il diritto alimentare generale. Non cambiano incarichi o abitanti.'));
    for(const key of ['adapt','reform'])field(ed,key==='adapt'?'Adattare · prima quota comune (%)':'Riformare · prima quota comune (%)',event.hunterReform?.[key]??(key==='adapt'?15:0),v=>{event.hunterReform??={adapt:15,reform:0};event.hunterReform[key]=v},'number');
    ed.append(eNode('h4','Riforme · scorte'));
    ed.append(eNode('p','Politiche già note a StockEngine: Adattare interviene solo nel campo del precedente, Riformare sulla regola generale. Nessun cibo viene creato.'));
    for(const key of ['adapt','reform']){const l=ed.appendChild(eNode('label',key==='adapt'?'Adattare · scorte locali':'Riformare · scorte generali'));const sel=document.createElement('select');for(const [value,name] of [['libero','Consumo libero'],['stagionale','Riserva stagionale'],['inverno','Riserva invernale'],['emergenza','Riserva emergenza']]){const o=document.createElement('option');o.value=value;o.textContent=name;sel.append(o)}sel.value=event.stockReform?.[key]??'libero';sel.addEventListener('change',()=>{event.stockReform??={adapt:'libero',reform:'libero'};event.stockReform[key]=sel.value});l.append(sel);}
    ed.append(eNode('h4','Riforme · tutela locale'));
    ed.append(eNode('p','Soltanto la specie e la regione del patto originario: ereditare rimuove la priorità locale.'));
    for(const key of ['adapt','reform']){const l=ed.appendChild(eNode('label',key==='adapt'?'Adattare · priorità tutela':'Riformare · priorità tutela'));const sel=document.createElement('select');for(const [value,name] of [['inherit','Eredita generale'],['0','0 · Vietata'],['1','1'],['2','2'],['3','3'],['4','4 · Bassa']]){const o=document.createElement('option');o.value=value;o.textContent=name;sel.append(o)}sel.value=String(event.protectionReform?.[key]??(key==='adapt'?4:'inherit'));sel.addEventListener('change',()=>{event.protectionReform??={adapt:4,reform:null};event.protectionReform[key]=sel.value==='inherit'?null:Number(sel.value)});l.append(sel);}
        ed.append(eNode('h4','Riforme · garanzia alimentare comune'));
    ed.append(eNode('p','Percentuale intera (0–100%) del fabbisogno di ogni fascia, applicata solo se il precedente è una garanzia già vigente. Il cibo non viene creato: FoodDistributionEngine usa le scorte realmente disponibili.'));
    for(const key of ['adapt','reform'])field(ed,key==='adapt'?'Adattare · garanzia (%)':'Riformare · garanzia (%)',event.guaranteeReform?.[key]??(key==='adapt'?15:0),v=>{event.guaranteeReform??={adapt:15,reform:0};event.guaranteeReform[key]=v},'number');
    ed.append(eNode('h4','Riforme alimentari · diritto alle razioni'));
    ed.append(eNode('p','Si applicano soltanto quando il precedente discusso è il diritto alle razioni. Le quantità di cibo restano invariate.'));
    const rules=[['pari','Stessa quota del fabbisogno'],['giovani','Precedenza ai giovani'],['adulti','Precedenza agli adulti'],['fragili','Precedenza a piccoli e anziani']];
    for(const key of ['adapt','reform'])picker(ed,key==='adapt'?'Adattare · diritto alle razioni':'Riformare · diritto alle razioni',rules,event.rationReform?.[key]??(key==='adapt'?'fragili':'giovani'),v=>{event.rationReform??={adapt:'fragili',reform:'giovani'};event.rationReform[key]=v;});
    ed.append(eNode('h4','Consuetudini lavorative · Il Peso delle Tradizioni'));
    ed.append(eNode('p','Le regole agiscono sull’attività già scelta dal contesto storico: non cambiano direttive, non sbloccano attività e non assegnano persone. I quattro permessi sono quelli nativi di WorkCustom.'));
    const modes=[['tutti','Tutte le persone idonee'],['maschi','Solo maschi'],['femmine','Solo femmine'],['nessuno','Nessuna persona']];
    for(const key of ['adapt','reform']){
     picker(ed,key==='adapt'?'Adattare · permesso lavorativo':'Riformare · permesso lavorativo',modes,event.workReform?.[key]??'tutti',v=>{event.workReform??={adapt:'tutti',reform:'tutti'};event.workReform[key]=v;});
    }
    ed.append(eNode('p','Anteprima: il permesso si applica soltanto all’attività oggetto della decisione storica. Una regola già vigente non produce un secondo cambiamento.'));
   }
   ed.append(eNode('p','Motore: '+event.activation.engine+' · risoluzione: '+(event.resolution.engine||'nessuna')+'. I collegamenti non sono modificabili.'));
   for(const ch of event.choices){
    ed.append(eNode('h4','Scelta · '+ch.id));
    field(ed,'Etichetta',ch.label,v=>{ch.label=v});
    field(ed,'Descrizione',ch.description,v=>{ch.description=v},'multiline');
   }
   if(event.kind==='expedition'){
    ed.append(eNode('h4','Variante di spedizione'));
    picker(ed,'Anteprima fase',[['travel','Viaggio'],['search','Ricerca'],['return','Ritorno']],phase,v=>{phase=v});
    const variant=event.variants.find(v=>v.when.phase===phase);
    if(variant)for(const ch of variant.choices){
     ed.append(eNode('p','Variante scelta '+ch.id));
     field(ed,'Titolo fase',ch.label,v=>{ch.label=v});
     field(ed,'Descrizione fase',ch.description,v=>{ch.description=v},'multiline');
    }
    const alt=event.choices.map(c=>{const v=variant?.choices.find(x=>x.id===c.id);return (v||c).label}).join(' / ');
    ed.append(eNode('p','Anteprima '+phase+': '+alt));
   }
  }else{
   ed.append(eNode('h4','1 · Tipologia e narrazione'));
   ed.append(eNode('p',event.delivery==='chronicle'?'Cronaca automatica: appare una volta quando tutte le condizioni sono vere, senza interrompere il tempo.':'Decisione programmabile: il giocatore sceglie e il motore interpreta solo effetti autorizzati.'));
   ed.append(eNode('h4','2 · Frequenza e probabilità'));
   picker(ed,'Frequenza',[['once','Una sola volta'],['repeat','Ripetibile']],event.activation.mode,v=>{
    event.activation.mode=v;event.activation.maxOccurrences=v==='once'?1:(event.activation.maxOccurrences===1?3:event.activation.maxOccurrences);
   });
   field(ed,'Probabilità per alba ammissibile (0–100%)',event.activation.chance,v=>{event.activation.chance=v},'number');
   if(event.activation.mode==='repeat'){
    field(ed,'Intervallo minimo in albe (0 = alba successiva)',event.activation.cooldownDays,v=>{event.activation.cooldownDays=v},'number');
    picker(ed,'Numero di occorrenze',[['unlimited','Senza limite'],['limited','Con un massimo']],event.activation.maxOccurrences===null?'unlimited':'limited',v=>{event.activation.maxOccurrences=v==='unlimited'?null:3});
    if(event.activation.maxOccurrences!==null)field(ed,'Numero massimo di occorrenze (1–1000)',event.activation.maxOccurrences,v=>{event.activation.maxOccurrences=v},'number');
    picker(ed,'Conta l’intervallo a partire da',[['resolved','Risoluzione della scelta'],['triggered','Attivazione dell’evento']],event.activation.cooldownFrom,v=>{event.activation.cooldownFrom=v});
   }
   ed.append(eNode('p','0% non genera eventi; 100% attiva quando condizioni e frequenza lo permettono. Il sorteggio è deterministico per evento e alba: ricaricare la pagina non cambia l’esito. Le decisioni pendenti bloccano nuove attivazioni; nessuna seconda occorrenza nella stessa alba.'));
   ed.append(eNode('h4','3 · Condizioni di attivazione'));
   const params=Object.entries(UnifiedConditionBridge511.specs).map(([k,s])=>[k,s.group+' · '+s.label]).sort((a,b)=>a[1].localeCompare(b[1],'it'));
   for(const c of event.conditions){
    picker(ed,'Tipo',[...conditionOptions55,['state.check','Parametro reale del Gioco'],['nutrition.debt','Debito alimentare per fascia d’età'],['work.observed','Lavoro registrato nell’ultima alba'],['fauna.evidence','Indizio documentato di fauna / predatori'],['expedition.evidence','Spedizioni documentate'],['settlement.evidence','Insediamenti, migrazioni e collegamenti'],['species.match','Specie dinamica · convivenza e conoscenza']],c.op,v=>{for(const k of Object.keys(c))delete c[k];Object.assign(c,v==='state.check'?UnifiedConditionBridge511.default():v==='nutrition.debt'?UnifiedHealthContract513.defaultCondition():v==='work.observed'?UnifiedWorkContract514.defaultCondition():v==='fauna.evidence'?UnifiedFaunaContract515.defaultCondition():v==='species.match'?EventSpeciesContract529.defaultCondition():v==='expedition.evidence'?UnifiedExpeditionContract516.defaultCondition():v==='settlement.evidence'?UnifiedSettlementContract517.defaultCondition():{op:v,value:conditionDefault55(v)});});
    if(c.op==='state.check'){
     const s=UnifiedConditionBridge511.spec(c.param);
     picker(ed,'Parametro',params,c.param,v=>Object.assign(c,UnifiedConditionBridge511.default(v)));
     const captions={eq:'Uguale',ne:'Diverso',gt:'Maggiore',gte:'Almeno',lt:'Minore',lte:'Al massimo',contains:'Contiene',not_contains:'Non contiene'};
     picker(ed,'Confronto',UnifiedConditionBridge511.operators(s).map(x=>[x,captions[x]]),c.compare,v=>{c.compare=v});
     if(s.scope==='regional')picker(ed,'Insediamento',[['main','Insediamento più popoloso'],...Array.from({length:10},(_,i)=>['r'+(i+1),'Regione '+(i+1)+' (abitata)'])],c.target,v=>{c.target=v});
     if(s.type==='number')field(ed,'Valore',c.value,v=>{c.value=v},'number');
     else if(s.type==='boolean')picker(ed,'Valore',[['true','Sì'],['false','No']],String(c.value),v=>{c.value=v==='true'});
     else if(s.type==='string')field(ed,'Valore testuale esatto',c.value,v=>{c.value=v});
     else picker(ed,'Valore',s.values.map(v=>[v,v]),c.value,v=>{c.value=v});
     if(s.contextKey)field(ed,c.param==='civ.evento_completato'?'ID evento precedente da verificare':'ID della specie da verificare',c.context,v=>{c.context=v});
     if(c.param==='civ.evento_completato')ed.append(eNode('p','Collegamenti: usa ID evento per il completamento generale oppure ID evento#ID scelta per attivare soltanto dopo una risposta specifica.'));
     ed.append(eNode('p',((['regione.terreno','regione.clima'].includes(c.param)||c.param.startsWith('regione.ecologia_')||c.param.startsWith('regione.coltura_')||c.param.startsWith('regione.pesca_')||c.param.startsWith('regione.lavoro_')||c.param.startsWith('regione.produzione_')||['regione.raccolta_alba','regione.pescato_alba','regione.raccolto_agricolo_alba'].includes(c.param))?'I dati ambientali ed ecologici sono leggibili solo nei territori abitati e sufficientemente conosciuti (livello almeno 2). Le risorse ecologiche sono naturali, non scorte della popolazione. Colture e pesca leggono stati persistenti senza avviare raccolti, rigenerazione o catture. I risultati produttivi sono riferiti alla sola alba precedente; valori assenti o non validi non attivano eventi. Nessuna modifica al mondo.':'Controllo sul Gioco: valori non disponibili o regioni disabitate non soddisfano la condizione.')));
    }else if(c.op==='nutrition.debt'){
     picker(ed,'Regione da osservare',UnifiedHealthContract513.targets,c.target,v=>{c.target=v});
     picker(ed,'Fascia d’età (debito medio)',UnifiedHealthContract513.bands,c.band,v=>{c.band=v});
     picker(ed,'Confronto',[['gte','Almeno'],['lte','Al massimo']],c.compare,v=>{c.compare=v});
     field(ed,'Debito alimentare (0–80)',c.value,v=>{c.value=v},'number');
     ed.append(eNode('p','Legge il debito medio delle sei fasce salvato dal motore nutrizionale. Non altera la fame e si valuta realmente solo nella partita.'));
    }else if(c.op==='work.observed'){
     picker(ed,'Insediamento da osservare',UnifiedWorkContract514.targets,c.target,v=>{c.target=v});
     picker(ed,'Dato lavorativo',UnifiedWorkContract514.metrics,c.metric,v=>{c.metric=v;c.activity=v==='unused'?'all':'raccolta'});
     if(c.metric!=='unused')picker(ed,'Attività',UnifiedWorkContract514.activities,c.activity,v=>{c.activity=v});
     picker(ed,'Confronto',[['gte','Almeno'],['lte','Al massimo']],c.compare,v=>{c.compare=v});
     field(ed,'Lavoratori equivalenti (soglia)',c.value,v=>{c.value=v},'number');
     ed.append(eNode('p','Legge esclusivamente l’ultima alba simulata in questo campo. Assegnazioni e lavoro svolto sono lavoratori equivalenti, non persone distinte; dati assenti non attivano l’evento.'));
    }else if(c.op==='fauna.evidence'){
     picker(ed,'Campo da osservare',UnifiedFaunaContract515.targets,c.target,v=>{c.target=v});
     picker(ed,'Dato osservabile',UnifiedFaunaContract515.metrics,c.metric,v=>{c.metric=v;c.species=v.startsWith('predator-')?'all':'Cervo';c.value=v==='identified'?1:2});
     if(!c.metric.startsWith('predator-'))picker(ed,'Specie',[...UnifiedFaunaContract515.species].map(x=>[x,x]),c.species,v=>{c.species=v});
     picker(ed,'Confronto',[['gte','Almeno'],['lte','Al massimo']],c.compare,v=>{c.compare=v});
     field(ed,'Soglia (nessun censimento della fauna viva)',c.value,v=>{c.value=v},'number');
     ed.append(eNode('p','Avvistamenti e incidenti derivano solo da registrazioni storiche; la caccia usa esemplari equivalenti del modello, non conteggi di animali reali. Specie non riconosciute o dati mancanti non soddisfano la condizione.'));
    }else if(c.op==='species.match'){
     ed.append(eNode('p','TUTTE le condizioni si applicano alla stessa specie. I giorni contano soltanto albe realmente condivise tra abitanti e fauna presente nella regione. Su salvataggi vecchi lo storico parte da zero.'));
     picker(ed,'Insediamento',EventSpeciesContract529.targets,c.target,v=>{c.target=v});
     picker(ed,'Quale specie',[['any','Qualsiasi specie ammissibile'],...EventSpeciesContract529.species.map(x=>[x,x])],c.species,v=>{c.species=v});
     field(ed,'Albe di convivenza nella stessa regione (Y)',c.minCoexistDays,v=>{c.minCoexistDays=v},'number');
     field(ed,'Conoscenza condivisa minima della specie (X, 0–100)',c.minKnowledge,v=>{c.minKnowledge=v},'number');
     field(ed,'Addomesticabilità minima (0–1; filtro biologico)',c.minAptitude,v=>{c.minAptitude=v},'number');
     for(const [key,label] of [['requirePresence','Richiedi animali vivi presenti ora'],['requireHunted','Richiedi cattura storica effettiva della specie'],['requireLocked','Solo specie di allevamento ancora bloccate']])
      picker(ed,label,[['true','Sì'],['false','No']],String(c[key]),v=>{c[key]=v==='true'});
     ed.append(eNode('p','La frequenza «Una sola volta» viene valutata per ciascuna specie separatamente. Il testo può contenere {{specie}}. Senza catture storiche non basta aver tentato la caccia.'));
    }else if(c.op==='expedition.evidence'){picker(ed,'Regione anche non abitata',UnifiedExpeditionContract516.targets,c.target,v=>{c.target=v});picker(ed,'Dato di spedizione',UnifiedExpeditionContract516.metrics.map(x=>[x,x]),c.metric,v=>{c.metric=v;c.chapter=v==='knowledge'?'percorsi':'all';c.value=v==='knowledge'?2:1});if(c.metric==='knowledge')picker(ed,'Capitolo di conoscenza',UnifiedExpeditionContract516.chapters.map(x=>[x,x]),c.chapter,v=>{c.chapter=v});picker(ed,'Confronto',[['gte','Almeno'],['lte','Al massimo']],c.compare,v=>{c.compare=v});field(ed,'Soglia',c.value,v=>{c.value=v},'number');ed.append(eNode('p','Solo fatti del Gioco, fino a 120 rapporti. Nessuna spedizione, scoperta, risorsa o perdita inventata.'));}else if(c.op==='settlement.evidence'){
     picker(ed,'Fatto documentato',UnifiedSettlementContract517.metrics,c.metric,v=>{
      c.metric=v;c.target=UnifiedSettlementContract517.globalMetrics.includes(v)?'global':'r2';
      c.peer=UnifiedSettlementContract517.routeMetrics.includes(v)?'r1':'none';
      c.value=['settled','name-known'].includes(v)?1:v==='land-known'?2:1;
     });
     const global=UnifiedSettlementContract517.globalMetrics.includes(c.metric);
     const route=UnifiedSettlementContract517.routeMetrics.includes(c.metric);
     if(!global)picker(ed,route?'Regione di partenza':'Regione osservata',UnifiedSettlementContract517.targets.filter(x=>x[0]!=='global'),c.target,v=>{c.target=v});
     if(route)picker(ed,'Regione di arrivo',UnifiedSettlementContract517.peers.filter(x=>x[0]!=='none'),c.peer,v=>{c.peer=v});
     picker(ed,'Confronto',[['gte','Almeno'],['lte','Al massimo']],c.compare,v=>{c.compare=v});
     field(ed,'Soglia documentata',c.value,v=>{c.value=v},'number');
     ed.append(eNode('p','Popolazione e campi sono quelli del popolo, non civiltà esterne. I viaggi attivi leggono soltanto lo stato del Gioco; percorsi conclusi solo dai rapporti con superstiti. Il registro degli arrivi conserva al massimo 36 memorie, quello delle spedizioni 120 rapporti. Non aggiunge abitanti, strade, nuovi campi o merci.'));
    }else field(ed,'Soglia',c.value,v=>{c.value=v},'number');
   }
   const actions=eNode('div');actions.className='cat44-actions';ed.append(actions);
   if(event.conditions.length<5)button(actions,'＋ Condizione',()=>commit(()=>{const op=conditionOptions55.map(x=>x[0]).find(x=>!event.conditions.some(y=>y.op===x));if(op)event.conditions.push({op,value:conditionDefault55(op)});else{const key=Object.keys(UnifiedConditionBridge511.specs).find(k=>!event.conditions.some(c=>c.param===k));if(!key)throw Error('Tutti i parametri utilizzati');event.conditions.push(UnifiedConditionBridge511.default(key));}}));
   if(event.conditions.length>1)button(actions,'− Ultima condizione',()=>commit(()=>{event.conditions.pop()}));
   for(const ch of event.choices){
    ed.append(eNode('h4','Scelta · '+ch.id));
    field(ed,'Etichetta',ch.label,v=>{ch.label=v});
    field(ed,'Descrizione',ch.description,v=>{ch.description=v},'multiline');
    // Requisiti per ogni scelta, separati dalle condizioni di attivazione evento.
    // Stesso contratto state.check letto dal Gioco, nessun codice nel JSON.
    const requirementKeys=Object.entries(UnifiedConditionBridge511.specs)
      .map(([key,spec])=>[key,spec.group+' · '+spec.label])
      .sort((a,b)=>a[1].localeCompare(b[1],'it'));
    for(const requirement of ch.when||[]){
      const spec=UnifiedConditionBridge511.spec(requirement.param);
      ed.append(eNode('h4','Requisito scelta · '+ch.id));
      picker(ed,'Requisito · Parametro',requirementKeys,requirement.param,v=>{
        Object.assign(requirement,UnifiedConditionBridge511.default(v));
      });
      picker(ed,'Requisito · Confronto',UnifiedConditionBridge511.operators(spec).map(op=>[op,op]),requirement.compare,v=>{requirement.compare=v});
      if(spec.scope==='regional')picker(ed,'Requisito · Insediamento',[['main','Insediamento più popoloso'],...Array.from({length:10},(_,i)=>['r'+(i+1),'Regione '+(i+1)])],requirement.target,v=>{requirement.target=v});
      if(spec.type==='number')field(ed,'Requisito · Soglia numerica',requirement.value,v=>{requirement.value=v},'number');
      else if(spec.type==='boolean')picker(ed,'Requisito · Vero o falso',[['true','Sì'],['false','No']],String(requirement.value),v=>{requirement.value=v==='true'});
      else if(spec.type==='string')field(ed,'Requisito · Testo esatto',requirement.value,v=>{requirement.value=v});
      else picker(ed,'Requisito · Valore',spec.values.map(v=>[v,v]),requirement.value,v=>{requirement.value=v});
      if(spec.contextKey)field(ed,'Requisito · ID di contesto',requirement.context,v=>{requirement.context=v});
    }
    if(!ch.when||ch.when.length<3)button(ed,'＋ Requisito scelta',()=>commit(()=>{
      ch.when??=[];
      ch.when.push({...UnifiedConditionBridge511.default('tempo.alba'),compare:'gte',value:1});
    }));
    if(ch.when?.length)button(ed,'− Ultimo requisito scelta',()=>commit(()=>{
      ch.when.pop();if(!ch.when.length)delete ch.when;
    }));
    if(ch.when?.length)ed.append(eNode('p','La scelta viene mostrata solo se TUTTI i suoi requisiti sono veri nel Gioco. Senza requisiti rimane sempre disponibile.'));
    for(const action of ch.actions){
     picker(ed,'Operazione',actionOptions56,action.op,v=>{
      if(v==='technology.cucitura.experience'){Object.keys(action).forEach(k=>delete action[k]);Object.assign(action,{op:v,kind:'evidence',value:1});}
      else if(v==='species.knowledge.gain'){Object.keys(action).forEach(k=>delete action[k]);Object.assign(action,SpeciesKnowledgeContract13.defaultAction());}
      else if(v==='breeding.unlock'){Object.keys(action).forEach(k=>delete action[k]);Object.assign(action,EventSpeciesContract529.defaultAction());}
      else if(UnifiedFaunaContract515.supports(v)){Object.keys(action).forEach(k=>delete action[k]);Object.assign(action,UnifiedFaunaContract515.defaultAction());}
      else if(UnifiedWorkContract514.supports(v)){Object.keys(action).forEach(k=>delete action[k]);Object.assign(action,UnifiedWorkContract514.defaultAction(v));}
      else if(UnifiedHealthContract513.supports(v)){Object.keys(action).forEach(k=>delete action[k]);Object.assign(action,UnifiedHealthContract513.defaultAction(v));}
      else if(UnifiedSocialContract512.supported(v)){Object.keys(action).forEach(k=>delete action[k]);Object.assign(action,UnifiedSocialContract512.default(v));}
      else{const previous=action.target;Object.keys(action).forEach(k=>delete action[k]);action.op=v;action.value=v==='chronicle.add'?'La comunità ricorderà la scelta.':1;
       if(v==='population.delta'){action.target=previous&&previous!=='global'?previous:'main';action.sex='f';action.band='16-49';}
       else if(/^stock\.(food|wood|material|medicinal|forage)\.delta$/.test(v))action.target=previous||'main';
      }
     });
     if(action.op==='technology.cucitura.experience'){
      picker(ed,'Tipo di esperienza',[['evidence','Osservazione delle pelli'],['craftPractice','Pratica artigianale']],action.kind,v=>{action.kind=v});
      picker(ed,'Incremento di esperienza',[['1','1'],['2','2']],String(action.value),v=>{action.value=Number(v)});
      ed.append(eNode('p','Aggiunge esperienza al motore della Cucitura, senza sbloccare automaticamente la tecnologia o produrre risorse.'));
     }else if(action.op==='species.knowledge.gain'){
      picker(ed,'Incremento massimo per incontro',[1,2,3,4,5].map(v=>[String(v),String(v)]),String(action.value),v=>{action.value=Number(v)});
      ed.append(eNode('p','Solo la specie selezionata dai requisiti. Il Gioco applica la propria formula di apprendimento, senza catture o sblocco automatico.'));
     }else if(action.op==='breeding.unlock'){
      picker(ed,'Via narrativa', [['preda','Via della preda'],['commensale','Via commensale'],['diretta','Gestione diretta']],action.route,v=>{action.route=v});
      ed.append(eNode('p','Sblocca SOLO la specie individuata dall’evento; non crea animali, non aumenta competenze e non modifica il progresso biologico. Le vie sono limitate da una classificazione qualitativa specifica per specie; gli animali difficili richiedono anche un filtro rigoroso sull’addomesticabilità.'));
     }else if(UnifiedFaunaContract515.supports(action.op)){
      picker(ed,'Insediamento di caccia',UnifiedFaunaContract515.targets,action.target,v=>{action.target=v});
      picker(ed,'Specie (richiede avvistamento locale)',UnifiedFaunaContract515.species.map(x=>[x,x]),action.species,v=>{action.species=v});
      picker(ed,'Priorità regionale (0 = esclusa)',[0,1,2,3,4].map(v=>[String(v),v===0?'0 · Esclusa':String(v)]),String(action.priority),v=>{action.priority=Number(v)});
      ed.append(eNode('p','Solo specie già identificate in un campo abitato. La modifica della direttiva avrà effetto nella prossima alba, non sposta né crea animali e rispetta gli incarichi reali.'));
     }else if(UnifiedWorkContract514.supports(action.op)){
      picker(ed,'Attività',UnifiedWorkContract514.activities,action.activity,v=>{action.activity=v});
      if(action.op==='work.access.set'){
       picker(ed,'Chi può svolgere il lavoro',UnifiedWorkContract514.accesses,action.access,v=>{action.access=v});
       ed.append(eNode('p','Consuetudine culturale: le coorti saranno riassegnate dal motore alla prossima alba. Non assume nuovi lavoratori.'));
      }else{
       picker(ed,'Priorità generale (0 = nessun incarico)',[0,1,2,3,4].map(v=>[String(v),v===0?'0 · Esclusa':String(v)]),String(action.priority),v=>{action.priority=Number(v)});
       ed.append(eNode('p','Stessa scala delle Direttive generali del Gioco. Le eccezioni regionali esplicite restano prioritarie. Effetto dalla prossima alba.'));
      }
     }else if(UnifiedHealthContract513.supports(action.op)){
      picker(ed,'Insediamento destinatario',UnifiedHealthContract513.targets,action.target,v=>{action.target=v});
      if(action.op==='health.wound.add'){
       picker(ed,'Gravità',UnifiedHealthContract513.severities,action.severity,v=>{action.severity=v});
       field(ed,'Causa della ferita',action.cause,v=>{action.cause=v});
       ed.append(eNode('p','La ferita può colpire solo un adulto presente e non ancora ferito.'));
      }else{
       field(ed,'Quantità da consumare (1–1000)',action.amount,v=>{action.amount=v},'number');
       ed.append(eNode('p',action.op==='health.food.consume'?'Non si preleva mai dalle riserve di cibo protetto.':'Sono necessari medicinali realmente presenti nel campo.'));
      }
     }else if(UnifiedSocialContract512.supported(action.op)){
      if(action.op==='social.morale'){
       field(ed,'Variazione morale comunitario (−20 a +20)',action.delta,v=>{action.delta=v},'number');
       field(ed,'Causa per la memoria culturale',action.cause,v=>{action.cause=v});
       ed.append(eNode('p','Aggiorna il morale delle regioni abitate e registra una memoria tramite SocialEngine. Non combinabile col vecchio morale globale nella stessa scelta.'));
      }else if(action.op==='social.philosophy'){
       picker(ed,'Orientamento filosofico',UnifiedSocialContract512.axes.map(x=>[x,x]),action.axis,v=>{action.axis=v});
       field(ed,'Variazione dell’orientamento (−5 a +5)',action.delta,v=>{action.delta=v},'number');
      }else if(action.op==='social.remember'){
       picker(ed,'Tipologia memoria (già usata dal Gioco)',UnifiedSocialContract512.kinds.map(x=>[x,x]),action.kind,v=>{action.kind=v});
       field(ed,'Testo del ricordo',action.text,v=>{action.text=v},'multiline');
      }else if(action.op==='stock.policy.unlock'||action.op==='stock.policy.apply'){
       picker(ed,'Politica delle scorte',UnifiedSocialContract512.policies.map(x=>[x,x]),action.policy,v=>{action.policy=v});
       ed.append(eNode('p',action.op==='stock.policy.apply'?'Per applicare la politica deve essere già conosciuta, oppure sbloccata prima in questa stessa scelta.':'Sblocca una politica già prevista dal motore storico, senza applicarla automaticamente.'));
      }else if(action.op==='food.rights.apply'){
       picker(ed,'Diritto alimentare',UnifiedSocialContract512.rights.map(x=>[x,x]),action.rule,v=>{action.rule=v});
       ed.append(eNode('p','Imposta il diritto alimentare esistente. Le precedenze native ai cacciatori assegnati restano gestite dal Gioco.'));
      }
     }else field(ed,action.op==='chronicle.add'?'Testo della cronaca':action.op==='population.delta'?'Numero abitanti (+ arrivi, − partenze)':'Quantità (negativa = consumo)',action.value,v=>{action.value=action.op==='chronicle.add'?v:Number(v)},action.op==='chronicle.add'?'multiline':'number');
     if(/^stock\.(food|wood|material|medicinal)\.delta$/.test(action.op))picker(ed,'Destinazione della risorsa',[['global','Scorte globali (come v5.6)'],['main','Insediamento più popoloso'],...Array.from({length:10},(_,i)=>['r'+(i+1),'Regione '+(i+1)+' — richiede un campo abitato'])],action.target||'global',v=>{action.target=v});
     if(/^stock\.(food|wood|material|medicinal)\.delta$/.test(action.op))ed.append(eNode('p','Si prelevano soltanto scorte libere. Il cibo protetto resta intatto. Se le scorte accessibili non bastano, l’intera scelta è rifiutata, senza effetti.'));
     if(action.op==='population.delta'){
      picker(ed,'Regione degli abitanti',[['main','Insediamento più popoloso'],...Array.from({length:10},(_,i)=>['r'+(i+1),'Regione '+(i+1)])],action.target,v=>{action.target=v});
      picker(ed,'Sesso',[['f','Femmine'],['m','Maschi']],action.sex,v=>{action.sex=v});
      picker(ed,'Fascia d’età',[['0-5','0–5 anni'],['6-11','6–11 anni'],['12-15','12–15 anni'],['16-49','16–49 anni'],['50-59','50–59 anni'],['60+','60 anni o più']],action.band,v=>{action.band=v});
      ed.append(eNode('p','Arrivi e partenze vengono registrati nelle coorti mensili di età e sesso. Non sono nascite né morti. Se mancano gli abitanti richiesti, la scelta intera viene rifiutata.'));
     }
    }
    const row=eNode('div');row.className='cat44-actions';ed.append(row);
    if(ch.actions.length<4){
     button(row,'＋ Morale',()=>commit(()=>ch.actions.push({op:'morale.delta',value:1})));
     button(row,'＋ Cronaca',()=>commit(()=>ch.actions.push({op:'chronicle.add',value:'La comunità ricorderà questa scelta.'})));
     button(row,'＋ Risorsa',()=>commit(()=>ch.actions.push({op:'stock.food.delta',value:5,target:'main'})));
     button(row,'＋ Abitanti',()=>commit(()=>ch.actions.push({op:'population.delta',value:2,target:'main',sex:'f',band:'16-49'})));
     button(row,'＋ Sociale / economia',()=>commit(()=>ch.actions.push(UnifiedSocialContract512.default('social.philosophy'))));
     button(row,'＋ Salute / nutrizione',()=>commit(()=>ch.actions.push(UnifiedHealthContract513.defaultAction('health.food.consume'))));
     button(row,'＋ Lavoro / direttive',()=>commit(()=>ch.actions.push(UnifiedWorkContract514.defaultAction('work.access.set'))));
     button(row,'＋ Fauna / caccia',()=>commit(()=>ch.actions.push(UnifiedFaunaContract515.defaultAction())));
    }
    if(ch.actions.length)button(row,'− Ultima operazione',()=>commit(()=>ch.actions.pop()));
   }
   if(event.delivery==='decision'){
   const row=eNode('div');row.className='cat44-actions';ed.append(row);
   button(row,'＋ Scelta',()=>commit(()=>{const id=Array.from({length:50},(_,i)=>'scelta-'+(i+1)).find(x=>!event.choices.some(c=>c.id===x));if(!id)throw Error('ID scelte esauriti');event.choices.push({id,label:'Nuova scelta',description:'Descrizione',actions:[]})}));
   if(event.choices.length>1)button(row,'− Ultima scelta',()=>commit(()=>event.choices.pop()));
   }
   const previewTitle=eNode('h4','4 · Anteprima delle conseguenze e della frequenza, senza modificare la partita');ed.append(previewTitle);
   ed.append(eNode('p','Scenario di prova: modifica le scorte regionali. Il totale e le scorte libere vengono calcolati automaticamente. Le scelte usano lo stesso contratto del Gioco.'));
   const previewRow=eNode('div');previewRow.className='cat44-actions';ed.append(previewRow);
   const controls={};
   for(const [name,label,value,limit] of [['day','Alba',14,7200],['morale','Morale',53,100],['occurrences','Attivazioni precedenti',0,50],['lastResolvedDay','Ultima alba conclusa (0 = nessuna)',0,7200]]){
    const wrapper=eNode('label',label),input=eNode('input');
    input.type='number';input.min='0';input.max=String(limit);input.value=String(value);input.style.width='90px';wrapper.append(input);previewRow.append(wrapper);controls[name]=input;
   }
   const usedRegions=new Set(['r1','r2']);
   for(const ch of event.choices)for(const a of ch.actions)if(/^r(?:[1-9]|10)$/.test(a.target||''))usedRegions.add(a.target);
   const numericRegions=Array.from(usedRegions).sort((a,b)=>Number(a.slice(1))-Number(b.slice(1)));
   const stockFields=[['pop','Abitanti'],['food','Cibo totale'],['protectedFood','Cibo protetto'],['wood','Legname'],['material','Materiali'],['medicinal','Medicinali']];
   const fixtures={},cohortInputs={};
   const needed=[];for(const ch of event.choices)for(const a of ch.actions)if(a.op==='population.delta'&&!needed.some(x=>x.sex===a.sex&&x.band===a.band))needed.push({sex:a.sex,band:a.band});
   for(const id of numericRegions){
    const title=eNode('h4','Insediamento di prova · '+id);ed.append(title);
    const fields=eNode('div');fields.className='cat44-actions';ed.append(fields);
    const defaults=id==='r1'?{pop:40,food:160,protectedFood:24,wood:18,material:12,medicinal:0}:id==='r2'?{pop:12,food:15,protectedFood:8,wood:6,material:2,medicinal:1}:{pop:0,food:0,protectedFood:0,wood:0,material:0,medicinal:0};
    fixtures[id]={};
    for(const [key,label] of stockFields){
     const wrap=eNode('label',label),input=eNode('input');input.type='number';input.min='0';input.max='1000000';input.step=key==='pop'?'1':'any';input.value=String(defaults[key]);input.style.width='92px';
     wrap.append(input);fields.append(wrap);fixtures[id][key]=input;
    }
    cohortInputs[id]={};
    for(const spec of needed){
     const name=spec.sex+':'+spec.band,wrap=eNode('label',(spec.sex==='f'?'Femmine ':'Maschi ')+spec.band+' di prova'),input=eNode('input');
     input.type='number';input.min='0';input.max='1000000';input.step='1';input.value=String(Math.floor(defaults.pop/Math.max(2,needed.length)));input.style.width='90px';
     wrap.append(input);fields.append(wrap);cohortInputs[id][name]=input;
    }
   }
   const hint=eNode('p');hint.className='cat44-hint';hint.style.whiteSpace='pre-wrap';ed.append(hint);
   const simulate=()=>{
    const day=Number(controls.day.value),morale=Number(controls.morale.value),previous=Number(controls.occurrences.value),last=Number(controls.lastResolvedDay.value),regions={};
    if(!controls.day.value.trim()||!controls.morale.value.trim()||!Number.isInteger(day)||day<1||day>7200||!Number.isFinite(morale)||morale<0||morale>100||!Number.isInteger(previous)||previous<0||previous>50||!Number.isInteger(last)||last<0||last>day||(previous>0&&last===0)||(previous===0&&last!==0)){hint.textContent='Alba, morale o storico di prova non validi.';return;}
    for(const [id,fields] of Object.entries(fixtures)){
     const r={id};
     for(const [key,input] of Object.entries(fields)){const n=Number(input.value);if(!input.value.trim()||!Number.isFinite(n)||n<0||n>1000000||(key==='pop'&&!Number.isInteger(n))){hint.textContent='Valore non valido in '+id+' / '+key+'.';return;}r[key]=n;}
     if(r.protectedFood>r.food){hint.textContent='La riserva protetta di '+id+' non può superare il cibo totale.';return;}
     const males=Array(1212).fill(0),females=Array(1212).fill(0);let assigned=0;
     for(const [name,input] of Object.entries(cohortInputs[id])){
      const n=Number(input.value),[sex,bandId]=name.split(':'),bounds=DemographicEventDelta58.bands[bandId];
      if(!input.value.trim()||!Number.isInteger(n)||n<0||!bounds){hint.textContent='Coorte di prova non valida in '+id;return;}
      (sex==='m'?males:females)[bounds[0]*12]+=n;assigned+=n;
     }
     if(assigned>r.pop){hint.textContent='Numero coorti maggiore della popolazione in '+id;return;}
     males[100*12]+=r.pop-assigned; // altri abitanti fuori dalle categorie di prova dichiarate
     r.civ={sexMonths:{m:males,f:females}};regions[id]=r;
    }
    const facts={day,morale,population:Object.values(regions).reduce((n,r)=>n+r.pop,0),stock:{}};
    for(const key of ['food','wood','material','medicinal'])facts.stock[key]=Object.values(regions).reduce((n,r)=>n+r[key],0);
    const checks=event.conditions.map(c=>{
     if(c.op==='nutrition.debt')return {op:'Debito alimentare '+c.band+' ('+c.target+')',actual:'solo nella partita',target:c.value,pass:null};
     if(c.op==='work.observed')return {op:'Lavoro osservato '+c.metric+' '+c.activity+' ('+c.target+')',actual:'solo nella partita',target:c.value,pass:null};
     if(c.op==='fauna.evidence')return {op:'Indizio fauna '+c.metric+' '+c.species+' ('+c.target+')',actual:'solo nella partita',target:c.value,pass:null};
      if(c.op==='expedition.evidence')return {op:'Spedizione '+c.metric+' ('+c.target+')',actual:'solo nella partita',target:c.value,pass:null};
      if(c.op==='settlement.evidence')return {op:'Insediamenti '+c.metric+' ('+c.target+(c.peer!=='none'?' → '+c.peer:'')+')',actual:'solo nella partita',target:c.value,pass:null};
     if(c.op==='species.match')return {op:'Specie dinamica · requisiti complessivi',actual:'solo nella partita',target:'stessa specie',pass:null};
     if(c.op==='state.check'){const s=UnifiedConditionBridge511.spec(c.param);return {op:(s?.label||c.param)+' ('+c.target+')',actual:'solo nella partita',target:c.value,pass:null};}
     const bits=c.op.split('.'),actual=bits[0]==='stock'?facts.stock[bits[1]]:facts[bits[0]];
     return {op:c.op,actual,target:c.value,pass:c.op.endsWith('.lte')?actual<=c.value:actual>=c.value};
    });
    const schedule=EventSchedule59.assess(event,previous?{count:previous,status:'done',day:last,resolvedDay:last}:null,day,'scenario-atlante');
    const unknown=checks.some(c=>c.pass===null);
    const lines=[unknown?'ANTEPRIMA PARZIALE: verifica completa solo nella partita':checks.every(c=>c.pass)&&schedule.eligible?'EVENTO ATTIVABILE NELLO SCENARIO':'EVENTO NON ATTIVABILE NELLO SCENARIO',
      'Frequenza: '+(event.activation.mode==='once'?'una volta':'ripetibile')+'; probabilità '+event.activation.chance+'%; intervallo '+event.activation.cooldownDays+' albe; massimo '+event.activation.maxOccurrences,
      'Controllo ricorrenza: '+schedule.reason+' (sorteggio di prova, nel Gioco dipende dal mondo)',
      unknown?'CONDIZIONI PARZIALMENTE VALUTABILI':checks.every(c=>c.pass)?'CONDIZIONI SODDISFATTE':'CONDIZIONI NON SODDISFATTE',
      ...checks.map(c=>(c.pass===null?'? ':c.pass?'✓ ':'× ')+c.op+': '+c.actual+' / '+c.target),
      'Cibo globale '+facts.stock.food+'; libero '+Object.values(regions).reduce((n,r)=>n+Math.max(0,r.food-r.protectedFood),0)+'; protetto '+Object.values(regions).reduce((n,r)=>n+r.protectedFood,0)];
    if(event.delivery==='chronicle')lines.push('Cronaca automatica: '+event.title);
    else{
     for(const choice of EventEffectsPreview58.analyze(event,{regions},morale)){
      if(!choice.ok){lines.push('× '+choice.label+' · SCELTA RIFIUTATA: '+choice.error+' · Nessun effetto applicato');continue;}
      const effects=choice.resourceChanges.map(x=>x.regionId+' '+x.resource+': '+x.before+' → '+x.after);
      const populations=choice.demographicChanges.map(x=>x.regionId+' '+x.sex+' '+x.band+': '+x.before+' → '+x.after);
      lines.push('✓ '+choice.label+' · morale '+morale+' → '+choice.morale+(effects.length?' · scorte '+effects.join(' · '):'')+(populations.length?' · abitanti '+populations.join(' · '):'')+(choice.notes.length?' · cronaca '+choice.notes.join(' / '):'')+(choice.social.length?' · effetti sociali/economici '+choice.social.join(', ')+' (anteprima reale soltanto nella partita)':''));
     }
    }
    lines.push('Le scorte di prova non vengono importate nella partita. Il controllo reale avviene al momento della decisione.');
    hint.textContent=lines.join('\n');
   };
   Object.values(controls).forEach(c=>c.oninput=simulate);
   Object.values(fixtures).forEach(obj=>Object.values(obj).forEach(c=>c.oninput=simulate));
   Object.values(cohortInputs).forEach(obj=>Object.values(obj).forEach(c=>c.oninput=simulate));
   simulate();
   button(ed,'Elimina questo evento nuovo',()=>commit(()=>{catalog.events=catalog.events.filter(x=>x.id!==event.id);chosen=catalog.events[0]?.id??null}));
  }
 }
 try{
  const saved=localStorage.getItem(key);
  if(saved){
   // Preserva gli eventi dichiarativi dell'utente; scarta i record nativi.
   catalog=validate(JSON.parse(saved));
   // Migrazione non distruttiva: aggiungere il modello universale solo se il profilo
   // proviene dalla v5.28 (nella v5.29 l'utente puo' cancellarlo intenzionalmente).
   if(!localStorage.getItem(key)){
    const seen=new Set(catalog.events.map(e=>e.id));
    for(const sample of base.events.filter(e=>e.mode==='registry'&&e.id==='presenza-ormai-familiare'))if(!seen.has(sample.id))catalog.events.push(copy(sample));
    catalog=validate(catalog);
   }
  }
  else{
   // Non importare vecchi pacchetti nativi o bozze dimostrative:
   // Studio parte davvero da zero; l'utente puo importare nuovi eventi quando vuole.
   catalog=validate(catalog);
  }
 }catch(err){catalog=validate(base);msg('Vecchie personalizzazioni non caricate: '+err.message);}
 $('openCatalog44').onclick=()=>window.AtlasBridge519?.open();
 $('catalog44Close').onclick=()=>window.AtlasBridge519?.close();
 $('atlasEditorMax519').onclick=()=>window.AtlasBridge519?.maximize();
 $('catalog44Search').oninput=()=>display();
 $('catalog44KindFilter').onchange=()=>display();
 $('catalog44Add').onclick=()=>{$('catalog44Search').value='';$('catalog44KindFilter').value='all';commit(()=>{
  const id=Array.from({length:100},(_,i)=>'evento-atlante-'+(i+1)).find(x=>!catalog.events.some(e=>e.id===x)&&!Object.hasOwn(reserved,x));
  if(!id)throw Error('Nessun ID disponibile');
  const delivery=$('catalog44NewType').value==='chronicle'?'chronicle':'decision';
  catalog.events.push({mode:'registry',id,title:delivery==='chronicle'?'Nuova cronaca':'Nuova decisione',text:'Scrivi la storia di questo evento.',conditions:[{op:'day.gte',value:10}],activation:EventSchedule59.defaults(),choices:delivery==='decision'?[{id:'prima-scelta',label:'Prima scelta',description:'Descrizione',actions:[]}]:[],delivery});
  chosen=id;
 });};
 $('catalog44ConnectNative').onclick=()=>{$('catalog44Search').value='';$('catalog44KindFilter').value='all';commit(()=>{
  const id=$('catalog44NativeSelect').value;
  const entry=NativeContracts53.templates().find(e=>e.id===id);
  if(!entry||catalog.events.some(e=>e.id===id))throw Error('Binding nativo non disponibile.');
  const pos=catalog.events.findIndex(e=>e.mode==='registry');
  catalog.events.splice(pos<0?catalog.events.length:pos,0,entry);chosen=id;
 });};
 $('catalog44Reset').onclick=()=>{if(!confirm('Ripristinare il catalogo unificato v5.33? Le personalizzazioni locali della candidata saranno sostituite.'))return;commit(()=>{catalog=copy(base);chosen=catalog.events[0]?.id??null})};
 $('catalog44Export').onclick=()=>{
  try{const data=validate(catalog),url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'})),a=eNode('a');a.href=url;a.download='MioCiv_Eventi_Unificati_v5_36_CRITERI_COMPLETI_SCHEMA_3_5_CANDIDATO.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);msg('Esportati '+data.events.length+' eventi con un solo formato JSON.');}
  catch(err){msg('Esportazione rifiutata: '+err.message)}
 };
 // Archivio storico consultabile senza esporre nuove azioni native.
 try{
  const archive=JSON.parse($('atlasData').textContent).events||[];
  for(const e of archive){
   const row=eNode('div'),head=eNode('strong',e.title||e.id),meta=eNode('small',(e.id||'')+' · '+(e.category||'scheda storica'));
   row.append(head,meta);$('catalog44ArchiveList').append(row);
  }
 }catch(err){msg('Archivio storico non disponibile: '+String(err.message));}
 display();
 // v5.19: il ponte usa il catalogo validato esistente, non mantiene un secondo modello.
 const bridge519={
  nodeClass(id){
   if(catalog.events.some(e=>e.id===id&&e.mode==='native-presentation'))return 'atlas519-native';
   if(NativeContracts53.templates().some(e=>e.id===id))return 'atlas519-authorized';
   return 'atlas519-document';
  },
  virtualNodes(){return catalog.events.filter(e=>e.mode==='registry').map((e,i)=>({...e,position:[80+305*(i%6),2180+125*Math.floor(i/6)]}));},
  appendRegistryNodes(stage,makeSvg){
   const nodes=this.virtualNodes();if(!nodes.length)return;
   const caption=makeSvg('text',{x:80,y:2138,class:'lane'});caption.textContent='EVENTI CREATI NELL’ATLANTE · COLLEGAMENTI CAUSALI DICHIARATI';stage.append(caption);
   stage.append(makeSvg('path',{d:'M80 2154h1850',class:'lane-line'}));
   const byEventId=new Map(nodes.map(e=>[e.id,e]));
   for(const child of nodes){
    const links=(child.conditions||[]).filter(c=>c.op==='state.check'&&c.param==='civ.evento_completato'&&
      (c.compare==='eq'&&c.value===true||c.compare==='ne'&&c.value===false));
    for(const link of links){
     const source=byEventId.get(link.context.split('#')[0]);
     if(!source)continue; // I legami con eventi nativi restano riportati nell'editor.
     const [ax,ay]=source.position,[bx,by]=child.position;
     const fromX=ax+234,fromY=ay+45,toX=bx,toY=by+45;
     const arc=makeSvg('path',{d:'M'+fromX+' '+fromY+' C'+(fromX+40)+' '+fromY+','+(toX-40)+' '+toY+','+toX+' '+toY,
       fill:'none',stroke:'#d8b66a','stroke-width':2,'stroke-dasharray':'7 4'});
     const hint=makeSvg('title');hint.textContent='Prerequisito reale: '+source.title+' completato prima di '+child.title;
     arc.append(hint);stage.append(arc);
    }
   }
   for(const e of nodes){
    const [x,y]=e.position;
    const node=makeSvg('g',{transform:'translate('+x+' '+y+')',class:'graphnode atlas519-registry'+(chosen===e.id&&document.body.classList.contains('atlas-editor-open')?' selected':'')});
    node.append(makeSvg('rect',{class:'node-rect',width:234,height:90,rx:9}));
    const tag=makeSvg('text',{x:14,y:18,class:'node-tag'});tag.textContent=e.delivery==='chronicle'?'NUOVA CRONACA · REGISTRY':'NUOVA DECISIONE · REGISTRY';node.append(tag);
    const title=makeSvg('text',{x:14,y:42,class:'node-title'});let line='',lines=[];
    for(const w of String(e.title).split(' ')){if((line+' '+w).trim().length>27&&line){lines.push(line);line=w;}else line=(line+' '+w).trim();}
    if(line)lines.push(line);
    lines.slice(0,2).forEach((v,i)=>{const t=makeSvg('tspan',{x:14,dy:i?19:0});t.textContent=v.length>27?v.slice(0,25)+'…':v;title.append(t)});
    node.append(title);const sub=makeSvg('text',{x:14,y:76,class:'node-sub'});sub.textContent=(e.conditions?.length||0)+' condizioni · '+(e.conditions||[]).filter(c=>c.op==='state.check'&&c.param==='civ.evento_completato').length+' legami';node.append(sub);
    const tip=makeSvg('title');tip.textContent='Modifica '+e.title+' nel catalogo unificato';node.append(tip);
    node.addEventListener('click',event=>{event.stopPropagation();this.openRegistry(e.id)});stage.append(node);
   }
  },
  onCatalogChanged(){renderGraph();},
  focusRegistry(){
   const node=this.virtualNodes()[0];if(!node)return false;
   if(state.tab!=='map')setView('map');
   const wrap=$('mapWrap'),w=wrap.clientWidth,h=wrap.clientHeight;
   if(!w||!h)return false;
   const k=Math.max(state.transform.k,.72);
   state.transform={k,x:w/2-(node.position[0]+117)*k,y:h/2-(node.position[1]+45)*k};
   applyTransform();return true;
  },
  relayout(change){
   // La mappa passa da larghezza piena ad affiancata: conserva il punto centrale visibile.
   const wrap=$('mapWrap'),w=wrap.clientWidth,h=wrap.clientHeight,t=state.transform;
   if(w>0&&h>0&&t.k>0)this.viewportAnchor={x:(w/2-t.x)/t.k,y:(h/2-t.y)/t.k,k:t.k};
   change();
   requestAnimationFrame(()=>{
    const nw=wrap.clientWidth,nh=wrap.clientHeight,a=this.viewportAnchor;
    if(nw>0&&nh>0&&a){const next=state.transform;next.k=a.k;next.x=nw/2-a.x*next.k;next.y=nh/2-a.y*next.k;applyTransform();}
   });
  },
  open(){
   this.relayout(()=>{
    document.body.classList.add('atlas-editor-open');document.body.classList.remove('atlas-editor-max');
    $('atlasEditorMax519').textContent='▣ Espandi';display();this.onCatalogChanged();
   });
  },
  close(){
   this.relayout(()=>{
    document.body.classList.remove('atlas-editor-open','atlas-editor-max');
    if(state.tab!=='map')setView('map');renderGraph();
   });
  },
  maximize(){
   this.relayout(()=>{
    const max=document.body.classList.toggle('atlas-editor-max');
    document.body.classList.add('atlas-editor-open');
    $('atlasEditorMax519').textContent=max?'▣ Affianca':'▣ Espandi';
   });
  },
  openRegistry(id){
   if(!catalog.events.some(e=>e.id===id&&e.mode==='registry'))return false;
   chosen=id;$('catalog44Search').value='';$('catalog44KindFilter').value='all';this.open();return true;
  },
  openNative(id){
   if(catalog.events.some(e=>e.id===id&&e.mode==='native-presentation')){
    chosen=id;$('catalog44Search').value='';$('catalog44KindFilter').value='all';this.open();return true;
   }
   if(NativeContracts53.templates().some(e=>e.id===id)){
    this.open();$('catalog44NativeSelect').value=id;
    $('catalog44NativeSelect').closest('details')?.setAttribute('open','');
    msg('Scheda autorizzata ma non collegata. Premi «Collega scheda nativa» per inserirla nel catalogo.');return true;
   }
   return false;
  },
  onSelectHistorical(id){
   const inspector=document.getElementById('inspectorContent');if(!inspector||!id)return;
   // Consultazione storica: niente secondo percorso editoriale.
   inspector.querySelector('.editor-inspecthead')?.querySelectorAll('button').forEach(b=>{
    if(/^[✎⧉＋]/u.test((b.textContent||'').trim()))b.remove();
   });
   const linked=catalog.events.some(e=>e.id===id&&e.mode==='native-presentation');
   const authorized=!linked&&NativeContracts53.templates().some(e=>e.id===id);
   const box=eNode('div');box.className='atlas519-entry';
   const title=eNode('strong',linked?'Scheda nativa collegata':authorized?'Scheda nativa collegabile':'Scheda storica documentale');
   const description=eNode('p',linked?'Il catalogo può modificare i testi autorizzati, mantenendo gli effetti del motore originale.':authorized?'Il motore autorizza questo collegamento, da aggiungere esplicitamente al catalogo.':'Questa scheda non possiede ancora un binding nativo autorizzato. La sua presenza nella mappa non permette di inventarne attivazioni o effetti.');
   box.append(title,description);
   if(linked||authorized){const btn=eNode('button',linked?'✎ Modifica nel catalogo':'＋ Apri scheda collegabile');btn.type='button';btn.onclick=()=>this.openNative(id);box.append(btn);}
   inspector.prepend(box);
  }
 };
 window.AtlasBridge519=bridge519;
 $('focusRegistry520').onclick=()=>bridge519.focusRegistry();
 bridge519.onCatalogChanged();
 $('catalog44Import').onclick=()=>$('catalog44File').click();
 $('catalog44File').onchange=async ev=>{
  const file=ev.target.files?.[0];if(!file)return;
  try{if(file.size>400000)throw Error('File maggiore di 400 KB');const next=validate(JSON.parse(await file.text()));commit(()=>{catalog=next;chosen=catalog.events[0]?.id??null})}
  catch(err){msg('Importazione rifiutata: '+err.message)}finally{ev.target.value='';}
 };
 // Ponte dati in sola grammatica v3.5: la nuova UI non replica validatori, storage o effetti.
 window.AtlasCatalogAPI={
  snapshot(){return copy(catalog);},
  validate(raw){return validate(copy(raw));},
  apply(raw){
   const next=validate(copy(raw));
   localStorage.setItem(key,JSON.stringify(next));
   catalog=next;
   if(!catalog.events.some(e=>e.id===chosen))chosen=catalog.events[0]?.id??null;
   display();
   window.AtlasBridge519?.onCatalogChanged();
   return copy(catalog);
  },
  reset(){return this.apply(copy(base));}
 };
 window.AtlasStudioReserved=copy(reserved);
 // Accesso esplicito ai contratti dentro la closure originale (non duplicati).
 window.AtlasStudioContracts={
  conditions:UnifiedConditionBridge511,
  schedule:EventSchedule59,
  social:UnifiedSocialContract512,
  work:UnifiedWorkContract514,
  health:UnifiedHealthContract513,
  fauna:UnifiedFaunaContract515,
  expedition:UnifiedExpeditionContract516,
  settlement:UnifiedSettlementContract517,
  speciesKnowledge:SpeciesKnowledgeContract13,
  speciesEvent:EventSpeciesContract529
 };


})();
