import { ResearchLab } from './research-model.mjs';
import {readFileSync} from 'node:fs';
const path=process.argv[2];if(!path)throw Error('Uso: node compare.mjs confronto.json');
const {base={},scenarios,runs=10000,seed=12345,technology='prime-abitazioni'}=JSON.parse(readFileSync(path,'utf8'));
console.log(JSON.stringify({technology,...ResearchLab.compare(base,scenarios,runs,seed)},null,2));
