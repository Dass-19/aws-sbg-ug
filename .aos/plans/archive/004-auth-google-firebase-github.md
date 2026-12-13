---
id: 202611201900
type: plan
status: completed
closed: 2026-11-22
priority: high
tags: [plan/security, plan/feature, auth, firebase, hackathon]
created: 2026-11-20
---

# Plan: Autenticación (Google + Firebase): validación, seguridad y proveedor GitHub

> **Objetivo (Definition of Done)**:
> 1. Se conoce **con mediciones** dónde se va el tiempo entre el clic en "Continuar con Google" y la pantalla de selección de cuenta, y se aplica la corrección que la medición justifique.
> 2. Cada hallazgo de seguridad del login (sección "Hallazgos") queda corregido con su test, mitigado con justificación escrita o aceptado por el usuario.
> 3. La configuración de Firebase/GCP (dominios autorizados, proveedores, clave de API, protección de enumeración) queda revisada con la checklist de la Fase 2 y su evidencia.
> 4. El inicio de sesión con GitHub funciona en local y en producción, con vinculación de cuentas que comparten email, y está especificado en el PRD/TRD antes de implementarse.
> 5. Revisión adversarial 4R con recibo sobre el diff final.

> **Riesgo (ADR-008)**: **Alto** (seguridad y frontera de confianza; entrega del 23-ene-2027). **Estado**: análisis hecho el 2026-11-20; **no hay código cambiado**. Nada de esta lista se ejecuta sin la orden del usuario.
> **Relación con otros planes**: depende de la Fase 4 del plan 002 en dos puntos: **4F.3 / D8** (usuarios con email sin verificar), que choca con GitHub (ver G3), y **4A** (infraestructura de tests), que estos tests reutilizan. Las tareas de infraestructura (proxy `/__/auth`, CSP) se despliegan con el plan 003.
> **Specs**: PRD/TRD `001-hackathon-management-platform` (PRD §3.1 Autenticación, CA-1; TRD §2 RBAC, §7.13). GitHub exige enmendar ambos (Fase 5).

> ### ⚠️ Regla de arranque (instrucción del usuario, 2026-11-20)
> Cuando el usuario diga que se empieza este plan, **lo primero es consultarle todas las decisiones abiertas** de la sección "Decisiones pendientes" (A1–A8 y G1–G4), una por una o agrupadas, mostrando las opciones y la recomendación de cada una. **No se ejecuta ninguna fase** (ni siquiera la Fase 0) hasta tener sus respuestas registradas en esa sección con fecha. Las recomendaciones de este documento son propuestas, no decisiones tomadas.

---

## Lectura rápida

| Fase | Qué resuelve | Bloqueada por | Quién |
|---|---|---|---|
| 0 Medición | Por qué tarda en aparecer la selección de cuenta | Nada (local); el entorno desplegado no existe hoy | agente |
| 1 Hallazgos de código | Correcciones de seguridad del login en frontend y backend | Decisiones A1–A4 | agente |
| 2 Consola Firebase/GCP | Configuración que no está en el repo | Nada | **usuario** (el agente da la checklist) |
| 3 Rendimiento | Corrección de la lentitud según la Fase 0 | Fase 0 y decisión A5 | agente + despliegue (plan 003) |
| 4 Verificación | `live-verify` + revisión 4R | Fases 1–3 | agente |
| 5 GitHub | Nuevo proveedor con vinculación de cuentas | Fase 1 y decisiones G1–G4 | agente + usuario (OAuth App) |

**Orden recomendado**: 2 (en paralelo, es configuración) → 0 → 1 → 3 → 4 → 5. GitHub va al final porque reutiliza las correcciones de la Fase 1 (refresco de token, manejo de errores, política de email) y la deja aislada en su propio diff.

---

## Cómo funciona hoy (verificado en el código, 2026-11-20)

- **Frontend**: `frontend/src/services/firebase.js` inicializa Firebase con `getAuth(app)` y `GoogleAuthProvider` con `prompt: 'select_account'`. `frontend/src/context/AuthContext.jsx` usa `signInWithPopup` (línea 83), email/contraseña (95, 107) y un `devLogin` con tokens `dev:...` (121-169). `AuthProvider` envuelve toda la app (`App.jsx:39`), así que Firebase Auth se carga en todas las páginas, también en las públicas del portal.
- **Configuración**: proyecto Firebase `clubug`, `authDomain = clubug.firebaseapp.com` (`frontend/.env.production`). La app se sirve desde otro dominio (CloudFront), así que el login es **cross-site**: la ventana emergente y el iframe oculto de Firebase viven en `clubug.firebaseapp.com`.
- **Backend**: `backend/app/core/auth.py` verifica el ID token con `google.oauth2.id_token.verify_firebase_token` (firma, `aud = FIREBASE_PROJECT_ID`, emisor, expiración) usando una sesión HTTP con caché de certificados (`cachecontrol`, `requirements-prod.txt`). Crea o vincula el usuario en `get_current_user` (líneas 81-153); vincula por email solo si `email_verified is True`. Los tokens `dev:` solo se aceptan con `ENVIRONMENT=development` (por defecto `production`, `config.py:13`).
- **Cabeceras**: CloudFront aplica CSP, HSTS, `X-Frame-Options: SAMEORIGIN`, `nosniff` y `Permissions-Policy` (`infra/stacks/platform_stack.py:305-350`). No hay `Cross-Origin-Opener-Policy`, lo cual es correcto para `signInWithPopup`.

---

## Hallazgos (análisis estático; ninguno verificado aún en vivo)

Severidad estimada. Cada uno indica archivo:línea, escenario y corrección propuesta. Se confirman en la Fase 1 con un test RED antes de corregir.

### S1. El token no se renueva: a la hora, todas las llamadas a la API fallan — **alta**
- `AuthContext.jsx:64,84,96,108` obtiene `getIdToken()` una sola vez y lo guarda en el estado `token`; nadie lo renueva. Los ID tokens de Firebase caducan a la hora y `onAuthStateChanged` no se dispara al renovarse.
- Escenario: el día del evento (09:00–18:00) un jurado inicia sesión a las 14:00. A las 15:00 su rúbrica responde 401 "Token de autenticación inválido o expirado"; el Stage Mode, abierto desde antes, no carga el podio.
- Corrección: usar `onIdTokenChanged` o, mejor, pedir `auth.currentUser.getIdToken()` en cada llamada (el SDK devuelve el token en caché y lo renueva si le quedan menos de 5 minutos) dentro de `hackathonApi.js`; ante un 401, reintentar una vez con `getIdToken(true)`.

