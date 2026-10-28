/* Ripari improvvisati: conoscenza iniziale, non nuova infrastruttura
   artigiana. Il costo in lavoro viene riservato prima delle attivita ordinarie;
   il prelievo di legname locale utilizza RegionEngine.consume. */
const EmergencyShelterEngine={
 capacity:4,protection:.15,workCost:2,localWoodCost:1,days:4,
 ensure(c){if(!Array.isArray(c.emergencyShelters))c.emergencyShelters=[];
  c.emergencyShelters=c.emergencyShelters.filter(x=>Number.isFinite(x?.capacity)&&x.capacity>0&&Number.isFinite(x?.expires)&&x.expires>S.day);
  return c.emergencyShelters;
 },
 step(r,c,terrain,seasonName,work){
  const lots=this.ensure(c),pop=Math.max(0,r.pop);
  const existing=['ripari','abitazioni','consolidate','specializzate'].reduce((n,k)=>n+Math.max(0,Number(c.infrastructure[k])||0),0);
  let provisional=lots.reduce((n,x)=>n+x.capacity,0);
  // Nessuna emergenza se il rischio termico senza vestiti e' trascurabile.
  const risk=ColdExposureEngine.dailyRisk(terrain,seasonName);
  const uncovered=Math.max(0,pop-existing-provisional);
  const urgency=risk>=.00010?.15:risk>=.00002?.05:0;
  const budget=Math.max(0,work)*urgency;
  const eco=RegionEngine.ensure(r,r.id);
  const natural=eco?.resources?.legname?.stock||0;
  let availableLocal=Math.max(0,natural),availableStored=Math.max(0,Number(r.wood)||0)*.20;
  let workUsed=0,localUsed=0,storedUsed=0,built=0,remaining=uncovered;
  // I lotti frazionari permettono di spendere solo lavoro effettivo
  // e coprire una parte della popolazione senza creare lavoro extra.
  while(remaining>1e-9&&budget-workUsed>1e-9){
   const naturalShare=Math.min(1,availableLocal/this.localWoodCost);
   const useLocal=naturalShare>1e-9;
   const costWork=useLocal?this.workCost:1.5,unitWood=useLocal?this.localWoodCost:2;
   const stockLimit=useLocal?availableLocal/unitWood:availableStored/unitWood;
   const portion=Math.min(1,remaining/this.capacity,(budget-workUsed)/costWork,stockLimit);
   if(portion<=1e-9)break;
   const consumed=useLocal?RegionEngine.consume(r,'legname',portion*unitWood):portion*unitWood;
   const actual=consumed/unitWood;
   if(!useLocal){r.wood=Math.max(0,r.wood-consumed);availableStored-=consumed;storedUsed+=consumed;}
   else{availableLocal-=consumed;localUsed+=consumed;}
   const served=this.capacity*actual;
   lots.push({capacity:served,expires:S.day+(useLocal?this.days:6)});
   workUsed+=actual*costWork;remaining-=served;built+=served;
  }
  provisional=lots.reduce((n,x)=>n+x.capacity,0);
  return {built,capacity:Math.min(provisional,Math.max(0,pop-existing)),workUsed,localUsed,storedUsed,uncovered:Math.max(0,pop-existing-provisional),urgency};
 }
};
/* Esposizione termica: indipendente dalla pericolosita ambientale; unica
   applicazione dei decessi tramite DemographyV119.applyVitalCycle. */
