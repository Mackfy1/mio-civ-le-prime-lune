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
 defaultAction(){return {op:'breeding.unlock',route:'preda'};}
};

/* Blocco 13A: apprendimento della specie selezionata. */
const SpeciesKnowledgeContract13={
 valid(a){return !!a&&typeof a==='object'&&!Array.isArray(a)&&Object.keys(a).length===2&&a.op==='species.knowledge.gain'&&Number.isInteger(a.value)&&a.value>=1&&a.value<=5;},
 defaultAction(){return {op:'species.knowledge.gain',value:1};}
};
