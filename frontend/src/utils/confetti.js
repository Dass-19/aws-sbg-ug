/**
 * confetti.js - Helper centralizado de confeti con importación dinámica
 */
let confettiInstance = null;

async function getConfetti() {
  if (!confettiInstance) {
    const confettiModule = (await import('canvas-confetti')).default;
    // useWorker: false evita la creación de Workers mediante Blob URLs,
    // garantizando 0 violaciones de CSP en cualquier entorno.
    confettiInstance = confettiModule.create(null, {
      resize: true,
      useWorker: false,
    });
  }
  return confettiInstance;
}

export async function fireConfetti(options = {}) {
  try {
    const fire = await getConfetti();
    fire({
      particleCount: 85,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#0F47AD', '#ff9900', '#25d366', '#ad5cff', '#00f2fe'],
      disableForReducedMotion: true,
      ...options,
    });
  } catch (err) {
    // Graceful fallback si canvas-confetti no puede cargar
    console.debug('Confetti could not be displayed', err);
  }
}
