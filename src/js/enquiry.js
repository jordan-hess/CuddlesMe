import { createTimeline, svg, utils } from 'animejs';
import { reducedMotion } from './motion.js';

const WHATSAPP = 'https://wa.me/27827020110';
// Netlify rejects form posts over 8 MB in total; leave room for the text fields.
const MAX_PICTURE_BYTES = 7.5 * 1024 * 1024;

export function initEnquiry() {
  const form = document.querySelector('[data-enquiry-form]');
  const sent = document.querySelector('[data-enquiry-sent]');
  const error = form.querySelector('[data-enquiry-error]');
  const submit = form.querySelector('[type="submit"]');
  const submitLabel = submit.textContent;
  const { piece, picture } = form.elements;
  const neededBy = form.elements['needed-by'];

  const today = new Date();
  neededBy.min = [today.getFullYear(), today.getMonth() + 1, today.getDate()]
    .map((part) => String(part).padStart(2, '0'))
    .join('-');

  // "Enquire about this" links are plain #contact links, so they still work without JS.
  document.querySelectorAll('[data-enquire-piece]').forEach((link) => {
    link.addEventListener('click', () => {
      piece.value = link.dataset.enquirePiece;
    });
  });

  picture.addEventListener('change', () => {
    const file = picture.files[0];
    let problem = '';
    if (file && !file.type.startsWith('image/')) problem = 'Please choose an image file.';
    else if (file && file.size > MAX_PICTURE_BYTES) problem = 'This picture is too big. Please choose one under 7.5 MB, or send it on WhatsApp instead.';
    picture.setCustomValidity(problem);
    if (problem) picture.reportValidity();
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    error.hidden = true;
    submit.disabled = true;
    submit.textContent = 'Sending…';

    const data = new FormData(form);
    try {
      const response = await fetch('/', { method: 'POST', body: data });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      showSent(data);
    } catch {
      // Keep everything they typed, and offer the same enquiry on WhatsApp.
      error.querySelector('[data-error-whatsapp]').href = whatsappLink(enquiryText(data));
      error.hidden = false;
      error.focus();
    } finally {
      submit.disabled = false;
      submit.textContent = submitLabel;
    }
  });

  function showSent(data) {
    const name = data.get('name').trim();
    sent.querySelector('[data-sent-whatsapp]').href = whatsappLink(
      `Hi, it's ${name}. I just sent an enquiry from the Cuddles Me website (${data.get('piece')}).`,
    );
    form.hidden = true;
    sent.hidden = false;
    sent.focus({ preventScroll: true });
    sent.scrollIntoView({ block: 'center' });
    tieBow(sent);
  }
}

const whatsappLink = (text) => `${WHATSAPP}?text=${encodeURIComponent(text)}`;

function enquiryText(data) {
  const lines = [
    ['Name', 'name'],
    ['Piece', 'piece'],
    ['Size', 'size'],
    ['Colour or yarn', 'colour'],
    ['Needed by', 'needed-by'],
    ['Idea', 'idea'],
  ]
    .map(([label, key]) => [label, data.get(key)?.trim()])
    .filter(([, value]) => value)
    .map(([label, value]) => `${label}: ${value}`);
  return ["Hi, I'd like to enquire about a Cuddles Me piece.", ...lines].join('\n');
}

/** The yarn ties itself into a bow above the thank-you message. */
function tieBow(sent) {
  if (reducedMotion) return;
  const strands = svg.createDrawable(sent.querySelectorAll('[data-bow]'));
  utils.set(strands, { draw: '0 0', opacity: 0 });
  const timeline = createTimeline({ defaults: { ease: 'inOutQuad' } });
  strands.forEach((strand, i) => {
    timeline.set(strand, { opacity: 1 }, i * 170).add(strand, { draw: '0 1', duration: 500 }, i * 170);
  });
}
