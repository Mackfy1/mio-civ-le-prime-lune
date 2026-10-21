# Pilota: catena istituzionale programmabile — criteri di accettazione
**Candidato PR #18; NON implementato/certificato come nuovo runtime.**
## Fatti confermati in sorgente
- `SocialEngine.tick` genera `first-voice` quando `social.formative.institution` è falso, e `institution-selection` quando esiste un governo senza selezione.
- `SocialEngine.adoptInstitution(id)` inizializza `S.social.institution`, punteggio di autorità, filosofia, flag formativo e memoria.
- `SocialEngine.adoptInstitutionSelection(choice)` applica delta filosofici, selezione e fattore apprendimento, una volta.
- `EventLab` esegue gli effetti di un registro su copia di `S`, persiste e solo dopo pubblica il nuovo stato.
- Il registro delle operazioni non contiene `institution.found` né `institution.leadership.select`: creare soltanto JSON non è sufficiente.
## Due eventi che dovranno diventare programmabili
1. `prima-voce-programmabile`: evento decisionale unico con 4 scelte dai valori semantici `chief/council/assembly/guides`; operazione `institution.found` parametrica; condizione nessuna istituzione già fondata e popolazione positiva.
2. `criteri-guide-programmabile`: 16 scelte nominali (4 per forma di governo), con disponibilità limitata all'istituzione effettivamente fondata; operazione `institution.leadership.select`, usa i criteri con valori configurabili, è impossibile scegliere un criterio di un altro governo.
## Obblighi del nuovo esecutore
- Nessun effetto applicato nella UI o nei JSON. Solo operazioni whitelist e transizioni delegate al motore sociale.
- Effetti atomici sulla copia dello stato; nessuna seconda decisione, memoria o mutazione per un evento già risolto.
- Una scelta e un eventuale seguito devono usare un ledger persistente e un ID stabile.
- Compatibilità con i flag storici `formative.institution` e `formative.institutionSelection`; i salvataggi preesistenti con istituzioni fondate non vedono di nuovo gli eventi.
- Fino alla disponibilità del nuovo catalogo e alla verifica dell'esecutore, `SocialEngine.tick` rimane proprietario. Il gate dei vecchi eventi si sposta solo contestualmente alla migrazione certificata.
- La sostituzione di un evento obbligatorio è rifiutata se il catalogo sostitutivo o le operazioni mancano; nessuna partita rimane senza possibilità di fondare un governo.
## Test obbligatori (non ancora soddisfatti dal pilota)
1. Import dall'Atlante dei due eventi creati tramite controlli visuali e validazione su entrambi gli HTML.
2. Attivazione della Prima Voce a livello di simulazione con condizioni personalizzate e una scelta.
3. Fondazione di ciascuna delle 4 istituzioni, mantenendo i valori base -3/+1/+2/+3 finché non personalizzati.
4. Comparsa del seguito solo dopo la fondazione e disponibilità esclusiva dei 4 criteri del governo prescelto.
5. Verifica di ogni delta filosofico e del bonus apprendimento con parametri non standard; nessun effetto duplicato.
6. Prova di doppia risoluzione, errore di salvataggio con rollback e reimportazione della stessa partita.
7. Partita vecchia che ha già scelto istituzione o leadership; nessun replay.
8. Regressioni su coorti età/sesso, salute, nutrizione, precedenza cacciatori, SocialEngine ed EventAdapter.
9. Disattivazione del vecchio spawn SOLO in presenza di sostituzione valida; fallback alla catena nativa se la migrazione non è pronta.
## Stato
La presenza degli adattatori per testo, fondazione nativa e criteri nativi non soddisfa da sola questa migrazione. PR #18 rimane Draft e `main` invariata.
