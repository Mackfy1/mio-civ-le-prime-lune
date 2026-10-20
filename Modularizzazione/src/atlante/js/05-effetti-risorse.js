const ResourceEventDelta56={
 labels:{food:'cibo',wood:'legname',material:'materiali',medicinal:'medicinali'},
 apply(state,op,delta){
  const match=/^stock\.(food|wood|material|medicinal)\.delta$/.exec(op);
  if(!match||!Number.isInteger(delta)||delta===0||delta< -1000||delta>1000)
   return {ok:false,message:'Operazione sulle risorse non consentita.'};
  const key=match[1],label=this.labels[key];
  const places=Object.values(state.regions||{}).filter(r=>Number.isInteger(r.pop)&&r.pop>0)
   .sort((a,b)=>b.pop-a.pop||String(a.id).localeCompare(String(b.id)));
  if(!places.length)return {ok:false,message:'Nessun insediamento abitato può ricevere o spendere '+label+'.'};
  if(places.some(r=>!Number.isFinite(r[key])||Number(r[key])<0))return {ok:false,message:'Magazzino non valido: '+label};
  if(delta>0){const place=places[0];place[key]=(Number(place[key])||0)+delta;return {ok:true,resource:key,delta};}
  const available=r=>Math.max(0,(Number(r[key])||0)-(key==='food'?(Number(r.protectedFood)||0):0));
  const total=places.reduce((sum,r)=>sum+available(r),0);
  if(total+1e-8< -delta)return {ok:false,message:'Scorte accessibili di '+label+' insufficienti: richiesta '+(-delta)+', disponibili '+total.toFixed(2)+'. Scegli un’altra opzione.'};
  let remaining=-delta;
  for(const r of places){const take=Math.min(remaining,available(r));r[key]=Math.max(0,r[key]-take);remaining-=take;if(remaining<=1e-8)break;}
  return {ok:true,resource:key,delta};
 }
};

/* Atlante v5.15 / Gioco v1.62.19 — scelta esplicita del magazzino.
 * Senza target: identico contratto globale v5.11 (migrazione 2.0–2.3).
 * target='global' usa lo stesso percorso; target='main' o 'rN'
 * effettua una sola operazione su un insediamento abitato.
 */
const ResourceEventDelta57={
 targetOk(target){return target==='global'||target==='main'||/^r(?:[1-9]|10)$/.test(target);},
 previewState(state){return JSON.parse(JSON.stringify({regions:state.regions||{}}));},
 settlements(state){
  return Object.values(state.regions||{}).filter(r=>Number.isInteger(r?.pop)&&r.pop>0)
   .sort((a,b)=>b.pop-a.pop||String(a.id).localeCompare(String(b.id)));
 },
 held(r){return Math.min(Math.max(0,Number(r?.protectedFood)||0),Math.max(0,Number(r?.food)||0));},
 free(r,key){return key==='food'?Math.max(0,Number(r.food)-this.held(r)):Math.max(0,Number(r[key]));},
 apply(state,action){
  const m=/^stock\.(food|wood|material|medicinal)\.delta$/.exec(action?.op);
  if(!m||!Number.isInteger(action.value)||action.value===0||Math.abs(action.value)>1000)
   return {ok:false,message:'Operazione sulle scorte non valida.'};
  const target=Object.hasOwn(action,'target')?action.target:'global';
  if(!this.targetOk(target))return {ok:false,message:'Destinazione della risorsa non consentita.'};
  const key=m[1],places=this.settlements(state);
  if(!places.length)return {ok:false,message:'Nessun insediamento abitato disponibile.'};
  if(places.some(r=>typeof r[key]!=='number'||!Number.isFinite(r[key])||r[key]<0||
     (key==='food'&&(!Number.isFinite(Number(r.protectedFood??0))||Number(r.protectedFood??0)<0))))
   return {ok:false,message:'Magazzino regionale non valido.'};
  const before=new Map(places.map(r=>[r.id,{stock:r[key],held:key==='food'?this.held(r):0}]));
  if(target==='global'){
   const result=ResourceEventDelta56.apply(state,action.op,action.value);
   if(!result.ok)return result;
  }else{
   const r=target==='main'?places[0]:places.find(x=>x.id===target);
   if(!r)return {ok:false,message:'La regione '+target+' non contiene un insediamento abitato.'};
   if(action.value<0&&this.free(r,key)+1e-8 < -action.value)
    return {ok:false,message:'Scorte libere insufficienti in '+r.id+': richieste '+(-action.value)+', disponibili '+this.free(r,key).toFixed(2)+'. Nessuna conseguenza applicata.'};
   const after=r[key]+action.value;
   if(!Number.isFinite(after)||after< -1e-8||after>1e12)
    return {ok:false,message:'Limite del magazzino non valido.'};
   r[key]=Math.max(0,after);
  }
  const changes=places.filter(r=>Math.abs(r[key]-before.get(r.id).stock)>1e-10)
   .map(r=>({regionId:r.id,resource:key,before:before.get(r.id).stock,after:r[key],
    delta:r[key]-before.get(r.id).stock,protectedBefore:before.get(r.id).held,
    protectedAfter:key==='food'?this.held(r):0,
    freeAfter:this.free(r,key)}));
  return {ok:true,resource:key,delta:action.value,target,changes};
 }
};
const ResourceEventPreview57={
 analyzeChoice(choice,state,morale){
  const next=ResourceEventDelta57.previewState(state),changes=[],notes=[];
  let m=morale;
  for(const a of choice.actions){
   if(a.op==='morale.delta')m=Math.max(0,Math.min(100,m+a.value));
   else if(a.op==='chronicle.add')notes.push(a.value);
   else{
    const result=ResourceEventDelta57.apply(next,a);
    if(!result.ok)return {ok:false,error:result.message,morale,changes:[],notes:[]};
    changes.push(...result.changes);
   }
  }
  return {ok:true,morale:m,changes,notes,regions:next.regions};
 },
 analyze(event,state,morale){return event.choices.map(choice=>({id:choice.id,label:choice.label,...this.analyzeChoice(choice,state,morale)}));}
};


/* Atlante v5.15 — stessa grammatica demografica del Gioco.
 * La simulazione usa solo coorti di PROVA; non manipola salvataggi reali.
 */
