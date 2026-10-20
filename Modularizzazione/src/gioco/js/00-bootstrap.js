
/* MIO CIV — PROTOTIPO DI INTERFACCIA v0.31 · FAUNA, PREDATORI E DISPERSIONE
 * Motore regionale collegato al modello Excel; gli altri sottosistemi restano prototipali.
 * Nessuna dipendenza esterna; i dati dimostrativi rimangono nel browser.
 */
'use strict';
const $=id=>document.getElementById(id);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
const fmt=(n,d=0)=>Number(n||0).toLocaleString('it-IT',{maximumFractionDigits:d,minimumFractionDigits:d});
const regionNarrativeSizeFromArea=km2=>{km2=Number(km2)||0;return km2<250?'minuscolo':km2<600?'piccolo':km2<1400?'di media estensione':km2<=2500?'vasto':'immenso';};
const seasonNames=['Stagione dei germogli','Stagione del sole alto','Stagione del raccolto','Stagione dei lunghi freddi'];
const seasons=['Primavera','Estate','Autunno','Inverno'];
/* Motore regionale trasferito dal foglio Regioni di Simulatore Mio Civ.xlsm. */
