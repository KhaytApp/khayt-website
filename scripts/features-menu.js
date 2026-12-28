/* The Features menu of the top bar, as the browser runs it. make-features.js
   puts the words in and writes it to menu/<code>.js.

   Every page has a plain link to /features/ in its nav. This turns it into a
   menu: a native <details>, like Help beside it, so the keyboard and screen
   readers get "expanded" and "collapsed" for free. On a wide screen the groups
   stand side by side; on a phone each one opens and closes by itself. */
(function () {
  'use strict';
  var M = __MENU__;
  var link = document.querySelector('#navLinks a.nav-feats');
  if (!link) return;
  var nav = document.getElementById('nav'), burger = document.getElementById('burger');
  var wide = window.matchMedia('(min-width: 901px)');
  var esc = function (s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;'); };

  function item(l) {
    return '<li><a href="' + l[0] + '"><span class="fm-t">' + esc(l[1]) + '</span><span class="fm-d">' + esc(l[2]) + '</span></a></li>';
  }
  function draw() {
    panel.innerHTML = '<div class="fm-in">' + M.groups.map(function (g, n) {
      var list = '<ul' + (wide.matches ? ' aria-labelledby="fm-' + n + '"' : '') + '>' + g.l.map(item).join('') + '</ul>';
      return wide.matches
        ? '<div class="fm-g"><p class="fm-h" id="fm-' + n + '">' + g.i + esc(g.t) + '</p>' + list + '</div>'
        : '<details class="fm-g" name="fm"><summary class="fm-h">' + g.i + esc(g.t) + '</summary>' + list + '</details>';
    }).join('') + '<a class="fm-all" href="' + M.all[0] + '"><span class="fm-t">' + esc(M.all[1]) + ' <span aria-hidden="true">' + M.all[3] + '</span></span><span class="fm-d">' + esc(M.all[2]) + '</span></a></div>';
  }

  var menu = document.createElement('details'), title = document.createElement('summary'), panel = document.createElement('div');
  menu.className = 'nav-menu nav-feats';
  title.textContent = link.textContent;
  title.setAttribute('data-i18n', 'nav.features');
  if (link.classList.contains('here')) title.className = 'here';
  panel.className = 'fm-panel';
  menu.appendChild(title); menu.appendChild(panel);
  link.parentNode.replaceChild(menu, link);
  draw();
  if (wide.addEventListener) wide.addEventListener('change', draw);

  // One menu at a time; a click beside it, or Escape, closes it.
  var menus = [].slice.call(document.querySelectorAll('#navLinks .nav-menu'));
  function closeAll(but) { menus.forEach(function (m) { if (m !== but) m.open = false; }); }
  menus.forEach(function (m) { m.addEventListener('toggle', function () { if (m.open) closeAll(m); }); });
  document.addEventListener('click', function (e) {
    var inside = menus.filter(function (m) { return m.contains(e.target); })[0];
    if (!inside) { closeAll(); return; }
    // A line was chosen: put everything away, it may lead to this same page.
    if (e.target.closest('a')) {
      closeAll();
      nav.classList.remove('open');
      if (burger) burger.setAttribute('aria-expanded', 'false');
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var open = menus.filter(function (m) { return m.open; })[0];
    if (!open) return;
    open.open = false;
    open.querySelector('summary').focus();
    e.stopImmediatePropagation();
  }, true);
  // Tabbing out of the menu on a wide screen closes it, so it never covers what has the focus.
  document.addEventListener('focusin', function (e) {
    if (!wide.matches) return;
    menus.forEach(function (m) { if (m.open && !m.contains(e.target)) m.open = false; });
  });
})();
