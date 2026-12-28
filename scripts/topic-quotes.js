const JMQuoteReading = (() => {
  // 记住段落和它在屏幕上的位置，横竖屏切换后仍能回到原处。
  const passages = () => document.querySelectorAll('main :is(p,h2,h3,blockquote,.quote,li,summary,button,figure,img):not(#echoes *)');
  function position() {
    const saved = { y:scrollY };
    if (!scrollY) return saved;
    let distance = innerHeight / 2;
    passages().forEach((el, i) => {
      const r = el.getBoundingClientRect();
      if (!r.height || el.closest('aside')) return;
      // 章节开头优先保住标题，防止首段把标题挤进吸顶栏。
      const heading = el.matches('h2') && r.top >= 0 && r.top <= innerHeight / 2;
      const d = heading ? -1 : Math.abs(r.top + r.height / 2 - innerHeight / 2);
      if (d < distance) {
        saved.passage = i;
        saved.offset = r.top;
        distance = d;
      }
    });
    return saved;
  }
  function restore(saved) {
    const el = saved.passage != null && passages()[saved.passage];
    if (el?.offsetHeight) scrollBy(0, el.getBoundingClientRect().top - saved.offset);
    else scrollTo(0, saved.y);
  }

  // 只标记搜索副本，保留署名、时间标签和选笺原文。
  function markTerms(hits, terms) {
    const words = terms.filter(Boolean).map(t => /^#\d+$/.test(t) ? '#' + String(Number(t.slice(1))).padStart(2, '0') : t);
    if (!words.length) return;
    const walker = document.createTreeWalker(hits, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const text = node.data;
      const lower = text.toLowerCase();
      let start = 0;
      for (let i = 0; i < text.length;) {
        const word = words.find(t => lower.startsWith(t, i));
        if (!word) { i++; continue; }
        const mark = document.createElement('mark');
        mark.textContent = text.slice(i, i + word.length);
        node.before(text.slice(start, i), mark);
        i += word.length;
        start = i;
      }
      if (start) node.data = text.slice(start);
    }
  }
  return { markTerms, position, restore };
})();
