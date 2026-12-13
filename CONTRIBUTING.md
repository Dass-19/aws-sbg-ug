# Guía de Contribución

¡Gracias por tu interés en contribuir al portal de **AWS Student Builder Group — Universidad de Guayaquil**! Todas las contribuciones (correcciones, mejoras de accesibilidad, documentación, nuevas secciones o mejoras de infraestructura) son bienvenidas.

Antes de participar, por favor revisa nuestro [Código de Conducta](CODE_OF_CONDUCT.md).

---

## 🛠️ Flujo para contribuir

1. **Haz un fork** del repositorio y clónalo localmente.
2. **Crea una rama** desde `main` con un nombre descriptivo:
   - `feat/<descripcion>` para nuevas funcionalidades
   - `fix/<descripcion>` para correcciones
   - `docs/<descripcion>` para documentación
3. **Levanta el entorno local**:
   - Solo portal frontend:
     ```bash
     cd frontend
     npm install
     npm run dev
     ```
   - Full-stack (portal + plataforma de hackathon):
     ```bash
     docker compose -f docker/docker-compose.yml up --build
     ```
4. **Verifica tus cambios** antes de abrir el Pull Request:
   ```bash
   cd frontend && npm run build
   python -m pytest backend/tests -q   # si tocaste el backend
   ```
5. **Commits claros**: usa [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, `refactor:`, `chore:`).
6. **Abre un Pull Request** explicando qué cambia y por qué. Si afecta la interfaz visual, adjunta una captura.

---

## 🌱 ¿Quieres adaptar este portal para otro AWS SBG?

Este proyecto está publicado bajo [licencia MIT](LICENSE), así que cualquier otro **AWS Student Builder Group** puede reutilizarlo y adaptarlo libremente.

### Opción recomendada de despliegue (solo portal): AWS Amplify Gen 3

Si solo necesitas el portal comunitario (beneficios, eventos, equipo, certificaciones y guías), no necesitas desplegar el backend de hackathon ni Aurora. Conecta tu fork en **AWS Amplify Gen 3**:
1. Selecciona el directorio raíz `frontend/`.
2. Comando de build: `npm ci && npm run build` y directorio de salida: `dist`.
3. Define la variable de entorno `VITE_SITE_URL` con tu dominio (para etiquetas SEO, Open Graph y `sitemap.xml`).

### Qué archivos personalizar

| Qué cambiar | Ubicación |
| :--- | :--- |
| Identidad, textos y enlaces de comunidad | `frontend/src/data/ecosystemData.js`, `benefitsData.js`, `faqData.js` |
| Equipo organizador | `frontend/src/data/teamData.js` y `frontend/public/images/team/` |
| Eventos y talleres | `frontend/src/data/eventsData.js` y `frontend/public/images/events/` |
| SEO, Open Graph y dominio | `frontend/src/data/seoData.js` + variable `VITE_SITE_URL` |
| Firebase Auth (solo si usas el módulo de hackathon) | Copia `frontend/.env.production.example` o define `VITE_FIREBASE_*` en tu CI/CD |
| Infraestructura AWS CDK (opcional, full-stack) | `infra/cdk.json` (`sbg:resourcePrefix`, `sbg:oidcStackName`, `sbg:platformStackName`, `sbg:githubRepo`) y variables del environment en GitHub Actions (ver `infra/README.md`) |
