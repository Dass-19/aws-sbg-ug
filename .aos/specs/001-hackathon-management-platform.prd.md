---
id: 202611021727
type: prd
status: approved
amended: 2026-11-20
tags: [spec/prd, hackathon]
created: 2026-11-02
---

# PRD: Hackathon Management Platform (AWS SBG UG)

> Plataforma integral de gestión de hackathons para el evento presencial/híbrido del 23 de enero de 2027 de AWS Student Builder Group (Universidad de Guayaquil): gestiona desde la inscripción y formación de equipos hasta la liberación del reto, recepción de entregas con guardado automático, acreditación presencial por QR, rúbrica de calificación para jurados y ceremonia de revelación del Top 3.

> **Enmienda 2026-11-20**: tras la revisión 4R del plan 002 se fijan el calendario del evento (§2.1), la política de comunicación pública del reto (§2.2), la máquina de estados de la entrega (CA-4), la regla de consolidación de notas (CA-6), el comportamiento de la ceremonia ante fallos (CA-7) y se añaden CA-9 (estado por jurado), CA-10 (RBAC de resultados) y CA-11 (privacidad de datos de equipo). Decisiones D1–D7 y D10 en `.aos/plans/active/002-aos-consistency-remediation.md` (Discovery Trail). Historial en §7.

---

## 1. Problema
La gestión operativa de un hackathon universitario de alta convocatoria (100+ participantes) suele fragmentarse en múltiples herramientas descoordinadas (Google Forms para registro, carpetas de Drive para entregas, hojas de cálculo compartidas para jueces propensas a errores o filtraciones, y acreditaciones manuales lentas). Esto genera fricción en el check-in presencial, retrasos en la consolidación de puntuaciones de los jurados y falta de una experiencia visual cohesiva con la identidad de la comunidad AWS Student Builder Group.

---

## 2. Usuario y Contexto
- **Aspirante / Participante (Hacker)**:
  - Estudiantes y desarrolladores que se registran individualmente o crean/unen equipos (1 a 5 integrantes) mediante un código único de invitación.
  - Consultan el reto técnico bloqueado por temporizador, suben su entrega técnica (repositorio, video demo, servicios de nube, enlaces a arquitectura) con autoguardado en borrador y autoentrega al cierre del límite de tiempo.
  - Obtienen su credencial digital con código QR para el check-in presencial.
- **Jurado / Evaluador**:
  - Expertos técnicos e invitados especiales que evalúan los proyectos entregados durante la ronda de pitch.
  - Califican mediante rúbrica interactiva (escala 1-10) con criterios ponderados y visualizan el podio consolidado.
- **Organizador / Staff**:
  - Escanean el QR de los participantes desde su smartphone o laptop para marcar asistencia presencial instantánea (con buscador manual de respaldo).
  - Gestionan el ciclo del evento, siguen el estado de calificación por jurado y controlan la pantalla de ceremonia ("Stage Mode") para proyectar en el auditorio la revelación progresiva y con suspenso del 3er, 2do y 1er lugar.

### 2.1 Calendario del Evento (normativo)
Zona horaria oficial: **hora de Ecuador continental, UTC−05:00 (`America/Guayaquil`, sin horario de verano)**. Toda hora del sistema se interpreta en esta zona y se almacena en UTC.

| Hito | Hora local (UTC−05:00) | Equivalente UTC |
|---|---|---|
| Apertura del reto (`release_at`) | 2027-01-23 09:00 | 2027-01-23 14:00Z |
| Cierre de entregas (`deadline_at`) | 2027-01-23 18:00 | 2027-01-23 23:00Z |

- La única fuente de verdad de estas horas es el backend (`GET /api/v1/challenge` → `release_at`, `deadline_at`). Ninguna vista del frontend calcula cuentas regresivas ni muestra horarios con fechas escritas a mano; si la API no responde, la vista muestra "horario no disponible" en lugar de una fecha por defecto.
- Las horas se muestran al usuario siempre en hora local con la etiqueta "(GMT-5)".

### 2.2 Comunicación Pública del Reto (normativo, D4)
Hasta `release_at`, **lo único público sobre el reto** es este texto, literal:

> "No basta con entrenar un buen modelo en tu laptop… el verdadero reto es desplegarlo en la nube. 🔥 Muy pronto: Hackathon de Data Science & IA en AWS"

