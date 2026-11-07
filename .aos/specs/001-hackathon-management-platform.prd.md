---
id: 202611021727
type: prd
status: approved
tags: [spec/prd, hackathon]
created: 2026-11-02
---

# PRD: Hackathon Management Platform (AWS SBG UG)

> Plataforma integral de gestión de hackathons para el evento presencial/híbrido del 23 de enero de AWS Student Builder Group (Universidad de Guayaquil): gestiona desde la inscripción y formación de equipos hasta la liberación del reto, recepción de entregas con guardado automático, acreditación presencial por QR, rúbrica de calificación para jurados y ceremonia de revelación del Top 3.

---

## 1. Problema
La gestión operativa de un hackathon universitario de alta convocatoria (100+ participantes) suele fragmentarse en múltiples herramientas descoordinadas (Google Forms para registro, carpetas de Drive para entregas, hojas de cálculo compartidas para jueces propensas a errores o filtraciones, y acreditaciones manuales lentas). Esto genera fricción en el check-in presencial, retrasos en la consolidación de puntuaciones de los jurados y falta de una experiencia visual cohesiva con la identidad de la comunidad AWS Student Builder Group.

---

## 2. Usuario y Contexto
- **Aspirante / Participante (Hacker)**:
  - Estudiantes y desarrolladores que se registran individualmente o crean/unen equipos (1 a 5 integrantes) mediante un código único de invitación.
  - Consultan el reto técnico bloqueado por temporizador, suben su entrega técnica (repositorio, video demo, servicios de nube, enlaces a arquitectura) con autoguardado en borrador y autoentrega al cierre del límite de tiempo.
  - Obtienen su credencial digital con código QR dinámico para el check-in presencial.
- **Jurado / Evaluador**:
  - Expertos técnicos e invitados especiales que evalúan los proyectos asignados [contenido retirado]te la ronda de pitch.
  - Califiquen mediante rúbrica interactiva (escala 1-10) con criterios ponderados y visualizan el podio consolidado.
- **Organizador / Staff**:
  - Escanean el QR de los participantes desde su smartphone o laptop para marcar asistencia presencial instantánea (con buscador manual de respaldo).
  - Gestionan el ciclo del evento y controlan la pantalla de ceremonia ("Stage Mode") para proyectar en el auditorio la revelación progresiva y con suspenso del 3er, 2do y 1er lugar.

---

## 3. Alcance

### Dentro del Alcance
1. **Autenticación e Identidad (Firebase Auth / GCP)**:
   - Inicio de sesión con Google en 1 clic (GCP OAuth).
   - Registro alternativo con Email/Contraseña con verificación de correo y restablecimiento de contraseña gestionado por Firebase/GCP.
   - Manejo de roles basado en reclamos o metadata: `participant`, `judge`, `organizer`.
2. **Módulo de Navegación "Hackathon" en Sidebar**:
   - `Info / Dashboard`: Estado del evento, métricas, countdown y tarjeta de estado del equipo o entrada QR.
   - `Inscripción`: Formulario de perfil, creación de equipo o unión con código de 6 caracteres.
   - `Reto`: Pantalla con temporizador regresivo de desbloqueo, reglas y especificaciones técnicas del reto único.
   - `Entrega`: Formulario con autoguardado de borrador y auto-submit al vencimiento: Nombre, Resumen, Repositorio GitHub, Video demo (opcional), Nube usada, Enlaces a arquitectura/diagrama (Figma/Drive/GitHub).
   - `Evaluación`: Panel para jurados con rúbrica por criterios ponderados (1-10) y podio en vivo.
   - `Check-in`: Escáner con cámara para staff y confirmación visual inmediata del participante.
   - `Stage Mode (Ceremonia)`: Pantalla proyectable con revelación secuencial animada (3º ➔ 2º ➔ 1º) con confeti.
3. **Backend y Base de Datos (FastAPI + SQLAlchemy + PostgreSQL)**:
   - API REST tipada con FastAPI y PostgreSQL en Docker.
   - Modelado de Usuarios, Equipos, Retos, Entregas, Calificaciones y Asistencias Check-in.

### Fuera de Alcance (No-Objetivos)
- Subida de archivos binarios pesados al servidor (se utilizan enlaces externos a Figma, Google Drive, GitHub y YouTube/Loom).
- Pasarelas de pago (evento de acceso libre y formativo).
- Chats en tiempo real dentro de la plataforma (la comunicación operativa se mantiene en canales oficiales de Discord/WhatsApp de la comunidad).

---

## 4. Criterios de Aceptación (Medibles)

- [ ] **CA-1 (Autenticación)**: Un usuario puede autenticarse con su cuenta de Google o con correo/contraseña y obtener su sesión persistente en el frontend con token verificado por FastAPI.
- [ ] **CA-2 (Equipos)**: Un participante registrado puede crear un equipo nuevo generando un código de invitación o unirse a un equipo existente ingresando dicho código (límite: 5 integrantes).
- [ ] **CA-3 (Reto & Countdown)**: El reto permanece oculto o bloqueado hasta la hora exacta de apertura; los organizadores pueden previsualizarlo o activarlo mediante un toggle en base de datos.
- [ ] **CA-4 (Entrega con Borrador y Auto-submit)**: Un equipo puede guardar cambios parciales de su entrega como `draft`; si el temporizador llega a cero y el proyecto está en `draft`, el sistema lo marca automáticamente como `submitted`.
- [ ] **CA-5 (Check-in QR)**: Cada participante autenticado visualiza su QR dinámico; el staff puede escanearlo con la cámara web o buscarlo manualmente, marcando asistencia con timestamp de forma idempotente (evita doble check-in).
- [ ] **CA-6 (Evaluación y Ponderación)**: Los jurados pueden ingresar notas en escala 1-10 por cada criterio; el backend calcula el promedio ponderado consolidado por equipo.
- [ ] **CA-7 (Stage Reveal Top 3)**: El modo de ceremonia oculta inicialmente el podio y permite al presentador revelar con clics secuenciales el puesto 3, puesto 2 y ganador del 1er lugar activando la animación de confeti.
- [ ] **CA-8 (Integridad de Estilos & A11y)**: Todo el módulo sigue estrictamente el sistema de diseño `page-aws-design` de la comunidad AWS SBG UG (canvas blanco, acento activo `#08265E`, dark navy badge AWS y tipografía Inter/JetBrains Mono).

---

## 5. Riesgos de Producto
- **Fallas de conectividad en el auditorio**: Mitigado permitiendo búsqueda manual en el check-in y guardado local de respaldo.
- **Puntuaciones no enviadas a tiempo por jurados**: Mitigado con vista en tiempo real para el organizador que muestra el estado de calificación de cada juez.

---

## 6. Referencias
- **TRD**: `.aos/specs/001-hackathon-management-platform.trd.md`
- **Plan**: `.aos/plans/active/001-hackathon-management-platform.md`
- **Referencia de Arquitectura**: [hackjunction/JunctionApp](https://github.com/hackjunction/JunctionApp)
