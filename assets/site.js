(function () {
  'use strict';

  document.documentElement.classList.add('js');

  var body = document.body;
  var SMS_NUMBER = body.getAttribute('data-sms') || '+821020690885';
  var BRANCH = body.getAttribute('data-branch') || '책나무';

  var header = document.querySelector('.header');
  function onScroll() {
    if (header) header.classList.toggle('scrolled', (window.pageYOffset || 0) > 4);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- grade tabs ---------- */
  [].slice.call(document.querySelectorAll('[data-tabs]')).forEach(function (group) {
    var tabs = [].slice.call(group.querySelectorAll('.tab'));
    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) { t.setAttribute('aria-selected', 'false'); });
        tab.setAttribute('aria-selected', 'true');
        [].slice.call(group.querySelectorAll('.tab-panel')).forEach(function (p) {
          p.classList.toggle('on', p.id === tab.getAttribute('data-tab'));
        });
      });
    });
  });

  /* ---------- details: open on desktop, folded on mobile ---------- */
  var wide = window.matchMedia('(min-width: 880px)');
  var autos = [].slice.call(document.querySelectorAll('details[data-auto]'));
  function syncAuto() {
    autos.forEach(function (d) { d.open = wide.matches; });
  }
  syncAuto();
  if (wide.addEventListener) wide.addEventListener('change', syncAuto);

  /* ---------- scroll reveal ---------- */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -4% 0px', threshold: 0.04 });
    [].slice.call(items).forEach(function (el) { io.observe(el); });
  } else {
    [].slice.call(items).forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- active section in nav + quick bar ---------- */
  var links = [].slice.call(document.querySelectorAll('.nav a[href^="#"], .quickbar a[href^="#"]'));
  var targets = [];
  links.forEach(function (a) {
    var el = document.querySelector(a.getAttribute('href'));
    if (el && targets.indexOf(el) < 0) targets.push(el);
  });
  function mark(id) {
    links.forEach(function (a) {
      a.classList.toggle('on', a.getAttribute('href') === '#' + id);
    });
  }
  function clearActive() {
    links.forEach(function (a) { a.classList.remove('on'); });
  }
  window.addEventListener('scroll', function () {
    if ((window.pageYOffset || 0) < 140) clearActive();
  }, { passive: true });

  if ('IntersectionObserver' in window && targets.length) {
    var spy = new IntersectionObserver(function (entries) {
      var best = null;
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          if (!best || en.intersectionRatio > best.intersectionRatio) best = en;
        }
      });
      if (best) mark(best.target.id);
    }, { rootMargin: '-38% 0px -52% 0px', threshold: [0.01, 0.2, 0.6] });
    targets.forEach(function (t) { spy.observe(t); });
  }

  /* ---------- consult form → SMS ---------- */
  var form = document.getElementById('consultForm');
  if (form) {
    var errBox = document.getElementById('formErr');
    var copied = document.getElementById('copiedMsg');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (errBox) errBox.classList.remove('show');
      if (copied) copied.classList.remove('show');

      var nameEl = document.getElementById('studentName');
      var gradeEl = document.getElementById('studentGrade');
      var msgEl = document.getElementById('message');
      var name = (nameEl.value || '').trim();
      var grade = gradeEl.value || '';
      var msg = (msgEl.value || '').trim();

      function fail(text) {
        if (errBox) { errBox.textContent = text; errBox.classList.add('show'); }
      }
      if (!name) { fail('학생 이름을 적어 주세요.'); nameEl.focus(); return; }
      if (!grade) { fail('학년을 선택해 주세요.'); gradeEl.focus(); return; }

      var text = '[책나무 ' + BRANCH + ' 상담]\n'
        + '학생: ' + name + '\n'
        + '학년: ' + grade + '\n'
        + (msg ? '문의: ' + msg + '\n' : '')
        + '(홈페이지 상담 문의)';

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          if (copied) {
            copied.textContent = '문자 내용을 복사했습니다. 문자 앱이 열리지 않으면 아래 번호로 붙여넣어 보내 주세요.';
            copied.classList.add('show');
          }
        }).catch(function () {});
      }
      try {
        window.location.href = 'sms:' + SMS_NUMBER + '?&body=' + encodeURIComponent(text);
      } catch (err) {
        fail('문자 앱을 열 수 없습니다. 안내된 번호로 보내 주세요.');
      }
    });
  }

  var y = document.getElementById('year');
  if (y) y.textContent = String(new Date().getFullYear());
})();
