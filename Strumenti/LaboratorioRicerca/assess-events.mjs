import {ResearchLab as L} from './research-model.mjs';
import {readFileSync} from 'node:fs';
const path=process.argv[2];if(!path)throw Error('Uso: node assess-events.mjs configurazione.json');
const {technology='prime-abitazioni',base={},scenarios,policies,runs=1000,seed=12345}=JSON.parse(readFileSync(path,'utf8'));
console.log(JSON.stringify({technology,...L.assessEvents(base,scenarios,policies,runs,seed)},null,2));
