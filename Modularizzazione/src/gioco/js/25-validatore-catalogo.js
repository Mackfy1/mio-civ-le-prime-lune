const UnifiedCatalogRules44={
 schema:'miociv-unified-events/3.5',
 clone(x){return JSON.parse(JSON.stringify(x));},
 exact(x,fields){return x!==null&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===fields.length&&fields.every(k=>Object.hasOwn(x,k));},
 text(x,n){return typeof x==='string'&&x.length>0&&x.length<=n&&x.trim().length>0;},
 template(x){
  if(typeof x!=='string'||x.length>16000)return false;
  const tokens=x.match(/\{\{[^{}]*\}\}/g)||[];
  const rest=x.replace(/\{\{[^{}]*\}\}/g,'');
  return !rest.includes('{{')&&!rest.includes('}}')&&tokens.every(t=>['{{originale}}','{{giorno}}','{{regione}}','{{specie}}','{{luogo}}','{{segnale}}','{{giornate}}','{{dettaglio}}'].includes(t));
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
    if(!this.exact(e,raw.schema==='miociv-unified-events/2.0'?['mode','id','title','text','conditions','choices']:['miociv-unified-events/2.6','miociv-unified-events/2.7','miociv-unified-events/2.8','miociv-unified-events/2.9','miociv-unified-events/3.0','miociv-unified-events/3.1','miociv-unified-events/3.2','miociv-unified-events/3.3',this.schema].includes(raw.schema)?raw.schema==='miociv-unified-events/2.6'&&Object.hasOwn(e,'activationPolicy')?['mode','id','title','text','conditions','choices','delivery','activationPolicy']:['mode','id','title','text','conditions','choices','delivery','activation',...(raw.schema===this.schema&&Object.hasOwn(e,'conditionMode')?['conditionMode']:[]),...(raw.schema===this.schema&&Object.hasOwn(e,'triggerSource')?['triggerSource']:[]),...(raw.schema===this.schema&&Object.hasOwn(e,'foodDaysThreshold')?['foodDaysThreshold']:[]),...(raw.schema===this.schema&&Object.hasOwn(e,'winterWarningDays')?['winterWarningDays']:[]),...(raw.schema===this.schema&&Object.hasOwn(e,'huntMissThreshold')?['huntMissThreshold']:[]),...(raw.schema===this.schema&&Object.hasOwn(e,'textVariants')?['textVariants']:[]),...(raw.schema===this.schema&&Object.hasOwn(e,'presentation')?['presentation']:[]),...(raw.schema===this.schema&&Object.hasOwn(e,'tutorialSteps')?['tutorialSteps']:[]),...(raw.schema===this.schema&&Object.hasOwn(e,'consequenceAreas')?['consequenceAreas']:[]),...(raw.schema===this.schema&&Object.hasOwn(e,'consequenceProfile')?['consequenceProfile']:[])]:['mode','id','title','text','conditions','choices','delivery'])||typeof e.id!=='string'||!/^[-a-z0-9]{3,60}$/.test(e.id)||registrySeen.has(e.id)||base.has(e.id)||(restricted&&Object.hasOwn(restricted,e.id))||!this.text(e.title,100)||!this.text(e.text,2500))throw Error('ID o testo evento nuovo non valido: '+e.id);
    if(!NarrativeVariantContract.valid(e))throw Error('Varianti narrative non valide: '+e.id);
    if(e.id!=='avvistamento-fauna'&&(e.title.includes('{{luogo}}')||e.text.includes('{{luogo}}')))throw Error('Variabile luogo disponibile solo nel contesto avvistamento fauna: '+e.id);
    if(e.triggerSource?.startsWith('predator.incident.')&&(!({'predator.incident.campo':'predatore-presso-campo','predator.incident.caccia':'predatore-durante-caccia','predator.incident.raccolta':'predatore-durante-raccolta'})[e.triggerSource]||e.id!==({'predator.incident.campo':'predatore-presso-campo','predator.incident.caccia':'predatore-durante-caccia','predator.incident.raccolta':'predatore-durante-raccolta'})[e.triggerSource]||e.choices.length!==3||e.choices.some(c=>!({'predator.incident.campo':['respingere','riparo','uscite'],'predator.incident.caccia':['ritirata','affrontare','prudenza'],'predator.incident.raccolta':['ritirata','affrontare','prudenza']})[e.triggerSource].includes(c.id)||c.actions.length!==0)||new Set(e.choices.map(c=>c.id)).size!==3))throw Error('Scelte predatorie non valide: '+e.id);
    if(Object.hasOwn(e,'triggerSource')&&(raw.schema!==this.schema||(e.delivery!=='chronicle'&&!(e.delivery==='decision'&&(e.triggerSource?.startsWith('predator.incident.')||e.triggerSource?.startsWith('expedition.incident.')||e.triggerSource==='return.decision.abandoned-camp')))||!['predator.sighting.safe','community.signal.food-shortage','community.signal.health-shortage','community.signal.morale-fragile','hunting.no-catch','hunting.catch-resumed','predator.incident.campo','predator.incident.caccia','predator.incident.raccolta','expedition.incident.sentiero','expedition.incident.acqua','expedition.incident.orientamento','expedition.incident.fauna','expedition.incident.isolamento','expedition.signal.attention','expedition.notice.adverse-conditions','expedition.discovery.fauna-traces','expedition.discovery.surface-materials','expedition.report.completed','return.decision.abandoned-camp','movement.notice.completed','community.warning.reserves-block-rations','community.warning.insufficient-remedies','season.notice.changed','season.warning.winter-approaching','community.warning.fragile-morale','journey.notice.provisions-opened','community.status.current','tutorial.stocks.introduction','demography.report.seasonal'].includes(e.triggerSource)))throw Error('Sorgente di attivazione non supportata: '+e.id);
    if(e.triggerSource&&raw.events.some(x=>x!==e&&x.mode==='registry'&&x.triggerSource===e.triggerSource))throw Error('Sorgente contestuale già associata a un altro evento: '+e.triggerSource);
    if(Object.hasOwn(e,'huntMissThreshold')&&(e.triggerSource!=='hunting.no-catch'||!Number.isInteger(e.huntMissThreshold)||e.huntMissThreshold<1||e.huntMissThreshold>60))throw Error('Soglia caccia non valida: '+e.id);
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
      if(condSeen.has('species.match')||!EventSpeciesContract529.valid(c))throw Error('Condizione specie universale non valida: '+e.id);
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
       if(raw.schema!==this.schema||!this.exact(a,['op','mode'])||!AgriculturalIntervention.modes.includes(a.mode))throw Error('Intervento agricolo non valido: '+e.id);
       continue;
      }
      if(a?.op==='technology.experiment.unlock'){
       if(raw.schema!==this.schema||!this.exact(a,['op','technology'])||
          !['cucitura-pelli','prime-abitazioni','ripari-durevoli','depositi-dedicati','semina-intenzionale','essiccazione','affumicatura','salatura','fermentazione'].includes(a.technology))
        throw Error('Sblocco sperimentazione non valido: '+e.id);
       continue;
      }
      if(a?.op==='technology.progress.gain'){
       if(raw.schema!==this.schema||!this.exact(a,['op','technology','value'])||
          !['cucitura-pelli','prime-abitazioni','ripari-durevoli','depositi-dedicati','semina-intenzionale','essiccazione','affumicatura','salatura','fermentazione'].includes(a.technology)||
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
       continue;      }
      if(a?.op==='breeding.unlock'){
       if(raw.schema!==this.schema||!e.conditions.some(c=>c.op==='species.match')||!EventSpeciesContract529.validAction(a))throw Error('Sblocco allevamento senza associazione specie: '+e.id);
       if(new Set(e.choices.flatMap(ch=>(ch.actions||[]).filter(x=>x.op==='breeding.unlock').map(x=>x.route))).size>1)throw Error('Un evento deve seguire una sola via biologica: '+e.id);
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
