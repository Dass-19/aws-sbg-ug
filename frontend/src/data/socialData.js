import MeetupIcon from '@/components/icons/MeetupIcon';
import LinkedInIcon from '@/components/icons/LinkedInIcon';
import InstagramIcon from '@/components/icons/InstagramIcon';
import TikTokIcon from '@/components/icons/TikTokIcon';
import WhatsAppIcon from '@/components/icons/WhatsAppIcon';
import YouTubeIcon from '@/components/icons/YouTubeIcon';

export const SOCIAL_LINKS = [
  {
    name: 'WhatsApp',
    url: 'https://chat.whatsapp.com/JcP04n8PYVkJtsconrsy0e?mode=gi_t',
    iconColor: 'text-emerald-400 bg-emerald-500/10',
    hoverBorder: 'hover:border-emerald-500/40',
    hoverText: 'group-hover:text-emerald-400',
    icon: WhatsAppIcon,
  },
  {
    name: 'Instagram',
    url: 'https://www.instagram.com/aws_sbg_ug/',
    iconColor: 'text-[#e1306c] bg-pink-500/10',
    hoverBorder: 'hover:border-pink-500/40',
    hoverText: 'group-hover:text-pink-400',
    icon: InstagramIcon,
  },
  {
    name: 'LinkedIn',
    url: 'https://www.linkedin.com/company/aws-sbg-at-universidad-de-guayaquil',
    iconColor: 'text-[#0a66c2] bg-blue-500/10',
    hoverBorder: 'hover:border-blue-500/40',
    hoverText: 'group-hover:text-blue-400',
    icon: LinkedInIcon,
  },
  {
    name: 'TikTok',
    url: 'https://www.tiktok.com/@aws_sbg_ug',
    iconColor: 'text-[#42b4ff] bg-[#42b4ff]/10',
    hoverBorder: 'hover:border-[#42b4ff]/40',
    hoverText: 'group-hover:text-[#42b4ff]',
    icon: TikTokIcon,
  },
  {
    name: 'Meetup',
    url: 'https://www.meetup.com/es-es/aws-cloud-club-at-universidad-de-guayaquil/',
    iconColor: 'text-[#f64060] bg-red-500/10',
    hoverBorder: 'hover:border-red-500/40',
    hoverText: 'group-hover:text-red-400',
    icon: MeetupIcon,
  },
  {
    name: 'YouTube',
    url: 'https://www.youtube.com/channel/UCz-N7kMrHQcx3Wp7l5YMX2Q',
    iconColor: 'text-[#ff0000] bg-red-500/10',
    hoverBorder: 'hover:border-red-500/40',
    hoverText: 'group-hover:text-red-400',
    icon: YouTubeIcon,
  },
];

export const OFFICIAL_AWS_LINKS = [
  {
    label: 'Student Rewards en Builder Center',
    url: 'https://builder.aws.com/',
  },
  {
    label: 'AWS Skill Builder',
    url: 'https://skillbuilder.aws',
  },
  {
    label: 'Certificaciones AWS',
    url: 'https://aws.amazon.com/certification/',
  },
  {
    label: 'AWS for Students',
    url: 'https://aws.amazon.com/developer/community/students/',
  },
];
