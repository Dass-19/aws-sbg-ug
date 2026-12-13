# Política de Seguridad

## Reportar una Vulnerabilidad

La seguridad de nuestra comunidad y de la plataforma es una prioridad. Si descubres una vulnerabilidad de seguridad en este repositorio o en el portal en producción (`aws-sbg-ug.tech`), **por favor no abras un Issue público**.

Reporta el hallazgo de forma privada mediante una de estas vías:

1. **GitHub Security Advisories** (recomendado): usa la pestaña **Security → Advisories → Report a vulnerability** en este repositorio.
2. **Contacto directo con el equipo**: a través del canal oficial en [aws-sbg-ug.tech/contact](https://aws-sbg-ug.tech/contact), indicando el asunto `[SECURITY]`.

### Qué incluir en tu reporte

- Descripción clara del problema y su impacto potencial.
- Pasos para reproducirlo o prueba de concepto mínima.
- Archivos, rutas o endpoints involucrados.

Nos comprometemos a acusar recibo del reporte lo antes posible y coordinar la corrección antes de cualquier divulgación pública.

## Buenas Prácticas para Contribuidores

- Nunca subas claves de API privadas, credenciales AWS, archivos `.env` reales ni datos personales (correos privados, teléfonos) en commits o Pull Requests.
- Para pruebas locales con el backend, utiliza únicamente el modo sandbox (`ENVIRONMENT=development`) y datos ficticios.
