/* Oblaky.sk: vstup, menu, formulár, posúvací pás log, recenzie.
   Bez knižníc. Stránka je celá v HTML, JS ju iba dopĺňa. */
(function () {
  'use strict';

  var root = document.documentElement;
  var LABELS = {
    vymena: 'Výmena okien v rodinnom dome',
    novostavba: 'Novostavba rodinného domu',
    rekonstrukcia: 'Kompletná rekonštrukcia domu',
    ine: 'Iné (byt, firma)'
  };
  var KEY = 'oblaky_objekt';

  function safeGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function safeSet(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  function safeDel(k) { try { sessionStorage.removeItem(k); } catch (e) {} }

  /* ---------- Vstup ---------- */
  var tag = document.getElementById('hero-tag');
  var tagTxt = document.getElementById('hero-tag-txt');
  var fObjekt = document.getElementById('f-objekt');
  var vstup = document.getElementById('vstup');

  function fromUrl() {
    var v = new URLSearchParams(location.search).get('objekt');
    return v && LABELS[v] ? v : null;
  }

  function show(objekt, opts) {
    opts = opts || {};
    root.classList.add('zvolene');
    tagTxt.textContent = LABELS[objekt];
    tag.hidden = false;
    fObjekt.value = LABELS[objekt];
    safeSet(KEY, objekt);
    if (opts.push) {
      history.pushState({ objekt: objekt }, '', '?objekt=' + objekt);
      window.scrollTo(0, 0);
    }
  }

  function reset(push) {
    root.classList.remove('zvolene');
    tag.hidden = true;
    fObjekt.value = '';
    safeDel(KEY);
    if (push) history.pushState({}, '', location.pathname);
    var first = vstup.querySelector('button');
    if (first) first.focus({ preventScroll: true });
  }

  vstup.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-objekt]');
    if (!b) return;
    var o = b.getAttribute('data-objekt');
    show(o, { push: true });
    if (window.dataLayer) window.dataLayer.push({ event: 'vstup_volba', vstup_volba: o });
    var h = document.querySelector('.hero__h1');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
  });

  document.getElementById('zmenit').addEventListener('click', function (e) {
    e.preventDefault();
    window.scrollTo(0, 0);
    reset(true);
  });

  window.addEventListener('popstate', function () {
    var o = fromUrl();
    if (o) show(o); else reset(false);
  });

  var start = fromUrl() || safeGet(KEY);
  if (start && LABELS[start]) {
    show(start);
    if (!fromUrl()) history.replaceState({ objekt: start }, '', '?objekt=' + start);
  } else {
    var f = vstup.querySelector('button');
    if (f) f.focus({ preventScroll: true });
  }

  /* ---------- Menu na mobile ---------- */
  var burger = document.querySelector('.nav__burger');
  var links = document.getElementById('nav-links');
  burger.addEventListener('click', function () {
    var open = links.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(open));
  });
  links.addEventListener('click', function (e) {
    if (e.target.closest('a')) {
      links.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { links.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); }
  });

  /* ---------- Zástupné odkazy (telefón, právne stránky) neskáču na začiatok ---------- */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-doplnit], a[data-todo]');
    if (a) e.preventDefault();
  });

  /* ---------- Posúvací pás log ---------- */
  (function () {
    var wrap = document.querySelector('.marquee');
    var track = document.getElementById('marquee-track');
    if (!wrap || !track) return;
    var set = track.querySelector('.marquee__set');
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function build() {
      var sets = track.querySelectorAll('.marquee__set');
      for (var i = 1; i < sets.length; i++) sets[i].remove();
      var w = set.getBoundingClientRect().width;
      if (!w || reduce) return;
      var per = Math.max(1, Math.ceil(window.innerWidth / w)); // kópií v jednej polovici, polovica >= šírka okna
      for (var n = 1; n < per * 2; n++) {
        var c = set.cloneNode(true);
        c.setAttribute('aria-hidden', 'true');
        c.querySelectorAll('img').forEach(function (im) { im.alt = ''; });
        track.appendChild(c);
      }
      wrap.classList.add('is-running');
    }
    var imgs = set.querySelectorAll('img'), left = imgs.length;
    imgs.forEach(function (im) {
      if (im.complete) { left--; } else { im.addEventListener('load', done); im.addEventListener('error', done); }
    });
    function done() { left--; if (left <= 0) build(); }
    if (left <= 0) build();
    var t;
    window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(build, 200); });
  })();

  /* ---------- Recenzie: bodky pri posúvaní na mobile ---------- */
  (function () {
    var list = document.getElementById('rec-list');
    var dots = document.getElementById('rec-dots');
    if (!list || !dots) return;
    var items = list.children;
    for (var i = 0; i < items.length; i++) dots.appendChild(document.createElement('span'));
    function upd() {
      var idx = Math.round(list.scrollLeft / (items[0].getBoundingClientRect().width + 16));
      for (var j = 0; j < dots.children.length; j++) dots.children[j].classList.toggle('on', j === idx);
    }
    var next = document.getElementById('rec-next');
    if (next) next.addEventListener('click', function () {
      var step = items[0].getBoundingClientRect().width + 16;
      var idx = Math.round(list.scrollLeft / step) + 1;
      if (idx >= items.length) idx = 0;
      list.scrollTo({ left: idx * step, behavior: 'smooth' });
    });
    list.addEventListener('scroll', upd, { passive: true });
    upd();
  })();

  /* ---------- Formulár ---------- */
  var form = document.getElementById('dopyt');
  var msg = document.getElementById('form-msg');
  var ok = document.getElementById('form-ok');

  function setErr(input, text) {
    var field = input.closest('.field');
    var out = field ? field.querySelector('.field__err') : form.querySelector('.field__err--consent');
    if (field) field.classList.toggle('is-invalid', !!text);
    input.setAttribute('aria-invalid', text ? 'true' : 'false');
    if (out) out.textContent = text || '';
  }

  function validate() {
    var first = null, bad = false;
    function fail(el, t) { setErr(el, t); if (!first) first = el; bad = true; }
    var meno = form.elements.meno, obec = form.elements.obec, tel = form.elements.telefon, mail = form.elements.email, ch = form.elements.suhlas;
    [meno, obec, tel, mail, ch].forEach(function (el) { setErr(el, ''); });
    if (meno.value.trim().length < 2) fail(meno, 'Napíšte svoje meno.');
    if (obec.value.trim().length < 2) fail(obec, 'Napíšte obec alebo PSČ.');
    var digits = tel.value.replace(/[^\d+]/g, '');
    if (!/^(\+421|00421|0)\d{9}$/.test(digits)) fail(tel, 'Napíšte telefón v tvare 0901 234 567.');
    if (mail.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail.value.trim())) fail(mail, 'Skontrolujte e-mail.');
    if (!ch.checked) fail(ch, 'Bez súhlasu vám ponuku nepripravíme.');
    if (first) first.focus();
    return !bad;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    msg.hidden = true;
    if (form.elements['bot-field'].value) return; // robot: tvárime sa, že sa nič nestalo
    if (!validate()) return;
    var btn = form.querySelector('button[type="submit"]');
    btn.disabled = true;
    var body = new URLSearchParams(new FormData(form)).toString();
    fetch(form.getAttribute('action') || '/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body
    }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      form.hidden = true;
      ok.hidden = false;
      ok.querySelector('h3').setAttribute('tabindex', '-1');
      ok.querySelector('h3').focus();
      if (window.dataLayer) window.dataLayer.push({ event: 'lead_odoslany', objekt: fObjekt.value });
    }).catch(function () {
      msg.textContent = 'Správu sa nepodarilo odoslať. Skúste to znova alebo nám zavolajte.';
      msg.hidden = false;
    }).then(function () { btn.disabled = false; });
  });

  form.addEventListener('input', function (e) {
    if (e.target.closest('.field') && e.target.getAttribute('aria-invalid') === 'true') setErr(e.target, '');
  });
})();
