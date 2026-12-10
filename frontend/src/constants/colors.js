/**
 * Paleta única del portal: la leen Tailwind (tailwind.config.js) y los componentes
 * que necesitan el color en JS (acentos inline, gráficos, confetti).
 * Plan 006 / ADR-011: cambiar un valor aquí lo cambia en todo el sitio.
 */

// Paleta del AWS Builder design tool (awsbuildercommunitydesign.manyone.com).
// Los *_DARK son los tonos oscuros del pixel mark del kit.
export const BUILDER = Object.freeze({
  GREEN: '#6EE750',
  BLUE: '#0578FF',
  PURPLE: '#B052FF',
  PINK: '#FF4D8B',
  ORANGE: '#FF6200',
  GREEN_DARK: '#3B4400',
  BLUE_DARK: '#013357',
  PURPLE_DARK: '#580E98',
  PINK_DARK: '#8F0A3E',
  ORANGE_DARK: '#A6360D',
  GREEN_PASTEL: '#E3F9DF',
  BLUE_PASTEL: '#DBEAFE',
  PURPLE_PASTEL: '#F3E8FF',
  PINK_PASTEL: '#FCE7F3',
  ORANGE_PASTEL: '#FFEDD5',
  PAPER: '#EBEBF0', // fondo de las zonas claras de lectura
});

export const COLORS = Object.freeze({
  ugBlue: '#0F47AD', // azul oficial UG: solo lo institucional
  ugBlueHover: '#0c398a',
  ugNavy: '#08265E',
  // Acentos: ya apuntan a la paleta Builder (antes #42b4ff, #ad5cff, #ff9900).
  sky: BUILDER.BLUE,
  violet: BUILDER.PURPLE,
  awsOrange: BUILDER.ORANGE,
});
