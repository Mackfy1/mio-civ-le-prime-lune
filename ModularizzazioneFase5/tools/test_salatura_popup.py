"""Percorso sostitutivo: pasti, osservazione e resoconti non decisionali."""
import runpy
from pathlib import Path
runpy.run_path(str(Path(__file__).with_name("test_sale_pasti_browser.py")),run_name="__main__")
