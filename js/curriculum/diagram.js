// Shared SVG diagram builders. Return strings that app.js injects via innerHTML.
// All diagrams are 200×160 viewBox, styled in one consistent visual language.

const STROKE = '#479eea';
const FILL = '#e3f2ff';
const DOT  = '#ef7276';
const INK  = '#30264a';

const SHAPE_STYLE = 'fill="' + FILL + '" stroke="' + STROKE + '" stroke-width="3" stroke-linejoin="round"';
const LINE_STYLE  = 'fill="none" stroke="' + STROKE + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';

function wrap(inner) {
  return '<svg viewBox="0 0 200 160" xmlns="http://www.w3.org/2000/svg" role="img" aria-hidden="true">' + inner + '</svg>';
}

// ---- flat shapes ----
export function circle() {
  return wrap('<circle cx="100" cy="80" r="58" ' + SHAPE_STYLE + '/>');
}

export function oval() {
  return wrap('<ellipse cx="100" cy="80" rx="72" ry="44" ' + SHAPE_STYLE + '/>');
}

export function triangle() {
  return wrap('<polygon points="100,26 168,132 32,132" ' + SHAPE_STYLE + '/>');
}

export function square() {
  return wrap('<rect x="48" y="32" width="104" height="96" ' + SHAPE_STYLE + '/>');
}

export function rectangle() {
  return wrap('<rect x="26" y="46" width="148" height="72" ' + SHAPE_STYLE + '/>');
}

export function pentagon() {
  // 5 vertices around center (100, 86), radius 60
  const cx = 100, cy = 88, R = 60;
  const pts = [];
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
    pts.push((cx + R * Math.cos(a)).toFixed(1) + ',' + (cy + R * Math.sin(a)).toFixed(1));
  }
  return wrap('<polygon points="' + pts.join(' ') + '" ' + SHAPE_STYLE + '/>');
}

export function hexagon() {
  const cx = 100, cy = 88, R = 62;
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 6;
    pts.push((cx + R * Math.cos(a)).toFixed(1) + ',' + (cy + R * Math.sin(a)).toFixed(1));
  }
  return wrap('<polygon points="' + pts.join(' ') + '" ' + SHAPE_STYLE + '/>');
}

export function star() {
  const cx = 100, cy = 86, R = 58, r = 24;
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rad = i % 2 === 0 ? R : r;
    pts.push((cx + rad * Math.cos(a)).toFixed(1) + ',' + (cy + rad * Math.sin(a)).toFixed(1));
  }
  return wrap('<polygon points="' + pts.join(' ') + '" ' + SHAPE_STYLE + '/>');
}

// ---- line terms ----
export function point() {
  return wrap('<circle cx="100" cy="80" r="9" fill="' + DOT + '"/>');
}

export function line() {
  // A line with arrows on both ends
  return wrap(
    '<defs>' +
    '<marker id="arrL" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto">' +
    '<path d="M 0 0 L 10 5 L 0 10 z" fill="' + STROKE + '"/></marker>' +
    '<marker id="arrR" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto">' +
    '<path d="M 0 0 L 10 5 L 0 10 z" fill="' + STROKE + '"/></marker>' +
    '</defs>' +
    '<line x1="24" y1="80" x2="176" y2="80" ' + LINE_STYLE + ' marker-start="url(#arrL)" marker-end="url(#arrR)"/>'
  );
}

export function segment() {
  // A line segment with two endpoint dots
  return wrap(
    '<line x1="40" y1="80" x2="160" y2="80" ' + LINE_STYLE + '/>' +
    '<circle cx="40" cy="80" r="7" fill="' + DOT + '"/>' +
    '<circle cx="160" cy="80" r="7" fill="' + DOT + '"/>'
  );
}

export function ray() {
  // A ray: one endpoint dot + arrow at the other end
  return wrap(
    '<defs>' +
    '<marker id="arrRay" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto">' +
    '<path d="M 0 0 L 10 5 L 0 10 z" fill="' + STROKE + '"/></marker>' +
    '</defs>' +
    '<line x1="40" y1="80" x2="172" y2="80" ' + LINE_STYLE + ' marker-end="url(#arrRay)"/>' +
    '<circle cx="40" cy="80" r="7" fill="' + DOT + '"/>'
  );
}

// ---- convenience dispatcher ----
export function forShape(name) {
  switch (name) {
    case 'circle':    return circle();
    case 'oval':      return oval();
    case 'triangle':  return triangle();
    case 'square':    return square();
    case 'rectangle': return rectangle();
    case 'pentagon':  return pentagon();
    case 'hexagon':   return hexagon();
    case 'star':      return star();
    default:          return '';
  }
}

export function forLineTerm(term) {
  switch (term) {
    case 'point':        return point();
    case 'line':         return line();
    case 'line segment': return segment();
    case 'ray':          return ray();
    default:             return '';
  }
}