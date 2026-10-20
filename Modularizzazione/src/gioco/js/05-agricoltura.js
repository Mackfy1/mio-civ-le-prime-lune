const AgricultureEngine={
 crops:{Grano:EXCEL_CIV_MODEL.grano},
 state(name=''){return {name,days:0,progress:0,potential:0,maturation:0,last:null};},
 normalize(c){
   if(!c.crop||typeof c.crop!=='object'){c.crop=this.state();return;}
   const s=c.crop;
   // La v0.34 aveva progress=giornate-lavoro e potential=resa/ciclo:
   // non sono confrontabili con le nuove unità VBA. Azzeramento esplicito.
   if(!Object.hasOwn(s,'days')){c.crop=this.state('');return;}
   if(!this.crops[s.name])s.name='';
   for(const k of ['days','progress','potential','maturation'])s[k]=Math.max(0,Number(s[k])||0);
   if(!s.last||typeof s.last!=='object')s.last=null;
 },
 select(c,name){
   this.normalize(c);const chosen=this.crops[name]?name:'';
   if(c.crop.name!==chosen)c.crop=this.state(chosen);
   return c.crop.name;
 },
 isActive(c,seasonName){return Boolean(this.crops[c.crop?.name]?.activeSeasons.includes(seasonName));},
 step(c,regionModel,seasonName,workers,toolFactor,climateFactor){
   this.normalize(c);
   const s=c.crop,k=this.crops[s.name];
   if(!k){return {workers:0,harvest:0,increment:0,active:false,maturation:0};}
   const ability=.2+clamp(c.skills?.coltivazione||0,0,100)/100;
   const active=this.isActive(c,seasonName);
   const effective=active?Math.max(0,workers):0;
   const soil=k.fertility>0?Math.min(1,Math.max(0,regionModel.fertilita)/k.fertility):0;
   const water=(regionModel.piovosita>0&&k.water>0)?Math.min(1,Math.min(regionModel.piovosita/k.water,k.water/regionModel.piovosita)):0;
   const climate=Math.max(0,1+(Math.max(0,climateFactor)-1)*(1-k.tolerance));
   const difficulty=Math.max(.5,1-k.difficulty*.5);
   let increment=0;
   if(active&&k.work>0&&effective>0){
     increment=(effective/k.work)*k.yield*ability*soil*water*climate*difficulty*Math.max(0,toolFactor);
     s.potential=Math.max(0,s.potential+increment);
     s.days=Math.max(0,s.days+1);
   }
   s.maturation=k.growthDays>0?Math.min(1,Math.max(0,s.days)/k.growthDays):0;
   const maturation=s.maturation,potentialBeforeHarvest=s.potential;
   let harvest=0;
   if(seasonName.trim().toLowerCase()===k.harvestSeason.trim().toLowerCase()){
     harvest=Math.max(0,s.potential*maturation);
     s.potential=0;s.days=0;
   }
   s.progress=s.days;
   s.last={workers:effective,active,ability,soil,water,climate,difficulty,
     toolFactor,increment,maturation,potentialBeforeHarvest,harvest};
   return {...s.last};
 }
};

/* v1.60 — Consuetudini modificabili e coorti di lavoro temporanee.
 * I sessi e le età vivono nel registro mensile preesistente. Ogni giorno
 * il lavoro viene distribuito per gruppi (fascia × sesso), senza creare
 * abitanti individuali o professioni persistenti. */
