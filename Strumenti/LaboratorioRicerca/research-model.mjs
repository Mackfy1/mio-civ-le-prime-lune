/* Pure research laboratory model; no game state or DOM. */
export const ResearchLab = (function engine(){
 const VERSION="0.1.0", YEAR=360, MAX_DAYS=108000;
 const defaults={mode:"experimental",quota:.1,learning:.75,exponent:.5,complexity:3,threshold:8,baseChance:.01,chanceGrowth:.005,maxChance:.35,fullWork:.5,skillLearningMin:.5,skillLearningMax:1.5,skillDiscoveryMin:.75,skillDiscoveryMax:1.25,wood:.3,material:.2,initialProgress:1,availability:1,concurrent:1,population:40,workforce:.65,professionShare:.1,skill:38,horizon:MAX_DAYS,events:[2,4,6,8]};
 function config(input={}){
  for(const k of Object.keys(input))if(!Object.hasOwn(defaults,k))throw Error("Parametro sconosciuto: "+k);
  const c={...defaults,...input};
  if(!["current","experimental"].includes(c.mode))throw Error("Modello non valido");
  for(const k of Object.keys(defaults))if(typeof defaults[k]==="number"&&(!Number.isFinite(c[k])||c[k]<0))throw Error("Valore non valido: "+k);
  for(const k of ["quota","baseChance","maxChance","availability","workforce","professionShare","exponent"])if(c[k]>1)throw Error("Fuori intervallo: "+k);
  if(c.skill>100||c.complexity<=0||c.fullWork<=0||c.baseChance>c.maxChance||c.concurrent<1||!Number.isInteger(c.concurrent)||!Number.isInteger(c.horizon)||c.horizon<1||c.horizon>MAX_DAYS)throw Error("Configurazione fuori intervallo");
  if(!Array.isArray(c.events)||c.events.some((v,i)=>!Number.isFinite(v)||v<=0||(i&&v<=c.events[i-1])))throw Error("Soglie eventi non valide");
  if(c.mode==="current")Object.assign(c,{quota:.1,learning:.75,threshold:8,baseChance:.01,chanceGrowth:.005,maxChance:.35,fullWork:.5,complexity:1});
  return c;
 }
 function paidWork(c,stock={wood:Infinity,material:Infinity}){
  const budget=c.population*c.workforce*c.professionShare*c.quota/c.concurrent;
  return Math.max(0,Math.min(budget,c.wood?stock.wood/c.wood:Infinity,c.material?stock.material/c.material:Infinity));
 }
 function increment(c,w){
  if(w<=1e-9)return 0;
  if(c.mode==="current")return Math.min(.6,w*.75);
  const r=w<=1?w:Math.pow(w,c.exponent);
  return c.learning*r*(c.skillLearningMin+(c.skillLearningMax-c.skillLearningMin)*c.skill/100)/c.complexity;
 }
 function chance(c,p,w){
  if(w<=1e-9||p<c.threshold)return 0;
  const base=c.baseChance+(p-c.threshold)*c.chanceGrowth;
  const f=Math.min(1,w/c.fullWork);
  if(c.mode==="current")return Math.min(c.maxChance,base)*f;
  return Math.min(c.maxChance,base*(c.skillDiscoveryMin+(c.skillDiscoveryMax-c.skillDiscoveryMin)*c.skill/100)*f);
 }
 function rng(seed){let a=seed>>>0;return ()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};}
 function simulate(input={},runs=10000,seed=12345,includeCurve=false){
  const c=config(input);
  if(!Number.isInteger(runs)||runs<1||runs>100000||!Number.isInteger(seed)||seed<0||seed>4294967295)throw Error("Runs/seed non validi");
  const w=paidWork(c),gain=increment(c,w),days=[],eventStats=c.events.map(p=>({threshold:p,count:0,sumDay:0}));let totalWork=0,totalDays=0,discovered=0;
  // Controlled scenario: availability is a Bernoulli draw; no progress or cost on inactive days.
  // With uninterrupted supply, precompute survival CDF once, then inverse sample.
  let cdf=null;
  if(c.availability===1&&w>1e-9){cdf=[];let s=1;for(let d=1;d<=c.horizon;d++){s*=1-chance(c,c.initialProgress+d*gain,w);cdf.push(1-s);if(s===0)break;}}
  for(let i=0;i<runs;i++){
   const random=rng((seed+Math.imul(i,2654435761))>>>0);
   let end=c.horizon,active=0,found=false,hit=Array(c.events.length).fill(null);
   if(cdf){const u=random();let lo=0,hi=cdf.length;while(lo<hi){const mid=(lo+hi)>>>1;if(cdf[mid]>=u)hi=mid;else lo=mid+1;}found=lo<cdf.length;end=found?lo+1:c.horizon;active=end;for(let j=0;j<hit.length;j++){const d=gain>0?Math.ceil(c.events[j]/gain):Infinity;if(d<=end)hit[j]=d;}}
   else if(w>1e-9&&c.availability>0){let p=c.initialProgress,experimental=0;for(let d=1;d<=c.horizon;d++){if(random()>=c.availability)continue;active++;experimental+=gain;p+=gain;for(let j=0;j<hit.length;j++)if(hit[j]===null&&experimental>=c.events[j])hit[j]=d;if(random()<chance(c,p,w)){found=true;end=d;break;}}}
   // Discovery takes precedence over an informative event on the same dawn.
   for(let j=0;j<hit.length;j++)if(hit[j]!==null&&(!found||hit[j]<end)){eventStats[j].count++;eventStats[j].sumDay+=hit[j];}
   if(found){discovered++;days.push(end);}totalDays+=end;totalWork+=active*w;
  }
  days.sort((a,b)=>a-b);
  const percentile=q=>{const i=Math.ceil(q*runs)-1;return i<days.length?days[i]:null;};
  const curve=[];if(includeCurve){let i=0;for(let d=1;d<=c.horizon;d++){while(i<days.length&&days[i]<=d)i++;if(d<=400||d===c.horizon||d%Math.max(1,Math.ceil(d/100))===0||[.1,.5,.9,.99].some(q=>d===percentile(q))||i===days.length&&curve.at(-1)?.rate!==i/runs)curve.push({day:d,rate:i/runs});}}
  return {...(includeCurve?{curve}:{}),version:VERSION,config:c,runs,seed,discovered,censored:runs-discovered,discoveryRate:discovered/runs,percentiles:{p10:percentile(.1),p50:percentile(.5),p90:percentile(.9),p99:percentile(.99)},meanObservedDays:totalDays/runs,meanWork:totalWork/runs,meanWood:totalWork*c.wood/runs,meanMaterial:totalWork*c.material/runs,workPerActiveDay:w,progressPerActiveDay:gain,events:eventStats.map(e=>({threshold:e.threshold,rate:e.count/runs,meanDay:e.count?e.sumDay/e.count:null}))};
 }
 function compare(base={},scenarios=[],runs=10000,seed=12345){
  if(!Array.isArray(scenarios)||scenarios.length<2||scenarios.length>12)throw Error("Servono da 2 a 12 scenari");
  const allowed=["population","workforce","professionShare","skill","quota","availability","concurrent"];
  const names=new Set();let effort=0;
  const rows=scenarios.map(s=>{
   if(typeof s.name!=="string"||!s.name.trim()||s.name.length>80||names.has(s.name.trim()))throw Error("Nome scenario assente o duplicato");
   names.add(s.name.trim());const overrides=s.overrides||{};
   for(const k of Object.keys(overrides))if(!allowed.includes(k))throw Error("Parametro scenario non valido: "+k);
   const c=config({...base,...overrides});if(c.availability>0&&c.availability<1&&paidWork(c)>1e-9)effort+=runs*c.horizon;
   return {name:s.name.trim(),config:c};
  });
  if(effort>50000000)throw Error("Riduci prove o orizzonte: limite complessivo di 50 milioni di albe intermittenti");
  return {version:VERSION,runs,seed,scenarios:rows.map(s=>({name:s.name,...simulate(s.config,runs,seed,true)}))};
 }
 return {VERSION,YEAR,MAX_DAYS,defaults,config,paidWork,increment,chance,simulate,compare};
})();
