import { animate } from 'animejs';
import { ms } from './motion.js';

/**
 * Gallery viewer on a native <dialog>: the browser handles the focus trap, Escape and
 * returning focus. Arrow keys step through; clicking outside the photo closes it.
 */
export function initLightbox() {
  const dialog = document.querySelector('[data-lightbox]');
  const img = dialog.querySelector('[data-lightbox-img]');
  const caption = dialog.querySelector('[data-lightbox-caption]');
  const count = dialog.querySelector('[data-lightbox-count]');
  const openers = [...document.querySelectorAll('[data-lightbox-open]')];
  let index = 0;

  const show = (next) => {
    index = (next + openers.length) % openers.length;
    const thumb = openers[index].querySelector('img');
    img.src = thumb.src;
    img.alt = thumb.alt;
    // Reserve the photo's space, so nothing jumps while it loads on a slow connection.
    img.style.setProperty('--width', thumb.getAttribute('width'));
    img.style.setProperty('--ratio', thumb.getAttribute('width') / thumb.getAttribute('height'));
    caption.textContent = openers[index].closest('figure').querySelector('figcaption').textContent;
    count.textContent = `${index + 1} of ${openers.length}`;
    animate(img, { opacity: [0, 1], duration: ms(500), ease: 'outQuart' });
  };

  openers.forEach((button, i) => button.addEventListener('click', () => {
    show(i);
    dialog.showModal();
  }));
  dialog.querySelector('[data-lightbox-prev]').addEventListener('click', () => show(index - 1));
  dialog.querySelector('[data-lightbox-next]').addEventListener('click', () => show(index + 1));
  dialog.querySelector('[data-lightbox-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') show(index - 1);
    if (event.key === 'ArrowRight') show(index + 1);
  });
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog || event.target.matches('[data-lightbox-inner]')) dialog.close();
  });
}
