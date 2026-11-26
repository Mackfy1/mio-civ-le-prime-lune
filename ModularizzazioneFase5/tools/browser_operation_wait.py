"""Attesa osservabile del coordinatore nei soli test browser dei click asincroni."""
OPERATION_WAIT_JS = r"""
window.waitForMioCivOperation = async () => {
  const started = performance.now();
  while (window.parent.MioCivOperations?.status().busy) {
    if (performance.now() - started > 10000)
      throw new Error('Operazione Mio Civ ancora pendente: nessuna asserzione saltata');
    await new Promise(resolve => setTimeout(resolve, 0));
  }
};
"""

# SAVE-02B: shared authoritative read; never use the legacy game key.
PERSISTENCE_TEST_JS = OPERATION_WAIT_JS + r"""
window.readMioCivPersisted = async () => {
  await window.waitForMioCivOperation();
  const manager = window.parent.MioCivSaveManager;
  if (manager.status().backend !== 'indexedDB') throw Error('IndexedDB non autorevole');
  const raw = await manager.exportPersistedAsync();
  if (!raw) throw Error('Salvataggio autorevole assente');
  return JSON.parse(raw);
};
"""
