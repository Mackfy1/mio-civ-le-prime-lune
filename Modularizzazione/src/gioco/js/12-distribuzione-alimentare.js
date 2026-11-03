const FoodDistributionEngine={
 RULES:{
  pari:{name:'Condividere la scarsità',description:'Ogni fascia d’età riceve la stessa percentuale del proprio fabbisogno. I sacrifici vengono ripartiti proporzionalmente.'},
  giovani:{name:'Prima i giovani',description:'I giovani fino a 15 anni vengono nutriti per primi. Solo il cibo rimasto raggiunge gli adulti e gli anziani.'},
  adulti:{name:'Sostenere gli adulti',description:'Le persone fra 16 e 59 anni ricevono il cibo per prime. È una priorità per età, non un conteggio di mestieri o lavoratori effettivi.'},
  fragili:{name:'Proteggere i più fragili',description:'I bambini da 0 a 5 anni e le persone di 60 anni o più ricevono priorità. Le altre fasce dividono il resto.'}
 },
 initial(){return {rule:'pari',decided:false,day:null,origin:null};},
 normalize(raw){const x=raw&&typeof raw==='object'?{...this.initial(),...raw}:this.initial();
  if(!Object.hasOwn(this.RULES,x.rule))x.rule='pari';x.decided=Boolean(x.decided);return x;},
 current(){return this.normalize(S?.foodCustom).rule;},
 label(rule){return this.RULES[rule]?.name||this.RULES.pari.name;},
 plan(c,available,workPlan=null){
  if(S?.social?.collectiveChoice?.effect?.type==='priorita_cacciatori')return this.hunterPlan(c,available,workPlan);
  const bands=DemographyV119.summary(c),needs=bands.map(b=>Math.max(0,b.food));
  const total=needs.reduce((a,b)=>a+b,0),supply=clamp(Number(available)||0,0,total),rule=this.current(),received=Array(6).fill(0);
  // L'Uno e i Molti può garantire una prima quota comune senza annullare il
  // diritto alimentare precedente. La quota non può superare il cibo disponibile.
  const cChoice=S?.social?.collectiveChoice;
  const sharedFloor=cChoice?.effect?.type==='garanzia_razione'?clamp(Number(cChoice.effect.floor)||0,0,1):0;
  const baseFraction=total>0?Math.min(sharedFloor,supply/total):0;
  needs.forEach((n,i)=>received[i]=n*baseFraction);
  const remainder=Math.max(0,supply-received.reduce((a,b)=>a+b,0));
  if(rule==='pari'){
   const fraction=total>0?remainder/total:0;
   needs.forEach((n,i)=>received[i]+=n*fraction);
  }else{
   const tiers=rule==='giovani'?[[0,1,2],[3,4,5]]:rule==='adulti'?[[3,4],[0,1,2,5]]:[[0,5],[1,2,3,4]];
   let remaining=remainder;
   for(const indices of tiers){
    const tierNeed=indices.reduce((sum,i)=>sum+Math.max(0,needs[i]-received[i]),0);
    const portion=Math.min(remaining,tierNeed),fraction=tierNeed>0?portion/tierNeed:0;
    indices.forEach(i=>received[i]+=(needs[i]-received[i])*fraction);
    remaining=Math.max(0,remaining-portion);
   }
  }
  const ratios=needs.map((n,i)=>n>1e-12?clamp(received[i]/n,0,1):1);
  return {rule,sharedFloor,needs,received,ratios,required:total,consumed:received.reduce((a,b)=>a+b,0)};
 },
 // Diritti alimentari: eccezione per chi ha svolto la caccia nell'alba
 // corrente. Una quota è sempre sottratta alle stesse provviste reali.
 hunterPlan(c,available,workPlan){
  const sexes=DemographySex.ensure(c),needs=Array.from({length:6},()=>({m:0,f:0})),received=Array.from({length:6},()=>({m:0,f:0}));
  const hunters=Array.from({length:6},()=>({m:0,f:0})),hunterFed=Array.from({length:6},()=>({m:0,f:0}));
  for(let b=0;b<6;b++)for(const sex of ['m','f']){
   const band=AGE_BANDS_V119[b];let people=0;
   for(let i=band.from*12;i<Math.min(DemographyV119.months,band.to*12);i++)people+=sexes[sex][i];
   needs[b][sex]=people*band.food*EXCEL_CIV_MODEL.baseFood;
  }
  for(const g of workPlan?.cohorts||[]){const b=AGE_BANDS_V119.findIndex(x=>x.name===g.band);if(b<0||g.capacity<=0||!g.jobs?.caccia)continue;
   const activeFraction=clamp(g.jobs.caccia/g.capacity,0,1);
   // Stimiamo i partecipanti effettivi; non confondiamo unità di lavoro con persone.
   const people=Math.min(g.people,Math.round(g.people*activeFraction));
   hunters[b][g.sex]+=people*AGE_BANDS_V119[b].food*EXCEL_CIV_MODEL.baseFood;
  }
  const total=needs.reduce((sum,n)=>sum+n.m+n.f,0),supply=clamp(Number(available)||0,0,total);
  let remaining=supply;
  const requested=hunters.reduce((sum,h)=>sum+h.m+h.f,0),first=Math.min(remaining,requested);
  if(requested>0){for(let b=0;b<6;b++)for(const sex of ['m','f']){
    hunterFed[b][sex]=first*hunters[b][sex]/requested;
    received[b][sex]+=hunterFed[b][sex];
   }remaining-=first;
  }
  const weights=needs.map((n,b)=>({b,m:Math.max(0,n.m-received[b].m),f:Math.max(0,n.f-received[b].f)}));
  const tiers=this.current()==='pari'?[[0,1,2,3,4,5]]:this.current()==='giovani'?[[0,1,2],[3,4,5]]:this.current()==='adulti'?[[3,4],[0,1,2,5]]:[[0,5],[1,2,3,4]];
  for(const tier of tiers){const need=tier.reduce((sum,b)=>sum+weights[b].m+weights[b].f,0),portion=Math.min(remaining,need),f=need?portion/need:0;
   for(const b of tier)for(const sex of ['m','f'])received[b][sex]+=weights[b][sex]*f;
   remaining=Math.max(0,remaining-portion);
  }
  const bandNeeds=needs.map(n=>n.m+n.f),bandReceived=received.map(n=>n.m+n.f);
  const ratios=bandNeeds.map((n,i)=>n>1e-12?clamp(bandReceived[i]/n,0,1):1);
  const ratiosBySex={m:needs.map((n,i)=>n.m>1e-12?clamp(received[i].m/n.m,0,1):1),f:needs.map((n,i)=>n.f>1e-12?clamp(received[i].f/n.f,0,1):1)};
  return {rule:this.current(),sharedFloor:0,needs:bandNeeds,received:bandReceived,ratios,ratiosBySex,
   hunterNeed:requested,hunterReceived:first,hunterPeople:hunters.reduce((s,h,b)=>s+(h.m+h.f)/Math.max(1e-9,AGE_BANDS_V119[b].food*EXCEL_CIV_MODEL.baseFood),0),
   required:total,consumed:bandReceived.reduce((a,b)=>a+b,0)};
 },
 bandAtMonth(month){return month<72?0:month<144?1:month<192?2:month<600?3:month<720?4:5;},
 fedBirths(c,plan){const {men}=DemographySex.reproductive(c);if(men<=0)return 0;
  return c.sexMonths.f.reduce((n,count,i)=>n+count*DemographyV119.fertilityAnnual(i)*(plan.ratiosBySex?.f?.[this.bandAtMonth(i)]??plan.ratios[this.bandAtMonth(i)]),0);},
 event(){const pact=S.social?.firstPact,exp=ExperienceEngine.ensure();
  const pactLine=pact?`Da quando la comunità ha riconosciuto «${pact.name}», è diventato più chiaro che conservare o procurare il cibo non basta: bisogna anche decidere come dividerlo.`:'Finora le provviste sono state divise secondo il bisogno di ciascuno, senza una regola ricordata dalle generazioni.';
  const memory=exp.scarcityDays>0?'Alcune albe di scarsità hanno mostrato quanto questo problema possa essere concreto.':'Anche se il campo non ha conosciuto una carestia recente, la comunità conosce il rischio di una stagione con poche risorse.';
  return {title:'A chi dare il primo boccone',text:`${pactLine}

${memory} Gli anziani e i bambini non hanno gli stessi bisogni degli adulti. Ma quando le provviste non basteranno per tutti, qualcuno dovrà scegliere a chi dare la prima razione.

Quale impegno dovrà essere ricordato quando il cibo scarseggia?`,choices:[
   ['Condividere la scarsità','Tutti riceveranno la stessa parte del proprio fabbisogno, per quanto poco sia.', 'pari','Razioni proporzionali per ciascuna delle sei fasce.'],
   ['Dare da mangiare prima ai giovani','I bambini e i ragazzi saranno nutriti prima degli adulti, fino a quindici anni.', 'giovani','Fasce 0–5, 6–11, 12–15 prioritarie; il resto alle altre fasce.'],
   ['Sostenere prima gli adulti','La comunità privilegerà le persone adulte, sperando che possano continuare a sostenere tutti.', 'adulti','Fasce 16–49 e 50–59 prioritarie; non usa incarichi lavorativi individuali.'],
   ['Proteggere i più piccoli e gli anziani','I bambini ancora piccoli e le persone più anziane avranno precedenza quando il cibo manca.', 'fragili','Fasce 0–5 e 60+ prioritarie; il resto alle altre fasce.']
  ].map(ch=>{const mapping=S.unifiedCatalog?.events?.find(e=>e.id==='primo-boccone')?.foodChoiceRules;const rule=mapping?.[ch[2]]??ch[2];if(rule===ch[2])return ch;return [`${ch[0]} · ${this.label(rule)}`,`La scelta applicherà realmente: ${this.RULES[rule].description}`,ch[2],`Diritto alimentare effettivo: ${this.label(rule)}.`];})};
 },
 choose(rule){if(!Object.hasOwn(this.RULES,rule))return '';
  const decision=S.foodCustom=this.normalize(S.foodCustom);decision.rule=rule;decision.decided=true;decision.day=S.day;
  decision.origin={kind:'consuetudine',name:'A chi dare il primo boccone'};
  const record=`${this.label(rule)}. ${this.RULES[rule].description}`;
  const social=S.social=SocialEngine.normalize(S.social);
  social.customs.push({id:'ripartizione-cibo-v121',day:S.day,name:this.label(rule),kind:'diritto alimentare',origin:'A chi dare il primo boccone',status:'precedente',effect:{type:'ripartizione_alimentare',rule}});
  SocialEngine.remember('diritti-alimentari',record);
  note('cronaca','Un accordo sulle razioni',record);
  return record;
 }
};

