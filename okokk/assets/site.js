const q = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;

const menuBtn = q('.dock button');
if (menuBtn) {
  menuBtn.onclick = e =>
    e.currentTarget.setAttribute('aria-expanded', q('.dock').classList.toggle('open'));
}

const upBtn = q('.up');
if (upBtn) {
  upBtn.onclick = () => scrollTo({ top: 0, behavior: motion ? 'smooth' : 'instant' });
  addEventListener('scroll', () => (upBtn.hidden = scrollY < 600), { passive: true });
}

if (q('.mail')) {
  const paper = q('.paper');
  const env = q('.env');
  const mail = q('.mail');

  q('.post a').onclick = async e => {
    if (!motion || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    if (mail.classList.contains('fold')) return;
    mail.classList.add('fold');
    const a = paper.getBoundingClientRect();
    const b = env.getBoundingClientRect();
    await paper.animate(
      [
        {},
        { transform: 'rotateX(-66deg) scale(.65)', offset: 0.4 },
        {
          transform:
            'translate(' +
            (b.x + b.width / 2 - a.x - a.width / 2) +
            'px,' +
            (b.y + b.height / 2 - a.y - a.height / 2) +
            'px) scale(.12) rotate(-6deg)',
          opacity: 0
        }
      ],
      { duration: 820, easing: 'ease-in-out', fill: 'forwards' }
    ).finished;
    env.classList.add('shut');
    setTimeout(() => (location.href = 'index.html'), 520);
  };

  addEventListener('pageshow', () => {
    paper.getAnimations().forEach(a => a.cancel());
    mail.classList.remove('fold');
    env.classList.remove('shut');
  });
}
