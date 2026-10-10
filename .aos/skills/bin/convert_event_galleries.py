import os
import glob
from pathlib import Path
from PIL import Image

SOURCE_ROOT = Path(r"C:\Users\H P\Desktop\images")
TARGET_ROOT = Path(r"c:\Users\H P\Desktop\Dass\projects\builderCenterAWS\frontend\public\images\events\gallery")

FOLDER_MAPPING = {
    'the_history_behind': {
        'id': 'meetup-316660032',
        'title': 'The history behind the first Cloud Club and the Certified Cloud Practitioner',
        'cover_title': 'Portada Oficial del Evento',
        'cover_caption': 'The history behind the first Cloud Club and the Certified Cloud Practitioner.',
        'photo_caption': 'Encuentro y sesión en vivo de la comunidad AWS SBG UG.'
    },
    'serverless_api': {
        'id': 'meetup-316207246',
        'title': 'Workshop: Serverless API con DynamoDB — Campus Event Tracker',
        'cover_title': 'Portada Oficial del Workshop',
        'cover_caption': 'Workshop: Serverless API con DynamoDB — Campus Event Tracker.',
        'photo_caption': 'Sesión práctica de arquitectura Serverless y DynamoDB.'
    },
    'aws_from_scratch': {
        'id': 'meetup-315602173',
        'title': 'AWS from Scratch — Fundamentos y Primeros Pasos en la Nube',
        'cover_title': 'Portada Oficial del Taller',
        'cover_caption': 'AWS from Scratch — Fundamentos y Primeros Pasos en la Nube.',
        'photo_caption': 'Jornada presencial de fundamentos de la nube en la FCMF (UG).'
    },
    'community_day': {
        'id': 'meetup-314902222',
        'title': 'AWS Community Day Ecuador 2026 — Cuenca',
        'cover_title': 'Afiche Oficial · AWS Community Day Ecuador 2026',
        'cover_caption': 'Encuentro nacional de la comunidad AWS en la Universidad Politécnica Salesiana, Cuenca.',
        'photo_caption': 'Delegación estudiantil y stand oficial de AWS SBG UG en el Community Day Cuenca.'
    },
    'gen_ai_security_day': {
        'id': 'meetup-315012075',
        'title': 'AWS GenAI Security Day — Amenazas, Riesgos y Mejores Prácticas',
        'cover_title': 'Afiche Oficial · AWS GenAI Security Day',
        'cover_caption': 'Jornada intensiva de seguridad e IA Generativa en ECOTEC Guayaquil.',
        'photo_caption': 'Participación de la comunidad AWS SBG UG en el AWS GenAI Security Day.'
    },
    'inspirando_futuras_lideres': {
        'id': 'meetup-313531510',
        'title': 'Inspirando Futuras Líderes EXTRAORDINARIAS en el Mundo Tech',
        'cover_title': 'Afiche Oficial · Inspirando Futuras Líderes Tech',
        'cover_caption': 'Encuentro presencial en la Universidad Católica Santiago de Guayaquil.',
        'photo_caption': 'Participación y dinámicas en el encuentro de liderazgo femenino tech.'
    },
    'security_day': {
        'id': 'meetup-312993921',
        'title': 'AWS Security Day Ecuador — Guayaquil',
        'cover_title': 'Afiche Oficial · AWS Security Day Ecuador',
        'cover_caption': 'Jornada técnica de seguridad en la nube en la Universidad Politécnica Salesiana, Guayaquil.',
        'photo_caption': 'Comunidad universitaria participando en el AWS Security Day Guayaquil.'
    }
}

def process_images():
    TARGET_ROOT.mkdir(parents=True, exist_ok=True)
    summary = {}
    
    for folder_name, meta in FOLDER_MAPPING.items():
        src_dir = SOURCE_ROOT / folder_name
        dest_dir = TARGET_ROOT / folder_name
        dest_dir.mkdir(parents=True, exist_ok=True)
        
        if not src_dir.exists():
            print(f"Folder not found: {src_dir}")
            continue
            
        files = sorted(list(src_dir.glob("*.jpeg")) + list(src_dir.glob("*.jpg")) + list(src_dir.glob("*.png")))
        print(f"Processing {folder_name}: {len(files)} images found.")
        
        converted = []
        for i, src_file in enumerate(files, start=1):
            out_name = f"photo_{i:02d}.webp"
            out_path = dest_dir / out_name
            
            with Image.open(src_file) as img:
                # Convert to RGB if needed
                if img.mode in ('RGBA', 'LA', 'P'):
                    img = img.convert('RGB')
                
                # Resize if excessively large (e.g. max width 2048)
                max_w = 2048
                if img.width > max_w:
                    h = int(img.height * (max_w / img.width))
                    img = img.resize((max_w, h), Image.Resampling.LANCZOS)
                
                img.save(out_path, format='WEBP', quality=85, method=6)
                
            web_path = f"/images/events/gallery/{folder_name}/{out_name}"
            converted.append({
                'image': web_path,
                'caption': meta['photo_caption']
            })
            
        summary[folder_name] = converted
        
    print("Done converting images.")
    return summary

if __name__ == '__main__':
    process_images()
