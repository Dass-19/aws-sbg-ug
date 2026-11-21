# Contenido del Reto (fuera de git)

El enunciado real del reto **nunca** se versiona en el repositorio ni se empaqueta en imágenes Docker ni en el bundle del frontend.

## Uso local (desarrollo)

1. Copia `challenge.example.json` a `challenge.local.json` (ignorado por `.gitignore` y `.dockerignore`):
   ```bash
   cp backend/content/challenge.example.json backend/content/challenge.local.json
   ```
2. Edita `backend/content/challenge.local.json` con el título, descripción y reglas reales.
3. Valida sin escribir (`--dry-run`) y luego carga en la base local:
   ```bash
   python -m app.cli load-challenge --file backend/content/challenge.local.json --dry-run
   python -m app.cli load-challenge --file backend/content/challenge.local.json
   ```
4. Para probar desbloqueo o cierre en desarrollo (`ENVIRONMENT=development`):
   ```bash
   python -m app.cli set-event-dates --release 2026-11-20T09:00:00-05:00 --deadline 2026-11-20T18:00:00-05:00
   ```

## Producción (AWS)

1. El administrador guarda el JSON en Secrets Manager (`sbg-ug/challenge-content`):
   ```bash
   aws secretsmanager create-secret --name sbg-ug/challenge-content --secret-string file://backend/content/challenge.local.json
   ```
2. La Lambda de migraciones (`sbg-ug-migrate`) ejecuta `{"action": "load_challenge"}` tras correr `upgrade`.
