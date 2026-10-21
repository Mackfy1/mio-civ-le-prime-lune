// Il catalogo nativo storico è stato eliminato. Compatibilità delle API
// precedente conservata solo per importazioni e salvataggi di versioni vecchie.
const NativeSlotRegistry=Object.freeze({});
const NativeSlots={
 schema:'miociv-native-slots/2.0',key:'miociv-native-slots-global-v2',maxPatches:400,
 empty(){return {schema:this.schema,patches:[],sourceGameVersion:'1.60'};},
 valid(id){if(typeof id!=='string'||id.length>170)return false;
  const bits=id.split('/'),e=NativeSlotRegistry[bits[0]];if(!e)return false;
  if(bits.length===2&&['title','intro'].includes(bits[1]))return true;
  if(bits.length===2&&bits[1].startsWith('scene-')&&bits[0]==='primo-patto')return ['scene-scarcity','scene-hunting','scene-default'].includes(bits[1]);
  if(bits.length===4&&bits[1]==='choice'&&e.choiceIds.includes(bits[2])&&['label','description'].includes(bits[3]))return true;
  if(bits.length===4&&bits[1]==='choice'&&e.outcome&&e.choiceIds.includes(bits[2])&&bits[3]==='outcome')return true;
  return false;
 },
 clean(raw){const obj=raw?.schema===this.schema?raw:raw?.nativeSlotEdits?.schema===this.schema?raw.nativeSlotEdits:null;
  if(!obj||!Array.isArray(obj.patches))throw Error('Serve il JSON «Testi collegati al gioco» dell’Atlante v3.0. Per i vecchi JSON usa il gestore compatibile v1.59.');
  if(obj.patches.length>this.maxPatches)throw Error('Troppi testi nel pacchetto.');
  const patches=[],seen=new Set();let ignored=0;
  for(const p of obj.patches){
   if(!p||typeof p!=='object'||!this.valid(p.slotId)||typeof p.text!=='string'||p.text.length<1||p.text.length>24000||seen.has(p.slotId)){ignored++;continue;}
   if(p.slotId.endsWith('/outcome')&&p.text==='{{originale}}')continue;
   if(p.slotId.startsWith('primo-patto/scene-')){
    if(typeof p.from!=='string'||p.from.length<25||p.from.length>12000){ignored++;continue;}
    const a=NativeNarratives.parts(p.from),b=NativeNarratives.parts(p.text);
    if(!a||!b||a.tokens.length!==b.tokens.length||a.tokens.some((v,i)=>v!==b.tokens[i])){ignored++;continue;}
    patches.push({slotId:p.slotId,text:p.text,from:p.from});
   }else{patches.push({slotId:p.slotId,text:p.text});}
   seen.add(p.slotId);
  }
  return {schema:this.schema,sourceGameVersion:String(obj.sourceGameVersion||'1.60'),patches,ignored};
 },
 global(){try{const v=localStorage.getItem(this.key);return v?this.clean(JSON.parse(v)):this.empty();}catch(_){return this.empty();}},
 forSave(saved){const global=this.global();if(global.patches.length)return global;try{return saved?this.clean(saved):global;}catch(_){return global;}},
 active(){return S?.nativeSlots?.patches||[];},
 status(){return this.active().length+' collegamenti stabili';},
 lookup(slotId){return this.active().find(x=>x.slotId===slotId)||null;},
 apply(slotId,old){if(typeof old!=='string')return old;const patch=this.lookup(slotId);if(!patch)return old;
  if(patch.from)return NativeNarratives.replace(old,{from:patch.from,to:patch.text});
  return patch.text.includes('{{originale}}')?patch.text.split('{{originale}}').join(old):patch.text;
 },
 eventId(p){if(!p||p.kind==='atlas')return null;
  for(const [id,d] of Object.entries(NativeSlotRegistry)){
   if(p.kind==='social'&&d.kind==='social'&&d.runtime===p.eventId)return id;
   if(p.kind==='expedition'&&d.kind==='expedition'&&d.runtime===p.eventId)return id;
   if(p.kind==='predator-incident'&&d.kind==='predator'&&d.runtime===p.location)return id;
   if(p.kind==='abandoned-return'&&d.kind==='return')return id;
  }
  return null;
 },
 choiceId(eventId,ch,index,p=null){const d=NativeSlotRegistry[eventId];if(!d)return null;
  if(eventId==='criteri-guide'&&typeof ch?.[2]==='string'){const subtype=p?.institutionId||S.social?.institution?.id;const technical=subtype+'--'+ch[2];if(d.choiceIds.includes(technical))return technical;}
  if(eventId==='primo-patto'&&typeof ch?.[2]==='string'&&d.choiceIds.includes(ch[2]))return ch[2];
  return d.choiceIds[index]||null;
 },
 present(p,ev){const id=this.eventId(p);if(!id||!ev)return ev;
  const copy={...ev,choices:Array.isArray(ev.choices)?ev.choices.map(ch=>Array.isArray(ch)?[...ch]:ch):[]};
  copy.title=this.apply(id+'/title',copy.title);
  copy.text=this.apply(id+'/intro',copy.text);
  for(let i=0;i<copy.choices.length;i++){const ch=copy.choices[i],choice=this.choiceId(id,ch,i,p);
   if(!Array.isArray(ch)||!choice)continue;
   ch[0]=this.apply(id+'/choice/'+choice+'/label',ch[0]);
   ch[1]=this.apply(id+'/choice/'+choice+'/description',ch[1]);
  }return copy;
 },
 result(p,index,value,ch){const id=this.eventId(p),c=id&&this.choiceId(id,ch,index,p);
  return c?this.apply(id+'/choice/'+c+'/outcome',value):value;
 },
 scene(id,branch,text){return this.apply(id+'/scene-'+branch,text);},
 origin(id,part,text){const e='origine-'+id;return NativeSlotRegistry[e]?.kind==='origin'?this.apply(e+'/'+part,text):text;},
 bulletin(item){if(!item||typeof item.title!=='string')return item;
  for(const [id,d] of Object.entries(NativeSlotRegistry))if(d.kind==='signal'&&d.runtime===item.title){
   return this.commonSignal({...item,title:this.apply(id+'/title',item.title),text:this.apply(id+'/intro',item.text)});
  }
  if(['Provviste ordinarie limitate','Razioni inferiori alla scelta del popolo'].includes(item.title))
   return this.commonSignal({...item,text:this.apply('la-fame-si-avvicina/intro',item.text)});
  if(item.kind==='hunting'&&(item.title.startsWith('Nessuna preda trovata:')||item.title.startsWith('Nessuna cattura recente:')))
   return this.commonSignal({...item,text:this.apply('prede-non-trovate/intro',item.text)});
  return this.commonSignal(item);
 },
 commonSignal(item){return {...item,text:this.apply('situazioni-correnti-v1-41/intro',item.text)};
 },
 chronicle(type,title,text){
  if((type==='cronaca'||type==='avvisi')&&title.startsWith('La caccia non dà risultati:'))return {title,text:this.apply('prede-non-trovate/intro',text)};
  if(type==='cronaca'&&/^La caccia alla specie .+ riprende$/.test(title))return {title,text:this.apply('prede-tornate/intro',text)};
  if(type==='cronaca'&&['La comunità raggiunge una nuova terra','Un nuovo campo è stato fondato','Il trasferimento è terminato','Le risorse sono arrivate','Il gruppo riparte','Il vecchio campo viene ristabilito'].includes(title))return {title,text:this.apply('arrivi-ritorni-trasferimenti/intro',text)};
  if(type!=='cronaca')return {title,text};
  for(const [id,d] of Object.entries(NativeSlotRegistry))if(d.kind==='chronicle'&&d.runtime===title){
   return {title:this.apply(id+'/title',title),text:this.apply(id+'/intro',text)};
  }return {title,text};
 },
 install(raw,file=''){const pack=this.clean(raw);if(!pack.patches.length)throw Error('Nessun testo collegato valido nel file.');
  const next={schema:this.schema,sourceGameVersion:pack.sourceGameVersion,patches:pack.patches,filename:file};
  try{localStorage.setItem(this.key,JSON.stringify(next));}catch(_){throw Error('Impossibile salvare nel browser. Libera spazio o conserva il JSON.');}
  S.nativeSlots=next;save(true);return {accepted:pack.patches.length,ignored:pack.ignored};
 },
 clear(){try{localStorage.removeItem(this.key);}catch(_){}S.nativeSlots=this.empty();save(true);},
 export(){const p=S.nativeSlots||this.empty(),blob=new Blob([JSON.stringify(p,null,2)],{type:'application/json;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='MioCiv_Testi_Stabili_Backup.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),500);announce('Backup degli identificatori narrativi esportato.');},
 manager(){const p=S.nativeSlots||this.empty();const h=`<p>Importa il JSON <b>Testi collegati al gioco</b> dall’Atlante v3.0. Gli ID dei campi sostituiscono la ricerca per frasi: ogni testo è applicato direttamente al proprio evento e alla propria scelta.</p><div class="notice"><b>${esc(this.status())}</b><br>${esc(p.filename||'Nessun pacchetto stabile importato')}<br>Le condizioni e gli effetti sono intatti. Le parti dinamiche possono essere mantenute scrivendo <code>{{originale}}</code> nel testo dell’Atlante. Le memorie già registrate non vengono riscritte.</div><div class="modal-actions"><button class="btn-main" id="importStableTexts" ${S.pending?'disabled':''}>Importa JSON testi</button><button class="btn-outline" id="exportStableTexts" ${!p.patches.length?'disabled':''}>Backup testi</button></div><button class="btn-outline" id="clearStableTexts" ${!p.patches.length||S.pending?'disabled':''} style="margin-top:9px;width:100%">Ripristina testi originali</button><details class="report-disclosure"><summary>Identificatori importati (${p.patches.length})</summary><div class="report-disclosure-body">${p.patches.map(x=>`<p><b>${esc(x.slotId)}</b></p>`).join('')||'<p>Nessuna modifica.</p>'}</div></details>`;
  openModal(modalShell('ATLANTE · V1.61','Testi con ID stabile',h));
 }
};

/* MIO CIV v1.62 CANDIDATO — Interprete eventi unificati 4.0: solo presentazione.
   Condizioni di attivazione ed effetti restano nei rispettivi motori nativi.
   Mai eseguire codice dai dati JSON; ID di scelta/azione non vengono toccati. */
/* Canonical Atlante v4.4 validator: stesso corpo in Atlante e Gioco.
 * L'evento native-presentation NON sceglie azioni; l'evento registry usa solo whitelist. */
