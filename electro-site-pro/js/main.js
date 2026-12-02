(function () {
  'use strict';

  var header = document.getElementById('header');
  var progressBar = document.getElementById('scrollProgressBar');
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');

  function onScroll() {
    var scrollY = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-scrolled', scrollY > 12);

    if (progressBar) {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var progress = max > 0 ? Math.min(scrollY / max, 1) : 0;
      progressBar.style.width = (progress * 100).toFixed(2) + '%';
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      burger.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    nav.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        nav.classList.remove('is-open');
        burger.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window && !reducedMotion) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var siblings = Array.prototype.slice.call(
          el.parentElement ? el.parentElement.querySelectorAll('.reveal') : []
        );
        var index = siblings.indexOf(el);
        el.style.transitionDelay = (Math.max(index, 0) % 6) * 60 + 'ms';
        el.classList.add('is-visible');
        revealObserver.unobserve(el);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  function formatNumber(value, suffix) {
    return String(value) + (suffix || '');
  }

  function animateCount(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    if (isNaN(target)) return;
    if (reducedMotion) { el.textContent = formatNumber(target, suffix); return; }

    var duration = 1300;
    var start = null;

    function step(ts) {
      if (start === null) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = formatNumber(Math.round(target * eased), suffix);
      if (progress < 1) window.requestAnimationFrame(step);
    }
    window.requestAnimationFrame(step);
  }

  var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));
  if ('IntersectionObserver' in window) {
    var countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        animateCount(entry.target);
        countObserver.unobserve(entry.target);
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { countObserver.observe(el); });
  } else {
    counters.forEach(function (el) {
      el.textContent = formatNumber(parseInt(el.getAttribute('data-count'), 10) || 0, el.getAttribute('data-suffix') || '');
    });
  }

  document.querySelectorAll('.faq__q').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var item = btn.parentElement;
      var answer = item.querySelector('.faq__a');
      var open = item.classList.toggle('is-open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      answer.style.maxHeight = open ? answer.scrollHeight + 'px' : '0px';
    });
  });

  var modal = document.getElementById('callbackModal');
  var lastFocused = null;

  function openModal() {
    if (!modal) return;
    lastFocused = document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = 'hidden';
    var first = modal.querySelector('input');
    if (first) first.focus();
  }

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    document.body.style.overflow = '';
    if (lastFocused) lastFocused.focus();
  }

  document.querySelectorAll('[data-modal-open]').forEach(function (btn) {
    btn.addEventListener('click', openModal);
  });
  document.querySelectorAll('[data-modal-close]').forEach(function (el) {
    el.addEventListener('click', closeModal);
  });
  window.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeModal();
      if (nav && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        burger.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
      }
    }
  });

  function validatePhone(value) {
    var digits = value.replace(/\D/g, '');
    return digits.length >= 10 && digits.length <= 15;
  }

  function bindForm(form, noteEl) {
    if (!form) return;
    var nameInput = form.querySelector('input[name="name"]');
    var phoneInput = form.querySelector('input[name="phone"]');

    [nameInput, phoneInput].forEach(function (input) {
      if (!input) return;
      input.addEventListener('input', function () {
        input.classList.remove('is-invalid');
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var valid = true;

      if (!nameInput || nameInput.value.trim().length < 2) {
        if (nameInput) nameInput.classList.add('is-invalid');
        valid = false;
      }
      if (!phoneInput || !validatePhone(phoneInput.value)) {
        if (phoneInput) phoneInput.classList.add('is-invalid');
        valid = false;
      }
      if (!valid) {
        if (noteEl) {
          noteEl.classList.remove('is-success');
          noteEl.textContent = 'Проверьте выделенные поля: имя и корректный телефон обязательны.';
        }
        return;
      }

      if (noteEl) {
        noteEl.classList.add('is-success');
        noteEl.textContent = 'Заявка принята! Мы свяжемся с вами в течение рабочего дня.';
      }
      form.reset();
      if (modal && !modal.hidden) {
        window.setTimeout(closeModal, 1200);
      }
    });
  }

  bindForm(document.getElementById('contactForm'), document.getElementById('formNote'));
  bindForm(document.getElementById('callbackForm'), document.getElementById('cbNote'));
})();
