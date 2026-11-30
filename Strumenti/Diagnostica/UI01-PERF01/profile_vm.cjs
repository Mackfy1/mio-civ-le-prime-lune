// Real compiled-runtime VM differential. No DOM, SAVE backend or browser certification implied.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../../../ModularizzazioneFase5'),manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.json'),'utf8'));
const old=fs.readFileSync(path.join(root,'dist/MioCiv_UI01_P02_4B_CANDIDATO.html')),next=fs.readFileSync(path.join(root,manifest.output));
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
assert.equal(hash(old),'ab3b014d59d5b2b4edd83780b41e2aa1d6769c0f789091960d463ea2174103c1');assert.equal(hash(next),'91b91b95191ff58725eface3f8df30235936477db61b5e0b63c8c9ac833f289a');
function runtime(bytes){
 const outer=bytes.toString('utf8'),payload=id=>outer.match(new RegExp('<script[^>]*id="'+id+'"[^>]*>([\\s\\S]*?)<\\/script>'))[1];
 const html=JSON.parse(payload('gameHtmlTemplate')),source=html.match(/<script[^>]*>(\/\* MIO CIV — PROTOTIPO[\s\S]*?)<\/script>/)[1].split('const RegionalLabResourceCards={')[0];
 const scripts=new Map([...html.matchAll(/<script\s+[^>]*id="([^"]+)"[^>]*>([\s\S]*?)<\/script>/g)].map(x=>[x[1],x[2]]));scripts.set('officialAtlasProjectData',payload('canonicalInitialProject'));
 const el=id=>({textContent:scripts.get(id)||'',value:'',addEventListener(){},classList:{add(){},remove(){},toggle(){},contains(){return false}},style:{},setAttribute(){},querySelector(){return null},querySelectorAll(){return []}});
 const document={getElementById:el,querySelector:()=>null,querySelectorAll:()=>[],addEventListener(){},createElement:()=>el(''),body:el('body')};
 const window={parent:{MioCivSaveManager:{},MioCivOperations:{}},addEventListener(){},location:{href:'http://fixture'}};
 const ctx=vm.createContext({console,window,document,structuredClone,TextEncoder,localStorage:{getItem(){return null}},setTimeout(){},clearTimeout(){},performance});
 const run=s=>vm.runInContext(s,ctx,{timeout:15000});run(source);
 run(`let seed=19;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};S=normalizeSave(baseState('excel'));S.origin.seen=true;S.origin.activated=true;S.eventLab.enabled=false;S.settings.technical=true;S.morale=20;S.regions.r1.civ.morale=20;S.priorities=Object.fromEntries(WORK_NAMES.map(k=>[k,k==='raccolta'||k==='costruzione'?1:0]));S.regions.r1.foodLots=[];FoodLotEngine.add(S.regions.r1,'gathering','seedsGrains',2000);FoodLotEngine.sync(S.regions.r1);S.regions.r1.wood=50;S.regions.r1.material=50;S.regions.r1.civ.infrastructure.ripari=2;S.regions.r1.civ.shelterRecovery={wood:.4,material:.2};`);
 return run;
}

// Controlled producer stress, not canonical full tick and not a browser/IndexedDB benchmark.
const checkpoints=[10,100,250,500,818];
function execute(bytes,label){
 const r=runtime(bytes);r(`S.day=1;S.regions.r1.civ.predatorInterruptions=[];S.regions.r1.civ.infrastructure.ripari=60;`);
 const samples=[];let workMs=0;
 for(let day=2;day<=818;day++){
  const t=performance.now();
  r(`S.day=${day};EnvironmentEngine.step(S.environment,S.world,S.day);DemographySeasonEngine.rolloverIfNeeded();{const region=S.regions.r1;if(region.pop<=0)throw Error('fixture extinct');const was=Object.fromEntries(Object.entries(S.regions).map(([k,v])=>[k,v.pop]));region.foodLots=[];FoodLotEngine.add(region,'gathering','seedsGrains',2000);FoodLotEngine.sync(region);region.wood=50;region.material=50;CivEngine.workRegion(region,'r1',['Primavera','Estate','Autunno','Inverno'][season()]);S.morale=CivEngine.worldMorale();WorkLifeObservations.finalMorale(S);DemographyObservations.capture(S,was);}`);
  workMs+=performance.now()-t;
  if(checkpoints.includes(day)){
   const v=r(`(()=>{const N=5,mean=fn=>{let total=0;for(let i=0;i<N;i++){const t=performance.now();fn();total+=performance.now()-t;}return total/N;};const raw=JSON.stringify(S),bytes=x=>new TextEncoder().encode(JSON.stringify(x)).length;return {day:S.day,pop:S.regions.r1.pop,rawBytes:new TextEncoder().encode(raw).length,registerBytes:Object.fromEntries(Object.entries(S.observations||{}).filter(([k,v])=>k!=='version').map(([k,v])=>[k,bytes(v)])),stringifyMs:mean(()=>JSON.stringify(S)),parseMs:mean(()=>JSON.parse(raw)),cloneMs:mean(()=>structuredClone(S)),raw};})()`);
   const raw=JSON.parse(v.raw);delete v.raw;if(raw.observations)delete raw.observations.protectionStock;v.parityHash=hash(Buffer.from(JSON.stringify(raw)));v.producerMs=workMs;workMs=0;samples.push(v);console.log('PERF01_VM_SAMPLE',label,JSON.stringify(v));
  }
 }
 return samples;
}
const b=execute(old,'P02.4B'),c=execute(next,'P02.4C');assert.deepEqual(b.map(x=>x.parityHash),c.map(x=>x.parityHash),'producer checkpoint parity');console.log('PERF01_VM_PASS',JSON.stringify({baseline:b,candidate:c}));