- Ninguna otra información del reto (título real, temática, hipótesis, metas, entregables específicos, datasets, ejemplos de formato de salida, reglas específicas del reto) puede aparecer antes de `release_at` en: páginas públicas o autenticadas del frontend, el bundle JavaScript servido, respuestas de la API para usuarios que no sean organizador/admin, ni en el repositorio de código.
- El contenido real del reto lo carga un organizador en la base de datos (no viaja en el código). Ver CA-3.
- Las reglas **generales** del evento (equipos de 1–5, repositorio público, pitch de 3 minutos, enlaces externos en lugar de binarios) no son secreto y pueden mostrarse siempre.

---

## 3. Alcance

### Dentro del Alcance
1. **Autenticación e Identidad (Firebase Auth / GCP)**:
   - Inicio de sesión con Google en 1 clic (GCP OAuth).
   - Registro alternativo con Email/Contraseña con verificación de correo y restablecimiento de contraseña gestionado por Firebase/GCP.
   - Manejo de roles basado en reclamos o metadata: `participant`, `judge`, `organizer` (y `admin` con los permisos de `organizer`).
2. **Módulo de Navegación "Hackathon" en Sidebar**:
   - `Info / Dashboard`: Estado del evento, métricas, countdown y tarjeta de estado del equipo o entrada QR.
   - `Inscripción`: Formulario de perfil, creación de equipo o unión con código de 6 caracteres.
   - `Reto`: Pantalla con temporizador regresivo de desbloqueo; antes de la apertura solo el texto público de §2.2; tras la apertura, reglas y especificaciones técnicas del reto único servidas por la API.
   - `Entrega`: Formulario con autoguardado de borrador y auto-submit al vencimiento: Nombre, Resumen, Repositorio GitHub, Video demo (opcional), Nube usada, Enlaces a arquitectura/diagrama (Figma/Drive/GitHub).
   - `Evaluación`: Panel para jurados con rúbrica por criterios ponderados (1-10) y podio en vivo.
   - `Estado de Jurados`: Vista para organizadores con el avance de calificación de cada jurado (CA-9).
   - `Check-in`: Escáner con cámara para staff y confirmación visual inmediata del participante.
   - `Stage Mode (Ceremonia)`: Pantalla proyectable con revelación secuencial animada (3º ➔ 2º ➔ 1º) con confeti.
3. **Backend y Base de Datos (FastAPI + SQLAlchemy + PostgreSQL)**:
   - API REST tipada con FastAPI y PostgreSQL en Docker.
   - Modelado de Usuarios, Equipos, Retos, Entregas, Calificaciones y Asistencias Check-in.

### Fuera de Alcance (No-Objetivos)
- Subida de archivos binarios pesados al servidor (se utilizan enlaces externos a Figma, Google Drive, GitHub y YouTube/Loom).
- Pasarelas de pago (evento de acceso libre y formativo).
- Chats en tiempo real dentro de la plataforma (la comunicación operativa se mantiene en canales oficiales de Discord/WhatsApp de la comunidad).
- Asignación de proyectos a jurados concretos: **todos los jurados evalúan todas las entregas** (base de CA-6 y CA-9).
- Infraestructura programada (cron/scheduler) para el cierre de entregas: el auto-submit es perezoso (D1, ver CA-4).

---

## 4. Criterios de Aceptación (Medibles)

> Evidencia de cierre (plan 002, 4G.1, 2026-11-20): nombres de test en `backend/tests/` y capturas en `.aos/evidence/002/`. `[~]` = cubierto parcialmente, con la parte pendiente indicada.

- [~] **CA-1 (Autenticación)**: Un usuario puede autenticarse con su cuenta de Google o con correo/contraseña y obtener su sesión persistente en el frontend con token verificado por FastAPI.
  - *Evidencia*: `test_auth_sync_and_me`, `test_production_verifies_audience_and_maps_uid`, `test_production_without_project_id_fails_closed`, `test_dev_token_rejected_in_production`, `test_unverified_email_does_not_create_user`, `test_verified_email_links_existing_account`. *Pendiente*: login real con Google/correo contra el proyecto Firebase (requiere credenciales; en live-verify solo token dev).
- [x] **CA-2 (Equipos)**: Un participante registrado puede crear un equipo nuevo generando un código de invitación o unirse a un equipo existente ingresando dicho código (límite: 5 integrantes). El límite se cumple también con uniones simultáneas: el 6.º intento recibe error y el equipo nunca supera 5 integrantes.
  - *Evidencia*: `test_team_creation_and_join`, `test_sixth_member_rejected`, `test_concurrent_join_never_exceeds_five` (Postgres 16), `test_create_team_duplicate_name_409`, `test_create_team_retries_invite_code_collision`.
