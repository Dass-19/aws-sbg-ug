---
id: 202610091645
cost: on-demand
type: skill-spec
status: evergreen
name: "scrape-meetup-event"
description: "Extrae metadatos (título, fecha, hora, ubicación, descripción, asistentes) y descarga/optimiza afiches de eventos de Meetup a formato WebP para el catálogo de eventos del portal AWS SBG UG."
runtime: python
applies_when: ["frontend/src/data/eventsData.js", "frontend/public/images/events/*"]
entrypoint: ".aos/skills/bin/scrape_meetup.py"
inputs:
  - name: url
    type: string
    required: true
    description: "URL pública del evento en Meetup (ej. https://www.meetup.com/aws-ecuador/events/314902222/)"
  - name: out_name
    type: string
    required: false
    description: "Nombre base para el archivo WebP generado en frontend/public/images/events/"
outputs:
  format: "json | console"
created: 2026-10-09
updated: 2026-10-09
---

# Skill: scrape-meetup-event

> Skill especializada en la extracción automatizada de eventos de Meetup (User Groups de AWS y comunidades aliadas), estructuración de datos para `frontend/src/data/eventsData.js` y descarga con compresión a formato WebP moderno.

---

## 1. Cuándo Usar Esta Skill
- Cuando se añada un nuevo evento organizado o apoyado por la comunidad AWS SBG UG.
- Cuando se requiera actualizar la información, afiche o metadatos de un evento existente desde su enlace oficial de Meetup.

---

## 2. Cómo Funciona el Scraping en Meetup

Las páginas de eventos de Meetup exponen los datos en dos capas accesibles sin requerir JavaScript ni autenticación:
1. **JSON-LD Semántico (`<script type="application/ld+json">`)**:
   - Bloque con `"@type":"Event"`.
   - Contiene: `name`, `startDate`, `endDate`, `description`, `location` (nombre y dirección), `organizer`, `image` (array de URLs de alta resolución).
2. **Metatags OpenGraph (`og:*`)**:
   - `og:title`, `og:description`, `og:image`, `og:url`.
3. **Conversión y Optimización de Imágenes**:
   - Las imágenes de Meetup suelen estar en JPEG. El script las descarga en memoria y utiliza `Pillow` para exportarlas a `frontend/public/images/events/<nombre>.webp` con calidad 85 (reduciendo más del 70% del peso sin pérdida visual perceptible).

---

## 3. Uso del Script CLI

```bash
# Uso básico:
python .aos/skills/bin/scrape_meetup.py "https://www.meetup.com/es-es/aws-ecuador/events/314902222/"

# Especificando un nombre personalizado para la imagen:
python .aos/skills/bin/scrape_meetup.py "https://www.meetup.com/es-es/aws-ecuador/events/314902222/" --out-name "community_day_cuenca"
```

---

## 4. Estructura de Objeto Generada para `eventsData.js`

El script imprime directamente el fragmento en formato JavaScript listo para copiar y pegar:

```javascript
{
  id: 'meetup-314902222',
  title: 'AWS Community Day Ecuador 2026',
  type: 'Conferencia Nacional Anual',
  image: '/images/events/community_day_cuenca.webp',
  role: 'Participación y Delegación Estudiantil UG',
  date: '5 de Septiembre, 2026',
  time: '09:30 - 16:00 (ECT)',
  location: 'Universidad Politécnica Salesiana (Cuenca)',
  modality: 'Presencial',
  attendees: 150,
  badge: 'Community Day',
  badgeColor: 'border-[#ad5cff]/30 text-[#ad5cff] bg-[#ad5cff]/10',
  description: '...',
  highlights: [ ... ],
  tags: ['Community Day', 'AWS UG Ecuador'],
  link: 'https://www.meetup.com/es-es/aws-ecuador/events/314902222/',
  actionLabel: 'Ver en Meetup',
  gallery: [
    {
      image: '/images/events/community_day_cuenca.webp',
      title: 'Afiche Oficial del Evento',
      caption: 'AWS Community Day Ecuador 2026',
    }
  ]
}
```

