/* 湛盧科技 官網：選單、捲動效果、進場動畫、分頁、病理站別、圖片放大、複製信箱、聯絡表單 */
(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  // ---------- 手機選單 ----------
  var header = $('.site-header');
  var toggle = $('.nav-toggle');

  if (header && toggle) {
    toggle.addEventListener('click', function () {
      var open = header.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && header.classList.contains('is-open')) {
        header.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.focus();
      }
    });
  }

  // ---------- 頁尾年份 ----------
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  // ---------- 捲動：頁首狀態、閱讀進度、首頁色塊位移 ----------
  var bar = $('.progress span');
  var heroFig = $('.hero__figure');
  var ticking = false;

  function onScroll() {
    ticking = false;
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-scrolled', y > 24);
    if (bar) {
      var max = root.scrollHeight - window.innerHeight;
      bar.style.setProperty('--p', max > 0 ? Math.min(1, y / max).toFixed(4) : 0);
    }
    if (heroFig && !reduce) heroFig.style.setProperty('--shift', Math.min(y * 0.12, 60).toFixed(1));
  }

  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; window.requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  // ---------- 進場效果 ----------
  // 用 clip-path 遮住的元素本身不會被判定進入畫面，所以改觀察它的父元素（via）
  var targets = new Map();
  var io = hasIO ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      (targets.get(e.target) || []).forEach(function (el) { el.classList.add('in'); });
      targets.delete(e.target);
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -10% 0px', threshold: 0 }) : null;

  function watch(el, via) {
    var t = via || el;
    if (!io) { el.classList.add('in'); return; }
    if (!targets.has(t)) { targets.set(t, []); io.observe(t); }
    targets.get(t).push(el);
  }

  if (io && !reduce) {
    root.classList.add('reveal-ready');
    $$('.section-title, .page-head h1, .fig').forEach(function (el) {
      el.classList.add('rv');
      watch(el, el.parentElement);
    });
    $$('.case-body, .explorer, .note').forEach(function (el) {
      el.classList.add('rv');
      watch(el);
    });
    ['.steps > li', '.cols > .col', '.keyfacts > li', '.clients > li', '.case-list > li',
      '.case-nav > a', '.facts__list > div', '.faq details', '.svc__list > *', '.tags > li'].forEach(function (sel) {
      $$(sel).forEach(function (el) {
        var idx = Array.prototype.indexOf.call(el.parentNode.children, el);
        el.style.setProperty('--d', (Math.min(idx, 6) * 0.07).toFixed(2) + 's');
        el.classList.add('rv');
        watch(el);
      });
    });
  }

  $$('.ruled, .timeline').forEach(function (el) { watch(el); });

  // ---------- 數字 ----------
  var counters = $$('[data-count]');
  if (counters.length && hasIO && !reduce) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        cio.unobserve(e.target);
        var el = e.target;
        var to = parseInt(el.getAttribute('data-count'), 10);
        var start = null;
        var step = function (t) {
          if (start === null) start = t;
          var p = Math.min(1, (t - start) / 1000);
          el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3)));
          if (p < 1) window.requestAnimationFrame(step);
        };
        window.requestAnimationFrame(step);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { el.textContent = '0'; cio.observe(el); });
  }

  // ---------- 分頁 ----------
  $$('[data-tabs]').forEach(function (box) {
    var tabs = $$('[role="tab"]', box);
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
    var delay = parseInt(box.getAttribute('data-autoplay'), 10) || 0;
    var auto = delay > 0 && !reduce && hasIO;
    var timer = null;
    var stopped = false;
    var visible = false;
    var hovering = false;

    if (auto) box.style.setProperty('--svc-delay', delay + 'ms');

    function current() {
      for (var i = 0; i < tabs.length; i++) if (tabs[i].getAttribute('aria-selected') === 'true') return i;
      return 0;
    }

    function play() {
      window.clearTimeout(timer);
      box.classList.remove('is-playing');
      if (!auto || stopped || !visible || hovering) return;
      void box.offsetWidth;
      box.classList.add('is-playing');
      timer = window.setTimeout(function () { select((current() + 1) % tabs.length); }, delay);
    }

    function select(i, focus) {
      tabs.forEach(function (t, k) {
        var on = k === i;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        panels[k].hidden = !on;
        panels[k].classList.toggle('is-active', on);
      });
      if (focus) tabs[i].focus();
      box.dispatchEvent(new CustomEvent('tabchange', { detail: i }));
      play();
    }

    function stop() { stopped = true; play(); }

    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { stop(); select(i); });
      t.addEventListener('keydown', function (e) {
        var n = tabs.length;
        var j = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % n;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + n) % n;
        if (e.key === 'Home') j = 0;
        if (e.key === 'End') j = n - 1;
        if (j !== null) { e.preventDefault(); stop(); select(j, true); }
      });
    });

    if (auto) {
      box.addEventListener('mouseenter', function () { hovering = true; play(); });
      box.addEventListener('mouseleave', function () { hovering = false; play(); });
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        play();
      }, { threshold: 0.35 }).observe(box);
    }

    select(current());
  });

  // ---------- 病理站別 ----------
  $$('[data-explorer]').forEach(function (ex) {
    var desc = $('.explorer__desc', ex);
    var timer = null;
    var stopped = false;
    var visible = false;
    var idx = 0;

    function panel() {
      return $$('.explorer__panel', ex).filter(function (p) { return !p.hidden; })[0];
    }

    function setStep(i) {
      var p = panel();
      if (!p) return;
      var items = $$('.explorer__steps > li', p);
      idx = (i + items.length) % items.length;
      items.forEach(function (li, k) {
        li.classList.toggle('is-done', k < idx);
        li.classList.toggle('is-current', k === idx);
        var b = $('button', li);
        if (k === idx) b.setAttribute('aria-current', 'step');
        else b.removeAttribute('aria-current');
      });
      $('.explorer__steps', p).style.setProperty('--i', idx);
      if (desc) {
        var li = items[idx];
        desc.textContent = '';
        var strong = document.createElement('strong');
        strong.textContent = $('.explorer__name', li).textContent;
        desc.appendChild(strong);
        desc.appendChild(document.createTextNode($('.explorer__text', li).textContent));
      }
    }

    function tick() {
      window.clearTimeout(timer);
      if (stopped || !visible || reduce) return;
      timer = window.setTimeout(function () { setStep(idx + 1); tick(); }, 2400);
    }

    $$('.explorer__step', ex).forEach(function (b) {
      b.addEventListener('click', function () {
        stopped = true;
        window.clearTimeout(timer);
        var li = b.parentNode;
        setStep(Array.prototype.indexOf.call(li.parentNode.children, li));
      });
    });

    ex.addEventListener('tabchange', function () { setStep(0); tick(); });

    if (hasIO) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        tick();
      }, { threshold: 0.4 }).observe(ex);
    }

    setStep(0);
  });

  // ---------- 圖片放大 ----------
  var figImgs = $$('.fig .fig__frame img');
  if (figImgs.length && window.HTMLDialogElement) {
    var dlg = document.createElement('dialog');
    dlg.className = 'lightbox';
    dlg.setAttribute('aria-label', '放大的圖片');
    dlg.innerHTML = '<div class="lightbox__inner"><img alt=""></div>' +
      '<div class="lightbox__bar"><span class="lightbox__cap"></span>' +
      '<button type="button" class="lightbox__close">關閉</button></div>';
    document.body.appendChild(dlg);

    var dImg = $('img', dlg);
    var dCap = $('.lightbox__cap', dlg);
    $('.lightbox__close', dlg).addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });

    figImgs.forEach(function (img) {
      var frame = img.parentNode;
      var cap = $('figcaption', frame.parentNode);
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fig__zoom';
      btn.innerHTML = '<span aria-hidden="true">⤢</span>放大';
      btn.setAttribute('aria-label', '放大圖片');
      frame.appendChild(btn);

      var open = function () {
        dImg.src = img.currentSrc || img.src;
        dImg.alt = img.alt;
        dCap.textContent = cap ? cap.textContent : '';
        dlg.showModal();
      };
      btn.addEventListener('click', open);
      img.addEventListener('click', open);
    });
  }

  // ---------- 複製信箱 ----------
  if (navigator.clipboard && window.isSecureContext) {
    $$('[data-copy]').forEach(function (b) {
      var label = b.textContent;
      b.hidden = false;
      b.addEventListener('click', function () {
        navigator.clipboard.writeText(b.getAttribute('data-copy')).then(function () {
          b.textContent = '已複製';
          b.classList.add('is-done');
          window.setTimeout(function () {
            b.textContent = label;
            b.classList.remove('is-done');
          }, 1800);
        });
      });
    });
  }

  // ---------- 聯絡表單：留在本頁顯示結果；不支援或被拒時改用一般送出 ----------
  var form = $('[data-contact-form]');
  if (!form || !window.fetch || !window.FormData) return;

  var status = $('.form-status', form);
  var button = $('button[type="submit"]', form);

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!form.reportValidity()) return;

    button.disabled = true;
    button.textContent = '送出中…';
    status.hidden = true;

    fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { Accept: 'application/json' }
    })
      .then(function (res) {
        if (!res.ok) throw new Error(res.status);
        form.reset();
        status.textContent = '已收到您的訊息。我們會在服務時間內回信到您留下的信箱。';
        status.hidden = false;
        button.disabled = false;
        button.textContent = '送出';
      })
      .catch(function () {
        // Formspree 不接受非同步送出時（例如需要驗證），改用一般表單送出
        form.submit();
      });
  });
})();
