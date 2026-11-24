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
const style=el('style');style.textContent='body.atlas-studio-mode > #mcResearchLab[open]{display:block!important}#mcResearchLab:not([open]){display:none!important}#technologyToolbar #mcResearchLabOpen{background:#315b48;color:white;border:1px solid #759a81;border-radius:6px;padding:8px 14px;font-weight:bold;cursor:pointer}#mcResearchLab{width:min(950px,90vw);max-height:85vh;overflow:auto;background:#f4eedb;color:#21372d;border:2px solid #bda86b;border-radius:12px;padding:20px}#mcResearchLab::backdrop{background:#0d1b18cc}#mcResearchLab .lab-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:9px}#mcResearchLab label{display:flex;flex-direction:column;font-size:13px;gap:3px}#mcResearchLab input,#mcResearchLab select{width:100%;box-sizing:border-box;padding:7px;background:white;color:#21372d}#mcResearchLab button{margin:8px 8px 8px 0;padding:8px;cursor:pointer}#mcResearchLab table{border-collapse:collapse;width:100%}#mcResearchLab td,#mcResearchLab th{padding:6px;border-bottom:1px solid #b7b49e;text-align:left}#mcResearchLab pre{white-space:pre-wrap;overflow-wrap:anywhere}';
document.head.append(style);document.body.append(panel);
function attachLab(){const tabs=document.querySelector('#technologyToolbar .tech-tabs');if(tabs&&!tabs.contains(button))tabs.append(button);}
const observer=new MutationObserver(attachLab);observer.observe(document.body,{childList:true,subtree:true});attachLab();
panel.append(el('h2','Laboratorio di ricerca progressiva · DEV'),el('p','Modello controllato: non modifica partita, catalogo o parametri canonici. I costi sono valori di riferimento provvisori; non sono un bilancio delle scorte.'));
const close=el('button','Chiudi');close.type='button';close.onclick=()=>panel.close();panel.append(close);
const tech=el('select'),mode=el('select'),info=el('p'),grid=el('div');grid.className='lab-grid';
function label(parent,title,input){const l=el('label',title);l.append(input);parent.append(l);}
label(panel,'Tecnologia dal catalogo (solo famiglie configurate)',tech);for(const [id,name] of [['experimental','Sperimentale · Costruzione'],['current','Riferimento attuale · Artigianato']]){const o=el('option',name);o.value=id;mode.append(o);}
label(panel,'Modello',mode);panel.append(info,grid);
const inputs={};for(const [k,title,min,max,step] of fields){const input=el('input');input.type='number';Object.assign(input,{min,max,step:step===1?1:'any',value:L.defaults[k]});inputs[k]=input;label(grid,title,input);}
const events=el('input');events.value=L.defaults.events.join(',');label(panel,'Soglie informative (progresso pagato, separate da virgola)',events);
const runs=el('input');Object.assign(runs,{type:'number',min:1,max:100000,step:1,value:10000});label(grid,'Numero prove',runs);
const seed=el('input');Object.assign(seed,{type:'number',min:0,max:4294967295,step:1,value:12345});label(grid,'Seed',seed);
const run=el('button','Simula'),download=el('button','Esporta rapporto JSON'),reset=el('button','Ripristina parametri');download.disabled=true;panel.append(run,reset,download);
const status=el('p');status.setAttribute('role','status');const result=el('div');panel.append(status,result);let report=null,project=null;
function clear(){report=null;download.disabled=true;result.replaceChildren();status.textContent='';}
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
