// Draws the dotted pictures of this page with svg-dither. Run it with: node sources/draw.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dither } from '../svg-dither.js';

const at = (path) => new URL(path, import.meta.url);
const data = (name, type) => `data:image/${type};base64,${readFileSync(at(name)).toString('base64')}`;
const draw = (name, svg, options) => writeFileSync(at(`../pictures/${name}.svg`), dither(svg, options));

const dark = { colors: ['#4a4d00', '#f2ff00', '#ffffc4'] };
const light = { colors: ['#f2ff00', '#101010'], invert: true };

/**
 * The photo and a lamp that wanders over it. "multiply" means the lamp only takes light away.
 * On white the photo is cut out, and the mask keeps the lamp on it.
 */
const portrait = (photo, lamp, cut) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
<defs><image id="photo" href="${photo}" x="-3" y="-3" width="646" height="646"/></defs>
<mask id="cut" style="mask-type:alpha"><use href="#photo"/></mask>
<radialGradient id="lamp" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="430"><stop stop-color="#fff"/><stop offset=".45" stop-color="#ddd"/><stop offset="1" stop-color="#555"/></radialGradient>
<g${cut ? ' mask="url(#cut)"' : ''}><use href="#photo"/>
<g style="mix-blend-mode:multiply"><circle class="lamp" r="1400" fill="url(#lamp)" transform="translate(300 230)">${lamp}</circle></g></g>
</svg>`;

const wander =
  '<animateTransform attributeName="transform" type="translate" dur="14s" repeatCount="indefinite" calcMode="spline"' +
  ' values="230 200;420 230;400 420;220 380;230 200" keySplines=".45 0 .55 1;.45 0 .55 1;.45 0 .55 1;.45 0 .55 1"/>';

for (const [still, lamp] of [['', wander], ['-still', '']]) {
  draw(`juan-dark${still}`, portrait(data('juan-on-black.jpg', 'jpeg'), lamp, false), { ...dark, size: 6, id: 'juan' });
  draw(`juan-light${still}`, portrait(data('juan-cut-out.webp', 'webp'), lamp, true), { ...light, size: 6, id: 'juan' });
}

const page = (name, width, height) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}"><image href="${data(name, 'jpeg')}" width="${width}" height="${height}"/></svg>`;
draw('axolop-dots', page('axolop.jpg', 1280, 800), { ...dark, size: 8, background: '#000', id: 'axolop' });
draw('axolop-phone-dots', page('axolop-phone.jpg', 390, 700), { ...dark, size: 4, background: '#000', id: 'axolop' });
