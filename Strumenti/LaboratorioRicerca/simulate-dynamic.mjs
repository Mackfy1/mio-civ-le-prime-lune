import {ResearchLab as L} from './research-model.mjs';
import {readFileSync} from 'node:fs';
const path=process.argv[2];if(!path)throw Error('Uso: node simulate-dynamic.mjs configurazione.json');
const {base={},nodes,known,options={},scenarios=[{name:'Base',overrides:{}}],runs=100,seed=12345}=JSON.parse(readFileSync(path,'utf8'));
if(!Array.isArray(scenarios)||!scenarios.length||scenarios.length>12||runs*scenarios.reduce((n,s)=>n+(s.overrides?.horizon??base.horizon??L.MAX_DAYS),0)>50000000)throw Error('Limite albe dinamiche');
console.log(JSON.stringify({scenarios:scenarios.map(s=>({name:s.name,...L.simulateDynamic({...base,...s.overrides},nodes,known,options,runs,seed)}))},null,2));
