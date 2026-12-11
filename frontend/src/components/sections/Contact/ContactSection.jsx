import React from 'react';
import { SOCIAL_LINKS, OFFICIAL_AWS_LINKS } from '@data/socialData';
import { COMMUNITY_INFO } from '@data/communityData';
import {
  MapPin,
  ExternalLink,
  Building2,
  Copy,
  Check,
  ArrowUpRight,
  GraduationCap,
  BrainCircuit
} from 'lucide-react';
import AwsOfficialLogo from '@/components/icons/AwsOfficialLogo';
import WhatsAppIcon from '@/components/icons/WhatsAppIcon';
import { PixelMark, DarkPage, PageHero, LightZone } from '@/components/builder';
import { useInView } from '@hooks/useInView';
import { useClipboard } from '@hooks/useClipboard';

// Contacto no tiene identidad de sección (ADR-011): negro neutro con el pixel mark.
const reveal = (visible) =>
  `transition-all duration-700 ease-out motion-reduce:transition-none ${
    visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8 motion-reduce:translate-y-0'
  }`;

// Fila de enlace dentro de una celda: borde de 1px y relleno negro al pasar el cursor.
const linkRow =
  'group/row flex items-center justify-between gap-3 p-3.5 border border-black/15 bg-white hover:bg-black hover:text-white transition-colors';

/** Título de bloque en mono con ícono a la izquierda. */
function CellTitle({ icon, children }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <span className="w-10 h-10 grid place-items-center border border-black/15 shrink-0">{icon}</span>
      <h3 className="font-mono font-normal text-lg sm:text-xl text-black">{children}</h3>
    </div>
  );
}

