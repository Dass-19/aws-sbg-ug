import React, { useState } from 'react';
import { SectionHeader } from '@components/ui';
import { SOCIAL_LINKS, OFFICIAL_AWS_LINKS, COMMUNITY_INFO } from '@data';
import { 
  MapPin, 
  Mail, 
  Send, 
  ExternalLink, 
  MessageSquare, 
  Sparkles, 
  CheckCircle2, 
  Building2, 
  Globe2,
  Share2
} from 'lucide-react';
import { AwsChipIcon } from '@/components/icons';

const tint = (accent, pct) => `color-mix(in srgb, ${accent} ${pct}%, transparent)`;

export default function ContactSection() {
  const [formState, setFormState] = useState({
    name: '',
    email: '',
    subject: 'Duda sobre beneficios / Canje SheerID',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const mailtoLink = `mailto:comunidad@aws-sbg-ug.com?subject=${encodeURIComponent(
      `[AWS SBG UG Contacto] ${formState.subject} - ${formState.name}`
    )}&body=${encodeURIComponent(
      `Nombre: ${formState.name}\nCorreo: ${formState.email}\n\nMensaje:\n${formState.message}`
    )}`;
    
    window.location.href = mailtoLink;
    setSubmitted(true);
  };

  const getSocialAccent = (name) => {
    switch (name) {
      case 'WhatsApp': return '#25d366';
      case 'LinkedIn': return '#0a66c2';
      case 'Instagram': return '#e1306c';
      case 'GitHub': return '#f3f4f6';
      case 'Meetup': return '#ed1c40';
      case 'YouTube': return '#ff0000';
      case 'TikTok': return '#00f2fe';
      default: return '#42b4ff';
    }
  };

  return (
    <section id="contacto" className="relative py-6 sm:py-10 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto overflow-hidden">
      {/* Dynamic ambient accent glows */}
      <div className="absolute top-1/4 -left-20 w-[500px] h-[350px] bg-[#42b4ff]/12 blur-[130px] rounded-full pointer-events-none -z-10" />
      <div className="absolute top-1/2 -right-20 -translate-y-1/2 w-[450px] h-[350px] bg-indigo-600/12 blur-[140px] rounded-full pointer-events-none -z-10" />
      <div className="absolute -bottom-10 left-1/3 w-[400px] h-[300px] bg-amber-500/10 blur-[130px] rounded-full pointer-events-none -z-10" />

      <SectionHeader
        badge="Canales de Comunicación"
        title="Contacto & Comunidad Oficial"
        subtitle="Encuentra todas nuestras redes sociales, grupos de WhatsApp, enlaces oficiales de AWS y la información para conectarte directamente con nosotros."
      />

      {/* Grid Principal de Redes Sociales */}
      <div className="mb-16">
        <div className="flex items-center gap-2 mb-6">
          <Share2 className="w-5 h-5 text-[#42b4ff]" />
          <h3 className="text-lg sm:text-xl font-bold text-white">
            Nuestras Redes Sociales & Canales Oficiales
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {SOCIAL_LINKS.map((social) => {
            const IconComponent = social.icon;
            const accent = getSocialAccent(social.name);

            return (
              <a
                key={social.name}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{ '--accent': accent }}
                className="group relative p-5 rounded-2xl bg-[#141b24] border border-[#253241] transition-all duration-300 hover:-translate-y-1.5 shadow-xl flex items-center justify-between overflow-hidden"
              >
                {/* Top accent strip & radial hover glow */}
                <div 
                  className="absolute inset-x-0 top-0 h-1" 
                  style={{ background: `linear-gradient(90deg, ${accent}, ${tint(accent, 15)})` }} 
                />
                <div
                  className="absolute inset-x-0 top-0 h-36 opacity-30 group-hover:opacity-100 transition-opacity pointer-events-none"
                  style={{ background: `radial-gradient(ellipse at top left, ${tint(accent, 18)}, transparent 70%)` }}
                />
                <div
                  className="absolute inset-0 rounded-2xl border opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                  style={{ borderColor: tint(accent, 45) }}
                />

                <div className="relative flex items-center gap-4">
                  <div 
                    className="w-12 h-12 rounded-2xl border flex items-center justify-center group-hover:scale-105 group-hover:rotate-3 transition-transform shadow-md"
                    style={{ color: accent, background: tint(accent, 12), borderColor: tint(accent, 30) }}
                  >
                    <IconComponent className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-white group-hover:text-white transition-colors">
                      {social.name}
                    </h4>
                    <p 
                      className="text-xs font-mono flex items-center gap-1 mt-0.5"
                      style={{ color: accent }}
                    >
                      Ir a {social.name}
                      <ExternalLink className="w-3 h-3 ml-0.5 opacity-70 group-hover:opacity-100" />
                    </p>
                  </div>
                </div>

                <span 
                  className="relative w-8 h-8 rounded-xl border flex items-center justify-center transition-all group-hover:translate-x-1"
                  style={{ color: accent, background: tint(accent, 10), borderColor: tint(accent, 25) }}
                >
                  →
                </span>
              </a>
            );
          })}
        </div>
      </div>

      {/* Grid de 2 Columnas: Enlaces Oficiales AWS + Ubicación Institucional */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
        
        {/* Col 1: Enlaces Oficiales de AWS & Builder Center */}
        <div className="relative p-6 sm:p-8 rounded-3xl bg-[#141b24] border border-[#253241] shadow-xl overflow-hidden group">
          {/* Top accent strip & radial glow */}
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#42b4ff] via-[#60c3ff] to-[#38bdf8]" />
          <div
            className="absolute inset-x-0 top-0 h-40 opacity-40 group-hover:opacity-100 transition-opacity pointer-events-none"
            style={{ background: 'radial-gradient(ellipse at top left, rgba(66,180,255,0.15), transparent 70%)' }}
          />

          <div className="relative">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-12 h-12 rounded-2xl bg-[#42b4ff]/15 border border-[#42b4ff]/30 flex items-center justify-center group-hover:scale-105 group-hover:rotate-3 transition-transform shadow-md">
                <AwsChipIcon className="w-6 h-6 text-[#42b4ff]" />
              </div>
              <div>
                <span className="text-[10px] font-mono text-[#42b4ff] uppercase tracking-wider font-bold px-2 py-0.5 rounded bg-[#42b4ff]/10 border border-[#42b4ff]/30">
                  Ecosistema Amazon Web Services
                </span>
                <h4 className="text-xl font-extrabold text-white mt-1">Enlaces Oficiales de AWS</h4>
              </div>
            </div>
            
            <p className="text-xs text-slate-300 mb-6 leading-relaxed">
              Accede a las plataformas oficiales de AWS para canjear créditos estudiantiles, entrenar con laboratorios guiados y verificar tus certificaciones.
            </p>

            <div className="space-y-3">
              {OFFICIAL_AWS_LINKS.map((link, idx) => (
                <a
                  key={idx}
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/link flex items-center justify-between p-3.5 rounded-xl bg-[#0f151e] border border-[#253241] hover:border-[#42b4ff]/50 hover:bg-[#161f2c] transition-all shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-2 rounded-full bg-[#42b4ff] group-hover/link:scale-125 transition-transform" />
                    <span className="text-xs font-semibold text-slate-200 group-hover/link:text-white">
                      {link.label}
                    </span>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-400 group-hover/link:text-[#42b4ff] transition-colors" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Col 2: Ubicación & Universidad */}
        <div className="relative p-6 sm:p-8 rounded-3xl bg-[#141b24] border border-[#253241] shadow-xl flex flex-col justify-between overflow-hidden group">
          {/* Top accent strip & radial glow */}
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#ff9900] via-[#fbbf24] to-[#f59e0b]" />
          <div
            className="absolute inset-x-0 top-0 h-40 opacity-40 group-hover:opacity-100 transition-opacity pointer-events-none"
            style={{ background: 'radial-gradient(ellipse at top left, rgba(255,153,0,0.15), transparent 70%)' }}
          />

          <div className="relative">
            <div className="flex items-center gap-3 mb-5">
              <div className="w-12 h-12 rounded-2xl bg-[#ff9900]/15 border border-[#ff9900]/30 flex items-center justify-center group-hover:scale-105 group-hover:rotate-3 transition-transform shadow-md">
                <Building2 className="w-6 h-6 text-[#ff9900]" />
              </div>
              <div>
                <span className="text-[10px] font-mono text-[#ff9900] uppercase tracking-wider font-bold px-2 py-0.5 rounded bg-[#ff9900]/10 border border-[#ff9900]/30">
                  Sede & Comunidad
                </span>
                <h4 className="text-xl font-extrabold text-white mt-1">Universidad de Guayaquil</h4>
              </div>
            </div>

            <div className="space-y-4 mb-6 text-xs text-slate-300">
              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#0f151e] border border-[#253241] shadow-sm">
                <MapPin className="w-4 h-4 text-[#ff9900] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-white">{COMMUNITY_INFO.faculty}</p>
                  <p className="text-slate-400 mt-0.5">Av. Delta y Av. Kennedy, Ciudadela Universitaria</p>
                  <p className="text-slate-500 font-mono text-[11px]">{COMMUNITY_INFO.location}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#0f151e] border border-[#253241] shadow-sm">
                <Globe2 className="w-4 h-4 text-[#42b4ff] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-white">{COMMUNITY_INFO.ecosystem}</p>
                  <p className="text-slate-400 mt-0.5">Comunidad abierta a estudiantes de todas las facultades e instituciones afines.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative p-4 rounded-xl bg-[#ff9900]/10 border border-[#ff9900]/30 text-xs text-amber-200/90 flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-[#ff9900] shrink-0" />
            <p>
              ¿Tienes una propuesta para taller presencial o deseas organizar un Study Jam en tu aula? Escríbenos en WhatsApp.
            </p>
          </div>
        </div>

      </div>

      {/* Formulario de Mensaje Directo */}
      <div className="relative p-6 sm:p-10 rounded-3xl bg-[#141b24] border border-[#253241] shadow-2xl overflow-hidden group">
        {/* Top accent strip */}
        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#42b4ff] via-[#818cf8] to-[#ff9900]" />
        
        <div className="relative max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#6366f1]/10 border border-[#6366f1]/30 text-[#818cf8] text-xs font-mono uppercase tracking-wider mb-2">
              <MessageSquare className="w-3.5 h-3.5" />
              Mensaje Directo
            </span>
            <h3 className="text-2xl font-extrabold text-white">¿Tienes alguna duda o sugerencia?</h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Envíanos un mensaje y te responderemos a la brevedad posible.
            </p>
          </div>

          {submitted ? (
            <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-center shadow-lg">
              <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto mb-3" />
              <h4 className="text-lg font-bold text-white mb-1">¡Mensaje Preparado!</h4>
              <p className="text-xs text-slate-300 mb-4">
                Se ha abierto tu cliente de correo para enviar tu consulta a nuestro equipo.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="px-4 py-2 rounded-xl bg-[#0f151e] border border-[#253241] text-xs text-slate-300 hover:text-white"
              >
                Enviar otro mensaje
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-1.5">
                    Nombre Completo
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.name}
                    onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                    placeholder="Ej. Juan Pérez"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#0b0f15] border border-[#253241] text-white text-sm focus:outline-none focus:border-[#42b4ff] focus:ring-2 focus:ring-[#42b4ff]/20 shadow-inner transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-1.5">
                    Correo Electrónico (UG o personal)
                  </label>
                  <input
                    type="email"
                    required
                    value={formState.email}
                    onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                    placeholder="usuario@ug.edu.ec"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#0b0f15] border border-[#253241] text-white text-sm focus:outline-none focus:border-[#42b4ff] focus:ring-2 focus:ring-[#42b4ff]/20 shadow-inner transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-1.5">
                  Motivo de Consulta
                </label>
                <select
                  value={formState.subject}
                  onChange={(e) => setFormState({ ...formState, subject: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-[#0b0f15] border border-[#253241] text-white text-sm focus:outline-none focus:border-[#42b4ff] focus:ring-2 focus:ring-[#42b4ff]/20 shadow-inner transition-all"
                >
                  <option value="Duda sobre beneficios / Canje SheerID">Duda sobre beneficios / Canje SheerID</option>
                  <option value="Unirme al Core Team / Voluntariado">Unirme al Core Team / Voluntariado</option>
                  <option value="Propuesta de Workshop / Charla">Propuesta de Workshop / Charla</option>
                  <option value="Alianzas & Patrocinios">Alianzas & Patrocinios</option>
                  <option value="Otro motivo">Otro motivo</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 uppercase tracking-wider mb-1.5">
                  Mensaje
                </label>
                <textarea
                  rows={4}
                  required
                  value={formState.message}
                  onChange={(e) => setFormState({ ...formState, message: e.target.value })}
                  placeholder="Cuéntanos cómo podemos ayudarte..."
                  className="w-full px-4 py-2.5 rounded-xl bg-[#0b0f15] border border-[#253241] text-white text-sm focus:outline-none focus:border-[#42b4ff] focus:ring-2 focus:ring-[#42b4ff]/20 shadow-inner transition-all resize-none"
                />
              </div>

              <div className="pt-2 text-center">
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-8 py-3 rounded-xl bg-gradient-to-r from-[#42b4ff] to-[#6366f1] text-[#0b0f15] font-extrabold text-sm hover:shadow-[0_0_25px_rgba(66,180,255,0.4)] hover:scale-105 active:scale-95 transition-all duration-200 shadow-lg cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  Enviar Consulta
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