### S2. Sesión "dev" restaurable desde `localStorage` en producción — **media**
- `AuthContext.jsx:37-58` restaura `sbg_dev_session` de `localStorage` sin comprobar el entorno, y `devLogin` (121-169) incluye un perfil simulado sin conexión con rol arbitrario. El botón solo se pinta con `import.meta.env.DEV` (`AuthModal.jsx:479`), pero el código de restauración y `devLogin` sí van en el bundle de producción.
- Escenario: cualquiera escribe en la consola `localStorage.sbg_dev_session = '{"profile":{"role":"organizer"},...}'` y ve la interfaz de organizador. El backend rechaza los tokens `dev:` en producción, así que **no hay acceso a datos**, pero sí a pantallas y textos internos (y al reto, cuando la vista de organizador lo muestre con datos del cliente).
- Corrección: envolver la restauración, `devLogin` y el perfil simulado en `if (import.meta.env.DEV)` para que Vite los elimine del build; test de build: `grep -r "sbg_dev_session" frontend/dist` → 0.

### S3. Fallos del backend silenciados: el usuario parece autenticado sin serlo — **media**
- `syncWithBackend` (`AuthContext.jsx:23-33`) captura cualquier error y devuelve `null`, pero `isAuthenticated = !!token` (línea 190) ya es `true`.
- Escenario: `/auth/sync` responde 401 (proyecto mal configurado), 403 (email sin verificar, D8 del plan 002) o 409 (correo ya registrado). La interfaz muestra al usuario como conectado, sin perfil, y cada pantalla falla por su cuenta.
- Corrección: `isAuthenticated` depende del perfil del backend; ante 401/403/409, cerrar la sesión de Firebase y mostrar el mensaje del backend en el modal.

### S4. Usuarios anónimos o de proveedores no previstos crean cuentas — **media (depende de la consola)**
- `get_current_user` (`auth.py:124-131`) crea un usuario para **cualquier** token válido del proyecto. Si en la consola está activado el inicio de sesión anónimo (o cualquier proveedor que no queremos), su token no trae email y se crea `uid@hackathon.local`.
- Corrección: comprobar `claims["firebase"]["sign_in_provider"]` contra una lista permitida (`google.com`, `password`, y `github.com` tras la Fase 5) y responder 403 en otro caso. Además, desactivar en la consola todo proveedor no usado (Fase 2).

### S5. Reglas de vinculación por email y rol desde claims — **media**
- `auth.py:111-121`: al vincular por email verificado se sobrescriben `full_name` y `role` con lo que traiga el token. Hoy los roles `judge`/`organizer` se asignan a mano (no hay endpoint ni CLI). Si alguien asigna custom claims en Firebase, el rol cambia solo en el primer vínculo y luego deja de sincronizarse.
- Corrección (decisión A3): una única fuente de rol, la tabla `users`, con un comando `python -m app.cli set-role <email> <rol>` (registrado en logs); el backend ignora el claim `role`.

### S6. CSP con `script-src 'unsafe-inline'` — **media**
- `platform_stack.py:313` y `vercel.json`. Con un XSS, un script inyectado puede leer el token de Firebase (IndexedDB) y operar como el usuario. Hoy no hay `dangerouslySetInnerHTML` en `frontend/src` (bien), pero la CSP no protege si aparece uno.
- Corrección: comprobar si `index.html` necesita scripts en línea; si no, quitar `'unsafe-inline'` de `script-src` (o usar un hash). Mantener `https://apis.google.com` (Firebase lo usa para el popup).

### S7. Persistencia local en equipos compartidos — **baja (decisión A2)**
- Firebase usa `browserLocalPersistence` por defecto: la sesión sobrevive al cerrar el navegador. En laboratorios de la universidad o en el puesto de acreditación, el siguiente usuario hereda la sesión si el anterior no cerró sesión.
- Opciones: (a) `browserSessionPersistence` (se cierra con el navegador); (b) mantener local y añadir "Cerrar sesión" visible y cierre automático para organizadores.

### S8. Mensajes de error crudos de Firebase — **baja**
- `AuthModal.jsx:47` muestra `err.message` (p. ej. "Firebase: Error (auth/popup-closed-by-user)"). No filtra información sensible, pero confunde y no distingue "popup bloqueado" de "cuenta existe con otro proveedor" (necesario para GitHub).
- Corrección: mapa de `err.code` → mensaje en español.

### S9. Sin comprobación de revocación — **baja (aceptable)**
- `verify_firebase_token` no comprueba si el usuario fue deshabilitado o si se revocaron sus tokens: un token robado sigue valiendo hasta una hora. Revocar exige el Admin SDK con credenciales de GCP, que no hay en Lambda (`auth.py:36-38`).
- Propuesta: aceptar y documentar; mitigación operativa: bloquear al usuario en la tabla `users` (campo `disabled`, decisión A4) para corte inmediato.

### S10. Cerrar la ventana de Google deja el modal en "Procesando…" varios segundos y luego muestra un error crudo — **media (UX, observado en vivo)**
- **Evidencia del usuario (2026-11-20, local `localhost:5173`, navegador Brave)**: con la configuración real de Firebase, la ventana emergente abre y muestra "Choose an account — to continue to clubug.firebaseapp.com". Al cerrarla sin elegir cuenta, el modal se queda en "Procesando…" (botón de email deshabilitado y botón de Google inactivo) y **tarda varios segundos** en mostrar `Firebase: Error (auth/popup-closed-by-user).`
- **Causas en el código**:
  - El SDK no recibe un evento al cerrarse la ventana: lo detecta comprobando periódicamente `popup.closed` y espera un margen antes de rechazar la promesa con `auth/popup-closed-by-user`. Mientras tanto la interfaz no puede saber que se canceló. (Duración exacta por navegador: se mide en la Fase 0; en Brave/Chrome la política COOP de `accounts.google.com` puede alargarla.)
  - `AuthModal.jsx:34` usa un único `isSubmitting` para Google y para el formulario de email (líneas 290 y 410-416), así que el clic en Google bloquea también el formulario y muestra "Procesando…" en el botón equivocado.
  - `AuthContext.loginWithGoogle` (líneas 80-90) pone el `loading` global en `true` durante toda la espera.
  - `AuthModal.jsx:47` muestra `err.message` tal cual (S8).
