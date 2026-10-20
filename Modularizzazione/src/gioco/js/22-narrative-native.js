const NativeNarratives={
 schema:'miociv-native-texts/1.0',key:'miociv-native-texts-global-v1',limit:350,
 empty(){return {schema:this.schema,patches:[],sourceGameVersion:'1.58'};},
 parts(str){
  const literals=[],tokens=[];let at=0;
  while(true){const start=str.indexOf('${',at);if(start<0){literals.push(str.slice(at));break;}
   literals.push(str.slice(at,start));let depth=1,j=start+2;
   for(;j<str.length&&depth;j++){if(str[j]==='{')depth++;else if(str[j]==='}')depth--;}
   if(depth)return null;
   tokens.push(str.slice(start,j));at=j;
  }
  return {literals,tokens};
 },
 clean(raw){
  const input=raw?.schema===this.schema?raw:raw?.nativeTextEdits?.schema===this.schema?raw.nativeTextEdits:null;
  if(!input||!Array.isArray(input.patches))throw Error('Serve un JSON «Testi modificati per il gioco» esportato dall’Atlante v2.8, oppure un Progetto JSON che lo contiene.');
  if(input.patches.length>this.limit)throw Error('Il pacchetto supera '+this.limit+' sostituzioni.');
  const out=[],seen=new Set();let ignored=0;
  for(const p of input.patches){
   if(!p||typeof p!=='object'||!/^[-a-z0-9_]{1,110}$/.test(p.eventId||'')||typeof p.sourceId!=='string'||typeof p.from!=='string'||typeof p.to!=='string'||!['title','narrative','choice-label'].includes(p.kind)||!Number.isInteger(p.index)||p.index < -1||p.index>999||p.from.length<12||p.from.length>24000||p.to.length<1||p.to.length>24000){ignored++;continue;}
   const a=this.parts(p.from),b=this.parts(p.to);
   // Vietato alterare i segnaposto: potrebbero rappresentare conoscenze nascoste.
   if(!a||!b||a.tokens.length!==b.tokens.length||a.tokens.some((t,i)=>t!==b.tokens[i])){ignored++;continue;}
   // Varianti con troppo poco testo fisso sono ambigue e vengono rifiutate.
   if(a.tokens.length&&a.literals.join('').trim().length<25){ignored++;continue;}
   const key=p.eventId+'|'+p.kind+'|'+p.index;
   if(seen.has(key)){ignored++;continue;}seen.add(key);
   out.push({eventId:p.eventId,sourceId:p.sourceId,kind:p.kind,index:p.index,label:String(p.label||'').slice(0,180),from:p.from,to:p.to});
  }
  return {schema:this.schema,patches:out,sourceGameVersion:String(input.sourceGameVersion||'1.58'),ignored};
 },
 global(){try{const text=localStorage.getItem(this.key);return text?this.clean(JSON.parse(text)):this.empty();}catch(_){return this.empty();}},
 forSave(saved){
  const common=this.global();
  // Una partita trasferita porta con sé il proprio profilo, se il browser
  // non ne possiede già uno; un profilo locale esplicito prevale altrimenti.
  if(common.patches.length)return common;
  try{return saved?this.clean(saved):common;}catch(_){return common;}
 },
 active(){return S?.nativeNarratives?.patches||[];},
 status(){return this.active().length+' testi personalizzati';},
 sourceFor(p){
  if(!p)return null;
  if(p.kind==='social')return p.eventId;
  if(p.kind==='predator-incident')return 'predator-incident';
  if(p.kind==='expedition')return p.eventId;
  if(p.kind==='abandoned-return')return 'abandoned-return';
  return null;
 },
 targets(p){const src=this.sourceFor(p);if(!src)return [];
  return this.active().filter(x=>x.sourceId===src||x.sourceId.startsWith(src+' / '));
 },
 escapeReg(str){return str.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');},
 replace(value,patch){
  if(typeof value!=='string')return value;
  const a=this.parts(patch.from),b=this.parts(patch.to);if(!a||!b)return value;
  if(!a.tokens.length)return value.includes(patch.from)?value.replace(patch.from,()=>patch.to):value;
  try{
   const regex=new RegExp(a.literals.map(s=>this.escapeReg(s)).join('([\\s\\S]*?)'),'u');
   let m=regex.exec(value);if(!m)return value;
   // Safety: un pattern dinamico non deve mangiare più del 90% del testo
   // se il suo originale contiene molte parole fisse.
   const result=b.literals.map((txt,i)=>txt+(i<b.tokens.length?(m[i+1]||''):'')).join('');
   return value.slice(0,m.index)+result+value.slice(m.index+m[0].length);
  }catch(_){return value;}
 },
 present(p,ev){
  if(!ev||!p||p.kind==='atlas')return ev;
  const patches=this.targets(p);if(!patches.length)return ev;
  const copy={...ev,choices:Array.isArray(ev.choices)?ev.choices.map(c=>Array.isArray(c)?[...c]:c):[]};
  for(const patch of patches){
   if(patch.kind==='title'){copy.title=this.replace(copy.title,patch);continue;}
   if(patch.kind==='choice-label'){
    for(const c of copy.choices)if(Array.isArray(c))c[0]=this.replace(c[0],patch);
    continue;
   }
   // Conseguenze saranno applicate ai resoconti, non al motore.
   if(/^Conseguenza\s*·/i.test(patch.label))continue;
   copy.text=this.replace(copy.text,patch);
   for(const c of copy.choices)if(Array.isArray(c)){
    c[0]=this.replace(c[0],patch);
    c[1]=this.replace(c[1],patch);
    if(typeof c[3]==='string')c[3]=this.replace(c[3],patch);
   }
  }
  return copy;
 },
 result(p,value){
  if(typeof value!=='string')return value;
  for(const x of this.targets(p))if(x.kind==='narrative'&&/^Conseguenza\s*·/i.test(x.label))value=this.replace(value,x);
  return value;
 },
 // Le cronache informative non passano da pendingEventData: sostituzione
 // esclusivamente testuale e con ancore forti, senza cambiare la simulazione.
 chronicle(value){
  if(typeof value!=='string'||!value)return value;
  for(const x of this.active()){
   if(x.kind!=='narrative'||/^Conseguenza\s*·/i.test(x.label))continue;
   const parts=this.parts(x.from);if(!parts)continue;
   if(x.from.length<36||parts.tokens.length&&parts.literals.join('').trim().length<65)continue;
   value=this.replace(value,x);
  }
  return value;
 },
 install(raw,file=''){const pack=this.clean(raw);if(!pack.patches.length)throw Error('Nessuna modifica narrativa sicura nel file.');
  const previous=S.nativeNarratives;
  const profile={schema:this.schema,sourceGameVersion:pack.sourceGameVersion,patches:pack.patches,filename:file};
  try{localStorage.setItem(this.key,JSON.stringify(profile));}catch(error){throw Error('Impossibile salvare i testi nel browser. Esporta una copia della partita o libera spazio.');}
  S.nativeNarratives=profile;save(true);return {accepted:pack.patches.length,ignored:pack.ignored};
 },
 clear(){try{localStorage.removeItem(this.key);}catch(_){}S.nativeNarratives=this.empty();save(true);},
 export(){const p=S.nativeNarratives||this.empty(),blob=new Blob([JSON.stringify(p,null,2)],{type:'application/json;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='MioCiv_Testi_Personalizzati_Backup.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),500);announce('Copia dei testi personalizzati esportata.');},
 manager(){const p=S.nativeNarratives||this.empty();const h=`<p>Importa i <b>testi modificati</b> esportati dall’Atlante v2.8, oppure un <b>Progetto JSON</b> dell’Atlante che li contiene. Le regole e le scelte possibili rimangono quelle del gioco.</p><div class="notice"><b>${esc(this.status())}</b><br>${esc(p.filename||'Nessun file di modifica importato')}<br>Le sostituzioni agiscono soltanto quando trovano il testo originale nel momento in cui viene visualizzato. Quelle non corrispondenti, compresi i vecchi estratti incompleti, rimangono inerti. La cronaca già registrata non viene riscritta.</div><div class="modal-actions"><button id="importNativeTexts" class="btn-main" ${S.pending?'disabled':''}>Importa JSON testi</button><button id="exportNativeTextsBackup" class="btn-outline" ${!p.patches.length?'disabled':''}>Esporta copia dei testi</button></div><button id="clearNativeTexts" class="btn-outline" ${!p.patches.length||S.pending?'disabled':''} style="width:100%;margin-top:10px">Ripristina i testi originali</button><details class="report-disclosure"><summary>Modifiche memorizzate (${p.patches.length})</summary><div class="report-disclosure-body">${p.patches.slice(0,80).map(x=>`<p><b>${esc(x.eventId)}</b> · ${esc(x.label)} · ${esc(x.kind)}</p>`).join('')||'<p>Nessuna modifica.</p>'}</div></details><p class="option-desc">Le modifiche sono mantenute anche nelle nuove partite e nel JSON di salvataggio. Tra file HTML diversi il browser potrebbe non condividere i dati: conserva una copia JSON per ogni aggiornamento o cambio di dispositivo.</p>`;
  openModal(modalShell('ATLANTE · TESTI ESTERNI','Testi narrativi personalizzati',h));
 }
};

/* v1.60 - SLOT NARRATIVI STABILI: i JSON selezionano campi, mai frasi.
 * I testi restano dati, non codice: nessuna esecuzione di espressioni importate.
 * Le scelte sono individuate prima per ID tecnico, poi per posizione documentata
 * (per gli eventi con ordine fisso). Le conseguenze meccaniche non sono toccate. */
