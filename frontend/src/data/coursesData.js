import { BookOpen, Terminal } from 'lucide-react';
import { COLORS } from '@constants';

export const COURSE_CATEGORIES = [
  { id: 'all', label: 'Todos' },
  { id: 'fundamentals', label: 'Fundamentos Cloud' },
  { id: 'labs', label: 'Laboratorios Prácticos' },
];

export const RECOMMENDED_COURSES = [
  {
    id: 'cloud-practitioner',
    category: 'fundamentals',
    title: 'AWS Cloud Practitioner Essentials',
    subtitle: 'Edición en Español LATAM',
    url: 'https://skillbuilder.aws/learn/94T2BEN85A/aws-cloud-practitioner-essentials-espaol-latam/RX7XZB6CTM',
    icon: BookOpen,
    accent: COLORS.sky,
    level: 'Principiante',
    duration: '6 Horas · Autodidacta',
    language: 'Español LATAM',
    tags: ['Cloud Basics', 'Certificación', 'CLF-C02', 'Arquitectura'],
    description: 'El curso oficial indispensable para dominar los fundamentos de la nube de AWS: conceptos clave, seguridad, bases de datos, cómputo, almacenamiento y modelos de precios.',
    myRecommendation: '¡Es nuestro punto de partida favorito! Si no tienes experiencia previa o quieres asegurar con nosotros tu certificación Foundational, este curso te dejará con bases sólidas.',
    badgeText: 'Esencial para Certificarse',
  },
  {
    id: 'builder-labs',
    category: 'labs',
    title: 'Builder Labs - Introduction to AWS Cloud',
    subtitle: 'Learning Plan con Laboratorios Reales',
    url: 'https://skillbuilder.aws/learning-plan/JE1AJBF5ZP/builder-labs-introduction-to-aws-cloud/955TYR1UFV',
    icon: Terminal,
    accent: COLORS.awsOrange,
    level: 'Principiante a Intermedio',
    duration: 'Hands-on Sandbox',
    language: 'Inglés con subtítulos',
    tags: ['Consola Real', 'S3 & EC2', 'IAM', 'VPC Networking'],
    description: 'Prácticas guiadas paso a paso en una consola de AWS real. Aprende desplegando instancias, configurando permisos de seguridad y levantando infraestructura sin costos.',
    myRecommendation: 'Te lo recomendamos porque la teoría no basta para destacar. En este lab accedes a una cuenta sandbox oficial de AWS para practicar y aprender haciendo sin costos.',
    badgeText: 'Práctica con Consola Real',
  },
];
