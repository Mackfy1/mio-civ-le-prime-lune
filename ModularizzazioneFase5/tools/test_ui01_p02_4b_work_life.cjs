// Real compiled-runtime VM differential. No DOM, SAVE backend or browser certification implied.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.json'),'utf8'));
const old=fs.readFileSync(path.join(root,'dist/MioCiv_UI01_P02_4A_CANDIDATO.html')),next=fs.readFileSync(path.join(root,'dist/MioCiv_UI01_P02_4B_CANDIDATO.html'));
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
assert.equal(hash(old),'8935aacde4205c69b47f2aa2c346b28616e32fa71f12faf1aade62ffef4dbe2a');assert.equal(hash(next),'ab3b014d59d5b2b4edd83780b41e2aa1d6769c0f789091960d463ea2174103c1');
function runtime(bytes){
 const outer=bytes.toString('utf8'),payload=id=>outer.match(new RegExp('<script[^>]*id="'+id+'"[^>]*>([\\s\\S]*?)<\\/script>'))[1];
 const html=JSON.parse(payload('gameHtmlTemplate')),source=html.match(/<script[^>]*>(\/\* MIO CIV — PROTOTIPO[\s\S]*?)<\/script>/)[1].split('const RegionalLabResourceCards={')[0];
 const scripts=new Map([...html.matchAll(/<script\s+[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/script>/g)].map(x=>[x[1],x[2]]));scripts.set('officialAtlasProjectData',payload('canonicalInitialProject'));
 const el=id=>({textContent:scripts.get(id)||'',value:'',addEventListener(){},classList:{add(){},remove(){},toggle(){},contains(){return false}},style:{},setAttribute(){},querySelector(){return null},querySelectorAll(){return []}});
 const document={getElementById:el,querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},createElement:()=>el(''),body:el('body')};
 const window={parent:{MioCivSaveManager:{},MioCivOperations:{}},addEventListener(){},location:{href:'http://fixture'}};
 const ctx=vm.createContext({console,window,document,structuredClone,TextEncoder,localStorage:{getItem(){return null}},setTimeout(){},clearTimeout(){},performance});
 const run=s=>vm.runInContext(s,ctx,{timeout:15000});run(source);
 run(`let seed=19;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};S=normalizeSave(baseState('excel'));S.origin.seen=true;S.origin.activated=true;S.eventLab.enabled=false;S.settings.technical=true;S.morale=20;S.regions.r1.civ.morale=20;S.priorities=Object.fromEntries(WORK_NAMES.map(k=>[k,k==='raccolta'||k==='costruzione'?1:0]));S.regions.r1.foodLots=[];FoodLotEngine.add(S.regions.r1,'gathering','seedsGrains',2000);FoodLotEngine.sync(S.regions.r1);S.regions.r1.wood=50;S.regions.r1.material=50;S.regions.r1.civ.infrastructure.ripari=2;S.regions.r1.civ.shelterRecovery={wood:.4,material:.2};for(let i=2;i<=11;i++)EnvironmentEngine.step(S.environment,S.world,i);S.day=11;S.regions.r1.civ.predatorInterruptions=[{activity:'raccolta',factor:.5,from:11,until:11,species:'Lupo'}];`);
 return run;
}
const b=runtime(old),c=runtime(next);let count=0;function check(label,pass){assert.ok(pass,label);count++;console.log('PASS',label);}
const state=r=>JSON.parse(r('JSON.stringify(S)')),strip=s=>{s=structuredClone(s);if(s.observations){delete s.observations.workLife;if(JSON.stringify(s.observations)==='{"version":1,"samples":{}}')delete s.observations;}return s;};
function parity(label){assert.deepEqual(strip(state(c)),state(b));check(label,true);}
parity('initial state identical');
check('legacy current reads; missing history, no writes',c(`ObservationReader.work(S,'r1').status==='missing'&&ObservationReader.skills(S,'r1').status==='measured'&&ObservationReader.morale(S).status==='measured'&&!Object.hasOwn(S,'observations')`));
for(const r of [b,c])r(`CivEngine.workRegion(S.regions.r1,'r1',seasons[season()]);`);
parity('all operational state and older observations identical after real work');
check('capacity, planned, final, lost and unused reconcile',c(`(()=>{const l=S.regions.r1.civ.last,w=ObservationReader.work(S,'r1').value,sum=o=>Object.values(o).reduce((a,b)=>a+b,0),near=(a,b)=>Math.abs(a-b)<1e-7;return w&&w.capacity===l.work&&w.theoretical===l.theoreticalWork&&near(w.used,sum(w.done))&&w.lost===l.predatorWorkLost&&w.lost>0&&w.unused===l.unusedWork&&near(w.unassigned,l.workPlan.unassigned)&&near(w.capacity,w.physical.physicalCapacity*w.moraleFactor)&&w.plannedCohorts.length>0})()`));
check('morale equilibrium and change reconcile',c(`(()=>{const v=ObservationReader.morale(S,'r1',11).value;return v&&v.equilibrium===clamp(50+v.foodImpact+v.stockImpact+v.housingImpact+v.idleImpact+v.saltImpact,0,100)&&v.after===clamp(v.before+(v.equilibrium-v.before)*.005+v.deathImpact,0,100)&&v.after===S.regions.r1.civ.morale})()`));
check('nine canonical skills, positive and negative changes',c(`(()=>{const v=ObservationReader.skills(S,'r1',11).value,l=S.regions.r1.civ;return Object.keys(v.values).length===9&&Object.entries(v.values).every(([k,x])=>x[0]===l.skills[k]&&x[1]===l.lastSkills.deltas[k].change)&&Object.values(v.values).some(x=>x[1]>0)&&Object.values(v.values).some(x=>x[1]<0)})()`));
check('readers detached, pure, technical/DEV independent',c(`(()=>{const before=JSON.stringify(S);let w=ObservationReader.work(S,'r1').value;w.done.raccolta=-1;let p=ObservationReader.work(S,'r1').value.done.raccolta>=0;for(let i=0;i<10;i++){ObservationReader.skills(S,'r1',11);ObservationReader.morale(S,'r1',11);}if(JSON.stringify(S)!==before)return false;const dev=S.devMode;S.settings.technical=false;S.devMode=true;const m=ObservationReader.morale(S,'r1',11).value;const ok=p&&!('equilibrium'in m)&&!('plannedCohorts'in ObservationReader.work(S,'r1').value)&&ObservationReader.skills(S,'r1').status==='hidden';S.settings.technical=true;S.devMode=dev;return ok})()`));
for(const r of [b,c])r(`SocialEngine.adjustMorale(2,'Collaudo');`);
parity('real social producer outside dawn preserves operational parity');
check('social effect actual delta and explicit cause',c(`ObservationReader.workLifeEffects(S,'r1').value.some(x=>x.source==='social'&&x.detail.cause==='Collaudo'&&Math.abs(x.change-2)<1e-8)`));
check('future version not overwritten, missing distinct from zero',c(`(()=>{const copy=structuredClone(S);copy.observations.workLife.version=99;const raw=JSON.stringify(copy);const bad=WorkLifeObservations.effect(copy,'r1','morale','test',1,2);return !bad&&raw===JSON.stringify(copy)&&ObservationReader.work(copy,'r1').status==='unsupported'&&ObservationReader.work(S,'r1',1).status==='missing'})()`));
for(const r of [b,c])r(`S.regions.r1.civ.shelterRelocation={from:'r1',to:'r2',cargo:Object.fromEntries(CARGO_FIELDS.map(([k])=>[k,k==='food'?160:0])),mode:'essential'};S.regions.r1.civ.shelterDismantleTarget=0;processRelocationOrders();`);
check('actual canonical relocation leaves origin uninhabited',c(`S.regions.r1.pop===0&&S.migrations.length===1`));
parity('same-dawn departure preserves full operational state');
check('observations retained for abandoned origin and hidden in readers',c(`S.observations.workLife.days[11].regions.r1.work.used>0&&!!S.observations.workLife.days[11].regions.r1.skills&&!!S.observations.workLife.days[11].regions.r1.morale&&ObservationReader.work(S,'r1').status==='hidden'`));
const raw=JSON.stringify(state(c)),base=JSON.stringify(state(b));console.log('P02_4B_VM_PAYLOAD',JSON.stringify({baselineBytes:Buffer.byteLength(base),candidateBytes:Buffer.byteLength(raw),deltaBytes:Buffer.byteLength(raw)-Buffer.byteLength(base),workLifeBytes:Buffer.byteLength(JSON.stringify(state(c).observations.workLife))}));console.log('P02_4B_VM_PASS',count);
