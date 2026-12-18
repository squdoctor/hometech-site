(function () {
  'use strict';
  var C = window.HT_CATALOG, I = window.HT_I18N;
  var IMG = 'img/p/';
  var WA_SALES = '96894457748';
  var MAIL = 'admin@alkhanjargallery.com';
  var main = document.getElementById('main');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var lang = pickLang();
  var stopHero = null;

  var byId = {}, byFam = {};
  C.products.forEach(function (p) { byId[p.id] = p; (byFam[p.f] = byFam[p.f] || []).push(p); });
  var famBySlug = {}; C.families.forEach(function (f) { famBySlug[f.s] = f; });

  /* ---------------- helpers ---------------- */
  function pickLang() {
    var q = (location.search.match(/[?&]lang=(ar|en|zh)/) || [])[1];
    if (q) return q;
    try { var s = localStorage.getItem('ht-lang'); if (s) return s; } catch (e) {}
    var n = (navigator.language || 'ar').slice(0, 2);
    return n === 'zh' ? 'zh' : n === 'en' ? 'en' : 'ar';
  }
  function t(k, vars) {
    var s = (I[lang] && I[lang][k]) != null ? I[lang][k] : (I.en[k] != null ? I.en[k] : k);
    if (vars && typeof s === 'string') Object.keys(vars).forEach(function (v) { s = s.replace('{' + v + '}', vars[v]); });
    return s;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  // keep model codes readable inside Arabic text (e.g. AG-24K-2CHM)
  function NM(o) {
    var h = esc(L(o));
    return lang === 'ar' ? h.replace(/[A-Za-z0-9][A-Za-z0-9\-\/&;\.]*[A-Za-z0-9]/g, function (m) { return /[A-Za-z]/.test(m) ? '<bdi dir="ltr">' + m + '</bdi>' : m; }) : h;
  }
  function L(o) { return (o && (o[lang] || o.en || o.ar)) || ''; }
  function img(p, i) { return p.i && p.i.length ? IMG + p.i[i || 0] : 'assets/img/placeholder.svg'; }
  function num(n) { return lang === 'ar' ? String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[d]; }) : String(n); }
  function plink(p) { return '#/p/' + p.id + '/' + p.s; }
  function toast(msg) {
    var el = document.querySelector('.toast');
    if (!el) { el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
    el.textContent = msg; el.classList.add('on');
    clearTimeout(el._t); el._t = setTimeout(function () { el.classList.remove('on'); }, 2200);
  }
  var ICONS = {
    'air-conditioners': '<rect x="2.5" y="5" width="19" height="8" rx="2"/><path d="M5 10.5h14M7 16c0 1.5-1 2.5-1 3.5M12 16v4M17 16c0 1.5 1 2.5 1 3.5"/>',
    'refrigerators': '<rect x="6" y="2.5" width="12" height="19" rx="2"/><path d="M6 10h12M9 5.5v2M9 12.5v3"/>',
    'washing-machines': '<rect x="4" y="2.5" width="16" height="19" rx="2"/><circle cx="12" cy="13" r="4.5"/><path d="M7 5.5h3"/>',
    'cookers-ovens': '<rect x="4" y="3" width="16" height="18" rx="2"/><rect x="7" y="10" width="10" height="8" rx="1"/><circle cx="8" cy="6.5" r=".8"/><circle cx="12" cy="6.5" r=".8"/><circle cx="16" cy="6.5" r=".8"/>',
    'tv-audio': '<rect x="2.5" y="4" width="19" height="12.5" rx="1.5"/><path d="M8 20h8M12 16.5V20"/>',
    'coffee-drinks': '<path d="M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M8 3.5c0 1.5 1 1.5 1 3M12 3.5c0 1.5 1 1.5 1 3"/>',
    'food-preparation': '<path d="M7 3h10l-1.5 11h-7z"/><rect x="6.5" y="14" width="11" height="7" rx="2"/><path d="M12 17.5h.01"/>',
    'cooking-appliances': '<path d="M3.5 11h17v4a5 5 0 0 1-5 5h-7a5 5 0 0 1-5-5z"/><path d="M2 11h20M9 7c0-1.5 1-1.5 1-3M14 7c0-1.5 1-1.5 1-3"/>',
    'more-products': '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/>',
    'home-care': '<path d="M4 16h13l3-6H9.5a5.5 5.5 0 0 0-5.5 5.5z"/><path d="M8 16v3h9"/>',
    'personal-care': '<path d="M9 3h6v6l-1 2v10h-4V11L9 9z"/><path d="M9 6h6"/>',
    'dishwashers': '<rect x="4" y="2.5" width="16" height="19" rx="2"/><path d="M4 7h16M8 12h8M8 16h8"/>',
    'kitchenware': '<path d="M3 11h18a9 9 0 0 1-18 0z"/><path d="M12 11V8M9 5c0-1 .5-1.5 1-2M14 5c0-1 .5-1.5 1-2"/>'
  };
  function icon(s) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[s] || ICONS['more-products']) + '</svg>'; }

  /* ---------------- language ---------------- */
  function applyLang() {
    var html = document.documentElement;
    html.lang = lang; html.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-t]').forEach(function (el) { el.textContent = t(el.getAttribute('data-t')); });
    document.querySelectorAll('[data-t-aria]').forEach(function (el) { el.setAttribute('aria-label', t(el.getAttribute('data-t-aria'))); });
    document.querySelectorAll('.langs button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.lang === lang ? 'true' : 'false'); });
    document.getElementById('footFamilies').innerHTML = C.families.slice(0, 7).map(function (f) {
      return '<li><a href="#/products/' + f.s + '">' + esc(L(f.n)) + '</a></li>';
    }).join('');
  }
  document.querySelectorAll('.langs button').forEach(function (b) {
    b.addEventListener('click', function () {
      lang = b.dataset.lang;
      try { localStorage.setItem('ht-lang', lang); } catch (e) {}
      applyLang(); route();
    });
  });

  /* ---------------- router ---------------- */
  function route() {
    if (stopHero) { stopHero(); stopHero = null; }
    var h = location.hash.replace(/^#/, '') || '/';
    var parts = h.split('/').filter(Boolean);
    document.body.classList.remove('menu-open');
    document.getElementById('menuBtn').setAttribute('aria-expanded', 'false');
    var view = (parts[0] || '').split('?')[0];
    if (!view) renderHome();
    else if (view === 'products') renderCatalog(parts[1]);
    else if (view === 'p') renderProduct(parseInt(parts[1], 10));
    else if (view === 'business') renderForm('b');
    else if (view === 'dealers') renderForm('d');
    else if (view === 'warranty') renderWarranty();
    else if (view === 'about') renderAbout();
    else renderHome();
    document.querySelectorAll('.nav a').forEach(function (a) {
      var target = a.getAttribute('href').replace('#/', '');
      if (view && target === view) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    document.body.classList.toggle('on-hero', !view);
    onScroll();
    if (view !== 'products' || !parts[1]) window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', route);

  /* ---------------- home ---------------- */
  function renderHome() {
    var n = C.products.length, f = C.families.length;
    var ac = (byFam['air-conditioners'] || []).filter(function (p) { return tonsOf(p); })
      .sort(function (a, b) { return tonsOf(a) - tonsOf(b); });
    var seen = {}, acPick = [];
    ac.forEach(function (p) { var k = kindOf(p) + tonsOf(p); if (!seen[k]) { seen[k] = 1; acPick.push(p); } });
    acPick = acPick.slice(0, 8);
    var years = new Date().getFullYear() - 2014;
    main.innerHTML =
      '<section class="hero" aria-labelledby="heroTitle"><canvas id="air" aria-hidden="true"></canvas>' +
      '<div class="hero-in"><p class="hero-tag">Beyond The Quality</p>' +
      '<h1 id="heroTitle">' + esc(t('hero.title')) + '</h1>' +
      '<p class="lead">' + esc(t('hero.text', { n: num(n), f: num(f) })) + '</p>' +
      '<div class="hero-actions"><a class="btn btn-sun" href="#/products">' + esc(t('hero.cta1')) + '</a>' +
      '<a class="btn btn-ghost" href="#/business">' + esc(t('hero.cta2')) + '</a></div></div>' +
      '<div class="hero-hint"><i></i>' + esc(t('hero.hint')) + '</div></section>' +

      '<section class="sec"><div class="wrap"><div class="sec-head"><h2>' + esc(t('lines.title')) + '</h2></div>' +
      '<div class="lines">' + C.families.map(function (fm) {
        return '<a class="line" href="#/products/' + fm.s + '" data-peek="' + (fm.cover ? IMG + fm.cover : '') + '">' +
          '<span class="ic">' + icon(fm.s) + '</span><span class="thumb" style="background-image:url(\'' + (fm.cover ? IMG + fm.cover : '') + '\')"></span>' +
          '<span class="nm">' + esc(L(fm.n)) + '</span><span class="ct">' + esc(t('lines.models', { n: num(fm.count) })) + '</span></a>';
      }).join('') + '</div></div></section>' +

      (acPick.length ? '<section class="sec cool"><div class="wrap"><div class="sec-head"><div><h2>' + esc(t('cool.title')) + '</h2><p class="sec-sub">' + esc(t('cool.text')) + '</p></div>' +
        '<a class="btn btn-line" href="#/products/air-conditioners">' + esc(t('cool.all')) + '</a></div>' +
        '<div class="tons">' + acPick.map(function (p) {
          var tn = tonsOf(p);
          return '<a class="ton" href="' + plink(p) + '"><span class="img" style="background-image:url(\'' + img(p) + '\')"></span>' +
            '<span class="kind">' + esc(kindLabel(kindOf(p))) + '</span><span class="nm">' + NM(p.n) + '</span>' +
            '<span class="meter"><span data-w="' + Math.min(100, tn / 5 * 100) + '"></span></span>' +
            '<span class="val"><span dir="ltr">' + esc(p.m) + '</span><b>' + num(tn) + ' ' + esc(t('cool.ton')) + '</b></span></a>';
        }).join('') + '</div></div></section>' : '') +

      '<section class="sec"><div class="wrap"><div class="sec-head"><h2>' + esc(t('paths.title')) + '</h2></div><div class="paths">' +
      [['business', 'b'], ['dealers', 'd'], ['warranty', 'w']].map(function (x) {
        return '<a class="path" href="#/' + x[0] + '"><h3>' + esc(t('paths.' + x[1] + '.t')) + '</h3><p>' + esc(t('paths.' + x[1] + '.d')) + '</p><span>' + esc(t('paths.go')) + '</span></a>';
      }).join('') + '</div></div></section>' +

      '<section class="sec" style="padding-top:0"><div class="wrap about"><div><p class="kick">' + esc(t('about.kicker')) + '</p><h2>' + esc(t('about.title')) + '</h2>' +
      '<p class="body">' + esc(t('about.text')) + '</p></div><div><div class="facts">' +
      fact(n, 'about.f1') + fact(f, 'about.f2') + fact(9, 'about.f3') + fact(years, 'about.f4') +
      '</div>' + branchesHtml() + '</div></div></section>';

    stopHero = startAirflow(document.getElementById('air'));
    bindPeek();
    revealMeters();
  }
  function fact(v, k) { return '<div class="fact"><b data-count="' + v + '">' + num(v) + '</b><span>' + esc(t(k)) + '</span></div>'; }
  function branchesHtml() {
    return '<div class="branches"><h3>' + esc(t('about.branches')) + '</h3><ul>' + t('branches').map(function (b) { return '<li>' + esc(b) + '</li>'; }).join('') + '</ul></div>';
  }
  function tonsOf(p) { var m = p.n.en.match(/(\d+(?:\.\d+)?)[\s-]*ton/i) || p.n.en.match(/AG(\d(?:\.\d)?)T/i); return m ? parseFloat(m[1]) : 0; }
  function kindOf(p) {
    var s = p.n.en.toLowerCase();
    if (/cassette/.test(s)) return 'cassette'; if (/duct/.test(s)) return 'duct';
    if (/desert|cooler/.test(s)) return 'cooler'; if (/inverter/.test(s)) return 'inverter'; return 'split';
  }
  function kindLabel(k) {
    var m = { ar: { cassette: 'كاسيت', duct: 'دكت', cooler: 'مبرد صحراوي', inverter: 'سبليت إنفرتر', split: 'سبليت' },
      en: { cassette: 'Cassette', duct: 'Duct', cooler: 'Desert cooler', inverter: 'Inverter split', split: 'Split' },
      zh: { cassette: '嵌入式（卡式）', duct: '风管式', cooler: '沙漠冷风机', inverter: '变频分体式', split: '分体式' } };
    return m[lang][k];
  }
  function revealMeters() {
    var bars = main.querySelectorAll('.meter span');
    if (!('IntersectionObserver' in window) || reduce) { bars.forEach(function (b) { b.style.width = b.dataset.w + '%'; }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.style.width = e.target.dataset.w + '%'; io.unobserve(e.target); } });
    }, { threshold: .6 });
    bars.forEach(function (b) { io.observe(b); });
  }

  /* cursor-following preview of each product line */
  function bindPeek() {
    if (!window.matchMedia('(hover: hover) and (min-width: 761px)').matches) return;
    var peek = document.querySelector('.peek');
    if (!peek) { peek = document.createElement('div'); peek.className = 'peek'; peek.setAttribute('aria-hidden', 'true'); document.body.appendChild(peek); }
    var x = 0, y = 0, tx = 0, ty = 0, raf = 0, on = false;
    function loop() { x += (tx - x) * .18; y += (ty - y) * .18; peek.style.left = x + 'px'; peek.style.top = y + 'px'; if (on) raf = requestAnimationFrame(loop); }
    main.querySelectorAll('.line').forEach(function (a) {
      a.addEventListener('mouseenter', function (e) {
        if (!a.dataset.peek) return;
        peek.style.backgroundImage = 'url(\'' + a.dataset.peek + '\')';
        tx = x = e.clientX + (lang === 'ar' ? -170 : 170); ty = y = e.clientY;
        on = true; peek.classList.add('on'); cancelAnimationFrame(raf); loop();
      });
      a.addEventListener('mousemove', function (e) { tx = e.clientX + (lang === 'ar' ? -170 : 170); ty = e.clientY; });
      a.addEventListener('mouseleave', function () { on = false; peek.classList.remove('on'); });
    });
  }

  /* ---------------- hero airflow (the signature visual) ---------------- */
  function startAirflow(cv) {
    if (!cv || !cv.getContext) return null;
    var ctx = cv.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var W = 0, H = 0, P = [], running = true, visible = true, raf = 0, t0 = 0;
    var mouse = { x: -9999, y: -9999, vx: 0, vy: 0, active: false };
    var rtl = document.documentElement.dir === 'rtl';
    function size() {
      var r = cv.getBoundingClientRect(); W = r.width; H = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(Math.min(1100, W * H / 1300));
      P = []; for (var i = 0; i < count; i++) P.push(spawn(true));
      ctx.clearRect(0, 0, W, H);
    }
    function spawn(any) {
      // air leaves a long vent along the top edge and falls across the scene
      return { x: Math.random() * W, y: any ? Math.random() * H : -10 - Math.random() * 40, life: 0,
        max: 260 + Math.random() * 380, sp: .55 + Math.random() * 1.1, w: Math.random() < .07 ? 1.8 : .9 + Math.random() * .6,
        warm: Math.random() < .035 };
    }
    function field(x, y, time) {
      // gentle downward drift that sways like cool air from a split unit
      var a = Math.sin(y * .0045 + time * .0004) * .9 + Math.cos(x * .003 - time * .0003) * .6;
      var dir = rtl ? -1 : 1;
      return { x: (Math.sin(a) * .9 + .35) * dir, y: .9 + Math.cos(a) * .35 };
    }
    function frame(ts) {
      if (!running) return;
      raf = requestAnimationFrame(frame);
      if (!visible) return;
      var time = ts - t0;
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = 'rgba(0,0,0,0.075)'; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
      ctx.lineCap = 'round';
      for (var i = 0; i < P.length; i++) {
        var p = P[i], f = field(p.x, p.y, time);
        var vx = f.x * p.sp, vy = f.y * p.sp;
        if (mouse.active) {
          var dx = p.x - mouse.x, dy = p.y - mouse.y, d2 = dx * dx + dy * dy, R = 150;
          if (d2 < R * R) {
            var d = Math.sqrt(d2) || 1, k = (1 - d / R);
            // swirl around the pointer and carry some of its motion
            vx += (-dy / d) * k * 2.4 + (dx / d) * k * 1.2 + mouse.vx * k * .25;
            vy += (dx / d) * k * 2.4 + (dy / d) * k * 1.2 + mouse.vy * k * .25;
          }
        }
        var nx = p.x + vx, ny = p.y + vy;
        var fade = Math.min(1, p.life / 40) * Math.min(1, (p.max - p.life) / 60);
        ctx.strokeStyle = p.warm ? 'rgba(255,194,46,' + (.75 * fade) + ')' : 'rgba(176,206,255,' + (.42 * fade) + ')';
        ctx.lineWidth = p.w;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(nx, ny); ctx.stroke();
        p.x = nx; p.y = ny; p.life++;
        if (p.life > p.max || p.y > H + 10 || p.x < -20 || p.x > W + 20) P[i] = spawn(false);
      }
      mouse.vx *= .9; mouse.vy *= .9;
    }
    function staticPaint() {
      ctx.clearRect(0, 0, W, H);
      for (var s = 0; s < 900; s++) { var p = spawn(true); for (var k = 0; k < 40; k++) { var f = field(p.x, p.y, 0); var nx = p.x + f.x * 2, ny = p.y + f.y * 2;
        ctx.strokeStyle = 'rgba(176,206,255,.05)'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(nx, ny); ctx.stroke(); p.x = nx; p.y = ny; } }
    }
    function move(e) {
      var r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (mouse.active) { mouse.vx = x - mouse.x; mouse.vy = y - mouse.y; }
      mouse.x = x; mouse.y = y; mouse.active = y >= 0 && y <= r.height;
    }
    function leave() { mouse.active = false; }
    size();
    if (reduce) { staticPaint(); return function () {}; }
    var hero = cv.parentNode;
    hero.addEventListener('pointermove', move); hero.addEventListener('pointerleave', leave);
    var io = new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }); io.observe(cv);
    var rs = function () { size(); }; window.addEventListener('resize', rs);
    t0 = performance.now(); raf = requestAnimationFrame(frame);
    return function () { running = false; cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener('resize', rs); };
  }

  /* ---------------- catalogue ---------------- */
  function renderCatalog(fam) {
    var f = famBySlug[fam];
    var list = f ? byFam[f.s] : C.products;
    var title = f ? L(f.n) : t('cat.all');
    main.innerHTML = '<section class="ph"><div class="wrap"><div class="crumbs"><a href="#/">HomeTech</a><span>/</span><a href="#/products">' + esc(t('cat.title')) + '</a>' +
      (f ? '<span>/</span><span>' + esc(title) + '</span>' : '') + '</div><h1>' + esc(title) + '</h1><p>' + esc(t('cat.count', { n: num(list.length) })) + '</p></div></section>' +
      '<div class="wrap cat"><nav class="side" aria-label="' + esc(t('cat.title')) + '">' + sideNav(fam) + '</nav><div>' +
      '<div class="filter"><label class="sr" for="flt">' + esc(t('cat.filter')) + '</label><input id="flt" type="search" placeholder="' + esc(t('cat.filter')) + '" autocomplete="off"><span class="n" id="fltN"></span></div>' +
      '<div class="grid" id="grid"></div></div></div>';
    var grid = document.getElementById('grid'), flt = document.getElementById('flt'), fltN = document.getElementById('fltN');
    function draw() {
      var q = norm(flt.value), items = q ? list.filter(function (p) { return match(p, q); }) : list;
      grid.innerHTML = items.length ? items.map(tile).join('') : '<p class="empty">' + esc(t('cat.empty')) + '</p>';
      fltN.textContent = q ? num(items.length) + ' / ' + num(list.length) : '';
    }
    flt.addEventListener('input', draw); draw();
    var cur = main.querySelector('.side [aria-current]'); if (cur && cur.scrollIntoView && window.innerWidth < 860) cur.scrollIntoView({ inline: 'center', block: 'nearest' });
    window.scrollTo(0, 0);
  }
  function sideNav(active) {
    var out = '<a href="#/products"' + (!active ? ' aria-current="page"' : '') + '><span>' + esc(t('cat.all')) + '</span><small>' + num(C.products.length) + '</small></a>';
    C.groups.forEach(function (g) {
      var fs = C.families.filter(function (f) { return f.g === g.s; });
      if (!fs.length) return;
      out += '<h3>' + esc(L(g.n)) + '</h3>' + fs.map(function (f) {
        return '<a href="#/products/' + f.s + '"' + (f.s === active ? ' aria-current="page"' : '') + '><span>' + esc(L(f.n)) + '</span><small>' + num(f.count) + '</small></a>';
      }).join('');
    });
    return out;
  }
  function tile(p) {
    return '<a class="tile" href="' + plink(p) + '"><span class="img" style="background-image:url(\'' + img(p) + '\')">' +
      (p.new ? '<span class="badge">' + esc(t('p.new')) + '</span>' : '') + '</span>' +
      (p.m ? '<span class="md">' + esc(p.m) + '</span>' : '') + '<span class="nm">' + NM(p.n) + '</span></a>';
  }
  function norm(s) { return String(s || '').toLowerCase().replace(/[\s\-_/.]+/g, ''); }
  function match(p, q) {
    return norm(p.m).indexOf(q) > -1 || norm(p.c).indexOf(q) > -1 ||
      norm(p.n.en).indexOf(q) > -1 || norm(p.n.ar).indexOf(q) > -1 || norm(p.n.zh).indexOf(q) > -1 ||
      norm(L(famBySlug[p.f].n)).indexOf(q) > -1;
  }

  /* ---------------- product ---------------- */
  function renderProduct(id) {
    var p = byId[id];
    if (!p) {
      main.innerHTML = '<section class="ph"><div class="wrap"><h1>' + esc(t('p.notfound')) + '</h1><p><a class="btn btn-blue" href="#/products">' + esc(t('p.back')) + '</a></p></div></section>';
      return;
    }
    var f = famBySlug[p.f];
    var specs = (p.sp[lang] && p.sp[lang].length ? p.sp[lang] : p.sp.en) || [];
    var lead = p.l[lang] || p.l.en;
    var rel = (byFam[p.f] || []).filter(function (x) { return x.id !== p.id; }).slice(0, 8);
    document.title = L(p.n) + ' | HomeTech';
    main.innerHTML = '<div class="wrap"><div class="crumbs" style="padding-top:28px"><a href="#/">HomeTech</a><span>/</span><a href="#/products/' + f.s + '">' + esc(L(f.n)) + '</a></div>' +
      '<div class="prod"><div class="gallery"><div class="main" id="gMain"><img id="gImg" src="' + img(p) + '" alt="' + esc(L(p.n)) + '"></div>' +
      (p.i.length > 1 ? '<div class="thumbs">' + p.i.map(function (src, i) {
        return '<button type="button" data-i="' + i + '" aria-pressed="' + (i === 0) + '" aria-label="' + (i + 1) + '"><img src="' + IMG + src + '" alt="" loading="lazy"></button>';
      }).join('') + '</div>' : '') + '</div>' +
      '<div class="info"><a class="fam" href="#/products/' + f.s + '">' + esc(L(f.n)) + '</a><h1>' + NM(p.n) + '</h1>' +
      '<div class="ids">' + (p.m ? '<div class="id"><small>' + esc(t('p.model')) + '</small><b>' + esc(p.m) + '</b><button class="copy" type="button" data-copy="' + esc(p.m) + '">' + esc(t('p.copy')) + '</button></div>' : '') +
      (p.c ? '<div class="id"><small>' + esc(t('p.code')) + '</small><b>' + esc(p.c) + '</b></div>' : '') + '</div>' +
      (lead ? '<p class="lead">' + esc(lead) + '</p>' : '') +
      (specs.length ? '<h2 class="sr">' + esc(t('p.specs')) + '</h2><dl class="specs">' + specs.map(specRow).join('') + '</dl>' : '') +
      '<a class="btn btn-blue" href="#/business?model=' + encodeURIComponent(p.m || L(p.n)) + '">' + esc(t('p.ask')) + '</a></div></div>' +
      (rel.length ? '<section class="sec" style="padding-top:0"><div class="sec-head"><h2 style="font-size:var(--t-xl)">' + esc(t('p.related')) + '</h2></div><div class="grid">' + rel.map(tile).join('') + '</div></section>' : '') + '</div>';
    var gMain = document.getElementById('gMain'), gImg = document.getElementById('gImg');
    main.querySelectorAll('.thumbs button').forEach(function (b) {
      b.addEventListener('click', function () {
        gImg.src = IMG + p.i[+b.dataset.i];
        main.querySelectorAll('.thumbs button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      });
    });
    if (window.matchMedia('(hover: hover)').matches) {
      gMain.addEventListener('mousemove', function (e) {
        var r = gMain.getBoundingClientRect();
        gMain.style.setProperty('--zx', ((e.clientX - r.left) / r.width * 100) + '%');
        gMain.style.setProperty('--zy', ((e.clientY - r.top) / r.height * 100) + '%');
      });
      gMain.addEventListener('mouseenter', function () { gMain.classList.add('zoom'); });
      gMain.addEventListener('mouseleave', function () { gMain.classList.remove('zoom'); });
    }
    var cp = main.querySelector('.copy');
    if (cp) cp.addEventListener('click', function () {
      if (navigator.clipboard) navigator.clipboard.writeText(cp.dataset.copy).then(function () { toast(t('p.copied')); }, function () {});
    });
  }
  function specRow(s) {
    var m = s.match(/^([^:：]{2,40})[:：]\s*(.+)$/);
    return m ? '<div><dt>' + esc(m[1]) + '</dt><dd>' + esc(m[2]) + '</dd></div>' : '<div class="solo"><dd>' + esc(s) + '</dd></div>';
  }

  /* ---------------- business & dealer forms ---------------- */
  function renderForm(kind) {
    var model = decodeURIComponent((location.hash.match(/model=([^&]+)/) || [])[1] || '');
    var isB = kind === 'b';
    var title = t(isB ? 'b.title' : 'd.title'), text = t(isB ? 'b.text' : 'd.text');
    var ticks = isB ? ['b.l1', 'b.l2', 'b.l3', 'b.l4'] : ['d.l1', 'd.l2', 'd.l3'];
    var opt = ' <small>' + esc(t('f.optional')) + '</small>';
    main.innerHTML = '<section class="ph"><div class="wrap"><h1>' + esc(title) + '</h1><p>' + esc(text) + '</p></div></section>' +
      '<div class="wrap two"><div><ul class="ticks">' + ticks.map(function (k) { return '<li>' + esc(t(k)) + '</li>'; }).join('') + '</ul>' +
      '<p class="fine">' + esc(t('c.sales')) + ': <a href="https://wa.me/' + WA_SALES + '" dir="ltr">+968 9445 7748</a> · <a href="mailto:' + MAIL + '" dir="ltr">' + MAIL + '</a></p></div>' +
      '<form class="form" id="lead" novalidate>' +
      '<div class="row"><label>' + esc(t('f.company')) + '<input name="company" autocomplete="organization"></label>' +
      '<label>' + esc(t('f.name')) + '<input name="name" required autocomplete="name"></label></div>' +
      '<div class="row"><label>' + esc(t('f.phone')) + '<input name="phone" required type="tel" dir="ltr" autocomplete="tel"></label>' +
      '<label><span>' + esc(t('f.email')) + opt + '</span><input name="email" type="email" dir="ltr" autocomplete="email"></label></div>' +
      '<div class="row"><label>' + esc(t('f.country')) + '<input name="country" autocomplete="country-name"></label>' +
      (isB ? '<label><span>' + esc(t('f.qty')) + opt + '</span><input name="qty" inputmode="numeric"></label>'
        : '<label>' + esc(t('f.type')) + '<select name="type">' + t('f.types').map(function (x) { return '<option>' + esc(x) + '</option>'; }).join('') + '</select></label>') + '</div>' +
      '<fieldset style="border:0;padding:0;margin:0"><legend style="font-size:var(--t-s);font-weight:500;margin-bottom:8px">' + esc(t('f.interest')) + '</legend><div class="chips">' +
      C.families.map(function (f) { return '<label><input type="checkbox" name="fam" value="' + esc(L(f.n)) + '"' + (model && byFamModel(model) === f.s ? ' checked' : '') + '>' + esc(L(f.n)) + '</label>'; }).join('') + '</div></fieldset>' +
      '<label><span>' + esc(t('f.msg')) + opt + '</span><textarea name="msg">' + (model ? esc(t('msg.p') + ': ' + model) : '') + '</textarea></label>' +
      '<p class="note" id="note" role="status"></p>' +
      '<button class="btn btn-blue" type="submit">' + esc(t('f.send')) + '</button>' +
      '<p class="alt"><a id="mailAlt" href="#">' + esc(t('f.mail')) + '</a></p></form></div>';
    var form = document.getElementById('lead'), note = document.getElementById('note'), alt = document.getElementById('mailAlt');
    function body() {
      var d = new FormData(form), fams = d.getAll('fam');
      var lines = [t(isB ? 'msg.b' : 'msg.d')];
      [['f.company', 'company'], ['f.name', 'name'], ['f.phone', 'phone'], ['f.email', 'email'], ['f.country', 'country'], ['f.qty', 'qty'], ['f.type', 'type']].forEach(function (x) {
        var v = (d.get(x[1]) || '').toString().trim(); if (v) lines.push(t(x[0]) + ': ' + v);
      });
      if (fams.length) lines.push(t('f.interest') + ': ' + fams.join('، '));
      var m = (d.get('msg') || '').toString().trim(); if (m) lines.push(t('f.msg') + ': ' + m);
      return lines.join('\n');
    }
    function syncMail() { alt.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(t(isB ? 'msg.b' : 'msg.d')) + '&body=' + encodeURIComponent(body()); }
    form.addEventListener('input', syncMail); syncMail();
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.name.value.trim() || !form.phone.value.trim()) { note.className = 'note err'; note.textContent = t('f.required'); (form.name.value.trim() ? form.phone : form.name).focus(); return; }
      var url = 'https://wa.me/' + WA_SALES + '?text=' + encodeURIComponent(body());
      var w = null; try { w = window.open(url, '_blank', 'noopener'); } catch (err) {}
      note.className = 'note ok';
      note.innerHTML = esc(t('f.opened')) + ' <a href="' + esc(url) + '" target="_blank" rel="noopener">WhatsApp</a>';
    });
  }
  function byFamModel(m) { var p = C.products.find(function (x) { return x.m === m; }); return p ? p.f : ''; }

  /* ---------------- warranty ---------------- */
  function renderWarranty() {
    main.innerHTML = '<section class="ph"><div class="wrap"><h1>' + esc(t('w.title')) + '</h1><p>' + esc(t('w.text')) + '</p></div></section>' +
      '<div class="wrap two"><div><ol class="steps">' + [1, 2, 3].map(function (i) {
        return '<li><div><b>' + esc(t('w.s' + i + 't')) + '</b><span>' + esc(t('w.s' + i + 'd')) + '</span></div></li>';
      }).join('') + '</ol><p class="fine">' + esc(t('w.note')) + '</p></div>' +
      '<div class="callout"><h3>' + esc(t('w.req')) + '</h3><p>' + esc(t('w.s2d')) + '</p>' +
      '<a class="btn btn-sun" href="https://www.alkhanjargallery.com/maintenance" target="_blank" rel="noopener">' + esc(t('w.req')) + '</a>' +
      '<h3 style="margin-top:16px">' + esc(t('w.ac')) + '</h3><p dir="ltr" style="text-align:start">+968 7708 8174</p>' +
      '<a class="btn btn-ghost" href="https://wa.me/96877088174" target="_blank" rel="noopener">WhatsApp</a></div></div>';
  }

  /* ---------------- about ---------------- */
  function renderAbout() {
    var years = new Date().getFullYear() - 2014;
    main.innerHTML = '<section class="ph"><div class="wrap"><h1>' + esc(t('a.title')) + '</h1></div></section>' +
      '<div class="wrap about" style="padding:56px var(--pad) 112px"><div><p class="kick">' + esc(t('about.kicker')) + '</p><h2 style="font-size:var(--t-xl);margin:0">' + esc(t('about.title')) + '</h2>' +
      '<p class="body">' + esc(t('about.text')) + '</p><p class="fine">' + esc(t('c.office')) + ': ' + esc(t('c.address')) + '</p></div>' +
      '<div><div class="facts">' + fact(C.products.length, 'about.f1') + fact(C.families.length, 'about.f2') + fact(9, 'about.f3') + fact(years, 'about.f4') + '</div>' + branchesHtml() + '</div></div>';
  }

  /* ---------------- search ---------------- */
  var layer = document.getElementById('searchLayer'), sIn = document.getElementById('searchInput'), sRes = document.getElementById('searchResults');
  function openSearch() { layer.hidden = false; sIn.value = ''; sRes.innerHTML = ''; setTimeout(function () { sIn.focus(); }, 30); }
  function closeSearch() { layer.hidden = true; document.getElementById('searchBtn').focus(); }
  document.getElementById('searchBtn').addEventListener('click', openSearch);
  document.getElementById('searchClose').addEventListener('click', closeSearch);
  layer.addEventListener('click', function (e) { if (e.target === layer) closeSearch(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !layer.hidden) closeSearch();
    if (e.key === '/' && layer.hidden && !/input|textarea|select/i.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
  });
  sIn.addEventListener('input', function () {
    var q = norm(sIn.value);
    if (!q) { sRes.innerHTML = ''; return; }
    var r = C.products.filter(function (p) { return match(p, q); }).slice(0, 12);
    sRes.innerHTML = r.length ? r.map(function (p) {
      return '<li><a href="' + plink(p) + '"><span class="im" style="background-image:url(\'' + img(p) + '\')"></span><span><b>' + NM(p.n) + '</b><small>' + esc(p.m) + '</small></span></a></li>';
    }).join('') : '<li><p>' + esc(t('search.none')) + '</p></li>';
  });
  sRes.addEventListener('click', function (e) { if (e.target.closest('a')) layer.hidden = true; });

  /* ---------------- header state ---------------- */
  function onScroll() {
    var y = window.scrollY, hero = document.querySelector('.hero');
    document.body.classList.toggle('scrolled', y > 8);
    if (hero) document.body.classList.toggle('on-hero', y < hero.offsetHeight - 70);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  document.getElementById('menuBtn').addEventListener('click', function () {
    var open = !document.body.classList.contains('menu-open');
    document.body.classList.toggle('menu-open', open);
    this.setAttribute('aria-expanded', open ? 'true' : 'false');
  });

  document.getElementById('year').textContent = new Date().getFullYear();
  applyLang();
  route();
})();
