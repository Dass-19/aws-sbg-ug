# Skill: Codebase Audit Pipeline (codebase-audit-pipeline)

Skill técnica de aseguramiento de calidad y arquitectura de código para `builderCenterAWS`.

## Propósito
Permite ejecutar y verificar de manera sistemática los tres ejes de calidad del frontend:
1. **Auditoría de Datos:** Garantizar que los datos en `src/data/` tengan paridad total con la UI y no existan campos o archivos huérfanos.
2. **Arquitectura de Estilos:** Erradicar hex/arbitrarios en JSX (`[#0F47AD]`), centralizar helpers de color dinámico y consolidar una arquitectura híbrida limpia con Tailwind CSS.
3. **Calidad de Código y Modularización:** Normalizar alias `@data`, `@hooks`, `@icons`, extraer custom hooks (`useModal`, `useCarousel`), garantizar accesibilidad WAI-ARIA y purgar código muerto.

## Reglas de Ejecución
- Consultar `.agents/skills/codebase-audit-pipeline/SKILL.md` para la guía paso a paso.
- Aplicar verificaciones atómicas antes de marcar tareas en `.aos/plans/active/`.
