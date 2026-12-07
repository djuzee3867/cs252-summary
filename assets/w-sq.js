/* =========================================================
   Widgets: Chapter 1/4/5 (stack & queue)
   ========================================================= */
(function () {
  const pv = s => (isNaN(+s) || s === '' ? s : +s);

  /* ---------- Stack (array or linked) ---------- */
  W.stack = root => {
    const mode = root.dataset.mode || 'array';
    let MAX = +(root.dataset.max || 5);
    const wb = shell(root, mode === 'array' ? 'จำลอง Stack แบบ Array (ตัวแปร t เก็บ index ของตัวบนสุด)' : 'จำลอง Stack แบบ Pointer-based (topPtr ชี้โหนดบนสุด)',
      'push / pop / top ทำที่ “ด้านบน” เท่านั้น จึงเป็น O(1) ทุกคำสั่ง');
    const v = txt('10', 60);
    const bPush = btn('push(item)', () => push(), 'p'), bPop = btn('pop()', () => pop()), bTop = btn(mode === 'array' ? 'top()' : 'getTop()', () => top()),
      bSize = btn('size()', () => { log.add(`size() → ${S.length}`, 'o'); st.innerHTML = `size() = <b>${S.length}</b>` + (mode === 'array' ? ` (= t + 1 = ${t()} + 1)` : ''); }),
      bEmp = btn('isEmpty()', () => { log.add(`isEmpty() → ${S.length === 0 ? 'True' : 'False'}`, 'o'); st.innerHTML = `isEmpty() = <b>${S.length === 0}</b>` + (mode === 'array' ? ` (เช็ค t == −1 → t = ${t()})` : ' (เช็ค topPtr == None)'); }),
      bRs = btn('ล้าง', () => { S = []; log.clear(); v.value = 10; render(); st.textContent = 'stack ว่าง'; });
    wb.append(el('div', { class: 'ctrls' }, lab('item', v), bPush, bPop, bTop, bSize, bEmp, bRs));
    const g = el('div', { class: 'wsplit' }); wb.append(g);
    const towerBox = el('div', { style: 'text-align:center' }); const tw = el('div', { class: 'tower' }); towerBox.append(tw, el('div', { class: 'small muted', style: 'margin-top:6px' }, 'ภาพจำ: กองจาน — หยิบ/วางได้แค่ใบบนสุด'));
    const right = el('div'); g.append(towerBox, right);
    const view = el('div', { class: 'stage', style: 'padding:30px 14px 30px;min-height:auto' }); right.append(view);
    const st = el('div', { class: 'status' }); right.append(st);
    const log = logger(right);
    let S = [];
    const t = () => S.length - 1;
    function render(out) {
      tw.innerHTML = '';
      S.forEach((x, i) => tw.append(el('div', { class: 'it' + (i === S.length - 1 ? ' top' : '') }, x)));
      if (out != null) { const o = el('div', { class: 'it out', style: 'position:absolute;width:110px;top:-10px;left:20px' }, out); tw.append(o); setTimeout(() => o.remove(), 400); }
      if (mode === 'array') {
        view.innerHTML = `<div class="small muted" style="margin:-20px 0 22px">อาร์เรย์ S ขนาด MAX = ${MAX} &nbsp;·&nbsp; t = <b>${t()}</b>${t() < 0 ? ' (ว่าง)' : ''}</div>` +
          '<div class="cells">' + Array.from({ length: MAX }, (_, i) => `<div class="cell ${i < S.length ? '' : 'empty'} ${i === t() ? 'acc' : ''}">${i < S.length ? S[i] : ''}<span class="ix">${i}</span>${i === t() ? '<span class="tag">t</span>' : ''}</div>`).join('') + '</div>';
      } else {
        const ll = el('div', { class: 'll' }, el('span', { class: 'lbl' }, 'topPtr'));
        if (!S.length) ll.append(el('span', { class: 'null' }, '→ None (ว่าง)'));
        [...S].reverse().forEach((x, i) => { ll.append(el('div', { class: 'arrow' })); ll.append(el('div', { class: 'node' + (i === 0 ? ' new popin' : '') }, el('span', {}, x), el('span', {}, i === S.length - 1 ? '∅' : '•'))); });
        view.innerHTML = '<div class="small muted" style="margin:-20px 0 10px">โหนดบนสุดอยู่ซ้ายสุด (หัวลิสต์) · ไม่มีขนาดจำกัด</div>'; view.append(ll);
      }
      bPop.disabled = false;
    }
    function push() {
      const x = pv(v.value.trim() || '?');
      if (mode === 'array' && S.length === MAX) { st.innerHTML = `❌ <b>FullStackException</b>: t = MAX − 1 = ${MAX - 1} แล้ว ใส่เพิ่มไม่ได้ (ข้อจำกัดของ array แบบขนาดคงที่ → ดู Growable stack สไลด์ 21)`; log.add(`push(${x}) → Stack is full`, 'e'); return; }
      S.push(x); render();
      st.innerHTML = mode === 'array' ? `push(${x}): t = t + 1 = ${t()} แล้ว S[${t()}] = ${x}` : `push(${x}): สร้างโหนดใหม่ → newPtr.next = topPtr → topPtr = newPtr`;
      log.add(`push(${x})`); if (!isNaN(+v.value)) v.value = +v.value + 10;
    }
    function pop() {
      if (!S.length) { st.innerHTML = '❌ <b>EmptyStackException</b>: stack ว่าง pop ไม่ได้'; log.add('pop() → stack empty', 'e'); return; }
      const x = S.pop(); render(x);
      st.innerHTML = mode === 'array' ? `pop(): คืนค่า S[${t() + 1}] = <b>${x}</b> แล้ว t = t − 1 = ${t()}` : `pop(): tempPtr = topPtr → topPtr = tempPtr.next → คืน <b>${x}</b>`;
      log.add(`pop() → ${x}`, 'o');
    }
    function top() {
      if (!S.length) { st.innerHTML = '❌ stack ว่าง → None'; log.add('top() → None', 'e'); return; }
      st.innerHTML = `top() = <b>${S[t()]}</b> (ดูเฉยๆ ไม่เอาออก)`; log.add(`top() → ${S[t()]}`, 'o');
    }
    render(); st.textContent = 'ลอง push หลายๆ ครั้ง แล้ว pop ดูลำดับที่ออกมา (LIFO: เข้าทีหลัง ออกก่อน)';
  };

  /* ---------- Computing spans with a stack ---------- */
  W.spans = root => {
    const wb = shell(root, 'Computing Spans ด้วย Stack (spans2) — O(n)', 'stack เก็บ index ของแท่งที่ “ยังมองเห็นได้” เมื่อมองย้อนกลับไปทางซ้าย');
    const inp = txt(root.dataset.x || '6, 3, 4, 1, 2, 3, 5, 4', 200);
    const bS = btn('ก้าวถัดไป ▶', () => adv(), 'p'), bA = btn('เล่นอัตโนมัติ', () => auto()), bR = btn('เริ่มใหม่', () => reset());
    wb.append(el('div', { class: 'ctrls' }, lab('X =', inp), bS, bA, bR));
    const g = el('div', { class: 'wsplit' }); wb.append(g);
    const left = el('div'); const right = el('div'); g.append(left, right);
    const svg = sv('svg', { viewBox: '0 0 440 250', width: '100%' }); left.append(svg);
    const srow = el('div', { class: 'cells pad', style: 'padding-top:26px' }); left.append(el('div', { class: 'small muted' }, 'ผลลัพธ์ S[i]'), srow);
    const cp = codePanel(['Algorithm spans2(X, n)', '  S ← new array of n integers ; A ← new empty stack', '  for i ← 0 to n − 1 do', '    while (not A.isEmpty() and X[A.top()] ≤ X[i]) do', '      j ← A.pop()', '    if A.isEmpty() then', '      S[i] ← i + 1', '    else', '      S[i] ← i − A.top()', '    A.push(i)', '  return S'], 'pseudo');
    right.append(cp.pre);
    const stackBox = el('div', { style: 'display:flex;gap:12px;align-items:flex-end;margin-top:8px' }); right.append(stackBox);
    const st = el('div', { class: 'status' }); wb.append(st);
    let X, it, state, timer, pushes, pops;
    function* gen() {
      const n = X.length, S = Array(n).fill(null), A = [];
      yield { line: 1, S: [...S], A: [...A], msg: 'สร้างอาร์เรย์ S และ stack A ว่าง' };
      for (let i = 0; i < n; i++) {
        yield { line: 2, i, S: [...S], A: [...A], msg: `i = ${i} → พิจารณาแท่ง X[${i}] = ${X[i]}` };
        while (A.length && X[A[A.length - 1]] <= X[i]) {
          const j = A[A.length - 1];
          yield { line: 3, i, S: [...S], A: [...A], cmp: j, msg: `X[A.top()] = X[${j}] = ${X[j]} ≤ ${X[i]} → แท่ง ${j} เตี้ยกว่า จะถูก pop` };
          A.pop(); pops++;
          yield { line: 4, i, S: [...S], A: [...A], popped: j, msg: `pop ${j} ออก — แท่งนี้ถูกแท่ง ${i} บังแล้ว ไม่ต้องดูอีกในอนาคต` };
        }
        if (A.length) yield { line: 3, i, S: [...S], A: [...A], cmp: A[A.length - 1], msg: `X[${A[A.length - 1]}] = ${X[A[A.length - 1]]} > ${X[i]} → หยุด while (เจอแท่งที่สูงกว่า)` };
        else yield { line: 3, i, S: [...S], A: [...A], msg: 'stack ว่าง → หยุด while' };
        if (!A.length) { S[i] = i + 1; yield { line: 6, i, S: [...S], A: [...A], msg: `ไม่มีแท่งไหนสูงกว่าเลย → S[${i}] = i + 1 = <b>${i + 1}</b>` }; }
        else { S[i] = i - A[A.length - 1]; yield { line: 8, i, S: [...S], A: [...A], block: A[A.length - 1], msg: `S[${i}] = i − A.top() = ${i} − ${A[A.length - 1]} = <b>${S[i]}</b>` }; }
        A.push(i); pushes++;
        yield { line: 9, i, S: [...S], A: [...A], msg: `push(${i}) เก็บ index ${i} ไว้ใน stack` };
      }
      yield { line: 10, S: [...S], A: [...A], done: true, msg: `🎉 เสร็จ! S = [${S.join(', ')}] — push ${pushes} ครั้ง, pop ${pops} ครั้ง (แต่ละ index เข้า/ออก stack ไม่เกินอย่างละ 1 ครั้ง ⇒ รวม O(n))` };
    }
    function draw(s) {
      svg.innerHTML = '';
      const n = X.length, mx = Math.max(...X, 1), bw = 400 / n;
      svg.append(sv('line', { x1: 20, x2: 430, y1: 215, y2: 215, stroke: 'var(--ink2)' }));
      X.forEach((v, k) => {
        const h = v / mx * 180, x = 26 + k * bw;
        let fill = 'var(--line2)';
        if (s.A && s.A.includes(k)) fill = 'color-mix(in srgb,var(--acc) 45%,transparent)';
        if (k === s.cmp) fill = '#f59e0b';
        if (k === s.popped) fill = 'var(--bad)';
        if (k === s.i) fill = 'var(--acc)';
        svg.append(sv('rect', { x, y: 215 - h, width: bw * 0.7, height: h, rx: 3, fill }));
        svg.append(sv('text', { x: x + bw * 0.35, y: 230, 'text-anchor': 'middle', 'font-size': 11, fill: 'var(--muted)' }, k));
        svg.append(sv('text', { x: x + bw * 0.35, y: 211 - h, 'text-anchor': 'middle', 'font-size': 11, fill: 'var(--ink2)', 'font-weight': 700 }, v));
      });
      if (s.S && s.i != null && s.S[s.i] != null) {
        const i = s.i, from = i - s.S[i] + 1, y = 215 - X[i] / mx * 180 - 22;
        svg.append(sv('line', { x1: 26 + i * bw + bw * 0.35, x2: 26 + from * bw, y1: y, y2: y, stroke: 'var(--ok)', 'stroke-width': 3, 'marker-end': '' }));
        svg.append(sv('text', { x: 26 + from * bw, y: y - 5, fill: 'var(--ok)', 'font-size': 12, 'font-weight': 700 }, `span = ${s.S[i]}`));
      }
      srow.innerHTML = X.map((_, k) => `<div class="cell ${k === s.i && s.S[k] != null ? 'ok' : ''}">${s.S[k] ?? ''}<span class="ix">${k}</span></div>`).join('');
      stackBox.innerHTML = '';
      const tower = el('div', { class: 'tower', style: 'min-height:120px;width:110px;margin:0' });
      (s.A || []).forEach((k, idx) => tower.append(el('div', { class: 'it' + (idx === s.A.length - 1 ? ' top' : ''), style: 'animation:none' }, `${k} (X=${X[k]})`)));
      stackBox.append(el('div', { style: 'text-align:center' }, tower, el('div', { class: 'small muted' }, 'stack A (เก็บ index)')),
        el('div', { class: 'stats', style: 'flex-direction:column' }, el('div', {}, 'push: ', el('b', {}, pushes)), el('div', {}, 'pop: ', el('b', {}, pops))));
      cp.hl(s.line); st.innerHTML = s.msg;
    }
    function reset() {
      clearInterval(timer); timer = null; bA.textContent = 'เล่นอัตโนมัติ';
      X = inp.value.split(/[,\s]+/).map(Number).filter(v => !isNaN(v) && v >= 0).slice(0, 12); if (!X.length) X = [6, 3, 4, 5, 2];
      pushes = 0; pops = 0; it = gen(); state = it.next().value; draw(state); bS.disabled = false;
    }
    function adv() { const r = it.next(); if (r.done) return; state = r.value; draw(state); if (state.done) { bS.disabled = true; clearInterval(timer); timer = null; bA.textContent = 'เล่นอัตโนมัติ'; } }
    function auto() { if (timer) { clearInterval(timer); timer = null; bA.textContent = 'เล่นอัตโนมัติ'; return; } if (state && state.done) reset(); bA.textContent = 'หยุด ⏸'; timer = setInterval(adv, 900); }
    inp.onchange = reset; reset();
  };

  /* ---------- Bracket matching with a stack ---------- */
  W.brackets = root => {
    const wb = shell(root, 'ตรวจวงเล็บด้วย Stack (Bracket matching)', 'เจอวงเล็บเปิด → push · เจอวงเล็บปิด → pop แล้วเทียบว่าเป็นคู่กันไหม');
    const PAIR = { ')': '(', ']': '[', '}': '{' };
    const inp = txt(root.dataset.s || '{[(a+b)*c]-d}', 200);
    const bS = btn('ก้าวถัดไป ▶', () => adv(), 'p'), bA = btn('เล่นอัตโนมัติ', () => auto()), bR = btn('เริ่มใหม่', () => reset());
    wb.append(el('div', { class: 'ctrls' }, lab('นิพจน์', inp), bS, bA, bR));
    wb.append(el('div', { class: 'ctrls' }, el('span', { class: 'small muted' }, 'ลองตัวอย่าง:'),
      ...['{[()]}', '(a+b)*[c-d]', '(]', '((a+b)', 'a+b)'].map(p => btn(p, () => { inp.value = p; reset(); }))));
    const g = el('div', { class: 'wsplit' }); wb.append(g);
    const left = el('div'), right = el('div', { style: 'text-align:center' }); g.append(left, right);
    const row = el('div', { class: 'cells pad', style: 'flex-wrap:wrap;padding-top:22px;row-gap:28px' }); left.append(row);
    const cp = codePanel(['def balanced(s):', "    pairs = {')': '(', ']': '[', '}': '{'}", '    S = []                  # stack ว่าง', '    for ch in s:',
      "        if ch in '([{':", '            S.append(ch)    # push', "        elif ch in ')]}':", '            if not S or S.pop() != pairs[ch]:', '                return False', '    return len(S) == 0']);
    left.append(cp.pre);
    const tw = el('div', { class: 'tower', style: 'min-height:170px;width:100px' });
    right.append(tw, el('div', { class: 'small muted', style: 'margin-top:6px' }, 'stack (วงเล็บเปิดที่รอคู่)'));
    const st = el('div', { class: 'status' }); wb.append(st);
    let s, it, state, timer;
    function* gen() {
      const S = [];
      yield { line: 2, i: -1, S: [], msg: 'เริ่มด้วย stack ว่าง แล้วอ่านทีละตัวจากซ้ายไปขวา (ตัวที่ไม่ใช่วงเล็บจะถูกข้าม)' };
      for (let i = 0; i < s.length; i++) {
        const ch = s[i];
        if ('([{'.includes(ch)) { S.push(ch); yield { line: 5, i, S: [...S], msg: `“${ch}” เป็นวงเล็บเปิด → <b>push</b> เก็บไว้รอตัวปิด` }; }
        else if (')]}'.includes(ch)) {
          if (!S.length) { yield { line: 8, i, S: [], bad: true, done: true, msg: `❌ เจอ “${ch}” แต่ stack ว่าง ไม่มีวงเล็บเปิดให้จับคู่ → <b>ไม่สมดุล</b>` }; return; }
          const o = S.pop();
          if (o !== PAIR[ch]) { yield { line: 8, i, S: [...S], bad: true, done: true, msg: `❌ pop ได้ “${o}” แต่ตัวปิดคือ “${ch}” ไม่ใช่คู่กัน → <b>ไม่สมดุล</b>` }; return; }
          yield { line: 7, i, S: [...S], msg: `“${ch}” เป็นวงเล็บปิด → <b>pop</b> ได้ “${o}” เป็นคู่กันพอดี ✓` };
        }
      }
      if (S.length) yield { line: 9, i: s.length, S: [...S], bad: true, done: true, msg: `❌ อ่านจบแล้วแต่ stack ยังเหลือ “${S.join(' ')}” = มีวงเล็บเปิดที่ไม่ถูกปิด → <b>ไม่สมดุล</b>` };
      else yield { line: 9, i: s.length, S: [], good: true, done: true, msg: '✅ อ่านจบและ stack ว่างพอดี → <b>วงเล็บสมดุล</b>' };
    }
    function draw(x) {
      row.innerHTML = s.map((c, k) => {
        const br = '()[]{}'.includes(c);
        const cls = k === x.i ? (x.bad ? 'bad' : 'acc') : k > x.i ? 'empty' : '';
        return `<div class="cell ${cls}" style="${br ? 'font-weight:800' : 'opacity:.55'}">${c.replace(/</g, '&lt;')}<span class="ix">${k}</span></div>`;
      }).join('');
      tw.innerHTML = '';
      x.S.forEach((c, k) => tw.append(el('div', { class: 'it' + (k === x.S.length - 1 ? ' top' : '') }, c)));
      cp.hl(x.line); st.innerHTML = x.msg;
      st.style.color = x.bad ? 'var(--bad)' : x.good ? 'var(--ok)' : '';
    }
    function reset() {
      clearInterval(timer); timer = null; bA.textContent = 'เล่นอัตโนมัติ';
      s = [...inp.value.replace(/\s+/g, '')].slice(0, 28); if (!s.length) s = [...'{[()]}'];
      it = gen(); state = it.next().value; draw(state); bS.disabled = false;
    }
    function adv() {
      const r = it.next(); if (r.done) return; state = r.value; draw(state);
      if (state.done) { bS.disabled = true; clearInterval(timer); timer = null; bA.textContent = 'เล่นอัตโนมัติ'; }
    }
    function auto() {
      if (timer) { clearInterval(timer); timer = null; bA.textContent = 'เล่นอัตโนมัติ'; return; }
      if (state && state.done) reset();
      bA.textContent = 'หยุด ⏸'; timer = setInterval(adv, 750);
    }
    inp.onchange = reset; reset();
  };

  /* ---------- Growable array: incremental vs doubling ---------- */
  W.growable = root => {
    const wb = shell(root, 'Growable Array: ขยายทีละ c (incremental) vs ขยายเป็น 2 เท่า (doubling)', 'นับต้นทุนรวม = จำนวน push + จำนวนครั้งที่ต้องคัดลอกข้อมูลตอนขยาย');
    const nR = el('input', { type: 'range', min: 10, max: 400, value: 100 }), nL = el('b', {}, '100');
    const cR = el('input', { type: 'range', min: 1, max: 20, value: 4 }), cL = el('b', {}, '4');
    wb.append(el('div', { class: 'ctrls' }, lab('จำนวน push n =', nR, nL), lab('ค่าคงที่ c =', cR, cL)));
    const ch = lineChart(wb, { height: 300, margin: { r: 130 } });
    const stats = el('div', { class: 'stats' }); wb.append(stats);
    const st = el('div', { class: 'status' }); wb.append(st);
    function sim(n, grow, start) {
      let cap = start, size = 0, total = 0, copies = 0, resizes = 0; const pts = [[0, 0]];
      for (let k = 1; k <= n; k++) { if (size === cap) { copies += size; total += size; cap = grow(cap); resizes++; } size++; total++; pts.push([k, total]); }
      return { pts, total, copies, resizes, cap };
    }
    function draw() {
      const n = +nR.value, c = +cR.value; nL.textContent = n; cL.textContent = c;
      const inc = sim(n, x => x + c, c), dbl = sim(n, x => x * 2, 1);
      ch.draw([{ pts: inc.pts, color: '#ef4444', label: `เพิ่มทีละ ${c}` }, { pts: dbl.pts, color: '#10b981', label: 'เพิ่ม 2 เท่า' }, { pts: [[0, 0], [n, n]], color: 'var(--muted)', dash: '4 4', label: 'push อย่างเดียว' }],
        [0, n], [0, Math.max(inc.total, dbl.total) * 1.08], { xLabel: 'จำนวนครั้งที่ push', yLabel: 'ต้นทุนรวม (ops)' });
      stats.innerHTML = `<div>Incremental: คัดลอก <b>${inc.copies.toLocaleString()}</b> ครั้ง · ขยาย ${inc.resizes} รอบ · เฉลี่ย <b>${(inc.total / n).toFixed(1)}</b> ops/push</div><div>Doubling: คัดลอก <b>${dbl.copies.toLocaleString()}</b> ครั้ง · ขยาย ${dbl.resizes} รอบ · เฉลี่ย <b>${(dbl.total / n).toFixed(2)}</b> ops/push</div>`;
      st.innerHTML = `เส้นแดงโค้งขึ้นแบบพาราโบลา (≈ n²/2c → รวม O(n²), เฉลี่ยต่อครั้ง O(n)) ส่วนเส้นเขียวเกือบเป็นเส้นตรง (รวม ≤ 3n → เฉลี่ยต่อครั้ง <b>O(1)</b> แบบ amortized) — ลองเพิ่ม n แล้วดูช่องว่างที่กว้างขึ้นเรื่อยๆ`;
    }
    nR.oninput = draw; cR.oninput = draw; draw();
  };

  /* ---------- Circular-array queue ---------- */
  W.cqueue = root => {
    const wb = shell(root, 'จำลอง Queue ด้วย Circular Array', 'ข้อมูลเข้าทาง rear ออกทาง front — index วนกลับด้วย mod N');
    const modeSel = el('select', {}, el('option', { value: 'A' }, 'แบบ A: r ชี้ช่องถัดจากตัวท้าย (สไลด์ 5–10)'), el('option', { value: 'B' }, 'แบบ B: ใช้ตัวนับ count (สไลด์ 11–13)'));
    const nSel = el('select'); [5, 6, 7, 8, 10].forEach(n => nSel.append(el('option', { value: n, selected: n === 8 }, 'N = ' + n)));
    const v = txt('7', 50);
    const bE = btn('enqueue(item)', () => enq(false), 'p'), bD = btn('dequeue()', () => deq()), bF = btn('getFront()', () => front()), bS = btn('size()', () => size(true)), bI = btn('isEmpty()', () => { log.add(`isEmpty() → ${isEmpty()}`, 'o'); explain(); });
    const bForce = btn('⚠ บังคับ enqueue ตอนเกือบเต็ม', () => enq(true));
    const p9 = btn('ตัวอย่างสไลด์ 9', () => preset(9)), p10 = btn('สไลด์ 10', () => preset(10)), p13 = btn('สไลด์ 13', () => preset(13)), rs = btn('ล้าง', () => reset());
    wb.append(el('div', { class: 'ctrls' }, modeSel, nSel), el('div', { class: 'ctrls' }, lab('item', v), bE, bD, bF, bS, bI, bForce), el('div', { class: 'ctrls' }, p9, p10, p13, rs));
    const g = el('div', { class: 'wsplit' }); wb.append(g);
    const svg = sv('svg', { viewBox: '0 0 340 340', width: '100%', style: 'max-width:340px;display:block;margin:auto' });
    const right = el('div'); g.append(el('div', {}, svg), right);
    const lin = el('div', { class: 'stage', style: 'padding:30px 12px 30px;min-height:auto' }); right.append(lin);
    const vars = el('div', { class: 'stats' }); right.append(vars);
    const st = el('div', { class: 'status' }); right.append(st);
    const log = logger(wb);
    let N, Q, f, r, count, mode, flash = {};
    const sizeA = () => (N - f + r) % N;
    const isEmpty = () => (mode === 'A' ? f === r : count === 0);
    const isFull = () => (mode === 'A' ? sizeA() === N - 1 : count === N);
    const occupied = i => Q[i] != null;
    function reset(keep) {
      mode = modeSel.value; N = +nSel.value; Q = Array(N).fill(null);
      if (mode === 'A') { f = 0; r = 0; } else { f = 0; r = N - 1; count = 0; }
      bForce.style.display = mode === 'A' ? '' : 'none';
      if (!keep) log.clear(); v.value = 7; draw(); explain('คิวว่าง — ลอง enqueue หลายๆ ครั้ง แล้ว dequeue สลับกันจนตัวชี้วนรอบ');
    }
    function preset(k) {
      if (k === 13) { modeSel.value = 'B'; nSel.value = 8; reset(); [7, 6, 3, 8, 9, 2, 4].forEach((x, i) => (Q[i] = x)); f = 0; r = 6; count = 7; draw(); explain('สไลด์ 13: มี 7 ตัว count = 7 → ลอง enqueue(1) จะได้ count = 8 = N → isFull() = True'); v.value = 1; }
      else if (k === 9) { modeSel.value = 'A'; nSel.value = 8; reset(); Q[3] = 8; Q[4] = 9; f = 3; r = 5; draw(); explain('สไลด์ 9: f = 3, r = 5 → มี 2 ตัว ลอง dequeue 2 ครั้ง แล้วดูว่า f = r = 5 → คิวว่าง'); }
      else { modeSel.value = 'A'; nSel.value = 8; reset(); [7, 6, 3, 8, 9, 2, 4].forEach((x, i) => (Q[i] = x)); f = 0; r = 7; draw(); explain('สไลด์ 10: size = (8 − 0 + 7) mod 8 = 7 = N − 1 คือเต็มแล้ว ลองกด “บังคับ enqueue” เพื่อดูปัญหา'); v.value = 1; }
      log.add(`— โหลดตัวอย่างสไลด์ ${k} —`, 'm');
    }
    function enq(force) {
      const x = pv(v.value.trim() || '?');
      if (isFull() && !force) { log.add(`enqueue(${x}) → FullQueueException`, 'e'); explain(`❌ <b>FullQueueException</b>: ${mode === 'A' ? `size = N − 1 = ${N - 1} (แบบ A ต้องเว้นว่าง 1 ช่องเสมอ)` : `count = N = ${N}`}`); return; }
      if (mode === 'A') {
        if (force && sizeA() !== N - 1) { explain('ปุ่มนี้ใช้ตอนคิวมี N − 1 ตัวเท่านั้น (ลองโหลดตัวอย่างสไลด์ 10)'); return; }
        Q[r] = x; flash = { [r]: 'ok' }; const old = r; r = (r + 1) % N;
        log.add(`enqueue(${x}): Q[${old}] = ${x}, r = (${old} + 1) mod ${N} = ${r}`);
        if (force) { draw(); explain(`🚨 ตอนนี้ช่องเต็มทั้ง ${N} ช่อง แต่ f = r = ${f} → isEmpty() คืน <b>True</b> และ size() = (N − f + r) mod N = <b>0</b> ❌ — แยก “เต็ม” กับ “ว่าง” ไม่ออก! จึงต้องเว้น 1 ช่อง หรือใช้ตัวนับ count (แบบ B)`); return; }
      } else {
        const old = r; r = (r + 1) % N; Q[r] = x; count++; flash = { [r]: 'ok' };
        log.add(`enqueue(${x}): r = (${old} + 1) mod ${N} = ${r}, Q[${r}] = ${x}, count = ${count}`);
      }
      draw(); explain(); if (!isNaN(+v.value)) v.value = +v.value + 1;
    }
    function deq() {
      if (isEmpty()) { log.add('dequeue() → EmptyQueueException', 'e'); explain('❌ <b>EmptyQueueException</b>: คิวว่าง'); return; }
      const x = Q[f]; Q[f] = null; const old = f; f = (f + 1) % N; flash = { [old]: 'bad' };
      if (mode === 'B') count--;
      log.add(`dequeue() → ${x}: f = (${old} + 1) mod ${N} = ${f}` + (mode === 'B' ? `, count = ${count}` : ''), 'o');
      draw(); explain(`dequeue ได้ <b>${x}</b> (ตัวที่เข้ามาก่อนสุด)`);
    }
    function front() { if (isEmpty()) { log.add('getFront() → None', 'e'); explain('คิวว่าง'); return; } log.add(`getFront() → ${Q[f]}`, 'o'); explain(`getFront() = <b>${Q[f]}</b> (ดูเฉยๆ ไม่เอาออก)`); }
    function size(lg) { const s = mode === 'A' ? sizeA() : count; if (lg) { log.add(`size() → ${s}`, 'o'); explain(); } return s; }
    function explain(msg) {
      const s = size();
      vars.innerHTML = `<div>f = <b>${f}</b></div><div>r = <b>${r}</b></div>` + (mode === 'B' ? `<div>count = <b>${count}</b></div>` : '') +
        `<div>isEmpty = <b>${isEmpty()}</b></div><div>isFull = <b>${isFull()}</b></div>`;
      const formula = mode === 'A' ? `size = (N − f + r) mod N = (${N} − ${f} + ${r}) mod ${N} = <b>${s}</b> · isEmpty: f == r ? · isFull: size == N − 1 ?` : `size = count = <b>${s}</b> · isEmpty: count == 0 ? · isFull: count == N ?`;
      st.innerHTML = (msg ? msg + '<br>' : '') + `<span class="small">${formula}</span>`;
    }
    function draw() {
      svg.innerHTML = ''; const cx = 170, cy = 170, R1 = 62, R2 = 112;
      const ang = i => (-90 + i * 360 / N) * Math.PI / 180, ang2 = i => (-90 + (i + 1) * 360 / N) * Math.PI / 180;
      for (let i = 0; i < N; i++) {
        const a0 = ang(i) + 0.02, a1 = ang2(i) - 0.02, P = (R, a) => `${cx + R * Math.cos(a)},${cy + R * Math.sin(a)}`;
        const d = `M${P(R1, a0)} L${P(R2, a0)} A${R2},${R2} 0 0 1 ${P(R2, a1)} L${P(R1, a1)} A${R1},${R1} 0 0 0 ${P(R1, a0)} Z`;
        let fill = occupied(i) ? 'var(--acc-soft)' : 'var(--surface)';
        if (flash[i] === 'ok') fill = 'var(--ok-soft)'; if (flash[i] === 'bad') fill = 'var(--bad-soft)';
        const p = sv('path', { d, fill, stroke: occupied(i) ? 'var(--acc)' : 'var(--line2)', 'stroke-width': 2 }); if (flash[i]) p.classList.add('popin'); svg.append(p);
        const am = (ang(i) + ang2(i)) / 2;
        svg.append(sv('text', { x: cx + 87 * Math.cos(am), y: cy + 87 * Math.sin(am) + 5, 'text-anchor': 'middle', 'font-size': 15, 'font-weight': 700, fill: 'var(--ink)', 'font-family': 'var(--mono)' }, Q[i] ?? ''));
        svg.append(sv('text', { x: cx + 124 * Math.cos(am), y: cy + 124 * Math.sin(am) + 4, 'text-anchor': 'middle', 'font-size': 11, fill: 'var(--muted)' }, i));
        const mk = (lbl, col, off) => {
          const a = am + off, x = cx + 150 * Math.cos(a), y = cy + 150 * Math.sin(a);
          svg.append(sv('circle', { cx: x, cy: y, r: 11, fill: col }));
          svg.append(sv('text', { x, y: y + 4, 'text-anchor': 'middle', 'font-size': 12, 'font-weight': 700, fill: '#fff' }, lbl));
        };
        if (i === f && i === r) { mk('f', '#2563eb', -0.13); mk('r', '#db2777', 0.13); } else { if (i === f) mk('f', '#2563eb', 0); if (i === r) mk('r', '#db2777', 0); }
      }
      svg.append(sv('text', { x: cx, y: cy - 4, 'text-anchor': 'middle', 'font-size': 13, fill: 'var(--muted)' }, mode === 'A' ? 'r = ช่องถัดไป' : 'r = ตัวท้าย'));
      svg.append(sv('text', { x: cx, y: cy + 14, 'text-anchor': 'middle', 'font-size': 13, fill: 'var(--muted)' }, `N = ${N}`));
      lin.innerHTML = '<div class="cells">' + Q.map((x, i) => `<div class="cell ${x == null ? 'empty' : ''} ${flash[i] || ''}">${x ?? ''}<span class="ix">${i}</span>${i === f && i === r ? '<span class="tag">f,r</span>' : i === f ? '<span class="tag" style="color:#2563eb">f</span>' : i === r ? '<span class="tag" style="color:#db2777">r</span>' : ''}</div>`).join('') + '</div>';
      flash = {};
    }
    modeSel.onchange = () => reset(); nSel.onchange = () => reset();
    if (root.dataset.mode) modeSel.value = root.dataset.mode;
    reset();
    if (root.dataset.preset) preset(+root.dataset.preset);
  };

  /* ---------- Linked queue (circular linked list with backPtr) ---------- */
  W.lqueue = root => {
    const wb = shell(root, 'จำลอง Queue แบบ Circular Linked List (มีแค่ backPtr)', 'front ไม่ต้องเก็บแยก เพราะ front = backPtr.next');
    const v = txt('10', 60);
    const bE = btn('enqueue(item)', () => step.run(() => enq()), 'p'), bD = btn('dequeue()', () => step.run(() => deq())), bR = btn('ล้าง', () => step.run(async () => reset()));
    const bDemo = btn('▶ ตัวอย่างสไลด์ 21', () => step.run(demo));
    wb.append(el('div', { class: 'ctrls' }, lab('item', v), bE, bD, bR, bDemo));
    const pd = new PD(wb, { kind: 's', height: 230 });
    const st = el('div', { class: 'status' }); wb.append(st);
    const g = el('div', { class: 'wsplit', style: 'margin-top:10px' }); wb.append(g);
    const cp = codePanel(['# กด enqueue / dequeue']); g.append(cp.pre); const right = el('div'); g.append(right); const log = logger(right);
    const step = new Stepper(wb, { speed: 700 }); step.lock(bE, bD, bR, bDemo);
    const ENQ = ['def enqueue(self, newItem):', '    newPtr = QueueNode(newItem)', '    if self._backPtr == None:        # คิวว่าง', '        self._backPtr = newPtr', '        self._backPtr.next = self._backPtr', '    else:', '        newPtr.next = self._backPtr.next   # (1) ชี้ไป front', '        self._backPtr.next = newPtr        # (2) back เดิมชี้มาตัวใหม่', '        self._backPtr = newPtr             # (3) ย้าย back', '    self._countnode += 1'];
    const DEQ = ['def dequeue(self):', '    if self.isEmpty(): return None', '    tempPtr = self._backPtr.next       # front', '    if tempPtr == self._backPtr:       # มีโหนดเดียว', '        self._backPtr = None', '    else:', '        self._backPtr.next = tempPtr.next  # ข้าม front เดิม', '    self._countnode -= 1', '    return tempPtr.item'];
    let back = null, nid = 0, cnt = 0;
    const node = id => pd.get(id);
    function layout() {
      if (back == null) return; const order = []; let c = node(back).next; const seen = new Set();
      while (c != null && !seen.has(c)) { seen.add(c); order.push(c); c = node(c).next; }
      order.forEach((id, i) => { node(id).x = 24 + i * 114; node(id).y = 66; });
    }
    function tags() { pd.tags.clear(); if (back == null) { pd.tag('backPtr', null, 'fixed'); return; } pd.tag('front = backPtr.next', node(back).next, 'alt'); pd.tag('backPtr', back, 'fixed'); }
    const items = () => { if (back == null) return '(ว่าง)'; const a = []; let c = node(back).next; do { a.push(node(c).v); c = node(c).next; } while (c !== node(back).next); return a.join(' ← '); };
    function reset() { pd.nodes.clear(); back = null; cnt = 0; tags(); pd.render(); log.clear(); cp.set(['# กด enqueue / dequeue']); st.innerHTML = 'คิวว่าง (backPtr = None)'; }
    async function enq(x) {
      x = x ?? pv(v.value.trim() || '?'); cp.set(ENQ); log.add(`enqueue(${x})`);
      const id = ++nid; const lastX = back == null ? 24 : node(back).x + 114;
      pd.add({ id, v: x, next: null, x: lastX, y: 150, cls: 'new' }); pd.tag('newPtr', id, 'alt2'); pd.render(); cp.hl(1); st.innerHTML = `สร้างโหนดใหม่ ${x}`; await step.wait();
      if (back == null) {
        cp.hl([2, 3]); back = id; pd.tag('backPtr', id, 'fixed'); pd.render(); st.innerHTML = 'คิวว่าง → backPtr = newPtr'; await step.wait();
        cp.hl(4); node(id).next = id; pd.flash.add(id + '>'); pd.render(); st.innerHTML = 'backPtr.next = backPtr : โหนดเดียวชี้หาตัวเอง (เป็นทั้ง front และ back)'; await step.wait();
      } else {
        cp.hl(6); node(id).next = node(back).next; pd.flash.add(id + '>'); pd.render(); st.innerHTML = '(1) newPtr.next = backPtr.next : โหนดใหม่ชี้ไปที่ front'; await step.wait();
        cp.hl(7); node(back).next = id; pd.flash.add(back + '>'); pd.render(); st.innerHTML = '(2) backPtr.next = newPtr : back เดิมชี้มาที่โหนดใหม่'; await step.wait();
        cp.hl(8); back = id; pd.tag('backPtr', id, 'fixed'); pd.render(); st.innerHTML = '(3) backPtr = newPtr : โหนดใหม่กลายเป็นตัวท้าย'; await step.wait();
      }
      cnt++; cp.hl(9); pd.nodes.forEach(n => (n.cls = '')); layout(); tags(); pd.render(); st.innerHTML = `✅ คิว (front → back): <b>${items()}</b>`; log.add(`→ ${items()}`, 'o');
      if (!isNaN(+v.value)) v.value = +v.value + 10;
    }
    async function deq() {
      cp.set(DEQ); cp.hl(1); log.add('dequeue()'); await step.wait(0.5);
      if (back == null) { st.innerHTML = '❌ คิวว่าง → None'; log.add('→ None', 'e'); return; }
      const tmp = node(back).next; node(tmp).cls = 'del'; pd.tag('tempPtr', tmp, 'alt2'); pd.render(); cp.hl(2); st.innerHTML = `tempPtr = backPtr.next → front คือ ${node(tmp).v}`; await step.wait();
      if (tmp === back) { cp.hl([3, 4]); back = null; st.innerHTML = 'มีโหนดเดียว → backPtr = None (คิวว่าง)'; }
      else { cp.hl(6); node(back).next = node(tmp).next; pd.flash.add(back + '>'); node(tmp).y = 150; pd.render(); st.innerHTML = 'backPtr.next = tempPtr.next : back ชี้ข้ามไปตัวที่สอง (front ใหม่)'; }
      await step.wait(); const val = node(tmp).v; pd.del(tmp); cnt--; cp.hl([7, 8]); layout(); tags(); pd.render();
      st.innerHTML = `✅ dequeue ได้ <b>${val}</b> · คิวที่เหลือ: <b>${items()}</b>`; log.add(`→ ${val} ; เหลือ ${items()}`, 'o');
    }
    async function demo() { reset(); log.add('CQ = ListQueue()', 'm'); for (const x of [10, 20, 30]) await enq(x); await deq(); await enq(40); log.add(`circulardisplay() → ${items().split(' ← ').join(' ')}`, 'o'); }
    reset();
  };

  /* ---------- Stack vs Queue order ---------- */
  W.stackqueue = root => {
    const wb = shell(root, 'ข้อมูลชุดเดียวกัน เข้า Stack กับ Queue แล้วออกมาลำดับต่างกันอย่างไร', 'LIFO vs FIFO');
    const inp = txt('A B C D E', 140);
    const go = btn('เริ่ม ▶', () => run(), 'p');
    wb.append(el('div', { class: 'ctrls' }, lab('ข้อมูล', inp), go));
    const g = el('div', { class: 'grid2' }); wb.append(g);
    const sCard = el('div', { class: 'card' }, el('h4', {}, '📚 Stack (push / pop)')), qCard = el('div', { class: 'card' }, el('h4', {}, '🚶 Queue (enqueue / dequeue)'));
    g.append(sCard, qCard);
    const sT = el('div', { class: 'tower', style: 'min-height:190px;width:120px' }), sOut = el('div', { class: 'cells', style: 'margin-top:8px' });
    const qLane = el('div', { style: 'display:flex;gap:6px;align-items:center;min-height:60px;border:3px solid var(--ink2);border-left:0;border-right:0;padding:8px;margin:20px 0;overflow:hidden' }), qOut = el('div', { class: 'cells' });
    sCard.append(sT, el('div', { class: 'small muted' }, 'ลำดับที่ออก:'), sOut);
    qCard.append(el('div', { class: 'small muted', style: 'display:flex;justify-content:space-between' }, el('span', {}, '← front (ออก)'), el('span', {}, 'rear (เข้า) ←')), qLane, el('div', { class: 'small muted' }, 'ลำดับที่ออก:'), qOut);
    let busy = false;
    async function run() {
      if (busy) return; busy = true;
      const items = inp.value.trim().split(/[\s,]+/).slice(0, 7);
      sT.innerHTML = ''; qLane.innerHTML = ''; sOut.innerHTML = ''; qOut.innerHTML = '';
      for (const x of items) { sT.append(el('div', { class: 'it' }, x)); qLane.append(el('div', { class: 'it popin', style: 'padding:6px 12px;border-radius:8px;background:var(--acc);color:#fff;font-weight:700;font-family:var(--mono)' }, x)); await sleep(420); }
      await sleep(500);
      for (let k = 0; k < items.length; k++) {
        const sTop = sT.lastElementChild; sTop.classList.add('out'); const qf = qLane.firstElementChild; qf.style.transition = 'transform .35s, opacity .35s'; qf.style.transform = 'translateX(-40px)'; qf.style.opacity = '0';
        await sleep(360);
        sOut.append(el('div', { class: 'cell popin' }, sTop.textContent)); qOut.append(el('div', { class: 'cell popin' }, qf.textContent)); sTop.remove(); qf.remove();
        await sleep(300);
      }
      busy = false;
    }
    run();
  };
})();
