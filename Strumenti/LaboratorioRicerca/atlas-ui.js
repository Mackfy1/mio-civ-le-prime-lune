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
const panel=el('section');panel.id='mcResearchLab';panel.setAttribute('aria-label','Laboratorio di ricerca progressiva');
const style=el('style');style.textContent="#mcResearchLab[hidden]{display:none!important}\n#mcResearchLab{box-sizing:border-box;width:100%;min-width:0;background:#172625;color:#e9eae1;border:1px solid #51625e;border-radius:15px;padding:0;font:inherit;color-scheme:dark}\n#mcResearchLab *{box-sizing:border-box}\n#mcResearchLab .lab-header{display:flex;align-items:flex-start;gap:16px;justify-content:space-between;background:#223232;padding:19px 23px;border-bottom:1px solid #415655}\n#mcResearchLab .lab-header h2{font-size:22px;color:#fbf0db;margin:0 0 6px}\n#mcResearchLab .lab-hint{font-size:12px;color:#abc3b8;line-height:1.5;margin:6px 0}\n#mcResearchLab .lab-body{padding:6px 23px 23px}\n#mcResearchLab .lab-section{border:1px solid #415655;background:#223232;border-radius:15px;margin:14px 0;padding:17px;min-width:0}\n#mcResearchLab .lab-section h3{font-size:17px;color:#fbf0db;margin:0 0 12px}\n#mcResearchLab .lab-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}\n#mcResearchLab label{display:flex;flex-direction:column;font-size:12px;font-weight:650;color:#b6c9be;gap:6px;min-width:0}\n#mcResearchLab input,#mcResearchLab select{width:100%;min-width:0;padding:10px 11px;border:1px solid #526864;border-radius:8px;background:#172625;color:#e9eae1;font:inherit;font-variant-numeric:tabular-nums}\n#mcResearchLab button{border:1px solid #51625e;border-radius:9px;background:#243534;color:#f2f1e9;padding:10px 14px;font-size:13px;font-weight:650;cursor:pointer;transition:background .15s,border-color .15s}\n#mcResearchLab button:hover{background:#344944}\n#mcResearchLab button.lab-primary{background:#e0b574;border-color:#e0b574;color:#1e2828}\n#mcResearchLab button.lab-primary:hover{background:#f0c88a}\n#mcResearchLab button:disabled{cursor:not-allowed;opacity:.43}\n#mcResearchLab :is(button,input,select):focus-visible{outline:2px solid #e9b76a;outline-offset:2px}\n#mcResearchLab .lab-actions{display:flex;flex-wrap:wrap;gap:9px;margin:16px 0}\n#mcResearchLab .lab-note{border-left:3px solid #b99a6c;padding:12px 14px;background:#2c3935;margin:14px 0;font-size:13px;color:#d6e1d8;line-height:1.5}\n#mcResearchLab table{border-collapse:collapse;width:100%;background:#1a2a2a;border:1px solid #425754;font-size:13px}\n#mcResearchLab td,#mcResearchLab th{padding:9px 11px;border-bottom:1px solid #425754;text-align:left}\n#mcResearchLab th{color:#f5e5c7;font-weight:650}\n#mcResearchLab td{font-variant-numeric:tabular-nums}\n#mcResearchLab pre{white-space:pre-wrap;overflow-wrap:anywhere}\n@media(max-width:600px){#mcResearchLab .lab-header{padding:12px}#mcResearchLab .lab-body{padding:4px 12px 12px}#mcResearchLab .lab-section{padding:12px}#mcResearchLab .lab-grid{grid-template-columns:1fr}#mcResearchLab .lab-header h2{font-size:18px}}\n";
document.head.append(style);panel.hidden=true;
const header=el('div');header.className='lab-header';
const heading=el('div');const hint=el('p','Modello controllato: non modifica partita, catalogo o parametri canonici. I costi sono valori di riferimento provvisori; non sono un bilancio delle scorte.');hint.className='lab-hint';
heading.append(el('h2','Laboratorio di ricerca progressiva · DEV'),hint);
header.append(heading);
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
const results=section('Risultati della simulazione'),status=el('p');status.className='lab-hint';status.id='mcLabSingleStatus';status.setAttribute('role','status');const result=el('div');results.append(status,result);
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
function resetFields(){if(typeof invalidateComparison==='function'&&initialized)invalidateComparison();for(const [k,input] of Object.entries(inputs))input.value=presets[tech.value]?.[k]??L.defaults[k];events.value=L.defaults.events.join(',');clear();describe();}
let initialized=false;
window.MioCivResearchLab={mount(host){const previous=tech.value;refresh();if(!initialized||previous!==tech.value){resetFields();initialized=true;}if(panel.parentNode!==host)host.append(panel);panel.hidden=false;},hide(){panel.hidden=true;}};tech.onchange=resetFields;reset.onclick=resetFields;mode.onchange=clear;
panel.addEventListener('input',e=>{if(!e.target.closest('#mcLabComparison'))clear();});
function render(r){result.replaceChildren();const fmt=v=>v===null?'Non raggiunto':typeof v==='number'?v.toLocaleString('it-IT',{maximumFractionDigits:3}):String(v);
const table=el('table');for(const [k,v] of [['Scoperte',r.discovered+'/'+r.runs],['Non scoperte entro orizzonte',r.censored],['P10 (albe)',r.percentiles.p10],['Mediana (albe)',r.percentiles.p50],['P90 (albe)',r.percentiles.p90],['P99 (albe)',r.percentiles.p99],['Durata media osservata (albe)',r.meanObservedDays],['Lavoro medio',r.meanWork],['Legname medio',r.meanWood],['Materiali medi',r.meanMaterial],['Progresso per alba attiva',r.progressPerActiveDay]]){const tr=el('tr');tr.append(el('th',k),el('td',fmt(v)));table.append(tr);}result.append(table,el('h3','Eventi informativi'));const et=el('table');for(const row of [['Soglia','Frequenza %','Alba media'],...r.events.map(e=>[e.threshold,e.rate*100,e.meanDay])]){const tr=el('tr');for(const v of row)tr.append(el('td',fmt(v)));et.append(tr);}result.append(et);}
function readConfig(){const c={mode:mode.value};for(const [k,input] of Object.entries(inputs)){if(!input.checkValidity()||input.value==='')throw Error('Parametro non valido: '+k);c[k]=Number(input.value);}c.events=events.value.trim()?events.value.split(',').map(x=>Number(x.trim())):[];if(!runs.checkValidity()||!seed.checkValidity()||!runs.value||!seed.value)throw Error('Prove o seed non validi');const n=Number(runs.value);return {c,n,seed:Number(seed.value)};}
run.onclick=()=>{clear();try{const {c,n,seed:s}=readConfig();if(c.availability>0&&c.availability<1&&n*c.horizon>50000000)throw Error('Riduci prove o orizzonte per la simulazione intermittente (limite DEV di 50 milioni di albe).');report={technology:tech.value,...L.simulate(c,n,s)};render(report);status.textContent='Simulazione completata · modello '+report.version;download.disabled=false;}catch(e){status.textContent=e.message;}};
download.onclick=()=>{if(!report)return;const url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));const a=el('a');a.href=url;a.download='miociv-ricerca-'+report.technology+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};

