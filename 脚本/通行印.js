// 方印是同一房间码的两种读法。小屏点开后可扫码，也可直接去直播间。
(() => {
  const locations = {
    倾云阙: [520, 615],
    '06': [1241, 620],
    '07': [459, 586],
    '08': [1245, 661],
    15: [470, 571],
    16: [1269, 564],
    17: [1246, 559],
    18: [1212, 602]
  };
  const modal = document.createElement('dialog');
  modal.id = 'jmGate';
  modal.setAttribute('aria-labelledby', 'jmGateTitle');
  modal.innerHTML =
    '<article><button data-gate-close aria-label="关闭通行印">×</button><small>倾云阙　·　歪门正道</small><h2 id="jmGateTitle">这一笑，歪到哪儿了？</h2><img width="462" height="462" alt="FG 直播间的二维码" loading="lazy" src="' + esc(jmAsset('素材/通行印.png')) + '"><p>本向暖门寻一笑，谁知拐进枫哥庙。</p><a target="_blank" rel="noopener noreferrer" href="https://www.douyu.com/9999">去看枫哥 · 斗鱼 9999 ↗</a></article>';
  document.body.append(modal);
  const open = () => {
    if (modal.open) return;
    modal.showModal();
    window.JMNav?.seal();
  };
  modal.addEventListener('click', (e) => {
    e.stopPropagation();
    if (e.target === modal || e.target.closest('[data-gate-close]')) modal.close();
  });
  modal.addEventListener('keydown', (e) => e.stopPropagation());
  window.addEventListener('hashchange', () => modal.close());
  document.addEventListener(
    'click',
    (e) => {
      if (e.target.closest('[data-gate]')) {
        e.preventDefault();
        e.stopPropagation();
        open();
        return;
      }
      const a = e.target.closest('.jgImage,.jmHeroine > a');
      if (!a || !e.detail) return;
      const img = a.querySelector('img');
      const key = img?.getAttribute('src')?.split('/').pop()?.split('.')[0];
      const pt = locations[key];
      if (!pt) return;
      const r = img.getBoundingClientRect();
      if (
        Math.abs(e.clientX - r.left - (r.width * pt[0]) / 1536) > Math.max(22, r.width * 0.04) ||
        Math.abs(e.clientY - r.top - (r.height * pt[1]) / 1024) > Math.max(22, r.width * 0.04)
      )
        return;
      e.preventDefault();
      e.stopPropagation();
      open();
    },
    true
  );
})();
