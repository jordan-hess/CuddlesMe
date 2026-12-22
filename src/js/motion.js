import { onScroll } from 'animejs';

/** True when the visitor has asked the OS for less motion. */
export const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A duration that collapses to 0 under reduced motion. */
export const ms = (duration) => (reducedMotion ? 0 : duration);

/**
 * Play once when the target scrolls into view. sync: 'play' lets it finish even if the
 * target leaves again (the default, 'play pause', freezes half-way on a fast scroll).
 */
export const onEnter = (target) => onScroll({ target, enter: '85% top', repeat: false, sync: 'play' });

/** Run a task when the browser has a quiet moment (Safari has no requestIdleCallback). */
export const later = (task) => (window.requestIdleCallback ? window.requestIdleCallback(() => task()) : setTimeout(task, 1));
