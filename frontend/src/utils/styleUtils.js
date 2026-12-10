import { COLORS } from '@constants';
/**
 * styleUtils.js - Utilidades centralizadas de estilo y color
 * 
 * Centraliza la manipulación dinámica de variables CSS y mix de colores
 * para evitar duplicación del patrón color-mix y estilos inline repetitivos.
 */

/**
 * Retorna las variables CSS y propiedades de acento para tarjetas e indicadores.
 * @param {string} [accentHex='#0F47AD'] - Color hexadecimal de acento
 * @returns {Record<string, string>}
 */
export function getAccentStyle(accentHex = COLORS.ugBlue) {
  const accent = accentHex || COLORS.ugBlue;
  return {
    '--card-accent': accent,
    '--accent': accent,
    borderTopColor: accent,
  };
}

/**
 * Genera una función de mezcla de color en el espacio de color srgb hacia transparente.
 * @param {string} color - Color base (hex o rgb)
 * @param {number} percentage - Porcentaje de opacidad (0 a 100)
 * @returns {string} color-mix CSS string
 */
export function tint(color, percentage = 20) {
  if (!color) return 'transparent';
  return `color-mix(in srgb, ${color} ${percentage}%, transparent)`;
}
