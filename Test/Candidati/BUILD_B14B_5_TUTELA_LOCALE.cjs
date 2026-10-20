'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const root=path.resolve(__dirname,'../..');
const files=[
['Gioco/Candidati/MioCiv_LePrimeLune_v1_62_73_Patto_Coerente_B14B_CANDIDATO.html','Gioco/Candidati/MioCiv_LePrimeLune_v1_62_74_Tutela_Locale_B14B_CANDIDATO.html'],
['Atlante/Candidati/MioCiv_Atlante_v5_39_Patto_Coerente_B14B_CANDIDATO.html','Atlante/Candidati/MioCiv_Atlante_v5_40_Tutela_Locale_B14B_CANDIDATO.html']
];
function change(s,old,now,label){assert(s.includes(old),'Missing '+label);return s.replace(old,now)}
for(let n=0;n<files.length;n++){
 const [input,output]=files[n];
 let s=fs.readFileSync(path.join(root,input),'utf8');
 const branch="e.id==='primo-patto'&&Object.hasOwn(e,'customRules')?";
 s=change(s,branch,"e.id==='primo-patto'&&(Object.hasOwn(e,'customRules')||Object.hasOwn(e,'tutelaPriority'))?",'optional native schema');
 const fields="['id','mode','kind','runtime','title','text','choices','variants','activation','resolution','customRules']";
 s=change(s,fields,"['id','mode','kind','runtime','title','text','choices','variants','activation','resolution',...(Object.hasOwn(e,'customRules')?['customRules']:[]),...(Object.hasOwn(e,'tutelaPriority')?['tutelaPriority']:[])]",'native fields');
 s=change(s,"    for(const prop of ['activation','resolution']){","    if(Object.hasOwn(e,'tutelaPriority')&&(e.id!=='primo-patto'||!Number.isInteger(e.tutelaPriority)||e.tutelaPriority<0||e.tutelaPriority>4))throw Error('Priorità tutela locale non valida: '+e.id);\n    for(const prop of ['activation','resolution']){",'validation');
 if(n===0){
  s=change(s,"  if(ctx.sacred?.neverHunted&&reg(ctx.sacred.regionId)){","  const tutelaPriority=S.unifiedCatalog?.events?.find(e=>e.id==='primo-patto')?.tutelaPriority??0;\n  if(ctx.sacred?.neverHunted&&reg(ctx.sacred.regionId)){",'preview priority');
  s=change(s,"choices.push([`Custodire ${revered} nella terra conosciuta`,","choices.push([`Custodire ${revered} nella terra conosciuta`,",'choice exists');
  s=change(s,"'tutela_locale',`Priorità locale di caccia 0 per ${ctx.sacred.species}","'tutela_locale',`Priorità locale di caccia ${tutelaPriority} per ${ctx.sacred.species}",'preview impact');
  s=change(s,"r.local.hunt[ctx.sacred.species]=0;","const tutelaPriority=S.unifiedCatalog?.events?.find(e=>e.id==='primo-patto')?.tutelaPriority??0;\n   r.local.hunt[ctx.sacred.species]=tutelaPriority;",'native priority');
  s=change(s,"effect={type:'caccia_locale',regionId:r.id,species:ctx.sacred.species,priority:0};","effect={type:'caccia_locale',regionId:r.id,species:ctx.sacred.species,priority:tutelaPriority};",'persisted effect');
  s=change(s,"consequence=`La comunità decide di non cacciare ${this.animalInProse(ctx.sacred.species)} in ${displayName(r.id)}. La rinuncia nasce da una credenza già esistente e rimane circoscritta a questa regione. Le politiche alimentari non cambiano.`;","consequence=tutelaPriority===0?`La comunità decide di non cacciare ${this.animalInProse(ctx.sacred.species)} in ${displayName(r.id)}. La rinuncia nasce da una credenza già esistente e rimane circoscritta a questa regione. Le politiche alimentari non cambiano.`:`La comunità riconosce un limite di caccia locale (priorità ${tutelaPriority}) per ${ctx.sacred.species} in ${displayName(r.id)}. Le politiche alimentari non cambiano.`;",'truthful consequence');
  s=change(s,"Number(reg(e.regionId).local?.hunt?.[e.species])!==0","Number(reg(e.regionId).local?.hunt?.[e.species])!==Number(e.priority??0)",'patto audit');
  s=change(s,"if(r&&Number(value)===0){const history=","if(r&&Number(value)===Number(e.priority??0)){const history=",'tradition target');
  s=change(s,"current:`La caccia a ${e.species} è vietata in ${displayName(e.regionId)}`","current:Number(e.priority??0)===0?`La caccia a ${e.species} è vietata in ${displayName(e.regionId)}`:`La caccia a ${e.species} ha priorità locale ${e.priority} in ${displayName(e.regionId)}`",'tradition current');
  s=change(s,"Fin dal Primo Patto, la comunità ha scelto di non cacciare ${e.species} in ${displayName(e.regionId)}.","Fin dal Primo Patto, la comunità ha stabilito una priorità di caccia locale ${e.priority??0} per ${e.species} in ${displayName(e.regionId)}.",'tradition description');
  s=change(s,"override venatorio 0.","override venatorio ${e.priority??0}.",'tradition evidence');
  s=change(s,"v1.62.73 CANDIDATO — Primo Patto configurabile · Atlante v5.39","v1.62.74 CANDIDATO — Tutela locale parametrica · Atlante v5.40",'game title');
 }else{
  const marker="    for(const [id,original] of Object.entries(defaults)){";
  const ui="    picker(ed,'Tutela locale · priorità di caccia',[['0','0 · Vietata'],['1','1 · Massima'],['2','2 · Alta'],['3','3 · Media'],['4','4 · Minima']],String(event.tutelaPriority??0),v=>{event.tutelaPriority=Number(v)});\n";
  s=change(s,marker,ui+marker,'editor priority');
  s=change(s,"Atlante degli Eventi v5.39 CANDIDATO — Primo Patto configurabile","Atlante degli Eventi v5.40 CANDIDATO — Tutela locale parametrica",'atlas title');
 }
 fs.writeFileSync(path.join(root,output),s);
 console.log('BUILT',output,s.length);
}
