---
id: 20261120_reto_fuera_de_git
type: gotcha
severity: high
date: 2026-11-20
tags: [security, hackathon, challenge, secrets]
---

# Reto fuera de git, bundle público y logs de validación

## Problema
El enunciado real del reto (título específico, descripción técnica y reglas detalladas) nunca debe existir en el código fuente, migraciones, fixtures de pruebas, bundle de `frontend/dist/`, ni en documentos bajo `.aos/`.

# Causa / Riesgo
Si el contenido real del reto se coloca en archivos versionados (como semillas de base de datos, textos del frontend o ejemplos en `.aos/`), queda expuesto en el bundle público antes de `release_at` (23-ene-2027 09:00 GMT-5) y persiste en el historial de git. Además, un `pydantic.ValidationError` sin `hide_input_in_errors=True` puede filtrar el JSON secreto a CloudWatch Logs si la validación falla en `sbg-ug-migrate`.

# Resolución / Regla operativa
1. En el repositorio, migraciones (`20261120_0002`), frontend y `.aos/` solo se permite el texto público literal de PRD §2.2 (`PUBLIC_TITLE` y `PUBLIC_TEASER` en `backend/app/core/event.py`).
2. **Desarrollo local**: colocar el enunciado real en `backend/content/challenge.local.json` (ignorado por `.gitignore` y `.dockerignore`) y cargarlo con `python -m app.cli load-challenge --file backend/content/challenge.local.json`.
3. **Producción AWS**: guardar el JSON en Secrets Manager (`sbg-ug/challenge-content`) e invocar la Lambda `sbg-ug-migrate` con `{"action": "load_challenge"}`. Solo `migrate_fn` tiene permiso de lectura sobre ese secreto; nunca `api_fn`.
4. **Verificación de no-filtración**: mantener las palabras clave prohibidas exclusivamente en `backend/content/challenge-keywords.local.txt` (fuera de git) y comprobar que no aparezcan ni en `frontend/dist/assets/*.js` ni en el historial tras la limpieza de Fase 10.
5. **Logs seguros**: `ChallengeContent` (`backend/app/services/challenge_content.py`) mantiene `ConfigDict(extra="forbid", hide_input_in_errors=True)`, y tanto `cli.py` como `lambda_migrate.py` sanean errores de esquema a `loc`/`msg` sin imprimir valores de entrada.
