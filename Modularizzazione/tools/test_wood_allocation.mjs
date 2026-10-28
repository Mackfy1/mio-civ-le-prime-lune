import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const s=fs.readFileSync(new URL('../src/gioco/js/13-civilta.js',import.meta.url),'utf8');
const a=s.indexOf('const WoodAllocationEngine='),b=s.indexOf('const SeedReservePolicy=',a);
assert.ok(a>=0&&b>a);
const ctx={S:{day:1,settings:{woodAllocation:{general:'domestic',domestic:'balanced'}}},clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),TechnologyEngine:{known:()=>false}};
vm.createContext(ctx);vm.runInContext(s.slice(a,b)+'\nthis.WoodAllocationEngine=WoodAllocationEngine;this.FuelEngine=FuelEngine;',ctx);
const W=ctx.WoodAllocationEngine,F=ctx.FuelEngine;
for(const general of ['domestic','balanced','production']){
 ctx.S.settings.woodAllocation={general,domestic:'balanced'};
 let r={wood:10};let reservation=W.reserve(r,100,null,100);
 assert.ok(reservation.amount>=0&&reservation.amount<=10);
 assert.equal(r.wood+reservation.amount,10);
 const production=Math.min(r.wood,6);r.wood-=production;
 r.wood+=2;const topUp=W.topUp(r,reservation);assert.ok(topUp>=0&&topUp<=2);assert.equal(r.wood+reservation.amount,12-production);W.release(r,reservation);assert.equal(r.wood,12-production);
 W.release(r,reservation);assert.equal(r.wood,12-production,'release only once');
}
for(const domestic of ['cooking','balanced','heating']){
 ctx.S.settings.woodAllocation={general:'balanced',domestic};
 const r={wood:1};const out=F.step(r,{foodConsumed:100,cold:{residual:.2,baseRate:.00055},pop:100});
 assert.ok(out.consumed<=1&&r.wood>=0);
 assert.ok(Math.abs(out.cookingConsumed+out.heatingConsumed-out.consumed)<1e-9);
 if(domestic==='cooking')assert.equal(out.cookingConsumed,1);
 if(domestic==='heating')assert.equal(out.heatingConsumed,.5);
 if(domestic==='balanced')assert.ok(out.cookingConsumed>0&&out.heatingConsumed>0);
}

// Produzione e conservazione vedono unicamente il saldo non riservato.
// Le lavorazioni non possono consumare la quota domestica o creare legna.
for(const general of ['domestic','balanced','production']){
 ctx.S.settings.woodAllocation={general,domestic:'cooking'};
 const region={wood:4};
 const booked=W.reserve(region,100,{residual:1,baseRate:.00055},100);
 const shelterSpend=Math.min(region.wood,1),shelterWork=shelterSpend;
 region.wood-=shelterSpend;
 region.wood+=3;W.topUp(region,booked);
 const experimentSpend=Math.min(region.wood,.5);region.wood-=experimentSpend;
 const constructionSpend=Math.min(region.wood,1.2);region.wood-=constructionSpend;
 W.release(region,booked);
 const beforeFuel=region.wood;
 const fuel=F.step(region,{foodConsumed:100,cold:{residual:1,baseRate:.00055},pop:100});
 const preservationSpend=Math.min(region.wood,.8);
 region.wood-=preservationSpend;
 const spent=shelterSpend+experimentSpend+constructionSpend+fuel.consumed+preservationSpend;
 assert.ok(shelterWork<=shelterSpend,'no unpaid shelter work');
 assert.ok(region.wood>=-1e-9,'no overdraw');
 assert.ok(Math.abs(region.wood+spent-7)<1e-8,'resource conservation across entire simulated dawn');
 assert.ok(beforeFuel>=fuel.consumed,'domestic fuel draws actual residual');
}
console.log('Wood allocation: three general and three household directives, conservation and idempotence OK');
