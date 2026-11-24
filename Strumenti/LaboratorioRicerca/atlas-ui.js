(function(){
'use strict';
const L=ResearchLab;
const presets={
 'prime-abitazioni':{wood:.30,material:.20},
 'ripari-durevoli':{wood:.20,material:.15},
 'costruzione-terra-cruda':{wood:.20,material:.15},
 'mattoni-crudi-standardizzati':{wood:.18,material:.12},
 'progettazione-edilizia':{wood:.15,material:.12},
 'muratura-pietra':{wood:.20,material:.10}
};
const fields=[['population','Popolazione',1,1000000,1],['workforce','Capacità lavorativa (quota)',0,1,.01],['professionShare','Quota professionale',0,1,.01],['skill','Manualità',0,100,1],['quota','Quota ricerca',0,1,.01],['complexity','Complessità',.01,1000,.1],['exponent','Esponente rendimento',0,1,.05],['learning','Apprendimento base',0,100,.05],['threshold','Soglia scoperta',0,10000,.1],['baseChance','Probabilità iniziale',0,1,.001],['chanceGrowth','Incremento probabilità per punto',0,1,.001],['maxChance','Probabilità massima',0,1,.01],['fullWork','Lavoro per probabilità piena',.001,100,.05],['skillLearningMin','Apprendimento abilità minima',0,10,.05],['skillLearningMax','Apprendimento abilità massima',0,10,.05],['skillDiscoveryMin','Scoperta abilità minima',0,10,.05],['skillDiscoveryMax','Scoperta abilità massima',0,10,.05],['initialProgress','Progresso da osservazioni',0,10000,.1],['wood','Legname per lavoro',0,100,.01],['material','Materiali per lavoro',0,100,.01],['availability','Disponibilità (quota)',0,1,.01],['concurrent','Ricerche concorrenti',1,100,1],['horizon','Orizzonte in albe',1,108000,1]];
const el=(tag,text)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e;};
const button=el('button','Laboratorio di bilanciamento');button.type='button';button.id='mcResearchLabOpen';
const panel=el('dialog');panel.id='mcResearchLab';panel.setAttribute('aria-label','Laboratorio di ricerca progressiva');
const style=el('style');style.textContent="body.atlas-studio-mode > #mcResearchLab[open]{display:block!important}\n#mcResearchLab:not([open]){display:none!important}\n#technologyToolbar #mcResearchLabOpen{background:#243534;color:#f2f1e9;border:1px solid #51625e;border-radius:9px;padding:10px 14px;font-size:13px;font-weight:650;cursor:pointer}\n#technologyToolbar #mcResearchLabOpen:hover{background:#344944}\n#mcResearchLab{box-sizing:border-box;width:min(1040px,94vw);max-height:90vh;overflow:auto;background:#172625;color:#e9eae1;border:1px solid #51625e;border-radius:15px;padding:0;box-shadow:0 18px 60px #09131399;font:inherit;color-scheme:dark}\n#mcResearchLab::backdrop{background:#091313c9}\n#mcResearchLab *{box-sizing:border-box}\n#mcResearchLab .lab-header{position:sticky;top:0;z-index:2;display:flex;align-items:flex-start;gap:16px;justify-content:space-between;background:#223232;padding:19px 23px;border-bottom:1px solid #415655}\n#mcResearchLab .lab-header h2{font-size:22px;color:#fbf0db;margin:0 0 6px}\n#mcResearchLab .lab-hint{font-size:12px;color:#abc3b8;line-height:1.5;margin:6px 0}\n#mcResearchLab .lab-body{padding:6px 23px 23px}\n#mcResearchLab .lab-section{border:1px solid #415655;background:#223232;border-radius:15px;margin:14px 0;padding:17px;min-width:0}\n#mcResearchLab .lab-section h3{font-size:17px;color:#fbf0db;margin:0 0 12px}\n#mcResearchLab .lab-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}\n#mcResearchLab label{display:flex;flex-direction:column;font-size:12px;font-weight:650;color:#b6c9be;gap:6px;min-width:0}\n#mcResearchLab input,#mcResearchLab select{width:100%;min-width:0;padding:10px 11px;border:1px solid #526864;border-radius:8px;background:#172625;color:#e9eae1;font:inherit;font-variant-numeric:tabular-nums}\n#mcResearchLab button{border:1px solid #51625e;border-radius:9px;background:#243534;color:#f2f1e9;padding:10px 14px;font-size:13px;font-weight:650;cursor:pointer;transition:background .15s,border-color .15s}\n#mcResearchLab button:hover{background:#344944}\n#mcResearchLab button.lab-primary{background:#e0b574;border-color:#e0b574;color:#1e2828}\n#mcResearchLab button.lab-primary:hover{background:#f0c88a}\n#mcResearchLab button:disabled{cursor:not-allowed;opacity:.43}\n#mcResearchLab :is(button,input,select):focus-visible{outline:2px solid #e9b76a;outline-offset:2px}\n#mcResearchLab .lab-actions{display:flex;flex-wrap:wrap;gap:9px;margin:16px 0}\n#mcResearchLab .lab-note{border-left:3px solid #b99a6c;padding:12px 14px;background:#2c3935;margin:14px 0;font-size:13px;color:#d6e1d8;line-height:1.5}\n#mcResearchLab table{border-collapse:collapse;width:100%;background:#1a2a2a;border:1px solid #425754;font-size:13px}\n#mcResearchLab td,#mcResearchLab th{padding:9px 11px;border-bottom:1px solid #425754;text-align:left}\n#mcResearchLab th{color:#f5e5c7;font-weight:650}\n#mcResearchLab td{font-variant-numeric:tabular-nums}\n#mcResearchLab pre{white-space:pre-wrap;overflow-wrap:anywhere}\n@media(max-width:600px){#mcResearchLab .lab-header{padding:12px}#mcResearchLab .lab-body{padding:4px 12px 12px}#mcResearchLab .lab-section{padding:12px}#mcResearchLab .lab-grid{grid-template-columns:1fr}#mcResearchLab .lab-header h2{font-size:18px}}\n";
document.head.append(style);document.body.append(panel);
function attachLab(){const tabs=document.querySelector('#technologyToolbar .tech-tabs');if(tabs&&!tabs.contains(button))tabs.append(button);}
const observer=new MutationObserver(attachLab);observer.observe(document.body,{childList:true,subtree:true});attachLab();
const header=el('div');header.className='lab-header';
const heading=el('div');const hint=el('p','Modello controllato: non modifica partita, catalogo o parametri canonici. I costi sono valori di riferimento provvisori; non sono un bilancio delle scorte.');hint.className='lab-hint';
heading.append(el('h2','Laboratorio di ricerca progressiva · DEV'),hint);
const close=el('button','Chiudi');close.type='button';close.onclick=()=>panel.close();header.append(heading,close);
const body=el('div');body.className='lab-body';panel.append(header,body);
function section(title){const box=el('section');box.className='lab-section';box.append(el('h3',title));body.append(box);return box;}
function gridIn(box){const grid=el('div');grid.className='lab-grid';box.append(grid);return grid;}
function label(parent,title,input){const l=el('label',title);l.append(input);parent.append(l);}
const configuration=section('Configurazione ricerca'),configGrid=gridIn(configuration),tech=el('select'),mode=el('select'),info=el('p');info.className='lab-note';
label(configGrid,'Tecnologia dal catalogo (solo famiglie configurate)',tech);
for(const [id,name] of [['experimental','Sperimentale · Costruzione'],['current','Riferimento attuale · Artigianato']]){const o=el('option',name);o.value=id;mode.append(o);}
label(configGrid,'Modello',mode);configuration.append(info);
const groups=[
 ['Comunità e lavoro',['population','workforce','professionShare','skill','quota','concurrent']],
 ['Apprendimento e complessità',['complexity','exponent','learning','skillLearningMin','skillLearningMax','initialProgress']],
 ['Probabilità di scoperta',['threshold','baseChance','chanceGrowth','maxChance','fullWork','skillDiscoveryMin','skillDiscoveryMax']],
 ['Materiali e disponibilità',['wood','material','availability']],
 ['Simulazione ed eventi informativi',['horizon']]
];
const inputs={};let lastGrid;
for(const [title,keys] of groups){const grid=gridIn(section(title));lastGrid=grid;for(const k of keys){const [,name,min,max,step]=fields.find(f=>f[0]===k);const input=el('input');input.type='number';Object.assign(input,{min,max,step:step===1?1:'any',value:L.defaults[k]});inputs[k]=input;label(grid,name,input);}}
const events=el('input');events.value=L.defaults.events.join(',');label(lastGrid,'Soglie informative (progresso pagato, separate da virgola)',events);
const runs=el('input');Object.assign(runs,{type:'number',min:1,max:100000,step:1,value:10000});label(lastGrid,'Numero prove',runs);
const seed=el('input');Object.assign(seed,{type:'number',min:0,max:4294967295,step:1,value:12345});label(lastGrid,'Seed',seed);
const run=el('button','Simula'),download=el('button','Esporta rapporto JSON'),reset=el('button','Ripristina parametri');run.className='lab-primary';download.disabled=true;
const actions=el('div');actions.className='lab-actions';actions.append(run,reset,download);body.append(actions);
const results=section('Risultati della simulazione'),status=el('p');status.className='lab-hint';status.setAttribute('role','status');const result=el('div');results.append(status,result);
let report=null,project=null;
function clear(){report=null;download.disabled=true;result.replaceChildren();status.textContent='Nessuna simulazione eseguita.';}
function refresh(){
 const api=window.parent.MioCivShell;
 project=api?.exportProject?.()||null;
 const selected=tech.value;tech.replaceChildren();
 for(const t of project?.technologies?.technologies||[]){if(!Object.hasOwn(presets,t.id))continue;const o=el('option',t.title);o.value=t.id;tech.append(o);}
 if([...tech.options].some(o=>o.value===selected))tech.value=selected;
 run.disabled=!tech.value;describe();
}
function describe(){const t=project?.technologies?.technologies?.find(t=>t.id===tech.value);info.textContent=t?'Prerequisiti: '+(t.prerequisites||[]).join(', ')+' · '+(t.description||'')+' · I prerequisiti sono informativi, non simulati.':'Nessuna tecnologia configurata disponibile nel catalogo.';}
function resetFields(){for(const [k,input] of Object.entries(inputs))input.value=presets[tech.value]?.[k]??L.defaults[k];events.value=L.defaults.events.join(',');clear();describe();}
button.onclick=()=>{refresh();resetFields();if(!panel.open)panel.showModal();};tech.onchange=resetFields;reset.onclick=resetFields;mode.onchange=clear;
panel.addEventListener('input',clear);
function render(r){result.replaceChildren();const fmt=v=>v===null?'Non raggiunto':typeof v==='number'?v.toLocaleString('it-IT',{maximumFractionDigits:3}):String(v);
const table=el('table');for(const [k,v] of [['Scoperte',r.discovered+'/'+r.runs],['Non scoperte entro orizzonte',r.censored],['P10 (albe)',r.percentiles.p10],['Mediana (albe)',r.percentiles.p50],['P90 (albe)',r.percentiles.p90],['P99 (albe)',r.percentiles.p99],['Durata media osservata (albe)',r.meanObservedDays],['Lavoro medio',r.meanWork],['Legname medio',r.meanWood],['Materiali medi',r.meanMaterial],['Progresso per alba attiva',r.progressPerActiveDay]]){const tr=el('tr');tr.append(el('th',k),el('td',fmt(v)));table.append(tr);}result.append(table,el('h3','Eventi informativi'));const et=el('table');for(const row of [['Soglia','Frequenza %','Alba media'],...r.events.map(e=>[e.threshold,e.rate*100,e.meanDay])]){const tr=el('tr');for(const v of row)tr.append(el('td',fmt(v)));et.append(tr);}result.append(et);}
run.onclick=()=>{clear();try{const c={mode:mode.value};for(const [k,input] of Object.entries(inputs)){if(!input.checkValidity()||input.value==='')throw Error('Parametro non valido: '+k);c[k]=Number(input.value);}c.events=events.value.trim()?events.value.split(',').map(x=>Number(x.trim())):[];if(!runs.checkValidity()||!seed.checkValidity()||!runs.value||!seed.value)throw Error('Prove o seed non validi');const n=Number(runs.value);if(c.availability>0&&c.availability<1&&n*c.horizon>50000000)throw Error('Riduci prove o orizzonte per la simulazione intermittente (limite DEV di 50 milioni di albe).');report={technology:tech.value,...L.simulate(c,n,Number(seed.value))};render(report);status.textContent='Simulazione completata · modello '+report.version;download.disabled=false;}catch(e){status.textContent=e.message;}};
download.onclick=()=>{if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));const a=el('a');a.href=url;a.download='miociv-ricerca-'+report.technology+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
})();
