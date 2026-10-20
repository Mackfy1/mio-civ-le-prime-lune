#!/usr/bin/env python3
"""E2E reale: Atlante editor -> Blob esportato -> import UI Gioco -> tick/scelta/save/load.
Nessuna modifica ai dati o agli HTML del progetto: si iniettano sonde in copie effimere.
"""
import html
import json
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ATLAS = "MioCiv_Atlante_Catalogo_Canonico_CANDIDATO.html"
GAME = "MioCiv_Gioco_Catalogo_Canonico_CANDIDATO.html"
TEST_ID = "evento-atlante-1"
FIRST_TITLE = "La scelta del focolare"
REV_TITLE = "La scelta del focolare - revisione"

ATLAS_HELPERS = r"""
const $ = id => document.getElementById(id);
const ed = () => $('catalog44Editor');
function assert(v, message) { if (!v) throw Error(message); }
function labeled(name, index = 0) {
  const labels = [...ed().querySelectorAll('label')]
    .filter(el => el.firstChild && el.firstChild.textContent.trim() === name);
  assert(labels[index], 'Campo mancante: ' + name + ' #' + index);
  const input = labels[index].querySelector('input,textarea,select');
  assert(input, 'Input mancante: ' + name);
  return input;
}
function update(name, value, index = 0) {
  const input = labeled(name, index);
  input.value = String(value);
  input.dispatchEvent(new Event('change', {bubbles:true}));
  assert(!$('catalog44Message').textContent.startsWith('Modifica rifiutata'),
    'Editor ha rifiutato ' + name + ': ' + $('catalog44Message').textContent);
}
function press(name, index = 0) {
  const buttons = [...ed().querySelectorAll('button')]
    .filter(el => el.textContent.trim() === name);
  assert(buttons[index], 'Pulsante mancante: ' + name + ' #' + index);
  buttons[index].click();
  assert(!$('catalog44Message').textContent.startsWith('Modifica rifiutata'),
    'Editor ha rifiutato ' + name + ': ' + $('catalog44Message').textContent);
}
async function exportCatalog() {
  const previous = URL.createObjectURL;
  let captured = null;
  URL.createObjectURL = function (blob) {
    captured = blob;
    return previous.call(URL, blob);
  };
  try { $('catalog44Export').click(); }
  finally { URL.createObjectURL = previous; }
  assert(captured && typeof captured.text === 'function', 'Download JSON non generato');
  const raw = JSON.parse(await captured.text());
  assert(raw.schema === 'miociv-unified-events/3.5', 'Schema sbagliato nell export');
  return raw;
}
function result(obj) {
  const pre = document.createElement('pre');
  pre.id = 'miociv-e2e-result';
  pre.textContent = JSON.stringify(obj);
  document.body.append(pre);
}
"""

ATLAS_CREATE = ATLAS_HELPERS + r"""
(async () => {
 try {
  assert($('catalog44Add') && $('catalog44Export'), 'Editor unico assente');
  $('catalog44NewType').value = 'decision';
  $('catalog44Add').click();
  let saved = JSON.parse(localStorage.getItem('miociv-atlante-catalogo-v529') || 'null');
  assert(saved && saved.events.some(e => e.id === 'evento-atlante-1'), 'Nuovo evento non salvato');
  update('Titolo', 'La scelta del focolare');
  update('Narrazione', 'All alba, il popolo decide se custodire le provviste comuni.');
  update('Soglia', 2);
  press('＋ Condizione');
  update('Tipo', 'population.gte', 1);
  update('Etichetta', 'Custodire le scorte');
  update('Descrizione', 'La comunità protegge il cibo e rafforza il morale.');
  press('＋ Risorsa');
  press('＋ Morale');
  press('＋ Scelta');
  update('Etichetta', 'Rinunciare per oggi', 1);
  update('Descrizione', 'Il popolo conserva la situazione attuale.', 1);
  const catalog = await exportCatalog();
  const event = catalog.events.find(e => e.id === 'evento-atlante-1');
  assert(event && event.delivery === 'decision', 'Evento di prova assente');
  assert(event.title === 'La scelta del focolare', 'Titolo perso');
  assert(event.conditions.length === 2 && event.conditions[0].value === 2 &&
     event.conditions[1].op === 'population.gte', 'Condizioni non esportate');
  assert(event.choices.length === 2 && event.choices[0].actions.some(a => a.op === 'stock.food.delta') &&
     event.choices[0].actions.some(a => a.op === 'morale.delta'), 'Conseguenze non esportate');
  assert(JSON.parse(localStorage.getItem('miociv-atlante-catalogo-v529')).events
     .some(e => e.id === 'evento-atlante-1'), 'Persistenza Atlante fallita');
  result({ok:true, catalog, checks:{created:true, edited:true, saved:true, exported:true}});
 } catch(error) { result({ok:false, error:String(error.stack || error)}); }
})();
"""

