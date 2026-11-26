#!/usr/bin/env python3
"""Chromium su HTML candidato. Le scorte della prova positiva sono una fixture esplicita."""
import argparse
from collections import Counter
from contextlib import contextmanager
import functools
import json
import re
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from playwright.sync_api import sync_playwright
from browser_operation_wait import OPERATION_WAIT_JS

ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / json.loads((ROOT / 'manifest.json').read_text())['output']
SOURCE = ROOT / 'src/gioco/runtime/196-mio_civ_save_before_restore.jsfrag'
EVENT = 'cucitura-pelli-primo-tentativo'

parser = argparse.ArgumentParser()
parser.add_argument('--matrix', type=Path, help='Scrive la matrice Markdown verificata')
args = parser.parse_args()


def reload_candidate(page):
    url=page.url
    viewport=page.viewport_size
    context=page.context
    page.close()
    restored=context.new_page()
    if viewport:
        restored.set_viewport_size(viewport)
    restored.on('pageerror',lambda error:errors.append(str(error)))
    restored.on('dialog',lambda dialog:dialog.accept())
    restored.bring_to_front()
    restored.goto(url,wait_until='commit')
    try:
        restored.wait_for_function("() => window.MioCivShell?.status().gameReady && window.MioCivShell?.status().editorReady && !window.MioCivOperations.status().busy",polling=100)
    except Exception:
        print('RIAPERTURA FALLITA',errors,restored.evaluate("() => ({url:location.href,ready:document.readyState,bytes:document.documentElement.outerHTML.length,shell:window.MioCivShell?.status()})"),flush=True)
        raise
    return restored


def coverage_matrix(events):
    audit = ROOT.parent / 'Documentazione/Candidati/AUDIT_REQUISITI_91_EVENTI_2026-11-04.md'
    families = dict((event_id, family) for family, event_id in re.findall(
        r'^\| \d+ \| (.*?) \| `([^`]+)`', audit.read_text(encoding='utf8'), re.M))
    # Il documento storico certifica i primi 91 eventi: preservarlo come baseline
    # e richiedere esplicitamente i quattro eventi canonici introdotti da RICERCA-02.
    added = {
        'salatura-osservazione', 'salatura-primo-tentativo',
        'salatura-alimenti-esito', 'sale-sapore-nuovo',
        'prime-abitazioni-rami','prime-abitazioni-copertura','prime-abitazioni-sostegni','prime-abitazioni-imitare',
    }
    ids = [e['id'] for e in events]
    assert len(ids) == len(set(ids)) == 99, 'Catalogo canonico: attesi 99 ID univoci'
    assert set(ids) == set(families) | added and not set(families) & added, (
        'Catalogo canonico: evento storico rimosso o nuovo evento non censito',
        sorted(set(ids) - set(families) - added), sorted(set(families) - set(ids)))
    assert len(families) == 91, 'Inventario storico modificato: aggiornare la baseline separatamente'
    historical = [e for e in events if e['id'] in families]
    # Baseline 04/11: 176 condizioni. RICERCA-02 modifica cinque eventi
    # storici (+6 netti) e introduce quattro eventi (+15).
    expected_counts = {
        "governo-fondazione": 3,
        "governo-riconoscimento": 2,
        "primo-patto": 3,
        "uno-molti": 3,
        "confini-gruppo": 3,
        "via-forza": 2,
        "peso-tradizione": 2,
        "origine-sacro": 2,
        "primo-rito": 2,
        "caccia-battute-infruttuose": 1,
        "prede-tornate": 1,
        "avvistamento-fauna": 1,
        "predatore-presso-campo": 1,
        "predatore-durante-caccia": 1,
        "predatore-durante-raccolta": 1,
        "spedizione-ostacolo-sentiero": 1,
        "spedizione-difficolta-acqua": 1,
        "spedizione-perdita-orientamento": 1,
        "spedizione-incontro-fauna": 1,
        "spedizione-isolamento": 1,
        "spedizione-richiede-attenzione": 1,
        "condizioni-avverse": 1,
        "tracce-nel-territorio": 1,
        "materiali-superficiali-osservati": 1,
        "resoconto-spedizione": 1,
        "campo-abbandonato": 1,
        "arrivi-ritorni-trasferimenti": 1,
        "la-fame-si-avvicina": 1,
        "razioni-ostacolate-riserve": 1,
        "rimedi-insufficienti-feriti": 1,
        "cambio-stagione": 1,
        "lunghi-freddi-si-avvicinano": 1,
        "spirito-comunita-fragile": 1,
        "provviste-aperte-viaggio": 1,
        "situazioni-correnti": 1,
        "tutorial-iniziale": 1,
        "vita-segue-il-suo-corso": 1,
        "cucitura-pelli-primo-tentativo": 10,
        "cucitura-pelli-esito": 2,
        "cucitura-pelli-consolidamento": 3,
        "prime-abitazioni-osservazione-ripari": 5,
        "prime-abitazioni-riparo-instabile": 6,
        "prime-abitazioni-giunture": 5,
        "prime-abitazioni-prove": 5,
        "ripari-durevoli-vento": 4,
        "ripari-durevoli-trasporto": 3,
        "ripari-durevoli-pioggia": 4,
        "ripari-durevoli-riuso": 3,
        "depositi-dedicati-osservazione": 11,
        "depositi-dedicati-secondo-tentativo": 2,
        "depositi-dedicati-terzo-tentativo": 5,
        "depositi-dedicati-consolidamento": 4,
        "semi-dimenticati": 2,
        "agri-germogli": 1,
        "agri-germinazione-osservata": 1,
        "agri-piante-contese": 2,
        "agri-acqua-terra": 1,
        "agri-scoperta-cure": 1,
        "agri-lavoro-ripetere": 1,
        "agri-sapere-coltivare": 1,
        "agri-tempo-mietitura": 1,
        "agri-mangiare-conservare": 2,
        "agri-pratica-consolidata": 1,
        "conservazione-alimenti-primo-tentativo": 4,
        "conservazione-alimenti-esito": 3,
        "conservazione-consolidamento-essiccazione": 3,
        "conservazione-consolidamento-affumicatura": 3,
        "conservazione-consolidamento-fermentazione": 3,
        "sale-tracce-acqua": 3,
        "sale-prove-acqua": 5,
        "sale-residuo-prove": 1,
        "sale-procedimento": 4,
        "sale-nuova-pratica": 1,
        "scoperta-essiccazione": 1,
        "scoperta-affumicatura": 1,
        "scoperta-salatura": 4,
        "scoperta-fermentazione": 1,
        "scoperta-semina-intenzionale": 1,
        "scoperta-coltivazione-semplice": 1,
        "scoperta-cucitura-pelli": 1,
        "scoperta-prime-abitazioni": 1,
        "scoperta-ripari-durevoli": 1,
        "scoperta-costruzione-terra-cruda": 1,
        "scoperta-mattoni-crudi-standardizzati": 1,
        "scoperta-muratura-pietra": 1,
        "scoperta-progettazione-edilizia": 1,
        "scoperta-depositi-dedicati": 1,
        "scoperta-forni": 1,
        "scoperta-carbone-vegetale": 1,
        "scoperta-ceramica": 1,
        "scoperta-metallurgia-rame": 1,
        "salatura-osservazione": 6,
        "salatura-primo-tentativo": 5,
        "salatura-alimenti-esito": 3,
        "sale-sapore-nuovo": 1,
    }
    actual_counts = {e['id']: len(e['requirements']) for e in events}
    differences = {key: (expected_counts[key], actual_counts.get(key))
                   for key in expected_counts if actual_counts.get(key) != expected_counts[key]}
    assert not differences, ('Condizioni per evento (attese, effettive)', differences)
    expected_revised_conditions = {
        "sale-tracce-acqua": [{"op":"state.check","param":"civ.sale_source_known","compare":"eq","target":"global","value":True,"context":""},{"op":"state.check","param":"civ.sale_familiarity_ready","compare":"eq","target":"global","value":True,"context":""},{"op":"state.check","param":"civ.sale_technique_known","compare":"eq","target":"global","value":False,"context":""}],
        "sale-prove-acqua": [{"op":"state.check","param":"civ.sale_source_known","compare":"eq","target":"global","value":True,"context":""},{"op":"state.check","param":"civ.evento_completato","compare":"eq","target":"global","value":True,"context":"sale-tracce-acqua"},{"op":"state.check","param":"civ.sale_technique_known","compare":"eq","target":"global","value":False,"context":""},{"op":"state.check","param":"civ.sale_trial_active","compare":"eq","target":"global","value":False,"context":""},{"op":"state.check","param":"civ.sale_review_pending","compare":"eq","target":"global","value":False,"context":""}],
        "sale-residuo-prove": [{"op":"state.check","param":"civ.sale_review_pending","compare":"eq","target":"global","value":True,"context":""}],
        "sale-procedimento": [{"op":"state.check","param":"civ.sale_repeated","compare":"eq","target":"global","value":True,"context":""},{"op":"state.check","param":"civ.sale_trial_active","compare":"eq","target":"global","value":False,"context":""},{"op":"state.check","param":"civ.sale_review_pending","compare":"eq","target":"global","value":False,"context":""},{"op":"state.check","param":"civ.sale_technique_known","compare":"eq","target":"global","value":False,"context":""}],
        "scoperta-salatura": [{"op":"state.check","param":"regione.evidenza_tecnologica","compare":"gte","target":"main","value":1,"context":"salatura-alimenti|salatura-confirmed"},{"op":"state.check","param":"civ.tecnologia_conosciuta","compare":"eq","target":"global","value":False,"context":"salatura"},{"op":"state.check","param":"regione.tentativo_tecnologico_attivo","compare":"eq","target":"main","value":False,"context":"salatura-alimenti"},{"op":"state.check","param":"regione.tentativo_tecnologico_da_raccontare","compare":"eq","target":"main","value":False,"context":"salatura-alimenti"}],
    }
    by_id = {e['id']: e for e in events}
    for event_id, expected in expected_revised_conditions.items():
        actual = [r['condition'] for r in by_id[event_id]['requirements']]
        # Confronta i campi canonici, senza dipendere da eventuali metadati
        # aggiunti dalla normalizzazione del catalogo a runtime.
        projected = [{key: row.get(key) for key in condition}
                     for row, condition in zip(actual, expected)]
        assert len(actual) == len(expected) and projected == expected, (
            'Condizioni RICERCA-02 divergenti', event_id, expected, actual)
    additional = [e for e in events if e['id'] in added]
    for group, expected, label in ((historical, 187, 'storici aggiornati'),
                                   (additional, 19, 'nuovi'),
                                   (events, 206, 'totali')):
        actual = sum(len(e['requirements']) for e in group)
        assert actual == expected, ('Condizioni '+label, expected, actual)
    families.update({key: ('Prime abitazioni' if key.startswith('prime-abitazioni-') else 'Salatura degli alimenti') for key in added})
    activation_tests = {
        'governo-fondazione':'Popup in predisposto, escluso in naturale all’alba 1',
        'depositi-dedicati-osservazione':'Popup con pratica e scorte, rifiuti indipendenti',
        'cucitura-pelli-primo-tentativo':'Guardia iniziale negativa, popup e ledger con tiro controllato',
        'conservazione-alimenti-primo-tentativo':'Popup, scelta e ricarica con catalogo completo; anche popup naturale',
        'conservazione-alimenti-esito':'Due popup di esame con scelte e ricarica; catalogo completo',
        'conservazione-consolidamento-fermentazione':'Respinto con una prova; popup, scelta e scoperta con due prove esaminate',
        'scoperta-fermentazione':'Annuncio e presa visione dopo scoperta reale; ledger, persistenza, niente effetti duplicati',
        'agri-germinazione-osservata':'Popup con semina autorizzata e semi identificati',
        'sale-tracce-acqua':'Popup con fixture di un campo presso la fonte canonica',
        'predatore-presso-campo':'Esclusione dal dispatcher mirato verificata',
        'prime-abitazioni-giunture':'Dispatcher 8% favorevole e sfavorevole, scelta e reload con 99 eventi',
    }
    batch_families=('Conservazione degli alimenti','Cucitura delle pelli','Depositi')
    for event_id,family in families.items():
        if family in batch_families:
            activation_tests[event_id]='Catena canonica con 99 eventi: popup, scelta, effetti e ricarica'
    agriculture_e2e={event_id for event_id,family in families.items() if family=='Agricoltura'}
    for event_id,family in families.items():
        if family=='Sale':
            activation_tests[event_id]='Catena salina canonica con due prove, decisioni e ricarica'
        elif event_id in agriculture_e2e:
            activation_tests[event_id]='Catena agricola canonica: scelte o prese visione, tre cicli, ledger e ricarica'
    discovery_e2e={'scoperta-'+technology for technology in (
        'fermentazione','essiccazione','affumicatura','cucitura-pelli','depositi-dedicati',
        'prime-abitazioni','ripari-durevoli','semina-intenzionale','coltivazione-semplice')}
    for event_id in discovery_e2e:
        activation_tests[event_id]='Conoscenza acquisita dal motore, popup, presa visione, ledger e ricarica'
    runtime = {p.name: p.read_text(encoding='utf8') for p in SOURCE.parent.glob('*.jsfrag')}
    rows = []
    technology_rows = []
    paths = {
        'Cucitura delle pelli':'SewingProbabilityEngine e TechnologyAttemptEngine',
        'Prime abitazioni':'TechnologyEngine.progressive, EquipmentEngine ed EventSchedule59',
        'Ripari durevoli':'EquipmentEngine ed EventSchedule59',
        'Depositi':'StoragePressureHistory e TechnologyAttemptEngine',
        'Agricoltura':'BotanicalKnowledge, TerritorialCrops e AgriculturalIntervention',
        'Conservazione degli alimenti':'FoodLotEngine e TechnologyAttemptEngine',
        'Sale':'SalineDepositEngine e SaltEvaporationEngine',
        'Salatura degli alimenti':'TechnologyAttemptEngine e FoodLotEngine',
        'Scoperte tecnologiche':'TechnologyEngine e presa visione EventLab',
    }
    counts = Counter()
    for event in events:
        requirements = event['requirements']
        def label(r):
            c = r['condition']
            context = f" [{c['context']}]" if c.get('context') else ''
            return f"{c.get('param', c['op'])}{context} {c.get('compare', '')} {json.dumps(c.get('value'), ensure_ascii=False)}"
        ready = [label(r) for r in requirements if r['pass']]
        preparable = [label(r)+f" ({r['adapter'] or 'configuratore'})" for r in requirements
                      if not r['pass'] and (r['adapter'] or r['manual'])]
        missing = [label(r) for r in requirements if not (r['pass'] or r['adapter'] or r['manual'])]
        dependencies = [r['condition']['context'] for r in requirements
                        if r['condition'].get('param') == 'civ.evento_completato']
        guards = event['guards'][:]
        if any(r['adapter']=='dev-shelter-replay' for r in requirements):
            guards.append('scorte e capacità lavorativa per il replay')
            activation_tests[event['id']]='Due esiti scheduler; popup, scelta, effetti, ledger, reload e tick verificati'
        if any(r['adapter']=='dev-crop-replay' for r in requirements):
            guards.append('semi, botanica, autorizzazione e ambiente adatti')
        if any(r['adapter']=='dev-saline-observation' for r in requirements):
            guards.append('campo abitato presso una salamoia già prevista e ricognizione sufficiente')
        signal = event['signal']
        producers = ', '.join(name.split('-',1)[-1].split('.')[0] for name, code in runtime.items()
                              if signal and re.search(r"['\"]"+re.escape(signal)+r"['\"]", code))
        signal_label = (signal+' · riferimenti: '+(producers or 'registro nativo')) if signal else None
        if event['signal']:
            status = 'Dipendente da segnale nativo'
        elif not event['supported']:
            status = 'Non supportato'
        elif not missing and not [g for g in guards if g != 'contratto istituzionale canonico']:
            status = 'Preparabile completamente'
        elif preparable:
            status = 'Preparabile parzialmente'
        else:
            status = 'Dipendente da progressione naturale'
        counts[status] += 1
        cells = [f"`{event['id']}` — {event['title']}", event['type'], families[event['id']], str(len(requirements)),
                 '; '.join(ready), '; '.join(preparable), '; '.join(missing),
                 '; '.join(guards), ', '.join(dependencies), signal_label, activation_tests.get(event['id']), status]
        rows.append('| '+' | '.join(str(value or '—').replace('|', '\\|') for value in cells)+' |')
        family = families[event['id']]
        if family in paths:
            tested = activation_tests.get(event['id'])
            full = (family in (*batch_families,'Prime abitazioni','Ripari durevoli','Sale') or event['id'] in agriculture_e2e|discovery_e2e) and not any(r['condition'].get('param')=='civ.ricerca_informazione' for r in requirements)
            proof = 'Sì' if full else '—'
            if family=='Scoperte tecnologiche' and not full:
                if event['id']=='scoperta-salatura':
                    missing.append('Percorso canonico di acquisizione presente; non certificato end-to-end da questa matrice')
                else:
                    missing.append('Acquisizione non certificata end-to-end da questa matrice')
            technology_cells = [event['id'], paths[family], status, tested or '—',
                                proof, proof, proof, proof,
                                '; '.join(missing+guards) or '—']
            technology_rows.append('| '+' | '.join(value.replace('|','\\|') for value in technology_cells)+' |')
    assert len(technology_rows)==62, ('Eventi tecnologici', 62, len(technology_rows))
    certified = sum('| Sì | Sì | Sì | Sì |' in row for row in technology_rows)
    assert certified==45, ('Eventi certificati', 45, certified)
    assert counts['Dipendente da segnale nativo'] == 27, ('Segnali nativi', 27, counts)
    assert sum(counts.values()) == 99, ('Eventi classificati', 99, counts)
    if args.matrix:
        header = [
            '# Copertura preparatore DEV — Catalogo canonico da 99 eventi',
            '',
            'Verifica automatica sul catalogo canonico da 99 eventi all’alba 1, con le scorte iniziali del seed MC-MW186KXB-1WDD5. I 91 ID storici sono confrontati con l’audit del 4 novembre; RICERCA-02 e RICERCA-03 conservano i 95 eventi precedenti e aggiungono quattro cronache: 206 condizioni complessive.',
            'La colonna «Predisponibili» indica l’esistenza di un adattatore o suggerimento verificabile. I riferimenti dei segnali sono una ricognizione statica, non una certificazione del produttore. Il successo dipende dai parametri e dalle guardie. Una cella di collaudo vuota indica che il popup non è stato verificato.',
            '',
            *[f'- {status} — {count}' for status, count in sorted(counts.items())],
            '',
            '| Evento | Tipo | Famiglia | N. | Già soddisfatti | Predisponibili | Senza adattatore | Guardie | Eventi precedenti | Segnale | Collaudo di attivazione | Stato |',
            '|'+(' --- |'*12),
        ]
        detailed = ['', '## Verifica dei 62 eventi tecnologici', '',
            '«Sì» indica un controllo eseguito per il singolo evento. «—» indica una verifica non certificata in questa matrice. La predisposizione iniziale è distinta dal collaudo su una catena autentica.',
            '',
            '| ID | Motori del percorso | Predisposizione | Catena e attivazione osservata | Popup | Scelta | Effetti | Ledger e ricarica | Requisiti residui o guardie |',
            '|'+(' --- |'*9)]
        args.matrix.write_bytes(('\n'.join(header+rows+detailed+technology_rows)+'\n').encode('utf8'))
    print('PASS matrice 99 eventi (91 storici + 4 salatura + 4 ricerca progressiva), 206 condizioni', dict(counts))


