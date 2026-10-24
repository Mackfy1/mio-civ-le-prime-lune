})();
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
 const technologies=raw.technologies?(window.MioCivTecnologieStudio?MioCivTecnologieStudio.validate(copy(raw.technologies)):(raw.technologies.schema==='miociv-technology-catalog/1.0'&&Array.isArray(raw.technologies.basics)&&Array.isArray(raw.technologies.technologies)?copy(raw.technologies):(()=>{throw Error('Catalogo tecnologie non valido');})())):(window.MioCivTecnologieStudio?MioCivTecnologieStudio.snapshot():JSON.parse(document.getElementById('technologyCatalogData')?.textContent||'null'));
 return {schema,institutions,events,religions,technologies};
}
function exportProject(){
 if(!window.AtlasCatalogAPI)throw Error('Esportazione consentita solo in Atlante');
 return validate({schema,institutions:MioCivInstitutions.current(),events:AtlasCatalogAPI.snapshot(),religions:MioCivReligioniStudio.snapshot(),technologies:MioCivTecnologieStudio.snapshot()});
}
function install(raw){
 const pack=validate(raw);
 if(window.AtlasCatalogAPI){
  const oldI=copy(MioCivInstitutions.current()),oldE=AtlasCatalogAPI.snapshot();
  const oldR=MioCivReligioniStudio.snapshot(),oldT=MioCivTecnologieStudio.snapshot();
  try{AtlasCatalogAPI.apply(pack.events);MioCivInstitutions.install(pack.institutions);MioCivReligioniStudio.install(pack.religions);MioCivTecnologieStudio.install(pack.technologies);}
  catch(err){try{AtlasCatalogAPI.apply(oldE);MioCivInstitutions.install(oldI);MioCivReligioniStudio.install(oldR);MioCivTecnologieStudio.install(oldT);}catch{}throw err;}
  return pack;
 }
 if(S.pending)throw Error('Completa prima la decisione corrente');
 if(pack.events.events.some(e=>S.eventPack?.events?.some(x=>x.id===e.id)))throw Error('ID evento esterno già utilizzato');
 const old={institutions:S.institutionCatalog,events:S.unifiedCatalog,enabled:S.eventLab.enabled,technologies:S.technologyCatalog};
 S.institutionCatalog=pack.institutions;S.unifiedCatalog=pack.events;S.eventLab.enabled=false;S.technologyCatalog=pack.technologies;
 if(!save(true)){S.institutionCatalog=old.institutions;S.unifiedCatalog=old.events;S.eventLab.enabled=old.enabled;S.technologyCatalog=old.technologies;throw Error('Salvataggio non riuscito; progetto precedente ripristinato');}
 return pack;
}
window.MioCivAtlasProject={schema,validate,exportProject,install};
})();/* Istituzioni: sezione nativa dell'Atlante Studio, usa il contratto condiviso. */
(function(){
'use strict';
