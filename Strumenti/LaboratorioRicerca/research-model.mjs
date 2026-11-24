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
 function simulate(input={},runs=10000,seed=12345,includeCurve=false,eventPolicy=null){
  const c=config(input);
  if(!Number.isInteger(runs)||runs<1||runs>100000||!Number.isInteger(seed)||seed<0||seed>4294967295)throw Error("Runs/seed non validi");
  const policy=eventPolicy===null?null:{gap:eventPolicy.gap??0};
  if(policy&&(!Number.isInteger(policy.gap)||policy.gap<0||policy.gap>MAX_DAYS))throw Error("Intervallo eventi non valido");
  if(policy&&c.events.length>12)throw Error("Massimo 12 soglie informative");
  const diagnostic=policy?{counts:Array(c.events.length+1).fill(0),first:[],last:[],gaps:[],silences:[],suppressed:0,reached:0,discoveryWithoutNotice:0}:null;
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
   if(policy){
    let last=0,count=0;
    for(let j=0;j<hit.length;j++){const d=hit[j];if(d===null||found&&d>=end)continue;diagnostic.reached++;
     // A milestone is an observation, not a queue. If too close, skip it permanently.
     if(last&&(d===last||d-last<policy.gap)){hit[j]=null;diagnostic.suppressed++;continue;}
     if(last)diagnostic.gaps.push(d-last);else diagnostic.first.push(d);
     last=d;count++;
    }
    diagnostic.counts[count]++;if(last)diagnostic.last.push(last);
    if(found){if(!count)diagnostic.discoveryWithoutNotice++;diagnostic.silences.push(end-last);}
   }
   // Discovery takes precedence over an informative event on the same dawn.
   for(let j=0;j<hit.length;j++)if(hit[j]!==null&&(!found||hit[j]<end)){eventStats[j].count++;eventStats[j].sumDay+=hit[j];}
   if(found){discovered++;days.push(end);}totalDays+=end;totalWork+=active*w;
  }
  days.sort((a,b)=>a-b);
  const percentile=q=>{const i=Math.ceil(q*runs)-1;return i<days.length?days[i]:null;};
  const curve=[];if(includeCurve){let i=0;for(let d=1;d<=c.horizon;d++){while(i<days.length&&days[i]<=d)i++;if(d<=400||d===c.horizon||d%Math.max(1,Math.ceil(d/100))===0||[.1,.5,.9,.99].some(q=>d===percentile(q))||i===days.length&&curve.at(-1)?.rate!==i/runs)curve.push({day:d,rate:i/runs});}}
  function stats(a){a.sort((a,b)=>a-b);const q=p=>a.length?a[Math.ceil(p*a.length)-1]:null;return {samples:a.length,p10:q(.1),p50:q(.5),p90:q(.9)};}
  const eventDiagnostics=policy?{gap:policy.gap,countDistribution:diagnostic.counts.map((count,events)=>({events,count,rate:count/runs})),meanEvents:diagnostic.counts.reduce((s,n,i)=>s+n*i,0)/runs,noNoticeRate:diagnostic.counts[0]/runs,discoveredWithoutNoticeRate:discovered?diagnostic.discoveryWithoutNotice/discovered:null,firstNotice:stats(diagnostic.first),lastNotice:stats(diagnostic.last),betweenNotices:stats(diagnostic.gaps),lastNoticeToDiscovery:stats(diagnostic.silences),suppressed:diagnostic.suppressed,reached:diagnostic.reached}:null;
  return {...(policy?{eventDiagnostics}:{}),...(includeCurve?{curve}:{}),version:VERSION,config:c,runs,seed,discovered,censored:runs-discovered,discoveryRate:discovered/runs,percentiles:{p10:percentile(.1),p50:percentile(.5),p90:percentile(.9),p99:percentile(.99)},meanObservedDays:totalDays/runs,meanWork:totalWork/runs,meanWood:totalWork*c.wood/runs,meanMaterial:totalWork*c.material/runs,workPerActiveDay:w,progressPerActiveDay:gain,events:eventStats.map(e=>({threshold:e.threshold,rate:e.count/runs,meanDay:e.count?e.sumDay/e.count:null}))};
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
 function assessEvents(base={},scenarios=[],policies=[],runs=1000,seed=12345){
  if(!Array.isArray(policies)||!policies.length||policies.length>8)throw Error("Servono da 1 a 8 politiche informative");
  if(!Array.isArray(scenarios)||!scenarios.length||scenarios.length>12)throw Error("Servono da 1 a 12 comunità");
  if(!Number.isInteger(runs)||runs<1||runs>100000)throw Error("Numero prove non valido");
  const names=new Set(),allowed=["population","workforce","professionShare","skill","quota","availability","concurrent"];
  for(const s of scenarios){if(typeof s.name!=="string"||!s.name.trim()||names.has(s.name.trim()))throw Error("Nome comunità assente o duplicato");names.add(s.name.trim());for(const k of Object.keys(s.overrides||{}))if(!allowed.includes(k))throw Error("Parametro comunità non valido: "+k);}
  names.clear();let effort=0;
  const jobs=policies.map(p=>{if(typeof p.name!=="string"||!p.name.trim()||names.has(p.name.trim()))throw Error("Nome politica assente o duplicato");names.add(p.name.trim());if(!Array.isArray(p.events)||p.events.length>12)throw Error("Soglie politica non valide");if(!Number.isInteger(p.gap)||p.gap<0||p.gap>MAX_DAYS)throw Error("Intervallo eventi non valido");
   return {name:p.name,events:p.events,gap:p.gap,rows:scenarios.map(s=>{const c=config({...base,...s.overrides,events:p.events});if(c.availability>0&&c.availability<1&&paidWork(c)>1e-9)effort+=runs*c.horizon;return {name:s.name,c};})};
  });
  if(effort>50000000||runs*scenarios.length*policies.length>1000000)throw Error("Riduci prove, scenari o politiche: limite di elaborazione DEV");
  return {version:VERSION,runs,seed,policies:jobs.map(p=>({name:p.name,events:p.events,gap:p.gap,scenarios:p.rows.map(s=>({name:s.name,...simulate(s.c,runs,seed,false,{gap:p.gap})}))}))};
 }
 // LAB-06: serial research, one paid research budget, one shared calendar horizon.
 function simulateChain(base={},nodes=[],known=[],runs=10000,seed=12345){
  const c=config(base);
  if(!Array.isArray(nodes)||!nodes.length||nodes.length>24)throw Error("Servono da 1 a 24 tecnologie");
  if(!Array.isArray(known)||known.some(x=>typeof x!=="string"||!x)||new Set(known).size!==known.length)throw Error("Conoscenze iniziali non valide");
  if(!Number.isInteger(runs)||runs<1||runs>100000||!Number.isInteger(seed)||seed<0||seed>4294967295)throw Error("Runs/seed non validi");
  const ids=new Set(known),allowed=["complexity","threshold","learning","baseChance","chanceGrowth","maxChance","fullWork","initialProgress","wood","material","events"];
  const stages=nodes.map((n,i)=>{
   if(typeof n.id!=="string"||!n.id||ids.has(n.id))throw Error("Tecnologia duplicata o già nota: "+n.id);
   if(!Array.isArray(n.prerequisites)||n.prerequisites.some(p=>typeof p!=="string"||!ids.has(p)))throw Error("Prerequisiti mancanti o ordine non valido: "+n.id);
   for(const k of Object.keys(n.overrides||{}))if(!allowed.includes(k))throw Error("Parametro tecnologia non valido: "+k);
   ids.add(n.id);const cfg=config({...c,...n.overrides});const w=paidWork(cfg),gain=increment(cfg,w);
   let cdf=null;
   if(cfg.availability===1&&w>1e-9){cdf=[];let survival=1;for(let d=1;d<=c.horizon;d++){survival*=1-chance(cfg,cfg.initialProgress+d*gain,w);cdf.push(1-survival);if(survival===0)break;}}
   return {id:n.id,title:n.title||n.id,prerequisites:n.prerequisites,cfg,w,gain,cdf,index:i,started:0,completed:0,blocked:0,unfinished:0,startDays:[],finishDays:[],durations:[],work:0,wood:0,material:0};
  });
  if(c.availability>0&&c.availability<1&&runs*c.horizon>50000000)throw Error("Riduci prove o orizzonte: limite di 50 milioni di albe intermittenti");
  if(runs*stages.length>1000000)throw Error("Riduci prove o tecnologie: limite DEV");
  let completed=0,totalWork=0,totalWood=0,totalMaterial=0,totalDays=0;const finish=[];
  for(let i=0;i<runs;i++){
   let elapsed=0,all=true;
   for(const stage of stages){
    if(!all||elapsed>=c.horizon){stage.blocked++;all=false;continue;}
    stage.started++;stage.startDays.push(elapsed+1);
    const remaining=c.horizon-elapsed,random=rng((seed+Math.imul(i,2654435761)+Math.imul(stage.index,2246822519))>>>0);
    let d=remaining,active=0,found=false;
    if(stage.cdf){const u=random();let lo=0,hi=Math.min(remaining,stage.cdf.length);while(lo<hi){const mid=(lo+hi)>>>1;if(stage.cdf[mid]>u)hi=mid;else lo=mid+1;}found=lo<Math.min(remaining,stage.cdf.length);d=found?lo+1:remaining;active=d;}
    else if(stage.w>1e-9&&stage.cfg.availability>0){let p=stage.cfg.initialProgress;for(let a=1;a<=remaining;a++){if(random()>=stage.cfg.availability)continue;active++;p+=stage.gain;if(random()<chance(stage.cfg,p,stage.w)){found=true;d=a;break;}}}
    const work=active*stage.w,wood=work*stage.cfg.wood,material=work*stage.cfg.material;
    stage.work+=work;stage.wood+=wood;stage.material+=material;totalWork+=work;totalWood+=wood;totalMaterial+=material;elapsed+=d;
    if(found){stage.completed++;stage.finishDays.push(elapsed);stage.durations.push(d);}else{stage.unfinished++;all=false;}
   }
   totalDays+=elapsed;if(all){completed++;finish.push(elapsed);}
  }
  function quantiles(a,denominator){a.sort((a,b)=>a-b);const q=p=>a[Math.ceil(p*denominator)-1]??null;return {p10:q(.1),p50:q(.5),p90:q(.9),p99:q(.99)};}
  return {version:VERSION,mode:"serial",config:c,known:[...known],runs,seed,completed,censored:runs-completed,completionRate:completed/runs,percentiles:quantiles(finish,runs),meanObservedDays:totalDays/runs,meanWork:totalWork/runs,meanWood:totalWood/runs,meanMaterial:totalMaterial/runs,stages:stages.map(s=>({id:s.id,title:s.title,prerequisites:s.prerequisites,config:s.cfg,started:s.started,completed:s.completed,unfinished:s.unfinished,blocked:s.blocked,completionRate:s.completed/runs,startDays:quantiles(s.startDays,runs),finishDays:quantiles(s.finishDays,runs),durationAmongCompleted:s.completed?quantiles(s.durations,s.completed):null,meanWork:s.work/runs,meanWood:s.wood/runs,meanMaterial:s.material/runs}))};
 }

