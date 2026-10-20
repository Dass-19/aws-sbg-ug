import React, { useState, useRef, useEffect, useMemo } from 'react';
import { X } from 'lucide-react';

/**
 * 4 Zonas [contenido retirado]es totalmente independientes y bien distanciadas
 * (1 por cada lado/cuadrante de la card) para garantizar máxima separación.
 */
const ZONE_OPTIONS = [
  // Zona 1: Lateral Izquierdo Superior / Medio (Left: -15px, Top variable: 18% a 42%)
  [
    { top: '20%', left: '-15px', animClass: 'animate-float-left' },
    { top: '32%', left: '-15px', animClass: 'animate-float-left-wide' },
    { top: '44%', left: '-15px', animClass: 'animate-float-left' },
  ],
  // Zona 2: Lateral Derecho Superior / Medio (Right: -15px, Top variable: 18% a 45%)
  [
    { top: '22%', right: '-15px', animClass: 'animate-float-right' },
    { top: '36%', right: '-15px', animClass: 'animate-float-right-wide' },
    { top: '48%', right: '-15px', animClass: 'animate-float-right' },
  ],
  // Zona 3: Lateral Izquierdo Inferior / Esquina (Left: -15px o Bottom, 68% a 85%)
  [
    { top: '72%', left: '-15px', animClass: 'animate-float-left-wide' },
    { top: '84%', left: '-15px', animClass: 'animate-float-left' },
    { bottom: '-14px', left: '18%', animClass: 'animate-float-bottom-wide' },
  ],
  // Zona 4: Lateral Derecho Inferior / Esquina (Right: -15px o Bottom, 68% a 85%)
  [
    { top: '74%', right: '-15px', animClass: 'animate-float-right-wide' },
    { top: '86%', right: '-15px', animClass: 'animate-float-right' },
    { bottom: '-14px', right: '18%', animClass: 'animate-float-bottom' },
  ],
];

