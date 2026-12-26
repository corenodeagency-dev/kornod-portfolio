/* CORENODE — home interactions
   GSAP 3.12.5 + ScrollTrigger 3.12.5
   Content is visible by default; the `motion` class is only added when
   reduced-motion is off, and is removed again if GSAP fails to load. */
(function () {
  var root = document.documentElement;
  var noMotion = !root.classList.contains('motion');
  var hasGSAP = !!(window.gsap && window.ScrollTrigger);
  if (!hasGSAP) { root.classList.remove('motion'); noMotion = true; }

  /* ---------- before / after slider (works with or without motion) ---------- */
  var box = document.getElementById('baBox');
  var range = document.getElementById('baRange');
  var setPos = function (v) {
    v = Math.max(0, Math.min(100, v));
    if (box) box.style.setProperty('--pos', v + '%');
  };
  if (box && range) {
    setPos(+range.value);
    range.addEventListener('input', function () {
      setPos(+range.value);
      box.classList.add('touched');
    });
    box.addEventListener('pointerdown', function () { box.classList.add('touched'); }, { passive: true });
    box.addEventListener('dblclick', function () {
      range.value = 50; setPos(50); box.classList.add('touched');
    });
  }

  /* ---------- work columns: rows that open on small screens ---------- */
  var cols = document.getElementById('cols');
  if (cols) {
    var mq = window.matchMedia('(max-width: 833px)');
    var syncAcc = function () { cols.classList.toggle('acc', mq.matches); };
    syncAcc();
    if (mq.addEventListener) mq.addEventListener('change', syncAcc);
    else if (mq.addListener) mq.addListener(syncAcc);

    [].forEach.call(cols.querySelectorAll('.col-h'), function (btn) {
      btn.addEventListener('click', function () {
        if (!cols.classList.contains('acc')) return;
        var col = btn.parentNode;
        var wasOpen = col.classList.contains('open');
        [].forEach.call(cols.querySelectorAll('.col'), function (c) { c.classList.remove('open'); });
        if (!wasOpen) col.classList.add('open');
      });
    });
  }

  if (noMotion) return;

  /* ---------- motion ---------- */
  gsap.registerPlugin(ScrollTrigger);
  gsap.defaults({ ease: 'power2.out' });

  /* hero: calm entrance, no scroll trigger */
  var heroTl = gsap.timeline({ delay: 0.12 });
  heroTl.from('.hero .kick', { y: 14, opacity: 0, duration: 0.5 })
        .from('.hero h1', { y: 26, opacity: 0, duration: 0.7 }, 0.06)
        .from('.hero .sub', { y: 18, opacity: 0, duration: 0.6 }, 0.2)
        .from('.hero .acts', { y: 16, opacity: 0, duration: 0.55 }, 0.3)
        .from('.hero .gifts', { y: 16, opacity: 0, duration: 0.55 }, 0.4)
        .from('.hero .hero-meta span', { y: 10, opacity: 0, duration: 0.4, stagger: 0.05 }, 0.48);

  /* quiet reveal on scroll, 0.4–0.8s */
  [].forEach.call(document.querySelectorAll('.rv'), function (el) {
    gsap.fromTo(el,
      { y: 22, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.65, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true } });
  });

  /* before/after: one hint sweep when it first shows */
  if (box && range) {
    var hinted = false;
    var hint = { v: 50 };
    ScrollTrigger.create({
      trigger: box, start: 'top 78%', once: true,
      onEnter: function () {
        if (hinted) return;
        hinted = true;
        gsap.timeline({ delay: 0.25 })
          .to(hint, { v: 68, duration: 0.9, ease: 'power2.inOut',
            onUpdate: function () { if (!box.classList.contains('touched')) setPos(hint.v); } })
          .to(hint, { v: 50, duration: 0.8, ease: 'power2.inOut',
            onUpdate: function () { if (!box.classList.contains('touched')) setPos(hint.v); } });
      }
    });
  }

  /* disassembly: pinned on tablet and up, scrubbed on phones */
  var mock = document.getElementById('mock');
  var steps = [].slice.call(document.querySelectorAll('#disSteps .step'));
  var headerH = function () {
    var h = document.querySelector('.hd');
    return h ? Math.round(h.getBoundingClientRect().height) : 72;
  };
  var setStep = function (i) {
    steps.forEach(function (s, k) { s.classList.toggle('on', k === i); });
  };

  if (mock) {
    var layers = [].slice.call(mock.querySelectorAll('.layer'));
    gsap.set(layers, { transformOrigin: '50% 50%' });

    var stepFor = function (p) {
      if (p >= 0.66) return 3;
      return Math.min(3, Math.floor(p / 0.66 * 4));
    };

    gsap.matchMedia().add('(min-width: 834px)', function () {
      var tl = gsap.timeline({
        scrollTrigger: {
          trigger: '#dis', start: function () { return 'top ' + headerH() + 'px'; },
          end: '+=150%', pin: true, anticipatePin: 1, scrub: 0.6,
          onUpdate: function (self) { setStep(stepFor(self.progress)); }
        }
      });
      tl.to(layers[0], { y: -26, x: -34, rotate: -2.5, duration: 0.6 }, 0)
        .to(layers[1], { x: 82, rotate: 2, scale: 1.04, duration: 0.6 }, 0.34)
        .to(layers[2], { x: -66, rotate: -2, duration: 0.6 }, 0.68)
        .to(layers[3], { y: 52, x: 26, duration: 0.6 }, 1.02)
        .to(layers, { y: 0, x: 0, rotate: 0, scale: 1, duration: 0.75, stagger: 0.07 }, 1.55);
      return function () { tl.scrollTrigger && tl.scrollTrigger.kill(); tl.kill(); };
    });

    gsap.matchMedia().add('(max-width: 833px)', function () {
      var tl = gsap.timeline({
        scrollTrigger: {
          trigger: '#dis', start: 'top 78%', end: 'bottom 45%', scrub: 0.5,
          onUpdate: function (self) { setStep(stepFor(self.progress)); }
        }
      });
      tl.to(layers[0], { y: -18, x: -14, duration: 0.6 }, 0)
        .to(layers[1], { x: 28, scale: 1.03, duration: 0.6 }, 0.34)
        .to(layers[2], { x: -24, duration: 0.6 }, 0.68)
        .to(layers[3], { y: 26, x: 10, duration: 0.6 }, 1.02);
      return function () { tl.scrollTrigger && tl.scrollTrigger.kill(); tl.kill(); };
    });
  }

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
