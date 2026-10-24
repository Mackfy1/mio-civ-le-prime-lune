/* Prototipo isolato: nessuna applicazione a risorse o lavoro del Gioco. */
export function beginPilot(){return {knowledge:'unknown',use:0,evidence:0,craftPractice:0,attempts:0,history:[]};}
export function advancePilot(state,event,choice,{success=false}={}){
 const s=structuredClone(state);
 if(!event||!choice||!event.choices.some(x=>x.id===choice.id))throw Error('Scelta non dichiarata');
 if(s.history.some(h=>h.event===event.id))throw Error('Evento già risolto: '+event.id);
 const c=event.choices.find(x=>x.id===choice.id);
 if(event.eligibility.evidenceAtLeast!==undefined&&s.evidence<event.eligibility.evidenceAtLeast)throw Error('Esperienza insufficiente');
 if(c.attempt&&s.knowledge==='unknown'){s.attempts++;if(success&&s.evidence>=2)s.knowledge='known';}
 else if(!c.attempt){s.evidence+=c.evidence||0;s.craftPractice+=c.practice||0;}
 s.history.push({event:event.id,choice:c.id,discovered:s.knowledge==='known'});
 return s;
}
/* La diffusione misura uso documentato, non un comando del giocatore.
   L'input deve provenire in futuro da lavoro/produzione verificati dal Gioco. */
export function observeCraftUse(state,{practiced=false,need=false,materials=false}={}){
 const s=structuredClone(state);
 if(s.knowledge==='known'&&practiced&&need&&materials)s.use++;
 return s;
}
export function status(state){return state.knowledge!=='known'?'sconosciuta':state.use>0?'in uso':'conosciuta non praticata';}
export function legacyCompatibility(state){return {knowledge:state.knowledge,use:state.use,forgetting:'reserved',rediscovery:'reserved'};}