- [x] **CA-3 (Reto & Countdown)** *(enmendado 2026-11-20)*:
  1. Antes de `release_at` (§2.1), un usuario anónimo, participante o jurado que pida el reto recibe solo el texto público de §2.2, `release_at`, `deadline_at` e `is_unlocked=false`; nunca el título, descripción ni reglas reales.
  2. Ninguna vista del frontend ni el bundle servido contiene información del reto distinta del texto de §2.2 (comprobable buscando en `frontend/dist` las palabras clave del reto real).
  3. Desde `release_at`, cualquier usuario (incluido anónimo) recibe título, descripción y reglas reales, y la vista `Reto` los renderiza desde la API.
  4. Un organizador/admin puede previsualizar el reto completo en cualquier momento. El contenido real se carga en la base de datos desde un archivo local fuera del repositorio (desarrollo) o desde un secreto de AWS (producción), sin desplegar código y sin que el contenido pase nunca por git.
  5. Si no hay reto configurado, la vista muestra "Reto aún no configurado" y las entregas quedan cerradas (fail-closed), no abiertas.
  6. En el entorno de desarrollo, un organizador/admin tiene un botón "Mostrar reto / Ocultar reto" que alterna, solo en su pantalla, entre la vista bloqueada de un participante y el reto completo. El botón no existe en producción.
  - *Evidencia*: `test_challenge_masked_for_anonymous_participant_and_judge_before_release`, `test_challenge_full_for_organizer_before_release`, `test_challenge_full_for_anonymous_after_release`, `test_challenge_locked_before_release_and_unlocked_after`, `test_cli_load_challenge_upserts_only_content`, `test_cli_never_prints_content`, `test_lambda_migrate_load_challenge_reads_secret`, `test_lambda_migrate_invalid_secret_does_not_leak_content`, `test_put_submission_without_event_challenge_returns_409`; capturas `01-challenge-locked-1400.png`, `04-challenge-org-preview-1400.png`; título de `challenge.example.json` buscado en `frontend/dist/assets/*.js` → 0 coincidencias.
- [x] **CA-4 (Entrega con Borrador y Auto-submit)** *(enmendado 2026-11-20, D1)*:
  1. Antes de `deadline_at`, un equipo puede guardar su entrega como `draft` cuantas veces quiera y enviarla como `submitted`.
  2. Una entrega `submitted` **no puede volver a `draft`** (la API lo rechaza y la vista no ofrece la acción). Antes del cierre puede editarse manteniéndose `submitted`, salvo que ya tenga calificaciones de algún jurado, en cuyo caso queda congelada.
  3. Al llegar `deadline_at`, toda entrega en `draft` pasa a `submitted` con `submitted_at = deadline_at` y marcada como autoentregada. Ocurre la primera vez que cualquier usuario consulta entregas, estadísticas, podio o estado de jurados después del cierre (perezoso, sin proceso programado); el resultado es el mismo sin importar cuántas consultas concurrentes ocurran.
  4. Después de `deadline_at`, los participantes no pueden modificar su entrega (la API responde 403 con mensaje claro).
  5. Los jurados distinguen en su lista las entregas autoentregadas de las enviadas manualmente.
  - *Evidencia*: `test_drafts_auto_submitted_after_deadline`, `test_auto_submit_idempotent`, `test_submitted_cannot_return_to_draft`, `test_submitted_edit_blocked_after_first_score`, `test_submitted_edit_allowed_before_scores_keeps_submitted_at`, `test_participant_put_after_deadline_403`, `test_judges_status_counts` (`auto_submitted`); capturas `03-submission-sent-1400.png`, `09-submission-validation-no-stuck-modal.png`.
- [~] **CA-5 (Check-in QR)**: Cada participante autenticado visualiza su QR; el staff puede escanearlo con la cámara web o buscarlo manualmente, marcando asistencia con timestamp de forma idempotente (evita doble check-in, también con dos escaneos simultáneos: la hora registrada es la del primero).
  - *Evidencia*: `test_checkin_qr_flow`, `test_checkin_second_scan_keeps_first_timestamp`; en el cliente, `processingRef` evita escaneos concurrentes desde la cámara (4G.2). *Pendiente*: escaneo con cámara física (no se puede ejercitar en el navegador headless).
