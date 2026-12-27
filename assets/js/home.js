// Both scripts are progressive enhancement. Without JavaScript the address stays visible
// as a mailto link and the server-driven UI sketch shows its default order.
(function () {
  'use strict';

  var button = document.getElementById('copy-email');
  if (!button || !navigator.clipboard) return;
  button.hidden = false;
  button.addEventListener('click', function () {
    navigator.clipboard.writeText(button.dataset.email).then(function () {
      button.textContent = 'Copied';
      setTimeout(function () { button.textContent = 'Copy address'; }, 1600);
    }).catch(function () {
      button.textContent = 'Select the address to copy';
    });
  });
})();

(function () {
  'use strict';

  var list = document.getElementById('sdui-list');
  var screen = document.getElementById('sdui-screen');
  var json = document.getElementById('sdui-json');
  if (!list || !screen || !json) return;

  var KEY = 'vladleesi.sdui.v1';
  var ids = ['banner', 'products', 'loyalty', 'articles'];
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function valid(saved) {
    var state = { order: ids.slice(), hidden: [] };
    if (!saved || !Array.isArray(saved.order) || !Array.isArray(saved.hidden)) return state;
    var sameSet = saved.order.length === ids.length && ids.every(function (id) { return saved.order.indexOf(id) !== -1; });
    if (sameSet) state.order = saved.order.slice();
    state.hidden = saved.hidden.filter(function (id) { return ids.indexOf(id) !== -1; });
    return state;
  }

  function start() {
    var state = valid(read());

    function read() {
      try { return JSON.parse(localStorage.getItem(KEY)); } catch (_) { return null; }
    }
    function save() {
      try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (_) { /* Storage is optional. */ }
    }
    function find(parent, id) {
      return parent.querySelector('[data-block="' + id + '"]');
    }

    function render(animate) {
      var before = {};
      if (animate) ids.forEach(function (id) { before[id] = find(screen, id).getBoundingClientRect().top; });

      state.order.forEach(function (id, index) {
        var row = find(list, id);
        list.appendChild(row);
        row.querySelector('input').checked = state.hidden.indexOf(id) === -1;
        row.querySelector('[data-move="-1"]').disabled = index === 0;
        row.querySelector('[data-move="1"]').disabled = index === ids.length - 1;
        var block = find(screen, id);
        screen.appendChild(block);
        block.hidden = state.hidden.indexOf(id) !== -1;
      });

      var shown = state.order.filter(function (id) { return state.hidden.indexOf(id) === -1; });
      // Two block names per line keeps the sample response inside a narrow column.
      var lines = [];
      for (var i = 0; i < shown.length; i += 2) {
        lines.push(shown.slice(i, i + 2).map(function (id) { return '"' + id + '"'; }).join(', '));
      }
      json.textContent = '{ "screen": "home",\n  "blocks": [' + lines.join(',\n             ') + '] }';

      if (animate && !reduceMotion) {
        ids.forEach(function (id) {
          var block = find(screen, id);
          if (block.hidden || !block.animate) return;
          var delta = before[id] - block.getBoundingClientRect().top;
          if (delta) block.animate([{ transform: 'translateY(' + delta + 'px)' }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' });
        });
      }
    }

    list.addEventListener('click', function (event) {
      var button = event.target.closest('button[data-move]');
      if (!button) return;
      var id = button.closest('[data-block]').dataset.block;
      var from = state.order.indexOf(id);
      var to = from + Number(button.dataset.move);
      if (to < 0 || to >= ids.length) return;
      state.order.splice(to, 0, state.order.splice(from, 1)[0]);
      render(true);
      save();
      // Keep keyboard focus on the row that moved; fall back to its other button at either end.
      var row = find(list, id);
      var same = row.querySelector('[data-move="' + button.dataset.move + '"]');
      (same.disabled ? row.querySelector('button:not(:disabled)') : same).focus();
    });

    list.addEventListener('change', function (event) {
      if (event.target.type !== 'checkbox') return;
      var id = event.target.closest('[data-block]').dataset.block;
      var at = state.hidden.indexOf(id);
      if (event.target.checked && at !== -1) state.hidden.splice(at, 1);
      if (!event.target.checked && at === -1) state.hidden.push(id);
      render(true);
      save();
    });

    list.querySelectorAll('input').forEach(function (input) { input.disabled = false; });
    list.querySelectorAll('.mv').forEach(function (group) { group.hidden = false; });
    render(false);
  }

  start();
})();

// Underline the menu item for the section being read. Without this the menu still sticks and its links still work.
(function () {
  'use strict';

  const links = Array.from(document.querySelectorAll('.bar a[href^="#"]'));
  // Contact has no menu item: it is listed so that Career stops being current there.
  const sections = ['work', 'projects', 'posts', 'career', 'contact'].map(function (id) {
    return document.getElementById(id);
  }).filter(Boolean);
  if (!links.length || !sections.length) return;

  let queued = false;
  function update() {
    queued = false;
    const line = window.innerHeight * 0.4;
    const current = sections.findLast(function (section) { return section.getBoundingClientRect().top <= line; });
    links.forEach(function (link) {
      if (current && link.getAttribute('href') === '#' + current.id) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  }
  function queue() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(update);
  }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  update();
})();
