import { animate, createTimeline, stagger, svg, utils } from 'animejs';
import { reducedMotion } from './motion.js';

// Without JS, or with reduced motion, the finished hero simply shows.
export function initHero() {
  if (!reducedMotion) castOn();
}

function castOn() {
  const title = document.querySelector('[data-title]');
  const words = title.textContent.split(' ').map((word) => {
    const span = document.createElement('span');
    span.textContent = word;
    return span;
  });
  title.replaceChildren(...words.flatMap((span, i) => (i ? [' ', span] : [span])));

  const rows = document.querySelectorAll('[data-row]');
  const back = document.querySelectorAll('[data-back] path');
  const loops = document.querySelectorAll('[data-loop]');
  const strands = document.querySelectorAll('.yarn');

  utils.set([words, '[data-after]', '[data-photo]', '[data-needle]', rows, back, loops], { opacity: 0 });
  utils.set(strands, { opacity: 0 });

  document.documentElement.classList.remove('hero-waiting');

  createTimeline({ defaults: { ease: 'outQuart', duration: 700 } })
    .add(words, { opacity: 1, translateY: ['0.5em', '0em'], delay: stagger(70) }, 0)
    .add('[data-after]', { opacity: 1, translateY: ['1rem', '0rem'], delay: stagger(90) }, 350)
    .add('[data-needle]', { opacity: 1, translateX: [60, 0] }, 100)
    // Stitches go on from the knob end, so the working yarn finishes at the tip.
    .add([...back].reverse(), { opacity: 1, duration: 500, delay: stagger(22) }, 400)
    .add([...loops].reverse(), { opacity: 1, duration: 500, delay: stagger(22) }, 400)
    .add(rows, { opacity: 1, duration: 500, delay: stagger(120) }, 900)
    .add('[data-photo]', { opacity: 1, translateY: ['-1.5rem', '0rem'], duration: 900 }, 900)
    .call(() => drawYarn(strands), 1100);
}

/** Measuring the strand is slow on phones, so it waits until it is needed and skips the hidden layout's strand. */
function drawYarn(strands) {
  const shown = [...strands].find((strand) => strand.getClientRects().length);
  const line = svg.createDrawable(shown.querySelector('[data-yarn]'));
  utils.set(line, { draw: '0 0' });
  utils.set(strands, { opacity: 1 });
  animate(line, { draw: '0 1', duration: 900, ease: 'inOutQuad' });
}
