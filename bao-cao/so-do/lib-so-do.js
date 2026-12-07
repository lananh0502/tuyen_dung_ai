// Thu vien nho ve so do SVG co bo cuc co dinh (toa do viet tay).
// Dung cho so do hoat dong (lan boi), use case, trang thai va kien truc.
// Chay: node <file-so-do>.js  -> ghi <ten>.svg canh file.
'use strict';
const fs = require('fs');

const FONT = "'Times New Roman', Times, serif";

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Uoc luong do rong chuoi (Times New Roman), du dung de canh nen nhan.
function doRong(s, size) {
  let w = 0;
  for (const ch of String(s)) {
    if (/[ il.,:;'|!()\[\]]/.test(ch)) w += 0.28;
    else if (/[mwMW]/.test(ch)) w += 0.78;
    else if (/[A-ZĐÂÊÔƠƯĂ]/.test(ch.normalize('NFD')[0])) w += 0.66;
    else if (/[0-9]/.test(ch)) w += 0.5;
    else w += 0.47;
  }
  return w * size;
}

class SoDo {
  constructor(opt = {}) {
    this.size = opt.size || 14;
    this.parts = [];
    this.nodes = {};
    this.minX = Infinity; this.minY = Infinity; this.maxX = -Infinity; this.maxY = -Infinity;
    this.pad = opt.pad == null ? 8 : opt.pad;
  }
  _bb(x1, y1, x2, y2) {
    this.minX = Math.min(this.minX, x1, x2); this.maxX = Math.max(this.maxX, x1, x2);
    this.minY = Math.min(this.minY, y1, y2); this.maxY = Math.max(this.maxY, y1, y2);
  }
  // Van ban nhieu dong, can giua theo (x, y) la tam khoi chu.
  text(x, y, lines, o = {}) {
    const size = o.size || this.size;
    const lh = size * (o.lh || 1.22);
    const arr = Array.isArray(lines) ? lines : String(lines).split('\n');
    const anchor = o.anchor || 'middle';
    const y0 = y - (lh * (arr.length - 1)) / 2;
    const attrs = `font-family="${FONT}" font-size="${size}" text-anchor="${anchor}"` +
      (o.weight ? ` font-weight="${o.weight}"` : '') + (o.italic ? ' font-style="italic"' : '') +
      ` fill="${o.color || '#000'}"`;
    if (o.bg) {
      const w = Math.max(...arr.map(s => doRong(s, size))) + 6;
      const h = lh * arr.length + 2;
      const bx = anchor === 'middle' ? x - w / 2 : anchor === 'start' ? x - 3 : x - w + 3;
      this.parts.push(`<rect x="${bx}" y="${y - h / 2}" width="${w}" height="${h}" fill="#fff"/>`);
    }
    const tsp = arr.map((s, i) =>
      `<tspan x="${x}" y="${(y0 + i * lh).toFixed(1)}" dy="0.35em">${esc(s)}</tspan>`).join('');
    this.parts.push(`<text ${attrs}>${tsp}</text>`);
    const w = Math.max(...arr.map(s => doRong(s, size)));
    const bx = anchor === 'middle' ? x - w / 2 : anchor === 'start' ? x : x - w;
    this._bb(bx, y0 - size / 2, bx + w, y0 + (arr.length - 1) * lh + size / 2);
  }
  raw(s) { this.parts.push(s); }
  line(pts, o = {}) {
    const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
    this.parts.push(`<path d="${d}" fill="none" stroke="${o.color || '#000'}" stroke-width="${o.w || 1.1}"` +
      (o.dash ? ` stroke-dasharray="${o.dash}"` : '') + '/>');
    pts.forEach(p => this._bb(p[0], p[1], p[0], p[1]));
  }
  rect(x, y, w, h, o = {}) {
    this.parts.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx || 0}" fill="${o.fill || 'none'}" ` +
      `stroke="${o.stroke || '#000'}" stroke-width="${o.sw || 1.1}"${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}/>`);
    this._bb(x, y, x + w, y + h);
  }
  // Nut: shape = action (chu nhat bo goc), rect, diamond, start, end, ellipse, cyl, hex, state
  node(id, cx, cy, w, h, label, o = {}) {
    const shape = o.shape || 'action';
    const fill = o.fill || '#fff';
    const n = { id, cx, cy, w, h, shape };
    this.nodes[id] = n;
    const x = cx - w / 2, y = cy - h / 2;
    if (shape === 'action' || shape === 'rect' || shape === 'state') {
      const rx = shape === 'action' ? Math.min(14, h / 2.5) : shape === 'state' ? 10 : 0;
      this.rect(x, y, w, h, { rx, fill, sw: o.sw, dash: o.dash });
    } else if (shape === 'diamond') {
      this.parts.push(`<polygon points="${cx},${y} ${x + w},${cy} ${cx},${y + h} ${x},${cy}" fill="${fill}" stroke="#000" stroke-width="1.1"/>`);
      this._bb(x, y, x + w, y + h);
    } else if (shape === 'start') {
      this.parts.push(`<circle cx="${cx}" cy="${cy}" r="${w / 2}" fill="#000"/>`);
      this._bb(x, y, x + w, y + h);
    } else if (shape === 'end') {
      this.parts.push(`<circle cx="${cx}" cy="${cy}" r="${w / 2}" fill="#fff" stroke="#000" stroke-width="1.3"/>` +
        `<circle cx="${cx}" cy="${cy}" r="${w / 2 - 4}" fill="#000"/>`);
      this._bb(x, y, x + w, y + h);
    } else if (shape === 'ellipse') {
      this.parts.push(`<ellipse cx="${cx}" cy="${cy}" rx="${w / 2}" ry="${h / 2}" fill="${fill}" stroke="#000" stroke-width="1.1"/>`);
      this._bb(x, y, x + w, y + h);
    } else if (shape === 'cyl') {
      const e = 8;
      this.parts.push(`<path d="M${x} ${y + e} A${w / 2} ${e} 0 0 1 ${x + w} ${y + e} L${x + w} ${y + h - e} A${w / 2} ${e} 0 0 1 ${x} ${y + h - e} Z" fill="${fill}" stroke="#000" stroke-width="1.1"/>` +
        `<path d="M${x} ${y + e} A${w / 2} ${e} 0 0 0 ${x + w} ${y + e}" fill="none" stroke="#000" stroke-width="1.1"/>`);
      this._bb(x, y, x + w, y + h);
      n.textDy = e / 2;
    } else if (shape === 'hex') {
      const k = 14;
      this.parts.push(`<polygon points="${x + k},${y} ${x + w - k},${y} ${x + w},${cy} ${x + w - k},${y + h} ${x + k},${y + h} ${x},${cy}" fill="${fill}" stroke="#000" stroke-width="1.1"/>`);
      this._bb(x, y, x + w, y + h);
    }
    if (label != null && label !== '') {
      if (o.title) {
        // Tieu de dam o tren, noi dung ben duoi
        this.text(cx, cy + (n.textDy || 0), label, { size: o.size, weight: o.weight, italic: o.italic });
      } else {
        this.text(cx, cy + (n.textDy || 0), label, { size: o.size, weight: o.weight, italic: o.italic });
      }
    }
    return n;
  }
  // Diem neo tren canh nut: side t/b/l/r, off = do lech doc theo canh.
  port(id, side, off = 0) {
    const n = this.nodes[id];
    if (!n) throw new Error('Khong co nut ' + id);
    if (n.shape === 'start' || n.shape === 'end') {
      const r = n.w / 2;
      return side === 't' ? [n.cx, n.cy - r] : side === 'b' ? [n.cx, n.cy + r] : side === 'l' ? [n.cx - r, n.cy] : [n.cx + r, n.cy];
    }
    if (side === 't') return [n.cx + off, n.cy - n.h / 2];
    if (side === 'b') return [n.cx + off, n.cy + n.h / 2];
    if (side === 'l') return [n.cx - n.w / 2, n.cy + off];
    return [n.cx + n.w / 2, n.cy + off];
  }
  // Mui ten. from/to: [id, side, off] hoac diem [x,y].
  // route: 'straight' | 'vh' | 'hv' | 'vhv' | 'hvh'; via: diem trung gian.
  arrow(from, to, o = {}) {
    const p1 = typeof from[0] === 'string' ? this.port(...from) : from;
    const p2 = typeof to[0] === 'string' ? this.port(...to) : to;
    let pts = [p1];
    if (o.via) pts.push(...o.via);
    else if (o.route === 'vh') pts.push([p1[0], p2[1]]);
    else if (o.route === 'hv') pts.push([p2[0], p1[1]]);
    else if (o.route === 'vhv') { const m = o.mid != null ? o.mid : (p1[1] + p2[1]) / 2; pts.push([p1[0], m], [p2[0], m]); }
    else if (o.route === 'hvh') { const m = o.mid != null ? o.mid : (p1[0] + p2[0]) / 2; pts.push([m, p1[1]], [m, p2[1]]); }
    pts.push(p2);
    pts = pts.filter((p, i) => i === 0 || p[0] !== pts[i - 1][0] || p[1] !== pts[i - 1][1]);
    this.line(pts, { dash: o.dash, w: o.w });
    if (o.head !== 'none') this.head(pts[pts.length - 2], pts[pts.length - 1], o.head || 'open');
    if (o.tail === 'diamond') this.head(pts[1], pts[0], 'none');
    if (o.label) {
      const at = o.labelAt || [(pts[0][0] + pts[1][0]) / 2, (pts[0][1] + pts[1][1]) / 2];
      this.text(at[0], at[1], o.label, { size: o.labelSize || this.size - 1, bg: o.labelBg !== false, anchor: o.labelAnchor, italic: o.labelItalic });
    }
    return pts;
  }
  head(a, b, kind) {
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
    const L = 10, W = 5;
    const p = (dx, dy) => [b[0] - L * Math.cos(ang) + dy * Math.sin(ang) * -1 * 0 + dx, 0];
    const lx = b[0] - L * Math.cos(ang) - W * Math.sin(ang);
    const ly = b[1] - L * Math.sin(ang) + W * Math.cos(ang);
    const rx = b[0] - L * Math.cos(ang) + W * Math.sin(ang);
    const ry = b[1] - L * Math.sin(ang) - W * Math.cos(ang);
    void p;
    if (kind === 'filled') this.parts.push(`<polygon points="${b[0]},${b[1]} ${lx},${ly} ${rx},${ry}" fill="#000"/>`);
    else if (kind === 'hollow') this.parts.push(`<polygon points="${b[0]},${b[1]} ${lx},${ly} ${rx},${ry}" fill="#fff" stroke="#000" stroke-width="1.1"/>`);
    else if (kind === 'open') this.parts.push(`<path d="M${lx} ${ly} L${b[0]} ${b[1]} L${rx} ${ry}" fill="none" stroke="#000" stroke-width="1.1"/>`);
  }
  // Lan boi doc: danh sach {title, x, w}; tu y0 den y1, tieu de cao hh.
  lanes(list, y0, y1, hh = 30) {
    const xL = list[0].x, xR = list[list.length - 1].x + list[list.length - 1].w;
    this.rect(xL, y0, xR - xL, y1 - y0, { sw: 1.3 });
    this.line([[xL, y0 + hh], [xR, y0 + hh]], { w: 1.3 });
    list.forEach((l, i) => {
      if (i) this.line([[l.x, y0], [l.x, y1]], { w: 1.3 });
      this.text(l.x + l.w / 2, y0 + hh / 2, l.title, { weight: 'bold', size: this.size + 1 });
    });
  }
  // Nguoi que (actor UML)
  actor(id, cx, cy, name, o = {}) {
    const s = o.scale || 1;
    const hr = 9 * s, top = cy - 30 * s;
    this.parts.push(`<g fill="none" stroke="#000" stroke-width="1.4">` +
      `<circle cx="${cx}" cy="${top + hr}" r="${hr}" fill="#fff"/>` +
      `<path d="M${cx} ${top + 2 * hr} L${cx} ${top + 2 * hr + 24 * s} M${cx - 16 * s} ${top + 2 * hr + 9 * s} L${cx + 16 * s} ${top + 2 * hr + 9 * s} ` +
      `M${cx} ${top + 2 * hr + 24 * s} L${cx - 13 * s} ${top + 2 * hr + 42 * s} M${cx} ${top + 2 * hr + 24 * s} L${cx + 13 * s} ${top + 2 * hr + 42 * s}"/></g>`);
    const bottom = top + 2 * hr + 42 * s;
    this._bb(cx - 16 * s, top, cx + 16 * s, bottom);
    const lines = String(name).split('\n');
    this.text(cx, bottom + 8 + (lines.length * this.size * 1.22) / 2, lines, { weight: o.weight });
    this.nodes[id] = { id, cx, cy, w: 36 * s, h: (bottom - top), shape: 'actor', top, bottom };
    return this.nodes[id];
  }
  svg() {
    const p = this.pad;
    const x = Math.floor(this.minX - p), y = Math.floor(this.minY - p);
    const w = Math.ceil(this.maxX - this.minX + 2 * p), h = Math.ceil(this.maxY - this.minY + 2 * p);
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}">` +
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff"/>` + this.parts.join('\n') + '</svg>';
  }
  save(file) {
    fs.writeFileSync(file, this.svg(), 'utf8');
    console.log('Ghi', file);
  }
}

module.exports = { SoDo, doRong };
