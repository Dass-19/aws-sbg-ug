import MeetupIcon from '@/components/icons/MeetupIcon';
import LinkedInIcon from '@/components/icons/LinkedInIcon';
import InstagramIcon from '@/components/icons/InstagramIcon';
import TikTokIcon from '@/components/icons/TikTokIcon';
import WhatsAppIcon from '@/components/icons/WhatsAppIcon';
import YouTubeIcon from '@/components/icons/YouTubeIcon';

export const SOCIAL_LINKS = [
  {
    name: 'WhatsApp',
    handle: 'Comunidad',
    url: 'https://chat.whatsapp.com/GrMcGMJhDJcBSusbNg9PbF',
    iconColor: 'text-emerald-500 bg-emerald-50',
    hoverBorder: 'hover:border-emerald-500/40',
    hoverText: 'group-hover:text-emerald-500',
    icon: WhatsAppIcon,
  },
  {
    name: 'Instagram',
    handle: '@aws_sbg_ug',
    url: 'https://www.instagram.com/aws_sbg_ug/',
    iconColor: 'text-[#e1306c] bg-pink-50',
    hoverBorder: 'hover:border-pink-500/40',
    hoverText: 'group-hover:text-pink-500',
    icon: InstagramIcon,
  },
  {
    name: 'LinkedIn',
    handle: 'AWS SBG at UG',
    url: 'https://www.linkedin.com/company/aws-sbg-at-universidad-de-guayaquil',
    iconColor: 'text-[#0a66c2] bg-blue-50',
    hoverBorder: 'hover:border-blue-500/40',
    hoverText: 'group-hover:text-blue-500',
    icon: LinkedInIcon,
  },
  {
    name: 'TikTok',
    handle: '@aws_sbg_ug',
    url: 'https://www.tiktok.com/@aws_sbg_ug',
    iconColor: 'text-[#00c4cc] bg-cyan-50',
    hoverBorder: 'hover:border-cyan-500/40',
    hoverText: 'group-hover:text-cyan-500',
    icon: TikTokIcon,
  },
  {
    name: 'Meetup',
    handle: 'AWS SBG at UG',
    url: 'https://www.meetup.com/es-es/aws-cloud-club-at-universidad-de-guayaquil/',
    iconColor: 'text-[#ed1c40] bg-red-50',
    hoverBorder: 'hover:border-red-500/40',
    hoverText: 'group-hover:text-red-500',
    icon: MeetupIcon,
  },
  {
    name: 'YouTube',
    handle: 'Grabaciones',
    url: 'https://www.youtube.com/channel/UCz-N7kMrHQcx3Wp7l5YMX2Q',
    iconColor: 'text-[#ff0000] bg-red-50',
    hoverBorder: 'hover:border-red-500/40',
    hoverText: 'group-hover:text-red-500',
    icon: YouTubeIcon,
  },
];

export const OFFICIAL_AWS_LINKS = [
  {
    label: 'Builder Center',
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
    url: 'https://builder.aws.com/community/student-builder-groups',
  },
];