const ColdExposureEngine={
 perThousand:{Tropicale:[0,0,0,0],Arido:[.005,0,.010,.025],
  Temperato:[.010,.002,.025,.080],Freddo:[.070,.015,.120,.260],
  Artico:[.220,.070,.320,.550]},
 terrainFactor:{Pianura:1,Prateria:1,Collina:1.10,Montagna:1.25,Tundra:1.15,Costa:1.05,Palude:1.10,Deserto:1},
 seasonNames:['Primavera','Estate','Autunno','Inverno'],
 dailyRisk(region,seasonName){
  const series=this.perThousand[region.clima]||this.perThousand.Temperato;
  return series[Math.max(0,this.seasonNames.indexOf(seasonName))]/1000*(this.terrainFactor[region.terreno]||1);
 },
 step(c,region,seasonName,pop){
  const risk=this.dailyRisk(region,seasonName);
  // Gli edifici esistenti danno protezione media, ma non immunita totale.
  const capacities=[
   ['specializzate',.75],['consolidate',.60],
   ['abitazioni',.45],['ripari',.30],['emergencyShelters',.15]
  ];
  let remaining=Math.max(0,pop),weighted=0;
  for(const [kind,quality] of capacities){
   const quantity=kind==='emergencyShelters'?EmergencyShelterEngine.ensure(c).reduce((n,x)=>n+x.capacity,0):Number(c.infrastructure[kind])||0;
   const served=Math.min(remaining,Math.max(0,quantity));
   weighted+=served*quality;remaining-=served;
  }
  const housingProtection=pop>0?weighted/pop:0;
  const clothing=ClothingEngine.distribution(c,0);
  const protection=clothing.protection;
  const residual=(1-housingProtection)*(1-protection);
  // Debito termico distinto dal debito nutrizionale, con recupero graduale.
  const old=clamp(Number(c.coldExposureDebt)||0,0,30);
  const severity=clamp(risk/.00055,0,2);
  c.coldExposureDebt=clamp(old+severity*residual*.12-(1-severity*residual)*.045,0,30);
  const multiplier=1+Math.min(8,c.coldExposureDebt*.45);
  return {baseRate:risk,residual,rate:clamp(risk*multiplier*(1-housingProtection),0,1),
   debt:c.coldExposureDebt,housingProtection,clothingProtection:clothing.protection,multiplier};
 }
};
const AdvancedThermalEngine={
 heatValue:{wood:1,charcoal:2.5},
 processes:{
  charcoal:{label:'Produzione di carbone',technology:'carbone-vegetale',heat:2,input:{wood:5},output:{charcoal:2},work:1},
  pottery:{label:'Cottura della ceramica',technology:'ceramica',heat:3,input:{clay:2},output:{ceramics:1},work:1.5},
  copper:{label:'Fusione del rame',technology:'metallurgia-rame',heat:5,input:{copperOre:3,clay:.5},output:{copper:1},work:2}
 },
 ensure(r){if(!r.advancedStocks||typeof r.advancedStocks!=='object')r.advancedStocks={charcoal:0,ceramics:0,copperOre:0,copper:0,tinOre:0,tin:0,ironOre:0};for(const k of ['charcoal','ceramics','copperOre','copper','tinOre','tin','ironOre'])r.advancedStocks[k]=Math.max(0,Number(r.advancedStocks[k])||0);if(!r.thermalHistory)r.thermalHistory={requestedHeat:0,suppliedHeat:0,deficitHeat:0,byProcess:{},last:null};return r.advancedStocks;},
 has(id){return TechnologyEngine.known(id);},
 fuelAvailable(r){const a=this.ensure(r);return Math.max(0,Number(r.wood)||0)*this.heatValue.wood+a.charcoal*this.heatValue.charcoal;},
 drawHeat(r,heat,{requireCharcoal=false}={}){const a=this.ensure(r);heat=Math.max(0,Number(heat)||0);const available=this.fuelAvailable(r);if(available+1e-8<heat)return {ok:false,requested:heat,supplied:0,deficit:heat};let remaining=heat,charcoalUsed=0,woodUsed=0;if(requireCharcoal){charcoalUsed=Math.min(a.charcoal,remaining/this.heatValue.charcoal);a.charcoal-=charcoalUsed;remaining-=charcoalUsed*this.heatValue.charcoal;if(remaining>1e-8)return {ok:false,requested:heat,supplied:heat-remaining,deficit:remaining};}else{woodUsed=Math.min(Number(r.wood)||0,remaining);r.wood-=woodUsed;remaining-=woodUsed;if(remaining>1e-8){charcoalUsed=Math.min(a.charcoal,remaining/this.heatValue.charcoal);a.charcoal-=charcoalUsed;remaining-=charcoalUsed*this.heatValue.charcoal;}}return {ok:remaining<=1e-8,requested:heat,supplied:heat-Math.max(0,remaining),deficit:Math.max(0,remaining),woodUsed,charcoalUsed};},
 process(r,id,multiplier=1){const spec=this.processes[id];if(!spec)return {ok:false,reason:'Processo termico sconosciuto.'};if(!this.has(spec.technology))return {ok:false,reason:'Tecnologia non conosciuta: '+spec.label};multiplier=Math.max(0,Number(multiplier)||0);if(multiplier<=0)return {ok:false,reason:'Quantita non valida.'};const a=this.ensure(r),before={wood:r.wood,advanced:{...a},material:r.material,clay:r.clay},inputs={};for(const [k,v] of Object.entries(spec.input)){const need=v*multiplier,available=k==='wood'?Number(r.wood)||0:k==='material'?Number(r.material)||0:k==='clay'?Number(r.clay)||0:Number(a[k])||0;if(available+1e-8<need)return {ok:false,reason:'Risorsa insufficiente: '+k};inputs[k]=need;}const thermal=this.drawHeat(r,spec.heat*multiplier,{requireCharcoal:id==='copper'});if(!thermal.ok){r.wood=before.wood;Object.assign(a,before.advanced);r.material=before.material;r.clay=before.clay;return {ok:false,reason:'Calore insufficiente.',thermal};}for(const [k,v] of Object.entries(inputs)){if(k==='wood')r.wood-=v;else if(k==='material')r.material-=v;else if(k==='clay'){r.clay-=v;const ch=ClayEngine.ensure(r);ch.used+=v;const useKey=id==='pottery'?'pottery':id==='copper'?'metallurgy':'furnaces';ch.usedBy[useKey]=(Number(ch.usedBy[useKey])||0)+v;}else a[k]-=v;}for(const [k,v] of Object.entries(spec.output))a[k]=(Number(a[k])||0)+v*multiplier;const h=r.thermalHistory;h.requestedHeat+=thermal.requested;h.suppliedHeat+=thermal.supplied;h.deficitHeat+=thermal.deficit;h.byProcess[id]=(h.byProcess[id]||0)+multiplier;h.last={day:S.day,id,label:spec.label,multiplier,thermal,inputs,output:Object.fromEntries(Object.entries(spec.output).map(([k,v])=>[k,v*multiplier]))};return {ok:true,...h.last};},
 status(r){const a=this.ensure(r);return {stocks:a,heatAvailable:this.fuelAvailable(r),history:r.thermalHistory};}
};
const FuelEngine={
 cookingPerFood:.0125,heatingPerExposure:.025,
 ensure(r){if(!r.fuelHistory||typeof r.fuelHistory!=='object')r.fuelHistory={requested:0,consumed:0,deficit:0,byPurpose:{cooking:0,heating:0},last:null};if(!r.fuelHistory.byPurpose)r.fuelHistory.byPurpose={cooking:0,heating:0};return r.fuelHistory;},
 step(r,{foodConsumed=0,cold=null,pop=0}={}){const h=this.ensure(r),cooking=Math.max(0,Number(foodConsumed)||0)*this.cookingPerFood,exposure=Math.max(0,Number(pop)||0)*clamp(Number(cold?.residual)||0,0,1)*clamp(Number(cold?.baseRate||0)/.00055,0,2),heating=exposure*this.heatingPerExposure,total=cooking+heating,used=Math.min(Math.max(0,Number(r.wood)||0),total),cookingUsed=Math.min(cooking,used),heatingUsed=Math.max(0,used-cookingUsed),cookingDeficit=Math.max(0,cooking-cookingUsed),heatingDeficit=Math.max(0,heating-heatingUsed),deficit=cookingDeficit+heatingDeficit;r.wood=Math.max(0,r.wood-used);h.requested+=total;h.consumed+=used;h.deficit+=deficit;h.byPurpose.cooking+=cookingUsed;h.byPurpose.heating+=heatingUsed;h.last={day:S.day,requested:total,consumed:used,deficit,cookingRequested:cooking,cookingConsumed:cookingUsed,cookingDeficit,heatingRequested:heating,heatingConsumed:heatingUsed,heatingDeficit};return {...h.last,cookingFactor:cooking>0?clamp(cookingUsed/cooking,0,1):1,heatingFactor:heating>0?clamp(heatingUsed/heating,0,1):1};}
};
const SeedReservePolicy={
 settings(){
  if(!S.settings||typeof S.settings!=='object')S.settings={};
  const raw=S.settings.seedReserve||{};
  const percent=raw.emergency==='free'?0:clamp(Number(raw.percent)||0,0,100);
  const emergency=['protected','shortage','free'].includes(raw.emergency)?raw.emergency:'protected';
  return {percent,emergency};
 },
 apply(r){
  const cfg=this.settings();
  for(const id of Object.keys(BotanicalSpeciesCatalog)){
   const total=FoodLotEngine.reservable(r,id).reduce((n,lot)=>n+lot.quantity,0);
   // La percentuale stabilisce un minimo da accantonare quando viene scelta,
   // non una quota da ridurre ogni giorno dopo il consumo delle scorte libere.
   // Le perdite fisiche continuano a ridurre la riserva nei singoli lotti.
   const current=FoodLotEngine.reserved(r,id);
   const stamp=cfg.percent+'|'+cfg.emergency;
   if(!r.seedReserveApplied||typeof r.seedReserveApplied!=='object')r.seedReserveApplied={};
   const previous=r.seedReserveApplied[id];
   const explicitChange=previous!==stamp;
   if(explicitChange){
    if(r.seedReserveShortageReleased)delete r.seedReserveShortageReleased[id];
    FoodLotEngine.reserve(r,id,total*cfg.percent/100);
    r.seedReserveApplied[id]=stamp;
   }else if(cfg.emergency!=='shortage'||!r.seedReserveShortageReleased?.[id]){
    // Riserve esistenti intoccabili dal consumo; nuove scorte possono
    // portare l'accantonamento fino alla percentuale richiesta.
    FoodLotEngine.reserve(r,id,Math.max(current,total*cfg.percent/100));
   }
  }
 },
 releaseForShortage(r,needed){
  const cfg=this.settings();
  if(cfg.emergency!=='shortage'||needed<=0)return 0;
  let left=needed,freed=0;
  const lots=FoodLotEngine.ensure(r).filter(x=>(x.reserved||0)>0).sort((a,b)=>a.createdDay-b.createdDay);
  for(const lot of lots){const n=Math.min(left,lot.reserved||0);lot.reserved-=n;left-=n;freed+=n;if(left<=1e-9)break;}
  if(freed>0){
   if(!r.seedReserveShortageReleased||typeof r.seedReserveShortageReleased!=='object')r.seedReserveShortageReleased={};
   for(const lot of lots)if(lot.speciesId)r.seedReserveShortageReleased[lot.speciesId]=true;
  }
  return freed;
 },
 available(r){return FoodLotEngine.ensure(r).reduce((n,lot)=>n+Math.max(0,lot.quantity-(lot.reserved||0)),0);}
};
const FoodLotEngine={
 methods:{fresh:{label:'Fresco',factor:1},naturalDried:{label:'Essiccato naturalmente',factor:.30},firePreserved:{label:'Conservato al fuoco',factor:.22},salted:{label:'Salato',factor:.16},fermented:{label:'Fermentato',factor:.28}},
 categoryDecay:{vegetal:.012,seedsGrains:.005,meat:.020,fish:.024,milkDairy:.030},
 climateFactor(climate,seasonName){const c=String(climate||'Temperato'),s=String(seasonName||'');let f=c==='Arido'?.72:c==='Artico'?.62:c==='Freddo'?.78:c==='Tropicale'?1.35:c==='Umido'?1.25:1;if(s==='Estate')f*=1.12;else if(s==='Inverno')f*=.82;return f;},
 ensure(r){if(!Array.isArray(r.foodLots))r.foodLots=[];r.foodLots=r.foodLots.filter(x=>x&&Number(x.quantity)>1e-8).map(x=>({source:x.source,category:x.category,method:this.methods[x.method]?x.method:'fresh',quantity:Math.max(0,Number(x.quantity)||0),createdDay:Number.isInteger(x.createdDay)?x.createdDay:S.day,...(BotanicalSpeciesCatalog[x.speciesId]?{speciesId:x.speciesId}:{}) ,reserved:clamp(Number(x.reserved)||0,0,Math.max(0,Number(x.quantity)||0))}));return r.foodLots;},
 add(r,source,category,quantity,method='fresh',speciesId=null){quantity=Math.max(0,Number(quantity)||0);if(!quantity)return;const lots=this.ensure(r),day=S.day,tag=BotanicalSpeciesCatalog[speciesId]?speciesId:null,existing=lots.find(x=>x.source===source&&x.category===category&&x.method===method&&x.createdDay===day&&(x.speciesId||null)===tag);if(existing)existing.quantity+=quantity;else lots.push({source,category,method,quantity,createdDay:day,...(tag?{speciesId:tag}:{})});},
 reservable(r,id){return this.ensure(r).filter(x=>x.category==='seedsGrains'&&x.speciesId===id&&x.method==='fresh');},
 reserved(r,id){return this.reservable(r,id).reduce((n,x)=>n+(x.reserved||0),0);},
 reserve(r,id,amount){
  if(!BotanicalSpeciesCatalog[id])return {ok:false,reason:'Specie sconosciuta.'};
  amount=Number(amount);if(!Number.isFinite(amount)||amount<0)return {ok:false,reason:'Quantità non valida.'};
  const lots=this.reservable(r,id).sort((a,b)=>a.createdDay-b.createdDay);
  const total=lots.reduce((n,x)=>n+x.quantity,0);
  if(amount>total+1e-8)return {ok:false,reason:'Semi insufficienti nelle scorte.'};
  // Imposta la quantità riservata assoluta, senza duplicare alcun lotto.
  for(const lot of lots)lot.reserved=0;
  let remaining=amount;
  for(const lot of lots){const take=Math.min(lot.quantity,remaining);lot.reserved=take;remaining-=take;}
  return {ok:true,reserved:amount};
 },
 consume(r,amount){amount=Math.max(0,Number(amount)||0);const lots=this.ensure(r).sort((a,b)=>a.createdDay-b.createdDay||a.method.localeCompare(b.method));let remaining=amount,used=0;for(const lot of lots){if(remaining<=1e-9)break;const take=Math.min(Math.max(0,lot.quantity-(lot.reserved||0)),remaining);lot.quantity-=take;remaining-=take;used+=take;}r.foodLots=lots.filter(x=>x.quantity>1e-8);this.sync(r);return used;},
 decay(r,climate,seasonName,protectionFactor=1){const lots=this.ensure(r),cf=this.climateFactor(climate,seasonName),losses={total:0,byCategory:{},byMethod:{}};const policy=typeof protectionFactor==='object'&&protectionFactor!==null?protectionFactor:null;let free=policy?Math.max(0,Number(policy.capacity)||0):0;const prioritized=policy?[...lots].sort((a,b)=>{const p=x=>(x.category==='seedsGrains'&&x.speciesId&&(x.reserved||0)>1e-9)?0:(x.method==='fresh'?2:1);return p(a)-p(b)||a.createdDay-b.createdDay;}):[];const protectedAmounts=new Map();for(const lot of prioritized){if(!(lot.category==='seedsGrains'&&lot.speciesId))continue;const amount=Math.min(lot.reserved||0,free);protectedAmounts.set(lot,amount);free=Math.max(0,free-amount);}for(const lot of prioritized){const amount=Math.min(lot.quantity-(protectedAmounts.get(lot)||0),free);protectedAmounts.set(lot,(protectedAmounts.get(lot)||0)+amount);free=Math.max(0,free-amount);}for(const lot of lots){const base=this.categoryDecay[lot.category]??.012,mf=this.methods[lot.method]?.factor??1,age=Math.max(0,S.day-lot.createdDay),ageFactor=1+Math.min(.30,age/200),baseRate=base*cf*mf*ageFactor,covered=policy?(protectedAmounts.get(lot)||0):0,uncovered=Math.max(0,lot.quantity-covered),lost=policy?Math.min(lot.quantity,covered*clamp(baseRate,0,.25)+uncovered*clamp(baseRate*Math.max(1,Number(policy.uncoveredFactor)||1),0,.25)):Math.min(lot.quantity,lot.quantity*clamp(baseRate*protectionFactor,0,.25));const ratio=lot.quantity>0?lost/lot.quantity:0;lot.reserved=Math.max(0,(lot.reserved||0)*(1-ratio));lot.quantity-=lost;losses.total+=lost;losses.byCategory[lot.category]=(losses.byCategory[lot.category]||0)+lost;losses.byMethod[lot.method]=(losses.byMethod[lot.method]||0)+lost;}r.foodLots=lots.filter(x=>x.quantity>1e-8);this.sync(r);return losses;},
 transform(r,{category,method,amount,yieldFactor=1,fuel=0,work=0}={}){if(!this.methods[method]||method==='fresh')return {ok:false,reason:'Metodo di conservazione non valido.'};amount=Math.max(0,Number(amount)||0);yieldFactor=clamp(Number(yieldFactor)||0,0,1);fuel=Math.max(0,Number(fuel)||0);work=Math.max(0,Number(work)||0);const lots=this.ensure(r).filter(x=>x.category===category&&x.method==='fresh').sort((a,b)=>a.createdDay-b.createdDay),available=lots.reduce((n,x)=>n+Math.max(0,x.quantity-(x.reserved||0)),0);if(amount<=0||available+1e-8<amount)return {ok:false,reason:'Alimento fresco insufficiente.'};if((Number(r.wood)||0)+1e-8<fuel)return {ok:false,reason:'Combustibile insufficiente.'};let rem=amount;for(const lot of lots){const take=Math.min(Math.max(0,lot.quantity-(lot.reserved||0)),rem);lot.quantity-=take;rem-=take;if(take>0)this.add(r,lot.source,category,take*yieldFactor,method,lot.speciesId||null);}r.wood=Math.max(0,(Number(r.wood)||0)-fuel);r.foodLots=this.ensure(r).filter(x=>x.quantity>1e-8);this.sync(r);return {ok:true,input:amount,output:amount*yieldFactor,fuel,work,method,category};},
 sync(r){const lots=this.ensure(r),sources=FoodCompositionEngine?FoodCompositionEngine.empty(FoodCompositionEngine.sourceKeys):{},cats=FoodCompositionEngine?FoodCompositionEngine.empty(FoodCompositionEngine.categoryKeys):{};let total=0;for(const lot of lots){total+=lot.quantity;if(Object.hasOwn(sources,lot.source))sources[lot.source]+=lot.quantity;if(Object.hasOwn(cats,lot.category))cats[lot.category]+=lot.quantity;}r.food=Math.max(0,total);r.foodBySource=sources;r.foodByCategory=cats;},
 summary(r){const out={fresh:0,preserved:0,byMethod:{}};for(const lot of this.ensure(r)){out.byMethod[lot.method]=(out.byMethod[lot.method]||0)+lot.quantity;if(lot.method==='fresh')out.fresh+=lot.quantity;else out.preserved+=lot.quantity;}return out;}
};
const FoodCompositionEngine={
 sourceKeys:['gathering','hunting','fishing','livestock','agriculture'],
 categoryKeys:['vegetal','seedsGrains','meat','fish','milkDairy'],
 sourceLabels:{gathering:'Raccolta',hunting:'Caccia',fishing:'Pesca',livestock:'Allevamento',agriculture:'Agricoltura'},
 categoryLabels:{vegetal:'Vegetali',seedsGrains:'Semi e granaglie',meat:'Carne',fish:'Pesce',milkDairy:'Latte e derivati'},
 empty(keys){return Object.fromEntries(keys.map(k=>[k,0]));},
 ensure(r){if(!r.foodBySource)r.foodBySource=this.empty(this.sourceKeys);if(!r.foodByCategory)r.foodByCategory=this.empty(this.categoryKeys);for(const k of this.sourceKeys)r.foodBySource[k]=Math.max(0,Number(r.foodBySource[k])||0);for(const k of this.categoryKeys)r.foodByCategory[k]=Math.max(0,Number(r.foodByCategory[k])||0);return r;},
 total(row){return Object.values(row||{}).reduce((n,v)=>n+Math.max(0,Number(v)||0),0);},
 add(r,source,category,amount){this.ensure(r);amount=Math.max(0,Number(amount)||0);if(!amount)return;if(Object.hasOwn(r.foodBySource,source))r.foodBySource[source]+=amount;if(Object.hasOwn(r.foodByCategory,category))r.foodByCategory[category]+=amount;},
 scaleTo(r,total){this.ensure(r);total=Math.max(0,Number(total)||0);for(const row of [r.foodBySource,r.foodByCategory]){const old=this.total(row);if(old>0){const f=total/old;for(const k of Object.keys(row))row[k]=Math.max(0,row[k]*f);}else if(total>0){row[Object.keys(row)[0]]=total;}}},
 recordDaily(r,p){for(const [source,category,amount] of [['gathering','vegetal',p.gathering],['hunting','meat',p.hunting],['fishing','fish',p.fishing],['livestock','meat',p.livestockMeat],['agriculture','seedsGrains',p.agriculture]]){this.add(r,source,category,amount);FoodLotEngine.add(r,source,category,amount,'fresh');}},
 visibleCategory(key,amount){
  if(amount>1e-8)return true;
  if(key==='seedsGrains')return Boolean(S.unlocked?.coltivazione||Object.values(S.regions||{}).some(r=>Number(r.civ?.agriculture?.harvestedTotal||r.civ?.agriculture?.potential||0)>0));
  if(key==='milkDairy')return Object.values(S.regions||{}).some(r=>Number(r.civ?.livestock?.milkProduced||0)>0);
  return false;
 },
 visibleSource(key,amount){
  if(amount>1e-8)return true;
  if(key==='agriculture')return Boolean(S.unlocked?.coltivazione||Object.values(S.regions||{}).some(r=>Number(r.civ?.agriculture?.harvestedTotal||r.civ?.agriculture?.potential||0)>0));
  if(key==='livestock')return Boolean(S.discoveries?.allevamento||S.unlocked?.allevamento||Object.values(S.regions||{}).some(r=>Object.values(r.civ?.livestock?.herds||{}).some(n=>Number(n)>0)));
  return false;
 },
 table(row,labels,kind){return Object.entries(labels).filter(([k])=>kind==='category'?this.visibleCategory(k,Number(row?.[k])||0):this.visibleSource(k,Number(row?.[k])||0)).map(([k,label])=>`<div class="region-data"><span>${label}</span><strong>${fmt(Number(row?.[k])||0,2)} Cibo</strong></div>`).join('');}
};
const FiberEngine={
 decayRate:.0075,
 yields:{commestibile:.02,foraggio:.10,legname:.05,medicinali:.02},
 ensure(r){if(!Number.isFinite(Number(r.fibers)))r.fibers=0;r.fibers=Math.max(0,Number(r.fibers)||0);if(!r.fiberHistory||typeof r.fiberHistory!=='object')r.fiberHistory={obtained:0,used:0,decayed:0,usedBy:{clothing:0,equipment:0,infrastructure:0}};if(!r.fiberHistory.usedBy)r.fiberHistory.usedBy={clothing:0,equipment:0,infrastructure:0};return r.fiberHistory;},
 gather(r,production){const h=this.ensure(r),amount=Math.max(0,(Number(production.commestibile)||0)*this.yields.commestibile+(Number(production.foraggio)||0)*this.yields.foraggio+(Number(production.legname)||0)*this.yields.legname+(Number(production.medicinali)||0)*this.yields.medicinali);r.fibers+=amount;h.obtained+=amount;return amount;},
 decay(r){const h=this.ensure(r),lost=Math.min(r.fibers,r.fibers*this.decayRate);r.fibers=Math.max(0,r.fibers-lost);h.decayed+=lost;return lost;},
 canUse(r,amount){this.ensure(r);return r.fibers+1e-8>=Math.max(0,Number(amount)||0);},
 use(r,amount,category='equipment'){const h=this.ensure(r),qty=Math.max(0,Number(amount)||0);if(!this.canUse(r,qty))return false;r.fibers=Math.max(0,r.fibers-qty);h.used+=qty;if(!Object.hasOwn(h.usedBy,category))h.usedBy[category]=0;h.usedBy[category]+=qty;return true;},
 recipes:{clothing:{rudimentary:{fibers:1,work:6},sewn:{fibers:.75,work:5},repair:{fibers:.25,work:2}},equipment:{simple:{fibers:.25,work:2},composite:{fibers:.5,work:4},hunting:{fibers:.5,work:5},fishing:{fibers:1,work:5},transport:{fibers:1.5,work:4}},infrastructure:{shelter:{fibers:1,work:8},dwelling:{fibers:2,work:16},durable:{fibers:3,work:24},storage:{fibers:2,work:12}}}
};
const CivEngine={
  createState(pop){const starting=pop===40;const tools=Object.fromEntries([...WORK_NAMES,'esplorazione'].map(k=>[k,0]));if(starting)Object.assign(tools,{raccolta:8,caccia:6,artigianato:4,estrazione:4,esplorazione:4});return {young:starting?16:Math.max(0,pop*.40),adults:starting?24:Math.max(0,pop*.60),ageMonths:null,sexMonths:null,ageShiftedDay:S?.day??1,morale:50,
    skills:{...EXCEL_CIV_MODEL.initialSkills},infrastructure:{ripari:0,abitazioni:0,consolidate:0,specializzate:0,stoccaggio:0,contenimento:0},infrastructureByTechnique:{housing:{elementary:0,rawEarth:0,standardizedEarthBrick:0,stone:0},storage:{elementary:0,rawEarth:0,standardizedEarthBrick:0,stone:0},containment:{elementary:0,stone:0},productive:{elementary:0,rawEarth:0,standardizedEarthBrick:0,stone:0}},storageSpecialization:{grain:0},constructionTechniqueProgress:{abitazioni:{elementary:0,rawEarth:0,standardizedEarthBrick:0},stoccaggio:{elementary:0,rawEarth:0,standardizedEarthBrick:0},contenimento:{elementary:0,stone:0}},
    buildProgress:{ripari:0,abitazioni:0,consolidate:0,specializzate:0,stoccaggio:0,contenimento:0},
    tools,
    plantKnowledge:{},
    herds:{},
    last:{work:0,availableAdults:0,availableYoung:0,foodRequired:0,foodConsumed:0,foodFactor:1,
      youngBirths:0,naturalDeaths:0,hungerDeaths:0,exposureDeaths:0,foodDecay:0,forageDecay:0,
      hunted:0,harvested:0,workByActivity:{},unusedWork:0,fish:0,extracted:0,toolProduction:0,construction:0}};
  },
  ensure(r){if(!r.civ)r.civ=this.createState(r.pop);
    const c=r.civ;const p=Math.max(0,Number(r.pop)||0);
    BotanicalKnowledge.ensure(c);TerritorialCrops.ensure(r);
    // Migrazione dei vecchi salvataggi: ricostruzione conservativa con le
    // proporzioni del foglio Excel, preservando la popolazione effettiva.
    if(!Array.isArray(c.ageMonths)||c.ageMonths.length!==DemographyV119.months){
      c.ageMonths=DemographyV119.fromLegacy(c,p);c.ageShiftedDay=S?.day??1;
    }
    DemographyV119.reconcile(c,p);
    HungerEngine.ensure(c); // migrazione dei salvataggi: nessuna carestia passata inventata
    if(!c.last)c.last={};if(!c.tools)c.tools={};LivestockEngine.normalize(c);
    if(!c.infrastructure)c.infrastructure={ripari:0,abitazioni:0,consolidate:0,specializzate:0,stoccaggio:0,contenimento:0};
    if(!c.buildProgress)c.buildProgress={ripari:0,abitazioni:0,consolidate:0,specializzate:0,stoccaggio:0,contenimento:0};if(!c.constructionTechniqueProgress)c.constructionTechniqueProgress={abitazioni:{elementary:Number(c.buildProgress.abitazioni)||0,rawEarth:0,standardizedEarthBrick:0},stoccaggio:{elementary:Number(c.buildProgress.stoccaggio)||0,rawEarth:0,standardizedEarthBrick:0},contenimento:{elementary:Number(c.buildProgress.contenimento)||0}};
    if(!c.skills)c.skills={...EXCEL_CIV_MODEL.initialSkills};SkillsEngine.ensure(c);EquipmentEngine.ensure(c);ClothingEngine.ensure(r,c);HealthEngine.normalize(c,p);return c;
  },
  theoreticalWorkers(c){return DemographyV119.summary(c).reduce((n,b)=>n+b.workers,0);},
  workers(c){const base=NutritionCohorts.active()?NutritionCohorts.workerCapacity(c):HungerEngine.workerCapacity(c);const healthyBase=this.theoreticalWorkers(c);const fatigue=healthyBase>0?clamp(base/healthyBase,0,1):1;return Math.max(0,base-HealthEngine.workersLost(c)*fatigue);},
  ration(c){return DemographyV119.summary(c).reduce((n,b)=>n+b.food,0);},
  takePeople(r,count,mode='adult'){const c=this.ensure(r);const removed=DemographyV119.extract(c,count,mode);r.pop=DemographyV119.total(c);return removed;},
  receivePeople(r,count,manifest=null,days=0){const c=this.ensure(r);DemographyV119.add(c,count,manifest,null,days);r.pop=DemographyV119.total(c);return c;},
  normalizedWork(r,workers,seasonName=seasons[season()]){
    return WorkEngine.plan(r,this.ensure(r),workers,seasonName).assignments;
  },
  toolFactor(c,kind,working){EquipmentEngine.ensure(c);if(working<=0)return 1;const stock=Number(c.tools[kind]||0);const coverage=clamp(stock/working,0,1);return 1+c.equipmentConfig[kind].bonus*coverage;},
  workRegion(r,id,seasonName){
    const c=this.ensure(r),x=EXCEL_CIV_MODEL,terrain=EXCEL_REGION_MODEL.regions[id],tt=x.terrain[terrain.terreno];
    if(r.pop<=0)return;
    DemographyV119.advance(c,S.day);
    if(NutritionCohorts.active())NutritionCohorts.advance(c,S.day);
    const popStart=r.pop,foodStart=r.food,moraleBeforeDay=c.morale;
    const stockPlan=StockEngine.plan(id,this.ration(c),foodStart,seasonName);
    // V20.6: gli esploratori sono assenti come PERSONE. Il prototipo li ha già
    // rimossi da r.pop al momento della partenza; non vanno sottratti due volte.
    const moraleWork=clamp(.9+c.morale/500,.9,1.1);
    // Il numero di persone resta immutato, ma la loro capacità di
    // lavorare diminuisce durante la denutrizione prolungata.
    const theoreticalWork=this.theoreticalWorkers(c)*moraleWork;
    const work=this.workers(c)*moraleWork;
    const queuedDirect=S.directBreedingPlans?.[id]||null;
    const directReservation=queuedDirect&&DirectBreedingAttempt557.eligible(S,r,queuedDirect)?{species:queuedDirect}:null;
    // Prenotazione effettiva PRIMA del piano lavorativo: nessuna doppia
     // assegnazione ai ripari e alle normali mansioni.
     const emergency=EmergencyShelterEngine.step(r,c,terrain,seasonName,work);
     // La preparazione e lo smontaggio impegnano gli abitanti idonei prima della distribuzione dei mestieri.
     EquipmentEngine.ensure(c);
     const dismantleTarget=Math.min(c.shelterDismantleTarget||0,c.infrastructure.ripari||0);
     const dismantlePerPlace=TechnologyEngine.known('ripari-durevoli')?.14:.28;
     const eligibleCommonWork=Math.max(0,work-emergency.workUsed);
     const commonWork=Math.min(eligibleCommonWork,dismantleTarget*dismantlePerPlace);
     const plan=WorkEngine.plan(r,c,Math.max(0,eligibleCommonWork-commonWork),seasonName,directReservation),shares={...plan.assignments};
    if(queuedDirect){
      if(!S.directBreedingPlans||typeof S.directBreedingPlans!=='object')S.directBreedingPlans={};
      delete S.directBreedingPlans[id];
      if(plan.directReserved>=DirectBreedingAttempt557.workCost-1e-9){
        const outcome=DirectBreedingAttempt557.attempt(S,r,queuedDirect);
        if(!outcome.invalid)note(outcome.ok?'successo':'avviso',outcome.ok?'Avvicinamento diretto riuscito':'Avvicinamento diretto fallito',outcome.text,id);
      }else note('avviso','Avvicinamento rinviato','Lavoro disponibile nelle coorti autorizzate insufficiente: nessun materiale consumato.',id);
    }
    // I materiali vengono recuperati con lavoro collettivo riservato, non con la quota Artigianato.
    const dismantling=EquipmentEngine.dismantleShelters(r,c,commonWork);
    const predatorWork=PredatorIncidentEngine.applyWork(c,shares);
    const used=Object.values(shares).reduce((a,b)=>a+b,0)+(plan.directReserved||0)+emergency.workUsed+dismantling.workUsed;
    const equipment=EquipmentEngine.prepare(c,shares);
    const tool=k=>equipment.mult[k]??1;
    const hunt=FaunaEngine.hunt(r,effectiveHunt(id),(shares.caccia||0)*tool('caccia'));
    for(const [species,captures] of Object.entries(hunt.bySpecies||{}))if(captures>0){
      SpeciesExperience.hunt(species,captures);
      const lastSeen=r.faunaSightings?.last?.[species]?.day||0;
      if(!['avvistamento','conosciuta','studiata'].includes(r.faunaKnowledge?.[species])||S.day-lastSeen>=18)
        FaunaKnowledgeV138.record(r,id,species,'avvistamento','caccia');
    }
    const herdPlan=LivestockEngine.prepare(r,c,shares.allevamento||0,tool('allevamento'));
    const fish=FishingEngine.harvest(r,id,(shares.pesca||0),tool('pesca'),c.skills?.pesca,seasonName==='Inverno'?.5:1);
    // Semina pianificata: il lavoro e' sottratto PRIMA della Raccolta ordinaria.
    // Le sementi sono consumate una sola volta, quando il campo viene creato.
    const sowPlan=r.experimentalSowingPlan;
    if(sowPlan&&r.pop>0){
      const available=Math.max(0,Number(shares.raccolta)||0);
      const spent=Math.min(available,Math.max(0,sowPlan.requiredWork-sowPlan.doneWork));
      shares.raccolta=available-spent;
      sowPlan.doneWork+=spent;
      if(sowPlan.doneWork+1e-9>=sowPlan.requiredWork){
        const result=TerritorialCrops.sow(r,sowPlan.speciesId,sowPlan.amount);
        if(result.ok){
          note('cronaca','Semina sperimentale effettuata',`${BotanicalSpeciesCatalog[sowPlan.speciesId].name}: ${fmt(sowPlan.amount,2)} semi interrati a ${displayName(r.id)} dopo ${fmt(sowPlan.doneWork,2)} lavoro.`,r.id);
        }else note('avviso','Semina non completata',`La prova di semina non e' stata completata: ${result.reason}`,r.id);
        delete r.experimentalSowingPlan;
      }
    }
    AgriculturalIntervention.step(S,r,shares);
    const gathering=RaccoltaEngine.collect(r,c,shares.raccolta||0,tool('raccolta'),seasonName);
    const foodGather=gathering.production.commestibile;
    const botanicalGather=BotanicalForaging.gather(r,c,terrain,foodGather,shares.raccolta||0);
    const forageGather=gathering.production.foraggio;
    const woodGather=gathering.production.legname;
    const medicineGather=gathering.production.medicinali;
    FiberEngine.gather(r,gathering.production);
    const extractionPrefs=effectiveExtraction(id),commonWeight=EconomicVBA.weight(extractionPrefs.materiali),clayKnown=ClayEngine.known(r,terrain),clayWeight=clayKnown?EconomicVBA.weight(extractionPrefs.argilla):0,stoneKnown=StoneEngine.known(r,terrain),stoneWeight=stoneKnown?EconomicVBA.weight(extractionPrefs.pietra):0,extractionWeight=commonWeight+clayWeight+stoneWeight,extractionCommonWork=extractionWeight>0?(shares.estrazione||0)*commonWeight/extractionWeight:0,clayWork=extractionWeight>0?(shares.estrazione||0)*clayWeight/extractionWeight:0,stoneWork=extractionWeight>0?(shares.estrazione||0)*stoneWeight/extractionWeight:0;
    const extracted=extractionCommonWork*tool('estrazione')*tt.materiali*tt.accessibilita*.18;
    const clayExtracted=clayKnown?ClayEngine.extract(r,terrain,clayWork,tool('estrazione')):0;
    const stoneExtracted=stoneKnown?StoneEngine.extract(r,terrain,stoneWork,tool('estrazione')):0;
    // I campi territoriali sono l'unica fonte agricola; la mietitura è
    // conteggiata da TerritorialCrops.step dopo il lavoro dell'alba.
    const harvest=0;
    // modAllevamento: pascolo → foraggio stock → ciclo erbivori → macellazioni.
    r.forage+=forageGather;
    const livestockEarly=LivestockEngine.beforeHumans(r,c,herdPlan,forageGather,
      Math.max(0,stockPlan.accessibleStart+foodGather+hunt.food+fish+harvest));
    let newMaterials=extracted+hunt.materials+livestockEarly.materials;
    r.material=Math.max(0,r.material+newMaterials);
     r.animalMaterial=Math.min(r.material,Math.max(0,r.animalMaterial||0)+Math.max(0,hunt.materials)+Math.max(0,livestockEarly.materials));
    r.wood+=woodGather;r.medicinal+=medicineGather;
    const health=HealthEngine.step(r);
    // modEconomia: usura/bonus attrezzature e produzione simultanea di 8 categorie
    // e 3 infrastrutture, rispettando priorità, lotti e disponibilità materiali.
    const infrastructureBefore=Object.fromEntries(EquipmentEngine.infra.map(k=>[k,Number(c.infrastructure[k])||0]));
    ClothingEngine.wear(c);
    EquipmentEngine.wearHousing(c);
    const shelterAfterWear=Math.max(0,Number(c.infrastructure?.ripari)||0);
    const shelterWearToday=Math.max(0,(Number(infrastructureBefore.ripari)||0)-shelterAfterWear);
    const rudimentaryBeforeCraft=Math.max(0,Number(c.clothing?.rudimentary)||0);
    const experiments=TechnologyEngine.experiment(r,c,shares);
    equipment.target.artigianato=Math.max(0,(equipment.target.artigianato||0)-experiments.workUsed);
    const craft=EquipmentEngine.craft(r,c,shares,equipment,herdPlan.containmentLoad);
    craft.dismantling=dismantling;
    const clothing={...craft.clothing,distribution:null};
    const discovery=ClothingDiscovery.step({animalGained:Math.max(0,hunt.materials)+Math.max(0,livestockEarly.materials),
      roughProduced:craft.clothing.kind==='rudimentary'?craft.clothing.produced:0,
      sewnProduced:craft.clothing.kind==='sewn'?craft.clothing.produced:0});
    // La scoperta e' applicata una sola volta da TechnologyEngine.experiment.
    if(craft.infrastructureWork?.ripari>0)TechnologyEngine.progress('prime-abitazioni',Math.min(.5,craft.infrastructureWork.ripari*.04));

    // Esperienze reali registrate una volta per alba, senza creare risorse.
    if(!c.technologyExperience||typeof c.technologyExperience!=='object')c.technologyExperience={};
    const hx=c.technologyExperience;
    if(hx.lastDayRecorded!==S.day){
      const add=(key,value)=>{hx[key]=Math.max(0,Number(hx[key])||0)+Math.max(0,Number(value)||0);};
      const rough=Math.max(0,(Number(c.clothing?.rudimentary)||0)-rudimentaryBeforeCraft);
      const built=Math.max(0,(Number(c.infrastructure?.ripari)||0)-shelterAfterWear);
      const dismantled=Math.max(0,Number(dismantling.removed)||0);
      const recovered=Math.max(0,Number(dismantling.wood)||0)+Math.max(0,Number(dismantling.material)||0);
      add('animalRecovered',Math.max(0,Number(hunt.materials)||0)+Math.max(0,Number(livestockEarly.materials)||0));
      add('roughProduced',rough);add('roughDays',rough>1e-9?1:0);
      add('shelterBuilt',built);add('shelterWork',Math.max(0,Number(craft.infrastructureWork?.ripari)||0));
      add('shelterDismantled',dismantled);add('dismantleDays',dismantled>1e-9?1:0);
      add('recoveredMaterials',recovered);add('recoveryDays',recovered>1e-9?1:0);
      add('shelterWear',shelterWearToday);
      add('shelterOccupiedDays',r.pop>0&&(Number(c.infrastructure?.ripari)||0)>0?1:0);
      hx.lastDayRecorded=S.day;
    }
    const madeTools=craft.production,construction=craft.construction;
    FoodCompositionEngine.recordDaily(r,{gathering:botanicalGather.ordinary,hunting:hunt.food,fishing:fish,livestockMeat:livestockEarly.food,agriculture:harvest});
    for(const found of botanicalGather.identified){
      FoodCompositionEngine.add(r,'gathering','seedsGrains',found.amount);
      FoodLotEngine.add(r,'gathering','seedsGrains',found.amount,'fresh',found.speciesId);
    }
    const foodAvailable=Math.max(0,foodStart+foodGather+hunt.food+fish+harvest+livestockEarly.food);
    SeedReservePolicy.apply(r);
    const need=this.ration(c);
    const freshlyProduced=Math.max(0,foodAvailable-foodStart);
    const desired=need*RationPolicy.factor();
    // Consuma prima il cibo ordinario; solo le politiche già autorizzate
    // consentono di intaccare la riserva se la razione scelta non è coperta.
    const ordinaryAvailable=Math.max(0,foodAvailable-stockPlan.protectedStart);
    const edibleNow=Math.min(foodAvailable,ordinaryAvailable+(stockPlan.canSpend?stockPlan.protectedStart:0));
    // Le riserve sementi sono diverse dalla politica generale di conservazione:
    // nessuna quantità riservata entra nel consumo se non liberata esplicitamente
    // dalla politica d'emergenza per carenza alimentare.
    const nonSeedEdible=Math.min(edibleNow,SeedReservePolicy.available(r));
    const seedReleased=SeedReservePolicy.releaseForShortage(r,Math.max(0,Math.min(edibleNow,desired)-nonSeedEdible));
    const consumed=Math.min(edibleNow,desired,nonSeedEdible+seedReleased),distribution=FoodDistributionEngine.plan(c,consumed,plan.cohorts?{cohorts:plan.cohorts.map(g=>({...g,jobs:{...g.jobs,caccia:(g.jobs.caccia||0)*(plan.assignments.caccia>0?clamp((shares.caccia||0)/plan.assignments.caccia,0,1):0)}}))}:plan),
      foodFactor=need?clamp(distribution.consumed/need,0,1):1;
    FoodLotEngine.consume(r,consumed);
    const reserveUsed=Math.max(0,consumed-ordinaryAvailable);
    const protectedAfterMeals=Math.max(0,stockPlan.protectedStart-reserveUsed);
    const reserveBlocked=desired>consumed+1e-6&&protectedAfterMeals>1e-6;
    const shortageBecauseReserve=reserveBlocked?Math.min(desired-consumed,protectedAfterMeals):0;
    const rationShortfall=consumed+1e-6<desired;
    // Demografia a sei fasce: nascite nella prima coorte, sopravvivenza e
    // passaggio d'età senza convertire gli anziani in adulti generici.
    // Le nascite dipendono dalle donne in età fertile effettivamente presenti
    // e dalla presenza di uomini in età riproduttiva nel campo.
    // Il morale e la disponibilità alimentare agiscono come nella v1.19;
    // non inseriamo moltiplicatori occulti per la singola istituzione.
    const births=FoodDistributionEngine.fedBirths(c,distribution)/x.yearDays
      *(NutritionCohorts.active()?NutritionCohorts.fertilityFactor(c):HungerEngine.fertilityFactor(c))*clamp(.95+c.morale/1000,.95,1.05);
    const housingCoverage=popStart?clamp(c.infrastructure.abitazioni/popStart,0,1):1;
    const cold=ColdExposureEngine.step(c,terrain,seasonName,popStart);
    const fuel=FuelEngine.step(r,{foodConsumed:consumed,cold,pop:popStart});
    // La scarsita di combustibile aggrava soltanto l'esposizione residua gia calcolata.
    if(fuel.heatingDeficit>0){const heatShortfall=1-fuel.heatingFactor;c.coldExposureDebt=clamp((Number(c.coldExposureDebt)||0)+heatShortfall*Math.max(.03,cold.residual*.10),0,30);cold.rate=clamp(cold.rate*(1+heatShortfall*.35),0,1);cold.fuelHeatingFactor=fuel.heatingFactor;}
    // Il deficit della singola alba aggiorna uno stato persistente:
    // pochi giorni senza cibo non producono più stragi istantanee.
    const hungerState=NutritionCohorts.active()?NutritionCohorts.step(c,distribution):HungerEngine.step(c,distribution.ratios);
    const cycle=DemographyV119.applyVitalCycle(c,{births,hungerRatesByBand:hungerState.risks,
      hungerRate:0,hungerRatesBySexMonth:hungerState.risksBySexMonth||null,exposureRate:cold.rate,exposureRatesBySexMonth:ClothingEngine.distribution(c,cold.rate).rates,regionId:id});
    // FIX31: ledger causale atomico rispetto al ciclo vitale.
    // Il motore delle coorti determina gli esiti; civ.last serve solo alla UI.
    if(cycle.births>0)DemographySeasonEngine.recordBirth(cycle.births,r.id);
    if(cycle.natural>0)DemographySeasonEngine.recordDeath('natural',cycle.natural,r.id);
    if(cycle.hunger>0)DemographySeasonEngine.recordDeath('hunger',cycle.hunger,r.id);
    if(cycle.exposure>0)DemographySeasonEngine.recordDeath('exposure',cycle.exposure,r.id);
    const hunger=cycle.hunger,exposure=cycle.exposure;
    r.pop=DemographyV119.total(c);
    // Stoccaggio combinato del VBA, quota non protetta deperisce 3x.
    // Carnivori/onnivori allevati mangiano dalle scorte DOPO gli umani.
    const livestockLate=LivestockEngine.afterHumans(r,c,herdPlan,Math.max(0,foodAvailable-consumed-protectedAfterMeals));
    FoodLotEngine.consume(r,livestockLate.animalConsumed);if(livestockLate.food>0){FoodCompositionEngine.add(r,'livestock','meat',livestockLate.food);FoodLotEngine.add(r,'livestock','meat',livestockLate.food,'fresh');}
    const foodBeforeDecay=Math.max(0,foodAvailable-consumed-livestockLate.animalConsumed+livestockLate.food);
    // Solo il surplus effettivo di questa alba può alimentare la riserva.
    // Il cibo iniziale non viene mai congelato per una nuova scelta di politica.
    const surplusProduced=Math.max(0,freshlyProduced+Math.max(0,livestockLate.food||0)-consumed-Math.max(0,livestockLate.animalConsumed||0));
    const reserveAdded=stockPlan.canAccumulate?Math.min(Math.max(0,stockPlan.target-protectedAfterMeals),
      Math.max(0,foodBeforeDecay-protectedAfterMeals),surplusProduced):0;
    const reserveBeforeDecay=Math.min(foodBeforeDecay,protectedAfterMeals+reserveAdded);
    const storageAllocation=DedicatedStorageEngine.allocate(r,c);
    const lotDecay=FoodLotEngine.decay(r,terrain.clima,seasonName,{capacity:storageAllocation.capacity,uncoveredFactor:x.uncoveredDecayFactor}),foodDecay=lotDecay.total;
    const forageProtected=storageAllocation.forage;
    const forageDecay=x.forageDecay*(Math.min(r.forage,forageProtected)+Math.max(0,r.forage-forageProtected)*x.uncoveredDecayFactor);
    c.lastStorage={capacity:storageAllocation.capacity,foodProtected:storageAllocation.food,forageProtected:Math.min(r.forage,forageProtected),foodUnprotected:storageAllocation.unprotectedFood,forageUnprotected:Math.max(0,r.forage-forageProtected)};
    FiberEngine.decay(r);
    r.forage=Math.max(0,r.forage-forageDecay);
    r.protectedFood=Math.min(r.food,foodBeforeDecay>0?reserveBeforeDecay*(r.food/foodBeforeDecay):0);
    // Equilibrio del Morale v20.2/v20.5 dal foglio Calcoli, con progresso/eventi gestiti altrove.
    const stockDays=need>0?stockPlan.accessibleStart/need:9999;
    const critical=housingCoverage<.5||stockDays<3;
    const foodImpact=foodFactor>=.999999?8:foodFactor>=.9?3:foodFactor>=.75?-5:-15;
    const stockImpact=stockDays>=30?3:stockDays>=7?0:stockDays>=3?-2:-5;
    const housingImpact=clamp((clamp(housingCoverage,0,1.25)-1)*8,-8,2);
    const idleRatio=work?Math.max(0,work-used)/work:0;
    const idleImpact=critical&&idleRatio>=.15?-2:critical&&idleRatio>=.05?-1:0;
    const deathImpact=clamp(-(hunger*.5+exposure*.25),-3,0);
    const equilibrium=clamp(50+foodImpact+stockImpact+housingImpact+idleImpact,0,100);
    c.morale=clamp(c.morale+(equilibrium-c.morale)*.005+deathImpact,0,100);
    const firstProjects=EquipmentEngine.infra.reduce((n,k)=>n+(infrastructureBefore[k]<=0&&(Number(c.infrastructure[k])||0)>0?1:0),0);
    const herdCaretakers=Math.max(0,Number(herdPlan.care?.used)||0);
    const herdPracticed=Object.entries(herdPlan.species||{}).reduce((n,[name,v])=>{
      const h=c.herds[name],assigned=Math.max(0,Number(herdPlan.care?.details?.[name]?.assigned)||0);
      const practiced=h?.count>0?clamp(Number(herdPlan.care?.details?.[name]?.care)||0,0,1):0;
      return n+assigned*practiced;
    },0);
    // Missioni dell'insediamento ancora attive all'inizio del giorno.
    // Viaggio/ritorno = esposizione che mantiene la competenza;
    // ricerca senza ritardi = pratica produttiva che la fa crescere.
    // I 3 esploratori restano 3 adulti fuori dal campo (non 2,7 persone).
    const expeditionDuty=explorationDutyForRegion(id);
    const skillsResult=SkillsEngine.update(c,{day:S.day,morale:moraleBeforeDay,work,workers:shares,
      // L'esperienza produttiva resta sulla spedizione fino al ritorno.
      explorers:expeditionDuty.travellingWorkers,explorationResearchWorkers:0,
      growthActive:Object.values(r.fieldCrops||{}).some(f=>f&&f.age<TerritorialCrops.species[f.speciesId]?.growthDays)?1:0,gatherPotential:gathering.capacity,
      gatherActual:foodGather+forageGather+woodGather+medicineGather,
      huntPotential:hunt.potential,huntTheoretical:hunt.theoretical,fishActual:fish,
      extractPotential:(shares.estrazione||0)*tool('estrazione')*tt.materiali*tt.accessibilita*.18,
      extractActual:extracted,herdCaretakers,herdPracticed,firstProjects});
    c.last={work,theoreticalWork,hungerWorkFactor:theoreticalWork>0?clamp(work/theoreticalWork,0,1):1,
      availableAdults:c.adults,availableYoung:c.young,foodRequired:need,foodConsumed:consumed,foodFactor,
      rationPolicy:RationPolicy.current(),rationTarget:desired,rationShortfall,rationVoluntary:RationPolicy.factor()<1,
      foodDistribution:{rule:distribution.rule,sharedFloor:distribution.sharedFloor,needs:distribution.needs,received:distribution.received,ratios:distribution.ratios,ratiosBySex:distribution.ratiosBySex||null,hunterNeed:distribution.hunterNeed||0,hunterReceived:distribution.hunterReceived||0,hunterPeople:distribution.hunterPeople||0},
      hungerDebt:[...hungerState.debt],hungerRisks:[...hungerState.risks],hungerStages:[...hungerState.stages],
      fertilityFromHunger:NutritionCohorts.active()?NutritionCohorts.fertilityFactor(c):HungerEngine.fertilityFactor(c),
      stockPolicy:stockPlan.policy,stockTarget:stockPlan.target,stockProtectedStart:stockPlan.protectedStart,
      stockAccessibleStart:stockPlan.accessibleStart,stockFresh:freshlyProduced,stockRestricted:reserveBlocked,
      stockReserveUsed:reserveUsed,stockReserveAdded:reserveAdded,stockReserveDecay:reserveBeforeDecay-r.protectedFood,
      stockShortageBecauseReserve:shortageBecauseReserve,stockProtectedEnd:r.protectedFood,
      stockHumanWithdrawal:Math.max(0,consumed-freshlyProduced),
      youngBirths:cycle.births,naturalDeaths:cycle.natural,hungerDeaths:hunger,exposureDeaths:exposure,ageBands:DemographyV119.summary(c),
      foodDecay,forageDecay,clothing,health,injured:HealthEngine.totals(c),medicalStock:r.medicinal,hunted:hunt.kills,harvested:foodGather,huntFood:hunt.food,workByActivity:{...shares,smontaggio:dismantling.workUsed,sperimentazione:experiments.workUsed,avvicinamentoDiretto:plan.directReserved||0},predatorWorkLost:predatorWork.loss,unusedWork:Math.max(0,work-used),
      coldExposure:{...cold},fuel:{...fuel},emergencyShelters:emergency,experimentation:experiments,fish,extracted:extracted+clayExtracted+stoneExtracted,extractionByType:{materiali:extracted,argilla:clayExtracted,pietra:stoneExtracted},huntBySpecies:hunt.bySpecies||{},lastAlba:S.day,toolProduction:madeTools,construction,housingCoverage,skills:skillsResult,equipment:{...craft,coverage:equipment.coverage,multiplier:equipment.mult},
      farming:{workers:shares.coltivazione||0,harvest:0,active:Object.keys(r.fieldCrops||{}).length>0},
      workPlan:{initial:plan.first,planned:{...plan.assignments},priorities:{...plan.priorities},eligible:{...plan.eligible},unassigned:plan.unused,cohorts:plan.cohorts||[]},
      harvestByType:{...gathering.production},gatheringCapacity:gathering.capacity,
      gatheringUnused:gathering.unused,harvestAllocation:gathering.allocation,
      livestock:{contained:Object.values(c.herds).reduce((s,h)=>s+h.count,0),
        shepherds:herdPlan.care.used,forageNeed:herdPlan.forageNeed,
        forageTarget:herdPlan.target,pasture:herdPlan.pasture,fromStock:livestockEarly.consumedForage,
        foodProduced:livestockEarly.vegetal+livestockLate.food,
        meatProduced:livestockEarly.food-livestockEarly.vegetal,
        managedSlaughter:livestockEarly.managed,emergencySlaughter:livestockEarly.emergency,
        escaped:livestockLate.escaped,births:livestockLate.births,
        naturalDeaths:livestockLate.naturalDeaths,hungerDeaths:livestockLate.hungerDeaths,
        containmentCoverage:livestockLate.coverage}};
    return c.last;
  },
  syncGlobalMorale(){
    const local=this.worldMorale(),external=Number(S.morale);
    if(!Number.isFinite(external)||Math.abs(local-external)<.00001)return;
    const delta=external-local;
    for(const r of Object.values(S.regions))if(r.pop>0){const c=this.ensure(r);c.morale=clamp(c.morale+delta,0,100);}
  },
  worldMorale(){let weighted=0,total=0;for(const r of Object.values(S.regions))if(r.pop>0){const c=this.ensure(r);weighted+=r.pop*c.morale;total+=r.pop;}return total?clamp(weighted/total,0,100):S.morale;}
};

const ACTIVE=[['raccolta','Raccolta','❧'],['caccia','Caccia','⌁'],['artigianato','Artigianato','⚒']];
const ACTIVITIES={raccolta:['Raccolta','❧'],caccia:['Caccia','⌁'],artigianato:['Artigianato','⚒'],coltivazione:['Coltivazione','♧'],pesca:['Pesca','≋'],allevamento:['Allevamento','♞'],estrazione:['Estrazione','⛏']};
const GOODS={commestibile:'Commestibile',foraggio:'Foraggio',legname:'Legname',medicinali:'Medicinali'};
const POLICY=[['libero','Consumare liberamente'],['stagionale','Mantenere una riserva stagionale'],['inverno','Conservare per l’inverno'],['emergenza','Proteggere una riserva d’emergenza']];
/* v1.20 — le scorte protette SONO le scorte esistenti, non inventari duplicati.
 * Solo il giocatore modifica/sblocca le direttive. Il deterioramento resta invariato. */
/* v1.51 — La scelta narrativa determina l'obiettivo di razione; la fame reale
 * continua a usare le sei fasce e il debito fisiologico già esistente. */
