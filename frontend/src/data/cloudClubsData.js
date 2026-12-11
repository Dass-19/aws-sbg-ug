import { Flame, TrendingUp } from 'lucide-react';
import { AwsCloudClubLogoIcon } from '@/components/icons';
import { PixelMarkIcon } from '@/components/builder';

export const CLOUD_CLUBS_LEGACY = {
  sectionTitle: 'Origen & Legado',
  sectionSubtitle: 'De AWS Cloud Club a AWS Student Builder Group',
  badge: 'Historia & Trayectoria',
  description: 'Nuestra comunidad nació bajo el programa global de AWS Cloud Clubs en la Universidad de Guayaquil. Gracias al liderazgo pionero y la entrega de la posta de nuestro Capitán Fundador, continuamos construyendo con mayor fuerza.',
  milestones: [
    {
      id: 'foundation',
      step: '01',
      year: '2025',
      title: 'AWS Cloud Club',
      description: 'Creación del club estudiantil oficial en la Facultad de Ciencias Matemáticas y Físicas. Primeros talleres introductorios de AWS IAM, EC2 y S3 para estudiantes de ingeniería.',
      icon: AwsCloudClubLogoIcon,
      accentColor: 'text-builder-blue',
      accentBg: 'bg-builder-blue/10',
      accentBorder: 'border-builder-blue/30',
      bullets: [
        'Creación del capítulo estudiantil pionero en la Facultad de Ciencias Matemáticas y Físicas por el Ingeniero en Software Paul Rizo, egresado de la Universidad de Guayaquil.',
        'Primeras Conferencias introductorias sobre AWS. Servicios IA con Bedrock y Serverless con Lambda',
        'Convocatoria y conformación de la primera generación de miembros activos en la universidad.',
      ],
      images: [
        {
          src: '/images/legacy/cloud_club_foundation_2.webp',
          alt: 'Nacimiento del AWS Cloud Club Universidad de Guayaquil',
        },
        {
          src: '/images/legacy/cloud_club_foundation.webp',
          alt: 'Comunidad estudiantil AWS Cloud Club UG en laboratorios',
        },
        {
          src: '/images/legacy/cloud_club_foundation_3.webp',
          alt: 'Talleres y conferencias de AWS en la FCMF',
        },
      ],
    },
    {
      id: 'torch-pass',
      step: '02',
      year: '2026',
      title: 'Nominación del Sucesor',
      description: 'En el marco del AWS Security Day conectamos con el Ingeniero Paul Rizo, Capitán Fundador del Cloud Club UG. Allí comenzó el traspaso de la posta y el compromiso de continuar liderando la comunidad en la Universidad de Guayaquil.',
      icon: Flame,
      accentColor: 'text-builder-purple',
      accentBg: 'bg-builder-purple/10',
      accentBorder: 'border-builder-purple/30',
      bullets: [
        'Encuentro clave en el AWS Security Day donde conectamos con Paul Rizo y nació la iniciativa de continuidad.',
        'Entrega formal de la posta por parte del Capitán Fundador al nuevo equipo organizador del SBG.',
        'Consolidación de los 4 pilares comunitarios: Hands-on Labs, Certificaciones, Networking e Innovación.',
      ],
      images: [
        {
          src: '/images/legacy/torch_pass_security_day.webp',
          alt: 'Encuentro con Paul Rizo en el AWS Security Day',
        },
      ],
    },
    {
      id: 'evolution-sbg',
      step: '03',
      year: '2026',
      title: 'AWS Student Builder Group',
      description: 'La comunidad evoluciona para integrar el programa AWS Builder Center y Student Rewards, habilitando suscripciones anuales gratuitas de Skill Builder, créditos de nube y torneos Cloud Quest.',
      icon: PixelMarkIcon,
      accentColor: 'text-builder-greenDark',
      accentBg: 'bg-builder-green/10',
      accentBorder: 'border-builder-green/30',
      bullets: [
        'Adopción del modelo global de AWS Student Builder Group.',
        'Consolidación y presentación oficial del nuevo Core Team de AWS SBG UG ante la comunidad estudiantil y la industria tecnológica.',
        'Inicio de los primeros eventos presenciales y talleres técnicos comunitarios en la universidad.',
      ],
      images: [
        {
          src: '/images/legacy/transition_sbg.webp',
          alt: 'Transición a AWS Student Builder Group',
        },
        {
          src: '/images/legacy/core_team_presentation_first_events.webp',
          alt: 'Presentación del Core Team y primeros eventos comunitarios',
        },
      ],
    },
    {
      id: 'expansion',
      step: '04',
      year: '2026',
      title: 'Impacto Comunitario',
      description: 'Consolidación como una de las comunidades universitarias de AWS más activas de la región, participando activamente en AWS Community Day Ecuador y formando a los futuros arquitectos cloud de la UG.',
      icon: TrendingUp,
      accentColor: 'text-builder-pink',
      accentBg: 'bg-builder-pink/10',
      accentBorder: 'border-builder-pink/30',
      bullets: [
        'Constante crecimiento de la comunidad estudiantil con más de 200 miembros activos en la Universidad de Guayaquil.',
        'En camino de la excelencia, participación activa en eventos nacionales e internacionales enla industria tecnológica.',
        'Próximamente, expansión de la comunidad a otros proveedores de nube y tecnologías emergentes en la región.',
      ],
      images: [
        {
          src: '/images/legacy/community_impact_1.webp',
          alt: 'Talleres y actividades de la comunidad AWS UG',
        },
        {
          src: '/images/legacy/community_impact_2.webp',
          alt: 'Encuentros y formación comunitaria',
        },
      ],
    },
  ],
};
