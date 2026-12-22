import { animate, stagger, utils } from 'animejs';
import { onEnter, reducedMotion } from './motion.js';

export function initReveals() {
  if (reducedMotion) return;

  // Knit-stitch row under each heading, one stitch at a time.
  document.querySelectorAll('[data-stitches]').forEach((row) => {
    const stitches = row.querySelectorAll('path');
    utils.set(stitches, { opacity: 0 });
    animate(stitches, { opacity: 1, duration: 500, delay: stagger(45), ease: 'outQuart', autoplay: onEnter(row) });
  });

  // Top picks, gallery and quotes. Items side by side follow each other; stacked items wait for their own turn.
  // Measure everything first: mixing reads and writes would re-run layout for every item.
  const items = [...document.querySelectorAll('[data-rise]')];
  const columns = items.map((item) => [...item.parentElement.children].filter(
    (other) => other.offsetTop === item.offsetTop && other.offsetLeft < item.offsetLeft,
  ).length);
  items.forEach((item, i) => {
    utils.set(item, { opacity: 0 });
    animate(item, {
      opacity: 1,
      translateY: ['2rem', '0rem'],
      duration: 800,
      delay: columns[i] * 120,
      ease: 'outQuart',
      autoplay: onEnter(item),
    });
  });

  // About: the two halves ease in from opposite sides.
  [['[data-about-left]', '-2.5rem'], ['[data-about-right]', '2.5rem']].forEach(([selector, from]) => {
    const el = document.querySelector(selector);
    utils.set(el, { opacity: 0 });
    animate(el, { opacity: 1, translateX: [from, '0rem'], duration: 900, ease: 'outQuart', autoplay: onEnter(el) });
  });
}
