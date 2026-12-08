/* =========================================================
   Widgets: T(n) worksheet page (tn.html)
   - tnsheet  : fill the "how many times" column line by line,
                then run the code and count every line for real
   - growduel : compare how fast two functions grow
   Counting convention (course slide 18, "นับหยาบ"): every line
   counts 1 per time it runs; a loop header counts once per round.
   ========================================================= */
(function () {
  const lg2 = n => (n > 1 ? Math.floor(Math.log2(n)) : 0);          // rounds of: while i > 1: i //= 2
  const clg2 = n => (n > 1 ? Math.ceil(Math.log2(n)) : 0);          // rounds of: k = 1; while k < n: k *= 2
  const llg = n => (n > 2 ? Math.ceil(Math.log2(Math.log2(n))) : 0); // rounds of: k = 2; while k < n: k = k*k
  const isqrt = n => Math.floor(Math.sqrt(n));

  /* each line: [code, formula shown in the blank, why] */
  const P = {
    mult: {
      name: 'แบบ 2 · ลูปซ้อน 3 ชั้น → คูณลงไปข้างล่าง', n: 2, max: 5,
      lines: [
        ['total = 0', '1', 'อยู่นอกลูปทุกชั้น จึงทำแค่ครั้งเดียว'],
        ['for a in range(n):', 'n', '<span class="k">range(n)</span> วิ่ง n รอบ (ลูปนอกสุด ยังไม่มีอะไรมาคูณ)'],
        ['    for b in range(2*n):', 'n × 2n = 2n²', 'ลูปนี้วิ่ง 2n รอบ <b>ต่อหนึ่งรอบของ a</b> และ a วิ่ง n รอบ จึงเอา <b>n จากบรรทัดบน × 2n</b>'],
        ['        for c in range(7):', '2n² × 7 = 14n²', 'ลูปนี้วิ่ง 7 รอบเสมอ (ไม่ขึ้นกับ n) แต่ถูกทำซ้ำตามสองลูปบน จึงเอา <b>2n² × 7</b>'],
        ['            total += 1', '14n²', 'บรรทัดในสุดทำเท่ากับจำนวนรอบของลูปที่ครอบมันอยู่ใกล้สุด = 14n²'],
      ],
      f: n => [1, n, 2 * n * n, 14 * n * n, 14 * n * n],
      T: '1 + n + 2n² + 14n² + 14n² = 30n² + n + 1', big: 'O(n²)',
      *g(n) {
        yield [0, 'total = 0'];
        for (let a = 0; a < n; a++) {
          yield [1, `a = ${a}`];
          for (let b = 0; b < 2 * n; b++) {
            yield [2, `a = ${a}, b = ${b}`];
            for (let c = 0; c < 7; c++) { yield [3, `a = ${a}, b = ${b}, c = ${c}`]; yield [4, `a = ${a}, b = ${b}, c = ${c}`]; }
          }
        }
      },
    },
    seq: {
      name: 'แบบ 3 · ลูปต่อกัน → บวก', n: 3, max: 8,
      lines: [
        ['x = 0', '1', 'นอกลูป ทำครั้งเดียว'],
        ['for i in range(n):', 'n', 'ลูปแรกวิ่ง n รอบ'],
        ['    x += i', 'n', 'อยู่ในลูปแรก → n'],
        ['for i in range(n):', 'n', 'ลูปนี้เขียน <b>ต่อจาก</b> ลูปแรก (ย่อหน้าเท่ากัน) ไม่ได้อยู่ข้างใน จึง <b>ไม่คูณ</b> กับลูปแรก เริ่มนับใหม่ = n'],
        ['    for j in range(n):', 'n × n = n²', 'อยู่ใต้ลูป i ตัวที่สอง → n × n'],
        ['        x += j', 'n²', 'อยู่ใต้ 2 ลูป → n²'],
      ],
      f: n => [1, n, n, n, n * n, n * n],
      T: '1 + n + n + n + n² + n² = 2n² + 3n + 1', big: 'O(n²)',
      *g(n) {
        yield [0, 'x = 0'];
        for (let i = 0; i < n; i++) { yield [1, `i = ${i}`]; yield [2, `i = ${i}`]; }
        for (let i = 0; i < n; i++) { yield [3, `i = ${i}`]; for (let j = 0; j < n; j++) { yield [4, `i = ${i}, j = ${j}`]; yield [5, `i = ${i}, j = ${j}`]; } }
      },
    },
    half: {
      name: 'แบบ 4 · while หารครึ่ง → log₂ n', n: 16, max: 1e9,
      lines: [
        ['i = n', '1', 'นอกลูป'],
        ['while i > 1:', 'log₂ n', 'i ถูกหาร 2 ทุกรอบ: n → n/2 → n/4 → … → 1 ใช้ log₂ n รอบ (ถาม: ต้องหาร n ด้วย 2 กี่ครั้งถึงเหลือ 1?)'],
        ['    print(i)', 'log₂ n', 'อยู่ในลูป while → เท่ากับจำนวนรอบ'],
        ['    i = i // 2', 'log₂ n', 'อยู่ในลูป while → log₂ n'],
      ],
      f: n => [1, lg2(n), lg2(n), lg2(n)],
      T: '1 + 3·log₂ n', big: 'O(log n)',
      *g(n) { let i = n; yield [0, `i = ${i}`]; while (i > 1) { yield [1, `i = ${i}`]; yield [2, `i = ${i}`]; i = Math.floor(i / 2); yield [3, `i = ${i}`]; } },
    },
    halfn: {
      name: 'แบบ 4 + 2 · while หารครึ่ง ที่มี for n รอบอยู่ข้างใน', n: 8, max: 1e6,
      lines: [
        ['i = n', '1', 'นอกลูป'],
        ['while i > 1:', 'log₂ n', 'i หารครึ่งทุกรอบ → log₂ n รอบ'],
        ['    for j in range(n):', 'log₂ n × n', 'ลูปนี้วิ่ง n รอบ (สังเกตว่าใช้ <b>n</b> ไม่ใช่ i จึงไม่หดตาม) ในทุกรอบของ while → <b>log₂ n × n</b>'],
        ['        x += 1', 'n log₂ n', 'อยู่ใต้ 2 ลูป → n log₂ n'],
        ['    i = i // 2', 'log₂ n', 'อยู่ใน while แต่ <b>ไม่ได้อยู่ใน for</b> (ย่อหน้าเดียวกับ for) → log₂ n'],
      ],
      f: n => [1, lg2(n), n * lg2(n), n * lg2(n), lg2(n)],
      T: '1 + 2·log₂ n + 2n·log₂ n', big: 'O(n log n)',
      *g(n) {
        let i = n; yield [0, `i = ${i}`];
        while (i > 1) {
          yield [1, `i = ${i}`];
          for (let j = 0; j < n; j++) { yield [2, `i = ${i}, j = ${j}`]; yield [3, `i = ${i}, j = ${j}`]; }
          i = Math.floor(i / 2); yield [4, `i = ${i}`];
        }
      },
    },
    tri: {
      name: 'แบบ 6 · ลูปในวิ่งถึงตัวแปรของลูปนอก → บวกเป็นอนุกรม', n: 5, max: 3000,
      lines: [
        ['for i in range(n):', 'n', 'ลูปนอกวิ่ง n รอบ'],
        ['    for j in range(i):', '0 + 1 + … + (n−1) = n(n−1)/2', 'รอบของลูปนี้ <b>ไม่เท่ากันทุกรอบ</b>: i = 0 → 0 รอบ, i = 1 → 1 รอบ, … , i = n−1 → n−1 รอบ จึงคูณตรงๆ ไม่ได้ ต้อง <b>บวกทุกรอบ</b>'],
        ['        x += 1', 'n(n−1)/2', 'เท่ากับบรรทัดหัวลูป j'],
      ],
      f: n => [n, n * (n - 1) / 2, n * (n - 1) / 2],
      T: 'n + 2 · n(n−1)/2 = n²', big: 'O(n²)',
      *g(n) { for (let i = 0; i < n; i++) { yield [0, `i = ${i}`]; for (let j = 0; j < i; j++) { yield [1, `i = ${i}, j = ${j}`]; yield [2, `i = ${i}, j = ${j}`]; } } },
    },
    sqrt: {
      name: 'แบบ 7 · while i * i <= n → √n', n: 25, max: 1e12,
      lines: [
        ['i = 1', '1', 'นอกลูป'],
        ['while i * i <= n:', '√n', 'i * i ≤ n แปลว่า i ≤ √n และ i เพิ่มทีละ 1 → วิ่ง √n รอบ'],
        ['    i = i + 1', '√n', 'อยู่ในลูป → √n'],
      ],
      f: n => [1, isqrt(n), isqrt(n)],
      T: '1 + 2√n', big: 'O(√n)',
      *g(n) { let i = 1; yield [0, 'i = 1']; while (i * i <= n) { yield [1, `i = ${i} (i² = ${i * i})`]; i++; yield [2, `i = ${i}`]; } },
    },
    square: {
      name: 'แบบ 8 · k = k * k → log(log n)', n: 65536, max: 1e300,
      lines: [
        ['k = 2', '1', 'นอกลูป'],
        ['while k < n:', 'log₂(log₂ n)', 'k = 2, 4, 16, 256, 65536, … = 2¹, 2², 2⁴, 2⁸, 2¹⁶ ตัวชี้กำลัง <b>คูณ 2</b> ทุกรอบ จึงใช้ log₂(log₂ n) รอบ'],
        ['    k = k * k', 'log₂(log₂ n)', 'อยู่ในลูป → เท่ากับจำนวนรอบ'],
      ],
      f: n => [1, llg(n), llg(n)],
      T: '1 + 2·log₂(log₂ n)', big: 'O(log log n)',
      *g(n) { let k = 2; yield [0, 'k = 2']; while (k < n) { yield [1, `k = ${k.toLocaleString('en-US')}`]; k = k * k; yield [2, `k = ${k.toLocaleString('en-US')}`]; } },
    },
    geo: {
      name: 'แบบ 9 · k คูณ 2 ทุกรอบ และลูปในวิ่ง k รอบ → อนุกรมเรขาคณิต', n: 16, max: 1e7,
      lines: [
        ['k = 1', '1', 'นอกลูป'],
        ['while k < n:', 'log₂ n', 'k = 1, 2, 4, 8, … เพิ่มทีละ 2 เท่า → log₂ n รอบ'],
        ['    for j in range(k):', '1 + 2 + 4 + … < 2n', 'ลูปนี้วิ่ง k รอบ แต่ k <b>เปลี่ยนทุกรอบ</b> (1, 2, 4, …) จึง <b>ห้ามคูณ log₂ n × n</b> ต้องบวก: อนุกรมเรขาคณิตรวมได้ไม่เกิน 2 เท่าของพจน์สุดท้าย'],
        ['        x += 1', '< 2n', 'เท่ากับบรรทัดหัวลูป j'],
        ['    k = k * 2', 'log₂ n', 'อยู่ใน while แต่ไม่ได้อยู่ใน for → log₂ n'],
      ],
      f: n => { const m = clg2(n), s = 2 ** m - 1; return [1, m, s, s, m]; },
      T: '1 + 2·log₂ n + 2(2n) ≈ 4n + 2·log₂ n + 1', big: 'O(n)',
      *g(n) {
        let k = 1; yield [0, 'k = 1'];
        while (k < n) {
          yield [1, `k = ${k}`];
          for (let j = 0; j < k; j++) { yield [2, `k = ${k}, j = ${j}`]; yield [3, `k = ${k}, j = ${j}`]; }
          k *= 2; yield [4, `k = ${k}`];
        }
      },
    },
    konst: {
      name: 'แบบ 10 · ลูปที่จำนวนรอบคงที่ (ไม่ขึ้นกับ n)', n: 4, max: 1e6,
      lines: [
        ['for i in range(n):', 'n', 'ลูปนอกวิ่ง n รอบ'],
        ['    j = 1000', 'n', 'อยู่ในลูป i → n'],
        ['    while j > 1:', 'n × 3 = 3n', 'j เริ่มที่ 1000 ทุกครั้ง: 1000 → 100 → 10 → 1 = <b>3 รอบเสมอ</b> ไม่ว่า n เท่าไร แล้วคูณกับลูปนอก'],
        ['        j = j // 10', '3n', 'อยู่ใต้ while → 3n'],
      ],
      f: n => [n, n, 3 * n, 3 * n],
      T: 'n + n + 3n + 3n = 8n', big: 'O(n)',
      *g(n) { for (let i = 0; i < n; i++) { yield [0, `i = ${i}`]; let j = 1000; yield [1, `i = ${i}, j = 1000`]; while (j > 1) { yield [2, `i = ${i}, j = ${j}`]; j = Math.floor(j / 10); yield [3, `i = ${i}, j = ${j}`]; } } },
    },
    iff: {
      name: 'แบบ 11 · if ในลูป → ไล่ค่าจริงว่าเข้าเงื่อนไขกี่รอบ', n: 8, max: 1e7,
      lines: [
        ['x = 0', '1', 'นอกลูป'],
        ['for j in range(0, n, 2):', 'n/2', 'เริ่ม 0 ไม่ถึง n กระโดดทีละ 2 → ประมาณ n/2 รอบ'],
        ['    if j % 2 == 1:', 'n/2', 'บรรทัดที่ <b>ตรวจเงื่อนไข</b> ทำทุกรอบเสมอ → n/2'],
        ['        x += 1', '0', 'j = 0, 2, 4, … เป็นเลขคู่ทุกตัว เงื่อนไข <span class="k">j % 2 == 1</span> <b>ไม่เคยจริง</b> บรรทัดนี้จึงไม่ถูกทำเลย'],
      ],
      f: n => [1, Math.ceil(n / 2), Math.ceil(n / 2), 0],
      T: '1 + n/2 + n/2 + 0 = n + 1', big: 'O(n)',
      *g(n) { yield [0, 'x = 0']; for (let j = 0; j < n; j += 2) { yield [1, `j = ${j}`]; yield [2, `j = ${j} → ${j} % 2 = ${j % 2} ไม่เข้า if`]; if (j % 2 === 1) yield [3, `j = ${j}`]; } },
    },
  };

  W.tnsheet = root => {
    const wb = shell(root, 'ใบงานนับบรรทัด: เติมช่อง “ทำกี่ครั้ง” แล้วรันพิสูจน์', 'กด ✍️ เติมทีละช่องพร้อมเหตุผล แล้วกด ▶ ให้โค้ดรันจริง นับทุกบรรทัดเทียบกับสูตร');
    const sel = el('select', { style: 'max-width:100%' });
    Object.entries(P).forEach(([k, p]) => sel.append(el('option', { value: k }, p.name)));
    if (root.dataset.prog && P[root.dataset.prog]) sel.value = root.dataset.prog;
    const bFill = btn('✍️ เติมช่องถัดไป', () => fillNext(), 'p'), bAll = btn('เติมทั้งหมด', () => fillAll()), bClr = btn('↺ ล้าง', () => setup());
    const nIn = num(1, 110); nIn.min = 1;
    const bRun = btn('▶ รันนับจริง', () => play()), bFast = btn('⚡ นับทันที', () => fast());
    wb.append(el('div', { class: 'ctrls' }, sel),
      el('div', { class: 'ctrls' }, bFill, bAll, bClr, el('span', { class: 'sep' }), lab('n =', nIn), bRun, bFast));
    const wrap = el('div', { class: 'tblwrap' }); const tb = el('table', { class: 'tbl sheet' }); wrap.append(tb); wb.append(wrap);
    const vars = el('div', { class: 'stats' }); wb.append(vars);
    const st = el('div', { class: 'status' }); wb.append(st);
    let p, shown, token = 0, real = null, nReal = null, done = false;

    const clampN = () => { let n = Math.round(+nIn.value || 1); n = Math.max(1, Math.min(p.max, n)); nIn.value = n; return n; };
    function render(cur = -1) {
      const allShown = shown >= p.lines.length;
      const rows = p.lines.map(([code, fx], k) => {
        const fxCell = k < shown ? `<span class="fx${k === shown - 1 ? ' popin' : ''}">${fx}</span>` : '<span class="blank">…………</span>';
        const rc = real ? fmtNum(real[k]) : '';
        const ok = done && real ? (real[k] === p.f(nReal)[k] ? ' ok' : ' bad') : '';
        return `<tr class="${k === cur ? 'cur' : ''}"><td class="lc"><code>${window.hl(code, 'py')}</code></td><td class="c">${fxCell}</td><td class="c rc${ok}">${rc}</td></tr>`;
      }).join('');
      const tot = real ? real.reduce((a, b) => a + b, 0) : null;
      tb.innerHTML = `<tr><th>โค้ด</th><th class="c">ทำกี่ครั้ง (สูตร)</th><th class="c">นับจริง${nReal != null ? ' n = ' + fmtNum(nReal) : ''}</th></tr>` + rows +
        `<tr class="sum"><th>T(n) = ผลรวมทุกช่อง</th><th class="c">${allShown ? `<span class="popin">${p.T}</span>` : '…'}</th><th class="c">${tot != null ? fmtNum(tot) : ''}</th></tr>` +
        `<tr class="sum"><th>Big-O (เก็บพจน์ที่โตเร็วที่สุด ตัดค่าคงที่)</th><th class="c" colspan="2">${allShown ? `<b class="big popin">${p.big}</b>` : '…'}</th></tr>`;
    }
    function setup() {
      token++; p = P[sel.value]; shown = 0; real = null; nReal = null; done = false; nIn.max = p.max; nIn.value = p.n;
      vars.innerHTML = ''; render();
      st.innerHTML = 'ลองคิดเองก่อนว่าแต่ละบรรทัดทำกี่ครั้ง แล้วกด <b>✍️ เติมช่องถัดไป</b> เพื่อดูเฉลยทีละบรรทัด';
    }
    function fillNext() {
      if (shown >= p.lines.length) { st.innerHTML = `ครบทุกช่องแล้ว: <b>T(n) = ${p.T}</b> ⇒ <b>${p.big}</b> · ลองกด ▶ รันนับจริง เพื่อดูว่าสูตรถูกจริงไหม`; return; }
      shown++; render();
      const [code, fx, why] = p.lines[shown - 1];
      st.innerHTML = `บรรทัด <span class="k">${code.trim()}</span> → <b>${fx}</b><br><span class="small">${why}</span>`;
    }
    function fillAll() { shown = p.lines.length; render(); st.innerHTML = `T(n) = ${p.T} ⇒ <b>${p.big}</b>`; }
    function countAll(n) { const c = p.lines.map(() => 0); for (const [ln] of p.g(n)) c[ln]++; return c; }
    function verdict(n) {
      const f = p.f(n), ok = real.every((v, k) => v === f[k]);
      return ok ? `✅ นับจริงตรงกับสูตรทุกบรรทัดที่ n = ${fmtNum(n)}` : '⚠️ มีบางบรรทัดไม่ตรงสูตร';
    }
    async function play() {
      const my = ++token; const n = clampN();
      const f = p.f(n), steps = f.reduce((a, b) => a + b, 0);
      if (steps > 700) { st.innerHTML = `n = ${fmtNum(n)} ต้องรันทั้งหมด ${fmtNum(steps)} บรรทัด นานเกินไปสำหรับภาพเคลื่อนไหว ลองลด n หรือกด <b>⚡ นับทันที</b>`; return; }
      const delay = steps <= 40 ? 330 : steps <= 120 ? 140 : steps <= 300 ? 60 : 25;
      real = p.lines.map(() => 0); nReal = n; done = false;
      for (const [ln, s] of p.g(n)) {
        real[ln]++; render(ln);
        vars.innerHTML = `<div>n = <b>${fmtNum(n)}</b></div><div>กำลังทำ: <b>${s}</b></div><div>รวมแล้ว <b>${fmtNum(real.reduce((a, b) => a + b, 0))}</b> บรรทัด</div>`;
        await sleep(delay); if (my !== token) return;
      }
      done = true; render(); st.innerHTML = verdict(n);
    }
    function fast() {
      token++; const n = clampN(); const f = p.f(n), steps = f.reduce((a, b) => a + b, 0);
      if (steps > 3e6) { real = f.slice(); nReal = n; done = false; render(); vars.innerHTML = ''; st.innerHTML = `n ใหญ่มาก (${fmtNum(steps)} บรรทัด) จึงแสดงค่าจากสูตรแทนการรันจริง`; return; }
      real = countAll(n); nReal = n; done = true; render(); vars.innerHTML = '';
      st.innerHTML = verdict(n);
    }
    sel.onchange = setup; nIn.onchange = () => { token++; clampN(); };
    setup();
  };

  /* ---------- which term wins? ---------- */
  // f(n) = 2^n if e, else n^a · (log n)^b · (log log n)^c   (logs base 2)
  const F = [
    ['1', 0, 0, 0], ['log log n', 0, 0, 1], ['log n', 0, 1, 0], ['log² n', 0, 2, 0], ['log³ n', 0, 3, 0],
    ['√n', 0.5, 0, 0], ['n', 1, 0, 0], ['n log n', 1, 1, 0], ['n log² n', 1, 2, 0], ['n√n', 1.5, 0, 0],
    ['n²', 2, 0, 0], ['n² log n', 2, 1, 0], ['n² log² n', 2, 2, 0], ['n²√n', 2.5, 0, 0], ['n³', 3, 0, 0], ['2ⁿ', 0, 0, 0, 1],
  ];
  const log2f = (fd, L) => { // L = log2 n
    if (fd[4]) return 2 ** L; // log2(2^n) = n
    const ll = Math.log2(L);
    return fd[1] * L + fd[2] * ll + (fd[3] ? fd[3] * Math.log2(ll) : 0);
  };
  const show = lv => (lv < 40 ? fmtNum(Math.round(2 ** lv * 100) / 100) : '≈ 2^' + fmtNum(Math.round(lv)));
  const rank = fd => [fd[4] || 0, fd[1], fd[2], fd[3]];
  W.growduel = root => {
    const wb = shell(root, 'ศึกชิงพจน์ใหญ่: ฟังก์ชันไหนโตเร็วกว่ากัน?', 'เลือก 2 ฟังก์ชัน ดูค่าที่ n ต่างๆ (log ฐาน 2)');
    const mk = def => { const s = el('select'); F.forEach((f, k) => s.append(el('option', { value: k, selected: f[0] === def }, f[0]))); return s; };
    const a = mk(root.dataset.f || 'log² n'), b = mk(root.dataset.g || '√n');
    wb.append(el('div', { class: 'ctrls' }, lab('f(n) =', a), el('b', {}, 'เทียบกับ'), lab('g(n) =', b)));
    const wrap = el('div', { class: 'tblwrap' }); const tb = el('table', { class: 'tbl' }); wrap.append(tb); wb.append(wrap);
    const st = el('div', { class: 'status' }); wb.append(st);
    const Ls = [4, 10, 16, 20, 30, 64];
    function draw() {
      const fa = F[+a.value], fb = F[+b.value];
      tb.innerHTML = `<tr><th>n</th><th class="c">f(n) = ${fa[0]}</th><th class="c">g(n) = ${fb[0]}</th><th class="c">ตัวไหนใหญ่กว่า</th></tr>` + Ls.map(L => {
        const va = log2f(fa, L), vb = log2f(fb, L), d = va - vb;
        const w = Math.abs(d) < 1e-9 ? 'เท่ากัน' : d > 0 ? `f มากกว่า${d < 40 ? ' ×' + fmtNum(Math.round(2 ** d * 10) / 10) : ''}` : `g มากกว่า${-d < 40 ? ' ×' + fmtNum(Math.round(2 ** -d * 10) / 10) : ''}`;
        return `<tr><td>2<sup>${L}</sup> <span class="small muted">(${L === 4 ? '16' : L === 10 ? '1,024' : L === 16 ? '65,536' : L === 20 ? '≈10⁶' : L === 30 ? '≈10⁹' : '≈1.8×10¹⁹'})</span></td><td class="c">${show(va)}</td><td class="c">${show(vb)}</td><td class="c ${d > 0 ? 'good' : d < 0 ? 'bad' : ''}">${w}</td></tr>`;
      }).join('');
      const ra = rank(fa), rb = rank(fb); let c = 0;
      for (let k = 0; k < 4 && !c; k++) c = Math.sign(ra[k] - rb[k]);
      st.innerHTML = c === 0 ? `โตเท่ากัน → T(n) = f + g ก็ยังเป็น O(${fa[0]})`
        : `เมื่อ n ใหญ่พอ <b>${c > 0 ? fa[0] : fb[0]}</b> โตเร็วกว่าเสมอ → ถ้า T(n) = ${fa[0]} + ${fb[0]} ให้ตอบ <b>O(${c > 0 ? fa[0] : fb[0]})</b>` +
          ' <span class="small muted">(ตอน n เล็กอาจกลับกันได้ ให้ดูแถวล่างๆ ที่ n ใหญ่)</span>';
    }
    a.onchange = b.onchange = draw; draw();
  };
})();
