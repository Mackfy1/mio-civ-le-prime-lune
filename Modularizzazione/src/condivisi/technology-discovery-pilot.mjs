/* Contratto puro e sperimentale, non collegato al loop del Gioco. */
export function beginPilot(){return {knowledge:'unknown',adoption:'none',evidence:0,craftPractice:0,attempts:0,history:[]};}
export function advancePilot(state,event,choice,{success=false}={}){
 const s=structuredClone(state);
 if(!event||!choice||!event.choices.some(x=>x.id===choice.id))throw Error('Scelta non dichiarata');
 if(s.history.some(h=>h.event===event.id))throw Error('Evento già risolto: '+event.id);
 const c=event.choices.find(x=>x.id===choice.id);
 if(event.eligibility.evidenceAtLeast!==undefined&&s.evidence<event.eligibility.evidenceAtLeast)throw Error('Esperienza insufficiente');
 if(c.attempt&&s.knowledge==='unknown'){s.attempts++;if(success&&s.evidence>=2){s.knowledge='known';s.adoption='none';}}
 else if(!c.attempt){s.evidence+=c.evidence||0;s.craftPractice+=c.practice||0;}
 s.history.push({event:event.id,choice:c.id,discovered:s.knowledge==='known'});
 return s;
}
export function decideAdoption(state,decision){
 if(state.knowledge!=='known')throw Error('Tecnologia non conosciuta');
 if(!['adopt','defer'].includes(decision))throw Error('Decisione non prevista');
 return {...state,adoption:decision==='adopt'?'adopted':'deferred'};
}
export function legacyCompatibility(state){return {knowledge:state.knowledge,adoption:state.adoption,forgetting:'reserved',rediscovery:'reserved'};}
