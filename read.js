/** What may stand before the picture: the XML line, comments, a doctype. */
const PROLOG = /^\s*(?:(?:<\?[^>]*\?>|<!--[\s\S]*?-->|<!DOCTYPE[^>]*>)\s*)*/i;
const ROOT = /^<svg((?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>/;
/** Finds out how large an SVG is and prepares it to stand inside another one. */
export function readSvg(source) {
    if (/<!ENTITY/i.test(source))
        throw new Error('SVGs with entities are not supported. Run it through SVGO first');
    const svg = source.replace(PROLOG, '').trimEnd();
    const root = ROOT.exec(svg);
    if (!root)
        throw new Error('This is not an SVG: it has to start with <svg');
    const found = new Map();
    for (const [, name, a, b] of root[1].matchAll(/([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g))
        found.set(name, a ?? b);
    const pixels = (name) => {
        const value = /^\s*(\d*\.?\d+)(?:px)?\s*$/.exec(found.get(name) ?? '')?.[1];
        return value === undefined ? undefined : Number(value);
    };
    const w = pixels('width');
    const h = pixels('height');
    const box = found.get('viewBox')?.trim().split(/[\s,]+/).map(Number) ?? [0, 0, w ?? NaN, h ?? NaN];
    const [x, y, width, height] = box;
    if (box.length !== 4 || !box.every(Number.isFinite) || width <= 0 || height <= 0)
        throw new Error('The SVG needs a viewBox, or a width and a height in px');
    // The new SVG takes over size and place, the old one fills it.
    found.set('viewBox', box.join(' '));
    for (const [name, value] of Object.entries({ x, y, width, height }))
        found.set(name, String(value));
    const quoted = [...found].map(([name, value]) => `${name}="${value.replaceAll('"', '&quot;')}"`).join(' ');
    return {
        x, y, width, height,
        picture: `<svg ${quoted}${root[2]}>${svg.slice(root[0].length)}`,
        attributes: (w ? `width="${w}" ` : '') + (h ? `height="${h}" ` : '')
    };
}