- **Corrección propuesta**:
  - Estado de carga **separado** por método (`googlePending`, `emailPending`); el formulario de email sigue usable mientras la ventana de Google está abierta.
  - Mientras la ventana está abierta, el botón de Google muestra "Esperando a Google… · Cancelar". "Cancelar" (o volver a enfocar la pestaña de la app sin resultado tras unos segundos) restablece el modal al instante sin esperar a Firebase, y se ignora el resultado tardío de esa promesa.
  - Mapa de códigos: `auth/popup-closed-by-user` y `auth/cancelled-popup-request` → **sin mensaje de error** (es una cancelación del usuario); `auth/popup-blocked` → "Tu navegador bloqueó la ventana de Google; permite ventanas emergentes para este sitio"; `auth/network-request-failed` → "Sin conexión con Google, inténtalo de nuevo"; resto → mensaje genérico y el código en consola.
  - No poner el `loading` global hasta que exista un usuario de Firebase (es decir, después de elegir la cuenta).
- **Verificación**: `live-verify` en Chrome, Brave, Firefox y Safari/WebKit: abrir y cerrar la ventana sin elegir cuenta → el modal vuelve a estado normal en ≤ 1 s tras pulsar "Cancelar" y sin mensaje de error; ventana bloqueada → mensaje en español.

### Observación: la pantalla de Google dice "to continue to clubug.firebaseapp.com"
- Es el `authDomain` actual. Para participantes resulta poco reconocible. Dos ajustes, complementarios:
  - En Google Cloud → **Pantalla de consentimiento OAuth (Branding)**: nombre de la app "AWS Student Builder Group UG", logo, correo de soporte y dominio autorizado. Lo hace el usuario (añadido a la Fase 2 como 2.8).
  - Con **A5** (dominio propio para `/__/auth`), el texto pasa a mostrar el dominio de la comunidad.

### Lo que está bien (no tocar)
- Verificación de firma, audiencia, emisor y expiración en el backend; falla cerrado sin `FIREBASE_PROJECT_ID` (`auth.py:39-45`).
- Tokens `dev:` imposibles en producción (por defecto `ENVIRONMENT=production` y la IaC lo fija).
- Vinculación por email solo con `email_verified` (`auth.py:105-111`).
- Caché de certificados de Google entre invocaciones (`auth.py:65-78`).
- Sin `Cross-Origin-Opener-Policy` que rompa el popup; `frame-src` incluye el `authDomain`.
- La configuración web de Firebase en `frontend/.env.production` es pública por diseño (no es un secreto).

---

## Lentitud al mostrar la selección de cuenta: hipótesis a medir

Lo que pasa entre el clic y la pantalla de Google con `signInWithPopup` y `authDomain` en otro dominio (flujo documentado del SDK; tiempos por medir):
1. El SDK abre la ventana emergente (vacía).
2. En la página, si es la primera vez, descarga el cargador de `https://apis.google.com` e inicializa un **iframe oculto** desde `https://clubug.firebaseapp.com/__/auth/iframe`, y espera a que responda.
3. La ventana emergente navega a `https://clubug.firebaseapp.com/__/auth/handler?...`, que carga su propio JavaScript y redirige a `accounts.google.com`.
4. Google muestra la selección de cuenta (`prompt=select_account`).

| # | Hipótesis | Cómo se confirma | Corrección si se confirma |
|---|---|---|---|
| L1 | El paso 2 (cargador de `apis.google.com` + iframe en otro dominio) se hace en el clic y cuesta segundos en redes lentas | Traza de red (HAR) del clic con Playwright: tiempo hasta `__/auth/iframe` listo y hasta que la emergente navega | Precargar: inicializar Auth con `initializeAuth(app, { persistence, popupRedirectResolver: browserPopupRedirectResolver })` y disparar la inicialización del resolver al abrir el modal, no al hacer clic |
| L2 | El paso 3 en otro dominio (handler + bloqueo de almacenamiento de terceros en Chrome/Safari/Firefox) añade latencia o reintentos | HAR de la emergente; comparar Chrome normal, incógnito y Safari | Servir `/__/auth/*` desde nuestro propio dominio con un comportamiento de CloudFront que reenvíe a `clubug.firebaseapp.com` y poner `authDomain` = nuestro dominio (opción "proxy" de la guía oficial de Firebase) |
| L3 | La lentitud percibida no es Google sino lo de después: `/auth/sync` con Lambda en frío dentro de la VPC + Aurora Serverless reanudándose desde 0 ACU (decenas de segundos), mientras el modal sigue en "cargando" | Medir por separado: clic → selección de cuenta, y selección → modal cerrado; logs de duración de Lambda | Según **A6**: cola de altas con correo, reintentos o híbrido; mínimo de ACU > 0 en modo evento (plan 003 / ADR-009) |
| L4 | El bundle principal carga Firebase Auth en todas las páginas y retrasa la interacción en móviles | `npm run build` + análisis de chunks; Lighthouse de la portada | Separar Firebase en su propio chunk y cargarlo de forma diferida al abrir el modal o al entrar a `/hackathon` |

> El usuario reporta que la demora fue **antes** de ver la selección de cuenta, lo que apunta a L1/L2. L3 se mide igual porque afecta a la experiencia completa.

---

## Fases de Ejecución