- [x] **CA-6 (Evaluación y Ponderación)** *(enmendado 2026-11-20)*:
  1. Los jurados ingresan notas en escala 1-10 para **todos** los criterios de una entrega en una sola acción; la evaluación se guarda completa o no se guarda.
  2. La nota de un jurado para una entrega es `Σ(nota_c × peso_c) / Σ(peso_c)` sobre todos los criterios.
  3. La nota final de la entrega es el promedio de las notas de los jurados con evaluación completa. Una entrega sin ninguna evaluación completa no entra al podio.
  4. Empates: se ordena por la nota sin redondear; si persiste el empate, por mayor número de jurados con evaluación completa, luego por `submitted_at` más temprano y por último por nombre de equipo. El orden es idéntico entre consultas sucesivas y la respuesta indica qué puestos están empatados.
  5. La rúbrica existe exactamente una vez (sin criterios duplicados) y sus pesos suman 1.00.
  - *Evidencia*: `test_batch_scores_requires_all_criteria`, `test_batch_scores_atomic`, `test_batch_scores_upsert_replaces_previous`, `test_batch_scores_handles_concurrent_integrity_error`, `test_podium_weighted_two_judges`, `test_podium_ignores_partial_judges`, `test_podium_excludes_submission_without_complete_evaluations`, `test_podium_tie_break_deterministic`, `test_criteria_seeded_once_and_weights_sum_to_one`, `test_criteria_name_unique`.
- [x] **CA-7 (Stage Reveal Top 3)** *(enmendado 2026-11-20)*:
  1. El modo de ceremonia oculta inicialmente el podio y permite al presentador revelar con clics secuenciales el puesto 3, puesto 2 y ganador del 1er lugar activando la animación de confeti.
  2. Solo organizadores/admin pueden abrir la ruta de ceremonia.
  3. Si la carga del podio falla, la pantalla muestra el error y un botón "Reintentar" y no permite revelar; **nunca** muestra equipos o puntajes de ejemplo.
  4. Si hay menos de 3 entregas en el podio, los puestos sin equipo se muestran como "Puesto desierto" sin confeti.
  - *Evidencia*: `test_rbac_matrix`; capturas `06-stage-podium-1400.png`, `08-stage-error-1400.png`, `11-stage-admin.png`; `02-rbac-toast-redirect-1400.png` (acceso denegado → Toast y `/`).
- [x] **CA-8 (Integridad de Estilos & A11y)**: Todo el módulo sigue estrictamente el sistema de diseño `page-aws-design` de la comunidad AWS SBG UG (canvas blanco, acento activo `#08265E`, dark navy badge AWS y tipografía Inter/JetBrains Mono).
  - *Evidencia*: capturas `01`–`11` en `.aos/evidence/002/` (incluye `07-judges-mobile-375.png`); diálogos con `role="dialog"`/`aria-modal`, Toast `role="status"`, tablas con `<caption>` y `scope="col"`.
- [x] **CA-9 (Estado de Calificación por Jurado)** *(nuevo 2026-11-20, D3)*:
  1. Un organizador/admin ve, por cada jurado, cuántas entregas tiene completas, parciales y pendientes, y por cada entrega cuántos jurados la completaron.
  2. La vista está disponible desde el primer día de la plataforma: sin entregas muestra a todos los jurados con 0/0 y el mensaje "Aún no hay entregas para calificar"; sin jurados registrados, "No hay jurados registrados".
  3. Los datos reflejan el estado actual al recargar (sin caché que oculte calificaciones recientes).
  - *Evidencia*: `test_judges_status_empty_day_one`, `test_judges_status_counts`, `test_judges_status_requires_organizer`; capturas `05-judges-status-1400.png`, `07-judges-mobile-375.png`.
- [x] **CA-10 (Acceso a Resultados)** *(nuevo 2026-11-20, D2)*: Podio, estadísticas de evaluación y listado de entregas solo los ven jurados, organizadores y admin; un participante recibe 403 y un anónimo 401. El estado por jurado (CA-9) y la ceremonia (CA-7) solo organizadores y admin.
  - *Evidencia*: `test_rbac_matrix`, `test_judges_status_requires_organizer`, `test_contract_security_roles_and_schemas`; captura `02-rbac-toast-redirect-1400.png`.
