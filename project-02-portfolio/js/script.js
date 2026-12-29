const root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* 1. Intro: page animations start only after it leaves */
function startPage() {
  if (root.classList.contains('ready')) return;
  root.classList.add('ready');
  countUp();
}

function runIntro() {
  const intro = document.getElementById('welcome-intro');
  if (!intro) return startPage();

  const key = 'gaganPortfolioIntroShown';
  const replay = location.search.includes('intro'); // index.html?intro
  let seen = false;
  try {
    seen = sessionStorage.getItem(key) !== null;
    sessionStorage.setItem(key, 'true');
  } catch (e) { /* storage blocked: just play it */ }

  if (seen && !replay) {
    intro.remove();
    return startPage();
  }
  setTimeout(() => {
    intro.classList.add('intro-exit');
    setTimeout(startPage, 500);
    setTimeout(() => intro.remove(), 1500);
  }, 2600);
}

/* 2. Stat counters */
function countUp() {
  if (calm) return;
  document.querySelectorAll('[data-count]').forEach(el => {
    const end = Number(el.dataset.count);
    const suffix = el.dataset.suffix || '';
    const start = performance.now() + 700;
    el.textContent = '0' + suffix;
    const tick = now => {
      const p = Math.min(Math.max((now - start) / 1400, 0), 1);
      el.textContent = Math.round(end * (1 - (1 - p) ** 3)) + suffix;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

/* 3. Reveal on scroll */
function initReveal() {
  const items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    items.forEach(el => el.classList.add('in'));
    return;
  }
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      io.unobserve(entry.target);
    });
  }, { threshold: 0.15 });
  items.forEach(el => io.observe(el));
}

/* 4. Scroll-to-top ring */
function initScrollTop() {
  const btn = document.getElementById('scrollTopBtn');
  const path = document.getElementById('progressPath');
  if (!btn || !path) return;

  const length = path.getTotalLength();
  path.style.strokeDasharray = length;
  const update = () => {
    const max = root.scrollHeight - innerHeight;
    path.style.strokeDashoffset = length * (1 - (max > 0 ? scrollY / max : 0));
    btn.classList.toggle('visible', scrollY > 150);
  };
  addEventListener('scroll', update, { passive: true });
  btn.addEventListener('click', () => scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }));
  update();
}

const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();
initReveal();
initScrollTop();
runIntro();