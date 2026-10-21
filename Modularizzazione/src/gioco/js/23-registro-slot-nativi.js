// Nessun evento originale collegato tramite slot: il vecchio registro è vuoto.
// Conserviamo solo il formato dei salvataggi storici, senza riattivare testi.
const NativeSlotRegistry=Object.freeze({});
const NativeSlots={
 schema:'miociv-native-slots/2.0',key:'miociv-native-slots-global-v2',
 empty(){return {schema:this.schema,patches:[],sourceGameVersion:'1.60'};},
 valid(){return false;},
 clean(raw){
  const r=raw?.schema===this.schema?raw:raw?.nativeSlotEdits?.schema===this.schema?raw.nativeSlotEdits:null;
  if(!r||!Array.isArray(r.patches))throw Error('Archivio slot storico non valido.');
  return JSON.parse(JSON.stringify(r));
 },
 global(){
  try{const raw=localStorage.getItem(this.key);return raw?this.clean(JSON.parse(raw)):this.empty();}
  catch(_){return this.empty();}
 },
 forSave(saved){
  try{if(saved)return this.clean(saved);}catch(_){}
  return this.global();
 },
 active(){return [];},
 status(){return 'Slot narrativi storici disattivati';},
 lookup(){return null;},
 apply(id,original){return original;},
 eventId(){return null;},
 choiceId(){return null;},
 present(p,ev){return ev;},
 result(p,index,value){return value;},
 scene(id,branch,text){return text;},
 origin(id,part,text){return text;},
 bulletin(item){return item;},
 commonSignal(item){return item;},
 chronicle(type,title,text){return {title,text};},
 install(){throw Error('Gli slot degli eventi nativi sono stati eliminati. Usa il catalogo dichiarativo.');},
 clear(){try{localStorage.removeItem(this.key);}catch(_){}S.nativeSlots=this.empty();save(true);},
 export(){
  const pack=S.nativeSlots||this.empty();
  const url=URL.createObjectURL(new Blob([JSON.stringify(pack,null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='MioCiv_Backup_Slot_Storici.json';
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 },
 manager(){openModal(modalShell('ARCHIVIO STORICO','Slot narrativi disattivati','<p>I vecchi identificatori degli eventi sono stati rimossi. Le modifiche già salvate restano recuperabili come backup, ma non agiscono più sugli eventi.</p>'));}
};
// Il catalogo universale dichiarativo è validato dai moduli successivi.
