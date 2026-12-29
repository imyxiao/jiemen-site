/* scripts/gazette-scroll.js */
// 邸报长卷：只排当期正文和站内配图。先按实字量行，再按移动端画布上限等比落纸。
(() => {
  const W = 1080,
    L = 66,
    R = W - L,
    span = R - L;
  const jade = '#14504a',
    ink = '#183630',
    gray = '#4c625c',
    red = '#983822',
    stamp = '#a34431',
    band = '#183e3c';
  const paper = '#faf5e9',
    forest = '#0d2325',
    pale = '#c6ebdd',
    ivory = '#fff6df',
    gold = '#f4cf92',
    hair = '#b7b9a1';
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
    i < 16 ? 'assets/画像.webp' : i === 16 ? 'assets/掌帚使.webp' : people[i]?.portraitThumb || people[i]?.portrait;
  const landscape = 'assets/横幅.webp';

  // 创刊号的专绘与同游图共用画号。网页、目录和长卷使用同一幅画。
  function artFor(issue, item) {
    const [i, , rid] = item.quotes[0];
    // 第二期头版说的正是七七与泰妍的第 54 幅。其他配图按同房或同一人物借阅。
    const covers = { 1: [37, 1, 38, 5, 4, 16, 13], 2: [54, 5, 24, 34, 26, 51, 1] };
    const id = covers[issue.no]?.[item === issue.lead ? 0 : issue.stories.indexOf(item) + 1];
    return archive.outings.find(a => a.id === id) ||
      archive.outings.find(a => a.seat === i + 1 && a.room === rid) ||
      archive.outings.find(a => a.room === rid) || archive.outings[0];
  }
  const illustration = (issue, item) => 'assets/' + artFor(issue, item).thumb;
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

  function layout(c, issue, images, height, sections = []) {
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
      const printed = [];
      for (const paragraph of String(s).split(/\r?\n/)) {
        const out = [];
        // 短引文、时间、数字和缩写尽量连排，前后引号与标点跟字走。
        const parts = paragraph.match(
          /(?:「[^」]{1,9}」|[（《「“‘(]*(?:[A-Za-z]+|\d+(?:[.:-]\d+)*(?:%| ?[条遍])?|[零一二三四五六七八九十百两]+[时分秒]|.))[，。；！：、？…）》」”’！？,.!?) ]*/gu
        ) || [];
        let row = [];
        for (const part of parts) {
          if (row.length && c.measureText(row.join('') + part).width > max) {
            out.push(row);
            row = [];
          }
          row.push(part);
        }
        // 末行太短时从上一行匀几字，避免单留一个字或一个问号。
        const prev = out[out.length - 1];
        if (prev && row.length && c.measureText(row.join('')).width < size * 5) {
          while (prev.length > 1 && c.measureText(row.join('')).width < Math.min(size * 7, max * 0.45)) {
            if (c.measureText(prev.slice(0, -1).join('')).width < size * 5) break;
            if (c.measureText(prev[prev.length - 1] + row.join('')).width > max) break;
            row.unshift(prev.pop());
          }
        }
        out.push(row);
        printed.push(...out.map((words) => words.join('')));
      }
      return printed;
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
        fade.addColorStop(0, forest);
        fade.addColorStop(0.24, '#0d232560');
        fade.addColorStop(0.7, '#0d232511');
        fade.addColorStop(1, forest);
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
      rect(0, 0, W, height, forest);
      rect(32, 444, W - 64, height - 444 - 228, paper);
      const shade = c.createLinearGradient(0, 0, W, 0);
      shade.addColorStop(0, '#476c6020');
      shade.addColorStop(0.16, '#ecc59209');
      shade.addColorStop(0.65, '#739c8408');
      shade.addColorStop(1, '#739c8414');
      rect(0, 0, W, height, shade);
      let seed = issue.no + 17;
      const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      c.fillStyle = '#a1743610';
      for (let j = 0; j < height * 3; j++) c.fillRect(rng() * W, rng() * height, 1 + rng() * 8, 0.5 + rng());
      mountains(0, 328);
      mountains(height - 224, 224);
      for (const n of [20, 31]) frame(n, n, W - 2 * n, height - 2 * n, pale, n === 20 ? 4 : 1.5);
      for (const x of [33, W - 33])
        for (const y of [33, height - 33]) {
          c.save();
          c.translate(x, y);
          c.rotate(Math.PI / 4);
          rect(-12, -12, 24, 24, pale);
          rect(-6, -6, 12, 12, gold);
          c.restore();
        }
    }
    if (height) ground();
    rule(85, pale);
    text('听风楼　·　' + period + '一刊', L, 59, 26, pale, serif, 700, 410);
    text(issue.start.replaceAll('-', '.') + ' — ' + date(issue.end), R, 59, 26, pale, sans, 600, 394, 'right');
    text(issueNo, W / 2, 59, 26, '#ffae8e', serif, 700, 180, 'center');
    const haze = c.createRadialGradient(W / 2, 196, 10, W / 2, 196, 435);
    haze.addColorStop(0, '#0d2325ee');
    haze.addColorStop(0.72, '#0d232570');
    haze.addColorStop(1, '#0d232500');
    rect(43, 89, W - 86, 235, haze);
    disc(892, 155, 53, '#b8452fcd');
    [...'杰门邸报'].forEach((ch, k) => text(ch, 292 + k * 153, 192, 142, gold, kai, 700, 148, 'center'));
    seal('山门印信', 947, 247, 78, 0.065);
    center('山中' + period + '事　·　灯下一卷书', 291, 30, pale, serif, 630);
    rect(33, 328, W - 66, 116, band);
    for (const [k, [label, value]] of [
      ['本期原笺', fmt(issue.total) + ' 条'],
      ['前期原笺', fmt(issue.prev) + ' 条'],
      ['较前期', change(issue.total - issue.prev) + ' 条'],
      ['参录门人', rows.length + ' 席']
    ].entries()) {
      const x = 33 + ((W - 66) / 4) * (k + 0.5);
      text(label, x, 358, 25, '#d7e3cf', sans, 500, 214, 'center');
      text(value, x, 406, 39, '#ffdda2', serif, 700, 225, 'center');
      if (k) rect(x - (W - 66) / 8, 348, 1, 75, '#ffe3a377');
    }

    let y = 450,
      chapter = 0;
    function heading(title, desc) {
      y += 22;
      sections.push({ title, y });
      rect(L, y, span, 84, band);
      rect(L, y, 84, 84, stamp);
      frame(L + 5, y + 5, 74, 74, ivory);
      text(numeral(chapter++), L + 42, y + 42, 44, ivory, kai, 700, 66, 'center');
      text(title, L + 110, y + 43, 46, gold, serif, 700, 398);
      text(desc, R - 22, y + 44, 29, ivory, sans, 500, 404, 'right');
      y += 112;
    }
    function redNote(note) {
      if (!note) return;
      y += 5;
      const first = y;
      rect(L, y, 121, 43, stamp);
      text('观微朱批', L + 60, y + 22, 25, ivory, serif, 700, 111, 'center');
      y = body(note, y - 2, {
        x: L + 142,
        w: span - 142,
        size: 34,
        step: 51,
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
      rect(L, y, span, ht, '#e5ece1');
      rect(L, y, 6, ht, jade);
      portrait(i, L + 40, y + 32, 46);
      text(name(i), L + 80, y + 32, 29, jade, serif, 700, 155);
      text(room(id), L + 245, y + 32, 26, gray, sans, 500, 221);
      text(t.slice(5), L + 481, y + 32, 27, gray, sans, 500, 240);
      text(tag, R - 19, y + 32, 27, red, serif, 700, 207, 'right');
      body(s, first + 62, { x: L + 26, w: span - 52, size: 35, step: 50, color: ink, face: kai, bold: 600 });
      y += ht + 13;
    }
    function article(item, lead) {
      const img = images.get(illustration(issue, item));
      if (item.series) {
        const caption = img
          ? '　·　' + (issue.no === 1 && artFor(issue, item).id === 38 ? '本折专绘' : '借同游图')
          : '';
        const side = caption ? 250 : 345;
        rule(y + 20, hair, L, side);
        rule(y + 20, hair, R - side, side);
        center(item.series + caption, y + 20, 31, red, serif, span - 2 * side - 30);
        y += 53;
      }
      y = body(item.title, y, {
        x: W / 2,
        align: 'center',
        size: lead ? 60 : 48,
        step: lead ? 80 : 64,
        bold: 700,
        color: jade
      });
      y += 15;
      const qs = item.quotes.filter(selfQuote);
      // 头条独幅，连载左右交替配图。离线名印仍按半栏排版。
      const full = lead && !!img;
      const artWidth = full ? span : 418;
      const artHeight = Math.round(artWidth * (img ? img.naturalHeight / img.naturalWidth : 2 / 3));
      const onLeft = lead || issue.stories.indexOf(item) % 2 === 1;
      const x = onLeft ? L : R - artWidth;
      const base = y;
      const useArt = !!img || qs.length > 0;
      if (useArt) {
        c.save();
        rect(x, y, artWidth, artHeight, '#e5ece1');
        if (img) {
          c.drawImage(img, x, y, artWidth, artHeight);
        } else {
          const cast = [...new Set(qs.map((q) => q[0]))].slice(0, 3);
          const d = cast.length === 1 ? 148 : 90;
          cast.forEach((i, k) => {
            const cx = x + artWidth / 2 + (k - (cast.length - 1) / 2) * 110;
            portrait(i, cx, y + 107, d);
            text(name(i), cx, y + 213, 29, jade, serif, 700, cast.length === 1 ? 280 : 105, 'center');
          });
        }
        frame(x - 3, y - 3, artWidth + 6, artHeight + 6, jade, 2);
        frame(x + 6, y + 6, artWidth - 12, artHeight - 12, '#fff2c384', 2);
        c.restore();
      }
      if (full) y += artHeight + 24;
      const gap = 30;
      const side = span - artWidth - gap;
      const left = onLeft ? L + artWidth + gap : L;
      for (const paragraph of item.story) {
        const size = 35, step = 54;
        let rest = paragraph;
        while (rest && useArt && y < base + artHeight) {
          const first = lines(rest, side, size, serif, 500)[0];
          if (!first) break;
          text(first, left, y + step / 2, size, ink, serif, 500, side);
          y += step;
          rest = rest.slice(first.length);
        }
        // 余句仍放得下半栏时沿用原栏，避免仅剩几个字跳到插画脚下。
        if (rest) {
          const beside = useArt && !full && y <= base + artHeight + step &&
            lines(rest, side, size, serif, 500).length === 1;
          y = body(rest, y, { size, step, x: beside ? left : L, w: beside ? side : span });
        }
        y += 12;
      }
      y = Math.max(y, base + (useArt ? artHeight : 0)) + 14;
      qs.forEach((q) => quote(q));
      redNote(item.note);
      y += 19;
    }

    heading(JMNews.sectionNames.front, '故事为演义　·　原笺照录');
    article(issue.lead, true);

    heading(JMNews.sectionNames.rank, '前期　' + range(issue.prevStart, issue.prevEnd));
    rect(L, y, span, 55, band);
    const cols = [
      ['席', 32, 50],
      ['门人', 167, 177],
      ['本期', 322, 102],
      ['增减', 450, 122],
      [period.length <= 3 ? period : '本期', 579, 113],
      ['凌晨', 696, 106],
      ['常驻房间', 848, 186]
    ];
    for (const [label, x, w] of cols) text(label, L + x, y + 28, 28, ivory, serif, 700, w, 'center');
    y += 55;
    for (const [j, r] of rows.entries()) {
      if (!(j % 2)) rect(L, y, span, 66, '#e8ede3');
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
      body(`两期均按本期 ${rows.length} 席统计。三柱按日排列，只比本人起伏。\n凌晨只计零点至六点前的原笺，常驻取原笺最多的房间。`, y + 12, {
        size: 29,
        step: 44,
        face: sans,
        color: gray
      }) + 21;
    if (issue.omens.length) {
      heading(JMNews.sectionNames.moves, '循数看风云');
      for (const omen of issue.omens) {
        if (!eligible(omen.i)) continue;
        if (omen !== issue.omens[0]) {
          rule(y - 4);
          y += 15;
        }
        portrait(omen.i, L + 40, y + 40, 72);
        y = body(name(omen.i) + '　·　' + omen.title, y, {
          x: L + 101,
          w: span - 101,
          size: 35,
          step: 49,
          color: jade,
          bold: 700
        });
        y = body(omen.text, y + 4, { x: L + 101, w: span - 101, size: 34, step: 51 }) + 9;
        redNote(omen.note);
        y += 13;
      }
    }
    if (issue.quotes.length) {
      heading(JMNews.sectionNames.quotes, '原笺照录　·　观微朱批');
      for (const { tag, q, note, context } of issue.quotes) {
        if (!selfQuote(q)) continue;
        if (context) y = body(context, y, { color: ink, size: 33, step: 50 }) + 11;
        quote(q, tag);
        redNote(note);
        y += 20;
      }
    }
    if (issue.stories.length) {
      heading(JMNews.sectionNames.tales, '演义连载　·　原笺为证');
      for (const story of issue.stories) article(story, false);
    }
    if (issue.quiz.length) {
      heading(JMNews.sectionNames.quiz, '答在卷尾　·　莫急下翻');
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
      sections.push({ title: '揭卷', y });
      center('◆　揭　卷　◆', y + 43, 31, red, serif);
      y += 85;
      for (const [k, q] of issue.quiz.entries()) {
        // 日期和当日两人的时刻同排，避免跨行后把时间看错一天。
        const proof = q.proof.replace(/　?(\d{2}-\d{2}　\d{2}:)/g, '\n$1').trim();
        text(hanNumber(k + 1) + '、' + labels[q.answer], L, y + 25, 34, jade, serif, 700, 112);
        y = body(proof, y, { x: L + 121, w: span - 121, size: 33, step: 50 }) + 9;
        redNote(q.note);
        y += 11;
      }
    }
    rule(y, gold, L, span, 3);
    center('杰 门 邸 报　·　' + issueNo + ' 完', y + 61, 36, gold, kai);
    center('观微真人执笔　·　原笺照录　·　故事与批注皆为戏作', y + 119, 28, pale, serif);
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
      const sections = [{ title: '回到卷首', y: 0 }];
      layout(c, issue, images, h, sections);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
      if (!blob) throw Error('长图编码未完成');
      return { blob, sections, height: h };
    } finally {
      canvas.width = canvas.height = 1;
    }
  }

  let current;
  // 同地址只加一层预览记录，回退保留报页的筛选和滚动，前进也不重复下载。
  window.addEventListener('popstate', ({ state }) => {
    if (!state?.jmPoster) return current?.close();
    const issue = JMNews.parse('gazette-' + state.jmPoster)?.d;
    open(issue, document.querySelector('[data-news-poster]'), true);
  });
  async function open(issue, button, restored = false) {
    if (current?.open || !issue) return;
    const dialog = document.createElement('dialog');
    current = dialog;
    dialog.id = 'jmNewsPoster';
    dialog.setAttribute('aria-label', '杰门邸报长图');
    dialog.innerHTML = `<div class="npBar">
      <select aria-label="跳到长卷栏目" disabled><option>长卷目录</option></select>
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
      img = find('img'),
      select = find('select');
    let url, proportion = 0, lastHeight = 0;
    // 滚动记录图中位置。转屏或改变窗口时，先按旧比例恢复再更新读数。
    function remember() {
      if (img.offsetHeight === lastHeight && lastHeight) {
        proportion = stage.scrollTop / lastHeight;
      }
    }
    function restore() {
      lastHeight = img.offsetHeight;
      stage.scrollTop = proportion * lastHeight;
    }
    const resize = new ResizeObserver(restore);
    resize.observe(img);
    stage.addEventListener('scroll', remember);
    select.onchange = () => {
      proportion = Number(select.value);
      restore();
      stage.scrollLeft = 0;
      stage.focus({ preventScroll: true });
      select.selectedIndex = 0;
    };
    dialog.addEventListener('keydown', (e) => e.stopPropagation());
    find('[data-np-close]').onclick = close;
    dialog.onclick = (e) => {
      if (e.target === dialog) close();
    };
    zoom.onclick = () => {
      remember();
      const big = stage.classList.toggle('npBig');
      zoom.setAttribute('aria-pressed', String(big));
      zoom.textContent = big ? '缩小' : '放大';
      restore();
      stage.scrollLeft = 0;
    };
    dialog.onclose = () => {
      window.removeEventListener('hashchange', close);
      resize.disconnect();
      if (current === dialog && history.state?.jmPoster === issue.no) history.back();
      dialog.remove();
      if (url) setTimeout(() => URL.revokeObjectURL(url), 30000);
      if (current === dialog) {
        current = null;
        if (button?.isConnected) button.focus({ preventScroll: true });
      }
    };
    window.addEventListener('hashchange', close);
    if (!restored && history.state?.jmPoster !== issue.no) {
      try {
        history.pushState({ ...history.state, jmPoster: issue.no }, '');
      } catch {
        // 本地文件浏览器可能限制历史记录，仍可通过关闭按钮或 Esc 返回。
      }
    }
    document.body.append(dialog);
    dialog.showModal();
    try {
      const [art] = await Promise.all([loadArt(issue), document.fonts.ready]);
      if (!dialog.open) return;
      let result;
      try {
        result = await render(issue, art, 12600000);
      } catch {
        if (!dialog.open) return;
        result = await render(issue, new Map(), 7600000);
      }
      if (!dialog.open) return;
      const { blob, sections, height } = result;
      for (const { title, y } of sections) {
        select.add(new Option(title, Math.max(0, y - 16) / height));
      }
      select.options[0].disabled = true;
      select.disabled = false;
      url = URL.createObjectURL(blob);
      download.download = '杰门邸报-第' + issue.no + '号-' + issue.end + '.png';
      download.href = url;
      img.src = url;
      download.hidden = false;
      img.hidden = false;
      zoom.disabled = false;
      const mobile = matchMedia('(pointer: coarse), (max-width: 799px)').matches;
      status.textContent = mobile
        ? '长按图片保存，或点「下载长图」。'
        : restored ? '已返回长卷预览。' : '若下载未开始，请点「下载长图」。';
      if (!mobile && !restored) download.click();
    } catch (error) {
      status.textContent = '排印未成，请关闭后重试。正文仍可在邸报中查阅。';
      console.warn('邸报排印失败', error);
    }
  }
  window.JMNewsPoster = { open, artFor };
})();

;
/* scripts/gazette.js */
// 每个期号对应一份存卷。真实弹幕、说书与朱批分开排印。
(() => {
  const sortByIssue = new Map();
  const searches = new Map();
  // 前两期的存卷保留原样。只对齐旧版统计栏和固定题干，原笺、署名和故事照录。
  const oldQuestions = new Map([
    ['这三天，带「主人」二字的弹幕，谁发得最多？', '只看带「主人」二字的原笺，这三天谁写得最多？'],
    ['跟前期相比，谁的弹幕条数增加得最多？', '跟前期相比，谁的原笺增加得最多？'],
    ['把本期每天零点至清晨六点前的弹幕加起来，谁发得最多？', '本期每天零点至清晨六点前，谁留下的原笺最多？']
  ]);
  function edition(d) {
    if (d.no > 2) return d;
    const omens = d.omens.map(o => ({
      ...o,
      title: o.title === '传音骤起' ? '原笺骤增' : o.title,
      text: o.text.replace('前期未见传音', '前期未见原笺').replace('条弹幕', '条原笺')
        .replace('清晨六点前的弹幕', '清晨六点前的原笺').replace('的发言占比', '的原笺占比')
        .replace('没有发言记录', '未见原笺').replace(/这回发言最多的地方是([^。]+)的直播间。/, '这回在$1的直播间说得最多。')
    }));
    const quiz = d.quiz.map(q => ({ ...q, ask: oldQuestions.get(q.ask) || q.ask }));
    return { ...d, omens, quiz };
  }
  const issues = window.JMNewsData?.map(edition);
  if (!issues?.length) return;
  const latest = issues[0],
    { room, place, fmt } = JMTian;
  const desks = [
    ['front', '宗门头条'],
    ['rank', '近来修为'],
    ['moves', '道心异动'],
    ['quotes', '本期杰语'],
    ['tales', '宗门奇闻'],
    ['quiz', '本期五问'],
    ['book', '往期邸报']
  ];
  const sectionNames = Object.fromEntries(desks);
  const byId = (i) => people[i].title;
  const no = (d) => (d.no === 1 ? '创刊号' : '第' + hanNumber(d.no, true) + '期');
  const span = (a, b) =>
    a.replaceAll('-', '.') + ' — ' + (a.slice(0, 4) === b.slice(0, 4) ? b.slice(5) : b).replaceAll('-', '.');
  const stamp = (d) => span(d.start, d.end);
  const archiveSpan = span(issues[issues.length - 1].start, latest.end);
  const short = (d) => d.slice(5).replace('-', '.');
  const num = (n) => (n > 0 ? '+' : n < 0 ? '−' : '') + fmt(Math.abs(n));
  const pct = (a, b) => (!b ? '—' : a > 0 && a * 1000 < b ? '不足 0.1%' : ((100 * a) / b).toFixed(1) + '%');
  const face = (i) => `<img src="${esc(jmAsset(people[i].face))}" alt="" width="38" height="38">`;
  const button = (key, text, cls = '') => `<button class="${cls}" data-tj-go="${key}">${text}</button>`;
  const url = (d, p = 'front', k) =>
    ['gazette', d.no, p === 'front' ? '' : p, k].filter((x) => x !== '' && x != null).join('-');
  const go = (d, p, text, cls = '', k) => button(url(d, p, k), text, cls);
  const newsSig = `<button class="nwSeal" data-wonder="news" aria-label="听风楼印">听风<br>楼印</button>`;
  const seal = `<svg class="nwTower" viewBox="0 0 84 80" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M1 67 17 38l8 14m-17 9L18 48l8 8m36-3 8-21 13 35M4 70h75M19 74h47M42 1v9m-6 1h12M21 17q12 0 21-9 9 9 21 9l-4 3H25Zm8 4v11m26-11v11M14 30q12 4 28-8 16 12 28 8l-5 6H19Zm11 7v10m34-10v10M10 45q15 6 32-7 17 13 32 7l-7 7H17Zm12 9h40M26 54v16m32-16v16m-23 0V56h14v14m-7-13v13m-9-33v5m18-5v5M1 26l6-7 8 10m-1-25q6 0 8 5 3-4 8-4M60 6q3 0 5 3 3-4 6-4"/></svg>`;
  const person = (i, cls = 'nwPerson') =>
    `<button data-ming="${i}" class="${cls}" title="打开天机命簿">${face(i)}${esc(byId(i))}</button>`;
  function parse(key) {
    if (key === 'gazette-index') return { d: latest, page: 'quotes', index: true };
    const mo = /^gazette(?:-(\d+))?(?:-(rank|moves|quotes|tales|quiz|book|me))?(?:-(\d+))?$/.exec(key);
    if (!mo) return;
    const d = mo[1] ? issues.find((a) => a.no === +mo[1]) : latest;
    const page = mo[2] || 'front',
      k = mo[3] === undefined ? undefined : +mo[3];
    if (!d) return;
    if (page === 'me' && !d.rows.some((r) => r.i === k)) return;
    if (k !== undefined && page !== 'me' && !(page === 'tales' && d.stories[k])) return;
    return { d, page, k };
  }
  function placeName(rid) {
    return [place(rid), room(rid)].filter(Boolean).join(' · ');
  }
  function detail(q, render = esc) {
    const [i, t, rid, txt] = q;
    return `<div class="nwWitness">${person(i)}<time datetime="${t.replace(' ', 'T')}+08:00">${render(short(t.slice(0, 10)) + ' ' + t.slice(11))}</time><small>${render(room(rid))}</small><q>${render(txt)}</q></div>`;
  }
  const ink = (text, render = esc) => `<aside class="nwInk"><b>观微<br>朱批</b><p>${render(text)}</p></aside>`;
  const prose = (a) => a.story.map((t) =>
    `<p>${esc(t).replace(/「[^」]+」/g, '<span>$&</span>')}</p>`
  ).join('');
  const eyebrow = (txt) => `<div class="nwEye">${esc(txt)}</div>`;
  function head(d, page, index) {
    const mast = `<div class="nwHead"><div class="nwWordmark">${newsSig}<div><h1><button data-wonder="news">杰门邸报</button></h1><p>风过千山收一语，灯明半夜又成书</p></div></div>`;
    // 历期检索没有所属期号，不能挂上最新一期的版签或长图。
    if (index) return mast +
      `<div class="nwPress"><b>听风楼刊　·　共 ${issues.length} 期</b><time>${archiveSpan}</time></div>
      ${go(d, 'book', '往期邸报', 'nwSave')}</div>`;
    const tabs = desks.map(([id, text]) => {
      const pressed = (page === 'me' ? 'rank' : page) === id;
      const label = id === 'book' ? '往期<span>邸报</span>' : `<span>${text.slice(0, 2)}</span>${text.slice(2)}`;
      return `<button data-tj-go="${url(d, id)}" aria-pressed="${pressed}" aria-label="${text}">${label}</button>`;
    });
    return mast + `
    <div class="nwPress"><b>听风楼刊　·　${no(d)}</b><time>${stamp(d)}</time></div>
    <button class="nwSave" data-news-poster><svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5"/></svg>下载长图</button></div>
    <div class="nwTabs" role="group" aria-label="邸报栏目">${tabs.join('')}</div>`;
  }
  function title(d, key, txt, note) {
    return `<div class="nwSection">${eyebrow(key)}<h2>${esc(txt)}</h2><p>${esc(note)}</p></div>`;
  }
  function next(d, p) {
    const index = desks.findIndex(([k]) => k === p);
    const [id, t] = desks[(index + 1) % desks.length];
    const back = index ? go(d, desks[index - 1][0], '← ' + desks[index - 1][1]) : '';
    return `<div class="nwNext">${back}${go(d, id, (id === 'front' ? '重读' : '下一版') + '　' + t + ' →', 'nwPrimary')}</div>`;
  }
  function delta(r) {
    const v = r.n - r.prev;
    return `<span class="nwDelta ${v > 0 ? 'up' : v < 0 ? 'down' : ''}">${num(v)}<small>${!r.prev ? (r.n ? '本期有录' : '均无记录') : v === 0 ? '持平' : (v > 0 ? '+' : '−') + pct(Math.abs(v), r.prev)}</small></span>`;
  }
  function daily(r, dates, old) {
    const rows = old ? r.prevDays : r.days,
      high = Math.max(...r.prevDays, ...r.days, 1);
    return `<div class="nwDates ${old ? 'prev' : ''}">${rows.map((v, j) => `<div><b>${fmt(v)}</b><div><i style="height:${(100 * v) / high}%"></i></div><small>${short(dates[j])}</small></div>`).join('')}</div>`;
  }
  function graph(d, r) {
    return `<div class="nwChart"><section><b>前期</b>${daily(r, d.prevDates, true)}</section><section><b>本期</b>${daily(r, d.dates, false)}</section></div>`;
  }
  function table(d, sort = 'n') {
    const rows = d.rows
      .slice()
      .sort(
        (a, b) =>
          (sort === 'growth' ? b.n - b.prev - (a.n - a.prev) : b[sort] - a[sort]) || b.n - a.n || a.i - b.i
      );
    return `<div class="nwColumns"><span>本期名次 / 门人</span><span>前期</span><span>本期</span><span>增减</span><span>凌晨</span><span></span></div>
   ${rows.map((r) => go(d, 'me', `<span><em class="${r.rank && r.rank <= 3 ? 'nwTop' : ''}">${r.rank || '—'}</em>${face(r.i)}<b>${esc(byId(r.i))}</b></span><span>${fmt(r.prev)}</span><strong>${fmt(r.n)}</strong>${delta(r)}<span>${fmt(r.night)}</span><span>›</span>`, 'nwColumns', r.i)).join('')}`;
  }
  function ranks(d) {
    const prior = issues.find((x) => x.start === d.prevStart && x.end === d.prevEnd);
    const comparison = prior && prior.total !== d.prev
      ? ` 两段都按本期的 ${d.rows.length} 席重算。${no(prior)}原刊统计 ${prior.rows.length} 席，共 ${fmt(prior.total)} 条。`
      : '';
    const sums = {
      days: d.dates.map((_, i) => d.rows.reduce((s, r) => s + r.days[i], 0)),
      prevDays: d.prevDates.map((_, i) => d.rows.reduce((s, r) => s + r.prevDays[i], 0))
    };
    return (
      title(
        d,
        '贰版　／　近来修为',
        '原笺堆成山，谁最费墨？',
        '本期 ' + short(d.start) + ' 至 ' + short(d.end) + '，与 ' + short(d.prevStart) + ' 至 ' + short(d.prevEnd) + ' 对照。均按北京时间统计。' + comparison
      ) +
      `<section class="nwStats">${[
        [fmt(d.total), '本期原笺'],
        [fmt(d.prev), '前期原笺'],
        [num(d.total - d.prev), '增减条数'],
        [d.rows.filter((x) => x.n).length + ' / ' + d.rows.length, '有记录的门人']
      ]
        .map(([n, t]) => `<div><b>${n}</b>${t}</div>`)
        .join('')}</section>` +
      graph(d, sums) +
      `<div class="nwOrder"><b>门人榜 · 点名查行迹</b><select aria-label="修为排序" data-nw-sort><option value="n">按本期条数</option><option value="growth">按增减条数</option><option value="night">按凌晨条数</option><option value="prev">按前期条数</option></select></div><div class="nwTable">${table(d)}</div><p class="nwInfo">名次按本期条数排，同数并列。凌晨指每天零点至六点前。未收录记作零，不据此判断是否到场。</p>`
    );
  }

  const artFor = (d, k) => JMNewsPoster.artFor(d, k === undefined ? d.lead : d.stories[k]);
  // 窄屏优先在逗号、引号后换行，长句仍可在词组内部折行。
  const taleTitle = (text) => esc(text).replace(/^(.+?[，」])(.+)$/, '<span>$1</span><span>$2</span>');
  function painting(pic) {
    const caption = [37, 38].includes(pic.id) ? '看图读后话'
      : pic.id === 54 ? '看泰妍和七七的同游图' : '同游图 · 另读一则';
    const source = jmReadingSource('assets/' + pic.thumb, '(max-width:920px) 90vw, min(46vw,566px)');
    return `<button class="nwPrint" data-stage="painting-${pic.id}" aria-label="${caption}，${esc(pic.title)}"><img${source} alt="${esc(pic.title)}"><span>${caption} ↗</span></button>`;
  }
  function front(d) {
    const a = d.lead;
    const [speaker, when, where] = a.quotes[0];
    const shared = a.quotes.every(
      ([i, t, rid]) => i === speaker && rid === where && when.slice(0, 10) === t.slice(0, 10)
    );
    return `<div class="newsFront"><div class="nwLead">
    <article>${eyebrow('头版　／　' + placeName(a.quotes[0][2]))}<h2>${esc(a.title)}</h2>
      <div class="nwCredit">观微真人　执笔<i></i>据本期原笺演义</div>
      <div class="nwProse">${prose(a)}</div>${ink(a.note)}
    </article>
    ${painting(artFor(d))}
    <section class="nwProbe">
      <div class="nwWitnessTitle">当日原笺 <small>${shared ? esc(byId(speaker) + ' · ' + room(where)) + ' · ' + short(when.slice(0, 10)) : '共 ' + a.quotes.length + ' 条'}</small><button data-replay>逐条重看 ↻</button></div>
      <div class="nwLines${shared ? ' nwTimeline' : ''}">${shared ? a.quotes.map(([i, t, rid, txt]) => `<div><time title="${esc(byId(i) + ' · ' + room(rid))}">${t.slice(11)}</time><p>${esc(txt)}</p></div>`).join('') : a.quotes.map((q) => detail(q)).join('')}</div>
      ${d.no === 1 ? `<button class="nwParen" data-paren aria-expanded="false">替祖师合上右括号 <strong>）</strong></button>
        <div class="nwAside" hidden>「辛苦了 主人（试探）」<small>楼中戏作，原笺仍少半边。</small>
        <p>观微批曰　句子倒是圆了。可惜这一合，把尾巴夹在了里头。门外还等着听三声呢。</p>
        <button class="nwPrimary" data-fun="romance-1">到番外替杰哥拿个主意 ↗</button></div>` : ''}
    </section></div>
   <div class="nwInBrief">
    ${go(d, 'rank', `<small>较 ${short(d.prevStart)} 至 ${short(d.prevEnd)}　${num(d.total - d.prev)}</small><b>全宗原笺 ${fmt(d.total)} 条</b><span>${d.rows.length} 席修为${icon('arrow')}</span>`)}
    ${go(d, 'moves', `<small>道心异动　·　${d.omens.length} 则</small><b>${d.omens.length ? esc(byId(d.omens[0].i)) + ' · ' + esc(d.omens[0].title) : '此间风平浪静'}</b><span>门人动向${icon('arrow')}</span>`)}
    ${go(d, 'quiz', `<small>听风楼　·　本期五问</small><b>${d.no === 1 ? '暖妹席上，谁先开口？' : '可识故人笔迹？'}</b><span>试答五问${icon('arrow')}</span>`)}
   </div>
   ${eyebrow('宗门奇闻　／　本期连载')}
   <div class="nwGallery">${d.stories.map((a, i) => go(d, 'tales', `<img loading="lazy" alt="" src="${esc(jmAsset('assets/' + artFor(d, i).thumb))}"><small>第${hanNumber(i + 1)}折　${esc(a.series)}</small><b>${taleTitle(a.title)}</b>`, 'nwTile', i)).join('')}</div>
   <div class="nwColophon">${seal}<div>自道轻声人不知，<br>满山已在学新诗。</div><b>听风楼主　观微真人</b></div></div>`;
  }
  function moves(d) {
    return (
      title(d, '叁版　／　道心异动', '风从哪座山头来', '对照两期记录，看看谁换了常去的山头，谁悄悄改了名。') +
      `<div class="nwMoves">${d.omens.map(({ i, title, text, note }) => `<section><div>${person(i)}<strong>${esc(title)}</strong></div><p>${esc(text)}</p>${ink(note)}${go(d, 'me', '查两期行迹 →', 'nwArrow', i)}</section>`).join('') || '两期之间尚无可记的动向。'}</div>`
    );
  }
  function allLines(d) {
    const out = d.quotes.slice(),
      seen = new Set(out.map((x) => x.q.join('|')));
    for (const [j, a] of [d.lead, ...d.stories].entries())
      for (const q of a.quotes)
        if (!seen.has(q.join('|'))) {
          seen.add(q.join('|'));
          out.push({ tag: a.series || '头条', note: a.note, context: a.title, q, source: j ? url(d, 'tales', j - 1) : url(d) });
        }
    return out;
  }
  function lines(d, index) {
    const heading = index
      ? title(d, '听风楼　／　原笺与朱批', '历期杰语', '汇集各期原笺，选期号可单独查阅。')
      : title(d, '肆版　／　本期杰语', '原话落纸，朱笔随行', '原笺附有来由，点人名可翻命簿。');
    const ever = '<option value="ever">历期全部原笺</option>';
    const options = index
      ? ever + issues.map(x => `<option value="${x.no}">${no(x)} · ${short(x.start)}–${short(x.end)}</option>`).join('')
      : `<option value="pick">本期精选 · ${d.quotes.length} 条</option><option value="all">本期全部原笺</option>` + ever;
    return heading + `<div class="nwTools"><input type="search" data-news-query placeholder="搜原笺、别称、房间、朱批" aria-label="查找邸报原笺"><select aria-label="查找范围" data-news-range>${options}</select></div><div class="nwLinesList"></div>`;
  }
  function lineList(d, q, kind) {
    const terms = jmTerms(q);
    const render = terms.length ? (s) => JMRead.marked(s, terms) : esc;
    const hits = (kind === 'ever' ? issues : [d]).flatMap((x) =>
      // allLines 保留本期精选在前。筛选前取原序号，同期或历期检索都用同一个位置。
      (kind === 'pick' ? x.quotes : allLines(x))
        .flatMap((v, index) => {
          const [i, t, rid, s] = v.q;
          const fields = [people[i].words, byId(i), t, ...jmDateWords(t.slice(0, 10)),
            rid, placeName(rid), s, v.note, v.context, v.tag];
          if (!jmMatches(jmFields(fields), terms)) return [];
          const body = v.source
            ? button(v.source, '读故事 · ' + render(v.context) + ' →', 'nwSource')
            : `<p>${render(v.context)}</p>`;
          return `<article data-news-quote="${x.no}-${index}"><div class="nwFlag"><b>${render(v.tag)}</b>${kind === 'ever' ? no(x) : ''}</div>${detail(v.q, render)}${body}${ink(v.note, render)}</article>`;
        })
    );
    const count = hits.length ? '共 ' + hits.length + ' 条原笺' : '卷中未见，换个称谓或词句试试。';
    return `<div class="nwInfo" role="status">${count}</div>` + hits.join('');
  }
  function showLines(d, { text = '', range = 'pick' } = {}) {
    $('[data-news-query]').value = text;
    $('[data-news-range]').value = range;
    $('.nwLinesList').innerHTML = lineList(d, text, range);
  }
  function quoteTarget(key, index) {
    const { d } = parse(key);
    const list = $('.nwLinesList');
    if (!list || !d.quotes[index]) return;
    const find = () => list.querySelector(`[data-news-quote="${d.no}-${index}"] .nwWitness`);
    const visible = find();
    if (visible) return visible;
    // 目录直达时，临时解除挡住原话的筛选。保留读者上次查报的条件，普通翻回仍可接着查。
    showLines(d);
    return find();
  }
  // 从本期杰语打开目录又点回同一期时，后退会复用目录下方的报页，需要还原原来的筛选。
  window.addEventListener('popstate', ({ state }) => {
    if (state?.jm?.key !== 'directory' || state.jm.section !== JMTian.key() || !$('.nwLinesList .jrHit')) return;
    const { d } = parse(state.jm.section);
    showLines(d, searches.get(d.no));
  });
  function tales(d, k = 0) {
    const a = d.stories[k],
      pic = artFor(d, k);
    return `<div class="nwTales"><div class="nwCap"><div class="nwEye"><span>伍版　／　</span>宗门奇闻</div><span>第 ${k + 1} 折 / 共 ${d.stories.length} 折</span>
      <select data-nw-select-tale aria-label="选折">${d.stories.map((s, j) => `<option value="${j}" ${k === j ? 'selected' : ''}>第${hanNumber(j + 1)}折 · ${esc(s.series)}</option>`).join('')}</select></div>
    <div class="nwSerial">${d.stories.map((s, j) => `<button aria-pressed="${j === k}" data-tj-go="${url(d, 'tales', j)}">${esc(s.series)}</button>`).join('')}</div>
    <div class="nwTale"><article><h2>${taleTitle(a.title)}</h2><div class="nwCredit">${esc(a.series)}　·　宗门演义</div><div class="nwProse">${prose(a)}</div>${ink(a.note)}</article>
      ${painting(pic)}
      <section class="nwSources">${eyebrow('本折原笺　／　' + a.quotes.length + ' 条')}<div>${a.quotes.map((q) => detail(q)).join('')}</div></section></div>
    ${JMRead.more('gazette-' + d.no + '-tales-' + k)}
    <div class="nwNext">${k ? go(d, 'tales', '← 上一折', '', k - 1) : go(d, 'quotes', '← 本期杰语')}${k + 1 < d.stories.length ? go(d, 'tales', '下一折　' + esc(d.stories[k + 1].series) + ' →', 'nwPrimary', k + 1) : go(d, 'quiz', '答本期五问 →', 'nwPrimary')}</div></div>`;
  }

  function findPerson(d, k) {
    const r = d.rows.find((v) => v.i === k);
    const named = new Map([...r.prevRooms, ...r.rooms]);
    const before = new Map(r.prevRooms),
      after = new Map(r.rooms);
    const ids = [...named.keys()].sort(
      (a, b) => (after.get(b) || 0) - (after.get(a) || 0) || (before.get(b) || 0) - (before.get(a) || 0)
    );
    const notes = d.omens.filter((o) => o.i === k),
      matches = allLines(d).filter((v) => v.q[0] === k);
    const past = issues.flatMap((x) => {
      const s = x.rows.find((y) => y.i === k);
      return s
        ? [go(x, 'me', `<b>${no(x)}</b><small>${stamp(x)}</small><b>${fmt(s.n)} 条</b>`, 'nwPast', k)]
        : [];
    });
    return `<section class="nwPersonal"><div class="nwOrder">${person(k)}<select aria-label="查其他门人" data-nw-member>${d.rows.map((x) => `<option value="${x.i}" ${x.i === k ? 'selected' : ''}>${esc(byId(x.i))}</option>`).join('')}</select></div>
    <div class="nwStats"><div><b>${fmt(r.n)}</b>本期原笺</div><div><b>${num(r.n - r.prev)}</b>比前期</div><div><b>${r.rank ? '第 ' + r.rank + ' 名' : '未入榜'}</b>全宗位次</div><div><b>${r.night}</b>凌晨原笺</div></div>${graph(d, r)}
    <div class="nwGrid">
    <section>${eyebrow('原笺分布　／　仅列有名称的房间')}
    <div class="nwRooms"><b>房间</b><b>前期</b><b>本期</b><b>本期占比</b>${ids.map((id) => `<span>${esc(room(id))}</span><span>${fmt(before.get(id) || 0)}</span><strong>${fmt(after.get(id) || 0)}</strong><span>${pct(after.get(id) || 0, r.n)}</span>`).join('')}</div>
    ${r.n ? '' : '<p>本期未见原笺，执笔人只留白，不作推断。</p>'}
    <p class="nwInfo">前期 ${span(d.prevStart, d.prevEnd)}。占比按本人本期原笺总数计算，未标名称的房间只计入总数。</p>
    </section><section>${notes.map((o) => `${eyebrow('道心异动　／　' + o.title)}<p>${esc(o.text)}</p>${ink(o.note)}`).join('')}
    ${eyebrow('历期足迹')}${past.join('')}</section></div>
    <section class="nwSources">${eyebrow('本期选录　／　' + matches.length + ' 条')}<div>${matches.map((x) => detail(x.q)).join('') || '<p>本期未选录这位门人的原笺。</p>'}</div></section>
    <div class="nwNext">${go(d, 'rank', '← 近来修为')}<button data-ming="${r.i}" class="nwPrimary">查看全部月份 ↗</button></div></section>`;
  }
  function book(d) {
    return `<section class="newsBook">${title(d, '柒版　／　往期邸报', '一卷一存，留待重读', issues.length === 1 ? '创刊号已入藏。点封面重读，点人名查行迹。' : '共藏 ' + issues.length + ' 期，按定稿时的数字留存。')}
   <div class="nwArchive">${issues.map((x) => go(x, 'front', `<img src="${esc(jmAsset('assets/' + artFor(x).thumb))}" alt=""><small>${no(x)}　·　${stamp(x)}</small><b>${esc(x.lead.title)}</b><span>${fmt(x.total)} 条原笺　·　${x.stories.length} 折奇闻　↗</span>`)).join('')}</div>
   ${eyebrow('按人查卷　／　' + no(d))}<div class="nwRoster">${[...d.rows]
     .sort((a, b) => a.i - b.i)
     .map((x) => go(d, 'me', face(x.i) + `<span>${esc(byId(x.i))}<small>${fmt(x.n)} 条</small></span>`, '', x.i))
     .join('')}</div>
   <p class="nwInfo">旧报保留定稿时的数字，后补的原笺归入天机阁。观微执笔，不入榜。</p></section>`;
  }
  // 创刊号首问保留存卷的逐日时刻，按人对齐，题解与答后回顾共用。
  function proof(d, q) {
    const times = [...q.proof.matchAll(/(\d{2}-\d{2})　(\d{2}:\d{2}:\d{2}) \/ (\d{2}:\d{2}:\d{2})/g)];
    if (d.no !== 1 || q !== d.quiz[0] || times.length !== d.dates.length) return `<p>${esc(q.proof)}</p>`;
    return `<table class="nwTimes"><caption>每日首条原笺 · 北京时间</caption>
      <thead><tr><th scope="col">日期</th><th scope="col">阿绿</th><th scope="col">CS 哥</th></tr></thead>
      <tbody>${times.map(([, day, a, b]) => `<tr><th scope="row">${day}</th><td>${a < b ? '<b>' + a + '</b>' : a}</td><td>${b < a ? '<b>' + b + '</b>' : b}</td></tr>`).join('')}</tbody></table>`;
  }
  function runQuiz(holder, d) {
    const id = 'gazette-' + d.no + '-' + d.end + '-1',
      questions = d.quiz;
    function readProgress() {
      const value = JMFun.load(id, null);
      if (
        !value ||
        !Number.isInteger(value.k) ||
        value.k < 0 ||
        value.k > questions.length ||
        !Array.isArray(value.choices) ||
        ![value.k, value.k + 1].includes(value.choices.length) ||
        value.choices.some((v, j) => !Number.isInteger(v) || !questions[j]?.options[v])
      )
        return { k: 0, choices: [] };
      return { k: value.k, choices: value.choices };
    }
    let state = readProgress();
    const correct = (k) => questions[k].answer === state.choices[k];
    function draw(focus, save = false) {
      const k = state.k,
        q = questions[k],
        score = state.choices.filter((_, j) => correct(j)).length,
        reveal = state.choices.length > k;
      const saved = !save || JMFun.save(id, state);
      holder.innerHTML =
        `<div class="nwCap">${eyebrow(no(d) + '　／　本期五问')}<b>答中 ${score} / ${questions.length}</b></div>
    <div class="nwSteps">${questions.map((a, j) => `<span class="${j < state.choices.length ? (correct(j) ? 'win' : 'lose') : j === k ? 'now' : ''}">${j < state.choices.length ? (correct(j) ? '中' : '失') : hanNumber(j + 1)}</span>`).join('')}</div>` +
        (q
          ? `<h2>${esc(q.ask)}</h2><div class="nwOptions">${q.options.map((text, j) => `<button data-nw-answer="${j}" ${reveal ? 'disabled' : ''} class="${reveal && j === q.answer ? 'win' : reveal && j === state.choices[k] ? 'lose' : ''}"><b>${'甲乙丙丁'[j]}</b>${esc(text)}${!reveal ? '' : q.answer === j ? '　✓' : state.choices[k] === j ? '　×' : ''}</button>`).join('')}</div>
     ${reveal ? `<section class="nwAnswer" role="status" tabindex="-1"><h3>${correct(k) ? '料得分毫不差' : '这一局眼拙了'}　·　${esc(q.options[q.answer])}</h3>${proof(d, q)}${q.evidence.map((q) => detail(q)).join('')}${ink(q.note)}<button data-nw-next class="nwPrimary">${k + 1 === questions.length ? '领听风楼名帖' : '下一问 →'}</button></section>` : ''}`
          : `<div class="nwAward"><b>听风楼授印</b><h2>${['山外过客', '借报书生', '跑堂小厮', '听风校书', '掌灯判官', '楼主亲笔'][score]}</h2>
      <p>${score === 5 ? '观微把笔一搁。下期还没开印，阁下连眉批都能背了。' : '五桩趣事，识得' + hanNumber(score) + '桩。再翻几页，便知谁在嘴硬。'}</p><button data-nw-retry class="nwPrimary">重答五问</button></div>
      ${questions.map((q, j) => {
        const count = q.evidence.length;
        const label = (correct(j) ? '答中' : '答错') + (count ? ' · 原笺 ' + count + ' 条' : ' · 查对答案');
        return `<details class="jrProof nwReview">${JMRead.proofSummary(q.ask, '', label)}
          <b>${esc(q.options[q.answer])}</b>${proof(d, q)}${q.evidence.map((q) => detail(q)).join('')}</details>`;
      }).join('')}`) +
        (saved ? '' : '<small>当前浏览器仅在此页保留进度。</small>');
      if (focus) {
        const el = holder.querySelector('.nwAnswer') || holder;
        el.focus({ preventScroll: true });
        el.scrollIntoView({ block: 'start' });
      }
    }
    holder.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      // 同一期在其他标签页已作答时，先展示新进度，旧题的点击不计入新题。
      const current = readProgress();
      if (current.k !== state.k || current.choices.join() !== state.choices.join()) {
        state = current;
        draw(true);
        toast('另一页已更新答卷，已为你接上进度');
        return;
      }
      const k = state.k,
        v = +b.dataset.nwAnswer;
      if (questions[k]?.options[v] && state.choices.length === k) state.choices.push(v);
      else if ('nwNext' in b.dataset && state.choices.length === k + 1) state.k++;
      else if ('nwRetry' in b.dataset && k === questions.length) state = { k: 0, choices: [] };
      else return;
      draw(true, true);
    };
    draw(false);
  }
  // 同一期可以在历史里出现多次。只在离开报页时记住这一页的筛选和入口，
  // 免得后来查的词或换过的排序覆盖上一次的阅读位置。
  function remember(root, key, button) {
    if (history.state?.jm?.key !== key) return;
    const query = root.querySelector('[data-news-query]');
    const news = {
      search: query && { text: query.value, range: root.querySelector('[data-news-range]').value },
      sort: root.querySelector('[data-nw-sort]')?.value,
      expanded: !!root.querySelector('[data-paren][aria-expanded=true]'),
      reviews: [...root.querySelectorAll('.nwReview')].map(el => el.open),
      go: button.dataset.tjGo,
      index: [...root.querySelectorAll('[data-tj-go]')].indexOf(button),
      top: button.getBoundingClientRect().top,
      y: scrollY
    };
    try {
      history.replaceState({ ...history.state, news }, '');
    } catch {} // 禁用 History API 时照常翻版。
  }
  // 只在报内主动翻版时定位。首次从首页、目录或分享链接进报仍看到报头。
  let turn;
  function position(root, saved, action) {
    const find = s => root.querySelector(s);
    if (saved) {
      // 返回时若重播入场，测得的位置会带上动画起点的位移。
      find('.nwInside').style.animation = 'none';
      if (saved.expanded) find('[data-paren]')?.click();
      root.querySelectorAll('.nwReview').forEach((el, j) => { el.open = !!saved.reviews[j]; });
    }
    // 矮横屏的站点导航会占去半屏，首次进入让报头刚好露在工具栏下面。
    const compact = matchMedia('(orientation: landscape) and (max-height: 480px)').matches;
    if (!saved && !action && !compact) return;
    // 天机阁换卷会先回到分卷入口。等它结束后，按新排版定位到原来的行。
    requestAnimationFrame(() => {
      if (!root.isConnected || document.querySelector('dialog[open]') || find('.jrHit')) return;
      // WebKit 可能在这一帧前已把焦点交给搜索框，避免打断正在输入的字。
      if (root.contains(document.activeElement) &&
          !document.activeElement.matches('[data-nw-member], [data-nw-select-tale]')) return;
      if (!saved && !action) {
        if (!scrollY) find('.nwHead').scrollIntoView({ block: 'start', behavior: 'instant' });
        return;
      }
      const selector = find('[data-nw-select-tale]');
      if (saved) {
        let button = saved.go ? root.querySelectorAll('[data-tj-go]')[saved.index] : selector || find('[data-news-range]');
        if (button?.dataset.tjGo !== saved.go) button = null;
        // 读到一半转屏，选折按钮和下拉框可能已经互换。
        if (button && !button.offsetWidth && selector) {
          button = selector.offsetWidth ? selector : find('.nwSerial [aria-pressed=true]');
        }
        if (button?.offsetWidth) {
          const head = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
          const top = Math.max(head, Math.min(saved.top, innerHeight - button.offsetHeight));
          scrollBy(0, button.getBoundingClientRect().top - top);
          button.focus({ preventScroll: true });
        } else scrollTo(0, saved.y);
        return;
      }
      const serial = action === 'tale' && (selector?.offsetWidth ? selector : find('.nwSerial'));
      const target = serial || (action === 'range' ? find('.nwHead') : find('.nwTabs'));
      const active = action === 'range' ? find('[data-news-range]') : action === 'member' ? find('[data-nw-member]') :
        target.matches('select') ? target : target.querySelector('[aria-pressed=true]');
      target.scrollIntoView({ block: 'start', behavior: 'instant' });
      active?.focus({ preventScroll: true });
    });
  }
  // 杰语横竖屏会在单双栏间切换。滚动停下再记原笺，在新栏宽下仍读到这一则。
  let reading;
  window.addEventListener('scrollend', () => {
    const x = reading?.column ?? 0.35;
    reading = null;
    if (!scrollY || !$('.hasNews .nwLinesList')) return;
    const y = innerHeight * 0.45;
    const card = document.elementFromPoint(innerWidth * x, y)?.closest('[data-news-quote]');
    if (!card) return;
    const box = card.getBoundingClientRect();
    reading = { id: card.dataset.newsQuote, width: innerWidth, column: x, ratio: (y - box.top) / box.height };
  });
  window.addEventListener('resize', () => {
    if (!reading || reading.width === innerWidth || document.querySelector('dialog[open]')) return;
    const card = $('.hasNews [data-news-quote="' + reading.id + '"]');
    if (!card) return;
    const box = card.getBoundingClientRect();
    reading.width = innerWidth;
    reading.column = (box.left + box.width / 2) / innerWidth;
    scrollBy(0, box.top + box.height * reading.ratio - innerHeight * 0.45);
  });
  function mount(root, key) {
    reading = null;
    const { d, page, k, index } = parse(key);
    const action = turn?.key === key && turn.action;
    turn = null;
    const saved = !action && history.state?.jm?.key === key && history.state.news;
    // 小屏先读报，六个同级入口留在「天机阁分卷」内。
    const nav = document.querySelector('#tjGate .tjNav');
    if (nav && !nav.parentElement.querySelector('.nwMenu')) {
      nav.id = 'nwSiblings';
      const menu = document.createElement('button');
      menu.className = 'nwMenu';
      menu.setAttribute('aria-controls', nav.id);
      menu.setAttribute('aria-expanded', 'false');
      menu.textContent = '天机阁分卷';
      menu.onclick = () => menu.setAttribute('aria-expanded', String(menu.getAttribute('aria-expanded') !== 'true'));
      nav.before(menu);
    }
    const section = {
      front,
      rank: ranks,
      moves,
      quotes: () => lines(d, index),
      tales,
      quiz: () => '<section class="newsQuiz" tabindex="-1"></section>',
      book,
      me: findPerson
    }[page];
    const onward = index ? `<div class="nwNext">${go(latest, 'front', '读最新一期 →', 'nwPrimary')}</div>`
      : ['me', 'tales'].includes(page) ? '' : next(d, page);
    root.innerHTML = `<div class="nwSheet">${head(d, page, index)}<div class="nwInside">${section(d, k)}${onward}</div>
    <div class="nwFoot"><b>听风楼　·　${index ? '历期杰语' : no(d)}</b>原笺照录，故事与朱批皆为戏作。<span>${index ? archiveSpan : stamp(d)}</span></div></div>`;
    document.title = '杰门邸报 · ' + (index ? '历期杰语' : no(d) + ' · ' + (sectionNames[page] || byId(k)));
    if (d === latest && page !== 'book' && !index) {
      JMFun.save('news-read', d.end);
      badge();
    }
    const find = (s) => root.querySelector(s);
    if (page === 'quiz') runQuiz(find('.newsQuiz'), d);
    if (page === 'quotes') {
      const input = find('[data-news-query]'),
        filter = find('[data-news-range]');
      // 仅在当前窗口保留，翻回原卷复原检索条件，分享网址不携带搜索词。
      const scope = index ? 'index' : d.no;
      const prior = saved?.search || searches.get(scope);
      showLines(d, prior || { range: index ? 'ever' : 'pick' });
      let range = filter.value;
      const update = () => {
        reading = null;
        range = filter.value;
        searches.set(scope, { text: input.value, range });
        find('.nwLinesList').innerHTML = lineList(d, input.value, range);
      };
      input.oninput = () => {
        if (input.value && filter.value === 'pick') filter.value = 'all';
        update();
      };
      filter.onchange = () => {
        if (index || filter.value === 'ever') {
          // 先存来处的范围，跨期时带上检索词，分享只携带期号。
          const issue = index && issues.find(x => x.no === +filter.value);
          filter.value = range;
          remember(root, key, filter);
          searches.set(issue ? issue.no : 'index', { text: input.value, range: issue ? 'all' : 'ever' });
          turn = { key: issue ? url(issue, 'quotes') : 'gazette-index', action: 'range' };
          JMNav.visit(turn.key);
          return;
        }
        if (filter.value === 'pick') input.value = '';
        update();
      };
    }
    if (page === 'rank' && (saved?.sort || sortByIssue.has(d.no))) {
      const sort = saved?.sort || sortByIssue.get(d.no);
      find('[data-nw-sort]').value = sort;
      find('.nwTable').innerHTML = table(d, sort);
    }
    root.onchange = (e) => {
      const el = e.target;
      if ('nwSort' in el.dataset) {
        sortByIssue.set(d.no, el.value);
        find('.nwTable').innerHTML = table(d, el.value);
      }
      if ('nwMember' in el.dataset || 'nwSelectTale' in el.dataset) {
        const member = 'nwMember' in el.dataset;
        if (!member) remember(root, key, el);
        turn = { key: url(d, member ? 'me' : 'tales', +el.value), action: member ? 'member' : 'tale' };
        JMNav.visit(turn.key);
        // 按住方向键时，下一次按键可能早于下一帧。
        $(member ? '[data-nw-member]' : '[data-nw-select-tale]')?.focus({ preventScroll: true });
      }
    };
    root.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if ('tjGo' in b.dataset) {
        remember(root, key, b);
        const dest = parse(b.dataset.tjGo)?.page;
        const tale = dest === 'tales' && !b.closest('.nwTabs');
        turn = { key: b.dataset.tjGo, action: tale ? 'tale' : dest === 'me' ? 'member' : 'tab' };
      }
      if (b.hasAttribute('data-news-poster')) return JMNewsPoster.open(d, b);
      if ('replay' in b.dataset) {
        const group = find('.nwLines');
        group.classList.remove('running');
        void group.offsetWidth;
        group.classList.add('running');
        group.querySelectorAll(':scope > div').forEach((n, i) => (n.style.animationDelay = i * 0.82 + 's'));
        if (
          matchMedia('(prefers-reduced-motion: reduce)').matches ||
          document.documentElement.classList.contains('still')
        )
          toast('已按原笺时间排序');
      }
      if ('paren' in b.dataset) {
        const folded = b.getAttribute('aria-expanded') === 'true';
        b.setAttribute('aria-expanded', String(!folded));
        b.innerHTML = folded ? '替祖师合上右括号 <strong>）</strong>' : '将右括号还给祖师 ↶';
        find('.nwAside').hidden = folded;
      }
    });
    position(root, saved, action);
  }
  // 首页的“最新一期”会随刊期改变，复制报页时固定所读的这一期。
  document.addEventListener('click', e => {
    const button = e.target.closest('body > footer > [data-share-route]');
    if (!button) return;
    const key = history.state?.jm?.key;
    const issue = parse(key);
    button.dataset.shareRoute = issue && key !== 'gazette-index' ? url(issue.d, issue.page, issue.k) : '';
  }, true);
  // 邸报常驻首页开头，读过本期只更新提示。
  function badge() {
    const mark = $('#nwBadge');
    const unread = JMFun.load('news-read', '') !== latest.end;
    mark.textContent = unread ? '新报已至' : '再读此报';
    mark.classList.toggle('unread', unread);
  }
  $('#jrEntry').insertAdjacentHTML(
    'afterend',
    `<section id="nwHome" aria-label="听风楼新报"><button data-tj-go="gazette">
 ${seal}<span><b><span>听风楼 <i>·</i> </span>杰门邸报</b><small>${no(latest)}　${esc(latest.lead.title)}</small></span>
 <span id="nwBadge"></span>${icon('arrow')}</button></section>`
  );
  badge();
  window.JMNews = { parse, mount, quoteTarget, sectionNames };
})();

;
/* scripts/threads.js */
// 每折指向已有篇目。人物、房间与原话从正文取，不另抄第二份名册。
(() => {
  const threads = [
    ['coffee', '谁把咖啡记在自己账上了？', 39, '杰哥请主播英梓喝咖啡。名字不肯留，倒留了个暗号。几天后，另一个人拿这暗号来点单，偏偏漏了两个字。', [
      ['十二月十五日 · 水牛渡', '一张单子来了两遍', '牛姐在直播间开了个小卖部。水友想请谁吃点东西，可以托她捎过去。杰哥管英梓叫英子。\n12月15日下午，杰哥来点咖啡。\n「hi牛姐 咖啡给英子一杯」\n三十三秒后，一模一样的单子又来了一张。\n这算催单，还是又点了一杯？\n还没等我数明白，杰哥已经到了英子那儿，连回礼都替她挑好了。\n「我请你喝咖啡 你请我喝奶茶吧」', 'painting-33', 'night-1'],
      ['十六至十七日 · 英梓席上', '落款多了个「又」', '16日下午，杰哥又托牛姐送咖啡。这次不留名字，只说是「昨晚惹她生气的水友」送的。\n到了晚上，罡哥就在英子那儿问了。\n「昨晚惹你生气的人买的咖啡甜吗？」\n这暗号怎么连罡哥都知道？第二天中午，杰哥又给牛姐捎了句话。\n「给英子的 就说昨晚又惹她生气的水友送的就好🙏🏻」\n牛姐，昨天那张单子别扔，往上添个字就行。', 'record-8', 'folio-2', 'painting-1'],
      ['二十至二十一日 · 罡哥接过笔', '请客的三条规矩', '罡哥也学会请咖啡了。20日，他先夸迪姐漂亮，再问她累不累。说到请咖啡，末尾还附了一条。\n「如果你真的要，那就当我没说」\n隔天请暖妹，罡哥痛快多了，直接找牛姐点单。至于钱嘛，就从另一位水友阿绿的账上扣。\n阿绿先发来一个问号，过了一分多钟，又追了一句。\n「罡哥的话你也信？」\n从点单到改口，两分四十四秒。罡哥总算想起第三种请法。\n「不给蹭 那只能小狗狗自己刷了呗」', 'record-14', 'painting-35', 'night-2'],
      ['二十二日 · 啸月台开课', '谁教的？', '英子直播间里又聊起了咖啡。杰哥说「谁送的不重要 开心最重要」。\n13秒后，温华先说已收录。大伙儿管他叫徐哥。又过4秒，牛汁哥说学会了。烟皇刚感慨一句「我要有这本事」，牛汁哥就开始教他了。\n「烟皇 好好学」\n牛汁哥还催杰哥把弹幕的「+1」打开。点一下就能跟着发同一句话，抄都不用抄。\n十七秒，杰哥就给开好了。又过了九分五十秒，先生自己举了手。\n「怎么都开始送咖啡了」', 'painting-9', 'record-25'],
      ['二十三日 · 英子与牛姐两处', '暗号叫人改了', '第二天下午，英子直播间里又有人要请咖啡了。小茉莉连钱和落款都安排好了。\n「咖啡扣我的 就说是那个生气的水友送的」\n等会儿。少了「惹她」两个字，怎么生气的倒成了送咖啡的？\n12秒后，隔壁牛姐的直播间收到了一架御金飞机。\n再看送礼人的名字。杰哥。', 'painting-39'],
      ['同日下午 · 两地对时', '一杯留到明天', '英子这边，小茉莉改了主意。「那不扣我的了」\n三秒后，牛姐那边，杰哥说「我存着吧」。\n四十三秒后，杰哥回到英子这里，说起刚才那趟跑腿。\n「我手机 切过去刷的时候不知道」\n照杰哥的说法，那会儿他用手机切到牛姐那边，还不知道小茉莉也要请客。\n我信。\n要是看见了，12秒赶过去，顶多算跑得快。没看见也能赶得这么准，杰哥，下回能不能教教这个？', 'painting-39', 'book-2', 'parallel']
    ]],
    ['cat', '小冉捡到一只充电宝', 44, '充电宝以前叫电玩哥。他想改个名，得叫人一眼看出他喜欢主播小冉，又不能太直白。给他起名的是隐灾。没过两个月，跑来求小冉管管充电宝的，怎么也是隐灾？', [
      ['十月廿九 · 小冉席上', '两只钟，一样准', '10月29日下午，小冉直播间里聊起了办 VIP 卡的事。流水还差2300，隐灾让电玩哥先垫上，答应31号还他。电玩哥说，这可要影响生活了。\n隐灾倒替他想好了。\n「什么是生活，小冉才是你的生活！」\n话一说到再充一千，电玩哥忽然发来两句。\n「哎呀 刚断网了」\n「发生什么了」\n傍晚，两个人凑在一起想新名字。\n隐灾写「小冉爱玩电玩」，同一秒，电玩哥写「有点羞羞的」。\n隐灾又写「小冉用上电玩」，同一秒，电玩哥写「不行不行」。\n下午还断过的那根网线，晚上都能拿来对表了。\n电玩哥自己倒有个主意。\n「还是含蓄点」\n三十五秒后，他又补了一条。\n「太含蓄了 人家认不出我是小冉的狗」', 'record-22', 'painting-44', '+断网'],
      ['十月至十二月', '名字终于用上了', '两分十二秒后，隐灾交了个折中的。\n「小冉家的充电宝吧」\n既省了那个「狗」字，归谁家又写得清清楚楚。傍晚六点四十一分，公屏上多了一位「小冉家的充电宝」。\n第一件事，报喜。「改好了」\n第二件事，害羞。「羞死了羞死了」\n十二月三日，充电宝又报了一声「改名了」。这回怎么叫，一看落款就知道。充电宝空电版。\n「前两天是漏电版」\n「现在漏完了」\n这个名字正经管用。下午一点多，连劝人别拿都省事了。「空电了 拿了也没用」\n五天后，帮着起名的隐灾回来做了趟售后。\n「充电宝又充满电了吗」', 'record-23'],
      ['十二月二十日 · 子夜', '晚安，等一下', '19日下午，充电宝告诉小冉「我心碎了」。过了几分钟，他又给这事分了个类。\n「日常心碎」\n快到半夜，隐灾来了。两个月前还说小冉才是电玩哥的生活，这回他倒说「生活第一」。\n过了零点，隐灾刚道完晚安，充电宝就来请示了。\n「我能心碎吗 隐灾哥」', 'record-24'],
      ['二十三日 · 晚九点', '枕月亭来了一封急报', '23日晚上，隐灾来找小冉。\n「你先把充电宝训服吧」\n连心碎都要先打报告的人，这回闯什么祸了？', 'painting-42', 'drama-19'],
      ['同夜 · 九点三十七分', '且听当事人怎么说', '直播间里，爱自称主播老公的粉丝，大伙儿叫他「老公粉」，简写成 LGF。充电宝说，以前他怕惹恼小冉的老公粉。\n这天晚上，充电宝说要做自己。\n「现在我就是最大LGF」\n隐灾还记得他的旧名，顺口打了声招呼。「电玩老公晚上好」\n我刚把「老公」两字抄进名册。过了九分三十二秒，还得擦掉。\n「我不想当老公 我只想当小冉的喵喵喵可以吗」\n隐灾问他，想蹭蹭吗？\n小冉，纸箱先别扔。你家这只充电宝，往后大概要睡在里头了。', 'painting-43', 'drama-20']
    ]],
    ['orange', '老祖没找着，先抓把瓜子', 45, '苏州哥在小田的直播间问「老祖是谁」。九秒后，帅宝也来问。两人一路打听，从老祖问到橘子，越听越熟，越问越像头一回来。', [
      ['八月 · 小田席上', '老祖是谁', '小田直播间里，苏州哥问了句「老祖是谁」。\n九秒后，帅宝赶来帮忙。\n「我也想问 老祖是谁」\n苏州哥点着他的名字问。「你也不知道吗 你真闹麻了」\n两天后，到了徐不快乐那儿，苏州哥一眼就认出了他。\n「帅宝宝你怎么也在」\n老祖没找着，先认了个同桌。', 'record-20'],
      ['十月 · 苏阿灿帐前', '七盏灯，一把扇', '10月9日晚上，苏州哥和帅宝在苏阿灿的直播间里，给谢彬和徐杰编了出三国戏。\n苏州哥先讲。谢彬当了诸葛亮，在帐里点起七星灯，向天借寿。只要灯不灭，兴许就能多活几年。\n偏偏这时候，帐门一掀，徒弟徐杰进来了。', 'peak-3903192', 'painting-40', 'drama-17'],
      ['十二月 · 再访小田', '三个圈是何意', '12月8日，苏州哥夸帅宝太帅。五秒后，帅宝回了三个圈。「。。。」\n隔了五天，苏州哥催他改名。又是五秒，又是三个圈。\n20日凌晨，帅宝真改了名。在徐不快乐那儿换成「月月世界第一可爱」，转头就到小田这儿连喊了八声田田宝宝。\n喊完赶紧解释。刚才那串话是「隔壁让发的」，头上这个名字是「隔壁让改的」。\n苏州哥换了个问法。「谁是帅宝」\n四秒后，「月月世界第一可爱」也跟着打听。\n「谁是帅宝」', 'painting-45'],
      ['二十一日晚 · 文文席上', '新人自带瓜子', '17日，帅宝在文文直播间问她，怎么不给大哥寄橘子？第二天，苏州哥听得直犯嘀咕。「是真的橘子吗」\n到了21日，帅宝说，两天没听寄橘子的事了，能不能再讲一遍？\n苏州哥这回听明白了，倒有个新问题。自己来得这么少都听过，文文到底讲过多少回？\n帅宝把苏州哥的话原样引了一遍，又说要去拿把瓜子。不到三分钟，瓜子有了，记性没了。\n「主播主播 哥们第一次来直播间 什么是吃橘子啊」\n十一月在徐不快乐那儿，帅宝头一回来还说紧张。到文文这儿再当新客，已经知道自己带瓜子了。', 'record-21', 'peak-11518380', 'painting-50'],
      ['当晚 · 从文文到徐不快乐', '一个晚上，两副嗓门', '就在等文文讲橘子的那几分钟里，帅宝还抽空招了回人。\n「杰团军招人」\n杰团军是群爱学杰哥说话的水友，管这门学问叫杰学。\n晚上十一点半，到了徐不快乐这里，招人的那位先小声问了句。\n「在这边搞杰学会被刀不」\n「刀」是说怕挨禁言。晚上八点还要招人入门，十一点多先探听门规。', 'member-19835248'],
      ['二十二日凌晨 · 小田席上', '再借一本书壮胆', '凌晨两点，帅宝已回到小田这儿。他找大伙儿借《杰学语录》。\n看他念的这两句，这本书怕是得倒着读。六天前，杰哥在英梓那儿喊了声主人，又汪了三声。先说「我吃点亏吧」，后来才问，当小狗很享受吗？\n帅宝先念了当小狗那句，隔了半分钟，再念吃亏那句。\n书一合，读后感只有一句。', 'painting-41', 'drama-18']
    ]],
    ['su', '姓苏的，麻烦站开些', 18, '苏少说他不是苏州哥。好记。可翻到主播小马那晚的弹幕，凌晨快五点还在抱怨明天要上班的，到底是哪一个？', [
      ['十一月初三 · 凌晨', '还没点歌，先认人', '11月3日凌晨，苏少跟主播一二说，明晚有空就来点歌。他攒了十多首英文歌，一直找不到人唱。\n我还以为下一句要报歌名了。等了一分二十五秒，等来六个汉字，两张板着的脸。\n「我不是苏州哥😐😐」\n又等了四分零六秒，才等来三首歌。苏少，您这儿点歌有个规矩，得先报自己不叫啥。', 'peak-12899563'],
      ['十二月十八 · 小马席上', '一人少睡一个钟头', [
        '十二月十八日凌晨，两位都在小马的直播间。劳驾，听完第一位的苦处，先别忙着答。',
        '04:52:21','04:52:39',
        '隔了十八秒，连几点睡、明天怎么上班，两个人说得都一样。',
        '我正低头看落款，公屏上又冒出两句一模一样的话。',
        '04:53:24','04:53:29',
        '这个好认。一个姓苏，一个叫帅宝。',
        '再等两分多钟，姓苏的那位把明天上班的难处也给解了。',
        '04:56:11',
        '说辞职的这位，原来是苏州哥。又熬了十分钟，他先来告辞。',
        '05:06:09',
        '辞职的事，听过就算。过了五点还没睡这桩，光那声「古德拜」就能作证。'
      ].join('\n'), 'peak-11229160', '+睡到几时'],
      ['廿二日上午 · 少施施席上', '苏州多了三点水', '认人若靠名字，认准「苏州」两个字总成吧？\n十月底，苏州哥还在少施施那儿反问大伙儿。\n「我啥时候改过名？」\n四十秒后，他自己递来一份证词。\n「改名卡太多了」\n那就拿一张出来，写全名，省得大伙儿老是认错。\n十二月二十二日上午，他顶着「Jered-苏」这个名字，想出了一个写全名的办法。\n「Jered-苏和Jered-洲合体进化Jered-苏洲」\n念出来倒是他。施施，借块橡皮，右边多了三点水。\n到了下午，我这边还没擦完，暖妹那边又送来一个新名字。\n这回改名的是苏少。', 'peak-12860332', '+合体落款'],
      ['同日下午 · 暖妹席上', '苏少自己动了笔', '上星期，杰哥说想改名叫「英梓的小狗」。这天下午，苏少也想当小狗。他平时管暖妹叫暖子，便把杰哥那句里的英梓换成了暖子。\n说这话时，名字里还有个「猴」字。不到两分钟，他再发弹幕，落款已经是「暖子的小狗Ooso」了。\n按杰哥的习惯，夸完主播，末尾还得汪三声。苏少夸完就停了。后来，他自己说出了难处。\n「汪汪难以启齿啊 」\n改名卡只管改名，不管改口。再有人问这两位怎么分，你请他俩学声小狗，捂着嘴那位就是苏少。', 'record-17', 'painting-18', '+暖子的署名']
    ]],
    ['warm', '阿绿这一笔，谁来改？', 6, '阿绿教大家怎么学杰哥说话，CS 哥在旁边改错字。连字母大小写都有人管，怎么还有个逗号差点把师父变成徒弟？', [
      ['十一月十八日 · 暖妹案前', '堂主准了谁的假', '凌晨一点，暖妹直播间里，大家正跟网线较劲。平时专给大家挑错的 CS 哥劝她「别搞了」。\n十八秒后，CS 哥又开口了。一会儿说弱电箱那头没接通，一会儿又说起直播画面的码率。从那句「别搞了」算起，七分零四秒，他还在讲怎么接。\n原来刚才那句「别搞了」，只准暖妹一个人收工。', 'portrait-1264107', '+码率'],
      ['十一月二十九日 · 晚膳', '晚饭端给谁', [
        '离半夜只差六分钟，暖妹的直播间里才有人张罗晚饭。阿绿先替主播老三喊了声饿。',
        '23:53:50','23:54:21',
        '三十一秒，CS 哥照着念了一遍。再等整整一分钟，他又扯起嗓子传膳。',
        '23:55:21','23:55:28',
        '两个人，四声侯爷。十二秒后，雪绒给「侯」字添了个偏旁。',
        '23:55:40',
        '侯爷还没动筷子，取经的队伍先凑齐了一半。罡哥嫌少，又捎上暖妹。',
        '23:56:11'
      ].join('\n'), 'painting-15', 'letter-1264107'],
      ['八月到十二月 · 暖妹席上', '一份祝词，两份笔迹', [
        '要看 CS 哥把一句话写得有多快，先请阿东来帮个忙。',
        '八月二十二日起，阿东连着五天来暖妹的直播间，天天留四个字。',
        '「天天开心」',
        '二十六日那晚，阿东写完，隔了二十四秒，CS 哥也写了一遍。',
        '十一月二十八日，题目里添了「暖妹」两个字。观微把两张纸摊开，预备再替他俩掐一次表。',
        '18:00:12',
        '巧，真巧。那就换个人，换个日子再掐一次。',
        '十二月二十日凌晨，阿绿和 CS 哥也在同一秒写下「暖妹天天开心」。再往下翻，光这两个晚上，这样的「暖妹天天开心」就有五对。每一对，连秒数都一样。',
        '观微把表收了。阿东，你说来得早不如来得巧。这位 CS 哥，怎么跟谁都来得这么巧？'
      ].join('\n'), 'record-15', 'folio-5', 'river4-4', '+来得巧'],
      ['二十一日至次日 · 倾云阙', '一匹马白牵了', [
        '暖妹直播间里，阿绿开课教大家学杰哥说话。先把题目写在最上面。',
        '「标准的jered句式是这样的」',
        '「我命令你！」',
        '「立刻！」',
        '「马上！」',
        '我都把马牵出来了。上哪儿？',
        '「去吃药！」',
        '马白牵了。回头一看，CS 哥还停在第一行。他把杰哥的名字重新写了一遍。',
        '「Jered」',
        '一秒后，阿绿交上了「严谨的Jered句式」。又过八秒，CS 哥的评语才到。',
        '「第一个要大写」',
        '第二天，先生自己写了两行。',
        '13:39:26','14:07:58',
        '第二行写完二十五秒，小火龙也递了一张上来。',
        '14:08:23',
        '比先生那张多了一横。我正琢磨着这一横该不该扣分，CS 哥又交了一份。',
        '14:09:54',
        '阿绿，这下轮到你了。昨日先生那句评语，原封不动还给他。'
      ].join('\n'), 'painting-7', 'record-1', 'painting-6', 'book-9'],
      ['二十四日 · 凌晨一点四十九', '先生自己改了', '凌晨一点四十九分，苏少想听一句「我想你了」。同一秒，阿绿在暖妹的直播间里写下「徒弟我想你了」。\n一口气念完，像是徒弟自称。徒弟我，想你了。\n六秒后，阿绿重发了一遍。\n「徒弟，我想你了」\n这回念到「徒弟」停一下，像在叫徒弟过来。\n说想你的，成了师父。', 'record-18', 'letter-28478604']
    ]],
    ['school', '杰门到底招了几个人', 11, '学杰哥说话的水友，把他名字里的 Jered 也挂到了自己头上，号称杰团军。如今小畅和小火龙四处招人。听着声势浩大，到底招来了几位？', [
      ['十二月廿一 · 大舅哥和宝姐两处', '三张榜', [
        '下午两点四十二分，族长杰哥在大舅哥这儿，冲着一排和自己同姓的水友发了句感慨。',
        '14:42:49','14:43:15',
        '答话这位，落款「钱包未满Jered-畅汪汪汪」。二十秒后，小畅就替家族招起人来。',
        '14:43:35','14:43:37',
        '两秒贴了两张。等小火龙贴完第三张，观微却听见了七声招人。还差四声，打哪儿来的？',
        '14:43:44','14:43:51',
        '原来四声全挤在泰妍这一条里。十六秒，三张榜，外带一个吆喝的。过了不到两分钟，小火龙点名问了一位。',
        '14:45:40',
        '族长先搁一边。下午四点半，小畅到主播电饭宝那儿又贴了一张。这回总能报个数了吧？',
        '16:33:27','16:35:37','16:35:41',
        '我在名册上写下一个「共」字，后面空了两格。小畅，你这个「很庞大」，两格够写吗？'
      ].join('\n'), 'painting-10', 'record-2', 'night-4', '+团不团'],
      ['啸月台 · 同门交卷', '这两份也算一份吗', [
        '水友们管杰哥叫族长，管他哄主播英梓开心的那些话叫宗门心法。',
        '第二天中午，在英子直播间，半梦催杰哥拿出心法，一哥想拜进内门。',
        '12:48:07','12:48:28',
        '两人各喊各的，喊着喊着，突然齐了。',
        '12:49:03',
        '我特意看了看署名。真是两个人，同一秒，都把「那」写成了「辣」。',
        '十秒后，族长总算开口了。',
        '12:49:13',
        '族长也在数人头。牛汁哥等不住了。',
        '12:49:35','12:49:54',
        '半梦，劳驾把第二张也签上名。换了位同桌，怎么又交了份一模一样的？'
      ].join('\n'), 'record-3', 'painting-12', '+族长也在数'],
      ['轮到张震岳点名', '一口气喊五遍', '下午一点多，英子这儿又来了一位水友，网名叫上海张震岳。他说自己是来听课的。不到五分钟，倒替先生点起名来了。\n「阿杰🦌阿杰🦌阿杰🦌阿杰🦌阿杰🦌」\n按名字数，五个阿杰。按落款数，一个张震岳。要是按新入门的弟子数呢？\n我把刚才写上去的张震岳也划了。他是来听课的，没说是头一回来。', 'painting-11', 'night-5'],
      ['十二月二十二日 · 大舅哥门前', '头一个跑的', '御纸道人，就是纸飞机。昨天他在圆圆那儿说「杰团军打过来我第一个跑」。\n今天下午，烟皇在大舅哥这儿喊了声「杰瑞德集合」。罡哥带头喊出征，五秒后，纸飞机就跟上了。\n「杰瑞德出征，汪汪汪」\n倒是喊集合的烟皇，比他晚了四十四秒才喊出征。\n新招了几个人，我没数清。说要第一个跑的那位，我看清了。\n他跑进队伍里去了。', 'record-7', 'record-9', 'gazette-1-tales-0', '+出征']
    ]],
    ['geese', '烟皇求官，朱印盖谁？', 4, '烟皇在大鹅的直播间里找房管，嫌人家该封的不封。两个月后，他又来讨这个能把人禁言的差事。头一个要办谁？我把他九月说过的话也带来了。', [
      ['九月到十一月 · 大鹅席上', '先找护腰', [
        '九月二十五日傍晚，烟皇在大鹅的直播间里找人管管公屏。',
        '18:27:31',
        '过了二十三秒，想起来了。',
        '18:27:54',
        '官印没了，脾气还在。',
        '18:28:35','18:29:01',
        '「封」就是禁言。要封的名单写到十月，烟皇又添了一位。',
        '02:27:46',
        '十一月四日，口气客气多了。',
        '17:24:56',
        '五天后，连这点底气也没了。',
        '18:08:28',
        '等到二十八日下午，烟皇来问大鹅，带没带一样护身的物件。',
        '14:48:01',
        '两分三十三秒后，才替自己讨了一样。',
        '14:50:34'
      ].join('\n'), 'painting-4', 'folio-6', '+先封谁'],
      ['过了二十六秒', '先护哪一位', [
        '我找出九月的旧笺，正要把「小僵尸」三个字誊到头一行，烟皇开了口。',
        '14:51:00',
        '等会儿。这句话，究竟是他要封人，还是人家要封他？',
        '14:52:58',
        '14:53:22',
        '这回听明白了。大鹅缺不缺护腰，咱们还不知道。烟皇缺一张护身符。'
      ].join('\n'), 'river2-2', 'letter-5941343'],
      ['十二月廿二日 · 大舅哥席上', '七天能省下几天', [
        '往后又过了二十四天，到了大舅哥的直播间，烟皇开始替别人谋官。',
        '14:57:38',
        '真要赶不及，已经给人封了呢？这天晚上，他还讲过一桩请人说情的旧事。',
        '19:00:35',
        '我在纸上写下两个七。毛哥这通电话，给足了面子，也给足了七天。',
        '烟皇，您那道求房管的帖子，我替您往前递一递吧。'
      ].join('\n'), '+房管说情']
    ]],
    ['mouse', '徐哥借号，谁替他值夜', 5, '徐哥在文文的直播间里说，有人借他的嘴表白。过了一个月，又说有人上他的号。要找这位「有人」，先弄清徐哥自己有几个名字。', [
      ['十二月十二日 · 子墨楼', '保密二十秒', [
        '凌晨两点多，大伙儿在文文的直播间里打听谁是老公粉。有人爱自称是主播的老公，就落了这么个称呼，简写作 LGF。',
        '温华从前叫徐凤年，大家至今还喊他徐哥。徐哥说他得替人保密。',
        '02:34:28',
        '02:49:45',
        '这句「哥布林」先搁一搁。到了三点半，帅宝给老公粉下了个断语。',
        '03:33:10',
        '03:33:25',
        '二十秒后，徐哥又引了句话。',
        '03:33:45',
        '这算不算招了？我正犹豫，阿绿先问上了。',
        '03:33:50',
        '03:33:57',
        '我在等一个名字，阿绿在等一个发弹幕的法子。三十八秒后，徐哥倒回了别人一条。聊的什么？《金铲铲》好不好玩。'
      ].join('\n'), 'painting-5', 'river3-2', '+老公粉'],
      ['四天后 · 梦里来客', '名帖又添一张', [
        '上回徐哥说，不跟哥布林谈恋爱。我还纳闷，好端端的，谁要跟游戏里的小妖怪谈恋爱？四天后，徐哥跟文文讲了个梦。',
        '02:47:51','02:48:01',
        '这名字我见过。往前翻整整一个月，十一月十六日凌晨，徐哥就顶着「哥布林杀手1234」这个名字，在文文这儿替人解释。',
        '01:44:09','01:45:28',
        '徐哥，替人捎句话，怎么也该问个人家的名字吧？',
        '写到这里，我险些冤枉了他。还真有人连对方的名字都不知道，就肯替人跑腿。',
        '十月三十一日，阿东在暖妹的直播间里替一位水友问路。',
        '13:31:54','13:32:33',
        '我怕把这两句抄反了，特意对了一遍时辰。',
        '13:34:37','13:34:40',
        '门还没报，先说收到。阿东，你替谁收的？',
        '13:37:29',
        '十二月十六日，徐哥讲那个梦的一个多钟头前，阿东还在豆腐那儿给人指路。',
        '01:31:00',
        '好吧，听这位热心肠的。我把「姓名」两字划掉，改成「几群」。徐哥，这回总能填上了吧？'
      ].join('\n'), 'letter-142202974', 'painting-14', 'night-3', '+借号'],
      ['十九日至廿二日 · 两处点名', '先查查借条', [
        '借号这件事，徐哥还真开过价。十月二十三日，他在文文这儿开过这么个玩笑。',
        '01:22:20',
        '借号的人得自己往里充钱。照这规矩，换了我，也只舍得发弹幕。',
        '到了十二月十九日，文文这儿来了一位夜里当差的。报名、签到，一气呵成。',
        '00:37:36','00:37:49',
        '二十二日下午，在英梓那儿，徐哥替杰哥说了句情话。',
        '13:07:27',
        '晚上回到文文这儿，他还要接着听。',
        '19:15:26','19:15:35',
        '四十四秒后，笔锋一转。',
        '19:16:19',
        '上个月说有人借他的嘴表白，这回连号都叫人借去了。底下还有一句。',
        '19:19:07',
        '好，我来念。先念那张有名有姓的签到簿。',
        '徐哥，肯替您说情话的有这么多，肯替您上那趟夜班的，有几位？'
      ].join('\n'), 'record-16', 'folio-4', 'gazette-1-tales-2', '+借号人签到']
    ]],
    ['wedding', '一哥，你家到底住哪儿？', 36, '一哥管自己常去的直播间叫家。九月，他跟羊羊告别，说要回家。到了十二月，他却在羊羊这儿张罗起了份子钱。替他跑腿的阿绿只问了一句，倒把他问得两头跑。', [
      ['十二月八日 · 羊羊席上', '提亲的先认门', '九月，一哥跟羊羊告别，说的是「我回家了，暖姐呼唤我了」。\n十月再告辞，只留了句「回那边了」。\n到了12月8日，阿绿一进羊羊的直播间就问「听说这里求婚了？」\n大伙儿开起了玩笑。一哥说彩礼交了，正琢磨买平层还是别墅。房型还没挑好，他倒先报了个喜。\n「我找到家了」', 'painting-36', 'painting-13', 'river5-2', 'peak-12512098'],
      ['九点零五分', '礼单写到第二行', '一哥问，结婚的金首饰要备三金还是五金？他先准备一下。\n我刚在礼单上写了个「金」字，他连铺子都挑好了。\n「五金店小意思」\n金镯子还没买，扳手倒有着落了。\n阿绿说要替他再添一百。一哥又托阿绿问问暖妹，想抽明前绿茶还是海鲜礼盒。\n「你不能自己问？」\n二十七秒后，阿绿已经在暖妹的直播间里把这句话写了一遍。连开头叫他去问的那几个字都没省。\n又过四十秒，信使回到羊羊这儿交差。\n「传达了，过滤了」\n得，这封信写了，收没收到还得另说。\n至于该来随礼的罡哥和屠门哥呢？一哥说「那俩要随份子钱的都找不到人了」。', 'painting-13', 'river5-3'],
      ['九点一刻', '席上少了一双钳子', '份子钱还没收齐，菜单先有了眉目。九点一刻，一哥问羊羊爱不爱吃梭子蟹。\n我又想起了刚才那家五金店。扳手先放下，挑把钳子，好开蟹壳。\n现在就差一件事。哪天请客？', 'river5-4', 'drama-15', 'folio-7'],
      ['九点十六分 · 客簿翻到背面', '劳驾，保人住哪儿', '四天前，罡哥在小晴那儿求收留，一哥让他先跟柿子决斗。说起自己的住处，一哥倒答得痛快。\n「羊羊在哪我家就在哪，我决定了」\n今晚九点十六分，一哥要替罡哥和柿子找家。我给两位房客填好姓名，轮到写担保人的住址，停了笔。\n劳驾，把刚才那几分钟的弹幕往回翻翻。\n九点零九分，一哥在羊羊这儿说「这里是家回不去了」。\n四分零三秒后，他到了暖妹那儿。\n「回家」\n再往下翻。九点十八分，一哥又来了。\n「暖姐，抽海鲜还是头春头采的明前绿茶」\n阿绿，十分钟前你问他「你不能自己问？」瞧，人来了。连礼盒里那包茶都升级了。\n一哥，借你的礼单用用。住址那一栏，得再添一行。', 'painting-34', '+亲自问']
    ]],
    ['road', '暖妹，防铲裤还能穿几回？', 17, '阿绿给暖妹的裤子添了个本事，能挡一次滑铲。不到三分钟，这条裤子就得换。等到四个人接连来报信，他却跑到隔壁文文那儿，把暖妹的底细全交代了。', [
      ['十二月初七 · 暖妹席上', '穿上还不到三分钟', [
        '半夜一点四十六分，阿绿把暖妹的裤子当成了游戏里的一件装备。旁人夸衣服，讲颜色、讲料子。阿绿先报了个数。',
        '01:46:50',
        '01:47:22',
        '01:47:48',
        '连休赛期穿什么都要算计，果然有用。',
        '01:48:44',
        '才过五十五秒，阿绿又来报数。',
        '01:49:39',
        '从介绍用处到催换一条，两分四十九秒。这一下到底是谁铲的？阿绿已经找到主播文文那儿去了。',
        '02:01:54',
        '过了五天，他又在暖妹这儿替这条裤子惋惜起来。水友管文文叫鼠鼠。',
        '21:26:29', '21:27:27',
        '再过两天，到了文文的直播间，阿绿已经要给整班人置办了。',
        '03:39:43'
      ].join('\n'), '+防铲第一条'],
      ['十二月廿三日 · 暖妹席上', '十秒传来四声小心', [
        '阿绿惦记了半个月。到了二十三日下午，他在暖妹的直播间里说起一件坏事。',
        '13:51:50',
        '13:52:20',
        '上回好歹还能挡一下。这回连一下都没有。过了二十多分钟，小火龙先喊了一声。',
        '14:15:43', '14:15:46', '14:15:47', '14:15:53',
        '十秒钟里，四声「小心」。最早盘点防御力的阿绿，偏偏喊得最晚。'
      ].join('\n'), 'painting-17'],
      ['当天下午到次日凌晨', '衣着另议', [
        '第一声「小心」过去九分三十八秒，阿绿又来叮嘱暖妹。',
        '14:25:21',
        '到了半夜还是不放心。',
        '00:49:39',
        '阿绿，你这话在暖妹跟前说说就行。千万别叫文文听……',
        '02:48:04',
        '好嘛，特意上人家门口说去了。'
      ].join('\n'), 'painting-17', 'portrait-21679303', 'painting-38', '+防铲隔壁'],
      ['十二月廿五日 · 暖妹席上', '这一回谁喊的', [
        '又过一夜，暖妹这儿像是放起了旧画面。阿绿先报幕。',
        '01:43:40',
        '二十一秒后，还是阿绿。留神听，前天那声「小心」还在吗？',
        '01:44:01',
        '01:44:06', '01:44:11', '01:44:12',
        '01:44:36',
        '才两天，「小心滑铲」就喊成了「开铲」。我刚把阿绿的名字从暖妹这边划到文文那边，他又喊了一声。',
        '01:55:12',
        '算了。把这人的名字写在裤腰上吧。翻过来，里外两面都有他。'
      ].join('\n'), '+开铲']
    ]],
    ['noon', '早上好，想你想你', 46, '奶嘴给糯糯问早，常常问到下午。替小田讨根烤肠，能惦记九天。轮到替糯糯背黑锅，他倒痛快。那天晚上，算上他自己那口，一共两口锅。', [
      ['八月至十月 · 糯香坞', '八秒钟的空白', [
        '8月12日，别人该吃午饭了，奶嘴来跟糯糯说早安。第二天，他比头一天还晚了十分钟。',
        '「早上好呀」',
        '八秒后，又发来一句。',
        '「想你想你」',
        '原来第一声是敲门。第二声才是正事。',
        '十月十七日，下午两点三十八分，门又响了。',
        '14:38:58',
        '再留八秒？这回多等一等。二十三秒后，奶嘴颁了道历法。',
        '14:39:21',
        '糯糯，这下好办了。你想多睡一会儿，整个糯香坞都陪着你，等你开门才算天亮。'
      ].join('\n'), 'river27', 'portrait-99322652'],
      ['十月至十二月 · 门前', '谁家小师妹', [
        '要认奶嘴，得先听他自己说说模样。',
        '02:37:49',
        '这条马尾，可费了他一番工夫。',
        '21:24:57','17:54:00',
        '第二天，话头转到糯糯的头发上。',
        '14:23:09',
        '到了十二月十七日，奶嘴又来夸辫子。下午一点多夸完，快到六点，才说起自个儿那条。',
        '13:25:30','17:38:18',
        '糯糯，要不教教那道门？下回过了晌午，有人来道早安，先别忙着开。等上八秒，听他还说什么。'
      ].join('\n'), 'river27-3', '+门前马尾'],
      ['十二月九日至十八日 · 麦浪坡', '四十二秒送到的好消息', [
        '九日夜里，奶嘴问小田吃不吃烤肠。一分二十一秒后，牛姐的小卖部就多了张单。',
        '22:34:42','22:35:22','22:36:03',
        '十三日，他想在牛姐那儿抽奖，给小田买烤肠，没中。十五日又来试手气。',
        '13:51:16','13:51:36','13:51:58',
        '从问牛姐到跟小田报喜，四十二秒。再给他二十五秒，还能带个回信。',
        '13:52:23','13:52:34','13:53:18',
        '这一趟往返，连说带跑，一共两分零两秒。等到晚上……',
        '23:58:43',
        '十八日，又赶上这桩买卖。',
        '22:48:20','22:49:10','23:34:33',
        '究竟是几根肠，可不能并作一单。倒有件事我敢替牛姐作保。要是能把烤肠夹在话里捎过去，小田吃到嘴里准烫。'
      ].join('\n'), 'painting-47'],
      ['二十二日 · 晌午台', '五个惊叹号', '22日中午，奶嘴催小田回去上药。看这对书名号，他像是带了本书来念。\n「《你现在！立刻！回去！上药！不然我立马删牌子！》」\n他说的牌子，是挂在名字旁边的粉丝牌。他去牛姐那儿，手气不好还能改天再试。催小田上药，一口气连「现在」「立刻」都用上了。\n第二天，泰妍在白牛那儿也喊了一遍。五个叹号一个不少。\n书皮呢？', '+上药'],
      ['二十三日 · 糯香坞', '愿意后头还有两个字', [
        '奶嘴管糯糯叫主人，连什么时候汪都有讲究。二十二日，下午快两点了。',
        '13:57:30','13:57:55',
        '过了零点，他果然来交差。',
        '00:44:06',
        '睡醒这一觉，该上班了。诸位，留神看他打的头两个字。',
        '16:41:51',
        '离开饭还早，先替主人背口锅。',
        '17:18:39',
        '从「开播」算起，五十九分五十七秒。',
        '17:41:48',
        '慢着，谁下播？',
        '17:41:58',
        '这十秒钟一补，倒凑足一个钟头，还有七秒加班。剩下的时辰，他另有安排。',
        '18:56:31','18:57:04',
        '隔了几分钟，小田也收到了他的菜单。',
        '19:02:11','19:02:42',
        '糯糯的锅他背，他的活领导干，火锅他自己吃。'
      ].join('\n'), 'painting-46'],
      ['平安夜 · 窗边', '晚安歌有人写吗', '平安夜那天中午，奶嘴又来敲门。\n「早上好宝宝 想你想你~」\n八月还要分两次说的话，现在一口气就能说完了。他还来催歌，有早安歌了，也得有首晚安歌。\n第二天下午一点四十五分，门又响了。\n「早上好主人~ 想你想你」\n糯糯，晚安歌可以慢慢写。他这一天才刚开始。', 'river27-5'],
      ['尾声 · 十二月廿六日', '这回轮到谁跑腿', [
        '还记得牛姐的小卖部吗？奶嘴替小田问烤肠，来回传话，跑了两分零两秒。今天换个人，替糯糯跑一趟。',
        '下午三点四十二分，糯糯这儿。聚拢先来，奶嘴随后。',
        '15:42:29','15:42:37','15:42:42','15:43:11',
        '生物钟怎么调？只用了四秒，聚拢就有了主意。',
        '15:43:15','15:43:28',
        '小卖部里，今天既不问烤肠，也不问淀粉肠。',
        '15:44:25','15:44:48','15:45:02',
        '回到糯糯这儿。',
        '15:45:21',
        '从问要不要咖啡到回来报信，两分零六秒。差了四秒。',
        '小田的烤肠，糯糯的咖啡。哪天你俩肯凑一桌，下午三点多，正好能请奶嘴吃顿早饭。'
      ].join('\n'), 'river27-12']
    ]],
    ['elder', '替人举荐，自己当了长老', 49, '泰妍在白牛的直播间里放了话。要给人塞角色，先得是熟人。两天后，写故事的观微手里也空着一个位置。泰妍跟他熟吗？', [
      ['九月至十二月 · 旧名帖', '连自己也不熟', '九月、十月、十一月，泰妍在大舅哥那儿都说过同样两个字。\n「不熟」\n12月21日，泰妍到圆圆这儿，先报了个名字。\n「我昨天的ID是Jered-泰」\n只隔了14分46秒，他又打听起这人来了。\n「Jered-泰是谁真不熟嗷🖐️」\n泰妍，手往下放一放。挡着名册上你自己那一行了。', 'portrait-16950700', 'painting-52'],
      ['二十二日至二十三日 · 隔山对读', '书名号去哪儿了', '奶嘴在小田那儿催人上药，整句话套在书名号里。第二天，泰妍在白牛直播间也发了一遍。\n「你现在！立刻！回去！上药！不然我立马删牌子！」\n五个叹号，一个没少。只少了那对书名号。\n隔了一天，换了间屋子，谁跟谁学的可说不准。我只想问问泰妍，台词这么熟，能上台了吧？\n一分十九秒后，泰妍公布了选角的规矩。', '+上药'],
      ['二十三日 · 灯影台', '谁给谁塞角色', '上个月在白牛这儿，泰妍还有句老规矩。\n「熟的随便喷 不熟的看我们喷就行了」\n这个月，轮到他给人安排角色。\n「可惜和你不熟 不然给你塞个角色了」\n演不了，按上个月的老规矩，坐台下看看总行吧？\n「你不熟别see」\n行，那我闭上眼，打两行字。\n第二天，台下也多了条规矩。\n「不熟别发」', 'painting-48', 'river28-3'],
      ['二十五日午前 · 思思席上', '把偏旁念成旁边', '到了思思这里，泰妍连认字都离不开那两个字。先问「偏旁是不熟吗」，又问「旁边吗😅」。\n还不到一分钟，偏旁部首就有了新念法。\n「偏旁部首 是 旁边不熟 呗😅」\n我照着他说的，在泰妍名字旁边写了个「不熟」。\n写完才发现，旁边那一栏，是留给我签名的。', 'member-16950700'],
      ['一小时后 · 捞月楼', '八十八秒的空缺', '中午十二点二十分，泰妍去少施施的直播间考她背《岳阳楼记》。背书很快改成了念书。\n「岳阳楼记能一字不差念对 一个飞机」\n飞机是直播间里的礼物。三分钟后，考官亲自出面喊停。\n「算你对了」\n「求你别念了」\n这两句只隔了六秒。十二点三十七分，泰妍又庆幸自己跟我没那么熟。\n我低头看了看手里的名册。泰妍的名字已经写上了，旁边的职位还空着。\n八十八秒后，泰妍替别人提了个名。\n「33的弹幕要是上榜至少也是个山门长老」\n33 就是少施施。我提笔把「长老」填进了刚才那个空格。\n坏了。泰妍，你刚才说的是施施？\n可你教过我的。看偏旁，要看旁边。长老旁边，写的分明是你的名字。\n第二十四席，不熟长老，泰妍。', 'painting-49']
    ]],
    ['bill', '罡哥把欠条挂在了头上', 35, '八月，罡哥教一哥用改名卡记账。十二月，一哥要出门看戏。走到门口才发现，教他改名的那位，出不了门了。', [
      ['八月二十九日凌晨 · 暖妹那张欠条', '手机没电，还能写三个问号', [
        '八月二十九日，凌晨一点零二分。罡哥在大琳那儿说了一句话。先替他记在这儿。',
        '01:02:22',
        '十一分钟后，他到了暖妹的直播间。搭十层，再收起来，限时四十四点三秒。暖妹赢了，罡哥就送一发火箭。',
        '01:13:46','01:16:17','01:17:44',
        '两分钟不到，阿绿报信来了。',
        '01:19:40',
        '又过十五秒。手机没电的那位，硬是挤出了三个问号。',
        '01:19:55',
        '阿绿顺手一回，把问号前头那八个字也抄了下来。',
        '01:20:04','01:20:12',
        '从「一直都是这个名字」到「我欠玉霞一个火箭」，一共十七分三十三秒。暖妹，账本合上吧。往后他每说一句，都得先给你写张欠条。',
        '01:20:53',
        '他还想顶着这名字去找白毛讨一发火箭。可在去讨账之前，他路过了电饭宝的直播间。',
        '01:40:08',
        '一发好写。万一欠得多，怎么写？',
        '先拿个 X 占住地方。'
      ].join('\n'), '+欠条'],
      ['当天下午到晚上 · 一哥来问', '一个「也」字', [
        '凌晨说要去找白毛，下午两点多，罡哥果然把账算到了大舅哥那儿。',
        '14:42:37','14:43:42',
        '一哥在暖妹这儿瞧见罡哥的新名字，一开口，倒先把自己的底漏了。',
        '15:09:15',
        '我刚把那个「也」字圈起来，罡哥已经教上了。',
        '15:09:44','15:10:12','15:10:31',
        '十四分二十七秒后，大舅哥那儿冒出一条指令。',
        '15:24:58',
        '查什么，我不知道。倒是署名我查过了。春秋剑甲李Mamba，欠条从头上揭下来了。',
        '快到晚上八点，当初报信那位又来了。',
        '19:57:23','19:58:47','19:59:05',
        '阿绿还引了大舅哥一句话。',
        '19:59:37',
        '这下能把账本合上了吧？再等二十来分钟。',
        '20:22:26','20:22:39',
        '隔了十三秒，徒弟连师父句尾的「把」字都原样抄走了。',
        '20:22:51','20:22:57','20:23:00',
        '一哥，末尾这句也抄吗？可得先找个人肯帮你还。'
      ].join('\n'), '+收徒'],
      ['十月到十一月 · 小池与暖妹两处', '勤俭持家', [
        '十月，罡哥在小池那儿报了笔账。',
        '23:25:42',
        '我拿九月那张日历一算，平均两天半换一次名字。月底，他又来叹气。',
        '23:41:51',
        '到了十一月，暖妹这儿又有人来找那张卡。',
        '20:25:31',
        '下回小池见了他，倒不妨出一道难题。罡哥，前天我怎么称呼您的？'
      ].join('\n'), '+改名'],
      ['十二月二十日 · 暖妹席上', '门口验名帖', [
        '十二月二十日，一哥想出门看戏，临行看了看师父的名帖。',
        '铁血深情Jered-罡呱呱呱。',
        '14:12:31','14:12:42','14:13:01','14:13:42',
        '八月，师父教徒弟，改个名就能跑。十二月，徒弟来辞行，师父叫自己的名字堵在了门口。'
      ].join('\n'), '+串门']
    ]],
    ['supper', '发完肯德基，再去追求幸福', 24, '罡哥看人吃馄饨，隔着屏幕还要管烫不烫。等一哥来跟他辞行，说要去追求幸福，罡哥先算了算，明天星期几？', [
      ['十月初三 · 馨馨子席上', '谁的面烫', [
        '十月初三，正赶上午饭。馨馨子吃馄饨，隔着屏幕，罡哥给人派了个差事。',
        '12:29:14',
        '如烟就是烟皇。四分零二秒后，当差的才进门。',
        '12:33:16',
        '「串」是逗人玩。可罡哥催得认真，人家才来十六秒，他已经要验收了。',
        '12:33:32'
      ].join('\n'), 'river12'],
      ['还是这一顿午饭', '劳驾，换口气', [
        '烟皇也有一碗，正愁没人给吹。',
        '12:34:01',
        '这下轮到派活的自己动嘴了。二十秒后，馨馨子的直播间里刮起一阵小风。',
        '12:34:21',
        '吃着泡面的那位，倒还有闲工夫点评馄饨。',
        '12:36:24',
        '就这么点儿馅，罡哥，您倒是轻些吹。'
      ].join('\n'), 'river12-2'],
      ['十一月二十四日 · 暖妹席上', '送行还得看日历', [
        '到了十一月，罡哥又在暖妹这儿出题了。这一题出自三国，一口气点了七个名字。',
        '20:16:44',
        '一哥点着这道题，给罡哥回了一封辞行信。',
        '20:18:14',
        '刘备的家事还没说清，一哥倒已经在张罗自己的幸福。罡哥平时喊他「11宝宝」，临别有句话要叮嘱。',
        '20:18:38',
        '20:18:49', '20:19:03',
        '20:19:28',
        '五十万值不值，先放一放。他俩还有句送行的话要说。听听这回谁送谁。',
        '20:19:46','20:20:23',
        '一哥要追幸福，罡哥要争狼王。两人都祝对方幸福。轮到排先后，还是肯德基在前头。'
      ].join('\n'), '+星期三', '+辞行以前'],
      ['十一月三十日 · 英梓与暖妹两处', '车也有着落了', [
        '六天后，罡哥给人安排出门，连车都挑好了。听他在英梓直播间里说的，开车的是杰哥。',
        '13:20:00', '13:20:27',
        '13:20:55',
        '杰哥提笔就记。曼巴哥，是他对罡哥的称呼。',
        '13:21:09',
        '怎么记到自己头上来了？罡哥倒也认了，还说他那辆车得找人订做。',
        '13:21:45',
        '13:22:33',
        '宾利还得等人扎。到了晚上，这位准车主回到暖妹这儿，要的五十块钱可别照这个法子做。',
        '23:08:51'
      ].join('\n'), '+宾利', '+宾利的来处'],
      ['十二月初三到初九 · 两处问价', '先吃饭，后安家', [
        '星期四，罡哥又来暖妹这儿问。',
        '14:34:38',
        '下星期还没到周四，他就去了电饭宝的直播间。这次听着有件更要紧的事。',
        '22:10:33', '22:11:05',
        '要多大的房子？住几个人？多少租金？我都替宝姐想好怎么问了。',
        '22:11:42',
        '22:12:42',
        '罡哥，十一月替一哥排的行程，原来您自己也照着走。'
      ].join('\n'), '+明天星期四'],
      ['尾声 · 十二月十七、廿三日', '这回我出', [
        '又一个星期四。暖妹的直播间里，罡哥正跟一位叫花落哥的水友商量谁来出钱。',
        '17:50:53', '17:50:58',
        '五十秒后，我险些把这行的两个字抄反。',
        '17:51:48',
        '是「给你」。我把「给我」划掉，郑重地替他记了一笔。',
        '六天后，我又翻出这页账。诸位别笑。那天，正好星期三。',
        '15:15:16'
      ].join('\n'), '+请谁吃']
    ]],
    ['orders', '杰哥发了四道急令，要拿什么？', 6, '水友们跟着杰哥学说话，管这叫「杰学」。今天学的是怎么催人。前半句催得人拔腿就跑，跑到半路才听明白要去干什么。', [
      ['十二月初七 · 英梓席上', '一袋冰', [
        '十二月七日凌晨，英梓的直播间里，杰哥正在传授一个不叫人发现的办法。',
        '01:19:21',
        '01:19:56',
        '01:20:20',
        '好，诸位就当没瞧见他。四分零三秒以后，还是这个名字。',
        '01:24:23', '01:24:24', '01:24:27', '01:24:31',
        '八秒四道令。刚说完不敢发弹幕的人，这会儿恨不得一个字占一行。',
        '01:24:50',
        '01:25:02',
        '粉丝牌挂在名字旁边，叫人一眼就认出是谁家的常客。删牌子的话说得凶。可翻到五分钟后，还是他，一连叮嘱两遍。',
        '01:29:21', '01:29:39',
        '我拿笔在这两句里各圈了个「轻」字。过了两星期，大伙儿都来学这四道令。我想看看，这个字传下去没有。'
      ].join('\n'), '+冰袋', '+隐身与轻揉'],
      ['十二月二十一日 · 两间课堂', '作业赶在上课前', [
        '二十一日下午，主播电饭宝打游戏，小畅照着杰哥的口气催她回去跟电脑对练。',
        '16:39:38',
        '杰哥还托牛姐给英梓送过咖啡，不留名字，只说是昨晚惹她生气的水友送的。五十四秒后，小畅连这句也学来了。',
        '16:40:32',
        '宝姐，昨晚那位水友先放一放。刚才催你练枪的，算今天这笔。',
        '约一小时后，一哥在暖妹那儿也交了作业。',
        '17:38:18',
        '又过十一分五十一秒，才有人来上课。',
        '17:50:09','17:50:18','17:50:23','17:50:28','17:50:32',
        '一句拆成四行，够讲究了吧？后排还有位先生。',
        '17:50:42','17:50:43','17:50:51',
        '一哥，你的作业先放放。教你怎么写的先生，板书刚写完，就让人批改了一遍。'
      ].join('\n'), 'record-1', '+两堂课'],
      ['二十二日至二十三日 · 三处催人', '一件事，两种念法', [
        '要论分行，苏州哥这份最齐整。二十二日凌晨，媛媛的直播间里，五道惊叹号排着队来。',
        '01:37:04','01:37:10','01:37:15','01:37:21','01:37:29',
        '二十五秒才说完。要是催人家赶紧去办，能不能快点儿？',
        '12:50:12',
        '到了小田这儿，奶嘴一口气就念完了。第二天，泰妍在白牛那儿也念了一遍。',
        '17:12:38',
        '这一对书名号，念出声来倒听不见。杰哥当初那两声「轻」，我也没听着。'
      ].join('\n'), '+上药', '+五行催人'],
      ['回看二十二日夜里 · 大舅哥门前', '差最后几位数', [
        '把日历翻回二十二日。那天晚上，罡哥在大舅哥的直播间替这套说辞添了个倒计时。',
        '22:08:05',
        '这句得记在罡哥名下。至于杰哥本人，十月初七，他在英梓这儿倒是问过一句。',
        '18:28:02',
        '从问路到输验证码，中间这段路，罡哥替他走得可真快。'
      ].join('\n'), '+验证码', '+先问路'],
      ['尾声 · 十二月廿四日 · 鹅姐席上', '三个叹号退回来', [
        '到了平安夜这天，温华催鹅姐下车。',
        '13:10:47','13:12:24',
        '既然今日的杰语还没送来，先给昨天的改一道规矩。',
        '13:19:46','13:20:01',
        '一句话，五截，中间全靠空格。苏州哥看完，打了回来。',
        '13:20:10',
        '二十秒后，改好了。',
        '13:20:30',
        '「删牌子」补上，叹号也带回来三个。温华说不能用标点到现在，四十四秒。',
        '我把这几天的作业挨张翻过。只有「轻」字，还得去翻杰哥自己的那一页。'
      ].join('\n'), '+不许用标点']
    ]],
    ['care', '你开心的话，晚点回家也行', 44, '杰哥劝英梓别把什么事都往自己身上揽。充电宝劝小冉早点回家。一个劝着劝着，自己先破了功。另一个却把盼了好些天的归期往后挪了挪。', [
      ['十二月十五日 · 英梓席上', '这张药方给谁', [
        '夜里快两点，杰哥劝英梓，别把什么事都往自己身上揽。',
        '01:42:18',
        '罡哥也在旁边听着，先暖和了。',
        '01:42:45',
        '这位曼巴哥喜欢暖妹，杰哥索性拿暖妹打了个比方。',
        '01:43:56','01:44:18',
        '又过了两分多钟，连武侠话本里的功法都搬了出来。',
        '01:46:49','01:47:34',
        '我正想请这位老大夫留下方子。四秒后，他落了款。',
        '01:47:38'
      ].join('\n'), '+超级英雄', '+旧药方'],
      ['十二月十七日至二十三日 · 小冉席上', '改一改归期', [
        '充电宝也有张方子。十二月十七日，他跟小冉说，回家好。留神前头这四个字。',
        '18:13:37',
        '有些话，他肯留到她回家再说。',
        '18:20:11','18:20:46','18:22:42',
        '又等了两天。',
        '19:10:08',
        '二十三日，他说起天天盼她回家的缘故。IBO 念作「爱播」，是他叫小冉的昵称。',
        '18:44:02',
        '才过四十二秒，归期就改了。',
        '18:44:44',
        '又过一分零三秒。',
        '18:45:47',
        '十七日那句，开头是「对我来说」。这一回，开头换成了「现在我IBO」。'
      ].join('\n'), '+归期'],
      ['又过了几分钟', '两个可恶', [
        '归期改好了。充电宝还有笔账算不明白。',
        '18:47:40',
        '一分多钟后，账单来了。他说的「刷米」，就是花钱送礼物。',
        '18:48:51','18:48:57','18:48:58',
        '要是把账结在这一行，倒像是心疼钱。等一等。',
        '18:49:55','18:49:56',
        '两声「可恶啊」，跟前一句都只隔了一秒。倒是从后悔花了那笔钱，说到当初想拿它干什么，中间停了五十七秒。'
      ].join('\n'), '+开心', '+哄你开心'],
      ['尾声 · 十二月廿六日 · 小冉席上', '方子不同，落款倒像', [
        '我把两张方子摊在一处。二十二日中午，杰哥在英梓那儿留了一句。四天后，充电宝跟小冉说起比赛。',
        '13:00:08','17:31:16',
        '巧了，末尾五个字，严丝合缝。',
        '到了夜里十一点半，盼了许多天的那两个字，终于有了日子。',
        '23:31:47','23:32:56',
        '好，明天回家。可算是放下心了。',
        '23:37:03',
        '四分零七秒。充电宝一共就放了这么久的心。',
        '23:38:02',
        '杰哥嘱咐过，别人的方子不能照抄。你瞧，英梓那张，汪三声。小冉这张，今天只汪一声，明天还来。'
      ].join('\n'), '+明天回家']
    ]],
    ['fish', '小金鱼今天又叫什么？', 13, '罡哥改了名，纳闷大伙儿怎么一眼就认出他。一哥倒好，一边说自己不是老公粉，一边把答案顶在脑门上。', [
      ['九月二十四至二十五日 · 羊羊与小卡比', '一哥，宝宝这两个字放哪儿？', '9月24日晚上，一哥在羊羊的直播间里提了个小小的要求。\n「可以说1宝宝我爱你不」\n羊羊说没说，我没听见。第二天中午再看，宝宝这两个字倒是有着落了。\n弹幕前头，一哥的名字成了「羊羊宝宝的小一」。\n昨天还想让羊羊叫他宝宝。睡了一觉，宝宝归羊羊了，自己也归羊羊了。\n这么好的名字，总得去给羊羊看看吧？\n我翻了翻手里的弹幕簿。一哥署这个名，从十一点四十七分写到十二点十八分，留下十条。\n全在小卡比那儿。\n晚上八点五十七分，一哥终于在羊羊这儿说话了。\n「美！」\n往前看一眼署名。\n「tonyqu1」', '+宝宝归谁'],
      ['十月六日至七日 · 从馨馨到宝姐', '罡哥认出来了，东东是谁啊？', '10月6日下午，罡哥顶着「馨馨、正子」这个名字，去问馨馨直播间的水友。\n「给馨郎官一个面子，这个id大家满意了吧」\n大伙儿满意不满意，第二天再问，已经来不及了。\n10月7日傍晚，主播电饭宝的直播间里来了一位「东东、曼巴」。\n牛汁哥试探着喊了一声。「罡哥？」\n过了十五秒，牛汁哥又问。「什么鬼名字」\n一秒后，一哥给他解了惑。「又改名了」\n罡哥有点委屈。\n「我的名字不好认吗？」\n十三秒后，牛汁哥终于把问题说清楚了。\n「东东是谁啊」\n罡哥，人家头一句就把你认出来了。', '+东东是谁'],
      ['十月二十八至二十九日 · 暖妹与小池', 'CS 哥，池子找到了', '10月29日傍晚，CS 哥在暖妹的直播间里问了一句。\n「什么时候钓鱼」\n37秒后，半梦说「这不天天在钓你们这些鱼」。\n你们？\n说这话的半梦，自己就叫「爱吃笋壳鱼」。\nCS 哥倒是惦记起另一条鱼来了。「曼巴哥是不是在池子里 他吃饱没」\n曼巴哥就是罡哥。前一天，他还顶着「暖暖的小金鱼」这个名字，跑去跟主播小池说「我是你的小金鱼啊」。\n再翻回暖妹这边。半梦说完「你们这些鱼」，隔了十二分四十二秒才又开口。\n名字已经换成了「半卷青灯伴孤身」。\n别人钓鱼，他倒好，先把自己名字里的鱼放生了。\n那罡哥呢？\n晚上十点零九分，我在另一个直播间找到了他。署名「江湖再无李淳罡」。\n「你们为什么可以认的这么快」\nCS 哥，吃没吃饱我不知道。你问他还在不在池子里？\n在。刚才那句，就是在小池那儿说的。', '+池子找到了'],
      ['十一月五日 · 从暖妹到羊羊', '一哥，发这句话之前，先把名字改了', '11月5日晚上，一哥在暖妹的直播间里夸起了自己的新名字。\n「我这个名字不错」\n他叫「羊羊LGF」。直播间里，LGF 是老公粉的意思。\n还没过三分钟，一哥就说了这么一句。\n「不用照顾我我不是lgf」\n三秒后，CS 哥也发了一遍。\n「不用照顾我我不是lgf」\n我拿纸把两人的名字遮住，瞧不出谁更可信。揭开一看，左边「羊羊LGF」，右边「只看CS打麻将QWQ」。\n又过了整整一分钟，一哥去了羊羊的直播间。\n「我这个名字好」\nCS 哥，劳驾了。刚才那句话就留在暖妹那儿，别帮他带过来。', '+不是老公粉'],
      ['十一月二十四至二十五日 · 大舅哥与暖妹两处', '罡哥，商量好的狼和羊呢？', [
        '十一月二十四日，罡哥还叫「晚霞下的李曼巴」。傍晚，他在大舅哥那儿替羊羊挑出一桩美中不足。',
        '18:27:44',
        '到了暖妹这边，他忙着找改名卡，一哥忙着替他数心上人。',
        '20:25:19','20:25:31','20:25:47','20:25:48',
        '一张卡还没见着，起名的倒先凑了一桌。',
        '20:26:46','20:26:59','20:27:23','20:27:49',
        '小金鱼刚有两条，六秒后，有一条变了样。',
        '20:27:55','20:27:56','20:28:15',
        '这一桌，鱼、龟、狼、羊，怎么往一块儿凑？一哥想了个省事的法子。',
        '20:29:09',
        '一秒后，罡哥把羊羊那桩难事揽到了自己头上。',
        '20:29:10',
        '第二天晚上十点多，暖妹这儿又见到了罡哥。我赶紧去看他的名字。',
        '「半柄木马牛可折天下兵」',
        '一哥，别等了。狼和羊没来，他又牵来一匹马、一头牛。'
      ].join('\n'), '+狼与羊', '+再添一条鱼']
    ]],
    ['names', '说好隐姓埋名，怎么又认出来了？', 4, '烟皇说要隐姓埋名。徐哥干脆连徐凤年是谁都不知道了。几位，改名卡能换掉弹幕前头那几个字，后头那句口头禅怎么办？', [
      ['八月十八日至三十日 · 大舅哥席上', '名字改了，台词没改', '8月18日晚上，大舅哥直播间里，一位叫「塞克斯斯斯斯」的水友发了两个字。\n「完了」\n数数他名字里有几个「斯」。别急，七秒后杰哥才开口。\n「完蛋玩意」\n过了十二天，还是在大舅哥这儿。这回杰哥抢了先。\n「全完了」\n六秒后，底下跟了一句。\n「完了」\n我正想说，前几天那个名字老长的兄弟也这么说。一看，还是他。\n如今叫「XZ、塞克斯」。\n这人是真会省字。名字里一口气省了三个「斯」，回头又替杰哥省了个「全」。', '+省了三个斯'],
      ['九月二十四至二十五日 · 大鹅席上', '烟皇当了一回媒人，险些搭进去两套房', '9月24日傍晚，烟皇还叫「路边一条的如烟」。他在直播间催大鹅吃完就走。照他的说法，昨天那顿饭吃完，大鹅又坐了起码十五分钟。\n罡哥看不下去了。\n「我鹅姐吃饭这么好看，多吃会怎么了？」\n又照着烟皇的名字，喊了他一声「路边的野生超帝」。\n话刚说完，罡哥就问，怎么刚夸完就卡了？从叫人家野生超帝到改口，连一分钟都没用。\n「烟哥，对不起。我的」\n第二天中午，两人又在大鹅这儿碰上了。烟皇还挺热心。\n「罡子 我给你找了个老婆」\n五十三秒后，罡哥回了话。\n「谢谢你，对对对，都是我老婆。你借我两套房 养一下」\n罡哥，你再把媒人的名字念一遍。他自己还在路边呢。', '+媒人借房'],
      ['八月至十月 · 宝姐席上', '小畅，六块钱追上来了', [
        '八月，小畅常来主播电饭宝这儿。那时他把手气写在了名字里，叫「砸蛋永远变6块的阿畅」。',
        '二十七日下午，他玩小游戏拿到一张改名卡。',
        '17:00:44',
        '半个多钟头后，六块钱没了，阿畅也没了。公屏上一位「唉没打好我的我的」发来一条。',
        '17:32:55',
        '我也想问，这是谁？翻翻账号，还是小畅。',
        '十月五日，「阿畅」两个字又回来了。这次前头带了支队伍，叫「银河突击队阿畅」。第二天下午，队长发令。',
        '13:14:07','13:21:08',
        '晚上七点二十二分，问句改成了陈述句。',
        '19:22:08',
        '过了零点，队长宣布结果。',
        '00:39:09',
        '一星期后，小畅在宝姐这儿说起了沙漠。',
        '01:12:32',
        '从八月跑到十月，从银河跑到沙漠。小畅，你把名字改了，六块钱可没跟丢。'
      ].join('\n'), '+六块回来'],
      ['十月七日至三十一日 · 三处点名', '三等兵徐凤年，点名了', '10月7日凌晨，徐哥在文文的直播间里报到。\n「忠诚的老兵」\n「三等兵徐凤年🫡」\n第二天，他去豆腐那儿交代了一声。「叫我温华就好，名字臭了」\n9号凌晨，徐哥又在文文这儿报到。这回连报到的词儿都改好了。\n「三等兵温华，忠诚！🫡」\n军衔没变，敬的礼也一样。才过了一天，三等兵温华就打听起三等兵徐凤年来了。\n「徐凤年是谁」\n又过了两星期，他还在跟二舅解释。「徐凤年是谁，我是温华啊二舅」\n到了月底，徐哥去大舅哥的直播间提了个建议。\n「你要不还是别点名了」\n这回我同意。你看徐哥把名字改成什么了。\n「看你那穷酸样」\n点他一个人的名，得罪一屋子人。', '+三等兵'],
      ['十月二十八日至十一月三日 · 大鹅席上', '烟皇说点到为止，点了几下？', '十月二十八日凌晨，烟皇在大鹅直播间宣布了一件事。\n「抽了好多改名卡 我要隐姓埋名了」\n第二天凌晨，大鹅这儿来了一位「如此渺小的你我」。傍晚，又来了一位「想念积攒成负担」。这位没说几句就把底交了。\n「改名卡多 还能改两次」\n31号晚上，烟皇总算想好了以后该怎么说话。新名字就叫「点到为止的如烟」。\n头一句，「改名卡多 任性」。十八秒后，又补了一句，「还有3张」。\n我就替他数了数。到11月3日凌晨一点三十七分为止，署名「点到为止的如烟」的弹幕，七个直播间加起来有716条。光大鹅这里就有577条。\n第716条，「明天吧 我想睡觉了」。\n凌晨四点十一分，大鹅这儿又来了一位「抱着余烬守伶仃」。还是烟皇。\n这回总算知道他想怎么点了。\n「。。。。」', '+隐姓埋名'],
      ['十二月九日 · 暖妹与瑶瑶', '苏少这一千年，只用了七分二十六秒', '12月9日晚上十一点四十一分，苏少在暖妹直播间说了句「还有沸羊羊也很巧」。先别管羊，看看说话的那只猴。他当时叫「猴族Ooso」。\n七分二十六秒后，苏少又说话了。\n「我进化了，暖子」\n再看名字，已经是「千年猴族Ooso」了。\n我正想问这一千年是怎么过的，罡哥倒先问起了价钱。你该不会是花鱼翅改的吧？鱼翅就是斗鱼里买礼物用的钱。\n半分钟后，罡哥自己交了底。他也想改，可惜要500鱼翅，换不起。\n十一点五十六分，苏少又去瑶瑶那儿报喜。「超进化了我」\n怪不得罡哥这么上心。再看一眼刚才问价那位的名字。\n「我叫温儒猴」\n一晚上，两只猴。一只修了千年，一只卡在了500鱼翅。', '+千年猴族']
    ]],
    ['pair', '糯糯没吱声，怎么来了两个？', 55, '糯糯悄悄开播。聚拢和奶嘴一前一后找来了，只差十秒。过了些日子，奶嘴半夜来报信，说聚拢睡着了。偏巧有人出来作证。', [
      ['八月十一日 · 糯糯席上', '两本都翻到第一行', '今天读这卷，得腾出两只手。左手翻开聚拢的弹幕簿，右手翻开奶嘴的。两本都从我这儿能找到的第一行念起。\n中午十二点五十二分四十四秒，左边先开了口。\n「悄悄摸摸开播不吱声」\n过了十秒，右边也发现了。\n「俏咪咪开播」\n聚拢还在等糯糯解释。「看你小笨嘴咋圆哈哈哈哈哈哈」\n糯糯且慢。容我先问问这两位。\n她都没吱声，你俩怎么来得这么齐？', '+没吱声'],
      ['九月初五 · 凌晨三点', '睡着的那位可以作证', '9月5日凌晨三点，聚拢说了两遍晚安。头一遍「晚安」，第二遍把收信人的名字补上了。「晚安糯宝儿」\n三分钟过去，左边这本总算安静了。右边的奶嘴开始点名。\n「偏心宝和聚拢宝都睡了」\n隔了十七秒。\n「奶嘴宝还在」\n又隔了十七秒，左边那本响了一声。\n「嗯」\n四秒后，「全队」。再过两秒，「全对」。\n睡着的那位亲自出来作了证，还改了个错别字。\n奶嘴说「聚拢复活了」。聚拢只承认一件事。\n「在床上了」\n又过了两分多钟，奶嘴发来「晚安啵啵」。\n聚拢紧跟着道了第三遍晚安。我把手指夹在这页等了一会儿。\n果然，左边的书缝里，又挤出一个「[么么哒]」。', '+睡着的证人'],
      ['九月廿三 · 苏州哥来辞行', '苏州哥没走成', '说完晚安还在的有聚拢，说完再见还舍不得的有苏州哥。\n凌晨快一点，苏州哥跟糯糯告辞，连个接班的人都给找好了。\n「再见，让聚拢陪你吧」\n聚拢回了一声「嗯。。。」\n还不到一分钟，苏州哥又发来一串口令。\n「#炸糯糯p40000」\n好大一个四万。奶嘴在旁边喊「牛 苏州哥 牛」。\n苏州哥改口了。「开玩笑 我不舍得」\n我正要把这句抄进情书里，聚拢多问了一句。', 'drama-21'],
      ['十月底至十一月初 · 糯糯席上', '这句口诀谁试过', '10月28日，聚拢在糯糯这儿传授了奶嘴的一句化妆口诀。\n「奶嘴说补好水就不卡粉了」\n一星期后，两人又在糯糯这儿聊起了一处商圈。聚拢觉得眼熟，好像跟奶嘴一起去过。\n奶嘴说「我俩黏住了那几天」。\n聚拢补了四个字。「睡一张床」\n奶嘴还有一句。「聚拢还用我的化妆品呢」\n这回聚拢得把话说准了。十四秒后，公屏上多了一句。\n「我就用了补水的」\n我翻回上星期，给这句口诀补了四个字。亲身试过。\n半个钟头后，奶嘴又说起小黄油拿铁。「这个我也很爱喝，聚拢也给我点了」\n一个管补水，一个管加奶。难怪那几天「黏住了」。', '+只用补水的'],
      ['十二月廿四至廿五 · 糯糯席上', '左边一句，右边一句', [
        '平安夜，咱们再把两本摊开。八月那回，左边聚拢，右边奶嘴，相隔十秒。这回呢？',
        '00:09:14','00:09:15',
        '一秒。连老公粉的缩写 lgf，都用的小写。',
        '00:09:19','00:09:36',
        '再念一遍。这回右边先。',
        '00:11:06','00:12:22',
        '第二天傍晚，左边说要告个假。',
        '18:31:24',
        '我还以为这回该听糯糯吱一声了。谁知右边那本先急了。',
        '18:35:34','18:35:56','18:36:04',
        '奶嘴还等着跟他打游戏呢。聚拢把今晚的安排报了两遍。',
        '18:36:25','18:47:40',
        '我刚把「陪不了」圈好，他又松了口。',
        '18:48:02',
        '这个「你」到底是谁？我等着他吃完饭来解释。',
        '20:12:03',
        '好，左边倒下了。右边呢？',
        '20:12:13',
        '两本合上前，我又看了一眼钟。八月十一日，一人一句，相差十秒。四个多月过去，一个顾着肚子，一个看着辫子。',
        '还差十秒。'
      ].join('\n'), '+两本对读', '+又差十秒']
    ]],
    ['bell', '一哥，做你自己', 56, '平安夜，羊羊的直播间里来了个学生，想跟杰哥学说情话。烟皇教一哥怎么开口，罡哥请羊羊摇铃。谁知交完了功课，还得在先生面前再考一回。', [
      ['十二月二十四日 · 羊羊直播间', '外门弟子，放不开', [
        '晚上七点五十二分，牛汁哥在找人。',
        '19:52:36',
        '一分二十八秒后，温华又问了一遍。',
        '19:54:04',
        '催得这么急，我还以为在等主考官。人来了才知道，等的是今晚唯一的考生。',
        '19:59:34', '19:59:56', '20:00:09',
        '「美羊羊的小金鱼」就是一哥。熟人也喊他「11宝宝」。',
        '他要学的，是族长杰哥哄自己喜欢的主播那一招。前面说什么都行，末尾得添三声。',
        '20:01:49', '20:02:03', '20:02:22', '20:02:31', '20:02:41',
        '烟皇看不下去了，决定亲自示范。',
        '20:02:50', '20:03:01', '20:03:07', '20:03:13',
        '温华见他交卷，也跟着交了一份。',
        '20:03:18', '20:03:20',
        '接下来十二秒，温华、雪绒、阿绿三个人，先后把一哥那句「汪汪汪 我是羊羊的小狗狗」又发了一遍，连他的名字也带上了。',
        '一哥呢？',
        '他在给温华批作业。',
        '20:03:35',
        '观微把前面的弹幕往回翻了翻。',
        '从一字不差地抄完烟皇，到批评别人没有原创，一哥用了二十二秒。'
      ].join('\n'), '+一哥交卷'],
      ['同晚 · 八点零四分', '做你自己', [
        '罡哥嫌这堂课还不够热闹，给羊羊出了个主意。',
        '20:04:59',
        '九秒后，牛汁哥把这句话又发了一遍。再过十四秒，雪绒也来摇铃。',
        '温华这会儿倒劝起一哥来了。听着耳熟吧？九天前的夜里，杰哥就是这么劝英梓的。',
        '20:05:31', '20:05:44',
        '好！',
        '观微颇为欣慰，刚把「做自己」三个字端端正正写进一哥的小传，底下又来了三条。',
        '20:06:03', '20:06:06', '20:06:08',
        '一哥照着杰哥的话，做了二十四秒的自己。'
      ].join('\n'), 'painting-56'],
      ['同晚 · 八点十分', '族长亲临', [
        '学了十来分钟，一哥终于想起一件事。',
        '20:10:11',
        '又等了六分钟。',
        '20:16:27', '20:16:33', '20:16:36', '20:16:40', '20:16:56',
        '满堂人拜杰哥。',
        '杰哥进来先拜羊姐。',
        '牛汁哥赶紧把今晚的教学进度汇报了一遍。',
        '20:17:07', '20:17:21', '20:17:43', '20:17:59', '20:18:04',
        '坏了。一哥以为来的是老师，没想到来的是巡考的。',
        '20:19:02', '20:19:27', '20:20:31',
        '麦克风交出去，过了足足四十三秒。',
        '20:21:14',
        '这一回，一哥还给自己加了句情话。十九秒后，杰哥批了四个字。',
        '20:21:33',
        '从「真叫不出来啊」到「秘笈大成」，前后一共十九分三十秒。',
        '杰哥觉得，自己这位师父也算尽到责任了。',
        '20:23:24', '20:23:30',
        '师父刚说只能帮到这儿，六秒后，徒弟已经知道自己找饭吃了。'
      ].join('\n'), '+族长监考'],
      ['散场后 · 功劳簿', '观微补记', [
        '散场以后，观微整理今晚的功劳簿。',
        '牛汁哥点名，罡哥出主意，杰哥亲自验收。',
        '至于烟皇，主动站出来给外门弟子做示范，理当记上一功。',
        '观微正要把这笔功劳记上，顺手翻了翻烟皇前几日的弹幕。',
        '翻到三天前，笔停了。十二月二十一日下午，大鹅的直播间里，有位水友问过这么一句。',
        '「谁能汪的出来啊」',
        '谁问的？',
        '烟皇。'
      ].join('\n'), 'member-5941343']
    ]],
    ['feast', '聚拢说，这几个菜倍儿快', 57, '灿哥攒了个局，大伙儿分队买菜、下厨，比比谁的手艺好。糯糯去参赛，聚拢、苏州哥和奶嘴隔着屏幕当起了军师。', [
      ['八月二十二日 · 糯糯的直播间', '两斤白菜', [
        '这顿饭，得从凌晨说起。',
        '00:41:50',
        '那会儿，糯糯直播间里还在商量睡醒了买什么。七分钟后，聚拢已经列出了另一份菜单。',
        '00:48:36',
        '隔了十四个多钟头，下午三点，奶嘴来报账。',
        '15:06:36',
        '又过了两分钟，他还传授了一点做大锅饭的经验。',
        '15:08:29',
        '我正想问，今天做饭的人多不多？一个多钟头后，聚拢把赛制报上来了。',
        '16:37:31', '16:37:37', '16:39:24', '16:39:29',
        '算上糯糯，这一队就有四个人。',
        '奶嘴听完，依旧惦记着凌晨那两斤白菜。',
        '16:49:04',
        '商量了十六个钟头，白菜的做法总算从「凑合吃」定成了「炒」。',
        '聚拢那边，菜数也清点完了。',
        '17:30:21',
        '奶嘴，按你那算法，咱们今天还吃得上吗？'
      ].join('\n'), '+两斤白菜'],
      ['傍晚六点四十三分', '谁先叫了起来', [
        '先问问屏幕这头的两位，晚饭怎么安排？',
        '18:43:02', '18:43:22',
        '饺子且慢。聚拢还有一场热闹，非看不可。',
        '18:44:22',
        '三分钟以后，公屏上开始有人指挥救场。',
        '18:47:33', '18:47:57',
        '又过了四分钟。',
        '18:51:58', '18:52:01',
        '观微翻了翻这几条弹幕的落款。',
        '等着看人家吱哇乱叫的，喊人快压住的，最后不敢看的，都是聚拢。'
      ].join('\n'), 'painting-57'],
      ['晚上七点一刻', '锅盖先给谁', [
        '聚拢缓过来了，轮到他安慰糯糯。',
        '19:16:15',
        '这句话，诸位先记着。',
        '他还给糯糯排了两门功课。',
        '19:19:12', '19:26:45',
        '一门偷学，一门偷吃。五分钟后，苏州哥来查进度。',
        '19:32:05', '19:32:37', '19:33:06', '19:33:18',
        '要是两队都做鸡翅，正好比一场。聚拢已经把擂台搭好了，苏州哥还在核对参赛资格。',
        '19:36:58', '19:37:19',
        '聚拢又惦记起刚才没看成的那场热闹。',
        '19:38:25', '19:38:51',
        '别人家煎鸡翅，锅盖盖鸡翅。苏州哥给备的这个，先护厨子。',
        '三分钟后，苏州哥没听明白糯糯要看什么。',
        '19:42:04', '19:42:08',
        '四秒钟，两个字。',
        '菜名有了，对手有了，连挡油的家伙都有了。现在开始学。'
      ].join('\n'), '+锅盖先给谁'],
      ['晚上八点二十四分', '两本弹幕簿', [
        '这一折，得同时翻开两个直播间的弹幕簿。',
        '先看糯糯这边，聚拢还在陪着学。',
        '20:24:46',
        '四十九秒后，翻开隔壁灿哥那本。',
        '20:25:35',
        '苏州哥也在这儿。他倒沉得住气。',
        '20:34:14',
        '我读到「我们不饿」四个字，心头一暖。多体谅人啊，宁肯自己饿着，也舍不得催厨子。',
        '过了四分五十八秒，他把「我们」解释了一下。',
        '20:39:12',
        '原来「我们」里头，没算上等着吃饭的灿哥。',
        '再回头看聚拢。七点一刻说「倍儿快」的那个人，已经给这顿饭换了名字。',
        '20:42:31'
      ].join('\n'), '+两本弹幕簿'],
      ['晚上八点四十三分', '快了，快了', [
        '才过了三十八秒，聚拢又说快了。',
        '20:43:09',
        '我把碗端起来。一看，先出来的是虾。要上擂台的鸡翅呢？',
        '21:09:04', '21:09:46', '21:13:04', '21:14:11',
        '好，鸡翅也等到了。',
        '21:16:21',
        '我把碗放下了。',
        '离十点还有四十多分钟。第一门功课学完，聚拢催着开第二门。',
        '21:18:23', '21:18:32', '21:19:52', '21:20:02',
        '这时，教人做饭的师父，讲起了自己过年的手艺。',
        '21:38:36', '21:39:27', '21:39:41', '21:40:11',
        '上午十一点备菜，傍晚六点吃。观微掰着指头，算了七个钟头。',
        '糯糯，他没骗你。他管这个叫快。',
        '十点一刻，奶嘴又来报了一遍饭点。',
        '22:15:02', '22:15:07',
        '聚拢也快撑不住了。',
        '22:31:46', '22:37:31', '22:37:41',
        '从「倍儿快」到「吃饭吃饭了」，三小时二十一分二十六秒。'
      ].join('\n'), '+聚拢说快'],
      ['尾声 · 夜里十一点', '鸡翅到底谁赢了？', [
        '我记着那场比试。苏州哥显然也没忘。开饭前十九分钟，他还在灿哥那儿替鸡翅撑场子。',
        '22:18:04', '22:18:29',
        '好家伙，鸡翅还有单间。等到夜里十一点零二分，苏州哥回到糯糯这边，给我送来一句战报。',
        '23:02:25',
        '鸡翅这一场谁赢了，我没查到。倒想知道，这盘半路杀出来的水果捞，是谁出的主意？',
        '把弹幕簿往前翻六小时九分十九秒。',
        '16:53:06',
        '再往后翻四十四分十九秒，还是他。',
        '17:37:25',
        '苏州哥，锅盖可以收了。',
        '今晚的决赛，用勺。'
      ].join('\n'), '+鸡翅决赛']
    ]],
    ['swallow', '爱宝回来说，他不回来了', 58, '爱宝爱串门。去别的直播间玩，他叫「出去鬼混」。回到主播熊圆圆这儿，他管这叫回家。可有一回，他特地赶回家，就为请个不回家的假。', [
      ['十月廿八 · 圆圆和小晴', '请假条上没写几秒', [
        '凌晨零点四十四分，爱宝叮嘱圆圆。',
        '00:44:22','00:44:27',
        '一刻钟后，在小晴的直播间里，爱宝还惦记着圆圆那边的动静。',
        '00:59:02','00:59:41',
        '他出门前那两句话，我可以作证。至于回去后这几句，谁来替他作证？',
        '01:03:23','01:03:48','01:03:51','01:04:04',
        '这五秒看了什么，爱宝没说。我替他看了看钟，从报备到报到，十八分五十六秒。这五秒算在里头，还是另算？'
      ].join('\n'), '+归燕报备'],
      ['十一月初二至初三 · 两扇窗', '解释到一半，网卡了', [
        '午后一点多，爱宝给圆圆报了个到，顺带抛出一道难题。',
        '13:34:39','13:36:54',
        '隔着屏幕，香水味怎么飘过去的？爱宝没解释，先表了决心。',
        '13:38:19','13:39:15',
        '傍晚，他在小晴那儿喊了一声。四十七秒后，人已经回到了圆圆这边。',
        '18:29:04','18:29:51','18:30:57',
        '隔壁小晴那儿，倒是又能说话了。',
        '18:36:29',
        '说得斩钉截铁。一分钟后，句号拐了个弯。',
        '18:37:29','18:38:00',
        '我刚在「真爱」底下画了条红线，二十一分二十三秒后，圆圆那边就有人敲门。',
        '18:59:23',
        '过了零点，又到新的一天。下午说好的「每天都会回家的」，倒也没食言。',
        '00:51:56'
      ].join('\n'), '+归燕回家'],
      ['十一月初五至初七 · 圆圆和英梓', '说好明天放人', [
        '听爱宝在公屏上劝架，那晚圆圆和英梓像是拌了几句嘴。起初他也在看热闹。',
        '19:27:14',
        '后来，爱宝跑去英梓那儿劝和，又折回来劝圆圆。',
        '19:44:03',
        '两头都走了一趟，还剩公屏上这满屋子人。他索性讨了个管弹幕的差事。',
        '19:52:40','20:23:10','20:28:04',
        '爱宝讲了十几分钟道理。我记住的却是一顿饭。',
        '20:40:01',
        '这是爱宝记得的事。两位姑娘各自怎么想，留给她们自己说。且看这位新官怎么给大伙儿定日子。',
        '20:45:06','20:51:22',
        '从许下「明天」算起，五十六分半，告示就换了。',
        '21:41:36',
        '忙完这头，爱宝又惦记起吃饭那头。',
        '22:08:39','22:35:54',
        '这一趟，二十七分十五秒。隔了两天，趁人吃饭，他又出了一回门。',
        '20:50:33','20:54:16',
        '三分四十三秒。圆圆，一顿饭的工夫，够这只燕子打几个来回？'
      ].join('\n'), '+归燕劝和'],
      ['十一月十七至十二月初二 · 归燕渡', '燕子睡着了吗？', [
        '凌晨，小晴直播间。爱宝先把心意和睡意交代清楚。',
        '00:52:27','01:14:44',
        '整整一分钟后，圆圆那边也收到了睡前通知。',
        '01:15:44',
        '我刚合上册子，爱宝又要出门了。',
        '01:27:43','01:51:25',
        '两个直播间正拿结婚开玩笑。请记住下一位的名字，泰妍。爱宝管他叫泰宝。只隔六秒，他在圆圆这儿也发来同一份喜帖。',
        '01:51:31',
        '爱宝到了小晴这边，替另一位水友琪哥捎来一句话。',
        '01:53:56','01:54:49',
        '十七秒后，那一声「愿意」的前头，多了个「我们」。',
        '01:55:06','01:58:05',
        '回到圆圆这头，他给喜事起了个名目。隔了三十二秒，又去小晴那头补了一条。',
        '02:00:10','02:00:42',
        '好，新郎官把赞成票和反对票一块儿投了。',
        '两点二十一分，爱宝在小晴这儿道了声晚安。',
        '02:21:45',
        '回圆圆这边报到，还是「我们」。再赶去小晴那儿，把刚才那句晚安掉了个头。',
        '02:28:59','02:30:44','02:31:39','02:32:13',
        '爱宝坚持说，自己每趟都报备过。',
        '02:41:26',
        '我搁下笔，试着又数了六下。',
        '02:41:32',
        '嘿，还是泰宝。上回两张喜帖，瞧不出谁替谁写的。这次倒好，连落款一起抄来了。',
        '十二月初二，爱宝又来报备。这一回，看清楚他站在哪家门里。',
        '13:06:47','13:21:17',
        '原来小晴这扇门，也能用来回家。才过十四分半，人就洗得干干净净回来了。爱宝的「明天」来得快，「晚上」来得更快。'
      ].join('\n'), 'painting-58', '+两扇门'],
      ['十二月廿二至廿五 · 思思的成语课', '收语录的人也上了榜', [
        '二十二日凌晨，爱宝嫌圆圆和余 sir 斗嘴的花样太少。',
        '03:26:01',
        '三天后，爱宝在小晴这儿先教大伙儿念自己的名字。他叫「爱了爱了228」。',
        '02:59:34',
        '这一堂课只消省去两个「了」。到了思思这儿，偏旁、读音、字义，一样也省不得。',
        '11:37:53','11:38:58','11:44:50','11:45:14','11:46:34','11:46:44',
        '爱宝拿一架飞机做彩头，请思思晚上用两个成语夸眼哥。题才出完两秒，泰宝那儿也在讲成语。',
        '11:49:22','11:49:24','11:49:35','11:50:34',
        '五个？给泰宝十七秒，一条就够。诸位，数到第二个的时候，留心那匹白驹变成了什么。',
        '11:50:51','11:51:21',
        '还没等到晚上的功课，爱宝已经决定替谁编书了。',
        '12:02:25','12:02:33','12:02:49','12:05:30',
        '泰宝那本还没送到。观微先把编书人的这一卷放到了诸位手上。'
      ].join('\n'), '+归燕补课']
    ]],
    ['wallet', '小畅，取名的五块钱谁出的？', 10, '小畅说，自己的名字是请罡哥定制的，花了五块钱。在宝姐那儿说完，隔天又到暖妹那儿说了一遍。价钱对得上，付钱的人怎么变了？', [
      ['十月初十 · 电饭宝直播间', '盯着我的弹幕学', [
        '要请罡哥取名，先听听他有多会说话。',
        '十月十日凌晨，小畅在主播电饭宝的直播间里夸她。熟人喊她宝姐，小畅这句里的 ibo，念作「爱播」。',
        '00:28:47','00:28:56','00:29:06',
        '罡哥喊的刘畅，正是当晚署名「银河突击队阿畅」的小畅。徒弟都认了，师父倒嫌他学得晚。',
        '00:29:38','00:30:05',
        '谁该挪位子，先不忙定。罡哥又开口了，这回留神看钟。',
        '00:33:39','00:33:46','00:33:52',
        '一句话讲的是错过。小畅晚了七秒，牛汁哥晚了十三秒，两个人一个字也没错过。',
        '00:34:28','00:34:32','00:34:56',
        '点一下弹幕旁边的「+1」，就能跟着发一句。牛汁哥这招省事，可有样东西，小畅没法跟罡哥用同一个。',
        '名字。'
      ].join('\n'), '+七秒学会'],
      ['十月到十二月 · 宝姐席上', '你知道我是谁吗', [
        '那天夜里，小畅还教过牛汁哥一句开场白。',
        '00:36:44','00:37:00','00:37:08',
        '十二月十三日，小畅在宝姐这儿叫罡哥。再看他的署名，「那道快落下的微光」。整个名字里连个「畅」字都找不着了。',
        '19:52:02','19:52:07','19:52:15',
        '轮到自己，才忍了十三秒，就把谜底说了。',
        '六天后，还在宝姐这儿。小畅和罡哥见面，各叫了对方一声。',
        '16:33:03','16:33:19',
        '我照着这两个名字去翻名册，一个也没找着。小畅还叫「那道快落下的微光」，罡哥还叫「寂寞孤独冷mamba」。',
        '16:33:27','16:33:46','16:33:51',
        '改名卡还没找着，两个人倒先拿对方的新名字叫顺了口。'
      ].join('\n'), '+先叫上了'],
      ['十二月二十日 · 暖妹和宝姐两处', '三声汪搬了家', [
        '次日下午，罡哥顶着「铁血深情Jered-罡呱呱呱」来见暖妹。',
        '13:39:34',
        '半个多钟头后，说起去别家直播间串门，他又犯了难。',
        '14:13:01',
        '罡哥挑了三声呱，小畅挑了什么？得先听一遍杰哥的原话。四天前，杰哥在英梓那儿管她叫主人，说今天送礼用的鱼翅到数了。',
        '01:45:58',
        '再回到二十日傍晚。小畅还叫「那道快落下的微光」，在宝姐这儿把「明天」后面改了改。',
        '18:42:02',
        '杰哥说明天继续，小畅在当中塞了个「也没法」。十七分零一秒后，小畅的下一条弹幕短多了。',
        '18:59:03',
        '这一句怎么没汪？把两条弹幕的落款摆在一起看看。',
        '六点四十二分，「那道快落下的微光」。',
        '六点五十九分，「钱包未满Jered-畅汪汪汪」。',
        '找着了。三声汪从句尾搬进了名字里。'
      ].join('\n'), 'record-10', 'painting-10', '+三声搬家'],
      ['十二月二十至廿一 · 两处报账', '劳驾，把收条翻个面', [
        '新名字谁给取的？当天晚上七点多，小畅在宝姐这儿自己交了底。',
        '19:17:31','19:17:43',
        '罡子就是罡哥。我在账本上写下「小畅付，五块」。这三声汪印在名字里，往后倒省了不少事。譬如晚上八点，小畅只发了个问号。',
        '20:07:07',
        '连名带话念出来，就是「钱包未满Jered-畅汪汪汪？」',
        '第二天下午，到了暖妹这儿，阿绿先把「罡哥」写成了「罡割」。八秒后，小畅又交了一份一模一样的。',
        '14:01:13','14:01:21',
        '阿绿把小畅连名带话引了一遍，问他是谁家的小狗。',
        '14:01:47','14:02:20','14:02:32',
        '昨晚小畅花钱请罡哥，怎么睡了一觉，掏钱的倒成了罡哥？我把账上那个「畅」字擦了，提笔要写「罡」，想了想，又放下了。',
        '还是把两位报账的请来，当面问问。',
        '坏了。两位都是小畅。'
      ].join('\n'), '+五块定名'],
      ['十二月廿一至廿二 · 宝姐席上', '招人的怎么出不了门', [
        '二十一日下午，小畅顶着这个名字，回到宝姐这儿替杰哥招人。跟着杰哥学说话的水友，自称 Jered 家族。',
        '16:33:27',
        '到了二十二日晚上，他自己还缺一件行头，得找罡哥帮忙。偏巧罡哥在人堆里看见了老熟人。',
        '22:22:28','22:22:45',
        '上回小畅报的是「我小畅阿」。这次他又换了个字。',
        '22:23:06','22:23:25',
        '这声招呼没讨着好。小畅索性把来意说了。他想在名字旁边再挂一块写着「杰瑞德」的粉丝牌。',
        '22:24:31','22:24:44',
        '二十六秒后，罡哥特意引着小畅那句「不敢出门」，回了话。',
        '22:25:10','22:25:30','22:26:41',
        '前两天还说「我这个id不敢出门」的人，今天给另一个不敢出门的指了路。'
      ].join('\n'), '+出门的牌子'],
      ['尾声 · 平安夜的飞船', '谁说钱包满了', [
        '往回翻一页。二十一日下午，小畅招完人，还催着罡哥来给宝姐「上供」。',
        '16:45:09',
        '过了两天，催礼的人自己来报信了。',
        '17:46:04',
        '到了平安夜，罡哥果真在宝姐这儿提起一份大礼。',
        '18:22:43',
        '等等。怎么轮到小畅送了？',
        '我等着听小畅怎么接。过了十一分零六秒，他讲起了游戏里该怎么扔烟雾弹。',
        '18:33:49','18:34:44',
        '好一颗烟雾弹。等烟散了，飞船还是只见罡哥替他许过。小畅的署名，头四个字依旧是「钱包未满」。',
        '小畅，十月那堂课，今天可千万别照着做。',
        '罡哥这条，别点「+1」。'
      ].join('\n'), '+钱包满了']
    ]],
    ['soup', '阿东，胡辣汤里能放泡面吗？', 'portrait-1509183', '暖妹半夜开火，阿东隔着屏幕帮她算水量，CS 哥管淀粉，阿绿盯着葱。等这锅四人份的胡辣汤能喝了，阿绿和 CS 哥各写了一张菜牌。两张都漏了一个字。', [
      ['十月十六日至十一月初三 · 暖妹席上', '三个素菜，报一下菜名', [
        '十月十六日晚上，主播暖妹在吃饭。同在直播间看她吃饭的两位水友，一个嫌饭少，一个光顾着笑。',
        '20:46:25','20:46:29','20:47:24',
        '笑的是 CS 哥。再听听阿绿，他替这顿饭挑出了另一个毛病。',
        '20:48:15','20:48:36',
        '一哥也来帮忙。八点四十八分五十秒，两份菜单同时递了上来。',
        '20:48:50','20:49:10',
        '好，牛肉有着落了。再来看看暖妹眼前的三个素菜。',
        '20:52:39','20:52:47','20:52:54',
        '观微把「韭菜炒豆干」写在第一行，提着笔等了半天。CS 哥，后两行也照抄啊？',
        '到了十一月三日夜里，阿东又在暖妹这儿提了一样吃的。暖子，也是他们对暖妹的叫法。',
        '23:46:54',
        '上回阿东怕暖妹吃不饱。等到这碗汤上桌，CS 哥又怕她吃不完了。'
      ].join('\n'), '+多吃两口'],
      ['十一月初六 · 凌晨一点', '四人份，算上看的吗？', [
        '十一月六日凌晨，暖妹要做夜宵。前几天提起胡辣汤的阿东，一听是这个时辰喝，先求上了。',
        '01:05:31','01:06:17',
        '从那声「我求你了」算起，才过了五十七秒。',
        '01:06:28','01:07:02',
        '连锅用完了该怎么放，他都替暖妹想好了。',
        '01:07:28',
        '诸位，替阿绿记住这把葱。咱们先跟阿东去看看肉。',
        '01:10:38','01:11:09','01:12:06',
        '小火龙还在琢磨刀该往哪边走，阿东报了个数。',
        '01:14:10','01:14:11','01:14:19',
        '我掰着指头数了数。阿东、阿绿、CS 哥、小火龙，正好四个。坏了，四张嘴全在屏幕这头。'
      ].join('\n'), '+四人份'],
      ['一点一刻 · 暖妹的锅边', '刚才切的葱呢？', [
        '暖妹这锅胡辣汤，阿东说做起来省事。',
        '01:15:03',
        '轮到下淀粉，CS 哥守着一个「冷」字。阿东关心的是，照这个水量，得用多少料？',
        '01:16:01','01:16:20','01:16:55',
        '阿绿这一声令下，CS 哥又催了三回。',
        '01:17:49','01:18:29','01:19:03',
        '这回总该歇口气了吧？',
        '01:19:48','01:20:29',
        '阿东说可以尝了。才过了三十八秒，CS 哥发现锅里好像少了样东西。',
        '01:21:07','01:21:16','01:21:21',
        '十四秒里问了三遍。一分半以后，阿绿终于销了这笔账。',
        '01:22:52',
        '葱找着了。一点二十三分，阿东的菜单上又多了一样。'
      ].join('\n'), '+一把葱'],
      ['一点二十三分 · 轮到主食', '油饼、水煎包，还有呢？', [
        '暖妹这碗怎么吃？阿东提了面。要问他平常怎么吃，七秒后，又是两样。',
        '01:23:36','01:23:43',
        '阿绿连饼都省了。',
        '01:23:58','01:24:07',
        '我正琢磨阿东怎么急了。六秒后，阿绿问了一句。',
        '01:24:13','01:25:10',
        '光汤就够四个人喝，现在又多了份面。阿绿和 CS 哥开始替暖妹算，这顿夜宵得吃到什么时候。',
        '01:26:11','01:26:32',
        '要不，分一碗给刚才问牛肉怎么切的小火龙？',
        '01:29:54'
      ].join('\n'), '+配什么吃'],
      ['一点半 · 两张菜牌', '阿东点了头，又补了四个字', [
        '暖妹还在吃，CS 哥想打听一下，胡辣汤原本该放些什么。',
        '01:30:48','01:31:08',
        '二十三秒后，阿绿和 CS 哥在同一秒给暖妹这碗夜宵起了名。',
        '01:31:31',
        '一张菜牌保住了牛肉，另一张保住了胡辣。汤呢？',
        '离「下次不给你寄了」过去八分十一秒，阿东又报起了一箱的价钱。',
        '01:32:18','01:32:42',
        '苏少也看饿了。趁他还没架锅，咱们替他把最要紧的事问明白。配饼，还是配面？',
        '01:35:16','01:35:21','01:35:22',
        '观微才在「面」字旁边画了半个圈。只隔两秒，阿东又追来四个字。',
        '01:35:24',
        '这回没人再问了。又过了一会儿，两位写菜牌的各送来一句评语。',
        '01:36:14','01:36:32',
        '总算写到一块儿去了。'
      ].join('\n'), '+改菜名'],
      ['尾声 · 十二月二十五日', '阿绿把菜名报全了', [
        '七个星期后，凌晨两点，还是暖妹的直播间。大伙儿聊的是喝酒。阿绿随口提了一句。',
        '02:09:42',
        '谁吃的，哪天吃的，这句里没说。',
        '观微只记得，七个星期前，阿绿见了那碗汤，先问「胡辣汤不就是直接喝的吗」，又问「还有泡面？」',
        '前一句取头三个字，后一句取末尾两个字。两张菜牌上漏掉的那个「汤」，这就回来了。',
        '胡辣汤泡面。'
      ].join('\n'), '+七周以后']
    ]],
    ['dots', '塞克斯，四个直播间凑得出一句话吗？', 'portrait-21679303', '九十九秒，塞克斯跑了四个直播间，连一个汉字都没留下。两个多月后，他在暖妹那儿一口气送来七天的好话。好不容易换了一句，怎么前面三个人都会背？', [
      ['十月五日 · 午后一点三十七分', '九十九秒，四家', [
        '10月5日，塞克斯在大舅哥的直播间里落了一笔。怕你没看清，我把这条弹幕从头到尾抄一遍。',
        '13:37:40',
        '抄完了。',
        '五十五秒后，他到了大鹅那儿。',
        '13:38:35',
        '再过十四秒，马队那儿也有了。',
        '13:38:49',
        '最后这一趟，到了小池这儿。',
        '13:39:19',
        '我把四张纸条摞齐，迎着光一照。好嘛，还是一个点。'
      ].join('\n'), '+四家留点'],
      ['十月六日至十三日 · 灿哥和小哈尼两处', '三个字，能不能再短点', [
        '第二天下午，灿哥直播间里，泰妍写下一句现成的话。',
        '14:34:07',
        '14:34:40',
        '「没听懂」，这三个字我记住了。过了二十五秒，昨天那支笔又出现了。',
        '14:35:05',
        '14:35:36',
        '这几句碰巧排在一处，谁在回谁，纸上没写。观微倒是数得很吃力。昨天四个，今天一个，凑足五个点，得往五处找。',
        '10月9日，小哈尼那儿有一份现成的。',
        '19:02:53',
        '这下省事了。又过四天，塞克斯回到灿哥那儿，连这五下都省了。',
        '18:17:29',
        '一横。'
      ].join('\n'), '+统一回复'],
      ['十二月二十二日 · 暖妹席上', '这回真统一了', [
        '十二月二十二日，在暖妹这儿，我终于接到一张写着字的纸条。',
        '13:45:29',
        '四秒后，又一张。',
        '13:45:33',
        '我看了看日历。今天星期二，这两张就算今天、明天的吧。',
        '13:45:51','13:46:52','13:47:24',
        '礼拜四、礼拜五、礼拜六。周末了，他也该歇一歇……',
        '13:47:57','13:48:24',
        '好，连下周一也有了。两分五十五秒，七份「暖妹天天开心」。照一天拆一份的读法，够暖妹拆一个星期。',
        '过了一会儿，半梦道人在直播间招呼人进群。这回再看谁有现成的「统一回复」。',
        '13:56:57','13:57:01','13:57:04',
        '第四个人开口前，半梦还抽空报了一遍进群有什么好处。',
        '13:57:08',
        '这才轮到塞克斯。',
        '13:57:16',
        '十九秒，四个人，连逗号都在同一个地方。从前那个点，跑到半道上，还长了条尾巴。',
        '13:57:29','13:57:49',
        '阿绿连找谁领都替大伙儿想好了。诸位，玩笑归玩笑，别真跑去找人家。半梦这张单子倒得先留着。'
      ].join('\n'), '+入群清单'],
      ['十二月二十四日 · 零点四十二分', '单子上少了四个数', [
        '24日凌晨，还是在暖妹这儿。阿绿和小火龙前后隔了十秒，转来同一句话。',
        '00:42:25',
        '00:42:35',
        '他们转的这句里，最显眼的是显卡型号「5090」。先别急着兑奖，原话里还有个「可能」。',
        '前天一起吆喝的 CS 哥也在。',
        '00:42:53',
        '又过了二十七秒，塞克斯开口了。',
        '00:43:20',
        '这三个字没点名。我翻回前一页，差点替半梦喊冤。前天不是早说了吗？你自己还跟着喊了一遍！',
        '再翻翻那张单子。红包，写了。礼物，写了。唯独没写五、零、九、零。',
        '半梦，劳驾。这四个数，下回写在第一行。'
      ].join('\n'), '+漏了四个数']
    ]],
    ['spell', '小火龙，六天前那个单词还考吗？', 'portrait-32137528', '小火龙给暖妹留了一个英文单词。六天后，苏少出了道三选一，小火龙跟了一道四选一。轮到考他自己教的那个词，选项全没了。', [
      ['十一月十日 · 暖妹席上', '只留一个单词', [
        '凌晨四点十八分。别人挑这个时辰说晚安，小火龙挑这个时辰教暖妹认自己的英文名。',
        '04:18:20',
        '趁他还没往下讲，观微先拿袖子把后半行遮了。诸位，刚才那十个字母，记住了几个？',
        '这张纸先留着。六天后要用。'
      ].join('\n'), '+小火龙留词'],
      ['十一月十六日 · 凌晨一点', '少了一项', [
        '又是暖妹的直播间。小火龙进来一看，满屋子都是同窗。',
        '01:24:30',
        '出题的是苏少。连题里那个擅长说英语的人，他都就地取材，写成了「Run mei」。',
        '01:29:40',
        '我正琢磨横线上填什么，阿绿先数起了选项。',
        '01:30:16',
        '01:30:19',
        '01:30:23',
        '确实只有 A、B、C。我还没选，苏少先把奖状写好了。',
        '01:30:50'
      ].join('\n'), '+少了一项'],
      ['同夜 · 一点五十四分', '把 D 补上', [
        '二十多分钟以后，小火龙也出了道填空题。先别忙着答，看看这一回给了几个选项。',
        '01:54:59',
        '01:55:27',
        '这回总算有 D 了。怕阿绿看漏，题干里还并排送了两个。阿绿动笔了。',
        '01:55:34',
        '题上明明是 I。怎么填着填着，连主语都换了？再看这两位交上来的答卷。',
        '01:55:49',
        '01:55:56',
        '隔了七秒，连一个字都没差。奶哥，劳驾来一趟。出题的和答题的，都等你判。'
      ].join('\n'), '+补上两个字母'],
      ['同夜 · 两点四十四分', '这回连 A 都没有', [
        '小火龙把六天前那张纸抽出来了。',
        '02:44:42',
        '不许翻卷。观微偷偷提示两个字母。c 开头，r 收尾。中间八个呢？刚才那四个选项，一个也没给。',
        '六分四十秒后，他自己揭了底。',
        '02:51:22',
        '我把「下次」圈起来了。'
      ].join('\n'), '+六天后听写'],
      ['尾声 · 十一月二十日，还是暖妹这儿', '收队早了三秒', [
        '四天后，凌晨两点多。CS 哥和阿绿正为一颗柠檬忙活。',
        '02:42:35',
        '02:42:38',
        '02:42:47',
        '02:42:54',
        '我把十个空格画好，等着小火龙再来听写。他倒好，换了差事。',
        '02:43:59',
        '三秒后，阿绿挂出一块牌子。',
        '02:44:02',
        '小火龙，先别走！你那十个字母我还没背熟，lemon 这五个，刚才可一连看了三遍。'
      ].join('\n'), '+柠檬收队']
    ]],
    ['hug', '张震岳，你说的「一下」有多久？', 'portrait-16536', '爱宝提议，让新人写月报。写完还得挨个读，读完呢？张震岳在旁边盯住了两个字。从傍晚到第二天凌晨，他把「一下」看得严极了。', [
      ['十月廿五日 · 国民大舅哥席上', '月报读完，下一位', [
        '十月二十五日傍晚，国民大舅哥的直播间里，水友爱宝给主播毛哥出了个主意。',
        '18:25:25',
        '写什么还没说，泰妍那边先提了句「抱一下」。听听爱宝怎么把这两件事凑到一处。',
        '18:28:53',
        '18:29:32',
        '我把爱宝这条弹幕重读了一遍。前半句替新人安排了今晚，后半句替毛哥安排了明晚。',
        '三秒后，署名「上海张震岳」的水友也说到抱。',
        '18:29:35',
        '这边早有了「一下」，那边的「挨个」却等了三十七秒。等来等去，还是爱宝自己。',
        '18:30:09','18:30:36',
        '爱宝算的是「挨个」，张震岳算的是「一下」。观微这会儿才发现，我只备了一个算盘。'
      ].join('\n'), '+新人满月报'],
      ['十月廿五日 · 傍晚六点半', '一个问号换几个', [
        '算盘刚摆好，泰妍和张震岳就各送来一行。',
        '18:31:50',
        '18:31:54',
        '我数到第十二个，出主意的那位回来讨赏了。',
        '18:34:09',
        '再过几分钟，又是这两位，还是泰妍先来。这回我把纸蒙住了。你猜张震岳写了几个？',
        '18:38:53',
        '18:39:02',
        '两回都是十二个。爱宝，你那份功劳我还没算清，倒把他俩的问号数明白了。'
      ].join('\n'), '+两轮问号'],
      ['十月廿五日 · 晚七点', '换了人，没换数', [
        '到了七点多，泰妍一会儿喊毛哥，一会儿喊灿哥，忙着在弹幕里给人出主意。',
        '19:19:50',
        '19:23:44',
        '小乖到底愿不愿意，还得问小乖。张震岳再开口，紧跟在「只」后面的那个字变了。',
        '19:30:59',
        '怕我抄错似的，五分二十五秒后，同样七个字又来了一遍。',
        '19:36:24',
        '傍晚是只「想」，这会儿是只「能」。数目还照旧。'
      ].join('\n'), '+只想和只能'],
      ['十月廿六日 · 凌晨两点前', '这一回，轮到他问', [
        '过了半夜，翻到毛哥这儿的下一张笺，我一眼就认出了张震岳的笔迹。',
        '01:56:02',
        '八个问号，末尾还留了个顿号。果然后面有话。',
        '01:57:41',
        '傍晚还在问别人「你懂吗」，到了凌晨，自己先来问意思了。',
        '要问那一晚究竟抱了多久，弹幕上可没写。我只能答上另一道题。从「她只想抱一下」到「多抱会是什么意思」，张震岳这两句话隔了多久？',
        '七个钟头，二十八分，零六秒。'
      ].join('\n'), '+多抱一会']
    ]],
    ['stop', '纸飞机，到底哪一站下车？', 'portrait-1220511', '纸飞机刚叮嘱饭儿把地址看准，生怕她坐错车。不到一刻钟，换到毛毛这儿，他倒盼着人家坐错了。等他喊起「救救毛毛吧」，你可得听听他想怎么救。', [
      ['九月十九日 · 饭儿这儿', '临走再问一句', [
        '御纸道人，公屏上叫纸飞机。九月十九日下午一点半，他到林饭儿的直播间报到。',
        '13:34:56',
        '上什么班？看了几分钟，倒像是专管送人上车的。饭儿要出门，他在屏幕这头替她挑起了车。',
        '13:36:06',
        '13:38:33',
        '13:40:59',
        '13:49:03',
        '从叫网约车改到坐出租车，还有一桩事没交代。',
        '13:49:20',
        '劳驾，纸飞机。您这趟班，是不是只管把饭儿一个人送对地方？'
      ].join('\n'), '+纸飞机送客'],
      ['同日下午 · 毛毛车上', '救人之前，先改个标题', [
        '毛毛坐公交。光看苏州哥问的这两句，我就想找个座了。',
        '14:00:21',
        '14:01:47',
        '要是坐过站了呢？帅宝和纸飞机倒都想看。钻粉是直播间里的一种粉丝身份，纸飞机连这趟车能添多少钻粉都替毛毛估好了。',
        '14:03:40',
        '14:04:04',
        '14:06:03',
        '14:09:39',
        '四十二秒后，刚才还劝人下车的那位，自己先喊起了救命。',
        '14:10:21',
        '14:11:22',
        '又过了快二十分钟，充电宝来了，帅宝也跟着喊。',
        '14:29:31',
        '14:29:54',
        '救兵倒是齐了。诸位当中，有谁知道她该在哪一站下？'
      ].join('\n'), '+毛在囧途'],
      ['同日下午 · 两点五十五分', '一架飞机管几站', [
        '眼看快到三点，苏州哥又来看表。',
        '14:53:08',
        '斗鱼有样礼物叫飞机。这位名字里也带飞机的水友，想拿它当车票。',
        '14:55:24','14:55:43','14:55:55',
        '请记好，多坐一站。过了整整一分钟，还是这位售票员。',
        '14:56:43',
        '观微掏了掏口袋。要是凑够两架，一架买多坐，一架买早下，能不能把人准时送到？',
        '还有件事，毛毛提前下了车，行李怎么办？',
        '14:58:08',
        '将近五点，苏州哥又来报信。',
        '16:57:48',
        '苏州哥，帮忙看一眼，先到的是人，还是箱子？'
      ].join('\n'), '+纸飞机车票'],
      ['尾声 · 十二月廿四日凌晨，暖妹席上', '这一站停在逗号上', [
        '三个月后，纸飞机到了暖妹这儿。这次坐车的是两个字。',
        '大伙儿聊着怎么开贵族。把纸飞机这句话一口气读完，是劝人别开。照着他画的逗号停一下呢？',
        '00:16:01','00:16:34',
        '阿绿和苏少先后递上来一张回执。头半截各有各的难处，后半截一模一样。',
        '00:17:02','00:17:35',
        '还没过两分钟，苏少又来了一张。纸飞机连人带话捎了一程。',
        '00:19:16','00:19:35',
        '到了下一站，纸飞机把「开」字也卸下车了。',
        '00:22:21',
        '这一趟倒没坐过站。「不」字先下了车，留在车上的，全是「要」。'
      ].join('\n'), '+逗号这站']
    ]],
    ['shade', '雪绒，这六百七十六人站哪边？', 19, '罡哥护着施施，嚷着要把满屋子弹幕都开除。雪绒也跟着喊。等到他替施施点兵，才发现他连自己该站哪边，都得另算一笔。', [
      ['九月廿二至廿三日 · 捞月楼', '好宝宝，怎么还有个回声', [
        '主播少施施有个外号，叫魔丸。九月二十二日上午，雪绒在她这儿碰见也看主播池池的水友，先认了个亲。',
        '11:28:51',
        '直播间里管故意说反话、逗人上钩叫「串」。雪绒才夸完人家，就给自己找好了由头。',
        '11:31:24',
        '过了不到半小时，纸飞机也来怪魔丸。',
        '11:58:00',
        '第二天快到半夜，雪绒给施施指了条明路。',
        '23:55:10',
        '十二秒后，原话一字没改，又响了一遍。',
        '23:55:22',
        '纸飞机，你帮着数数，昨天魔丸放出去的，这会儿回来了几个？'
      ].join('\n'), '+少施施回声'],
      ['九月廿四日 · 少施施席上', '这回谁跟着谁念', [
        '昨天是纸飞机跟着雪绒念。今天中午，雪绒等来一条小金鱼。',
        '来人是罡哥。看他顶着「池池宝宝的小金鱼」这个名字，我还以为他也来找池池。',
        '12:17:18',
        '12:21:50',
        '12:23:15',
        '九秒后，雪绒点着小金鱼的名字，把这句又贴了一遍。',
        '12:23:24',
        '过了几分钟，罡哥已经替施施管起了全屋的水友。',
        '12:27:23',
        '12:28:25',
        '雪绒，最后这句也要跟啊？你自己发的这一条，算不算「你们这些弹幕」？'
      ].join('\n'), '+小金鱼两回'],
      ['九月廿五至廿六日 · 捞月楼', '那副墨镜后来去哪儿了', [
        '九月二十五日凌晨，雪绒又在施施这儿。第十九幅同游图，画的就是这两分钟。',
        '01:12:07',
        '01:14:09',
        '图题是「雪绒，墨镜还是你自己戴吧」。写到这里，我以为这副墨镜的去处算是有了。',
        '第二天中午，苏州哥先拿池池和施施的名字开了个玩笑。',
        '12:49:18',
        '我也差点没认出下一位。',
        '12:50:03',
        '昨天喊人摘墨镜的雪绒，今天的落款叫「魔丸的墨镜-」。',
        '雪绒，我是请你戴上墨镜。你怎么把自己改成墨镜了？'
      ].join('\n'), 'painting-19', '+墨镜新落款'],
      ['九月廿六日 · 午后', '请看这个加号', [
        '九分多钟后，这副墨镜又替施施点起了兵。',
        '雪绒拿歌手华晨宇的微博粉丝数开了个玩笑。照他报的数，一边三千七百多万，一边是施施直播间的六百七十六位贵宾。',
        '差得是有点多。好歹六百多人陪着她呢。',
        '12:59:25',
        '我把纸横过来又看了一遍。是加号。',
        '施施一个人站这边。她直播间那六百七十六位，雪绒全给算到对面去了。',
        '再等七分五十六秒，算账的这位总算记起自己是哪头的了。',
        '13:07:21',
        '四天前那位说自己还是个宝宝的，原来一直在这儿。'
      ].join('\n'), '+六百七十六'],
      ['尾声 · 十一月廿七日，过了零点', '漏数了一位', [
        '隔了两个月，苏州哥又在看施施。',
        '00:25:20',
        '这回雪绒来分座次。捧场的叫白子，唱反调的叫黑子。两边各有多少人？',
        '00:31:22',
        '我本来想劝施施，下次站队，先把贴身的那一位留住。',
        '看完末尾这四个字，算了。墨镜也得站对面。'
      ].join('\n'), '+全是串子']
    ]],
    ['rice', '半梦吃猪脚饭，怎么记到师父账上了？', 'portrait-140713931', '阿绿还没答应请客，五秒钟里，已经有三个人谢过他了。等到半梦喊他去找师父退钱，我才知道，这碗猪脚饭还有师承。', [
      ['十一月二日 · 暖妹席上', '这份约是谁接的', [
        '凌晨一点多，半梦道人在暖妹的直播间里找阿绿。后面阿绿喊的「刀哥」，也是他。听他的口气，阿绿这个月等级要是超过黄金，就该给他发五十块钱。',
        '01:24:51',
        '01:24:59',
        '01:25:28',
        '01:25:40',
        '01:25:46',
        '截图有了。唯独还差阿绿点个头。阿绿刚说完「我没接呀」，四秒后，又来一份。小火龙只把「阿绿」换成了「绿皇」，连末尾那句叮嘱都没省。',
        '01:25:50',
        '要问阿绿什么时候答应过，半梦有个说法。',
        '01:26:07',
        '01:26:08',
        '01:26:16',
        '敢情得等阿绿睡着了，这份约才算数。'
      ].join('\n'), '+半梦截图'],
      ['一点二十九分 · 暖妹席上', '这顿饭谁请的', [
        '阿绿在直播间抽东西，自己也有点不敢信。',
        '01:29:07',
        '01:29:30',
        '01:29:46',
        '阿绿一开口，惦记的还是那桩没答应过的事。',
        '01:30:03',
        '01:30:12',
        '我刚想问一句，超过黄金跟夜宵有什么关系？桌上已经开席了。',
        '01:30:14',
        '01:30:16',
        '01:30:19',
        '01:30:46',
        '01:31:23',
        '半梦先谢，小火龙跟上，CS 哥把半梦那句话原样抄了一遍。五秒，三声谢。阿绿，你再多问两句，怕是还要添双筷子。'
      ].join('\n'), '+五秒谢饭'],
      ['一点三十一分 · 暖妹席上', '你先发', [
        '这回阿绿自己开条件了。要请两份猪脚饭，吃饭的两位也得各玩两手。阿绿喊的是「刀哥和火龙哥」。我倒想看看，谁应得最快。',
        '01:31:29',
        '01:31:56',
        '01:32:02',
        '这两位，只要有一位把「你」换成「我」，事情就好办了。',
        '01:32:37',
        '十二秒后，半梦交了第一手。',
        '01:32:49',
        '01:32:58',
        '01:33:01',
        '「赖了」，「睡觉了」。中间隔了十二秒，半梦这两手，我还真学不来。'
      ].join('\n'), '+两声你先发'],
      ['一点三十四分 · 暖妹席上', '说要睡的人搬出了师父', [
        '阿绿追来问了。',
        '01:34:24',
        '刚刚说要睡的人，居然还在。半梦这回交代得格外清楚，连师承都有。',
        '01:34:54',
        '01:35:25',
        '01:35:30',
        '01:35:36',
        '五秒工夫，阿绿就改找师父了。偏偏这时，小火龙也想起一笔账。',
        '01:35:39',
        '01:35:44',
        '01:35:45',
        '观微替阿绿翻到下一页。罡哥倒是找着了。找他的人又是半梦。'
      ].join('\n'), '+找师父退钱'],
      ['十二月十五日 · 暖妹席上', '当着师父，重说一遍', [
        '隔了四十三天，半梦又在暖妹这儿提起猪脚饭。这回，看看他点了谁的名。',
        '18:31:47','18:31:56',
        '十秒钟，阿绿把话抄了一份。上回说「我截图了」的那位，今天有帮手了。',
        '18:32:06',
        '半梦要跟罡哥比手气，一人抽十回。',
        '18:34:12','18:34:15',
        '这份约，师父怎么接？',
        '18:35:20',
        '让徒弟先出。徒弟呢？',
        '18:35:57',
        '那晚他可说得清清楚楚，赖账这门手艺师从罡哥。如今到了师父跟前，一个字也不认。',
        '18:36:49','18:37:00',
        '一个不可能赖，一个还能赖你？我刚要请阿绿把上回的截图翻出来，师父又送给徒弟三个字。',
        '18:38:45',
        '还是师父高一筹。徒弟只会「你先发」，到他这儿，连先动手的也是你。'
      ].join('\n'), '+师父跟前'],
      ['尾声 · 傍晚六点三十九分 · 暖妹席上', '这回该谁道谢', [
        '四十三天前，半梦抢着头一个谢阿绿。今天听听谁该谢谁。我从两位说到「点完」那儿抄起。',
        '18:39:30','18:39:34','18:39:35',
        '不到一分钟，半梦来讨功劳。',
        '18:40:14','18:40:28',
        '我还没弄明白出了什么，罡哥已经在问这笔账。',
        '18:40:44','18:40:55','18:41:01',
        '师父，您这句「谢谢」后头，怎么还跟着个「对吧」？',
        '18:41:50','18:42:21','18:42:42',
        '照两人的算法，一个出了鱼翅，一个出了手。徒弟要记首功，师父得收手工费。这桌上还剩哪样没算？',
        '18:45:09',
        '阿绿，劳驾把刚才那张翻出来。两位兄弟，开头说好的猪脚饭呢？'
      ].join('\n'), '+师徒谢谁']
    ]],
    ['shift', '温华，你到底几点下班？', 'portrait-142202974', '凌晨两点，温华总算等来了接班的水友。刚说自己要下班，过了半个钟头，他还在文文的直播间里，跟苏州哥聊高中那点事。等到晚上八点，他又来报了个好消息。', [
      ['十二月十六日 · 文文席上', '先签到，再上班', [
        '头一回听温华说「上班」，我还当他要关了直播去忙。仔细一看，他正往里走。',
        '00:51:28',
        '01:06:46',
        '温华就是大伙儿喊的徐哥。他管来看文文直播叫上班。可要是一直看到天亮，白天那份差事怎么办？',
        '03:07:36',
        '03:07:54',
        '凌晨三点零七分。徐哥，这个「明天」，离你还有几个钟头？'
      ].join('\n'), '+温华签到'],
      ['十八日 · 过了零点', '谁来接这一班', [
        '十八日刚过零点，文文这儿多了位同事。帅宝一个人来报到，还带了一队小帮手。',
        '00:00:38',
        '八个字，九个机器人。温华来得晚些，只带了一个井号。',
        '00:24:40',
        '快两点了，听听今晚有何收获。',
        '01:59:26',
        '01:59:32',
        '又过了将近十二分钟，总算等到一位能替手的水友。',
        '02:11:23',
        '02:11:46',
        '空间哥接没接，我没瞧见。快七分钟过去，倒是要下班的那位报了个位置。',
        '02:18:42'
      ].join('\n'), '+谁来接班'],
      ['同日 · 凌晨两点半', '周六要上什么', [
        '一转眼，帅宝发现大伙儿聊到读书那会儿了。',
        '02:34:11',
        '02:35:06',
        '我猜他想写「上半天自习」。可偏偏把「半」打成了「班」。读到「周六还得上班」，我都替他累了。',
        '苏州哥说话，本来喊的是别人。温华只看中了末尾两个字。',
        '02:35:34',
        '02:36:22',
        '02:36:38',
        '02:36:42',
        '温华也想起一件不用坐在教室里的事。',
        '02:39:57',
        '02:42:45',
        '徐哥，打热水那趟，算课间十分钟？'
      ].join('\n'), '+周六自习'],
      ['十八日晚至十九日凌晨', '提早下班的好处', [
        '从温华提出交接，到他说自己只读书，中间过了三十分钟五十九秒。当天晚上八点，倒有个好消息。',
        '20:01:07',
        '这回我看懂了。白天那份工少干一会儿，晚上这堂课就能早来一会儿。',
        '20:15:37',
        '20:16:26',
        '两个新词我还没认全。倒是凌晨那句「学无止境」，到了晚上多学了一个「啊」。过了零点，他又跟文文打了声招呼。',
        '00:37:36',
        '00:37:49',
        '好，十三秒。连加班也有签到。'
      ].join('\n'), '+温华学无止境'],
      ['二十日晚至廿一日凌晨', '这三声算几天', [
        '跟着他上了几天班，我倒忘了问。温华在文文这儿上班，究竟忙些什么？二十日晚上，他说了句大实话。',
        '19:27:23',
        '那我替文文数数。他自己一个人，能添几声热闹？',
        '23:42:58',
        '还没过零点，算二十日的。下一声，算廿一日的。',
        '00:05:08',
        '行了徐哥，两天都替你记上了。',
        '00:12:02',
        '二十九分零四秒，签了三回，日历才翻了一页。',
        '徐哥，这一回我给你记哪儿？',
        '哦，差点把你的加班忘了。'
      ].join('\n'), '+三声签到']
    ]],
    ['tiles', '烟皇，都说晚安了，怎么还缺三个人？', 'portrait-5941343', '烟皇和苏少在大鹅的直播间里教人打麻将。一张红中，两位先生教出两种打法。真轮到烟皇自己上桌，却有件更难的事。都说过晚安了，怎么把另外三位请来？', [
      ['十月十一日 · 大鹅席上', '那是谁的号', [
        '凌晨两点半，苏少跟烟皇聊起大鹅的麻将水平。苏少不大看好。烟皇偏要替她说句话。',
        '02:32:39',
        '02:33:03',
        '「国士无双」是麻将里极难凑成的一手大牌。苏少一听，先吓了一跳，随即想到个解释。',
        '02:33:13',
        '02:33:51',
        '烟皇，劳驾您说说，大鹅用的到底是谁的号？',
        '02:34:13',
        '连输给她的是谁，也一并招了。再听听刚才嫌人家不会打的那位。',
        '02:35:14'
      ].join('\n'), '+大鹅的牌'],
      ['十一月十二日 · 零点过后', '这一张听谁的', [
        '一个月后，大鹅的直播间又摆开了牌桌。两位先生一块儿来教。旁的牌先不管，你只盯住那张写着「中」字的红中。',
        '00:19:03',
        '00:19:11',
        '00:19:19',
        '苏少让留，烟皇让打。大鹅面前这张红中，倒得先学会分身。',
        '过了一分多钟，烟皇说到「字」，红中正是字牌。',
        '00:20:38',
        '00:20:41',
        '00:20:54',
        '苏少算的是还剩几张。烟皇问的却是，前头那位要是换个打法，这张牌还轮得到大鹅摸吗？',
        '00:20:56',
        '00:21:02',
        '我把红中扣在桌上。劳驾二位，等你们商量妥了，再喊我翻。'
      ].join('\n'), '+两位先生一张中'],
      ['十八日晚至十九日凌晨 · 大鹅席上', '道完晚安再数人', [
        '六天后，烟皇要歇了。头一遍说要睡觉，第二遍连晚安也补齐了。',
        '22:34:51','22:36:32',
        '六分二十一秒后。',
        '22:42:53',
        '「1Q3」，一缺三。想打四人麻将，眼下有一位，刚说要睡。',
        '22:43:36','22:44:40',
        '先记住《星露谷》这个种田的游戏。一个人也能玩。至于眼下这桌麻将，人凑齐了吗？',
        '22:55:41',
        '两声招呼隔了十二分四十八秒。那个「Q」换成了「缺」，两旁的数字纹丝没动。',
        '23:08:19',
        '又等了三个多钟头，大鹅这儿还真有个惦记麻将的。上个月想胡把大的那位，苏少。',
        '02:17:19',
        '他俩打没打成一桌，我没瞧见。只知道问有没有人的，问了三遍。说到「国士无双」的，挑了个凌晨两点。'
      ].join('\n'), '+烟皇道晚安'],
      ['十九日晚 · 大鹅席上', '睡觉和打牌耽误吗', [
        '十九日晚上，烟皇劝大鹅歇一歇。连看短剧，他都替她挑了个省力的姿势。',
        '20:40:21',
        '20:41:19',
        '20:41:29',
        '说到这里，我才想起昨晚那位道过晚安又来找人打牌的。烟皇，您自己呢？',
        '20:43:19',
        '20:44:15',
        '20:44:19',
        '怪我多事。昨晚我光顾着数桌边有几把椅子，忘了问他，椅背能不能放平。'
      ].join('\n'), '+椅背放平'],
      ['廿二日晚至廿三日凌晨', '这桌一人分几个', [
        '二十二日晚上，烟皇回到大鹅这儿，照例问了一声。',
        '19:45:04',
        '这晚牌局开没开，我没问着。过了零点，倒听见他报了个数。',
        '00:05:50',
        '看来是轮到种田了。烟皇要是想歇会儿，不如去河边坐坐？',
        '00:06:36',
        '再等半个多钟头。',
        '00:42:20',
        '这回倒好。牌桌上缺的那三个人，我都替他想好来干什么了。',
        '一人一把水壶，连烟皇在内，正好一人五十个。'
      ].join('\n'), '+两百个草莓']
    ]],
    ['chalk', '苏少只点了三个人，黑板上怎么多了一位？', 'portrait-51542735', '苏少请小宁在活动厅的黑板上画张三人合影。中午忙着添人，晚上忙着教人用湿纸巾擦画。三天后，苏少又来找小宁，打听黑板擦了没。', [
      ['八月廿五日 · 小宁席上', '出题人先猜了一遍', [
        '中午十二点半，苏少在主播小宁的直播间里瞧上了一块板。',
        '12:32:57',
        '12:33:24',
        '12:34:12',
        '苏少说的「she」，指的是小宁、涂涂和李李三位主播。',
        '12:38:47',
        '我倒想请苏少先来认认，涂涂是哪一位？',
        '12:39:39',
        '12:39:52',
        '婷婷？苏少，您刚才报的三个名字里，可没这位呀。'
      ].join('\n'), '+苏少点画'],
      ['中午到一点多 · 小宁席上', '一把梳子能换个人', [
        '画到小宁自己了。苏少觉得有个地方得细一点。连说三遍，第三遍，把不该细的那处也交代清楚了。',
        '12:49:05','12:58:18','12:59:13','13:00:16',
        '轮到脑袋，又得给他腾一大片地方。',
        '13:01:18','13:01:34','13:01:42','13:05:26',
        '这三个问号，倒像是我想画的。苏少，后脑勺上都顶着个足球了，再添点什么？',
        '13:09:40',
        '这办法好。画一张脸，添一把梳子，认得出两个人。可惜才过四十四秒，苏少又跟涂涂的脸型较上劲了。',
        '13:10:24','13:16:01',
        '要瓜子脸。还缺什么？',
        '13:21:05','13:22:50',
        '小宁，刚才那三个问号，借我用一下。'
      ].join('\n'), '+梳子插哪'],
      ['一点半 · 活动厅添了个人', '给他一根胡萝卜', [
        '说好只画三个，苏少又想把鹏导添在小宁身旁。黑板上还剩多少地方？',
        '13:31:01',
        '13:31:38',
        '都这么小一只了，还得腾出地方搁两样东西。',
        '13:36:21',
        '13:38:19',
        '五分钟后，他去李李的直播间请人看画。',
        '13:43:14',
        '等会儿。小宁画的李李，怎么到了李李那儿就叫自画像了？'
      ].join('\n'), '+小小只鹏导'],
      ['当晚 · 四处看画', '黑板背后，请猜', [
        '晚上七点半，苏少到电饭宝这儿，请宝姐猜一猜那位临时添上去的小人。',
        '19:31:40','19:32:20','19:32:47',
        '宝姐猜了谁，原笺里没写。转眼，猜画的人也领到一份差事。',
        '19:34:34','19:37:07','19:40:39',
        '苏少，梳子已经有人用了。先别急着下单啊。',
        '19:41:26','19:45:54',
        '好，这下连甜筒都得画，涂涂本人也接到了看画的请帖。',
        '过了八分多钟，苏少来到暖妹这儿。小宁这幅画，我能认出梳子，认得出胡萝卜。底下这句「画工如何」，问的还是不是同一幅，可就难说了。',
        '19:54:30','19:55:01','19:55:18','19:55:22',
        '五十二秒，画工变画饼。倒是阿绿提起的这张脸，轮廓很熟。',
        '19:59:13','19:59:40',
        '我正想举手猜涂涂，出题的那位已经在教人怎么把画擦了。',
        '20:00:48','20:04:56','20:08:04',
        '懂了，画个小宁，插把梳子就能变涂涂。再给涂涂一张湿纸巾，能变回半个小宁。'
      ].join('\n'), '+黑板猜人'],
      ['当晚至三日后 · 又见小宁', '擦黑板，留一个', [
        '晚上八点四十一分，苏少回到小宁这儿报喜。',
        '20:41:29','20:41:52',
        '又过了九分多钟，他替这幅画算了一卦。',
        '20:50:54',
        '两天后，湿纸巾果然送到了小宁这儿。送了两遍，都在公屏上。',
        '22:54:09','22:54:43',
        '八月二十八日中午，又来验收。',
        '13:46:37','13:47:05','13:47:10',
        '听口气，人人都夸。那就都留下吧？',
        '13:47:49','13:48:27',
        '谁动的板擦，光听苏少猜可作不得准。倒有件事，他自己认了。',
        '13:49:50',
        '我把开头三个名字又念了一遍。小宁、涂涂、李李。',
        '如今苏少想留下的，偏偏是点名时没点到的那一个。'
      ].join('\n'), '+单留一位']
    ]],
    ['bun', '牛汁哥，你到底是老三的什么粉？', 'portrait-132461678', '一哥看老三吃饭，牛汁哥跟着老三出征。到了二十七日下午，有人出主意，让老三站起来打 PK。苏州哥刚说老三要哭，牛汁哥就来追问，这馊主意谁出的？', [
      ['九月廿五至廿六日 · 迪士尼席上', '一哥看吃饭，他来当兵', [
        '主播迪士尼，大伙儿有时喊她迪姐，有时叫她老三。九月二十五日晚上，牛汁哥来找老三，先碰见了老熟人。',
        '21:45:23',
        '21:45:39',
        '21:45:45',
        '21:46:06',
        '这句「真香」，先替一哥记着。',
        '第二天傍晚，牛汁哥催老三带队去别的直播间串门。瞧他这阵仗。',
        '19:27:36',
        '19:29:16',
        '约莫九分钟后，一哥也入了伍。',
        '19:38:15',
        '19:38:21'
      ].join('\n'), '+一哥先说香'],
      ['廿七日 · 凌晨三点', '十三声战斗，一面白旗', [
        '夜里，老三在跟别的主播打 PK，比一比两边谁家水友更给力。帅宝替她点兵，把直播间里各个等级的贵宾都报了一遍。二十一秒后，牛汁哥也点了一遍。',
        '03:43:10',
        '03:43:31',
        '两份名册，字字不差。念了两遍，兵力还是八十八。我还在拨算盘，牛汁哥一口气喊了十三声。',
        '03:46:08',
        '第二十六秒。',
        '03:46:34',
        '第三十二秒。',
        '03:46:40',
        '再给他三十二秒，军情就送到了。',
        '03:47:12',
        '不知换了几场。到了四点一刻以后，举过白旗的这位还在，这次轮到他和阿绿报喜了。',
        '04:16:47',
        '04:16:52'
      ].join('\n'), '+牛汁哥白旗'],
      ['同日下午 · 迪士尼席上', '谁让老三站起来的', [
        '到了下午，牛汁哥又来给老三出主意了。这回连怎么站都有讲究。',
        '14:04:13',
        '14:05:22',
        '14:06:35',
        '又过了一分多钟，苏州哥看着不妙。',
        '14:07:50',
        '14:07:51',
        '牛汁哥，我这儿倒有个线索。能把你三分三十八秒前那行字，再念一遍吗？'
      ].join('\n'), '+站起来打'],
      ['廿八日 · 大舅哥和老三两处', '一哥给谁打的分', [
        '傍晚，牛汁哥在国民大舅哥的直播间里，忽然说了一句我听过的话。',
        '18:57:04',
        '三天前，一哥也这么说。到了晚上七点多，牛汁哥想听听大伙儿怎么评歌。',
        '19:54:55',
        '19:57:12',
        '杰哥这句还带着问号。十二秒后，牛汁哥已经到了老三那边，交上了自己的答卷。',
        '19:57:24',
        '一哥也在。我倒想听听他怎么评。',
        '19:57:53',
        '唱得怎么样还没听明白，听歌的人先得了个好评。'
      ].join('\n'), '+一哥评歌'],
      ['三十日 · 迪士尼席上', '馒头一上桌', [
        '两天后，歌粉又来啦。听听这位歌粉关心的是嗓子，还是肚子。',
        '18:47:58',
        '一哥点着他的名，考他听懂了没有。只给了七秒钟，就把答案说了。',
        '18:49:07',
        '18:49:14',
        '牛汁哥，你自己说，你到底是老三的什么粉？',
        '18:49:28',
        '18:49:40',
        '18:49:45',
        '五天前的那句「真香」，一哥这回分了两口才说完。'
      ].join('\n'), '+老三的馒头']
    ]],
    ['robot', '隐灾，谁教机器人吃烤肉的？', 'portrait-1988007', '充电宝说，小冉这儿看的人不少，就是没人说话。过了几天，有个自称「机器人」的水友来帮忙了。按他自己写的通知，公屏上安静两分钟，他就出来说一句。可一聊到吃烤肉，四十三秒里他就发了四条。', [
      ['十一月初二至初三 · 小冉和毛毛两处', '一百多个人，少个开口的', [
        '11月2日晚上，水友充电宝在小冉的直播间里数人头。他说的「宾」，指的是直播间里的贵宾。',
        '20:12:48',
        '20:13:01',
        '20:13:06',
        '这活儿谁肯干呢？隔天下午，我在主播毛毛那儿瞧见一个人，既会看天，又肯开口。',
        '13:21:52',
        '六分五十八秒后，隐灾自己报了个来历。',
        '13:28:50',
        '毛毛，劳驾。你这位会看星星的，能借给小冉用一晚吗？'
      ].join('\n'), '+少个开口的'],
      ['十一月初八 · 晚七点', '说好只发一条', [
        '五天后，小冉这儿果然贴出一张告示。瞧瞧署名。',
        '19:09:14',
        '四十三秒后，充电宝也开了口。他打听起小冉的行程，连她明天打算怎么请假都猜了一遍。',
        '19:09:57',
        '19:10:17',
        '19:11:26',
        '19:11:30',
        '好，已经有人接着聊了。照刚才的规矩，机器人得安安静静再等两分钟。',
        '19:11:49',
        '十九秒。两分钟能等，明天见不见得着小冉，这句他倒等不及问了。'
      ].join('\n'), '+两分钟通知'],
      ['同晚 · 七点五十分前后', '照着自己写的找一遍', [
        '过了半个多钟头，充电宝提醒小冉，直播间里有份叫「水母」的活动礼包可以领。',
        '19:47:32',
        '19:49:59',
        '隐灾连点哪儿、再点哪儿，都写得清清楚楚。',
        '19:50:43',
        '19:51:12',
        '我正要照着找，写路条的那位先回来了。',
        '19:51:34',
        '19:51:39',
        '19:51:55',
        '充电宝那台电脑上有。至于隐灾，看来还得再请个机器人，领着他自己走一遍。'
      ].join('\n'), '+水母路条'],
      ['同晚 · 九点差九分', '这条得看菜单', [
        '说起吃的，隐灾可比刚才有把握多了。',
        '20:51:21',
        '20:51:24',
        '三十二秒后，菜名改了。',
        '20:51:56',
        '八秒后，他又拐回烤肉那边叮嘱了一遍。',
        '20:52:04',
        '等到九点，那条通知又来了。',
        '21:00:48',
        '我把两张通知叠起来一看，头一张写「两分钟」，第二张写「2分钟」。隐灾，您这机器人连通知都是手打的？',
        '21:04:38',
        '21:04:51',
        '劳驾，这一盆，您还没说加不加醋呢。'
      ].join('\n'), '+烤肉加醋'],
      ['十二月廿五日 · 刚过零点', '想听谁说话', [
        '一个多月后，还是小冉的直播间。刚过零点，隐灾在公屏上找爱宝。开头叫「爱了哥」，一会儿又叫「爱哥」，喊的都是他。',
        '00:00:14',
        '00:00:19',
        '00:00:34',
        '爱宝说起了支持小冉的事。',
        '00:01:20',
        '隐灾这才说清想请他进群的缘故。',
        '00:02:02',
        '00:02:25',
        '二十三秒，爱宝回了五个「哈」。隐灾那条「两分钟」的通知，又能在兜里多揣一会儿了。'
      ].join('\n'), '+爱哥聊聊天']
    ]],
    ['tv', '泰妍，听个动静也得看彩电？', 'portrait-16950700', '泰妍说，看直播嘛，挂着听个动静就行。二十一分钟后，他在小晴这儿问起了开播的钟点。小时候看电视得卡着点，这一回，他怕错过一台画在人脸上的彩电。', [
      ['十二月廿三日 · 小晴和小卡比两处', '这台电视姓什么', [
        '十二月二十三日，凌晨两点多。小晴这儿正玩画脸的游戏。爱宝先向一件家用电器问好，过了一会儿，还替它取了个牌子。',
        '02:21:51','02:26:30',
        '小晴也叫小方。这台「小方牌」，爱宝横看竖看，总觉得少了点什么。',
        '02:33:34','02:38:57','02:39:04',
        '要求提完，快到三点，爱宝又去找小卡比。大伙儿也管她叫卡神。',
        '02:59:40','03:02:37','03:03:07',
        '卡神那边还得给电视机挤地方。二十多分钟后，小晴这边，泰妍也在看。我本想问问他，画面清不清楚？',
        '03:23:33','03:24:16',
        '算了。这位可能看得太清楚了。'
      ].join('\n'), '+小方牌电视'],
      ['同夜 · 三点四十一分前后', '光听能听出什么', [
        '泰妍聊起了自己平时怎么看直播。听他说，倒是一点也不挑画面。',
        '03:40:09',
        '03:41:44',
        '我试着闭上眼听了一会儿。十二分钟后，他在说帐篷。',
        '03:53:42',
        '好，我听明白了。画的是个眼罩。',
        '03:54:25',
        '怎么一睁眼就到了埃及？泰妍还嫌不够，连天亮那一场都给排好了。',
        '03:57:13'
      ].join('\n'), '+帐篷壁画'],
      ['同夜 · 凌晨四点', '闹钟该定几点', [
        '快四点，爱宝终于跟泰妍打上了招呼。爱宝管泰妍叫泰宝。',
        '03:58:00', '03:58:11',
        '03:58:35',
        '认不认识那位骰子精，先放一放。这回谁也不肯少还一声。',
        '03:59:03', '03:59:09',
        '这一来一回，倒叫爱宝想起正事来了。他说，跟小卡比都商量妥了。',
        '03:59:27',
        '03:59:37',
        '04:00:10',
        '靶子和电视机，泰妍选哪一个？',
        '04:00:19',
        '04:00:35',
        '这下可得问清几点开播了。',
        '04:02:43',
        '04:02:45',
        '04:02:48',
        '五秒前刚喊着要看电视的人，怎么连微波炉都行？我看还得请那位只听动静的来挑。',
        '04:03:41'
      ].join('\n'), '+两人打招呼', '+泰妍定闹钟'],
      ['同夜 · 四点零五分', '鼻尖上再添一笔', [
        '两分钟不到，爱宝又换了样东西。这回连怎么画都想好了。',
        '04:05:27',
        '泰妍替画画的人担心起来。',
        '04:06:05',
        '04:06:23',
        '要来找可得当心。这台「小方牌」又添了个本事。',
        '04:06:46',
        '04:06:50',
        '那谁画谁呢？泰妍想了个人人有份的办法。',
        '04:11:32',
        '04:13:22',
        '泰妍看看时候，来催大伙儿休息。八秒后，有人也心疼起他来了。',
        '04:14:33', '04:14:41',
        '这一句是给泰宝的。底下两句是给等节目的诸位的。',
        '04:16:27','04:23:25',
        '催大伙儿早点儿睡的是泰宝。催电视动一动的是爱宝。'
      ].join('\n'), '+鼻尖苹果', '+催人休息'],
      ['廿三日夜至廿四日凌晨', '等了二十一个钟头', [
        '当天晚上，离开场还有多久？爱宝从八点多就惦记上了。',
        '20:40:40',
        '到了十点五十五分，催完小卡比，又回到小晴这儿招呼人。',
        '22:55:15','22:55:41','22:57:10','23:00:21',
        '十一分钟后，爱宝换了个节目。红中，就是麻将牌上那个红色的「中」字。',
        '23:11:24','23:33:40',
        '一过零点，连睡着了该看什么都安排上了。',
        '00:13:13','00:49:21','00:51:06',
        '二十四日凌晨一点多，泰妍来找他点的节目了。从问该定几点的闹钟算起，已经过去二十一个钟头零四分十七秒。',
        '01:07:02','01:07:17',
        '从那句「说好的彩色电视机呢」算起，一分零一秒，泰妍自己亮了张牌。',
        '01:08:00','01:08:03','01:09:01',
        '泰妍，您说要液晶彩电，爱宝说要有个方框。现在方框有了，颜色也有了。就是这台电视，翻来覆去只播一个字。'
      ].join('\n'), '+彩电等来红中', '+红中之前']
    ]],
    ['crown', '苏少，冠军怎么跑到你头上了？', 'portrait-51542735', '红队拿了冠军，苏少逢人就讲其中一项赢下的百分之一秒。连跑三个直播间，讲一趟，多一点细节。CS 哥把他最后那句话抄走了两个字。我却想请诸位看看，苏少自己悄悄换掉的那一个字。', [
      ['十二月廿四日 · 暖妹席上', '赛场还没找着', [
        '离决赛还有两天，暖妹的直播间里先忙着看路。苏少看脚底，阿绿看路边。',
        '14:31:36', '14:31:38',
        '14:32:05',
        '商量了半天，苏少带来一句话。',
        '14:33:41',
        '14:34:05',
        '14:34:15',
        '二十四秒后，CS 哥来报新计划。',
        '14:34:39',
        '场地还没着落，头名倒先定下了。我只好在记分簿上空出两行，等他写在哪儿比、比什么。',
        '14:38:03',
        '14:38:26',
        '幸好没照这两位的主意办。二十二公里还带个零头，怕是等到周日也游不完。'
      ].join('\n'), '+先找赛场'],
      ['十二月廿六日 · 傍晚到夜里', '苏少的草稿纸', [
        '二十六日傍晚，比赛要开始了。暖妹这边，阿绿替她验了验手气。',
        '18:50:36', '18:51:01',
        '18:57:24', '18:57:28',
        '到了瑶瑶的直播间，苏少的草稿纸也铺开了。',
        '19:31:45', '19:31:54', '19:32:40',
        '三十乘七，算出的是个整数。九点多，他在记分簿上添了两个数。这回得盯紧小数点后头。',
        '21:22:02',
        '12.89 秒和 12.90 秒。拿笔在末尾轻轻点一下的工夫都嫌长。苏少夸这百分之一秒，用了两个字。',
        '先别圈「有运」。还有两个，夹在数字中间。'
      ].join('\n'), '+力压几秒'],
      ['十一点过后 · 瑶瑶席上', '附加分', [
        '十一点零八分，苏少报了喜。',
        '23:08:58',
        '23:10:06',
        '阿绿在大舅哥那儿一口气捧来十一座奖杯。',
        '23:17:52',
        '再回到瑶瑶这边，苏少还在说场上的事。请诸位留心这两行的落款。',
        '23:20:44',
        '23:22:59',
        '前一张是「千年黑丝猴族Ooso」，后一张是「千年黑丝猴冠Ooso」。',
        '只差两分十五秒，「族」字就让了座。苏少说红队把附加分拿满了。我看还有一分，奖在他自己头上了。'
      ].join('\n'), '+一字加冠'],
      ['当晚十一点半以后 · 三处报喜', '最后添了个零', [
        '这时候，暖妹这儿也有位管封赏的。先听听 CS 哥怎么叫。',
        '23:44:19',
        '23:48:29',
        '瑶瑶那儿，苏少给「猴」添了个「冠」。暖妹这边，CS 哥把「猴爷」喊成了「冠军侯」。两处的字倒凑到一块儿了。',
        '十一点五十分，苏少带着那百分之一秒到了小马这儿。',
        '23:50:17',
        '再到瑶瑶这儿，添了项目和分数。',
        '23:53:58', '23:54:26',
        '末了回到暖妹这里，他把那一项说全了，连 12.9 后面也添上了一个零。',
        '23:56:40',
        '从第一回报出这两个数起，已经过去两小时三十四分三十八秒。CS 哥只挑了两个字，十五秒后交了卷。',
        '23:56:55',
        '苏少，这两字挨得这么紧，中间还放得下那百分之一秒吗？'
      ].join('\n'), '+添上一个零']
    ]],
    ['sunset', '杰哥，这张合影拍给谁？', 'portrait-989610', '杰哥跟英梓抱怨，一发弹幕就叫人截图，害他有些话都说不了。可一到合影，他一个人就能比出四十四个剪刀手。有一张，他还约好了十年后再看。', [
      ['十月十三日 · 英梓席上', '劳驾，再来一张', [
        '翻杰哥的相册，先得认得他的手。',
        '22:44:39',
        '22:46:37',
        '八只手，没一张脸。好在隔了二十四秒，杰哥给这排手配上了字。',
        '22:47:01',
        '一条里头有九声「合影」。怕英梓没看见似的，他又挤进镜头三回。',
        '22:47:18',
        '22:48:25',
        '22:48:39',
        '我数了数。前头八只，后头四排，一排九只。四十四只手，该有一张拍得周正了吧？',
        '22:51:14',
        '行。英子，先别动。等他把手收一收。'
      ].join('\n'), '+合影九遍'],
      ['十月到十一月 · 谁在拍谁', '杰哥有两套规矩', [
        '十月二十五日傍晚，英梓这儿又听见那句「好好看」。这回杰哥没伸手。',
        '18:08:12',
        '18:08:28',
        '这句天气预报，劳烦诸位替我记一记。过两个月还用得上。',
        '到了十一月，有人把杰哥也拍进去了。拍的是他说的话。',
        '19:32:04',
        '我把截图的手缩了回来。二十三日傍晚，杰哥在英梓这儿又催起人来。',
        '18:35:15',
        '18:35:45',
        '18:36:19',
        '18:36:28',
        '头一回挂彩也要拍？三天后，英梓这里又多了一条规矩。',
        '00:40:44',
        '英子，你看他那句「我们」。轮到截你的图，他又站到我们这边来了。'
      ].join('\n'), '+晚霞在前'],
      ['十二月廿日至廿一日 · 山上与夜里', '镜头转过去，给谁看', [
        '这天下午，杰哥出了一道题。',
        '17:08:54',
        '七分多钟过去，他忽然喊停。',
        '17:16:08',
        '17:16:19',
        '我还当那一排剪刀手又要来了。等了一分半钟，等来这么一段话。',
        '17:17:48',
        '17:20:50',
        '平日里恨不得一条弹幕写九遍，这天倒劝英梓，别什么弹幕都放在心上。',
        '过了一刻钟多一点，他又有两条非得让她看见。',
        '17:36:39',
        '17:37:13',
        '催人回去，自己呢？',
        '17:50:01',
        '过了零点，杰哥又把下午那个镜头翻了出来。',
        '01:02:33',
        '01:04:33',
        '01:05:13',
        '我一直以为，叫人把镜头转过去，是屏幕这头的人想看风景。'
      ].join('\n'), '+把镜头转过来'],
      ['廿一日到廿四日 · 从理理到大鹅', '窗外还是那句话', [
        '英梓这边刚过一点，杰哥把那句话说完了。三个多钟头后，到理理的直播间去，听听泰妍在劝什么。',
        '04:22:46',
        '04:36:58',
        '说好今日的鱼翅就花到这儿。泰妍翻了翻口袋，还有一件东西可以送。',
        '04:37:36',
        '是杰哥那段被阳光刺得睁不开眼睛的话。少了几个空格，一个字没落。',
        '十二分五十秒后，这句话又到了豆豆这儿。这回他还盼着有人念。',
        '04:50:26','04:50:56','04:51:06',
        '杰哥从傍晚说到凌晨的两段话，泰妍用四十秒就给接上了。再往下，添了一段自己的。',
        '04:52:12',
        '到了午后，换了个落款，到圆圆这儿再送一回。',
        '13:33:20','13:43:58','13:44:30',
        '豆豆这儿，先看风景，后愁风评。圆圆这儿，先愁风评，再看风景。两样都带个风字，怎么就后一个次序，读着心里舒坦些？',
        '二十四日午后，苏州哥在大鹅这儿开了扇窗。',
        '13:13:00',
        '请听窗外。',
        '13:13:36',
        '13:13:44',
        '13:13:53',
        '十七秒，三个人。到温华这里，下半句换了个说法。',
        '13:15:20',
        '13:15:28',
        '罡哥，您刚才跟着苏少念的那句，劳驾再念一遍。到底叫人家看看谁？'
      ].join('\n'), '+窗外的风景'],
      ['十二月二十五日 · 日落前', '嫌人挡着的那位', [
        '离杰哥让英梓停下来看风景，过了五天。这回，屏幕这头的人倒真有意见了。',
        '17:53:48',
        '17:53:49',
        '17:54:10',
        '好，请您专心看太阳。',
        '17:56:40',
        '17:58:04',
        '连歌也挑好了。杰哥，这一回，您是要一个人看，还是……',
        '17:59:33',
        '认认这是谁的手。',
        '17:59:44',
        '17:59:59',
        '刚才嫌人家挡着太阳，如今倒往人家镜头里挤。还赶在六点前的最后一秒，补了一张。'
      ].join('\n'), '+重拍一次'],
      ['同日 · 六点以后', '照片背后，写给谁', [
        '要在照片背面题字，杰哥先给大伙儿立了条规矩。',
        '18:01:25',
        '四十秒后，他自己先写。',
        '18:02:05',
        'i播，念作「爱播」。英梓的水友管自己叫英援团。',
        '18:02:16',
        '18:02:58',
        '重写这遍，「这么多次」改成了「两次」，「我们大家」也有了名字。末尾那句「未来越来越好吧？」倒是一字没动。',
        '18:04:39',
        '这句话得搁上十年再看。底下两句却来得很急。才过二十一秒，杰哥就换了个口气。',
        '18:05:00',
        '18:05:09',
        '18:05:45',
        '英梓那边到底哭没哭，光看他这几句，我可不敢替她认。倒是眼前这片天色，该叫什么？杰哥也斟酌了三遍。',
        '18:07:19',
        '18:07:27',
        '18:07:42',
        '过了十来分钟，十月那句天气预报又来了。',
        '18:24:20',
        '隔了整整两个月，连「明天」和「晚霞」都换了个位置。',
        '我想把这两句并排写在照片背面，给十年后的英梓看。翻到当晚八点，我又给杰哥腾出一行。',
        '五天前催她回去加衣服的人，来查了。',
        '20:04:02'
      ].join('\n'), '+照片的背面']
    ]],
    ['keys', 'CS 哥，换个键盘要教多久？', 64, '暖妹要换键盘。阿绿和 CS 哥同一秒说，这还用教？讲得也确实快，头一遍，六个字就讲完了。', [
      ['八月廿二 · 暖妹席上', '这两位证人说得太齐了', [
        '暖妹半夜玩游戏，提起键盘。凌晨三点三十八分五十六秒，直播间里蹦出两个问号。',
        '03:38:56',
        '03:39:04','03:39:09',
        'CS 哥替她备了一串理由。诸位听到最后，看看连谁都得来领个罪。',
        '03:39:19',
        '03:39:20','03:39:23',
        '拖鞋，委屈你了。',
        '那天晚上，说到键盘最上头那排按键，两位又来作证。',
        '22:04:14','22:04:18',
        '一个小写，一个大写。还好，起码能看出是两个人写的。'
      ].join('\n'), '+键盘先背锅'],
      ['十月十四 · 晚八点', '六个字的课', [
        '隔了快两个月，暖妹要换键盘了。八点十二分五十秒，两位先生一齐推辞。',
        '20:12:50',
        '五秒钟后，CS 哥下课了。',
        '20:12:55',
        '20:12:56','20:13:00',
        '阿绿一面问教什么，一面把没讲到的也教了。',
        '20:13:09','20:13:12','20:13:31',
        '观微只记了第一句。六个字，一行纸还空了大半。'
      ].join('\n'), '+插上就行'],
      ['同晚 · 九点五十', '有开关吗', [
        '一个多钟头过去，这堂课还没散。驱动找谁装，CS 哥有主意。',
        '21:48:47','21:49:12',
        '阿绿说起键盘，CS 哥还腾出空来教了教鼠标。',
        '21:50:17','21:50:19',
        '说回键盘。',
        '21:50:34','21:50:39',
        '好，灯亮了。劳驾，打个字看看？',
        '21:50:45','21:50:53','21:51:07','21:51:11',
        '21:51:40',
        'CS 哥急得想打电话。阿绿倒还有个问题。',
        '21:51:51','21:52:03','21:52:17',
        '二十六秒里，他问了两遍。那盏键盘灯，照得「肯定能用」四个字分外清楚。',
        '21:52:53','21:52:57',
        '苏少来得晚，讲得比两位都短。'
      ].join('\n'), '+键盘亮了'],
      ['十一月十八 · 凌晨', '按错的到底是谁', [
        '十一月十八日凌晨，暖妹正打游戏。CS 哥还给她备着那套说辞，拖鞋总算放过了。',
        '01:57:03',
        '暖妹想在游戏里转头看四周。该按 Alt，CS 哥瞧着她像是老按到隔壁的 Win。',
        '01:58:16','01:58:27',
        '02:01:33',
        '听着还像句玩笑。',
        '02:02:18','02:02:24','02:02:31','02:02:48',
        '02:04:14','02:05:40',
        '说着说着，CS 哥忽然把这件事倒过来问了一遍。',
        '02:16:24',
        '先前疑心暖妹敲错了门。这回倒像是敲对了门，隔壁应的声。'
      ].join('\n'), '+先怪蚊子'],
      ['同夜 · 两点一刻后', '先生翻书', [
        '这下连键盘也得来答话了。',
        '02:16:32','02:16:50',
        '一位水友猜，两个键的位置可能真换了。CS 哥转来他的法子，自己也去查了。',
        '02:17:14','02:21:15',
        '02:26:50','02:28:00',
        '两分钟过去。',
        '02:30:03','02:30:10',
        '又过了一分十七秒。',
        '02:31:27',
        '我这才听明白了。「你先别急」底下，原来还有半句。',
        '02:32:50','02:32:53','02:32:57',
        '这一句，倒像是替自己按了下退格键。'
      ].join('\n'), 'painting-64'],
      ['同夜 · 两点四十分', '这次轮到谁问了', [
        '两点四十分。刚叮嘱过两遍「别急」的那位，先等不及了。',
        '02:40:09','02:40:40',
        '02:41:48','02:42:12','02:42:30','02:42:38',
        '02:42:54',
        '等了一分多钟，CS 哥自己把问话收了回去。',
        '02:43:57','02:44:48','02:44:54',
        '好一个小问题。再往后翻，倒有个老问题还没解决。',
        '02:47:35',
        '两张单子，头尾相隔五十分三十二秒。按键查了，说明书翻了。蚊子还在。'
      ].join('\n'), '+小问题和蚊子'],
      ['尾声 · 十二月廿三深夜至廿四凌晨', '先生也要换', [
        '十二月二十三日快到半夜，阿绿替暖妹招呼大伙儿来抽生日奖。奖品里有一样，两位先生都熟。',
        '23:57:36',
        '过了零点，CS 哥说起自己用的那把。',
        '00:53:36','00:53:58',
        '颜色挺满意。要问抽奖想中什么，他只惦记一样。',
        '01:01:35','01:02:25','01:02:49',
        '01:03:01','01:03:05','01:03:07',
        '倘若真抽中了，观微替暖妹备好了回礼，就拿十月那天记下的六个字。',
        '「插上就是了啊」'
      ].join('\n'), '+键盘来']
    ]],
    ['prize', '苏州哥，排第几才有飞机？', 65, '苏州哥看人打比赛，爱给选手添个彩头。飞机是直播间里的礼物。要拿他的飞机，光看谁赢了可不成，还得记得今天是几号。', [
      ['十月初六 · 灿哥席上', '先把替补席数一遍', [
        '主播苏阿灿这儿，三支队伍正打比赛。苏州哥要添彩头，先打听了一件事。',
        '17:34:04',
        '四十三秒后，知道他为什么问了。',
        '17:34:47',
        '头名队里，上过场的都有份。照这么算，苏州哥只消盯住头名就行了。',
        '七分钟后，偏偏卡在这一步。',
        '17:41:35'
      ].join('\n'), '+先问上场'],
      ['十月初八 · 三处传话', '最后一块拼图', [
        '两天后改比拼图。苏州哥先到主播刘頔那儿。大伙儿管他叫京爷。苏州哥要在这里贴一张告示，连试了两遍，看看自己的话能不能从屏幕上飘过去。',
        '20:11:52','20:12:20',
        '20:14:30','20:15:11',
        '白队这份写好了。又过了四分多钟，南枫那边也来了一份。',
        '20:19:33',
        '我正想去问问，黑队找谁？苏州哥已经跑到了灿哥那儿。',
        '20:24:04',
        '三张拼在一块儿，总算齐了。偏偏贴完最后一张，他还在问。',
        '20:27:49',
        '过了十二分钟，又问。',
        '20:40:06',
        '敢情写完还不算。三份告示，得有人念出来。'
      ].join('\n'), '+三家报奖'],
      ['当晚到次日凌晨', '还有谁没吃到', [
        '到了晚上九点多，苏州哥在灿哥这儿记起了账。',
        '21:17:27','21:28:47',
        '再等一个钟头，他要看计分板了。',
        '22:28:08',
        '饭儿这边，他重申了一遍规矩。',
        '22:39:25',
        '谁得了几分，我手里没有那张表。倒是凌晨三点多，苏州哥还在小雾这儿打听。',
        '03:19:40',
        '十九秒后，账房先生亲自来道谢。',
        '03:19:59','03:20:38',
        '原来这笔账还能这么算。替队里挣一分是贡献，替苏州哥省一百也是。'
      ].join('\n'), '+省下一架'],
      ['十月十一 · 灿哥席上', '五，算不算小于五', [
        '十一日夜里，苏州哥在灿哥的直播间接连写了三排数。',
        '22:17:22','22:17:25','22:17:27',
        '不到五分钟，他提议让头名队再摇一回骰子，赢家有火箭。这是另一种礼物。',
        '22:22:03',
        '快到半夜，还有一份飞机奖要找人领。',
        '23:46:45','23:47:11',
        '四有了。五呢？',
        '23:48:17',
        '刚才那三排，白写了。'
      ].join('\n'), '+刚才有个四'],
      ['同夜 · 识客栈', '头一个就摇了个三', [
        '离开灿哥那儿，苏州哥去了主播徐不快乐的直播间。',
        '23:49:30','23:50:05',
        '原来这一局，点数越小越好。他说完有多难，转头就请人挑奖。',
        '23:50:34',
        '砸蛋和铁皮，都是直播间里常说的礼物玩法。谈着谈着，他又得改账了。',
        '23:51:10','23:51:22','23:52:12',
        '23:52:36',
        '既然三这么难赢，那一和二呢？苏州哥连盘子里外都算了进去。',
        '23:53:03','23:53:20',
        '徐不快乐只管摇。盘子里还剩几个，留给开赏的那位慢慢算。'
      ].join('\n'), 'painting-65'],
      ['尾声 · 十二月初七', '回到京爷这儿', [
        '十二月七日，苏州哥又在京爷的直播间里发话了。',
        '我循着十月的旧例，先写下一个「第」，再写一个「一」。',
        '19:51:22',
        '少写了个十。',
        '队伍也排反了。劳驾诸位，这回从出局的那头数。'
      ].join('\n'), '+第十一份']
    ]],
    ['woodfish', '帅宝，这木鱼白敲了吧？', 66, '帅宝说自己是个串子，专爱说反话逗人。要是忽然客气起来，劳驾看看钟。没准是他的「魔血」用完了，正在等它回满。', [
      ['九月二十 · 施施席上', '叫醒我的时候轻一点', [
        '帅宝要睡午觉，舍不得关少施施的直播，临睡前托她办件事。',
        '14:02:51',
        '四十秒后，轮到他提醒主播了。',
        '14:03:31',
        '再过一分零三秒，枕头还没焐热，他又改了主意。',
        '14:04:34',
        '好，叫醒的时辰改到小池开播。嗓门也要改。施施，能不能大声点儿，轻轻把他喊起来？',
        '14:05:13'
      ].join('\n'), '+午觉叫醒谁'],
      ['九月廿二 · 午后到深夜', '有一位还在恢复', [
        '两天后，中午十二点五十五分，帅宝回到施施这儿。上回催人家运功，这回轮到自己了。',
        '12:55:24',
        '过了一小时零四分四十二秒。',
        '14:00:06',
        '帅宝还在恢复，施施这儿又来了一位。',
        '14:41:27',
        '下午三点二十三分，灿哥那边传来了消息。',
        '15:23:58',
        '好，恢复了。',
        '晚上又去小田那儿。白天还不肯当宝宝呢，听他这句。',
        '23:38:36',
        '只甜了一分零六秒，他又把中午那段话从头念了一遍。'
      ].join('\n'), '+魔血用完'],
      ['廿三日凌晨 · 迪姐席上', '说走的是哪两位', [
        '凌晨两点多，在主播迪士尼的直播间里，温华先提到了木鱼。',
        '02:41:43','02:43:24',
        '三点二十三分，帅宝又说起「宝宝」。这一回，他说出了名字。',
        '03:23:05',
        '池池就是主播小池。帅宝要走了，来跟兄弟们告个别。',
        '03:24:24','03:24:30',
        '两个人都告了辞。再等五十来秒，数一数还有几个人在。',
        '03:25:21','03:25:26',
        '人齐了。帅宝又辞了一遍。',
        '03:25:40',
        '03:27:24',
        '一个舍不得那声宝宝，一个怕听见那声宝宝。倒是提到「魔血」，两个人都有话说。',
        '03:31:45','03:32:47',
        '这声木鱼该敲给谁听，观微一时也拿不准。'
      ].join('\n'), '+两个宝宝告辞'],
      ['廿六日 · 饭儿席上', '少认了一个，多搭上一个', [
        '三天后，两人在主播林饭儿这儿又碰上了。帅宝照例先报一遍自己是个串子。',
        '过了一分多钟，他开始打听另一个人。',
        '02:16:39','02:17:01',
        '三十秒后，苏州哥顺手把名单又划短了一行。',
        '02:17:31',
        '这回总该吵两句了吧？',
        '02:18:09','02:18:16',
        '前几天还差两个问号，今天连一个字也不差了。'
      ].join('\n'), '+水溶到底是谁'],
      ['廿七日 · 卧云栈', '还差最后一步', [
        '二十七日凌晨，帅宝在小田这儿交代了自己的功课。',
        '01:08:09',
        '他没说每天去哪儿。两个多钟头后，到了主播莓莓那儿，他在公屏上记了一笔。',
        '03:22:12',
        '快到中午，翻到小卡比这一页。头三句读得我心平气和。',
        '11:40:13','11:40:36','11:40:53',
        '只管了三分三十二秒。',
        '11:44:25',
        '歇了十来分钟，帅宝打算再试一回。',
        '11:54:36','11:55:23',
        '沙包留下。小卡比，劳驾把木鱼递过来，该给这位施主单敲一场了。'
      ].join('\n'), 'painting-66'],
      ['尾声 · 十一月', '还有一事不明', [
        '十一月十三日，还是在少施施的直播间，还是那位耗尽了又能自己恢复的帅宝。',
        '17:09:44',
        '我连忙去翻他九月的旧笺，想挑一张给他看。',
        '九天后，他在文文那儿自己想起来了。',
        '00:44:22',
        '再听五十五秒后那句。',
        '00:45:17'
      ].join('\n'), '+什么叫魔血']
    ]],
    ['bowl', '阿绿，你要洗的碗呢？', 'portrait-28478604', '暖妹这顿夜宵，阿东教她煮，阿绿负责夸，CS 哥负责派活。等商量到谁洗碗，阿绿出了个主意。大伙儿尽管放心，照他这个办法，明晚的碗也不用洗。', [
      ['十一月初六 · 暖妹席上', '阿姨和阿绿', [
        '凌晨一点多，暖妹跟着阿东煮了锅胡辣汤，又往里下了泡面。隔着屏幕，阿绿也闻着了。',
        '01:43:54',
        'CS 哥惦记着明天那顿。',
        '01:45:38',
        '吃多了面食犯困，公屏上管这叫「晕碳」。',
        '01:46:03','01:48:38',
        '可一听说要洗碗，这两个人都醒了。看这一秒。',
        '01:49:06',
        '小火龙倒替阿绿多叫了几个帮手。「lgf」是老公粉。平日里爱自称主播老公的，哪位在？',
        '01:49:11','01:49:15',
        '01:49:25'
      ].join('\n'), '+阿绿洗'],
      ['同夜 · 两点半', '两分五十秒，添了两样', [
        '四十多分钟过去了。CS 哥还记得这活派给了谁。',
        '02:32:50',
        '02:33:08',
        '后面两位像是没瞧见那个「扔」字，一个说人已出门，一个说活也接了。',
        '02:33:12','02:33:14',
        '02:33:24',
        '上回阿绿发了个问号，没能把洗碗的差事推掉。这回问号刚出去七秒，锅也搭了进去。',
        '02:33:31',
        '水槽那头也叫人操心。CS 哥喊着用袋子装，别倒进下水道。阿绿叹了口气，又想起阿姨来了。',
        '02:34:32',
        '从头一回提议扔碗算起，还不到三分钟，筷子也没能幸免。',
        '02:35:58'
      ].join('\n'), '+连锅端走'],
      ['同夜 · 两点三十六分', '这套碗是谁买的', [
        '小火龙也说丢。',
        '02:36:18',
        '好个「丢」字。早说往这里头丢，何必惊动阿姨。',
        '02:36:34',
        'CS 哥引了一句猪哥的话。只顾着算能省多少力气，谁记得这一桌家当是哪位买的？',
        '02:36:49',
        '02:36:59','02:37:00',
        '十一秒里，猪哥这句话叫两个人递到了阿绿跟前。苏少舍不得暖妹伤手，过了五秒，又多出一双手。',
        '02:37:37','02:37:42',
        '再过一秒，阿绿松了口。',
        '02:37:43',
        '猪哥那句还得多读两遍。嘴上说的是「直接扔」，这一桌子家当，偏偏就靠这三个字保住了。'
      ].join('\n'), '+猪哥的碗'],
      ['同夜 · 两点三十九分', '还有个法子', [
        '02:38:55','02:39:08','02:39:10',
        '这场比赛若真办起来，阿绿能领个什么差事？',
        '我给他留了个裁判的位子。',
        '一手掐表，一手替猪哥数碗。两只手都占着，谁也别想往他手里塞抹布。'
      ].join('\n'), '+洗碗比赛'],
      ['尾声 · 十一月十七 · 暖妹席上', '还好，来得及', [
        '十一天后，CS 哥提起另一口锅。',
        '01:11:30',
        '01:11:31','01:11:35',
        '还是老主意。下面这句，劳驾读慢些。',
        '01:11:40',
        '且慢。刷完了才扔，咱们前头费的这些劲，到底省下了哪一步？',
        '01:11:42',
        '好险。他只花了两秒，就把那个「完」改成了「碗」。',
        '再迟一步，阿绿就把碗给刷了。'
      ].join('\n'), '+刷完还扔']
    ]],
    ['feather', '小畅，哪有这样请军师的？', 67, '小畅一晚上跑了三间直播间，每到一处，就喊一声「诸葛宝」，再咚咚咚。旁人三顾茅庐，是有事要请教军师。小畅惦记着给军师补课。', [
      ['八月至九月 · 五味斋', '先把扇子收一收', [
        '大伙儿管主播电饭宝叫宝姐。说到团播里的小游戏，小畅给她封过一个王。',
        '18:20:20',
        '王做得，军师自然也做得。小畅喊她诸葛宝。可到了九月，他对丞相的记性有点儿意见。',
        '13:37:59','12:58:33',
        '「退环境」是说这套本事眼下不吃香了。二十三日晚上，小畅替宝姐盘算，还缺点儿什么。',
        '23:39:13',
        '我正想问，这颗脑袋到哪儿找？有人已经上工了。',
        '23:40:42','23:41:25',
        '头一晚教人练肚子，第二天下午就催着人记考题。',
        '13:41:16','13:43:26','13:45:32'
      ].join('\n'), '+丞相服'],
      ['十月初八 · 从冬瓜强到电饭宝', '记性好的那一位', [
        '到了拼图这一关，小畅先翻出一笔旧账。',
        '19:09:22',
        '谁没拼对，他没在这句里点名。可哪一天、几点几分、错在哪儿，他倒全记得。',
        '过了四十九分零九秒，要论宝姐的记性了。',
        '19:58:31','19:58:41',
        '一分多钟后，回到宝姐这儿，小畅又往上添砖加瓦。',
        '20:00:36',
        '「也」字用得好。这座记忆宫殿，先住进来的是哪位，诸位心里有数吧？'
      ].join('\n'), '+记忆宫殿'],
      ['初九夜至初十凌晨 · 三顾茅庐', '咚咚咚', [
        '我把小畅这三声喝彩当敲门声听。头一回敲的是灿哥的门。',
        '22:26:41',
        '过了半个钟头，换到京爷刘頔那儿。',
        '22:57:06','22:58:18',
        '第三回总算摸到了宝姐自家门口。咦，这回的次序怎么反了？',
        '00:15:38','00:17:44',
        '见过了人，才想起敲门。也好，趁军师还没走，快把来意说了吧。',
        '03:18:42',
        '说是明天白天再补。过了一分零七秒，天还黑着，头一道菜已经端上来了。',
        '03:19:49',
        '他们要猜藏品的身价。小畅说，得看这东西跟哪位队长的趣事搭得上边。讲着讲着，连队里谁负责动脑筋，都给分派好了。',
        '03:23:20','03:25:38',
        '上个月还缺个「外置大脑」，这个月倒成了全队的「唯一大脑」。',
        '03:26:03','03:26:43',
        '小畅，这话说好明天讲的。',
        '03:28:59',
        '快听他的。再晚一点，这位「外置大脑」又该想起点儿什么了。'
      ].join('\n'), 'painting-67'],
      ['十一日至十八日 · 两处考场', '请先生出个题', [
        '第二天傍晚，京爷的直播间里又提到考试。小畅花了五十八秒，把自己宽慰好了。',
        '18:29:26','18:30:24',
        '晚上九点零五分，先生又慌了。',
        '21:05:01',
        '一星期后，他到宝姐跟前追问。',
        '00:53:20',
        '我算是听懂了。军师尽管考。主考官行行好，千万别给她出选项。'
      ].join('\n'), '+选择题'],
      ['廿九日 · 五味斋', '先生，你玩了多久', [
        '这回，小畅给宝姐带了个答题的小游戏。',
        '19:28:49','19:30:19','19:30:40','19:31:40',
        '题还没答上几道，先生先打听学生爱不爱上这堂课。',
        '19:37:00','19:37:20',
        '二十秒问两遍，转眼自己也报起了数。',
        '19:38:11','19:39:30','19:39:42','19:40:29',
        '19:45:13',
        '又隔两分多钟。',
        '19:47:34','19:47:39',
        '好嘛，难怪催得这样紧。可他猜哪位能玩到天亮呢？',
        '19:48:56','19:49:41',
        '说到三国，先生终于想起一道用不着给选项的题。',
        '19:53:15','19:53:53',
        '小畅，照你先前三顾茅庐的走法，问起丞相的家眷，你得敲几家的门？'
      ].join('\n'), '+谁玩了一天'],
      ['尾声 · 十二月廿五深夜至廿六凌晨', '先生改了两处', [
        '圣诞夜快过完了。看罢宝姐打游戏，小畅又念起了选择题。这回要问的是，刚才那颗燃烧弹，该什么时候扔？',
        '23:58:54',
        '过了零点，他还在等宝姐答题。',
        '00:00:22','00:01:38',
        '等了半分多钟，先生先心软了。',
        '00:02:13',
        '再过三十三秒，小畅把刚才那道题又出了一遍。',
        '00:02:46',
        '「明白」换成了「知道」。句尾空着的地方，他又添了两个字。',
        '从前一到门口，便是咚咚咚。',
        '今夜只敲了两下。',
        '宝宝。'
      ].join('\n'), '+你知道吗宝宝']
    ]],
    ['encore', '爱宝，还怕小晴再来一首吗？', 68, '小晴要唱歌，爱宝说他出去凉快凉快。八分四十二秒后，他从门缝里探了个头。现在回来，安不安全？到了十一月，倒有人嫌她那儿太静，给她买了个小音响。谁呀？', [
      ['十月廿八至三十日 · 小晴和圆圆两处', '记得带件外套', [
        '十月二十八日凌晨，爱宝在主播小晴的直播间，给自己挑了两样爱看的节目。',
        '02:38:37',
        '这句话，烦请诸位替我作个见证。两天后的晚上，节目要来了。',
        '23:41:16','23:42:21',
        '小晴的兴致不能扫。自己的耳朵，也得有个去处。',
        '23:42:30',
        '一分三十九秒后，在熊圆圆那儿找到了他。',
        '23:44:09','23:47:01',
        '又过了四分十一秒，小晴门前多了个探头探脑的人。',
        '23:51:12','23:51:50'
      ].join('\n'), '+出去凉快'],
      ['十月三十一至十一月初五 · 霁云驿', '躲到哪儿都有声', [
        '隔天，他连曲目都挑好了。',
        '22:45:08',
        '我往回翻了一页。头天那句「能不唱吗」还在。大约年会上离得远些，听着刚好。',
        '到了十一月四日，还有件东西快递过来。',
        '21:42:56','21:43:39','21:43:52','21:43:54',
        '原来打的是这个算盘。小晴负责放，音响负责唱。',
        '第二天中午，他教小晴怎么挂。晚上，又出主意防串台。',
        '12:55:54','22:22:52','22:23:25'
      ].join('\n'), '+晴宝的大喇叭'],
      ['十一月初六 · 暮色里', '多了一口气', [
        '给音响起完名，第二天傍晚，爱宝又来跟晴宝约法一章。',
        '18:06:32',
        '一个钟头零七分五十五秒，够他再想一想了。',
        '19:14:27',
        '就添了个逗号。小晴，这儿准你换口气。',
        '头一个怕人再来一首的，自己倒来了一首。连收尾的那句也没忘。',
        '19:15:09',
        '外套拿上。'
      ].join('\n'), '+好朋友的逗号'],
      ['十二月初七至十二 · 霁云驿', '哪里还空着一间', [
        '十二月七日，爱宝觉得，一个音响好像还不够响。',
        '17:47:02',
        '八日，他先给自己留了条退路。',
        '21:28:14',
        '十日凌晨，果然又要走。再过四分多钟，他还在叮嘱小晴别冻着。',
        '02:29:07','02:33:20',
        '十二日这一趟，倒是连告辞的话都说齐了。',
        '02:16:11','02:16:22','02:16:37',
        '02:16:55','02:17:08',
        '这就散场了？',
        '02:19:24',
        '好嘛，外头天冷，爱宝给自己换了个暖和地方。小晴，劳驾挪一步，去他梦里接着唱。'
      ].join('\n'), '+梦里那间'],
      ['十七日凌晨 · 点歌', '等一分钟', [
        '五天后，爱宝从梦里点到了公屏上。',
        '01:58:17','01:58:34',
        '从点歌算起，还没满一分钟。',
        '01:59:14',
        '到了两点半，爱宝又点了一首。这次，他连要听多长都交代了。',
        '02:28:47','02:28:59','02:29:33','02:29:46',
        '02:30:35','02:31:32',
        '隔了一阵子，他说困了。是该告辞了吧？',
        '02:34:55','02:35:18',
        '02:36:46',
        '我把他的外套取下来，搁在门口。等会儿又该出去凉快了吧？',
        '02:37:22','02:39:00',
        '点的是《等一分钟》。我在门口等了两分多钟，没等到人，倒等来一句「唱得真好」。',
        '02:40:10','02:41:00','02:42:07','02:43:53',
        '找对了歌，连耳朵都听得出眉眼了。'
      ].join('\n'), 'painting-68'],
      ['十七日傍晚至十九日 · 一件失物', '这一题我会答', [
        '当晚，小晴那儿又说起一个音响。是不是上个月的「晴宝的大喇叭」？原笺里没说。爱宝先想到了主播豆腐。',
        '19:06:09','19:07:50','19:08:02',
        '接着，话头转到了歌手杨钰莹身上。',
        '19:09:22','19:10:08',
        '过了五十来分钟，爱宝又惦记起那个音响。',
        '20:00:45',
        '两天后，还在问。',
        '19:17:08','19:17:27','19:17:55',
        '音响是谁的，观微也不晓得。倒是十七日那张歌单上，有四个字正好能拿来回这一问。',
        '我不想说。'
      ].join('\n'), '+不想说'],
      ['尾声 · 十二月廿五凌晨', '差一声催场', [
        '二十五日凌晨，爱宝来点《父亲》，还把点歌跟出不出「5000」拴在了一起。',
        '02:53:33','02:53:47',
        '往下等两分零五秒。',
        '02:55:52','02:56:04',
        '十月怕她唱。十二月，怕她唱到一半停了。'
      ].join('\n'), '+还要唱吗']
    ]],
    ['alarm', '杰哥，这只闹钟怎么还会赖床？', 69, '在英梓的直播间，杰哥一人值两班。经纪人怕她迟到，黑粉头子巴不得她迟到。两班人马用同一只闹钟，偏有一回，谁也不肯先叫她。', [
      ['十月初三至初五 · 啸月台', '先问问经纪人', [
        '水友们喊英梓「英子」。十月初三，杰哥替她点过一回卯。要照他这么算，英子得养多少经纪人？',
        '22:42:17',
        '两天后，杰哥碰上了件正经差事。英子要报名，该找哪一位？',
        '20:00:13','20:00:55',
        '运营管这些事，找运营没错。才过七秒，杰哥忽然想起，漏问了一句。',
        '20:01:02',
        '十七秒后。',
        '20:01:19',
        '我看这差事算是派下去了。'
      ].join('\n'), '+经纪人是谁'],
      ['十一月初四至初五 · 傍晚', '这班谁接', [
        '过了一个月，杰哥还在替英子找人。',
        '18:14:37',
        '房管替直播间照看公屏。有人故意说反话挑事，大伙儿管他叫串子。「刀」一下，就是给他禁言。',
        '两分二十二秒后，找着一位。',
        '18:16:59',
        '再找一位。愿意的在公屏上打个「1」。',
        '18:21:27','18:21:34',
        '多找一个是对的。第二天，聊到英子参加的三团一路走来有多难，值班的这位要告个假。',
        '19:16:05','19:17:39','19:18:30','19:19:48',
        '饭点他能替人，哭这件事，非得自己去。'
      ].join('\n'), '+请假去哭'],
      ['十一月廿二至十二月十三 · 啸月台', '另有一班人马', [
        '照看公屏还得照看天气。新一季团播临近，十一月二十二日凌晨，杰哥跟英子放了句狠话。',
        '00:22:53',
        '十一分四十六秒，外套还不知道披没披，他倒先升了官。',
        '00:34:39',
        '第二天下午就来当班了。',
        '16:13:22',
        '二十八日夜里，这位黑粉头子又挑起英子脚底下那块地的毛病。',
        '23:21:15','23:21:32',
        '要我说，英子只消把外套披好，站稳了，黑粉大军的兵源就断了。',
        '可到十二月十三日晚上八点二十五分，公屏上忽然传来捷报。',
        '20:25:39',
        '两分零四秒后，换班了。这里的「i播」，念作爱播，说的是英子。',
        '20:27:43'
      ].join('\n'), '+下午班的头子'],
      ['十二月二十 · 晚饭时分', '三个月值多少', [
        '这天晚上，杰哥来催英子吃饭，顺便谢了个帮手。',
        '19:18:26','19:19:08',
        '「经纪人」这顶帽子是怎么落到自己头上的，杰哥也提了一嘴。',
        '19:20:00','19:20:11','19:20:17','19:21:15',
        '19:22:38',
        '这句说完，过了二十一秒，他又跟英子讨起了工钱。',
        '19:22:59','19:23:39',
        '听这口气，少说也得再添一杯吧？',
        '19:24:06',
        '到底谈成了几杯，我没听见。倒是从「就值一杯咖啡」到「成交」，只用了二十七秒。',
        '又过了十六分钟，他想起还没报工龄。',
        '19:40:07','19:40:59',
        '这笔薪水，咱们就记在笑话簿上吧。真要细算，替人催饭的那只闹钟还没分到一口呢。'
      ].join('\n'), '+咖啡抵薪'],
      ['同夜至次日晚 · 两班对时', '刚提醒完就欢呼', [
        '八点二十二分，经纪人来报时。',
        '20:22:31',
        '才过二十秒，黑粉头子把钟抢走了。',
        '20:22:51','20:23:19','20:23:31',
        '说得跟板上钉钉似的。两分半钟后，他又来报了一遍结果。',
        '20:26:06',
        '第二天晚上，闹钟也来告假。',
        '20:11:41'
      ].join('\n'), '+九分钟'],
      ['廿二日 · 午后到夜里', '这回不催了', [
        '下午两点多。昨天那只闹钟灵不灵了，我没打听着。倒是英子的直播间里，响个不停。',
        '14:43:08','14:45:04','14:47:11','14:48:26','14:49:48',
        '再过三秒，怕把人催急了。',
        '14:49:51',
        '晚上七点一刻，下午那位催得最急的，也说起了打瞌睡。',
        '19:15:56','19:16:58','19:17:15',
        '从这句「到点喊你」算起，过了五十分钟三十秒。',
        '20:07:45','20:08:01',
        '20:08:21',
        '寻常的闹钟，想多睡一会儿，得自己伸手按一下。',
        '英子这只，替她按了。'
      ].join('\n'), 'painting-69']
    ]],
    ['receipt', '罡哥，发票抬头写谁？', 'portrait-1959059', '罡哥要出门吃夜宵，临走定了条规矩，凭发票报销。那晚一共三个人经手。两个只管抄，剩下那位，正等着人请客。', [
      ['十月初九 · 暖妹席上', '一式三份', [
        '罡哥那阵子叫「东东、曼巴」。晚上十点，他跟暖妹商量夜宵的事。',
        '22:08:53',
        '五十二秒，夜宵长成了两天的伙食。',
        '22:09:45','22:10:01',
        'CS 哥把话递了一遍。再看罡哥，自个儿就把能报什么、拿什么来报，都商量妥了。',
        '22:10:47',
        '十二秒后，CS 哥抄了一份。',
        '22:10:59',
        '又五秒，阿绿也抄了一份。',
        '22:11:04',
        '三联齐了。饭在哪儿吃还不知道，下饭的节目倒已经点好了。',
        '22:11:55','22:12:05'
      ].join('\n'), '+发票三联'],
      ['十月十一 · 大舅哥、暖妹两席', '我就问个礼拜天', [
        '罡哥也有抢着结账的时候。',
        '15:11:08',
        '一个多钟头以后，换到暖妹这桌。他跟人开玩笑，连孩子谁带都排好了班。',
        '16:23:39',
        '一哥才睡醒，听出这张表上漏了一天。',
        '16:25:38','16:25:59',
        '16:26:02',
        '照说一哥这会儿就该告辞了。再坐二十秒，罡哥那声「11宝宝」就要叫出口了。',
        '16:26:22',
        '16:26:31','16:26:44',
        '问这话的时候，一哥还有点不情愿。四秒后——',
        '16:26:48',
        '一哥来时，表上空着一个礼拜天。走时，奶奶有了班，他也有了账。'
      ].join('\n'), '+周日谁带'],
      ['十月十三 · 暖妹席上', '少写了两个字', [
        '又过两天，罡哥来看两边主播打 PK。',
        '13:55:37','13:56:53',
        '13:57:02',
        '阿绿手还是这么快，九秒就抄完了。照这速度，怎么也该轮到收钱了吧？',
        '13:59:23',
        '从头一句「400能报销一下嘛」算起，四分零七秒过去了，罡哥把这句话重写一遍。你看他往最前头添了谁。',
        '14:01:00',
        '原来前一张忘了写抬头。'
      ].join('\n'), '+补个抬头'],
      ['十二月初四 · 暖妹席上', '只给饭钱', [
        '到了十二月，连洗脚的钱也来问了。',
        '22:23:08',
        '四十七秒后，同一张公屏上又多出一只脚。',
        '22:23:55',
        '过了几分钟，紫队和黑队较上了劲。罡哥看好紫队，又有点拿不准。阿绿给他打气。',
        '22:28:35','22:29:04',
        '22:29:18',
        '两秒后，阿绿还很有把握。',
        '22:29:20',
        '再过一分钟。',
        '22:30:21','22:30:27',
        '若叫我替阿绿审这两张单子，就照他十月亲手抄的那条办。',
        '猪脚饭，好说。上一张请拿回去。您这只脚，做不得菜。'
      ].join('\n'), '+猪脚洗脚'],
      ['十二月初六、初七 · 暖妹、大舅哥两席', '这出戏谁写的', [
        '初六晚上，一笔大账到了暖妹跟前。',
        '21:25:06','21:25:23',
        '先别忙着除以二。等罡哥讲完。',
        '21:25:51','21:26:17',
        '等会儿。从「我发了」到「你先垫一下」，才过去四十五秒。暖妹，这红包到底该谁发？',
        '第二天，罡哥在大舅哥那儿找起了写戏的人。NGA 是个论坛，水友爱在上头编排大伙儿的故事。',
        '13:41:34',
        '十二分十三秒后，讨出场费的来了第二趟。',
        '13:53:47',
        '这下我也想翻翻剧本了。到底是谁给罡哥写的这场戏，挣一百，得先花四百？',
        '13:55:16',
        '下一位要上场的，先问问价钱。'
      ].join('\n'), '+垫钱出场'],
      ['十二月廿三 · 牛姐、大舅哥两席', '一杯咖啡，一架飞机', [
        '罡哥想给他那位「老公」点一杯咖啡。托牛姐捎的话，光念一遍就得换两口气。',
        '20:45:09',
        '话一捎完，他又提了一样东西。「飞机」是直播间里的礼物。',
        '20:45:43',
        '七分多钟后，罡哥在大舅哥这边又提起了飞机。这回的抬头，写得清清楚楚。',
        '20:53:17','20:53:36',
        '那晚杰哥也在。未必是回这张单子的，搁在这儿读，倒像个初次当账房的。',
        '20:53:56','20:55:02',
        '至于一架飞机能捎几句话，罡哥另有算法。',
        '20:55:59',
        '我把那杯咖啡又读了一遍。连「帅帅的自己」都算上，能不能抵五条？'
      ].join('\n'), '+飞机五条'],
      ['尾声 · 十二月廿五 · 迪士尼席上', '我们有几个人', [
        '平安夜刚过，迪士尼这边正说到 icon 的故事。听说五十就能听一回，罡哥替讲故事的人喊少。',
        '00:13:47','00:14:04',
        '00:14:17',
        '烟皇还真肯加。罡哥又点了一出，想听迪士尼讲她自己的事。',
        '00:14:49',
        '记好这句里的「我们」。',
        '00:15:36',
        '00:15:47',
        '烟皇只问了一声。九秒钟，罡哥就把「我们」里头的「我」摘了出去。',
        '00:15:56',
        '劳驾 CS 哥和阿绿，把这两个字也各抄一份。',
        '一份给烟皇，一份给罡哥。还有一份，夹在这本书末尾。',
        '客官，您也听了个故事。'
      ].join('\n'), '+听书谁请']
    ]],
    ['sleight', '苏少，你怎么把观众变没了？', 70, '李李手里四张 A，头一个要演给涂涂看。苏少教她变个魔术，说三分钟就能学会。后来我去数了数，四张 A 一张也没少。少了个涂涂。', [
      ['九月初五 · 李李席上', '师父，你别说啊', [
        '李李等着三点开场，还剩一个钟头，苏少怕她闷。',
        '14:00:28','14:00:55',
        '14:01:27','14:01:39',
        '没有牌怎么办？',
        '14:01:52','14:02:02',
        '到了晚上，连头一个要哄的人都挑好了。火箭是直播间里的礼物，谁能得这一支，就看李李藏不藏得住了。',
        '19:39:19','19:42:47',
        '再问要练多久。',
        '19:44:32','19:45:14',
        '李李，快躲开镜头。接下来师父这三句话，记得替他把公屏也挡一挡。',
        '19:48:30','19:49:58','19:50:06'
      ].join('\n'), '+三分钟出师'],
      ['九月初六 · 凌晨四点', '师父都没见过的手法', [
        '说好三分钟，天快亮了，师父来看她练得如何。',
        '03:55:42','03:56:00','03:56:40','03:58:12',
        '师父先替涂涂坐在镜头这一头。',
        '04:00:49','04:01:08','04:01:27',
        '04:02:30',
        '原来这一手还得带量角器。',
        '04:03:07','04:03:11','04:03:43',
        '再往下，该练搓牌了。起初讲究个有理有据。',
        '04:10:07',
        '十九秒后，只剩两道军令。',
        '04:10:26',
        '又过一阵，李李捣鼓出个新花样，连苏少都没看懂。',
        '04:12:21','04:12:56',
        '04:17:29',
        '后来，连苏少的口气都软了下来。',
        '04:23:04',
        '04:24:30','04:25:05','04:25:28',
        '不到一分钟，连得三个「对咯」。好，可以睡了。',
        '04:40:19',
        '敢情师父还惦记着那张沉到最底下的 A。'
      ].join('\n'), '+翻过来的牌'],
      ['同日 · 午后 · 李李、涂涂两席', '请第一位观众上台', [
        '下午两点多，苏少过来验收。难就难在，今天连桌子都得找。',
        '14:05:11','14:09:24','14:10:51','14:14:22',
        '14:16:28','14:16:43','14:16:49',
        '五分零七秒后，苏少去了涂涂那边。',
        '14:21:56','14:22:33',
        '先别忙着猜她俩谁赢。涂涂坐在台下的好日子，只剩五分钟了。',
        '14:27:33','14:28:19',
        '再过一分二十七秒，苏少回到李李这边。',
        '14:29:46',
        '原来，看出门道来有支火箭。看没看出来，都得接着收徒。'
      ].join('\n'), '+观众领命'],
      ['九月初八 · 涂涂席上', '这排座位不能卖', [
        '隔了一天，涂涂又有了新观众，叫玩蛇，也是位主播。苏少连怎么装出弹牌的动静都教了。',
        '00:40:40','00:54:59',
        '还有一位叫豆豆。她这双眼睛倒比师父的手还快。',
        '02:14:47','02:19:44',
        '四分多钟过去了。',
        '02:24:01',
        '再过四分多钟。',
        '02:28:37','02:28:59',
        '趁师父喘口气的工夫，玩蛇总算能抽张牌了。',
        '02:37:31',
        '02:46:34','02:46:42',
        '从头一回说「斜」到第四回，二十六分五十秒。苏少挑了快半个钟头的毛病，全在豆豆的座位上。',
        '那我往前挪挪，坐得低一些呢？',
        '03:07:24',
        '这排也撤了吧。'
      ].join('\n'), '+正面破解'],
      ['同夜 · 木桌旁', '还剩一张桌子', [
        '把钟往回拨到两点四十八分。阿飞那排座位还没撤，苏少先看上了桌子。',
        '02:48:05','02:51:16',
        '玻璃桌反光，观众一猜就着。换张油光锃亮的木桌子，兴许就能偷偷看清牌了。',
        '半个多钟头后，玩蛇也叫他从观众席上请了起来。',
        '03:23:39',
        '03:27:17',
        '木桌子没露馅，围着桌子找反光的那几位，站得有点儿怪。',
        '看不大清的地方，师父也准许略去不报。',
        '03:29:15','03:29:27',
        '03:32:28','03:34:00',
        '有一面镜子，有一部手机。到头来，只消看清一张牌。',
        '03:46:16','03:46:42',
        '观众抽走的那一张？',
        '03:47:34','03:49:53',
        '03:50:45','03:53:02',
        '这下我倒真替师父捏把汗。洗了三回，万一这俩不做邻居了呢？'
      ].join('\n'), '+木桌登台'],
      ['同夜 · 将近四点 · 照心潭', '请诸位看别处', [
        '师父想出了一个极隐晦的法子。',
        '03:55:50',
        '劳驾，把画里这面镜子捂上。看公屏能不能猜出他用的是什么。',
        '03:57:11','03:57:30','03:57:58','03:58:29',
        '03:59:21','03:59:33',
        '猜那张木桌的朋友，您再听两句。',
        '03:59:51','04:00:26',
        '好，可以松手了。',
        '您看，连猫都找着了。'
      ].join('\n'), 'painting-70'],
      ['九月三十 · 子夜 · 涂涂、大鹅两席', '豆包，找到了吗', [
        '这个月还剩最后一天。涂涂身边的观众，看着看着都快成同门了。苏少又替她找来一位。',
        '00:14:40','00:15:13','00:15:19',
        '00:16:17','00:17:54',
        '要是头一遍没看明白，送个礼物，还能再猜一回。',
        '零点四十四分，大鹅那边有人认领了这门手艺。',
        '00:44:01','00:44:57',
        '想去搜一搜这戏法是怎么变的？师父在大鹅这边说了两遍。',
        '00:45:36','00:46:03',
        '回到涂涂这边，又点了豆包的名。',
        '00:47:18','00:48:02',
        '的确。要是只搜「四张 A」，谁想得到还得加上「90度！！」「整成一堆！」？'
      ].join('\n'), '+找回观众'],
      ['尾声 · 同日午后 · 涂涂席上', '最后两个座位', [
        '好在还有小马。要找她看魔术，苏少最先问的是牌。',
        '13:21:42',
        '第二样东西，诸位跟着李李找过好些回了。',
        '13:24:09',
        '要是桌子高矮不凑巧，小马又往斜里一坐，可怎么办？',
        '13:24:52',
        '我赶紧给台下添了把小凳。六秒后，只得连台上那把也撤了。',
        '13:24:58',
        '这一场若真开了，劳驾谁给远处的人报个信。',
        '桌子底下蹲着两个人，到底哪个是观众？'
      ].join('\n'), '+两个人蹲']
    ]],
    ['sudoku', '泰妍，说好睡一觉的呢？', 71, '泰妍邀竹子比数独，许她先走两分钟。竹子填她的格子，泰妍闲着也是闲着，打算睡一觉。诸位替我掐掐表。', [
      ['十一月廿六 · 竹子席上', '对手睡着了吗', [
        '数独有九行九列，填一到九，横看、竖看，每个数都只能来一回。再把方盘切成九个小方阵，每一阵也得凑齐一到九。',
        '凌晨一点多，泰妍约竹子比手快。',
        '01:38:47','01:39:53','01:42:04','01:42:05',
        '01:42:08','01:43:02',
        '一点四十三分四十六秒，竹子的对手准备闭眼了。',
        '01:43:46',
        '这一觉睡了多久？',
        '01:44:48',
        '六十二秒。眼睛闭没闭上我不知道。手没动，他特地点出来了。',
        '从他说要让两分钟算起，已经过了两分四十秒。竹子这盘数独，泰妍躺着也得看。'
      ].join('\n'), '+数独让两分'],
      ['同夜 · 一点四十七分', '下一个游戏', [
        '01:47:53','01:47:57',
        '好，这局到此为止。看下一个玩什么。',
        '01:48:24',
        '只隔了二十七秒，棋盘没换，竹子的对手换成了竹子的先生。',
        '01:48:37','01:48:45','01:49:12','01:49:25',
        '六讲完了，轮到七。',
        '01:50:57','01:51:08','01:51:09',
        '还记得叫嚷着要换游戏的是谁吗？',
        '01:52:27','01:53:03',
        '02:03:30','02:03:37',
        '这次连对手都不当了，只看。',
        '02:06:38',
        '又过了一分十八秒，连这游戏的名字都有了。',
        '02:07:56'
      ].join('\n'), '+二十七秒散场'],
      ['十一月廿七 · 竹子席上', '谁过不去', [
        '第二天，泰妍教竹子一招。碰上拿不准的格子，千万别跟它耗着。',
        '00:52:30','00:52:39',
        '好比这个五。',
        '00:52:47',
        '一分二十一秒后。',
        '00:54:08','00:54:30',
        '00:55:05',
        '先生也想开了。',
        '00:55:14',
        '一分零一秒后。',
        '00:56:15',
        '竹子，你倒是听先生的，快把左边的五填上。你过得去，先生过不去。',
        '01:08:34','01:08:43'
      ].join('\n'), '+同一个五'],
      ['十一月廿八 · 傍晚', '这回只有四个数', [
        '九个数费劲，换四个试试。二十四点，四个数各用一次，加减乘除，算出二十四就算赢。',
        '18:30:22','18:31:15','18:31:20',
        '18:36:30',
        '接着，泰妍一个人在公屏上演了一遍，竹子是怎么把这一局推到「下次」去的。',
        '18:43:23',
        '18:45:45',
        '我正要把四张牌收了。咦，四分多钟过去，这局怎么又开了？',
        '18:49:58',
        '泰妍先考她一道选择题。',
        '18:50:35','18:51:18','18:51:27',
        '结果连乘号带算式，先生自己交了卷。',
        '18:51:47','18:52:08','18:52:12',
        '二十四，算出来了。还剩个小问题。',
        '18:52:44','18:52:52','18:53:16','18:53:21',
        '减法做完了，还得把卷子缩小点。先生，劳驾把您那一长串提示也缩一缩，留点地方给竹子答题。'
      ].join('\n'), '+竹子乘号'],
      ['同日 · 听竹轩', '四张牌留给你', [
        '18:54:33',
        '总算轮到咱们跟着算一回了。',
        '18:55:18','18:55:31',
        '八、三、三、四。把这道题留给诸位，看看能不能赶在先生改口之前算出来。',
        '18:55:55',
        '从报出那四个数到认错，先生只撑了三十七秒。',
        '18:57:31',
        '认了错总该消停了。你听。',
        '18:57:52','18:59:15',
        '我也忍不住在纸角写了一行。八减四得四，两个三凑个六。四六二十四。',
        '还有个三八二十四的解法，藏在卷首那幅画里。',
        '先把纸折起来。泰妍要出新规矩了。'
      ].join('\n'), 'painting-71'],
      ['同日 · 晚上七点', '不许看弹幕', [
        '19:02:01','19:02:22','19:02:49',
        '五道题，五分钟。要赏的是直播间的飞机。最难办的恐怕是当中那四个字，「不看弹幕」。',
        '19:04:52',
        '还以为老师肯离开片刻，竹子可以安安静静做自己的题了。',
        '十九秒后。',
        '19:05:11',
        '又等了几分钟，监考席上忽然传来一声喝彩。',
        '19:09:28',
        '我正想问他，到底是什么解法？',
        '19:10:14','19:10:20',
        '世上有两样东西，至今没见泰妍拆给咱们看。一是竹子的妙解，二是这份快递。'
      ].join('\n'), '+快递取了没'],
      ['十一月三十至十二月初一 · 竹子席上', '比赢了谁', [
        '到三十日凌晨，泰妍才交代清楚，当初发个网站给竹子，原是给她找话聊的。',
        '02:32:42','02:32:46',
        '好像还有点埋怨她玩入了迷。等到晚上，头一个来约的又是谁？',
        '19:22:10','19:22:47','19:44:16',
        '19:50:38',
        '单看这一句，还当先生等得不耐烦了。过了三分二十三秒，倒等来这晚最好的一句。',
        '19:54:01',
        '竹子赢了先前的自己，足足二十分钟。泰妍的奖赏，二十九秒就送到了。',
        '19:54:30',
        '第二天晚上，先生又替她把看数字的法子讲了一回。',
        '22:36:36',
        '这句记着，先生换个地方还要再考。'
      ].join('\n'), '+快了二十分'],
      ['尾声 · 十二月十九 · 圆圆席上', '另一张棋盘', [
        '半个多月后，泰妍路过圆圆的直播间。',
        '01:38:39',
        '01:39:03','01:39:09',
        '先问怎么在玩，再教她去哪儿比。到下面这句，我连表都掏出来了。',
        '02:18:00','02:19:46',
        '02:22:00',
        '两点二十二分整，开始。',
        '02:22:40','02:22:44',
        '四十秒。再多等一会儿，连教竹子那道题也跟着过来了。',
        '02:26:50',
        '月底若要评个进步最快的，先报竹子，数独快了二十分钟。可别忘了把泰妍也报上去。',
        '从说要睡觉到忍不住又开口，他也快了二十二秒。'
      ].join('\n'), '+少睡廿二秒']
    ]],
    ['stocking', '糯糯，你的手机穿多大码？', 72, '九月，聚拢说糯糯穿双普通袜子就好。到了十一月，我才想起该多问一句。给谁穿？', [
      ['九月至十一月 · 糯糯席上', '先看路人怎么说', [
        '九月十八日，聚拢来瞧糯糯这一身的打扮。开头四个字母，意思是「今日穿搭」。',
        '16:38:15','16:42:50','16:43:48',
        '十月十九日，跟着聚拢收拾东西，一样一样地往包里塞。',
        '13:29:34','13:39:23',
        '风扇是用来招风的。再来样挡风的。',
        '17:22:13',
        '那会儿我一直以为，他怕糯糯脚凉。直到十一月十日，聚拢问了一句。',
        '17:05:11',
        '17:05:21','17:05:32',
        '我这才想起，户外开播，风往手机的话筒里一灌，隔着屏幕也听得见。这只袜子，莫非是替咱们挡风的？',
        '袜子向来是一双一双卖的。手机穿走了一只，另一只呢？'
      ].join('\n'), '+糯糯防风'],
      ['次日 · 凌晨三点', '袜子另有公差', [
        '没过十个钟头，苏州哥进来问糯糯睡了没有。',
        '02:58:16',
        '三点整，他忽然讲起一场选举。',
        '03:00:00',
        '十三秒后。',
        '03:00:13',
        '我本来都有点困了。如今倒好，满脑子都是一只袜子坐在桌前，给橘子画正字。'
      ].join('\n'), '+一只计票'],
      ['十一月廿七 · 午后', '鱼越大，鱼越小', [
        '再见着袜子，是在钓鱼的时候。',
        '聚拢先替糯糯算了算，钓多大的鱼最划算。',
        '12:46:34','12:46:57',
        '这下难办。要解开这个结，鱼钩上最好就别有鱼。',
        '12:50:55',
        '奶嘴没说钓上来什么，八秒后，聚拢给了个大得不能再大的答案。',
        '12:51:03',
        '在水底挂住了钩，钓友们笑称「钓到地球」。这条大鱼翻不了身，老钓手还有别的收成。',
        '12:51:41',
        '苏州哥，知道上哪儿找计票的了吧？糯糯，劳驾再甩一竿。要是钓上来一只袜子，瞧瞧上头有没有画正字的墨印。'
      ].join('\n'), '+钓鱼计量'],
      ['十二月十一 · 傍晚', '这笔账，两个人算', [
        '十二月里，糯糯伤了脚，套上厚厚一层石膏。这天傍晚，聚拢先问有没有。',
        '18:40:57','18:41:24',
        '从第一句「有袜子套吗」算起，过了四十九分三十八秒，聚拢把「有」换成了「能」。',
        '19:30:35',
        '19:44:23','19:45:55','19:45:58',
        '就套个头也行，能替脚趾头挡风。奶嘴也这么想。',
        '19:46:24',
        '七点四十六分二十九秒，两人各自抢答。',
        '19:46:29',
        '再等五十秒，奶嘴有个省法。',
        '19:47:19','19:47:27',
        '套上的那只多穿两天，另一只就能歇歇。可还没过半分钟——',
        '19:47:51',
        '好嘛。奶嘴刚省下来的那只，聚拢又给套上了。'
      ].join('\n'), '+到底省不省'],
      ['十二月十三至十六 · 糯糯席上', '谁还要一只', [
        '十三日下午两点多，聚拢来问。',
        '14:34:39','14:34:52',
        '晚上七点多，又问。',
        '19:07:40',
        '十六日，他换了个话题，数起糯糯的手机来。',
        '14:48:32','14:50:58',
        '看着像是换了话题。三分四十八秒后。',
        '14:54:46',
        '倘若一部手机配一只，这一下就得添两只。何况还有件借来的衣裳。',
        '14:56:14',
        '迪姐，衣裳拿回去先抖一抖。要真掉下来一只，麻烦替糯糯留着。有人又来报信了。',
        '18:59:27'
      ].join('\n'), '+手机添丁'],
      ['十二月廿四 · 糯香坞', '旗子借我用一下', [
        '平安夜这天刚过零点，聚拢就想起要过节了。',
        '00:13:30','00:14:16',
        '说起怎么在场边帮忙，他倒有两个主意。',
        '00:22:53',
        '头一个规规矩矩，给人家数圈。隔了三十秒，第二个也来了。',
        '00:23:23',
        '00:23:59',
        '我提着笔等到午后一点过三分，才敢往旗子上涂颜色。',
        '13:03:48',
        '到了晚上，聚拢跟奶嘴又撞了个正着。',
        '19:33:14',
        '两个人上回争论袜子能不能省，也是同一秒。这回谁也没省。奶嘴还多想了一遍。',
        '19:35:41','19:35:50',
        '九秒钟。这间屋子过节要挂点什么，聚拢就想好了。'
      ].join('\n'), 'painting-72', 'letter-955310'],
      ['尾声 · 当晚至圣诞午后', '失物招领', [
        '晚上八点多，聚拢又来问袜子了。这回他有个条件，得宽松。',
        '20:17:25','20:22:07','20:22:10','20:22:25','20:24:24',
        '20:24:34','20:24:43',
        '第二天下午，聚拢回来看。',
        '13:49:02','13:49:46',
        '你还记得九月十八日，咱们从哪四个字母说起的吗？',
        '13:50:10',
        '今日穿搭。',
        '劳驾那几位，手机、橘子、老钓手，还有看台上挥旗的。今天谁也别来借了。'
      ].join('\n'), '+一只归队']
    ]],
    ['shuffle', '暖妹，情书怎么倒着来了？', 73, '阿绿嫌人家的信里少了一句「想我」。我翻遍了暖妹桌上的情书，还真替他找着了。等一下，落款不大对。', [
      ['九月一日 · 暖妹席上', '谁在拍照', [
        '九月一日晚，阿绿到暖妹这儿来打听一件稀罕物。',
        '19:39:19','19:39:29',
        '雪绒倒是已经想好了。说一句喜欢，得想三回。',
        '19:40:13',
        '第二句快多了，两秒就有。',
        '19:40:15','19:40:18',
        '我仰头找了半天，没瞧见外星人。低头一看，公屏上倒抓着一个按快门的。',
        '19:41:05',
        '阿绿，把相机搁下。你来这儿干什么的，还记得吗？'
      ].join('\n'), '+快门一响'],
      ['晚七点四十一分 · 暖妹席上', '两位，先把口供对一对', [
        '19:41:10','19:41:13',
        '隔了二十一秒，阿绿总算说了句我听得懂的。',
        '19:41:34',
        '我给他腾了个地方。',
        '19:41:37','19:41:44',
        '先记住阿绿这四个字，突如其来。',
        '雪绒也挤进来了。两个人抢着写，一不留神，连天上的日月也给摘了。',
        '19:41:50','19:41:51','19:41:53',
        '19:41:56',
        '春夏秋冬都有了。等等，秋天那堆落叶底下，怎么还在动？',
        '19:41:57',
        '同一只猫，在落叶里滚了二十秒，又滚回来了。跟着回来的，还有阿绿那四个字。这回是谁写的？',
        '19:41:58',
        '两份口供搁在一起，一位说是意外之喜，另一位说早有预谋。'
      ].join('\n'), '+叶底花猫'],
      ['晚七点四十二分 · 暖妹席上', '这一句，可有证人', [
        '雪绒说，她是唯一一个。阿绿也赶在同一秒，递上来一袋东西。',
        '19:42:05',
        '既然无需多言，下一句让雪绒说。',
        '19:42:07',
        '这封短笺，劳驾先替我夹在书里。',
        '阿绿那句「无需多言」，一共管了六秒。',
        '19:42:11',
        '雪绒倒是看一次爱一次，可惜每次看完，都得先救他一回。',
        '19:42:13',
        '19:42:17',
        '19:42:21','19:42:24',
        '雪绒还在猜短信是谁发的，阿绿已经改了口。',
        '19:42:25',
        '风过林梢，哗啦啦一阵响。树都来作证了。',
        '那我多问一句。十四秒前那句「见一个爱一个」，有哪棵树也听见了？'
      ].join('\n'), '+森林作证'],
      ['还是这一分钟 · 暖妹席上', '大拇指藏好', [
        '19:42:31',
        '照雪绒的法子，我试了一回。手倒是握紧了，腾不出来翻书。',
        '19:42:39',
        '暖妹，先从他手心里出来一下。他还得腾出手来办件大事。',
        '19:42:42','19:42:45',
        '雪绒要给暖妹的容颜报个纪录。依我看，他自己也报一个吧。',
        '从写下「你是女孩是柔软与爱」到这儿，光他一个人，五十五秒就发了二十条。中间还有个买盐的插了好几回嘴。'
      ].join('\n'), '+掌中留字'],
      ['晚七点四十三分 · 暖妹席上', '掐头去尾，剩下什么', [
        '阿绿往天上放了只鸟。',
        '19:43:02',
        '还没等它飞远，阿绿忽然报了个时辰。',
        '19:43:07',
        '也不知他应的是谁。我还在云里飘着，听他这么一说，赶紧低头看表。',
        '19:43:20',
        '拿十二张小纸片，把前头十二个字一张抄一个。每三张叠成一摞。',
        '从左到右，各揭一张，读一遍。再各抽一张底牌，读一遍。',
        '阿绿，你瞒着大伙儿，往夹层里还塞了一封。',
        '19:43:26','19:43:31',
        '写到这儿，我以为他要问一问暖妹，月亮看得见吗？',
        '19:44:31',
        '好家伙。他还记得自己来干什么的。'
      ].join('\n'), '+夹心字条'],
      ['晚七点四十五分起 · 倾云阙', '两封信，认准先后', [
        '19:45:08',
        '方才要报纪录的那位回来了。',
        '19:45:50',
        '19:46:09',
        '别急。且把阿绿接下来这几封摊在桌上。',
        '19:46:28','19:46:56',
        '情书太假，终身大事倒托付出去了。那还写不写了？',
        '19:47:01',
        '写。顺便还要挑挑人家回信的毛病。',
        '19:47:07',
        '这封我给他贴颗红心。五秒后又来一封，画只罗盘。',
        '19:47:12',
        '19:47:50',
        '我把两封信照收来的次序摆好。左边红心，右边罗盘。',
        '从收到罗盘算起，过了六分十八秒，又有信来。劳驾，这回你来摆。',
        '19:53:30',
        '19:53:35',
        '罗盘。红心。',
        '去时隔五秒，回来也隔五秒。把这四封排成一行，怪不得阿绿瞧不出区别。打哪头读都一样。'
      ].join('\n'), 'painting-73', 'record-32'],
      ['尾声 · 晚七点五十四分', '还有一封没拆', [
        '三十三秒后，阿绿终于弄明白了。',
        '19:54:08',
        '随机的事明白了，那句没等着的「想我」呢？',
        '劳驾，把夹在书里的那张短笺抽出来。',
        '「我今天没有找你，但是我想你了」',
        '阿绿嫌信里没写想他，是七点四十七分零七秒。这张写了想你的，七点四十二分零七秒就到了。',
        '好快的回信。比来信还早了整整五分钟。',
        '我正要替他把两封信订在一处，翻过来一看。',
        '好险。短笺是雪绒写的。',
        '阿绿，手松一松。这封也是给暖妹的。'
      ].join('\n'), '+回邮早到']
    ]]
  ].map(([id, title, cover, lead, scenes]) => {
    // +笺名取经编录器核过的补笺。其余为可点击的旧篇目，顺序决定主引文。
    const notes = scenes.map(scene => {
      const rows = [];
      while (scene[scene.length - 1].startsWith('+')) {
        const name = scene.pop().slice(1);
        if (!archive.threadNotes[name]?.length) throw new Error('缺少串读选笺 · ' + name);
        rows.unshift(...archive.threadNotes[name]);
      }
      return rows;
    });
    // 尾声单列，仍沿用连续的章节序号来分享和续读。
    const coda = scenes[scenes.length - 1][0].startsWith('尾声 · ');
    const count = coda ? hanNumber(scenes.length - 1) + '折加尾声' : hanNumber(scenes.length) + '折';
    const part = i => coda && i === scenes.length - 1 ? '尾声' : '第' + hanNumber(i+1) + '折';
    return { key: 'thread-' + id, title, cover, lead, scenes, notes, count, part };
  });

  // 同游图里的接话另有时地。串读只取本折的人和原笺，其余仍可在画下或目录查到。
  const excerpts = {
    'portrait-16950700': q => q.time < '2026-12-22',
    'member-5941343': q => q.time === '2026-12-21 14:28:04',
    'member-16950700': q => q.time.startsWith('2026-12-25 11:3'),
    'painting-7': q => q.time.startsWith('2026-12-22'),
    'painting-52': q => q.rid === '12899573' && q.text.includes('Jered-泰'),
    'painting-50': q => q.time === '2026-11-02 04:46:47',
    'painting-46': q => q.time >= '2026-12-22',
    'painting-33': q => q.time.startsWith('2026-12-15'),
    'painting-35': q => q.rid === '9314167' && q.time.startsWith('2026-12-21'),
    'painting-39': q => q.time.startsWith('2026-12-23'),
    'painting-9': q => q.time.startsWith('2026-12-22 13:0'),
    'painting-10': q => q.time.startsWith('2026-12-21 14:43'),
    'painting-19': q => q.time.startsWith('2026-09-25 01:1'),
    'painting-11': q => q.i === 10 && q.time.startsWith('2026-12-22'),
    'painting-5': q => q.time.startsWith('2026-12-12'),
    'member-19835248': q => ['2026-12-21 20:09:05','2026-12-21 23:31:25'].includes(q.time),
    'portrait-1264107': q => q.time.startsWith('2026-11-18'),
    'member-1229036': q => q.time === '2026-12-21 19:10:29',
    'painting-13': q => q.time < '2026-12-08 21:15',
    'painting-42': q => q.i === 20 || q.i === 21,
    'painting-14': q => q.i === 13 && q.text.includes('高德'),
    'letter-142202974': q => q.text.includes('哥布林')
  };
  const combine = {
    'painting-7': ['record-1'], 'painting-9': ['record-25'], 'painting-36': ['painting-13','peak-12512098'],
    'painting-13': ['painting-36'], 'portrait-16950700': ['painting-52'], 'record-21': ['painting-50'],
    'painting-43': ['member-1229036'], 'peak-3903192': ['painting-40'],
    'letter-142202974': ['painting-14'], 'painting-5': ['river3-3']
  };
  // 问心戏入口放在揭晓之前。略过猜题也能顺着正文读完。
  const turns = {
    'drama-15': ['猜猜哪天请客', '「改天请美羊羊吃梭子蟹」\n我把日历从正月翻到腊月，愣是没找着这个「改天」。'],
    'drama-17': ['徐杰进帐，第一件事做什么？', '徐杰一口气把灯吹灭了。\n「哈哈师傅，你怎么知道今天是我生日？」\n师父要借寿，徒弟当他给自己做寿。\n不到两分钟，帅宝把谢彬换到了台下。诸葛亮把东吴众人说得哑口无言，谢彬偏有话要问。\n「诸葛亮这个扇子是什么饰品还挺好看的」\n两秒后，烟皇把整段话照搬了一遍。这把扇子，倒比东风好借。'],
    'drama-18': ['猜抄书人给了句什么评语', '「哇 这杰学太变态了」\n昨晚在文文那儿，喊着招人的也是你。帅宝，下回新来的问起入门要读什么书，你先把这句评语遮一遮。'],
    'drama-19': ['猜隐灾报的什么信', '隐灾说「我看他最近要反扑了」。\n充电宝先喊了声主人，又喵了三声，最后自己报上名来。\n「我是小猫咪」\n观微提笔回报，军情属实，来的是只家猫。'],
    'drama-20': ['猜猫儿求的是什么', '「想被摸下巴」\n观微翻出两天前的旧笺。「想被小冉主人摸下巴」\n连归谁照管都填好了。隐灾，劳驾把刚才那声老公划掉。'],
    'drama-21': ['猜聚拢追问了哪一句', '「是舍不得分还是舍不得人」\n九秒后，苏州哥答「肯定是分啊」。\n原来惦记的是口令里那四万分。好，情书收起来。\n两分十五秒后，苏州哥又说「没什么 你吃吧 千万要沾到身上」。\n聚拢马上接了一句。「沾到衣服上寄给我 我帮你洗」\n苏州哥回了一个问号。\n我也有一问。聚拢，刚才那道题，轮到你自己答了。']
  };
  const uidIndex = new Map(people.map(p => [String(p.uid), p.i]));
  const button = (key, label) => '<button type="button" data-read="' + esc(key) + '">' + esc(label) + '</button>';
  const fromTag = q => {
    const time = archive.sourceTimes[q.p.i + '-' + q.p.tags.indexOf(q)] || q.t;
    if (q.type !== '本人弹幕') return {guest:q.type, time, room:q.r, text:q.m};
    return {i:q.p.i, time, room:q.r, text:q.m, archived:q.t !== time ? q.t : ''};
  };
  const fromSeat = q => ({ i:q.seat - 1, time:q.时间, room:q.房间, rid:q.房间号, text:q.发言, nickname:q.signature });
  // 在旧选录之间补上接话。外传按席次和位置，列传和别传按编号。旧签仍可复制和分享。
  function selectedLines(act, withTags = false) {
    if (!act.refs) return act.lines;
    const selected = act.refs.map(key => {
      const tag = Array.isArray(key) ? people[key[0]].tags[key[1]] : getRef(key);
      const line = fromTag(tag);
      if (withTags) line.tag = tag;
      return line;
    });
    return act.lines ? selected.concat(act.lines).sort((a, b) => a.time.localeCompare(b.time)) : selected;
  }
  const fromEvent = q => ({guest:q.guest, time:q.时间, room:q.房间, text:q.发言 || q.礼物, gift:!!q.礼物});
  const fromNews = ([i,time,rid,text]) => ({i,time,rid,room:JMStats.rooms[rid],text});
  const speaker = q => people[q.i]?.title || q.guest;
  // 正文和折末原笺共用同一条署名。只有来客署名的记录不按昵称猜测身份。
  const speakerFace = q => people[q.i] ? face(people[q.i]) : icon(q.gift ? 'gift' : 'guest');
  const storyLink = (key, text) => '<button type="button" data-read="' + esc(key) +
    '"><span>' + esc(text) + '</span>' + icon('arrow') + '</button>';
  const compact = s => norm(s).replaceAll(' ', '');
  const alias = new Map();
  function roomId(name) {
    return alias.get(norm(name)) || '';
  }
  // 同日到访只计入足迹。串作同一句的，须本人、房间、秒数、原字四项都对得上。
  function signature(q) {
    return JSON.stringify([q.guest || q.i, q.rid || roomId(q.room) || q.room, q.time, q.text]);
  }
  let index;
  const dialogueTime = /^\d\d:\d\d:\d\d$/;
  // 对话已随原笺进入索引。检索摘要只摘旁白，免得出现连排的时刻。
  const narration = text => text.split('\n').filter(line => !dialogueTime.test(line)).join('\n');
  function library() {
    if (index) return index;
    const docs = new Map(), lines = new Map(), names = new Map();
    const addAlias = (name, id) => {
      const key = norm(name);
      if (key) alias.set(key, alias.has(key) && alias.get(key) !== id ? '' : id);
    };
    for (const [id, name] of Object.entries(JMStats.rooms)) {
      if (!JMPeaks.has(id)) continue;
      for (const label of [name, JMTian.room(id), JMPeakNotes[id]?.alias]) addAlias(label, id);
    }
    for (const a of [...archive.outings, ...archive.drama]) {
      for (const q of a.quotes) if (q.房间号) addAlias(q.房间, String(q.房间号));
    }
    for (const [id, entry] of Object.entries(JMPeakNotes)) {
      for (const ref of entry.refs) addAlias(ref.room, id);
    }
    function register(key, kind, title, refs = [], cast = [], rooms = []) {
      const doc = { key, kind, title, refs:[], cast:new Set(cast), rooms:new Set(rooms.map(String)), related:new Set() };
      docs.set(key, doc);
      for (const ref of refs) {
        const code = signature(ref);
        let q = lines.get(code);
        if (!q) {
          q = { ...ref, rid:ref.rid || roomId(ref.room), sources:new Set() };
          lines.set(code, q);
        }
        if (ref.archived) q.archived = ref.archived;
        if (ref.nickname) q.nickname = ref.nickname;
        if (q.sources.has(key)) continue;
        if (people[q.i]) doc.cast.add(q.i);
        if (q.rid) doc.rooms.add(q.rid);
        q.sources.add(key);
        doc.refs.push(q);
      }
      return doc;
    }
    for (const a of archive.outings) {
      const events = (a.events || []).map(fromEvent);
      register('painting-' + a.id, '同游图', a.title,
        [...a.quotes.map(fromSeat), ...events, ...a.related.flatMap(r => r.quotes.map(fromSeat))],
        [a.seat, ...(a.companions || [])].map(s => s - 1), [a.room, ...(a.otherRooms || [])]).words =
          [a.host, a.alias, a.place, ...a.story, ...a.related.flatMap(r => [r.title, r.story])].join(' ');
    }
    // 把同一场里的接话直接编回实录，保留个人选录与旧签号。register 按人、地点、时刻和原文去重。
    const recordedAt = {2:'painting-10', 14:'painting-35', 25:'painting-9'};
    for (const s of stories) {
      const after = docs.get(recordedAt[s.i + 1]);
      const refs = s.parts.map(fromTag);
      if (after) refs.push(...after.refs.filter(excerpts[after.key]));
      const doc = register('record-' + (s.i + 1), '实录', s.title, refs);
      doc.refs.sort((a, b) => a.time.localeCompare(b.time));
      doc.words = [s.lead, s.text].join('\n');
      doc.after = after;
    }
    for (const a of archive.folios)
      register(a.route, '镜中人', a.title, a.quotes.map(q => ({...q, i:uidIndex.get(q.uid)})), [], [a.room, ...(a.otherRooms || [])]).words =
        [a.id, a.head, a.lead, a.caption, ...a.paragraphs].join(' ');
    archive.heroines.forEach((a, i) => a.stages.forEach((act, j) =>
      register('river' + (i + 1) + (j ? '-' + (j + 1) : ''), a.place, act.name,
        selectedLines(act).concat(act.context ? [{ ...act.context, guest:'席间接话' }] : []),
        [], [a.room]).words = a.who + ' ' + act.body));
    for (const [i, a] of Object.entries(archive.letters)) {
      const groups = a.items.map(item => selectedLines(item));
      const doc = register('letter-' + people[i].uid, '别传', a.head, groups.flat(), [+i]);
      doc.words = [a.intro, ...a.items.flatMap(row => [row.title, row.story, row.end])].join(' ');
      // 同一句可在两则故事里出现。单句只有题签，其余按展开后的行序定位，包含没有签号的补笺。
      doc.proofLines = groups.filter(rows => rows.length > 1).flat().map(signature);
    }
    archive.night.forEach((a, i) => register('night-' + (i + 1), watches[i], a.name, selectedLines(a), a.cast).words = a.body.join(' '));
    archive.drama.forEach((a, i) => register('drama-' + (i + 1), '问心戏', a.title, a.quotes.map(fromSeat), [], [a.room]).words = a.story.join(' '));
    for (const [id, a] of Object.entries(JMPeakNotes))
      register('peak-' + id, JMTian.room(id), a.title, a.refs.map(q => ({ ...q, rid:id })), [], [id]).words = a.note;
    for (const a of archive.portraits) {
      const i = uidIndex.get(a.uid);
      register('portrait-' + a.uid, '写照', people[i].title, a.examples.flat().map(q => ({ ...q, i })), [i]).words =
        [a.title, a.reading, ...a.story, ...a.traits].join(' ');
    }
    for (const b of books) register('book-' + (b.i + 1), '心法', b.name, b.pages.map(fromTag)).words = [b.desc, b.back, b.chant].join(' ');
    for (const l of lessons)
      register('lesson-' + l.member.uid, '传灯', l.title, [l.master,l.student].map(fromTag), [l.member.i]).words = [l.note, l.lines, l.link].join(' ');
    for (const issue of JMNewsData) {
      const route = 'gazette-' + issue.no;
      register(route, '邸报', issue.lead.title, issue.lead.quotes.map(fromNews));
      issue.stories.forEach((a, i) => register(route + '-tales-' + i, '邸报', a.title, a.quotes.map(fromNews)));
      register(route + '-quotes', '邸报', '第' + issue.no + '期杰语', issue.quotes.map(row => fromNews(row.q)));
    }
    register('parallel', '观微手记', '查猪与杰哥', [], [0, 2],
      ['5135383','12899567','9667590'].filter(id => JMPeaks.has(id))).words = '阿雅 查猪与阿雅 射箭 上桌 对比图 山外对读 原文长图';
    // 只收编录器核过落款的旧笺。昵称是线索，索引始终按本人建。
    const signed = people.map(() => new Map());
    for (const rows of Object.values(archive.threadNotes)) for (const q of rows) {
      if (q.nickname && people[q.i].former.includes(q.nickname) && !signed[q.i].has(q.nickname))
        signed[q.i].set(q.nickname, q);
    }
    for (const p of people) register('member-' + p.uid, '小传', p.title,
      [...p.tags.map(fromTag), ...signed[p.i].values()], [p.i]);
    // 同一句出现在不同折里时，各算一次戏份。建卷时顺手统计，不在人物页排序时反复摊平各折。
    const appearances = people.map(() => new Map());
    for (const t of threads) {
      t.cast = new Set();
      t.rooms = new Set();
      t.sheets = t.scenes.map(([,,, first, ...keys], sceneIndex) => {
        if (first) for (const key of [first, ...keys]) docs.get(key).related.add(t);
        const refs = (first ? [first, ...(combine[first] || [])] : []).flatMap(key => {
          const filter = excerpts[key];
          return filter ? docs.get(key).refs.filter(filter) : docs.get(key).refs;
        });
        // 同一条既可在个人选录中，也可在补笺里。按四项签名合一次。
        const unique = new Map([...refs, ...t.notes[sceneIndex]].map(q => [signature(q), q]));
        // 同一幅里若有前因后果，分别把证词搁回对应的折子。
        const rows = [...unique.values()].filter(q => {
          if (first === 'painting-39') return keys.includes('parallel') ? q.time.slice(11) >= '15:58:36' : q.time.slice(11) < '15:58:36';
          if (first === 'painting-17') return keys.includes('portrait-21679303') ? q.time >= '2026-12-23 14:25' : q.time < '2026-12-23 14:25';
          if (first === 'painting-36') return q.time < '2026-12-08 21:04:51';
          if (first === 'painting-13') return q.time >= '2026-12-08 21:04:51' && q.time < '2026-12-08 21:12';
          if (first === 'painting-4') return q.time < '2026-11-28 14:51';
          return true;
        });
        for (const q of rows) {
          if (people[q.i]) {
            t.cast.add(q.i);
            const counts = appearances[q.i];
            counts.set(t, (counts.get(t) || 0) + 1);
          }
          if (q.rid) t.rooms.add(q.rid);
        }
        return rows.sort((a,b) => a.time.localeCompare(b.time));
      });
      if (t.key === 'thread-school') t.cast.add(2); // 执笔人点名，只入故事，不计入原笺。
      const entry = register(t.key, '串读', t.title, t.sheets.flat(), t.cast, [...t.rooms]);
      entry.thread = t;
      entry.words = t.lead + ' ' + t.scenes.map(s =>
        [s[0], s[1], narration(s[2]), ...s.slice(3).map(key => turns[key]?.[1])].join(' ')).join(' ');
      for (const i of t.cast) docs.get('member-' + people[i].uid).related.add(t);
      for (const id of t.rooms) docs.get('peak-' + id)?.related.add(t);
    }
    // 人物页先引到自己戏份最多的一卷，避免配角的过场盖过本传。
    for (const p of people) {
      const person = docs.get('member-' + p.uid);
      const weight = t => appearances[p.i].get(t) || 0;
      person.related = new Set([...person.related].sort((a,b) => weight(b) - weight(a)));
    }
    // 旧名仍可查人。查具体发言只认这句的署名，避免一个旧名污染本人的所有房间。
    for (const p of people) names.set(p.i, [p.title,p.a,p.dao,p.n].join(' '));
    const findNames = doc => [...doc.cast].map(i => names.get(i)).join(' ');
    const places = doc => [...doc.rooms].map(id => id + ' ' + JMStats.rooms[id]).join(' ');
    for (const doc of docs.values())
      doc.search = compact([doc.kind, doc.title, doc.words, findNames(doc), places(doc),
        ...doc.refs.map(q => q.guest)].join(' '));
    const dates = new Map();
    for (const q of lines.values()) {
      const fields = [names.get(q.i),q.nickname,q.guest,q.room,q.rid,q.time,q.archived,q.text];
      const day = q.time.slice(0,10);
      if (!dates.has(day)) dates.set(day, jmDateWords(day).join('\n'));
      q.search = jmFields(fields) + '\n' + dates.get(day);
      if (q.nickname) q.nicknameKey = compact(q.nickname);
    }
    index = {docs, lines, signed};
    return index;
  }
  const label = d => d.kind + ' · ' + d.title;
  function nameSlip(p, name) {
    const q = library().signed[p.i].get(name);
    if (!q) return '';
    const story = threads.find(t => t.sheets.some(sheet => sheet.includes(q)));
    const i = story?.sheets.findIndex(sheet => sheet.includes(q));
    return '<div class="jrSignature"><small>' + esc(q.room) + '　' + inkTime(q.time, {short:true}) +
      '</small><blockquote>' + esc(q.text) + '</blockquote>' +
      (story ? storyLink(story.key + '-' + (i+1), story.scenes[i][1]) : '') + '</div>';
  }
  function nameHistory(p, query) {
    if (!p.former.length) return '';
    const observed = new Map((JMStats.aliases[p.i] || []).map(row => [row[0],row]));
    const selected = p.former.find(n => norm(n) === norm(query));
    const row = name => {
      const [, first, last, count] = observed.get(name) || [];
      const range = first && first !== last ? first + ' 至 ' + (first.slice(0,4) === last.slice(0,4) ? last.slice(5) : last) : first;
      return '<li' + (name === selected ? ' class="jrSelectedName"' : '') + '><b>' + esc(name) +
        '</b><small>' + (first ? esc(range) + ' · ' + count.toLocaleString('zh-CN') + ' 条' : '名录收录') +
        '</small>' + nameSlip(p, name) + '</li>';
    };
    const list = selected ? [selected, ...p.former.filter(n => n !== selected)] : p.former;
    return '<details class="jrNames"' + (selected ? ' open' : '') + '><summary>曾用名 · ' + list.length +
      '　查看当时的原笺</summary><small>日期取自这个署名最早和最晚的原笺，期间可能用过其他名字。</small>' +
      '<ol>' + list.map(row).join('') + '</ol></details>';
  }
  // 卷末和按人找故事使用同一份篇目行，长标题只在中栏换行。
  function links(list, withKind = true) {
    if (!list.length) return '';
    return '<div class="jrLinks jrEntries">' + list.map(item =>
      '<button type="button" data-read="' + esc(item.key) + '">' +
      (withKind ? '<small>' + esc(item.kind) + '</small>' : '') +
      '<span>' + esc(item.title) + '</span>' + icon('arrow') + '</button>').join('') + '</div>';
  }
  // 长目录以作品种类收拢。主播、房间和更次仍随篇名保留，避免一座山单列一组。
  function linkGroups(rows, context) {
    if (context !== 'member' && rows.length <= 10) return links(rows);
    const sections = new Map();
    for (const row of rows) {
      const kind = row.key.startsWith('peak-') ? '诸峰小志' :
        context === 'shelf' && row.key.startsWith('river') ? '问情列传' :
        context === 'shelf' && row.key.startsWith('night-') ? '五更外传' : row.kind;
      if (!sections.has(kind)) sections.set(kind, []);
      sections.get(kind).push(row);
    }
    return [...sections].map(([kind, items]) => {
      if (context === 'end' && items.length <= 3) return links(items);
      const summary = context === 'shelf'
        ? '<span>' + esc(kind) + '</span><small>' + items.length + ' 篇</small>' + icon('chevron')
        : esc(kind) + ' · ' + items.length + ' 篇';
      return '<details class="jrAlso"><summary>' + summary + '</summary>' +
        links(items, items.some(item => item.kind !== kind)) + '</details>';
    }).join('');
  }
  // 原画先排正文，再排附段。检索库已去重，不能直接用库中行号定位同秒接话。
  function paintingLine(plate, quote) {
    const code = signature(quote);
    const rows = JMArt.evidenceRows(plate);
    const line = rows.findIndex(q => signature(q.guest ? fromEvent(q) : fromSeat(q)) === code);
    return line >= 0 ? line : undefined;
  }
  function proofHit(doc, q) {
    if (/^(record|peak|night)-/.test(doc.key)) return doc.refs.indexOf(q);
    if (doc.proofLines) {
      const row = doc.proofLines.indexOf(signature(q));
      if (row >= 0) return 'row-' + row;
    }
    if (/^gazette-\d+-quotes$/.test(doc.key)) {
      const code = signature(q);
      const n = JMNews.parse(doc.key).d.quotes.findIndex(row => signature(fromNews(row.q)) === code);
      return n >= 0 ? n : undefined;
    }
    if (/^(member|letter|book)-/.test(doc.key)) {
      const code = signature(q);
      // 水友转引没有发言席号。按小传所属门人找原笺，旧署名补笺另在曾用名中展示。
      const seat = doc.key.startsWith('member-') ? uidIndex.get(doc.key.slice(7)) : q.i;
      const id = people[seat]?.tags.find(tag => signature(fromTag(tag)) === code)?.id;
      if (id === undefined && doc.key.startsWith('member-') && q.nickname) return 'signature';
      return id;
    }
  }
  // 同一句出现在多处时，目录和人物小传都按这条原话定位。跨折重复时取首次出现的一折。
  function sourceLink(q, key, render = esc) {
    const doc = index.docs.get(key);
    const title = label(doc);
    if (key.startsWith('painting-')) {
      const plate = archive.outings.find(a => a.id === Number(key.slice(9)));
      return resultButton(key, paintingLine(plate, q), render(title));
    }
    if (doc.thread) {
      const code = signature(q);
      for (const [i, refs] of doc.thread.sheets.entries()) {
        const line = refs.findIndex(ref => signature(ref) === code);
        if (line >= 0) return resultButton(key + '-' + (i+1), line, render(title + ' · ' + doc.thread.part(i)));
      }
    }
    return resultButton(key, proofHit(doc, q), render(title));
  }
  // 目录、语录阁和卷末共用一行原笺。卷末标题已有的日期和房间不必逐行重复。
  function quoteLine(q, {showRoom, roomLinks, showDate, sameDay, currentMember, interactive = true, actions = interactive, links = '', terms}, follows = false) {
    const p = people[q.i];
    const name = speakerFace(q) + '<span>' + esc(speaker(q) || '来客') + '</span>';
    const who = !p ? '<span class="jrSpeaker jrGuest">' + name + '</span>' :
      !interactive || p.i === currentMember ? `<span class="jrSpeaker">${name}</span>` :
      `<button class="jrSpeaker" data-read="member-${p.uid}">${name}</button>`;
    const time = inkTime(q.time, {
      short:true, showDate, sameDay, context:follows && [speaker(q), q.nickname, q.room]
    });
    const rid = roomLinks && (q.rid || roomId(q.room));
    const room = rid && JMPeaks.has(rid) ? button('peak-' + rid, q.room) : showRoom ? esc(q.room) : '';
    const copyLabel = actions && q.tag && '复制' + quoteSourceName(q.tag) + '与出处';
    const copy = copyLabel ? `<button class="jrCopy" data-copy="${q.tag.id}" aria-label="${copyLabel}" title="${copyLabel}">${icon('copy')}</button>` : '';
    const share = actions && q.tag && window.JMQuotes?.share(q.tag);
    return `<div class="jrLine${q.key ? ' isKey' : ''}${follows ? ' inkNext' : ''}"${q.nickname ? ' data-jr-name="' + esc(q.nickname) + '"' : ''}>
      <div class="inkHead">${room ? '<div class="jrByline">' + who + '<small>' + room + '</small></div>' : who}${q.key ? '<b>引句</b>' : ''}
        ${time}${copy}</div>
      ${q.nickname ? '<small>当时署名 · ' + esc(q.nickname) + '</small>' : ''}
      <blockquote>${q.gift ? '赠礼 · ' : ''}${terms ? marked(q.text, terms) : esc(q.text)}</blockquote>
      ${q.archived ? '<small>旧选录记作 ' + esc(q.archived.slice(11)) + '</small>' : ''}
      ${share || ''}${links}</div>`;
  }
  function original(q, showLinks = false, terms) {
    const sources = showLinks ? [...q.sources].map(key => sourceLink(q, key)).join('') : '';
    return quoteLine(q, {
      showRoom: true, roomLinks: true, showDate: true, actions: false, terms,
      links: sources ? '<div class="jrLinks">' + sources + '</div>' : ''
    });
  }
  function sameQuote(q, member = false) {
    const {lines} = library();
    const line = lines.get(signature(fromTag(q)));
    // 小传只列能回到原句的篇目，留在同一阅读窗口，返回时保留筛选。
    const others = [...(line?.sources || [])].filter(key => member
      ? /^(thread|record|letter|night|book|peak)-/.test(key) : !key.startsWith('member-'));
    if (!others.length) return '';
    if (member) {
      const entry = title => '<span>' + esc(title) + '</span>' + icon('arrow');
      const label = '<small>看前后文</small>';
      if (others.length === 1)
        return '<div class="jrContext" data-source-quote="' + q.id + '">' +
          sourceLink(line, others[0], title => label + entry(title)) + '</div>';
      return '<details class="jrAlso jrContext" data-source-quote="' + q.id + '"><summary>' +
        label + '<span>' + others.length + ' 篇</span>' + icon('chevron') + '</summary>' +
        others.map(key => sourceLink(line, key, entry)).join('') + '</details>';
    }
    const title = '这句话还见于 ' + others.length + ' 处';
    return '<details class="jrAlso" data-source-quote="' + q.id + '"><summary>' + title +
      '</summary><div class="jrLinks">' + others.map(key => sourceLink(line, key)).join('') + '</div></details>';
  }
  function more(key, linked = []) {
    const {docs} = library();
    const doc = docs.get(key);
    if (!doc) return '';
    // 以去向去重。正文中写作「随某人习」的课目，与原笺索引中的传灯课是同一篇。
    const shown = new Set(linked);
    const matches = new Set([...doc.related].filter(t => !shown.has(t.key)));
    const rest = new Set();
    const member = key.startsWith('member-');
    for (const q of doc.refs) for (const k of q.sources) {
      if (k === key || shown.has(k) || k.startsWith('member-')) continue;
      if (k.startsWith('thread-')) matches.add(threads.find(t => t.key === k));
      else if (!member) rest.add(docs.get(k));
    }
    if (member) {
      const i = [...doc.cast][0];
      for (const other of docs.values()) {
        // 图、画册、小志、列传和小戏已有独立入口，篇目只收文字故事。
        if (other.cast.has(i) && (other.refs.some(q => q.i === i) || i === 2) &&
            /^(record|letter|night|book|gazette)-/.test(other.key)) rest.add(other);
      }
      // 小传的心法和实录共用这份目录。书中出场的人未必在该卷留过原话。
      for (const book of books) if (book.cast.includes(i)) rest.add(docs.get('book-' + (book.i + 1)));
    }
    const list = [...matches].map(t => docs.get(t.key));
    const head = list.length ? '<div class="jrRelated"><button data-read="' + esc(list[0].key) + '"><span>' +
      (member ? '<small>故事串读</small>' : '串读 · ') + esc(list[0].title) + '</span>' +
      icon('arrow') + '</button></div>' : '';
    const related = [...list.slice(1), ...rest];
    if (!related.length) return head;
    if (member) return head + profileFold('其他篇目', related.length + ' 篇', linkGroups(related, 'member'));
    // 一篇直接给出题名。小志从原笺房名和列传进入，不另占一排。
    if (!head && related.length === 1) return links(related);
    return head + '<details class="jrAlso jrMoreStories"><summary>' + icon('book') +
      '<b>更多相关故事</b><small>' + related.length + ' 篇</small>' + icon('chevron') +
      '</summary>' + linkGroups(related, 'end') + '</details>';
  }
  function continuation(key) {
    const doc = library().docs.get(key);
    if (!doc?.after) return '';
    return '<div class="jrRelated">' + storyLink(doc.after.key, '看同游图 · ' + doc.after.title) + '</div>';
  }
  function highlight(key) {
    const t = library().docs.get(key)?.related.values().next().value;
    return t ? '<div class="jrRelated">' + storyLink(t.key, '串读 · ' + t.title) + '</div>' : '';
  }
  function proofSummary(title, count, meta = '') {
    const size = typeof count === 'number' ? count + ' 条' : count;
    return `<summary>${icon('book')}<span><b>${esc(title)}</b>${size ? '<em>' + esc(size) + '</em>' : ''}
      ${meta ? '<small>' + esc(meta) + '</small>' : ''}</span>
      <span class="jrFold"><span>展开</span><span>收起</span>${icon('arrow')}</span></summary>`;
  }
  function recordCount(total, gifts) {
    if (!gifts) return total;
    return (total > gifts ? (total - gifts) + ' 条原笺 · ' : '') + gifts + ' 笔赠礼';
  }
  // 沿用各卷的引文顺序和时间。选录可复制原笺，跨场逐条标明，来客不冒用门人署名。
  function proof(rows, {className = '', title = '当时的原笺', tail = '', open = false, roomLinks = false, currentMember, interactive = true} = {}) {
    if (!rows.length) return '';
    const refs = rows.map(q => q.p ? {
      ...(q.type === '本人弹幕' ? {i:q.p.i} : {guest:q.type}), time:q.t, room:q.r, text:q.m, tag:q
    } : q);
    const days = new Set(refs.map(q => q.time.slice(0, 10)));
    const rooms = new Set(refs.map(q => q.room));
    const date = days.size === 1 ? refs[0].time.slice(0, 10).replaceAll('-', '.') : days.size + ' 天';
    // 改名不等于换房。署名栏仍列出各条原笺所记的房名。
    const ids = new Set(refs.map(q => q.rid || roomId(q.room) || q.room));
    const place = rooms.size === 1 ? refs[0].room : ids.size === 1 ? JMTian.room([...ids][0]) : ids.size + ' 个直播间';
    const options = {
      showRoom: rooms.size > 1, roomLinks, showDate: days.size > 1 || roomLinks,
      sameDay: days.size === 1, currentMember, interactive
    };
    const lines = inkLines(refs, (q, follows) => quoteLine(q, options, follows), q => ({
      uid: people[q.i]?.uid, byline: q.nickname || speaker(q), rid: q.rid, room: q.room,
      time: q.time, key: q.key, gift: q.gift
    }));
    const gifts = refs.filter(q => q.gift).length;
    return `<details class="jrProof${className ? ' ' + esc(className) : ''}"${open ? ' open' : ''}>
      ${proofSummary(gifts ? '现场记录' : title, recordCount(refs.length, gifts), [place, date].filter(Boolean).join(' · '))}
      <div class="jrLog">${lines}</div>${tail}</details>`;
  }
  // 同游图会拦截冒泡，在捕获阶段只观察主动展开。检索直达仍由命中句自己定位。
  document.addEventListener('click', event => {
    const summary = event.target.closest('.jrProof > summary, .jrAlso:not([data-jr-group]) > summary');
    if (!summary || summary.parentElement.open) return;
    requestAnimationFrame(() => {
      const fold = summary.parentElement;
      if (!fold?.open) return;
      // 其他篇目可能先列分类。只露出第一组的标题，不展开其中的链接。
      const first = fold.classList.contains('jrAlso')
        ? summary.nextElementSibling?.querySelector('summary, button')
        : fold.querySelector('.jrLine blockquote, .jrSignature blockquote') || summary.nextElementSibling;
      if (!first) return;
      const top = summary.getBoundingClientRect().top;
      const box = first.getBoundingClientRect();
      // 滚动区已给底部翻页栏留了空间，判断遮挡时也要扣掉这段。
      const pane = summary.closest('#inner, .jgBody, .jmFilmBody');
      const bottom = pane ? Math.min(innerHeight, pane.getBoundingClientRect().bottom -
        (parseFloat(getComputedStyle(pane).scrollPaddingBottom) || 0)) : innerHeight;
      if (box.bottom > bottom && top < bottom)
        first.scrollIntoView({block: 'nearest', behavior: 'instant'});
    });
  }, {capture:true});
  function letterProof(item, line) {
    const rows = selectedLines(item, true);
    return rows.length < 2 ? '' : proof(rows.map(q => ({ ...q, key:q.tag === line })));
  }
  function peak(id) {
    const doc = library().docs.get('peak-' + id);
    return doc ? proof(doc.refs) + more(doc.key) : '';
  }
  // 只在编好的正文和原话里找位置；用户输入不作为正则或 HTML。
  function marked(text, terms, clip = false) {
    const words = terms.flat().filter(Boolean).sort((a,b) => b.length - a.length);
    // 检索会合并全半角并跳过空白。按原字截取，保留原话里的标点、空格和表情。
    const chars = Array.from(text), source = [];
    let key = '';
    for (const [i, ch] of chars.entries()) {
      key += compact(ch);
      while (source.length < key.length) source.push(i);
    }
    const hits = new Map();
    for (let i = 0; i < key.length;) {
      const word = words.find(w => key.startsWith(w, i) && jmWordBoundary(key, w, i));
      if (word) hits.set(source[i], source[i + word.length - 1] + 1);
      i += word?.length || 1;
    }
    const first = hits.keys().next().value ?? 0;
    const start = clip ? Math.max(0, first - 13) : 0;
    const end = clip ? Math.min(chars.length, start + 64) : chars.length;
    let html = start ? '…' : '';
    for (let pos = start; pos < end;) {
      const next = hits.get(pos) || pos + 1;
      const part = esc(chars.slice(pos, next).join(''));
      html += hits.has(pos) ? '<mark>' + part + '</mark>' : part;
      pos = next;
    }
    return html + (end < chars.length ? '…' : '');
  }
  // 只给命中过的卷建立分折索引。补笺按签名关联全站原话，署名、摘录和行号仍以本折为准。
  function sceneIndex(t, lines) {
    return t.scenes.map(([, name, text, ...keys], i) => {
      const story = narration(text);
      const body = [story, ...keys.map(k => turns[k]?.[1])].join(' ');
      const refs = t.sheets[i];
      const quotes = refs.map(q => [speaker(q), q.text, q.room, q.rid, q.time].join(' '));
      return {
        name, story, body, refs, nameKey:compact(name), bodyKey:compact(body),
        full:compact([name, body, ...quotes].join(' ')),
        sources:refs.map(q => lines.get(signature(q))),
        signatures:refs.map(q => q.nickname && compact(q.nickname))
      };
    });
  }
  function matchesFor(requested, terms, hits) {
    const {docs, lines} = library();
    const test = key => jmMatches(key, terms);
    const rank = key => key === requested ? 100 : test(key) ? 60 : 0;
    const results = [];
    for (const d of docs.values()) {
      if (d.key.startsWith('member-')) continue;
      const quote = d.refs.find(q => hits.has(q));
      if (!quote && !test(d.search)) continue;
      const t = d.thread;
      const titleRank = rank(d.titleKey ??= compact(d.title));
      let score = titleRank, title = label(d), key = d.key, hit, excerpt;
      if (t) {
        let best = 0;
        excerpt = t.lead;
        const leadMatch = terms.length > 1 && test(t.leadKey ??= compact(t.lead));
        d.scenes ??= sceneIndex(t, lines);
        d.scenes.forEach((scene,i) => {
          const { name, story, body, refs } = scene;
          const line = quote ? scene.sources.findIndex(q => hits.has(q)) : -1;
          const signed = scene.signatures.indexOf(requested);
          const nameRank = rank(scene.nameKey);
          const inBody = test(scene.bodyKey);
          const weight = nameRank || (signed >= 0 ? 55 : inBody ? 42 : line >= 0 ? 37 : test(scene.full) ? 24 : 0);
          if (weight <= best) return;
          best = weight;
          score = Math.max(score, weight);
          if (titleRank || (leadMatch && weight < 60)) return;
          title = '串读 · ' + t.title + ' · ' + t.part(i) + '《' + name + '》';
          key = t.key + '-' + (i+1);
          excerpt = signed >= 0 ? refs[signed].nickname + ' · ' + refs[signed].text : inBody ? body : refs[line]?.text || story;
          // 折名或正文已经可见时，不额外展开猜题答案、原话。
          hit = undefined;
          if (signed >= 0) hit = signed;
          else if (!nameRank && inBody && !test(compact(story))) hit = 'ending';
          else if (!nameRank && !inBody && line >= 0) hit = line;
        });
        score += 6;
      } else {
        const inWords = test(d.wordsKey ??= compact(d.words));
        excerpt = inWords ? d.words : quote?.text || d.words || '';
        if (!score) score = inWords ? 32 : quote ? 20 : 0;
        if (!titleRank && quote && (!inWords || test(compact(quote.text)))) {
          hit = proofHit(d, quote);
          if (hit !== undefined) excerpt = quote.text;
        }
        if (!titleRank && quote && key.startsWith('painting-')) {
          const plate = archive.outings.find(a => a.id === Number(key.slice(9)));
          if (!test(compact([plate.host, plate.alias, plate.place, ...plate.story].join(' ')))) {
            hit = paintingLine(plate, quote);
            if (hit !== undefined) excerpt = quote.text;
          }
        }
      }
      results.push({ key, title, excerpt, score, hit });
    }
    return results.sort((a,b) => b.score - a.score);
  }
  function resultButton(key, hit, content) {
    const attr = hit === undefined ? '' : ' data-jr-hit="' + hit + '"';
    return '<button type="button" data-read="' + esc(key) + '"' + attr + '>' + content + '</button>';
  }
  function resultLinks(rows, terms) {
    return '<div class="jrLinks jrResults">' + rows.map(row => resultButton(row.key, row.hit,
      '<b>' + marked(row.title, terms) + '</b>' +
      (row.excerpt ? '<small>' + marked(row.excerpt, terms, true) + '</small>' : '')
    )).join('') + '</div>';
  }
  function search(text, offset = 0, acceptLine = null) {
    const terms = jmTerms(text);
    if (!terms.length) return '';
    const {lines} = library();
    const requested = compact(text);
    const signed = q => q.nicknameKey === requested ? 1 : 0;
    const hits = [...lines.values()].filter(q => jmMatches(q.search, terms) && (!acceptLine || acceptLine(q)));
    // 只给全站目录加筛选。篇目仍按全部命中排序，翻原话页不影响篇目。
    const titles = acceptLine ? [] : matchesFor(requested, terms, new Set(hits));
    if (!titles.length && !hits.length) return '';
    const options = offset?.lines || {};
    const rooms = new Map();
    const roomKey = q => String(q.rid || q.room);
    if (!acceptLine) for (const q of hits) rooms.set(roomKey(q), q.room);
    const selected = rooms.has(options.room) ? options.room : '';
    const order = options.order || '';
    const relevant = new Set([...rooms].filter(([id, name]) =>
      terms.some(group => group.includes(id) || group.includes(norm(name)))).map(([id]) => id));
    const rank = q => signed(q) * 2 + Number(relevant.has(roomKey(q)));
    const shown = selected ? hits.filter(q => roomKey(q) === selected) : hits;
    shown.sort((a,b) => (!order && rank(b) - rank(a)) ||
      (order === 'new' ? -1 : 1) * a.time.localeCompare(b.time));
    const choice = (value, label, current) => '<option value="' + esc(value) + '"' +
      (value === current ? ' selected' : '') + '>' + esc(label) + '</option>';
    const filters = acceptLine || hits.length < 2 ? '' : '<div class="jrOrder">' +
      '<select aria-label="原笺排序" data-sort>' + choice('', '相关优先', order) +
      choice('new', '最新在前', order) + choice('old', '最早在前', order) + '</select>' +
      (rooms.size > 1 ? '<select aria-label="按房间筛选原笺" data-room>' + choice('', '全部房间', selected) +
        [...rooms].map(([id, name]) => choice(id, name, selected)).join('') + '</select>' : '') + '</div>';
    const block = (group, items, caption, render, first) => {
      if (!items.length) return '';
      const limit = group === 'lines' && !acceptLine ? 12 : 5;
      const nav = (n, text) => '<button data-read-page="' + n + '">' + text + '</button>';
      const last = Math.ceil(items.length / limit) - 1;
      const saved = typeof offset === 'number' ? {page:offset} : offset[group];
      const page = Math.min(saved?.page ?? 0, last);
      const gifts = group === 'lines' ? items.filter(q => q.gift).length : 0;
      const heading = gifts ? '现场记录与出处' : caption;
      return '<details class="jrAlso" data-jr-group="' + group + '" data-jr-page="' + page + '"' +
        ((saved?.open ?? first) ? ' open' : '') + '><summary>' + heading + ' · ' + recordCount(items.length, gifts) +
        '</summary>' + (group === 'lines' ? filters : '') + render(items.slice(page * limit, (page + 1) * limit)) + (last ?
          '<div class="jrPages">' + (page ? nav(page - 1, '上一页') : '') + '<small>' + (page + 1) + ' / ' + (last + 1) +
          '</small>' + (page < last ? nav(page + 1, '下一页') : '') + '</div>' : '') + '</details>';
    };
    return block('titles', titles, '相关篇目', rows => resultLinks(rows, terms), true) +
      block('lines', shown, acceptLine ? '故事里的原笺' : '原笺与出处',
        items => items.map(q => original(q, true, terms)).join(''), hits.length < 5 || !titles.length);
  }
  function cover(t, small = false) {
    if (typeof t.cover === 'string' && t.cover.startsWith('portrait-')) {
      const portrait = archive.portraits.find(p => p.uid === t.cover.slice(9));
      return small ? portrait.thumb : portrait.image;
    }
    const row = archive.outings.find(a => a.id === t.cover);
    return (small && row.mini) || 'assets/' + row.thumb;
  }

  const latest = threads[threads.length - 1];
  $('#inkDoor').insertAdjacentHTML('afterbegin',
    '<div class="homeTitle"><h2>故事新卷</h2><button data-ink-route="directory-stories">全部故事' + icon('arrow') + '</button></div>' +
    '<button class="inkGate jrLatest" data-ink-route="' + latest.key + '">' +
    jmHomeArt('<img alt="" loading="lazy" src="' + esc(jmAsset(cover(latest, true))) + '">') + '<span><small>' + latest.count +
    '</small><b>' + esc(latest.title) + '</b><small class="jrLead">' +
    esc(latest.lead) + '</small></span><em>从头读</em>' + icon('arrow') + '</button>');

  // 书签按卷、折标题保存，旧版的单条记录也能接着读。
  const bookmark = 'jiemen.thread.v1';
  const shelfKey = 'jiemen.reading.v1';
  const shelfStore = progressSlot(shelfKey);
  const lastBook = progressSlot(bookmark);
  const known = key => threads.some(t => t.key === key);
  const favorites = new Set();
  const marks = new Map();
  let recent, warned = false;
  // 卷内重写过的折仍接回原来的位置，旧书签用的是折题。
  const previousTitles = {
    'thread-road': { '劳驾，说两句郊区的': 0, '十秒传完三道警报': 1 },
    'thread-geese': { '谷主也收作业': 2 }
  };
  function readBooks() {
    return shelfStore.sync(data => {
      favorites.clear();
      marks.clear();
      if (Array.isArray(data?.stars)) data.stars.filter(known).forEach(key => favorites.add(key));
      const restore = mark => {
        const t = threads.find(t => t.key === mark?.key);
        if (!t) return;
        const oldIndex = previousTitles[t.key]?.[mark.title];
        const title = t.scenes[oldIndex]?.[1] || mark.title;
        if (t.scenes.some(s => s[1] === title)) marks.set(t.key, title);
      };
      if (Array.isArray(data?.marks)) data.marks.forEach(restore);
      else lastBook.sync(restore);
      recent = [...marks.keys()][marks.size - 1];
    });
  }
  readBooks();
  // 其他标签页可能刚刚收藏或翻折。拿到锁后再读取，只修改本次操作涉及的记录。
  function editBooks(change) {
    function write() {
      readBooks();
      change();
      recent = [...marks.keys()][marks.size - 1];
      const saved = shelfStore.save({stars:[...favorites], marks:[...marks].map(([key,title]) => ({key,title}))});
      lastBook.save(recent ? {key:recent, title:marks.get(recent)} : null);
      if (!saved && !warned) {
        warned = true;
        toast('本机未能保存，收藏和进度仅本页有效');
      }
      reflectBooks();
    }
    if (!navigator.locks) return write();
    navigator.locks.request(shelfKey, write).catch(error => {
      if (error.name === 'SecurityError') write();
      else throw error;
    });
  }
  function save(t, index) {
    const title = t.scenes[index][1];
    if (recent === t.key && marks.get(recent) === title) return;
    editBooks(() => {
      marks.delete(t.key);
      marks.set(t.key, title);
    });
  }
  function progress(key = recent) {
    const t = threads.find(t => t.key === key);
    const index = t?.scenes.findIndex(row => row[1] === marks.get(key)) ?? -1;
    return { t, index };
  }
  // 回到首页再更新，阅读途中不改动弹窗下方的布局。
  const resume = $('#jrContinue');
  function resumeTarget() {
    const { t, index } = progress();
    if (index >= 0) return { key:t.key + '-' + (index+1), label:t.title + ' · ' + t.part(index) };
  }
  function homeBookmark() {
    const saved = resumeTarget();
    resume.hidden = !saved;
    resume.innerHTML = saved ? icon('book') + '<b>接着读</b><span>' +
      esc(saved.label) + '</span>' + icon('arrow') : '';
  }
  resume.onclick = () => {
    const saved = resumeTarget();
    if (saved) open(saved.key);
  };
  homeBookmark();
  // 只在首次排版时调整手记顺序，合卷返回或另一页翻折时不挪动正在看的内容。
  if (!resume.hidden) {
    const issues = $('#shelf .jmIssues');
    $('.jrLatest').after(issues.previousElementSibling, issues);
  }
  pane.addEventListener('close', homeBookmark);
  function resumeCard() {
    const slot = inner.querySelector('.jrResume');
    if (!slot) return;
    const { t, index } = progress();
    const cleared = slot.cleared;
    slot.innerHTML = (index < 0 ? '' :
      '<button data-resume="' + t.key + '-' + (index+1) + '"><small>接着读 · ' +
      t.part(index) + '</small><strong>' + esc(t.title) + '</strong>' + esc(marks.get(t.key)) +
      ' →</button><button data-forget-thread>清除全部进度（' + marks.size + ' 卷）</button>') +
      (cleared ? '<div class="jrUndo"><span role="status">已清除 ' + cleared.size +
        ' 卷进度，收藏保留</span><button data-undo-thread>撤销</button></div>' : '');
  }
  function refreshTools() {
    const t = activeThread();
    if (!t) return;
    const star = inner.querySelector('[data-star-book]');
    star.setAttribute('aria-pressed', favorites.has(t.key));
    star.textContent = favorites.has(t.key) ? '已收藏' : '收藏本卷';
    const quiet = inner.querySelector('[data-quiet]');
    const reading = !!inner.querySelector('.jrQuiet');
    quiet.setAttribute('aria-pressed', reading);
    quiet.textContent = reading ? '退出静读' : '静读';
    const times = inner.querySelector('[data-jr-times]');
    if (times) {
      const visible = !!inner.querySelector('.jrShowTimes');
      times.setAttribute('aria-pressed', visible);
      times.textContent = visible ? '收起时间' : '逐条看时间';
    }
  }
  // 每折只点亮一次称呼。按本折署名和原房号认人，昵称相似也不跨房推断。
  function sceneText(text, refs) {
    const names = new Map();
    for (const q of refs) {
      const p = people[q.i];
      if (p) {
        names.set(p.title, 'member-' + p.uid);
        const nicknames = {
          '1959059':['曼巴哥'], '142202974':['徐哥','徐凤年'], '1264107':['CS 哥'],
          '1220511':['纸飞机'], '1229036':['电玩哥']
        };
        for (const alias of nicknames[p.uid] || []) names.set(alias, 'member-' + p.uid);
      }
      const j = archive.heroines.findIndex(a => a.room === q.rid);
      if (j < 0) continue;
      const host = JMAlbums.host(j);
      names.set(host, 'river' + (j+1));
      if (host === '英梓') names.set('英子', 'river1');
    }
    const shown = new Set();
    function withNames(line) {
      let result = '', start = 0;
      for (let i = 0; i < line.length; i++) {
        for (const [name,key] of names) {
          if (!name || shown.has(key) || !line.startsWith(name,i)) continue;
          result += esc(line.slice(start,i)) + '<button class="jrName" data-jr-person="' + key +
            '" aria-expanded="false" aria-label="认识' + esc(name) + '">' + esc(name) + '</button>';
          start = i + name.length;
          i = start-1;
          shown.add(key);
          break;
        }
      }
      return result + esc(line.slice(start));
    }
    // 正文有倒叙，照讲述次序在换房时标明出处。整折在同一间时不重复标注。
    const showRooms = new Set(refs.map(q => q.rid)).size > 1;
    const host = q => q.rid === '3903192' ? '灿哥' : JMTian.room(q.rid) || q.room;
    const showDays = new Set(refs.map(q => q.time.slice(0,10))).size > 1;
    let lastRoom, lastDay;
    // 同一人连续的几条短句共用一次署名。时间只在逐条对照时占用版面。
    // 遇到叙述、换人、换房或换日就另起一段。折末原笺按原始记录完整展示。
    function speech(group) {
      const q = group[0];
      const day = q.time.slice(0,10);
      const labels = [];
      if (showDays && day !== lastDay) labels.push(day.slice(5).replace('-', '月') + '日');
      if (showRooms && (lastRoom !== q.rid || day !== lastDay)) labels.push(host(q) + '的直播间');
      const room = labels.length ? '<div class="jrSceneRoom">' + esc(labels.join(' · ')) + '</div>' : '';
      lastRoom = q.rid;
      lastDay = day;
      const phrases = group.map(line => {
        // 只在有正文时省略尾引，纯转引保留原样。
        const reply = line.text.replace(/(.+)@[^：]+：.*$/, '$1');
        const words = reply.trim() ? reply : line.text;
        return '<span class="jrPhrase"><time datetime="' + esc(line.time.replace(' ', 'T')) + '+08:00">' +
          line.time.slice(11) + '</time><span>' + esc(words) + '</span></span>';
      });
      return room + '<p class="jrSpeech">' + speakerFace(q) + '<span class="jrVoice">' + withNames(speaker(q)) +
        '</span><span class="jrWords">' + phrases.join('') + '</span></p>';
    }
    const lines = [];
    let group;
    for (const line of text.split('\n')) {
      if (!dialogueTime.test(line)) {
        lines.push(line);
        group = null;
        continue;
      }
      const rows = refs.filter(row => row.time.slice(11) === line);
      if (!rows.length || rows.some(q => q.time !== rows[0].time || q.rid !== rows[0].rid))
        throw new Error('请核对串读对话时刻 ' + line);
      for (const row of rows) {
        const prior = group?.[0];
        if (!prior || prior.i !== row.i || prior.rid !== row.rid ||
            prior.time.slice(0,10) !== row.time.slice(0,10) || speaker(prior) !== speaker(row)) {
          group = [];
          lines.push(group);
        }
        group.push(row);
      }
    }
    return lines.map(line => {
      if (Array.isArray(line)) return speech(line);
      return '<p' + (inkCited(line, refs) ? ' class="jrCited"' : '') + '>' + withNames(line) + '</p>';
    }).join('');
  }
  function introduce(b) {
    const section = b.closest('section');
    const close = b.getAttribute('aria-expanded') === 'true';
    section.querySelector('.jrBio')?.remove();
    section.querySelector('.jrName[aria-expanded=true]')?.setAttribute('aria-expanded','false');
    if (close) {
      b.focus({preventScroll:true});
      return b.scrollIntoView({block:'nearest', behavior:'instant'});
    }
    const key = b.dataset.jrPerson;
    let bio;
    if (key.startsWith('member-')) {
      const p = people[uidIndex.get(key.slice(7))];
      bio = '<img loading="lazy" alt="" src="' + esc(jmAsset(p.face)) + '"><b>' + esc(p.title === p.dao ? p.title : p.title + ' · ' + p.dao) +
        '</b><small>' + esc(p.profileId ? p.pos : p.n) + '</small><p>' + esc(p.story) + '</p>' + button(key,'读小传') +
        button('threads-' + p.uid,'看相关故事');
    } else {
      const j = Number(key.slice(5))-1;
      const a = archive.heroines[j];
      bio = '<b>' + esc(a.who) + '</b><small>' + esc(a.place + ' · 房间 ' + a.room) + '</small><p>' +
        esc(a.lead) + '</p>' + button(key,'读列传') + button('peak-' + a.room,'看直播间小志');
    }
    b.setAttribute('aria-expanded','true');
    b.closest('p').insertAdjacentHTML('afterend','<aside class="jrBio" tabindex="-1"><button data-bio-close aria-label="收起人物介绍">×</button>' + bio + '</aside>');
    const note = section.querySelector('.jrBio');
    note.focus({preventScroll:true});
    note.scrollIntoView({block:'nearest',behavior:'instant'});
  }
  const threadRoute = /^(thread-[a-z]+)(?:-([1-9]\d*))?$/;
  function activeThread() {
    const key = inner.querySelector('.jrBook[data-thread]')?.dataset.thread;
    return threads.find(t => t.key === key);
  }
  // 在原有标题栏选折，不另外占用正文。小传或实录返回后，标题栏也要恢复。
  function chapterPicker(t) {
    const label = $('#panelName');
    label.innerHTML = '<span class="jrTitle" aria-hidden="true">' + esc(t.title) +
      '</span><span class="jrPart" aria-hidden="true"></span>' +
      '<select data-jr-jump><option value="" disabled>选读章节</option><option value="-1">卷首 · ' +
      esc(t.title) + '</option>' + t.scenes.map((row,i) => '<option value="' + i + '">' +
        t.part(i) + ' · ' + esc(row[1]) + '</option>').join('') + '<option value="shelf">串读书架</option></select>';
    const picker = label.querySelector('select');
    picker.selectedIndex = 0;
    picker.onchange = () => {
      const value = picker.value;
      picker.selectedIndex = 0;
      if (value === 'shelf') return returnToShelf();
      jump(Number(value));
    };
    updateChapter(t, Number(threadRoute.exec(currentPane.route)?.[2] || 0) - 1);
  }
  function updateChapter(t, index) {
    const part = index < 0 ? '卷首' : t.part(index);
    const label = $('#panelName .jrPart');
    if (label.textContent === part) return;
    label.textContent = part;
    const picker = $('#panelName [data-jr-jump]');
    picker.title = t.title + ' · ' + part + '，选读章节';
    picker.setAttribute('aria-label', picker.title);
  }
  function scrollToReading(target, block = 'start') {
    target.scrollIntoView({block, behavior:'instant'});
    // 长屏可同时容纳两折。程序跳折后即使已经触底，也保留读者点选的那一折。
    const book = target.closest('.jrBook');
    book.readingTop = inner.scrollTop;
    rememberPaneReading(book, target);
  }
  function trackScene(t, index) {
    // 在同一条历史记录上同步分享、刷新与续读。回到卷首仍保留上次读到的折。
    const route = index < 0 ? t.key : t.key + '-' + (index+1);
    if (currentPane.route !== route) JMNav.panel(route, true);
    updateChapter(t, index);
    if (index >= 0) save(t, index);
  }
  function jump(index) {
    const t = activeThread();
    if (!t) return;
    if (index === -1) {
      inner.scrollTop = 0;
      inner.querySelector('.jrBook').readingAnchor = null;
      trackScene(t, -1);
      return $('#panelName [data-jr-jump]').focus({preventScroll:true});
    }
    const section = inner.querySelectorAll('.jrBook section')[index];
    if (!section) return;
    scrollToReading(section);
    section.focus({preventScroll:true});
    trackScene(t, index);
  }
  // 同卷的章节链接和后退操作沿用当前正文，保留静读、展开的原笺和焦点定位。
  function restoreScene(key) {
    const match = threadRoute.exec(key);
    if (!match) return false;
    const t = activeThread();
    const index = Number(match[2] || 0) - 1;
    if (!t || t.key !== match[1] || index >= t.scenes.length) return false;
    jump(index);
    return true;
  }
  function setQuiet(book, quiet) {
    book.classList.toggle('jrQuiet', quiet);
    if (quiet) book.classList.remove('jrShowTimes');
    for (const name of book.querySelectorAll('.jrName')) name.disabled = quiet;
    refreshTools();
  }
  function refreshShelf(shelf, position) {
    const {active} = position;
    const {jrCard, read} = active.dataset;
    const anchor = jrCard ? '[data-jr-card="' + jrCard + '"]' :
      read ? '[data-read="' + CSS.escape(read) + '"]' : active.closest('.jrResume') ? '[data-resume]' : null;
    const top = el => el.getBoundingClientRect().top - shelf.getBoundingClientRect().top;
    const previous = anchor && top(active);
    shelf.refresh();
    if (!anchor) return;
    const next = shelf.querySelector(anchor) || shelf.querySelector('[data-undo-thread]');
    position.active = next || shelf.querySelector('[data-mode][aria-pressed=true]');
    if (next && position.scroll > 0) position.scroll += top(next) - previous;
  }
  function reflectBooks() {
    if (!pane.open) return homeBookmark();
    const shelf = inner.querySelector('.jrShelf');
    if (shelf) {
      const position = {active:document.activeElement, scroll:inner.scrollTop};
      refreshShelf(shelf, position);
      inner.scrollTop = position.scroll;
      if (position.active !== document.activeElement) position.active.focus({preventScroll:true});
    }
    const t = activeThread();
    if (t && inner.querySelector('[data-star-book]').getAttribute('aria-pressed') !== String(favorites.has(t.key)))
      refreshTools();
  }
  window.addEventListener('storage', e => {
    if ((e.key === shelfKey || e.key === null) && readBooks()) reflectBooks();
  });
  inner.addEventListener('jm:resume', e => {
    const shelf = inner.querySelector('.jrShelf');
    if (shelf) refreshShelf(shelf, e.detail);
    const book = inner.querySelector('.jrBook[data-thread]');
    if (book) {
      book.readingTop = e.detail.scroll;
      book.readingAnchor = null;
      requestAnimationFrame(() => {
        if (pane.open && inner.contains(book)) rememberPaneReading(book);
      });
      chapterPicker(activeThread());
    }
    refreshTools();
  });
  inner.addEventListener('scroll', () => {
    if (!pane.open || !currentPane?.route?.startsWith('thread-') || location.hash !== '#' + currentPane.route) return;
    const t = activeThread();
    if (!t) return;
    const book = inner.querySelector('.jrBook');
    const top = inner.scrollTop, previous = book.readingTop;
    if (previous === top || (book.readingAnchor && book.readingAnchor.width !== inner.clientWidth)) return;
    book.readingTop = top;
    rememberPaneReading(book);
    if (top < 1) return trackScene(t, -1);
    const bottom = inner.scrollHeight - inner.clientHeight - top <= 2;
    // 收起原笺可能让浏览器把滚动位置向上夹到新的卷底，不能算成读到了末折。
    if (bottom && top < previous) return;
    const edge = inner.getBoundingClientRect().top + inner.clientHeight * 0.32;
    const sections = [...inner.querySelectorAll('.jrBook section')];
    // 短末折无法滚到上方三分之一处。到卷底时最后一折优先。
    let index = sections.length - 1;
    if (!bottom) {
      while (index >= 0 && sections[index].getBoundingClientRect().top > edge) index--;
    }
    trackScene(t, index);
  }, {passive:true});
  function returnToShelf() {
    if (frames[frames.length - 1]?.route?.startsWith('threads')) return backPane();
    // 刷新或连读下卷后沿原来的历史项回书架，复用该项的筛选、位置与焦点。
    const depth = shelfDepth(history.state?.jm?.trail);
    if (depth) return history.go(-depth);
    return shelves('threads');
  }
  inner.addEventListener('click', e => {
    if (e.target.closest('[data-jr-shelf]')) return returnToShelf();
    const person = e.target.closest('[data-jr-person]');
    if (person) return introduce(person);
    const close = e.target.closest('[data-bio-close]');
    if (close) return introduce(close.closest('section').querySelector('.jrName[aria-expanded=true]'));
    const step = e.target.closest('[data-jr-step]');
    if (step) return jump(-1);
    const star = e.target.closest('[data-star-book]');
    if (star) {
      const t = activeThread();
      if (!t) return;
      const adding = !favorites.has(t.key);
      return editBooks(() => {
        if (adding) favorites.add(t.key);
        else favorites.delete(t.key);
      });
    }
    if (e.target.closest('[data-jr-times]')) {
      const book = inner.querySelector('.jrBook');
      if (book.classList.contains('jrQuiet')) setQuiet(book, false);
      book.classList.toggle('jrShowTimes');
      return refreshTools();
    }
    if (e.target.closest('[data-quiet]')) {
      const book = inner.querySelector('.jrBook');
      return setQuiet(book, !book.classList.contains('jrQuiet'));
    }
    const slot = e.target.closest('.jrResume');
    if (!slot) return;
    const b = e.target.closest('[data-resume]');
    if (b) return open(b.dataset.resume);
    if (e.target.closest('[data-forget-thread]')) {
      editBooks(() => {
        slot.cleared = new Map(marks);
        marks.clear();
      });
    } else if (e.target.closest('[data-undo-thread]')) {
      editBooks(() => {
        // 撤销期间其他标签页新读到的折仍然优先。
        const newer = new Map(marks);
        marks.clear();
        for (const [key,title] of slot.cleared) if (!newer.has(key)) marks.set(key,title);
        for (const [key,title] of newer) marks.set(key,title);
        delete slot.cleared;
      });
    }
  });
  const modes = { all:'全部', fresh:'新卷', timeline:'编年', stars:'收藏', read:'读过' };
  // 书架按折查找。同一卷的不同折分别提到两个词时，不算同一处命中。
  const shelfIndex = new WeakMap();
  function indexedBook(t) {
    let index = shelfIndex.get(t);
    if (index) return index;
    const intro = jmFields([t.title, t.lead]);
    const scenes = t.scenes.map(([when,name,text], i) => {
      const body = narration(text);
      const lines = t.sheets[i].map(q => {
        const parts = [speaker(q), q.nickname, q.room, q.rid, q.text, q.time].filter(Boolean);
        return { q, key:jmFields([...parts,...jmDateWords(q.time.slice(0,10))]) };
      });
      const key = [intro,jmFields([name,when,body]),...lines.map(line => line.key)].join('\n');
      return {key, body, lines};
    });
    index = {intro,scenes};
    shelfIndex.set(t,index);
    return index;
  }
  function shelfExcerpt(t, i, terms) {
    if (i < 0) return marked(t.lead,terms,true);
    const {body,lines} = indexedBook(t).scenes[i];
    const visible = key => terms.some(words => jmMatches(key, [words]));
    const text = compact(body);
    if (jmMatches(text,terms)) return marked(body,terms,true);
    let match = lines.find(row => jmMatches(row.key,terms));
    if (!match && visible(text)) return marked(body,terms,true);
    match ??= lines.find(row => visible(row.key));
    if (!match) return marked(t.lead,terms,true);
    const {q} = match;
    const place = [q.time.slice(0,10),q.room,speaker(q)].filter(Boolean).join(' · ');
    return '<small class="jrMatch">' + marked(place,terms) + '</small>' +
      '原笺 · ' + marked(q.text,terms,true);
  }
  function shelfFilter(books, terms) {
    if (!terms.length) return null;
    const hits = new Map();
    for (const t of books) {
      const {intro,scenes} = indexedBook(t);
      hits.set(t, {
        intro:jmMatches(intro,terms),
        scenes:scenes.map(scene => jmMatches(scene.key,terms))
      });
    }
    return hits;
  }
  function shelves(key) {
    const otherDocs = [...library().docs.values()].filter(d => !/^(member|thread)-/.test(d.key));
    const [, uid, other] = key.split('-');
    const remembered = history.state?.jm?.key === key ? history.state.shelf : null;
    const initialMode = Object.hasOwn(modes, remembered?.mode) ? remembered.mode : 'all';
    const pick = (name, selected, title) => '<select aria-label="' + title + '" data-cast="' + name + '">' +
      '<option value="">' + title + '</option>' + people.map(p =>
        '<option value="' + p.uid + '"' + (String(p.uid) === selected ? ' selected' : '') + '>' + esc(p.title) + '</option>'
      ).join('') + '</select>';
    openPane('<article class="jrBook jrShelf"><h2>从头读<small>共' + hanNumber(threads.length) +
      '卷</small></h2><p><span>初来先读杰哥请咖啡。</span>选两人看同篇原笺。</p>' +
      '<div class="jrPairClips"></div>' +
      '<div class="jrResume"></div><div class="jrModes">' +
      Object.entries(modes).map(([id,name]) => '<button data-mode="' + id + '" aria-pressed="' + (id === initialMode) + '">' + name + '</button>').join('') +
      '</div><div class="jrFilters"><div class="jrLookup jmListSearch">' + icon('search') +
      '<input type="search" maxlength="90" enterkeyhint="search" aria-label="搜卷名、折名、故事和原笺" placeholder="搜卷名、折名和原笺" autocomplete="off">' +
      '<button data-clear-word hidden>清空</button></div>' +
      '<div class="jrPick">' + pick('first', uid, '全部门人') + pick('second', other, '再选一人') +
      '</div></div><div class="jrResult"><small class="jrCount" role="status"></small><button data-clear-shelf hidden>重置</button></div>' +
      '<div class="jrCards"></div><div class="jrOthers"></div></article>', '故事串读', false, key);
    const shelf = inner.querySelector('.jrShelf');
    const [first,second] = shelf.querySelectorAll('[data-cast]');
    const input = shelf.querySelector('.jrLookup input');
    const clearWord = shelf.querySelector('[data-clear-word]');
    const reset = shelf.querySelector('[data-clear-shelf]');
    input.value = typeof remembered?.q === 'string' ? remembered.q.slice(0,90) : '';
    const more = shelf.querySelector('.jrOthers');
    const openGroups = () => [...more.querySelectorAll('details[open] summary span')].map(el => el.textContent);
    const selectedMode = () => shelf.querySelector('[data-mode][aria-pressed=true]').dataset.mode;
    function remember(entry) {
      JMNav.rememberList('shelf', {mode:selectedMode(), q:input.value, groups:openGroups()}, entry);
    }
    // 按当前视图统计两人都有发言的折或篇。卷数按卷去重，编年逐折计数。
    const together = (rows, ids) => ids.every(i => rows.some(q => q.i === i));
    function partners(books, docs, timeline, firstChanged) {
      const who = uidIndex.get(first.value);
      const choices = who == null ? [] : people.filter(p => p.i !== who).map(p => {
        const match = rows => together(rows, [who, p.i]);
        const count = books.reduce((n,t) => n + (timeline ? t.sheets.filter(match).length : Number(t.sheets.some(match))), 0);
        const more = docs.filter(d => match(d.refs)).length;
        const hint = (count ? count + (timeline ? '折' : '卷') : '') + (more ? more + '篇' : '');
        return { p, count, more, hint };
      }).sort((a,b) => b.count - a.count || b.more - a.more);
      const available = choices.some(c => c.hint);
      const selected = second.value;
      second.replaceChildren(new Option('再选一人', ''));
      for (const {p,hint} of choices) {
        // 切换视图或打开旧链接时保留所选两人，即使当前没有结果，也能手动清除筛选。
        const chosen = String(p.uid) === selected && (!firstChanged || !!hint);
        // 已选数量显示在下方，窄屏选框给人名留足空间。
        const option = new Option(p.title + (!chosen && hint ? ' · ' + hint : ''), p.uid);
        option.disabled = !hint && !chosen;
        second.append(option);
        if (chosen) option.selected = true;
      }
      second.disabled = !available && !second.value;
      if (first.value && second.disabled) second.options[0].text = '暂无同篇门人';
    }
    function render(firstChanged = false) {
      const mode = selectedMode();
      const clear = shelf.querySelector('[data-forget-thread]');
      if (clear) clear.hidden = mode !== 'read';
      let books = threads;
      if (mode === 'stars') books = threads.filter(t => favorites.has(t.key));
      if (mode === 'fresh') books = threads.slice(-12).reverse();
      if (mode === 'read') books = [...marks.keys()].reverse().map(key => threads.find(t => t.key === key)).filter(Boolean);
      const terms = jmTerms(input.value);
      clearWord.hidden = !input.value;
      reset.hidden = !(first.value || mode !== 'all');
      const hits = shelfFilter(books, terms);
      const chapters = hits ? books.map(t => ({
        sheets:t.sheets.filter((_, i) => hits.get(t).scenes[i])
      })) : books;
      const related = !hits && mode === 'all';
      partners(chapters, related ? otherDocs : [], mode === 'timeline', firstChanged);
      shelf.querySelector('.jrPairClips').innerHTML = related && second.value ?
        JMTopics.pairLink([first.value,second.value]) : '';
      const ids = [first.value, second.value].filter(Boolean).map(uid => uidIndex.get(uid));
      const match = rows => together(rows, ids);
      const matches = t => t.sheets.flatMap((sheet,i) => {
        // 执笔席没有本人原笺，单独查阅时可读他给泰妍留座的那一折。
        const author = ids.length === 1 && ids[0] === 2 && t.scenes[i][3] === 'painting-49';
        return (match(sheet) || author) && (!hits || hits.get(t).scenes[i]) ? [i] : [];
      });
      const choices = new Map(books.map(t => [t, matches(t)]));
      const list = books.filter(t => choices.get(t).length);
      const title = text => hits ? marked(text, terms) : esc(text);
      const cards = shelf.querySelector('.jrCards');
      let message;
      if (mode === 'timeline') {
        const entries = list.flatMap(t => choices.get(t).map(i => ({t, i, date:t.sheets[i][0].time})))
          .sort((a,b) => a.date.localeCompare(b.date));
        // 仅在整组原话相同时合看，保留各折原有入口。
        const groups = new Map();
        for (const entry of entries) {
          const code = JSON.stringify(entry.t.sheets[entry.i].map(signature).sort());
          if (!groups.has(code)) groups.set(code, []);
          groups.get(code).push(entry);
        }
        cards.innerHTML = [...groups.values()].map(group => group.map(({t,i,date},j) => {
          const route = t.key + '-' + (i+1);
          const note = group.length > 1 ? ' · 同组原笺 ' + (j+1) + '/' + group.length : '';
          return '<button data-jr-card="' + route + '" data-read="' + route + '"><span><small>' +
            date.slice(0,10) + note + ' · ' + title(t.title) + '</small><b>' + title(t.scenes[i][1]) +
            '</b>' + (hits ? shelfExcerpt(t,i,terms) : group.length > 1 ? '' :
              esc(narration(t.scenes[i][2]).split('\n')[0].slice(0,60))) + '</span></button>';
        }).join('')).join('');
        message = entries.length + ' 折，按各折最早一条原笺排序';
      } else {
        cards.innerHTML = list.map(t => {
          const lastRead = mode === 'read' ? progress(t.key).index : -1;
          const scenes = choices.get(t);
          const specific = ids.length || (hits && !hits.get(t).intro);
          const index = specific && !scenes.includes(lastRead) ? scenes[0] : lastRead;
          const route = index < 0 ? t.key : t.key + '-' + (index+1);
          const hint = index < 0 ? '共' + t.count : t.part(index) + ' · ' + title(t.scenes[index][1]);
          return '<button data-jr-card="' + t.key + '" data-read="' + route + '"><img loading="lazy" alt="" src="' + esc(jmAsset(cover(t,true))) +
            '"><span><small>卷' + numeral(threads.indexOf(t)) + ' · ' + hint + '</small><b>' + title(t.title) +
            '</b>' + (hits ? shelfExcerpt(t,index,terms) : esc(t.lead)) + '</span></button>';
        }).join('');
        message = list.length + ' 卷';
      }
      if (hits && list.length && mode !== 'timeline') message += ' · 按卷列出，可切换编年看各折';
      const docs = ids.length && related ? otherDocs.filter(d =>
        match(d.refs) || (ids.length === 1 && ids[0] === 2 && d.cast.has(2))) : [];
      more.innerHTML = docs.length ? '<h3>其他相关篇目 · ' + docs.length + '</h3>' + linkGroups(docs, 'shelf') : '';
      if (docs.length) message = (list.length ? message + ' · 另有 ' : '暂无串读，可读相关篇目 ') + docs.length + ' 篇';
      if (!list.length && !docs.length) {
        if (hits) message = '本次没有找到，请换一个词或清空条件。';
        else if (mode !== 'all' && ids.length) message = '「' + modes[mode] + '」中暂无匹配，试试「全部」。';
        else if (ids.length === 2) message = '暂无两人都留过原笺的篇目，试试换一位。';
        else message = mode === 'stars' ? '还没有匹配的收藏，在故事卷首点「收藏本卷」。' :
          mode === 'read' ? '暂无匹配的续读记录。' : '没有匹配的串读，试试换一位。';
      } else if (ids.length === 2) message += ' · 同篇收有两人的原笺，未必有对话';
      if (ids.includes(2)) {
        const reason = people[2].title + '是执笔人，未留本人原笺，请单独查阅。';
        message = ids.length === 2 ? reason : message + (message.endsWith('。') ? '' : ' · ') + reason;
      }
      shelf.querySelector('.jrCount').textContent = message;
    }
    let composing = false;
    input.addEventListener('compositionstart', () => { composing = true; });
    input.addEventListener('compositionend', () => { composing = false; render(); });
    input.addEventListener('input', e => {
      if (!composing && !e.isComposing) render();
    });
    input.addEventListener('keydown', e => {
      if (e.isComposing || composing) return;
      if (e.key === 'Escape' && input.value) {
        e.preventDefault();
        clearWord.click();
      } else if (e.key === 'Enter' || e.key === 'ArrowDown') {
        e.preventDefault();
        shelf.querySelector('.jrCards button')?.focus();
      }
    });
    clearWord.onclick = () => {
      input.value = '';
      render();
      remember();
      input.focus({preventScroll:true});
    };
    reset.onclick = () => {
      first.value = second.value = input.value = '';
      for (const b of shelf.querySelectorAll('[data-mode]')) b.setAttribute('aria-pressed', b.dataset.mode === 'all');
      render();
      JMNav.panel('threads', true);
      remember();
      shelf.querySelector('[data-mode="all"]').focus({preventScroll:true});
    };
    shelf.addEventListener('change', e => {
      if (!e.target.matches('[data-cast]')) return;
      if (!first.value || first.value === second.value) second.value = '';
      render(e.target === first);
      JMNav.panel(['threads', first.value, second.value].filter(Boolean).join('-'), true);
      remember();
    });
    shelf.addEventListener('click', e => {
      const entry = e.target.closest('[data-read],[data-resume],.jmClipLink');
      if (entry) return remember(entry);
      const button = e.target.closest('[data-mode]');
      if (!button) return;
      for (const b of shelf.querySelectorAll('[data-mode]')) b.setAttribute('aria-pressed', b === button);
      render();
      remember();
    });
    shelf.refresh = (groups = openGroups()) => {
      resumeCard();
      render();
      for (const name of more.querySelectorAll('summary span'))
        if (groups.includes(name.textContent)) name.closest('details').open = true;
    };
    shelf.refresh(remembered?.groups);
    JMNav.restoreList(remembered);
  }
  function shelfDepth(trail = []) {
    let i = trail.length - 1;
    while (i >= 0 && threadRoute.test(trail[i])) i--;
    return trail[i]?.startsWith('threads') ? trail.length - i : 0;
  }
  function open(key) {
    const [, base, number] = threadRoute.exec(key) || [];
    const t = threads.find(row => row.key === base);
    if (number && !t?.scenes[Number(number)-1]) return;
    focusId = -1;
    if (!t) {
      const [root, ...ids] = key.split('-');
      if (root !== 'threads' || ids.some(id => !uidIndex.has(id)) || new Set(ids).size !== ids.length) return;
      return shelves(key);
    }
    const {docs} = library();
    const paragraphs = text => esc(text).split('\n').join('</p><p>');
    // 阅读时只保留正文和出处。旁篇归到卷末，重复引用只在首次出现的那一折列出。
    const seen = new Set();
    const extras = [];
    const scenes = t.scenes.map(([time, name, story, ...keys], i) => {
      const quiz = keys.find(key => turns[key]);
      const stamp = time.replace(/^尾声 · /, '').split(' · ').map(esc).join('</span> <span>');
      const related = [];
      for (const key of keys) {
        if (key === quiz || seen.has(key)) continue;
        seen.add(key);
        related.push(docs.get(key));
      }
      if (related.length) extras.push('<div class="jrExtraGroup"><h4>' + t.part(i) + ' · ' + esc(name) +
        '</h4>' + links(related) + '</div>');
      const refs = t.sheets[i];
      const ask = quiz ? '<div class="jrQuestion">' + button(quiz, turns[quiz][0]) +
        '<button data-jr-reveal aria-expanded="false" aria-controls="ending-' + quiz + '">直接看后续</button></div>' : '';
      const answer = quiz ? '<div class="jrEnding" id="ending-' + quiz + '"><p>' + paragraphs(turns[quiz][1]) + '</p></div>' : '';
      const tail = '<div class="jrProofShare"><button data-share-route="' + t.key + '-' + (i+1) + '">分享本折</button></div>';
      return '<section tabindex="-1"><div class="jrSceneHead"><small><strong>' + t.part(i) +
        '</strong> <span class="jrWhen"><span>' + stamp + '</span></span></small></div><h3>' + esc(name) +
        '</h3>' + sceneText(story,refs) + ask + answer + proof(refs, {roomLinks:true, tail}) + '</section>';
    }).join('');
    // 同一段前事可以从两头读。只在卷末互引，免得别卷的原笺混进本折。
    for (const [a, b, name] of [
      ['soup', 'bowl', '同一顿夜宵'],
      ['sleight', 'sudoku', '这两位师父，谁先教会徒弟'],
      ['warm', 'keys', '阿绿和 CS 哥又开课了'],
      ['shade', 'shuffle', '再看雪绒藏了什么'],
      ['pair', 'stocking', '聚拢和奶嘴，谁先到的'],
      ['swallow', 'encore', '跟着爱宝串门'],
      ['wallet', 'feather', '小畅又来找宝姐'],
      ['orange', 'woodfish', '苏州哥和帅宝又碰上了'],
      ['su', 'prize', '这回认准苏州哥'],
      ['coffee', 'alarm', '杰哥和英子的咖啡账'],
      ['noon', 'elder', '那对书名号'],
      ['elder', 'orders', '上药这一句，怎么念'],
      ['bill', 'receipt', '跟着罡哥去报账'],
      ['bill', 'fish', '这张改名卡还能怎么用'],
      ['bill', 'rice', '罡哥的另一位徒弟'],
      ['fish', 'names', '再翻几页旧名帖'],
      ['care', 'bell', '谁教的这句「做自己」'],
      ['pair', 'noon', '奶嘴的两条辫子']
    ]) {
      if (t.key !== 'thread-' + a && t.key !== 'thread-' + b) continue;
      const other = docs.get('thread-' + (t.key === 'thread-' + a ? b : a));
      extras.unshift('<div class="jrExtraGroup"><h4>' + esc(name) + '</h4>' + links([other]) + '</div>');
    }
    const features = (t.key === 'thread-swallow' ? '<a class="lampFollow" href="' + esc(jmAsset('swallow.html')) +
      '#night">看两岸的 47 次转场' + icon('arrow') + '</a>' : '') +
      (t.key === 'thread-receipt' ? '<a class="lampFollow" href="' + esc(jmAsset('icon-three.html')) +
        '#order">那晚点的故事 · 看一哥的回执' + icon('arrow') + '</a>' : '') +
      JMClips.stories.filter(s => s.related === t.key).map(s => '<a class="lampFollow" href="' +
        esc(jmAsset('echoes.html')) + '#' + s.id + '">公屏旧事 · ' + esc(s.title) + icon('arrow') + '</a>').join('');
    const more = features || extras.length
      ? '<details class="jrAlso jrMoreStories jrExtras"><summary>' + icon('book') + '<b>本卷旁篇</b>' +
        icon('chevron') + '</summary>' + extras.join('') + features + '</details>' : '';
    const next = threads[threads.indexOf(t) + 1];
    const verse = {
      'thread-coffee': '只说昨宵惹了谁，满堂都认这一杯。',
      'thread-su': '同声诉苦五更天，两位苏郎各欠眠。',
      'thread-geese': '满座等他封别人，他求一印好护身。',
      'thread-sunset': '一屏晚照一屏诗，留与十年重读时。',
      'thread-keys': '六字教完便下堂，三更犹在替人忙。',
      'thread-prize': '莫道离场万事休，数到十一且回头。',
      'thread-woodfish': '一声走了两回头，笑得木鱼也犯愁。',
      'thread-bowl': '满堂争夸汤面好，一声洗碗几人逃。',
      'thread-feather': '羽扇未摇书满堂，先生偏比学生忙。',
      'thread-encore': '曾怕窗前歌又起，今嫌一曲太匆匆。',
      'thread-alarm': '白日催人声最急，灯前独许梦迟迟。',
      'thread-receipt': '一席闲谈谁付钱，且看书尾第三联。',
      'thread-sleight': '满座都为看戏来，学成一个便登台。',
      'thread-sudoku': '说要高眠枕未凉，隔窗又喊第三行。',
      'thread-stocking': '一双棉袜几回忙，终给脚尖添件裳。',
      'thread-shuffle': '双燕衔书过碧天，回音早在问声前。'
    }[t.key];
    // 仅从当前静读卷末继续读下一卷时沿用静读，不影响单独打开的故事。
    const quiet = pane.open && inner.querySelector('.jrQuiet .jrTop [data-read="' + t.key + '"]');
    const artKey = typeof t.cover === 'number' ? 'painting-' + t.cover : t.cover;
    const previous = currentPane?.route;
    const fromShelf = previous?.startsWith('threads') || (previous && threadRoute.test(previous) &&
      inner.querySelector('[data-jr-shelf]')) || (history.state?.jm?.key === key && shelfDepth(history.state.jm.trail));
    const shelfLink = fromShelf ? '<button data-jr-shelf>返回书架</button>' : button('threads', '串读书架');
    openPane('<article class="jrBook" data-thread="' + t.key + '"><div class="jrCover"><div>' +
      (previous?.startsWith('threads') ? '' : '<div class="jrTop">' + shelfLink + '</div>') +
      '<small>观微演义 · 卷' + numeral(threads.indexOf(t)) +
      ' · ' + t.count + '</small><h2>' + esc(t.title) + '</h2>' +
      '<p>' + esc(t.lead) + '</p><div class="jrModes jrActions"><button data-star-book></button>' +
      (scenes.includes('class="jrSpeech"') ? '<button data-jr-times></button>' : '') +
      '<button data-quiet></button></div></div><button class="jrArt" data-read="' + esc(artKey) + '"><img alt="' +
      (artKey.startsWith('portrait-') ? '读门人写照' : '展开这幅同游图') + '"' +
      jmReadingSource(cover(t), '(max-width:899px) 88vw, min(41vw,500px)') + '></button></div>' + scenes +
      (verse ? '<p class="jrVerse">' + esc(verse) + '</p>' : '') + more + '<div class="jrTop">' + shelfLink +
      '<button data-jr-step="top">回卷首' + icon('arrow') + '</button>' +
      (next ? button(next.key, '下卷 · ' + next.title) : '') + '</div></article>', '故事串读', false, key);
    chapterPicker(t);
    for (const reveal of inner.querySelectorAll('[data-jr-reveal]')) {
      reveal.onclick = () => {
        const show = reveal.getAttribute('aria-expanded') !== 'true';
        reveal.setAttribute('aria-expanded', show);
        reveal.textContent = show ? '收起后续' : '直接看后续';
      };
    }
    if (quiet) setQuiet(inner.querySelector('.jrBook'), true);
    else refreshTools();
    if (number) jump(Number(number) - 1);
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-read]');
    if (!b) return;
    // WebKit 点按钮时不一定移交焦点。开卷或展画前记住来处，收起时才能回到同一条原笺。
    b.focus({preventScroll:true});
    // 首折的篇目编号不变。故事和原笺链接带折数，只看封面才单用卷号。
    const key = b.dataset.read.replace(/^river\d+$/, '$&-1');
    const hit = b.dataset.jrHit;
    const source = b.closest('[data-source-quote]')?.dataset.sourceQuote;
    const query = hit !== undefined && (qs[source]?.m ||
      (b.closest('.jqPassages') ? field.value : b.closest('.jmDirectory')?.querySelector('#jmFind').value));
    // 从卷内展画时让原卷留在画下，收画仍回到先前读的那一折。
    if (/^painting-\d+$/.test(key)) {
      if (pane.open) JMArt.open(+key.slice(9));
      else JMNav.visit(key);
      if (query) JMArt.revealQuote(Number(hit), jmTerms(query));
      return;
    }
    JMNav.visit(key, b.closest('.jrLine')?.dataset.jrName);
    // 从原话或检索结果进卷才展开命中处，分享地址与普通直达不带检索词。
    if (!query) return;
    const section = inner.querySelectorAll('.jrBook section')[Number(key.split('-')[2]) - 1];
    const ending = hit === 'ending';
    let target;
    if (section) target = ending ? section.querySelector('.jrEnding') : section.querySelectorAll('.jrLine')[Number(hit)];
    else if (/^(record|peak|night)-/.test(key) || hit?.startsWith('row-'))
      target = inner.querySelectorAll('.jrProof .jrLine')[Number(hit.replace(/^row-/, ''))];
    else if (/^gazette-\d+-quotes$/.test(key)) target = JMNews.quoteTarget(key, Number(hit));
    else if (key.startsWith('member-')) {
      target = hit === 'signature' ? inner.querySelector('.jrSelectedName .jrSignature') :
        inner.querySelector('.memberQuotes > .verse [data-copy="' + Number(hit) + '"]')?.closest('.verse');
    } else if (/^(letter|book)-/.test(key)) {
      const copy = '[data-copy="' + Number(hit) + '"]';
      target = inner.querySelector('.jrProof ' + copy)?.closest('.jrLine') ||
        inner.querySelector('.letters .verse ' + copy)?.closest('.verse');
    }
    if (!target) return;
    if (ending) section.querySelector('[data-jr-reveal][aria-expanded=false]')?.click();
    else if (target.closest('details')) target.closest('details').open = true;
    const terms = source === undefined ? jmTerms(query) : [[compact(query)]];
    for (const el of target.querySelectorAll(ending ? 'p' : 'blockquote, q'))
      el.innerHTML = marked(el.textContent, terms);
    target.classList.remove('inkNext');
    target.classList.add('jrHit');
    target.tabIndex = -1;
    target.focus({preventScroll:true});
    if (section) scrollToReading(target, 'center');
    else target.scrollIntoView({block:'center', behavior:'instant'});
  });
  window.JMRead = { open, restoreScene, search, marked, resumeTarget, original, more, continuation, highlight, peak, proof, proofSummary, letterProof, selectedLines, sameQuote, library, threads, nameHistory, nameSlip };
})();

;
/* scripts/extras.js */
// 卷外奇遇单独记在机缘簿。触发即收藏，串门、搜索和试炼都不另存记录。
(() => {
  'use strict';
  const book = $('#jmEggBook');
  const seals = book.querySelector('.jmEggBody');
  const groups = [
    ['山门内外', {
      volume: ['催卷', '贰卷背面', '点首页书名旁的「贰卷」。', '第三卷还没写，催什么催。', '观微翻过朱印，背面还有一行小字。'],
      novice: ['新客', '头回来', '在首页把「初入杰门」打开两回。', '又是头一回来？瓜子还是老规矩，半斤？', '帅宝刚在新客席坐下，茶童就认出了他。', '19835248'],
      echo: ['回音', '隔山喊话', '点页尾两条金线之间的山门。', '汪！', '阿杰——　阿杰——　阿杰——', '989610'],
      king: ['签王', '竹签背面', '抽一支杰签，再点签筒。', '宜请咖啡，忌用自己的钱。', '下下签翻了个面，罡哥说这面朝上。'],
      light: ['回灯', '长明真人', '点祖师手札或传灯课里的灯，等五秒。', '少蹦跶', '聚拢　01:09:12　爱你爱你 睡了\n五秒后，灯又亮了。', '955310'],
      paw: ['无罪', '猫来掌印', '在杰门刑堂首页，点左上角的朱印。', '准许心碎一回。', '隐灾去找惊堂木，猫替他断了案。\n代掌印　小冉家的充电宝'],
      moon: ['露馅', '天上有人', '宗门图里，碰一下无名峰旁的日月。', '杰哥，你的红巾还在外头。', '山顶空无一人。天上倒多了一条红巾。', '989610'],
      news: ['号外', '听风楼号外', '点杰门邸报的报头或楼印。', '无名峰连夜撤下隐身告示', '山下人问，怎么知道宗主在家？\n送咖啡的说，门口有张纸，写着「我不在」。'],
      sixth: ['天明', '第六更', '翻到五更外传最后一更，点卷末「五更已尽」。', '昨日那一杯，今日送。', '天刚亮，牛姐开门，杰哥已在门口。\n牛姐刚要记账，他把昨天的存单递了过去。'],
      family: ['同席', '同桌留座', '从门人群像里，分别点苏州哥和帅宝。', '老位子给你留着呢。', '帅宝才说了半句「第一次来」，苏州哥就把瓜子推过去了。', '2650126 19835248'],
      desk: ['退稿', '案头退稿', '点一次页尾的「观微真人执笔」。', '退稿。你再等他五秒。', '初稿　聚拢道了晚安，就此睡下。\n批回　这一句，前半句可信。']
    }],
    ['同门串门', {
      bill: ['挂账', '水牛渡小票', '翻过罡哥、阿绿两人的小传，先后都行。', '阿绿　「罡哥的话你也信？」', '咖啡　一杯　　　奶茶　一杯\n点单　杰哥　　　担保　罡哥\n记在谁账上　　　　　　阿绿'],
      class: ['传功', '啸月台开课', '翻过牛汁哥和烟皇的小传，先后都行。', '杰哥　「怎么都开始送咖啡了」', '杰哥　谁送的不重要 开心最重要\n温华　已收录\n烟皇　我要有这本事\n牛汁哥　烟皇 好好学'],
      caught: ['找着', '一角红巾', '在杰哥小传点「隐身」，再去读英梓的问情列传。', '你怎么知道我在这儿？', '啸月台多了一杯热咖啡。杯子后头，露出一角红巾。', '989610'],
      charge: ['满格', '枕月亭借电', '满电的充电宝能摇四回。点头像或猫铃，用完电再去枕月亭找小冉。', '小冉才唱了一个字。', '掌柜的，刚才谁说这只充电宝没电了？', '1229036'],
      overcharge: ['炸毛', '充电宝过度充电', '满电时去枕月亭，看看小冉还能给猫唱几句。', '检测到非原装充电器。', '第一句，胡子亮了。第二句，尾巴亮了。\n第三句唱完，亭里只看得见两只眼睛。'],
      pretend: ['查寝', '聚拢假装睡着', '点聚拢的心灯，等他偷看时再点。连抓三回。', '你不睡觉一直盯着我干嘛？', '头一回，聚拢把眼睛闭得更紧了。\n第二回，他干脆打起了呼噜。第三回，查寝的人被查了。', '955310'],
      stolen: ['休庭', '谁偷了惊堂木', '连拍隐灾的醒木三回。猫没力气，就先去给它充电。', '升堂缺一件，猫窝多一件。', '案上只剩三枚爪印。隐灾顺着印子一找，充电宝正枕着惊堂木睡觉。\n叫醒一次，少一格电。'],
      dryink: ['停更', '本书暂停更新', '墨笔写干了，去找苏少买墨。要是银库恰好也空了呢？', '因宗门财政困难，本书即日起停更。', '观微把笔倒过来，苏少把钱袋倒过来。\n两个人一起望向了塞克斯的扫帚。'],
      name: ['欠条', '改名卡', '点罡哥小传里头像旁的名字。', '本月改名卡已用完。', '春秋剑甲李Mamba\n↓\n我欠玉霞一个火箭'],
      bankrupt: ['空库', '财神爷破产', '拨四次苏少的算盘。银库空了，去找塞克斯的金帚。', '都扫回去了。少的那枚？工钱。', '头一回，满山落金。第四回，落下一张欠条。\n塞克斯扫完一地铜钱，苏少数了两遍，少了一枚。', '51542735 21679303'],
      runaway: ['请客', '永远喝不到的咖啡', '试试捉住罡哥小传里那杯咖啡。先去阿绿那里坐坐，再试一回。', '如果你真的要，那就当我没说', '那杯咖啡躲了两回，倒扣在桌上。\n阿绿刚一露面，满杯热咖啡就送到了。\n翻过杯底，上面写着「阿绿付」。']
    }],
    ['翻书有奇遇', {
      bark: ['招领', '闻声认人', '在全站搜里搜「汪汪汪」。', '谁在叫我？', '搜到了三声。只来了一位。', '989610'],
      who: ['本人', '一起打听', '在全站搜里搜「谁是帅宝」。', '帅宝　「谁是帅宝」', '四秒后，帅宝也来打听。', '19835248'],
      coffee: ['加单', '老样子', '在全站搜里搜「咖啡」。', '老样子？这回要不要添个「又」？', '牛姐把昨天的单子翻了出来。'],
      night: ['夜巡', '提灯夜巡', '凌晨翻故事，或者在全站搜里道一声「晚安」。', '你怎么也没睡？', '聚拢提着灯，正要把最后一个熬夜的人送回去。', '955310'],
      doorstep: ['常客', '门槛告急', '打开两回英梓的问情列传。', '啸月台的门槛都快让你踩平了。', '木匠刚换完门槛，抬头又看见你。'],
      fate: ['且慢', '改命有方', '抽到杰签后，点两回「再抽一签」。', '施主，改命不能靠刷新。', '签筒自己把盖子合上了。'],
      help: ['补课', '师门有难', '试炼连错两问，或借一次灯。', '这题咱们关起门来讲。', '杰哥把师徒名册往袖子里藏了藏。', '989610'],
      master: ['让座', '请上座', '试炼连中三问，或满分交卷。', '师父，你坐。', '杰哥收起考卷，把自己的椅子往你这边挪了挪。', '989610'],
      reader: ['加班', '执笔人加班条', '翻开三篇不同的传功实录或故事串读。', '你倒是翻慢一点。', '加班缘由　有位读者翻到第三篇了。\n所需物件　灯油一壶，咖啡一杯。'],
      lost: ['指路', '山路重算', '点两次顶栏的杰门图标。', '又迷路了？', '阿东把罗盘揣回去，打开了高德。', '1509183']
    }]
  ];
  const items = Object.assign({}, ...groups.map(([, rows]) => rows));
  const total = Object.keys(items).length;
  const known = () => {
    const list = JMFun.load('wonders', []);
    return new Set(Array.isArray(list) ? list.filter(id => Object.hasOwn(items, id)) : []);
  };
  let found = known(), saved = true;
  const switcher = document.createElement('button');
  switcher.className = 'jwSwitch';
  const page = document.createElement('section');
  page.className = 'jmEggBody jwPage';
  page.hidden = true;
  book.append(page);
  book.querySelector('.jmEggHead button').before(switcher);
  function updateCount() {
    switcher.textContent = page.hidden ? '卷外奇遇 ' + found.size + '/' + total : '← 人物暗印';
  }
  function draw() {
    page.innerHTML = '<h3>卷外奇遇</h3><strong>已收藏 ' + found.size + ' / ' + total + '</strong>' +
      '<p>触发奇遇就会自动入簿，点亮的都可以再看。串门不分先后，刷新前找齐就行。</p>' +
      groups.map(([group, rows]) => '<h4>' + group + '</h4><div class="jmEggList">' +
        Object.entries(rows).map(([id, [seal, title, hint]]) => {
          const on = found.has(id);
          const tag = on ? 'button' : 'div';
          return '<' + tag + ' class="jmEggClue' + (on ? ' solved' : '') + '" data-secret="' + id + '">' +
            '<span class="jmEggStamp">' + (on ? seal : '？') + '</span><span class="jmEggText"><b>' + title +
            '</b><span>' + hint + '</span>' + (on ? '<small>再看一回 ↗</small>' : '') + '</span></' + tag + '>';
        }).join('') + '</div>').join('') +
      '<small class="jmEggSave">' + (saved ? '奇遇是戏说，进度只存在这个浏览器里。' : '本页仍能收集，刷新后可能丢失。') + '</small>';
  }
  function showPage(on) {
    page.hidden = !on;
    seals.hidden = on;
    if (on) {
      draw();
      page.scrollTop = 0;
    }
    updateCount();
  }
  switcher.onclick = () => showPage(page.hidden);
  page.onclick = e => {
    const b = e.target.closest('button[data-secret]');
    if (b) present(b.dataset.secret, b);
  };
  updateCount();
  window.addEventListener('storage', e => {
    if (e.key !== 'jiemen.play.wonders' && e.key !== null) return;
    found = known();
    updateCount();
    if (!page.hidden) draw();
  });

  // 每场只拼装必要的道具。演出是装饰，静态模式也能从纸上读到完整的故事。
  const prop = name => '<svg class="jwProp"><use href="#jw' + name + '"/></svg>';
  const print = word => '<b class="jwPrint">' + word + '</b>';
  const repeat = (n, render) => Array.from({ length: n }, (_, i) => render(i)).join('');
  function act(id, turn, faces) {
    const scarf = '<i class="jwScarf"></i>';
    switch (id) {
      case 'volume':
        return turn === 3 ? prop('Brush') :
          '<div class="jwVolume"><b>贰卷</b><b>叁卷</b></div>' + print('未完工');
      case 'echo':
      case 'bark':
        return '<div class="jwCalls">' + repeat(3, () => '<i>' + (id === 'echo' ? '阿杰' : '汪') + '</i>') +
          '</div>' + (id === 'echo' ? '<b class="jwWoof">汪<span>！</span></b>' : faces);
      case 'paw':
        return '<div class="jwPaws">' + repeat(5, i => '<i style="--step:' + i + '"></i>') + '</div>' +
          print(['无罪', '休庭', '结案'][turn]);
      case 'name': {
        const [before, , after] = items.name[4].split('\n');
        return '<div class="jwRoll"><div>' + [before, '罡哥', after, before, '罡哥', after]
          .map(name => '<span>' + esc(name) + '</span>').join('') + '</div></div>';
      }
      case 'moon': return faces + '<i class="jwMoon"></i>' + scarf;
      case 'caught': return faces + prop('Cup') + scarf;
      case 'light':
      case 'night': return faces + fireLamp();
      case 'master': return faces + prop('Seat');
      case 'lost': return prop('Compass');
      case 'king': return prop('Slips') + '<b class="jwSlip">' + ['上上签', '再来一杯', '挂账'][turn] + '</b>';
      case 'fate': return prop('Slips') + print('封签');
      case 'charge': return faces + '<b class="jwCharge">100%</b>';
      case 'overcharge': return prop('Kitty') + '<b class="jwCharge">200%</b>';
      case 'pretend': return faces + fireLamp() + print('抓到');
      case 'stolen': return prop('Kitty') + print('休庭');
      case 'dryink': return prop('Brush') + print('停更');
      case 'bankrupt': return faces + print('工钱');
      case 'runaway': return prop('Cup') + print(turn ? '阿绿付' : '空杯');
      case 'bill': return prop('Cup') + print('挂账');
      case 'sixth':
      case 'coffee': return prop('Cup') + print(id === 'sixth' ? '昨日' : '又');
      case 'desk':
      case 'reader': return prop('Brush') + print(items[id][0]);
      case 'help': return faces + print('补课');
      case 'who': return faces + '<b class="jwQuery">？</b>';
      case 'family':
      case 'novice': return faces;
      case 'class': return print('好好学');
      case 'doorstep': return print('又来了');
      default: return print(items[id][0]);
    }
  }

  function sparks(id) {
    const seeds = id === 'novice' || id === 'family';
    return '<div class="jwSparks' + (seeds ? ' jwSeeds' : '') + '" aria-hidden="true">' +
      repeat(seeds ? 30 : 20, i => '<i style="left:' + ((i * 37) % 99) + '%;--et:' + (i % 7) * 70 +
        'ms;--es:' + (0.6 + (i % 5) * .2) + '"></i>') + '</div>';
  }

  // 第一回用簿上的原句。再点才接话，收藏和在簿里重演都不占一回。
  const turns = new Map();
  const replies = {
    volume: ['刚拿起笔，你又来了。', '这么急，要不你来写？', '第三卷，劳烦阁下开个头。'],
    paw: ['又碎了？去拿胶水来。', '粘好了。准许再碎一回。'],
    king: ['宜找罡哥，忌提上回那杯。', '罡哥签了字。签的是阿绿。'],
    moon: ['杰哥，月亮可没有尾巴。', '别藏了，红巾都飘到山下了。'],
    charge: ['猫说没听清，想再听一遍。', '破案了，四格电全用来点歌了。']
  };
  let hint, note, flash, timer;
  function removeFlash() {
    clearTimeout(timer);
    flash?.remove();
    flash = null;
  }
  function dismiss() {
    removeFlash();
    hint?.remove();
    hint = null;
    note?.close();
    note = null;
  }

  // 途中亮印只邀请，不替读者点开。看过之后原处仍能点着玩。
  function invite(id, fresh) {
    hint = document.createElement('div');
    hint.className = 'jwSpot';
    const b = document.createElement('button');
    b.className = fresh ? 'jwHint' : 'jwEncore';
    b.dataset.wonderId = id;
    b.innerHTML = '<b>奇遇</b>' + items[id][1] + icon('chevron');
    hint.append(b);
    b.onclick = () => {
      b.className = 'jwEncore';
      play(id, b);
      if (search) inner.querySelector('#jmFind')?.focus({ preventScroll: true });
    };
    const search = inner.querySelector('.jmIndexHead');
    if (pane.open) {
      if (search) search.after(hint);
      // 重访啸月台时，奇遇跟在画册或列传末尾，不挤动主图和折首。
      else if (inner.querySelector('.jmRiver')) inner.append(hint);
      else inner.prepend(hint);
    } else if (id === 'novice') $('.jrFirst summary').after(hint);
    else if (id === 'lost') $('.hero').after(hint);
    // 奇遇跟在卷面后，借灯和判题时不挤动选项，也不会被当作答题按钮。
    else $('.ordeal').after(hint);
  }
  function remember(id) {
    if (found.has(id)) return false;
    found = new Set([...known(), ...found, id]);
    saved = JMFun.save('wonders', [...found]);
    updateCount();
    return true;
  }
  function show(id, passive = false, source) {
    if (passive && hint?.isConnected && hint.firstElementChild.dataset.wonderId === id) return;
    dismiss();
    relight();
    const fresh = remember(id);
    if (passive) invite(id, fresh);
    else play(id, source);
  }

  function stage(id, turn) {
    const faces = (items[id][5] || '').split(' ').map(uid => people.find(p => p.uid === uid)).filter(Boolean)
      .map(p => '<img class="jwFace" src="' + esc(jmAsset(p.face)) + '" alt="">').join('');
    return '<div class="jwStage" aria-hidden="true">' + act(id, turn, faces) + '</div>';
  }
  function start(scene, source) {
    if (source) {
      const rect = source.getBoundingClientRect();
      const target = scene.querySelector('.jwStage').getBoundingClientRect();
      scene.style.setProperty('--from-x', rect.left - target.left + (rect.width - target.width) / 2 + 'px');
      scene.style.setProperty('--from-y', rect.top - target.top + (rect.height - target.height) / 2 + 'px');
    }
    if (scene.dataset.scene === 'bark') JMEgg.chime();
  }
  // 屏上只演戏。能留出一侧时，避开手指，方便接着点。
  function play(id, source) {
    removeFlash();
    const paid = id === 'runaway' && source.dataset.cupStep === 'paid';
    const turn = paid ? 1 : turns.get(id) || 0;
    if (replies[id]) turns.set(id, (turn + 1) % (replies[id].length + 1));
    const answer = paid ? '这回怎么不跑了？杯底写着「阿绿付」。' : turn ? replies[id][turn - 1] : items[id][3];
    flash = document.createElement('div');
    flash.className = 'jwFlash';
    flash.dataset.scene = id;
    if (paid) flash.classList.add('jwPaid');
    flash.setAttribute('role', 'status');
    flash.innerHTML = sparks(id) + stage(id, turn) + '<strong class="jwQuip">' + esc(answer) + '</strong>';
    (pane.open ? pane : document.body).append(flash);
    if (source) {
      const { top, bottom } = source.getBoundingClientRect();
      const scene = flash.querySelector('.jwStage');
      const line = flash.querySelector('.jwQuip');
      const height = line.offsetTop + line.offsetHeight - scene.offsetTop;
      if (innerHeight - bottom > height + 52) flash.style.paddingTop = bottom + 'px';
      else if (top > height + 52) flash.style.paddingBottom = (innerHeight - top) + 'px';
    }
    start(flash, source);
    timer = setTimeout(removeFlash, 6600);
  }
  // 完整故事只在机缘簿里展开。重演不重复收集、充电、抽签或答题。
  function present(id, source) {
    dismiss();
    relight();
    const [seal, title, , answer, story] = items[id];
    const lines = story.split('\n').map(line => {
      const content = esc(line);
      return '<span>' + (id === 'bill' ? content.replace('阿绿', '<em>阿绿</em>') : content) + '</span>';
    }).join('');
    const dialog = document.createElement('dialog');
    dialog.className = 'jwNote';
    dialog.dataset.scene = id;
    dialog.setAttribute('aria-labelledby', 'jwTitle');
    dialog.setAttribute('aria-describedby', 'jwText jwAnswer');
    dialog.innerHTML = sparks(id) + '<div class="jwScene">' + stage(id, 0) +
      '<div class="jwPaper"><div class="jwLine"><b>' + seal + '</b>' +
      '<button class="jwClose" aria-label="合上故事">×</button></div>' +
      '<h2 id="jwTitle">' + title + '</h2><div class="jwTale" id="jwText">' + lines +
      '</div><strong id="jwAnswer">' + esc(answer) + '</strong>' +
      '<div class="jwActions"><button class="jwReplay">再演一回</button>' +
      '<button class="jwTake" autofocus>合上</button></div></div></div>';
    dialog.onkeydown = e => e.stopPropagation();
    dialog.querySelector('.jwClose').onclick = () => dialog.close();
    dialog.querySelector('.jwTake').onclick = () => dialog.close();
    dialog.querySelector('.jwReplay').onclick = () => {
      for (const animation of dialog.getAnimations({ subtree: true })) {
        if (animation instanceof CSSAnimation) animation.currentTime = 0;
      }
      if (id === 'bark') JMEgg.chime();
    };
    dialog.onclose = () => {
      dialog.remove();
      if (note !== dialog) return;
      note = null;
      if (source.isConnected) source.focus({ preventScroll: true });
    };
    note = dialog;
    document.body.append(dialog);
    dialog.showModal();
    start(dialog, source);
  }

  let pendingLamp, lampTimer;
  const shade = document.createElement('div');
  shade.className = 'jwShade';
  function relight() {
    if (!pendingLamp) return;
    clearTimeout(lampTimer);
    shade.remove();
    pendingLamp.classList.remove('jwDim');
    pendingLamp.setAttribute('aria-label', '熄灯');
    pendingLamp = null;
  }
  function light(button) {
    const immediate = pendingLamp === button;
    relight();
    if (immediate) return show('light', false, button);
    pendingLamp = button;
    button.classList.add('jwDim');
    button.setAttribute('aria-label', '等五秒，或再点一下');
    // 放在当前卷的最外层，避开灯盏悬停时滤镜形成的局部定位区域。
    const rect = button.getBoundingClientRect();
    shade.style.setProperty('--lamp-x', rect.left + rect.width / 2 + 'px');
    shade.style.setProperty('--lamp-y', rect.top + rect.height / 2 + 'px');
    (pane.open ? pane : document.body).append(shade);
    lampTimer = setTimeout(() => {
      const visible = button.getClientRects().length && button.closest('dialog') === (pane.open ? pane : null);
      relight();
      if (visible && !book.open && !document.hidden) show('light', false, button);
    }, 5000);
  }
  function clear() {
    dismiss();
    relight();
  }
  book.addEventListener('close', () => {
    if (!book.open) {
      showPage(false);
      clear();
    }
  });
  pane.addEventListener('close', () => {
    if (!pane.open) clear();
  });
  inner.addEventListener('jm:resume', () => {
    clear();
    // 内页栈会恢复离开时的顶层节点，已入簿的提示不随旧页再次出现。
    inner.querySelector(':scope > .jwSpot')?.remove();
    syncBattery();
    syncPavilion();
    readyCoffee();
  });
  document.addEventListener('visibilitychange', relight);
  window.addEventListener('hashchange', () => {
    if (!pane.open && !book.open) clear();
  });

  let novice = 0, homes = 0, visits = 0, draws = 0;
  // 刷新同一标签页也保留余电。只有没电时去枕月亭，才补回四格。
  const batteryKey = 'jiemen.play.catPower';
  let power = 100;
  try {
    const value = sessionStorage.getItem(batteryKey);
    if (['0', '25', '50', '75'].includes(value)) power = Number(value);
  } catch {}
  function setPower(value) {
    power = value;
    try { sessionStorage.setItem(batteryKey, String(power)); } catch {}
    syncBattery();
    window.JMEntrance?.refreshProp();
  }
  const peopleSeen = new Set(), seats = new Set(), storiesSeen = new Set();
  function syncBattery() {
    const stage = inner.querySelector('.jmCast[data-uid="1229036"]');
    if (!stage) return;
    for (const portrait of inner.querySelectorAll('.identity .portrait, .jmCastPortrait')) {
      portrait.dataset.power = power + '%';
    }
    const current = stage.querySelector('.jwPlug');
    if (power !== 0) current?.remove();
    else if (!current) {
      const plug = document.createElement('button');
      plug.className = 'jmEggSeek jwPlug';
      plug.textContent = '没电啦，去枕月亭听小冉唱一句 ↗';
      plug.onclick = () => JMNav.visit('river' + (archive.heroines.findIndex(s => s.room === '12869858') + 1));
      stage.append(plug);
    }
  }
  function battery() {
    if (power > 0) setPower(power - 25);
    return power;
  }
  // 枕月亭里多唱的三句只管炸毛，不把超出的电量记进猫铃。
  function syncPavilion() {
    const river = inner.querySelector('[data-river-open]');
    if (!river || archive.heroines[river.dataset.riverOpen]?.room !== '12869858') return;
    river.querySelector('.jwMorePower')?.remove();
    if (power !== 100) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'jwMorePower';
    button.innerHTML = '<svg aria-hidden="true"><use href="#jwKitty"/></svg><span aria-live="polite"></span>';
    const messages = ['满格了，还要再唱一句？', '胡子亮了！再唱一句', '尾巴在冒电，再来？', '嘘，等猫缓一缓……'];
    let verse = 0;
    function paint() {
      button.dataset.power = [100, 125, 150, 200][verse] + '%';
      button.lastElementChild.textContent = messages[verse];
      button.setAttribute('aria-label', '充电宝 ' + button.dataset.power + '，' + messages[verse]);
    }
    button.onclick = () => {
      if (verse === 3) return;
      verse++;
      paint();
      if (verse < 3) return;
      show('overcharge', false, button);
      setTimeout(() => {
        verse = 0;
        paint();
        if (button.isConnected && flash?.dataset.scene === 'overcharge') {
          flash.classList.add('jwCooled');
          flash.querySelector('.jwCharge').textContent = '100%';
        }
      }, 3000);
    };
    paint();
    // 从猫铃来时，横屏也能在第一屏继续加唱。
    river.prepend(button);
  }
  // 罡哥请客。每次拜访阿绿只代付一杯，下一杯还得自己追。
  let greenPays = false;
  function readyCoffee() {
    const cup = inner.querySelector('.jwCup');
    if (!cup) return;
    cup.classList.toggle('jwTreat', greenPays);
    if (!greenPays) return;
    inner.querySelector('.jwFindGreen')?.remove();
    cup.dataset.cupStep = '0';
    cup.setAttribute('aria-label', '阿绿来过了，再试一杯');
  }
  function serveCoffee() {
    const identity = inner.querySelector('.profile .identity');
    if (!identity) return;
    const cup = document.createElement('button');
    cup.className = 'jwCup';
    cup.type = 'button';
    cup.dataset.cupStep = '0';
    cup.setAttribute('aria-label', '喝一口罡哥请的咖啡');
    cup.innerHTML = '<svg aria-hidden="true"><use href="#jwCup"/></svg>';
    identity.append(cup);
    readyCoffee();
    const visit = document.createElement('button');
    visit.className = 'jmEggSeek jwFindGreen';
    visit.textContent = '去阿绿那儿坐坐，回来再喝 ↗';
    visit.onclick = () => JMNav.visit('member-28478604');
    cup.onclick = () => {
      const step = greenPays ? 'paid' : (Number(cup.dataset.cupStep) || 0) % 4 + 1;
      greenPays = false;
      cup.classList.remove('jwTreat');
      cup.dataset.cupStep = step;
      cup.setAttribute('aria-label', ({
        1: '咖啡躲到了右边，再抓一次',
        2: '咖啡跳到了左边，再抓一次',
        3: '杯子扣过来了，揭开看看',
        4: '空杯！再试一回',
        paid: '阿绿请客，再来一杯'
      })[step]);
      if (step === 4) identity.after(visit);
      else visit.remove();
      if (step === 4 || step === 'paid') {
        remember('runaway');
        play('runaway', cup);
      }
    };
  }
  function opened(route) {
    clear();
    if (!route) return;
    const [kind, part] = route.split('-');
    if (kind === 'member') {
      if (part === '1959059') serveCoffee();
      if (part === '28478604') greenPays = true;
      peopleSeen.add(part);
      const pair = (a, b, seen = peopleSeen) => (part === a || part === b) && seen.has(a) && seen.has(b);
      if (pair('1959059', '28478604')) show('bill', true);
      if (pair('132461678', '5941343')) show('class', true);
      if (pair('19835248', '2650126', seats)) show('family', true);
    }
    const river = inner.querySelector('[data-river-open]');
    const room = river && archive.heroines[river.dataset.riverOpen]?.room;
    if (room === '12899567') {
      if (JMEgg.cloaked) {
        JMEgg.recall();
        show('caught');
      } else if (++visits >= 2) show('doorstep', true);
    }
    if (room === '12869858') {
      if (power === 0) {
        setPower(100);
        show('charge');
      }
      syncPavilion();
    }
    if (kind === 'record' || kind === 'thread') {
      storiesSeen.add(kind + '-' + part);
      const hour = new Date().getHours();
      if (hour < 5 && !found.has('night')) show('night', true);
      else if (storiesSeen.size === 3) show('reader', true);
    }
    if (kind === 'lot' && ++draws >= 3) show('fate', true);
  }

  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !flash || e.isComposing) return;
    e.preventDefault();
    e.stopPropagation();
    removeFlash();
  }, true);
  for (const event of ['wheel', 'touchmove']) {
    document.addEventListener(event, removeFlash, { passive: true });
  }
  document.addEventListener('click', e => {
    removeFlash();
    if (pendingLamp && !pendingLamp.contains(e.target)) relight();
    const seat = e.target.closest('#familySeats [data-person]');
    if (seat) seats.add(people[seat.dataset.person].uid);
    if (e.target.closest('[data-tab],.brand')) clear();
    if (e.target.closest('.brand') && ++homes >= 2) show('lost', true);
  }, true);
  document.addEventListener('click', e => {
    if (e.target.closest('[data-trial-hint]')) show('help', true);
    const button = e.target.closest('[data-wonder]');
    if (!button) return;
    const id = button.dataset.wonder;
    if (id === 'light') return light(button);
    show(id, false, button);
  });
  $('.jrFirst').addEventListener('toggle', e => {
    if (e.target.open && ++novice >= 2) show('novice', true);
  });
  const searches = new Map([['汪汪汪', 'bark'], ['谁是帅宝', 'who'], ['咖啡', 'coffee'], ['晚安', 'night']]);
  function search(value) {
    const id = searches.get(norm(value).replace(/[?？]$/, ''));
    if (id) show(id, true);
    else if (hint && inner.querySelector('.jmIndexHead')) dismiss();
  }
  $('#jrSearch').addEventListener('submit', () => search($('#jrWords').value));
  for (const event of ['input', 'compositionend']) {
    inner.addEventListener(event, e => {
      if (e.target.id === 'jmFind' && !e.isComposing) search(e.target.value);
    });
  }
  window.JMWonders = {
    opened, battery, syncBattery,
    unlock: remember,
    get power() { return power; },
    answered(log) {
      if (log.length >= 2 && log.slice(-2).every(m => !m.ok)) show('help', true);
      if (log.length >= 3 && log.slice(-3).every(m => m.ok)) show('master', true);
    },
    perfect() { show('master', true); }
  };
})();

;
/* scripts/navigation.js */
// 目录、内页、展画共用一条浏览记录。同一卷内翻页只换地址，退回时保留来处的筛选与滚动。
(() => {
  const chapters = ['home', 'records', 'sayings', 'map', 'library', 'trial', 'rank', 'love', 'arts'];
  const chapterIndex = key => JMAlbums.shelfIndex(key) ? 7 : JMGuide.anchor(key)?.tab ??
    (JMLore.match(key) || JMRealm.match(key) ? 3 : window.JMTian?.matches(key) ? 6 : chapters.indexOf(key));
  function chapterKey(n) {
    if (n === 3) return JMRealm.route() || JMLore.route();
    if (n === 6 && window.JMTian) return JMTian.key();
    if (n === 7) return JMAlbums.shelfRoute(tab === n ? filter : state[n].f);
    return chapters[n];
  }
  const hash = () => location.hash.slice(1) || 'home';
  // 标签页与分享地址对应。收卷后还原原来的栏目名，包括期号和榜名。
  let chapterTitle = document.title;
  const stageTitles = { gallery:'同游图', films:'留影阁', opening:'开卷序章',
    lineage:'传承大典', eggs:'机缘簿', sim:'杰学模拟器' };
  function showTitle(key, layer) {
    const [kind, no] = key.split('-');
    let title = JMGuide.anchor(key)?.title || stageTitles[key];
    if (layer === 'panel' && currentPane) {
      const label = currentPane.label;
      let heading = '';
      if (kind === 'photo' && no) heading = inner.querySelector('.familyPrints [aria-pressed="true"] span')?.firstChild?.textContent;
      else if (kind.startsWith('river'))
        heading = inner.querySelector('.jaAlbum:not([hidden]) .jaLabel b, .jmChapters:not([hidden]) h3 span:last-child')?.textContent;
      else if (/^(portrait|folio|record|night|thread|peak|ming|drama|romance|court|omen)-/.test(key))
        heading = inner.querySelector('h2')?.textContent.trim();
      title = heading && !label.includes(heading) ? heading + ' · ' + label : label;
    } else if (kind === 'painting') title = archive.outings.find(a => a.id === +no)?.title + ' · 同游图';
    else if (kind === 'scroll') title = archive.artworks[no - 1].name + ' · 长图画卷';
    else if (kind === 'movie') title = JMFilms[no - 1].title + ' · 留影阁';
    else if (kind === 'mv') title = archive.songs[no - 1].name + ' · 琴歌动画';
    document.title = title ? title + '｜杰门' : chapterTitle;
  }
  const share = $('#jmSharePanel');
  const feedback = new WeakMap();
  function resetShare(button) {
    const previous = feedback.get(button);
    if (!previous) return;
    clearTimeout(previous.timer);
    button.replaceChildren(...previous.old);
    delete button.dataset.copied;
    feedback.delete(button);
  }
  const build = $('meta[name="jm-build"]').content;
  const url = (key) => new URL('./index.html', location.href).href + (build ? '?v=' + build : '') + '#' + key;
  let here,
    restoring = false,
    rendered,
    returning;
  // history.go 是异步的。回退途中若已打开另一页，保留新的选择。
  function returned() {
    if (!returning) return false;
    const { source, target, direct } = returning;
    if (direct && hash() === direct) {
      // 个别浏览器先派发直达的 hashchange，稍后才完成旧的 history.go。
      // 若浏览器已经取消了回退，仍须打开直达页。
      const pending = returning;
      setTimeout(() => {
        if (returning !== pending || hash() !== direct) return;
        returning = null;
        restore();
      }, 160);
      return true;
    }
    returning = null;
    if (hash() !== target) return false;
    // 先收到直达地址的 popstate，随后才到旧卷的回退。让 restore 按新地址开卷。
    if (direct && here === source) {
      try {
        history.pushState(null, '', '#' + direct);
      } catch {}
      return false;
    }
    if (source === here) return false;
    const trail = source.trail.slice(0, source.trail.lastIndexOf(target) + 1);
    mark(here.key, here.layer, here.layer === 'chapter' ? [] : trail, false);
    return true;
  }
  function mark(key, layer, trail, replace) {
    here = { key, layer, base: tab, trail, section: chapterKey(tab) };
    const next = location.href.split('#')[0] + '#' + key;
    try {
      const state = { jm: here };
      if (replace && history.state?.jm?.key === key) {
        if (history.state.directory) state.directory = history.state.directory;
        if (history.state.shelf) state.shelf = history.state.shelf;
        if (history.state.member) state.member = history.state.member;
      }
      history[replace ? 'replaceState' : 'pushState'](state, '', next);
    } catch {
      // 某些本地文件浏览器禁用 History API，阅读和复制仍可使用。
    }
  }
  function go(key, layer, replace = false) {
    if (restoring) {
      rendered = { key, layer };
      return;
    }
    showTitle(key, layer);
    if (returning) {
      if (returning.target === key) return;
      here = { key, layer, base: tab, trail: [] };
      return;
    }
    if (key === here.key) return;
    if (layer === 'chapter') {
      const sameList = here.layer === 'chapter' && (tab === 6 || tab === 3) && here.base === tab &&
        key.split('-')[0] === here.key.split('-')[0];
      if (sameList && key.startsWith('gazette')) {
        const before = JMNews.parse(here.key);
        const next = JMNews.parse(key);
        const swap = before?.page === 'me' && next?.page === 'me' && before.d.no === next.d.no;
        return mark(key, layer, [], swap);
      }
      return mark(key, layer, [], sameList);
    }
    if ((key === 'films' || (key === 'gallery' && here.layer === 'painting')) && here.trail[here.trail.length - 1] === key)
      return retreat(key, layer);
    if (layer !== 'panel' && layer === here.layer && here.key !== 'films') replace = true;
    const trail = replace && here.layer === layer ? here.trail : [...here.trail, here.key];
    mark(key, layer, trail, replace && here.layer === layer);
  }
  function panel(key, replace) {
    resetShare(share);
    if (currentPane) currentPane.route = key;
    share.hidden = !key;
    if (key) go(key, 'panel', replace);
    if (!frames.length && canBackToList()) $('#back').hidden = false;
  }
  // 跨主卷会关闭弹窗。把列表状态只留在来处的历史项，同一篇可能在多条原话下出现。
  const memberActions = ['fate', 'abode', 'hear'];
  const memberLinks = memberActions.map(key => '[data-' + key + ']').join(',');
  function listKey(button) {
    if (button.matches('.jmIssue,.jmAllTopics,.jmClipLink')) return 'issue-' + button.pathname.split('/').pop();
    const {jrCard, read, dest, resume} = button.dataset;
    // 续读入口和编年里的同一折可能同名，不能互相抢焦点。
    if (jrCard) return 'card-' + jrCard;
    if (resume) return 'resume';
    const action = memberActions.find(key => key in button.dataset);
    if (action) return action + '-' + button.dataset[action];
    return dest ? 'dest-' + dest : 'read-' + read;
  }
  function listEntries(key) {
    const entries = '[data-read],[data-dest],[data-resume],.jmIssue,.jmAllTopics,.jmClipLink,' + memberLinks;
    return [...inner.querySelectorAll(entries)].filter(b => listKey(b) === key);
  }
  function rememberList(name, data, button) {
    if (history.state?.jm?.key !== currentPane?.route) return;
    if (button) {
      button.focus({preventScroll:true});
      const key = listKey(button);
      data.anchor = {key, index:listEntries(key).indexOf(button),
        top:button.getBoundingClientRect().top - inner.getBoundingClientRect().top};
      data.scroll = inner.scrollTop;
      data.paneHeight = inner.clientHeight;
    }
    try {
      history.replaceState({...history.state, [name]:data}, '');
    } catch {}
  }
  function restoreList(saved) {
    if (!saved) return false;
    inner.scrollTop = saved.scroll || 0;
    const {anchor} = saved;
    const button = anchor && listEntries(anchor.key)[anchor.index];
    if (!button?.getClientRects().length) return false;
    // 新出现的续读卡可能改变前文高度，按原按钮校准滚动位置。
    const rect = button.getBoundingClientRect();
    inner.scrollTop += rect.top - inner.getBoundingClientRect().top - anchor.top;
    restorePaneFocus(button, saved.paneHeight && saved.paneHeight !== inner.clientHeight);
    return true;
  }
  // 小传跳到问情谱、山河图或曲目时，先记下按钮，再让各卷的处理器收起弹窗。
  inner.addEventListener('click', e => {
    const button = e.target.closest(memberLinks);
    if (button?.closest('.profile')) rememberList('member', {pageTop:scrollY}, button);
  }, true);
  // 导读里的串读沿用开卷记录。去独立专题则记住来处，后退重建首页或内页时再找回链接。
  const topicLinks = '.jrRoutes a, #shelf .jmIssue, #shelf .homeTitle a, #inner .lampFollow, #inner .snowFollow';
  const topicKey = link => link.pathname.split('/').pop() + link.hash;
  document.addEventListener('click', e => {
    const link = e.target.closest(topicLinks);
    if (!link || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    if (link.matches('.jrRoutes [href^="#"]')) {
      e.preventDefault();
      return JMNav.visit(link.hash.slice(1));
    }
    const topic = {key:topicKey(link), top:link.getBoundingClientRect().top,
      width:innerWidth, height:innerHeight, guide:$('.jrFirst').open};
    if (tab === 0 && (filter || field.value)) topic.roster = {filter, query:field.value};
    try {
      history.replaceState({...history.state, topic}, '');
    } catch {}
  });
  function restoreTopic(saved) {
    const scope = pane.open ? inner : $('#shelf');
    const link = [...scope.querySelectorAll(topicLinks)].find(a => topicKey(a) === saved.key);
    if (!link) return;
    if (saved.guide) $('.jrFirst').open = true;
    const fold = link.closest('details');
    if (fold) fold.open = true;
    link.focus({preventScroll:true});
    const scroller = inner.contains(link) ? inner : document.scrollingElement;
    function align() {
      if (document.activeElement !== link) return;
      const rect = link.getBoundingClientRect();
      const top = saved.width === innerWidth && saved.height === innerHeight
        ? saved.top : (innerHeight - rect.height) / 2;
      scroller.scrollBy({top:rect.top - top, behavior:'instant'});
    }
    // 内页的滚动由本站管理，首帧就定位，不等头像和配图。字库到齐时只校准未滚动的页面。
    function position() {
      align();
      const top = scroller.scrollTop;
      document.fonts.ready.then(() => {
        if (scroller.scrollTop === top) align();
      });
    }
    if (scroller === inner) requestAnimationFrame(position);
    else addEventListener('pageshow', position, {once:true});
  }
  function retreat(key, layer) {
    if (restoring || here.key !== hash() || here.key === key) return;
    const idx = here.trail.lastIndexOf(key);
    if (idx >= 0 && !returning) {
      returning = { source: here, target: key };
      history.go(idx - here.trail.length);
    } else mark(key, layer, [], true);
  }
  function closed(...layers) {
    if (!restoring && layers.includes(here.layer)) {
      if (pane.open && currentPane?.route) showTitle(currentPane.route, 'panel');
      else document.title = chapterTitle;
      if (pane.open && currentPane?.route) retreat(currentPane.route, 'panel');
      else if (here.layer !== 'panel' && here.trail.includes('directory')) retreat('directory', 'panel');
      else retreat(chapterKey(tab), 'chapter');
    }
  }
  // 跨主卷后浏览器能恢复上一页，弹窗的节点栈却已清空。只回到本站实际记下的列表。
  function canBackToList() {
    return here?.layer === 'panel' && here.key === currentPane?.route && here.key === hash() &&
      /^(?:directory|gallery|painting-\d+|threads(?:-\d+){0,2})$/.test(here.trail[here.trail.length - 1]);
  }
  window.JMNav = {
    go,
    canBackToList,
    rememberList,
    restoreList,
    visit(key, nickname) {
      const index = chapterIndex(key);
      if (index >= 0) {
        const album = JMAlbums.shelfIndex(key);
        const inBooks = tab === 7 && index === 7;
        if (pane.open) closePane();
        const within = tab === 6 && index === 6;
        switchTab(index, !within, key);
        JMGuide.alignAnchor(key);
        if (album || inBooks) {
          grid.querySelector('.jaNav').scrollIntoView({block:'start', behavior:'instant'});
          grid.querySelector(album ? '.jaSelected' : '#jaHosts button')?.focus({preventScroll:true});
        }
        if (within) {
          const gate = $('#tjGate');
          const top = gate.getBoundingClientRect().top;
          if (top < ($('.mastHead').offsetHeight || $('header').offsetHeight)) {
            gate.scrollIntoView({ block: 'start', behavior: 'instant' });
          }
        }
      } else if (JMStage.matches(key)) JMStage.open(key, true);
      else read(key, nickname);
    },
    panel,
    closed,
    seal() {
      try {
        history.pushState({ jm: here, seal: true }, '', location.href);
      } catch {}
    },
    tab(n, section) {
      chapterTitle = document.title;
      go(JMGuide.anchor(section)?.tab === n ? section : chapterKey(n), 'chapter');
    },
    returnPane(key) {
      resetShare(share);
      share.hidden = !key;
      if (key) {
        if (restoring) rendered = { key, layer: 'panel' };
        else {
          showTitle(key, 'panel');
          retreat(key, 'panel');
        }
      }
    }
  };
  pane.addEventListener('close', () => {
    if (!pane.open) closed('panel');
  });
  // 同游图有独立弹层并截断冒泡。换栏先收起旧目录，返回仍交给原有的行卷记录。
  document.addEventListener('click', e => {
    const link = e.target.closest('.jaNav a');
    if (!link || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    e.preventDefault();
    const key = link.hash.slice(1);
    if (key === here.key) return;
    if (pane.open) closePane();
    if ($('#jmGallery').open) JMStage.clear();
    // 从目录跳入画目时，收卷应回目录；明确点列传则直接回问情谱。
    if (key === 'love' && tab === 7 && !filter && !here.trail.includes('directory')) return;
    JMNav.visit(key);
  }, true);
  function read(key, nickname) {
    const [name, value, page] = key.split('-');
    const i = Number(value) - 1;
    const p = people.find((person) => String(person.uid) === value);
    if (/^(court|translate|mirror|romance)(-|$)/.test(key)) return JMFun.open(key);
    if (/^(parallel|portraits|portrait-[0-9]+|folios|folio-[0-9]+)$/.test(key)) return JMPortraitBook.open(key);
    if (/^threads(?:-\d+){0,2}$/.test(key) || /^thread-[a-z]+(?:-[1-9]\d*)?$/.test(key)) return JMRead.open(key);
    if (key === 'draw') return draw();
    if (key === 'directory') return JMGuide.open();
    if (name === 'directory' && !page) return JMGuide.openShared(value);
    if (key === 'quotes') return JMQuotes.open();
    if (key === 'saved') return JMQuotes.saved();
    if (/^quote-[a-z\d-]+$/i.test(key)) return JMQuotes.open(key.slice(6));
    if (key === 'photo' || /^photo-[a-z][a-z0-9]*$/.test(key)) return photograph(value);
    if (key === 'lessons') return studyList();
    if (key === 'letters') return letterIndex();
    if (key === 'drama') return JMPlay.list();
    const river = /^river([1-9]\d*)(?:-([1-9]\d*))?(?:-art([1-9]\d*))?$/.exec(key);
    if (river) {
      const r = +river[1] - 1, n = +(river[2] || 1) - 1, picture = +(river[3] || 1) - 1;
      if (archive.heroines[r]?.stages[n] && picture < JMAlbums.count(r)) JMRiver(r, false, n, picture, !!river[2] && !river[3]);
      return;
    }
    if (page !== undefined || !/^\d+$/.test(value)) return;
    switch (name) {
      case 'peak':
        if (window.JMPeaks?.has(value)) JMPeaks.open(value);
        break;
      case 'ming':
        if (p && window.JMTian?.has(p.i)) JMMing.open(p.i);
        break;
      case 'member':
        if (p) {
          profile(p.i, false, nickname);
          const saved = restoring && history.state?.jm?.key === key && history.state.member;
          if (saved) {
            window.scrollTo({top:saved.pageTop, behavior:'instant'});
            restoreList(saved);
            highlightSection();
          }
        }
        break;
      case 'lesson':
        if (p) learn(p.i);
        break;
      case 'letter':
        if (p && archive.letters[p.i]) letterBook(p.i);
        break;
      case 'night':
        if (archive.night[i]) nightStory(i);
        break;
      case 'record':
        if (stories[i]) openRecord(i);
        break;
      case 'book':
        if (books[i]) bookView(i);
        break;
      case 'lot': {
        const chosen = pool.find(q => q.lot === +value);
        if (chosen) draw(chosen);
        break;
      }
      case 'omen':
        JMOmen(i);
        break;
      case 'drama':
        if (archive.drama[i]) JMPlay.show(i);
        break;
      case 'scroll':
        if (archive.artworks[i]) readScroll(i);
        break;
    }
  }
  function background(key) {
    if (/^(parallel|river|letter|drama|romance|folio|gallery$|painting-)/.test(key)) return 7;
    if (/^(court|mirror)/.test(key)) return 5;
    if (/^(?:translate|quotes$|quote-|saved$)/.test(key)) return 2;
    if (/^record-/.test(key)) return 1;
    if (/^(book|lesson)/.test(key)) return 4;
    if (/^omen/.test(key)) return 3;
    if (/^(ming|peak)-/.test(key)) return 6;
    if (/^(scroll|mv-)/.test(key)) return 8;
    return 0;
  }
  function restore() {
    const key = hash();
    const prior = history.state?.jm;
    const saved = prior?.key === key && chapters[prior.base] ? prior : null;
    const n = chapterIndex(key);
    const base = n >= 0 ? n : (saved?.base ?? background(key));
    const gallery =
      key === 'gallery' || (/^painting-\d+$/.test(key) && archive.outings.some((a) => a.id === +key.slice(9)));
    restoring = true;
    rendered = null;
    try {
      if (!gallery || !$('#jmGallery').open) JMStage.clear();
      if ($('#jmReader')?.open && !key.startsWith('scroll-')) $('#jmReader').close();
      const section = [3,6,7].includes(n) ? key : (saved?.section || (base === 7 ? 'love' : key.startsWith('ming-') ? 'ledger' : key.startsWith('peak-') ? 'peaks' : 'rank'));
      if (tab !== base || ([3,6,7].includes(base) && chapterKey(base) !== section)) switchTab(base, false, section);
      if (gallery && ($('#jmGallery').open || (pane.open && saved?.trail.includes(currentPane?.route)))) {
        JMArt.open(+key.slice(9) || 0);
      } else if (pane.open && currentPane?.route === key) {
        panel(key, true);
      } else if (pane.open && frames[frames.length - 1]?.route === key) {
        backPane();
      } else if (!pane.open || !JMRead.restoreScene(key)) {
        if (pane.open) closePane();
        if (n >= 0) rendered = { key, layer: 'chapter' };
        else if (JMStage.matches(key)) JMStage.open(key);
        else read(key);
      }
      const target = rendered || { key: chapterKey(base), layer: 'chapter' };
      showTitle(target.key, target.layer);
      if (n >= 0) JMGuide.alignAnchor(target.key);
      // 已在正确历史项时沿用它，避免极速翻卷触发 WebKit 的 History 写入上限。
      if (saved?.key === target.key && saved.layer === target.layer && saved.base === tab) here = saved;
      else mark(target.key, target.layer, saved?.trail || [], true);
      if (pane.open && !frames.length) $('#back').hidden = !canBackToList();
    } finally {
      restoring = false;
    }
  }
  // 方印位于女君传或画卷之上，返回时只合上方印，保留原卷和阅读位置。
  const gate = $('#jmGate');
  gate.addEventListener('close', () => {
    if (!gate.open && history.state?.seal) history.back();
  });
  addEventListener('popstate', (event) => {
    if (returning && !event.state?.jm && hash() !== returning.target && hash() !== returning.source.key) {
      returning.direct = hash();
    }
    if (history.state?.seal) gate.showModal();
    else if (gate.open) gate.close();
  });
  addEventListener('hashchange', (e) => {
    if (e.newURL !== location.href || returned()) return;
    restore();
  });
  const topic = performance.getEntriesByType('navigation')[0]?.type === 'back_forward' && history.state?.topic;
  if (topic?.roster) {
    filter = topic.roster.filter;
    field.value = topic.roster.query;
    controls();
    render();
  }
  // 重建小传前先找回名录卡片，让收卷时的焦点和上下位人选都沿用原筛选。
  if (topic && history.state.jm?.trail[0] === 'home') {
    const entry = history.state.jm.trail[1] || history.state.jm.key;
    const person = showing.find(p => 'member-' + p.uid === entry);
    if (person) grid.querySelector('.card[data-person="' + person.i + '"]')?.focus({preventScroll:true});
  }
  if (location.hash) restore();
  else {
    here = { key: 'home', layer: 'chapter', base: 0, trail: [] };
    try {
      history.replaceState({ jm: here }, '', location.href);
    } catch {}
  }
  if (topic) restoreTopic(topic);
  function shareLink(button) {
    if (button.dataset.shareRoute) return url(button.dataset.shareRoute);
    if (here.key === 'directory') return url(JMGuide.shareKey());
    if (here.key.startsWith('river') && inner.querySelector('[data-river-open]')) return url(JMAlbums.shareKey());
    return url(here.key);
  }
  async function copy(link, button) {
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      const input = document.createElement('textarea');
      input.value = link;
      input.style.cssText = 'position:fixed;left:0;top:0;opacity:0';
      (button.closest('dialog') || document.body).append(input);
      input.select();
      let copied = false;
      try {
        copied = document.execCommand('copy');
      } catch {}
      input.remove();
      button.focus({ preventScroll: true });
      if (!copied) return window.prompt('复制此链接分享', link);
    }
    if (!button.isConnected || button.dataset.copied || link !== shareLink(button))
      return;
    // 恢复时连图标一起放回，保留原来的可访问标记和事件。
    const old = [...button.childNodes];
    button.dataset.copied = '1';
    button.textContent = '已复制';
    feedback.set(button, { old, timer: setTimeout(() => resetShare(button), 1600) });
  }
  document.addEventListener(
    'click',
    (e) => {
      const b = e.target.closest('[data-share-route]');
      if (!b) return;
      e.preventDefault();
      e.stopPropagation();
      copy(shareLink(b), b);
    },
    true
  );
})();

;
/* scripts/updates.js */
// Pages 会缓存入口。首屏尚未操作时可直接换到新版，阅读或答题中只提示。
(() => {
  const build = document.querySelector('meta[name="jm-build"]').content;
  if (!build || !/^https?:$/.test(location.protocol)) return;
  let last = 0,
    busy = false,
    shown = '',
    used = false;
  for (const event of ['pointerdown', 'keydown', 'wheel', 'touchstart']) {
    document.addEventListener(
      event,
      () => {
        used = true;
      },
      { capture: true, passive: true, once: true }
    );
  }
  function upgrade(version) {
    const url = new URL(location.href);
    if (url.searchParams.get('v') === version) url.searchParams.set('r', String(Date.now()));
    else url.searchParams.set('v', version);
    location.replace(url);
  }
  function announce(version) {
    shown = version;
    const note = document.createElement('aside');
    note.id = 'jmUpdate';
    note.setAttribute('role', 'status');
    note.innerHTML = '<span>新卷已到</span><button>更新此页</button><button>稍后</button>';
    note.querySelector('button').onclick = () => upgrade(version);
    note.lastElementChild.onclick = () => note.remove();
    document.getElementById('jmUpdate')?.remove();
    document.body.append(note);
  }
  async function check() {
    if (document.hidden || busy || Date.now() - last < 45000) return;
    const initial = !last;
    last = Date.now();
    busy = true;
    try {
      const response = await fetch('./version.txt?check=' + last, { cache: 'no-store' });
      if (!response.ok) return;
      const version = (await response.text()).trim();
      if (!/^[0-9a-f]{12}$/.test(version) || version === build || shown === version) return;
      const current = new URL(location.href).searchParams.get('v');
      if (initial && !used && !document.hidden && performance.now() < 3500 && current !== version) {
        upgrade(version);
      } else {
        // 提示放在卷面，合上弹窗后可见，避免挡住影片和题目。
        announce(version);
      }
    } catch {
      // 网络恢复或切回此页时再查，保留当前阅读位置。
    } finally {
      busy = false;
    }
  }
  addEventListener('pageshow', check);
  document.addEventListener('visibilitychange', check);
  setInterval(check, 90000);
  check();
})();

