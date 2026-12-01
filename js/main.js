/* ==========================================================
   Invicta Abroad Studies – Home Page Scripts
   ========================================================== */
(function () {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Preloader ---------- */
  const finishLoad = () => {
    $('#preloader')?.classList.add('hide');
    document.body.classList.add('loaded');
  };
  window.addEventListener('load', () => setTimeout(finishLoad, 400));
  setTimeout(finishLoad, 3500); // safety

  /* ---------- Year ---------- */
  const y = $('#year'); if (y) y.textContent = new Date().getFullYear();

  /* ---------- Header / progress / to-top ---------- */
  const header = $('#header'), progress = $('#scrollProgress'), toTop = $('#toTop');
  const onScroll = () => {
    const st = window.scrollY;
    const h = document.documentElement.scrollHeight - innerHeight;
    header.classList.toggle('scrolled', st > 60);
    progress.style.width = (h > 0 ? (st / h) * 100 : 0) + '%';
    toTop.classList.toggle('show', st > 600);
    updateTimeline();
    parallax(st);
  };
  toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* ---------- Mobile nav ---------- */
  const burger = $('#burger'), nav = $('#nav'), overlay = $('#navOverlay');
  const setNav = (open) => {
    nav.classList.toggle('open', open);
    burger.classList.toggle('open', open);
    overlay.classList.toggle('show', open);
    burger.setAttribute('aria-expanded', open);
    document.body.classList.toggle('no-scroll', open);
  };
  burger.addEventListener('click', () => setNav(!nav.classList.contains('open')));
  overlay.addEventListener('click', () => setNav(false));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setNav(false); });

  // dropdown toggles (mobile tap / keyboard)
  $$('.dd-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const li = btn.parentElement;
      const open = !li.classList.contains('open');
      $$('.has-dd.open').forEach(o => { if (o !== li) { o.classList.remove('open'); o.firstElementChild.setAttribute('aria-expanded', 'false'); } });
      li.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open);
    });
  });
  $$('.nav a').forEach(a => a.addEventListener('click', () => {
    setNav(false);
    $$('.has-dd.open').forEach(o => o.classList.remove('open'));
  }));

  /* ---------- Active link on scroll ---------- */
  const sections = $$('main section[id]');
  const linkFor = id => $$('.nav__list > li > .nav__link').find(l => {
    if (l.getAttribute('href') === '#' + id) return true;
    const dd = l.parentElement.querySelector('.dropdown');
    return dd && dd.querySelector(`a[href="#${id}"]`);
  });
  const spy = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const link = linkFor(en.target.id);
      if (link) { $$('.nav__link.active').forEach(l => l.classList.remove('active')); link.classList.add('active'); }
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => spy.observe(s));

  /* ---------- Reveal on scroll ---------- */
  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); revealObs.unobserve(en.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach(el => revealObs.observe(el));

  /* ---------- Counters ---------- */
  const countObs = new IntersectionObserver(entries => {
    entries.forEach(en => {
      if (!en.isIntersecting) return;
      const el = en.target, end = +el.dataset.count, dur = 1400, t0 = performance.now();
      const tick = now => {
        const p = Math.min((now - t0) / dur, 1);
        el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      countObs.unobserve(el);
    });
  }, { threshold: 0.6 });
  $$('[data-count]').forEach(el => countObs.observe(el));

  /* ---------- Hero parallax ---------- */
  const pEls = $$('[data-parallax]');
  function parallax(st) {
    if (reduceMotion || innerWidth < 1025) return;
    pEls.forEach(el => { el.style.translate = `0 ${st * parseFloat(el.dataset.parallax)}px`; });
  }

  /* ---------- Magnetic buttons ---------- */
  if (!reduceMotion && matchMedia('(hover:hover)').matches) {
    $$('.magnetic').forEach(btn => {
      btn.addEventListener('mousemove', e => {
        const r = btn.getBoundingClientRect();
        btn.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.2}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
      });
      btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
    });

    /* 3D tilt cards */
    $$('.tilt').forEach(card => {
      card.addEventListener('mousemove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave', () => { card.style.transform = ''; card.style.transition = 'transform .6s cubic-bezier(.22,1,.36,1)'; });
      card.addEventListener('mouseenter', () => { card.style.transition = 'transform .1s'; });
    });
  }

  /* ---------- AP cards spotlight + filter ---------- */
  $$('.ap-card').forEach(c => c.addEventListener('mousemove', e => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    c.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }));
  const apCards = $$('.ap-card');
  apCards.forEach((c, i) => { c.classList.add('reveal'); c.style.transitionDelay = (i % 3) * 0.08 + 's'; revealObs.observe(c); });
  $$('.filter').forEach(btn => btn.addEventListener('click', () => {
    $$('.filter').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const f = btn.dataset.filter;
    apCards.forEach(c => {
      c.style.transitionDelay = '0s';
      c.classList.toggle('is-hidden', f !== 'all' && !c.dataset.cat.split(' ').includes(f));
    });
  }));

  /* ---------- Departments slider (buttons + drag) ---------- */
  const slider = $('#deptSlider');
  if (slider) {
    const step = () => slider.querySelector('.dept').offsetWidth + 24;
    $$('.slider-btn').forEach(b => b.addEventListener('click', () => slider.scrollBy({ left: step() * +b.dataset.dir, behavior: 'smooth' })));
    let down = false, sx = 0, sl = 0;
    slider.addEventListener('mousedown', e => { down = true; sx = e.pageX; sl = slider.scrollLeft; slider.classList.add('dragging'); });
    window.addEventListener('mouseup', () => { if (!down) return; down = false; slider.classList.remove('dragging'); });
    slider.addEventListener('mousemove', e => { if (!down) return; e.preventDefault(); slider.scrollLeft = sl - (e.pageX - sx); });
    // gentle autoplay
    let auto = setInterval(() => {
      if (slider.matches(':hover')) return;
      const max = slider.scrollWidth - slider.clientWidth;
      slider.scrollTo({ left: slider.scrollLeft >= max - 5 ? 0 : slider.scrollLeft + step(), behavior: 'smooth' });
    }, 4500);
    if (reduceMotion) clearInterval(auto);
  }

  /* ---------- Accordion ---------- */
  $$('.acc-head').forEach(h => h.addEventListener('click', () => {
    const item = h.parentElement, was = item.classList.contains('open');
    $$('.acc-item').forEach(i => i.classList.remove('open'));
    if (!was) item.classList.add('open');
  }));

  /* ---------- Timeline progress ---------- */
  const tl = $('#timeline'), fill = $('#timelineFill'), tlItems = $$('.tl-item');
  tlItems.forEach((it, i) => { if (i % 2) it.classList.add('right'); });
  function updateTimeline() {
    if (!tl) return;
    const r = tl.getBoundingClientRect(), mid = innerHeight * 0.6;
    const p = Math.min(Math.max((mid - r.top) / r.height, 0), 1);
    fill.style.height = p * 100 + '%';
    tlItems.forEach(it => it.classList.toggle('active', it.getBoundingClientRect().top + 30 < mid));
  }

  /* ---------- Enquiry form (front-end validation) ---------- */
  const form = $('#enquiryForm'), msg = $('#formMsg');
  form?.addEventListener('submit', e => {
    e.preventDefault();
    let ok = true;
    $$('[required]', form).forEach(f => {
      const valid = f.checkValidity();
      f.closest('.field').classList.toggle('error', !valid);
      if (!valid) ok = false;
    });
    if (!ok) { msg.className = 'form__msg err'; msg.textContent = 'Please fill in the highlighted fields.'; return; }

    // TODO: connect to backend (e.g. fetch('mail.php', { method:'POST', body:new FormData(form) }))
    const btn = form.querySelector('button[type="submit"]');
    btn.disabled = true; btn.firstChild.textContent = 'Sending… ';
    setTimeout(() => {
      msg.className = 'form__msg ok';
      msg.textContent = 'Thank you! Our counselling team will call you shortly.';
      form.reset(); btn.disabled = false; btn.firstChild.textContent = 'Request a Callback ';
    }, 900);
  });
  $$('input, select', form || document).forEach(f => f.addEventListener('input', () => f.closest('.field')?.classList.remove('error')));

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();
})();
