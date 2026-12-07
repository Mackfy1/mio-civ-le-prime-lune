'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const {classify,aggregateOrdinary}=require('../experimental/ui01-p05-2/memory-classifier.cjs');
const rows=require('../experimental/ui01-p05-2/catalog-policy.json');
const src=fs.readFileSync(path.join(root,'src/02-script.htmlpart'),'utf8');
const catalog=JSON.parse(src.match(/<script\b[^>]*id="canonicalInitialProject"[^>]*>([\s\S]*?)<\/script>/)[1]).catalog.events;
assert.equal(rows.length,99);assert.equal(new Set(rows.map(r=>r.id)).size,99);
assert.deepEqual(rows.map(r=>[r.id,r.delivery]).sort(),catalog.map(e=>[e.id,e.delivery]).sort());
assert.deepEqual(rows.reduce((a,r)=>(a[r.delivery]=(a[r.delivery]||0)+1,a),{}),{decision:46,chronicle:26,discovery:27});
const fact=(eventId,kind,extra={})=>Object.freeze({eventId,delivery:rows.find(r=>r.id===eventId)?.delivery,kind,stage:'fact',confirmed:true,known:true,day:12,factId:'fact-12',sourceRef:'canonical-12',...extra});
const level=(f,l)=>assert.equal(classify(f).level,l,JSON.stringify(f));
for(const r of rows){
  level(fact(r.id,'unknown'),'thematic');
  level(fact(r.id,'technology-acquired',{technologyId:r.technologyId,first:true,stage:'announcement'}),'thematic');
  level(fact(r.id,'technology-acquired',{technologyId:r.technologyId,first:true,known:false}),'thematic');
}
const expectedWhitelist=['semina-intenzionale','coltivazione-semplice','cucitura-pelli','prime-abitazioni','costruzione-terra-cruda','muratura-pietra','depositi-dedicati','forni','carbone-vegetale','ceramica','metallurgia-rame'];
const methods=['essiccazione','affumicatura','salatura','fermentazione'];
for(const e of catalog.filter(e=>e.id.startsWith('scoperta-'))){
  const t=e.id.slice(9);
  level(fact(e.id,'technology-acquired',{technologyId:t,first:true}),expectedWhitelist.includes(t)?'fundamental':'recent');
  level(fact(e.id,'technology-acquired',{technologyId:t,first:false}),'thematic');
  level(fact(e.id,'technology-acquired',{technologyId:'wrong',first:true}),'thematic');
  if(methods.includes(t)){
    level(fact(e.id,'technology-acquired',{technologyId:t,first:true,firstPreservationId:t,preservationOrderAttested:true}),'fundamental');
    level(fact(e.id,'technology-acquired',{technologyId:t,first:true,firstPreservationId:t}),'recent');
    level(fact(e.id,'technology-acquired',{technologyId:t,first:true,firstPreservationId:'other',preservationOrderAttested:true}),'recent');
  }
}
level(fact('governo-fondazione','social-transformation',{first:true,appliedOperation:'institution.found',choiceId:'chief',foundationalOutcomeAttested:true}),'fundamental');
level(fact('governo-fondazione','social-transformation',{first:true,appliedOperation:'institution.found',choiceId:'chief'}),'thematic');
level(fact('primo-rito','social-transformation',{first:true,appliedOperation:'social.rite.adopt',choiceId:'nessuno',foundationalOutcomeAttested:false}),'thematic');
level(fact('campo-abbandonato','settlement-reoccupied',{regionId:'r1',transitionAttested:true,contextualImportanceAttested:true}),'thematic');
// Both former promotion routes must remain thematic even with all attestations.
let settlementCases=0;
for(const kind of ['settlement-founded','settlement-abandoned','settlement-reoccupied']){
 for(const id of [null,'campo-abbandonato','arrivi-ritorni-trasferimenti','resoconto-spedizione']){
  for(const importance of [false,true]){
   const f=fact(id,kind,{regionId:'r1',transitionAttested:true,contextualImportanceAttested:importance,first:true});
   const before=JSON.stringify(f);level(f,'thematic');assert.equal(classify(f).reference,null);assert.equal(JSON.stringify(f),before);settlementCases++;
  }
 }
}
assert.equal(settlementCases,24);
level(fact('resoconto-spedizione','expedition-outcome',{regionId:'r1',contextualImportanceAttested:true}),'recent');
level(fact('resoconto-spedizione','expedition-outcome',{regionId:'r1'}),'thematic');
console.log('P052_SIMPLIFICATION_CLASSIFIER_PASS '+JSON.stringify({settlementCases,initialCivilizationPreserved:true,expeditionRecentPreserved:true}));
level(fact('campo-abbandonato','settlement-reoccupied',{regionId:'r1',stage:'choice',transitionAttested:true,contextualImportanceAttested:true}),'thematic');
level(fact(null,'settlement-abandoned',{regionId:'r2',transitionAttested:true}),'thematic');
level(fact(null,'new-civilization',{first:true}),'fundamental');
level(fact('invented-event','new-civilization',{first:true}),'thematic');
level(fact('tracce-nel-territorio','new-geographic-discovery',{contextualImportanceAttested:true}),'recent');
level(fact('la-fame-si-avvicina','recognized-episode-outcome',{contextualImportanceAttested:true}),'thematic');
level(fact('agri-germinazione-osservata','new-research-milestone',{contextualImportanceAttested:true}),'recent');
level(fact('scoperta-ceramica','technology-acquired',{technologyId:'ceramica',first:true,delivery:'decision'}),'thematic');
level(fact('scoperta-ceramica','technology-acquired',{technologyId:'ceramica',first:true,day:NaN}),'thematic');
const h=(id,scopeId='r1',day=12,unit='wounds',amount=1)=>fact(null,'healing',{factId:id,scopeId,day,unit,amount});
const batch=Object.freeze([h('a'),h('a'),h('b'),h('c','r2'),h('d','r1',13),h('e','r1',12,'persons'),h('f','r1',12,'wounds',2),h('f','r1',12,'wounds',3)]);
const before=JSON.stringify(batch);const out=aggregateOrdinary(batch);
assert.equal(JSON.stringify(batch),before);
assert.equal(out.groups.length,4);assert.deepEqual(out.groups.find(g=>g.scopeId==='r1'&&g.day===12&&g.unit==='wounds').references,['a','b']);
assert.equal(out.groups.find(g=>g.scopeId==='r1'&&g.day===12&&g.unit==='wounds').amount,2);
assert.deepEqual(out.rejected,['f']);assert.deepEqual(aggregateOrdinary(batch),out);
assert.equal(aggregateOrdinary([h('bad','r1',12,'wounds',-1)]).groups.length,0);
for(const f of batch)level(f,'thematic');
console.log('P052_A_PASS '+JSON.stringify({catalog:99,decision:46,chronicle:26,discovery:27,whitelist:11,preservation:4,ordinaryGroups:4,conflictsRejected:1,scope:'pure-fixture-not-runtime'}));
