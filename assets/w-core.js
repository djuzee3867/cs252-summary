/* =========================================================
   Widget core: helpers, step runner, pointer diagram, charts
   ========================================================= */
window.W = window.W || {};
(function () {
  const el = (tag, props = {}, ...kids) => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') e.className = v;
      else if (k === 'html') e.innerHTML = v;
      else if (k === 'style') e.style.cssText = v;
      else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? '' : v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c));
    return e;
  };
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const svgNS = 'http://www.w3.org/2000/svg';
  const sv = (tag, attrs = {}, text) => {
    const e = document.createElementNS(svgNS, tag);
    for (const [k, v] of Object.entries(attrs)) if (v != null) e.setAttribute(k, v);
    if (text != null) e.textContent = text;
    return e;
  };
  let UID = 0;
  const uid = () => ++UID;

  function shell(root, title, sub) {
    root.classList.add('widget'); root.innerHTML = '';
    const wh = el('div', { class: 'wh' }, title, sub ? el('span', { class: 'sub' }, sub) : null);
    const wb = el('div', { class: 'wb' });
    root.append(wh, wb);
    return wb;
  }
  function logger(parent) {
    const box = el('div', { class: 'log' });
    parent.append(box);
    return {
      box,
      add(msg, cls = '') { box.append(el('div', { class: cls, html: msg })); box.scrollTop = box.scrollHeight; },
      clear() { box.innerHTML = ''; },
    };
  }
  function codePanel(lines, lang = 'py') {
    const pre = el('pre', { class: 'code', 'data-done': 1 });
    lines.forEach(l => pre.append(el('span', { class: 'ln', html: window.hl(l, lang) || ' ' })));
    return {
      pre,
      hl(i) { [...pre.children].forEach((s, j) => s.classList.toggle('hl', Array.isArray(i) ? i.includes(j) : j === i)); },
      set(lines2) { pre.innerHTML = ''; lines2.forEach(l => pre.append(el('span', { class: 'ln', html: window.hl(l, lang) || ' ' }))); },
    };
  }
  const btn = (label, onClick, cls = '') => el('button', { class: 'b ' + cls, onclick: onClick }, label);
  const num = (v, w = 70) => el('input', { type: 'number', value: v, style: `width:${w}px` });
  const txt = (v, w = 220) => el('input', { type: 'text', value: v, style: `width:${w}px` });
  const lab = (t, ...k) => el('label', {}, t, ...k);

  /* ---------- Stepper: auto-play with delay, or manual "next" ---------- */
  class Stepper {
    constructor(parent, opts = {}) {
      this.speed = opts.speed || 650; this.stepMode = false; this.busy = false; this._res = null;
      this.nextBtn = btn('ถัดไป ▶', () => { if (this._res) { const r = this._res; this._res = null; r(); } }, 'sm');
      this.nextBtn.disabled = true;
      const chk = el('input', { type: 'checkbox' });
      chk.onchange = () => { this.stepMode = chk.checked; if (!chk.checked && this._res) { const r = this._res; this._res = null; r(); } };
      const spd = el('input', { type: 'range', min: 150, max: 1600, step: 50, value: 1750 - this.speed, style: 'width:110px' });
      spd.oninput = () => { this.speed = 1750 - +spd.value; };
      this.bar = el('div', { class: 'ctrls', style: 'margin-top:8px' },
        lab('', chk, 'ทีละขั้น (กดถัดไปเอง)'), this.nextBtn, el('span', { class: 'sep' }), lab('ความเร็ว', spd));
      parent.append(this.bar);
      this.lockables = [];
    }
    async wait(mult = 1) {
      if (this.stepMode) {
        this.nextBtn.disabled = false;
        this.nextBtn.classList.add('p');
        await new Promise(r => (this._res = r));
        this.nextBtn.disabled = true; this.nextBtn.classList.remove('p');
      } else await sleep(this.speed * mult);
    }
    async run(fn) {
      if (this.busy) return;
      this.busy = true; this.lockables.forEach(b => (b.disabled = true));
      try { await fn(); } catch (e) { console.error(e); } finally {
        this.busy = false; this.lockables.forEach(b => (b.disabled = false));
      }
    }
    lock(...b) { this.lockables.push(...b); }
  }

  /* ---------- Pointer diagram ----------
     nodes: {id, v, next, prev, x, y, cls, kind:'s'|'d', dummy, label}
     tags : {name, to, cls}
  */
  class PD {
    constructor(parent, opts = {}) {
      this.kind = opts.kind || 's'; // 's' singly (val|next)  'd' doubly (prev|val|next)
      this.w = this.kind === 'd' ? 104 : 80; this.h = 40;
      this.height = opts.height || 210;
      this.nodes = new Map(); this.tags = new Map(); this.flash = new Set();
      this.id = uid();
      this.stage = el('div', { class: 'stage' });
      this.box = el('div', { class: 'pd', style: `height:${this.height}px;min-width:100%` });
      this.stage.append(this.box);
      parent.append(this.stage);
      this.svg = sv('svg', { class: 'wires', width: 10, height: this.height });
      const defs = sv('defs');
      [['n', 'var(--ink2)'], ['p', '#0b6fb0'], ['f', 'var(--ok)']].forEach(([k, c]) => {
        const m = sv('marker', { id: `mk${this.id}${k}`, viewBox: '0 0 10 10', refX: 9, refY: 5, markerWidth: 7, markerHeight: 7, orient: 'auto-start-reverse' });
        const p = sv('path', { d: 'M0,0 L10,5 L0,10 z' }); p.style.fill = c; m.append(p); defs.append(m);
      });
      this.svg.append(defs);
      this.box.append(this.svg);
      this.dom = new Map(); this.tagDom = new Map();
      this.nullText = opts.nullText || '∅';
    }
    add(n) { this.nodes.set(n.id, Object.assign({ x: 0, y: 0, cls: '' }, n)); return this.nodes.get(n.id); }
    get(id) { return this.nodes.get(id); }
    del(id) { this.nodes.delete(id); for (const [k, t] of this.tags) if (t.to === id) t.to = null; }
    tag(name, to, cls = '') { if (to === undefined) { this.tags.delete(name); return; } this.tags.set(name, { name, to, cls }); }
    wirePath(sx, sy, ex, ey, dir) {
      const dx = (ex - sx) * dir;
      if (dx > 12 && Math.abs(ey - sy) < 4) return `M${sx},${sy} L${ex - 2 * dir},${ey}`;
      if (dx > 12) { const c = Math.max(30, dx / 2); return `M${sx},${sy} C${sx + c * dir},${sy} ${ex - c * dir},${ey} ${ex - 2 * dir},${ey}`; }
      // loop back (goes below for dir=1, above for dir=-1)
      const bend = dir > 0 ? Math.max(sy, ey) + 62 : Math.min(sy, ey) - 62;
      const mx = (sx + ex) / 2;
      return `M${sx},${sy} C${sx + 46 * dir},${sy} ${sx + 46 * dir},${bend} ${mx},${bend} C${ex - 46 * dir},${bend} ${ex - 46 * dir},${ey} ${ex - 2 * dir},${ey}`;
    }
    render() {
      const { w, h } = this;
      // nodes
      for (const [id, d] of this.dom) if (!this.nodes.has(id)) { d.remove(); this.dom.delete(id); }
      let maxX = 0;
      for (const n of this.nodes.values()) {
        let d = this.dom.get(n.id);
        if (!d) {
          d = el('div', { class: 'pnode popin' });
          d.style.left = n.x + 'px'; d.style.top = n.y + 'px';
          this.box.append(d); this.dom.set(n.id, d);
        }
        d.className = 'pnode' + (n.dummy ? ' dummy' : '') + (n.cls ? ' ' + n.cls : '');
        d.style.width = w + 'px';
        const v = n.label != null ? n.label : n.v;
        d.innerHTML = this.kind === 'd'
          ? `<div class="f ptr">${n.prev ? '•' : '∅'}</div><div class="f v" style="flex:1">${v}</div><div class="f ptr">${n.next ? '•' : '∅'}</div>`
          : `<div class="f v" style="flex:1">${v}</div><div class="f ptr">${n.next ? '•' : '∅'}</div>`;
        requestAnimationFrame(() => { d.style.left = n.x + 'px'; d.style.top = n.y + 'px'; });
        maxX = Math.max(maxX, n.x + w);
      }
      // wires
      [...this.svg.querySelectorAll('path.w, text')].forEach(p => p.remove());
      const mk = k => `url(#mk${this.id}${k})`;
      for (const n of this.nodes.values()) {
        if (n.next) {
          const t = this.nodes.get(n.next);
          if (t) {
            const yo = this.kind === 'd' ? -7 : 0;
            const sx = n.x + w - 11, sy = n.y + h / 2 + yo;
            let d;
            if (t === n) { // self loop
              d = `M${sx},${sy} C${sx + 40},${sy} ${sx + 40},${n.y + h + 40} ${n.x + w / 2},${n.y + h + 40} C${n.x - 40},${n.y + h + 40} ${n.x - 40},${n.y + h / 2} ${n.x - 2},${n.y + h / 2}`;
            } else d = this.wirePath(sx, sy, t.x, t.y + h / 2 + yo, 1);
            const fl = this.flash.has(n.id + '>');
            const p = sv('path', { d, class: 'w' + (fl ? ' flash' : ''), 'marker-end': mk(fl ? 'f' : 'n') });
            this.svg.append(p);
          }
        }
        if (this.kind === 'd' && n.prev) {
          const t = this.nodes.get(n.prev);
          if (t) {
            const fl = this.flash.has(n.id + '<');
            const d = this.wirePath(n.x + 11, n.y + h / 2 + 8, t.x + w, t.y + h / 2 + 8, -1);
            this.svg.append(sv('path', { d, class: 'w prev' + (fl ? ' flash' : ''), 'marker-end': mk(fl ? 'f' : 'p') }));
          }
        }
      }
      this.flash.clear();
      // tags
      for (const [k, d] of this.tagDom) if (!this.tags.has(k)) { d.remove(); this.tagDom.delete(k); }
      const stackCount = new Map();
      for (const t of this.tags.values()) {
        let d = this.tagDom.get(t.name);
        if (!d) { d = el('div', { class: 'ptag' }); this.box.append(d); this.tagDom.set(t.name, d); }
        d.className = 'ptag ' + (t.cls || '');
        const n = t.to != null ? this.nodes.get(t.to) : null;
        let x, y;
        if (n) {
          const c = stackCount.get(n.id) || 0; stackCount.set(n.id, c + 1);
          x = n.x + w / 2; y = n.y - 26 - c * 22;
          d.textContent = t.name;
        } else {
          const c = stackCount.get('null') || 0; stackCount.set('null', c + 1);
          x = 40; y = 8 + c * 22; d.textContent = t.name + ' = None';
        }
        d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.transform = 'translateX(-50%)';
      }
      const W = Math.max(maxX + 80, this.stage.clientWidth - 2);
      this.box.style.width = W + 'px';
      this.svg.setAttribute('width', W);
    }
  }

  /* ---------- simple line chart helper ---------- */
  function lineChart(parent, opts) {
    const Wd = opts.width || 680, Ht = opts.height || 330, m = Object.assign({ l: 58, r: 120, t: 16, b: 40 }, opts.margin || {});
    const svg = sv('svg', { viewBox: `0 0 ${Wd} ${Ht}`, width: '100%', style: 'max-width:' + Wd + 'px;font-family:var(--font)' });
    parent.append(svg);
    const api = {
      svg, Wd, Ht, m,
      draw(series, xr, yr, o = {}) {
        svg.innerHTML = '';
        const X = x => m.l + (x - xr[0]) / (xr[1] - xr[0]) * (Wd - m.l - m.r);
        const Y = o.logY ? (y => Ht - m.b - (Math.log10(Math.max(y, 1e-9)) - Math.log10(yr[0])) / (Math.log10(yr[1]) - Math.log10(yr[0])) * (Ht - m.t - m.b))
          : (y => Ht - m.b - (y - yr[0]) / (yr[1] - yr[0]) * (Ht - m.t - m.b));
        api.X = X; api.Y = Y;
        const cid = 'clip' + uid();
        const cp = sv('clipPath', { id: cid }); cp.append(sv('rect', { x: m.l, y: m.t - 2, width: Wd - m.l - m.r + 2, height: Ht - m.t - m.b + 2 }));
        svg.append(cp);
        // grid & axes
        const g = sv('g', { stroke: 'var(--line)', 'stroke-width': 1 });
        const yt = o.yTicks || (o.logY ? [] : niceTicks(yr[0], yr[1], 5));
        if (o.logY) {
          const a = Math.ceil(Math.log10(yr[0])), b = Math.floor(Math.log10(yr[1]));
          const st = Math.max(1, Math.ceil((b - a) / 7));
          for (let p = a; p <= b; p += st) yt.push(10 ** p);
        }
        yt.forEach(v => {
          g.append(sv('line', { x1: m.l, x2: Wd - m.r, y1: Y(v), y2: Y(v) }));
          svg.append(sv('text', { x: m.l - 6, y: Y(v) + 4, 'text-anchor': 'end', 'font-size': 11, fill: 'var(--muted)' }, fmtNum(v)));
        });
        const xt = o.xTicks || niceTicks(xr[0], xr[1], 6);
        xt.forEach(v => {
          g.append(sv('line', { y1: m.t, y2: Ht - m.b, x1: X(v), x2: X(v) }));
          svg.append(sv('text', { x: X(v), y: Ht - m.b + 16, 'text-anchor': 'middle', 'font-size': 11, fill: 'var(--muted)' }, fmtNum(v)));
        });
        svg.prepend(g);
        svg.append(sv('line', { x1: m.l, x2: Wd - m.r, y1: Ht - m.b, y2: Ht - m.b, stroke: 'var(--ink2)' }));
        svg.append(sv('line', { x1: m.l, x2: m.l, y1: m.t, y2: Ht - m.b, stroke: 'var(--ink2)' }));
        if (o.xLabel) svg.append(sv('text', { x: (m.l + Wd - m.r) / 2, y: Ht - 6, 'text-anchor': 'middle', 'font-size': 12, fill: 'var(--ink2)' }, o.xLabel));
        if (o.yLabel) svg.append(sv('text', { x: 14, y: (m.t + Ht - m.b) / 2, 'text-anchor': 'middle', 'font-size': 12, fill: 'var(--ink2)', transform: `rotate(-90 14 ${(m.t + Ht - m.b) / 2})` }, o.yLabel));
        if (o.before) o.before(api);
        const lg = sv('g', { 'clip-path': `url(#${cid})` }); svg.append(lg);
        series.forEach(s => {
          const pts = s.pts.filter(p => isFinite(p[1]));
          if (!pts.length) return;
          const d = pts.map((p, i) => (i ? 'L' : 'M') + X(p[0]).toFixed(1) + ',' + Math.max(-5000, Math.min(5000, Y(p[1]))).toFixed(1)).join(' ');
          const path = sv('path', { d, fill: 'none', stroke: s.color, 'stroke-width': s.width || 2.6, 'stroke-dasharray': s.dash || null, 'stroke-linejoin': 'round' });
          lg.append(path);
          if (!s.dash && o.animate !== false) {
            const L = path.getTotalLength ? path.getTotalLength() : 0;
            if (L) { path.style.strokeDasharray = L; path.style.strokeDashoffset = L; path.getBoundingClientRect(); path.style.transition = 'stroke-dashoffset 1s ease'; path.style.strokeDashoffset = 0; }
          }
          if (s.label) {
            let lp = pts[pts.length - 1];
            for (const p of pts) if (Y(p[1]) < m.t) { lp = p; break; }
            const ly = Math.max(m.t + 8, Math.min(Ht - m.b - 2, Y(lp[1])));
            const lx = Y(lp[1]) < m.t ? X(lp[0]) : Wd - m.r;
            svg.append(sv('text', { x: lx + 6, y: ly + 4, 'font-size': 12, 'font-weight': 700, fill: s.color }, s.label));
          }
        });
        if (o.after) o.after(api);
      },
    };
    return api;
  }
  function niceTicks(a, b, n) {
    const span = b - a; if (span <= 0) return [a];
    const step0 = span / n, mag = 10 ** Math.floor(Math.log10(step0));
    const step = [1, 2, 2.5, 5, 10].map(s => s * mag).find(s => span / s <= n) || mag * 10;
    const out = []; for (let v = Math.ceil(a / step) * step; v <= b + 1e-9; v += step) out.push(+v.toFixed(10));
    return out;
  }
  function fmtNum(v) {
    const a = Math.abs(v);
    if (a >= 1e6) { const p = Math.floor(Math.log10(a)); const mnt = v / 10 ** p; return (Math.abs(mnt - 1) < 1e-9 ? '' : +mnt.toFixed(1) + '×') + '10' + sup(p); }
    if (a >= 1000) return v.toLocaleString('en-US');
    return +v.toFixed(2) + '';
  }
  const sup = n => String(n).split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹⁻'['0123456789-'.indexOf(c)]).join('');

  Object.assign(window, { el, sleep, sv, shell, logger, codePanel, btn, num, txt, lab, Stepper, PD, lineChart, fmtNum, sup, uid });
})();
