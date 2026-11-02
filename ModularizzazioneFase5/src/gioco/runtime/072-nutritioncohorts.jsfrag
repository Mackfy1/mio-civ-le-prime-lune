const NutritionCohorts={
 active(){return S?.social?.collectiveChoice?.effect?.type==='priorita_cacciatori';},
 ensure(c){
  if(!c.nutritionMonths||!['m','f'].every(k=>Array.isArray(c.nutritionMonths[k])&&c.nutritionMonths[k].length===DemographyV119.months)){
   const old=HungerEngine.ensure(c);
   c.nutritionMonths=Object.fromEntries(['m','f'].map(k=>[k,Array.from({length:DemographyV119.months},(_,i)=>old[FoodDistributionEngine.bandAtMonth(i)]||0)]));
   c.nutritionShiftedDay=S.day;
  }
  return c.nutritionMonths;
 },
 advance(c,day){const state=this.ensure(c);
  if(c.nutritionShiftedDay===day)return;
  if(day>0&&day%30===0){for(const sex of ['m','f']){const a=state[sex];for(let i=a.length-1;i>=1;i--)a[i]=a[i-1];a[0]=0;}}
  c.nutritionShiftedDay=day;
 },
 mean(c,sex,band){const arr=this.ensure(c)[sex],people=DemographySex.ensure(c)[sex],b=AGE_BANDS_V119[band];let sum=0,count=0;
  for(let i=b.from*12;i<Math.min(DemographyV119.months,b.to*12);i++){sum+=people[i]*arr[i];count+=people[i];}
  return count?sum/count:0;
 },
 workerCapacity(c){const state=this.ensure(c),sexes=DemographySex.ensure(c);let total=0;
  for(const sex of ['m','f'])for(let i=0;i<DemographyV119.months;i++){
   const people=sexes[sex][i];if(!people)continue;
   const band=FoodDistributionEngine.bandAtMonth(i);
   total+=people*AGE_BANDS_V119[band].work*HungerEngine.capacityForBand(state[sex][i],band);
  }return total;
 },
 capacity(c,sex,band){return HungerEngine.capacityForBand(this.mean(c,sex,band),band);},
 fertilityFactor(c){const debt=this.mean(c,'f',3);return debt<=3?1:clamp(1-(debt-3)/11,0,1);},
 step(c,distribution){const state=this.ensure(c),sexes=DemographySex.ensure(c),rates={m:Array(DemographyV119.months).fill(0),f:Array(DemographyV119.months).fill(0)},bandDebt=Array(6).fill(0),bandPop=Array(6).fill(0);
  for(const sex of ['m','f'])for(let i=0;i<DemographyV119.months;i++){
   const pop=sexes[sex][i],band=FoodDistributionEngine.bandAtMonth(i);
   if(!pop){state[sex][i]=0;continue;}
   const ratio=clamp(Number(distribution.ratiosBySex?.[sex]?.[band]??distribution.ratios[band]),0,1);
   const deficit=1-ratio,scarcity=deficit<.20?deficit*deficit*2.5:deficit;
   const debt=state[sex][i]=clamp(state[sex][i]+scarcity-(ratio>=.999?1.1:0),0,80);
   rates[sex][i]=HungerEngine.risk(debt)*(1-.75*ratio);
   bandDebt[band]+=debt*pop;bandPop[band]+=pop;
  }
  c.hungerDebt=bandDebt.map((v,i)=>bandPop[i]?v/bandPop[i]:0);
  return {risksBySexMonth:rates,risks:c.hungerDebt.map(v=>HungerEngine.risk(v)),debt:[...c.hungerDebt],stages:c.hungerDebt.map(v=>HungerEngine.stage(v))};
 }
};

/* v1.21 — Diritti alimentari. Le scorte sono prelevate una sola volta,
 * poi ripartite in sei fasce demografiche secondo la regola culturale.
 * Nessun nuovo inventario, nessun lavoratore fittizio, nessuna razione creata. */