@contextmanager
def serve_candidate():
    handler = functools.partial(SimpleHTTPRequestHandler, directory=OUTPUT.parent)
    with ThreadingHTTPServer(('127.0.0.1', 0), handler) as server:
        thread = threading.Thread(target=server.serve_forever)
        thread.start()
        try:
            yield server
        finally:
            server.shutdown()
            thread.join()


with serve_candidate() as server, sync_playwright() as playwright:
    browser = playwright.chromium.launch()
    context = browser.new_context()
    context.add_init_script(OPERATION_WAIT_JS)
    candidate_bytes=OUTPUT.read_bytes()
    def route_candidate(route):
        url=route.request.url
        if url.startswith('http://127.0.0.1:') and url.split('?',1)[0].endswith('/'+OUTPUT.name):
            route.fulfill(status=200,content_type='text/html; charset=utf-8',body=candidate_bytes)
        elif url.startswith(('http://127.0.0.1:','file:')):
            route.continue_()
        else:
            route.abort()
    context.route("**/*", route_candidate)
    errors = []
    candidate_url = f'http://127.0.0.1:{server.server_port}/{OUTPUT.name}'

    def open_candidate():
        candidate = context.new_page()
        candidate.on('pageerror', lambda error: errors.append(str(error)))
        candidate.on('dialog', lambda dialog: dialog.accept())
        return candidate

    page = open_candidate()
    page.goto(candidate_url)
    page.wait_for_function("() => window.MioCivShell?.status().gameReady && window.MioCivShell?.status().editorReady && !window.MioCivOperations.status().busy")
    game = page.frame(name='gameFrame')
    assert game
    snapshot = game.evaluate("""() => {
        const live=S,catalog=S.unifiedCatalog;
        try{
            S=baseState('procedurale','MC-MW186KXB-1WDD5','auto',40);
            S.unifiedCatalog=catalog;
            const before=JSON.stringify(S);
            const events=MioCivEventTestV5.inspectScenarioCoverage();
            return {events,unchanged:JSON.stringify(S)===before};
        }finally{S=live;WorldGen.install(live.world);}
    }""")
    assert snapshot['unchanged']
    game.evaluate('MioCivEventTestV5.prepare('+json.dumps(EVENT)+",'prepare')")
    page.set_viewport_size({'width': 390, 'height': 780})
    mode=game.locator('#devScenarioMode')
    assert mode.is_visible() and mode.evaluate("e => e.getBoundingClientRect().right<=innerWidth")
    assert mode.evaluate("e => e.classList.contains('mc-dev-select')")
    mode.select_option('natural')
    assert game.evaluate("devScenarioMode==='natural'")
    mode.select_option('prepared')
    game.locator('#mcDevEventDiagnostics > summary').click()
    assert game.locator('#mcDevEventDiagnostics').evaluate('e => e.open')
    game.locator('#devEventSuggestion details').first.evaluate('e => e.open=true')
    assert game.locator('#devEventSuggestion [data-tone]').count()>0
    page.set_viewport_size({'width': 1280, 'height': 720})

    ui = game.evaluate("""async id => {
        await MioCivEventTestV5.prepareAsync(id,'prepare');
        document.getElementById('devSetupConfirmAgain').click();
        document.getElementById('devStartNew').click();
        document.getElementById('confirmNewWorld').click();await waitForMioCivOperation();
        return {day:S.day,report:S.devConfiguration.scenarioPreparation};
    }""", EVENT)
    assert ui['day'] == 30 and ui['report']['historicalFixture'], ui
    assert [row['id'] for row in ui['report']['applied']] == ['dev-opening-stocks','dev-work-history']
    assert ui['report']['attempt']['status'] == 'not-eligible'
    print('PASS configuratore standard, dotazione e storia; tiro iniziale non pronto')

    manual_ui = game.evaluate("""async id => {
        await MioCivEventTestV5.prepareAsync(id,'prepare');
        document.querySelector('[data-dev-stock="material"]').value='0';
        document.getElementById('devSetupConfirmAgain').click();
        document.getElementById('devStartNew').click();
        document.getElementById('confirmNewWorld').click();await waitForMioCivOperation();
        const report=S.devConfiguration.scenarioPreparation;
        return [S.day,S.regions.r1.material,report.applied.length,report.skipped[0].reason];
    }""", EVENT)
    assert manual_ui[:3] == [1,0,0] and 'manuali prioritari' in manual_ui[3], manual_ui

    helper = """id => {
        window.makeHistoryTest = async (mode, options={}) => {
            const catalog = S.unifiedCatalog;
            S = baseState(options.brine?'excel':'procedurale',options.seed??'MC-MW186KXB-1WDD5','auto',options.population??40);
            S.unifiedCatalog = structuredClone(catalog);
            S.devMode = true;
            S.demographySeason = DemographySeasonEngine.initial();
            S.devConfiguration = {synthetic:true,appliedTo:'new',eventTarget:{
                schema:'miociv-dev-event-target/1.0',id:options.id??id,origin:'atlas',
                mode:'initial-dispatch',status:'pending',preparationMode:mode,manualResources:options.manual||[]}};
            const region = S.regions.r1;
            if (!options.id && !options.empty) Object.assign(region,{animalMaterial:10,fibers:10});
            else if (options.food!==undefined) {
                FoodLotEngine.add(region,'gathering','freshPlants',options.food);
                FoodLotEngine.sync(region);
            }
            if(options.crop){
                const species=Object.keys(TerritorialCrops.species)[0];
                BotanicalKnowledge.learn(region.civ,species,'reproduction');
                TechnologyEngine.unlockExperiment('semina-intenzionale');
                FoodLotEngine.add(region,'developer','seedsGrains',2,'fresh',species);
                FoodLotEngine.sync(region);
            }
            if(options.brine){
                const coastal=S.regions.r6;
                if(coastal.ecology.deposits.sale?.kind!=='brine')throw Error('Salamoia canonica mancante');
                [region.pop,coastal.pop]=[coastal.pop,region.pop];
                [region.civ,coastal.civ]=[coastal.civ,region.civ];
                coastal.knowledge.materiali={level:1,progress:12,lastObserved:1,reliability:.5};
                // Fixture positiva: fonte r6 geografica reale gia' osservata.
                // Non inventa sale, non concede la tecnologia e non anticipa
                // le cinque albe, che spettano al motore di evaporazione.
                coastal.ecology.deposits.sale.scoperto=true;
                if(!SaltEvaporationEngine.source(coastal))throw Error('Fonte salmastra canonica non disponibile');
            }
            if (options.maxDay) S.unifiedCatalog.events.find(e=>e.id===id).conditions.push(
                {op:'state.check',param:'tempo.alba',target:'global',compare:'lte',value:options.maxDay,context:''});
            if (options.fibers!==undefined) region.fibers=options.fibers;
            if (options.stock!==undefined) region.wood=region.material=options.stock;
            if (options.noCraft) S.priorities.artigianato=0;
            if (options.noWood) region.wood=0;
            S.day = options.day??1;
            const before = {food:region.food,wood:region.wood,material:region.material,
                animalMaterial:region.animalMaterial??0,fibers:region.fibers,pop:region.pop};
            const target = await MioCivEventTestV5.attemptNewScenarioAsync();
            const r = S.regions.r1;
            const after = Object.fromEntries(Object.keys(before).map(key=>[key,r[key]??0]));
            return {target,report:S.devConfiguration.scenarioPreparation,day:S.day,before,after,
                population:populations(),ledger:S.eventLab.ledger,practice:r.normalizedPractice,
                ready:r.sewingProbability?.readyDay??null,pending:S.pending,
                environment:await await (await EnvironmentEngine.read(S.environment,'r1'))?.day,
                lotDays:r.foodLots.map(lot=>lot.createdDay),demographyDay:S.demographySeason.startDay};
        };
    }"""
    game.evaluate(helper, EVENT)

    natural = game.evaluate("makeHistoryTest('natural')")
    assert natural['day'] == 1 and not natural['report']['historicalFixture']
    assert not (natural.get('practice') or {}).get('recent')
    for options, reason in (({'population': 41}, 'Attrezzature'), ({'day': 2}, 'alba 1'),
                            ({'maxDay': 29}, 'requisito già soddisfatto')):
        rejected = game.evaluate("""async options => await makeHistoryTest('prepared',options)""", options)
        assert rejected['day'] == options.get('day', 1)
        assert not rejected['report']['historicalFixture']
        assert any(reason in row['reason'] for row in rejected['report']['skipped']), rejected
        assert not (rejected.get('practice') or {}).get('recent')
    # Ripristina il catalogo dopo la variante di calendario prima della prova canonica.
    page=reload_candidate(page)
    game = page.frame(name='gameFrame')
    assert game
    # Reinstallazione del solo helper JS dopo il reload.
    game.evaluate(helper, EVENT)
    prepared = game.evaluate("makeHistoryTest('prepared')")
    report = prepared['report']
    fixture = report['historicalFixture']
    assert fixture and fixture['source'] == 'synthetic', prepared
    assert len({(r['day'], r['key']) for r in fixture['rows']}) == len(fixture['rows']) == 90
    assert all(0 < r['work'] <= r['availableWork'] and 1 <= r['day'] <= 30 for r in fixture['rows'])
    assert prepared['day'] == prepared['target']['day'] == prepared['environment'] == prepared['demographyDay'] == 30
    assert set(prepared['lotDays']) == {30}
    assert prepared['before'] == prepared['after']
    assert prepared['population'] == natural['population'] == 40
    checks = [r for r in report['validation']['requirements'] if r['adapter'] == 'dev-work-history']
    assert len(checks) == 6 and all(r['pass'] and r['status'] == 'predisposto' for r in checks), checks
    assert prepared['target']['status'] == 'not-eligible' and not prepared['pending'] and prepared['ready'] is None
    assert EVENT not in prepared['ledger']
    assert report['validation']['guards'][0]['status'] == 'non_soddisfatto'
    assert game.evaluate("""(async()=>{return (await MioCivEventTestV5.attemptNewScenarioAsync());})()""") is None
    print('PASS cronologia canonica, soglie del bridge, guardia non pronta e nessuna seconda attivazione')
    print([(r['id'],r['context'],r['actual']) for r in checks])

    # Invoca il validatore privato senza esportarlo nel prodotto.
    code = SOURCE.read_text(encoding='utf8').split(' function replaySyntheticPractice', 1)[1].split(
        '\n function needsOpeningStocks', 1)[0]
    duplicate = game.evaluate("""({code,id}) => {
        const practiceRatios={crafting:.81};
        const replay=eval('(function replaySyntheticPractice'+code+')');
        const r=S.regions.r1,before=JSON.stringify(r.normalizedPractice);
        const rows=Array.from({length:30},()=>({day:30,key:'crafting',work:1,availableWork:2}));
        return !replay(r,{eventId:id,regionId:r.id,startDay:1,endDay:30,rows}) &&
            before===JSON.stringify(r.normalizedPractice);
    }""", {'code': code, 'id': EVENT})
    assert duplicate
    assert game.evaluate("""(async()=>{return (await saveAsync(true));})()""")
    page=reload_candidate(page)
    game = page.frame(name='gameFrame')
    assert game
    restored = game.evaluate("""async () => ({practice:S.regions.r1.normalizedPractice,
        fixture:S.devConfiguration.scenarioPreparation.historicalFixture,day:S.day,
        repeated:await MioCivEventTestV5.attemptNewScenarioAsync()})""")
    assert restored == {'practice': prepared['practice'], 'fixture': fixture, 'day': 30, 'repeated': None}
    tick = game.evaluate("""async () => {
        await tickAsync();
        return {day:S.day,weather:await await (await EnvironmentEngine.read(S.environment,'r1')).day,
            sewing:S.regions.r1.sewingProbability?.lastProcessedDay};
    }""")
    assert tick == {'day': 31, 'weather': 31, 'sewing': 31}, tick
    print('PASS righe duplicate, scenario naturale, rollback, salvataggio, ricarica e tick reale 31')

    game.evaluate(helper, EVENT)
    sewing = game.evaluate("""async id => {
        await makeHistoryTest('prepared');
        // Isola la decisione canonica, senza cambiare le sue condizioni o azioni.
        S.unifiedCatalog.events=S.unifiedCatalog.events.filter(e=>e.id===id);
        S.origin.seen=true;
        S.priorities.artigianato=1;
        const start=structuredClone(S),random=Math.random,chance=SewingProbabilityEngine.chance,ready=SewingProbabilityEngine.ready;
        async function run(seed){
            S=structuredClone(start);
            let calls=0,rollIndex=null,threshold=null,roll=null,lastDraw=null,observedReady=false;
            Math.random=()=>{
                seed=seed*16807%2147483647;
                const value=(seed-1)/2147483646;
                calls++;lastDraw=value;
                return value;
            };
            SewingProbabilityEngine.chance=function(r){
                const value=chance.call(this,r);
                if(rollIndex===null){threshold=value;rollIndex=calls;roll=lastDraw;}
                return value;
            };
            SewingProbabilityEngine.ready=function(r){const result=ready.call(this,r);observedReady ||= result;return result;};
            try{await tickAsync();}finally{Math.random=random;SewingProbabilityEngine.chance=chance;SewingProbabilityEngine.ready=ready;}
            return {rollIndex,threshold,roll,ready:observedReady,
                event:S.pending?.eventId??null,day:S.day,state:S.regions.r1.sewingProbability};
        }
        const negative=await run(123456);
        if(!negative.rollIndex||negative.ready)return {negative};
        const positive=await run(1);
        return {negative,positive};
    }""", EVENT)
    assert sewing['negative']['roll'] is not None, sewing
    assert sewing['negative']['roll'] >= sewing['negative']['threshold'] and not sewing['negative']['event'], sewing
    assert sewing['positive']['roll'] < sewing['positive']['threshold'] and sewing['positive']['ready'], sewing
    assert sewing['positive']['event'] == EVENT, sewing
    print('PASS tiro originale sfavorevole e favorevole, con PRNG controllato nel test', sewing)
    game.evaluate('modalEvent()')
    prior = game.evaluate("""async () => {
        const r=S.regions.r1;
        const button=[...document.querySelectorAll('[data-choice]')].find(b=>b.textContent.includes('Forare i bordi'));
        const prior=[r.animalMaterial,r.fibers];
        if(!button)throw Error('Scelta canonica assente dal popup');
        button.click();await waitForMioCivOperation();
        return prior;
    }""")
    resolved = game.evaluate("""async id => {
        const r=S.regions.r1,a=r.technologyAttempts['cucitura-pelli'].active;
        return {pending:!!S.pending,count:S.eventLab.ledger[id]?.count,method:a?.method,
            stock:[r.animalMaterial,r.fibers],day:S.day,saved:await saveAsync(true)};
    }""", EVENT)
    assert not resolved['pending'] and resolved['count'] == 1 and resolved['method'] == 'holes-strip' and resolved['saved'], resolved
    assert all(abs(before-after-cost)<1e-8 for before,after,cost in zip(prior,resolved['stock'],[1.5,.5])), resolved
    page=reload_candidate(page)
    game = page.frame(name='gameFrame')
    assert game
    assert game.evaluate("""async id => S.eventLab.ledger[id]?.count===1 &&
        S.regions.r1.technologyAttempts['cucitura-pelli'].active?.method==='holes-strip' &&
        !await MioCivEventTestV5.attemptNewScenarioAsync()""", EVENT)
    print('PASS scelta canonica, ledger unico e prova di cucitura attiva dopo ricarica')

    # Gli adattatori indipendenti procedono anche dopo un rollback.
    game.evaluate(helper, EVENT)
    for mode, food, no_wood, expected, day in [
        ('prepared', 1000, False, ['dev-work-history','storage-at-start'], 101),
        ('natural', 1000, False, [], 1),
        ('prepared', 0, False, ['dev-work-history'], 101),
        ('prepared', 1000, True, ['storage-at-start'], 1),
    ]:
        result = game.evaluate("""async ([mode,food,noWood]) => await makeHistoryTest(mode,
            {id:'depositi-dedicati-osservazione',food,noWood})""", [mode, food, no_wood])
        assert result['day'] == day, result
        assert [a['id'] for a in result['report']['applied']] == expected, result
        if result['report']['historicalFixture']:
            assert all(row['day'] > day-90 for row in result['practice']['recent'])
            assert result['practice']['days']['construction'] == 101
        if len(expected) == 2:
            assert result['target']['status'] == 'activated', result['target']
    print('PASS depositi e costruzione, finestra 90 albe e rollback indipendenti')

    government = game.evaluate("""async () => await makeHistoryTest('prepared',{id:'governo-fondazione'})""")
    assert government['day'] == 12 and government['target']['status'] == 'activated', government['target']
    assert government['environment'] == government['demographyDay'] == 12
    government = game.evaluate("""async () => await makeHistoryTest('natural',{id:'governo-fondazione'})""")
    assert government['day'] == 1 and government['target']['status'] == 'not-eligible'
    signal = game.evaluate("""async () => await makeHistoryTest('prepared',{id:'predatore-presso-campo'})""")
    assert signal['target']['status'] == 'unsupported' and 'motore di origine' in signal['target']['reason']
    assert not signal['report']['applied']
    print('PASS calendario sociale in due modalità e isolamento segnali nativi')

    schedule = game.evaluate("""() => {
        const event=S.unifiedCatalog.events.find(e=>e.id==='prime-abitazioni-osservazione-ripari');
        const rolls=Array.from({length:100},(_,i)=>EventSchedule59.assess(event,null,12,'PR91-'+i));
        return {allowed:rolls.find(r=>r.eligible),denied:rolls.find(r=>!r.eligible)};
    }""")
    assert schedule['allowed']['roll'] < 8 <= schedule['denied']['roll']
    assert 'Probabilità non superata' in schedule['denied']['reason']
    print('PASS schedulazione canonica 8%, estrazione distinta dalle condizioni')

    manual = game.evaluate("""(async()=>{return (await makeHistoryTest('prepared',{empty:true,manual:['material']}));})()""")
    assert manual['day'] == 1 and manual['before'] == manual['after'], manual
    assert any('manuali prioritari' in row['reason'] for row in manual['report']['skipped'])
    for locked in (False, True):
        aged = game.evaluate("""async locked => await makeHistoryTest('prepared',{
            id:'conservazione-alimenti-primo-tentativo',manual:locked?['food']:[]})""", locked)
        assert aged['day'] == (1 if locked else 6), aged
        assert aged['target']['status'] == ('not-eligible' if locked else 'activated'), aged
        if locked:
            assert aged['before']==aged['after']
        else:
            assert aged['report']['applied'][0]['days'] == 5
    # Risolve un popup canonico mantenendo tutti i 99 eventi.
    game.evaluate("""(async()=>{return (await makeHistoryTest('prepared',{id:'conservazione-alimenti-primo-tentativo'}));})()""")
    game.evaluate("""async () => {
        modalEvent();
        [...document.querySelectorAll('[data-choice]')].find(b=>b.textContent.includes('Chiudere il campione')).click();await waitForMioCivOperation();
        await saveAsync(true);
    }""")
    page=reload_candidate(page)
    game = page.frame(name='gameFrame')
    assert game
    assert game.evaluate("""S.unifiedCatalog.events.length===99 &&
        S.eventLab.ledger['conservazione-alimenti-primo-tentativo'].count===1 &&
        S.regions.r1.technologyAttempts['conservazione-alimenti'].active?.method==='sealed'""")
    game.evaluate(helper, EVENT)

    crop_id = 'agri-germinazione-osservata'
    no_crop = game.evaluate("""async id => await makeHistoryTest('prepared',{id})""", crop_id)
    crop = game.evaluate("""async id => await makeHistoryTest('prepared',{id,crop:true})""", crop_id)
    assert not no_crop['report']['applied']
    assert crop['target']['status'] == 'activated', crop
    assert crop['after']['food'] < crop['before']['food']
    assert game.evaluate("S.technologyProgress['semina-intenzionale'].progress===1")
    # Il preparatore rende soddisfatti i requisiti, NON aggira la chance
    # del 15% dell'evento. Anche un tiro sfavorevole è un esito corretto.
    for brine in (False, True):
        salt = game.evaluate("""async brine => await makeHistoryTest('prepared',{id:'sale-tracce-acqua',brine})""", brine)
        assert salt['day'] == (5 if brine else 1), salt
        if brine:
            assert salt['report']['validation']['eligible'] is True, salt
            assert salt['target']['status'] in ('activated','not-eligible'), salt
            if salt['target']['status'] == 'not-eligible':
                assert 'Probabilità non superata' in salt['target']['reason'], salt
        else:
            assert salt['report']['validation']['eligible'] is False, salt
            assert salt['target']['status'] == 'not-eligible', salt
        applied = [a for a in salt['report']['applied'] if a['id']=='dev-saline-observation']
        assert bool(applied) == brine, salt
        if brine:
            assert applied[0]['regionId'] == 'r6', salt
            assert applied[0]['processedDays'] == [1,2,3,4,5], salt
    print('PASS scorte manuali, deterioramento con ledger e reload, germinazione e salamoia esistente')

    shelter_ids = game.evaluate("""S.unifiedCatalog.events.filter(e=>
      (e.id.startsWith('prime-abitazioni-')||e.id.startsWith('ripari-durevoli-'))&&!e.conditions.some(c=>c.param==='civ.ricerca_informazione')).map(e=>e.id)""")
    assert len(shelter_ids)==8
    for shelter_id in shelter_ids:
        replay = game.evaluate("""async id => {
          const result=await makeHistoryTest('prepared',{id,stock:100});
          const r=S.regions.r1,c=r.civ;
          const history=structuredClone(c.technologyExperience);
          EquipmentEngine.recordExperience(r,c,{craft:{infrastructureWork:{ripari:100}},dismantling:{removed:10},
             shelterAfterWear:0,shelterWearToday:1});
          return {result,history,unchanged:JSON.stringify(history)===JSON.stringify(c.technologyExperience),
             shelter:c.infrastructure.ripari,recovery:c.shelterRecovery,
             known:TechnologyEngine.known('ripari-durevoli'),events:S.unifiedCatalog.events.length};
        }""", shelter_id)
        result = replay['result']
        assert result['report']['validation']['eligible'], (shelter_id,result['report']['skipped'],result['target']['reason'])
        assert replay['events']==99 and not replay['known'] and replay['unchanged']
        action = next(a for a in result['report']['applied'] if a['id']=='dev-shelter-replay')
        days = action['days']
        assert [row['day'] for row in days]==list(range(2,result['day']+1))
        history = replay['history']
        assert history['shelterOccupiedDays']==sum(row['capacity']>0 for row in days)
        for key, history_key in [('built','shelterBuilt'),('work','shelterWork'),('removed','shelterDismantled')]:
            assert abs(sum(row[key] for row in days)-history[history_key])<1e-8
        assert history['dismantleDays']==sum(row['removed']>0 for row in days)
        assert history['recoveryDays']==sum(row['woodRecovered']+row['materialRecovered']>0 for row in days)
        assert all(abs(row['commonWork']-row['removed']*.28)<1e-8 for row in days)
        for key in ('wood','material'):
            spent=sum(row[key+'Used'] for row in days)
            recovered=sum(row[key+'Recovered'] for row in days)
            assert abs(action['opening'][key]-spent+recovered-action['closing'][key])<1e-8
            assert recovered<=spent*.30+1e-8
        print('PASS shelter', shelter_id, result['day'], history, result['target']['status'])

    rejected = game.evaluate("""async id => await makeHistoryTest('prepared',{id,stock:0})""", shelter_ids[0])
    assert rejected['day']==1 and rejected['before']==rejected['after'] and not rejected['report']['applied']
    no_work = game.evaluate("""async id => await makeHistoryTest('prepared',{id,stock:100,noCraft:true})""", shelter_ids[0])
    assert no_work['day']==1 and no_work['before']==no_work['after'] and not no_work['report']['applied']
    natural = game.evaluate("""async id => await makeHistoryTest('natural',{id,stock:100})""", shelter_ids[0])
    assert natural['day']==1 and not natural['report']['applied']

    for shelter_id in shelter_ids:
        game.evaluate(helper, EVENT)
        scheduled = game.evaluate("""async id => {
          const original=await makeHistoryTest('prepared',{id,stock:100}), day=original.day;
          const outcomes={};
          for(let i=0;i<300&&(!outcomes.pass||!outcomes.fail);i++){
            const seed='PR91-SHELTER-'+i;
            const roll=EventSchedule59.roll(seed,id,day);
            const key=roll<8?'pass':'fail';
            if(outcomes[key])continue;
            const run=await makeHistoryTest('prepared',{id,stock:100,seed});
            if(run.day===day)outcomes[key]={status:run.target.status,reason:run.target.reason,
              seed,roll,hasLedger:Object.hasOwn(run.ledger,id)};
          }
          if(outcomes.pass)await makeHistoryTest('prepared',{id,stock:100,seed:outcomes.pass.seed});
          return outcomes;
        }""", shelter_id)
        assert scheduled['pass']['status']=='activated' and scheduled['pass']['hasLedger'],(shelter_id,scheduled)
        assert scheduled['fail']['status']=='not-eligible' and not scheduled['fail']['hasLedger'],(shelter_id,scheduled)
        assert 'Probabilità non superata' in scheduled['fail']['reason']
        committed = game.evaluate("""async id => {
          const event=S.unifiedCatalog.events.find(e=>e.id===id);
          const option=event.choices.find(c=>c.actions.length);
          const technology=option.actions[0].technology;
          const read=()=>structuredClone(TechnologyEngine.ensure(technology));
          const before=read();
          ui.decisionChainActive=false;closeModal();modalEvent();
          const buttons=[...document.querySelectorAll('[data-choice]')];
          const button=buttons.find(b=>b.textContent.includes(option.label));
          const popup=!!button&&!document.getElementById('overlay').hidden&&S.pending?.eventId===id;
          if(popup)button.click();await waitForMioCivOperation();
          const after=read();
          return {popup,pending:!!S.pending,ledger:S.eventLab.ledger[id],before,after,technology,
            history:S.regions.r1.civ.technologyExperience,choiceId:option.id,actions:option.actions,saved:await saveAsync(true)};
        }""", shelter_id)
        assert committed['popup'] and not committed['pending'] and committed['saved'],committed
        assert committed['ledger']['status']=='done' and committed['ledger']['count']==1
        assert committed['ledger']['choiceId']==committed['choiceId']
        actions=committed['actions']
        assert all(a['op'] in ('technology.progress.gain','technology.experiment.unlock') for a in actions)
        expected=(1-committed['before']['progress'] if committed['technology']=='prime-abitazioni' else sum(a['value'] for a in actions if a['op']=='technology.progress.gain'))
        assert abs(committed['after']['progress']-committed['before']['progress']-expected)<1e-8
        if any(a['op']=='technology.experiment.unlock' for a in actions):
            assert committed['after']['experimentAvailable']
        assert not committed['after']['discovered']
        page=reload_candidate(page)
        game = page.frame(name='gameFrame')
        assert game
        restored = game.evaluate("""async ([id,technology]) => ({ledger:S.eventLab.ledger[id],
          history:S.regions.r1.civ.technologyExperience,events:S.unifiedCatalog.events.length,
          tech:S.technologyProgress[technology],repeated:await MioCivEventTestV5.attemptNewScenarioAsync()})""",
          [shelter_id,committed['technology']])
        assert restored=={'ledger':committed['ledger'],'history':committed['history'],'events':99,
                          'tech':committed['after'],'repeated':None}
        continuation = game.evaluate("""async id => {
          const previous=S.day;
          await tickAsync();
          return {day:S.day,previous,recorded:S.regions.r1.civ.technologyExperience.lastDayRecorded,
            count:S.eventLab.ledger[id]?.count};
        }""",shelter_id)
        assert continuation['day']==continuation['previous']+1==continuation['recorded'] and continuation['count']==1
        print('PASS ripari E2E',shelter_id,scheduled,committed['choiceId'])

    # Motore probabilistico originale: riutilizza gli sblocchi ottenuti
    # tramite una scelta reale dei ripari, NON assegna progress/discovered.
    # Controlla poi l'annuncio canonico della conoscenza.
    game.evaluate(helper, EVENT)
    probability = game.evaluate("""async ids => {
      const candidates=ids.flatMap(id => {
        const e=S.unifiedCatalog.events.find(e=>e.id===id);
        return (e?.choices||[]).filter(c=>(c.actions||[]).some(a=>
          a.op==='technology.experiment.unlock' &&
          ['prime-abitazioni','ripari-durevoli'].includes(a.technology))).map(choice=>({id,choice}));
      });
      const discovered=[];
      for(const technology of ['prime-abitazioni','ripari-durevoli']){
        const candidate=candidates.find(x=>x.choice.actions.some(a=>
          a.op==='technology.experiment.unlock'&&a.technology===technology));
        if(!candidate)throw Error('Nessuna scelta di sblocco canonica: '+technology);
        let ready=false;
        for(let k=0;k<300;k++){
          const seed='PR91-PROB-'+technology+'-'+k;
          await makeHistoryTest('prepared',{id:candidate.id,stock:200,seed});
          if(S.pending?.eventId===candidate.id){ready=true;break;}
        }
        if(!ready)throw Error('Scheduler non apre lo sblocco: '+technology);
        const e=S.unifiedCatalog.events.find(e=>e.id===candidate.id);
        ui.decisionChainActive=false;closeModal();modalEvent();
        const button=[...document.querySelectorAll('[data-choice]')]
          .find(b=>b.textContent.includes(candidate.choice.label));
        if(!button)throw Error('Scelta canonica non disponibile: '+technology);
        button.click();await waitForMioCivOperation();
        if(S.pending||!TechnologyEngine.available(technology))
          throw Error('La scelta non ha sbloccato la sperimentazione: '+technology);
        if(!TechnologyEngine.authorize(technology,true))
          throw Error('Autorizzazione non disponibile: '+technology);
        const region=S.regions.r1;
        const originalRandom=Math.random;
        const initial={wood:region.wood,material:region.material};
        let failedRoll=false,positive=false,lastChanceDay=0;
        try{
          for(let d=0;d<50;d++){
            S.day++;EnvironmentEngine.step(S.environment,S.world,S.day);
            const shares={artigianato:15,costruzione:15};
            const before=TechnologyEngine.ensure(technology).progress;
            const worked=technology==='prime-abitazioni'?TechnologyEngine.progressive.contribute(region,CivEngine.ensure(region),shares):TechnologyEngine.experiment(region,CivEngine.ensure(region),shares);

            if(worked.workUsed<=0)throw Error('Prova senza lavoro: '+technology);
            const t=TechnologyEngine.ensure(technology);
            if(technology!=='prime-abitazioni'&&t.progress<=before)throw Error('Progresso non prodotto dal lavoro: '+technology);
            const eligible=technology==='prime-abitazioni'?t.progress+TechnologyEngine.progressive.increment(TechnologyEngine.progressive.configs[technology],worked.workUsed,region.civ.skills.manualita)>=8:t.progress>=8&&t.trialWork>0;
            Math.random=()=>eligible&&failedRoll?0:0.999999;
            const outcome=TechnologyEngine.finishDay();
            if(technology==='prime-abitazioni'&&t.progress<=before)throw Error('Progresso edilizio non prodotto dal lavoro');
            if(eligible&&!failedRoll){
              failedRoll=!outcome.includes(technology)&&!t.discovered;
              lastChanceDay=S.day;
            }else if(outcome.includes(technology)){
              positive=t.discovered&&t.discoveredDay===S.day&&S.day>lastChanceDay;
              break;
            }
          }
        }finally{Math.random=originalRandom;}
        if(!failedRoll||!positive)throw Error('Esiti probabilistici non verificati: '+technology);
        if(region.wood>=initial.wood||region.material>=initial.material)
          throw Error('Mancano i consumi della sperimentazione: '+technology);
        const id='scoperta-'+technology,announcement=S.unifiedCatalog.events.find(e=>e.id===id);
        if(!announcement)throw Error('Annuncio non presente: '+id);
        const snapshot=structuredClone(S.technologyProgress[technology]);
        let opened=false;
        for(let day=0;day<20;day++){
          if(S.pending){
            if(S.pending.kind==='registry-discovery')await acknowledgeDiscoveryAsync();
            else{ui.decisionChainActive=false;closeModal();modalEvent();
              const button=document.querySelector('[data-choice]');
              if(!button)throw Error('Decisione concorrente non risolvibile');
              button.click();await waitForMioCivOperation();
            }
          }
          const trace={id};
          if(await EventLab.evaluateNowAsync(null,trace)){
            if(S.pending?.eventId===id){opened=true;break;}
            if(S.pending?.kind==='registry-discovery')await acknowledgeDiscoveryAsync();
            else if(S.pending){ui.decisionChainActive=false;closeModal();modalEvent();
              const b=document.querySelector('[data-choice]');if(b)b.click();await waitForMioCivOperation();}
          }
          S.day++;EnvironmentEngine.step(S.environment,S.world,S.day);
        }
        if(!opened)throw Error('Annuncio non raggiunto: '+id);
        if(S.pending?.kind!=='registry-discovery'||S.eventLab.ledger[id]?.status!=='pending')
          throw Error('Stato annuncio non canonico: '+id);
        ui.decisionChainActive=false;closeModal();modalEvent();
        const ack=document.querySelector('[data-ack-discovery]');
        if(!ack)throw Error('Presa visione non presente: '+id);
        ack.click();await waitForMioCivOperation();
        if(S.pending||S.eventLab.ledger[id]?.status!=='done'||
           S.eventLab.ledger[id]?.count!==1||
           JSON.stringify(S.technologyProgress[technology])!==JSON.stringify(snapshot))
          throw Error('Annuncio altera conoscenza o ledger: '+id);
        if(!await saveAsync(true))throw Error('Salvataggio annuncio fallito: '+id);
        const restored=normalizeSave(JSON.parse(await SaveManager.readRawAsync()));
        if(restored.unifiedCatalog.events.length!==99||
           JSON.stringify(restored.eventLab.ledger[id])!==JSON.stringify(S.eventLab.ledger[id])||
           JSON.stringify(restored.technologyProgress[technology])!==JSON.stringify(snapshot))
          throw Error('Persistenza non verificata: '+id);
        const savedDay=S.day;
        await tickAsync();
        if(S.day!==savedDay+1||S.eventLab.ledger[id].count!==1)throw Error('Prosecuzione non valida: '+id);
        discovered.push({id,technology,day:savedDay,progress:snapshot.progress,
          ledger:structuredClone(S.eventLab.ledger[id]),knowledge:snapshot});
      }
      return discovered;
    }""", shelter_ids)
    assert len(probability)==2 and {x['technology'] for x in probability}=={'prime-abitazioni','ripari-durevoli'}
    last_probability=probability[-1]
    page=reload_candidate(page)
    game=page.frame(name='gameFrame')
    assert game
    restored_probability=game.evaluate("""id => ({
      ledger:S.eventLab.ledger['scoperta-'+id],
      knowledge:S.technologyProgress[id],
      count:S.unifiedCatalog.events.length
    })""",last_probability['technology'])
    assert restored_probability=={
        'ledger':last_probability['ledger'],
        'knowledge':last_probability['knowledge'],
        'count':99
    }, (restored_probability,last_probability)
    print('PASS scoperte probabilistiche con lavoro e costi originali',probability)

    game.evaluate(helper, EVENT)
    game.evaluate("""async () => {
      window.chooseTechnology = async text => {
        ui.decisionChainActive=false;closeModal();modalEvent();
        const b=[...document.querySelectorAll('[data-choice]')].find(x=>x.textContent.includes(text));
        if(!b)throw Error('Scelta assente: '+text);
        b.click();await waitForMioCivOperation();
      };
      window.techSnapshot = () => {
        const chain=MioCivEventTestV5.chainStatus(),projects=ProjectCenter.snapshot();
        return {chain,day:S.day,pending:S.pending?.eventId??null,events:S.unifiedCatalog.events.length,
          tracks:S.regions[chain.regionId].technologyAttempts[chain.family],
          ledger:S.eventLab.ledger,active:projects.attempts.length,
          unreviewed:projects.completed.filter(r=>r.unreviewed).length,
          acquired:projects.acquired.map(r=>r.technology),fibers:S.regions.r1.fibers};
      };
    }""")
    game.evaluate("""(async()=>{return (await makeHistoryTest('prepared',{id:'conservazione-alimenti-primo-tentativo'}));})()""")
    # Prima di scegliere una prova non deve esistere alcun esperimento attivo.
    # «Lasciare passare l’aria» ora AVVIA il metodo air: non usarlo come rinvio.
    assert game.evaluate("S.pending?.eventId==='conservazione-alimenti-primo-tentativo' && !S.regions.r1.technologyAttempts['conservazione-alimenti'].active")
    game.evaluate("""() => {
      const r=S.regions.r1, before=JSON.stringify(S);
      const draft=structuredClone(S);
      for(const lot of draft.regions.r1.foodLots)lot.quality=0;
      return !TechnologyAttemptEngine.start(draft,'conservazione-alimenti','sealed').ok &&
        before===JSON.stringify(S);
    }""")
    opening = game.evaluate("[S.regions.r1.material,S.regions.r1.food]")
    game.evaluate("""(async()=>{return (await chooseTechnology('Chiudere il campione'));})()""")
    helper_chain = game.evaluate("() => [chooseTechnology.toString(),techSnapshot.toString()]")
    def reload_chain():
        global game,page
        before = game.evaluate("techSnapshot()")
        assert game.evaluate("""(async()=>{return (await saveAsync(true));})()""")
        page=reload_candidate(page)
        game = page.frame(name='gameFrame')
        assert game
        game.evaluate("""helpers => {
          [window.chooseTechnology,window.techSnapshot]=helpers.map(src=>eval('('+src+')'));
        }""", helper_chain)
        restored=game.evaluate("techSnapshot()")
        assert restored==before, {k:(before.get(k),restored.get(k)) for k in before if before.get(k)!=restored.get(k)}
        return before

    active = reload_chain()
    assert active['chain']['phase']=='active' and active['active']==1
    attempt = active['tracks']['active']
    assert attempt['sample']['quantity']>0 and attempt['cost']['material']==.8
    paid = game.evaluate("[S.regions.r1.material,S.regions.r1.food]")
    assert abs(opening[0]-paid[0]-.8)<1e-8
    assert abs(opening[1]-paid[1]-attempt['sample']['quantity'])<1e-8
    assert game.evaluate("""() => {
      const before=JSON.stringify(S);
      const result=TechnologyAttemptEngine.start(S,'conservazione-alimenti','sealed');
      return !result.ok&&JSON.stringify(S)===before;
    }""")
    assert game.evaluate("""async () => {
      const r=S.regions.r1,pop=r.pop;
      r.pop=0;
      const before=JSON.stringify(S),result=await MioCivEventTestV5.advanceChainAsync();
      const unchanged=before===JSON.stringify(S);
      r.pop=pop;
      return !result.ok&&unchanged;
    }""")
    stock = game.evaluate("JSON.stringify([S.regions.r1.foodLots,S.regions.r1.material,S.regions.r1.wood])")
    for i in range(attempt['duration']):
        assert not game.evaluate("""(async()=>{return ((await MioCivEventTestV5.openChainDecisionAsync()).ok);})()""")
        advanced = game.evaluate("""(async()=>{return (await MioCivEventTestV5.advanceChainAsync());})()""")
        assert advanced['ok'] and advanced['workUsed']==0
        assert advanced['phase']==('active' if i<attempt['duration']-1 else 'done-unreviewed')
    assert game.evaluate("JSON.stringify([S.regions.r1.foodLots,S.regions.r1.material,S.regions.r1.wood])")==stock
    finished = reload_chain()
    assert finished['chain']['phase']=='done-unreviewed' and finished['unreviewed']==1 and finished['active']==0
    result = finished['tracks']['attempts'][0]
    assert result['completedDay']==attempt['earliestCompletionDay']
    assert result['outcome']==attempt['plannedOutcome'] and result['branch']==attempt['plannedBranch']
    assert result['observations'] and result['sample']==attempt['sample']
    assert game.evaluate("""() => {
      const before=JSON.stringify(S),r=TechnologyAttemptEngine.start(S,'conservazione-alimenti','sealed');
      return !r.ok&&JSON.stringify(S)===before;
    }""")
    opened = game.evaluate("""(async()=>{return (await MioCivEventTestV5.openChainDecisionAsync());})()""")
    assert opened['ok'] and opened['eventId']=='conservazione-alimenti-esito', opened
    game.evaluate("""async () => {
      const event=S.unifiedCatalog.events.find(e=>e.id===S.pending.eventId);
      return await chooseTechnology(event.choices.find(c=>c.id==='rinviare').label);
    }""")
    reviewed = reload_chain()
    assert reviewed['chain']['phase']=='done-reviewed' and reviewed['unreviewed']==0 and reviewed['events']==99
    assert reviewed['ledger']['conservazione-alimenti-esito']['count']==1
    assert reviewed['tracks']['attempts'][0]['reviewed'] and not reviewed['acquired']
    assert game.evaluate("""(async()=>{return (!(await MioCivEventTestV5.advanceChainAsync()).ok && !(await MioCivEventTestV5.openChainDecisionAsync()).ok);})()""")
    resumed = game.evaluate("""async () => {
      const previous=S.day;
      await tickAsync();
      return {previous,day:S.day,count:S.eventLab.ledger['conservazione-alimenti-esito'].count};
    }""")
    assert resumed['day']==resumed['previous']+1 and resumed['count']==1
    branch=result['branch']
    assert result['outcome']=='useful' and branch=='fermentazione'
    consolidation='conservazione-consolidamento-'+branch
    assert not reviewed['tracks']['confirmed'][branch]
    denied = game.evaluate("""async id => {
      const event=S.unifiedCatalog.events.find(e=>e.id===id),trace={id};
      const before=JSON.stringify(S.eventLab.ledger);
      const preview=EventLabRules.preview(event,{day:S.day,population:populations(),morale:S.morale,stock:UnifiedCatalogFacts55.stocks()});
      return {eligible:preview.eligible,activated:await EventLab.evaluateNowAsync(null,trace),
        unchanged:before===JSON.stringify(S.eventLab.ledger)};
    }""", consolidation)
    assert denied=={'eligible':False,'activated':False,'unchanged':True}
    repetition = game.evaluate("""async () => {
      const id='conservazione-alimenti-primo-tentativo', interruptions=[];
      for(let i=0;i<30;i++){
        if(S.pending?.eventId===id)break;
        if(S.pending){
          const event=S.pending.eventId;
          ui.decisionChainActive=false;closeModal();modalEvent();
          const choice=document.querySelector('[data-choice]');
          if(!choice)break;
          choice.click();await waitForMioCivOperation();
          interruptions.push(event);
        }else{
          const opened=await MioCivEventTestV5.openChainDecisionAsync();
          if(opened.ok)break;
          await tickAsync();
        }
      }
      return {day:S.day,pending:S.pending?.eventId,interruptions,food:S.regions.r1.food,
        profile:TechnologyAttemptEngine.environmentProfile(S.regions.r1)};
    }""")
    assert repetition.get('pending')=='conservazione-alimenti-primo-tentativo',repetition
    assert repetition['day']>=reviewed['ledger']['conservazione-alimenti-esito']['resolvedDay']+20
    game.evaluate("""async () => {
      let r=S.regions.r1;
      // The extra ordinary days can exhaust the controlled fixture's stock.
      FoodLotEngine.add(r,'developer','rootsTubers',7,'fresh',null,{quality:41.17},true);
      FoodLotEngine.add(r,'developer','rootsTubers',8,'fresh',null,{quality:94},true);
      FoodLotEngine.add(r,'developer','rootsTubers',9,'fresh',null,{quality:96},true);
      FoodLotEngine.sync(r);
      r.material=Math.max(r.material,r.animalMaterial+.8);
      modalEvent();
      const choice=[...document.querySelectorAll('[data-choice]')].find(b=>b.textContent.includes('Chiudere il campione'));
       const select=document.querySelector('[data-sample-family]');
       if(!select||document.querySelectorAll('[data-sample-family]').length!==1)throw Error('Selettore unico assente o duplicato');
      const labels=[...select.options].filter(o=>o.textContent.startsWith('Radici e tuberi'));
      if(labels.length!==1||labels[0].disabled||
         new Set(labels.map(o=>o.textContent)).size!==labels.length||
         labels.some(o=>/\d|qualità|lotto/.test(o.textContent)))throw Error('Etichette dei campioni non distinguibili o tecniche');
      const sample=TechnologyAttemptEngine.sampleOptions(r,'sealed').filter(x=>x.lot.category==='rootsTubers'&&!x.reason).at(-1);
      select.value='category:'+sample.lot.category;
      select.dispatchEvent(new Event('change',{bubbles:true}));await waitForMioCivOperation();
      r=S.regions.r1;
      const removed=structuredClone(r.foodLots.filter(lot=>lot.category==='rootsTubers'));
      for(const lot of r.foodLots)if(lot.category==='rootsTubers')lot.quantity=0;
      FoodLotEngine.sync(r);
      choice.click();await waitForMioCivOperation();
      if(!S.pending||r.technologyAttempts['conservazione-alimenti'].active)throw Error('Lotto obsoleto accettato');
       // Un lotto scomparso non puo' avviare una prova: il pending resta invariato.
      r.foodLots.push(...removed);
      FoodLotEngine.sync(r);
      modalEvent();
       const current=document.querySelector('[data-sample-family]');
      current.value='category:rootsTubers';
      current.dispatchEvent(new Event('change',{bubbles:true}));await waitForMioCivOperation();
      document.querySelector('[data-trial-defer]').click();await waitForMioCivOperation();
    }""")
    saved_sample=game.evaluate("""() => {
      const i=S.suspendedTrials.findIndex(x=>x.eventId==='conservazione-alimenti-primo-tentativo');
      return [i,S.suspendedTrials[i]?.pending.sampleChoices];
    }""")
    assert saved_sample[0]>=0 and any(saved_sample[1].values())
    page=reload_candidate(page)
    game=page.frame(name='gameFrame')
    assert game
    game.evaluate("""helpers => {
      [window.chooseTechnology,window.techSnapshot]=helpers.map(src=>eval('('+src+')'));
    }""",helper_chain)
    assert game.evaluate("""async i => await SuspendedTrials.resumeAsync(i)""",saved_sample[0])
    assert game.evaluate("""choices => {
      const select=document.querySelector('[data-sample-family]');
      return !!select&&choices.__shared_food__===select.value;
    }""",saved_sample[1])
    game.evaluate("""(async()=>{return (await chooseTechnology('Chiudere il campione'));})()""")
    assert game.evaluate("Boolean(S.regions.r1.technologyAttempts['conservazione-alimenti'].active)"), repetition
    second=reload_chain()
    assert second['chain']['phase']=='active', (repetition,second['chain'])
    assert second['tracks']['active']['plannedOutcome']=='useful' and second['tracks']['active']['plannedBranch']==branch,(repetition,second['tracks']['active'])
    assert second['tracks']['active']['sample']['quality']==96
    assert game.evaluate("S.regions.r1.foodLots.find(l=>l.quality===94)?.quantity")==8
    for i in range(second['tracks']['active']['duration']):
        step=game.evaluate("""(async()=>{return (await MioCivEventTestV5.advanceChainAsync());})()""")
        assert step['ok'],step
    unreviewed=reload_chain()
    assert unreviewed['chain']['phase']=='done-unreviewed'
    assert [a['outcome'] for a in unreviewed['tracks']['attempts']]==['useful','useful']
    assert [a['branch'] for a in unreviewed['tracks']['attempts']]==[branch,branch]
    assert unreviewed['tracks']['confirmed'][branch] and branch not in unreviewed['acquired']
    assert game.evaluate("""(async()=>{return ((await MioCivEventTestV5.openChainDecisionAsync()).eventId);})()""")=='conservazione-alimenti-esito'
    # Dopo due prove utili, il motore presenta il metodo confermato:
    # la scelta rinviare e' mostrata come «Continua» (non un nuovo tentativo).
    game.evaluate("chooseTechnology('Continua')")
    confirmed=reload_chain()
    assert confirmed['chain']['phase']=='confirmed' and all(a['reviewed'] for a in confirmed['tracks']['attempts'])
    assert game.evaluate("S.eventLab.preservationResumeDay===S.day+20")
    assert game.evaluate("ProjectCenter.compare('0','1').includes('Osservazioni presenti solo in questa prova')")
    assert not game.evaluate("""(async()=>{return ((await MioCivEventTestV5.openChainDecisionAsync()).ok);})()""")  # stessa alba
    next_event=game.evaluate("""async id => {
      for(let i=0;i<8;i++){
        if(S.pending?.eventId===id)return id;
        if(S.pending){
          ui.decisionChainActive=false;closeModal();modalEvent();
          const choice=document.querySelector('[data-choice]');
          if(!choice)break;
          choice.click();await waitForMioCivOperation();
        }else{
          const opened=await MioCivEventTestV5.openChainDecisionAsync();
          if(opened.ok)return opened.eventId;
          await tickAsync();
        }
      }
      return S.pending?.eventId;
    }""",consolidation)
    assert next_event==consolidation,next_event
    assert game.evaluate("S.pending?.kind==='registry-discovery'")
    assert game.evaluate("S.technologyProgress[S.pending.eventId.replace('conservazione-consolidamento-','')].discovered")
    assert game.evaluate("""async () => {
      ui.decisionChainActive=false;closeModal();modalEvent();
      const button=document.querySelector('[data-ack-discovery]');
      if(!button)return false;
      button.click();await waitForMioCivOperation();return !S.pending;
    }""")
    discovered=reload_chain()
    assert discovered['chain']['phase']=='discovered' and branch in discovered['acquired']
    assert game.evaluate("id => S.technologyProgress[id].discoveredDay===S.day",branch)
    assert [discovered['ledger'][key]['count'] for key in ('conservazione-alimenti-primo-tentativo','conservazione-alimenti-esito',consolidation)]==[2,2,1]
    print('PASS consolidamento',branch,repetition,discovered['day'])
    # Gli ID degli annunci precedenti restano nel catalogo, ma non ripetono
    # la scoperta: il nuovo evento di consolidamento è già la notifica.
    discovery_id='scoperta-'+branch
    assert game.evaluate("""id => {
      const event=S.unifiedCatalog.events.find(e=>e.id===id);
      return event?.delivery==='discovery' && event.activation.chance===0 &&
        S.eventLab.ledger[id]===undefined;
    }""",discovery_id)
    print('PASS scoperta alimentare unica',consolidation)
    game.evaluate(helper, EVENT)
    game.evaluate("""(async()=>{return (await makeHistoryTest('natural',{id:'conservazione-alimenti-primo-tentativo'}));})()""")
    assert game.evaluate("""(async()=>{return (MioCivEventTestV5.chainStatus()===null &&
      !(await MioCivEventTestV5.advanceChainAsync()).ok && !(await MioCivEventTestV5.openChainDecisionAsync()).ok);})()""")
    print('PASS MVP conservazione',result['outcome'], result['branch'])

    def verify_announcement(technology):
        global game,page
        event_id='scoperta-'+technology
        check=game.evaluate("""async ([id,technology]) => {
          for(let i=0;i<24;i++){
            if(S.pending?.eventId===id)break;
            if(S.pending){
              if(S.pending.kind==='registry-discovery'){await acknowledgeDiscoveryAsync();continue;}
              const e=S.unifiedCatalog.events.find(x=>x.id===S.pending.eventId);
              const noop=e?.choices.find(c=>!c.actions?.length);
              ui.decisionChainActive=false;closeModal();modalEvent();
              const buttons=[...document.querySelectorAll('[data-choice]')];
              const button=noop?buttons.find(b=>b.textContent.includes(noop.label)):buttons[0];
              if(!button)break;
              button.click();await waitForMioCivOperation();
            }else if(!await EventLab.evaluateNowAsync(null,{id}))await tickAsync();
          }
          const known=structuredClone(S.technologyProgress[technology]);
          if(S.pending?.eventId!==id||S.pending.kind!=='registry-discovery')return {known,pending:S.pending?.eventId};
          ui.decisionChainActive=false;closeModal();modalEvent();
          const button=document.querySelector('[data-ack-discovery]');
          if(!button)return {known,popup:false};
          button.click();await waitForMioCivOperation();
          return {known,popup:true,same:JSON.stringify(known)===JSON.stringify(S.technologyProgress[technology]),
            ledger:S.eventLab.ledger[id],events:S.unifiedCatalog.events.length};
        }""",[event_id,technology])
        assert check.get('popup') and check['same'] and check['known']['discovered'] and check['events']==99,check
        assert check['ledger']['status']=='done' and check['ledger']['count']==1
        assert game.evaluate("""(async()=>{return (await saveAsync(true));})()""")
        page=reload_candidate(page)
        game=page.frame(name='gameFrame')
        game.evaluate("""helpers => {
          [window.chooseTechnology,window.techSnapshot]=helpers.map(src=>eval('('+src+')'));
        }""", helper_chain)
        restored=game.evaluate("""([id,technology])=>({ledger:S.eventLab.ledger[id],
          known:S.technologyProgress[technology],events:S.unifiedCatalog.events.length})""",[event_id,technology])
        assert restored=={k:check[k] for k in ('ledger','known','events')}
        continued=game.evaluate("""async id=>{const day=S.day;await tickAsync();return S.day===day+1&&S.eventLab.ledger[id].count===1;}""",event_id)
        assert continued
        print('PASS annuncio E2E', event_id,check['known']['discoveredDay'])
        return check

    start_deposit=game.evaluate("""async () => await makeHistoryTest('prepared',{
      id:'depositi-dedicati-consolidamento',food:1000,fibers:8})""")
    assert start_deposit['pending']['eventId']=='depositi-dedicati-osservazione',start_deposit
    assert start_deposit['report']['eventId']=='depositi-dedicati-osservazione'
    assert start_deposit['target']['id']=='depositi-dedicati-consolidamento'
    def choose_id(choice_id):
        game.evaluate("""async id => {
          const event=S.unifiedCatalog.events.find(e=>e.id===S.pending?.eventId);
          const choice=event?.choices.find(c=>c.id===id);
          if(!choice)throw Error('ID scelta canonica assente: '+id);
          const label=id==='rinviare'&&EventLab.foodDiscoveryReady(event)?'Continua':choice.label;
          return await chooseTechnology(label);
        }""",choice_id)

    def finish_deposit():
        for _ in range(15):
            step=game.evaluate("""(async()=>{return (await MioCivEventTestV5.advanceChainAsync());})()""")
            assert step['ok'],step
            if step['phase']=='done-unreviewed':
                break
        assert step['phase']=='done-unreviewed'
        state=reload_chain()
        assert state['unreviewed']==1 and state['events']==99
        assert game.evaluate("""(async()=>{return ((await MioCivEventTestV5.openChainDecisionAsync()).eventId);})()""")=='depositi-dedicati-secondo-tentativo'
        return state

    choose_id('coprire')
    first=finish_deposit()
    assert first['tracks']['attempts'][0]['outcome']=='useful'
    choose_id('riunire')
    second=finish_deposit()
    assert second['tracks']['usefulResults']['depositi-dedicati']==2
    assert not second['tracks']['confirmed']['depositi-dedicati']
    choose_id('fermarsi')
    def next_chain_event(event_id):
        opened=game.evaluate("""async id => {
          for(let i=0;i<30;i++){
            if(S.pending?.eventId===id)return id;
            if(S.pending){
              if(S.pending.kind==='registry-discovery'){await acknowledgeDiscoveryAsync();continue;}
              ui.decisionChainActive=false;closeModal();modalEvent();
              const choice=document.querySelector('[data-choice]');
              if(!choice)break;
              choice.click();await waitForMioCivOperation();
            }else{
              if((await MioCivEventTestV5.openChainDecisionAsync()).ok&&S.pending?.eventId===id)return id;
              if(!S.pending)await tickAsync();
            }
          }
          return S.pending?.eventId;
        }""",event_id)
        assert opened==event_id,(opened,game.evaluate("""id=>({state:techSnapshot(),preview:EventLabRules.preview(S.unifiedCatalog.events.find(e=>e.id===id),{day:S.day,population:populations(),morale:S.morale,stock:UnifiedCatalogFacts55.stocks()})})""",event_id))
    next_chain_event('depositi-dedicati-terzo-tentativo')
    choose_id('spazio-dedicato')
    third=finish_deposit()
    assert third['tracks']['attempts'][-1]['method']=='dedicated-raised-covered-space'
    assert third['tracks']['confirmed']['depositi-dedicati']
    choose_id('fermarsi')
    next_chain_event('depositi-dedicati-consolidamento')
    choose_id('adottare')
    storage=reload_chain()
    assert storage['chain']['phase']=='discovered' and 'depositi-dedicati' in storage['acquired']
    assert [storage['ledger'][key]['count'] for key in ('depositi-dedicati-osservazione',
        'depositi-dedicati-secondo-tentativo','depositi-dedicati-terzo-tentativo','depositi-dedicati-consolidamento')]==[1,3,1,1]
    print('PASS depositi E2E con catalogo completo',storage['day'])
    verify_announcement('depositi-dedicati')

    game.evaluate(helper, EVENT)
    game.evaluate("""async () => {
      await makeHistoryTest('prepared');
      S.origin.seen=true;
      S.priorities.artigianato=1;
      const original=Math.random;
      let seed=1;
      Math.random=()=>{seed=seed*16807%2147483647;return (seed-1)/2147483646;};
      try{await tickAsync();}finally{Math.random=original;}
    }""")
    next_chain_event(EVENT)
    choose_id('forare')
    def finish_sewing():
        for _ in range(10):
            step=game.evaluate("""(async()=>{return (await MioCivEventTestV5.advanceChainAsync());})()""")
            assert step['ok'],step
            if step['phase']=='done-unreviewed':
                break
        assert step['phase']=='done-unreviewed'
        state=reload_chain()
        assert state['unreviewed']==1 and state['events']==99
        assert game.evaluate("""(async()=>{return ((await MioCivEventTestV5.openChainDecisionAsync()).eventId);})()""")=='cucitura-pelli-esito'
        return state
    first_sewing=finish_sewing()
    assert first_sewing['tracks']['attempts'][0]['outcome']=='partial'
    choose_id('distanti')
    second_sewing=finish_sewing()
    assert second_sewing['tracks']['usefulResults']['cucitura-pelli']==1
    assert not second_sewing['tracks']['confirmed']['cucitura-pelli']
    choose_id('regolari')
    third_sewing=finish_sewing()
    assert third_sewing['tracks']['confirmed']['cucitura-pelli']
    choose_id('fermare')
    next_chain_event('cucitura-pelli-consolidamento')
    choose_id('adottare')
    sewing_state=reload_chain()
    assert sewing_state['chain']['phase']=='discovered' and 'cucitura-pelli' in sewing_state['acquired']
    assert [sewing_state['ledger'][key]['count'] for key in (EVENT,'cucitura-pelli-esito','cucitura-pelli-consolidamento')]==[1,3,1]
    print('PASS cucitura E2E con catalogo completo',sewing_state['day'])
    verify_announcement('cucitura-pelli')

    for branch, first_choice, repeat_choice in (
        ('essiccazione','aria','sollevare'),('affumicatura','focolare','distanza')):
        game.evaluate(helper, EVENT)
        conditions = game.evaluate("""async branch => {
          for(let i=0;i<80;i++){
            await makeHistoryTest('prepared',{id:'conservazione-alimenti-primo-tentativo',
              seed:'PR91-BATCH-'+i,fibers:5});
            const region=S.regions.r1;
            if(branch==='affumicatura'){
              // Scorta di apertura del banco prova, esplicita e inserita tramite FoodLotEngine.
              region.foodLots=[];
              FoodLotEngine.add(region,'developer','meat',20);
              FoodLotEngine.sync(region);
              return {seed:S.world.seed,profile:TechnologyAttemptEngine.environmentProfile(region)};
            }
            const weather=structuredClone(S.environment);
            for(let d=S.day+1;d<=S.day+7;d++)EnvironmentEngine.step(weather,S.world,d);
            const first=TechnologyAttemptEngine.environmentProfile(region);
            const second=TechnologyAttemptEngine.environmentProfile(region,{environment:weather});
            if(['dry','mild'].includes(first)&&['dry','mild'].includes(second))return {seed:S.world.seed,first,second};
          }
          throw Error('Ambiente della prova non raggiunto.');
        }""",branch)
        assert game.evaluate("S.pending?.eventId")=='conservazione-alimenti-primo-tentativo',game.evaluate("""() => ({pending:S.pending,day:S.day,profile:TechnologyAttemptEngine.environmentProfile(S.regions.r1),target:S.devConfiguration?.eventTarget})""")
        for number,choice in enumerate((first_choice,repeat_choice),1):
            choose_id(choice)
            active_branch=reload_chain()
            attempt=active_branch['tracks']['active']
            assert attempt['plannedBranch']==branch and attempt['plannedOutcome']=='useful',attempt
            if branch=='affumicatura':
                assert attempt['sample']['category']=='meat'
            for _ in range(attempt['duration']):
                assert game.evaluate("""(async()=>{return ((await MioCivEventTestV5.advanceChainAsync()).ok);})()""")
            completed=reload_chain()
            assert completed['tracks']['usefulResults'][branch]==number
            assert completed['tracks']['confirmed'][branch]==(number==2)
            assert game.evaluate("""(async()=>{return ((await MioCivEventTestV5.openChainDecisionAsync()).eventId);})()""")=='conservazione-alimenti-esito'
        choose_id('rinviare')
        next_chain_event('conservazione-consolidamento-'+branch)
        assert game.evaluate("S.pending?.kind==='registry-discovery'")
        assert game.evaluate("""async () => {
          ui.decisionChainActive=false;closeModal();modalEvent();
          const button=document.querySelector('[data-ack-discovery]');
          if(!button)return false;
          button.click();await waitForMioCivOperation();return !S.pending;
        }""")
        state=reload_chain()
        assert branch in state['acquired'] and state['events']==99
        assert state['ledger']['conservazione-alimenti-esito']['count']==2
        assert state['ledger']['conservazione-consolidamento-'+branch]['count']==1
        print('PASS variante conservazione E2E',branch,conditions,state['day'])
        assert game.evaluate("id=>S.unifiedCatalog.events.find(e=>e.id==='scoperta-'+id)?.activation.chance===0",branch)
        if branch=='affumicatura':
            assert game.evaluate("FoodLotEngine.methodKnown('firePreserved')")

    game.evaluate(helper, EVENT)
    game.evaluate("""(async()=>{return (await makeHistoryTest('natural',{id:'conservazione-alimenti-primo-tentativo'}));})()""")
    saline = game.evaluate("""async () => {
      ui.decisionChainActive=false;closeModal();
      await MioCivEventTestV5.prepareAsync('sale-nuova-pratica','prepare');
      document.getElementById('devSetupConfirmAgain').click();
      document.getElementById('devStartNew').click();
      document.getElementById('worldMode').value='excel';
      document.getElementById('confirmNewWorld').click();await waitForMioCivOperation();
      if(!S.pending){
        // Fixture deterministica: il riconoscimento della salamoia e' reale;
        // soltanto il seed del sorteggio e' scelto favorevole in questo test.
        const event=S.unifiedCatalog.events.find(e=>e.id==='sale-tracce-acqua');
        const seed=Array.from({length:500},(_,i)=>'CI-SALE-EVENTO-'+i).find(seed=>
          EventSchedule59.assess(event,S.eventLab.ledger[event.id],S.day,seed).eligible);
        if(!seed)throw Error('Nessun seed favorevole per evento salino');
        S.world.seed=seed;
        if(!await EventLab.evaluateNowAsync(null,{id:event.id}))throw Error('Dispatcher salino non attivato');
      }
      const r=SaltEvaporationEngine.main(S);
      return {region:r?.id,pop:populations(),pending:S.pending?.eventId,events:S.unifiedCatalog.events.length,
        deposit:r?.ecology.deposits.sale,goal:S.devConfiguration?.eventTarget?.id,
         observation:S.eventLab.ledger['sale-tracce-acqua'],
         observationInFeed:S.feed.some(f=>f.registryEventId==='sale-tracce-acqua')};
    }""")
    assert saline['region']=='r6' and saline['events']==99 and saline['deposit']['kind']=='brine',saline
    # La cronaca tecnologica resta registrata nel ledger e richiede una sola presa visione.
    assert saline['goal']=='sale-nuova-pratica' and saline['pending']=='sale-tracce-acqua',saline
    assert game.evaluate("async()=>{modalEvent();return !!document.querySelector('[data-ack-discovery]')&&!document.querySelector('[data-choice]')&&await acknowledgeDiscoveryAsync();}")
    assert saline['observation']['status']=='done' and saline['observation']['count']==1,saline
    assert saline['observationInFeed'],saline
    next_chain_event('sale-prove-acqua')
    choose_id('fuoco')
    # Il motore prenota la prova; il lavoro viene assegnato solo al tick ordinario.
    queued = game.evaluate("""() => {
      const r=SaltEvaporationEngine.main(S);
      return {region:r?.id,queued:r?.saltResearch?.queued,active:r?.saltResearch?.active,
        wood:r?.wood,clay:r?.clay,priority:S.priorities.artigianato,
        effective:effectivePriorities(r?.id)?.artigianato,pending:S.pending?.eventId};
    }""")
    assert queued['queued'] and queued['queued']['method']=='fuoco' and not queued['active'],queued
    for i in range(2):
        started=game.evaluate("""async () => {
          const before=SaltEvaporationEngine.main(S),wood=before.wood,
            queued=before.saltResearch.queued;
          if(!queued||queued.method!=='fuoco')throw Error('Prova al fuoco non prenotata');
          // Il turno ordinario impegna coorti di Artigianato per il costo reale.
          S.priorities.artigianato=Math.max(1,S.priorities.artigianato||0);
          await tickAsync();
          const r=SaltEvaporationEngine.main(S),active=r?.saltResearch.active;
          return {active,queued:r?.saltResearch.queued,woodUsed:wood-r.wood,
            work:r?.civ?.last?.workByActivity?.provaEvaporazione??null,
            priority:effectivePriorities(r.id).artigianato,
            day:S.day,pending:S.pending?.eventId};
        }""")
        assert started['active'] and not started['queued'],started
        assert started['active']['method']=='fuoco' and started['active']['cost']['paid'],started
        assert started['active']['cost']['work']==2 and started['active']['cost']['wood']==1,started
        # La variazione netta del legname include anche la raccolta ordinaria: il costo
        # della prova e' attestato dall'addebito interno e dal lavoro contabilizzato.
        assert started['work']>=2-1e-8,started
        status=game.evaluate("""async () => {
          const steps=[];
          // Lo scenario con lavoro reale puo' avere altre attivita' di calendario:
          // il preparatore DEV rifiuta correttamente di saltare quelle albe.
          // Avanzamento ORDINARIO, isolando soltanto le interruzioni narrative
          // non correlate in questa fixture tecnologica mirata.
          for(let d=0;d<10&&SaltEvaporationEngine.main(S).saltResearch.active;d++){
            const enabled=S.eventLab.enabled;
            S.eventLab.enabled=false;
            try{await tickAsync();}finally{S.eventLab.enabled=enabled;}
            const r=SaltEvaporationEngine.main(S);
            steps.push({day:S.day,phase:r.saltResearch.active?'active':'done-unreviewed'});
          }
          const after=SaltEvaporationEngine.main(S);
          return {steps,trial:after.saltResearch.trials.at(-1),
            count:after.saltResearch.trials.length,repeated:SaltEvaporationEngine.repeated(S)};
        }""")
        # Prima della presa visione, anche la seconda prova e' da rivedere:
        # la conferma tecnologica deve restare falsa fino a due revisioni utili.
        assert status['count']==i+1 and not status['repeated'],status
        assert len(status['steps'])>=2 and status['steps'][-1]['phase']=='done-unreviewed',status
        assert status['trial']['cost']['paid'] and status['trial']['cost']['wood']==1,status
        assert status['trial']['method']=='fuoco' and status['trial']['outcome']=='useful',status
        next_chain_event('sale-residuo-prove')
        assert game.evaluate("S.pending?.kind==='registry-discovery'")
        game.evaluate("async () => await acknowledgeDiscoveryAsync()")
        assert game.evaluate("!SaltEvaporationEngine.pendingReview(S)")
        if i==0:
            assert not game.evaluate("SaltEvaporationEngine.repeated(S)")
            next_chain_event('sale-prove-acqua')
            choose_id('fuoco')
        else:
            assert game.evaluate("SaltEvaporationEngine.repeated(S)")
    next_chain_event('sale-procedimento')
    assert game.evaluate("S.pending?.kind==='registry-discovery'")
    game.evaluate("async () => await acknowledgeDiscoveryAsync()")
    assert game.evaluate("SaltEvaporationEngine.known(S)")
    salt_before = game.evaluate("""async () => ({research:SaltEvaporationEngine.main(S).saltResearch,
      known:SaltEvaporationEngine.known(S),
      ledger:Object.fromEntries(Object.entries(S.eventLab.ledger).filter(([id])=>id.startsWith('sale-'))),
      day:S.day,events:S.unifiedCatalog.events.length,saved:await saveAsync(true)})""")
    assert salt_before['known'] and salt_before['saved'],salt_before
    expected_ledger={'sale-tracce-acqua':1,'sale-prove-acqua':2,
                     'sale-residuo-prove':2,'sale-procedimento':1}
    assert {key:row['count'] for key,row in salt_before['ledger'].items()}==expected_ledger,salt_before
    assert all(row['status']=='done' for row in salt_before['ledger'].values()),salt_before
    assert 'sale-nuova-pratica' not in salt_before['ledger']  # evento disabilitato (chance 0)
    page=reload_candidate(page)
    game = page.frame(name='gameFrame')
    assert game.evaluate("""() => ({research:SaltEvaporationEngine.main(S).saltResearch,
      known:SaltEvaporationEngine.known(S),
      ledger:Object.fromEntries(Object.entries(S.eventLab.ledger).filter(([id])=>id.startsWith('sale-'))),
      day:S.day,events:S.unifiedCatalog.events.length,saved:true})""")==salt_before
    print('PASS catena salina: cronaca, due prove revisionate, scoperta e ricarica',salt_before['day'])
    game.evaluate("""helpers => {
      [window.chooseTechnology,window.techSnapshot]=helpers.map(src=>eval('('+src+')'));
    }""", helper_chain)

    game.evaluate(helper, EVENT)
    game.evaluate("""async () => {
      for(let i=0;i<25;i++){
        await makeHistoryTest('prepared',{id:'semi-dimenticati',seed:'PR91-AGRI-'+i,food:1000});
        const r=S.regions.r1,model=EXCEL_REGION_MODEL.regions.r1;
        if(Object.values(BotanicalForaging.regionSpecies(r,model)).some(Boolean)){
          S.priorities={raccolta:1,caccia:0,artigianato:0,estrazione:0};
          S.harvest={commestibile:1,foraggio:0,legname:0,medicinali:0};
          S.origin.seen=true;
          return;
        }
      }
      throw Error('Habitat botanico non trovato');
    }""")
    botanical = game.evaluate("""async () => {
      for(let i=0;i<85;i++){
        if(S.pending?.eventId==='agri-germogli')break;
        if(S.pending){
          if(S.pending.kind==='registry-discovery'){await acknowledgeDiscoveryAsync();continue;}
          ui.decisionChainActive=false;closeModal();modalEvent();
          const choice=document.querySelector('[data-choice]');
          if(!choice)break;
          choice.click();await waitForMioCivOperation();
        }else if(!(await MioCivEventTestV5.openChainDecisionAsync()).ok)await tickAsync();
      }
      return {day:S.day,pending:S.pending?.eventId,events:S.unifiedCatalog.events.length,
        observed:S.regions.r1.civ.botanicalObservationDays};
    }""")
    assert botanical.get('pending')=='agri-germogli' and botanical['events']==99,botanical
    choose_id('riconoscere-legame')
    next_chain_event('semi-dimenticati')
    choose_id('sperimentare')
    planted=game.evaluate("""() => {
      const r=S.regions.r1;
      const species=Object.keys(TerritorialCrops.species).find(id=>BotanicalKnowledge.knows(r.civ,id,'reproduction')&&
        TerritorialCrops.availableSeeds(r,id)>=.1);
      return species?TerritorialCrops.sow(r,species,.1):null;
    }""")
    assert planted and planted['ok'],planted
    next_chain_event('agri-germinazione-osservata')
    assert game.evaluate("async () => await acknowledgeDiscoveryAsync()")
    agri_before=game.evaluate("""async () => ({history:S.regions.r1.agricultureExperience,
      ledger:Object.fromEntries(Object.entries(S.eventLab.ledger).filter(([id])=>['agri-germogli','semi-dimenticati','agri-germinazione-osservata'].includes(id))),
      events:S.unifiedCatalog.events.length,saved:await saveAsync(true)})""")
    assert agri_before['saved'] and len(agri_before['ledger'])==3 and agri_before['history']['germinations']
    assert all(row['count']==1 and row['status']=='done' for row in agri_before['ledger'].values())
    page=reload_candidate(page)
    game = page.frame(name='gameFrame')
    assert game.evaluate("""() => ({history:S.regions.r1.agricultureExperience,
      ledger:Object.fromEntries(Object.entries(S.eventLab.ledger).filter(([id])=>['agri-germogli','semi-dimenticati','agri-germinazione-osservata'].includes(id))),
      events:S.unifiedCatalog.events.length,saved:true})""")==agri_before
    print('PASS catena agricola fino alla germinazione',botanical['day'])

    agricultural_run = game.evaluate("""async () => {
      const choices={'agri-acqua-terra':'bagnare','agri-piante-contese':'strappare-erbe',
        'agri-lavoro-ripetere':'organizzare','agri-tempo-mietitura':'organizzare',
        'agri-mangiare-conservare':'riservare','agri-pratica-consolidata':'ripetere'};
      const discovery=['agri-scoperta-cure','agri-sapere-coltivare','scoperta-semina-intenzionale','scoperta-coltivazione-semplice'];
      const expected=[...Object.keys(choices),...discovery], seen={}, sown=[];
      const state=()=>({day:S.day,pop:populations(),seen,sown,history:S.regions.r1.agricultureExperience,
        tech:S.technologyProgress['coltivazione-semplice'],pending:S.pending?.eventId,
        fields:S.regions.r1.fieldCrops,events:S.unifiedCatalog.events.length});
      for(let i=0;i<500&&S.day<1250&&populations()>0;i++){
        if(expected.every(id=>seen[id])&&(S.regions.r1.agricultureExperience?.cycles||0)>=3)break;
        if(S.pending){
          const id=S.pending.eventId, event=S.unifiedCatalog.events.find(e=>e.id===id);
          ui.decisionChainActive=false;closeModal();modalEvent();
          if(S.pending.kind==='registry-discovery'){
            const ack=document.querySelector('[data-ack-discovery]');
            if(!ack)break;
            ack.click();await waitForMioCivOperation();
          }else{
            const option=event?.choices.find(c=>c.id===choices[id])??event?.choices.find(c=>!c.actions?.length);
            const buttons=[...document.querySelectorAll('[data-choice]')];
            const button=option?buttons.find(b=>b.textContent.includes(option.label)):buttons[0];
            if(!button)break;
            button.click();await waitForMioCivOperation();
          }
          if(expected.includes(id)&&S.eventLab.ledger[id]?.status==='done'){
            seen[id]={day:S.day,choice:S.eventLab.ledger[id].choiceId??null};
          }
          if(S.pending?.eventId===id)break;
          continue;
        }
        const r=S.regions.r1;
        if(season()===0&&!Object.keys(r.fieldCrops||{}).length&&
          TechnologyEngine.available('semina-intenzionale')){
          const id=Object.keys(TerritorialCrops.species).find(k=>BotanicalKnowledge.knows(r.civ,k,'reproduction')&&
            TerritorialCrops.availableSeeds(r,k)>=.1);
          if(id){
            const result=TerritorialCrops.sow(r,id,.1);
            if(result.ok)sown.push([S.day,id]);
          }
        }
        const due=Object.values(r.fieldCrops||{}).some(f=>
          f.age===TerritorialCrops.species[f.speciesId].growthDays-1);
        if(due&&!seen['agri-tempo-mietitura']){
          if(!await MioCivEventTestV5.waitForAgriculturalHarvestAsync())break;
        }else if(!await MioCivEventTestV5.advanceAgricultureAsync())break;
      }
      return {...state(),saved:await saveAsync(true),ledger:Object.fromEntries(expected.map(id=>[id,S.eventLab.ledger[id]??null]))};
    }""")
    print('AGRI continuazione', {k:agricultural_run.get(k) for k in ('day','pop','seen','sown','tech','pending')})
    assert len(agricultural_run['seen'])==10, {k:agricultural_run.get(k) for k in ('day','pop','seen','tech','pending')}
    assert agricultural_run['events']==99 and agricultural_run['saved']
    assert agricultural_run['history']['cycles']>=3 and agricultural_run['history']['harvestedTotal']>0
    assert agricultural_run['tech']['discovered']
    assert all(row['count']==1 and row['status']=='done' for row in agricultural_run['ledger'].values())
    # Reopen on a fresh page in the same browser context. The long simulation's
    # document can be discarded while native IndexedDB remains available.
    print('AGRI riapertura dal salvataggio nel contesto Chromium esistente', flush=True)
    page.close()
    page = open_candidate()
    page.goto(candidate_url, wait_until='commit')
    page.wait_for_function("""() => {
      const status=window.MioCivShell?.status();
      return status?.gameReady && status?.editorReady && !window.MioCivOperations.status().busy;
    }""")
    game = page.frame(name='gameFrame')
    assert game
    persisted=game.evaluate("""ids=>({history:S.regions.r1.agricultureExperience,
      ledger:Object.fromEntries(ids.map(id=>[id,S.eventLab.ledger[id]])),events:S.unifiedCatalog.events.length})""",
      list(agricultural_run['ledger']))
    assert persisted=={k:agricultural_run[k] for k in ('history','ledger','events')}
    print('PASS catena agricola 11 eventi, raccolti, conoscenza e ricarica')

    # Partita ordinaria via interfaccia, nessuna fixture alimentare.
    ordinary_context = browser.new_context()
    ordinary_context.route("**/*", route_candidate)
    ordinary_page = ordinary_context.new_page()
    ordinary_page.on('pageerror', lambda error: errors.append(str(error)))
    ordinary_page.on('dialog', lambda dialog: dialog.accept())
    ordinary_page.goto(f'http://127.0.0.1:{server.server_port}/{OUTPUT.name}')
    ordinary_page.wait_for_function("() => window.MioCivShell?.status().gameReady && window.MioCivShell?.status().editorReady && !window.MioCivOperations.status().busy")
    ordinary = ordinary_page.frame(name='gameFrame')
    assert ordinary
    ordinary.locator('#menuNew').click()
    ordinary.locator('#worldSeed').fill('MC-MW186KXB-1WDD5')
    ordinary.locator('#confirmNewWorld').click()
    ordinary.wait_for_function('!parent.MioCivOperations.status().busy && window.MioCivInitialization.status().operational')
    if ordinary.locator('#tutorialSkip').is_visible():
        ordinary.locator('#tutorialSkip').click()
        ordinary.wait_for_function('!parent.MioCivOperations.status().busy')
    while ordinary.evaluate('S.day<30 && !S.pending'):
        ordinary.evaluate("""(async()=>{return (await advanceAsync(1));})()""")
    conservation = ordinary.evaluate("""() => ({day:S.day,event:S.pending?.eventId,
        preparation:S.devConfiguration?.scenarioPreparation??null})""")
    assert conservation['event'] == 'conservazione-alimenti-primo-tentativo', conservation
    assert conservation['day'] > 1 and conservation['preparation'] is None
    standalone = context.new_page()
    standalone.on('pageerror', lambda error: errors.append(str(error)))
    standalone.goto(OUTPUT.as_uri())
    standalone.wait_for_function("() => window.MioCivShell?.status().gameReady && window.MioCivShell?.status().editorReady && !window.MioCivOperations.status().busy")
    assert standalone.frame(name='gameFrame') and standalone.frame(name='atlasFrame')
    assert standalone.frame(name='gameFrame').evaluate('S.unifiedCatalog.events.length') == 99
    assert not errors, errors
    print(f"PASS conservazione naturale all'alba {conservation['day']} e nessun errore JavaScript")
    assert game.evaluate("""async () => {
      S.pending=null; S.devMode=true; closeModal(); devControls();
      const original=window.confirm;
      window.confirm=()=>true;
      const run=async(operation,amount,quality='')=>{
        $('devResourceOperation').value=operation;
        $('devResourceOperation').dispatchEvent(new Event('change',{bubbles:true}));
        $('devResourceCategory').value='meat';
        $('devResourceAmount').value=amount;
        $('devResourceQuality').value=quality;
        $('devApplyResource').click();await waitForMioCivOperation();
      };
      try{
        const fields={add:['Stock'],remove:['Stock'],set:['Stock'],'food-add':['Category','Method','Quality'],
          'food-edit':['Lot','Quality'],'food-total':['Category']};
        for(const [operation,visible] of Object.entries(fields)){
          $('devResourceOperation').value=operation;
          $('devResourceOperation').dispatchEvent(new Event('change',{bubbles:true}));
          for(const key of ['Stock','Category','Method','Quality','Lot']){
            const input=$('devResource'+key);
            if(input.disabled===visible.includes(key)||input.closest('label').hidden===visible.includes(key))return false;
          }
        }
        await run('food-add',10,41.17);
        await run('food-add',7);
        const r=devRegion(), id=r.id;
        const low=r.foodLots.findIndex(l=>l.quality===41.17);
        $('devResourceLot').value=low;
        await run('food-edit',9);
        const wood=devStockValue(S.regions[id],'wood');
        await run('add',3);
        await run('remove',1);
        const saved=S.regions[id], log=S.devResourceLog;
        return Math.abs(saved.wood-wood-2)<1e-8&&saved.foodLots[low].quality===41.17&&saved.foodLots[low].quantity===9&&
          saved.foodLots.some(l=>l.category==='meat'&&l.quality===100&&l.quantity===7)&&
          log.slice(-5).map(x=>x.operation).join(',')==='food-add,food-add,food-edit,add,remove';
      } finally {window.confirm=original;}
    }""")
    resources_before = game.evaluate("JSON.stringify([devRegion().foodLots,S.devResourceLog])")
    assert game.evaluate("""(async()=>{return (await saveAsync(true));})()""")
    page=reload_candidate(page)
    game=page.frame(name='gameFrame')
    assert game and game.evaluate("JSON.stringify([devRegion().foodLots,S.devResourceLog])")==resources_before
    print('PASS Gestione risorse DEV, lotti distinti, qualità preservata e ricarica')
    # Reconstruct the reported two attempts as a presentation fixture, then use the real Projects UI.
    game.evaluate("""async () => {
      const t='conservazione-alimenti',r=devRegion(),track=TechnologyAttemptEngine.ensure(r,t);
      const base={status:'done',technology:t,actualDuration:7,workCompleted:0,workRequired:0,
        cost:{wood:.8,fiber:.2,material:0,animal:0,food:.9},
        environmentSnapshot:{temperatureC:19,relativeHumidityPct:72,precipitationMm:2},
        observations:['smoke-change-observed'],reviewed:true};
      track.attempts=[
        {...base,id:'test-23',startedDay:16,completedDay:23,method:'sun-thin',outcome:'partial',sample:{category:'rootsTubers',quality:70}},
        {...base,id:'test-30',startedDay:23,completedDay:30,method:'air',outcome:'useful',sample:{category:'freshPlants',quality:94}},
        {id:'test-legacy',status:'done',technology:t,completedDay:17,reviewed:true},
        {...base,id:'test-31',completedDay:31,method:'hearth-distant',sample:{category:'meat',quality:80},outcome:'poor',reviewed:false}
      ];
      track.lastAttemptReviewed=false;
      S.devMode=false;
      await saveAsync(true);
    }""")
    for width in (1280, 390):
        page.set_viewport_size({'width': width, 'height': 780})
        page=reload_candidate(page)
        game=page.frame(name='gameFrame')
        assert game
        game.evaluate("mainMenuHide(); ProjectCenter.show('completed')")
        game.get_by_text('Confronta due prove della stessa ricerca',exact=True).click()
        first=game.locator('[data-project-compare="first"]')
        second=game.locator('[data-project-compare="second"]')
        first.select_option(label=next(x for x in first.locator('option').all_text_contents() if 'Alba 23' in x))
        second.select_option(label=next(x for x in second.locator('option').all_text_contents() if 'Alba 30' in x))
        comparison=game.locator('[data-project-comparison]')
        table=comparison.locator('table')
        assert table.locator('thead th').count()==3
        # Il confronto per il giocatore mostra indizi narrativi, non la diagnostica
        # numerica (durata, percentuali ambientali e quantità di risorse DEV).
        for value in ['Sole, pezzi sottili','All’aria','Risultato parziale','Risultato utile',
                      'Radici e tuberi','Frutti e vegetali','aria mite','pioggia',
                      'è stata usata legna','sono state usate fibre']:
            assert value in table.inner_text(),value
        assert all(v not in table.inner_text() for v in ['7 albe','72% umidità','0 / 0'])
        assert game.get_by_text('Risultato da esaminare',exact=True).count()==1
        assert 'Tentativo inefficace' not in game.locator('#overlay').inner_text()
        second.select_option(label=next(x for x in second.locator('option').all_text_contents() if 'Alba 17' in x))
        assert 'Le condizioni non sono state annotate.' in table.inner_text()
        if width==390:
            assert comparison.locator('.mc-project-comparison').evaluate('e => e.clientWidth<e.scrollWidth && e.clientWidth<=innerWidth')
    assert not errors,errors
    print('PASS DIARIO-01, esiti distinti e salvataggio, tabella a 1280 e 390 px')
    # Controlled stocks, real policy engine, real export/import and native storage.
    treatment = game.evaluate("""async () => {
      mainMenuHide();closeModal();
      const r=devRegion();
      r.foodLots=[];r.wood=1;
      TechnologyEngine.discover('affumicatura');
      FoodLotEngine.add(r,'gathering','rootsTubers',20,'fresh',null,{quality:85,damage:9});
      FoodLotEngine.sync(r);
      r.foodPreservation.rootsTubers='firePreserved';
      r.storagePriorities=DedicatedStorageEngine.priorityOrder(['rootsTubers']);
      const other=Object.values(S.regions).find(x=>x.id!==r.id&&x.pop===0);
      const send=()=>deliverMigration({from:r.id,to:other.id,people:2,founding:true,started:S.day,
        ageManifest:CivEngine.takePeople(r,2,'adult'),cargo:{},travelDays:1});
      send();
      if(other.pop!==2||other.foodPreservation.rootsTubers!=='firePreserved'||other.foodPreservation===r.foodPreservation)
        throw Error('Eredità del campo assente');
      if(other.storagePriorities[0]!=='rootsTubers'||other.storagePriorities===r.storagePriorities)
        throw Error('Priorità della colonia non ereditata');
      other.foodPreservation.rootsTubers='fresh';
      other.storagePriorities=DedicatedStorageEngine.priorityOrder(['meat']);
      send();
      if(other.pop!==4||other.foodPreservation.rootsTubers!=='fresh'||other.storagePriorities[0]!=='meat')throw Error('Direttiva sovrascritta dai rinforzi');
      const result=FoodLotEngine.preserveSurplus(r,100,S.settings,await EnvironmentEngine.read(S.environment,r.id),S);
      showPolicies();
      return {region:r.id,other:other.id,result,lots:r.foodLots,
        applications:r.foodPreservationExperience.applications,observations:S.foodPreservationObservations};
    }""")
    assert treatment['result']['failed']==8
    game.evaluate("() => {TechnologyEngine.discover('depositi-dedicati');showPolicies();document.getElementById('storagePriorityPanel').open=true;}")
    game.locator('#storagePriorityRegion').select_option(treatment['region'])
    assert 'protette' in game.locator('#storagePriorityPanel li').first.inner_text()
    game.get_by_role('button',name='Abbassa la priorità di Radici e tuberi').click()
    game.wait_for_function('!parent.MioCivOperations.status().busy')
    assert game.evaluate("ids => S.regions[ids[0]].storagePriorities[0]==='fish' && S.regions[ids[1]].storagePriorities[0]==='meat'",
                         [treatment['region'],treatment['other']])
    game.locator('#storagePriorityRegion').select_option(treatment['other'])
    assert 'Carne' in game.locator('#storagePriorityPanel li').first.inner_text()

    game.evaluate("document.getElementById('policyFoodPreservation').open=true")
    game.locator('#foodPreservationRegion').select_option(treatment['other'])
    game.locator('#preserve-rootsTubers').select_option('firePreserved')
    game.locator('#saveFoodPreservation').click()
    game.wait_for_function('!parent.MioCivOperations.status().busy')
    assert 'In attesa di alimenti' in game.locator('.region-block').filter(has=game.locator('#preserve-rootsTubers')).inner_text()
    assert 'Trattamento fallito' in game.locator('.region-block').filter(has=game.locator('#preserve-rootsTubers')).inner_text()
    game.locator('#preserve-rootsTubers').select_option('fresh')
    game.locator('#saveFoodPreservation').click()
    game.wait_for_function('!parent.MioCivOperations.status().busy')
    assert game.evaluate("ids => S.regions[ids[0]].foodPreservation.rootsTubers==='firePreserved' && S.regions[ids[1]].foodPreservation.rootsTubers==='fresh'",
                         [treatment['region'],treatment['other']])
    assert any(lot.get('treated') and lot['method']=='fresh' for lot in treatment['lots'])
    assert game.evaluate("""(async()=>{return (await saveAsync(true));})()""")
    with page.expect_download() as downloaded:
        game.evaluate("exportGame()")
    exported = downloaded.value.path()
    game.locator('#importFile').set_input_files(str(exported))
    game.wait_for_function("document.getElementById('toast').textContent==='Partita importata correttamente.' && !Operations.status().busy")
    page=reload_candidate(page)
    game=page.frame(name='gameFrame')
    assert game
    persisted=game.evaluate("""id => ({lots:S.regions[id].foodLots,
      applications:S.regions[id].foodPreservationExperience.applications,observations:S.foodPreservationObservations})""",treatment['region'])
    assert persisted=={key:treatment[key] for key in ('lots','applications','observations')}
    with page.expect_download() as downloaded_backup:
        page.locator('#exportPortable').click()
    backup_path=downloaded_backup.value.path()
    game.evaluate("ids => S.regions[ids[1]].foodPreservation.rootsTubers='firePreserved'",
                  [treatment['region'],treatment['other']])
    game.evaluate("id => S.regions[id].storagePriorities=DedicatedStorageEngine.priorityOrder(['seedsGrains'])",treatment['other'])
    assert game.evaluate("""(async()=>{return (await saveAsync(true));})()""")
    with page.expect_event('framenavigated',predicate=lambda frame: frame==page.main_frame):
        page.locator('#portableFile').set_input_files(str(backup_path))
    page.wait_for_function("() => window.MioCivShell?.status().gameReady && window.MioCivShell?.status().editorReady && !window.MioCivOperations.status().busy",polling=100)
    game=page.frame(name='gameFrame')
    assert game
    assert game.evaluate("ids => S.regions[ids[0]].foodPreservation.rootsTubers==='firePreserved' && S.regions[ids[1]].foodPreservation.rootsTubers==='fresh'",
                         [treatment['region'],treatment['other']])
    assert game.evaluate("() => S.foodPreservationObservations")==treatment['observations']
    assert game.evaluate("ids => S.regions[ids[0]].storagePriorities[0]==='fish' && S.regions[ids[1]].storagePriorities[0]==='meat'",
                         [treatment['region'],treatment['other']])
    print('PASS RICERCA-01 depositi, modifica UI, colonie e ripristino delle priorità')

    assert game.evaluate("""id => {
      const r=S.regions[id], result=FoodLotEngine.preserveSurplus(r,100,S.settings,null,S);
      return result.failed===12 && r.foodLots.every(lot=>lot.treated===true);
    }""",treatment['region'])
    print('PASS RICERCA-01, esportazione/importazione, ricarica e prosecuzione del trattamento')
    journey=game.evaluate("""async () => {
      mainMenuHide();closeModal();
      const catalog=S.unifiedCatalog;
      S=baseState('excel',null,'auto',40);S.unifiedCatalog=catalog;S.settings.technical=true;
      const src=reg('r1'),dst=reg('r2');
      dst.known=2;ensureKnowledge(dst).territorio.level=2;
      src.foodLots=[];
      FoodLotEngine.add(src,'hunting','meat',100,'firePreserved',null,{quality:75,damage:12});
      FoodLotEngine.sync(src);
      src.protectedFood=20;src.storagePriorities=DedicatedStorageEngine.priorityOrder(['meat']);
      src.foodPreservation.meat='firePreserved';
      ui.selected=dst.id;
      showMovePeople(true,src.id);
      document.querySelector('[data-cargo="food"]').value=30;
      await confirmSettleAsync();
      const savedSrc=reg(src.id);
      const travel=S.migrations.at(-1);
      if(!travel||savedSrc.food!==70||travel.cargo.food!==30||savedSrc.protectedFood!==20)
        throw Error('Partenza non riconciliata: '+$('toast').textContent);
      return {src:src.id,dst:dst.id,food:travel.cargo.food,need:moveFoodNeed(travel.people,travel.travelDays)};
    }""")
    assert journey['food']==30 and journey['need']<30
    assert game.evaluate("""(async()=>{return (await saveAsync(true));})()""")
    with page.expect_download() as travel_backup:
        page.locator('#exportPortable').click()
    game.evaluate("""(async()=>{S.migrations=[];return await saveAsync(true)
})()""")
    with page.expect_event('framenavigated',predicate=lambda frame: frame==page.main_frame):
        page.locator('#portableFile').set_input_files(str(travel_backup.value.path()))
    page.wait_for_function("() => window.MioCivShell?.status().gameReady && window.MioCivShell?.status().editorReady && !window.MioCivOperations.status().busy",polling=100)
    game=page.frame(name='gameFrame')
    assert game and game.evaluate("S.migrations.at(-1)?.foodManifest?.quantity===30")

    with page.expect_download() as travel_export:
        game.evaluate("exportGame()")
    game.locator('#importFile').set_input_files(str(travel_export.value.path()))
    game.wait_for_function("document.getElementById('toast').textContent==='Partita importata correttamente.' && !Operations.status().busy")
    page=reload_candidate(page)
    game=page.frame(name='gameFrame')
    assert game
    arrival=game.evaluate("""() => {
      mainMenuHide();
      const m=S.migrations.at(-1),src=reg(m.from),dst=reg(m.to);
      const before=dst.food;
      deliverMigration(m);
      const amount=dst.food-before;
      deliverMigration(m);
      if(dst.food!==before+amount)throw Error('Doppia consegna');
      S.migrations=S.migrations.filter(x=>!x.delivered);
      return {amount,src:src.food,dst:dst.food,lots:dst.foodLots,bySource:dst.foodBySource,
        byCategory:dst.foodByCategory,priority:dst.storagePriorities[0],policy:dst.foodPreservation.meat};
    }""")
    assert abs(arrival['amount']-(30-journey['need']))<1e-8 and arrival['src']==70
    assert arrival['priority']=='meat' and arrival['policy']=='firePreserved'
    assert all(l['treated'] and l['method']=='firePreserved' and l['quality']==75 and l['damage']==12 for l in arrival['lots'])
    assert abs(arrival['bySource']['hunting']-arrival['dst'])<1e-8
    assert abs(arrival['byCategory']['meat']-arrival['dst'])<1e-8
    assert game.evaluate("""async () => {
      const src=reg('r1'),dst=reg('r2'),opening=src.food,destOpening=dst.food;
      ui.selected=src.id;showTransfer();
      $('transferTo').value=dst.id;
      document.querySelector('[data-cargo="food"]').value=10;
      await confirmTransferAsync();
      const savedSrc=reg(src.id),savedDst=reg(dst.id);
      const t=S.transfers.at(-1);
      if(!t||savedSrc.food!==opening-10)throw Error('Partenza del carico non riconciliata: '+$('toast').textContent);
      const expected=Math.max(0,10-moveFoodNeed(t.carriers,transferTravelDays(t),2));
      deliverTransfer(t);deliverTransfer(t);
      return Math.abs(savedDst.food-destOpening-expected)<1e-8;
    }""")
    assert game.evaluate("""async () => {
      const catalog=S.unifiedCatalog;
      S=baseState('excel',null,'auto',40);S.unifiedCatalog=catalog;S.settings.technical=true;
      const src=reg('r1'),target=Object.values(S.regions).find(r=>r.id!==src.id&&canExplore(r.id));
      if(!target)throw Error('Nessuna rotta esplorativa nella fixture');
      ui.selected=target.id;showExplore();
      const opening=src.food;
      src.protectedFood=opening;
      await startExpeditionAsync();
      if(S.expeditions.length||reg(src.id).food!==opening||reg(src.id).pop!==40)throw Error('Spedizione senza autorizzazione');
      await releaseExpeditionFoodAsync();
      await startExpeditionAsync();
      const savedSrc=reg(src.id);
      const e=S.expeditions.at(-1);
      if(!e||!(e.food>0)||Math.abs(savedSrc.food+e.food-opening)>1e-8)throw Error('Prelievo spedizione');
      const carried=e.food;
      processExpeditionDay(e);
      if(!(e.food<carried+(e.foraged||0)))throw Error('Consumo spedizione assente');
      const beforeReturn=savedSrc.food;
      resolveExpedition(e);
      return savedSrc.food===beforeReturn&&Math.abs(savedSrc.food-savedSrc.foodLots.reduce((sum,l)=>sum+l.quantity,0))<1e-8;
    }""")
    assert game.evaluate("""async () => {
      const catalog=S.unifiedCatalog;
      S=baseState('excel',null,'auto',40);S.unifiedCatalog=catalog;S.settings.technical=true;
      const src=reg('r1'),dst=reg('r2'),opening=src.food;
      src.protectedFood=20;
      ui.selected=src.id;showRelocateCamp();
      $('relocateTo').value=dst.id;
      document.querySelector('[data-cargo="food"]').value=30;
      await confirmRelocateCampAsync();
      const savedSrc=reg(src.id);
      const m=S.migrations.at(-1);
      if(!m||!m.total||savedSrc.pop!==0||savedSrc.food!==opening-30||savedSrc.protectedFood!==20)
        throw Error('Migrazione totale non riconciliata: '+$('toast').textContent);
      return m.cargo.food===30&&Math.abs(savedSrc.food-savedSrc.foodLots.reduce((sum,l)=>sum+l.quantity,0))<1e-8;
    }""")
    assert not errors,errors
    print('PASS RICERCA-01 viaggi: partenza, esportazione/importazione, ricarica, colonia, consegna unica, spedizione e migrazione totale')
    coverage_matrix(snapshot['events'])
    browser.close()
