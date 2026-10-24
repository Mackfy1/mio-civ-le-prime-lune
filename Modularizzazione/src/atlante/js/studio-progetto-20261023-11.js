
(function(){
 'use strict';
 const element=()=>document.getElementById('sacredContextCatalogData');
 let catalog=JSON.parse(element().textContent);try{const p=JSON.parse(document.getElementById('atlasEmbeddedProjectData').textContent);if(p.religions)catalog=p.religions;}catch(_){}
 const copy=x=>JSON.parse(JSON.stringify(x));
 const validate=raw=>{
  if(!raw||raw.schema!=='miociv-sacred-contexts/1.0'||!Array.isArray(raw.contexts)||raw.contexts.length!==20)throw Error('Catalogo religioso non valido');
  const ids=new Set();
  for(const c of raw.contexts){if(typeof c.id!=='string'||ids.has(c.id)||typeof c.title!=='string'||typeof c.group!=='string'||typeof c.text!=='string'||c.text.length>1200||typeof c.enabled!=='boolean'||typeof c.weight!=='number'||!Number.isFinite(c.weight)||c.weight<0||c.weight>20)throw Error('Contesto religioso non valido: '+(c.id||'?'));if(c.choiceTexts!==undefined){if(!c.choiceTexts||typeof c.choiceTexts!=='object'||Array.isArray(c.choiceTexts)||Object.keys(c.choiceTexts).some(k=>!['spiriti','divinita','sacro','simbolico'].includes(k)||!c.choiceTexts[k]||typeof c.choiceTexts[k].label!=='string'||typeof c.choiceTexts[k].description!=='string'||c.choiceTexts[k].label.length>180||c.choiceTexts[k].description.length>1200))throw Error('Variante di scelta religiosa non valida: '+c.id);}if(c.beliefTexts!==undefined){if(!c.beliefTexts||typeof c.beliefTexts!=='object'||Array.isArray(c.beliefTexts)||Object.keys(c.beliefTexts).some(k=>!['spiriti','divinita','sacro','simbolico'].includes(k)||!c.beliefTexts[k]||typeof c.beliefTexts[k].title!=='string'||typeof c.beliefTexts[k].description!=='string'||!c.beliefTexts[k].title.trim()||!c.beliefTexts[k].description.trim()||c.beliefTexts[k].title.length>180||c.beliefTexts[k].description.length>1200))throw Error('Testo di credenza non valido: '+c.id);}ids.add(c.id);}
  return copy(raw);
 };
 const api={snapshot:()=>copy(catalog),validate,install(raw){catalog=validate(raw);element().textContent=JSON.stringify(catalog);},mount(host){
  if(!host)return;
  host.innerHTML='<div class="st-worktop"><span class="st-kicker">Cultura · credenze</span><h1>Religioni</h1><p>Contesti che possono ispirare il primo rapporto con il sacro. Sono parte del progetto e dell’esportazione standard verso il Gioco.</p></div><div class="st-religions-layout"><div class="st-block"><h2>Elementi ispiratori ('+catalog.contexts.length+')</h2><p>Il Gioco seleziona soltanto gli elementi disponibili; il peso modifica la probabilità relativa. L’elemento scelto rimane nella memoria della civiltà.</p><div id="sacredReligionList"></div></div><div class="st-block st-religions-preview"><h2>Anteprima · Oltre il visibile</h2><p>Seleziona un contesto per leggere la narrazione completa e le quattro scelte.</p><select id="sacredPreviewSelect" style="padding:10px;max-width:100%;width:100%;background:#f6f0e2;color:#172b25"></select><div id="sacredPreviewBody" style="white-space:pre-line;margin-top:16px;line-height:1.7"></div></div></div>';
  const list=host.querySelector('#sacredReligionList');
  const select=host.querySelector('#sacredPreviewSelect'),preview=host.querySelector('#sacredPreviewBody');
  const event=(()=>{try{const p=window.AtlasCatalogAPI?.snapshot?.()||JSON.parse(document.getElementById('atlasEmbeddedProjectData').textContent);const collection=p?.events?.drafts||p?.events?.events||p?.events||[];return collection.find(e=>e.id==='origine-sacro')||null;}catch(_){return null;}})();
  const renderPreview=()=>{const c=catalog.contexts.find(x=>x.id===select.value)||catalog.contexts[0];if(!c)return;
   const narrative=String(event?.text||'').includes('{{contesto_sacro}}')?event.text.replaceAll('{{contesto_sacro}}',c.text.replaceAll('{{specie}}','[specie conosciuta]')):(event?.text||'')+'\n\n'+c.text;
   const kinds=['spiriti','divinita','sacro','simbolico'];
   preview.textContent=narrative+'\n\n'+(event?.choices||[]).map((x,i)=>{const variant=c.choiceTexts?.[kinds[i]];return (variant?.label||x.label)+' — '+(variant?.description||x.description);}).join('\n\n');
  };
  catalog.contexts.forEach(c=>{const opt=document.createElement('option');opt.value=c.id;opt.textContent=c.title;select.append(opt);});select.addEventListener('change',renderPreview);renderPreview();

  catalog.contexts.forEach((c,i)=>{
   const row=document.createElement('details');row.style.cssText='border:1px solid #64766a;border-radius:9px;margin:9px 0;padding:11px';
   const sum=document.createElement('summary');sum.style.cssText='cursor:pointer;font-weight:700';sum.textContent=c.title+' · '+c.group;row.append(sum);
   const content=document.createElement('div');content.style.cssText='display:grid;gap:9px;margin-top:10px';
   function control(label,type,field){const wrap=document.createElement('label');wrap.style.cssText='display:grid;gap:5px';const title=document.createElement('span');title.textContent=label;const input=document.createElement(type==='textarea'?'textarea':'input');if(type!=='textarea')input.type=type;input.style.cssText='padding:9px;border-radius:6px;max-width:100%;box-sizing:border-box;background:#f6f0e2;color:#172b25;border:1px solid #82918b';input.dataset.field=field;if(type==='checkbox')input.checked=c[field];else input.value=c[field];if(type==='number'){input.min=0;input.max=20;input.step=0.5;}if(type==='textarea')input.rows=3;input.addEventListener('change',()=>{const next=copy(catalog);next.contexts[i][field]=type==='checkbox'?input.checked:type==='number'?Number(input.value):input.value;try{api.install(next);renderPreview();}catch(e){alert(e.message);api.mount(host);}});wrap.append(title,input);content.append(wrap);}
   control('Attivo','checkbox','enabled');control('Peso di estrazione','number','weight');control('Frammento narrativo','textarea','text');
   const kinds=[['spiriti','Spiriti'],['divinita','Divinità'],['sacro','Sacralità naturale'],['simbolico','Interpretazione simbolica']];
   const heading=document.createElement('h3');heading.textContent='Varianti narrative delle quattro scelte';content.append(heading);
   const hint=document.createElement('p');hint.textContent='Modifica solo titolo e descrizione. Identificatore, condizioni ed effetti restano quelli dell’evento. Lascia vuoto per usare il testo generale.';content.append(hint);
   kinds.forEach(([kind,name],choiceIndex)=>{
    const eventChoice=event?.choices?.[choiceIndex];const group=document.createElement('div');group.style.cssText='border:1px solid #82918b;border-radius:8px;padding:10px;display:grid;gap:7px';
    const subtitle=document.createElement('strong');subtitle.textContent=name;group.append(subtitle);
    for(const [field,title] of [['label','Titolo della scelta'],['description','Descrizione della scelta']]){
     const wrap=document.createElement('label');wrap.textContent=title;wrap.style.cssText='display:grid;gap:5px';
     const input=document.createElement(field==='description'?'textarea':'input');if(field==='description')input.rows=2;
     input.placeholder=eventChoice?.[field]||'Testo generale';input.value=c.choiceTexts?.[kind]?.[field]||'';input.style.cssText='padding:9px;border-radius:6px;max-width:100%;box-sizing:border-box;background:#f6f0e2;color:#172b25;border:1px solid #82918b';
     input.addEventListener('change',()=>{const next=copy(catalog);const entry=next.contexts[i];entry.choiceTexts=entry.choiceTexts||{};
      const updated={...(entry.choiceTexts[kind]||{}),[field]:input.value};const fallback=eventChoice||{};
      entry.choiceTexts[kind]={label:updated.label||fallback.label||'',description:updated.description||fallback.description||''};
      if(!entry.choiceTexts[kind].label||!entry.choiceTexts[kind].description){delete entry.choiceTexts[kind];}
      try{api.install(next);renderPreview();}catch(e){alert(e.message);api.mount(host);}
     });wrap.append(input);group.append(wrap);
    }
    const bh=document.createElement('strong');bh.textContent='Credenza risultante · '+name;group.append(bh);
    for(const [field,title] of [['title','Titolo narrativo della credenza'],['description','Racconto della credenza nella schermata sociale']]){
     const wrap=document.createElement('label');wrap.textContent=title;wrap.style.cssText='display:grid;gap:5px';
     const input=document.createElement(field==='description'?'textarea':'input');if(field==='description')input.rows=3;
     input.value=c.beliefTexts?.[kind]?.[field]||'';input.style.cssText='padding:9px;border-radius:6px;max-width:100%;box-sizing:border-box;background:#f6f0e2;color:#172b25;border:1px solid #82918b';
     input.addEventListener('change',()=>{const next=copy(catalog);const entry=next.contexts[i];entry.beliefTexts=entry.beliefTexts||{};entry.beliefTexts[kind]={...(entry.beliefTexts[kind]||{}),[field]:input.value};try{api.install(next);renderPreview();}catch(e){alert(e.message);api.mount(host);}});
     wrap.append(input);group.append(wrap);
    }
    content.append(group);
   });row.append(content);list.append(row);
  });
 }};
 window.MioCivReligioniStudio=api;
})();