// LAB-04: common technology/model settings, independently editable community inputs.
const comparison=section('Confronto tra comunità');comparison.id='mcLabComparison';
const note=el('p','Gli scenari condividono tecnologia, formule, orizzonte, numero di prove e seed impostati sopra. Ogni comunità può avere valori propri. Le quote vanno da 0 a 1; il modello attuale ignora la quota ricerca modificata.');note.className='lab-hint';comparison.append(note);
const scenarioHost=el('div'),compareActions=el('div');compareActions.className='lab-actions';
const add=el('button','Aggiungi scenario'),compareRun=el('button','Confronta comunità'),compareDownload=el('button','Esporta confronto JSON');compareRun.className='lab-primary';compareDownload.disabled=true;
compareActions.append(add,compareRun,compareDownload);const compareStatus=el('p','Nessun confronto eseguito.');compareStatus.className='lab-hint';compareStatus.setAttribute('role','status');const compareResult=el('div');comparison.append(scenarioHost,compareActions,compareStatus,compareResult);
const scenarioKeys=['population','workforce','professionShare','skill','quota','availability','concurrent'];let scenarioRows=[],comparisonReport=null,nextScenario=1;
function invalidateComparison(){comparisonReport=null;compareDownload.disabled=true;compareResult.replaceChildren();compareStatus.textContent='Nessun confronto eseguito.';}
function updateButtons(){add.disabled=scenarioRows.length>=12;compareRun.disabled=scenarioRows.length<2;for(const row of scenarioRows)row.remove.disabled=scenarioRows.length<=2;}
function addScenario(name,overrides={}){if(scenarioRows.length>=12)return;const card=el('div');card.className='lab-section';const rowGrid=gridIn(card),nameInput=el('input');nameInput.value=name;nameInput.maxLength=80;label(rowGrid,'Nome scenario',nameInput);const data={};
 for(const k of scenarioKeys){const [,title,min,max,step]=fields.find(f=>f[0]===k);const i=el('input');i.type='number';Object.assign(i,{min,max,step:step===1?1:'any',value:overrides[k]??inputs[k].value});data[k]=i;label(rowGrid,title,i);}
 const remove=el('button','Rimuovi scenario');card.append(remove);const row={card,nameInput,data,remove};scenarioRows.push(row);scenarioHost.append(card);remove.onclick=()=>{if(scenarioRows.length<=2)return;scenarioRows=scenarioRows.filter(x=>x!==row);card.remove();invalidateComparison();updateButtons();};updateButtons();invalidateComparison();}
