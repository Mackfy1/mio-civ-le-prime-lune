// Prova end-to-end: evento creato dai controlli dell'Atlante, importato ed eseguito nel Gioco.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {execFileSync} from 'node:child_process';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const chrome=['google-chrome','chromium','chromium-browser'].find(n=>{try{execFileSync('which',[n],{stdio:'ignore'});return true;}catch{return false;}});
assert.ok(chrome,'Chromium richiesto per il collaudo');
const folder=fs.mkdtempSync(path.join(os.tmpdir(),'miociv-event-editor-'));
function check(app,probe){
 const src=fs.readFileSync(path.join(root,'dist','MioCiv_'+app+'_Modulare_CANDIDATO.html'),'utf8');
 const target=path.join(folder,app+'.html');
 fs.writeFileSync(target,src.replace(/<\/body>/i,'<script>'+probe+'</script></body>'));
 const output=execFileSync(chrome,['--headless=new','--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--disable-background-networking','--no-first-run','--dump-dom',pathToFileURL(target).href],
  {encoding:'utf8',timeout:90000,maxBuffer:30*1024*1024,stdio:['ignore','pipe','pipe']});
 const match=output.match(/<pre id="miociv-e2e">([^<]*)<\/pre>/);
 assert.ok(match,'Risultato browser assente per '+app);
 const obj=JSON.parse(match[1].replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&'));
 assert.ok(obj.ok,app+': '+JSON.stringify(obj.error));
 return obj;
}
const atlas=String.raw`
(function(){
 const out={ok:false};
 try{
  const $=id=>document.getElementById(id);
  const editor=$('catalog44Editor');
  if(!window.AtlasBridge519||typeof AtlasUniversalRegistry==='undefined'||!editor)throw Error('Editor unico non inizializzato');
  $('catalog44Add').click();
  function field(name,value){
   const label=[...editor.querySelectorAll('label')].find(x=>x.firstChild?.textContent===name);
   if(!label)throw Error('Campo non trovato: '+name);
   const input=label.querySelector('input,textarea,select');
   input.value=String(value);
   input.dispatchEvent(new Event('change',{bubbles:true}));
   if($('catalog44Message').textContent.includes('rifiutata'))throw Error($('catalog44Message').textContent);
  }
  function btn(name){
   const b=[...editor.querySelectorAll('button')].find(x=>x.textContent.trim()===name);
   if(!b)throw Error('Pulsante non trovato: '+name);
   b.click();
   if($('catalog44Message').textContent.includes('rifiutata'))throw Error($('catalog44Message').textContent);
  }
  field('Titolo','Le Scorte Diminuiscono');
  field('Narrazione','Le scorte cominciano a scarseggiare. Come agisce la comunità?');
  field('Tipo','state.check');
  field('Parametro','regione.cibo_accessibile');
  field('Confronto','lt');
  field('Valore',50);
  field('Etichetta','Razionare le provviste');
  field('Descrizione','Organizzare una distribuzione controllata.');
  btn('＋ Risorsa');
  field('Quantità (negativa = consumo)',-1); // consumo reale: non crea cibo
  btn('＋ Morale'); // secondo effetto verificabile
  btn('＋ Requisito scelta'); // interazione reale: alba >= 1
  const saved=JSON.parse(localStorage.getItem('miociv-atlante-catalogo-v529'));
  if(!saved)throw Error('Catalogo non persistito');
  const mine=saved.events.filter(e=>e.mode==='registry').at(-1);
  if(!mine||mine.title!=='Le Scorte Diminuiscono'||mine.conditions[0]?.param!=='regione.cibo_accessibile')throw Error('La UI non ha salvato l evento');
  if(mine.choices[0]?.actions[0]?.op!=='stock.food.delta'||mine.choices[0]?.actions[0]?.value!==-1||mine.choices[0]?.actions[1]?.op!=='morale.delta')throw Error('La UI non ha salvato i due effetti');
  if(mine.choices[0]?.when?.[0]?.op!=='state.check'||mine.choices[0].when[0].param!=='tempo.alba')throw Error('Requisito scelta non salvato');
  // Secondo evento creato dall'interfaccia: il primo e' il prerequisito causale.
  $('catalog44Add').click();
  field('Titolo','Dopo le Scorte');
  field('Narrazione','La comunità torna sulla decisione precedente.');
  field('Tipo','state.check');
  field('Parametro','civ.evento_completato');
  field('ID evento precedente da verificare',mine.id+'#prima-scelta');
  field('Etichetta','Registrare il seguito');
  btn('＋ Cronaca');
  const linkedCatalog=JSON.parse(localStorage.getItem('miociv-atlante-catalogo-v529'));
  const follow=linkedCatalog?.events?.filter(e=>e.mode==='registry').at(-1);
  if(!follow||follow.id===mine.id||follow.conditions[0]?.context!==mine.id+'#prima-scelta')
   throw Error('Collegamento tra nuovi eventi non salvato dalla UI');
  out.ok=true;out.catalog=linkedCatalog;out.id=mine.id;out.follow=follow.id;
  out.conditions=mine.conditions.length;out.operations=mine.choices[0].actions.length;
 }catch(e){out.error=String(e.stack||e);}
 const el=document.createElement('pre');el.id='miociv-e2e';el.textContent=JSON.stringify(out);document.body.append(el);
})();`;
try{
 const a=check('Atlante',atlas);
 const game=String.raw`
(function(){
 const out={ok:false};
 try{
  const candidate=__CATALOG__;
  const id=__ID__,followId=__FOLLOW__;
  S.pending=null;
  S.expeditionReports=[];
  S.eventLab.enabled=false;
  S.eventLab.ledger={};
  S.eventLab.lastActivationDay=null;
  S.day=12;
  // Scenario di scarsita' controllato sullo stato vero, non sul valore del lettore.
  S.regions.r1.food=40;S.regions.r1.protectedFood=0;
  const cycle=JSON.parse(JSON.stringify(candidate));
  const first=cycle.events.find(e=>e.id===id);
  first.conditions=[{...UnifiedConditionBridge511.default('civ.evento_completato'),context:followId+'#prima-scelta'}];
  let cyclicRejected=false;
  try{UnifiedCatalog44.clean(cycle);}catch(_){cyclicRejected=true;}
  if(!cyclicRejected)throw Error('Dipendenza circolare non respinta');
  UnifiedCatalog44.install(candidate);
  EventLab.enable();
  // Il catalogo distribuito contiene gia eventi di prova con priorita precedente:
  // farli risolvere normalmente, senza cancellarli o falsificare il loro ledger.
  let activated=false;
  const earlier=[];
  for(let step=0;step<30;step++){
   const fired=EventLab.evaluateNow();
   if(fired&&S.pending?.eventId===id){activated=true;break;}
   if(S.pending?.kind==='registry-lab'){
    const previous=S.pending,ev=EventLab.event(previous);
    if(!ev)throw Error('Evento antecedente non presentabile: '+previous.eventId);
    let done=false;
    for(let i=0;i<ev.choices.length;i++){
     const outcome=EventLab.commit(previous,i,ev.choices[i]);
     if(outcome.ok){done=true;break;}
    }
    if(!done)throw Error('Non si riesce a risolvere evento antecedente: '+previous.eventId);
    earlier.push(previous.eventId);
   }
   S.day++;
  }
  if(!activated||S.pending?.eventId!==id)throw Error('Evento non attivato dal motore dopo 30 albe di laboratorio; precedenti: '+earlier.join(','));
  const live=EventLab.current().drafts.find(e=>e.id===id);
  if(EventLab.availableChoices(live).length!==1)throw Error('Scelta con requisito valido non mostrata');
  const blocked=JSON.parse(JSON.stringify(live));
  blocked.choices[0].when=[{...UnifiedConditionBridge511.default('tempo.alba'),compare:'gte',value:9999}];
  if(EventLab.availableChoices(blocked).length!==0)throw Error('Scelta con requisito falso ancora disponibile');
  const initialMorale=S.morale;
  const settlement=ResourceEventDelta57.settlements(S)[0];
  const initialFood=settlement.food;
  const p=S.pending,ev=EventLab.event(p);
  if(!ev||!ev.choices.some(c=>c[2]==='prima-scelta'))throw Error('Decisione non presentata');
  const result=EventLab.commit(p,0,ev.choices[0]);
  if(!result.ok||S.pending)throw Error('Decisione non confermata: '+JSON.stringify(result));
  const expected=Math.min(100,initialMorale+1);
  if(S.morale!==expected)throw Error('Motore effetti: morale '+S.morale+' atteso '+expected);
  if(S.regions[settlement.id].food!==initialFood-1)throw Error('Consumo scorte non registrato: '+S.regions[settlement.id].food+' atteso '+(initialFood-1));
  const completed=EventAdapter.readParam('civ.evento_completato',{}, {contextKey:id});
  if(completed!==true)throw Error('Collegamento a evento registrato non leggibile');
  if(EventAdapter.readParam('civ.evento_completato',{}, {contextKey:id+'#prima-scelta'})!==true||
     EventAdapter.readParam('civ.evento_completato',{}, {contextKey:id+'#scelta-mai-presa'})!==false)
   throw Error('Collegamento al ramo della scelta errato');
  const linked=UnifiedConditionBridge511.default('civ.evento_completato');
  linked.context=id+'#prima-scelta';linked.value=true;
  if(!UnifiedConditionBridge511.valid(linked)||!UnifiedConditionBridge511.observe(linked, c=>UnifiedConditionBridge511.readGame(c)).pass)
   throw Error('Una condizione collegata a evento concluso non risulta soddisfatta');
  const ledger=S.eventLab.ledger[id];
  if(ledger?.status!=='done'||ledger.count!==1)throw Error('Registro dell evento non persistente');
  const persisted=JSON.parse(localStorage.getItem('miociv-v162-unified-pilot-local'));
  if(persisted?.eventLab?.ledger[id]?.status!=='done')throw Error('Salvataggio non contiene la decisione');
  S=JSON.parse(JSON.stringify(persisted));S.day+=1;
  const follow=EventLab.current().drafts.find(e=>e.id===followId);
  if(!follow)throw Error('Secondo evento non importato');
  if(!UnifiedConditionBridge511.observe(follow.conditions[0],c=>UnifiedConditionBridge511.readGame(c)).pass)
    throw Error('Collegamento causale non verificato dopo il primo evento');
  let followActivated=false;
  for(let step=0;step<30;step++){
   const fired=EventLab.evaluateNow();
   if(fired&&S.pending?.eventId===followId){followActivated=true;break;}
   if(S.pending?.kind==='registry-lab'){
    const earlier=S.pending,shown=EventLab.event(earlier);
    if(!shown)throw Error('Evento intermedio non presentabile: '+earlier.eventId);
    let done=false;
    for(let i=0;i<shown.choices.length;i++)if(EventLab.commit(earlier,i,shown.choices[i]).ok){done=true;break;}
    if(!done)throw Error('Evento intermedio non risolvibile: '+earlier.eventId);
   }
   S.day++;
  }
  if(!followActivated||S.pending?.eventId!==followId)throw Error('Secondo evento non attivato dopo il primo');
  const second=S.pending,decision=EventLab.event(second);
  if(!decision||!EventLab.commit(second,0,decision.choices[0]).ok)
   throw Error('Secondo evento non risolto');
  if(S.eventLab.ledger[followId]?.status!=='done')throw Error('Manca la conclusione del seguito');
  const afterBoth=JSON.parse(localStorage.getItem('miociv-v162-unified-pilot-local'));
  S=JSON.parse(JSON.stringify(afterBoth));S.day++;
  const twice=EventLab.evaluateNow();
  if((twice&&[id,followId].includes(S.pending?.eventId))||S.eventLab.ledger[id].count!==1||S.eventLab.ledger[followId].count!==1)throw Error('Duplicazione dopo caricamento');
  out.ok=true;out.id=id;out.follow=followId;out.activated=activated;out.moraleFrom=initialMorale;out.moraleTo=S.morale;out.foodFrom=initialFood;out.foodTo=initialFood-1;out.repeatPrevented=!twice;
 }catch(e){out.error=String(e.stack||e);}
 const el=document.createElement('pre');el.id='miociv-e2e';el.textContent=JSON.stringify(out);document.body.append(el);
})();`.replace('__CATALOG__',JSON.stringify(a.catalog)).replace('__ID__',JSON.stringify(a.id)).replace('__FOLLOW__',JSON.stringify(a.follow));
 const g=check('Gioco',game);
 console.log('PASS E2E editor Atlas → JSON validato → Gioco → scelta → effetti → salvataggio → non duplicazione',JSON.stringify({id:a.id,conditions:a.conditions,operations:a.operations,moraleFrom:g.moraleFrom,moraleTo:g.moraleTo}));
}finally{fs.rmSync(folder,{recursive:true,force:true});}