export default function MemberFunFactButtons({ facts = [], accent = '#0F47AD', memberId = '' }) {
  const [activeFactId, setActiveFactId] = useState(null);
  const [popoverStyle, setPopoverStyle] = useState(null);
  const containerRef = useRef(null);

  // Cerrar popover cuando cambia el miembro del carrusel
  useEffect(() => {
    setActiveFactId(null);
    setPopoverStyle(null);
  }, [memberId]);

  const handleToggleFact = (fact, event) => {
    if (activeFactId === fact.id) {
      setActiveFactId(null);
      setPopoverStyle(null);
      return;
    }

    const container = containerRef.current;
    const button = event?.currentTarget;

    if (container && button) {
      const card = container.closest('article') || container;
      const cardRect = card.getBoundingClientRect();
      const btnRect = button.getBoundingClientRect();

      const btnCenterY = btnRect.top - cardRect.top + btnRect.height / 2;
      const btnCenterX = btnRect.left - cardRect.left + btnRect.width / 2;

      const isLeftSide = btnCenterX < cardRect.width / 2;
      const isBottom = (btnRect.bottom - cardRect.top) > cardRect.height * 0.78;

      if (isBottom) {
        setPopoverStyle({
          bottom: `${Math.max(16, cardRect.bottom - btnRect.top + 8)}px`,
          left: isLeftSide ? '14px' : 'auto',
          right: !isLeftSide ? '14px' : 'auto',
          width: 'calc(100% - 28px)',
          maxWidth: '280px',
        });
      } else {
        const rawTop = btnCenterY - 50;
        const clampedTop = Math.max(12, Math.min(cardRect.height - 130, rawTop));

        setPopoverStyle({
          top: `${clampedTop}px`,
          left: isLeftSide ? '14px' : 'auto',
          right: !isLeftSide ? '14px' : 'auto',
          width: 'calc(100% - 28px)',
          maxWidth: '280px',
        });
      }
    } else {
      const isRight = Boolean(fact.posConfig?.right);
      const isBottom = Boolean(fact.posConfig?.bottom);
      setPopoverStyle({
        top: isBottom ? 'auto' : (fact.posConfig?.top || '36%'),
        bottom: isBottom ? '36px' : 'auto',
        left: isRight ? 'auto' : '14px',
        right: isRight ? '14px' : 'auto',
        width: 'calc(100% - 28px)',
        maxWidth: '280px',
      });
    }

    setActiveFactId(fact.id);
  };

  const activeFact = facts.find((f) => f.id === activeFactId);

  // Asignar a cada dato curioso una zona diferente y un punto aleatorio dentro de esa zona
  const positionedFacts = useMemo(() => {
    let seed = 0;
    for (let i = 0; i < (memberId || 'default').length; i++) {
      seed = (seed << 5) - seed + memberId.charCodeAt(i);
      seed |= 0;
    }
    const safeSeed = Math.abs(seed);

    // Permutación de zonas según el miembro para que no siempre el fact 0 vaya a la misma zona
    const zoneOrder = [0, 1, 2, 3].sort((a, b) => {
      const hashA = (safeSeed * (a + 3)) % 11;
      const hashB = (safeSeed * (b + 3)) % 11;
      return hashA - hashB;
    });

    return facts.map((fact, idx) => {
      const zoneIndex = zoneOrder[idx % zoneOrder.length];
      const zoneList = ZONE_OPTIONS[zoneIndex];
      const pointIndex = (safeSeed + idx * 7) % zoneList.length;

      return {
        ...fact,
        posConfig: zoneList[pointIndex],
      };
    });
  }, [facts, memberId]);

  // Cerrar al hacer clic afuera o con Escape
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setActiveFactId(null);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setActiveFactId(null);
    };

    if (activeFactId) {
      document.addEventListener('mousedown', handleClickOutside);
      document.addEventListener('touchstart', handleClickOutside);
      document.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeFactId]);

  if (!facts || facts.length === 0) return null;

  return (
    <div ref={containerRef}>
      {/* Botones flotantes ? en zonas [contenido retirado]es totalmente distanciadas */}
      {positionedFacts.map((fact) => {
        const isActive = fact.id === activeFactId;
        const { animClass, ...posStyle } = fact.posConfig;

        return (
          <div
            key={fact.id}
            style={posStyle}
            className={`absolute z-30 ${!isActive ? animClass : ''}`}
          >
            <button
              type="button"
              style={{
                borderColor: isActive ? (fact.color || accent) : undefined,
                boxShadow: isActive ? `0 0 14px ${fact.color || accent}60` : undefined,
              }}
              onClick={(e) => handleToggleFact(fact, e)}
              aria-label={`Dato curioso: ${fact.label}`}
              title={`Descubrir dato curioso: ${fact.label}`}
              className={`w-7 h-7 rounded-full flex items-center justify-center border font-mono font-bold text-xs shadow-sm transition-all duration-300 cursor-pointer touch-manipulation group/btn ${
                isActive
                  ? 'bg-white scale-125 shadow-md ring-2 ring-offset-1'
                  : 'bg-white border-slate-200 hover:bg-slate-50 hover:border-slate-300 hover:scale-125 hover:rotate-12 hover:shadow-md'
              }`}
            >
              {/* "?" con el color específico de cada dato curioso */}
              <span
                className="leading-none transition-transform group-hover/btn:scale-110"
                style={{ color: fact.color || accent }}
              >
                ?
              </span>
            </button>
          </div>
        );
      })}

      {/* Popover flotante anclado en la posición exacta del click / tap */}
      {activeFact && (
        <div
          style={{
            ...(popoverStyle || { top: '36%', right: '14px', width: 'calc(100% - 28px)', maxWidth: '280px' }),
            borderTopColor: activeFact.color || accent,
          }}
          className="absolute z-40 p-3.5 sm:p-4 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200 shadow-[0_20px_40px_-10px_rgba(0,0,0,0.22)] animate-in fade-in zoom-in-95 duration-200 border-t-2"
        >
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              <span
                className="w-6 h-6 rounded-lg flex items-center justify-center text-xs font-mono font-bold shadow-xs"
                style={{
                  color: activeFact.color || accent,
                  backgroundColor: `color-mix(in srgb, ${activeFact.color || accent} 15%, transparent)`,
                }}
              >
                ?
              </span>
              <span
                className="text-[11px] font-mono font-bold uppercase tracking-wider"
                style={{ color: activeFact.color || accent }}
              >
                {activeFact.title}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setActiveFactId(null)}
              className="w-5 h-5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
              title="Cerrar"
              aria-label="Cerrar dato curioso"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <p className="text-[12.5px] text-slate-700 leading-relaxed font-medium">
            {activeFact.value}
          </p>
        </div>
      )}
    </div>
  );
}
