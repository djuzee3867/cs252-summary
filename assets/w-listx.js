/* =========================================================
   Widget: lltrace — step through exam-style functions on
   pointer-based lists (singly / doubly header-trailer / circular)
   and watch cur / prev move node by node.
   Used by list-exam.html (local only, not published).
   ========================================================= */
(function () {
  const parse = s => String(s).split(',').map(x => x.trim()).filter(x => x !== '').map(x => (isNaN(+x) ? x.replace(/^['"]|['"]$/g, '') : +x));
  const arg = s => { s = String(s).trim().replace(/^['"]|['"]$/g, ''); return s === '' ? null : isNaN(+s) ? s : +s; };
  const rep = v => (v == null ? 'None' : typeof v === 'string' ? `'${v}'` : String(v));
  const eq = (a, b) => String(a) === String(b);

  /* ---------- list model on top of PD nodes ---------- */
  function Model(pd, type, vals) {
    const M = { type, head: null, header: null, trailer: null, N: 0, nid: 0, removed: new Set(), fresh: new Set() };
    M.n = id => pd.get(id);
    M.v = id => M.n(id).v;
    M.nx = id => M.n(id).next;
    M.pv = id => M.n(id).prev;
    M.mk = v => { const id = ++M.nid; pd.add({ id, v, next: null, prev: null }); M.fresh.add(id); return id; };
    if (type === 'd') {
      M.header = ++M.nid; M.trailer = ++M.nid;
      pd.add({ id: M.header, v: 'H', dummy: true, next: M.trailer, prev: null });
      pd.add({ id: M.trailer, v: 'T', dummy: true, next: null, prev: M.header });
      let last = M.header;
      vals.forEach(v => { const id = ++M.nid; pd.add({ id, v, prev: last, next: M.trailer }); M.n(last).next = id; M.n(M.trailer).prev = id; last = id; M.N++; });
    } else {
      let last = null;
      vals.forEach(v => { const id = ++M.nid; pd.add({ id, v, next: null }); if (last) M.n(last).next = id; else M.head = id; last = id; M.N++; });
      if (type === 'c' && last) M.n(last).next = M.head;
    }
    M.order = () => {
      const out = [], seen = new Set();
      let c = type === 'd' ? M.header : M.head;
      while (c != null && !seen.has(c)) { seen.add(c); out.push(c); c = M.nx(c); }
      return out;
    };
    M.str = () => {
      const o = M.order().filter(id => !M.n(id).dummy).map(id => rep(M.v(id)));
      return '[' + o.join(', ') + ']' + (type === 'c' && o.length ? ' ↺' : '');
    };
    return M;
  }

  /* ---------- the functions ---------- */
  const P = {
    /* ===== singly ===== */
    s_find: {
      type: 's', title: 'Singly · find(key) → ตำแหน่งแรกที่เจอ / -1', init: '20,40,60,40', args: [['key', '40']], tags: ['cur'],
      code: ['def find(self, key):', '    cur = self.head', '    pos = 1', '    while cur != None:', '        if cur.item == key:', '            return pos', '        cur = cur.next', '        pos = pos + 1', '    return -1'],
      *run(M, [key]) {
        let cur, pos; const S = (ln, msg) => ({ ln, msg, tags: { cur }, vars: { pos } });
        cur = M.head; yield S(1, 'เริ่มที่โหนดแรก (head)');
        pos = 1; yield S(2, 'โหนดแรกคือตำแหน่ง 1');
        while (true) {
          yield S(3, cur == null ? 'cur เป็น None แล้ว → ออกจากลูป' : `cur ชี้ ${rep(M.v(cur))} (ยังไม่ใช่ None) → ทำในลูป`);
          if (cur == null) break;
          const hit = eq(M.v(cur), key);
          yield S(4, `${rep(M.v(cur))} == ${rep(key)} ? → ${hit ? '<b>จริง</b>' : 'ไม่จริง'}`);
          if (hit) { yield S(5, `เจอที่ตำแหน่ง ${pos} → return ทันที`); return { ret: pos }; }
          cur = M.nx(cur); yield S(6, 'เลื่อน cur ไปโหนดถัดไป');
          pos++; yield S(7, `pos = ${pos}`);
        }
        yield S(8, 'เดินครบทุกโหนดแล้วไม่เจอ'); return { ret: -1 };
      },
    },
    s_count: {
      type: 's', title: 'Singly · countAndLast(key) → พิมพ์จำนวน + คืนตำแหน่งสุดท้าย', init: '50,12,50,80', args: [['key', '50']], tags: ['cur'],
      code: ['def countAndLast(self, key):', '    count = 0', '    last = None', '    pos = 1', '    cur = self.head', '    while cur != None:', '        if cur.item == key:', '            count = count + 1', '            last = pos', '        cur = cur.next', '        pos = pos + 1', '    if count > 0:', '        print(count)', '    return last'],
      *run(M, [key]) {
        let cur, pos, count, last; const S = (ln, msg, print) => ({ ln, msg, print, tags: { cur }, vars: { pos, count, last: last === undefined ? undefined : rep(last) } });
        count = 0; yield S(1, 'ตัวนับเริ่มที่ 0');
        last = null; yield S(2, 'ยังไม่เจอ → last = None');
        pos = 1; yield S(3, 'ตำแหน่งเริ่มที่ 1');
        cur = M.head; yield S(4, 'เริ่มที่โหนดแรก');
        while (true) {
          yield S(5, cur == null ? 'cur เป็น None → ออกจากลูป' : `cur ชี้ ${rep(M.v(cur))} → ทำในลูป`);
          if (cur == null) break;
          const hit = eq(M.v(cur), key);
          yield S(6, `${rep(M.v(cur))} == ${rep(key)} ? → ${hit ? '<b>จริง</b>' : 'ไม่จริง'}`);
          if (hit) { count++; yield S(7, `count = ${count}`); last = pos; yield S(8, `จำตำแหน่งล่าสุดที่เจอ last = ${pos} (เจอตัวหลังจะเขียนทับ)`); }
          cur = M.nx(cur); yield S(9, 'เลื่อน cur'); pos++; yield S(10, `pos = ${pos}`);
        }
        yield S(11, `count = ${count} ${count > 0 ? '> 0 → พิมพ์' : '→ ไม่พิมพ์อะไร'}`);
        if (count > 0) yield S(12, `พิมพ์ ${count}`, String(count));
        yield S(13, `คืนค่า last = ${rep(last)}`); return { ret: last };
      },
    },
    s_test: {
      type: 's', title: 'Singly · Test(x) → ตำแหน่งแรกที่หาร x ลงตัว / -1', init: '12,50,80,50,105', args: [['x', '5']], tags: ['cur'],
      code: ['def Test(self, x):', '    cur = self.head', '    pos = 1', '    while cur != None:', '        if cur.item % x == 0:', '            return pos', '        cur = cur.next', '        pos = pos + 1', '    return -1'],
      *run(M, [x]) {
        if (typeof x !== 'number' || x === 0) return { ret: null, msg: 'x ต้องเป็นตัวเลขที่ไม่ใช่ 0' };
        let cur, pos; const S = (ln, msg) => ({ ln, msg, tags: { cur }, vars: { pos } });
        cur = M.head; yield S(1, 'เริ่มที่โหนดแรก'); pos = 1; yield S(2, 'pos = 1');
        while (true) {
          yield S(3, cur == null ? 'cur เป็น None → ออกจากลูป' : `cur ชี้ ${rep(M.v(cur))} → ทำในลูป`);
          if (cur == null) break;
          const v = M.v(cur); const hit = typeof v === 'number' && v % x === 0;
          yield S(4, `${rep(v)} % ${x} = ${typeof v === 'number' ? v % x : '?'} → ${hit ? '<b>หารลงตัว</b>' : 'ไม่ลงตัว'}`);
          if (hit) { yield S(5, `คืนตำแหน่ง ${pos}`); return { ret: pos }; }
          cur = M.nx(cur); yield S(6, 'เลื่อน cur'); pos++; yield S(7, `pos = ${pos}`);
        }
        yield S(8, 'ไม่มีค่าไหนหาร x ลงตัว'); return { ret: -1 };
      },
    },
    s_removeKey: {
      type: 's', title: 'Singly · removeKey(key) → ลบโหนดแรกที่มีค่า key', init: 'a,b,c,b', args: [['key', 'c']], tags: ['prev', 'cur'],
      code: ['def removeKey(self, key):', '    prev = None', '    cur = self.head', '    while cur != None and cur.item != key:', '        prev = cur', '        cur = cur.next', '    if cur == None:              # ไม่พบ key', '        return False', '    if prev == None:             # ลบโหนดแรก', '        self.head = cur.next', '    else:', '        prev.next = cur.next     # ข้าม cur', '    self.N = self.N - 1', '    return True'],
      *run(M, [key]) {
        let prev, cur; const S = (ln, msg, flash) => ({ ln, msg, flash, tags: { prev, cur }, vars: { N: M.N } });
        prev = null; yield S(1, 'prev ตามหลัง cur หนึ่งโหนด (ตอนนี้ยังไม่มี)');
        cur = M.head; yield S(2, 'cur เริ่มที่โหนดแรก');
        while (true) {
          const go = cur != null && !eq(M.v(cur), key);
          yield S(3, cur == null ? 'cur เป็น None → หยุด' : go ? `${rep(M.v(cur))} ไม่ใช่ ${rep(key)} → เดินต่อ` : `เจอ ${rep(key)} → หยุดเดิน`);
          if (!go) break;
          prev = cur; yield S(4, 'prev ขยับมาที่ cur'); cur = M.nx(cur); yield S(5, 'cur ขยับไปข้างหน้า');
        }
        yield S(6, cur == null ? 'cur เป็น None = ไม่พบ' : 'cur ไม่ใช่ None = พบ');
        if (cur == null) { yield S(7, 'คืนค่า False'); return { ret: false }; }
        yield S(8, prev == null ? 'prev เป็น None แปลว่าตัวที่ลบคือโหนดแรก' : 'มี prev → ลบโหนดกลาง/ท้าย');
        if (prev == null) { M.head = M.nx(cur); M.removed.add(cur); yield S(9, 'ย้าย head ไปโหนดถัดจาก cur'); }
        else { yield S(10, ''); M.n(prev).next = M.nx(cur); M.removed.add(cur); yield S(11, 'prev ชี้ข้าม cur → cur หลุดจากลิสต์', [prev + '>']); }
        M.N--; yield S(12, `N = ${M.N}`); yield S(13, 'คืนค่า True'); return { ret: true };
      },
    },
    /* ===== doubly ===== */
    d_cgl: {
      type: 'd', title: 'Doubly · CountandGetLastIndex(key) (HW02 ข้อ 2)', init: 'A,B,C,A', args: [['key', 'A']], tags: ['cur'],
      code: ['def CountandGetLastIndex(self, key):', '    count = 0', '    last = None', '    pos = 1', '    cur = self.header.next', '    while cur != self.trailer:', '        if cur.item == key:', '            count = count + 1', '            last = pos', '        cur = cur.next', '        pos = pos + 1', '    if count > 0:', '        print(count)', '    return last'],
      *run(M, [key]) {
        let cur, pos, count, last; const S = (ln, msg, print) => ({ ln, msg, print, tags: { cur }, vars: { pos, count, last: last === undefined ? undefined : rep(last) } });
        count = 0; yield S(1, 'count = 0'); last = null; yield S(2, 'last = None'); pos = 1; yield S(3, 'pos = 1');
        cur = M.nx(M.header); yield S(4, 'เริ่มที่ <b>header.next</b> (โหนดข้อมูลตัวแรก ไม่ใช่ header ที่เป็น dummy)');
        while (true) {
          yield S(5, cur === M.trailer ? 'ถึง trailer แล้ว → ออกจากลูป' : `cur ชี้ ${rep(M.v(cur))} → ทำในลูป`);
          if (cur === M.trailer) break;
          const hit = eq(M.v(cur), key);
          yield S(6, `${rep(M.v(cur))} == ${rep(key)} ? → ${hit ? '<b>จริง</b>' : 'ไม่จริง'}`);
          if (hit) { count++; yield S(7, `count = ${count}`); last = pos; yield S(8, `last = ${pos}`); }
          cur = M.nx(cur); yield S(9, 'cur = cur.next'); pos++; yield S(10, `pos = ${pos}`);
        }
        yield S(11, count > 0 ? `count = ${count} > 0 → พิมพ์` : 'count = 0 → ไม่พิมพ์อะไร');
        if (count > 0) yield S(12, `พิมพ์ ${count}`, String(count));
        yield S(13, `คืนค่า ${rep(last)}`); return { ret: last };
      },
    },
    d_last: {
      type: 'd', title: 'Doubly · lastIndex(key) → เดินถอยหลังจาก trailer', init: 'A,B,C,A,B', args: [['key', 'B']], tags: ['cur'],
      code: ['def lastIndex(self, key):', '    pos = self.N', '    cur = self.trailer.prev', '    while cur != self.header:', '        if cur.item == key:', '            return pos', '        cur = cur.prev', '        pos = pos - 1', '    return None'],
      *run(M, [key]) {
        let cur, pos; const S = (ln, msg) => ({ ln, msg, tags: { cur }, vars: { pos } });
        pos = M.N; yield S(1, `โหนดสุดท้ายคือตำแหน่ง N = ${M.N}`);
        cur = M.pv(M.trailer); yield S(2, 'เริ่มที่ trailer.prev (โหนดข้อมูลตัวสุดท้าย)');
        while (true) {
          yield S(3, cur === M.header ? 'ถึง header แล้ว → ออกจากลูป' : `cur ชี้ ${rep(M.v(cur))} → ทำในลูป`);
          if (cur === M.header) break;
          const hit = eq(M.v(cur), key);
          yield S(4, `${rep(M.v(cur))} == ${rep(key)} ? → ${hit ? '<b>จริง</b>' : 'ไม่จริง'}`);
          if (hit) { yield S(5, `ตัวแรกที่เจอจากด้านหลัง = ตำแหน่งสุดท้ายในลิสต์ → คืน ${pos}`); return { ret: pos }; }
          cur = M.pv(cur); yield S(6, 'ถอยหลัง cur = cur.prev'); pos--; yield S(7, `pos = ${pos}`);
        }
        yield S(8, 'ไม่พบ'); return { ret: null };
      },
    },
    d_removeAll: {
      type: 'd', title: 'Doubly · removeAll(key) → ลบทุกโหนดที่เป็น key', init: 'A,B,A,A,C', args: [['key', 'A']], tags: ['cur', 'nxt'],
      code: ['def removeAll(self, key):', '    count = 0', '    cur = self.header.next', '    while cur != self.trailer:', '        nxt = cur.next                # จำโหนดถัดไปไว้ก่อน', '        if cur.item == key:', '            cur.prev.next = cur.next  # (1) p ข้าม cur', '            cur.next.prev = cur.prev  # (2) q ย้อนข้าม cur', '            self.N = self.N - 1', '            count = count + 1', '        cur = nxt', '    return count'],
      *run(M, [key]) {
        let cur, nxt, count; const S = (ln, msg, flash) => ({ ln, msg, flash, tags: { cur, nxt }, vars: { count, N: M.N } });
        count = 0; yield S(1, 'count = 0'); cur = M.nx(M.header); yield S(2, 'เริ่มที่ header.next');
        while (true) {
          yield S(3, cur === M.trailer ? 'ถึง trailer → จบ' : `cur ชี้ ${rep(M.v(cur))}`);
          if (cur === M.trailer) break;
          nxt = M.nx(cur); yield S(4, 'จำ nxt ไว้ก่อน เพราะถ้าลบ cur แล้วจะเดินต่อจาก nxt');
          const hit = eq(M.v(cur), key);
          yield S(5, `${rep(M.v(cur))} == ${rep(key)} ? → ${hit ? '<b>จริง → ลบ</b>' : 'ไม่จริง'}`);
          if (hit) {
            const p = M.pv(cur), q = M.nx(cur);
            M.n(p).next = q; yield S(6, 'โหนดก่อนหน้า (p) ชี้ข้ามไปหา q', [p + '>']);
            M.n(q).prev = p; M.removed.add(cur); yield S(7, 'โหนดถัดไป (q) ชี้ย้อนข้ามมาหา p → cur หลุดจากลิสต์', [q + '<']);
            M.N--; yield S(8, `N = ${M.N}`); count++; yield S(9, `count = ${count}`);
          }
          cur = nxt; yield S(10, 'ไปต่อที่ nxt');
        }
        yield S(11, `คืนค่า ${count}`); return { ret: count };
      },
    },
    d_insBefore: {
      type: 'd', title: 'Doubly · insertBeforeKey(key, newItem) → เปลี่ยน pointer 4 ตัว', init: 'B,C,X', args: [['key', 'X'], ['newItem', 'D']], tags: ['cur', 'newNode'],
      code: ['def insertBeforeKey(self, key, newItem):', '    cur = self.header.next', '    while cur != self.trailer and cur.item != key:', '        cur = cur.next', '    if cur == self.trailer:          # ไม่พบ key', '        return False', '    newNode = self.NodeDLL(newItem)', '    newNode.next = cur               # (1)', '    newNode.prev = cur.prev          # (2)', '    cur.prev.next = newNode          # (3)', '    cur.prev = newNode               # (4)', '    self.N = self.N + 1', '    return True'],
      *run(M, [key, item]) {
        let cur, newNode; const S = (ln, msg, flash) => ({ ln, msg, flash, tags: { cur, newNode }, vars: { N: M.N } });
        cur = M.nx(M.header); yield S(1, 'เริ่มที่ header.next');
        while (true) {
          const go = cur !== M.trailer && !eq(M.v(cur), key);
          yield S(2, cur === M.trailer ? 'ถึง trailer → หยุด' : go ? `${rep(M.v(cur))} ไม่ใช่ ${rep(key)} → เดินต่อ` : `เจอ ${rep(key)} → หยุด`);
          if (!go) break; cur = M.nx(cur); yield S(3, 'cur = cur.next');
        }
        yield S(4, cur === M.trailer ? 'cur คือ trailer = ไม่พบ key' : 'พบ key');
        if (cur === M.trailer) { yield S(5, 'คืน False'); return { ret: false }; }
        newNode = M.mk(item); yield S(6, `สร้างโหนดใหม่ ${rep(item)} (ยังไม่ต่อกับใคร)`);
        M.n(newNode).next = cur; yield S(7, '(1) โหนดใหม่ชี้ไปข้างหน้าที่ cur', [newNode + '>']);
        M.n(newNode).prev = M.pv(cur); yield S(8, '(2) โหนดใหม่ชี้ย้อนไปที่ cur.prev', [newNode + '<']);
        M.n(M.pv(cur)).next = newNode; M.fresh.delete(newNode); yield S(9, '(3) โหนดก่อน cur ชี้มาที่โหนดใหม่', [M.pv(cur) + '>']);
        M.n(cur).prev = newNode; yield S(10, '(4) cur ชี้ย้อนมาที่โหนดใหม่ (ต้องทำหลัง (3) เสมอ)', [cur + '<']);
        M.N++; yield S(11, `N = ${M.N}`); yield S(12, 'คืน True'); return { ret: true };
      },
    },
    /* ===== circular ===== */
    c_replace: {
      type: 'c', title: 'Circular · replace(pos, newItem) (HW02 ข้อ 3)', init: 'a,b,a,x,c', args: [['pos', '3'], ['newItem', 'Z']], tags: ['cur'],
      code: ['def replace(self, pos, newItem):', '    if self.head == None or pos < 1:', '        return                   # replace ไม่ได้', '    cur = self.head', '    for i in range(pos - 1):', '        cur = cur.next', '        if cur == self.head:     # วนกลับมาที่ head', '            return               # pos เกินจำนวนโหนด', '    cur.item = newItem'],
      *run(M, [pos, item]) {
        if (typeof pos !== 'number') return { ret: null, msg: 'pos ต้องเป็นตัวเลข' };
        let cur, i; const S = (ln, msg) => ({ ln, msg, tags: { cur }, vars: { pos, i } });
        const bad = M.head == null || pos < 1;
        yield S(1, M.head == null ? 'ลิสต์ว่าง' : pos < 1 ? `pos = ${pos} น้อยกว่า 1` : 'ลิสต์ไม่ว่าง และ pos ≥ 1 → ทำต่อ');
        if (bad) { yield S(2, 'replace ไม่ได้ → จบโดยไม่ทำอะไร'); return { ret: null }; }
        cur = M.head; yield S(3, 'เริ่มที่ head (ตำแหน่ง 1)');
        for (i = 0; i < pos - 1; i++) {
          yield S(4, `รอบ i = ${i} (ต้องเดินทั้งหมด pos − 1 = ${pos - 1} ก้าว)`);
          cur = M.nx(cur); yield S(5, `cur ไปตำแหน่ง ${i + 2}`);
          const back = cur === M.head;
          yield S(6, back ? '<b>วนกลับมาที่ head</b> = ลิสต์มีโหนดไม่ถึง pos' : 'ยังไม่วนกลับ head');
          if (back) { yield S(7, 'pos เกินขนาด → จบโดยไม่ทำอะไร'); return { ret: null }; }
        }
        i = undefined; yield S(4, 'เดินครบแล้ว cur อยู่ที่ตำแหน่ง pos');
        M.n(cur).v = item; yield S(8, `เปลี่ยนค่าเป็น ${rep(item)}`); return { ret: null };
      },
    },
    c_count: {
      type: 'c', title: 'Circular · countKey(key) → นับจำนวน (ไม่ใช้ N)', init: 'a,b,a,x,c', args: [['key', 'a']], tags: ['cur'],
      code: ['def countKey(self, key):', '    if self.head == None:', '        return 0', '    count = 0', '    cur = self.head', '    while True:', '        if cur.item == key:', '            count = count + 1', '        cur = cur.next', '        if cur == self.head:     # วนครบรอบแล้ว', '            break', '    return count'],
      *run(M, [key]) {
        let cur, count; const S = (ln, msg) => ({ ln, msg, tags: { cur }, vars: { count } });
        yield S(1, M.head == null ? 'ลิสต์ว่าง' : 'ลิสต์ไม่ว่าง');
        if (M.head == null) { yield S(2, 'คืน 0'); return { ret: 0 }; }
        count = 0; yield S(3, 'count = 0'); cur = M.head; yield S(4, 'เริ่มที่ head');
        while (true) {
          yield S(5, 'วนไปเรื่อยๆ จนกว่าจะ break');
          const hit = eq(M.v(cur), key);
          yield S(6, `${rep(M.v(cur))} == ${rep(key)} ? → ${hit ? '<b>จริง</b>' : 'ไม่จริง'}`);
          if (hit) { count++; yield S(7, `count = ${count}`); }
          cur = M.nx(cur); yield S(8, 'cur = cur.next');
          const back = cur === M.head;
          yield S(9, back ? '<b>กลับมาที่ head</b> = ดูครบทุกโหนดแล้ว' : 'ยังไม่ครบรอบ');
          if (back) { yield S(10, 'break'); break; }
        }
        yield S(11, `คืน ${count}`); return { ret: count };
      },
    },
    c_find: {
      type: 'c', title: 'Circular · find(key) → ตำแหน่งแรก / -1 (ไม่ใช้ N)', init: 'a,b,a,x,c', args: [['key', 'x']], tags: ['cur'],
      code: ['def find(self, key):', '    if self.head == None:', '        return -1', '    cur = self.head', '    pos = 1', '    while True:', '        if cur.item == key:', '            return pos', '        cur = cur.next', '        pos = pos + 1', '        if cur == self.head:     # วนครบแล้วไม่เจอ', '            return -1'],
      *run(M, [key]) {
        let cur, pos; const S = (ln, msg) => ({ ln, msg, tags: { cur }, vars: { pos } });
        yield S(1, M.head == null ? 'ลิสต์ว่าง' : 'ลิสต์ไม่ว่าง');
        if (M.head == null) { yield S(2, 'คืน -1'); return { ret: -1 }; }
        cur = M.head; yield S(3, 'เริ่มที่ head'); pos = 1; yield S(4, 'pos = 1');
        while (true) {
          yield S(5, 'วนจนกว่าจะ return');
          const hit = eq(M.v(cur), key);
          yield S(6, `${rep(M.v(cur))} == ${rep(key)} ? → ${hit ? '<b>จริง</b>' : 'ไม่จริง'}`);
          if (hit) { yield S(7, `คืน ${pos}`); return { ret: pos }; }
          cur = M.nx(cur); yield S(8, 'cur = cur.next'); pos++; yield S(9, `pos = ${pos}`);
          const back = cur === M.head;
          yield S(10, back ? '<b>กลับมาที่ head</b> = ดูครบแล้วไม่เจอ' : 'ยังไม่ครบรอบ');
          if (back) { yield S(11, 'คืน -1'); return { ret: -1 }; }
        }
      },
    },
    c_insertLast: {
      type: 'c', title: 'Circular · insertLast(newItem) → ต่อท้าย (มีแค่ head)', init: 'a,b,c', args: [['newItem', 'd']], tags: ['cur', 'newNode'],
      code: ['def insertLast(self, newItem):', '    newNode = self.NodeL(newItem)', '    if self.head == None:', '        newNode.next = newNode', '        self.head = newNode', '    else:', '        cur = self.head', '        while cur.next != self.head:   # หาโหนดสุดท้าย', '            cur = cur.next', '        newNode.next = self.head       # (1) โหนดใหม่ชี้กลับ head', '        cur.next = newNode             # (2) โหนดสุดท้ายเดิมชี้โหนดใหม่', '    self.N = self.N + 1'],
      *run(M, [item]) {
        let cur, newNode; const S = (ln, msg, flash) => ({ ln, msg, flash, tags: { cur, newNode }, vars: { N: M.N } });
        newNode = M.mk(item); yield S(1, `สร้างโหนด ${rep(item)}`);
        yield S(2, M.head == null ? 'ลิสต์ว่าง' : 'ลิสต์ไม่ว่าง');
        if (M.head == null) {
          M.n(newNode).next = newNode; yield S(3, 'ชี้กลับหาตัวเอง (วงกลมที่มีโหนดเดียว)', [newNode + '>']);
          M.head = newNode; M.fresh.delete(newNode); yield S(4, 'head = newNode');
        } else {
          yield S(5, ''); cur = M.head; yield S(6, 'เริ่มที่ head');
          while (true) {
            const go = M.nx(cur) !== M.head;
            yield S(7, go ? 'cur.next ยังไม่ใช่ head → เดินต่อ' : 'cur.next คือ head → cur คือโหนดสุดท้าย');
            if (!go) break; cur = M.nx(cur); yield S(8, 'cur = cur.next');
          }
          M.n(newNode).next = M.head; yield S(9, '(1) โหนดใหม่ชี้กลับไปที่ head', [newNode + '>']);
          M.n(cur).next = newNode; M.fresh.delete(newNode); yield S(10, '(2) โหนดสุดท้ายเดิมชี้มาที่โหนดใหม่', [cur + '>']);
        }
        M.N++; yield S(11, `N = ${M.N}`); return { ret: null };
      },
    },
    c_removeFirst: {
      type: 'c', title: 'Circular · removeFirst() → ลบโหนดแรก (มีแค่ head)', init: 'a,b,c,d', args: [], tags: ['old', 'last'],
      code: ['def removeFirst(self):', '    if self.head == None:', '        return None', '    old = self.head', '    if old.next == old:              # มีโหนดเดียว', '        self.head = None', '    else:', '        last = self.head', '        while last.next != self.head:   # หาโหนดสุดท้าย', '            last = last.next', '        last.next = old.next            # (1) ข้าม old', '        self.head = old.next            # (2) ย้าย head', '    self.N = self.N - 1', '    return old.item'],
      *run(M) {
        let old, last; const S = (ln, msg, flash) => ({ ln, msg, flash, tags: { old, last }, vars: { N: M.N } });
        yield S(1, M.head == null ? 'ลิสต์ว่าง' : 'ลิสต์ไม่ว่าง');
        if (M.head == null) { yield S(2, 'คืน None'); return { ret: null }; }
        old = M.head; yield S(3, 'old = โหนดแรก');
        const one = M.nx(old) === old; yield S(4, one ? 'old.next ชี้ตัวเอง = มีโหนดเดียว' : 'มีมากกว่า 1 โหนด');
        if (one) { M.head = null; M.removed.add(old); yield S(5, 'head = None → ลิสต์ว่าง'); }
        else {
          yield S(6, ''); last = M.head; yield S(7, 'เริ่มหาโหนดสุดท้ายจาก head');
          while (true) {
            const go = M.nx(last) !== M.head;
            yield S(8, go ? 'last.next ยังไม่ใช่ head → เดินต่อ' : 'last คือโหนดสุดท้ายแล้ว');
            if (!go) break; last = M.nx(last); yield S(9, 'last = last.next');
          }
          M.n(last).next = M.nx(old); yield S(10, '(1) โหนดสุดท้ายชี้ข้าม old ไปที่โหนดที่สอง', [last + '>']);
          M.head = M.nx(old); M.removed.add(old); yield S(11, '(2) head ย้ายไปโหนดที่สอง → old หลุดจากวง');
        }
        M.N--; yield S(12, `N = ${M.N}`); yield S(13, `คืน ${rep(M.v(old))}`); return { ret: M.v(old) };
      },
    },
  };
  W.LISTX = P; W.LISTX_MODEL = Model;

  /* static picture of a list: <div data-widget="llpic" data-type="s|d|c" data-init="a,b,c" data-tags="cur:2,prev:1"> */
  W.llpic = root => {
    const type = root.dataset.type || 's', isD = type === 'd';
    const vals = parse(root.dataset.init || '');
    const pd = new PD(root, { kind: isD ? 'd' : 's', height: +(root.dataset.h || (type === 'c' ? 175 : isD ? 130 : 120)) });
    const M = Model(pd, type, vals);
    const GAP = isD ? 132 : 108, Y0 = 46;
    M.order().forEach((id, i) => { const n = M.n(id); n.x = 16 + i * GAP; n.y = Y0; });
    if (isD) { pd.tag('header', M.header, 'fixed'); pd.tag('trailer', M.trailer, 'fixed'); } else pd.tag('head', M.head, 'fixed');
    const data = M.order().filter(id => !M.n(id).dummy);
    (root.dataset.tags || '').split(',').filter(Boolean).forEach((t, k) => {
      const [name, at] = t.split(':'); const id = at === 'trailer' ? M.trailer : at === 'header' ? M.header : data[+at - 1];
      pd.tag(name.trim(), id == null ? null : id, k ? 'alt' : '');
      if (id != null && !k) M.n(id).cls = 'cur';
    });
    pd.render();
  };

  W.lltrace = root => {
    const wb = shell(root, 'ตัวไล่โค้ด (trace): ดู cur เดินทีละโหนด', 'เลือกฟังก์ชัน ใส่ค่าในลิสต์และอาร์กิวเมนต์ แล้วกด ▶ (ติ๊ก “ทีละขั้น” เพื่อกดไปเอง)');
    const sel = el('select', { style: 'max-width:100%' });
    const groups = { s: 'Singly linked list (head)', d: 'Doubly linked list (header / trailer)', c: 'Circular linked list (head)' };
    Object.entries(groups).forEach(([t, g]) => {
      const og = el('optgroup', { label: g });
      Object.entries(P).filter(([, p]) => p.type === t).forEach(([k, p]) => og.append(el('option', { value: k }, p.title)));
      sel.append(og);
    });
    if (root.dataset.prog && P[root.dataset.prog]) sel.value = root.dataset.prog;
    const listIn = txt('', 170); const a1 = txt('', 70), a2 = txt('', 70);
    const l1 = el('span'), l2 = el('span');
    const w1 = lab('', l1, a1), w2 = lab('', l2, a2);
    const bRun = btn('▶ รัน', () => run(), 'p'), bReset = btn('↺ รีเซ็ต', () => step.run(async () => setup()));
    wb.append(el('div', { class: 'ctrls' }, sel), el('div', { class: 'ctrls' }, lab('ลิสต์', listIn), w1, w2, bRun, bReset));
    const pdBox = el('div'); wb.append(pdBox);
    const st = el('div', { class: 'status' }); wb.append(st);
    const grid = el('div', { class: 'wsplit', style: 'margin-top:10px' }); wb.append(grid);
    const cp = codePanel(['']); grid.append(cp.pre);
    const right = el('div'); grid.append(right);
    const vars = el('div', { class: 'stats' }); right.append(vars);
    right.append(el('div', { class: 'small muted', style: 'margin-top:8px' }, 'สิ่งที่ถูกพิมพ์ (print):'));
    const out = logger(right);
    const step = new Stepper(wb, { speed: 700 }); step.lock(bRun, bReset, sel);
    let p, M, pd;

    function layout() {
      const isD = p.type === 'd', GAP = isD ? 132 : 108, Y0 = isD ? 74 : 62, YOFF = Y0 + 112;
      const order = M.order(); const idx = new Map(order.map((id, i) => [id, i]));
      order.forEach((id, i) => { const n = M.n(id); n.x = 20 + i * GAP; n.y = Y0; });
      for (const n of pd.nodes.values()) {
        if (idx.has(n.id)) continue;
        let k = n.next != null && idx.has(n.next) ? idx.get(n.next) - 0.5 : order.length;
        if (k < 0) k = order.length;          // points back to head (circular) → draw at the end
        n.x = 20 + k * GAP; n.y = YOFF;
      }
    }
    function setup() {
      p = P[sel.value];
      pdBox.innerHTML = ''; pd = new PD(pdBox, { kind: p.type === 'd' ? 'd' : 's', height: p.type === 'd' ? 250 : 240 });
      const vals = parse(listIn.value).slice(0, 8);
      M = Model(pd, p.type, vals);
      if (p.type === 'd') { pd.tag('header', M.header, 'fixed'); pd.tag('trailer', M.trailer, 'fixed'); } else pd.tag('head', M.head, 'fixed');
      cp.set(p.code); cp.hl(-1); out.clear(); vars.innerHTML = '';
      layout(); pd.render();
      st.innerHTML = `ลิสต์: <b>${M.str()}</b> · กด <b>▶ รัน</b>`;
    }
    function apply(s) {
      cp.hl(s.ln);
      if (p.type !== 'd') pd.tag('head', M.head, 'fixed');
      p.tags.forEach((t, k) => { const v = s.tags[t]; if (v === undefined) pd.tag(t); else pd.tag(t, v, k ? 'alt' : ''); });
      for (const n of pd.nodes.values()) n.cls = M.removed.has(n.id) ? 'del' : M.fresh.has(n.id) ? 'new' : '';
      const c = s.tags[p.tags[0]]; if (c != null && pd.get(c) && !M.removed.has(c)) pd.get(c).cls = 'cur';
      (s.flash || []).forEach(f => pd.flash.add(f));
      vars.innerHTML = Object.entries(s.vars).map(([k, v]) => `<div>${k} = <b>${v === undefined ? '–' : v}</b></div>`).join('');
      if (s.print) out.add(s.print, 'o');
      if (s.msg) st.innerHTML = s.msg;
      layout(); pd.render();
      follow(p.tags.map(t => s.tags[t]).find(v => v != null && pd.get(v)));
    }
    function follow(id) {               // keep the walking pointer in view on narrow screens
      if (id == null) return;
      const n = pd.get(id), sc = pd.stage, L = n.x - 30, R = n.x + pd.w + 30;
      if (L < sc.scrollLeft) sc.scrollTo({ left: L, behavior: 'smooth' });
      else if (R > sc.scrollLeft + sc.clientWidth) sc.scrollTo({ left: R - sc.clientWidth, behavior: 'smooth' });
    }
    function run() {
      step.run(async () => {
        setup();
        const args = [a1.value, a2.value].slice(0, p.args.length).map(arg);
        const g = p.run(M, args); let r;
        while (!(r = g.next()).done) { apply(r.value); await step.wait(); }
        const res = r.value || {};
        for (const n of pd.nodes.values()) if (!M.removed.has(n.id) && !M.fresh.has(n.id)) n.cls = '';
        pd.tag(p.tags[0]); p.tags.slice(1).forEach(t => pd.tag(t));
        layout(); pd.render();
        st.innerHTML = res.msg ? '⚠️ ' + res.msg
          : `✅ จบ → คืนค่า <b>${rep(res.ret)}</b>${out.box.childElementCount ? ` · พิมพ์ <b>${[...out.box.children].map(d => d.textContent).join(', ')}</b>` : ' · ไม่ได้พิมพ์อะไร'} · ลิสต์ตอนนี้: <b>${M.str()}</b>`;
      });
    }
    function pick() {
      p = P[sel.value]; listIn.value = p.init;
      [[w1, l1, a1], [w2, l2, a2]].forEach(([w, l, a], k) => {
        const spec = p.args[k]; w.style.display = spec ? '' : 'none';
        if (spec) { l.textContent = spec[0] + ' ='; a.value = spec[1]; }
      });
      setup();
    }
    sel.onchange = pick; listIn.onchange = () => step.run(async () => setup());
    pick();
  };
})();
