// Fixture VM mirata: sorgenti reali di esperienza e anteprime viaggio.
// Normalizzatore Civ/Equipment e pianificatore Route sostituiti esplicitamente.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),path=require('node:path');
const dir=path.join(__dirname,'../src/gioco/runtime');
const source=n=>fs.readFileSync(path.join(dir,fs.readdirSync(dir).find(f=>f.startsWith(n+'-'))),'utf8');
const object=n=>source(n).split('\n};')[0]+'\n};';
const experience=object('124');
const travel=source('184').split('function relocationWarning')[0];
const g={structuredClone,SocialEngine:{initial:()=>({}),animalInProse:n=>n},ACTIVITIES:{},
 clamp:(v,a,b)=>Math.max(a,Math.min(v,b)),seasons:['primavera'],season:()=>0,MOVE_RATION:.2,
 EquipmentEngine:{keys:['esplorazione'],ensure:c=>{c.normalized=true;}},
 CivEngine:{ensure:r=>{r.civ??={skills:{esplorazione:2},tools:{esplorazione:3}};r.civ.normalized=true;return r.civ;},read(r){return this.ensure(structuredClone(r));}},
 RouteEngine:{plan:(from,to,ability,coverage)=>({from,to,ability,coverage,days:2})},
 CARGO_FIELDS:[['food','Cibo'],['wood','Legname']],CARGO_WEIGHTS:{food:1,wood:1},
 BotanicalSpeciesCatalog:{},StockEngine:{free:r=>r.food-(r.protectedFood||0)},cargoCapacity:p=>p*4,cargoLoad:c=>Object.values(c).reduce((a,b)=>a+b,0),
 toolCargo:c=>({...c.tools}),toolCargoLoad:c=>Object.values(c).reduce((a,b)=>a+b,0)};
g.reg=id=>g.S.regions[id];vm.createContext(g);vm.runInContext([experience,object('055'),object('058'),object('081'),travel,'Object.assign(this,{ExperienceEngine,TechnologyEngine,TechnologyAttemptEngine,FoodLotEngine,moveRoute,relocationPlan});'].join('\n'),g);
let count=0;const check=(label,fn)=>{fn();console.log('PASS',++count,label);};
const snapshot=()=>JSON.stringify(g.S);
const reset=()=>g.S={day:12,regions:{a:{id:'a',pop:10,food:20,wood:5,foodLots:[{category:'vegetal',source:'gathering',quantity:20}]},b:{id:'b',pop:0,food:0}}};
reset();
check('memoria legacy assente: read e presentation non inizializzano S',()=>{const before=snapshot();assert.equal(g.ExperienceEngine.read().startedDay,13);assert.equal(g.ExperienceEngine.presentation().summary.length,1);assert.equal(snapshot(),before);});
check('memoria legacy incompleta: normalizzazione distaccata e identità del riferimento',()=>{g.S.social={experiences:{startedDay:1,recordedDays:0,species:{}}};const ref=g.S.social.experiences,before=snapshot();const copy=g.ExperienceEngine.read();copy.species.test={};assert.equal(g.S.social.experiences,ref);assert.equal(snapshot(),before);g.ExperienceEngine.ensure();assert(Array.isArray(ref.significant));});
check('registrazione operativa esperienza mantiene effetto',()=>{g.ExperienceEngine.log('test','test','a');assert.equal(g.S.social.experiences.significant.length,1);assert.equal(g.S.social.experiences.significant[0].day,12);});
check('percorso e piano migrazione non inizializzano civ legacy',()=>{reset();const before=snapshot();const route=g.moveRoute('a','b',10,true);assert.equal(route.ability,2);assert.equal(route.coverage,.3);const plan=g.relocationPlan('a','b',{food:10,wood:2});assert.equal(plan.people,10);assert.equal(plan.need,4);assert.equal(plan.carried.food,10);assert.equal(plan.carriedTools.esplorazione,3);assert.equal(snapshot(),before);});
check('migrazione: ripetizione del piano identica e nessuna mutazione di civ esistente',()=>{g.S.regions.a.civ={skills:{esplorazione:5},tools:{esplorazione:1}};const before=snapshot();const a=JSON.stringify(g.relocationPlan('a','b',{food:10,wood:2}));for(let i=0;i<5;i++)assert.equal(JSON.stringify(g.relocationPlan('a','b',{food:10,wood:2})),a);assert.equal(snapshot(),before);});
check('tecnologia legacy assente o incompleta: read non materializza registri',()=>{reset();let before=snapshot();assert.equal(g.TechnologyEngine.read('ripari-durevoli').progress,0);assert.equal(snapshot(),before);g.S.technologyProgress={'ripari-durevoli':{evidence:2,knowledge:'known'}};before=snapshot();assert.equal(g.TechnologyEngine.read('ripari-durevoli').progress,2);assert.equal(g.TechnologyEngine.known('ripari-durevoli'),true);assert.equal(snapshot(),before);});
check('prove legacy assenti: descrizione e indizio non creano tentativi',()=>{reset();const r=g.S.regions.a,before=snapshot();assert.equal(g.TechnologyAttemptEngine.preservationNarrative(r).food,'un alimento');assert.match(g.TechnologyAttemptEngine.preservationClue(r),/non è ancora chiaro/);assert.equal(snapshot(),before);});
check('prove legacy incomplete: ricostruzione distaccata, registro operativo integro',()=>{const r=g.S.regions.a;r.technologyAttempts={'conservazione-alimenti':{attempts:[{status:'done',method:'salt-rub',outcome:'useful',branch:'salatura',sample:{category:'meat',quality:90}}]}};const before=snapshot(),read=g.TechnologyAttemptEngine.read(r,'conservazione-alimenti');assert.equal(read.attempts.length,1);read.attempts[0].sample.quality=0;assert.equal(g.TechnologyAttemptEngine.preservationNarrative(r).food,'carne');assert.match(g.TechnologyAttemptEngine.preservationClue(r),/sale/);assert.equal(snapshot(),before);g.TechnologyAttemptEngine.ensure(r,'conservazione-alimenti');assert(Object.hasOwn(r.technologyAttempts['conservazione-alimenti'],'observations'));});
check('lotti legacy e vincoli di riserva: disponibilità viaggio senza normalizzazione originale',()=>{reset();const r=g.S.regions.a;r.foodLots[0].reserved=5;r.protectedFood=8;const before=snapshot();assert.equal(g.FoodLotEngine.travelAvailable(r),12);assert.equal(g.relocationPlan('a','b',{food:20}).carried.food,12);assert.equal(snapshot(),before);});
console.log('PASS P01.2:',count,'gruppi VM; non browser');
