/* Atlante candidato: stesso catalogo universale dichiarativo incorporato nel Gioco.
 * Consultazione soltanto, nessuna esecuzione o mutazione di eventi esistenti. */
const AtlasUniversalRegistry={
 schema:'miociv-universal-registry/0.1',
 data:JSON.parse(document.getElementById('universalRegistryData').textContent),
 view:'parameters',
 escape(value){return String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));},
 valid(){
  const d=this.data;
  return d?.schema===this.schema&&Array.isArray(d.parameters)&&Array.isArray(d.operations)
   &&d.parameters.length===125&&d.operations.length===24
   &&new Set(d.parameters.map(p=>p.id)).size===d.parameters.length
   &&new Set(d.operations.map(o=>o.id)).size===d.operations.length;
 },
 show(){
  const dialog=document.getElementById('atlasUniversalRegistryDialog');
  if(!dialog)return;
  if(!this.valid()){document.getElementById('atlasUniversalRegistrySummary').textContent='Registro universale incoerente; non modificare gli eventi.';dialog.showModal();return;}
  this.view='parameters';
  document.getElementById('atlasUniversalRegistrySearch').value='';
  this.render();
  if(!dialog.open)dialog.showModal();
 },
 render(){
  const d=this.data,q=(document.getElementById('atlasUniversalRegistrySearch')?.value||'').trim().toLocaleLowerCase('it');
  const params=this.view==='parameters';
  const set=params?d.parameters:d.operations;
  const filtered=set.filter(x=>([x.id,x.label,x.scope,x.area,x.type,...(x.fields||[])]
    .filter(Boolean).join(' ')).toLocaleLowerCase('it').includes(q));
  document.getElementById('atlasUniversalRegistrySummary').textContent=
   d.parameters.length+' parametri (45 globali, 80 regionali) · '+d.operations.length+
   ' operazioni. '+filtered.length+' voci visualizzate. Nessuna modifica alla simulazione.';
  const html=filtered.map(x=>{
   if(params)return '<div style="padding:10px 0;border-bottom:1px solid #496458"><strong><code>'+
    this.escape(x.id)+'</code></strong><p style="margin:3px 0">'+this.escape(x.scope)+' · '+this.escape(x.type)+
    (x.contextKeyRequired?' · chiave contestuale necessaria':'')+'</p></div>';
   return '<div style="padding:10px 0;border-bottom:1px solid #496458"><strong>'+
    this.escape(x.label)+'</strong> · <code>'+this.escape(x.id)+'</code><p style="margin:3px 0">'+
    this.escape(x.area)+' · Argomenti: <code>'+this.escape(x.fields.join(', '))+'</code>'+
    (x.requiresSpeciesCondition?' · condizione species.match obbligatoria':'')+'</p></div>';
  }).join('');
  document.getElementById('atlasUniversalRegistryList').innerHTML=html||'<p>Nessuna voce corrispondente.</p>';
  document.getElementById('atlasUniversalShowParameters').setAttribute('aria-pressed',String(params));
  document.getElementById('atlasUniversalShowOperations').setAttribute('aria-pressed',String(!params));
 },
 bind(){
  for(const id of ['catalog44Registry','atlasUniversalRegistryBtn'])
   document.getElementById(id)?.addEventListener('click',()=>this.show());
  document.getElementById('atlasUniversalRegistrySearch')?.addEventListener('input',()=>this.render());
  document.getElementById('atlasUniversalShowParameters')?.addEventListener('click',()=>{this.view='parameters';this.render();});
  document.getElementById('atlasUniversalShowOperations')?.addEventListener('click',()=>{this.view='operations';this.render();});
  document.getElementById('atlasUniversalRegistryClose')?.addEventListener('click',()=>document.getElementById('atlasUniversalRegistryDialog')?.close());
 }
};
AtlasUniversalRegistry.bind();
