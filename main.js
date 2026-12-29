// @ts-check
import { dither } from './svg-dither.js';

const $ = (/** @type {string} */ id) => /** @type {HTMLElement} */ (document.getElementById(id));
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const light = matchMedia('(prefers-color-scheme: light)');

// The light on the portrait follows the mouse. Without one, it wanders by itself.

if (!calm && matchMedia('(hover: hover) and (pointer: fine)').matches) {
  addEventListener('pointermove', async () => {
    const face = $('face');
    const label = face.querySelector('img')?.alt ?? '';
    const drawing = await fetch(`pictures/juan-${light.matches ? 'light' : 'dark'}.svg`).then((answer) => answer.text());
    face.innerHTML = drawing;
    light.addEventListener('change', () => location.reload(), { once: true });
    const svg = /** @type {SVGSVGElement} */ (face.firstElementChild);
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', label);
    const lamp = /** @type {SVGCircleElement} */ (svg.querySelector('.lamp'));
    lamp.replaceChildren();

    const now = { x: 300, y: 230 };
    const goal = { ...now };
    let running = false;
    const step = () => {
      now.x += (goal.x - now.x) * 0.09;
      now.y += (goal.y - now.y) * 0.09;
      lamp.setAttribute('transform', `translate(${now.x.toFixed(1)} ${now.y.toFixed(1)})`);
      running = Math.hypot(goal.x - now.x, goal.y - now.y) > 0.4;
      if (running) requestAnimationFrame(step);
    };
    addEventListener('pointermove', (event) => {
      const box = svg.getBoundingClientRect();
      if (box.bottom < 0) return;
      goal.x = Math.min(700, Math.max(-60, ((event.clientX - box.left) / box.width) * 640));
      goal.y = Math.min(660, Math.max(-20, ((event.clientY - box.top) / box.height) * 640));
      if (!running) requestAnimationFrame(step);
      running = true;
    });
  }, { once: true });
}

// Axolop: first in dots, then the real page. The film only runs while somebody can see it.

const film = $('film');
const video = /** @type {HTMLVideoElement} */ (film.querySelector('video'));
const pause = $('pause');
if (!calm) {
  let stopped = false;
  video.src = `pictures/axolop${matchMedia('(max-width: 640px)').matches ? '-phone' : ''}.mp4`;
  film.classList.add('ready');
  pause.hidden = false;
  pause.onclick = () => {
    stopped = !stopped;
    pause.textContent = stopped ? 'Play' : 'Pause';
    stopped ? video.pause() : video.play();
  };
  new IntersectionObserver(([entry]) => {
    if (entry.intersectionRatio > 0.45) film.classList.add('seen');
    if (entry.isIntersecting && !stopped) video.play().catch(() => {});
    else video.pause();
  }, { threshold: [0, 0.5] }).observe(film);
}

// The ball, and the one number that can be dragged

const ball = await fetch('pictures/orb.svg').then((answer) => answer.text());
const slider = document.createElement('span');
const range = { min: 4, max: 40 };
let size = 9;
const began = performance.now();

async function draw() {
  const wanted = size;
  slider.textContent = `${size}`;
  slider.setAttribute('aria-valuenow', `${size}`);
  const moving = calm ? ball.replace(/<animateTransform[^>]*>/, '') : ball.replace('dur="12s"', `begin="-${((performance.now() - began) / 1000).toFixed(2)}s" dur="12s"`);
  const image = new Image();
  image.alt = 'A ball in dots, with a light that goes around it';
  image.src = `data:image/svg+xml,${encodeURIComponent(dither(moving, light.matches ? { size, colors: ['#f2ff00', '#101010'], invert: true } : { size, colors: ['#4a4d00', '#f2ff00', '#ffffc4'] }))}`;
  await image.decode();
  if (wanted === size) $('ball').replaceChildren(image);
}

const set = (/** @type {number} */ value) => {
  const next = Math.min(range.max, Math.max(range.min, value));
  if (next === size) return;
  size = next;
  $('cue').hidden = true;
  draw();
};
for (const [name, value] of Object.entries({ role: 'slider', tabindex: '0', 'aria-label': 'Distance between the dots', 'aria-valuemin': `${range.min}`, 'aria-valuemax': `${range.max}`, title: 'Drag me' })) slider.setAttribute(name, value);
let from = 0;
let start = 0;
slider.onpointerdown = (event) => {
  slider.setPointerCapture(event.pointerId);
  slider.classList.add('held');
  from = event.clientX;
  start = size;
};
slider.onpointermove = (event) => {
  if (slider.hasPointerCapture(event.pointerId)) set(start + Math.round((event.clientX - from) / 8));
};
slider.onlostpointercapture = () => slider.classList.remove('held');
slider.onkeydown = (event) => {
  const move = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, Home: -Infinity, End: Infinity }[event.key];
  if (move === undefined) return;
  event.preventDefault();
  set(size + move);
};
$('line').replaceChildren('dither(ball, { size: ', slider, ' })');
$('cue').hidden = false;
light.addEventListener('change', draw);
draw();