### Fase 0: Medición (no cambia código)
> **Prerrequisito de entorno (revisado 2026-11-20)**: no existe ningún archivo `.env` con secretos ni en git (ninguna rama ni commit: solo `backend/.env.example` y `frontend/.env.production`, ambos sin secretos) ni en el disco (no hay `backend/.env` ni `frontend/.env.development`). Consecuencias para probar Google en local:
> - Vite en modo desarrollo **no** lee `frontend/.env.production`; sin `frontend/.env.development.local` usa la configuración simulada de `firebase.js:17-22` y el login real con Google falla. Crear `frontend/.env.development.local` (ignorado por `.gitignore:21`) copiando los valores públicos de `.env.production`.
> - El backend necesita `FIREBASE_PROJECT_ID=clubug` para verificar tokens reales; `backend/.env.example` no lo incluye. Crear `backend/.env` (ignorado por `.gitignore:18`) desde el ejemplo y añadirlo; además, añadir `FIREBASE_PROJECT_ID=` al `.env.example` (tarea de código, Fase 1).
> - **Origen de la configuración en Vercel** (aclarado con el usuario, 2026-11-20): en el despliegue de Vercel los valores `VITE_FIREBASE_*` estaban en las *Environment Variables* del proyecto de Vercel, no en git (`frontend/.env.production` se versionó después, en el commit del despliegue AWS). Se pueden bajar a local con `vercel env pull frontend/.env.development.local` o copiarlos de `.env.production` (son los mismos valores públicos). El backend nunca usó una credencial secreta de Firebase: en el primer commit usaba `firebase_admin` solo con el ID del proyecto y hoy verifica con los certificados públicos de Google.
> - **Evidencia del usuario sobre Vercel**: el login con Google funcionaba hasta elegir la cuenta y fallaba después porque no había base de datos detrás. Confirma que la parte Firebase/Google funciona y que el fallo era del backend, y muestra el hallazgo **S3** en la práctica: el frontend debe mostrar ese error en lugar de dejar a la persona "medio conectada".
> - Ninguno de los dos archivos contiene secretos: la configuración web de Firebase es pública y `DATABASE_URL` apunta al Postgres local de `docker-compose`. Los únicos secretos reales del proyecto (credenciales de Aurora, token de origen, contenido del reto, SMTP) viven o vivirán en Secrets Manager.
- [x] 0.1 Script de Playwright en `.aos/evidence/004/measure_google_popup.mjs` ejecutado contra Vite local (`http://localhost:5173`) con la configuración real de Firebase (`frontend/.env.development.local`). HARs y captura `popup-chrome.png` guardados en `.aos/evidence/004/`.
- [x] 0.2 Corridas en Chrome (`channel: chrome`, 3 corridas) y Edge (`channel: msedge`, 3 corridas). *(Firefox y WebKit no tenían binarios descargados en caché de Playwright.)*
- [x] 0.2b Medición S10 (cierre del popup sin elegir cuenta → rechazo `auth/popup-closed-by-user`): **`> 12 000 ms`** en las 6 corridas (timeout de 12 s superado con el modal congelado en "Procesando…").
- [x] 0.3 Medición L4: `index-DfnBhu9T.js` pesa **`319.07 kB`** (`85.67 kB` gzip) e incluye `firebase/auth` (`firebaseapp.com`) en el chunk inicial de la portada. *(Además S2 verificado: `0` coincidencias de `sbg_dev_session|dev_organizer|mock_qr_hash` en `frontend/dist/assets/*.js`.)*
- [ ] 0.4 Cuando exista un entorno desplegado (plan 003), repetir 0.1 contra CloudFront y medir L3 (cold start de Lambda + Aurora).
- [x] 0.5 Confirmado en documentación de Firebase Auth: GitHub **no** se considera proveedor de correo verificado de confianza (`email_verified` llega `false` en cuentas nuevas y puede usar correo privado `users.noreply.github.com`). Confirma **G3 = (c)**.
- **Gate 0** *(cumplido en local el 2026-11-20)*:
  | Navegador | Corrida | `apis.google.com` | `__/auth/iframe` | `__/auth/handler` | `accounts.google.com` | Cierre → rechazo (S10) |
  |---|---:|---:|---:|---:|---:|---:|
  | Chrome | 1 | 618 ms | 993 ms | 1015 ms | **2748 ms** | > 12 000 ms |
  | Chrome | 2 | 1025 ms | 1338 ms | 1500 ms | **3001 ms** | > 12 000 ms |
  | Chrome | 3 | 683 ms | 966 ms | 1056 ms | **2490 ms** | > 12 000 ms |
  | Edge | 1 | 846 ms | 1212 ms | 1451 ms | **3043 ms** | > 12 000 ms |
  | Edge | 2 | 756 ms | 1092 ms | 1239 ms | **2674 ms** | > 12 000 ms |
  | Edge | 3 | 773 ms | 1043 ms | 1269 ms | **2849 ms** | > 12 000 ms |
  - **Hipótesis**: **L1 confirmada** (~1.0–1.3 s cargando `apis.google.com` + `__/auth/iframe` al hacer clic), **L2 confirmada** (~1.4–1.7 s en redirección cross-site), **L3 pendiente de 0.4**, **L4 confirmada** (`319 kB` en chunk inicial). **S10 confirmada** (> 12 s tras cerrar popup).

### Fase 1: Correcciones de seguridad (código; tests primero)
- [x] 1.1 S1: token siempre fresco en `hackathonApi.js` + reintento único ante 401 (`onIdTokenChanged` + `auth.currentUser.getIdToken()`). *(A1=a.)*
- [x] 1.2 S2: código `dev` solo en desarrollo. Evidencia: búsqueda de `sbg_dev_session|dev_organizer|mock_qr_hash` en `frontend/dist/assets/*.js` → **`0` coincidencias**.
- [x] 1.3 S3: `isAuthenticated: Boolean(token && userProfile)` desde el perfil del backend; cierre de sesión de Firebase y propagación del mensaje ante `401`/`403`/`409`.
- [x] 1.4 S4: `ALLOWED_SIGN_IN_PROVIDERS = {"google.com", "password", "github.com"}` en `backend/app/core/auth.py`. Tests RED→GREEN: `test_anonymous_provider_rejected`, `test_unknown_provider_rejected`, `test_google_and_password_accepted`.
- [x] 1.5 S5: el backend ignora el claim `role` fuera de `dev:`; CLI `python -m app.cli set-role`. Tests RED→GREEN: `test_role_claim_ignored_on_create_and_link`, `test_cli_set_role_and_disabled_user_rejected`. *(A3=a.)*
- [x] 1.6 S6: `'unsafe-inline'` eliminado de `script-src` en `infra/stacks/platform_stack.py` y `vercel.json` (`frontend/index.html` verificado con 0 scripts inline).
- [x] 1.7 S7/S8/S9 según A2=(b) (`browserSessionPersistence` para `organizer`/`judge`/`admin`, `browserLocalPersistence` para `participant`) y A4=(a) (migración `20261120_0003_user_disabled_and_github_login.py`, columna `disabled`, CLI `set-disabled`, `403` inmediato) + `FIREBASE_PROJECT_ID=clubug` en `backend/.env.example`.
- [x] 1.8 S10: estados separados (`googlePending`, `githubPending`, `emailPending`), botón `"Cancelar"` instantáneo (`102 ms` vs `> 12 000 ms` previo), cancelaciones sin error rojo y mapa `getFirebaseAuthErrorMessage` en español (`firebase.js`, `AuthModal.jsx`, `AuthContext.jsx`).
- **Gate 1** *(cumplido el 2026-11-20)*: SQLite `116 passed, 2 skipped`, PostgreSQL 16 `118 passed`, build Vite OK (`S2 hits: 0`), `semgrep` `0 findings`.