// LAB-07: deterministic expected cohorts; stochastic discovery/availability per trial.
 function simulateDynamic(base={},nodes=[],known=[],options={},runs=100,seed=12345){
  const c=config(base),o={morale:50,nutritionWork:1,fertilityFactor:1,craftShare:0,woodStock:20,materialStock:20,woodNet:.1,materialNet:.1,seasonalAmplitude:0,changes:[],...options};
  const bounded={morale:100,nutritionWork:1,fertilityFactor:1,craftShare:1,seasonalAmplitude:1};
  for(const k of Object.keys(o))if(!["morale","nutritionWork","fertilityFactor","craftShare","woodStock","materialStock","woodNet","materialNet","seasonalAmplitude","changes"].includes(k))throw Error("Parametro dinamico sconosciuto: "+k);
  for(const k of Object.keys(bounded))if(!Number.isFinite(o[k])||o[k]<0||o[k]>bounded[k])throw Error("Parametro dinamico non valido: "+k);
  for(const k of ["woodStock","materialStock","woodNet","materialNet"])if(!Number.isFinite(o[k])||o[k]<0)throw Error("Scorte o apporti non validi: "+k);
  if(!Number.isInteger(runs)||runs<1||runs>100000||!Number.isInteger(seed)||seed<0||seed>4294967295||runs*c.horizon>50000000)throw Error("Limite DEV: 50 milioni di albe per studio; riduci prove o orizzonte");
  if(!Array.isArray(nodes)||!nodes.length||nodes.length>24||!Array.isArray(known)||known.some(x=>typeof x!=="string"||!x)||new Set(known).size!==known.length)throw Error("Catena non valida");
  const seen=new Set(known),allowed=["complexity","threshold","learning","baseChance","chanceGrowth","maxChance","fullWork","initialProgress","wood","material","events"];
  const stages=nodes.map(n=>{if(typeof n.id!=="string"||!n.id||seen.has(n.id)||!Array.isArray(n.prerequisites)||n.prerequisites.some(p=>!seen.has(p)))throw Error("Prerequisiti o ordine non validi: "+n.id);for(const k of Object.keys(n.overrides||{}))if(!allowed.includes(k))throw Error("Parametro tecnologia non valido: "+k);seen.add(n.id);return {id:n.id,title:n.title||n.id,cfg:config({...c,...n.overrides}),started:0,completed:0,days:[],work:0,wood:0,material:0};});
  if(!Array.isArray(o.changes)||o.changes.length>100)throw Error("Variazioni non valide");
  const changeKeys=["morale","nutritionWork","fertilityFactor","craftShare","seasonalAmplitude","woodNet","materialNet","professionShare","availability","quota"];
  const changes=new Map();let previous=0;for(const row of o.changes){if(!Number.isInteger(row.day)||row.day<=previous||row.day>c.horizon||!row.set||typeof row.set!=="object")throw Error("Variazioni: albe crescenti nell'orizzonte");for(const [k,v] of Object.entries(row.set)){if(!changeKeys.includes(k)||!Number.isFinite(v)||v<0||v>(bounded[k]??(["professionShare","availability","quota"].includes(k)?1:Infinity)))throw Error("Variazione non valida: "+k);}changes.set(row.day,row.set);previous=row.day;}
  const months=1212,arr=new Float64Array(months),mort=new Float64Array(months),fert=new Float64Array(months),workers=new Float64Array(months);
  const ratios=[[0,6,18],[6,12,13],[12,16,9],[16,40,40],[40,50,10],[50,60,7],[60,70,2.1],[70,80,.75],[80,90,.15]];
  const mortality=[[0,1,.17],[1,5,.05],[5,12,.022],[12,16,.008],[16,40,.011],[40,50,.018],[50,60,.035],[60,70,.07],[70,80,.14],[80,90,.24],[90,101,.38]];
  const fertility=[[16,20,.05],[20,25,.18],[25,30,.225],[30,35,.205],[35,40,.13],[40,45,.04],[45,50,.004]];
  const bands=[[0,6,0],[6,12,.25],[12,16,.6],[16,50,1],[50,60,.8],[60,101,.5]];
  for(const [a,b,w] of ratios)for(let i=a*12;i<b*12;i++)arr[i]=c.population*w/100/((b-a)*12);
  for(let i=0;i<months;i++){const age=i/12;mort[i]=Math.pow(1-mortality.find(([a,b])=>age>=a&&age<b)[2],1/12);fert[i]=(fertility.find(([a,b])=>age>=a&&age<b)?.[2]??0)*.488/12;workers[i]=bands.find(([a,b])=>age>=a&&age<b)[2];}
  let population=0,theoretical=0;function summarize(){population=0;theoretical=0;for(let i=0;i<months;i++){population+=arr[i];theoretical+=arr[i]*workers[i];}}summarize();
  let env={...o,professionShare:c.professionShare,availability:c.availability,quota:c.quota},skill=c.skill;const trajectory=[],profile=[];
  function snapshot(day){profile.push({day,population,workforce:theoretical,skill,morale:env.morale});}snapshot(0);
  for(let day=1;day<=c.horizon;day++){
   Object.assign(env,changes.get(day)||{});
   if(day%30===0){let births=0;for(let i=0;i<months;i++){births+=arr[i]*fert[i];arr[i]*=mort[i];}births*=env.fertilityFactor*(.95+env.morale/1000);arr[months-1]+=arr[months-2];for(let i=months-2;i>=1;i--)arr[i]=arr[i-1];arr[0]=births;summarize();}
   const moraleFactor=.9+env.morale/500,work=theoretical*env.nutritionWork*moraleFactor,practice=work>0?Math.min(1,env.professionShare+env.craftShare):0;
   const seasonal=1+env.seasonalAmplitude*Math.cos(2*Math.PI*(day-135)/360);
   trajectory.push({population,skill,work,professionShare:env.professionShare,quota:env.quota,availability:env.availability,woodNet:env.woodNet*seasonal,materialNet:env.materialNet*seasonal});
   skill=Math.max(0,Math.min(100,skill+(practice>1e-6?.001*practice*(1-skill/100)*moraleFactor:-.002*skill/100)));
   if(day%360===0||day===c.horizon)snapshot(day);
  }
  let completed=0,totalWork=0,totalWood=0,totalMaterial=0,totalDays=0,totalNoWork=0,totalStockLimited=0,totalPop=0,totalSkill=0,totalWoodEnd=0,totalMaterialEnd=0;const endDays=[];
  for(let i=0;i<runs;i++){
   const random=rng((seed+Math.imul(i,2654435761))>>>0);let index=0,p=stages[0].cfg.initialProgress,wood=o.woodStock,material=o.materialStock,elapsed=0;stages[0].started++;
   for(let day=1;day<=c.horizon;day++){const t=trajectory[day-1],s=stages[index],cfg=s.cfg;wood+=t.woodNet;material+=t.materialNet;
    const current={...cfg,population:t.population,workforce:t.population?t.work/t.population:0,skill:t.skill,professionShare:t.professionShare,quota:cfg.mode==="current"?.1:t.quota};
    const budget=paidWork(current),available=paidWork(current,{wood,material}),active=t.availability===1||t.availability>0&&random()<t.availability,w=active?available:0;
    if(w<=1e-9)totalNoWork++;if(active&&available+1e-9<budget)totalStockLimited++;
    const wc=w*cfg.wood,mc=w*cfg.material;wood=Math.max(0,wood-wc);material=Math.max(0,material-mc);s.work+=w;s.wood+=wc;s.material+=mc;totalWork+=w;totalWood+=wc;totalMaterial+=mc;elapsed=day;
    p+=increment(current,w);
    if(w>1e-9&&random()<chance(current,p,w)){s.completed++;s.days.push(day);index++;if(index===stages.length){completed++;endDays.push(day);break;}if(day<c.horizon){stages[index].started++;p=stages[index].cfg.initialProgress;}}
   }
   const end=trajectory[elapsed-1];totalDays+=elapsed;totalPop+=end.population;totalSkill+=end.skill;totalWoodEnd+=wood;totalMaterialEnd+=material;
  }
  function quantiles(a){a.sort((x,y)=>x-y);const q=p=>a[Math.ceil(p*runs)-1]??null;return {p10:q(.1),p50:q(.5),p90:q(.9),p99:q(.99)};}
  return {version:VERSION,mode:"dynamic-expected-cohorts",config:c,options:o,known:[...known],runs,seed,completed,censored:runs-completed,completionRate:completed/runs,percentiles:quantiles(endDays),meanObservedDays:totalDays/runs,meanWork:totalWork/runs,meanWood:totalWood/runs,meanMaterial:totalMaterial/runs,meanNoWorkDays:totalNoWork/runs,meanStockLimitedDays:totalStockLimited/runs,meanEndPopulation:totalPop/runs,meanEndSkill:totalSkill/runs,meanEndWood:totalWoodEnd/runs,meanEndMaterial:totalMaterialEnd/runs,profile,stages:stages.map(s=>({id:s.id,title:s.title,started:s.started,completed:s.completed,blocked:runs-s.started,unfinished:s.started-s.completed,finishDays:quantiles(s.days),meanWork:s.work/runs,meanWood:s.wood/runs,meanMaterial:s.material/runs}))};
 }
 return {VERSION,YEAR,MAX_DAYS,defaults,config,paidWork,increment,chance,simulate,compare,assessEvents,simulateChain,simulateDynamic};
})();
