import './styles/main.css';
import { later } from './js/motion.js';
import { initHero } from './js/hero.js';
import { initMenu } from './js/menu.js';
import { initLightbox } from './js/lightbox.js';
import { initReveals } from './js/reveals.js';
import { initYarn } from './js/yarn.js';
import { initEnquiry } from './js/enquiry.js';

initHero();
initMenu();
initEnquiry();
initLightbox();

// Everything below the hero can wait its turn, in separate tasks, so the page responds to touch straight away.
later(() => {
  initReveals();
  later(initYarn);
});

document.querySelector('[data-year]').textContent = new Date().getFullYear();
