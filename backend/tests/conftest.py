"""Pytest configuration and pythonpath resolution."""
import os
import sys
from pathlib import Path

# Settings falla cerrado (producción por defecto); los tests usan tokens "dev:".
os.environ.setdefault("ENVIRONMENT", "development")

backend_dir = Path(__file__).resolve().parent.parent
if str(backend_dir) not in sys.path:
    sys.path.insert(0, str(backend_dir))
