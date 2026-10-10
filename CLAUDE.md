# CLAUDE.md — Instrucciones del Proyecto

<!-- DASS-AOS-MANAGED-START -->
# Instrucciones Gestionadas por DASS-AOS (v0.5.0 · generado 2026-10-08)

> **Raíz del Estado del Proyecto**: `.aos/`
> Todas las reglas, planes activos, contratos, decisiones y trampas (gotchas) se almacenan localmente en `.aos/`.

## Ciclo de Vida Obligatorio del Agente
1. **Inicio de Sesión (Session-Start)**: Ejecutar `aos refresh` (o `python -m dass_aos refresh`) para revisar gotchas recientes y el estado de memoria. Si tu herramienta tiene el hook nativo generado por `adapt-native`, ya se ejecuta solo.
2. **Pre-Tarea (Pre-Task)**: Consultar `.aos/plans/active/` para tomar la siguiente tarea atómica sin marcar. Revisar `.aos/contracts/` y consultar `codebase-memory` antes de modificar código.
3. **En Tarea (In-Task)**: Trabajar en fases atómicas. Nunca inventar endpoints ni esquemas de eventos que no estén formalmente declarados en `.aos/contracts/`.
4. **Post-Tarea (Post-Task)**: Ejecutar `aos verify` (linters/tests) y `aos scan` (Semgrep/Checkov). Marcar la tarea completada en el plan con `[x]`.

## Adaptación Nativa (ADR-004)
Si no existe `.aos/native/<tu-herramienta>.json` o `aos refresh` lo marca DESACTUALIZADO, ejecuta la skill `adapt-native` (`.aos/skills/specs/adapt-native.md`): genera tus subagentes, skills, hooks y MCP nativos desde `.aos/`.

## Roles Especializados Disponibles
`app-builder`, `architect`, `qa-tester`, `refactorer`, `reviewer`, `security-auditor`

## Skills y Comandos Principales Disponibles
`adapt-native`, `api-smoke-test`, `bootstrap-project`, `checkov-scan`, `generate-client`, `git-atomic-commit`, `init`, `memory-refresh`, `page-aws-design`, `plan`, `refresh`, `scan`, `semgrep-scan`, `sync`, `sync-agent-instructions`, `verify`

## Contratos y Codebase Memory
- **Contratos**: Consulta `.aos/contracts/http/`, `.aos/contracts/events/` y `.aos/contracts/schemas/`.
- **Codebase Memory**: Consulta el grafo estructural (`search_graph`/`query_graph`) antes de alterar arquitecturas cruzadas.
- **Trampas (Gotchas)**: Documenta nuevos aprendizajes y trampas en `.aos/knowledge/gotchas/<nombre>.md`.
- **Decisiones (ADRs)**: Cambios arquitectónicos transversales requieren un ADR bajo `.aos/decisions/`.
- **Roles de Agentes**: Consulta directivas y límites en `.aos/agents/<rol>.md`.
- **Ciclo de Vida (Hooks)**: Consulta especificaciones en `.aos/hooks/` (`session-start.md`, `pre-task.md`, `post-task.md`).
- **Skills y Herramientas**: Consulta especificaciones en `.aos/skills/specs/` y utilidades en `.aos/skills/bin/`.

## Directivas para Claude Code
- Realiza ediciones atómicas y enfocadas.
- Ejecuta los comandos de verificación directamente antes de declarar tareas como completadas.
- Para escaneos de seguridad en local, utiliza `aos scan --dry-run` si las herramientas no están instaladas.

## Aviso de Sincronización
No edites este bloque manualmente. Para resincronizar las instrucciones, ejecuta:
```bash
aos sync
```
<!-- DASS-AOS-MANAGED-END -->

## Notas personalizadas del proyecto

### 📌 Descripción General
**`builder-center-aws-ug`** es el portal oficial y plataforma interactiva del **AWS Student Builder Group at Universidad de Guayaquil (AWS SBG at UG)**. Ofrece navegación fluida entre la vida comunitaria y el módulo de recompensas estudiantiles (GitHub Student Pack, AWS Educate, AWS Builder Center, cursos de preparación y certificaciones).

### 🛠️ Stack Tecnológico
- **Frontend**: React 18 (`react`, `react-dom`), React Router DOM 6.
- **Bundler & Tooling**: Vite 5 (`@vitejs/plugin-react`), `vite-plugin-compression` (Gzip + Brotli).
- **Estilos**: Tailwind CSS 3, PostCSS, Autoprefixer con paleta dark/cyber (`sbg-*`, `brand-*`).
- **Iconografía & Animación**: `lucide-react`, Custom SVG Icons, `canvas-confetti`.

### 📂 Convenciones Clave
1. **Desacoplamiento Datos-Vista**: Todos los datos residen en `frontend/src/data/`.
2. **Sidebar Viewport Lock**: El sidebar en desktop permanece fijado a pantalla (`sticky top-0 h-screen`) con scroll independiente.
3. **Optimización Core Web Vitals**: Carga eager de `HomePage`, imágenes con `fetchpriority="high"`, compresión dual y directivas inmutables de caché en `vercel.json`.
4. **Página 404 Aislada**: Vista `/404` sin navegación global, sin scroll innecesario y con soporte de alias en español.
5. **Íconos Flotantes Multidireccionales**: Animaciones balanceadas en diagonales, verticales y horizontales con dispersión visual óptima.

