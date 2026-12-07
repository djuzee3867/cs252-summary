/* =========================================================
   Widgets: Chapter 8 (maps, dictionaries, hashing)
   ========================================================= */
(function () {
  const isPrime = n => { if (n < 2) return false; for (let i = 2; i * i <= n; i++) if (n % i === 0) return false; return true; };
  const AV = { av: true };

  /* ---------- Map vs Dictionary operations replay ---------- */
  W.mapdict = root => {
    const mode = root.dataset.mode || 'map';
    const OPS = mode === 'map'
      ? [['isEmpty'], ['insertItem', 5, 'A'], ['insertItem', 7, 'B'], ['insertItem', 2, 'C'], ['insertItem', 2, 'E'], ['find', 7], ['find', 4], ['find', 2], ['size'], ['removeElement', 5], ['removeElement', 5], ['find', 5]]
      : [['isEmpty'], ['insertItem', 5, 'A'], ['insertItem', 7, 'B'], ['insertItem', 2, 'C'], ['insertItem', 8, 'D'], ['insertItem', 2, 'E'], ['find', 7], ['find', 4], ['find', 2], ['findAll', 2], ['size'], ['removeElement', 5], ['removeElement', 5], ['removeAllElement', 2], ['find', 2]];
    const wb = shell(root, mode === 'map' ? 'เล่นตัวอย่าง Map ADT ทีละคำสั่ง (สไลด์ 6)' : 'เล่นตัวอย่าง Dictionary ADT ทีละคำสั่ง (สไลด์ 12)', mode === 'map' ? 'Map: คีย์ห้ามซ้ำ — insert คีย์เดิมจะ “แทนที่” ค่า' : 'Dictionary: คีย์ซ้ำได้ — insert คีย์เดิมจะ “เพิ่ม” อีกรายการ');
    const bN = btn('คำสั่งถัดไป ▶', () => next(), 'p'), bAll = btn('รันทั้งหมด', async () => { while (i < OPS.length) { next(); await sleep(350); } }), bR = btn('เริ่มใหม่', () => reset());
    wb.append(el('div', { class: 'ctrls' }, bN, bAll, bR));
    const chips = el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;min-height:48px;align-items:center;padding:10px;border:1px dashed var(--line2);border-radius:12px;background:var(--surface2)' });
    wb.append(el('div', { class: 'small muted' }, mode === 'map' ? 'ข้อมูลใน Map M' : 'ข้อมูลใน Dictionary D'), chips);
    const tb = el('table', { class: 'tbl' }); wb.append(el('div', { class: 'tblwrap' }, tb));
    const st = el('div', { class: 'status' }); wb.append(st);
    let D, i, rows;
    const fmtSet = () => D.length ? '{' + D.map(([k, v]) => `(${k},${v})`).join(',') + '}' : 'ø';
    function reset() { D = []; i = 0; rows = []; draw(); st.innerHTML = 'กด “คำสั่งถัดไป”'; bN.disabled = false; }
    function draw(flash = {}) {
      chips.innerHTML = D.length ? '' : '<span class="muted">ø (ว่าง)</span>';
      D.forEach(([k, v], j) => chips.append(el('span', { class: 'popin', style: `font-family:var(--mono);font-weight:700;padding:6px 12px;border-radius:10px;border:2px solid ${flash[j] ? 'var(--ok)' : 'var(--acc)'};background:${flash[j] ? 'var(--ok-soft)' : 'var(--surface)'}` }, `(${k}, ${v})`)));
      tb.innerHTML = '<tr><th>Operation</th><th class="c">Output</th><th>' + (mode === 'map' ? 'Map' : 'Dictionary') + '</th></tr>' +
        rows.map((r, j) => `<tr style="${j === rows.length - 1 ? 'background:var(--hl)' : ''}"><td><span class="k">${r[0]}</span></td><td class="c"><b>${r[1]}</b></td><td style="font-family:var(--mono);font-size:13px">${r[2]}</td></tr>`).join('');
    }
    function next() {
      if (i >= OPS.length) return;
      const [op, k, v] = OPS[i++]; let out = '', msg = '', flash = {};
      const idx = D.findIndex(e => e[0] === k);
      if (op === 'isEmpty') { out = D.length === 0 ? 'true' : 'false'; msg = 'ยังไม่มีข้อมูล → true'; }
      else if (op === 'insertItem') {
        if (mode === 'map' && idx >= 0) { const old = D[idx][1]; D[idx][1] = v; flash[idx] = 1; msg = `คีย์ ${k} มีอยู่แล้ว → <b>แทนที่</b> ค่า ${old} ด้วย ${v} (Map ห้ามคีย์ซ้ำ)`; }
        else { D.push([k, v]); flash[D.length - 1] = 1; msg = mode === 'dict' && idx >= 0 ? `คีย์ ${k} ซ้ำได้ใน Dictionary → <b>เพิ่ม</b> (${k},${v}) เป็นอีกรายการ` : `เพิ่ม (${k},${v})`; }
      }
      else if (op === 'find') { if (idx >= 0) { out = `p(${D[idx][1]})`; flash[idx] = 1; msg = `พบคีย์ ${k} → คืน position ของรายการ (${k},${D[idx][1]})`; } else { out = '“null”'; msg = `ไม่พบคีย์ ${k} → คืน null position` + (mode === 'dict' && i === OPS.length ? ' <br><span class="small">หมายเหตุ: ในสไลด์ช่องนี้เขียน “error” แต่ตามนิยามของ find(k) (สไลด์ 11) ต้องคืน null position</span>' : ''); } }
      else if (op === 'findAll') { const ps = D.map((e, j) => (e[0] === k ? (flash[j] = 1, `p(${e[1]})`) : null)).filter(Boolean); out = ps.join(','); msg = `คืนทุก position ที่คีย์ = ${k}`; }
      else if (op === 'size') { out = D.length; msg = `มี ${D.length} รายการ`; }
      else if (op === 'removeElement') { if (idx >= 0) { D.splice(idx, 1); out = '-'; msg = `ลบรายการคีย์ ${k}`; } else { out = '“error”'; msg = `ไม่มีคีย์ ${k} แล้ว → error`; } }
      else if (op === 'removeAllElement') { const rem = D.filter(e => e[0] === k); D = D.filter(e => e[0] !== k); out = ''; msg = `ลบทุกรายการที่คีย์ = ${k}: ${rem.map(e => `(${e[0]},${e[1]})`).join(', ')}`; }
      const call = op + '(' + [k, v].filter(x => x != null).join(',') + ')';
      rows.push([call, out, fmtSet()]); draw(flash); st.innerHTML = `<b>${call}</b> → ${msg}`;
      if (i >= OPS.length) bN.disabled = true;
    }
    reset();
  };

  /* ---------- SSN hash example ---------- */
  W.ssn = root => {
    const wb = shell(root, 'ตัวอย่าง: h(x) = เลข 4 ตัวท้ายของ SSN (ตารางขนาด N = 10,000)', 'ลองพิมพ์ SSN ใหม่แล้วใส่ลงตาราง');
    const inp = txt('981-11-0004', 130);
    const out = el('div', { class: 'status' });
    const add = btn('ใส่ลงตาราง', () => put(), 'p');
    wb.append(el('div', { class: 'ctrls' }, lab('SSN', inp), add, btn('รีเซ็ต', () => reset())), out);
    const tbl = el('div', { style: 'display:grid;grid-template-columns:70px 1fr;max-width:420px;border:2px solid var(--ink2);border-radius:10px;overflow:hidden;font-family:var(--mono);font-size:14px;margin-top:10px' });
    wb.append(tbl);
    let T;
    function reset() { T = new Map([[1, ['025-12-0001']], [2, ['981-01-0002']], [4, ['451-29-0004']], [9998, ['200-71-9998']]]); draw(); calc(); }
    const h = s => { const d = s.replace(/\D/g, ''); return d.length ? +d.slice(-4) : null; };
    function calc() { const k = h(inp.value); out.innerHTML = k == null ? 'กรอกตัวเลข' : `h(${inp.value}) = 4 ตัวท้าย = <b>${String(k).padStart(4, '0')}</b> → เก็บที่ช่อง <b>${k}</b>` + (T.has(k) ? ` <span style="color:var(--bad)">⚠ ช่องนี้มี ${T.get(k)[0]} อยู่แล้ว → เกิด collision!</span>` : ' (ช่องว่าง ✓)'); }
    function draw(hk) {
      tbl.innerHTML = '';
      const show = [0, 1, 2, 3, 4, 5, '…', 9997, 9998, 9999];
      show.forEach(i => {
        const items = T.get(i) || [];
        tbl.append(el('div', { style: 'padding:5px 8px;background:var(--surface2);border-bottom:1px solid var(--line);color:var(--muted);text-align:right' }, i),
          el('div', { style: `padding:5px 10px;border-bottom:1px solid var(--line);${i === hk ? 'background:var(--hl)' : ''}` }, i === '…' ? '…' : items.join('  →  ') || ''));
      });
    }
    function put() { const k = h(inp.value); if (k == null) return; const had = T.has(k); T.set(k, [...(T.get(k) || []), inp.value]); calc(); draw(k); if (had) out.innerHTML += '<br>ในภาพนี้ต่อเป็นลิสต์ (chaining) ไว้ในช่องเดียวกัน — ดูวิธีแก้ collision ด้านล่าง'; }
    inp.oninput = calc; reset();
  };

  /* ---------- Hash table simulator ---------- */
  W.hash = root => {
    const D = root.dataset;
    const wb = shell(root, D.title || 'จำลอง Hash Table', 'แทรกทีละคีย์แล้วดูการคำนวณ h(k) และการ probe เมื่อชนกัน');
    const modeSel = el('select', {}, el('option', { value: 'chain' }, 'Chaining (ลิสต์ในแต่ละช่อง)'), el('option', { value: 'linear' }, 'Open addressing: Linear probing'), el('option', { value: 'double' }, 'Open addressing: Double hashing'));
    modeSel.value = D.mode || 'chain';
    const nIn = num(D.n || 9, 60);
    const h2Sel = el('select', {}, el('option', { value: 'q' }, 'd(k) = q − (k mod q)'), el('option', { value: 'm1' }, 'h₂(k) = 1 + (k mod (N − 1))'));
    h2Sel.value = D.h2 || 'q';
    const qIn = num(D.q || 7, 54);
    const keysIn = txt(D.keys || '5, 28, 19, 15, 20, 33, 12, 17, 10', 260);
    const bOne = btn('แทรกทีละตัว ▶', () => step.run(insertNext), 'p'), bAll = btn('แทรกที่เหลือทั้งหมด', () => step.run(async () => { while (qi < queue.length) await insertNext(); })), bRs = btn('รีเซ็ต', () => step.run(async () => reset()));
    const kIn = num(D.find || 31, 64);
    const bFind = btn('find(k)', () => step.run(() => find(+kIn.value))), bDel = btn('removeElement(k)', () => step.run(() => removeK(+kIn.value))), bIns = btn('insertItem(k)', () => step.run(() => insertKey(+kIn.value)));
    const qLab = lab('q =', qIn);
    const h2Box = el('span', { style: 'display:inline-flex;gap:8px;align-items:center' }, h2Sel, qLab);
    wb.append(el('div', { class: 'ctrls' }, modeSel, lab('N =', nIn), h2Box),
      el('div', { class: 'ctrls' }, lab('ลำดับคีย์', keysIn), bOne, bAll, bRs),
      el('div', { class: 'ctrls' }, lab('k =', kIn), bIns, bFind, bDel));
    const chipBox = el('div', { style: 'display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px' }); wb.append(chipBox);
    const stage = el('div', { class: 'stage', style: 'padding:30px 14px 32px;min-height:auto' }); wb.append(stage);
    const calcBox = el('div', { class: 'log', style: 'max-height:200px' }); wb.append(calcBox);
    const stats = el('div', { class: 'stats' }); wb.append(stats);
    const step = new Stepper(wb, { speed: 650 }); step.lock(bOne, bAll, bRs, bFind, bDel, bIns);
    let N, mode, T, queue, qi, nItems, collisions, probesTotal;
    const h = k => ((k % N) + N) % N;
    const d = k => (h2Sel.value === 'q' ? +qIn.value - (k % +qIn.value) : 1 + (k % (N - 1)));
    const dStr = k => (h2Sel.value === 'q' ? `d(${k}) = ${qIn.value} − (${k} mod ${qIn.value}) = ${qIn.value} − ${k % +qIn.value} = <b>${d(k)}</b>` : `h₂(${k}) = 1 + (${k} mod ${N - 1}) = 1 + ${k % (N - 1)} = <b>${d(k)}</b>`);
    const say = (m, c = '') => { calcBox.append(el('div', { class: c, html: m })); calcBox.scrollTop = calcBox.scrollHeight; };
    function reset() {
      mode = modeSel.value; N = Math.max(2, Math.min(17, +nIn.value)); nIn.value = N;
      T = mode === 'chain' ? Array.from({ length: N }, () => []) : Array(N).fill(null);
      queue = keysIn.value.split(/[,\s]+/).map(Number).filter(v => !isNaN(v) && v >= 0); qi = 0; nItems = 0; collisions = 0; probesTotal = 0;
      h2Box.style.display = mode === 'double' ? '' : 'none'; qLab.style.display = h2Sel.value === 'q' ? '' : 'none';
      calcBox.innerHTML = ''; draw();
      say(`h(k) = k mod ${N}` + (mode === 'double' ? ` · ${h2Sel.value === 'q' ? `d(k) = ${qIn.value} − (k mod ${qIn.value})` : `h₂(k) = 1 + (k mod ${N - 1})`} · ลำดับ probe: (h(k) + i·d(k)) mod N` : mode === 'linear' ? ' · ลำดับ probe: (h(k) + i) mod N' : ' · ชนกันก็ต่อท้ายลิสต์ในช่องเดิม'), 'm');
      if (mode === 'double' && !isPrime(N)) say(`⚠ N = ${N} ไม่ใช่จำนวนเฉพาะ — double hashing อาจ probe ไม่ครบทุกช่อง (สไลด์ 7)`, 'e');
    }
    function chips() {
      chipBox.innerHTML = '<span class="small muted" style="align-self:center">คิวคีย์:</span>' + queue.map((k, j) => `<span class="pill ${j < qi ? 'ok' : ''}" style="${j === qi ? 'border-color:var(--acc);color:var(--acc);font-weight:700' : ''}">${k}</span>`).join('');
    }
    function draw(mark = {}) {
      chips();
      if (mode === 'chain') {
        stage.style.padding = '12px 14px';
        stage.innerHTML = '<div style="display:grid;gap:6px">' + T.map((L, i) => `<div style="display:flex;align-items:center;gap:0"><div class="cells" style="margin:0"><div class="cell ${mark[i] || ''}" style="width:44px;height:38px">${i}</div></div>` +
          L.map((k, j) => `<div class="ll" style="margin:0"><div class="arrow"></div><div class="node ${mark[i + ':' + j] || ''}"><span>${k}</span><span>${j === L.length - 1 ? '∅' : '•'}</span></div></div>`).join('') +
          (L.length ? '' : '<span class="null" style="margin-left:8px">∅</span>') + '</div>').join('') + '</div>';
      } else {
        stage.style.padding = '30px 14px 32px';
        stage.innerHTML = '<div class="cells">' + T.map((c, i) => `<div class="cell ${c == null ? 'empty' : ''} ${mark[i] || ''}" style="${c === AV ? 'background:repeating-linear-gradient(45deg,var(--surface2) 0 6px,var(--warn-soft) 6px 12px);font-size:11px;color:var(--warn)' : ''}">${c == null ? '' : c === AV ? 'AVAIL' : c}<span class="ix">${i}</span></div>`).join('') + '</div>';
      }
      const a = nItems / N;
      stats.innerHTML = `<div>จำนวนข้อมูล n = <b>${nItems}</b></div><div>ขนาดตาราง N = <b>${N}</b></div><div>load factor α = n/N = <b>${a.toFixed(2)}</b></div><div>จำนวนครั้งที่ชน = <b>${collisions}</b></div>` + (mode !== 'chain' ? `<div>probe รวม = <b>${probesTotal}</b></div>` : '');
    }
    async function insertNext() {
      if (qi >= queue.length) { say('ใส่ครบทุกคีย์แล้ว ✓', 'o'); return; }
      const k = queue[qi++]; await insertKey(k);
    }
    async function insertKey(k) {
      const hk = h(k);
      say(`<b>insert(${k})</b>: h(${k}) = ${k} mod ${N} = <b>${hk}</b>`);
      if (mode === 'chain') {
        draw({ [hk]: 'hl' }); await step.wait();
        if (T[hk].length) { collisions++; say(`ช่อง ${hk} มี [${T[hk].join(', ')}] อยู่แล้ว → ชน! ต่อท้ายลิสต์ของช่องนี้`, 'e'); }
        T[hk].push(k); nItems++; draw({ [hk]: 'ok', [hk + ':' + (T[hk].length - 1)]: 'new' }); say(`ใส่ ${k} ในลิสต์ช่อง ${hk} ✓`, 'o'); await step.wait(0.6); draw(); return;
      }
      if (nItems >= N) { say('❌ ตารางเต็ม (throw exception)', 'e'); return; }
      const stp = mode === 'double' ? d(k) : 1;
      if (mode === 'double') say(dStr(k));
      for (let i = 0; i < N; i++) {
        const idx = (hk + i * stp) % N; probesTotal++;
        say(`&nbsp;&nbsp;probe i=${i}: (${hk} + ${i}${mode === 'double' ? '·' + stp : ''}) mod ${N} = <b>${idx}</b> → ${T[idx] == null ? 'ว่าง ✓' : T[idx] === AV ? 'AVAILABLE (ใช้ซ้ำได้) ✓' : `มี ${T[idx]} แล้ว ✗ ชน`}`, T[idx] == null || T[idx] === AV ? 'o' : 'e');
        draw({ [idx]: T[idx] == null || T[idx] === AV ? 'ok' : 'bad' }); await step.wait(0.9);
        if (T[idx] == null || T[idx] === AV) { T[idx] = k; nItems++; draw({ [idx]: 'ok' }); await step.wait(0.4); draw(); return; }
        collisions++;
      }
      say('❌ probe ครบ N ช่องแล้วยังไม่เจอช่องว่าง', 'e');
    }
    async function find(k) {
      const hk = h(k); say(`<b>find(${k})</b>: เริ่มที่ h(${k}) = ${hk}`);
      if (mode === 'chain') {
        const L = T[hk]; draw({ [hk]: 'hl' }); await step.wait(0.6);
        for (let j = 0; j < L.length; j++) { draw({ [hk]: 'hl', [hk + ':' + j]: L[j] === k ? 'new' : 'cur' }); say(`&nbsp;&nbsp;เทียบกับ ${L[j]} ${L[j] === k ? '= เจอแล้ว ✓' : '≠'}`, L[j] === k ? 'o' : ''); await step.wait(0.7); if (L[j] === k) return; }
        say(`ไม่พบ ${k} (ลิสต์ช่อง ${hk} หมดแล้ว) → null`, 'e'); draw(); return;
      }
      const stp = mode === 'double' ? d(k) : 1; if (mode === 'double') say(dStr(k));
      for (let i = 0; i < N; i++) {
        const idx = (hk + i * stp) % N, c = T[idx];
        draw({ [idx]: c === k ? 'ok' : 'hl' }); await step.wait(0.8);
        if (c == null) { say(`&nbsp;&nbsp;ช่อง ${idx} ว่าง → หยุด ไม่พบ ${k} (null)`, 'e'); return; }
        if (c === AV) { say(`&nbsp;&nbsp;ช่อง ${idx} เป็น AVAILABLE → ห้ามหยุด! ค้นต่อ`); continue; }
        if (c === k) { say(`&nbsp;&nbsp;ช่อง ${idx} = ${k} → พบแล้ว ✓ (probe ${i + 1} ครั้ง)`, 'o'); return; }
        say(`&nbsp;&nbsp;ช่อง ${idx} = ${c} ≠ ${k} → ไปช่องถัดไป`);
      }
      say(`probe ครบ ${N} ช่อง → ไม่พบ`, 'e');
    }
    async function removeK(k) {
      const hk = h(k); say(`<b>removeElement(${k})</b>`);
      if (mode === 'chain') {
        const j = T[hk].indexOf(k); draw({ [hk]: 'hl' }); await step.wait(0.6);
        if (j < 0) { say(`ไม่มี ${k} → NonexistentElementException`, 'e'); draw(); return; }
        draw({ [hk]: 'hl', [hk + ':' + j]: 'del' }); await step.wait(); T[hk].splice(j, 1); nItems--; draw(); say(`ลบ ${k} ออกจากลิสต์ช่อง ${hk} ✓`, 'o'); return;
      }
      const stp = mode === 'double' ? d(k) : 1;
      for (let i = 0; i < N; i++) {
        const idx = (hk + i * stp) % N, c = T[idx];
        draw({ [idx]: 'hl' }); await step.wait(0.7);
        if (c == null) { say(`ไม่พบ ${k} → null position`, 'e'); return; }
        if (c === k) { T[idx] = AV; nItems--; draw({ [idx]: 'bad' }); say(`พบที่ช่อง ${idx} → แทนด้วย <b>AVAILABLE</b> (ไม่ใช่ทำให้ว่าง เพื่อไม่ให้การค้นหาคีย์อื่นที่ probe ผ่านช่องนี้หยุดผิดที่)`, 'o'); await step.wait(0.5); draw(); return; }
      }
      say(`ไม่พบ ${k}`, 'e');
    }
    function prefill() {
      for (const k of queue) {
        const hk = h(k);
        if (mode === 'chain') { if (T[hk].length) collisions++; T[hk].push(k); nItems++; continue; }
        const stp = mode === 'double' ? d(k) : 1;
        for (let i = 0; i < N; i++) { const idx = (hk + i * stp) % N; probesTotal++; if (T[idx] == null) { T[idx] = k; nItems++; break; } collisions++; }
      }
      qi = queue.length; draw(); say('แทรกคีย์ทั้งหมดให้แล้ว: ' + queue.join(', '), 'o');
    }
    [modeSel, nIn, h2Sel, qIn, keysIn].forEach(x => (x.onchange = () => step.run(async () => reset())));
    reset();
    if (D.prefill) prefill();
  };

  /* ---------- load factor chart ---------- */
  W.loadfactor = root => {
    const wb = shell(root, 'Load factor α = n/N ส่งผลต่อความเร็วอย่างไร', 'จำนวน probe เฉลี่ย (โดยประมาณ) ของการค้นหาที่ “ไม่พบ”');
    const r = el('input', { type: 'range', min: 0, max: 95, value: 50 }), rl = el('b', {}, '0.50');
    wb.append(el('div', { class: 'ctrls' }, lab('α =', r, rl)));
    const ch = lineChart(wb, { height: 280, margin: { r: 170 } });
    const st = el('div', { class: 'status' }); wb.append(st);
    function draw() {
      const a = +r.value / 100; rl.textContent = a.toFixed(2);
      const pts = f => { const p = []; for (let x = 0; x <= 0.95; x += 0.005) p.push([x, f(x)]); return p; };
      ch.draw([{ pts: pts(x => 1 / (1 - x)), color: '#ef4444', label: 'open addressing 1/(1−α)' }, { pts: pts(x => 1 + x), color: '#10b981', label: 'chaining 1 + α' }], [0, 0.95], [0, 20], {
        xLabel: 'load factor α', yLabel: 'probe เฉลี่ย', after: api => {
          api.svg.append(sv('line', { x1: api.X(a), x2: api.X(a), y1: api.m.t, y2: api.Ht - api.m.b, stroke: 'var(--acc)', 'stroke-dasharray': '4 4' }));
          api.svg.append(sv('circle', { cx: api.X(a), cy: api.Y(1 / (1 - a)), r: 5, fill: '#ef4444' }));
          api.svg.append(sv('circle', { cx: api.X(a), cy: api.Y(1 + a), r: 5, fill: '#10b981' }));
        },
      });
      st.innerHTML = `ที่ α = ${a.toFixed(2)} (ตารางเต็ม ${Math.round(a * 100)}%) → open addressing ≈ <b>${(1 / (1 - a)).toFixed(1)}</b> probe, chaining ≈ <b>${(1 + a).toFixed(2)}</b> probe` + (a > 0.75 ? ' — ⚠ open addressing เริ่มช้ามาก ควร resize (rehash) ตาราง' : '');
    }
    r.oninput = draw; draw();
  };
})();
