const EXCEL_FAUNA_MODEL={"source":"Simulatore Mio Civ.xlsm","version":"fauna-1.1","species":{"Bisonte":{"tipo":"Mammiferi","dieta":"Erbivoro","consumo":1.1,"quotaAnimale":0.0,"aggressivita":20.0,"predaMax":0.0,"riproduzioneAnnua":0.36,"mortalitaAnnua":0.12,"propensioneMigratoria":0.9,"addomesticabilita":0.3,"resaCibo":10.0,"resaMateriali":3.0},"Cammello":{"tipo":"Mammiferi","dieta":"Erbivoro","consumo":0.9,"quotaAnimale":0.0,"aggressivita":1.0,"predaMax":0.0,"riproduzioneAnnua":0.28,"mortalitaAnnua":0.1,"propensioneMigratoria":0.7,"addomesticabilita":0.85,"resaCibo":8.0,"resaMateriali":2.0},"Capra":{"tipo":"Mammiferi","dieta":"Erbivoro","consumo":0.18,"quotaAnimale":0.0,"aggressivita":2.0,"predaMax":0.0,"riproduzioneAnnua":0.88,"mortalitaAnnua":0.2,"propensioneMigratoria":0.5,"addomesticabilita":0.95,"resaCibo":4.0,"resaMateriali":1.0},"Cavallo":{"tipo":"Mammiferi","dieta":"Erbivoro","consumo":0.9,"quotaAnimale":0.0,"aggressivita":5.0,"predaMax":0.0,"riproduzioneAnnua":0.39,"mortalitaAnnua":0.1,"propensioneMigratoria":0.95,"addomesticabilita":0.85,"resaCibo":10.0,"resaMateriali":2.5},"Cervo":{"tipo":"Mammiferi","dieta":"Erbivoro","consumo":0.35,"quotaAnimale":0.0,"aggressivita":2.0,"predaMax":0.0,"riproduzioneAnnua":0.65,"mortalitaAnnua":0.18,"propensioneMigratoria":0.85,"addomesticabilita":0.35,"resaCibo":8.0,"resaMateriali":2.5},"Cinghiale":{"tipo":"Mammiferi","dieta":"Onnivoro","consumo":0.25,"quotaCommestibile":0.2,"limiteCommestibile":0.3,"quotaAnimale":0.0,"aggressivita":20.0,"predaMax":0.0,"riproduzioneAnnua":1.13,"mortalitaAnnua":0.25,"propensioneMigratoria":0.4,"addomesticabilita":0.8,"resaCibo":5.0,"resaMateriali":1.25},"Coniglio":{"tipo":"Mammiferi","dieta":"Erbivoro","consumo":0.015,"quotaAnimale":0.0,"aggressivita":0.0,"predaMax":0.0,"riproduzioneAnnua":5.65,"mortalitaAnnua":0.55,"propensioneMigratoria":0.2,"addomesticabilita":0.75,"resaCibo":1.0,"resaMateriali":0.25},"Elefante":{"tipo":"Mammiferi","dieta":"Erbivoro","consumo":4.5,"quotaAnimale":0.0,"aggressivita":10.0,"predaMax":0.0,"riproduzioneAnnua":0.09,"mortalitaAnnua":0.04,"propensioneMigratoria":0.8,"addomesticabilita":0.15,"resaCibo":20.0,"resaMateriali":7.5},"Gatto selvatico":{"tipo":"Mammiferi","dieta":"Carnivoro","consumo":0.03,"quotaAnimale":1.0,"aggressivita":0.0,"predaMax":1.0,"riproduzioneAnnua":1.28,"mortalitaAnnua":0.3,"propensioneMigratoria":0.15,"addomesticabilita":0.65,"resaCibo":1.0,"resaMateriali":0.25},"Gazzella":{"tipo":"Mammiferi","dieta":"Erbivoro","consumo":0.13,"quotaAnimale":0.0,"aggressivita":0.0,"predaMax":0.0,"riproduzioneAnnua":0.75,"mortalitaAnnua":0.2,"propensioneMigratoria":0.95,"addomesticabilita":0.15,"resaCibo":4.0,"resaMateriali":1.0},"Ghepardo":{"tipo":"Mammiferi","dieta":"Carnivoro","consumo":0.16,"quotaAnimale":1.0,"aggressivita":50.0,"predaMax":5.0,"riproduzioneAnnua":0.59,"mortalitaAnnua":0.18,"propensioneMigratoria":0.7,"addomesticabilita":0.1,"resaCibo":2.0,"resaMateriali":0.5},"Leone":{"tipo":"Mammiferi","dieta":"Carnivoro","consumo":0.42,"quotaAnimale":1.0,"aggressivita":50.0,"predaMax":10.0,"riproduzioneAnnua":0.47,"mortalitaAnnua":0.15,"propensioneMigratoria":0.4,"addomesticabilita":0.05,"resaCibo":6.0,"resaMateriali":1.75},"Leopardo":{"tipo":"Mammiferi","dieta":"Carnivoro","consumo":0.18,"quotaAnimale":1.0,"aggressivita":50.0,"predaMax":8.0,"riproduzioneAnnua":0.53,"mortalitaAnnua":0.15,"propensioneMigratoria":0.25,"addomesticabilita":0.03,"resaCibo":4.0,"resaMateriali":1.25},"Lepre Artica":{"tipo":"Mammiferi","dieta":"Erbivoro","consumo":0.015,"quotaAnimale":0.0,"aggressivita":0.0,"predaMax":0.0,"riproduzioneAnnua":2.5,"mortalitaAnnua":0.6,"propensioneMigratoria":0.3,"addomesticabilita":0.2,"resaCibo":1.0,"resaMateriali":0.25},"Lupo":{"tipo":"Mammiferi","dieta":"Carnivoro","consumo":0.15,"quotaAnimale":1.0,"aggressivita":50.0,"predaMax":10.0,"riproduzioneAnnua":0.81,"mortalitaAnnua":0.2,"propensioneMigratoria":0.8,"addomesticabilita":0.8,"resaCibo":4.0,"resaMateriali":1.25},"Mammut":{"tipo":"Mammiferi","dieta":"Erbivoro","consumo":5.5,"quotaAnimale":0.0,"aggressivita":5.0,"predaMax":0.0,"riproduzioneAnnua":0.1,"mortalitaAnnua":0.05,"propensioneMigratoria":0.65,"addomesticabilita":0.18,"resaCibo":20.0,"resaMateriali":9.0},"Mucca":{"tipo":"Mammiferi","dieta":"Erbivoro","consumo":1.0,"quotaAnimale":0.0,"aggressivita":0.0,"predaMax":0.0,"riproduzioneAnnua":0.33,"mortalitaAnnua":0.1,"propensioneMigratoria":0.35,"addomesticabilita":0.95,"resaCibo":10.0,"resaMateriali":3.0},"Orso":{"tipo":"Mammiferi","dieta":"Onnivoro","consumo":0.5,"quotaAnimale":0.5,"aggressivita":30.0,"predaMax":8.0,"riproduzioneAnnua":0.25,"mortalitaAnnua":0.08,"propensioneMigratoria":0.2,"addomesticabilita":0.03,"resaCibo":20.0,"resaMateriali":5.0},"Tigre":{"tipo":"Mammiferi","dieta":"Carnivoro","consumo":0.47,"quotaAnimale":1.0,"aggressivita":50.0,"predaMax":10.0,"riproduzioneAnnua":0.36,"mortalitaAnnua":0.12,"propensioneMigratoria":0.2,"addomesticabilita":0.02,"resaCibo":6.0,"resaMateriali":1.75},"Tigre dai Denti a Sciabola":{"tipo":"Mammiferi","dieta":"Carnivoro","consumo":0.5,"quotaAnimale":1.0,"aggressivita":70.0,"predaMax":10.0,"riproduzioneAnnua":0.39,"mortalitaAnnua":0.15,"propensioneMigratoria":0.6,"addomesticabilita":0.03,"resaCibo":8.0,"resaMateriali":2.5},"Topo":{"tipo":"Mammiferi","dieta":"Onnivoro","consumo":0.0005,"quotaCommestibile":0.05,"limiteCommestibile":0.1,"quotaAnimale":0.0,"aggressivita":0.0,"predaMax":0.0,"riproduzioneAnnua":12.0,"mortalitaAnnua":0.7,"propensioneMigratoria":0.1,"addomesticabilita":0.55,"resaCibo":0.2,"resaMateriali":0.05},"Renna":{"tipo":"Mammiferi","dieta":"Erbivoro","consumo":0.35,"quotaAnimale":0.0,"aggressivita":5.0,"predaMax":0.0,"riproduzioneAnnua":0.55,"mortalitaAnnua":0.2,"propensioneMigratoria":0.95,"addomesticabilita":0.85,"resaCibo":8.0,"resaMateriali":2.5},"Volpe":{"tipo":"Mammiferi","dieta":"Onnivoro","consumo":0.03,"quotaAnimale":0.75,"aggressivita":10.0,"predaMax":1.0,"riproduzioneAnnua":1.4,"mortalitaAnnua":0.25,"propensioneMigratoria":0.3,"addomesticabilita":0.45,"resaCibo":1.0,"resaMateriali":0.3}},"initialPopulations":{"1":{"Cervo":1000.0,"Cavallo":500.0,"Coniglio":8000.0,"Cinghiale":600.0,"Mucca":300.0,"Topo":30000.0,"Lupo":30.0,"Volpe":100.0,"Orso":15.0},"2":{"Mucca":500.0,"Topo":50000.0},"3":{"Cervo":2000.0,"Cinghiale":2500.0,"Topo":20000.0,"Coniglio":15000.0},"4":{},"5":{},"6":{"Cinghiale":500.0,"Leopardo":20.0},"7":{"Cammello":100.0},"8":{"Elefante":30.0},"9":{"Renna":500.0},"10":{"Lepre Artica":5000.0}},"resistenzaFame":10,"quotaPredabile":0.1,"successoPredazione":0.25,"climateCompatibility":{"Bisonte":{"Arido":false,"Artico":false,"Freddo":true,"Temperato":true,"Tropicale":false},"Cammello":{"Arido":true,"Artico":false,"Freddo":false,"Temperato":false,"Tropicale":false},"Capra":{"Arido":true,"Artico":false,"Freddo":true,"Temperato":true,"Tropicale":true},"Cavallo":{"Arido":true,"Artico":false,"Freddo":true,"Temperato":true,"Tropicale":false},"Cervo":{"Arido":false,"Artico":false,"Freddo":true,"Temperato":true,"Tropicale":false},"Cinghiale":{"Arido":false,"Artico":false,"Freddo":true,"Temperato":true,"Tropicale":true},"Coniglio":{"Arido":true,"Artico":false,"Freddo":true,"Temperato":true,"Tropicale":false},"Elefante":{"Arido":true,"Artico":false,"Freddo":false,"Temperato":false,"Tropicale":true},"Gatto selvatico":{"Arido":true,"Artico":false,"Freddo":true,"Temperato":true,"Tropicale":false},"Gazzella":{"Arido":true,"Artico":false,"Freddo":false,"Temperato":false,"Tropicale":true},"Ghepardo":{"Arido":true,"Artico":false,"Freddo":false,"Temperato":false,"Tropicale":true},"Leone":{"Arido":true,"Artico":false,"Freddo":false,"Temperato":false,"Tropicale":true},"Leopardo":{"Arido":true,"Artico":false,"Freddo":true,"Temperato":true,"Tropicale":true},"Lepre Artica":{"Arido":false,"Artico":true,"Freddo":true,"Temperato":false,"Tropicale":false},"Lupo":{"Arido":true,"Artico":true,"Freddo":true,"Temperato":true,"Tropicale":false},"Mammut":{"Arido":false,"Artico":true,"Freddo":true,"Temperato":false,"Tropicale":false},"Mucca":{"Arido":true,"Artico":false,"Freddo":true,"Temperato":true,"Tropicale":true},"Orso":{"Arido":true,"Artico":true,"Freddo":true,"Temperato":true,"Tropicale":false},"Tigre":{"Arido":false,"Artico":false,"Freddo":true,"Temperato":true,"Tropicale":true},"Tigre dai Denti a Sciabola":{"Arido":true,"Artico":false,"Freddo":false,"Temperato":true,"Tropicale":true},"Topo":{"Arido":true,"Artico":false,"Freddo":true,"Temperato":true,"Tropicale":true},"Renna":{"Arido":false,"Artico":true,"Freddo":true,"Temperato":false,"Tropicale":false},"Volpe":{"Arido":true,"Artico":true,"Freddo":true,"Temperato":true,"Tropicale":false}}};
/* MIO CIV v0.31 — FAUNA: trasferimento dei blocchi di modFauna.bas.
 * Fonte: modFauna v20.6/v18.4 e valori Mappa/Calcoli del file 20261010-205332.
 * Sequenza generale del coordinatore e conoscenza specie ancora da allineare.
 */
