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
