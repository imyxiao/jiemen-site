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
