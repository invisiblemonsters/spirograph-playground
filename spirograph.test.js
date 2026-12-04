'use strict';
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const { Script } = require('node:vm');
const { curve, svg, viewBox } = require('./spirograph.js');

const rosette = { ring: 84, wheel: 24, offset: 79 };
const near = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9,
  `Expected ${actual} to be near ${expected}`);

test('a centered pen draws a circle with radius R minus r', () => {
  const { turns, points } = curve({ ring: 50, wheel: 23, offset: 0 });
  assert.equal(turns, 1);
  for (const [x, y] of points) near(Math.hypot(x, y), 27);
  near(points[points.length / 4][0], 0);
  near(points[points.length / 4][1], 27);
});

test('a rim pen traces the first cusp and quadrants of a four-cusp astroid', () => {
  const { turns, points } = curve({ ring: 72, wheel: 18, offset: 100 });
  assert.equal(turns, 1);
  assert.deepEqual(points[0], [72, 0]);
  const [x, y] = points[points.length / 4];
  near(x, 0);
  near(y, 72);
  for (const [x, y] of points) {
    near(Math.pow(Math.abs(x), 2 / 3) + Math.pow(Math.abs(y), 2 / 3), Math.pow(72, 2 / 3));
  }
});

test('an off-center pen closes after the first compatible rotation', () => {
  for (const ring of [32, 33, 45, 68, 84, 89, 96]) {
    for (const wheel of [6, 8, 11, 17, 24, 30]) {
      const { turns } = curve({ ring, wheel, offset: 55 });
      let expected = 1;
      while ((expected * (ring - wheel)) % wheel) expected++;
      assert.equal(turns, expected);
    }
  }
});

test('edge settings give finite points inside the ring with no closing jump', () => {
  for (const ring of [32, 95, 96]) {
    for (const wheel of [6, 29, 30]) {
      for (const offset of [0, 1, 100]) {
        const { points, path } = curve({ ring, wheel, offset });
        const [x, y] = points[0];
        near(x, ring - wheel + wheel * offset / 100);
        near(y, 0);
        assert.ok(points.every(([x, y]) => Math.hypot(x, y) <= ring + 1e-9));
        const steps = points.slice(1).map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1]));
        const [lastX, lastY] = points.at(-1);
        assert.ok(Math.hypot(x - lastX, y - lastY) <= Math.max(...steps) + 1e-9);
        assert.match(path, /^M-?\d+\.\d{2} -?\d+\.\d{2}( L-?\d+\.\d{2} -?\d+\.\d{2})+ Z$/);
      }
    }
  }
});

test('SVG contains exactly the same path as the preview and the chosen ink', () => {
  const drawing = svg(rosette, '#fca5c8');
  assert.match(drawing, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.ok(drawing.includes(`viewBox="${viewBox}"`));
  assert.ok(drawing.includes(`d="${curve(rosette).path}"`));
  assert.match(drawing, /stroke="#fca5c8"/);
  assert.ok(drawing.endsWith('</svg>\n'));
  assert.equal(drawing, svg(rosette, '#fca5c8'));
});

test('rejects invalid settings and malformed ink', () => {
  for (const bad of [{ ring: 31 }, { ring: 97 }, { wheel: 5 }, { wheel: 31 },
                     { offset: -1 }, { offset: 101 }, { ring: 52.5 }, { wheel: '12' }, { offset: NaN }]) {
    assert.throws(() => curve({ ...rosette, ...bad }), RangeError);
  }
  for (const bad of ['red', '#fff', '#123456"', null]) {
    assert.throws(() => svg(rosette, bad), TypeError);
  }
});

test('HTML loads the shipping engine before its syntactically valid inline script', () => {
  const html = readFileSync(join(__dirname, 'index.html'), 'utf8');
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, 2);
  assert.match(scripts[0][1], /src="spirograph\.js"/);
  assert.ok(scripts[1][2].trim());
  new Script(scripts[1][2], { filename: 'index.html' });
  assert.ok(html.includes(`viewBox="${viewBox}"`));
});
