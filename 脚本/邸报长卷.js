// 邸报长卷：只排当期正文和站内配图。先按实字量行，再按移动端画布上限等比落纸。
(() => {
  const W = 1080,
    L = 66,
    R = W - L,
    span = R - L;
  const jade = '#a4dfcd',
    ink = '#e0ebe4',
    gray = '#b6cbc3',
    red = '#ffa78a',
    stamp = '#a34431',
    band = '#214947';
  const paper = '#0d2325',
    ivory = '#fff6df',
    gold = '#f4cf92',
    hair = '#54716a';
  const styles = getComputedStyle(document.documentElement);
  const serif = styles.getPropertyValue('--serif').trim();
  const kai = styles.getPropertyValue('--kai').trim();
  const sans = styles.getPropertyValue('--sans').trim();
  const fmt = (n) => Number(n).toLocaleString('zh-CN');
  const change = (n) => (n > 0 ? '+' : n < 0 ? '−' : '') + fmt(Math.abs(n));
  const date = (s) => s.slice(5).replace('-', '.');
  const range = (start, end) =>
    (start.slice(0, 4) === end.slice(0, 4) ? date(start) : start) + ' — ' + date(end);
  const name = (i) => people[i]?.title || '门人';
  const room = (id) => (id ? JMTian.room(String(id)) : '房名未录');
  const eligible = (i) => i !== 2 && !!people[i];
  const selfQuote = (q) => Array.isArray(q) && eligible(q[0]);
  const photo = (i) =>
    i < 16 ? '素材/画像.webp' : i === 16 ? '素材/掌帚使.webp' : people[i]?.portraitThumb || people[i]?.portrait;
  const landscape = '素材/横幅.webp';

  // 创刊号的专绘与同游图共用画号。网页、目录和长卷使用同一幅画。
  function artFor(issue, item) {
    const [i, , rid] = item.quotes[0];
    const id = issue.no === 1 && (item === issue.lead ? 37 : [1, 38, 5, 4, 16, 13][issue.stories.indexOf(item)]);
    return archive.outings.find(a => a.id === id) ||
      archive.outings.find(a => a.seat === i + 1 && a.room === rid) ||
      archive.outings.find(a => a.room === rid) || archive.outings[0];
  }
  const illustration = (issue, item) => '素材/' + artFor(issue, item).thumb;
  async function loadArt(issue) {
    const images = new Map();
    // 双击离线版时 file: 图片会污染画布，改用水墨山峦和名印，原文、排行照常排印。
    if (location.protocol === 'file:') return images;
    const sources = [
      landscape,
      ...issue.rows.filter((r) => eligible(r.i)).map((r) => photo(r.i)),
      ...[issue.lead, ...issue.stories].map(item => illustration(issue, item))
    ];
    await Promise.all(
      [...new Set(sources.filter(Boolean))].map(
        (src) =>
          new Promise((done) => {
            const img = new Image();
            const timer = setTimeout(finish, 7000);
            function finish() {
              clearTimeout(timer);
              img.onload = img.onerror = null;
              if (img.naturalWidth && img.naturalHeight) images.set(src, img);
              done();
            }
            img.onload = img.onerror = finish;
            img.src = jmAsset(src);
          })
      )
    );
    return images;
  }

  function layout(c, issue, images, height) {
    const rows = issue.rows.filter((r) => eligible(r.i)).sort((a, b) => b.n - a.n || a.i - b.i);
    const issueNo = issue.no === 1 ? '创刊号' : '第' + hanNumber(issue.no) + '期';
    const period = hanNumber(issue.dates.length) + '日';
    const font = (size, family, weight) => {
      c.font = weight + ' ' + size + 'px ' + family;
    };
    const text = (s, x, y, size, color = ink, face = serif, bold = 600, max = span, align = 'left') => {
      font(size, face, bold);
      c.textAlign = align;
      c.textBaseline = 'middle';
      c.fillStyle = color;
      c.fillText(String(s), x, y, max);
    };
    const center = (s, y, size, color = jade, face = serif, max = span) =>
      text(s, W / 2, y, size, color, face, 700, max, 'center');
    const rect = (x, y, w, h, color) => {
      c.fillStyle = color;
      c.fillRect(x, y, w, h);
    };
    const frame = (x, y, w, h, color = hair, width = 1.5) => {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.strokeRect(x, y, w, h);
    };
    const rule = (y, color = hair, x = L, w = span, h = 1.5) => rect(x, y, w, h, color);
    function disc(x, y, r, color) {
      c.beginPath();
      c.arc(x, y, r, 0, Math.PI * 2);
      c.fillStyle = color;
      c.fill();
    }
    function lines(s, max, size, face, bold) {
      font(size, face, bold);
      const out = [];
      for (const paragraph of String(s).split(/\r?\n/)) {
        let current = '';
        for (const ch of paragraph) {
          if (
            current &&
            c.measureText(current + ch).width > max &&
            !/[，。；！：、？…）》」”’！？,.!?]/.test(ch)
          ) {
            const hold = /[（《「“‘(]$/.test(current) ? current.slice(-1) : '';
            out.push(hold ? current.slice(0, -1) : current);
            current = hold;
          }
          current += ch;
        }
        out.push(current);
      }
      return out;
    }
    function body(
      s,
      y,
      { x = L, w = span, size = 33, step = 49, color = ink, face = serif, bold = 500, align = 'left' } = {}
    ) {
      if (!s) return y;
      for (const value of lines(s, w, size, face, bold)) {
        text(value, x, y + step / 2, size, color, face, bold, w, align);
        y += step;
      }
      return y;
    }
    function seal(s, x, y, n = 78, angle = -0.05) {
      c.save();
      c.translate(x, y);
      c.rotate(angle);
      rect(-n / 2, -n / 2, n, n, stamp);
      frame(-n * 0.46, -n * 0.46, n * 0.92, n * 0.92, '#ffeed2', n * 0.022);
      const chars = [...s].slice(0, 4);
      if (chars.length === 4) {
        chars.forEach((ch, j) =>
          text(
            ch,
            ((j % 2) - 0.5) * n * 0.425,
            (Math.floor(j / 2) - 0.5) * n * 0.41,
            n * 0.39,
            ivory,
            serif,
            700,
            n * 0.42,
            'center'
          )
        );
      } else {
        text(chars.join(''), 0, 0, n * (chars.length === 1 ? 0.65 : 0.43), ivory, kai, 700, n * 0.82, 'center');
      }
      c.restore();
    }
    function portrait(i, x, y, d) {
      const img = images.get(photo(i));
      if (!img) return seal([...name(i)].slice(0, 2).join(''), x, y, d * 0.93);
      const side = i < 16 ? img.naturalWidth / 4 : Math.min(img.naturalWidth, img.naturalHeight);
      disc(x, y, d / 2 + 2, gold);
      c.save();
      c.beginPath();
      c.arc(x, y, d / 2, 0, 2 * Math.PI);
      c.clip();
      c.drawImage(
        img,
        i < 16 ? (i % 4) * side : 0,
        i < 16 ? Math.floor(i / 4) * side : 0,
        side,
        side,
        x - d / 2,
        y - d / 2,
        d,
        d
      );
      c.restore();
    }
    function mountains(y, h) {
      const img = images.get(landscape);
      c.save();
      c.beginPath();
      c.rect(0, y, W, h);
      c.clip();
      if (img) {
        c.globalAlpha = 0.36;
        const r = Math.max(W / img.width, h / img.height);
        c.drawImage(
          img,
          (W - img.width * r) / 2,
          y + (h - img.height * r) * 0.5,
          img.width * r,
          img.height * r
        );
        c.globalAlpha = 1;
        const fade = c.createLinearGradient(0, y, 0, y + h);
        fade.addColorStop(0, paper);
        fade.addColorStop(0.24, '#0d232560');
        fade.addColorStop(0.7, '#0d232511');
        fade.addColorStop(1, paper);
        rect(0, y, W, h, fade);
      }
      for (let j = 0; j < 3; j++) {
        c.beginPath();
        c.moveTo(0, y + h);
        for (let x = 0; x <= W; x += 4) {
          const t = x + 279 * j;
          const rise = Math.abs(x - W / 2) / (W / 2);
          const ridge =
            0.14 + rise * (0.42 + 0.12 * Math.sin(t / 88) + 0.07 * Math.sin(t / 25) + 0.034 * Math.cos(t / 6));
          c.lineTo(x, y + h * (1 - ridge * (1 - 0.24 * j)));
        }
        c.lineTo(W, y + h);
        c.closePath();
        c.fillStyle = ['#316c6436', '#194d4860', '#103c3e8c'][j];
        c.fill();
      }
      c.restore();
    }
    function ground() {
      rect(0, 0, W, height, paper);
      const shade = c.createLinearGradient(0, 0, W, 0);
      shade.addColorStop(0, '#476c6020');
      shade.addColorStop(0.16, '#ecc59209');
      shade.addColorStop(0.65, '#739c8408');
      shade.addColorStop(1, '#739c8414');
      rect(0, 0, W, height, shade);
      let seed = issue.no + 17;
      const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      c.fillStyle = '#bbccb70a';
      for (let j = 0; j < height * 3; j++) c.fillRect(rng() * W, rng() * height, 1 + rng() * 8, 0.5 + rng());
      mountains(0, 328);
      mountains(height - 224, 224);
      for (const n of [20, 31]) frame(n, n, W - 2 * n, height - 2 * n, jade, n === 20 ? 4 : 1.5);
      for (const x of [33, W - 33])
        for (const y of [33, height - 33]) {
          c.save();
          c.translate(x, y);
          c.rotate(Math.PI / 4);
          rect(-12, -12, 24, 24, jade);
          rect(-6, -6, 12, 12, gold);
          c.restore();
        }
    }
    if (height) ground();
    rule(85, jade);
    text('听风楼　·　' + period + '一刊', L, 59, 26, jade, serif, 700, 410);
    text(issue.start.replaceAll('-', '.') + ' — ' + date(issue.end), R, 59, 26, jade, sans, 600, 394, 'right');
    text(issueNo, W / 2, 59, 26, red, serif, 700, 180, 'center');
    const haze = c.createRadialGradient(W / 2, 196, 10, W / 2, 196, 435);
    haze.addColorStop(0, '#0d2325ee');
    haze.addColorStop(0.72, '#0d232570');
    haze.addColorStop(1, '#0d232500');
    rect(43, 89, W - 86, 235, haze);
    disc(850, 173, 58, '#b8452fcd');
    [...'杰门邸报'].forEach((ch, k) => text(ch, 292 + k * 153, 192, 142, gold, kai, 700, 148, 'center'));
    seal('山门印信', 910, 236, 78, 0.065);
    center('山中' + period + '事　·　灯下一卷书', 291, 30, jade, serif, 630);
    rect(33, 328, W - 66, 116, band);
    for (const [k, [label, value]] of [
      ['本期留笺', fmt(issue.total) + ' 条'],
      ['前期留笺', fmt(issue.prev) + ' 条'],
      ['较前期', change(issue.total - issue.prev) + ' 条'],
      ['参录门人', rows.length + ' 席']
    ].entries()) {
      const x = 33 + ((W - 66) / 4) * (k + 0.5);
      text(label, x, 358, 25, '#d7e3cf', sans, 500, 214, 'center');
      text(value, x, 406, 39, '#ffdda2', serif, 700, 225, 'center');
      if (k) rect(x - (W - 66) / 8, 348, 1, 75, '#ffe3a377');
    }

    let y = 472,
      chapter = 0;
    function heading(title, desc) {
      y += 16;
      rule(y, jade, L, span, 3);
      rect(L, y, 62, 66, band);
      text(numeral(chapter++), L + 31, y + 33, 35, ivory, kai, 700, 50, 'center');
      text(title, L + 84, y + 35, 43, jade, serif, 700, 460);
      text(desc, R, y + 38, 27, gray, sans, 500, 427, 'right');
      rule(y + 66, jade);
      y += 91;
    }
    function redNote(note) {
      if (!note) return;
      const first = y;
      rect(L, y, 121, 43, stamp);
      text('观微朱批', L + 60, y + 22, 25, ivory, serif, 700, 111, 'center');
      y = body(note, y - 2, {
        x: L + 142,
        w: span - 142,
        size: 32,
        step: 46,
        color: red,
        face: kai,
        bold: 600
      });
      rect(L + 126, first, 2, y - first, '#b2533959');
      y += 12;
    }
    function quote(q, tag = '原笺') {
      if (!selfQuote(q)) return;
      const [i, t, id, s] = q;
      const first = y;
      const ht = lines(s, span - 52, 35, kai, 600).length * 50 + 78;
      rect(L, y, span, ht, '#183a3a');
      rect(L, y, 6, ht, jade);
      portrait(i, L + 40, y + 32, 46);
      text(name(i), L + 80, y + 32, 29, jade, serif, 700, 155);
      text(room(id), L + 245, y + 32, 26, gray, sans, 500, 221);
      text(t.slice(5), L + 481, y + 32, 25, gray, sans, 500, 217);
      text(tag, R - 19, y + 32, 27, red, serif, 700, 207, 'right');
      body(s, first + 62, { x: L + 26, w: span - 52, size: 35, step: 50, color: ink, face: kai, bold: 600 });
      y += ht + 13;
    }
    function article(item, lead) {
      if (item.series) {
        text(item.series, L, y + 19, 29, red, serif, 600);
        y += 48;
      }
      y = body(item.title, y, {
        x: W / 2,
        align: 'center',
        size: lead ? 57 : 44,
        step: lead ? 80 : 64,
        bold: 700,
        color: jade
      });
      y += 15;
      const img = images.get(illustration(issue, item));
      const qs = item.quotes.filter(selfQuote);
      const x = lead ? L : R - 380;
      const base = y;
      const useArt = !!img || qs.length > 0;
      if (useArt) {
        c.save();
        rect(x, y, 380, 254, '#193835');
        if (img) {
          const scale = Math.max(380 / img.width, 254 / img.height);
          const w = 380 / scale, h = 254 / scale;
          c.drawImage(img, (img.width - w) / 2, (img.height - h) / 2, w, h, x, y, 380, 254);
        } else {
          const cast = [...new Set(qs.map((q) => q[0]))].slice(0, 3);
          const d = cast.length === 1 ? 148 : 90;
          cast.forEach((i, k) => {
            const cx = x + 190 + (k - (cast.length - 1) / 2) * 110;
            portrait(i, cx, y + 107, d);
            text(name(i), cx, y + 213, 29, jade, serif, 700, cast.length === 1 ? 280 : 105, 'center');
          });
        }
        frame(x - 3, y - 3, 386, 260, jade, 2);
        frame(x + 6, y + 6, 368, 242, '#fff2c384', 2);
        c.restore();
      }
      const left = lead ? L + 407 : L;
      for (const paragraph of item.story) {
        const s = 32,
          step = 47;
        let rest = paragraph;
        while (rest && useArt && y < base + 254) {
          const first = lines(rest, span - 407, s, serif, 500)[0];
          if (!first) break;
          text(first, left, y + step / 2, s, ink, serif, 500, span - 407);
          y += step;
          rest = rest.slice(first.length);
        }
        if (rest) y = body(rest, y, { size: s, step });
        y += 10;
      }
      y = Math.max(y, base + (useArt ? 264 : 0)) + 12;
      qs.forEach((q) => quote(q));
      redNote(item.note);
      y += 19;
    }

    heading('宗门头条', '故事为演义　·　原笺照录');
    article(issue.lead, true);

    heading(period + '留笺榜', '前期　' + range(issue.prevStart, issue.prevEnd));
    rect(L, y, span, 55, band);
    const cols = [
      ['席', 32, 50],
      ['门人', 167, 177],
      ['本期', 322, 102],
      ['增减', 450, 122],
      [period.length <= 3 ? period : '本期', 579, 113],
      ['夜笺', 696, 106],
      ['常驻房间', 848, 186]
    ];
    for (const [label, x, w] of cols) text(label, L + x, y + 28, 28, ivory, serif, 700, w, 'center');
    y += 55;
    for (const [j, r] of rows.entries()) {
      if (!(j % 2)) rect(L, y, span, 66, '#c7e6cf0c');
      const mid = y + 33;
      if (j < 3) disc(L + 32, mid, 22, stamp);
      text(r.n ? r.rank || j + 1 : '—', L + 32, mid, 27, j < 3 ? ivory : gray, sans, 600, 39, 'center');
      portrait(r.i, L + 95, mid, 49);
      text(name(r.i), L + 132, mid, 30, jade, serif, 700, 128);
      text(fmt(r.n), L + 372, mid, 30, ink, sans, 600, 108, 'right');
      const delta = r.n - r.prev;
      text(change(delta), L + 509, mid, 29, delta > 0 ? red : gray, sans, 500, 124, 'right');
      const peak = Math.max(1, ...r.days);
      r.days.forEach((n, k) => {
        const h = n ? Math.max(4, (n * 43) / peak) : 1;
        rect(L + 541 + k * 28, y + 54 - h, 21, h, n ? jade : hair);
      });
      text(fmt(r.night), L + 742, mid, 28, gray, sans, 500, 97, 'right');
      const id = r.rooms.find(([id, count]) => id && count)?.[0];
      text(id ? room(id) : '—', L + 848, mid, 27, ink, serif, 600, 184, 'center');
      y += 66;
    }
    rule(y, jade);
    y =
      body('三柱按日排列，只比本人起伏。夜笺计零至五时，常驻取留笺最多处。', y + 12, {
        size: 25,
        step: 38,
        face: sans,
        color: gray
      }) + 21;
    if (issue.omens.length) {
      heading('山间异动', '循数看风云');
      for (const omen of issue.omens) {
        if (!eligible(omen.i)) continue;
        portrait(omen.i, L + 40, y + 40, 72);
        y = body(name(omen.i) + '　·　' + omen.title, y, {
          x: L + 101,
          w: span - 101,
          size: 35,
          step: 49,
          color: jade,
          bold: 700
        });
        y = body(omen.text, y + 4, { x: L + 101, w: span - 101, size: 32, step: 46 }) + 9;
        redNote(omen.note);
        y += 13;
      }
    }
    if (issue.quotes.length) {
      heading('名笺共赏', '原笺照录　·　观微朱批');
      for (const { tag, q, note, context } of issue.quotes) {
        if (!selfQuote(q)) continue;
        if (context) y = body(context, y, { color: gray, size: 30, step: 45 }) + 11;
        quote(q, tag);
        redNote(note);
        y += 20;
      }
    }
    if (issue.stories.length) {
      heading('书接上回', '演义连载　·　留笺为证');
      for (const story of issue.stories) article(story, false);
    }
    if (issue.quiz.length) {
      heading('灯下试问', '答在卷尾　·　莫急下翻');
      const labels = '甲乙丙丁';
      for (const [k, q] of issue.quiz.entries()) {
        y = body(hanNumber(k + 1) + '、' + q.ask, y, { size: 35, step: 51, bold: 700, color: jade });
        const half = Math.max(...q.options.map((s) => lines(s, 405, 31, serif, 500).length)) < 3;
        for (let j = 0; j < q.options.length; j += half ? 2 : 1) {
          const top = y + 8;
          for (let m = 0; m < (half ? 2 : 1) && j + m < q.options.length; m++) {
            const x = L + m * 482;
            text(labels[j + m], x + 22, top + 22, 32, red, kai, 700, 36, 'center');
            y = Math.max(
              y,
              body(q.options[j + m], top, { x: x + 53, w: half ? 405 : span - 53, size: 31, step: 44 })
            );
          }
        }
        y += 24;
      }
      rule(y, hair);
      center('◆　揭　卷　◆', y + 43, 31, red, serif);
      y += 85;
      for (const [k, q] of issue.quiz.entries()) {
        y = body(hanNumber(k + 1) + '、' + labels[q.answer] + '　' + q.proof, y, { size: 31, step: 46 }) + 9;
        redNote(q.note);
        y += 11;
      }
    }
    rule(y, jade, L, span, 3);
    center('杰 门 邸 报　·　' + issueNo + ' 完', y + 61, 36, jade, kai);
    center('观微真人执笔　·　原笺照录　·　故事与批注皆为戏作', y + 119, 26, gray, serif);
    return Math.ceil(y + 228);
  }

  async function render(issue, images, budget) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    try {
      const c = canvas.getContext('2d');
      const h = layout(c, issue, images, 0);
      // 给低内存的移动浏览器留出编码空间，同时限制单边长度。
      const scale = Math.min(1, 14500 / h, Math.sqrt(budget / (W * h)));
      canvas.width = Math.floor(W * scale);
      canvas.height = Math.ceil(h * scale);
      c.scale(canvas.width / W, canvas.height / h);
      layout(c, issue, images, h);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw Error('长图编码未完成');
      return blob;
    } finally {
      canvas.width = canvas.height = 1;
    }
  }

  let current;
  async function open(issue, button) {
    if (current?.open || !issue) return;
    const dialog = document.createElement('dialog');
    current = dialog;
    dialog.id = 'jmNewsPoster';
    dialog.setAttribute('aria-label', '杰门邸报长图');
    dialog.innerHTML = `<div class="npBar">
      <strong>邸报长卷</strong>
      <button type="button" data-np-zoom aria-pressed="false" disabled>放大</button>
      <a data-np-download hidden>下载长图</a>
      <button type="button" data-np-close>关闭</button>
    </div>
    <div class="npStatus" role="status">正在排印本期邸报…</div>
    <div class="npStage" tabindex="0" role="region" aria-label="邸报长卷预览">
      <img hidden alt="本期杰门邸报全卷，文字版见邸报正文">
    </div>`;
    const find = (s) => dialog.querySelector(s);
    const close = () => dialog.close();
    const stage = find('.npStage'),
      zoom = find('[data-np-zoom]'),
      status = find('.npStatus');
    const download = find('a'),
      img = find('img');
    let url;
    dialog.addEventListener('keydown', (e) => e.stopPropagation());
    find('[data-np-close]').onclick = close;
    dialog.onclick = (e) => {
      if (e.target === dialog) close();
    };
    zoom.onclick = () => {
      const top = stage.scrollTop / Math.max(1, img.offsetHeight);
      const big = stage.classList.toggle('npBig');
      zoom.setAttribute('aria-pressed', String(big));
      zoom.textContent = big ? '缩小' : '放大';
      stage.scrollTop = top * img.offsetHeight;
      stage.scrollLeft = 0;
    };
    dialog.onclose = () => {
      window.removeEventListener('hashchange', close);
      window.removeEventListener('popstate', close);
      dialog.remove();
      if (url) setTimeout(() => URL.revokeObjectURL(url), 30000);
      if (current === dialog) {
        current = null;
        if (button?.isConnected) button.focus({ preventScroll: true });
      }
    };
    window.addEventListener('hashchange', close);
    window.addEventListener('popstate', close);
    document.body.append(dialog);
    dialog.showModal();
    try {
      const [art] = await Promise.all([loadArt(issue), document.fonts.ready]);
      if (!dialog.open) return;
      let blob;
      try {
        blob = await render(issue, art, 12600000);
      } catch {
        if (!dialog.open) return;
        blob = await render(issue, new Map(), 7600000);
      }
      if (!dialog.open) return;
      url = URL.createObjectURL(blob);
      download.download = '杰门邸报-第' + issue.no + '号-' + issue.end + '.png';
      download.href = url;
      img.src = url;
      download.hidden = false;
      img.hidden = false;
      zoom.disabled = false;
      const mobile = matchMedia('(pointer: coarse), (max-width: 799px)').matches;
      status.textContent = mobile
        ? '长按图片保存，也可点「下载长图」。'
        : '长图已排好。若下载未开始，请点「下载长图」。';
      if (!mobile) download.click();
    } catch (error) {
      status.textContent = '排印未成，请关闭后重试。正文仍可在邸报中查阅。';
      console.warn('邸报排印失败', error);
    }
  }
  window.JMNewsPoster = { open, artFor };
})();
