import { MeetupIcon, LinkedInIcon, InstagramIcon, TikTokIcon } from '@/components/icons';

export const SOCIAL_LINKS = [
  {
    name: 'Meetup',
    url: 'https://www.meetup.com/es-es/aws-cloud-club-at-universidad-de-guayaquil/',
    iconColor: 'text-[#f64060] bg-red-500/10',
    hoverBorder: 'hover:border-red-500/40',
    hoverText: 'group-hover:text-red-400',
    icon: MeetupIcon,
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
    name: 'Instagram',
    url: 'https://www.instagram.com/aws_sbg_ug/',
    iconColor: 'text-[#e1306c] bg-pink-500/10',
    hoverBorder: 'hover:border-pink-500/40',
    hoverText: 'group-hover:text-pink-400',
    icon: InstagramIcon,
  },
  {
    name: 'TikTok',
    url: 'https://www.tiktok.com/@aws_sbg_ug',
    iconColor: 'text-cyan-400 bg-cyan-500/10',
    hoverBorder: 'hover:border-cyan-400/40',
    hoverText: 'group-hover:text-cyan-400',
    icon: TikTokIcon,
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
