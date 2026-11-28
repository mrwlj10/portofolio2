/* ==========================================================================
   Amr Adel — Performance Marketer portfolio
   Motion: GSAP + ScrollTrigger (vendored locally, no CDN)
   ========================================================================== */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  var loader = $('.loader');

  /* Hard fallback: if the animation library failed to load, show the page. */
  if (!window.gsap || !window.ScrollTrigger) {
    if (loader) loader.style.display = 'none';
    root.classList.remove('is-loading');
    return;
  }

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  var reduceQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduce = reduceQuery.matches;

  /* -------------------------------------------------------------------------
     Text splitting
     Arabic is split by WORD only (splitting letters would break joining).
     Consecutive Latin words are kept together so "Marketing Plan" keeps its
     order inside RTL text.
  ------------------------------------------------------------------------- */
  var latinOnly = /^[A-Za-z0-9&.,:+\-–—%/()|'’"“”_@#]+$/;

  function splitWords(el) {
    var text = el.textContent.replace(/\s+/g, ' ').trim();
    var tokens = text.split(' ');
    var units = [];
    tokens.forEach(function (t) {
      var last = units[units.length - 1];
      if (last && latinOnly.test(t) && latinOnly.test(last.text.split(' ').pop())) {
        last.text += ' ' + t;
      } else {
        units.push({ text: t });
      }
    });
    el.textContent = '';
    var sr = doc.createElement('span');
    sr.className = 'sr-only';
    sr.textContent = text;
    var vis = doc.createElement('span');
    vis.setAttribute('aria-hidden', 'true');
    units.forEach(function (u, i) {
      var w = doc.createElement('span'); w.className = 'w';
      var wi = doc.createElement('span'); wi.className = 'wi'; wi.textContent = u.text;
      w.appendChild(wi);
      vis.appendChild(w);
      if (i < units.length - 1) vis.appendChild(doc.createTextNode(' '));
    });
    el.appendChild(sr);
    el.appendChild(vis);
    return $$('.wi', el);
  }

  function splitChars(el) {
    var text = el.textContent;
    el.textContent = '';
    var out = [];
    Array.prototype.forEach.call(text, function (c) {
      var s = doc.createElement('span');
      s.className = 'ch';
      s.textContent = c;
      el.appendChild(s);
      out.push(s);
    });
    return out;
  }

  /* STP dot matrix */
  (function buildDots() {
    var host = $('#dots');
    if (!host) return;
    var html = '';
    for (var i = 0; i < 60; i++) {
      var col = i % 10;
      var seg = col < 4 ? 'a' : col < 7 ? 'b' : 'c';
      html += '<i data-s="' + seg + '" style="--i:' + i + '"' + (i === 35 ? ' class="star"' : '') + '></i>';
    }
    host.innerHTML = html;
  })();

  /* Split headings / hero text up front (only when motion is allowed) */
  var heroChars = [];
  var heroSharp = [];
  var heroLede = [];
  var splitTargets = [];
  if (!reduce) {
    var heroEl = $('.hero__chars');
    if (heroEl) heroChars = splitChars(heroEl);
    var sharpEl = $('.hero__sharp');
    if (sharpEl) heroSharp = splitChars(sharpEl);
    var ledeEl = $('.hero__lede');
    if (ledeEl) heroLede = splitWords(ledeEl);
    $$('[data-words]').forEach(function (el) {
      if (el.classList.contains('manifesto__text')) {
        splitWords(el);
        return;
      }
      splitTargets.push({ el: el, words: splitWords(el) });
    });
  }

  /* -------------------------------------------------------------------------
     Loader → hero intro
  ------------------------------------------------------------------------- */
  var introPlayed = false;

  function playIntro() {
    if (introPlayed) return;
    introPlayed = true;
    if (reduce) return;
    var tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    tl.fromTo('.hero__bg img', { scale: 1.55 }, { scale: 1.3, duration: 2.6, ease: 'power3.out' }, 0)
      .fromTo('.hero__photo img', { opacity: 0, scale: 1.1, filter: 'blur(26px)' },
        { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 1.9, clearProps: 'filter' }, 0.05)
      .fromTo(heroChars, { opacity: 0, filter: 'blur(40px)', yPercent: 45 },
        { opacity: 1, filter: 'blur(0px)', yPercent: 0, duration: 1.5, stagger: 0.07, clearProps: 'filter' }, 0.25)
      .from('.hero__tags li', { opacity: 0, y: 16, duration: 0.9, stagger: 0.09 }, 1.15)
      .from(heroLede, { yPercent: 115, duration: 1, stagger: 0.025 }, 1.2)
      .from('.hero__meta > *', { opacity: 0, y: 18, duration: 0.9, stagger: 0.12 }, 1.55)
      .from('.nav', { yPercent: -160, duration: 1.1 }, 1.3);
  }

  function runLoader() {
    if (!loader || reduce) {
      if (loader) loader.style.display = 'none';
      root.classList.remove('is-loading');
      playIntro();
      return;
    }
    root.classList.add('is-loading');
    var num = $('.loader__num');
    var bar = $('.loader__bar i');
    var path = $('.loader__logo path');
    var len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    var counter = { v: 0 };
    var heroImg = $('.hero__photo img');

    var ready = Promise.race([
      Promise.all([
        doc.fonts && doc.fonts.ready ? doc.fonts.ready : Promise.resolve(),
        heroImg && heroImg.decode ? heroImg.decode().catch(function () {}) : Promise.resolve()
      ]),
      wait(4500)
    ]);

    var draw = gsap.timeline();
    draw.to(path, { strokeDashoffset: 0, duration: 1.7, ease: 'power2.inOut' }, 0)
      .to(path, { fillOpacity: 1, duration: 0.7, ease: 'power1.out' }, 1.3)
      .to(counter, { v: 92, duration: 1.8, ease: 'power2.out', onUpdate: function () { num.textContent = Math.round(counter.v); } }, 0)
      .to(bar, { scaleX: 0.92, duration: 1.8, ease: 'power2.out' }, 0);

    Promise.all([ready, wait(1700)]).then(function () {
      var out = gsap.timeline({
        onComplete: function () {
          loader.style.display = 'none';
          root.classList.remove('is-loading');
          ScrollTrigger.refresh();
        }
      });
      out.to(counter, { v: 100, duration: 0.35, ease: 'none', onUpdate: function () { num.textContent = Math.round(counter.v); } }, 0)
        .to(bar, { scaleX: 1, duration: 0.35, ease: 'none' }, 0)
        .to('.loader__center', { yPercent: -30, opacity: 0, duration: 0.6, ease: 'power3.in' }, 0.35)
        .to(loader, { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'power4.inOut' }, 0.55)
        .add(playIntro, 0.95);
    });
  }

  /* -------------------------------------------------------------------------
     Global behaviours (not breakpoint-dependent)
  ------------------------------------------------------------------------- */
  var nav = $('#nav');
  var menu = $('#menu');
  var burger = $('.nav__burger');
  var menuOpen = false;

  function setMenu(open) {
    if (!menu || !burger) return;
    menuOpen = open;
    root.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
    menu.setAttribute('aria-hidden', String(!open));
    gsap.to(menu, { clipPath: open ? 'inset(0 0 0% 0)' : 'inset(0 0 100% 0)', duration: reduce ? 0 : 0.8, ease: 'power4.inOut' });
    if (open) {
      gsap.fromTo('.menu__links a', { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.9, stagger: 0.06, ease: 'power3.out', delay: 0.25 });
    }
  }
  if (burger) burger.addEventListener('click', function () { setMenu(!menuOpen); });
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && menuOpen) setMenu(false); });

  function scrollToId(id) {
    var el = id === '#top' ? doc.body : $(id);
    if (!el) return;
    var y = id === '#top' ? 0 : el.getBoundingClientRect().top + window.pageYOffset;
    window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' });
  }
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (!id || id === '#') return;
      if (id === '#main') return;
      e.preventDefault();
      if (menuOpen) { setMenu(false); setTimeout(function () { scrollToId(id); }, 350); }
      else scrollToId(id);
    });
  });

  /* nav hide on scroll down, show on scroll up */
  ScrollTrigger.create({
    trigger: doc.body, start: 'top top', end: 'bottom bottom',
    onUpdate: function (self) {
      if (!nav || menuOpen || root.classList.contains('is-loading')) return;
      var y = self.scroll();
      if (self.direction === 1 && y > 240) gsap.to(nav, { yPercent: -170, duration: 0.5, ease: 'power3.out', overwrite: 'auto' });
      else if (self.direction === -1 || y < 120) gsap.to(nav, { yPercent: 0, duration: 0.5, ease: 'power3.out', overwrite: 'auto' });
    }
  });

  /* scroll progress */
  gsap.to('.progress__bar', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: doc.body, start: 'top top', end: 'bottom bottom', scrub: 0.2 } });

  /* section-controlled background / text colour + current nav link.
     Must be created AFTER every pinned trigger so positions include pin spacing. */
  function sectionToggles() {
    $$('[data-bg]').forEach(function (sec) {
      ScrollTrigger.create({
        trigger: sec, start: 'top 60%', end: 'bottom 60%',
        onToggle: function (self) {
          if (!self.isActive) return;
          gsap.to(doc.body, { backgroundColor: sec.dataset.bg, color: sec.dataset.fg || '#eaf5dc', duration: reduce ? 0.01 : 0.9, ease: 'power2.out', overwrite: 'auto' });
        }
      });
    });
    $$('.nav__links a').forEach(function (a) {
      var target = $(a.getAttribute('href'));
      if (!target) return;
      ScrollTrigger.create({
        trigger: target, start: 'top 55%', end: 'bottom 55%',
        onToggle: function (self) { a.classList.toggle('is-current', self.isActive); }
      });
    });
  }

  /* -------------------------------------------------------------------------
     Framework modal (shared by all modes)
  ------------------------------------------------------------------------- */
  var modal = $('#modal');
  var panel = $('#modalPanel');
  var lastCard = null;

  function modalContent(card) {
    var d = $('.fw-card__detail', card);
    $('#modalTitle').textContent = $('.fw-card__name', card).textContent;
    $('#modalAr').textContent = $('.fw-card__ar', card).textContent;
    var src = $('.src', d);
    var srcEl = $('#modalSrc');
    srcEl.textContent = '';
    if (src) {
      var t = src.textContent.replace(/\.$/, '');
      var i = t.indexOf(':');
      if (i > -1) {
        srcEl.appendChild(doc.createTextNode(t.slice(0, i + 1) + ' '));
        var bdi = doc.createElement('bdi'); bdi.setAttribute('dir', 'ltr'); bdi.textContent = t.slice(i + 1).trim();
        srcEl.appendChild(bdi);
      } else srcEl.textContent = t;
    }
    var cols = $('#modalCols');
    cols.innerHTML = '';
    var lead = $('.lead', d), list = $('ul', d), apply = $('.apply', d);
    function block(title, node) {
      var wrap = doc.createElement('div');
      var h = doc.createElement('h4'); h.textContent = title;
      wrap.appendChild(h); wrap.appendChild(node.cloneNode(true));
      cols.appendChild(wrap);
    }
    if (lead) block('التعريف', lead);
    if (list) block('المكوّنات', list);
    if (apply) block('كيف أطبّقه مع البراند', apply);
  }

  function openModal(card) {
    if (!modal) return;
    lastCard = card;
    modalContent(card);
    var inner = $('.fw-card__in', card);
    var r = inner.getBoundingClientRect();
    var W = root.clientWidth, H = window.innerHeight;
    var from = 'inset(' + r.top + 'px ' + (W - r.right) + 'px ' + (H - r.bottom) + 'px ' + r.left + 'px round 34px)';
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    root.classList.add('modal-open');
    panel.scrollTop = 0;
    gsap.set(panel, { clipPath: from });
    gsap.set('.modal__scrim', { opacity: 0 });
    gsap.to('.modal__scrim', { opacity: 1, duration: reduce ? 0 : 0.5 });
    gsap.to(panel, { clipPath: 'inset(0px 0px 0px 0px round 0px)', duration: reduce ? 0 : 1.0, ease: 'power4.inOut' });
    if (!reduce) {
      gsap.fromTo('.modal__title .latin, .modal__title p, .modal__cols > div, .modal__close',
        { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, stagger: 0.08, ease: 'power3.out', delay: 0.45 });
    }
    setTimeout(function () { var c = $('#modalClose'); if (c) c.focus(); }, 300);
  }

  function closeModal() {
    if (!modal || !modal.classList.contains('is-open')) return;
    var inner = lastCard ? $('.fw-card__in', lastCard) : null;
    var to = 'inset(0px 0px 0px 0px round 0px)';
    if (inner) {
      var r = inner.getBoundingClientRect();
      var W = root.clientWidth, H = window.innerHeight;
      to = 'inset(' + Math.max(0, r.top) + 'px ' + Math.max(0, W - r.right) + 'px ' + Math.max(0, H - r.bottom) + 'px ' + Math.max(0, r.left) + 'px round 34px)';
    }
    gsap.to(panel, {
      clipPath: to, duration: reduce ? 0 : 0.8, ease: 'power4.inOut',
      onComplete: function () {
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        root.classList.remove('modal-open');
        if (lastCard) { var f = $('.fw-card__in', lastCard); if (f) f.focus({ preventScroll: true }); }
      }
    });
    gsap.to('.modal__scrim', { opacity: 0, duration: reduce ? 0 : 0.6 });
  }

  $$('.fw-card').forEach(function (card) {
    var inner = $('.fw-card__in', card);
    inner.addEventListener('click', function () { openModal(card); });
    inner.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openModal(card); }
    });
  });
  var closeBtn = $('#modalClose');
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  var scrim = $('.modal__scrim');
  if (scrim) scrim.addEventListener('click', closeModal);
  doc.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeModal(); });

  /* -------------------------------------------------------------------------
     Platforms accordion (shared)
  ------------------------------------------------------------------------- */
  var platItems = $$('.plat__item');
  function openPlat(item) {
    platItems.forEach(function (p) {
      var on = p === item;
      p.classList.toggle('is-open', on);
      p.setAttribute('aria-expanded', String(on));
    });
  }
  platItems.forEach(function (item) {
    item.addEventListener('click', function () { openPlat(item); });
    item.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openPlat(item); } });
    if (window.matchMedia('(hover:hover) and (min-width:900px)').matches) {
      item.addEventListener('mouseenter', function () { openPlat(item); });
    }
  });

  /* -------------------------------------------------------------------------
     Motion per breakpoint
  ------------------------------------------------------------------------- */
  var mm = gsap.matchMedia();

  mm.add({
    pinned: '(min-width: 900px) and (prefers-reduced-motion: no-preference)',
    loose: '(max-width: 899px) and (prefers-reduced-motion: no-preference)',
    still: '(prefers-reduced-motion: reduce)'
  }, function (ctx) {
    var pinned = ctx.conditions.pinned;
    var loose = ctx.conditions.loose;
    var still = ctx.conditions.still;

    var steps = $$('.step');
    var stepN = steps.length;

    /* ---------- reduced motion: static, fully visible ---------- */
    if (still) {
      steps.forEach(function (s) { s.classList.add('is-active'); });
      $$('[data-count]').forEach(function (el) { el.textContent = el.dataset.count + (el.dataset.suffix || ''); });
      sectionToggles();
      return;
    }

    if (pinned) root.classList.add('is-pinned');

    /* ---------- hero scrub ---------- */
    var heroTl = gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    heroTl
      .to('.hero__lock', { yPercent: -22, scale: 0.9, ease: 'none' }, 0)
      .to(heroChars.concat(heroSharp), { x: function (i) { return ((i % heroChars.length) - 4) * 26; }, ease: 'none' }, 0)
      .to('.hero__photo', { yPercent: 6, scale: 1.12, ease: 'none' }, 0)
      .to('.hero__foot', { opacity: 0, y: -50, ease: 'none' }, 0)
      .to('.hero__fade', { opacity: 1, ease: 'none' }, 0.35);

    /* ---------- manifesto ---------- */
    function countUp(el) {
      var end = parseFloat(el.dataset.count);
      var suffix = el.dataset.suffix || '';
      var o = { v: 0 };
      gsap.to(o, { v: end, duration: 1.6, ease: 'power2.out', onUpdate: function () { el.textContent = Math.round(o.v) + suffix; } });
    }
    $$('[data-count]').forEach(function (el) { el.textContent = '0' + (el.dataset.suffix || ''); });
    var statNums = $$('.stat [data-count]');
    var mWords = $$('.manifesto__text .wi');
    gsap.set(mWords, { opacity: 0.13 });
    gsap.set('.stat', { opacity: 0, y: 40 });
    if (pinned) {
      gsap.timeline({ scrollTrigger: { trigger: '.manifesto__pin', start: 'top top', end: '+=140%', pin: true, scrub: 0.6 } })
        .to(mWords, { opacity: 1, stagger: 0.12, duration: 0.5, ease: 'none' })
        .to('.stat', { opacity: 1, y: 0, stagger: 0.2, duration: 0.8, ease: 'power3.out' }, '>-0.2')
        .add(function () { statNums.forEach(function (el) { if (!el.dataset.done) { el.dataset.done = '1'; countUp(el); } }); }, '<');
    } else {
      gsap.to(mWords, { opacity: 1, stagger: 0.12, ease: 'none', scrollTrigger: { trigger: '.manifesto__text', start: 'top 85%', end: 'bottom 50%', scrub: 0.5 } });
      gsap.to('.stat', { opacity: 1, y: 0, stagger: 0.15, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: '.stats', start: 'top 88%', once: true, onEnter: function () { statNums.forEach(countUp); } } });
    }

    /* ---------- method ---------- */
    var phaseEls = $$('.phase');
    var railItems = $$('.method__rail li');
    var rail = $('.rail__fill');
    var currentStep = -1;

    function setStep(i) {
      if (i === currentStep) return;
      currentStep = i;
      steps.forEach(function (s, k) { s.classList.toggle('is-active', k === i); });
      railItems.forEach(function (li, k) { li.classList.toggle('is-on', k <= i); });
      var ph = steps[i].dataset.phase;
      phaseEls.forEach(function (p) { p.classList.toggle('is-on', p.dataset.phase === ph); });
    }

    if (pinned) {
      setStep(0);
      ScrollTrigger.create({
        trigger: '.method__pin', start: 'top top',
        end: function () { return '+=' + Math.round(window.innerHeight * stepN * 0.85); },
        pin: true, invalidateOnRefresh: true,
        onUpdate: function (self) {
          setStep(Math.min(stepN - 1, Math.floor(self.progress * stepN)));
          if (rail) rail.style.transform = 'scaleX(' + self.progress.toFixed(4) + ')';
        }
      });
    } else {
      steps.forEach(function (s) { s.classList.remove('is-active'); });
      steps.forEach(function (s) {
        ScrollTrigger.create({ trigger: s, start: 'top 72%', onEnter: function () { s.classList.add('is-active'); }, once: true });
      });
    }

    /* ---------- frameworks ---------- */
    var track = $('#fwTrack');
    var fwPin = $('.fw__pin');
    var cards = $$('.fw-card');
    if (pinned && track && fwPin) {
      var dist = function () { return Math.max(0, track.offsetWidth - fwPin.clientWidth); };
      var vw = function () { return fwPin.clientWidth; };
      var lastX = 0;
      var fx = function () {
        var cx = vw() / 2;
        var reads = cards.map(function (c) {
          var r = c.getBoundingClientRect();
          return (r.left + r.width / 2 - cx) / vw();
        });
        cards.forEach(function (c, i) {
          var d = reads[i];
          var s = 1 - Math.min(0.14, Math.abs(d) * 0.2);
          gsap.set(c, { scale: s, rotationY: gsap.utils.clamp(-16, 16, d * 20), transformPerspective: 1400, opacity: 1 - Math.min(0.28, Math.abs(d) * 0.22) });
        });
      };
      gsap.to(track, {
        x: dist, ease: 'none',
        scrollTrigger: {
          trigger: fwPin, start: 'top top', end: function () { return '+=' + dist(); },
          pin: true, scrub: 0.8, invalidateOnRefresh: true,
          onUpdate: fx, onRefresh: fx
        }
      });
    }

    /* card tilt (pointer devices) */
    if (window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
      cards.forEach(function (c) {
        var inner = $('.fw-card__in', c);
        inner.addEventListener('pointermove', function (e) {
          var r = inner.getBoundingClientRect();
          var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
          inner.style.setProperty('--mx', (px * 100) + '%');
          inner.style.setProperty('--my', (py * 100) + '%');
          gsap.to(inner, { rotationX: (0.5 - py) * 9, rotationY: (px - 0.5) * 11, transformPerspective: 1000, duration: 0.5, ease: 'power3.out', overwrite: 'auto' });
        });
        inner.addEventListener('pointerleave', function () {
          gsap.to(inner, { rotationX: 0, rotationY: 0, duration: 0.8, ease: 'power3.out', overwrite: 'auto' });
        });
      });
    }

    /* ---------- everything below is created after all pins ---------- */
    /* ---------- headings: word-by-word mask rise ---------- */
    splitTargets.forEach(function (t) {
      var trig = t.el.closest('section') || t.el;
      gsap.from(t.words, {
        yPercent: 118, duration: 1.15, stagger: 0.07, ease: 'power4.out',
        scrollTrigger: { trigger: trig, start: 'top 72%', once: true }
      });
    });

    /* ---------- remaining counters (outside pinned content) ---------- */
    $$('[data-count]').forEach(function (el) {
      if (el.closest('.manifesto')) return;
      var end = parseFloat(el.dataset.count);
      var suffix = el.dataset.suffix || '';
      var o = { v: 0 };
      el.textContent = '0' + suffix;
      gsap.to(o, {
        v: end, duration: 1.6, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        onUpdate: function () { el.textContent = Math.round(o.v) + suffix; }
      });
    });

    /* ---------- deliverables: stacking ---------- */
    var dl = $$('.dl-card');
    dl.forEach(function (card, i) {
      if (i === dl.length - 1) return;
      var next = dl[i + 1];
      gsap.to(card, {
        scale: 0.93, ease: 'none',
        scrollTrigger: {
          trigger: next, start: 'top 90%',
          end: function () { return 'top ' + Math.round(parseFloat(getComputedStyle(next).top) || 120); },
          scrub: true, invalidateOnRefresh: true
        }
      });
    });
    gsap.from('.dl-card', { clipPath: 'inset(12% 6% 0% 6% round 34px)', opacity: 0.2, duration: 1.1, ease: 'power3.out', stagger: 0, scrollTrigger: { trigger: '.dlv__stack', start: 'top 80%', once: true } });

    /* ---------- platforms ---------- */
    gsap.from('.plat__item', { yPercent: 14, opacity: 0, duration: 1.1, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: '.plat__row', start: 'top 82%', once: true } });

    /* ---------- copy anatomy ---------- */
    var ad = $('#ad');
    $$('.cstep').forEach(function (stepEl) {
      ScrollTrigger.create({
        trigger: stepEl, start: 'top 58%', end: 'bottom 58%',
        onToggle: function (self) {
          stepEl.classList.toggle('is-on', self.isActive);
          if (self.isActive && ad) ad.setAttribute('data-active', stepEl.dataset.part);
        }
      });
    });
    if (ad && pinned) {
      gsap.to(ad, { rotationY: 6, rotationX: -2, ease: 'none', transformPerspective: 1400, scrollTrigger: { trigger: '.copy__wrap', start: 'top bottom', end: 'bottom top', scrub: true } });
    }

    /* ---------- marquee with scroll velocity ---------- */
    $$('.marquee__row').forEach(function (row) {
      row.innerHTML += row.innerHTML;
      var dir = parseInt(row.dataset.dir, 10) || -1;
      var tw = gsap.fromTo(row, { xPercent: dir === -1 ? 0 : -50 }, { xPercent: dir === -1 ? -50 : 0, duration: 38, ease: 'none', repeat: -1 });
      ScrollTrigger.create({
        trigger: row, start: 'top bottom', end: 'bottom top',
        onUpdate: function (self) {
          var v = Math.min(6, Math.abs(self.getVelocity()) / 260);
          gsap.to(tw, { timeScale: 1 + v, duration: 0.25, overwrite: true });
          gsap.to(tw, { timeScale: 1, duration: 1.2, delay: 0.25, overwrite: false });
        }
      });
    });
    gsap.from('.tool', { y: 60, opacity: 0, duration: 1, stagger: 0.14, ease: 'power3.out', scrollTrigger: { trigger: '.tools', start: 'top 85%', once: true } });

    /* ---------- experience reveals ---------- */
    gsap.set('[data-reveal]', { opacity: 0, y: 44 });
    ScrollTrigger.batch('[data-reveal]', {
      start: 'top 90%', once: true,
      onEnter: function (batch) { gsap.to(batch, { opacity: 1, y: 0, duration: 1.1, stagger: 0.09, ease: 'power3.out', overwrite: true }); }
    });

    /* ---------- contact entrance ---------- */
    gsap.fromTo('.contact__bg', { clipPath: 'circle(0% at 50% 100%)' }, {
      clipPath: 'circle(150% at 50% 100%)', ease: 'none',
      scrollTrigger: { trigger: '.contact', start: 'top 88%', end: 'top 8%', scrub: true }
    });
    gsap.from('.contact__main > *:not(.contact__title)', { y: 40, opacity: 0, duration: 1, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: '.contact', start: 'top 35%', once: true } });
    gsap.from('.footer', { opacity: 0, y: 20, duration: 1, scrollTrigger: { trigger: '.contact', start: 'top 20%', once: true } });

    /* ---------- magnetic buttons ---------- */
    var cleanups = [];
    if (window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
      $$('.btn').forEach(function (b) {
        var qx = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3.out' });
        var qy = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3.out' });
        var move = function (e) {
          var r = b.getBoundingClientRect();
          qx((e.clientX - (r.left + r.width / 2)) * 0.22);
          qy((e.clientY - (r.top + r.height / 2)) * 0.3);
        };
        var leave = function () { qx(0); qy(0); };
        b.addEventListener('pointermove', move);
        b.addEventListener('pointerleave', leave);
        cleanups.push(function () { b.removeEventListener('pointermove', move); b.removeEventListener('pointerleave', leave); });
      });
    }

    sectionToggles();

    return function () {
      root.classList.remove('is-pinned');
      cleanups.forEach(function (fn) { fn(); });
    };
  });

  /* -------------------------------------------------------------------------
     Liquid glass nav
     Chromium: the backdrop is refracted with an SVG displacement map that is
     generated from the nav's real size (pill SDF, strongest bend at the rim).
     Other browsers keep the blur + saturation + specular rim from CSS.
  ------------------------------------------------------------------------- */
  function initGlass() {
    var feImg = $('#lg-map');
    var disp = $('#lg-disp');
    if (!nav || !feImg || !disp) return;
    var chromium = false;
    try {
      chromium = !!(navigator.userAgentData && navigator.userAgentData.brands.some(function (b) { return /Chromium/i.test(b.brand); })) &&
        window.CSS && CSS.supports('backdrop-filter', 'url(#lg-filter)');
    } catch (e) { chromium = false; }
    if (!chromium) return;

    var canvas = doc.createElement('canvas');
    var lastKey = '';

    function build() {
      var W = Math.round(nav.offsetWidth), H = Math.round(nav.offsetHeight);
      if (!W || !H || W + 'x' + H === lastKey) return;
      lastKey = W + 'x' + H;
      canvas.width = W; canvas.height = H;
      var ctx = canvas.getContext('2d');
      var img = ctx.createImageData(W, H);
      var d = img.data;
      var r = H / 2, hx = W / 2 - r, cx = W / 2, cy = H / 2;
      var bezel = Math.min(26, H * 0.42);
      function sdf(px, py) {
        var qx = Math.abs(px - cx) - hx, qy = Math.abs(py - cy) - (H / 2 - r);
        var ox = Math.max(qx, 0), oy = Math.max(qy, 0);
        return Math.sqrt(ox * ox + oy * oy) + Math.min(Math.max(qx, qy), 0) - r;
      }
      for (var y = 0; y < H; y++) {
        for (var x = 0; x < W; x++) {
          var i = (y * W + x) * 4;
          var px = x + 0.5, py = y + 0.5;
          var depth = -sdf(px, py);
          var vx = 0, vy = 0;
          if (depth >= 0 && depth < bezel) {
            var t = 1 - depth / bezel;
            var m = t * t * (3 - 2 * t);
            var gx = sdf(px + 1, py) - sdf(px - 1, py);
            var gy = sdf(px, py + 1) - sdf(px, py - 1);
            var gl = Math.sqrt(gx * gx + gy * gy) || 1;
            vx = -(gx / gl) * m;
            vy = -(gy / gl) * m;
          }
          d[i] = 128 + vx * 127;
          d[i + 1] = 128 + vy * 127;
          d[i + 2] = 128;
          d[i + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      var url = canvas.toDataURL('image/png');
      feImg.setAttribute('width', W);
      feImg.setAttribute('height', H);
      feImg.setAttribute('href', url);
      feImg.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', url);
      disp.setAttribute('scale', String(Math.round(H * 0.72)));
    }

    build();
    root.classList.add('lg-refract');
    if (window.ResizeObserver) new ResizeObserver(build).observe(nav);
    else window.addEventListener('resize', build);
  }

  /* pointer-following sheen on the glass */
  function initGlassSheen() {
    if (!nav || !window.matchMedia('(hover:hover) and (pointer:fine)').matches) return;
    nav.addEventListener('pointermove', function (e) {
      var r = nav.getBoundingClientRect();
      nav.style.setProperty('--gx', (e.clientX - r.left) + 'px');
      nav.style.setProperty('--gy', (e.clientY - r.top) + 'px');
    });
  }

  /* -------------------------------------------------------------------------
     Hero name: full blur that dissolves under the pointer + custom cursor
  ------------------------------------------------------------------------- */
  function initHeroReveal() {
    if (reduce) return;
    var hero = $('.hero');
    var sharp = $('.hero__sharp');
    var cur = $('#cursor');
    if (!hero || !sharp) return;

    root.classList.add('has-reveal');
    var fine = window.matchMedia('(hover:hover) and (pointer:fine)').matches;
    if (fine) root.classList.add('has-cursor');

    var R = fine ? 200 : 150;
    var s = { x: -999, y: -999, r: 0 };
    var tgt = { x: -999, y: -999, r: 0 };
    var ptr = { x: -1, y: -1, inside: false };
    var cp = { x: -100, y: -100, v: 0 };
    var navOver = false;
    var pauseUntil = 0;

    hero.addEventListener('pointermove', function (e) {
      ptr.x = e.clientX; ptr.y = e.clientY; ptr.inside = true;
      if (e.pointerType === 'touch') pauseUntil = performance.now() + 2500;
    });
    hero.addEventListener('pointerleave', function () { ptr.inside = false; });
    if (nav) {
      nav.addEventListener('pointerenter', function () { navOver = true; });
      nav.addEventListener('pointerleave', function () { navOver = false; });
    }

    function local(cx, cy) {
      var rc = sharp.getBoundingClientRect();
      var k = rc.width ? sharp.offsetWidth / rc.width : 1;
      return { x: (cx - rc.left) * k, y: (cy - rc.top) * k };
    }

    gsap.ticker.add(function (time) {
      if (root.classList.contains('is-loading')) return;
      var hr = hero.getBoundingClientRect();
      var visible = hr.bottom > 0 && hr.top < window.innerHeight;
      if (!visible) { if (cur) cur.style.opacity = 0; return; }

      var overHero = fine && ptr.inside && !navOver && ptr.y >= hr.top && ptr.y <= hr.bottom;
      if (fine) {
        if (overHero) { var p = local(ptr.x, ptr.y); tgt.x = p.x; tgt.y = p.y; tgt.r = R; }
        else tgt.r = 0;
      } else if (performance.now() > pauseUntil) {
        /* touch devices: a slow automatic sweep so the name can be read */
        var w = sharp.offsetWidth, h = sharp.offsetHeight;
        tgt.x = w * (0.5 + 0.4 * Math.sin(time * 0.6));
        tgt.y = h * (0.5 + 0.12 * Math.sin(time * 0.9));
        tgt.r = R;
      } else if (ptr.inside) {
        var q = local(ptr.x, ptr.y); tgt.x = q.x; tgt.y = q.y; tgt.r = R;
      }

      var kx = 0.14, kr = 0.1;
      if (s.x < -900) { s.x = tgt.x; s.y = tgt.y; }
      s.x += (tgt.x - s.x) * kx;
      s.y += (tgt.y - s.y) * kx;
      s.r += (tgt.r - s.r) * kr;
      if (Math.abs(tgt.r - s.r) < 0.3) s.r = tgt.r;
      sharp.style.setProperty('--mx', s.x.toFixed(1) + 'px');
      sharp.style.setProperty('--my', s.y.toFixed(1) + 'px');
      sharp.style.setProperty('--r', s.r.toFixed(1) + 'px');

      if (cur && fine) {
        var on = overHero ? 1 : 0;
        cp.v += (on - cp.v) * 0.18;
        cp.x += (ptr.x - cp.x) * 0.55;
        cp.y += (ptr.y - cp.y) * 0.55;
        cur.style.opacity = cp.v.toFixed(3);
        cur.style.transform = 'translate3d(' + cp.x.toFixed(1) + 'px,' + cp.y.toFixed(1) + 'px,0) scale(' + (0.35 + 0.65 * cp.v).toFixed(3) + ')';
      }
    });
  }

  /* -------------------------------------------------------------------------
     Boot
  ------------------------------------------------------------------------- */
  initGlass();
  initGlassSheen();
  initHeroReveal();
  runLoader();

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
  if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(function () { ScrollTrigger.refresh(); });
})();