ATLAS_REEDIT = ATLAS_HELPERS + r"""
(async () => {
 try {
  const source = __PACK_FIRST__;
  const input = $('catalog44File');
  const file = new File([JSON.stringify(source)], 'precedente.json', {type:'application/json'});
  Object.defineProperty(input, 'files', {configurable:true,value:[file]});
  await input.onchange({target:input});
  assert($('catalog44Message').textContent.includes('Modifica validata'),
      'Reimport Atlante fallito: '+$('catalog44Message').textContent);
  const choice = [...$('catalog44List').querySelectorAll('button')]
      .find(el => el.title === 'evento-atlante-1');
  assert(choice, 'Evento non trovato dopo reimport nel catalogo');
  choice.click();
  update('Titolo', 'La scelta del focolare - revisione');
  const catalog = await exportCatalog();
  const e = catalog.events.find(e=>e.id==='evento-atlante-1');
  assert(e && e.title === 'La scelta del focolare - revisione', 'Titolo revisionato non esportato');
  assert(e.choices[0].actions.length === 2, 'Effetti persi durante la revisione');
  result({ok:true, catalog, checks:{reimported:true, revised:true, reexported:true}});
 } catch(error) { result({ok:false,error:String(error.stack || error)}); }
})();
"""

GAME_RUN = r"""
(async () => {
 const report = {};
 function verify(label, value) {
   if (!value) throw Error('FAIL ' + label);
   report[label] = true;
 }
 const first = __PACK_FIRST__, revised = __PACK_REV__;
 const id = 'evento-atlante-1';
 const key = 'miociv-v162-unified-pilot-local';
 async function importWithUI(pack) {
   const field = document.getElementById('unifiedCatalogFile44');
   verify('import_file_input_present', !!field && typeof field.onchange === 'function');
   const file = new File([JSON.stringify(pack)], 'MioCiv_Eventi_Unificati.json',
     {type:'application/json'});
   Object.defineProperty(field, 'files', {configurable:true,value:[file]});
   await field.onchange({target:field});
 }
 try {
   window.confirm = () => true;
   verify('starting_state', !!S && S.day === 1 && !S.pending);
   const nativeStart = JSON.stringify(S.unifiedCatalog.events.find(e=>e.id==='memoria-scorte'));
   await importWithUI(first);
   let event = S.unifiedCatalog.events.find(e=>e.id===id);
   verify('catalog_file_imported', event && event.title==='La scelta del focolare');
   verify('import_suspends_events', S.eventLab.enabled === false);
   verify('native_preserved', JSON.stringify(S.unifiedCatalog.events.find(e=>e.id==='memoria-scorte')) === nativeStart);
   verify('not_activated_while_disabled', EventLab.evaluateNow()===false && !S.pending);
   const toggle = document.getElementById('toggleEventLab');
   verify('activation_button_exists', !!toggle);
   toggle.click();
   verify('events_enabled', S.eventLab.enabled===true);
   // Come un giocatore reale: chiudere Gestisci eventi prima di avanzare l'alba.
   if (ui.modal && !S.pending) closeModal();
   verify('conditions_not_yet_met', EventLab.evaluateNow()===false && !S.pending);
   tick();
   verify('activation_through_real_tick', S.day===2 && S.pending?.kind==='registry-lab' && S.pending.eventId===id);
   const presented = pendingEventData();
   verify('choice_presented', presented?.title==='La scelta del focolare' && presented.choices.length===2);
   const beforeFood=S.regions.r1.food, beforeMorale=S.morale;
   modalEvent();
   const firstButton = document.querySelector('[data-choice="0"]');
   verify('choice_button_in_game', !!firstButton && firstButton.textContent.includes('Custodire le scorte'));
   firstButton.click();
   verify('decision_resolved', !S.pending);
   verify('resource_applied', S.regions.r1.food===beforeFood+5);
   verify('morale_applied', S.morale===Math.min(100,beforeMorale+1));
   let ledger=S.eventLab.ledger[id];
   verify('one_record_only', ledger?.status==='done' && ledger.history?.length===1);
   const snapshot=JSON.stringify(S.eventLab.ledger[id]);
   const postFood=S.regions.r1.food, postMorale=S.morale;
   verify('duplicate_commit_rejected', EventLab.commit({eventId:id,ledgerId:id,occurrenceKey:ledger.key},0,['','',event.choices[0].id]).ok===false);
   verify('no_double_effect', S.regions.r1.food===postFood && S.morale===postMorale && JSON.stringify(S.eventLab.ledger[id])===snapshot);
   verify('saved_on_disk', !!JSON.parse(localStorage.getItem(key)).eventLab.ledger[id]);
   S=load();
   verify('restored_after_load', S.regions.r1.food===postFood && S.morale===postMorale && S.eventLab.ledger[id]?.history?.length===1);
   await importWithUI(revised);
   event=S.unifiedCatalog.events.find(e=>e.id===id);
   verify('reimport_updated_title', event?.title==='La scelta del focolare - revisione');
   verify('ledger_preserved_after_reimport', S.eventLab.ledger[id]?.history?.length===1 &&
       S.regions.r1.food===postFood && S.morale===postMorale);
   verify('reimport_disables_events', S.eventLab.enabled===false);
   const previous=JSON.stringify(S.unifiedCatalog);
   const corrupt=JSON.parse(JSON.stringify(revised));
   corrupt.events.find(e=>e.id===id).choices[0].actions[0].op='invalid.operation';
   await importWithUI(corrupt);
   verify('invalid_catalog_rejected', JSON.stringify(S.unifiedCatalog)===previous);
   verify('re_enable', EventLab.enable()===true);
   S.day=3;
   verify('once_never_duplicated', EventLab.evaluateNow()===false && !S.pending &&
       S.eventLab.ledger[id]?.history?.length===1);
   S=load();
   verify('reimport_persists_after_load', S.unifiedCatalog.events.find(e=>e.id===id)?.title===
       'La scelta del focolare - revisione' && S.eventLab.ledger[id]?.history?.length===1);
   result({ok:true,checks:report});
 } catch(error) { result({ok:false,checks:report,error:String(error.stack||error)}); }
 function result(obj) {
   const pre=document.createElement('pre');
   pre.id='miociv-e2e-result';
   pre.textContent=JSON.stringify(obj);
   document.body.append(pre);
 }
})();
"""

