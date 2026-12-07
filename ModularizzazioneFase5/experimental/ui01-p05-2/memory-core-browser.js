// Generated at the canonical build boundary by embedded_sources; no runtime fetch.
window.MioCivNarrativeMemoryCore=(()=>{
 'use strict';
 const policy=__MIOCIV_MEM_POLICY__;
 const modules=Object.create(null);
 function require(name){if(!Object.hasOwn(modules,name))throw Error('Unknown memory module '+name);return modules[name];}
 modules['./catalog-policy.json']=policy;
 function load(id,body){const module={exports:{}};body(module,require);modules[id]=module.exports;}
 load('./memory-classifier.cjs',function(module,require){
__MIOCIV_MEM_CLASSIFIER__
 });
 load('./memory-store.cjs',function(module,require){
__MIOCIV_MEM_STORE__
 });
 load('./residual-producers.cjs',function(module,require){
__MIOCIV_MEM_RESIDUAL__
 });
 load('./final-producers.cjs',function(module,require){
__MIOCIV_MEM_FINAL__
 });
 return Object.freeze({store:require('./memory-store.cjs'),classify:require('./memory-classifier.cjs').classify,
  producers:require('./residual-producers.cjs'),final:require('./final-producers.cjs'),
  technologyPolicies:Object.freeze(policy.filter(p=>p.policy==='tech').map(p=>Object.freeze({id:p.id,delivery:p.delivery,technologyId:p.technologyId})))});
})();
