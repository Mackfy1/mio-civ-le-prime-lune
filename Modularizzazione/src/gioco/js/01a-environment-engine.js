/* EnvironmentEngine v1 — Fase A: sola atmosfera esterna regionale.
 * Calibrazione sintetica (non osservazioni geografiche reali).
 * Climi: media annua °C, semiescursione stagionale °C, umidità di base %.
 * piovosita del mondo e' indice relativo 0..100, NON mm misurati.
 * Variabilità persistente AR(1) e PRNG locale deterministico per regione/alba.
 * Non modifica le condizioni all'interno di case, ripari, depositi, lotti o suoli.
 */
const EnvironmentEngine={
 version:1,
 climates:Object.freeze({
  Temperato:{mean:12,amplitude:11,humidity:68},
  Tropicale:{mean:26,amplitude:3,humidity:78},
  Arido:{mean:23,amplitude:12,humidity:35},
  Freddo:{mean:3,amplitude:12,humidity:67},
  Artico:{mean:-10,amplitude:14,humidity:72}
 }),
 terrain:Object.freeze({
  Prateria:{temperature:0,humidity:0,wind:1},
  Pianura:{temperature:0,humidity:0,wind:1},
  Collina:{temperature:-1,humidity:2,wind:1.15},
  Montagna:{temperature:-4,humidity:3,wind:1.4},
  Deserto:{temperature:2,humidity:-8,wind:1.15},
  Tundra:{temperature:-2,humidity:0,wind:1.2},
  Palude:{temperature:0,humidity:12,wind:.7},
  Costa:{temperature:0,humidity:8,wind:1.2}
 }),
 clamp(v,lo,hi){return Math.max(lo,Math.min(hi,v));},
 // FNV-1a: nessun consumo del generatore casuale globale.
 hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;},
 random(seed,id,day,channel){return this.hash(String(seed)+'|'+id+'|'+day+'|'+channel)/4294967296;},
 normal(seed,id,day,channel){const a=Math.max(1e-9,this.random(seed,id,day,channel+'a'));const b=this.random(seed,id,day,channel+'b');return Math.sqrt(-2*Math.log(a))*Math.cos(2*Math.PI*b);},
 getDefinition(world,id){return (world?.defs||[]).find(d=>d.id===id)||null;},
 initial(){return {version:1,byRegion:{}};},
 // Restituisce sempre una copia; nessun lettore può mutare lo stato fisico.
 read(state,id){const x=state?.byRegion?.[id]?.current;return x?{...x}:null;},
 step(state,world,day){
  if(!state||!state.byRegion||!Number.isInteger(day)||day<1)throw Error('EnvironmentEngine: stato o alba non valida');
  const seed=world?.seed??'EXCEL-10';
  for(const d of world?.defs||[]){
   const id=d.id,cl=this.climates[d.climate||d.clima],terrain=this.terrain[d.type||d.terreno];
   if(!cl||!terrain)throw Error('EnvironmentEngine: clima/terreno sconosciuto in '+id);
   let record=state.byRegion[id];
   if(record?.lastDay===day)continue; // idempotente: mai doppia estrazione.
   if(record&&record.lastDay!==day-1)throw Error('EnvironmentEngine: avanzamento non consecutivo in '+id);
   if(!record)record=state.byRegion[id]={lastDay:day-1,tempAnomaly:0,moistureAnomaly:0,windAnomaly:0,current:null,wetSpell:0};
   const rainIndex=this.clamp(Number(d.rainfall??d.piovosita??50),0,100);
   // 360 albe, picco estate (centro alba 135), minimo inverno (315).
   const seasonal=Math.cos(2*Math.PI*(day-135)/360);
   const tempAnomaly=.78*record.tempAnomaly+1.5*this.normal(seed,id,day,'temp');
   const moistureAnomaly=.72*record.moistureAnomaly+5*this.normal(seed,id,day,'moisture');
   const windAnomaly=.6*record.windAnomaly+1.8*this.normal(seed,id,day,'wind');
   const temperatureC=this.clamp(cl.mean+cl.amplitude*seasonal+terrain.temperature+tempAnomaly,-65,55);
   const baselineHumidity=cl.humidity+terrain.humidity+(rainIndex-50)*.24;
   const humidityPct=this.clamp(baselineHumidity+moistureAnomaly-.7*tempAnomaly,5,100);
   // Probabilità quotidiana di precipitazione dipendente da umidità e indice regionale.
   // Persistenza frontale: le giornate già piovose aumentano la probabilità successiva.
   const probability=this.clamp(.04+.004*rainIndex+.003*(humidityPct-65)+(record.wetSpell>0?.15:0),.01,.9);
   const isWet=this.random(seed,id,day,'rain')<probability;
   // Intensità empirica sintetica: mm/alba, non derivata dall'indice piovosità.
   const precipitationMm=isWet?Math.round((1+this.random(seed,id,day,'amount')*12)*(0.5+rainIndex/100)*10)/10:0;
   const windKmh=this.clamp((9+windAnomaly+3*this.random(seed,id,day,'gust'))*terrain.wind,0,95);
   record.tempAnomaly=tempAnomaly;record.moistureAnomaly=moistureAnomaly;record.windAnomaly=windAnomaly;
   record.wetSpell=isWet?Math.min(9,record.wetSpell+1):0;
   record.current=Object.freeze({day,regionId:id,temperatureC:Math.round(temperatureC*10)/10,relativeHumidityPct:Math.round(humidityPct),precipitationMm,windKmh:Math.round(windKmh*10)/10});
   record.lastDay=day;
  }
  return state;
 },
 // Osservazioni non numeriche per interfaccia ordinaria.
 observation(x){
  if(!x)return null;
  return {
   temperature:x.temperatureC<=0?'Freddo intenso':x.temperatureC>=32?'Caldo opprimente':x.temperatureC<=10?'Aria fredda':x.temperatureC>=26?'Aria calda':'Temperatura mite',
   air:x.relativeHumidityPct>=80?'Aria molto umida':x.relativeHumidityPct<=30?'Aria secca':'Aria ordinaria',
   precipitation:x.precipitationMm>=10?'Pioggia intensa':x.precipitationMm>0?'Pioggia':'Senza precipitazioni',
   wind:x.windKmh>=30?'Vento forte':x.windKmh>=15?'Vento sostenuto':'Vento debole'
  };
 }
};