def launch(chrome, filename, injected_js):
    original = (ROOT / "dist" / filename).read_text(encoding="utf-8")
    end = original.lower().rfind("</body>")
    if end < 0:
        raise RuntimeError("HTML privo di </body>: " + filename)
    with tempfile.TemporaryDirectory(prefix="miociv-e2e-") as folder:
        path = Path(folder) / filename
        path.write_text(original[:end] + "<script>(function(){\n" + injected_js + "\n})();</script>" +
                        original[end:], encoding="utf-8")
        args = [chrome, "--headless=new", "--no-sandbox", "--disable-gpu",
                "--disable-dev-shm-usage", "--disable-background-networking",
                "--no-first-run", "--no-default-browser-check",
                "--virtual-time-budget=10000", "--dump-dom", path.as_uri()]
        run = subprocess.run(args, text=True, capture_output=True, timeout=90)
        if run.returncode:
            raise RuntimeError("Chromium exit " + str(run.returncode) + ": " + run.stderr[-2000:])
        matches = re.findall(r'<pre id="miociv-e2e-result">([\s\S]*?)</pre>', run.stdout)
        if not matches:
            raise RuntimeError("Sonda non eseguita: " + filename + "; stderr=" + run.stderr[-1500:])
        data = json.loads(html.unescape(matches[-1]))
        if not data.get("ok"):
            raise RuntimeError("FAIL " + filename + ": " + data.get("error", "sconosciuto") +
                               " | checks: " + str(data.get("checks", {})))
        for name, value in data.get("checks", {}).items():
            if value is not True:
                raise AssertionError("FAIL " + filename + " " + name)
            print("PASS E2E " + filename.split("_")[1] + " " + name, flush=True)
        return data

def main():
    chrome = shutil.which("google-chrome") or shutil.which("chromium") or shutil.which("chromium-browser")
    if not chrome:
        raise RuntimeError("Chromium indispensabile per questa prova; skip non consentito")
    first = launch(chrome, ATLAS, ATLAS_CREATE)["catalog"]
    second_script = ATLAS_REEDIT.replace("__PACK_FIRST__", json.dumps(first, ensure_ascii=True))
    revised = launch(chrome, ATLAS, second_script)["catalog"]
    game_script = GAME_RUN.replace("__PACK_FIRST__", json.dumps(first, ensure_ascii=True))
    game_script = game_script.replace("__PACK_REV__", json.dumps(revised, ensure_ascii=True))
    launch(chrome, GAME, game_script)
    print("PASS END-TO-END: Atlante -> JSON -> Gioco -> condizioni -> scelta -> effetti -> save/load -> revisione/reimport", flush=True)

if __name__ == "__main__":
    try:
        main()
    except (RuntimeError, AssertionError, subprocess.TimeoutExpired) as e:
        print("FAIL END-TO-END: " + str(e), file=sys.stderr, flush=True)
        sys.exit(1)