export default function ContactSection() {
  const { ref: socialRef, isInView: socialInView } = useInView({ threshold: 0.1, triggerOnce: true });
  const { ref: infoRef, isInView: infoInView } = useInView({ threshold: 0.1, triggerOnce: true });

  const { copied: copiedEmail, copy: copyEmail } = useClipboard({ timeout: 2500 });

  const handleCopyEmail = () => {
    copyEmail('awssbgug@gmail.com');
  };

  return (
    <DarkPage>
      <section id="contacto">
        {/* Banda negra: Contacto no tiene figura de sección, lleva el pixel mark */}
        <PageHero
          code={{ lang: 'js', line: "fetch('/contacto', { method: 'POST' })" }}
          title="Canales de Comunicación"
          subtitle="Encuentra todas nuestras redes sociales, grupos de WhatsApp, enlaces oficiales de AWS y la información para conectarte directamente con nosotros."
          aside={<PixelMark size={null} className="w-full h-full" />}
        />

        {/* Zona clara de lectura */}
        <LightZone className="text-black pt-12">
      {/* Redes sociales: celdas blancas separadas por líneas de 1px */}
      <div ref={socialRef}>
        <h2 className="px-6 sm:px-10 pb-4 font-mono text-xs text-black/45">~/canales-oficiales</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-black/15 border-y border-black/15">
          {SOCIAL_LINKS.map((social, idx) => {
            const IconComponent = social.icon;
            const delayMs = (idx % 6) * 70;

            return (
              <a
                key={social.name}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                style={{ transitionDelay: `${delayMs}ms` }}
                className={`group bg-white hover:bg-black hover:text-white p-5 flex items-center justify-between gap-3 ${reveal(socialInView)}`}
              >
                <div className="flex items-center gap-4 min-w-0">
                  <IconComponent className="w-7 h-7 sm:w-8 sm:h-8 shrink-0" />
                  <div className="min-w-0">
                    <h4 className="font-mono text-base truncate">{social.name}</h4>
                    <p className="font-mono text-xs text-black/55 group-hover:text-white/70 mt-0.5 truncate">
                      {social.handle || `Comunidad ${social.name}`}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="w-5 h-5 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none" />
              </a>
            );
          })}
        </div>
      </div>

      {/* Universidad + WhatsApp | Enlaces oficiales de AWS */}
      <div className="pt-12">
        <div
          ref={infoRef}
          className={`grid grid-cols-1 lg:grid-cols-2 gap-px bg-black/15 border-y border-black/15 ${reveal(infoInView)}`}
        >
          <div className="flex flex-col gap-px">
            {/* Universidad de Guayaquil: el azul UG queda solo para lo institucional */}
            <div className="bg-white p-6 sm:p-8">
              <CellTitle icon={<Building2 className="w-5 h-5 text-sbg-blue" />}>Universidad de Guayaquil</CellTitle>

              <div className="space-y-2.5 text-sm">
                <a
                  href="https://maps.app.goo.gl/7XxpxZ1KpTFZwq337"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkRow}
                  title="Abrir ubicación de la FCMF en Google Maps"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <MapPin className="w-4 h-4 text-sbg-blue group-hover/row:text-white shrink-0" />
                    <div className="min-w-0">
                      <p className="font-mono text-sm leading-snug">{COMMUNITY_INFO.faculty}</p>
                      <p className="text-xs text-black/55 group-hover/row:text-white/70 truncate">Av. Delta y Av. Kennedy, Ciudadela Universitaria</p>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 shrink-0" />
                </a>

                <a
                  href="https://admision.ug.edu.ec/oferta-ug/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkRow}
                  title="Ver oferta académica oficial de la Universidad de Guayaquil"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <GraduationCap className="w-4 h-4 text-sbg-blue group-hover/row:text-white shrink-0" />
                    <div className="min-w-0">
                      <p className="font-mono text-sm truncate">Oferta Académica UG</p>
                      <p className="font-mono text-xs text-sbg-blue group-hover/row:text-white/70 truncate">admision.ug.edu.ec/oferta-ug</p>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 shrink-0" />
                </a>

                <a
                  href="https://ccidia.codeberg.page/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className={linkRow}
                  title="Ver la página de la carrera de Ciencia de Datos e Inteligencia Artificial"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <BrainCircuit className="w-4 h-4 text-sbg-blue group-hover/row:text-white shrink-0" />
                    <div className="min-w-0">
                      <p className="font-mono text-sm truncate">Ciencia de Datos e IA</p>
                      <p className="font-mono text-xs text-sbg-blue group-hover/row:text-white/70 truncate">ccidia.codeberg.page</p>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 shrink-0" />
                </a>
              </div>
            </div>

            {/* Comunidad de WhatsApp y dudas */}
            <div className="bg-white p-6 sm:p-8 flex-1">
              <CellTitle icon={<WhatsAppIcon className="w-5 h-5 text-black" />}>¿Tienes dudas o sugerencias?</CellTitle>

              <p className="text-sm text-black/65 leading-relaxed mb-5">
                ¡Escríbenos directamente en nuestro grupo de <strong className="text-black font-semibold">WhatsApp</strong>! La comunidad y el equipo están siempre activos para ayudarte.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch gap-2.5">
                <a
                  href="https://chat.whatsapp.com/GrMcGMJhDJcBSusbNg9PbF"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 sm:flex-1 px-4 py-3 bg-black text-white font-mono text-sm hover:bg-neutral-800 transition-colors"
                >
                  <WhatsAppIcon className="w-4 h-4" />
                  <span>Preguntar en WhatsApp</span>
                  <ExternalLink className="w-4 h-4" />
                </a>

                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 border border-black bg-white font-mono text-sm hover:bg-black hover:text-white transition-colors"
                  title="Copiar correo oficial de la comunidad"
                >
                  {copiedEmail ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>¡Copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copiar correo</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Enlaces oficiales de AWS */}
          <div className="bg-white p-6 sm:p-8">
            <CellTitle icon={<AwsOfficialLogo className="w-full h-full object-contain p-1.5" />}>Enlaces Oficiales de AWS</CellTitle>

            <p className="text-sm text-black/65 mb-5 leading-relaxed">
              Accede a las plataformas oficiales de AWS para canjear créditos estudiantiles, entrenar con laboratorios guiados y verificar tus certificaciones.
            </p>

            <div className="space-y-2.5">
              {OFFICIAL_AWS_LINKS.map((link, idx) => (
                <a key={idx} href={link.url} target="_blank" rel="noopener noreferrer" className={linkRow}>
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-2.5 h-2.5 bg-black group-hover/row:bg-white shrink-0" aria-hidden="true" />
                    <span className="font-mono text-sm truncate">{link.label}</span>
                  </div>
                  <ExternalLink className="w-4 h-4 shrink-0" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="h-14" />
        </LightZone>
      </section>
    </DarkPage>
  );
}
