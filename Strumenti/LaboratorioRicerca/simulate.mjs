import { ResearchLab } from './research-model.mjs';
import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
const {values}=parseArgs({options:{config:{type:'string'},runs:{type:'string',default:'10000'},seed:{type:'string',default:'12345'},mode:{type:'string'},population:{type:'string'},skill:{type:'string'},help:{type:'boolean'}}});
if(values.help){console.log('node simulate.mjs [--config scenario.json] [--mode current|experimental] [--population 40] [--skill 38] [--runs 10000] [--seed 12345]');}else{const c=values.config?JSON.parse(readFileSync(values.config,'utf8')):{};for(const k of ['population','skill'])if(values[k]!==undefined)c[k]=Number(values[k]);if(values.mode)c.mode=values.mode;console.log(JSON.stringify(ResearchLab.simulate(c,Number(values.runs),Number(values.seed)),null,2));}
