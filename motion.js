// The movement on this page. Visitors who ask their device for less motion get a still page.
(function () {
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s) { return document.querySelector(s); }
  function $$(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  function loop(fn) { // fn(seconds since start, seconds since last frame)
    if (still) { fn(0, 0); return; }
    var start = performance.now(), last = start;
    requestAnimationFrame(function f(now) {
      fn(Math.max(0, now - start) / 1000, Math.min(.05, Math.max(0, now - last) / 1000)); last = now; requestAnimationFrame(f);
    });
  }
  function fit(c) { // sharp canvas at any screen density
    var x = c.getContext('2d'), o = { x: x, w: 0, h: 0 };
    function size() {
      var d = Math.min(devicePixelRatio || 1, 2);
      o.w = c.clientWidth; o.h = c.clientHeight; c.width = o.w * d; c.height = o.h * d; x.setTransform(d, 0, 0, d, 0, 0);
      if (o.redraw) o.redraw();
    }
    addEventListener('resize', size); size(); return o;
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  var mouse = { x: -999, y: -999 };
  addEventListener('pointermove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; });
  // Eyes follow the pointer. When there is none, they look around.
  var faces = $$('.link svg').map(function (s) { return { s: s, e: s.querySelector('.eye'), x: 0, y: 0 }; });
  // Paw prints behind the pointer.
  var last = null, side = 1;
  if (!still) addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    if (!last) { last = { x: e.clientX, y: e.clientY }; return; }
    var dx = e.clientX - last.x, dy = e.clientY - last.y; if (Math.hypot(dx, dy) < 75) return;
    var a = Math.atan2(dy, dx), p = document.createElement('i'); side = -side; p.className = 'paw';
    p.style.left = e.clientX - Math.sin(a) * 13 * side + 'px'; p.style.top = e.clientY + Math.cos(a) * 13 * side + 'px'; p.style.rotate = a + Math.PI / 2 + 'rad';
    document.body.appendChild(p); setTimeout(function () { p.remove(); }, 1400); last = { x: e.clientX, y: e.clientY };
  });
  // The meadow: everybody crosses at their own pace, and jumps when you tap them.
  var run = $$('.runner').map(function (g, i) {
    var r = { g: g, x: [250, 470, 680][i], y: [300, 318, 330][i], v: [95, 62, 24][i], hop: [26, 9, 2][i], beat: [6.5, 8, 9][i], j: 0, jv: 0 };
    g.addEventListener('pointerdown', function () { if (r.j <= 0) r.jv = 520; }); return r;
  });
  $('.meadow button').addEventListener('click', function () { run.forEach(function (r, i) { setTimeout(function () { if (r.j <= 0) r.jv = 420 + i * 50; }, i * 130); }); });
  // How much of the meadow this screen shows, so nobody wanders off for long.
  var scene = $('.meadow svg'), half = 450;
  function measure() { var w = scene.clientWidth, h = scene.clientHeight; half = w / Math.max(w / 900, h / 400) / 2; }
  addEventListener('resize', measure); measure();
  run.forEach(function (r) { r.x = 450 + (r.x - 450) * half / 450; });
  var fly = $$('.fly'), clouds = $$('.cloud');
  loop(function (t, dt) {
    faces.forEach(function (f, i) {
      var b = f.s.getBoundingClientRect(), dx = mouse.x - b.left - b.width / 2, dy = mouse.y - b.top - b.height / 2, m = Math.hypot(dx, dy) || 1;
      var tx = mouse.x < -900 ? Math.sin(t * .7 + i * 2) * 4 : dx / m * 5, ty = mouse.x < -900 ? Math.sin(t * .45 + i) * 2 : dy / m * 4;
      f.x += (tx - f.x) * .12; f.y += (ty - f.y) * .12; f.e.style.translate = f.x + 'px ' + f.y + 'px';
    });
    run.forEach(function (r) {
      r.x += r.v * dt; if (r.x > 540 + half) r.x = 360 - half;
      if (r.jv || r.j > 0) { r.j += r.jv * dt; r.jv -= 1300 * dt; if (r.j <= 0) { r.j = 0; r.jv = 0; } }
      var hop = still ? 0 : Math.abs(Math.sin(t * r.beat / 2)) * r.hop, tilt = still ? 0 : Math.cos(t * r.beat) * r.hop * .25;
      r.g.setAttribute('transform', 'translate(' + r.x + ' ' + (r.y - hop - r.j) + ') rotate(' + (r.j > 0 ? -r.jv * .03 : tilt) + ')');
    });
    fly.forEach(function (f, i) { f.setAttribute('transform', 'translate(' + (450 + Math.sin(t * .31 + i * 2.4) * half * .75) + ' ' + (150 + Math.sin(t * .83 + i * 1.7) * 60) + ') scale(' + (.25 + .75 * Math.abs(Math.sin(t * 9 + i))) + ' 1)'); });
    clouds.forEach(function (c, i) { c.setAttribute('transform', 'translate(' + (((i * 420 + 100 + t * (9 + i * 5)) % 1150) - 130) + ' ' + (60 + i * 34) + ')'); });
  });
})();
