
window.addEventListener('error',function(event){const box=document.getElementById('studioBoot');if(box){box.innerHTML='<h1>Atlante Studio non può essere avviato</h1><p>'+String(event.message||'Errore JavaScript sconosciuto')+'</p><p>Il file standalone non contiene alcuna interfaccia storica di riserva.</p>';box.classList.add('error');}});
