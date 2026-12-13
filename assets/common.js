/* =========================================================
   CS252 สรุปบทเรียน — common page behaviour
   - top bar / chapter nav / theme
   - slide badges + links to original PDF pages + slide thumbnails
   - sidebar TOC + scrollspy + reading progress
   - code highlighting + copy button, quizzes, lightbox
   ========================================================= */
(function () {
  const CHAPTERS = [
    { key: 'ch1', file: 'ch1.html', short: 'บท 1', title: 'Problem Solving & Abstraction', pdf: '252Ch1Problemsolving.pdf' },
    { key: 'ch2', file: 'ch2.html', short: 'บท 2', title: 'Analysis of Algorithms', pdf: '252Ch2Analysis (1).pdf' },
    { key: 'ch3-1', file: 'ch3-1.html', short: 'บท 3.1', title: 'Linear Lists (Part I)', pdf: '252Ch3List_1.pdf' },
    { key: 'ch3-2', file: 'ch3-2.html', short: 'บท 3.2', title: 'Doubly Linked Lists & Multi-lists', pdf: '252Ch3List_2.pdf' },
    { key: 'ch4', file: 'ch4.html', short: 'บท 4', title: 'Stacks', pdf: '252Ch4Stacks_2.pdf' },
    { key: 'ch5', file: 'ch5.html', short: 'บท 5', title: 'Queues', pdf: '252Ch5Oueue_1and2.pdf' },
    { key: 'ch8-1', file: 'ch8-1.html', short: 'บท 8.1', title: 'Maps, Dictionaries & Hashing I', pdf: '252Ch8Hashing_1.pdf' },
    { key: 'ch8-2', file: 'ch8-2.html', short: 'บท 8.2', title: 'Hashing II: Open Addressing', pdf: '252Ch8Hashing_2.pdf' },
  ];
  window.CHAPTERS = CHAPTERS;
  /* extra pages that are not slide chapters (no PDF, no slide numbers) */
  const EXTRA = [
    { key: 'tn', file: 'tn.html', short: 'T(n)', title: 'วิธีหา T(n) และ Big-O ทีละแบบ', prev: 'ch2' },
    { key: 'lx', file: 'list-exam.html', short: 'สอบ List', title: 'เตรียมสอบ: เขียนฟังก์ชัน Linked List 3 แบบ', prev: 'ch3-2' },
  ];

  /* ---------- web vs. local copy ----------
     The published site (GitHub Pages) ships the summary only: no PDFs and no
     slide images. Locally (file:// or localhost) those files sit beside the
     summary, so the PDF links and thumbnails stay on.
     localStorage cs252-web = '1' forces web mode for testing. */
  const LOCAL = location.protocol === 'file:' || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  const WEB = !LOCAL || localStorage.getItem('cs252-web') === '1';
  document.documentElement.classList.toggle('web', WEB);
  window.CS252_WEB = WEB;

  /* ---------- theme (before paint) ---------- */
  const saved = localStorage.getItem('cs252-theme');
  if (saved) document.documentElement.dataset.theme = saved;
  else if (matchMedia('(prefers-color-scheme: dark)').matches) document.documentElement.dataset.theme = 'dark';

  /* ---------- tiny syntax highlighter (Python / pseudocode / C) ---------- */
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const KW = {
    py: 'def|class|return|if|elif|else|while|for|in|not|and|or|is|import|from|try|except|raise|global|pass|break|continue|lambda|with|as|del',
    pseudo: 'Algorithm|Input|Output|for|to|do|if|then|else|return|while|repeat|until|throw|new|each|and|not|break|or',
    c: 'int|struct|typedef|return|if|else|while|for|sizeof|void|char|free|malloc',
  };
  const BI = 'print|len|range|append|pop|insert|str|int|float|super|isinstance|enumerate|list|dict|hash|ord|sum|max|min';
  function hl(src, lang = 'py') {
    const kw = KW[lang] || KW.py;
    const com = lang === 'py' ? '#.*$' : lang === 'c' ? '//.*$|/\\*.*?\\*/' : '//.*$|/\\*.*?\\*/|#.*$';
    const re = new RegExp(
      '(' + com + ')' + // 1 comment
      '|("(?:[^"\\\\]|\\\\.)*"|\'(?:[^\'\\\\]|\\\\.)*\')' + // 2 string
      '|\\b(' + kw + ')\\b' + // 3 keyword
      '|\\b(self|None|True|False|NULL|null)\\b' + // 4 special
      '|\\b(' + BI + ')(?=\\()' + // 5 builtin
      '|\\b([A-Za-z_]\\w*)(?=\\()' + // 6 function call
      '|\\b(\\d+(?:\\.\\d+)?)\\b' + // 7 number
      '|(←|==|!=|<=|>=|\\+=|-=|=)', // 8 operator
      'gm');
    let out = '', last = 0, m;
    while ((m = re.exec(src))) {
      out += esc(src.slice(last, m.index));
      const t = esc(m[0]);
      if (m[1]) out += `<span class="tk-com">${t}</span>`;
      else if (m[2]) out += `<span class="tk-str">${t}</span>`;
      else if (m[3]) out += `<span class="tk-kw">${t}</span>`;
      else if (m[4]) out += `<span class="tk-self">${t}</span>`;
      else if (m[5]) out += `<span class="tk-bi">${t}</span>`;
      else if (m[6]) out += `<span class="tk-fn">${t}</span>`;
      else if (m[7]) out += `<span class="tk-num">${t}</span>`;
      else out += `<span class="tk-op">${t}</span>`;
      last = m.index + m[0].length;
      if (m[0].length === 0) re.lastIndex++;
    }
    return out + esc(src.slice(last));
  }
  window.hl = hl;

  function pages(spec) {
    const out = [];
    String(spec).split(',').forEach(part => {
      const [a, b] = part.split('-').map(Number);
      if (b) for (let i = a; i <= b; i++) out.push(i); else if (a) out.push(a);
    });
    return out;
  }
  const pad = n => String(n).padStart(2, '0');
  const fmtRange = spec => String(spec).replace(/-/g, '–').replace(/,/g, ', ');

  document.addEventListener('DOMContentLoaded', () => {
    const body = document.body;
    const key = body.dataset.ch || '';
    const ch = CHAPTERS.find(c => c.key === key);
    const idx = CHAPTERS.indexOf(ch);

    /* ---------- top bar ---------- */
    const top = document.createElement('header');
    top.className = 'topbar';
    top.innerHTML = `
      <button class="iconbtn menu-btn" aria-label="สารบัญ">☰</button>
      <a class="brand" href="index.html"><span class="logo">DS</span><span>CS252 สรุปบทเรียน</span></a>
      <nav class="chnav">${CHAPTERS.concat(EXTRA).map(c => `<a href="${c.file}" class="${c.key === key ? 'on' : ''}" title="${c.title}">${c.short}</a>`).join('')}</nav>
      <button class="iconbtn theme-btn" title="สลับโหมดสว่าง/มืด">🌓</button>`;
    body.prepend(top);
    const prog = document.createElement('div'); prog.className = 'progress'; body.prepend(prog);
    top.querySelector('.theme-btn').onclick = () => {
      const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = t; localStorage.setItem('cs252-theme', t);
      window.dispatchEvent(new Event('themechange'));
    };
    const side = document.querySelector('.sidebar');
    top.querySelector('.menu-btn').onclick = () => side && side.classList.toggle('open');

    /* ---------- slide decoration ---------- */
    const sections = [...document.querySelectorAll('section.slide')];
    sections.forEach((sec, i) => {
      const h2 = sec.querySelector('h2');
      const head = document.createElement('div'); head.className = 'slide-head';
      const spec = sec.dataset.p;
      const badge = document.createElement('span'); badge.className = 'sbadge';
      if (spec) badge.textContent = 'สไลด์ ' + fmtRange(spec);
      else badge.textContent = sec.dataset.label || 'เสริม';
      head.append(badge);
      if (spec && ch && !WEB) {
        const refs = document.createElement('span'); refs.className = 'refs';
        const pg = pages(spec);
        const shown = pg.length > 4 ? [pg[0], pg[pg.length - 1]] : pg;
        shown.forEach(p => {
          const a = document.createElement('a');
          a.href = '../' + encodeURI(ch.pdf) + '#page=' + p; a.target = '_blank'; a.rel = 'noopener';
          a.textContent = '📄 PDF หน้า ' + p; a.title = 'เปิดไฟล์ ' + ch.pdf + ' หน้า ' + p;
          refs.append(a);
        });
        head.append(refs);
        // thumbnails
        const det = document.createElement('details'); det.className = 'orig';
        det.innerHTML = `<summary>🖼️ ดูภาพสไลด์ต้นฉบับ (${pg.length} หน้า)</summary><div class="thumbs"></div>`;
        det.addEventListener('toggle', () => {
          const box = det.querySelector('.thumbs');
          if (det.open && !box.childElementCount) {
            pg.forEach(p => {
              const f = document.createElement('figure');
              f.innerHTML = `<img loading="lazy" src="slides/${key}/p${pad(p)}.jpg" alt="สไลด์หน้า ${p}"><figcaption>${ch.pdf} — หน้า ${p}</figcaption>`;
              box.append(f);
            });
          }
        });
        sec.append(det);
      }
      if (h2) h2.before(head); else sec.prepend(head);
      if (!sec.id) sec.id = spec ? 's' + String(spec).split(/[-,]/)[0] : 'x' + i;
      sec.classList.add('reveal');
    });

    /* web: the PDFs are not published, so keep the file name but drop the link */
    if (WEB) document.querySelectorAll('a[href*=".pdf"]').forEach(a => {
      const s = document.createElement('span'); s.className = 'k'; s.textContent = a.textContent;
      a.replaceWith(s);
    });

    /* ---------- TOC ---------- */
    const toc = document.querySelector('.toc');
    if (toc) {
      sections.forEach(sec => {
        const h2 = sec.querySelector('h2'); if (!h2) return;
        const li = document.createElement('li');
        if (!sec.dataset.p) li.className = 'extra';
        const label = sec.dataset.p ? fmtRange(sec.dataset.p) : (sec.dataset.no || '★');
        li.innerHTML = `<a href="#${sec.id}"><span class="pg">${label}</span><span>${sec.dataset.toc || h2.textContent}</span></a>`;
        toc.append(li);
      });
      toc.addEventListener('click', e => { if (e.target.closest('a') && side) side.classList.remove('open'); });
    }
    const links = toc ? [...toc.querySelectorAll('a')] : [];
    const spy = new IntersectionObserver(ents => {
      ents.forEach(en => {
        if (en.isIntersecting) {
          links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + en.target.id));
          const on = toc && toc.querySelector('a.on');
          if (on && side && !side.matches(':hover')) {
            const r = on.getBoundingClientRect(), sr = side.getBoundingClientRect();
            if (r.top < sr.top + 40 || r.bottom > sr.bottom - 40) side.scrollTop += r.top - sr.top - sr.height / 3;
          }
        }
      });
    }, { rootMargin: '-30% 0px -65% 0px' });
    sections.forEach(s => spy.observe(s));

    const rev = new IntersectionObserver(ents => ents.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); rev.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px' });
    sections.forEach(s => rev.observe(s));

    addEventListener('scroll', () => {
      const h = document.documentElement;
      prog.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight) * 100 || 0) + '%';
    }, { passive: true });

    /* ---------- code blocks ---------- */
    document.querySelectorAll('pre.code').forEach(pre => {
      if (pre.dataset.done) return;
      const lang = pre.dataset.lang || 'py';
      const txt = pre.textContent.replace(/^\n/, '').replace(/\s+$/, '');
      pre.innerHTML = txt.split('\n').map(l => `<span class="ln">${(lang === 'out' ? esc(l) : hl(l, lang)) || ' '}</span>`).join('');
      if (pre.dataset.label) { const s = document.createElement('span'); s.className = 'lbl'; s.textContent = pre.dataset.label; pre.append(s); }
      const b = document.createElement('button'); b.className = 'copy'; b.textContent = 'คัดลอก';
      b.onclick = () => { navigator.clipboard && navigator.clipboard.writeText(txt); b.textContent = 'คัดลอกแล้ว ✓'; setTimeout(() => b.textContent = 'คัดลอก', 1400); };
      pre.append(b);
      if (pre.dataset.hl) pages(pre.dataset.hl).forEach(n => pre.children[n - 1] && pre.children[n - 1].classList.add('hl'));
      pre.dataset.done = 1;
    });

    /* ---------- quizzes ---------- */
    document.querySelectorAll('.quiz .q').forEach(q => {
      const ans = +q.dataset.ans;
      q.querySelectorAll('.opts button').forEach((b, i) => b.addEventListener('click', () => {
        if (q.classList.contains('done')) return;
        if (i === ans) { b.classList.add('right'); q.classList.add('done'); }
        else { b.classList.remove('wrong'); void b.offsetWidth; b.classList.add('wrong'); }
      }));
    });

    /* ---------- lightbox ---------- */
    const lb = document.createElement('div'); lb.className = 'lightbox'; lb.innerHTML = '<img alt="">';
    body.append(lb);
    lb.onclick = () => lb.classList.remove('on');
    document.addEventListener('click', e => {
      const img = e.target.closest('details.orig img, img.zoom');
      if (img) { lb.querySelector('img').src = img.src; lb.classList.add('on'); }
    });
    addEventListener('keydown', e => { if (e.key === 'Escape') lb.classList.remove('on'); });

    /* ---------- pager + footer ---------- */
    const wrap = document.querySelector('main .wrap');
    if (wrap && ch) {
      const prev = CHAPTERS[idx - 1], next = CHAPTERS[idx + 1];
      const pg = document.createElement('nav'); pg.className = 'pager';
      pg.innerHTML = (prev ? `<a href="${prev.file}"><small>← บทก่อนหน้า</small>${prev.short} · ${prev.title}</a>` : `<a href="index.html"><small>← กลับ</small>หน้าแรก / สารบัญรวม</a>`) +
        (next ? `<a class="next" href="${next.file}"><small>บทถัดไป →</small>${next.short} · ${next.title}</a>` : `<a class="next" href="index.html"><small>จบแล้ว →</small>กลับหน้าแรก</a>`);
      wrap.append(pg);
    }
    const extra = EXTRA.find(e => e.key === key);
    if (wrap && extra) {
      const prev = CHAPTERS.find(c => c.key === extra.prev);
      const pg = document.createElement('nav'); pg.className = 'pager';
      pg.innerHTML = (prev ? `<a href="${prev.file}"><small>← ทบทวนเนื้อหา</small>${prev.short} · ${prev.title}</a>` : '') +
        `<a class="next" href="index.html"><small>จบแล้ว →</small>กลับหน้าแรก</a>`;
      wrap.append(pg);
    }
    if (wrap) {
      const f = document.createElement('footer'); f.className = 'foot';
      f.innerHTML = 'สรุปจากเอกสารประกอบการสอนวิชา CS252 (204252) โครงสร้างข้อมูลและการวิเคราะห์ · คำอธิบาย แผนภาพ และตัวจำลองเขียนเพิ่มเพื่อช่วยให้อ่านเข้าใจง่ายขึ้น · กด 📄 เพื่อเปิดหน้าสไลด์ต้นฉบับ';
      wrap.append(f);
    }

    /* ---------- widgets ---------- */
    document.querySelectorAll('[data-widget]').forEach(el => {
      const fn = window.W && window.W[el.dataset.widget];
      if (fn) { try { fn(el); } catch (err) { console.error('widget', el.dataset.widget, err); el.textContent = '⚠ widget error: ' + err.message; } }
    });
  });
})();
