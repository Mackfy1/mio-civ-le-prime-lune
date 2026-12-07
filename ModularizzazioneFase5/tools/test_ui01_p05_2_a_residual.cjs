'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),rt=path.join(root,'src/gioco/runtime'),read=f=>fs.readFileSync(path.join(rt,f),'utf8');
const {classify}=require('../experimental/ui01-p05-2/memory-classifier.cjs');
const {socialOutcome,movementOutcome,expeditionOutcome,externalDecisionReference,initialCivilization,reconcileFacts}=require('../experimental/ui01-p05-2/residual-producers.cjs');
const clone=x=>JSON.parse(JSON.stringify(x));
const catalog=JSON.parse(fs.readFileSync(path.join(root,'src/02-script.htmlpart'),'utf8').match(/<script\b[^>]*id="canonicalInitialProject"[^>]*>([\s\S]*?)<\/script>/)[1]).catalog;
const ctx=vm.createContext({S:null,note:()=>{}});
const load=(f,id)=>vm.runInContext(read(f)+'\n;'+id,ctx);
load('118-social_institutions.jsfrag','SOCIAL_INSTITUTIONS');
load('121-institution_authority_points.jsfrag','INSTITUTION_AUTHORITY_POINTS');
load('122-social_leadership_criteria.jsfrag','SOCIAL_LEADERSHIP_CRITERIA');
load('125-institutioncatalog.jsfrag','InstitutionCatalog');
const social=load('126-socialengine.jsfrag','SocialEngine'),scheduler=load('134-eventschedule59.jsfrag','EventSchedule59');
load('135-unifiedsocialcontract512.jsfrag','UnifiedSocialContract512');
const effects=load('136-unifiedsocialeffects512.jsfrag','UnifiedSocialEffects512');
const atlas=load('128-eventadapter.jsfrag','EventAdapter');
const slots=load('131-nativeslots.jsfrag','NativeSlots');
assert.equal(slots.eventId({kind:'social',eventId:'first-voice'}),null);
assert.equal(slots.choiceId('x',[],0,{}),null);
const obs=read('188a-observations.jsfrag'),start=obs.indexOf('const DemographyObservations=(()=>{'),end=obs.indexOf('const WorkLifeObservations=(()=>{');
assert.ok(start>=0&&end>start);
const dem=vm.runInContext('const OBS_HISTORY_AGGREGATE=Symbol("history");\n'+obs.slice(start,end)+'\n;DemographyObservations',ctx);
const state=()=>({day:12,social:clone(social.initial()),unifiedCatalog:clone(catalog),eventLab:{ledger:{}},regions:{r1:{pop:5},r2:{pop:0}},observations:{version:1,samples:{},demography:{version:1,days:{}}}});
const registry=(s,id,choice)=>{const k='registry:'+id+':1';s.pending={kind:'registry-lab',eventId:id,ledgerId:id,occurrenceKey:k};s.eventLab.ledger[id]=clone(scheduler.pending(null,k,s.day));return ()=>{s.eventLab.ledger[id]=clone(scheduler.done(s.eventLab.ledger[id],s.day,choice,'decision'));s.pending=null;};};
let a=state();a.pending={kind:'social',eventId:'first-voice'};let b=clone(a);ctx.S=b;
social.resolve(b.pending,0,['label','description','chief']);
let nativeFact=socialOutcome(a,b,{nativeOutcomeOk:true,selectedChoice:'chief'});
assert.equal(classify(nativeFact).level,'fundamental');
assert.equal(socialOutcome(a,b,{selectedChoice:'chief'}),null);
assert.equal(socialOutcome(a,b,{nativeOutcomeOk:true,selectedChoice:'council'}),null);
assert.equal(socialOutcome(b,b,{nativeOutcomeOk:true,selectedChoice:'chief'}),null);
a=state();registry(a,'governo-fondazione','chief');b=clone(a);ctx.S=b;social.adoptInstitution('chief');
b.eventLab.ledger['governo-fondazione']=clone(scheduler.done(b.eventLab.ledger['governo-fondazione'],b.day,'chief','decision'));b.pending=null;
const regFact=socialOutcome(a,b),snapshot=JSON.stringify([a,b]);
assert.equal(classify(regFact).level,'fundamental');assert.equal(nativeFact.factId,regFact.factId);
assert.equal(reconcileFacts([nativeFact,regFact,regFact]).facts.length,1);
assert.equal(reconcileFacts([nativeFact,regFact]).facts[0].sourceRefs.length,2);
assert.equal(reconcileFacts([regFact,{...regFact,choiceId:'council'}]).facts.length,0);
assert.deepEqual(reconcileFacts([regFact,{...regFact,choiceId:'council'}]).conflicts,[regFact.factId]);
assert.equal(JSON.stringify([a,b]),snapshot);
const broken=clone(b);broken.eventLab.ledger['governo-fondazione'].choiceId='council';assert.equal(socialOutcome(a,broken),null);
const undated=clone(b);delete undated.social.institution.chosenDay;assert.equal(socialOutcome(a,undated),null);
const rites=['comune','libero','custodi','nessuno'];
for(const choice of rites){
 a=state();a.social.formative.religion=true;a.social.religiousOrigin={id:'origin',day:2};
 a.social.beliefs=[{id:'prima-interpretazione',type:'spiriti',practices:[]}];registry(a,'primo-rito',choice);
 b=clone(a);ctx.S=a;assert.equal(effects.apply(b,{op:'social.rite.adopt',choice}).ok,true);
 b.eventLab.ledger['primo-rito']=clone(scheduler.done(b.eventLab.ledger['primo-rito'],12,choice,'decision'));b.pending=null;
 const f=socialOutcome(a,b);assert.ok(f);assert.equal(classify(f).level,['comune','custodi'].includes(choice)?'fundamental':'thematic');
 if(choice==='comune'){const bad=clone(b);bad.social.beliefs[0].practices=[];assert.equal(classify(socialOutcome(a,bad)).level,'thematic');}
}
// Remaining 7 social policy routes: fixtures matching canonical state fields,
// not executions of all underlying social consequences.
const cases=[
 ['governo-riconoscimento','chief--forza',(a,b)=>{a.social.institution={id:'chief',selection:null};b.social.institution={id:'chief',selection:{id:'forza',day:12}};a.social.formative.institution=b.social.formative.institution=true;b.social.formative.institutionSelection=true;},'thematic'],
 ['primo-patto','precedenza-giovani',(a,b)=>{a.foodCustom={decided:false,rule:'pari'};b.foodCustom={decided:true,rule:'giovani',day:12};b.social.formative.customs=true;b.social.firstPact={id:'first-pact',chosenDay:12,established:false};},'fundamental'],
 ['origine-sacro','spiriti',(a,b)=>{b.social.formative.religion=true;b.social.religiousOrigin={day:12};b.social.beliefs=[{id:'prima-interpretazione',type:'spiriti',origin:{day:12},religious:true,practices:[]}];},'fundamental'],
 ['uno-molti','reciprocita',(a,b)=>{b.social.formative.collective=true;b.social.collectiveChoice={id:'one-and-many',choice:'reciprocita',day:12,effect:{type:'priorita_cacciatori'}};},'fundamental'],
 ['confini-gruppo','apertura',(a,b)=>{b.social.formative.foreign=true;b.social.foreignChoice={id:'beyond-our-borders',choice:'apertura',day:12,effect:{type:'precedente'}};},'thematic'],
 ['via-forza','mediazione',(a,b)=>{b.social.formative.force=true;b.social.forceChoice={id:'the-way-of-force',choice:'mediazione',day:12,effect:{type:'precedente'}};},'thematic'],
 ['peso-tradizione','riformare',(a,b)=>{b.social.formative.tradition=true;b.social.traditionChoice={id:'weight-of-traditions',choice:'riformare',day:12,effect:{type:'precedente'}};},'thematic']
];
for(const [id,choice,mutate,level] of cases){
 a=state();registry(a,id,choice);b=clone(a);mutate(a,b);
 b.eventLab.ledger[id]=clone(scheduler.done(b.eventLab.ledger[id],12,choice,'decision'));b.pending=null;
 const f=socialOutcome(a,b);assert.ok(f,id);assert.equal(classify(f).level,level,id);
 assert.equal(socialOutcome(a,a),null,id);
}
function movement(kind,from,to,n,prepare,apply,options={}){
 const a=state();prepare?.(a);const b=clone(a);apply?.(b);
 assert.equal(dem.movement(b,kind,from,to,n),true);
 const raw=JSON.stringify([a,b]),f=movementOutcome(a,b,{kind,from,to,...options});
 assert.equal(JSON.stringify([a,b]),raw);return {a,b,f};
}
let m=movement('relocation-departure','r1','r2',5,null,b=>{b.regions.r1.pop=0;});
assert.equal(m.f.kind,'settlement-abandoned');assert.equal(classify(m.f).level,'thematic');
assert.equal(movementOutcome(m.b,m.b,{kind:'relocation-departure',from:'r1',to:'r2'}),null);
m=movement('founding-arrival','r1','r2',3,null,b=>{b.regions.r2.pop=3;});
assert.equal(m.f,null);const foundingFact=movementOutcome(m.a,m.b,{kind:'founding-arrival',from:'r1',to:'r2',neverInhabited:true});assert.equal(foundingFact.kind,'settlement-founded');assert.equal(classify(foundingFact).level,'thematic');
m=movement('founding-arrival','r1','r2',0,null,()=>{},{neverInhabited:true});assert.equal(m.f,null);
m=movement('camp-restored','r2','r2',2,a=>{a.regions.r2.abandonedTo='r1';},b=>{b.regions.r2.pop=2;b.regions.r2.abandonedTo=null;});
assert.equal(m.f.kind,'settlement-reoccupied');assert.equal(classify(m.f).level,'thematic');
assert.equal(dem.movement(m.b,'camp-restored','r2','r2',2),true);
assert.equal(movementOutcome(m.a,m.b,{kind:'camp-restored',from:'r2',to:'r2'}),null); // group delta cannot identify two episodes
m=movement('relocation-arrival','r1','r2',3,a=>{a.migrations=[{from:'r1',to:'r2',founding:true,total:true}];},b=>{b.regions.r2.pop=3;},{neverInhabited:true});
assert.equal(m.f.kind,'settlement-founded');assert.equal(classify(m.f).level,'thematic');
assert.equal(movement('founding-departure','r1','r2',3,null,b=>{b.regions.r1.pop=2;}).f,null);
// Real EventAdapter.resolve and ledger writer (empty action fixture deliberately
// isolates resolution identity, not imported pack validation or game effects).
a=state();a.pending={kind:'atlas',eventId:'governo-fondazione',packName:'External',regionId:null};
a.eventPack={name:'External',importDay:1,events:[{id:'governo-fondazione',title:'External',trigger:{conditions:[]},choices:[{id:'choose',label:'Choose',description:'Choice',availableWhen:[],actions:[]}]}],ledger:{},skipped:[]};
b=clone(a);ctx.S=b;assert.equal(atlas.resolve('choose',b.pending).ok,true);b.pending=null;
const ext=externalDecisionReference(a,b);assert.equal(ext.level,'thematic');assert.equal(ext.stableMemoryIdentity,false);
assert.equal(socialOutcome(a,b),null);assert.equal(externalDecisionReference(b,b),null);
const replaced=clone(b);replaced.eventPack.importDay=12;assert.equal(externalDecisionReference(a,replaced),null);
// Real report writer + note producer with neutral editorial dependencies.
// The result data and knowledge changes below are a targeted resolveExpedition fixture.
const noticeSrc=read('165-seasonalplanning.jsfrag').split('\n').find(l=>l.startsWith('function note('));assert.ok(noticeSrc);
const repSrc=read('174-livestockacquisitiond.jsfrag');const s=repSrc.indexOf('function expeditionReport('),z=repSrc.indexOf('function speciesPlural(',s);assert.ok(s>=0&&z>s);
ctx.UnifiedEvents={chronicle:(type,title,text)=>({title,text})};ctx.contextualCatalogEvent=()=>null;
vm.runInContext(noticeSrc+'\n'+repSrc.slice(s,z),ctx);
a=state();a.iteration=0;a.feed=[];a.expeditionReports=[];a.expeditions=[{id:'exp1',from:'r1',region:'r2',started:8,crew:3,survivors:2}];
a.regions.r2.nameKnown=false;a.regions.r2.knowledge={territorio:{level:0}};
b=clone(a);ctx.S=b;b.regions.r1.pop+=2;b.regions.r2.nameKnown=true;b.regions.r2.discoveredName='Valle';
b.regions.r2.knowledge.territorio.level=1;
vm.runInContext("expeditionReport('Rapporto','Rientro','r2','info')",ctx);
const report=b.expeditionReports.at(-1),data={startedDay:8,crew:3,survivors:2,nameIntroduced:true,communicatedName:'Valle',knowledgeChanges:[{key:'territorio',from:0,to:1}],newFauna:[],newTracks:[]};
report.data=data;b.feed[0].expeditionData=data;b.feed[0].expeditionRegion='r2';
const ef=expeditionOutcome(a,b,'exp1');assert.ok(ef);assert.equal(classify(ef).level,'recent');
assert.equal(expeditionOutcome(a,b,'different'),null);
// Immediate-return evidence, not departure-relative novelty or a report title.
// Vary only the isolated report/state fixture and preserve the original probes.
const variant=(prior,post,change)=>{
 const x=clone(prior),y=clone(post),r=y.expeditionReports.at(-1),d=r.data;
 change(x,y,d);
 y.feed[0].expeditionData=clone(d);
 return [x,y];
};
const knownName=(x,y,d)=>{x.regions.r2.nameKnown=true;x.regions.r2.discoveredName='Valle';d.nameIntroduced=false;};
let [x,y]=variant(a,b,(x,y,d)=>{knownName(x,y,d);});
assert.equal(classify(expeditionOutcome(x,y,'exp1')).level,'recent'); // level only
[x,y]=variant(a,b,(x,y,d)=>{knownName(x,y,d);x.regions.r2.knowledge.territorio.level=1;});
assert.equal(expeditionOutcome(x,y,'exp1'),null); // another return already taught it
for(const [field,from,to] of [['newFauna','ignoto','avvistamento'],['newTracks','ignoto','tracce']]){
 [x,y]=variant(a,b,(x,y,d)=>{knownName(x,y,d);d.knowledgeChanges=[];d[field]=['Cervo'];x.regions.r2.faunaKnowledge={Cervo:from};y.regions.r2.faunaKnowledge={Cervo:to};});
 assert.equal(classify(expeditionOutcome(x,y,'exp1')).level,'recent');
 x.regions.r2.faunaKnowledge.Cervo=to;assert.equal(expeditionOutcome(x,y,'exp1'),null);
}
[x,y]=variant(a,b,(x,y,d)=>{x.regions.r1.pop=0;x.regions.r1.abandonedTo='r2';y.regions.r1.pop=2;});
assert.equal(expeditionOutcome(x,y,'exp1'),null);
[x,y]=variant(a,b,(x,y,d)=>{x.expeditions.push(clone(x.expeditions[0]));});
assert.equal(expeditionOutcome(x,y,'exp1'),null);
console.log('P052_B23A_RESIDUAL_PASS '+JSON.stringify({levelOnly:true,staleKnowledgeRejected:true,fauna:true,tracks:true,abandonedRejected:true,duplicateIdentityRejected:true}));
const noReturn=clone(b);noReturn.regions.r1.pop=a.regions.r1.pop;assert.equal(expeditionOutcome(a,noReturn,'exp1'),null);
const repeat=clone(a);repeat.expeditionReports=clone(b.expeditionReports);assert.equal(expeditionOutcome(repeat,b,'exp1'),null);
const brokenReport=clone(b);brokenReport.feed[0].expeditionData.startedDay=9;assert.equal(expeditionOutcome(a,brokenReport,'exp1'),null);
assert.equal(initialCivilization({day:1,devMode:false,regions:{r1:{pop:5}}}),null);
assert.equal(classify(initialCivilization({day:1,devMode:false,regions:{r1:{pop:5}}},{creationMode:'new-game'})).level,'fundamental');
assert.equal(initialCivilization({day:1,devMode:true,regions:{r1:{pop:5}}},{creationMode:'new-game'}),null);
console.log('P052_RESIDUAL_PASS '+JSON.stringify({socialPolicies:9,riteChoices:4,territorialCases:7,nativeIdentity:true,atlasScoped:true,expeditionReportLink:true,initialMode:true,conflictQuarantine:true,scope:'canonical-function-probes-and-fixtures-not-live-commit'}));
