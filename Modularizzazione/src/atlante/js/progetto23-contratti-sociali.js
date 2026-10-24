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


