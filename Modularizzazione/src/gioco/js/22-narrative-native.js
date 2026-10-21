// Ponte di sola lettura per i profili narrativi storici.
// Non intercetta più eventi, cronache o risultati della simulazione.
const NativeNarratives={
 schema:'miociv-native-texts/1.0',key:'miociv-native-texts-global-v1',
 empty(){return {schema:this.schema,patches:[],sourceGameVersion:'1.58'};},
 clean(raw){
  const r=raw?.schema===this.schema?raw:raw?.nativeTextEdits?.schema===this.schema?raw.nativeTextEdits:null;
  if(!r||!Array.isArray(r.patches))throw Error('Archivio narrativo storico non valido.');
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
 status(){return 'Vecchie personalizzazioni testuali archiviate (inattive)';},
 parts(str){return {literals:[String(str??'')],tokens:[]};},
 sourceFor(){return null;},
 targets(){return [];},
 escapeReg(str){return String(str??'');},
 replace(text){return text;},
 present(p,ev){return ev;},
 result(p,value){return value;},
 chronicle(type,title,text){return {title,text};},
 install(){throw Error('La vecchia importazione di testi nativi è disattivata. Usa gli eventi dichiarativi dell’Atlante.');},
 clear(){try{localStorage.removeItem(this.key);}catch(_){}S.nativeNarratives=this.empty();save(true);},
 export(){
  const pack=S.nativeNarratives||this.empty();
  const url=URL.createObjectURL(new Blob([JSON.stringify(pack,null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='MioCiv_Backup_Testi_Storici.json';
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 },
 manager(){openModal(modalShell('ARCHIVIO STORICO','Vecchie personalizzazioni narrative','<p>Le vecchie sostituzioni testuali sono conservate per compatibilità e backup, ma non modificano il Gioco. I nuovi eventi si costruiscono nell’Atlante.</p>'));}
};