add.onclick=()=>addScenario('Scenario '+nextScenario++);
for(const population of [40,200,1000])addScenario(population+' abitanti',{population});
panel.addEventListener('input',invalidateComparison);tech.addEventListener('change',invalidateComparison);reset.addEventListener('click',invalidateComparison);
function renderComparison(r){compareResult.replaceChildren();const fmt=v=>v===null?'Non raggiunto':typeof v==='number'?v.toLocaleString('it-IT',{maximumFractionDigits:2}):String(v);
 const wrap=el('div');wrap.style.overflowX='auto';const table=el('table');const headings=['Scenario','Popolazione','Manualità','Scoperte %','P10','P50','P90','P99','Lavoro medio','Legname medio','Materiali medi'];for(const [i,row] of [headings,...r.scenarios.map(s=>[s.name,s.config.population,s.config.skill,s.discoveryRate*100,s.percentiles.p10,s.percentiles.p50,s.percentiles.p90,s.percentiles.p99,s.meanWork,s.meanWood,s.meanMaterial])].entries()){const tr=el('tr');for(const v of row)tr.append(el(i===0?'th':'td',fmt(v)));table.append(tr);}wrap.append(table);compareResult.append(wrap);
 const title=el('h3','Probabilità cumulativa di scoperta');title.style.marginTop='22px';compareResult.append(title);const cap=el('p','Percentuale di tutte le prove concluse entro ogni alba. Le prove non concluse restano nel denominatore. Scala temporale logaritmica.');cap.className='lab-hint';compareResult.append(cap);
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 760 300');svg.setAttribute('width','100%');svg.setAttribute('role','img');svg.setAttribute('aria-label','Grafico probabilità cumulativa per scenario');const colors=['#e0b574','#82c9b4','#8cb7e5','#e69788','#c3a5e8','#c4d188','#f0c3d7','#9cc9ca','#d8ac81','#a8b3e8','#d4d4d4','#b4a78d'];const horizon=Math.max(...r.scenarios.map(s=>s.config.horizon)),x=d=>52+680*Math.log1p(d)/Math.log1p(horizon),y=p=>255-230*p;
 function shape(tag,attrs,t){const a=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))a.setAttribute(k,String(v));if(t!==undefined)a.textContent=t;svg.append(a);return a;}
 for(const p of [0,.25,.5,.75,1]){shape('line',{x1:52,x2:732,y1:y(p),y2:y(p),stroke:'#425754'});shape('text',{x:44,y:y(p)+4,'text-anchor':'end',fill:'#b6c9be','font-size':11},Math.round(p*100)+'%');}
 const ticks=[0,1,10,100,1000,10000,100000].filter(d=>d<=horizon);if(!ticks.includes(horizon)&&x(horizon)-x(ticks.at(-1))>42)ticks.push(horizon);for(const d of ticks){shape('line',{x1:x(d),x2:x(d),y1:25,y2:255,stroke:'#425754'});shape('text',{x:x(d),y:274,'text-anchor':'middle',fill:'#b6c9be','font-size':10},String(d));}
 r.scenarios.forEach((s,i)=>{let d='M '+x(0)+' '+y(0);for(const point of s.curve)d+=' H '+x(point.day)+' V '+y(point.rate);shape('path',{d,fill:'none',stroke:colors[i],'stroke-width':2.5});});compareResult.append(svg);
 const legend=el('div');legend.className='lab-actions';r.scenarios.forEach((s,i)=>{const key=el('span','● '+s.name);key.style.color=colors[i];legend.append(key);});compareResult.append(legend);}
compareRun.onclick=()=>{invalidateComparison();try{const {c,n,seed:s}=readConfig();const scenarios=scenarioRows.map(row=>{const overrides={};for(const [k,i] of Object.entries(row.data)){if(!i.value||!i.checkValidity())throw Error('Parametro scenario non valido: '+k);overrides[k]=Number(i.value);}return {name:row.nameInput.value,overrides};});comparisonReport={technology:tech.value,...L.compare(c,scenarios,n,s)};renderComparison(comparisonReport);compareStatus.textContent='Confronto completato · '+scenarios.length+' comunità';compareDownload.disabled=false;}catch(e){compareStatus.textContent=e.message;}};
compareDownload.onclick=()=>{if(!comparisonReport)return;const u=URL.createObjectURL(new Blob([JSON.stringify(comparisonReport,null,2)],{type:'application/json'}));const a=el('a');a.href=u;a.download='miociv-confronto-'+comparisonReport.technology+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);};

})();
