import re
from pathlib import Path

DATA_FILE = Path(r"c:\Users\H P\Desktop\Dass\projects\builderCenterAWS\frontend\src\data\eventsData.js")

# Clean galleries without captions
GALLERIES = {
    'meetup-316660032': [
        {
            'image': '/images/events/the_history_behind.webp',
            'title': 'Portada Oficial del Evento',
        }
    ] + [
        {
            'image': f'/images/events/gallery/the_history_behind/photo_{i:02d}.webp',
        } for i in range(1, 11)
    ],
    
    'meetup-316207246': [
        {
            'image': '/images/events/serverless_api.webp',
            'title': 'Portada Oficial del Workshop',
        }
    ] + [
        {
            'image': f'/images/events/gallery/serverless_api/photo_{i:02d}.webp',
        } for i in range(1, 5)
    ],

    'meetup-315602173': [
        {
            'image': '/images/events/aws_from_scratch.webp',
            'title': 'Portada Oficial del Taller',
        }
    ] + [
        {
            'image': f'/images/events/gallery/aws_from_scratch/photo_{i:02d}.webp',
        } for i in range(1, 28)
    ],

    'meetup-313959184': [
        {
            'image': '/images/events/de_cero_a_produccion.webp',
            'title': 'Portada Oficial de la Masterclass',
        }
    ],

    'meetup-313645374': [
        {
            'image': '/images/events/conociendo_la_consola.webp',
            'title': 'Portada Oficial del Taller',
        }
    ],

    'meetup-312069347': [
        {
            'image': '/images/events/crea_tu_propio_agente.webp',
            'title': 'Portada Oficial de la Charla',
        }
    ],

    'meetup-309810585': [
        {
            'image': '/images/legacy/cloud_club_foundation.webp',
            'title': 'Portada Oficial Sesión Inaugural',
        }
    ],

    'meetup-314902222': [
        {
            'image': '/images/events/community_day_cuenca_2026.webp',
            'title': 'Afiche Oficial · AWS Community Day Ecuador 2026',
        }
    ] + [
        {
            'image': f'/images/events/gallery/community_day/photo_{i:02d}.webp',
        } for i in range(1, 12)
    ],

    'meetup-315012075': [
        {
            'image': '/images/events/genai_security_day.webp',
            'title': 'Afiche Oficial · AWS GenAI Security Day',
        }
    ] + [
        {
            'image': f'/images/events/gallery/gen_ai_security_day/photo_{i:02d}.webp',
        } for i in range(1, 5)
    ],

    'meetup-313531510': [
        {
            'image': '/images/events/mujeres_tech.webp',
            'title': 'Afiche Oficial · Inspirando Futuras Líderes Tech',
        }
    ] + [
        {
            'image': f'/images/events/gallery/inspirando_futuras_lideres/photo_{i:02d}.webp',
        } for i in range(1, 2)
    ],

    'meetup-312993921': [
        {
            'image': '/images/events/security_day_guayaquil.webp',
            'title': 'Afiche Oficial · AWS Security Day Ecuador',
        }
    ] + [
        {
            'image': f'/images/events/gallery/security_day/photo_{i:02d}.webp',
        } for i in range(1, 7)
    ]
}

def format_gallery_js(items):
    lines = ["    gallery: ["]
    for item in items:
        lines.append("      {")
        lines.append(f"        image: '{item['image']}',")
        if 'title' in item:
            lines.append(f"        title: '{item['title']}',")
        lines.append("      },")
    lines.append("    ],")
    return "\n".join(lines)

def update_file():
    content = DATA_FILE.read_text(encoding='utf-8')
    for event_id, gallery_items in GALLERIES.items():
        gallery_js = format_gallery_js(gallery_items)
        pattern = re.compile(rf"(id:\s*'{event_id}',[\s\S]*?)(gallery:\s*\[[\s\S]*?\]\s*,?)", re.MULTILINE)
        m = pattern.search(content)
        if m:
            content = pattern.sub(rf"\g<1>{gallery_js}", content, count=1)

    DATA_FILE.write_text(content, encoding='utf-8')
    print("Cleaned captions from eventsData.js successfully")

if __name__ == '__main__':
    update_file()
