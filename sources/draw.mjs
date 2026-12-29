// Draws the dotted pictures of this page with svg-dither. Run it with: node sources/draw.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { dither } from '../svg-dither.js';

const at = (path) => new URL(path, import.meta.url);
const jpeg = (name) => `data:image/jpeg;base64,${readFileSync(at(name)).toString('base64')}`;
const draw = (name, svg, options) => writeFileSync(at(`../pictures/${name}.svg`), dither(svg, options));
const yellow = ['#4a4d00', '#f2ff00', '#ffffc4'];

/** The photo and a lamp that wanders over it. "multiply" means the lamp only takes light away. */
const portrait = (lamp) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640">
<filter id="tone" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values="0"/><feComponentTransfer>${['R', 'G', 'B']
  .map((c) => `<feFunc${c} type="gamma" amplitude="1.25" exponent=".82" offset="-.05"/>`)
  .join('')}</feComponentTransfer></filter>
<radialGradient id="lamp" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="430"><stop stop-color="#fff"/><stop offset=".45" stop-color="#ddd"/><stop offset="1" stop-color="#555"/></radialGradient>
<image href="${jpeg('avatar.jpg')}" x="-3" y="-3" width="646" height="646" filter="url(#tone)"/>
<g style="mix-blend-mode:multiply"><circle class="lamp" r="1400" fill="url(#lamp)" transform="translate(300 230)">${lamp}</circle></g>
</svg>`;

const wander =
  '<animateTransform attributeName="transform" type="translate" dur="14s" repeatCount="indefinite" calcMode="spline"' +
  ' values="230 200;420 230;400 420;220 380;230 200" keySplines=".45 0 .55 1;.45 0 .55 1;.45 0 .55 1;.45 0 .55 1"/>';

draw('juan', portrait(wander), { size: 6, colors: yellow, id: 'juan' });
draw('juan-still', portrait(''), { size: 6, colors: yellow, id: 'juan' });
draw('axolop-dots', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1280 800"><image href="${jpeg('axolop.jpg')}" width="1280" height="800"/></svg>`, {
  size: 8, colors: yellow, background: '#000', id: 'axolop'
});