const FAUNA_PARAMETERS={
 herbivoreDensity:10, carnivoreDensity:.005, ecosystemThreshold:.4,
 predationSuccess:.25, preyHorizon:90, hungerResistance:10,
 humanPreyHorizon:90,
 terrainMultiplier:{Prateria:1.25,Pianura:1,Collina:.85,Montagna:.55,Deserto:.3,Tundra:.45,Palude:.8,Costa:.7,Mare:0,Oceano:0}
};
const FaunaEngine={
 createState(id){const raw=EXCEL_FAUNA_MODEL.initialPopulations[String(Number(id.slice(1)))]||{};
  return {populations:Object.fromEntries(Object.entries(raw).map(([name,n])=>[name,this.emptySpecies(n)])),dispersionBuffer:{},lastMigration:[],lastDispersion:[]};
 },
 emptySpecies(n=0){return {value:n,births:0,naturalDeaths:0,hungerDeaths:0,predationDeaths:0,hunted:0,foodFactor:1,scarcity:0,densityFactor:1,potentialMigrants:0,realPreyFood:0};},
 ensure(region,id){if(!region.faunaState)region.faunaState=this.createState(id);
  const f=region.faunaState;if(!f.populations)f.populations={};if(!f.dispersionBuffer)f.dispersionBuffer={};
  for(const p of Object.values(f.populations)){if(!Number.isFinite(p.scarcity))p.scarcity=clamp(1-(p.foodFactor??1),0,1);if(!Number.isFinite(p.potentialMigrants))p.potentialMigrants=0;}
  return f;
 },
 species(name){return EXCEL_FAUNA_MODEL.species[name];},
 // La dieta descrive l'animale; l'uso della densità dipende invece dalla caccia effettiva.
 isForager(name){const sp=this.species(name);return !!sp&&(Number(sp.quotaAnimale)||0)<=0;},
 isPredator(name){const sp=this.species(name);return !!sp&&(Number(sp.quotaAnimale)||0)>0&&(Number(sp.predaMax)||0)>0;},
 // Alias compatibile con moduli eventualmente presenti nei vecchi salvataggi.
 isHerb(name){return this.isForager(name);},
 rateBirth(a){return Math.pow(1+Math.max(0,a),1/360)-1;},
 rateDeath(a){return 1-Math.pow(1-clamp(a,0,.999999),1/360);},
 density(name,pop,id,forHunting=false){
  const sp=this.species(name),d=EXCEL_REGION_MODEL.regions[id];if(!sp||!d||d.areaKm2<=0||sp.consumo<=0)return pop>0?1e6:0;
  const base=(this.isForager(name)?FAUNA_PARAMETERS.herbivoreDensity:FAUNA_PARAMETERS.carnivoreDensity);
  const terrain=FAUNA_PARAMETERS.terrainMultiplier[d.terreno]??1;
  const factor=this.isForager(name)||forHunting?terrain:1;
  if(factor<=0)return pop>0?1e6:0;
  return (pop/d.areaKm2)/((base*factor)/sp.consumo);
 },
 accessibility(name,pop,id){return pop>0?Math.sqrt(Math.min(1,this.density(name,pop,id,true))):0;},
 preyBiomass(region,id,predatorName){const predator=this.species(predatorName);if(!predator)return 0;
  return Object.entries(this.ensure(region,id).populations).reduce((v,[name,p])=>{
   const prey=this.species(name);return v+(prey&&name!==predatorName&&prey.resaCibo>0&&prey.resaCibo<=predator.predaMax?
    p.value*prey.resaCibo*this.accessibility(name,p.value,id):0);
  },0);
 },
 /* Specie non predatrici: dieta onnivora a basso impatto sul Commestibile, senza cibo gratuito. */
 feedHerbivores(region,id){
  const eco=RegionEngine.ensure(region,id),state=this.ensure(region,id),groups=[];
  let totalDemand=0,commConsumedTotal=0;
  const commRegen=RegionEngine.dailyRegeneration(id,eco.lastSeason||'Primavera',eco).commestibile;
  // Il tetto è sulla rigenerazione della singola specie e dell'alba, non sullo stock totale.
  // Il prelievo reale avviene una sola volta, prima dell'assegnazione del Foraggio.
  for(const [name,p] of Object.entries(state.populations))if(this.isForager(name)){
   const sp=this.species(name),need=Math.max(0,p.value*sp.consumo),idx=this.density(name,p.value,id);
   const quota=clamp(Number(sp.quotaCommestibile)||0,0,1);
   const maxRegen=clamp(Number(sp.limiteCommestibile)||0,0,1);
   const desired=need*quota;
   const actual=RegionEngine.consume(region,'commestibile',Math.min(desired,commRegen*maxRegen));
   const forageNeed=Math.max(0,need-actual),rate=idx<=1?1:1/idx;
   groups.push({name,p,need:forageNeed,totalNeed:need,commActual:actual,index:idx,rate,allocated:0,active:forageNeed>0});
   totalDemand+=forageNeed;commConsumedTotal+=actual;
  }
  const stock=eco.resources.foraggio.stock,max=eco.resources.foraggio.max;
  const regen=RegionEngine.dailyRegeneration(id,eco.lastSeason||'Primavera',eco).foraggio;
  const scarcityConsumption=totalDemand<=regen?0:clamp(1-stock/Math.max(1e-9,(totalDemand-regen)*90),0,1);
  const scarcityStock=max>0?clamp((FAUNA_PARAMETERS.ecosystemThreshold-stock/max)/FAUNA_PARAMETERS.ecosystemThreshold,0,1):0;
  const scarcityRegional=Math.max(scarcityConsumption,scarcityStock);
  const foodRegional=totalDemand>0?clamp((stock*.8+regen)/totalDemand,0,1):1;
  // ModFauna distribuisce solo fino a stock*0.8+rigenerazione (e mai più dello stock fisico).
  let available=Math.min(stock,Math.min(totalDemand,Math.max(0,stock*.8+regen)));
  for(const g of groups){g.weight=foodRegional<=0?0:Math.pow(foodRegional,g.index);
   g.p.scarcity=clamp(1-Math.pow(1-scarcityRegional,g.index),0,1);
   g.p.densityFactor=g.rate;
  }
  let active=groups.filter(g=>g.active),passes=0;
  while(active.length&&available>1e-8&&passes++<groups.length+2){
   const totalWeight=active.reduce((v,g)=>v+g.need*g.weight,0);if(totalWeight<=0)break;
   const saturating=active.filter(g=>available*g.need*g.weight/totalWeight>=g.need-g.allocated-1e-10);
   if(!saturating.length){for(const g of active)g.allocated+=available*g.need*g.weight/totalWeight;available=0;break;}
   for(const g of saturating){const q=Math.max(0,g.need-g.allocated);g.allocated+=q;available=Math.max(0,available-q);g.active=false;}
   active=active.filter(g=>g.active);
  }
  const consumed=groups.reduce((v,g)=>v+g.allocated,0);
  RegionEngine.consume(region,'foraggio',consumed);
  for(const g of groups)g.p.foodFactor=g.totalNeed>0?clamp((g.commActual+g.allocated)/g.totalNeed,0,1):1;
  state.herbivoreConsumption=consumed;
  state.foragerCommConsumed=commConsumedTotal;
 },
 /* Predazione in due fasi: pressione teorica e morti reali (modFauna). */
 resolvePredation(region,id){
  const state=this.ensure(region,id),pressure={},meatPotential={},meatReal={};
  for(const [predator,p] of Object.entries(state.populations))if(this.isPredator(predator)){
   const sp=this.species(predator);if(!sp)continue;
   const need=Math.max(0,p.value*sp.consumo*sp.quotaAnimale),biomass=this.preyBiomass(region,id,predator);
   const fa=need>0?clamp(biomass/Math.max(1e-9,need/FAUNA_PARAMETERS.predationSuccess*FAUNA_PARAMETERS.preyHorizon),0,1):0;
   const idx=this.density(predator,p.value,id),penalty=idx<=1?1:1/idx;
   meatPotential[predator]=need*fa*penalty;pressure[predator]=biomass>0?meatPotential[predator]/biomass:0;
   meatReal[predator]=0;
  }
  for(const [preyName,prey] of Object.entries(state.populations))if(prey.value>0){
   const species=this.species(preyName);if(!species||species.resaCibo<=0)continue;
   const competitors=Object.keys(pressure).filter(name=>name!==preyName&&species.resaCibo<=this.species(name).predaMax&&pressure[name]>0);
   const total=competitors.reduce((v,name)=>v+pressure[name],0);
   const access=this.accessibility(preyName,prey.value,id);
   const avail=Math.max(0,prey.value-(prey.naturalDeaths||0)-(prey.hungerDeaths||0));
   prey.predationDeaths=Math.min(avail,Math.max(0,prey.value*access*total));
   if(total>0&&prey.predationDeaths>0)for(const predator of competitors)
    meatReal[predator]+=prey.predationDeaths*species.resaCibo*pressure[predator]/total;
  }
  return {meatReal,meatPotential,pressure};
 },
 /* I predatori si alimentano di prede REALMENTE morte e, per quota non animale, di Commestibile. */
 feedPredators(region,id,predation){
  const state=this.ensure(region,id),eco=RegionEngine.ensure(region,id),group=[];
  const stock=eco.resources.commestibile.stock;
  const regen=RegionEngine.dailyRegeneration(id,eco.lastSeason||'Primavera',eco).commestibile;
  let commDemand=0;
  for(const [name,p] of Object.entries(state.populations))if(this.isPredator(name)){
   const sp=this.species(name);if(!sp)continue;
   const need=p.value*sp.consumo,idx=this.density(name,p.value,id),penalty=idx<=1?1:1/idx;
   const actual=predation.meatReal[name]||0,meatEquiv=penalty>0?actual/penalty:0;
   const hasVegetable=sp.quotaAnimale<1,vegetableNeed=need*(1-sp.quotaAnimale);
   const wanted=hasVegetable?Math.max(0,need-meatEquiv):0;
   const biomass=this.preyBiomass(region,id,name),animalNeed=need*sp.quotaAnimale;
   const theoretic=animalNeed>0?clamp(biomass/Math.max(1e-9,animalNeed/FAUNA_PARAMETERS.predationSuccess*90),0,1):0;
   const predScarcity=animalNeed>0?clamp(1-biomass/Math.max(1e-9,animalNeed/FAUNA_PARAMETERS.predationSuccess*180),0,1):0;
   group.push({name,p,sp,need,idx,penalty,meatEquiv,wanted,vegetableNeed,theoretic,predScarcity});
   commDemand+=wanted*penalty;
  }
  const commAvailable=Math.min(stock,Math.max(0,stock*.8+regen));
  const faComm=commDemand>0?clamp(commAvailable/commDemand,0,1):1;
  const consumed=Math.min(commAvailable,commDemand);
  RegionEngine.consume(region,'commestibile',consumed);
  const scarcityComm=commDemand<=regen?0:clamp(1-stock/Math.max(1e-9,(commDemand-regen)*90),0,1);
  for(const g of group){
   const {p,need,penalty,meatEquiv,wanted,vegetableNeed,theoretic,predScarcity}=g;
   p.realPreyFood=predation.meatReal[g.name]||0;
   p.foodFactor=need>0?clamp((meatEquiv+wanted*faComm)/need,0,1)*penalty:1;
   const hypotheticalMeat=need*g.sp.quotaAnimale*(1-predScarcity);
   const hypotheticalPlant=vegetableNeed>0?Math.max(0,need-hypotheticalMeat):0;
   const scFood=need>0?clamp(1-(hypotheticalMeat+hypotheticalPlant*(1-scarcityComm))/need,0,1):0;
   p.scarcity=clamp(Math.max(scFood,g.idx<=1?0:1-1/g.idx),0,1);
  }
  state.predatorCommConsumed=consumed;
 },
 tickRegion(region,id){
  const state=this.ensure(region,id),pairs=Object.entries(state.populations);
  for(const [,p] of pairs){p.births=p.naturalDeaths=p.hungerDeaths=p.predationDeaths=p.hunted=0;p.potentialMigrants=0;}
  this.feedHerbivores(region,id);
  // Prima i consumatori ambientali; tutte le specie restano predabili, anche i carnivori.
  for(const [name,p] of pairs)if(this.isForager(name)){
   const sp=this.species(name);
   p.births=p.value*this.rateBirth(sp.riproduzioneAnnua)*p.foodFactor*(1-p.scarcity*.25)*p.densityFactor;
   p.naturalDeaths=p.value*this.rateDeath(sp.mortalitaAnnua);
   p.potentialMigrants=this.migrantShare(p.value,p.scarcity,sp.propensioneMigratoria);
   const possible=Math.max(0,p.value-p.naturalDeaths);
   p.hungerDeaths=p.foodFactor<=.8?Math.min(possible,Math.max(0,p.value-p.potentialMigrants)*(.8-p.foodFactor)/FAUNA_PARAMETERS.hungerResistance):0;
  }
  for(const [name,p] of pairs)if(this.isPredator(name)){
   const sp=this.species(name);p.naturalDeaths=p.value*this.rateDeath(sp.mortalitaAnnua);
  }
  const predation=this.resolvePredation(region,id);
  this.feedPredators(region,id,predation);
  for(const [name,p] of pairs)if(this.isPredator(name)){
   const sp=this.species(name);if(!sp)continue;
   p.births=p.value*this.rateBirth(sp.riproduzioneAnnua)*p.foodFactor*(1-p.scarcity);
   // I decessi naturali sono già stati riservati prima della predazione.
   p.potentialMigrants=this.migrantShare(p.value,p.scarcity,sp.propensioneMigratoria);
   p.hungerDeaths=Math.min(Math.max(0,p.value-p.naturalDeaths-p.predationDeaths),Math.max(0,p.value-p.potentialMigrants)*(1-p.foodFactor)/FAUNA_PARAMETERS.hungerResistance);
  }
  for(const [,p] of pairs)p.value=Math.max(0,p.value+p.births-p.naturalDeaths-p.hungerDeaths-p.predationDeaths);
  return state;
 },
 migrantShare(pop,scarcity,prop){const x=clamp(scarcity,0,1)*clamp(prop,0,1);return x<=0?0:x>=1?pop:pop*(1-Math.pow(1-x,1/90));},
 /* Solo caccia di specie abilitate, con rarità/accessibilità e cibo effettivo. */
 hunt(region,allowed,hunters){
  const state=region.faunaState;if(!state||hunters<=0)return {food:0,materials:0,kills:0,potential:0,theoretical:0,bySpecies:{}};
  const id=region.id,candidates=[];let biomass=0;
  for(const [name,p] of Object.entries(state.populations)){
   const sp=this.species(name);if(!sp||huntPriority(allowed[name])===0||sp.resaCibo<=0||p.value<=0)continue;
   const stage=(region.faunaKnowledge||{})[name],localKnowledge={ignoto:0,tracce:.12,avvistamento:.48,conosciuta:.78,studiata:1}[stage]||0,sharedKnowledge=civilizationSpeciesKnowledgeFactor(name);
   // La conoscenza generale non rivela la presenza di fauna in una regione: per
   // cacciare occorre almeno una identificazione locale attendibile.
   if(localKnowledge<.45)continue;
   const knowledgeFactor=.35+.65*clamp(.6*localKnowledge+.4*sharedKnowledge,0,1),acc=this.accessibility(name,p.value,id);
   const available=p.value*sp.resaCibo*acc*knowledgeFactor;
   const weight=1/huntPriority(allowed[name]);candidates.push({name,p,sp,acc,knowledgeFactor,available,weight});biomass+=available*weight;
  }
  if(biomass<=0)return {food:0,materials:0,kills:0,potential:hunters*.5,theoretical:0,bySpecies:{}};
  const potential=hunters*.5;
  const theoretical=potential*clamp(biomass/Math.max(1e-9,potential*FAUNA_PARAMETERS.humanPreyHorizon),0,1);
  const pressure=theoretical/biomass;
  let food=0,materials=0,kills=0,bySpecies={};
  for(const c of candidates){
   const victims=Math.min(c.p.value,Math.max(0,c.p.value*c.acc*c.knowledgeFactor*pressure*c.weight));
   c.p.value-=victims;c.p.hunted+=victims;food+=victims*c.sp.resaCibo;materials+=victims*c.sp.resaMateriali;kills+=victims;bySpecies[c.name]=(bySpecies[c.name]||0)+victims;
  }
  return {food,materials,kills,potential,theoretical,bySpecies};
 },
 /* CalcolaMigrazioni per scarsità + CalcolaDispersioneNaturale con buffer interi. */
 migrateAll(regions){
  const moves=[],dispersions=[];
  // Il trasferimento viene applicato in due fasi, evitando dipendenza dall'ordine regioni.
  for(const [from,region] of Object.entries(regions)){
   const f=this.ensure(region,from),d=EXCEL_REGION_MODEL.regions[from];if(!d)continue;
   for(const [name,p] of Object.entries(f.populations)){
    const sp=this.species(name);if(!sp||p.value<=0)continue;
    let dest=null,best=p.scarcity;
    for(const to of d.collegamenti){const target=regions[to];if(!target||!EXCEL_FAUNA_MODEL.climateCompatibility[name]?.[EXCEL_REGION_MODEL.regions[to]?.clima])continue;
     const other=this.ensure(target,to).populations[name];const shortage=other?.scarcity??0;
     if(shortage<best){best=shortage;dest=to;}
    }
    const qty=Math.min(p.value,Math.max(0,p.potentialMigrants||0));
    if(dest&&qty>0)moves.push({from,to:dest,name,amount:qty,sourceBefore:p.value,reason:'scarsità'});
   }
  }
  // Disponibilità netta dopo la migrazione di scarsità.
  const slated={};for(const m of moves){const k=m.from+'|'+m.name;slated[k]=(slated[k]||0)+m.amount;}
  for(const [from,region] of Object.entries(regions)){
   const f=this.ensure(region,from),d=EXCEL_REGION_MODEL.regions[from];if(!d)continue;
   for(const [name,p] of Object.entries(f.populations)){
    const sp=this.species(name);if(!sp||p.value<=0)continue;
    const buffer=f.dispersionBuffer[name]||(f.dispersionBuffer[name]={});
    const attractions=[];
    for(const to of d.collegamenti){
     const target=regions[to],td=EXCEL_REGION_MODEL.regions[to];if(!target||!td)continue;
     const tf=this.ensure(target,to),tp=tf.populations[name];
     if(!EXCEL_FAUNA_MODEL.climateCompatibility[name]?.[td.clima]){delete buffer[to];continue;}
     const pop=tp?.value||0,supply=target.ecology?.resources;
     if(!supply)continue;
     let capacityFood=0,capacityDensity=0;
     if(this.isForager(name)){
      const available=Math.max(0,supply.foraggio.stock*.8+(RegionEngine.dailyRegeneration(to,target.ecology.lastSeason,target.ecology).foraggio)*90-(this.ensure(target,to).herbivoreConsumption||0)*90);
      capacityFood=available/Math.max(1e-9,sp.consumo*90);
      capacityDensity=Math.max(0,td.areaKm2*FAUNA_PARAMETERS.herbivoreDensity*(FAUNA_PARAMETERS.terrainMultiplier[td.terreno]??1)/sp.consumo-pop);
     }else{
      const biomass=this.preyBiomass(target,to,name)*FAUNA_PARAMETERS.predationSuccess;
      const plant=Math.max(0,supply.commestibile.stock*.8+RegionEngine.dailyRegeneration(to,target.ecology.lastSeason,target.ecology).commestibile*90-(tf.predatorCommConsumed||0)*90);
      capacityFood=sp.quotaAnimale>=1?biomass/(sp.consumo*90):Math.min((biomass+plant)/(sp.consumo*90),plant/(Math.max(1e-9,1-sp.quotaAnimale)*sp.consumo*90));
      capacityFood=Math.max(0,capacityFood-pop);
      capacityDensity=Math.max(0,td.areaKm2*FAUNA_PARAMETERS.carnivoreDensity/sp.consumo-pop);
     }
     const attractive=clamp(Math.min(capacityFood,capacityDensity)/Math.max(1,pop),0,1);
     if(attractive>0)attractions.push({to,attractive});else delete buffer[to];
    }
    if(!attractions.length){for(const key of Object.keys(buffer))delete buffer[key];continue;}
    const total=attractions.reduce((v,a)=>v+a.attractive,0),max=Math.max(...attractions.map(a=>a.attractive));
    const born=Math.max(0,p.births||0)*clamp(sp.propensioneMigratoria,0,1)*max;
    for(const a of attractions)buffer[a.to]=(buffer[a.to]||0)+born*a.attractive/total;
    let free=Math.max(0,Math.floor(p.value-(slated[from+'|'+name]||0)));
    for(const a of attractions){if(free<=0)break;
     const count=Math.min(free,Math.floor(Math.max(0,buffer[a.to]||0)));
     if(count>0){dispersions.push({from,to:a.to,name,amount:count,reason:'dispersione'});buffer[a.to]-=count;free-=count;}
    }
   }
  }
  for(const m of [...moves,...dispersions]){
   const fp=this.ensure(regions[m.from],m.from).populations[m.name];
   const tf=this.ensure(regions[m.to],m.to);
   if(!tf.populations[m.name])tf.populations[m.name]=this.emptySpecies();
   const n=Math.min(fp.value,m.amount);fp.value-=n;tf.populations[m.name].value+=n;m.amount=n;
  }
  return [...moves,...dispersions].filter(m=>m.amount>0);
 }
};

/* MIO CIV v0.36 — MOTORE CIVILE GIORNALIERO
   Fonte: modCivilta.bas / modSimulazione.bas v20.6 e fogli Demografia,
   Civiltà, Mappa, Elementi, Civ Attrezzatura, Calcoli (10-10-2026).
   Le parti non ancora replicate 1:1 sono marcate come adattamenti.
*/
