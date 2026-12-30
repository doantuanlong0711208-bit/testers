if (q('.evidence-stack')) {
  const box = q('.evidence-stack');
  const figs = all('.evidence-stack figure');
  const modal = q('#viewer');
  const stage = q('.stage');
  const thumbs = document.createElement('div');
  thumbs.className = 'thumbs';
  box.after(thumbs);

  let continuous = true;
  let idx = 0;
  let zoom = 1;
  let root = box;
  let photo;
  let drag;

  function change(i) {
    idx = (i + figs.length) % figs.length;
    figs.forEach((f, k) => {
      f.hidden = !continuous && k !== idx;
      thumbs.children[k].classList.toggle('sel', k === idx);
    });
    photo = figs[idx].querySelector('img');
    if (modal.open) {
      photo = photo.cloneNode();
      stage.replaceChildren(photo);
    }
    zoom = 1;
    scale(1);
    root.scrollTo(0, 0);
  }

  function scale(z, x = root.clientWidth / 2, y = 0) {
    z = Math.max(0.5, Math.min(5, z));
    const rx = (root.scrollLeft + x) / zoom;
    const ry =
      (root === box
        ? Math.max(0, -box.getBoundingClientRect().top + innerHeight / 2)
        : root.scrollTop + y) / zoom;

    if (continuous && root === box) {
      figs.forEach(f => (f.querySelector('img').style.width = z * 100 + '%'));
    } else {
      photo.style.width = z * 100 + '%';
    }
    root.scrollLeft = rx * z - x;
    if (root === stage) {
      root.scrollTop = ry * z - y;
    } else if (zoom !== z && box.getBoundingClientRect().top < 0) {
      scrollBy(0, ry * (z - zoom));
    }
    zoom = z;
    all('output').forEach(
      o => (o.textContent = idx + 1 + ' / ' + figs.length + ' · ' + Math.round(z * 100) + '%')
    );
  }

  function open() {
    if (!modal.open) {
      modal.showModal();
      root = stage;
      change(idx);
    }
  }

  figs.forEach((f, i) => {
    const b = document.createElement('button');
    b.append(f.querySelector('img').cloneNode());
    b.onclick = () => {
      change(i);
      box.previousElementSibling.scrollIntoView({ block: 'start' });
    };
    thumbs.append(b);
    f.querySelector('a').onclick = e => {
      e.preventDefault();
      if (!drag) {
        change(i);
        open();
      }
    };
  });

  function mode(v) {
    continuous = v;
    thumbs.hidden = v;
    box.classList.toggle('long', v);
    all('.modes button').forEach((b, i) => b.setAttribute('aria-pressed', i === Number(!v)));
    change(idx);
  }

  all('.modes button').forEach((b, i) => (b.onclick = () => mode(!i)));
  mode(true);

  addEventListener('scroll', () => {
    if (!continuous || modal.open) return;
    const i = figs.findIndex(x => x.getBoundingClientRect().bottom > innerHeight * 0.4);
    if (i >= 0 && i !== idx) {
      idx = i;
      photo = figs[i].querySelector('img');
      all('output').forEach(
        o => (o.textContent = idx + 1 + ' / ' + figs.length + ' · ' + Math.round(zoom * 100) + '%')
      );
    }
  });

  modal.onclose = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    root = box;
    change(idx);
    if (continuous) figs[idx].scrollIntoView();
  };

  all('[data-c]').forEach(
    b =>
      (b.onclick = async () => {
        const a = b.dataset.c;
        if (a === 'full') {
          open();
          try {
            if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
            else await document.exitFullscreen();
          } catch {}
        }
        if (a === 'close') modal.close();
        if (a === 'plus' || a === 'minus') {
          scale(zoom + (a === 'plus' ? 0.25 : -0.25), root.clientWidth / 2, root.clientHeight / 2);
        }
        if (['prev', 'next'].includes(a)) {
          change(idx + (a === 'next' ? 1 : -1));
          if (!modal.open && continuous) figs[idx].scrollIntoView();
          else if (!modal.open && box.getBoundingClientRect().top < 0)
            box.previousElementSibling.scrollIntoView({ block: 'start' });
        }
      })
  );

  modal.onkeydown = e => {
    if (e.key === 'ArrowLeft') change(idx - 1);
    if (e.key === 'ArrowRight') change(idx + 1);
    if (e.key === '+') scale(zoom + 0.25);
    if (e.key === '-') scale(zoom - 0.25);
  };

  for (const r of [box, stage]) {
    let start;
    let pinch;
    const dist = e =>
      Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );

    r.addEventListener('touchstart', e => {
      drag = false;
      start = e.touches[0];
      pinch = e.touches.length === 2 ? dist(e) / zoom : 0;
    });
    r.addEventListener(
      'touchmove',
      e => {
        if (e.touches.length === 2 && pinch) {
          e.preventDefault();
          drag = true;
          scale(dist(e) / pinch, r.clientWidth / 2, innerHeight / 2);
        }
      },
      { passive: false }
    );
    r.addEventListener('touchend', e => {
      if ((continuous && !modal.open) || !start || pinch || zoom > 1) return;
      const x = e.changedTouches[0].clientX - start.clientX;
      const y = e.changedTouches[0].clientY - start.clientY;
      if (Math.abs(x) > 55 && Math.abs(x) > Math.abs(y)) {
        drag = true;
        change(idx + (x < 0 ? 1 : -1));
      }
    });
    r.onmousedown = e => {
      drag = false;
      e.preventDefault();
      const x = e.clientX;
      const y = e.clientY;
      const l = r.scrollLeft;
      const h = r.scrollTop;
      const sy = scrollY;
      document.onmousemove = v => {
        if (Math.abs(x - v.clientX) + Math.abs(y - v.clientY) > 5) drag = true;
        if (drag) {
          r.scrollLeft = l + x - v.clientX;
          if (r === stage) r.scrollTop = h + y - v.clientY;
          else scrollTo(0, sy + y - v.clientY);
        }
      };
      document.onmouseup = () => {
        document.onmousemove = null;
        document.onmouseup = null;
      };
    };
  }
}
