/* =========================================================
   Widgets: Chapter 1–2 (problem solving, analysis of algorithms)
   ========================================================= */
(function () {
  const fact = n => { let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
  const log10fact = n => { if (n <= 2000) { let s = 0; for (let i = 2; i <= n; i++) s += Math.log10(i); return s; } return n * Math.log10(n / Math.E) + 0.5 * Math.log10(2 * Math.PI * n); };

  /* ---------- Algorithm "machine" animation ---------- */
  W.machine = root => {
    const ins = (root.dataset.in || '5 9 1 3').split(' ');
    const outs = (root.dataset.out || '1 3 5 9').split(' ');
    const label = root.dataset.label || 'Algorithm';
    root.classList.add('fig');
    root.innerHTML = `<div class="machine">
      <div><div class="data in">${ins.map(x => `<span>${x}</span>`).join('')}</div><div class="cap">${root.dataset.inlabel || 'Input (ข้อมูลนำเข้า)'}</div></div>
      <div class="flow">➜</div>
      <div><div class="box"><span class="gear">⚙</span>${label}</div><div class="cap">ขั้นตอนวิธีแก้ปัญหา</div></div>
      <div class="flow">➜</div>
      <div><div class="data out">${outs.map(x => `<span>${x}</span>`).join('')}</div><div class="cap">${root.dataset.outlabel || 'Output (ผลลัพธ์)'}</div></div>
    </div>`;
    setInterval(() => { const o = root.querySelector('.data.out'); if (o) o.replaceWith(o.cloneNode(true)); }, 3600);
  };

  /* ---------- Growth-rate chart ---------- */
  const FUNCS = [
    { k: '1', name: 'O(1)', f: n => 1, color: '#64748b' },
    { k: 'log', name: 'O(log n)', f: n => Math.log2(n), color: '#0ea5e9' },
    { k: 'n', name: 'O(n)', f: n => n, color: '#10b981' },
    { k: 'nlog', name: 'O(n log n)', f: n => n * Math.log2(n), color: '#65a30d' },
    { k: 'n2', name: 'O(n²)', f: n => n * n, color: '#f59e0b' },
    { k: 'n3', name: 'O(n³)', f: n => n ** 3, color: '#f97316' },
    { k: '2n', name: 'O(2ⁿ)', f: n => 2 ** n, color: '#ef4444' },
    { k: 'fact', name: 'O(n!)', f: n => fact(Math.round(n)), color: '#a21caf' },
  ];
  W.growth = root => {
    const wb = shell(root, 'กราฟเปรียบเทียบอัตราการเติบโตของฟังก์ชัน', 'ติ๊กเลือกฟังก์ชัน · เลื่อนค่า n · ลองสลับแกน y เป็น log');
    const on = new Set(['1', 'log', 'n', 'nlog', 'n2', '2n']);
    const c1 = el('div', { class: 'ctrls' });
    FUNCS.forEach(f => {
      const c = el('input', { type: 'checkbox' }); c.checked = on.has(f.k);
      c.onchange = () => { c.checked ? on.add(f.k) : on.delete(f.k); draw(); };
      c1.append(el('label', { style: `color:${f.color};font-weight:700` }, c, f.name));
    });
    const nr = el('input', { type: 'range', min: 4, max: 60, value: 16 });
    const nl = el('b', {}, '16');
    const lg = el('input', { type: 'checkbox' });
    wb.append(c1, el('div', { class: 'ctrls' }, lab('n สูงสุด =', nr, nl), lab('', lg, 'แกน y แบบ log (เห็นทุกเส้นพร้อมกัน)')));
    const ch = lineChart(wb, { height: 340 });
    const info = el('div', { class: 'status' }); wb.append(info);
    function draw() {
      const N = +nr.value; nl.textContent = N;
      const fs = FUNCS.filter(f => on.has(f.k));
      const series = fs.map(f => {
        const pts = [], step = f.k === 'fact' ? 1 : N / 240;
        for (let x = 1; x <= N + 1e-9; x += step) pts.push([x, f.f(x)]);
        return { pts, color: f.color, label: f.name };
      });
      const log = lg.checked;
      const yMax = log ? Math.max(100, ...series.map(s => Math.max(...s.pts.map(p => p[1])))) * 3 : Math.max(10, N * N * 1.15);
      ch.draw(series, [1, N], log ? [1, yMax] : [0, yMax], { logY: log, xLabel: 'ขนาดข้อมูล n (input size)', yLabel: 'จำนวนขั้นตอนการทำงาน' });
      info.innerHTML = `ที่ n = <b>${N}</b> → ` + fs.map(f => `<span style="color:${f.color};font-weight:700">${f.name}</span> ≈ ${fmtNum(Math.round(f.f(N) * 10) / 10)}`).join(' · ') +
        (on.has('2n') && !log && N > 12 ? '<br><span class="small muted">เส้น 2ⁿ / n! พุ่งทะลุกรอบไปแล้ว — ลองติ๊ก “แกน y แบบ log”</span>' : '');
    }
    nr.oninput = draw; lg.onchange = draw; draw();
  };

  /* ---------- time table ---------- */
  function fmtTime(l) { // l = log10(seconds)
    const s = 10 ** l;
    if (l < -6) return [`${+(s * 1e9).toPrecision(3)} ns`, 'ok'];
    if (l < -3) return [`${+(s * 1e6).toPrecision(3)} µs`, 'ok'];
    if (l < 0) return [`${+(s * 1e3).toPrecision(3)} ms`, 'ok'];
    if (s < 60) return [`${+s.toPrecision(3)} วินาที`, 'mid'];
    if (s < 3600) return [`${+(s / 60).toPrecision(3)} นาที`, 'mid'];
    if (s < 86400) return [`${+(s / 3600).toPrecision(3)} ชั่วโมง`, 'mid'];
    if (s < 3.15e7) return [`${+(s / 86400).toPrecision(3)} วัน`, 'bad'];
    const ly = l - Math.log10(3.15e7);
    if (ly > Math.log10(1.38e10)) return [`~10${sup(Math.round(ly))} ปี 🌌 (นานกว่าอายุเอกภพ)`, 'bad'];
    return [`${fmtNum(+(10 ** ly).toPrecision(3))} ปี`, 'bad'];
  }
  W.timetable = root => {
    const wb = shell(root, 'ถ้าคอมพิวเตอร์ทำได้ 1,000 ล้านคำสั่งต่อวินาที (10⁹ ops/s) จะใช้เวลาเท่าไร?', 'คำนวณจากสูตรจริง');
    const ns = [10, 100, 1000, 1e4, 1e6];
    const F = [['O(log n)', n => Math.log10(Math.log2(n))], ['O(n)', n => Math.log10(n)], ['O(n log n)', n => Math.log10(n * Math.log2(n))],
      ['O(n²)', n => 2 * Math.log10(n)], ['O(n³)', n => 3 * Math.log10(n)], ['O(2ⁿ)', n => n * Math.log10(2)], ['O(n!)', n => log10fact(n)]];
    const col = { ok: 'var(--ok)', mid: 'var(--warn)', bad: 'var(--bad)' };
    let h = '<div class="tblwrap"><table class="tbl"><tr><th>Big-O</th>' + ns.map(n => `<th class="c">n = ${n.toLocaleString('en-US')}</th>`).join('') + '</tr>';
    F.forEach(([nm, f]) => {
      h += `<tr><th>${nm}</th>` + ns.map(n => { const [t, c] = fmtTime(f(n) - 9); return `<td class="c" style="color:${col[c]};font-weight:600">${t}</td>`; }).join('') + '</tr>';
    });
    wb.innerHTML = h + '</table></div><p class="small muted" style="margin:0">สีเขียว = เร็วมาก · ส้ม = รอได้ · แดง = ใช้งานจริงไม่ได้ — สังเกตว่าเมื่อ n ใหญ่ ความต่างของ “รูปแบบการเติบโต” สำคัญกว่าความเร็วเครื่องมาก</p>';
  };

  /* ---------- Big-O c, n0 visual proof ---------- */
  W.bigo = root => {
    const wb = shell(root, 'พิสูจน์ Big-O ด้วยภาพ: หาค่า c และ n₀', 'เลื่อน c แล้วดูว่าเส้น c·g(n) “คุม” f(n) ได้ตั้งแต่ n₀ เป็นต้นไปหรือไม่');
    const P = {
      A: { name: 'ตัวอย่าง 1: f(n) = 2n + 10 , g(n) = n', fs: '2n + 10', gs: 'n', f: n => 2 * n + 10, g: n => n, c: [1, 8, 0.5, 3], X: 30 },
      B: { name: 'ตัวอย่าง 2: f(n) = 7n − 2 , g(n) = n', fs: '7n − 2', gs: 'n', f: n => 7 * n - 2, g: n => n, c: [1, 10, 0.5, 7], X: 12 },
      C: { name: 'ตัวอย่าง 3: f(n) = 3n³ + 20n² + 5 , g(n) = n³', fs: '3n³ + 20n² + 5', gs: 'n³', f: n => 3 * n ** 3 + 20 * n * n + 5, g: n => n ** 3, c: [3, 10, 0.5, 4], X: 40 },
      D: { name: 'ตัวอย่างที่ไม่จริง: f(n) = n² , g(n) = n', fs: 'n²', gs: 'n', f: n => n * n, g: n => n, c: [1, 100, 1, 10], X: 120 },
    };
    const sel = el('select'); Object.entries(P).forEach(([k, p]) => sel.append(el('option', { value: k }, p.name)));
    const cr = el('input', { type: 'range' }); const cl = el('b');
    wb.append(el('div', { class: 'ctrls' }, sel), el('div', { class: 'ctrls' }, lab('c =', cr, cl)));
    const ch = lineChart(wb, { height: 320, margin: { r: 90 } });
    const st = el('div', { class: 'status' }); wb.append(st);
    function setP() { const p = P[sel.value]; [cr.min, cr.max, cr.step, cr.value] = p.c; draw(); }
    function draw() {
      const p = P[sel.value], c = +cr.value; cl.textContent = c;
      let n0 = null;
      if (p.f(1e6) <= c * p.g(1e6)) { n0 = 5000; for (let k = 5000; k >= 1; k--) { if (p.f(k) <= c * p.g(k)) n0 = k; else break; } }
      const pts = fn => { const a = []; for (let x = 1; x <= p.X; x += p.X / 300) a.push([x, fn(x)]); return a; };
      const yMax = Math.max(p.f(p.X), c * p.g(p.X)) * 1.08;
      ch.draw([{ pts: pts(p.f), color: '#ef4444', label: 'f(n)' }, { pts: pts(n => c * p.g(n)), color: '#2563eb', label: c + '·' + p.gs }], [1, p.X], [0, yMax], {
        xLabel: 'n', before: api => {
          if (n0 != null && n0 <= p.X) {
            api.svg.append(sv('rect', { x: api.X(n0), y: api.m.t, width: api.X(p.X) - api.X(n0), height: api.Ht - api.m.t - api.m.b, fill: 'var(--ok-soft)' }));
            api.svg.append(sv('line', { x1: api.X(n0), x2: api.X(n0), y1: api.m.t, y2: api.Ht - api.m.b, stroke: 'var(--ok)', 'stroke-dasharray': '5 4', 'stroke-width': 2 }));
            api.svg.append(sv('text', { x: api.X(n0) + 6, y: api.m.t + 16, fill: 'var(--ok)', 'font-size': 13, 'font-weight': 700 }, 'n₀ = ' + n0));
          }
        },
      });
      if (n0 != null) st.innerHTML = `✅ เลือก <b>c = ${c}</b> จะได้ <b>n₀ = ${n0}</b> : ${p.fs} ≤ ${c}·${p.gs} เป็นจริงทุก n ≥ ${n0} (พื้นที่สีเขียว) ⇒ f(n) เป็น <b>O(${p.gs})</b>` + (n0 > p.X ? ' (n₀ อยู่นอกกราฟ)' : '');
      else if (sel.value === 'D') st.innerHTML = `❌ ไม่ว่าเลือก c เท่าไร เมื่อ n > c = ${c} จะได้ n² > ${c}n เสมอ (เส้นแดงแซงเส้นน้ำเงินแล้วไม่กลับมาอีก) ⇒ n² <b>ไม่เป็น</b> O(n) เพราะ c ต้องเป็นค่าคงที่ ไม่ใช่โตตาม n`;
      else st.innerHTML = `❌ c = ${c} เล็กเกินไป เส้นน้ำเงินไม่มีวันอยู่เหนือเส้นแดงตลอดไป ลองเพิ่ม c ดู`;
    }
    sel.onchange = setP; cr.oninput = draw; setP();
  };

  /* ---------- counting primitive operations ---------- */
  W.countops = root => {
    const wb = shell(root, 'นับจำนวน primitive operations ทีละบรรทัด', 'กด “ก้าวถัดไป” แล้วดูตัวนับแต่ละบรรทัดเพิ่มขึ้น');
    const lines = ['sum = 0', 'i = 0', 'while i < n:', '    sum = sum + A[i]', '    i = i + 1', 'return sum'];
    const cost = [1, 1, 1, 3, 2, 1];
    const why = ['กำหนดค่า 1 ครั้ง', 'กำหนดค่า 1 ครั้ง', 'เปรียบเทียบ 1 ครั้ง', 'อ่าน A[i] + บวก + กำหนดค่า = 3', 'บวก + กำหนดค่า = 2', 'คืนค่า 1 ครั้ง'];
    const nSel = el('select'); for (let i = 1; i <= 10; i++) nSel.append(el('option', { value: i, selected: i === 5 }, 'n = ' + i));
    const bStep = btn('ก้าวถัดไป ▶', () => step(), 'p'), bAuto = btn('เล่นอัตโนมัติ', () => auto()), bReset = btn('เริ่มใหม่', () => reset());
    wb.append(el('div', { class: 'ctrls' }, nSel, bStep, bAuto, bReset));
    const grid = el('div', { class: 'wsplit' }); wb.append(grid);
    const cp = codePanel(lines); const left = el('div', {}, cp.pre); grid.append(left);
    const right = el('div'); grid.append(right);
    const arrBox = el('div', { class: 'cells pad' }); const vars = el('div', { class: 'stats' });
    left.append(el('div', { class: 'small muted' }, 'อาร์เรย์ A'), arrBox, vars);
    const tb = el('table', { class: 'tbl' }); right.append(tb);
    const st = el('div', { class: 'status' }); wb.append(st);
    let n, A, pc, cnt, i, sum, done, timer;
    function reset() {
      clearInterval(timer); timer = null; bAuto.textContent = 'เล่นอัตโนมัติ';
      n = +nSel.value; A = Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 9));
      pc = 0; cnt = [0, 0, 0, 0, 0, 0]; i = undefined; sum = undefined; done = false; bStep.disabled = false; render(-1);
      st.innerHTML = 'กด <b>ก้าวถัดไป</b> เพื่อรันทีละคำสั่ง';
    }
    function render(cur) {
      cp.hl(cur);
      arrBox.innerHTML = A.map((v, k) => `<div class="cell ${k === i && cur >= 2 && cur <= 4 ? 'hl' : ''}">${v}<span class="ix">${k}</span></div>`).join('');
      vars.innerHTML = `<div>n = <b>${n}</b></div><div>i = <b>${i ?? '–'}</b></div><div>sum = <b>${sum ?? '–'}</b></div>`;
      const tot = cnt.reduce((a, c, k) => a + c * cost[k], 0);
      tb.innerHTML = '<tr><th>บรรทัด</th><th class="c">ทำกี่ครั้ง</th><th class="c">ops/ครั้ง</th><th class="c">รวม</th></tr>' +
        lines.map((l, k) => `<tr style="${k === cur ? 'background:var(--hl)' : ''}"><td><span class="k">${l.trim()}</span><div class="small muted">${why[k]}</div></td><td class="c">${cnt[k]}</td><td class="c">${cost[k]}</td><td class="c"><b>${cnt[k] * cost[k]}</b></td></tr>`).join('') +
        `<tr><th colspan="3">รวมทั้งหมด T(${n})</th><th class="c" style="color:var(--acc)">${tot}</th></tr>`;
      return tot;
    }
    function step() {
      if (done) return;
      const cur = pc; cnt[cur]++;
      if (cur === 0) { sum = 0; pc = 1; st.innerHTML = 'กำหนด sum = 0'; }
      else if (cur === 1) { i = 0; pc = 2; st.innerHTML = 'กำหนด i = 0'; }
      else if (cur === 2) { if (i < n) { pc = 3; st.innerHTML = `ตรวจ ${i} < ${n} → <b>จริง</b> เข้าลูป`; } else { pc = 5; st.innerHTML = `ตรวจ ${i} < ${n} → <b>เท็จ</b> ออกจากลูป (สังเกต: บรรทัดนี้ถูกตรวจ n + 1 = ${n + 1} ครั้ง)`; } }
      else if (cur === 3) { sum += A[i]; pc = 4; st.innerHTML = `sum = sum + A[${i}] = ${sum}`; }
      else if (cur === 4) { i++; pc = 2; st.innerHTML = `i เพิ่มเป็น ${i}`; }
      else if (cur === 5) { done = true; bStep.disabled = true; clearInterval(timer); bAuto.textContent = 'เล่นอัตโนมัติ'; }
      const tot = render(cur);
      if (done) st.innerHTML = `🎉 จบ! นับได้ <b>${tot}</b> ops และสูตร <b>T(n) = 1 + 1 + (n+1) + 3n + 2n + 1 = 6n + 4</b> → 6(${n}) + 4 = <b>${6 * n + 4}</b> ✓ ตรงกัน`;
    }
    function auto() {
      if (timer) { clearInterval(timer); timer = null; bAuto.textContent = 'เล่นอัตโนมัติ'; return; }
      if (done) reset();
      bAuto.textContent = 'หยุด ⏸'; timer = setInterval(step, 600);
    }
    nSel.onchange = reset; reset();
  };

  /* ---------- halving loop ---------- */
  W.halving = root => {
    const wb = shell(root, 'ลูปที่ i ถูกหารครึ่งทุกรอบ', 'ทำไมจำนวนรอบถึงเป็น log₂ n + 1');
    const sel = el('select'); [8, 16, 32, 64, 100, 128, 1000, 1024].forEach(v => sel.append(el('option', { value: v, selected: v === 32 }, 'n = ' + v)));
    const go = btn('เล่น ▶', () => play(), 'p');
    wb.append(el('div', { class: 'ctrls' }, sel, go));
    const box = el('div', { style: 'display:grid;gap:5px' }); wb.append(box);
    const st = el('div', { class: 'status' }); wb.append(st);
    let token = 0;
    async function play() {
      const my = ++token; const n = +sel.value; box.innerHTML = ''; st.innerHTML = '';
      let i = n, k = 0;
      while (i > 0) {
        k++;
        const row = el('div', { style: 'display:grid;grid-template-columns:90px 1fr 80px;gap:8px;align-items:center;font-size:14px' },
          el('span', { class: 'muted' }, 'รอบที่ ' + k),
          el('div', { style: 'background:var(--surface2);border-radius:6px;height:20px;overflow:hidden' }, el('div', { class: 'popin', style: `height:100%;width:${Math.max(0.6, i / n * 100)}%;background:var(--acc);border-radius:6px` })),
          el('b', { style: 'font-family:var(--mono)' }, 'i = ' + i));
        box.append(row);
        await sleep(n > 200 ? 260 : 320); if (my !== token) return;
        i = Math.floor(i / 2);
      }
      st.innerHTML = `ลูปนอกทำ <b>${k}</b> รอบ = ⌊log₂ ${n}⌋ + 1 = ${Math.floor(Math.log2(n))} + 1 ✓ &nbsp;·&nbsp; ถ้าข้างในมีลูป <span class="k">for j in range(n)</span> อีก n รอบ → รวม ${k} × ${n} = <b>${k * n}</b> ครั้ง ≈ n log n ⇒ <b>O(n log n)</b>`;
    }
    sel.onchange = play; play();
  };

  /* ---------- prefix averages ---------- */
  W.prefix = root => {
    const wb = shell(root, 'Prefix Averages: เทียบวิธี O(n²) กับ O(n)', 'ดูว่าแต่ละวิธีต้อง “บวก” กี่ครั้ง');
    const inp = txt('10, 20, 30, 15, 25, 35, 5', 240);
    const b1 = btn('วิธีที่ 1: prefixAverages1 (O(n²))', () => run(1)), b2 = btn('วิธีที่ 2: prefixAverages2 (O(n))', () => run(2), 'p');
    wb.append(el('div', { class: 'ctrls' }, lab('X =', inp), b1, b2));
    const svg = sv('svg', { viewBox: '0 0 680 230', width: '100%', style: 'max-width:680px;display:block;margin:auto' }); wb.append(svg);
    const stats = el('div', { class: 'stats' }); wb.append(stats);
    const st = el('div', { class: 'status' }); wb.append(st);
    let token = 0;
    function parse() { return inp.value.split(/[,\s]+/).map(Number).filter(v => !isNaN(v)).slice(0, 10); }
    function drawBars(X, A, hl = [], cur = -1) {
      svg.innerHTML = '';
      const n = X.length, mx = Math.max(...X, 1), bw = 600 / n;
      svg.append(sv('line', { x1: 40, x2: 660, y1: 190, y2: 190, stroke: 'var(--ink2)' }));
      X.forEach((v, i) => {
        const x = 50 + i * bw, h = v / mx * 160;
        svg.append(sv('rect', { x, y: 190 - h, width: bw * 0.38, height: h, rx: 3, fill: hl.includes(i) ? '#f59e0b' : 'var(--line2)' }));
        svg.append(sv('text', { x: x + bw * 0.19, y: 186 - h, 'text-anchor': 'middle', 'font-size': 11, fill: 'var(--muted)' }, v));
        if (A[i] != null) {
          const ha = A[i] / mx * 160;
          svg.append(sv('rect', { x: x + bw * 0.42, y: 190 - ha, width: bw * 0.38, height: ha, rx: 3, fill: i === cur ? 'var(--ok)' : 'var(--acc)' }));
          svg.append(sv('text', { x: x + bw * 0.61, y: 186 - ha, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: 'var(--acc)' }, +A[i].toFixed(1)));
        }
        svg.append(sv('text', { x: x + bw * 0.4, y: 206, 'text-anchor': 'middle', 'font-size': 12, fill: 'var(--ink2)' }, i));
      });
      svg.append(sv('rect', { x: 470, y: 8, width: 12, height: 12, fill: 'var(--line2)' })); svg.append(sv('text', { x: 486, y: 18, 'font-size': 12, fill: 'var(--ink2)' }, 'X[i]'));
      svg.append(sv('rect', { x: 530, y: 8, width: 12, height: 12, fill: 'var(--acc)' })); svg.append(sv('text', { x: 546, y: 18, 'font-size': 12, fill: 'var(--ink2)' }, 'A[i] (ค่าเฉลี่ยสะสม)'));
    }
    async function run(mode) {
      const my = ++token; const X = parse(); const n = X.length; const A = []; let adds = 0;
      if (mode === 1) {
        for (let i = 0; i < n; i++) {
          let s = X[0]; const used = [0];
          drawBars(X, A, used, i); show(); await sleep(280); if (my !== token) return;
          for (let j = 1; j <= i; j++) { s += X[j]; adds++; used.push(j); drawBars(X, A, used, i); show(`i=${i}: บวก X[${j}]`); await sleep(200); if (my !== token) return; }
          A[i] = s / (i + 1); drawBars(X, A, used, i); show(`A[${i}] = ${s} / ${i + 1}`); await sleep(300); if (my !== token) return;
        }
      } else {
        let s = 0;
        for (let i = 0; i < n; i++) { s += X[i]; adds++; A[i] = s / (i + 1); drawBars(X, A, [i], i); show(`i=${i}: s = s + X[${i}] = ${s} → A[${i}] = ${+A[i].toFixed(2)}`); await sleep(420); if (my !== token) return; }
      }
      show(mode === 1 ? `จบ: วิธีที่ 1 บวกในลูปใน ${adds} ครั้ง = 0+1+…+(n−1) = n(n−1)/2 → <b>O(n²)</b> (ทำซ้ำของเดิมซ้ำแล้วซ้ำอีก)` : `จบ: วิธีที่ 2 บวกแค่ ${adds} ครั้ง = n → <b>O(n)</b> (จำผลรวมสะสม s ไว้ ไม่ต้องบวกใหม่)`);
      function show(msg) {
        stats.innerHTML = `<div>n = <b>${n}</b></div><div>จำนวนครั้งที่บวก = <b>${adds}</b></div><div>ถ้า n = 1,000: วิธี 1 ≈ <b>${(1000 * 999 / 2).toLocaleString()}</b> ครั้ง, วิธี 2 = <b>1,000</b> ครั้ง</div>`;
        if (msg) st.innerHTML = msg;
      }
    }
    drawBars(parse(), []);
    stats.innerHTML = '<div>กดปุ่มด้านบนเพื่อเริ่ม</div>';
  };

  /* ---------- staircase proof 1+2+..+n ---------- */
  W.staircase = root => {
    const wb = shell(root, 'พิสูจน์ด้วยภาพ: 1 + 2 + … + n = n(n+1)/2', 'บันได 2 ชุดประกบกันได้สี่เหลี่ยม n × (n+1)');
    const r = el('input', { type: 'range', min: 2, max: 12, value: 6 }); const rl = el('b', {}, '6');
    const tg = btn('ประกบบันไดชุดที่ 2', () => { both = !both; tg.textContent = both ? 'ซ่อนชุดที่ 2' : 'ประกบบันไดชุดที่ 2'; draw(); }, 'p');
    wb.append(el('div', { class: 'ctrls' }, lab('n =', r, rl), tg));
    const svg = sv('svg', { viewBox: '0 0 420 300', width: '100%', style: 'max-width:420px;display:block;margin:auto' }); wb.append(svg);
    const st = el('div', { class: 'status' }); wb.append(st);
    let both = false;
    function draw() {
      const n = +r.value; rl.textContent = n; svg.innerHTML = '';
      const s = Math.min(26, 260 / (n + 1)), ox = 30, oy = 20;
      for (let c = 0; c < n; c++) for (let k = 0; k <= c; k++) {
        const rr = sv('rect', { x: ox + c * s, y: oy + (n - k) * s, width: s - 2, height: s - 2, rx: 3, fill: 'var(--acc)', class: 'popin' });
        rr.style.animationDelay = (c * 0.04) + 's'; svg.append(rr);
      }
      if (both) for (let c = 0; c < n; c++) for (let k = 0; k < n - c; k++) {
        const rr = sv('rect', { x: ox + c * s, y: oy + k * s, width: s - 2, height: s - 2, rx: 3, fill: '#f59e0b', class: 'popin' });
        rr.style.animationDelay = (0.3 + c * 0.04) + 's'; svg.append(rr);
      }
      svg.append(sv('text', { x: ox + n * s / 2, y: oy + (n + 1) * s + 18, 'text-anchor': 'middle', 'font-size': 13, fill: 'var(--ink2)' }, `กว้าง n = ${n}`));
      svg.append(sv('text', { x: ox + n * s + 10, y: oy + (n + 1) * s / 2, 'font-size': 13, fill: 'var(--ink2)' }, `สูง n+1 = ${n + 1}`));
      st.innerHTML = both ? `บันได 2 ชุด = สี่เหลี่ยม ${n} × ${n + 1} = ${n * (n + 1)} ช่อง ⇒ บันได 1 ชุด = ${n * (n + 1)} / 2 = <b>${n * (n + 1) / 2}</b> ✓` : `บันไดสีน้ำเงินมี 1 + 2 + … + ${n} = <b>${n * (n + 1) / 2}</b> ช่อง — กดปุ่มเพื่อดูการพิสูจน์`;
    }
    r.oninput = draw; draw();
  };

  /* ---------- linear search best/avg/worst ---------- */
  W.lsearch = root => {
    const wb = shell(root, 'FindPos: Best / Worst case ของการค้นหาแบบเรียงลำดับ', 'ลองค้นหาค่าที่อยู่หน้าสุด / ท้ายสุด / ไม่มีในอาร์เรย์');
    const A = [12, 5, 8, 21, 3, 17, 9, 14];
    const x = num(21);
    const st = el('div', { class: 'status' });
    const cells = el('div', { class: 'cells pad' });
    const go = v => { if (v != null) x.value = v; run(); };
    wb.append(el('div', { class: 'ctrls' }, lab('ค้นหา x =', x), btn('ค้นหา', () => go(), 'p'), btn('Best case (x = 12)', () => go(12)), btn('Worst case (x = 14)', () => go(14)), btn('ไม่พบ (x = 99)', () => go(99))), cells, st);
    let token = 0;
    const draw = (cur, found) => { cells.innerHTML = A.map((v, i) => `<div class="cell ${i === cur ? (found ? 'ok' : 'hl') : ''}">${v}<span class="ix">${i}</span></div>`).join(''); };
    async function run() {
      const my = ++token; const t = +x.value; let comps = 0;
      for (let i = 0; i < A.length; i++) {
        comps++; draw(i, A[i] === t); st.innerHTML = `เปรียบเทียบ x == A[${i}] ? (${t} == ${A[i]}) — เปรียบเทียบไปแล้ว <b>${comps}</b> ครั้ง`;
        await sleep(450); if (my !== token) return;
        if (A[i] === t) { st.innerHTML = `✅ พบที่ index ${i} หลังเปรียบเทียบ <b>${comps}</b> ครั้ง ` + (comps === 1 ? '→ <b>Best case O(1)</b>' : comps === A.length ? '→ <b>Worst case O(n)</b>' : ''); return; }
      }
      draw(-1); st.innerHTML = `❌ ไม่พบ คืนค่า −1 หลังเปรียบเทียบครบ <b>${comps}</b> = n ครั้ง → <b>Worst case O(n)</b>`;
    }
    draw(-1); st.textContent = 'เลือกค่าที่จะค้นหา';
  };

  /* ---------- memory layout (stack / heap) ---------- */
  W.memory = root => {
    const wb = shell(root, 'จำลองหน่วยความจำของโปรแกรม: Stack vs Heap', 'เรียกฟังก์ชัน → malloc → return โดยไม่ free แล้วดูว่าเกิด memory leak อย่างไร');
    const call = btn('เรียกฟังก์ชัน f()', () => { frames.push({ name: 'f' + (frames.length), vars: ['x', 'y'], ptr: null }); draw('📥 เรียกฟังก์ชัน → สร้าง stack frame ใหม่สำหรับตัวแปร local'); }, 'p');
    const mal = btn('p = malloc(...)', () => { const f = frames[frames.length - 1]; if (!f) return draw('⚠ ต้องอยู่ในฟังก์ชันก่อน'); const b = { id: ++bid, leak: false, owner: f }; blocks.push(b); f.ptr = b; draw(`🧱 malloc จองพื้นที่ block #${b.id} บน heap และเก็บ address ไว้ในตัวแปร p (อยู่บน stack)`); });
    const fre = btn('free(p)', () => { const f = frames[frames.length - 1]; if (!f || !f.ptr) return draw('⚠ ไม่มี p ให้ free'); blocks = blocks.filter(b => b !== f.ptr); f.ptr = null; draw('🧹 free(p) คืนพื้นที่ heap แล้ว'); });
    const ret = btn('return', () => { const f = frames.pop(); if (!f) return draw('⚠ ไม่มีฟังก์ชันให้ return'); if (f.ptr) { f.ptr.leak = true; draw(`🚨 return แล้ว stack frame หายไปพร้อมตัวแปร p แต่ block #${f.ptr.id} บน heap ยังอยู่และไม่มีใครชี้ถึง → <b>memory leak</b>`); } else draw('📤 return → stack frame ถูกคืนอัตโนมัติ'); });
    const rs = btn('ล้าง', () => { frames = [{ name: 'main', vars: ['a'], ptr: null }]; blocks = []; draw('เริ่มใหม่'); });
    wb.append(el('div', { class: 'ctrls' }, call, mal, fre, ret, rs));
    const g = el('div', { class: 'wsplit' }); wb.append(g);
    const mem = el('div', { style: 'border:3px solid var(--ink2);border-radius:12px;display:flex;flex-direction:column;height:380px;overflow:hidden;font-size:14px;max-width:360px;width:100%;margin:auto' });
    const side = el('div'); g.append(mem, side);
    const st = el('div', { class: 'status' }); side.append(st);
    side.append(el('div', { class: 'small', html: '<p><b>Stack</b> — ตัวแปร local ของแต่ละฟังก์ชัน เกิด/หายอัตโนมัติเมื่อเรียก/return</p><p><b>Heap</b> — หน่วยความจำที่โปรแกรมเมอร์ขอเอง (malloc) ต้องคืนเอง (free)</p><p><b>Data</b> — ตัวแปร global &nbsp; <b>Text</b> — โค้ดคำสั่งที่กำลังรัน</p>' }));
    let frames = [{ name: 'main', vars: ['a'], ptr: null }], blocks = [], bid = 0;
    function draw(msg) {
      mem.innerHTML = '';
      const stack = el('div', { style: 'background:var(--acc-soft);padding:6px;display:flex;flex-direction:column;gap:4px' }, el('div', { class: 'small', style: 'font-weight:700;color:var(--acc-ink)' }, 'Stack ↓ (โตลงล่าง)'));
      frames.forEach((f, i) => stack.append(el('div', { class: 'popin', style: `border:2px solid var(--acc);border-radius:8px;padding:3px 8px;background:var(--surface);font-family:var(--mono);font-size:13px` }, `frame ${f.name}(): ${f.vars.join(', ')}` + (f.ptr ? `, p → #${f.ptr.id}` : ''))));
      const free = el('div', { style: 'flex:1;display:grid;place-items:center;color:var(--muted);font-size:12px;background:repeating-linear-gradient(45deg,transparent 0 8px,var(--surface2) 8px 16px)' }, 'พื้นที่ว่าง (free)');
      const heap = el('div', { style: 'background:var(--ok-soft);padding:6px;display:flex;flex-direction:column-reverse;gap:4px' }, el('div', { class: 'small', style: 'font-weight:700;color:var(--ok)' }, 'Heap ↑ (โตขึ้นบน)'));
      blocks.forEach(b => heap.append(el('div', { class: 'popin', style: `border:2px solid ${b.leak ? 'var(--bad)' : 'var(--ok)'};border-radius:8px;padding:3px 8px;background:${b.leak ? 'var(--bad-soft)' : 'var(--surface)'};font-family:var(--mono);font-size:13px` }, `block #${b.id}` + (b.leak ? ' ⚠ leaked' : ''))));
      const data = el('div', { style: 'background:var(--warn-soft);padding:6px 8px;font-weight:700;color:var(--warn)' }, 'Data (global variables)');
      const text = el('div', { style: 'background:var(--surface2);padding:6px 8px;font-weight:700;color:var(--ink2)' }, 'Text (โค้ดโปรแกรม)');
      mem.append(stack, free, heap, data, text);
      if (msg) st.innerHTML = msg;
    }
    draw('ลองกด: <b>เรียกฟังก์ชัน</b> → <b>malloc</b> → <b>return</b> (โดยไม่ free)');
  };

  /* ---------- drop lower-order terms / constants, step by step ---------- */
  W.dropterms = root => {
    const wb = shell(root, 'Drop lower order terms & constant multipliers', 'ทำทีละขั้น แล้วเลื่อนค่า n ดูว่าพจน์ไหน “ครองเกม” เมื่อ n ใหญ่ขึ้น');
    const P = [
      { s: '3n² + 7n − 2', t: [[3, 2], [7, 1], [-2, 0]] },
      { s: '6n + 4', t: [[6, 1], [4, 0]] },
      { s: '2n² + 3n + 1', t: [[2, 2], [3, 1], [1, 0]] },
      { s: '2n³ + 10⁵n² + 10⁸n', t: [[2, 3], [1e5, 2], [1e8, 1]] },
    ];
    const sel = el('select'); P.forEach((p, i) => sel.append(el('option', { value: i }, 'T(n) = ' + p.s)));
    let stage = 0;
    const bNext = btn('ขั้นถัดไป ▶', () => { if (stage < 3) stage++; draw(); }, 'p');
    const bReset = btn('เริ่มใหม่', () => { stage = 0; draw(); });
    const nr = el('input', { type: 'range', min: 0, max: 9, value: 1 }); const nl = el('b');
    wb.append(el('div', { class: 'ctrls' }, sel, bNext, bReset), el('div', { class: 'ctrls' }, lab('n =', nr, nl)));
    const expr = el('div', { class: 'eq', style: 'font-size:1.35em' });
    const bars = el('div', { style: 'display:grid;gap:8px;margin-top:6px' });
    const st = el('div', { class: 'status' });
    wb.append(expr, el('div', { class: 'small muted' }, 'แถบด้านล่าง = สัดส่วนของแต่ละพจน์ในค่า T(n) ที่ n ปัจจุบัน'), bars, st);
    const coefStr = c => { const a = Math.abs(c); return a >= 1e4 ? '10' + sup(Math.round(Math.log10(a))) : String(a); };
    const nPow = p => p === 0 ? '' : p === 1 ? 'n' : 'n' + sup(p);
    const termStr = ([c, p]) => p === 0 ? coefStr(c) : (Math.abs(c) === 1 ? '' : coefStr(c)) + nPow(p);
    function draw() {
      const p = P[sel.value]; const n = 10 ** +nr.value; nl.textContent = fmtNum(n);
      const lead = p.t.reduce((a, b) => (b[1] > a[1] ? b : a));
      let html = 'T(n) = ' + p.t.map((t, k) => {
        const sign = k === 0 ? (t[0] < 0 ? '− ' : '') : (t[0] < 0 ? ' − ' : ' + ');
        if (t === lead && stage >= 2) return sign + `<span class="drop">${Math.abs(t[0]) === 1 ? '' : coefStr(t[0])}</span><span class="hit">${nPow(t[1])}</span>`;
        const cls = stage >= 1 ? (t === lead ? 'hit' : 'drop') : '';
        return `<span class="${cls}">${sign}${termStr(t)}</span>`;
      }).join('');
      if (stage >= 3) html += ` &nbsp;=&nbsp; <b class="hit">O(${nPow(lead[1]) || '1'})</b>`;
      expr.innerHTML = html;
      const vals = p.t.map(([c, pw]) => Math.abs(c * n ** pw)); const tot = vals.reduce((a, b) => a + b, 0);
      bars.innerHTML = '';
      p.t.forEach((t, k) => {
        const pct = vals[k] / tot * 100;
        bars.append(el('div', { style: 'display:grid;grid-template-columns:110px minmax(0,1fr) 72px;gap:8px;align-items:center;font-size:14px' },
          el('span', { style: 'font-family:var(--mono)' }, termStr(t)),
          el('div', { style: 'background:var(--surface2);border-radius:6px;height:18px;overflow:hidden' },
            el('div', { style: `height:100%;width:${Math.max(0.5, pct)}%;background:${t === lead ? 'var(--acc)' : 'var(--line2)'};border-radius:6px;transition:width .4s` })),
          el('b', {}, pct < 0.01 ? '<0.01%' : pct.toFixed(pct < 1 ? 2 : 1) + '%')));
      });
      const msgs = [
        'นี่คือ T(n) ที่ได้จากการนับ primitive operations — กด <b>ขั้นถัดไป</b>',
        'ขั้นที่ 1 <b>Drop lower order terms</b>: ตัดพจน์ที่โตช้ากว่าทิ้ง เหลือแค่พจน์ที่มีกำลังของ n สูงสุด',
        'ขั้นที่ 2 <b>Drop constant multipliers</b>: ตัดตัวเลขที่คูณอยู่หน้าพจน์ทิ้ง',
        `ขั้นที่ 3 เขียนในรูป Big-O ได้ <b>O(${nPow(lead[1]) || '1'})</b>`,
      ];
      const lp = vals[p.t.indexOf(lead)] / tot * 100;
      st.innerHTML = msgs[stage] + `<br><span class="small">ที่ n = ${fmtNum(n)} พจน์นำ <b>${termStr(lead)}</b> คิดเป็น <b>${lp.toFixed(lp > 99.99 ? 4 : 2)}%</b> ของ T(n)` +
        (lp < 50 ? ' — ตอนนี้ n ยังเล็ก พจน์อื่นยังใหญ่กว่า ลองเลื่อน n ให้มากขึ้น' : ' — ยิ่ง n โต ยิ่งเข้าใกล้ 100%') + '</span>';
      bNext.disabled = stage >= 3;
    }
    sel.onchange = () => { stage = 0; draw(); }; nr.oninput = draw; draw();
  };

  /* ---------- loop lab: count how many times the starred line runs ---------- */
  W.loops = root => {
    const wb = shell(root, 'ห้องทดลองลูป: นับจริง เทียบกับสูตร', 'เลือกรูปแบบลูปจากสไลด์ เลือก n แล้วกดรัน ตัวนับจะนับว่าบรรทัดที่มี ★ ทำงานกี่ครั้ง');
    const L2 = n => (n > 0 ? Math.floor(Math.log2(n)) + 1 : 0);
    const P = {
      single: { name: 'Loop ชั้นเดียว (สไลด์ 19)', code: ['for i in range(n):', '    x = y + z        # ★'], star: [1], f: n => n, fs: 'n', big: 'O(n)',
        *g(n) { for (let i = 0; i < n; i++) { yield [0, `i = ${i}`]; yield [1, `i = ${i}`]; } } },
      nested: { name: 'Nested loop (สไลด์ 20)', code: ['for i in range(n):', '    for k in range(n):', '        x = y + z    # ★'], star: [2], f: n => n * n, fs: 'n × n = n²', big: 'O(n²)',
        *g(n) { for (let i = 0; i < n; i++) { yield [0, `i = ${i}`]; for (let k = 0; k < n; k++) { yield [1, `i = ${i}, k = ${k}`]; yield [2, `i = ${i}, k = ${k}`]; } } } },
      seq: { name: 'Sequential: ลูป แล้วตามด้วย nested loop (สไลด์ 21)', code: ['for i in range(n):', '    x = y + z        # ★', 'for i in range(n):', '    for k in range(n):', '        z = z + x    # ★'], star: [1, 4], f: n => n + n * n, fs: 'n + n²', big: 'O(n²)',
        *g(n) { for (let i = 0; i < n; i++) { yield [0, `i = ${i}`]; yield [1, `i = ${i}`]; } for (let i = 0; i < n; i++) { yield [2, `i = ${i}`]; for (let k = 0; k < n; k++) { yield [3, `i = ${i}, k = ${k}`]; yield [4, `i = ${i}, k = ${k}`]; } } } },
      tri: { name: 'ลูปในวิ่งถึง i (Function2, สไลด์ 23)', code: ['for i in range(n):', '    for j in range(1, i + 1):', '        s += X[j]    # ★'], star: [2], f: n => n * (n - 1) / 2, fs: '0 + 1 + … + (n−1) = n(n−1)/2', big: 'O(n²)',
        *g(n) { for (let i = 0; i < n; i++) { yield [0, `i = ${i}`]; for (let j = 1; j <= i; j++) { yield [1, `i = ${i}, j = ${j}`]; yield [2, `i = ${i}, j = ${j}`]; } } } },
      tri2: { name: 'ลูปในเริ่มที่ i (Function3, สไลด์ 24)', code: ['for i in range(1, n + 1):', '    for j in range(i, n + 1):', '        sum += A[j]  # ★'], star: [2], f: n => n * (n + 1) / 2, fs: 'n + (n−1) + … + 1 = n(n+1)/2', big: 'O(n²)',
        *g(n) { for (let i = 1; i <= n; i++) { yield [0, `i = ${i}`]; for (let j = i; j <= n; j++) { yield [1, `i = ${i}, j = ${j}`]; yield [2, `i = ${i}, j = ${j}`]; } } } },
      half: { name: 'หารครึ่งทุกรอบ (สไลด์ 25)', code: ['i = n', 'while i > 0:', '    i = i // 2       # ★'], star: [2], f: L2, fs: '⌊log₂ n⌋ + 1', big: 'O(log n)',
        *g(n) { let i = n; yield [0, `i = ${i}`]; while (i > 0) { yield [1, `i = ${i}`]; i = Math.floor(i / 2); yield [2, `i = ${i}`]; } yield [1, `i = ${i}`]; } },
      halfn: { name: 'หารครึ่ง × ลูป n (Function4, สไลด์ 25)', code: ['i = n', 'while i > 0:', '    for j in range(n):', '        total += 1   # ★', '    i = i // 2'], star: [3], f: n => n * L2(n), fs: 'n × (⌊log₂ n⌋ + 1)', big: 'O(n log n)',
        *g(n) { let i = n; yield [0, `i = ${i}`]; while (i > 0) { yield [1, `i = ${i}`]; for (let j = 0; j < n; j++) { yield [2, `i = ${i}, j = ${j}`]; yield [3, `i = ${i}, j = ${j}`]; } i = Math.floor(i / 2); yield [4, `i = ${i}`]; } yield [1, `i = ${i}`]; } },
    };
    const sel = el('select'); Object.entries(P).forEach(([k, p]) => sel.append(el('option', { value: k }, p.name)));
    if (root.dataset.pattern && P[root.dataset.pattern]) sel.value = root.dataset.pattern;
    const nIn = num(+(root.dataset.n || 5), 90); nIn.min = 1; nIn.max = 100000;
    const bPlay = btn('▶ รันแบบเคลื่อนไหว', () => play(), 'p'), bFast = btn('⚡ นับทันที', () => fast());
    wb.append(el('div', { class: 'ctrls' }, sel), el('div', { class: 'ctrls' }, lab('n =', nIn), bPlay, bFast));
    const grid = el('div', { class: 'wsplit' }); wb.append(grid);
    const cp = codePanel(P[sel.value].code, 'py');
    const state = el('div', { class: 'stats' }); const tb = el('table', { class: 'tbl' });
    grid.append(el('div', {}, cp.pre, state), el('div', {}, el('div', { class: 'small muted' }, 'เมื่อ n เพิ่มขึ้น 10 เท่าในแต่ละแถว จำนวนครั้งเพิ่มขึ้นกี่เท่า?'), tb));
    const st = el('div', { class: 'status' }); wb.append(st);
    let token = 0;
    const clampN = () => { let n = Math.round(+nIn.value || 1); n = Math.max(1, Math.min(100000, n)); nIn.value = n; return n; };
    function showState(c, s) {
      const p = P[sel.value], n = clampN();
      state.innerHTML = `<div>n = <b>${n}</b></div><div>ตัวแปร: <b>${s}</b></div><div>★ ทำงานแล้ว <b>${fmtNum(c)}</b> ครั้ง</div><div>สูตรทำนาย <b>${fmtNum(p.f(n))}</b></div>`;
    }
    function table() {
      const p = P[sel.value]; const ns = [10, 100, 1000, 10000];
      tb.innerHTML = '<tr><th>n</th><th class="c">★ ทำงาน (ครั้ง)</th><th class="c">เพิ่มขึ้น</th></tr>' + ns.map((n, k) => {
        const v = p.f(n), pv = k ? p.f(ns[k - 1]) : null;
        return `<tr><td>${fmtNum(n)}</td><td class="c">${fmtNum(v)}</td><td class="c">${pv ? '×' + (Math.round(v / pv * 10) / 10) : '–'}</td></tr>`;
      }).join('') + `<tr><th colspan="3">สรุป: ${p.fs} ⇒ <span style="color:var(--acc)">${p.big}</span></th></tr>`;
    }
    function setup() { token++; const p = P[sel.value]; cp.set(p.code); cp.hl(-1); showState(0, '–'); table(); st.innerHTML = 'กด <b>▶ รันแบบเคลื่อนไหว</b> (เหมาะกับ n เล็กๆ) หรือ <b>⚡ นับทันที</b> (ใช้ n ใหญ่ได้)'; }
    function done(c, n, viaFormula) {
      const p = P[sel.value], f = p.f(n);
      st.innerHTML = (viaFormula ? `n ใหญ่มาก จึงใช้สูตรแทนการวนจริง: ` : `${c === f ? '✅' : '⚠️'} นับได้จริง <b>${fmtNum(c)}</b> ครั้ง · `) + `สูตร ${p.fs} = <b>${fmtNum(f)}</b>${!viaFormula && c === f ? ' ตรงกัน' : ''} ⇒ <b>${p.big}</b>`;
    }
    async function play() {
      const my = ++token; const p = P[sel.value]; const n = clampN();
      if (p.f(n) > 150) { st.innerHTML = `n = ${n} ทำให้บรรทัด ★ ต้องทำ ${fmtNum(p.f(n))} ครั้ง ซึ่งนานเกินไปสำหรับการเล่นทีละขั้น ลองลด n (แนะนำ 4–8) หรือกด <b>⚡ นับทันที</b>`; return; }
      cp.set(p.code); let c = 0; const star = new Set(p.star);
      const delay = p.f(n) > 40 ? 110 : 280;
      for (const [ln, s] of p.g(n)) {
        if (star.has(ln)) c++;
        cp.hl(ln); showState(c, s);
        await sleep(delay); if (my !== token) return;
      }
      cp.hl(-1); done(c, n, false);
    }
    function fast() {
      token++; const p = P[sel.value], n = clampN(); const star = new Set(p.star);
      if (p.f(n) > 2e6) { showState(p.f(n), 'จบลูป'); done(p.f(n), n, true); return; }
      let c = 0; for (const [ln] of p.g(n)) if (star.has(ln)) c++;
      cp.hl(-1); showState(c, 'จบลูป'); done(c, n, false);
    }
    sel.onchange = setup; nIn.onchange = () => { token++; showState(0, '–'); }; setup();
  };
})();
