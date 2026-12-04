# Spirograph Playground

A tiny offline drawing toy. A wheel rolls around the inside of a ring while a pen traces its path. Change the two radii and the pen's distance from the wheel center to make rosettes, stars, and woven patterns.

## Use it

Open `index.html` in a modern browser. No server, install, or network access needed. Start with **Rosette**, drag **Pen offset**, then use **Replay** to watch the new curve take shape. **Save SVG** downloads the current drawing as a scalable vector with a transparent background. Replay respects the browser's reduced-motion setting.

The curve is a hypotrochoid. For ring radius `R` and wheel radius `r`, an off-center pen returns to its start after `r / gcd(R, r)` turns around the ring. A pen at the wheel center draws a circle in one turn.

## Tests

Run `node --test` with Node.js 18 or newer. Tests cover the geometry, closure, SVG export and inline script syntax. No packages to install.

MIT licensed. See [LICENSE](LICENSE).