/* v1.39 — Salute della comunità.
 * Ogni ferita rappresenta UNA persona intera. La riserva è locale;
 * niente operatori sanitari autonomi né trasferimenti impliciti di lavoro.
 * Le malattie/epidemie sono riservate a eventi futuri, NON simulate quotidianamente.
 */
const HealthEngine={
 config:{routinePerPerson:.0005,need:{lieve:.045,seria:.12,grave:.28},days:{lieve:7,seria:20,grave:42},
   workLoss:{lieve:.25,seria:.65,grave:1},careSpeed:.40,
   complication:{lieve:0,seria:.00035,grave:.004},treatedComplicationFactor:.40},
 kinds:['lieve','seria','grave'],
 policy(){return S?.carePolicy==='tutti'?'tutti':'tutti';},
 normalize(c,pop=null){
  if(!Array.isArray(c.wounds))c.wounds=[];
  // Migrazione v1.38: preserva il tempo residuo delle ferite realmente esistenti.
  if(Array.isArray(c.predatorWounds)){
   for(const old of c.predatorWounds){const remaining=Math.max(0,Math.ceil((Number(old.until)||S.day)-S.day+1));
    if(remaining>0)c.wounds.push({severity:'lieve',remaining,origin:'predatore',species:old.species||'',created:Number(old.day)||S.day,ageBand:null});}
   delete c.predatorWounds;
  }
  c.wounds=c.wounds.filter(x=>x&&typeof x==='object').map(x=>({
   severity:this.kinds.includes(x.severity)?x.severity:'lieve',
   remaining:clamp(Number(x.remaining)||0,0,360),origin:String(x.origin||'incidente'),
   species:String(x.species||''),created:Number(x.created)||S.day,ageBand:Number.isInteger(x.ageBand)&&x.ageBand>=0&&x.ageBand<6?x.ageBand:null
  })).filter(x=>x.remaining>0);
  if(pop!==null){const adultTotal=DemographyV119.summary(c).slice(3).reduce((n,b)=>n+b.persons,0);
   const limit=Math.max(0,Math.floor(Number(pop)||0));
   if(c.wounds.length>limit)c.wounds=c.wounds.slice(0,limit);
  }
  if(!c.lastHealth||typeof c.lastHealth!=='object')c.lastHealth={routine:0,treatment:0,treated:0,healed:0,complications:0,day:0};
  return c.wounds;
 },
 add(r,severity,origin='incidente',species=''){
  const c=CivEngine.ensure(r),w=this.normalize(c,r.pop),adultTotal=DemographyV119.summary(c).slice(3).reduce((n,b)=>n+b.persons,0);
  if(w.filter(x=>x.ageBand===null||x.ageBand>=3).length>=adultTotal||!adultTotal)return false;
  const kind=this.kinds.includes(severity)?severity:'lieve';
  w.push({severity:kind,remaining:this.config.days[kind],origin,species,created:S.day,ageBand:null});
  return true;
 },
 addFood(r,severity,ageBand){
  const c=CivEngine.ensure(r),w=this.normalize(c,r.pop),bands=DemographyV119.summary(c);
  const idx=Math.floor(Number(ageBand));
  if(!Number.isInteger(idx)||idx<0||idx>=bands.length)return false;
  const occupied=w.filter(x=>x.ageBand===idx||(x.ageBand===null&&idx===3)).length;
  if(occupied>=Math.floor(bands[idx].persons)||w.length>=r.pop)return false;
  w.push({severity:this.kinds.includes(severity)?severity:'lieve',remaining:this.config.days[severity]||7,origin:'alimentazione',species:'',created:S.day,ageBand:idx});
  return true;
 },
 workersLost(c){const arr=this.normalize(c);return arr.reduce((n,w)=>n+(w.ageBand===null||w.ageBand>=3?this.config.workLoss[w.severity]:0),0);},
 totals(c){const wounds=this.normalize(c),bySeverity={lieve:0,seria:0,grave:0};for(const w of wounds)bySeverity[w.severity]++;
  return {count:wounds.length,...bySeverity};},
 // Il personale che si trasferisce porta con sé le proprie ferite;
 // i migranti non ricevono persone «nuove» dal sistema sanitario.
 depart(c,people,before,all=false){
  const wounds=this.normalize(c),count=Math.max(0,Math.floor(Number(people)||0));
  if(!count||!wounds.length)return [];
  if(all||count>=before){const moving=wounds.map(w=>({...w}));c.wounds=[];return moving;}
  const rng=DemographyDiscrete.random('feriti-in-trasferimento',S.day,count,before,wounds.length);
  const remaining=[],moving=[];const chance=clamp(count/Math.max(1,before),0,1);
  for(const w of wounds)(rng()<chance?moving:remaining).push(w);
  c.wounds=remaining;return moving;
 },
 arrive(c,manifest,arrived,departed){
  if(!Array.isArray(manifest)||!manifest.length)return;
  this.normalize(c);
  const available=Math.max(0,Math.floor(Number(arrived)||0));
  const survivors=Math.min(manifest.length,Math.floor(manifest.length*available/Math.max(1,Number(departed)||1)));
  for(const w of manifest.slice(0,survivors))if(this.kinds.includes(w.severity))c.wounds.push({...w});
  this.normalize(c,DemographyV119.total(c));
 },
 step(r){
  const c=CivEngine.ensure(r),wounds=this.normalize(c,r.pop),q=this.config;
  const stock=Math.max(0,Number(r.medicinal)||0);
  // «Cure per tutti»: quando le scorte non bastano la stessa frazione
  // di trattamento è disponibile ad ogni ferito, senza triage nascosto.
  // Le necessità delle persone ferite PRECEDONO l'uso quotidiano ordinario.
  const required=wounds.reduce((n,w)=>n+q.need[w.severity],0),treatment=Math.min(stock,required);
  const coverage=required>0?clamp(treatment/required,0,1):0;
  // Uso minutissimo per piccoli disturbi e preparazioni domestiche,
  // soltanto con le piante che restano dopo l'assistenza ai feriti.
  const routine=Math.min(Math.max(0,stock-treatment),Math.max(0,r.pop)*q.routinePerPerson);
  r.medicinal=Math.max(0,stock-treatment-routine);
  const skill=clamp(Number(c.skills?.piante)||0,0,100);
  const extra=q.careSpeed*(.75+.5*skill/100)*coverage;
  let healed=0,complications=0;const fatalOrigins={};const fatalCandidates=[];const keep=[];
  const rng=DemographyDiscrete.random('salute',S?.world?.seed||0,S.day,r.id,wounds.length);
  for(const w of wounds){
   // Un rischio di complicazioni, non un nuovo motore di malattie.
   const risk=q.complication[w.severity]*(1-coverage*(1-q.treatedComplicationFactor));
   if(rng()<risk){complications++;fatalCandidates.push({origin:w.origin,species:w.species,created:w.created,ageBand:w.ageBand});continue;}
   w.remaining=Math.max(0,w.remaining-(1+extra));
   if(w.remaining<=0)healed++;else keep.push(w);
  }
  c.wounds=keep;
  if(complications>0){
   // Fallire prima di modificare le coorti se la provenienza delle ferite non e tracciabile.
   for(const [index,w] of fatalCandidates.entries())if(typeof w.origin!=='string'||!w.origin.trim()||w.origin==='unknown')throw new Error(`Salute: origine mancante per possibile decesso ${index+1} a ${r.id}, alba ${S.day}.`);
   let deaths=0;const actualFatal=[];
   for(const candidate of fatalCandidates){
    // Le complicazioni alimentari non possono uccidere adulti al posto di bambini:
    // usa la fascia d'eta' originaria, quando disponibile.
    const b=candidate.ageBand;
    if(b!==null&&b!==undefined){
     const before=DemographyV119.summary(c)[b]?.persons||0;
     if(before<=0)continue;
     const sexes=DemographySex.ensure(c),band=AGE_BANDS_V119[b];
     const first=band.from*12,last=Math.min(DemographyV119.months,band.to*12);
     let found=-1;for(let age=first;age<last;age++)if((sexes.m[age]||0)+(sexes.f[age]||0)>0){found=age;break;}
     if(found<0)continue;
     if(sexes.m[found]>0)sexes.m[found]--;else sexes.f[found]--;
     DemographySex.sync(c);deaths++;actualFatal.push(candidate);
    }else{
     const removed=DemographyV119.extract(c,1,'adult');
     if(removed.length){deaths++;actualFatal.push(candidate);}
    }
   }
   r.pop=DemographyV119.total(c);complications=deaths;
   if(complications){
    // FIX33: una perdita effettiva delle coorti e la sua origine sono registrate insieme.
    // Gli esiti di ferite che non hanno causato la rimozione di persone non sono decessi.
    if(fatalCandidates.length<complications)throw new Error('Salute: decessi effettivi superiori alle ferite fatali tracciate.');
    for(const [index,w] of actualFatal.entries()){     if(typeof w.origin!=='string'||!w.origin.trim()||w.origin==='unknown')throw new Error(`Salute: origine mancante per decesso ${index+1} a ${r.id}, alba ${S.day}.`);
     fatalOrigins[w.origin]=(fatalOrigins[w.origin]||0)+1;
     DemographySeasonEngine.recordDeath('wounds',1,r.id,{origin:w.origin,species:w.species||'',woundCreatedDay:w.created,deathDay:S.day,source:'HealthEngine.step'});
    }
    c.morale=clamp(c.morale-complications*1.2,0,100);
    note('avvisi','Una ferita ha avuto conseguenze fatali',`${complications} ${complications===1?'persona non è sopravvissuta':'persone non sono sopravvissute'} alle ferite a ${displayName(r.id)}.`,r.id);}
  }
  if(healed>0)note('cronaca','Le ferite si rimarginano',`${healed} ${healed===1?'persona ha recuperato':'persone hanno recuperato'} le forze a ${displayName(r.id)}.`,r.id);
  c.lastHealth={day:S.day,routine,treatment,treated:wounds.length?coverage:0,healed,complications,fatalities:complications,fatalOrigins};
  return c.lastHealth;
 }
};
