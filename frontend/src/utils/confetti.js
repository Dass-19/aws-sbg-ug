/**
 * confetti.js - Helper centralizado de confeti con importación dinámica
 */
export async function fireConfetti(options = {}) {
  try {
    const confetti = (await import('canvas-confetti')).default;
    confetti({
      particleCount: 85,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#0F47AD', '#ff9900', '#25d366', '#ad5cff', '#00f2fe'],
      ...options,
    });
  } catch (err) {
    // Graceful fallback si canvas-confetti no puede cargar
    console.debug('Confetti could not be displayed', err);
  }
}