### Fase 2: Configuración de Firebase/GCP (la hace el usuario; checklist)
> Estado según capturas del usuario del 2026-11-20.
- [x] 2.1 **Dominios autorizados** (Authentication → Configuración → Dominios autorizados): hoy `localhost`, `clubug.firebaseapp.com`, `clubug.web.app` (los tres por defecto). El dominio CloudFront antiguo **ya no está**. Pendiente al volver a desplegar: **añadir el dominio de producción** (el de CloudFront o el propio); sin él, el login falla en producción con `auth/unauthorized-domain`. `clubug.web.app` puede quedarse (es de Firebase Hosting, sin uso) o quitarse.
- [x] 2.2 **Proveedores** (actualizado 2026-11-20): **Google** y **Email/Contraseña** activos en Firebase Console (sin Email link passwordless). Anónimo desactivado. GitHub se activa con la OAuth App (5.2). Decisión **A7 = (a)**.
- [x] 2.3 **Protección de enumeración de emails** activada (captura 2026-11-20, Settings → User actions). En la misma pantalla: "Enable create (sign-up)" activo (necesario) y **"Enable delete" activo**: una persona puede borrar su cuenta de Firebase desde el cliente y su fila en `users` queda huérfana (equipo, entrega). **Resuelto 2026-11-20: el usuario desactivó "Enable delete"** (las bajas las gestiona un organizador).
- [x] 2.4 **Una cuenta por email** ("Link accounts that use the same email") activado (captura 2026-11-20, Settings → User account linking).
- [ ] 2.5 **Clave de API web** (Google Cloud Console → APIs y servicios → Credenciales), estado actual:
  - Restricción de API: **correcta**, solo `Identity Toolkit API` y `Token Service API`.
  - **Actualización 2026-11-20**: el usuario añadió `localhost` a la lista de sitios web. Comprobar en la Fase 0 que el valor cubre el puerto de Vite (`http://localhost:5173/*`); falta todavía el dominio de producción al volver a desplegar.
  - Restricción de sitios web (estado de la captura, antes del cambio): solo admitía `https://clubug.firebaseapp.com/*`. Las llamadas de login las hace el navegador desde el origen de la app, así que con esta lista **se bloquean** las peticiones desde `http://localhost:5173` (desarrollo) y desde el dominio de producción (error `API_KEY_HTTP_REFERRER_BLOCKED` / `auth/requests-from-referer-...-are-blocked`). Añadir:
    - `http://localhost:5173/*` (y `http://127.0.0.1:5173/*` si se usa);
    - `https://<dominio de producción>/*` al volver a desplegar;
    - mantener `https://clubug.firebaseapp.com/*` (lo usa la ventana emergente de Firebase).
  - Evidencia esperada: login con Google funcionando en local tras el cambio.
- [x] 2.6 **Política de contraseñas**: validación en caliente ≥ 8 caracteres implementada en `AuthModal.jsx` (junto con validación en vivo de nombre y correo); la validación server-side de Firebase Spark permanece en 6 por defecto (Identity Platform opcional).
- [x] 2.7 Plantillas de email en español (`Spanish (Latin America)`) y SMTP propio configurado en Firebase Console (`awssbgug@gmail.com` · `smtp.gmail.com:587` · `STARTTLS`, evidencia captura 2026-11-20); variables SMTP opcionales añadidas a `backend/.env.example`, `backend/.env` local y `backend/app/core/config.py`. *(Actualizar URL de acción al dominio propio cuando se complete A8.)*
- [ ] 2.8 **Marca de la pantalla de consentimiento** (Google Cloud → Google Auth Platform → Información de la marca; el enlace "Pantalla de consentimiento" lleva ahí). Estado según captura del 2026-11-20: nombre `clubUG`, correo de asistencia **personal** del usuario, sin logo y con el aviso "La información de tu marca debe verificarse antes de que se pueda mostrar a los usuarios". Por eso Google muestra hoy "to continue to clubug.firebaseapp.com" en lugar del nombre.
  - Nombre: "AWS Student Builder Group UG" (o el que prefiera la comunidad).
  - Correo de asistencia: el Gmail del SBG en lugar del personal, porque **se muestra a todos los participantes** en la pantalla de Google. El desplegable solo ofrece la cuenta con la que se entra a la consola o grupos de Google que esa cuenta administra: hay que añadir la cuenta del SBG como propietaria/editora del proyecto o crear un grupo.
  - Logo (120×120, ≤ 1 MB): al subirlo, la app pasa a requerir **verificación de marca**.
  - **Verificación de marca** (botón "Verificar la marca"): Google pide página principal y política de privacidad publicadas en un **dominio autorizado propio**, verificado en Google Search Console. El dominio aleatorio de CloudFront no sirve; `clubug.firebaseapp.com`/`clubug.web.app` son de Firebase y no son de la comunidad. **Depende de tener dominio propio** (mismo prerrequisito que A5). Los plazos de revisión de Google pueden ser de días: si se quiere el nombre visible el 23-ene-2027, empezar con margen. Requisitos exactos a confirmar en la documentación de Google al ejecutar esta tarea.
  - Mientras no haya marca verificada, el texto "clubug.firebaseapp.com" seguirá apareciendo; no bloquea el login.
- **Gate 2**: capturas de cada pantalla en `.aos/evidence/004/console/` (sin claves visibles).

### Fase 3: Corrección de la lentitud (según la Fase 0)
- [x] 3.1 L1 confirmado: `initializeAuth` con `browserPopupRedirectResolver` + `preloadAuthPopup()` (`preconnect` + resolver init al abrir `AuthModal.jsx`). Medición post-fix Chrome caché fría: `2177 ms` (vs `2748–3001 ms` previo).
- [ ] 3.2 L2 (A5=a): proxy `/__/auth/*` en CloudFront — pendiente de definir dominio propio (A8) y despliegue (plan 003).
- [ ] 3.3 L3 (A6=c): cola híbrida SQS + SMTP Gmail SBG — pendiente de medición 0.4 tras despliegue (plan 003).
- [x] 3.4 L4 confirmado: chunk `vendor-firebase` en `frontend/vite.config.js` (`index-*.js` bajó de `319.07 kB` → `155.92 kB`, `-51%`; `vendor-firebase`: `172.78 kB` / `28.72 kB` brotli).
- **Gate 3 (local)** *(cumplido el 2026-11-20)*: `preloadAuthPopup` + chunk `vendor-firebase` verificados en build y Playwright; 3.2/3.3 quedan para cuando exista dominio propio y despliegue AWS.

### Fase 4: Verificación
- [x] 4.1 `live-verify` local (`verify_plan004.mjs`): Google popup (`2177 ms`), formulario email habilitado durante espera OAuth, botón `"Cancelar"` instantáneo (`102 ms`, `0` errores rojos), GitHub popup abriendo contra `clubug.firebaseapp.com`, `0 pageErrors`.
- [x] 4.2 Revisión de seguridad y contrato: `test_contract_drift.py` 2/2, `test_auth_security_and_github.py` 7/7, `test_migration.py` (incluye `0003` en SQLite y Postgres 16 `118 passed`), `semgrep` `0 findings`, `S2 hits: 0`.
- [x] 4.3 PRD §4 actualizado con **CA-12** y su evidencia.

