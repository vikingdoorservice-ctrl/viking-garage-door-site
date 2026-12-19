document.addEventListener('DOMContentLoaded', function () {
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.querySelector('.site-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', nav.classList.contains('open'));
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') nav.classList.remove('open');
    });
  }
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
});

// Клики по телефону и SMS -> событие Contact (Meta Pixel) + события Google tag.
// Форма на сайте одна (/contact/), поэтому для рекламы конверсия — это именно клик
// «позвонить» или «написать». Оба действия шлём одним событием Contact, чтобы у Meta
// был единый сигнал для оптимизации, а различаем их параметром content_name.
// Дедупликация в пределах сессии: повторные тапы не накручивают конверсии
// и не зашумляют обучение алгоритма.
(function () {
  var fallback = {};

  function firstTimeThisSession(kind) {
    var key = 'vgd_contact_' + kind;
    try {
      if (sessionStorage.getItem(key)) return false;
      sessionStorage.setItem(key, '1');
      return true;
    } catch (err) {
      // приватный режим или заблокированное хранилище — считаем в памяти страницы
      if (fallback[kind]) return false;
      fallback[kind] = true;
      return true;
    }
  }

  document.addEventListener('click', function (e) {
    var target = e.target;
    var link = target && target.closest
      ? target.closest('a[href^="tel:"], a[href^="sms:"]')
      : null;
    if (!link) return;

    var href = link.getAttribute('href') || '';
    var kind = href.lastIndexOf('sms:', 0) === 0 ? 'text' : 'call';
    if (!firstTimeThisSession(kind)) return;

    if (typeof fbq === 'function') {
      fbq('track', 'Contact', { content_name: kind });
    }
    if (typeof gtag === 'function') {
      gtag('event', kind === 'call' ? 'phone_call' : 'text_message', {
        event_category: 'engagement'
      });
    }
  });
}());
