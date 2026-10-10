import React, { useState } from 'react';
import { SectionHeader } from '@components/ui';
import { SOCIAL_LINKS, OFFICIAL_AWS_LINKS } from '@/data/socialData';
import { COMMUNITY_INFO } from '@/data/communityData';
import { 
  MapPin, 
  ExternalLink, 
  Sparkles, 
  Building2, 
  Share2,
  Copy,
  Check,
  ArrowUpRight,
  GraduationCap
} from 'lucide-react';
import AwsOfficialLogo from '@/components/icons/AwsOfficialLogo';
import WhatsAppIcon from '@/components/icons/WhatsAppIcon';
import { useInView } from '@/hooks/useInView';

const tint = (accent, pct) => `color-mix(in srgb, ${accent} ${pct}%, transparent)`;

export default function ContactSection() {
  const { ref: socialRef, isInView: socialInView } = useInView({ threshold: 0.1, triggerOnce: true });
  const { ref: infoRef, isInView: infoInView } = useInView({ threshold: 0.1, triggerOnce: true });

  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = () => {
    navigator.clipboard.writeText('awssbgug@gmail.com');
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2500);
  };

  const getSocialAccent = (name) => {
    switch (name) {
      case 'WhatsApp': return '#25d366';
      case 'LinkedIn': return '#0a66c2';
      case 'Instagram': return '#e1306c';
      case 'TikTok': return '#00c4cc';
      case 'Meetup': return '#ed1c40';
      case 'YouTube': return '#ff0000';
      case 'GitHub': return '#24292f';
      default: return '#0F47AD';
    }
  };

  return (
    <section id="contacto" className="relative pt-6 sm:pt-8 pb-12 sm:pb-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      {/* Dynamic ambient accent glows */}
      <div className="absolute top-1/4 -left-20 w-[500px] h-[350px] bg-[#0F47AD]/5 blur-[130px] rounded-full pointer-events-none -z-10" />
      <div className="absolute bottom-1/3 -right-20 w-[450px] h-[350px] bg-emerald-500/5 blur-[140px] rounded-full pointer-events-none -z-10" />

      <SectionHeader
        badge="Canales de Comunicación"
        code={{ lang: 'js', line: "fetch('/contacto', { method: 'POST' })" }}
        title="Canales de Comunicación"
        subtitle="Encuentra todas nuestras redes sociales, grupos de WhatsApp, enlaces oficiales de AWS y la información para conectarte directamente con nosotros."
      />

      {/* Grid Principal de Redes Sociales */}
      <div ref={socialRef} className="mb-16">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center shrink-0">
            <Share2 className="w-4 h-4 text-[#0F47AD]" />
          </div>
          <h3 className="text-lg sm:text-xl font-bold text-slate-900">
            Canales Oficiales
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {SOCIAL_LINKS.map((social, idx) => {
            const IconComponent = social.icon;
            const accent = getSocialAccent(social.name);
            const delayMs = (idx % 6) * 70;

            return (
              <a
                key={social.name}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{ 
                  '--accent': accent,
                  transitionDelay: `${delayMs}ms`
                }}
                className={`group relative p-4 sm:p-5 rounded-2xl bg-white border border-slate-200 transition-all duration-700 ease-out hover:-translate-y-2 shadow-md hover:shadow-xl flex items-center justify-between overflow-hidden cursor-pointer ${
                  socialInView ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-[0.98]'
                }`}
              >
                {/* Top accent strip & radial hover glow */}
                <div 
                  className="absolute inset-x-0 top-0 h-1.5 transition-all duration-300 group-hover:h-2" 
                  style={{ background: accent }} 
                />
                <div
                  className="absolute inset-x-0 top-0 h-36 opacity-20 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                  style={{ background: `radial-gradient(ellipse at top left, ${tint(accent, 18)}, transparent 70%)` }}
                />
                <div
                  className="absolute inset-0 rounded-2xl border opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                  style={{ borderColor: tint(accent, 45) }}
                />

                <div className="relative flex items-center gap-3.5 sm:gap-4 min-w-0 pr-2">
                  <div 
                    className="w-10 h-10 flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 shrink-0"
                    style={{ color: accent }}
                  >
                    <IconComponent className="w-7 h-7 sm:w-8 sm:h-8 transition-transform duration-300" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-base font-bold text-slate-900 group-hover:text-slate-900 transition-colors truncate">
                      {social.name}
                    </h4>
                    <p 
                      className="text-xs font-semibold flex items-center gap-1 mt-0.5 transition-colors truncate"
                      style={{ color: accent }}
                    >
                      {social.handle || `Comunidad ${social.name}`}
                    </p>
                  </div>
                </div>

                <div 
                  className="relative p-1.5 flex items-center justify-center transition-all duration-300 group-hover:scale-110 shrink-0"
                  style={{ color: accent }}
                >
                  <ArrowUpRight className="w-5 h-5 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                </div>
              </a>
            );
          })}
        </div>
      </div>

      {/* Grid de 2 Columnas Equilibrado: Col 1 (UG + WhatsApp) | Col 2 (Enlaces Oficiales AWS) */}
      <div 
        ref={infoRef} 
        className={`grid grid-cols-1 lg:grid-cols-2 gap-6 transition-all duration-700 ease-out ${
          infoInView ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-[0.98]'
        }`}
      >
        
        {/* Col 1: Stack de Universidad de Guayaquil + Comunidad de WhatsApp */}
        <div className="flex flex-col gap-6">
          
          {/* Card 1: Universidad de Guayaquil */}
          <div className="relative p-5 sm:p-6 rounded-3xl bg-white border border-slate-200 shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group hover:-translate-y-1">
            {/* Top accent strip & radial glow */}
            <div className="absolute inset-x-0 top-0 h-1.5 bg-[#ff9900]" />
            <div
              className="absolute inset-x-0 top-0 h-32 opacity-20 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
              style={{ background: 'radial-gradient(ellipse at top left, rgba(255,153,0,0.14), transparent 70%)' }}
            />

            <div className="relative">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 shadow-sm shrink-0">
                  <Building2 className="w-5 h-5 text-[#ff9900]" />
                </div>
                <div>
                  <h4 className="text-lg font-extrabold text-slate-900">Universidad de Guayaquil</h4>
                </div>
              </div>

              <div className="space-y-2.5 text-xs text-slate-600">
                {/* Ubicación */}
                <a
                  href="https://maps.app.goo.gl/7XxpxZ1KpTFZwq337"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50/80 border border-slate-200 hover:border-[#ff9900]/50 hover:bg-amber-50/30 transition-all shadow-xs group/loc"
                  title="Abrir ubicación de la FCMF en Google Maps"
                >
                  <div className="flex items-center gap-2.5 min-w-0 pr-2">
                    <MapPin className="w-4 h-4 text-[#ff9900] shrink-0 group-hover/loc:scale-125 transition-transform" />
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 group-hover/loc:text-[#ff9900] transition-colors truncate">
                        {COMMUNITY_INFO.faculty}
                      </p>
                      <p className="text-slate-500 text-[11px] truncate">Av. Delta y Av. Kennedy, Ciudadela Universitaria</p>
                    </div>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover/loc:text-[#ff9900] shrink-0 transition-colors" />
                </a>

                {/* Oferta Académica */}
                <a
                  href="https://admision.ug.edu.ec/oferta-ug/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50/80 border border-slate-200 hover:border-[#ff9900]/50 hover:bg-amber-50/30 transition-all shadow-xs group/oferta"
                  title="Ver oferta académica oficial de la Universidad de Guayaquil"
                >
                  <div className="flex items-center gap-2.5 min-w-0 pr-2">
                    <GraduationCap className="w-4 h-4 text-[#ff9900] shrink-0 group-hover/oferta:scale-125 transition-transform" />
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 group-hover/oferta:text-[#ff9900] transition-colors truncate">
                        Oferta Académica UG
                      </p>
                      <p className="text-[#ff9900] font-mono text-[11px] truncate font-medium">admision.ug.edu.ec/oferta-ug</p>
                    </div>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover/oferta:text-[#ff9900] shrink-0 transition-colors" />
                </a>
              </div>
            </div>
          </div>

          {/* Card 2: Comunidad de WhatsApp & Dudas */}
          <div className="relative p-5 sm:p-6 rounded-3xl bg-white border border-slate-200 shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group hover:-translate-y-1">
            {/* Top accent strip & radial glow */}
            <div className="absolute inset-x-0 top-0 h-1.5 bg-[#25D366]" />
            <div
              className="absolute inset-0 opacity-15 group-hover:opacity-25 transition-opacity duration-500 pointer-events-none"
              style={{ background: 'radial-gradient(circle at 50% 0%, rgba(37,211,102,0.25), transparent 70%)' }}
            />
            
            <div className="relative">
              <div className="flex items-center gap-3 mb-2.5">
                <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-200 text-[#25D366] flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 shadow-sm shrink-0">
                  <WhatsAppIcon className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-lg font-extrabold text-slate-900">¿Tienes dudas o sugerencias?</h4>
                </div>
              </div>

              <p className="text-xs text-slate-600 leading-relaxed mb-4">
                ¡Escríbenos directamente en nuestro grupo de <strong className="text-slate-900 font-bold">WhatsApp</strong>! La comunidad y el equipo están siempre activos para ayudarte.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row items-center gap-2.5">
                <a
                  href="https://chat.whatsapp.com/GrMcGMJhDJcBSusbNg9PbF"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full sm:flex-1 px-4 py-2.5 rounded-xl bg-[#25D366] text-white font-extrabold text-xs hover:bg-[#20ba59] active:scale-95 transition-all duration-300 cursor-pointer shadow-md hover:shadow-emerald-500/25 group/btn"
                >
                  <WhatsAppIcon className="w-4 h-4 group-hover/btn:scale-110 transition-transform" />
                  <span>Preguntar en WhatsApp</span>
                  <ExternalLink className="w-3.5 h-3.5 ml-0.5 opacity-80 group-hover/btn:translate-x-0.5 transition-transform" />
                </a>

                {/* Copy Email Alternative */}
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center justify-center gap-1.5 w-full sm:w-auto px-3.5 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-xs font-mono text-slate-600 hover:text-slate-900 transition-all cursor-pointer active:scale-95 shadow-2xs"
                  title="Copiar correo oficial de la comunidad"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-700 font-semibold">¡Copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-slate-500" />
                      <span>Copiar correo</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

        </div>

        {/* Col 2: Enlaces Oficiales de AWS (Card vertical de altura completa) */}
        <div 
          className="relative p-6 sm:p-7 rounded-3xl bg-white border border-slate-200 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden group hover:-translate-y-1"
        >
          {/* Top accent strip & radial glow */}
          <div className="absolute inset-x-0 top-0 h-1.5 bg-[#0F47AD]" />
          <div
            className="absolute inset-x-0 top-0 h-40 opacity-20 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
            style={{ background: 'radial-gradient(ellipse at top left, rgba(15,71,173,0.14), transparent 70%)' }}
          />

          <div className="relative flex flex-col h-full justify-between">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-11 h-11 rounded-2xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-6 transition-all duration-300 shadow-sm p-1.5 shrink-0">
                  <AwsOfficialLogo className="w-full h-full object-contain" />
                </div>
                <div>
                  <h4 className="text-lg sm:text-xl font-extrabold text-slate-900">Enlaces Oficiales de AWS</h4>
                </div>
              </div>

              <p className="text-xs sm:text-sm text-slate-600 mb-5 leading-relaxed">
                Accede a las plataformas oficiales de AWS para canjear créditos estudiantiles, entrenar con laboratorios guiados y verificar tus certificaciones.
              </p>

              <div className="space-y-3">
                {OFFICIAL_AWS_LINKS.map((link, idx) => (
                  <a
                    key={idx}
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group/link flex items-center justify-between p-3.5 rounded-xl bg-slate-50/80 border border-slate-200 hover:border-[#0F47AD]/50 hover:bg-blue-50/40 transition-all duration-200 shadow-xs hover:-translate-y-0.5"
                  >
                    <div className="flex items-center gap-3 min-w-0 pr-2">
                      <div className="w-2 h-2 rounded-full bg-[#0F47AD] shrink-0 group-hover/link:scale-150 transition-transform duration-200" />
                      <span className="text-xs font-semibold text-slate-700 group-hover/link:text-[#0F47AD] truncate">
                        {link.label}
                      </span>
                    </div>
                    <ExternalLink className="w-4 h-4 text-slate-400 group-hover/link:text-[#0F47AD] shrink-0 group-hover/link:translate-x-0.5 transition-all" />
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