### Fase 5: Inicio de sesión con GitHub (feature; spec primero)
- [x] 5.1 PRD §4 (**CA-12**), TRD (**§7.15**) y contrato `hackathon.openapi.yaml` (`github_login` en `UserProfile`, `UserUpdate`, `TeamMemberPublic`) actualizados antes del código.
- [x] 5.2 **Usuario** *(completado 2026-11-20)*: OAuth App creada en GitHub con callback `https://clubug.firebaseapp.com/__/auth/handler` y proveedor **GitHub** habilitado en Firebase Console (`clubUG`). *(Al definir dominio propio en A8/A5, añadir `https://<dominio>/__/auth/handler` como segunda Redirect URI.)*
- [x] 5.3 Frontend: `GithubAuthProvider` con scope `user:email` y botón `"Continuar con GitHub"` en `AuthModal.jsx`.
- [x] 5.4 Vinculación (G1=b, G2=a, G4=a): manejo de `auth/account-exists-with-different-credential` con `pendingGithubCredential` + `linkWithCredential` en `AuthContext.jsx`, y botón `"Vincular cuenta de GitHub"` + `@github_login` en `UserQrModal.jsx`.
- [x] 5.5 Backend: `github.com` en `ALLOWED_SIGN_IN_PROVIDERS` (S4), política G3=(c) y persistencia de `github_login` en `PATCH /auth/me`.
- [x] 5.6 Tests RED→GREEN: `test_github_unverified_new_user_rejected_g3c` y `test_github_linked_user_accepted_and_updates_github_login` pasando en SQLite y Postgres 16; popup GitHub verificado en vivo.
- **Gate 5** *(cumplido el 2026-11-20)*: CA-12 con evidencia automática y live-verify.

---

## Propuesta del usuario: cola de altas cuando los servicios están dormidos o saturados (2026-11-20)

**Idea**: cuando la persona elige su cuenta, el alta en nuestro backend no se hace en ese momento sino que pasa a una **cola**. El modal muestra "Te enviamos un correo para validar tu cuenta" y la persona inicia sesión desde ese correo cuando su cuenta ya esté lista.

**Qué resuelve y qué no**
- La selección de cuenta y la sesión de Firebase **no dependen de nuestro backend**: Google y Firebase nunca están "dormidos". Lo que puede tardar es lo nuestro después de elegir la cuenta: Lambda en frío dentro de la VPC (segundos) y, sobre todo, Aurora Serverless reanudándose desde 0 ACU (del orden de decenas de segundos), o una ráfaga de altas al abrir inscripciones.
- Por tanto la cola ataca la hipótesis **L3** (después de elegir la cuenta), no L1/L2 (antes de ver la selección de cuenta, que es lo que reportó el usuario). Las dos líneas de trabajo son complementarias.

**Diseño posible (si se elige)**
1. `POST /auth/sync` intenta el alta con un tiempo máximo corto (p. ej. 5 s). Si la base de datos no responde o está saturada, en lugar de fallar responde **202 Accepted** `{ "status": "pending" }` y publica el alta en una cola **SQS** (publicar en SQS no necesita la base de datos, así que es rápido aunque Aurora esté despertando).
2. Una Lambda trabajadora consume la cola, crea o vincula el usuario cuando la base de datos está disponible (misma lógica idempotente de `get_current_user`) y, al terminar, envía el correo "Tu cuenta está lista" con un enlace para entrar. Mensajes fallidos van a una cola de errores (DLQ) con alarma.
3. El modal, con un 202, muestra "Estamos preparando tu cuenta. Te enviamos un correo; entra desde el enlace cuando lo recibas" y cierra la sesión local hasta entonces. Para registros con email/contraseña se une al correo de verificación de Firebase (D8 del plan 002), así la persona recibe un solo mensaje.
4. El enlace del correo puede ser el **inicio de sesión por enlace de email** de Firebase (sin contraseña) o simplemente un enlace a la app que vuelve a lanzar el login.

**Costes y riesgos a tener en cuenta**
- Infraestructura nueva: SQS + DLQ + Lambda trabajadora + envío de correo. Con Amazon SES hay que verificar un dominio de envío y **pedir salida del sandbox** (en sandbox solo envía a direcciones verificadas; la aprobación puede tardar). Alternativa sin SES: usar los correos de Firebase (enlace de email), que ya están en el proyecto.
- Entregabilidad: correos de la universidad pueden ir a spam; la persona queda bloqueada hasta recibirlo. Hace falta un camino alternativo ("reintentar ahora" en el modal).
- Contrato nuevo: respuesta 202 de `/auth/sync` y su esquema; el frontend debe manejar el estado `pending` en todas las pantallas que hoy asumen perfil.
- Más pasos para el usuario en el caso lento; ninguno en el caso normal si se usa el modo híbrido.

**Canal de correo: SMTP con el Gmail de la comunidad (aporte del usuario, 2026-11-20)**
El usuario puede configurar un SMTP con la cuenta de Gmail del AWS SBG, lo que elimina la dependencia de Amazon SES y de su sandbox. Para que funcione con seguridad:
- **Credencial**: Gmail no admite la contraseña normal por SMTP; hace falta activar la verificación en dos pasos en esa cuenta y crear una **contraseña de aplicación**. Se guarda en Secrets Manager (p. ej. `sbg-ug/smtp-gmail`, con `user` y `app_password`) y solo la lee la Lambda trabajadora. **Nunca** en el repositorio, en `.env` versionados ni en variables de entorno en claro de la plantilla.
- **Conexión**: `smtp.gmail.com:587` con STARTTLS (o 465 con TLS). La Lambda trabajadora está en subred privada con NAT de salida (`platform_stack.py`, NAT OUTBOUND_ONLY), así que puede salir a Gmail; el security group debe permitir solo esa salida.
- **Límites de envío**: Gmail limita los envíos diarios (unos cientos para una cuenta personal, más para Google Workspace; comprobar el tipo de cuenta del SBG). Con 100+ participantes basta, pero la Lambda debe respetar el límite (reintentos con espera desde la cola y DLQ si se supera).
- **Remitente y entregabilidad**: el correo sale como el Gmail del SBG, lo que mejora la confianza frente a un dominio nuevo. Texto en español con el nombre de la comunidad.
- **Correos de Firebase con el mismo remitente**: en Firebase → Authentication → Templates → configuración SMTP se puede poner ese mismo SMTP para que la verificación de email y el restablecimiento de contraseña (si se activa Email/Contraseña, A7) también salgan desde el Gmail del SBG. Así la persona recibe todos los correos de un único remitente.
- **Tarea asociada (si A6 = a o c)**: el usuario crea la contraseña de aplicación y el secreto; el agente implementa el envío con `smtplib` (biblioteca estándar, sin dependencias nuevas) y un test con un servidor SMTP simulado.

