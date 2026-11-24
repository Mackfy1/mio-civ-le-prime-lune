import {ResearchLab as L} from './research-model.mjs';
import {readFileSync} from 'node:fs';
const path=process.argv[2];if(!path)throw Error('Uso: node simulate-chain.mjs configurazione.json');
const {base={},nodes,known,scenarios=[{name:'Base',overrides:{}}],runs=10000,seed=12345}=JSON.parse(readFileSync(path,'utf8'));
if(!Array.isArray(scenarios)||!scenarios.length||scenarios.length>12||runs*nodes.length*scenarios.length>1000000)throw Error('Troppi scenari o prove');
if(scenarios.filter(s=>{const a=s.overrides?.availability??base.availability??1;return a>0&&a<1;}).length*runs*(base.horizon??L.MAX_DAYS)>50000000)throw Error('Limite albe intermittenti');
console.log(JSON.stringify({scenarios:scenarios.map(s=>({name:s.name,...L.simulateChain({...base,...s.overrides},nodes,known,runs,seed)}))},null,2));
