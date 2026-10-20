const DemographicEventDelta58={
 bands:{'0-5':[0,6],'6-11':[6,12],'12-15':[12,16],'16-49':[16,50],'50-59':[50,60],'60+':[60,101]},
 valid(a){return !!a&&typeof a==='object'&&!Array.isArray(a)&&Object.keys(a).length===5&&
  ['op','value','target','sex','band'].every(k=>Object.hasOwn(a,k))&&a.op==='population.delta'&&
  Number.isInteger(a.value)&&a.value!==0&&Math.abs(a.value)<=100&&
  (a.sex==='m'||a.sex==='f')&&Object.hasOwn(this.bands,a.band)&&
  (a.target==='main'||/^r(?:[1-9]|10)$/.test(a.target));},
 apply(state,a){
  if(!this.valid(a))return {ok:false,message:'Azione demografica non valida.'};
  const settlements=Object.values(state.regions||{}).filter(r=>Number.isInteger(r?.pop)&&r.pop>0)
   .sort((x,y)=>y.pop-x.pop||String(x.id).localeCompare(String(y.id)));
  const r=a.target==='main'?settlements[0]:settlements.find(x=>x.id===a.target);
  if(!r)return {ok:false,message:'Insediamento non abitato.'};
  const c=r.civ;
  if(!c?.sexMonths||!['m','f'].every(k=>Array.isArray(c.sexMonths[k])&&c.sexMonths[k].length===1212&&c.sexMonths[k].every(v=>Number.isInteger(v)&&v>=0)))return {ok:false,message:'Coorti di prova non disponibili.'};
  const sum=c.sexMonths.m.reduce((n,x)=>n+x,0)+c.sexMonths.f.reduce((n,x)=>n+x,0);
  if(sum!==r.pop)return {ok:false,message:'Popolazione e coorti di prova discordanti.'};
  const [min,max]=this.bands[a.band],from=min*12,to=max*12,arr=c.sexMonths[a.sex];
  const available=arr.slice(from,to).reduce((n,x)=>n+x,0),before=r.pop;
  if(a.value<0&&available< -a.value)return {ok:false,message:'Partenza impossibile: '+available+' disponibili, '+(-a.value)+' richiesti ('+a.sex+' '+a.band+').'};
  if(a.value>0){const len=to-from,b=Math.floor(a.value/len),more=a.value%len;
   for(let i=from;i<to;i++)arr[i]+=b;
   for(let i=0;i<more;i++)arr[from+Math.floor((i+.5)*len/more)]++;
  }else{let remaining=-a.value;for(let i=from;i<to&&remaining;i++){const used=Math.min(remaining,arr[i]);arr[i]-=used;remaining-=used;}}
  r.pop+=a.value;
  if(r.pop!==c.sexMonths.m.reduce((n,x)=>n+x,0)+c.sexMonths.f.reduce((n,x)=>n+x,0))return {ok:false,message:'Coorti di prova incoerenti.'};
  return {ok:true,change:{regionId:r.id,sex:a.sex,band:a.band,delta:a.value,before,after:r.pop}};
 }
};
const EventEffectsPreview58={
 analyze(event,state,morale){
  return event.choices.map(ch=>{
   const stateCopy=JSON.parse(JSON.stringify(state)),scorte=[],coorti=[],notes=[],social=[];let m=morale;
   for(const a of ch.actions){
    if(a.op==='morale.delta')m=Math.max(0,Math.min(100,m+a.value));
    else if(a.op==='chronicle.add')notes.push(a.value);
    else if(UnifiedSocialContract512.supported(a.op)||UnifiedHealthContract513.supports(a.op)||UnifiedWorkContract514.supports(a.op)||UnifiedFaunaContract515.supports(a.op))social.push(a.op);
    else if(a.op==='population.delta'){const result=DemographicEventDelta58.apply(stateCopy,a);if(!result.ok)return {label:ch.label,ok:false,error:result.message};coorti.push(result.change);}
    else{const result=ResourceEventDelta57.apply(stateCopy,a);if(!result.ok)return {label:ch.label,ok:false,error:result.message};scorte.push(...result.changes);}
   }return {label:ch.label,ok:true,morale:m,resourceChanges:scorte,demographicChanges:coorti,notes,social};
  });
 }
};

/* v5.11: ripetibilità, cap, probabilità per alba, cronologia senza codice JSON. */