**Opciones (decisión A6)**
- (a) **Cola siempre**: toda alta nueva pasa por la cola y por el correo. Lo más robusto ante picos, pero añade un correo y espera a cada persona.
- (b) **Sin cola**: reintentos automáticos con espera creciente en el frontend y mensaje "Preparando tu cuenta…", más Aurora con mínimo de ACU > 0 en las ventanas de inscripción y el día del evento. Lo más simple; depende de que la base de datos despierte en un tiempo razonable.
- (c) **Híbrido**: alta directa si responde en ≤ 5 s; si no, cola + correo como en el diseño de arriba. El caso normal no cambia y el caso lento no se pierde. **Recomendación provisional**, a confirmar con las mediciones de la Fase 0 (0.4). Canal de correo previsto: SMTP con el Gmail del SBG (ver arriba), que descarta SES.

## Decisiones pendientes (el usuario elige; hay recomendación)
> Ver "Regla de arranque": se consultan **todas** al usuario antes de empezar cualquier fase. Formato de registro: `- **Decisión:** … · **Fecha:** …` debajo de cada una.
- **A1 (S1) Renovación del token**: (a) `getIdToken()` en cada llamada + reintento ante 401 (**recomendado**, menos estado); (b) `onIdTokenChanged` actualizando el estado.
  - **Decisión:** `(a)` (`getIdToken()` dinámico + reintento único en 401, respaldado por `onIdTokenChanged`) · **Fecha:** 2026-11-20
- **A2 (S7) Persistencia de sesión**: (a) sesión del navegador para todos; (b) local para participantes y sesión para organizadores/jurados (**recomendado**: los equipos de acreditación son compartidos); (c) dejar local.
  - **Decisión:** `(b)` (local para participantes; `browserSessionPersistence` para organizadores/jurados/admin) · **Fecha:** 2026-11-20
- **A3 (S5) Fuente del rol**: (a) solo la tabla `users`, asignado con `set-role` (**recomendado**); (b) custom claims de Firebase (requiere Admin SDK con credenciales de GCP fuera de Lambda).
  - **Decisión:** `(a)` (solo tabla `users` + comando `python -m app.cli set-role`, ignorar claim `role`) · **Fecha:** 2026-11-20
- **A4 (S9) Corte de acceso inmediato**: (a) campo `disabled` en `users` comprobado en cada petición (**recomendado**, barato); (b) aceptar hasta una hora de validez del token.
  - **Decisión:** `(a)` (columna `disabled` en `users` verificada en cada petición) · **Fecha:** 2026-11-20
- **A8 Dominio propio de la comunidad**: ¿se registra/usa un dominio propio (p. ej. un subdominio de la UG o uno del SBG)? Desbloquea A5 (login desde nuestro dominio), la verificación de marca de Google (2.8) y una URL estable para CloudFront y para la OAuth App de GitHub. Opciones: (a) sí, antes del evento (**recomendado**); (b) no, mantener CloudFront + `clubug.firebaseapp.com`.
  - **Decisión:** `(a)` (sí, pendiente todavía de adquirir/definir dominio) · **Fecha:** 2026-11-20
- **A5 (L2) Dominio de autenticación**: (a) proxy `/__/auth/*` en CloudFront con `authDomain` propio (**recomendado si la Fase 0 confirma L2**; necesita dominio propio estable); (b) mantener `clubug.firebaseapp.com`.
  - **Decisión:** `(a)` (proxy `/__/auth/*` en CloudFront cuando esté listo el dominio propio de A8) · **Fecha:** 2026-11-20
- **A6 (L3) Altas con servicios dormidos o saturados**: (a) cola siempre; (b) sin cola, reintentos + ACU mínimo; (c) híbrido, cola solo si el alta directa tarda más de 5 s (**recomendado provisional**). Detalle en "Propuesta del usuario: cola de altas". Si se elige (a) o (c), antes de implementar: enmienda de PRD (CA-1) y TRD y contrato de la respuesta 202. Canal de correo: SMTP con el Gmail del SBG (propuesto por el usuario).
  - **Decisión:** `(c)` (híbrido: alta directa ≤ 5 s; si excede, `202` + cola SQS + correo SMTP Gmail SBG; confirmar tras 0.4) · **Fecha:** 2026-11-20
- **A7 (2.2) Email/Contraseña**: hoy está **desactivado** en Firebase pero la app lo ofrece. (a) activarlo en la consola y mantener login, registro, verificación (D8 del plan 002) y restablecimiento, con correos por el SMTP del SBG; (b) quitarlo de la interfaz y quedarse con Google (y GitHub en la Fase 5), lo que también elimina el problema de emails sin verificar y simplifica D8. Recomendación: (b) si todos los participantes tienen cuenta de Google o GitHub; (a) si hay estudiantes que solo usan el correo institucional sin Google. ("Enable delete" ya está desactivado.)
  - **Decisión:** `(a)` (Email/Contraseña activado en Firebase Console sin passwordless; mantener login, registro, verificación y restablecimiento) · **Fecha:** 2026-11-20
- **G1 GitHub, alcance**: (a) solo iniciar sesión; (b) además, vincular GitHub desde el perfil (**recomendado**: permite mostrar el usuario de GitHub en el equipo y en la entrega).
  - **Decisión:** `(b)` (iniciar sesión + vincular GitHub desde el perfil) · **Fecha:** 2026-11-20
- **G2 Email ya registrado con otro proveedor**: (a) vincular tras iniciar con el método anterior (**recomendado**); (b) rechazar y pedir que use su método original.
  - **Decisión:** `(a)` (vincular tras iniciar con el método previo vía `linkWithCredential`) · **Fecha:** 2026-11-20
- **G3 Email de GitHub no verificado según Firebase** (entra en conflicto con D8 del plan 002, que no crea usuarios sin email verificado): (a) aceptar cuentas de GitHub aunque `email_verified` sea falso, **sin** vincular por email y marcando el email como no verificado; (b) exigir verificación del email de GitHub por correo de Firebase antes de crear el usuario; (c) solo permitir GitHub como proveedor vinculado a una cuenta Google/email ya existente. Recomendación provisional: (c), la más segura y simple; se confirma tras la tarea 0.5.
  - **Decisión:** `(c)` (solo permitir GitHub como proveedor vinculado a una cuenta Google/email ya verificada; confirmar tras 0.5) · **Fecha:** 2026-11-20
- **G4 Datos de GitHub**: ¿se guarda el `login` de GitHub en `users` (útil para validar repositorios de las entregas)? Recomendado: sí, columna `github_login` opcional.
  - **Decisión:** `(a)` (sí, columna opcional `github_login` en `users`) · **Fecha:** 2026-11-20

