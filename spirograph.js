(function (root) {
  'use strict';

  const tau = 2 * Math.PI;
  const viewBox = '-110 -110 220 220';
  const ranges = Object.freeze({
    ring: Object.freeze([32, 96]),
    wheel: Object.freeze([6, 30]),
    offset: Object.freeze([0, 100]),
  });

  function gcd(a, b) {
    while (b) [a, b] = [b, a % b];
    return a;
  }

  function curve({ ring, wheel, offset }) {
    for (const [key, value] of Object.entries({ ring, wheel, offset })) {
      const [min, max] = ranges[key];
      if (!Number.isInteger(value) || value < min || value > max) {
        throw new RangeError(`${key} must be an integer between ${min} and ${max}`);
      }
    }
    const arm = ring - wheel;
    const pen = wheel * offset / 100;
    const divisor = gcd(ring, wheel);
    const turns = pen === 0 ? 1 : wheel / divisor;
    // Budget vertices by the faster of the two rotating components.
    const segments = Math.max(480, 64 * turns, pen === 0 ? 0 : 64 * arm / divisor);
    const points = [];
    for (let i = 0; i < segments; i++) {
      const t = tau * turns * i / segments;
      const spin = arm / wheel * t;
      points.push([arm * Math.cos(t) + pen * Math.cos(spin),
                   arm * Math.sin(t) - pen * Math.sin(spin)]);
    }
    const path = points.map(([x, y], i) =>
      `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ') + ' Z';
    return { turns, points, path };
  }

  function svg(settings, ink = '#76f4d4') {
    if (typeof ink !== 'string' || !/^#[a-f0-9]{6}$/i.test(ink)) {
      throw new TypeError('Expected a six-digit hex color');
    }
    const { path } = curve(settings);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="880" height="880">\n`
      + `  <path d="${path}" fill="none" stroke="${ink}" stroke-width="0.6" stroke-linejoin="round"/>\n`
      + '</svg>\n';
  }

  const api = { curve, ranges, svg, viewBox };
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Spirograph = api;
})(globalThis);
