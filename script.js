(function () {
  const BASE_W = 1440;
  const BASE_H = 10687; // full artboard height: bottom of the last divider (10509 + 178)

  const wrap = document.getElementById('wrap');
  const canvas = document.getElementById('canvas');
  const headerStage = document.getElementById('headerStage');
  const intro = document.getElementById('intro');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let scale = 1;

  // Scale the 1440px artboard (and the fixed header) to fit narrower viewports
  function fit() {
    scale = Math.min(1, window.innerWidth / BASE_W);
    const t = `translateX(-50%) scale(${scale})`;
    canvas.style.transform = t;
    if (headerStage) headerStage.style.transform = t;
    wrap.style.height = `${BASE_H * scale}px`;
  }
  fit();
  window.addEventListener('resize', fit);

  // Intro cover, then hide
  function hideIntro() {
    if (intro) intro.classList.add('done');
  }
  if (reduceMotion) {
    hideIntro();
  } else {
    window.addEventListener('load', () => setTimeout(hideIntro, 1400));
  }

  // Reveal elements as they enter the viewport
  const revealEls = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -5% 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  }

  // Smooth scroll for in-page links (nav + project images), accounting for the artboard scale
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href').slice(1);
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      const y = wrap.offsetTop + target.offsetTop * scale;
      window.scrollTo({ top: y, behavior: reduceMotion ? 'auto' : 'smooth' });
    });
  });
})();