## Registro de Bloqueos
- Fase 0.4 y la verificación en producción esperan a un nuevo despliegue (plan 003, orden del usuario).
- Fase 3.2 necesita un dominio propio estable para la app.
- Fase 5.2 necesita que el usuario cree la OAuth App de GitHub.
- La política de G3 debe ser coherente con D8 del plan 002 (4F.3): si se elige (a) o (b), se enmienda D8 en la misma pasada.

## Referencias
- Firebase: [Best practices for using signInWithRedirect on browsers that block third-party storage access](https://firebase.google.com/docs/auth/web/redirect-best-practices) (opciones de `authDomain` propio y proxy de `/__/auth`).
- Firebase: [Link Multiple Auth Providers to an Account Using JavaScript](https://firebase.google.com/docs/auth/web/account-linking).
- Código: `frontend/src/services/firebase.js`, `frontend/src/context/AuthContext.jsx`, `frontend/src/components/auth/AuthModal.jsx`, `backend/app/core/auth.py`, `infra/stacks/platform_stack.py:305-350`, `frontend/vercel.json`.

---

## Recibo de Revisión (RDD)
- **Candidato**: `201fc83d52916983c9cee5f18cce175d83ef26b9` (rango `183d6b6..HEAD` + árbol de trabajo) · 33 archivos · 2026-11-20 23:28 GMT-5
- **Archivos**: `.aos/contracts/http/hackathon.openapi.yaml`, `.aos/specs/001-hackathon-management-platform.{prd,trd}.md`, `backend/.env.example`, `backend/alembic/versions/20261120_0003_user_disabled_and_github_login.py`, `backend/app/api/v1/auth.py`, `backend/app/cli.py`, `backend/app/core/{auth,config}.py`, `backend/app/models/user.py`, `backend/app/schemas/{team,user}.py`, `backend/tests/{test_auth_security_and_github,test_migration}.py`, `frontend/src/{App.jsx,index.css}`, `frontend/src/components/auth/{AuthModal,RoleRoute,UserQrModal}.jsx`, `frontend/src/components/layout/Sidebar/{SidebarFlyout,SidebarNavItems}.jsx`, `frontend/src/components/sections/Hackathon/HackathonDiscoverSections.jsx`, `frontend/src/context/AuthContext.jsx`, `frontend/src/data/{hackathonData,navigationData}.js`, `frontend/src/pages/hackathon/HackathonDashboardPage.jsx`, `frontend/src/services/firebase.js`, `frontend/vite.config.js`, `infra/stacks/platform_stack.py`, `vercel.json`
- **Tier**: **alto** (riesgo nombrado: frontera de seguridad de autenticación Google/Email/GitHub, RBAC, migración de esquema `users.disabled`/`github_login`, contratos OpenAPI y entrega del evento 23-ene-2027)
- **Lentes**: **4R** (`Risk`, `Resilience`, `Readability`, `Reliability`) + verificador independiente (`adversarial-verifier`)

### Acuse
- **Candidato revisado**: `201fc83d52916983c9cee5f18cce175d83ef26b9` · tier **alto** · lentes **4R** + 2 verificadores independientes (`adversarial-verifier`)
- **Confirmados**: **16** (12 grupos deduplicados, 100% verificados contra el código):
  - **High (1)**: `F7` (`frontend/src/context/AuthContext.jsx:89-101,197-202` + `AuthModal.jsx:57-66`) — cross-account linking de `pendingGithubCredential` sin validar correo coincidente ni limpiar al cerrar modal.
  - **Medium (5)**: `F1` (`backend/app/core/auth.py:126-138`, mutación en BD de cuenta `disabled=True` antes del 403); `F2` (`backend/app/core/auth.py:110`, allowlist `ALLOWED_SIGN_IN_PROVIDERS` fail-open sin `firebase.sign_in_provider`); `F8` (`frontend/src/context/AuthContext.jsx:144-242`, carrera entre `onIdTokenChanged` y `loginWith*`); `F9` (`frontend/src/components/auth/AuthModal.jsx:118-164,435-489`, spinner OAuth atascado al alternar Google/GitHub + cierre reactivo tras cancelar S10); `F12a` (`frontend/src/context/AuthContext.jsx:208-225`, reintento bloqueado por `auth/provider-already-linked`).
  - **Low (10)**: `F3` (`backend/app/cli.py:175`, `logging.basicConfig` en `stderr` para auditoría CLI); `F4` (`backend/app/core/auth.py:110,169,187`, logs `warning`/`error` sin PII); `F5` (`.aos/contracts/http/hackathon.openapi.yaml:31-88` + `test_contract_drift.py`, `403` en `/auth/me` y aserción de `github_login`); `F6` (`backend/tests/test_migration.py:106-112`, aserción de `disabled`/`github_login` tras downgrade Postgres); `F10` (`HackathonDashboardPage.jsx:253,298`, CTA de Reto/Entrega sin sesión abre `AuthModal`); `F11a` (`SidebarNavItems.jsx:94-116`, `invisible`/`aria-hidden`/`tabIndex=-1` en acordeones colapsados); `F11b` (`AuthModal.jsx:605`, `aria-describedby` condicional); `F11c` (`UserQrModal.jsx:65,72`, scroll vertical en viewports bajos); `F12b` (`AuthContext.jsx:244-253`, `try/finally` con `signOut` en `registerWithEmail`); `F12c` (`hackathonApi.js:17-19`, retornar `null` si `forceRefresh` falla).
- **Refutados**: **0** (los 16 hallazgos deduplicados fueron confirmados con `archivo:línea` por los 2 verificadores independientes).
- **Corrección**: pasada única acotada sobre los 16 hallazgos confirmados + 2 tests de regresión nuevos (`test_missing_sign_in_provider_rejected_fail_closed`, `test_disabled_user_not_mutated_on_verified_email_link`) · gates repetidos: `aos verify` → **PASSED** (`vite build` + `118 passed, 2 skipped`), `pytest` Postgres 16 → `26 passed, 1 skipped`, `semgrep --config auto` (8 archivos tocados) → **0 findings**, `S2 hits: 0`.
- **Pendientes**: **5** ítems de despliegue/consola ya registrados en el plan (`0.4`, `2.5` dominio prod, `2.8` marca OAuth con dominio propio A8, `3.2` proxy `/__/auth/*`, `3.3` cola SQS tras 0.4).
- **Documentos corregidos**: `.aos/contracts/http/hackathon.openapi.yaml`, `.aos/knowledge/lessons/LEDGER.md`.
