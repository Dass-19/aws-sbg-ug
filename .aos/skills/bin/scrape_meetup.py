#!/usr/bin/env python3
"""
scrape_meetup.py
Script CLI para scrapear eventos de Meetup, extraer sus metadatos estructurados
y descargar/convertir su afiche oficial a formato WebP optimizado.
"""

import sys
import os
import re
import json
import argparse
import urllib.request
from datetime import datetime
from PIL import Image
import io

def parse_meetup_url(url: str):
    """Extrae el ID del evento de la URL de Meetup."""
    match = re.search(r'/events/(\d+)', url)
    if match:
        return match.group(1)
    return "event"

def format_date_es(iso_str: str) -> str:
    """Convierte fecha ISO (ej: 2026-09-05T09:30:00-05:00) a formato amigable en español."""
    try:
        # Extraer solo fecha si viene con offset
        dt_part = iso_str.split('T')[0]
        dt = datetime.strptime(dt_part, '%Y-%m-%d')
        meses = [
            'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
            'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
        ]
        return f"{dt.day} de {meses[dt.month - 1]}, {dt.year}"
    except Exception:
        return iso_str

def format_time_range(start_iso: str, end_iso: str) -> str:
    """Formatea rango de hora (ej: 09:30 - 16:00 (ECT))."""
    try:
        start_t = start_iso.split('T')[1][:5] if 'T' in start_iso else ''
        end_t = end_iso.split('T')[1][:5] if end_iso and 'T' in end_iso else ''
        if start_t and end_t:
            return f"{start_t} - {end_t} (ECT)"
        elif start_t:
            return f"{start_t} (ECT)"
        return ""
    except Exception:
        return ""

def scrape_event(url: str, out_name: str = None, download_dir: str = "frontend/public/images/events"):
    print(f"[*] Obteniendo información de: {url} ...")
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'})
    
    with urllib.request.urlopen(req) as response:
        html = response.read().decode('utf-8', errors='ignore')
        
    event_id = parse_meetup_url(url)
    
    # 1. Intentar parsear JSON-LD
    json_match = re.search(r'\{"@context":"https://schema\.org","@type":"Event".*?\}</script>', html, re.DOTALL)
    event_data = {}
    
    if json_match:
        try:
            raw_json = json_match.group(0).replace('</script>', '')
            event_data = json.loads(raw_json)
        except Exception as e:
            print(f"[!] Error al parsear JSON-LD: {e}")
            
    title = event_data.get('name')
    if not title:
        title_match = re.search(r'<title[^>]*>(.*?)</title>', html)
        title = title_match.group(1).split(',')[0].strip() if title_match else f"Evento Meetup {event_id}"
        
    # Limpiar título
    title = re.sub(r'\s*\|\s*Meetup', '', title).strip()
    
    start_date_iso = event_data.get('startDate', '')
    end_date_iso = event_data.get('endDate', '')
    
    date_str = format_date_es(start_date_iso) if start_date_iso else "Fecha por confirmar"
    time_str = format_time_range(start_date_iso, end_date_iso)
    
    # Location
    location_data = event_data.get('location', {})
    loc_name = location_data.get('name', '')
    address_data = location_data.get('address', {})
    locality = address_data.get('addressLocality', '')
    
    if loc_name and locality and locality not in loc_name:
        full_location = f"{loc_name} ({locality})"
    elif loc_name:
        full_location = loc_name
    else:
        full_location = "Sesión Online en Vivo"
        
    attendance_mode = event_data.get('eventAttendanceMode', '')
    modality = "Online" if "Online" in attendance_mode else "Presencial"
    
    # Description
    desc = event_data.get('description', '')
    # Limpiar saltos dobles y markdown crudo
    desc_clean = ' '.join(desc.split())[:250] + '...' if desc else 'Descripción del evento.'
    
    # Image extraction
    image_url = None
    images = event_data.get('image', [])
    if isinstance(images, list) and images:
        image_url = images[0]
    elif isinstance(images, str):
        image_url = images
        
    if not image_url:
        og_img = re.search(r'<meta\s+property="og:image"\s+content="([^"]+)"', html)
        if og_img:
            image_url = og_img.group(1)
            
    # Download & Convert Image to WebP
    final_img_path = ""
    if image_url:
        if not out_name:
            # Slugify title
            slug = re.sub(r'[^a-zA-Z0-9]+', '_', title.lower()).strip('_')[:30]
            out_name = slug
            
        os.makedirs(download_dir, exist_ok=True)
        webp_filename = f"{out_name}.webp"
        webp_full_path = os.path.join(download_dir, webp_filename)
        
        print(f"[*] Descargando portada desde: {image_url}")
        img_req = urllib.request.Request(image_url, headers={'User-Agent': 'Mozilla/5.0'})
        with urllib.request.urlopen(img_req) as img_resp:
            img_bytes = img_resp.read()
            img = Image.open(io.BytesIO(img_bytes))
            img.save(webp_full_path, 'WEBP', quality=85)
            print(f"[✓] Afiche guardado en: {webp_full_path} (dimensiones: {img.size})")
            final_img_path = f"/images/events/{webp_filename}"

    # Generate snippet for eventsData.js
    snippet = {
        "id": f"meetup-{event_id}",
        "title": title,
        "type": "Encuentro de la Comunidad",
        "image": final_img_path or "/images/community_day_ug.webp",
        "role": "Participación y Networking",
        "date": date_str,
        "time": time_str,
        "location": full_location,
        "modality": modality,
        "attendees": 50,
        "badge": "AWS User Group",
        "badgeColor": "border-[#ad5cff]/30 text-[#ad5cff] bg-[#ad5cff]/10",
        "description": desc_clean,
        "highlights": [
            "Conferencias magistrales con especialistas cloud",
            "Networking con la comunidad y líderes de tecnología",
            "Talleres y espacios de preguntas y respuestas"
        ],
        "tags": ["AWS", "Cloud", "Networking", "User Group"],
        "link": url,
        "actionLabel": "Ver en Meetup",
        "gallery": [
            {
                "image": final_img_path or "/images/community_day_ug.webp",
                "title": f"Afiche Oficial · {title}",
                "caption": f"{title} - {full_location}"
            }
        ]
    }
    
    print("\n" + "="*50)
    print("OBJETO LISTO PARA `frontend/src/data/eventsData.js`:")
    print("="*50)
    print(json.dumps(snippet, indent=2, ensure_ascii=False))
    print("="*50 + "\n")
    return snippet

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Scrape Meetup event metadata and download poster in WebP format.")
    parser.add_argument("url", help="URL del evento en Meetup")
    parser.add_argument("--out-name", help="Nombre del archivo webp generado (sin extensión)")
    parser.add_argument("--out-dir", default="frontend/public/images/events", help="Directorio de destino de la imagen")
    
    args = parser.parse_args()
    scrape_event(args.url, args.out_name, args.out_dir)