- [x] **CA-11 (Privacidad de Datos de Equipo)** *(nuevo 2026-11-20)*: Un integrante ve de sus compañeros solo nombre, universidad, rol y si ya hizo check-in; nunca su email ni el código de su QR. El código QR de un usuario solo lo recibe ese usuario (y el staff al escanearlo).
  - *Evidencia*: `test_team_members_do_not_expose_qr_or_email`.
- [x] **CA-12 (Seguridad de Proveedores, Corte de Acceso y GitHub)** *(nuevo 2026-11-20, plan 004 A1–A7 y G1–G4)*:
  1. Solo se aceptan tokens Firebase de los proveedores permitidos (`google.com`, `password` y `github.com`); usuarios anónimos o de proveedores no previstos reciben `403`.
  2. El rol proviene únicamente de la tabla `users` (asignado vía CLI `set-role`); los claims `role` del token se ignoran en producción. Una cuenta marcada `disabled=true` recibe `403` inmediato en cualquier petición.
  3. GitHub está disponible en el modal de inicio de sesión y como opción "Vincular GitHub" desde el perfil (G1/G2); ante `auth/account-exists-with-different-credential` se guía al usuario a iniciar con su método verificado previo y vincular.
  4. Por política G3=(c), una cuenta nueva de GitHub con `email_verified=false` no crea usuario sin correo verificado (recibe `403` indicando que inicie primero con Google o correo verificado y vincule GitHub); cuando la cuenta ya está vinculada o verificada, se persiste su `github_login` opcional en `users` (G4).
  - *Evidencia*: `test_anonymous_provider_rejected`, `test_unknown_provider_rejected`, `test_google_and_password_accepted`, `test_role_claim_ignored_on_create_and_link`, `test_cli_set_role_and_disabled_user_rejected`, `test_github_unverified_new_user_rejected_g3c`, `test_github_linked_user_accepted_and_updates_github_login`, `test_alembic_upgrade_and_downgrade_postgres` (`20261120_0003`), `verify_plan004.mjs` (`cancelRecoverMs: 102 ms`, `S2 hits: 0`).

---

## 5. Riesgos de Producto
- **Fallas de conectividad en el auditorio**: Mitigado permitiendo búsqueda manual en el check-in y guardado local de respaldo.
- **Puntuaciones no enviadas a tiempo por jurados**: Mitigado con la vista de estado por jurado (CA-9), disponible desde el día 1.
- **Filtración del reto antes de la apertura**: Mitigado con §2.2 y CA-3 (contenido real solo en base de datos, enmascarado en la API). El enunciado de una versión anterior quedó en el historial de git; el repositorio es privado y sin accesos ajenos, y se limpia en la Fase 10 del plan 002 (D7).
- **Equipos que no envían antes del cierre**: Mitigado con el auto-submit (CA-4.3).
- **Resultados de la ceremonia incorrectos por un fallo técnico**: Mitigado con CA-7.3/CA-7.4 (sin datos de ejemplo) y CA-6.4 (orden determinista).

---

## 6. Referencias
- **TRD**: `.aos/specs/001-hackathon-management-platform.trd.md` (§7 detalla la enmienda 2026-11-20).
- **Plan de origen**: `.aos/plans/active/001-hackathon-management-platform.md`
- **Plan de remediación**: `.aos/plans/active/002-aos-consistency-remediation.md` (Fases 4, 9 y 10, Discovery Trail D1–D11).
- **Referencia de Arquitectura**: [hackjunction/JunctionApp](https://github.com/hackjunction/JunctionApp)

---

## 7. Historial de Cambios
| Fecha | Cambio | Origen |
|---|---|---|
| 2026-11-02 | Versión inicial aprobada (CA-1..CA-8). | Plan 001 |
| 2026-11-20 (b) | CA-3.4 precisado (carga por archivo local / secreto, sin HTTP) y CA-3.6 nuevo (botón de desarrollo); riesgo de filtración remite a la limpieza del historial. | Decisiones D6, D7, D10 del usuario |
| 2026-11-20 | §2.1 calendario en UTC−05:00; §2.2 texto público único del reto; CA-2, CA-3, CA-4, CA-5, CA-6, CA-7 precisados; CA-9, CA-10, CA-11 nuevos; "QR dinámico" pasa a "QR" (el QR es estático por usuario, ver TRD §7.9); no-objetivos: asignación de jurados y scheduler. | Revisión 4R (plan 002, Acuse) y decisiones D1–D4 del usuario |
