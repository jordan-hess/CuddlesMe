import { createTimeline, onScroll, svg, utils } from 'animejs';
import { reducedMotion } from './motion.js';

const NS = 'http://www.w3.org/2000/svg';

/**
 * The strand of yarn that carries on from the hero to the enquiry form.
 *
 * The path is worked out from the real layout: it runs down the page margin beside each
 * [data-yarn-around] block (on the side the attribute names) and only crosses the page in the
 * gap between two blocks, so it can never touch text, photos or form fields. Each stretch is
 * drawn over its own share of the scroll, which keeps the loose end level with the reader.
 */
export function initYarn() {
  const main = document.querySelector('[data-main]');
  const holder = document.createElement('div');
  holder.className = 'page-yarn';
  holder.setAttribute('aria-hidden', 'true');
  main.prepend(holder);

  let timeline;
  let size = '';
  const build = () => {
    size = `${main.offsetWidth}x${main.offsetHeight}`;
    timeline?.revert();
    timeline = draw(main, holder);
  };

  build();
  let timer;
  new ResizeObserver(() => {
    if (size === `${main.offsetWidth}x${main.offsetHeight}`) return;
    clearTimeout(timer);
    timer = setTimeout(build, 150);
  }).observe(main);
}

function draw(main, holder) {
  const origin = main.getBoundingClientRect();
  const width = main.offsetWidth;
  const start = heroYarnEnd(main);
  const top = start.y;
  const bottom = main.offsetHeight - 28;
  const stretches = [];

  let from = { x: start.x, y: 0 };
  main.querySelectorAll('[data-yarn-around]').forEach((block, i) => {
    const box = block.getBoundingClientRect();
    const padding = parseFloat(getComputedStyle(block).paddingLeft);
    const offset = Math.min(44, padding * 0.55);
    const x = block.dataset.yarnAround === 'left'
      ? box.left - origin.left + padding - offset
      : box.right - origin.left - padding + offset;
    const enter = { x, y: box.top - origin.top - top - 12 };
    const leave = { x, y: box.bottom - origin.top - top + 12 };
    stretches.push(cross(from, enter, i === 1), hang(enter, leave, offset * 0.3));
    from = leave;
  });
  stretches.push(cross(from, { x: width * 0.42, y: bottom - top }, true));

  const thickness = start.thickness;
  holder.style.top = `${top}px`;
  holder.style.height = `${bottom - top + 28}px`;
  const root = el('svg', { viewBox: `0 0 ${width} ${bottom - top + 28}` });
  const masks = stretches.map(({ d, x, y, w, h }, i) => {
    // Every stretch has its own small mask, so scrolling only repaints the part being drawn.
    const pad = thickness * 2;
    const region = { x: x - pad, y: y - pad, width: w + pad * 2, height: h + pad * 2 };
    const mask = el('mask', { id: `page-yarn-${i}`, maskUnits: 'userSpaceOnUse', ...region });
    const reveal = el('path', { d, stroke: '#fff', 'stroke-width': thickness * 1.7 });
    mask.append(reveal);
    const group = el('g', { mask: `url(#page-yarn-${i})` });
    group.append(
      el('path', { d, stroke: 'var(--color-rose)', 'stroke-width': thickness }),
      el('path', { d, stroke: '#e6b5c3', 'stroke-width': thickness * 0.29, 'stroke-dasharray': `${thickness * 0.71} ${thickness}` }),
    );
    root.append(mask, group);
    return reveal;
  });
  holder.replaceChildren(root);
  if (reducedMotion) return undefined;

  const timeline = createTimeline({
    defaults: { ease: 'linear' },
    autoplay: onScroll({ target: holder, enter: '70% top', leave: '90% bottom', sync: true }),
  });
  masks.forEach((path, i) => {
    const [line] = svg.createDrawable(path);
    utils.set(line, { draw: '0 0' });
    timeline.add(line, { draw: ['0 0', '0 1'], duration: Math.max(1, stretches[i].h) });
  });
  return timeline;
}

/** Where the hero's own strand leaves the hero, in main's coordinates. */
function heroYarnEnd(main) {
  const origin = main.getBoundingClientRect();
  const edge = document.querySelector('#home').getBoundingClientRect().bottom;
  const path = [...document.querySelectorAll('.yarn .yarn-base')].find((p) => p.ownerSVGElement.getClientRects().length);
  const matrix = path.getScreenCTM();
  // The strand crosses the hero's bottom edge exactly once, so halve the range until it is found.
  let above = 0;
  let below = path.getTotalLength();
  while (below - above > 1) {
    const middle = (above + below) / 2;
    if (path.getPointAtLength(middle).matrixTransform(matrix).y > edge) below = middle;
    else above = middle;
  }
  const point = path.getPointAtLength(above).matrixTransform(matrix);
  return { x: point.x - origin.left, y: edge - origin.top, thickness: 7 * matrix.a };
}

/** An S-curve across the page that never leaves the band between a and b, with an optional curl. */
function cross(a, b, curl) {
  const h = b.y - a.y;
  const box = { x: Math.min(a.x, b.x), y: a.y, w: Math.abs(b.x - a.x), h };
  if (!curl) {
    return { ...box, d: `M${a.x} ${a.y}C${a.x} ${a.y + h * 0.9} ${b.x} ${b.y - h * 0.9} ${b.x} ${b.y}` };
  }
  // The strand dips, rises into the curl and comes out of it heading down again, like loose yarn.
  const way = Math.sign(b.x - a.x);
  const x = (a.x + b.x) / 2;
  const y = a.y + h * 0.55;
  const curlSize = Math.min(h * 0.75, 170);
  const reach = Math.min(box.w * 0.3, h * 0.7);
  const across = way * 0.84;
  const rise = 0.54;
  return {
    ...box,
    d: `M${a.x} ${a.y}C${a.x} ${y + reach * rise} ${x - reach * across} ${y + reach * rise} ${x} ${y}`
      + `C${x + curlSize * across} ${y - curlSize * rise} ${x - curlSize * across} ${y - curlSize * rise} ${x} ${y}`
      + `C${x + reach * across} ${y + reach * rise} ${b.x} ${y - h * 0.1} ${b.x} ${b.y}`,
  };
}

/** Straight down the margin with a slight sway. */
function hang(a, b, sway) {
  const h = b.y - a.y;
  return {
    x: a.x - sway, y: a.y, w: sway * 2, h,
    d: `M${a.x} ${a.y}C${a.x + sway} ${a.y + h / 3} ${a.x - sway} ${a.y + (h * 2) / 3} ${b.x} ${b.y}`,
  };
}

function el(name, attributes) {
  const node = document.createElementNS(NS, name);
  Object.entries(attributes).forEach(([key, value]) => node.setAttribute(key, value));
  return node;
}
