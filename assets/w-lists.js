/* =========================================================
   Widgets: Chapter 3 (lists)
   ========================================================= */
(function () {
  const parseVals = s => String(s).split(',').map(x => x.trim()).filter(Boolean).map(x => (isNaN(+x) ? x : +x));
  const show = v => (v == null ? 'None' : typeof v === 'string' && isNaN(+v) ? `'${v}'` : v);

  /* ---------- Array-based list ---------- */
  W.arraylist = root => {
    const MAX0 = +(root.dataset.max || 8);
    const INIT = parseVals(root.dataset.init ?? '90,5,17,23,12,9');
    const wb = shell(root, 'จำลอง Array-based List (class MyListArr)', 'ตำแหน่ง pos เริ่มที่ 1 แต่ index ของอาร์เรย์เริ่มที่ 0');
    const pos = num(3, 64), val = txt('333', 70);
    const bi = btn('insert(pos, item)', () => step.run(() => insert(+pos.value, parseVals(val.value)[0] ?? val.value)), 'p');
    const br = btn('remove(pos)', () => step.run(() => remove(+pos.value)));
    const bg = btn('retrieve(pos)', () => step.run(() => retrieve(+pos.value)));
    const bp = btn('replace(pos, item)', () => step.run(() => replace(+pos.value, parseVals(val.value)[0])));
    const bz = btn('รีเซ็ต', () => step.run(async () => reset(INIT, MAX0)));
    const bs = root.dataset.demo ? btn('▶ รันตัวอย่างสไลด์ 13', () => step.run(demo)) : null;
    wb.append(el('div', { class: 'ctrls' }, lab('pos', pos), lab('item', val), bi, br, bg, bp, bz, bs));
    const stage = el('div', { class: 'stage', style: 'padding:34px 16px 36px' });
    const cellBox = el('div', { class: 'cells' }); stage.append(cellBox); wb.append(stage);
    const stats = el('div', { class: 'stats' }); wb.append(stats);
    const st = el('div', { class: 'status' }); wb.append(st);
    const grid = el('div', { class: 'wsplit', style: 'margin-top:10px' }); wb.append(grid);
    const cp = codePanel(['# เลือกคำสั่งด้านบนเพื่อดูโค้ด']); grid.append(cp.pre);
    const right = el('div'); grid.append(right);
    const log = logger(right);
    const step = new Stepper(wb, { speed: 600 }); step.lock(bi, br, bg, bp, bz); if (bs) step.lock(bs);
    let data, N, MAX, shifts = 0;
    const CODE = {
      insert: ['def insert(self, pos, item):', '    if (pos < 1 or pos > self.N+1):', '        return', '    if self.N == self.MAX_LIST:', '        self.resize(2*self.MAX_LIST)', '    for i in range(self.N, pos-1, -1):', '        self._data[i] = self._data[i-1]', '    self._data[pos-1] = item', '    self.N += 1'],
      remove: ['def remove(self, pos):', '    if self.N == 0 or pos < 1 or pos > self.N:', '        return None        # ดูสไลด์ 15', '    r = self._data[pos-1]', '    for i in range(pos, self.N):', '        self._data[i-1] = self._data[i]', '    self.N -= 1', '    return r'],
      retrieve: ['def retrieve(self, pos):', '    if 1 <= pos <= self.N:', '        return self._data[pos-1]   # O(1)', '    return None'],
      replace: ['def replace(self, pos, item):', '    if 1 <= pos <= self.N:', '        t = self._data[pos-1]', '        self._data[pos-1] = item   # O(1)', '        return t'],
    };
    function reset(init, max) {
      MAX = Math.max(max, init.length); data = Array(MAX).fill(null); init.forEach((v, i) => (data[i] = v)); N = init.length; shifts = 0;
      render(); st.innerHTML = 'พร้อมแล้ว — ลองใส่ pos แล้วกดปุ่มคำสั่ง (ติ๊ก “ทีละขั้น” เพื่อดูช้าๆ)'; log.clear();
    }
    const strA = () => data.slice(0, N).map(String).join(' ');
    function render(m = {}) {
      cellBox.innerHTML = data.map((v, i) => `<div class="cell ${i >= N && v == null ? 'empty' : ''} ${m[i] || ''}">${v == null ? '<span class="small">None</span>' : v}<span class="ix">${i}</span>${i < N ? `<span class="tag">pos ${i + 1}</span>` : ''}</div>`).join('');
      stats.innerHTML = `<div>N (จำนวนข้อมูล) = <b>${N}</b></div><div>MAX_LIST = <b>${MAX}</b></div><div>เลื่อนข้อมูลสะสม = <b>${shifts}</b> ครั้ง</div><div>str(A) = <b>${strA() || '(ว่าง)'}</b></div>`;
    }
    async function insert(p, x) {
      cp.set(CODE.insert); cp.hl(1); log.add(`A.insert(${p}, ${show(x)})`);
      st.innerHTML = `ตรวจ pos: 1 ≤ ${p} ≤ N+1 = ${N + 1} ?`; await step.wait(0.6);
      if (p < 1 || p > N + 1) { cp.hl(2); st.innerHTML = `❌ ตำแหน่ง ${p} ใช้ไม่ได้ (ต้องอยู่ระหว่าง 1 ถึง ${N + 1}) → return`; log.add('→ ตำแหน่งไม่ถูกต้อง', 'e'); return; }
      cp.hl(3); await step.wait(0.4);
      if (N === MAX) {
        cp.hl(4); st.innerHTML = `⚠ อาร์เรย์เต็ม (N = MAX_LIST = ${MAX}) → สร้างอาร์เรย์ใหม่ขนาด ${MAX * 2} แล้วคัดลอกข้อมูลทั้งหมดไป`; await step.wait();
        MAX *= 2; data = data.concat(Array(MAX - data.length).fill(null)); render(Object.fromEntries(data.map((_, i) => [i, i >= N ? 'hl' : '']))); log.add(`resize → MAX_LIST = ${MAX}`, 'm'); await step.wait();
      }
      let moved = 0;
      for (let i = N; i >= p; i--) {
        cp.hl([5, 6]); render({ [i - 1]: 'hl', [i]: 'acc' }); st.innerHTML = `เลื่อน: _data[${i}] = _data[${i - 1}] (ย้าย ${data[i - 1]} ไปทางขวา 1 ช่อง)`;
        await step.wait(0.8); data[i] = data[i - 1]; shifts++; moved++; render({ [i]: 'acc' }); await step.wait(0.4);
      }
      cp.hl(7); data[p - 1] = x; render({ [p - 1]: 'ok' }); st.innerHTML = `วาง ${show(x)} ที่ _data[${p - 1}] (ตำแหน่ง ${p})`; await step.wait(0.6);
      cp.hl(8); N++; render({ [p - 1]: 'ok' });
      st.innerHTML = `✅ insert เสร็จ — เลื่อนข้อมูล <b>${moved}</b> ตัว (= N − pos + 1) ${p === 1 ? '← แทรกหน้าสุด = กรณีแย่สุด O(n)' : p === N ? '← แทรกท้ายสุด ไม่ต้องเลื่อนเลย' : ''}`;
      log.add(`→ ${strA()}   (เลื่อน ${moved} ตัว)`, 'o');
    }
    async function remove(p) {
      cp.set(CODE.remove); cp.hl(1); log.add(`A.remove(${p})`);
      await step.wait(0.6);
      if (N === 0) { cp.hl(2); st.innerHTML = '❌ Array is empty'; log.add('→ Array is empty', 'e'); return; }
      if (p < 1 || p > N) { cp.hl(2); st.innerHTML = `❌ IndexError: Remove not possible, Index out of bound (pos ต้องอยู่ระหว่าง 1–${N})`; log.add('→ IndexError', 'e'); return; }
      cp.hl(3); const r = data[p - 1]; render({ [p - 1]: 'bad' }); st.innerHTML = `เก็บค่าที่จะลบ r = _data[${p - 1}] = ${show(r)}`; await step.wait();
      let moved = 0;
      for (let i = p; i < N; i++) {
        cp.hl([4, 5]); render({ [i]: 'hl', [i - 1]: 'acc' }); st.innerHTML = `เลื่อน: _data[${i - 1}] = _data[${i}] (ย้าย ${data[i]} ไปทางซ้าย)`;
        await step.wait(0.8); data[i - 1] = data[i]; shifts++; moved++; render({ [i - 1]: 'acc' }); await step.wait(0.4);
      }
      cp.hl(6); data[N - 1] = null; N--; render(); await step.wait(0.4);
      cp.hl(7); st.innerHTML = `✅ remove เสร็จ คืนค่า <b>${show(r)}</b> — เลื่อนข้อมูล <b>${moved}</b> ตัว (= N − pos)`;
      log.add(`→ คืนค่า ${show(r)} ; ${strA() || '(ว่าง)'}   (เลื่อน ${moved} ตัว)`, 'o');
    }
    async function retrieve(p) {
      cp.set(CODE.retrieve); cp.hl(1); log.add(`A.retrieve(${p})`); await step.wait(0.5);
      if (p < 1 || p > N) { cp.hl(3); st.innerHTML = '❌ ตำแหน่งไม่มีข้อมูล → None'; log.add('→ None', 'e'); return; }
      cp.hl(2); render({ [p - 1]: 'ok' }); st.innerHTML = `✅ กระโดดไปที่ _data[${p - 1}] ได้ทันที = <b>${show(data[p - 1])}</b> → O(1) ไม่ต้องไล่หา`; log.add(`→ ${show(data[p - 1])}`, 'o');
    }
    async function replace(p, x) {
      cp.set(CODE.replace); cp.hl(1); log.add(`A.replace(${p}, ${show(x)})`); await step.wait(0.5);
      if (p < 1 || p > N) { st.innerHTML = '❌ ตำแหน่งไม่มีข้อมูล'; log.add('→ ตำแหน่งไม่ถูกต้อง', 'e'); return; }
      cp.hl(2); const t = data[p - 1]; render({ [p - 1]: 'bad' }); await step.wait(0.6);
      cp.hl(3); data[p - 1] = x; render({ [p - 1]: 'ok' }); st.innerHTML = `✅ แทนที่ ${show(t)} ด้วย ${show(x)} — O(1)`; log.add(`→ คืนค่า ${show(t)} ; ${strA()}`, 'o');
    }
    async function demo() {
      reset([], 4); log.add('A = MyListArr(4)', 'm');
      log.add('print(A.isEmpty()) → True', 'o'); await step.wait();
      const seq = [[1, 7], [2, 6], [1, 1], [3, 5], [4, 4]];
      for (const [p, x] of seq) { await insert(p, x); await step.wait(); }
      log.add(`print(A.getSize()) → ${N}`, 'o'); await step.wait();
      await insert(1, 33); log.add(`print(A.getSize()) → ${N}`, 'o');
    }
    reset(INIT, MAX0);
  };

  /* ---------- sorted vs unsorted insertion ---------- */
  W.sortedinsert = root => {
    const wb = shell(root, 'แทรกข้อมูลใน Unsorted list vs Sorted list', 'Unsorted: ต่อท้ายได้เลย · Sorted: ต้องหาที่ที่ถูกต้องแล้วเลื่อนข้อมูล');
    const x = num(40);
    const go = btn('แทรกค่านี้', () => run(), 'p'), rs = btn('รีเซ็ต', () => reset());
    wb.append(el('div', { class: 'ctrls' }, lab('ค่าใหม่', x), go, rs));
    const g = el('div', { class: 'grid2' }); wb.append(g);
    const u = el('div', { class: 'card' }, el('h4', {}, 'Unsorted List')), s = el('div', { class: 'card' }, el('h4', {}, 'Sorted List'));
    const uc = el('div', { class: 'cells pad' }), sc = el('div', { class: 'cells pad' }), us = el('div', { class: 'small muted' }), ss = el('div', { class: 'small muted' });
    u.append(uc, us); s.append(sc, ss); g.append(u, s);
    let U, S, busy = false;
    const draw = (box, arr, m = {}) => { box.innerHTML = arr.map((v, i) => `<div class="cell ${m[i] || ''}">${v}<span class="ix">${i + 1}</span></div>`).join('') + '<div class="cell empty">…</div>'; };
    function reset() { U = [20, 50, 80]; S = [20, 50, 80]; draw(uc, U); draw(sc, S); us.textContent = 'n = 3'; ss.textContent = 'n = 3'; }
    async function run() {
      if (busy || U.length >= 9) return; busy = true; const v = +x.value;
      U.push(v); draw(uc, U, { [U.length - 1]: 'ok' }); us.innerHTML = `ต่อท้ายที่ตำแหน่ง ${U.length} ทันที — เลื่อน 0 ตัว ✓ (ลำดับไม่สำคัญ)`;
      let k = 0; while (k < S.length && S[k] <= v) { draw(sc, S, { [k]: 'hl' }); ss.innerHTML = `เทียบ ${S[k]} ≤ ${v} → ไปต่อ`; await sleep(450); k++; }
      ss.innerHTML = `ต้องวางที่ตำแหน่ง ${k + 1} → เลื่อน ${S.length - k} ตัวไปทางขวา`; await sleep(500);
      S.splice(k, 0, v); draw(sc, S, Object.fromEntries([[k, 'ok'], ...S.map((_, i) => [i, i > k ? 'acc' : i === k ? 'ok' : ''])]));
      ss.innerHTML = `วาง ${v} ที่ตำแหน่ง ${k + 1} — เลื่อน <b>${S.length - 1 - k}</b> ตัว ลำดับยังเรียงอยู่ ✓`;
      us.innerHTML += ` &nbsp; n = ${U.length}`; busy = false; x.value = 10 + Math.floor(Math.random() * 90);
    }
    reset();
  };

  /* ---------- linked lists: singly / circular / doubly ---------- */
  W.linked = root => {
    const mode = root.dataset.mode || 'singly';
    const INIT = parseVals(root.dataset.init ?? '20,40,60,90');
    const titles = {
      singly: ['จำลอง Singly Linked List (ListInsert / remove)', 'ดูการเดินตัวชี้ prev และการเปลี่ยน pointer ทีละขั้น'],
      circular: ['จำลอง Circularly Linked List', 'โหนดสุดท้ายชี้กลับไปโหนดแรก (head) แทน None'],
      dll: ['จำลอง Doubly Linked List (มี header / trailer)', 'เส้นทึบ = next · เส้นประสีฟ้า = prev'],
    };
    const wb = shell(root, ...titles[mode]);
    const isD = mode === 'dll';
    const pos = num(2, 60), val = txt('45', 60);
    const bi = btn('insert(pos, item)', () => step.run(() => insert(+pos.value, val.value)), 'p');
    const br = btn('remove(pos)', () => step.run(() => remove(+pos.value)));
    const bz = btn('รีเซ็ต', () => step.run(async () => reset()));
    const extra = isD ? [btn('insertFirst', () => step.run(() => insert(1, val.value))), btn('insertLast', () => step.run(() => insert(N + 1, val.value))), btn('removeFirst', () => step.run(() => remove(1))), btn('removeLast', () => step.run(() => remove(N)))] : [];
    wb.append(el('div', { class: 'ctrls' }, lab('pos', pos), lab('item', val), bi, br, ...extra, bz));
    const pd = new PD(wb, { kind: isD ? 'd' : 's', height: isD ? 250 : 240 });
    const st = el('div', { class: 'status' }); wb.append(st);
    const grid = el('div', { class: 'wsplit', style: 'margin-top:10px' }); wb.append(grid);
    const cp = codePanel(['# เลือกคำสั่งด้านบนเพื่อดูโค้ด']); grid.append(cp.pre);
    const right = el('div'); grid.append(right);
    const log = logger(right);
    const step = new Stepper(wb, { speed: 750 }); step.lock(bi, br, bz, ...extra);
    const GAP = isD ? 138 : 114, Y0 = isD ? 78 : 66, YF = isD ? 172 : 150;
    let head = null, header = null, trailer = null, N = 0, nid = 0;
    const node = id => pd.get(id);
    function layout() {
      const order = []; const seen = new Set();
      let c = isD ? header : head;
      while (c != null && !seen.has(c)) { seen.add(c); order.push(c); c = node(c).next; }
      order.forEach((id, i) => { const n = node(id); n.x = 24 + i * GAP; n.y = Y0; });
    }
    function listStr() { const a = []; const seen = new Set(); let c = isD ? node(header).next : head; while (c != null && !seen.has(c) && c !== trailer) { seen.add(c); a.push(node(c).v); c = node(c).next; } return a.join(' → ') || '(ว่าง)'; }
    function nodeAt(p) { let c = head; for (let i = 1; i < p; i++) c = node(c).next; return c; }
    function reset() {
      pd.nodes.clear(); pd.tags.clear(); head = null; N = 0;
      if (isD) {
        header = ++nid; trailer = ++nid;
        pd.add({ id: header, v: 'H', dummy: true, next: trailer, prev: null }); pd.add({ id: trailer, v: 'T', dummy: true, next: null, prev: header });
        pd.tag('header', header, 'fixed'); pd.tag('trailer', trailer, 'fixed');
        let last = header;
        INIT.forEach(v => { const id = ++nid; pd.add({ id, v, prev: last, next: trailer }); node(last).next = id; node(trailer).prev = id; last = id; N++; });
      } else {
        let last = null;
        INIT.forEach(v => { const id = ++nid; pd.add({ id, v, next: null }); if (last) node(last).next = id; else head = id; last = id; N++; });
        if (mode === 'circular' && last) node(last).next = head;
        pd.tag('head', head, 'fixed');
      }
      layout(); pd.render(); cp.set(['# เลือกคำสั่งด้านบนเพื่อดูโค้ด']); log.clear();
      st.innerHTML = `ลิสต์ปัจจุบัน: <b>${listStr()}</b> (N = ${N}) — ลองติ๊ก “ทีละขั้น” เพื่อดูการเปลี่ยน pointer ช้าๆ`;
    }
    const finish = (msg) => { pd.nodes.forEach(n => (n.cls = '')); ['prev', 'cur', 'newPtr', 'newNode', 'old'].forEach(t => pd.tag(t)); layout(); pd.render(); st.innerHTML = msg + ` &nbsp;→ ลิสต์: <b>${listStr()}</b> (N = ${N})`; log.add(`→ ${listStr()}`, 'o'); };
    const say = (h, msg) => { cp.hl(h); st.innerHTML = msg; };

    /* ---- singly ---- */
    const S_INS = ['def ListInsert(self, pos, newItem):', '    if (pos > 0 and pos <= self.N+1):', '        newPtr = self.NodeL(newItem)', '        if (pos == 1):', '            if (self.head == None):', '                self.head = newPtr', '            else:', '                newPtr.Next = self.head', '                self.head = newPtr', '        else:', '            prev = self.head', '            i = 1', '            while (prev != None) and (i != pos-1):', '                prev = prev.Next', '                i = i + 1', '            newPtr.Next = prev.Next    # (1)', '            prev.Next = newPtr         # (2)', '        self.N = self.N + 1', '        return True', '    else:', '        return False'];
    const S_REM = ['def remove(self, pos):', '    if not(pos > 0 and pos <= self.N):', '        return False', '    if (pos == 1):', '        cur = self.head', '        self.head = cur.Next       # ข้ามโหนดแรก', '    else:', '        prev = self.head', '        for i in range(pos-2):', '            prev = prev.Next', '        cur = prev.Next            # โหนดที่จะลบ', '        prev.Next = cur.Next       # ข้าม cur', '    self.N = self.N - 1', '    return True'];
    /* ---- circular ---- */
    const C_INS = ['def insert(self, pos, newItem):', '    newNode = NodeL(newItem)', '    if self.head == None:          # ลิสต์ว่าง', '        newNode.next = newNode     # ชี้กลับหาตัวเอง', '        self.head = newNode', '    else:', '        cur = self.head', '        steps = pos-2 if pos > 1 else self.N-1', '        for i in range(steps):     # เดินไปโหนดก่อนตำแหน่ง pos', '            cur = cur.next', '        newNode.next = cur.next    # (1)', '        cur.next = newNode         # (2)', '        if pos == 1:', '            self.head = newNode', '    self.N += 1'];
    const C_REM = ['def remove(self, pos):', '    cur = self.head', '    steps = pos-2 if pos > 1 else self.N-1', '    for i in range(steps):         # เดินไปโหนดก่อนตัวที่จะลบ', '        cur = cur.next', '    old = cur.next                 # โหนดที่จะถูกลบ', '    if old == cur:                 # เหลือโหนดเดียว', '        self.head = None', '    else:', '        cur.next = old.next        # ข้ามโหนด old', '        if pos == 1:', '            self.head = old.next', '    self.N -= 1'];
    /* ---- doubly ---- */
    const D_INS = ['def insert(self, pos, newItem):', '    cur = self.header', '    for i in range(pos):           # เดินไปโหนดตำแหน่ง pos', '        cur = cur.next', '    newNode = NodeDLL(newItem)', '    newNode.next = cur             # (1)', '    newNode.prev = cur.prev        # (2)', '    cur.prev.next = newNode        # (3)', '    cur.prev = newNode             # (4)', '    self.N += 1'];
    const D_REM = ['def remove(self, pos):', '    if pos < 1 or pos > self.N: return False', '    cur = self.header', '    for i in range(pos):', '        cur = cur.next', '    cur.prev.next = cur.next       # (1)', '    cur.next.prev = cur.prev       # (2)', '    self.N -= 1', '    return True'];

    async function insert(p, v) {
      v = parseVals(v)[0] ?? v;
      log.add(`insert(${p}, ${show(v)})`);
      if (N >= 8) { st.innerHTML = 'เพื่อให้ภาพไม่ล้นจอ จำกัดไว้ไม่เกิน 8 โหนด'; return; }
      if (mode === 'singly') return sInsert(p, v);
      if (mode === 'circular') return cInsert(p, v);
      return dInsert(p, v);
    }
    async function remove(p) {
      log.add(`remove(${p})`);
      if (mode === 'singly') return sRemove(p);
      if (mode === 'circular') return cRemove(p);
      return dRemove(p);
    }
    const floatX = p => Math.max(8, 24 + (p - 1) * GAP - GAP / 2);

    async function sInsert(p, v) {
      cp.set(S_INS); say(1, `ตรวจ: 0 < ${p} ≤ N+1 = ${N + 1} ?`); await step.wait(0.6);
      if (!(p > 0 && p <= N + 1)) { say([19, 20], '❌ ตำแหน่งไม่ถูกต้อง → return False'); log.add('→ False', 'e'); return; }
      const id = ++nid; pd.add({ id, v, next: null, x: floatX(p), y: YF, cls: 'new' }); pd.tag('newPtr', id, 'alt'); pd.render();
      say(2, `สร้างโหนดใหม่เก็บ ${show(v)} (newPtr ชี้อยู่) — ตอนนี้ next ยังเป็น None`); await step.wait();
      if (p === 1) {
        say(3, 'pos == 1 → แทรกที่หัวลิสต์'); await step.wait(0.6);
        if (head == null) { say([4, 5], 'ลิสต์ว่าง → self.head = newPtr'); head = id; pd.tag('head', id, 'fixed'); pd.render(); await step.wait(); }
        else {
          say(7, 'newPtr.Next = self.head : ให้โหนดใหม่ชี้ไปโหนดแรกเดิมก่อน'); node(id).next = head; pd.flash.add(id + '>'); pd.render(); await step.wait();
          say(8, 'self.head = newPtr : ย้าย head มาที่โหนดใหม่'); head = id; pd.tag('head', id, 'fixed'); pd.render(); await step.wait();
        }
      } else {
        say(10, 'prev = self.head : เริ่มเดินจากโหนดแรก'); let prev = head; pd.tag('prev', prev, 'alt2'); node(prev).cls = 'cur'; pd.render(); await step.wait();
        let i = 1; say(11, 'i = 1');
        while (i !== p - 1) {
          say(12, `i (${i}) ≠ pos−1 (${p - 1}) → เดินต่อ`); await step.wait(0.6);
          node(prev).cls = ''; prev = node(prev).next; node(prev).cls = 'cur'; pd.tag('prev', prev, 'alt2'); say(13, 'prev = prev.Next'); pd.render(); await step.wait(0.8);
          i++; say(14, `i = ${i}`); await step.wait(0.4);
        }
        say(12, `i == pos−1 = ${p - 1} → หยุด prev อยู่ที่โหนด ${show(node(prev).v)} (โหนดก่อนตำแหน่งที่จะแทรก)`); await step.wait();
        node(id).next = node(prev).next; pd.flash.add(id + '>'); pd.render();
        say(15, `(1) newPtr.Next = prev.Next : โหนดใหม่ชี้ไปที่ ${node(id).next ? show(node(node(id).next).v) : 'None'} ก่อน — ห้ามสลับลำดับกับขั้น (2) ไม่งั้นจะหาโหนดที่เหลือไม่เจอ!`); await step.wait();
        node(prev).next = id; pd.flash.add(prev + '>'); pd.render();
        say(16, `(2) prev.Next = newPtr : โหนด ${show(node(prev).v)} ชี้มาที่โหนดใหม่`); await step.wait();
      }
      N++; say(17, 'self.N += 1'); finish(`✅ แทรก ${show(v)} ที่ตำแหน่ง ${p} สำเร็จ (ไม่ต้องเลื่อนข้อมูลเลย แต่ต้องเดินหา prev)`);
    }
    async function sRemove(p) {
      cp.set(S_REM); say(1, `ตรวจ: 0 < ${p} ≤ N = ${N} ?`); await step.wait(0.6);
      if (!(p > 0 && p <= N)) { say(2, '❌ ตำแหน่งไม่ถูกต้อง (หรือลิสต์ว่าง) → return False'); log.add('→ False', 'e'); return; }
      let cur;
      if (p === 1) {
        say([3, 4], 'pos == 1 → cur = self.head (โหนดแรกคือตัวที่จะลบ)'); cur = head; node(cur).cls = 'del'; pd.tag('cur', cur, 'alt2'); pd.render(); await step.wait();
        head = node(cur).next; pd.tag('head', head, 'fixed'); node(cur).y = YF; pd.render();
        say(5, 'self.head = cur.Next : ย้าย head ไปโหนดที่สอง — โหนดเดิมหลุดออกจากลิสต์'); await step.wait();
      } else {
        let prev = head; pd.tag('prev', prev, 'alt2'); node(prev).cls = 'cur'; pd.render(); say(7, 'prev = self.head'); await step.wait();
        for (let i = 0; i < p - 2; i++) { node(prev).cls = ''; prev = node(prev).next; node(prev).cls = 'cur'; pd.tag('prev', prev, 'alt2'); pd.render(); say([8, 9], `prev = prev.Next (รอบที่ ${i + 1} จาก ${p - 2})`); await step.wait(0.8); }
        cur = node(prev).next; node(cur).cls = 'del'; pd.tag('cur', cur, 'alt'); pd.render(); say(10, `cur = prev.Next → โหนด ${show(node(cur).v)} คือตัวที่จะลบ`); await step.wait();
        node(prev).next = node(cur).next; pd.flash.add(prev + '>'); node(cur).y = YF; pd.render();
        say(11, `prev.Next = cur.Next : โหนด ${show(node(prev).v)} ข้ามไปชี้ ${node(prev).next ? show(node(node(prev).next).v) : 'None'} แทน`); await step.wait();
      }
      pd.del(cur); N--; say([12, 13], 'self.N −= 1 (ใน Python โหนดที่ไม่มีใครชี้จะถูก garbage collector เก็บเอง)'); pd.render(); await step.wait(0.5);
      if (!head) pd.tag('head', null, 'fixed');
      finish(`✅ ลบตำแหน่ง ${p} สำเร็จ`);
    }
    async function cInsert(p, v) {
      cp.set(C_INS);
      if (!(p > 0 && p <= N + 1)) { st.innerHTML = `❌ ตำแหน่งต้องอยู่ระหว่าง 1 ถึง ${N + 1}`; log.add('→ ตำแหน่งไม่ถูกต้อง', 'e'); return; }
      const id = ++nid; pd.add({ id, v, next: null, x: p === 1 ? 8 : floatX(p), y: YF, cls: 'new' }); pd.tag('newNode', id, 'alt'); pd.render();
      say(1, `สร้าง newNode เก็บ ${show(v)}`); await step.wait();
      if (head == null) {
        say(2, 'ลิสต์ว่าง'); await step.wait(0.5);
        node(id).next = id; pd.flash.add(id + '>'); pd.render(); say(3, 'newNode.next = newNode : ชี้กลับหาตัวเอง (วงกลมที่มีโหนดเดียว)'); await step.wait();
        head = id; pd.tag('head', id, 'fixed'); pd.render(); say(4, 'self.head = newNode'); await step.wait();
      } else {
        let cur = head; pd.tag('cur', cur, 'alt2'); node(cur).cls = 'cur'; pd.render(); say(6, 'cur = self.head'); await step.wait(0.7);
        const steps = p > 1 ? p - 2 : N - 1;
        say(7, `steps = ${p > 1 ? 'pos − 2' : 'N − 1'} = ${steps} ${p === 1 ? '(แทรกหน้าสุด ต้องไปหาโหนดสุดท้าย เพราะมันชี้มาที่ head)' : ''}`); await step.wait();
        for (let i = 0; i < steps; i++) { node(cur).cls = ''; cur = node(cur).next; node(cur).cls = 'cur'; pd.tag('cur', cur, 'alt2'); pd.render(); say([8, 9], `cur = cur.next (${i + 1}/${steps})`); await step.wait(0.8); }
        node(id).next = node(cur).next; pd.flash.add(id + '>'); pd.render(); say(10, `(1) newNode.next = cur.next → ชี้ไปที่ ${show(node(node(id).next).v)}`); await step.wait();
        node(cur).next = id; pd.flash.add(cur + '>'); pd.render(); say(11, `(2) cur.next = newNode`); await step.wait();
        if (p === 1) { head = id; pd.tag('head', id, 'fixed'); pd.render(); say([12, 13], 'pos == 1 → self.head = newNode'); await step.wait(); }
      }
      N++; say(14, 'self.N += 1'); finish(`✅ แทรก ${show(v)} ที่ตำแหน่ง ${p}`);
    }
    async function cRemove(p) {
      cp.set(C_REM);
      if (N === 0) { st.innerHTML = '❌ ลิสต์ว่าง'; log.add('→ ลิสต์ว่าง', 'e'); return; }
      if (!(p > 0 && p <= N)) { st.innerHTML = `❌ ตำแหน่งต้องอยู่ระหว่าง 1 ถึง ${N}`; log.add('→ ตำแหน่งไม่ถูกต้อง', 'e'); return; }
      let cur = head; pd.tag('cur', cur, 'alt2'); node(cur).cls = 'cur'; pd.render(); say(1, 'cur = self.head'); await step.wait(0.7);
      const steps = p > 1 ? p - 2 : N - 1; say(2, `steps = ${steps}`); await step.wait(0.5);
      for (let i = 0; i < steps; i++) { node(cur).cls = ''; cur = node(cur).next; node(cur).cls = 'cur'; pd.tag('cur', cur, 'alt2'); pd.render(); say([3, 4], `cur = cur.next (${i + 1}/${steps})`); await step.wait(0.8); }
      const old = node(cur).next; node(old).cls = 'del'; pd.tag('old', old, 'alt'); pd.render(); say(5, `old = cur.next → โหนด ${show(node(old).v)}`); await step.wait();
      if (old === cur) { head = null; pd.tag('head', null, 'fixed'); say([6, 7], 'old == cur → เหลือโหนดเดียว ลิสต์จะว่าง'); }
      else {
        node(cur).next = node(old).next; pd.flash.add(cur + '>'); node(old).y = YF; pd.render(); say(9, 'cur.next = old.next : ข้ามโหนด old'); await step.wait();
        if (p === 1) { head = node(old).next; pd.tag('head', head, 'fixed'); say([10, 11], 'ลบตัวแรก → self.head = old.next'); }
      }
      pd.render(); await step.wait(0.6); pd.del(old); N--; finish(`✅ ลบตำแหน่ง ${p} สำเร็จ`);
    }
    async function dInsert(p, v) {
      cp.set(D_INS);
      if (!(p >= 1 && p <= N + 1)) { st.innerHTML = `❌ ตำแหน่งต้องอยู่ระหว่าง 1 ถึง ${N + 1}`; log.add('→ ตำแหน่งไม่ถูกต้อง', 'e'); return; }
      let cur = header; pd.tag('cur', cur, 'alt2'); pd.render(); say(1, 'cur = self.header'); await step.wait(0.7);
      for (let i = 0; i < p; i++) { cur = node(cur).next; pd.tag('cur', cur, 'alt2'); pd.nodes.forEach(n => (n.cls = '')); node(cur).cls = 'cur'; pd.render(); say([2, 3], `cur = cur.next (${i + 1}/${p})`); await step.wait(0.7); }
      say(3, `cur หยุดที่ ${cur === trailer ? 'trailer' : 'โหนด ' + show(node(cur).v)} → จะแทรกโหนดใหม่ “ก่อน” cur`); await step.wait(0.6);
      const id = ++nid; const pv = node(node(cur).prev);
      pd.add({ id, v, next: null, prev: null, x: (pv.x + node(cur).x) / 2, y: YF, cls: 'new' }); pd.tag('newNode', id, 'alt'); pd.render(); say(4, `สร้าง newNode เก็บ ${show(v)}`); await step.wait();
      node(id).next = cur; pd.flash.add(id + '>'); pd.render(); say(5, '(1) newNode.next = cur'); await step.wait();
      node(id).prev = node(cur).prev; pd.flash.add(id + '<'); pd.render(); say(6, '(2) newNode.prev = cur.prev'); await step.wait();
      const before = node(cur).prev; node(before).next = id; pd.flash.add(before + '>'); pd.render(); say(7, `(3) cur.prev.next = newNode : โหนดก่อนหน้า (${before === header ? 'header' : show(node(before).v)}) ชี้มาโหนดใหม่`); await step.wait();
      node(cur).prev = id; pd.flash.add(cur + '<'); pd.render(); say(8, '(4) cur.prev = newNode : ครบ 4 pointer!'); await step.wait();
      N++; say(9, 'self.N += 1'); finish(`✅ แทรก ${show(v)} ที่ตำแหน่ง ${p}`);
    }
    async function dRemove(p) {
      cp.set(D_REM); say(1, `ตรวจ 1 ≤ ${p} ≤ N = ${N}`); await step.wait(0.6);
      if (p < 1 || p > N) { say(1, '❌ ตำแหน่งไม่ถูกต้อง / ลิสต์ว่าง → return False'); log.add('→ False', 'e'); return; }
      let cur = header; pd.tag('cur', cur, 'alt2'); pd.render(); say(2, 'cur = self.header'); await step.wait(0.6);
      for (let i = 0; i < p; i++) { cur = node(cur).next; pd.tag('cur', cur, 'alt2'); pd.render(); say([3, 4], `cur = cur.next (${i + 1}/${p})`); await step.wait(0.7); }
      node(cur).cls = 'del'; pd.render(); say(4, `cur อยู่ที่โหนด ${show(node(cur).v)} = ตัวที่จะลบ`); await step.wait();
      const a = node(cur).prev, b = node(cur).next;
      node(a).next = b; pd.flash.add(a + '>'); pd.render(); say(5, '(1) cur.prev.next = cur.next : โหนดก่อนหน้าข้าม cur ไป'); await step.wait();
      node(b).prev = a; pd.flash.add(b + '<'); node(cur).y = YF; pd.render(); say(6, '(2) cur.next.prev = cur.prev : โหนดถัดไปชี้ย้อนข้าม cur'); await step.wait();
      pd.del(cur); N--; say([7, 8], 'N −= 1 → cur ไม่มีใครชี้แล้ว'); finish(`✅ ลบตำแหน่ง ${p} สำเร็จ (เปลี่ยนแค่ 2 pointer)`);
    }
    reset();
    addEventListener('resize', () => pd.render());
  };

  /* ---------- polynomial addition ---------- */
  W.poly = root => {
    const wb = shell(root, 'บวกพหุนามด้วย Linked List (f3 = f1 + f2)', 'ตัวชี้ a, b เดินไปพร้อมกันตามเลขชี้กำลังจากมากไปน้อย');
    const i1 = txt('2 12, 2 7, 1 0', 170), i2 = txt('7 12, -3 9, 10 5', 170);
    const bs = btn('ก้าวถัดไป ▶', () => stepOnce(), 'p'), ba = btn('เล่นอัตโนมัติ', () => auto()), br = btn('เริ่มใหม่', () => reset());
    wb.append(el('div', { class: 'ctrls' }, lab('f1 (coef exp, …)', i1), lab('f2', i2)), el('div', { class: 'ctrls' }, bs, ba, br));
    const box = el('div', { style: 'display:grid;gap:14px' }); wb.append(box);
    const st = el('div', { class: 'status' }); wb.append(st);
    let A, B, C, ia, ib, timer, done;
    const parse = s => s.split(',').map(t => t.trim().split(/\s+/).map(Number)).filter(t => t.length === 2 && !t.some(isNaN)).sort((x, y) => y[1] - x[1]);
    const term = ([c, e], first) => { const s = c < 0 ? ' − ' : first ? '' : ' + '; const a = Math.abs(c); return s + (e === 0 ? a : (a === 1 ? '' : a) + 'x' + (e === 1 ? '' : sup(e))); };
    const polyStr = L => L.length ? L.map((t, i) => term(t, i === 0)).join('') : '0';
    function row(name, L, ptr, ptrName, hl) {
      const r = el('div', { class: 'll' }, el('span', { class: 'lbl', style: 'min-width:28px' }, name));
      L.forEach((t, i) => {
        const wrap = el('div', { style: 'position:relative;display:flex;align-items:center' });
        const nd = el('div', { class: 'node' + (hl === i ? ' new' : '') + (i === L.length - 1 && name === 'f3' && hl === i ? ' popin' : '') }, el('span', {}, t[0]), el('span', { style: 'min-width:30px' }, t[1]), el('span', {}, i === L.length - 1 ? 'Φ' : '•'));
        if (ptr === i) wrap.append(el('div', { class: 'pd', style: 'position:absolute;left:50%;top:-24px' }, el('span', { class: 'ptag alt2', style: 'position:relative;transform:translateX(-50%);display:inline-block' }, ptrName)));
        wrap.append(nd); r.append(wrap);
        if (i < L.length - 1) r.append(el('div', { class: 'arrow' }));
      });
      if (!L.length) r.append(el('span', { class: 'null' }, 'Φ (ว่าง)'));
      if (ptr != null && ptr >= L.length && name !== 'f3') r.append(el('span', { class: 'pill', style: 'margin-left:10px' }, ptrName + ' = Φ (หมดแล้ว)'));
      return el('div', {}, el('div', { class: 'small muted', style: 'margin-bottom:16px' }, `${name}(x) = ${polyStr(L)}`), r);
    }
    function render(hlC) { box.innerHTML = ''; box.append(row('f1', A, ia, 'a'), row('f2', B, ib, 'b'), row('f3', C, null, '', hlC)); }
    function reset() { clearInterval(timer); timer = null; ba.textContent = 'เล่นอัตโนมัติ'; A = parse(i1.value); B = parse(i2.value); C = []; ia = 0; ib = 0; done = false; bs.disabled = false; render(); st.innerHTML = 'กด “ก้าวถัดไป” — เปรียบเทียบ a.exponent กับ b.exponent'; }
    function stepOnce() {
      if (done) return;
      if (ia >= A.length && ib >= B.length) { done = true; bs.disabled = true; clearInterval(timer); st.innerHTML = `🎉 เสร็จ! f3(x) = <b>${polyStr(C)}</b>`; return; }
      if (ia < A.length && ib < B.length) {
        const a = A[ia], b = B[ib];
        if (a[1] === b[1]) { const s = a[0] + b[0]; if (s !== 0) C.push([s, a[1]]); st.innerHTML = `<b>CASE 1</b>: a.exp (${a[1]}) == b.exp (${b[1]}) → สร้างโหนดใหม่ c: coef = ${a[0]} + (${b[0]}) = ${s}, exp = ${a[1]}${s === 0 ? ' — ผลรวมเป็น 0 จึงไม่ต้องสร้างโหนด' : ''} แล้วเลื่อนทั้ง a และ b`; ia++; ib++; }
        else if (a[1] < b[1]) { C.push([...b]); st.innerHTML = `<b>CASE 2</b>: a.exp (${a[1]}) < b.exp (${b[1]}) → คัดลอกโหนดของ b ไปต่อท้าย f3 แล้วเลื่อน b`; ib++; }
        else { C.push([...a]); st.innerHTML = `<b>CASE 3</b>: a.exp (${a[1]}) > b.exp (${b[1]}) → คัดลอกโหนดของ a ไปต่อท้าย f3 แล้วเลื่อน a`; ia++; }
      } else if (ia < A.length) { C.push([...A[ia]]); st.innerHTML = 'f2 หมดแล้ว → คัดลอกโหนดที่เหลือของ f1 ต่อท้าย'; ia++; }
      else { C.push([...B[ib]]); st.innerHTML = 'f1 หมดแล้ว → คัดลอกโหนดที่เหลือของ f2 ต่อท้าย'; ib++; }
      render(C.length - 1);
    }
    function auto() { if (timer) { clearInterval(timer); timer = null; ba.textContent = 'เล่นอัตโนมัติ'; return; } if (done) reset(); ba.textContent = 'หยุด ⏸'; timer = setInterval(stepOnce, 1300); }
    i1.onchange = reset; i2.onchange = reset; reset();
  };

  /* ---------- browser history (Back / Forward) with a doubly linked list ---------- */
  W.history = root => {
    const wb = shell(root, 'ตัวอย่างการใช้ Doubly Linked List: ปุ่ม Back / Forward ของเบราว์เซอร์', 'visit = แทรกโหนดหลัง cur · Back = cur.prev · Forward = cur.next');
    const url = txt('cmu.ac.th', 150);
    const bv = btn('visit(url)', () => visit(), 'p'), bb = btn('◀ Back', () => back()), bf = btn('Forward ▶', () => fwd());
    wb.append(el('div', { class: 'ctrls' }, lab('URL', url), bv, bb, bf));
    const row = el('div', { class: 'll', style: 'margin:34px 0 12px;row-gap:34px' }); wb.append(row);
    const st = el('div', { class: 'status' }); wb.append(st);
    const samples = ['google.com', 'youtube.com', 'github.com', 'python.org', 'visualgo.net', 'wikipedia.org'];
    let pages = ['home'], cur = 0;
    function draw() {
      row.innerHTML = ''; row.append(el('span', { class: 'lbl' }, 'header'));
      pages.forEach((p, i) => {
        row.append(el('div', { class: 'arrow both' }));
        const wrap = el('div', { style: 'position:relative' });
        if (i === cur) wrap.append(el('span', { class: 'pill', style: 'position:absolute;top:-30px;left:50%;transform:translateX(-50%);white-space:nowrap' }, 'cur'));
        wrap.append(el('div', { class: 'node' + (i === cur ? ' cur' : '') }, el('span', {}, p)));
        row.append(wrap);
      });
      row.append(el('div', { class: 'arrow both' }), el('span', { class: 'lbl', style: 'margin-left:6px' }, 'trailer'));
      bb.disabled = cur === 0; bf.disabled = cur === pages.length - 1;
    }
    function visit() {
      const u = url.value.trim() || 'page'; const cut = pages.length - 1 - cur;
      pages = pages.slice(0, cur + 1); pages.push(u); cur++;
      if (pages.length > 6) { pages.shift(); cur--; }
      st.innerHTML = `visit("${u}") → แทรกโหนดใหม่ต่อจาก cur` + (cut ? ` และตัดโหนดฝั่ง Forward ทิ้ง ${cut} โหนด (ประวัติที่ย้อนกลับมาแล้วไปหน้าใหม่จะหายไป)` : '') + ' แล้วย้าย cur ไปที่โหนดใหม่';
      url.value = samples[Math.floor(Math.random() * samples.length)]; draw();
    }
    function back() { if (cur > 0) { cur--; st.innerHTML = `Back → cur = cur.prev = "${pages[cur]}" ใช้เวลา O(1) เพราะมีตัวชี้ prev`; draw(); } }
    function fwd() { if (cur < pages.length - 1) { cur++; st.innerHTML = `Forward → cur = cur.next = "${pages[cur]}" ใช้เวลา O(1)`; draw(); } }
    draw(); st.innerHTML = 'ลอง visit หลายๆ หน้า แล้วกด Back / Forward จากนั้นลอง visit หน้าใหม่ตอนที่ย้อนกลับมาแล้ว';
  };
})();
