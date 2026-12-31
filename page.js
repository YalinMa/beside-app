{
  // 按访客的系统显示对应的下载按钮和快捷键
  const ua = navigator.userAgent, os = /iPhone|iPad|Android/.test(ua) ? 'any' : /Mac/.test(ua) ? 'mac' : /Windows/.test(ua) ? 'win' : 'any';
  for (const e of document.querySelectorAll('[data-mac]')) e.textContent = e.dataset[os] || e.dataset.mac;

  // 点了才加载视频，不拖慢打开速度
  const v = document.querySelector('.v');
  v.onclick = () => {
    const m = document.createElement('video');
    Object.assign(m, { src: v.dataset.src, controls: true, autoplay: true, playsInline: true });
    m.poster = v.querySelector('img').currentSrc;
    v.replaceWith(m); m.focus();
  };

  // 宽屏才装右侧的真编辑器；页面滚到哪一段，它就翻到哪篇笔记
  const panel = document.querySelector('.panel'), wide = matchMedia('(min-width:1080px)');
  // 宽屏时滚动的是左侧这一栏，先给它焦点，空格和方向键才能翻页
  if (wide.matches) document.querySelector('.page').focus({ preventScroll: true });
  let frame, note = 'home';
  const send = () => frame?.contentWindow.postMessage({ show: note }, location.origin);
  const mount = () => {
    if (frame || !wide.matches || location.protocol === 'file:') return;
    frame = Object.assign(document.createElement('iframe'), { src: panel.dataset.src, title: panel.dataset.title });
    panel.append(frame);
  };
  addEventListener('message', (e) => {
    if (e.source !== frame?.contentWindow || e.data?.beside !== 'ready') return;
    panel.classList.add('on'); send();
  });
  document.readyState === 'complete' ? mount() : addEventListener('load', mount);
  wide.addEventListener('change', mount);
  const seen = new IntersectionObserver((all) => {
    for (const x of all) if (x.isIntersecting && x.target.dataset.note !== note) { note = x.target.dataset.note; send(); }
  }, { rootMargin: '-50% 0px -50% 0px' });
  document.querySelectorAll('[data-note]').forEach((s) => seen.observe(s));
}
