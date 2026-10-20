const LIVESTOCK_SPECIES_PRODUCTION={"Bisonte":{"food":0.005,"materials":0.0},"Cammello":{"food":0.03,"materials":0.0},"Capra":{"food":0.025,"materials":0.0},"Cavallo":{"food":0.01,"materials":0.0},"Cervo":{"food":0.003,"materials":0.0},"Cinghiale":{"food":0.0,"materials":0.0},"Coniglio":{"food":0.0,"materials":0.0},"Elefante":{"food":0.0,"materials":0.0},"Gatto selvatico":{"food":0.0,"materials":0.0},"Gazzella":{"food":0.002,"materials":0.0},"Ghepardo":{"food":0.0,"materials":0.0},"Leone":{"food":0.0,"materials":0.0},"Leopardo":{"food":0.0,"materials":0.0},"Lepre Artica":{"food":0.0,"materials":0.0},"Lupo":{"food":0.0,"materials":0.0},"Mammut":{"food":0.005,"materials":0.0},"Mucca":{"food":0.05,"materials":0.0},"Orso":{"food":0.0,"materials":0.0},"Tigre":{"food":0.0,"materials":0.0},"Tigre dai Denti a Sciabola":{"food":0.0,"materials":0.0},"Topo":{"food":0.0,"materials":0.0},"Renna":{"food":0.015,"materials":0.0},"Volpe":{"food":0.0,"materials":0.0}};
/* Mio Civ v0.35 — Porting dei nuclei di modAllevamento.bas e
 * CalcolaObiettivoScortaForaggioRegione (modEconomia.bas).
 * Campi civ.herds: conteggi reali indipendenti dalle popolazioni selvatiche.
 * L'acquisizione/cattura iniziale NON è ancora collegata al motore VBA.
 */
const LIVESTOCK_V034={days:360,stockHorizon:90,fillHorizon:90,hungerResistance:10,
 escapeBase:.0005,managementThreshold:.9,managementRate:.05,reserveMin:4,reserveRatio:.25};
