/* Pacchetto dichiarativo: nessun codice, validazione preventiva, commit unico nel Gioco. */
(function(){
'use strict';
const schema='miociv-atlas-project/1.0';
const copy=x=>JSON.parse(JSON.stringify(x));
function validate(raw){
 if(!raw||Array.isArray(raw)||Object.keys(raw).sort().join(',')!=='events,institutions,schema'||raw.schema!==schema)throw Error('Formato progetto Atlante non valido');
 const institutions=InstitutionCatalog.validate(copy(raw.institutions));
 const events=window.AtlasCatalogAPI?AtlasCatalogAPI.validate(copy(raw.events)):UnifiedCatalog44.clean(copy(raw.events));
 const known=new Set(institutions.institutions.map(x=>x.id));
 const native=new Set(['chief','council','assembly','guides']);
 for(const e of events.events||[])for(const ch of e.choices||[])for(const a of ch.actions||[]){
  if(['institution.found','institution.leadership.select'].includes(a.op)&&!known.has(a.government)&&!native.has(a.government))
   throw Error('L’evento '+e.id+' richiama un’istituzione assente: '+a.government);
 }
 return {schema,institutions,events};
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
 const old={institutions:S.institutionCatalog,events:S.unifiedCatalog,enabled:S.eventLab.enabled};
 S.institutionCatalog=pack.institutions;S.unifiedCatalog=pack.events;S.eventLab.enabled=false;
 if(!save(true)){S.institutionCatalog=old.institutions;S.unifiedCatalog=old.events;S.eventLab.enabled=old.enabled;throw Error('Salvataggio non riuscito; progetto precedente ripristinato');}
 return pack;
}
window.MioCivAtlasProject={schema,validate,exportProject,install};
})();