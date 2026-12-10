// Tiny SVG drawing kit for MicroDrills diagrams. Every shape returns a string.
// Options: s = step the shape appears on, u = step it disappears on, c = colour name.
const D = (() => {
  const C = { ink: '#eceefa', dim: '#a3aac6', faint: '#5f6788', line: '#363d5c', panel: '#1a1f31', bg: '#121624',
    violet: '#a78bfa', pink: '#fb7185', amber: '#fbbf24', teal: '#2dd4bf', blue: '#60a5fa', green: '#4ade80', red: '#f87171' };
  const col = c => C[c] || c;
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const n = v => Math.round(v * 10) / 10;
  const wrap = (inner, o) => (o.s || o.u)
    ? `<g class="k" data-s="${o.s || 1}"${o.u ? ` data-u="${o.u}"` : ''}>${inner}</g>` : inner;

  // text; \n makes a new line, lines are centred on y
  function raw(x, y, str, o) {
    const size = o.size || 13, lines = String(str).split('\n'), lh = size * 1.25;
    const y0 = y - (lines.length - 1) * lh / 2;
    return `<text font-size="${size}" font-weight="${o.w || 500}" fill="${col(o.c || 'ink')}" text-anchor="${o.a || 'middle'}"${o.mono ? ' class="mono" xml:space="preserve"' : ''}>`
      + lines.map((l, i) => `<tspan x="${n(x)}" y="${n(y0 + i * lh + size * 0.35)}">${esc(l)}</tspan>`).join('') + '</text>';
  }
  const text = (x, y, str, o = {}) => wrap(raw(x, y, str, o), o);

  // rounded box with a centred label and optional smaller second line
  function box(x, y, w, h, label = '', o = {}) {
    const c = col(o.c || 'line'), cx = x + w / 2, cy = y + h / 2;
    // faint containers get no backing, so they never hide what is drawn inside their area
    let out = (o.fill == null || o.fill >= 0.1 ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r == null ? 10 : o.r}" fill="${C.bg}"/>` : '')
      + `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.r == null ? 10 : o.r}" fill="${c}" fill-opacity="${o.fill == null ? 0.16 : o.fill}" stroke="${c}" stroke-width="1.5"${o.dash ? ' stroke-dasharray="5 5"' : ''}/>`;
    const size = o.size || 13;
    if (label && o.sub) {
      const subLines = String(o.sub).split('\n').length, labLines = String(label).split('\n').length;
      out += raw(cx, cy - subLines * 7.5, label, { size, w: o.w || 700, c: o.tc || 'ink' });
      out += raw(cx, cy + labLines * 8 + 1, o.sub, { size: o.subSize || 11, c: 'dim', mono: o.mono });
    } else if (label) out += raw(cx, cy, label, { size, w: o.w || 600, c: o.tc || 'ink', mono: o.mono });
    return wrap(out, o);
  }

  function circle(x, y, r, label = '', o = {}) {
    const c = col(o.c || 'line');
    let out = (o.fill == null || o.fill >= 0.1 ? `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.bg}"/>` : '') + `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" fill-opacity="${o.fill == null ? 0.2 : o.fill}" stroke="${c}" stroke-width="1.5"${o.dash ? ' stroke-dasharray="4 4"' : ''}/>`;
    if (label) out += raw(x, y, label, { size: o.size || 13, w: 700, c: o.tc || 'ink' });
    return wrap(out, o);
  }

  const head = (x, y, ang, c) => {
    const p = (a, d) => `${n(x - d * Math.cos(ang + a))},${n(y - d * Math.sin(ang + a))}`;
    return `<polygon points="${n(x)},${n(y)} ${p(0.45, 9)} ${p(-0.45, 9)}" fill="${c}"/>`;
  };

  // straight or bent (bend = sideways offset) arrow; head:false for a plain line
  function arrow(x1, y1, x2, y2, o = {}) {
    const c = col(o.c || 'dim'), bend = o.bend || 0;
    const len = Math.hypot(x2 - x1, y2 - y1) || 1;
    const mx = (x1 + x2) / 2 - (y2 - y1) / len * bend, my = (y1 + y2) / 2 + (x2 - x1) / len * bend;
    const d = bend ? `M${x1} ${y1} Q${n(mx)} ${n(my)} ${x2} ${y2}` : `M${x1} ${y1} L${x2} ${y2}`;
    let out = `<path d="${d}" fill="none" stroke="${c}" stroke-width="${o.sw || 1.8}" stroke-linecap="round"${o.dash ? ' stroke-dasharray="4 5"' : ''}/>`;
    if (o.head !== false) out += head(x2, y2, Math.atan2(y2 - (bend ? my : y1), x2 - (bend ? mx : x1)), c);
    if (o.both) out += head(x1, y1, Math.atan2(y1 - (bend ? my : y2), x1 - (bend ? mx : x2)), c);
    if (o.label) out += raw((x1 + x2) / 2 + (o.lx || 0), (y1 + y2) / 2 + (o.ly == null ? -9 : o.ly), o.label, { size: o.size || 11, c: o.tc || 'dim', mono: o.mono });
    return wrap(out, o);
  }
  const line = (x1, y1, x2, y2, o = {}) => arrow(x1, y1, x2, y2, { ...o, head: false });

  const path = (d, o = {}) => wrap(`<path d="${d}" fill="${o.fill ? col(o.fill) : 'none'}" fill-opacity="${o.fo == null ? 0.16 : o.fo}" stroke="${col(o.c || 'dim')}" stroke-width="${o.sw || 1.8}" stroke-linecap="round" stroke-linejoin="round"${o.dash ? ' stroke-dasharray="4 5"' : ''}/>`, o);

  // dots travelling along a path, to show something moving
  function flow(d, o = {}) {
    const dur = o.dur || 1.8, count = o.count || 1;
    let out = '';
    for (let i = 0; i < count; i++) out += `<circle r="${o.r || 4}" fill="${col(o.c || 'ink')}"><animateMotion dur="${dur}s" begin="${n(-dur * i / count)}s" repeatCount="indefinite" path="${d}"/></circle>`;
    return wrap(out, o);
  }

  // round badge with a tick, cross or number
  const mark = (x, y, glyph, o = {}) => wrap(`<circle cx="${x}" cy="${y}" r="${o.r || 10}" fill="${col(o.c || 'green')}"/>`
    + raw(x, y, glyph, { size: o.size || 12, w: 800, c: '#0b0e17' }), o);

  const group = (o, ...parts) => wrap(parts.join(''), o);

  // a block of code: left-aligned monospace lines in a quiet panel
  function code(x, y, w, h, str, o = {}) {
    const out = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${C.bg}" stroke="${col(o.c || 'line')}" stroke-width="1.5"/>`
      + raw(x + 12, y + h / 2, str, { a: 'start', mono: true, size: o.size || 11.5, c: o.tc || 'ink' });
    return wrap(out, o);
  }

  return { C, text, box, circle, arrow, line, path, flow, mark, group, code };
})();