const LivestockEngine={
 normalize(c){
  if(!c.herds||typeof c.herds!=='object')c.herds={};
  for(const [name,original] of Object.entries(c.herds)){
   if(!EXCEL_FAUNA_MODEL.species[name]){delete c.herds[name];continue;}
   const h=typeof original==='number'?{count:original}:original;
   if(!h||typeof h!=='object'){delete c.herds[name];continue;}
   h.count=Number.isFinite(Number(h.count))?Math.max(0,Number(h.count)):0;
   h.knowledge=clamp(Number(h.knowledge)||0,0,100);
   h.breedingSkill=clamp(Number(h.breedingSkill)||0,0,100);
   h.careShare=clamp(Number(h.careShare)||0,0,1);
   if(h.grazing===undefined)h.grazing=false;
   if(h.slaughter===undefined)h.slaughter=false;
   h.historicMax=Math.max(h.count,Number.isFinite(Number(h.historicMax))?Math.max(0,Number(h.historicMax)):0);
   c.herds[name]=h;
  }
  return c.herds;
 },
 herd(c,name){
  if(!Object.hasOwn(EXCEL_FAUNA_MODEL.species,name))return null;
  const herds=this.normalize(c);
  if(!herds[name])herds[name]={count:0,knowledge:0,breedingSkill:0,careShare:0,grazing:false,slaughter:false,historicMax:0};
  return herds[name];
 },
 active(c){return Object.values(this.normalize(c)).some(h=>h.count>=1);},
 herdLoad(c){return Object.entries(this.normalize(c)).reduce((s,[name,h])=>s+h.count*Math.max(0,EXCEL_FAUNA_MODEL.species[name].consumo),0);},
 // OttimizzaAllevatoriRegione: soddisfa prima il lavoro richiesto dalla mandria.
 allocateCare(c,work,assigned,toolFactor=1,recordPractice=false){
  const herds=Object.entries(this.normalize(c)).filter(([,h])=>h.count>0),details={};
  let required=0;
  for(const [name,h] of herds){
   const sp=EXCEL_FAUNA_MODEL.species[name];
   const speciesKnowledge=civilizationSpeciesKnowledgeFactor(name),sharedBreeding=SpeciesExperience.breeding(name)/100,competence=clamp(.45*sharedBreeding+.3*h.knowledge/100+.25*speciesKnowledge,0,1);
   const capacity=10/Math.sqrt(Math.max(.0001,sp.consumo))*(.5+.5*competence)*Math.max(.0001,toolFactor);
   const need=h.count/capacity;required+=need;
   details[name]={competence,need,capacity};
  }
  const totalAssigned=Math.max(0,assigned),budget=Math.min(required,totalAssigned);
  let used=0;
  const sharesSum=herds.reduce((s,[,h])=>s+h.careShare,0);
  for(const [name,h] of herds){
   const speciesKnowledge=civilizationSpeciesKnowledgeFactor(name);
   const d=details[name],given=sharesSum>0?totalAssigned*h.careShare/sharesSum:
     (required>0?budget*d.need/required:0);
   d.assigned=given;d.care=d.need>0?clamp(given/d.need,0,1):1;if(recordPractice&&d.care>0&&h.count>0){h.knowledge=clamp(h.knowledge+.0025*d.care,0,100);h.breedingSkill=clamp(h.breedingSkill+.0015*d.care,0,100);SpeciesExperience.care(name,h.count,d.care,given);}
   // FRC originale modAllevamento.bas: addomesticabilita, allevamento specie, conoscenza specie, cura.
   d.reproduction=clamp((.5+.5*clamp(EXCEL_FAUNA_MODEL.species[name].addomesticabilita,0,1))*
    (.5+.5*clamp(SpeciesExperience.breeding(name)/100,0,1))*
    (.7+.3*clamp(speciesKnowledge,0,1))*(.5+.5*d.care),0,1);
   used+=given;
  }
  return {details,used:Math.min(totalAssigned,used),available:totalAssigned};
 },
 prepare(region,c,assigned,toolFactor){
  const herds=this.normalize(c),eco=RegionEngine.ensure(region,region.id);
  const care=this.allocateCare(c,0,assigned,toolFactor,true),species={};
  let vegTotal=0,animalTotal=0,pastureDemand=0;
  for(const [name,h] of Object.entries(herds))if(h.count>0){
   const sp=EXCEL_FAUNA_MODEL.species[name],veg=h.count*sp.consumo*(1-clamp(sp.quotaAnimale,0,1));
   const animal=h.count*sp.consumo*clamp(sp.quotaAnimale,0,1);
   species[name]={veg,animal,...(care.details[name]||{}),initial:h.count};
   vegTotal+=veg;animalTotal+=animal;if(h.grazing)pastureDemand+=veg;
  }
  const ratio=pastureDemand?Math.min(1,eco.resources.foraggio.stock/pastureDemand):0;
  let pasture=0,stockNeed=0;
  for(const [name,d] of Object.entries(species)){
   const h=herds[name];d.grazed=h.grazing?d.veg*ratio:0;d.stockNeed=Math.max(0,d.veg-d.grazed);
   pasture+=d.grazed;stockNeed+=d.stockNeed;
  }
  if(pasture>0)RegionEngine.consume(region,'foraggio',pasture);
  const availableNatural=eco.resources.foraggio.stock, maxNatural=eco.resources.foraggio.max;
  const scarcity=maxNatural?1-clamp(availableNatural/maxNatural,0,1):1;
  const target=Object.entries(species).reduce((s,[name,d])=>s+d.veg*LIVESTOCK_V034.stockHorizon*(herds[name].grazing?scarcity:1),0);
  const stockDeficit=Math.max(0,target-region.forage);
  return {species,care,vegTotal,animalTotal,pasture,stockNeed,target,
    forageNeed:stockNeed+stockDeficit/LIVESTOCK_V034.fillHorizon,
    containmentLoad:this.herdLoad(c),containmentCapacity:Math.max(0,c.infrastructure.contenimento||0)};
 },
 mortality(sp,d){const r=sp.mortalitaAnnua*(1+.5*(1-clamp(d.care??0,0,1))-.5*clamp(d.competence??0,0,1)*clamp(d.care??0,0,1));return clamp(r,0,1);},
 plantCycle(name,h,d,factor){
  const sp=EXCEL_FAUNA_MODEL.species[name],count=h.count;
  // D3 correzione VBA: anche gli esemplari contenuti possono riprodursi; d.reproduction gia' riduce nascite e prodotti.
  const birth=count<2?0:count*(Math.pow(1+Math.max(0,sp.riproduzioneAnnua),1/360)-1)*factor*(d.reproduction??0);
  const natural=count*(1-Math.pow(1-this.mortality(sp,d),1/360));
  const hunger=Math.max(0,count-natural)*(1-factor)/LIVESTOCK_V034.hungerResistance;
  const next=Math.max(0,count+birth-natural-hunger);
  return {birth,natural,hunger,next,production:count*(LIVESTOCK_SPECIES_PRODUCTION[name]?.food||0)*factor*(d.reproduction??0)};
 },
 // Riprende dal VBA l'obiettivo adaptive a 90 giorni e la scorta sostenibile.
 managementFactor(ctx,region,c,afterForage,forageGather){
  if(ctx.target<=1e-7||ctx.vegTotal<=1e-7)return 1;
  const surplus=Math.max(0,forageGather-ctx.stockNeed),capacityStorage=Math.max(0,c.infrastructure.stoccaggio||0);
  const total=region.food+afterForage,protectedShare=total>0?clamp(capacityStorage/total,0,1):1;
  const dep=clamp(EXCEL_CIV_MODEL.forageDecay*(protectedShare+(1-protectedShare)*EXCEL_CIV_MODEL.uncoveredDecayFactor),0,1);
  const q=1-dep,T=LIVESTOCK_V034.fillHorizon;
  const projected=dep<=1e-7?afterForage+surplus*T:afterForage*Math.pow(q,T)+surplus*q*(1-Math.pow(q,T))/dep;
  return clamp(1-Math.max(0,ctx.target-projected)/(ctx.vegTotal*LIVESTOCK_V034.stockHorizon),0,1);
 },
 beforeHumans(region,c,ctx,forageGather,otherFood){
  if(!Object.keys(ctx.species).length)return {food:0,materials:0,vegetal:0,managed:0,emergency:0,consumedForage:0,stockFactor:1,vegetalFood:0};
  const items=Object.entries(ctx.species),stockNeed=ctx.stockNeed,available=region.forage;
  const stockFactor=stockNeed>0?clamp(available/stockNeed,0,1):1;
  const consumedForage=stockNeed*stockFactor;region.forage=Math.max(0,region.forage-consumedForage);
  const sustainable=this.managementFactor(ctx,region,c,region.forage,forageGather);
  let food=0,materials=0,vegetal=0,managed=0,emergency=0;
  for(const [name,d] of items){
   const h=c.herds[name],sp=EXCEL_FAUNA_MODEL.species[name];
   d.plantFactor=d.veg>0?clamp((d.grazed+d.stockNeed*stockFactor)/d.veg,0,1):1;
   if(sp.quotaAnimale>0)continue;
   const cycle=this.plantCycle(name,h,d,d.plantFactor);
   d.cycle=cycle;h.historicMax=Math.max(h.historicMax,cycle.next);
   food+=cycle.production;vegetal+=cycle.production;
   let remaining=cycle.next;
   if(h.slaughter&&sp.resaCibo>0){
    const support=Math.min(d.plantFactor,sustainable,d.care);
    if(support<LIVESTOCK_V034.managementThreshold){
     const pressure=clamp((LIVESTOCK_V034.managementThreshold-support)/LIVESTOCK_V034.managementThreshold,0,1);
     const historical=Math.max(remaining,h.historicMax);
     const reserve=Math.min(historical,Math.max(LIVESTOCK_V034.reserveMin,historical*LIVESTOCK_V034.reserveRatio));
     const sustainableCount=Math.min(remaining,Math.max(reserve,historical*support));
     const killed=Math.min(Math.max(0,remaining-sustainableCount),remaining*LIVESTOCK_V034.managementRate*pressure);
     remaining-=killed;managed+=killed;food+=killed*sp.resaCibo;materials+=killed*sp.resaMateriali;
    }
   }
   d.remaining=remaining;
  }
  // RisolviMacellazioneAutomaticaRegione: preleva soltanto erbivori consentiti
  // quando le risorse complessive non coprono il pasto umano di oggi.
  const required=CivEngine.ration(c);
  const deficit=Math.max(0,required-(Math.max(0,otherFood)+food));
  const candidates=items.filter(([name,d])=>EXCEL_FAUNA_MODEL.species[name].quotaAnimale<=0&&c.herds[name].slaughter&&d.remaining>0);
  const biomass=candidates.reduce((s,[name,d])=>s+d.remaining*EXCEL_FAUNA_MODEL.species[name].resaCibo,0);
  const frac=biomass?Math.min(1,deficit/biomass):0;
  for(const [name,d] of candidates){const sp=EXCEL_FAUNA_MODEL.species[name],killed=d.remaining*frac;d.remaining-=killed;emergency+=killed;food+=killed*sp.resaCibo;materials+=killed*sp.resaMateriali;}
  for(const [name,d] of items)if(EXCEL_FAUNA_MODEL.species[name].quotaAnimale<=0)c.herds[name].count=Math.max(0,d.remaining);
  return {food,materials,vegetal,managed,emergency,consumedForage,stockFactor,vegetalFood:vegetal};
 },
 afterHumans(region,c,ctx,postHumanFood){
  const animalNeed=ctx.animalTotal,amount=Math.min(Math.max(0,postHumanFood),animalNeed),factor=animalNeed>0?amount/animalNeed:1;
  let food=0,escaped=0,births=0,naturalDeaths=0,hungerDeaths=0,extinctions=0;
  const coverage=ctx.containmentLoad>1e-7?clamp(ctx.containmentCapacity/ctx.containmentLoad,0,1):1;
  for(const [name,d] of Object.entries(ctx.species)){
   const h=c.herds[name],sp=EXCEL_FAUNA_MODEL.species[name];
   if(sp.quotaAnimale>0){
    const fa=(d.veg*d.plantFactor+d.animal*factor)/(d.veg+d.animal||1);
    const cycle=this.plantCycle(name,h,d,fa);d.cycle=cycle;h.count=cycle.next;food+=cycle.production;
   }
   births+=d.cycle?.birth||0;naturalDeaths+=d.cycle?.natural||0;hungerDeaths+=d.cycle?.hunger||0;
   h.historicMax=Math.max(h.historicMax,h.count);
   // RisolviFugheContenimentoRegione / ApplicaEstinzioneMandrieRegione.
   const flee=Math.min(h.count,h.count*(1-coverage)*LIVESTOCK_V034.escapeBase*(1.5-clamp(sp.addomesticabilita,0,1)));
   h.count=Math.max(0,h.count-flee);escaped+=flee;
   // Una specie ha un solo denominatore: tutte le mandrie ancora vive.
   // Soltanto le nascite sotto cura e contenimento danno credito.
   // Generazioni equivalenti gestionali, NON genealogiche.
   if(h.count>=1){
    const record=S.domestication?.species?.[name];
    if(record?.unlocked){
     let retained=0;
     if(d.care>0&&coverage>0){
      const survival=clamp(h.count/Math.max(1e-9,Number(d.cycle.next)||0),0,1);
      retained=Math.max(0,Number(d.cycle?.birth)||0)*survival*coverage;
      if(retained>0)record.controlledBirths=Math.max(0,Number(record.controlledBirths)||0)+retained;
     }
     DomesticationProgressA.observeBirths(name,retained,Math.max(1,Number(h.historicMax)||0,Number(d.initial)||0),d.care);
    }
   }
   if(flee>0){const wild=FaunaEngine.ensure(region,region.id).populations;
    if(!wild[name])wild[name]={value:0,births:0,naturalDeaths:0,hungerDeaths:0,predationDeaths:0,hunted:0,foodFactor:1};
    wild[name].value+=flee;
   }
   if(h.count<1){extinctions+=h.count;naturalDeaths+=h.count;h.count=0;}
  }
  return {animalConsumed:amount,animalFactor:factor,food,escaped,births,naturalDeaths,hungerDeaths,extinctions,coverage};
 }
};


/* MIO CIV v0.35 — modAgricoltura.bas / RisolviColtivazioneRegione.
 * I dati delle colture provengono da Elementi A30:J31 (Excel 10-10-2026).
 * La mancata selezione di una coltura equivale a indiceColtura=0 nel VBA.
 * Il ciclo viene chiuso in OGNI giorno della stagione di raccolta, incluso
 * un raccolto pari a 0: così il potenziale non si trascina all'anno dopo.
 */
