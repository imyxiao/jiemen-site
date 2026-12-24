// 长卷独立于人物详情，只有展卷时才请求这一幅原图。
(() => {
  const dlg = document.createElement('dialog');
  dlg.id = 'jmReader';
  dlg.setAttribute('aria-labelledby', 'jmReadName');
  const icon = (d) => '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>';
  dlg.innerHTML = `
    <div class="jrBar">
      <div class="jrFlip">
        <button data-jr="prev" aria-label="上一幅" title="上一幅（[）">${icon('M15 5l-7 7 7 7')}</button>
        <span class="jrCount"></span>
        <button data-jr="next" aria-label="下一幅" title="下一幅（]）">${icon('M9 5l7 7-7 7')}</button>
      </div>
      <strong id="jmReadName" aria-live="polite"></strong>
      <div class="jrActions">
        <div class="jrTools">
          <button data-jr="minus" aria-label="缩小" title="缩小（−）">${icon('M5 12h14')}</button>
          <span class="jrRatio" aria-live="polite" title="相对于适宽的倍率"></span>
          <button data-jr="plus" aria-label="放大" title="放大（+）">${icon('M5 12h14M12 5v14')}</button>
        </div>
        <button data-jr="fit" title="适合窗口宽度（0）">适宽</button>
        <a class="jrOpen" target="_blank" rel="noopener noreferrer" aria-label="新标签打开原图">原图${icon('M8 16L19 5M9 5h10v10')}</a>
        <a class="jrSave" target="_blank" rel="noopener noreferrer" download aria-label="下载原图">${icon('M12 3v12M6 9l6 6 6-6M4 16v4h16v-4')}下载<span>原图</span></a>
      </div>
      <button data-jr="exit" aria-label="关闭长卷" title="关闭（Esc）">${icon('M5 5l14 14M5 19L19 5')}</button>
      <div class="jrTrack" aria-hidden="true"></div>
    </div>
    <div class="jrView" role="region" tabindex="0" autofocus aria-label="长图正文，滚动阅读，双击放大或还原"></div>
    <div class="jrNotice" role="status"><span></span><button data-jr="retry">重新加载</button></div>`;

  const el = (s) => dlg.querySelector(s);
  const button = (id) => el('[data-jr="' + id + '"]');
  const view = el('.jrView'),
    note = el('.jrNotice'),
    track = el('.jrTrack');
  const sizes = [50, 67, 80, 100, 125, 150, 200, 250, 300, 400, 500, 600];
  const fit = sizes.indexOf(100);
  let index, step, image, drag, origin;
  function progress() {
    const end = view.scrollHeight - view.clientHeight;
    const ratio = end > 0 ? Math.min(1, Math.max(0, view.scrollTop / end)) : 0;
    track.style.transform = 'scaleX(' + ratio + ')';
  }
  function controls() {
    const loading = !note.hidden;
    const focus = document.activeElement;
    button('minus').disabled = loading || step === 0;
    button('plus').disabled = loading || step === sizes.length - 1;
    button('fit').disabled = loading;
    if (dlg.contains(focus) && focus.disabled) view.focus({ preventScroll: true });
    button('fit').setAttribute('aria-pressed', String(step === fit));
    el('.jrRatio').textContent = sizes[step] + '%';
    progress();
  }
  function zoom(to, point) {
    if (!note.hidden || to === step || !sizes[to]) return;
    // 以当前视野中心或双击位置为锚，避免长图缩放后跳到别处。
    const box = view.getBoundingClientRect(),
      before = image.getBoundingClientRect();
    const x = point?.clientX ?? box.left + view.clientWidth / 2;
    const y = point?.clientY ?? box.top + (view.scrollTop > 1 ? view.clientHeight / 2 : 0);
    const fx = (x - before.left) / before.width,
      fy = (y - before.top) / before.height;
    step = to;
    image.style.width = sizes[step] + '%';
    const after = image.getBoundingClientRect();
    view.scrollBy(after.left + fx * after.width - x, after.top + fy * after.height - y);
    controls();
  }
  function release() {
    if (drag && view.hasPointerCapture(drag.id)) view.releasePointerCapture(drag.id);
    drag = null;
    view.classList.remove('jrDragging');
  }
  function discard() {
    if (!image) return;
    image.onload = image.onerror = null;
    image.removeAttribute('src');
    view.replaceChildren();
    image = null;
  }
  function open(i) {
    const list = archive.artworks;
    const item = list?.[i];
    if (!Number.isInteger(i) || !item || !/^长图\/[^/\\?#]+\.png$/i.test(item.file)) return;
    index = i;
    step = matchMedia('(max-width: 800px), (pointer: coarse) and (max-height: 550px)').matches
      ? fit
      : sizes.indexOf(67);
    release();
    if (!dlg.open) {
      origin = document.activeElement;
      if (!dlg.isConnected) document.body.append(dlg);
    }
    el('#jmReadName').textContent = item.name;
    el('.jrCount').textContent = i + 1 + ' / ' + list.length;
    button('prev').disabled = button('next').disabled = list.length < 2;
    el('.jrOpen').href = el('.jrSave').href = item.file;
    el('.jrSave').download = item.file.split('/').pop();

    note.hidden = false;
    el('.jrNotice span').textContent = '正在展卷…';
    button('retry').hidden = true;
    discard();
    const img = new Image();
    image = img;
    img.style.width = sizes[step] + '%';
    img.style.width = sizes[step] + '%';
    img.style.width = sizes[step] + '%';
    img.style.width = sizes[step] + '%';
    img.style.width = sizes[step] + '%';
    img.style.width = sizes[step] + '%';
    img.style.width = sizes[step] + '%';
    img.style.width = sizes[step] + '%';
    img.alt = item.name;
    img.hidden = true;
    img.draggable = false;
    img.onload = () => {
      if (image !== img || !dlg.open) return;
      note.hidden = true;
      img.hidden = false;
      view.scrollTo(0, 0);
      controls();
    };
    img.onerror = () => {
      if (image !== img || !dlg.open) return;
      el('.jrNotice span').textContent = '原图未能载入，请确认「长图」目录与网页放在一起。';
      button('retry').hidden = false;
    };
    view.append(img);
    if (!dlg.open) dlg.showModal();
    if (!document.activeElement?.closest('.jrFlip')) view.focus({ preventScroll: true });
    controls();
    img.src = item.file;
  }
  function turn(offset) {
    const total = archive.artworks.length;
    if (total > 1) open((index + offset + total) % total);
  }
  dlg.addEventListener('close', () => {
    if (dlg.open) return;
    release();
    discard();
    if (origin?.isConnected) origin.focus({ preventScroll: true });
    origin = null;
  });
  dlg.addEventListener('click', (e) => {
    e.stopPropagation();
    switch (e.target.closest('[data-jr]')?.dataset.jr) {
      case 'prev':
        turn(-1);
        break;
      case 'next':
        turn(1);
        break;
      case 'exit':
        dlg.close();
        break;
      case 'minus':
        zoom(step - 1);
        break;
      case 'plus':
        zoom(step + 1);
        break;
      case 'fit':
        zoom(fit);
        break;
      case 'retry':
        open(index);
        break;
    }
  });
  dlg.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
    const page = view.clientHeight * 0.86;
    switch (e.key) {
      case 'Escape':
        dlg.close();
        break;
      case '=':
      case '+':
        zoom(step + 1);
        break;
      case '-':
      case '_':
        zoom(step - 1);
        break;
      case '0':
        zoom(fit);
        break;
      case '[':
        turn(-1);
        break;
      case ']':
        turn(1);
        break;
      case 'ArrowRight':
      case 'ArrowLeft': {
        const delta = e.key === 'ArrowRight' ? 1 : -1;
        if (view.scrollWidth > view.clientWidth) view.scrollBy((delta * view.clientWidth) / 4, 0);
        else turn(delta);
        break;
      }
      case 'ArrowUp':
        view.scrollBy(0, -70);
        break;
      case 'ArrowDown':
        view.scrollBy(0, 70);
        break;
      case 'PageUp':
        view.scrollBy(0, -page);
        break;
      case 'PageDown':
        view.scrollBy(0, page);
        break;
      case 'Home':
        view.scrollTop = 0;
        break;
      case 'End':
        view.scrollTop = view.scrollHeight;
        break;
      default:
        return;
    }
    e.preventDefault();
  });
  view.addEventListener('scroll', progress, { passive: true });
  // 横竖屏切换时，图像随容器等比伸缩，尽量留在原来的行上。
  let lastWidth;
  new ResizeObserver(() => {
    const width = view.clientWidth;
    if (width && lastWidth && width !== lastWidth && !note.hidden) {
      const scale = width / lastWidth;
      view.scrollTo(view.scrollLeft * scale, view.scrollTop * scale);
    }
    lastWidth = width;
    progress();
  }).observe(view);
  view.addEventListener('dblclick', (e) => {
    if (e.target === image || e.target === view) zoom(step === fit ? sizes.indexOf(200) : fit, e);
  });
  // 触控保留浏览器的惯性滚动与双指缩放，鼠标支持直接拖动画卷。
  view.addEventListener('pointerdown', (e) => {
    if (e.target !== image || e.pointerType !== 'mouse' || e.button !== 0) return;
    drag = { id: e.pointerId, x: e.clientX + view.scrollLeft, y: e.clientY + view.scrollTop };
    view.setPointerCapture(e.pointerId);
    view.classList.add('jrDragging');
  });
  view.addEventListener('pointermove', (e) => {
    if (drag?.id === e.pointerId) view.scrollTo(drag.x - e.clientX, drag.y - e.clientY);
  });
  view.addEventListener('lostpointercapture', release);
  window.readScroll = (index) => open(Number(index));
})();
