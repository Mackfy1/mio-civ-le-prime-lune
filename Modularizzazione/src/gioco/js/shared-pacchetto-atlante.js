/* Pacchetto dichiarativo: nessun codice, validazione preventiva, commit unico nel Gioco. */
(function(){
'use strict';
const schema='miociv-atlas-project/1.0';
const copy=x=>JSON.parse(JSON.stringify(x));
function validateReligions(raw){
 if(!raw||raw.schema!=='miociv-sacred-contexts/1.0'||!Array.isArray(raw.contexts)||raw.contexts.length!==20)throw Error('Catalogo Religioni non valido');
 const ids=new Set();for(const c of raw.contexts){if(!c||typeof c.id!=='string'||ids.has(c.id)||typeof c.title!=='string'||typeof c.group!=='string'||typeof c.text!=='string'||c.text.length>1200||typeof c.enabled!=='boolean'||typeof c.weight!=='number'||!Number.isFinite(c.weight)||c.weight<0||c.weight>20)throw Error('Elemento religioso non valido');if(c.choiceTexts!==undefined){if(!c.choiceTexts||typeof c.choiceTexts!=='object'||Array.isArray(c.choiceTexts)||Object.keys(c.choiceTexts).some(k=>!['spiriti','divinita','sacro','simbolico'].includes(k)||!c.choiceTexts[k]||typeof c.choiceTexts[k].label!=='string'||typeof c.choiceTexts[k].description!=='string'||c.choiceTexts[k].label.length>180||c.choiceTexts[k].description.length>1200))throw Error('Variante di scelta religiosa non valida: '+c.id);}if(c.beliefTexts!==undefined){if(!c.beliefTexts||typeof c.beliefTexts!=='object'||Array.isArray(c.beliefTexts)||Object.keys(c.beliefTexts).some(k=>!['spiriti','divinita','sacro','simbolico'].includes(k)||!c.beliefTexts[k]||typeof c.beliefTexts[k].title!=='string'||typeof c.beliefTexts[k].description!=='string'||!c.beliefTexts[k].title.trim()||!c.beliefTexts[k].description.trim()||c.beliefTexts[k].title.length>180||c.beliefTexts[k].description.length>1200))throw Error('Testo di credenza non valido: '+c.id);}ids.add(c.id);}
 return copy(raw);
}
function validate(raw){
 if(!raw||Array.isArray(raw)||!['events,institutions,schema','events,institutions,religions,schema','events,institutions,religions,schema,technologies'].includes(Object.keys(raw).sort().join(','))||raw.schema!==schema)throw Error('Formato progetto Atlante non valido');
 const institutions=InstitutionCatalog.validate(copy(raw.institutions));
 const events=window.AtlasCatalogAPI?AtlasCatalogAPI.validate(copy(raw.events)):UnifiedCatalog44.clean(copy(raw.events));
 const known=new Set(institutions.institutions.map(x=>x.id));
 const native=new Set(['chief','council','assembly','guides']);
 for(const e of events.events||[])for(const ch of e.choices||[])for(const a of ch.actions||[]){
  if(['institution.found','institution.leadership.select'].includes(a.op)&&!known.has(a.government)&&!native.has(a.government))
   throw Error('L’evento '+e.id+' richiama un’istituzione assente: '+a.government);
 }
 const religions=raw.religions?validateReligions(copy(raw.religions)):validateReligions(JSON.parse(document.getElementById('sacredContextCatalogData').textContent));
 let technologies=null;
 if(raw.technologies){
  const t=raw.technologies;
  if(t.schema!=='miociv-technology-catalog/1.0'||!Array.isArray(t.basics)||t.basics.length!==14||!Array.isArray(t.technologies))throw Error('Catalogo tecnologie non valido');
  const known=new Set(t.basics.map(x=>x.id)),ids=new Set();
  if(known.size!==14||t.basics.some(x=>typeof x.id!=='string'||typeof x.title!=='string'||typeof x.description!=='string'))throw Error('Conoscenze iniziali non valide');
  for(const x of t.technologies){if(!x||typeof x.id!=='string'||ids.has(x.id)||!Array.isArray(x.prerequisites)||!Array.isArray(x.domains)||!Array.isArray(x.effects)||typeof x.title!=='string'||typeof x.description!=='string'||typeof x.discovery!=='string'||typeof x.historicalNotes!=='string'||typeof x.diffusion!=='string'||typeof x.group!=='string'||typeof x.kind!=='string'||x.effects.some(e=>!e||typeof e.description!=='string'||!((e.status==='proposto'&&e.parameter===null)||(e.status==='implementato'&&typeof e.parameter==='string'&&e.parameter.length>0))))throw Error('Tecnologia non valida');ids.add(x.id);}
  for(const x of t.technologies)for(const id of x.prerequisites)if(!known.has(id)&&!ids.has(id))throw Error('Prerequisito tecnologico non valido');
  technologies=copy(t);
 }
 return {schema,institutions,events,religions,technologies};
}
function exportProject(){
 if(!window.AtlasCatalogAPI)throw Error('Esportazione consentita solo in Atlante');
 return validate({schema,institutions:MioCivInstitutions.current(),events:AtlasCatalogAPI.snapshot()});
}
function install(raw){
 const pack=validate(raw);
 if(window.AtlasCatalogAPI){
  const oldI=copy(MioCivInstitutions.current()),oldE=AtlasCatalogAPI.snapshot();
  try{AtlasCatalogAPI.apply(pack.events);MioCivInstitutions.install(pack.institutions);}
  catch(err){try{AtlasCatalogAPI.apply(oldE);MioCivInstitutions.install(oldI);}catch{}throw err;}
  return pack;
 }
 if(S.pending)throw Error('Completa prima la decisione corrente');
 if(pack.events.events.some(e=>S.eventPack?.events?.some(x=>x.id===e.id)))throw Error('ID evento esterno già utilizzato');
 const old={institutions:S.institutionCatalog,events:S.unifiedCatalog,religions:S.sacredContextCatalog,technologies:S.technologyCatalog,enabled:S.eventLab.enabled};
 S.institutionCatalog=pack.institutions;S.unifiedCatalog=pack.events;S.sacredContextCatalog=pack.religions;S.technologyCatalog=pack.technologies;S.eventLab.enabled=true;
 if(!save(true)){S.institutionCatalog=old.institutions;S.unifiedCatalog=old.events;S.sacredContextCatalog=old.religions;S.technologyCatalog=old.technologies;S.eventLab.enabled=old.enabled;throw Error('Salvataggio non riuscito; progetto precedente ripristinato');}
 return pack;
}
window.MioCivAtlasProject={schema,validate,exportProject,install};
})();
// Diagnostica accessibile anche quando un evento obbligatorio non puo' essere rappresentato.
document.addEventListener('click',e=>{
 if(e.target?.id==='copyBlockedDecisionDiagnostics'){
  const snapshot={day:S.day,pending:S.pending,modal:ui.modal,overlayHidden:$('overlay').hidden};
  navigator.clipboard?.writeText(JSON.stringify(snapshot,null,2)).then(()=>announce('Diagnostica copiata.'),()=>announce('Copia non consentita dal browser; fotografa il riferimento.'));
 }
 if(e.target?.id==='openPendingDecisionNow'&&S.pending)modalEvent();
});
// Il menu viene collegato una sola volta dopo il caricamento di tutti i moduli.
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bindMainMenu,{once:true});
else bindMainMenu();
