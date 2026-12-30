const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;

document.querySelectorAll('.pin').forEach((b, i) => {
  b.onclick = () => {
    const r = b.getBoundingClientRect();
    const x = r.x + r.width / 2;
    const y = r.y + r.height / 2;

    if (i === 2) {
      b.setAttribute('aria-pressed', document.body.classList.toggle('warm'));
    }
    if (i === 0 && motion) {
      const w = document.createElement('span');
      w.className = 'wave';
      w.innerHTML = '<i></i>'.repeat(7);
      b.append(w);
      setTimeout(() => w.remove(), 1600);
    }
    if (i === 1 && motion) {
      document.body.animate([{ filter: 'brightness(1.9)' }, {}], 320);
    }
    if (motion && (i === 10 || i === 6)) {
      b.style.zIndex = 8;
      const s = i === 10 ? -1 : 1;
      b.animate(
        [
          {},
          { translate: s * 40 + 'vw -12vh', rotate: '-22deg' },
          { translate: s * 15 + 'vw -45vh', rotate: '25deg' },
          { translate: -s * 20 + 'vw -25vh' },
          {}
        ],
        2200
      ).onfinish = () => {
        b.style.zIndex = '';
      };
      return;
    }
    if (motion) {
      b.animate(
        i === 9
          ? [{}, { rotate: '30deg' }, { rotate: '-25deg' }, { rotate: '15deg' }, {}]
          : [{}, { scale: 1.14, rotate: i === 4 ? '96deg' : '22deg' }, {}],
        i === 9 ? 1100 : 550
      );
    }

    const single = i === 1 || i === 8;
    const count = single || !motion ? 1 : 10;
    const symbols = ['♫', '', '✧', '✧', '', '♪', '✧', '★', 'Hello, sunshine!', '♡', '✧', '✦'];

    for (let j = 0; j < count; j++) {
      const f = document.createElement('span');
      const a = (j * Math.PI) / 5;
      f.className = 'fx';
      f.textContent = symbols[i];

      if (i === 1) {
        f.style.cssText =
          'background:#fff url(assets/sky.png) center/cover;width:118px;height:94px;border:7px solid white;border-bottom-width:22px;box-shadow:1px 4px 12px #39473355;rotate:8deg';
      }
      if (i === 8) {
        f.style.cssText =
          'color:#28496d;font-size:15px;padding:10px;background:#fff5bc;border-radius:14px;box-shadow:0 4px 12px #294c7322';
      }
      if (i === 4 || i === 11) {
        f.style.cssText =
          'background:#ffbf28;width:10px;height:30px;border-radius:100%;rotate:' + j * 36 + 'deg';
      }

      f.style.left = Math.max(6, Math.min(x - 9, innerWidth - (single ? 155 : 35))) + 'px';
      f.style.top = y + 'px';
      document.body.append(f);

      const end = single ? '0 46px' : Math.cos(a) * 93 + 'px ' + (Math.sin(a) * 90 - 14) + 'px';
      f.animate(
        [
          { opacity: 1 },
          { translate: motion ? end : '0 0', opacity: 1, offset: 0.68 },
          { translate: motion ? end : '0 0', opacity: 0 }
        ],
        single ? 1850 : 930
      ).onfinish = () => f.remove();
    }
  };
});

document.querySelector('a').onclick = e => {
  if (motion && !e.ctrlKey && !e.metaKey) {
    e.preventDefault();
    document.body.classList.add('leave');
    setTimeout(() => (location.href = 'about.html'), 810);
  }
};

addEventListener('pageshow', () => document.body.classList.remove('leave'));
