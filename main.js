const intro = document.querySelector(".page");
const catVideo = intro.querySelector("video");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let catRunning = false;
function syncCat() {
  const running = !intro.inert && !document.hidden && !reducedMotion.matches;
  if (running === catRunning) return;
  catRunning = running;
  if (running) {
    catVideo.play().catch(() => {});
    intro.dispatchEvent(new Event("resume-cat"));
  } else {
    catVideo.pause();
  }
}
document.addEventListener("visibilitychange", syncCat);
reducedMotion.addEventListener("change", syncCat);

/* ---------- Струны: вибрация и звук при проходе курсора ----------
   Параметры как в оригинале: чувствительность 31px, вибрация 10, громкость 0.5.
   Верхняя (шестая) струна не интерактивна. */
(function () {
  var SENSITIVITY = 31;
  var VIBRATION = 10;
  var VOLUME = 0.5;
  var COUNT = 6;
  var STATIC_INDEX = COUNT - 1;
  var TOP = 52;
  var BOTTOM = 36;
  var LEFT = 0;
  var RIGHT = 100;

  var container = document.getElementById("strings");
  var strings = Array.prototype.slice.call(container.querySelectorAll(".string"));
  var state = strings.map(function () {
    return { vibration: 0, phase: Math.random() * Math.PI * 2, touched: false };
  });
  var pointer = { x: -1000, y: -1000, previousX: -1000, previousY: -1000, speed: 0 };

  var audio = new Audio("assets/strings.mp3");
  audio.preload = "auto";
  audio.volume = VOLUME;

  function playSound() {
    try {
      audio.pause();
      audio.currentTime = 0;
      audio.volume = VOLUME;
      var p = audio.play();
      if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  }

  window.addEventListener(
    "mousemove",
    function (event) {
      if (!catRunning) return;
      var rect = container.getBoundingClientRect();
      var x = event.clientX - rect.left;
      var y = event.clientY - rect.top;

      if (pointer.previousX > -500) {
        var dx = x - pointer.previousX;
        var dy = y - pointer.previousY;
        pointer.speed = Math.sqrt(dx * dx + dy * dy);
      }
      pointer.previousX = x;
      pointer.previousY = y;
      pointer.x = x;
      pointer.y = y;

      var minX = (rect.width * LEFT) / 100;
      var maxX = (rect.width * RIGHT) / 100;
      var yTop = (rect.height * TOP) / 100;
      var yBottom = (rect.height * BOTTOM) / 100;
      var insideX = x >= minX && x <= maxX;

      for (var i = 0; i < COUNT; i++) {
        if (i === STATIC_INDEX) continue;
        var stringY = yTop + (yBottom - yTop) * (i / 5);
        var hit = Math.abs(y - stringY) < SENSITIVITY && insideX;
        var s = state[i];
        if (hit) {
          var boost = Math.min(1 + pointer.speed * 0.12, 4);
          s.vibration = VIBRATION * boost;
          if (!s.touched) playSound();
          s.touched = true;
        } else {
          s.touched = false;
        }
      }
    },
    { passive: true }
  );

  window.addEventListener(
    "mouseleave",
    function () {
      pointer.x = -1000;
      pointer.y = -1000;
      pointer.speed = 0;
      for (var i = 0; i < COUNT; i++) state[i].touched = false;
    },
    { passive: true }
  );

  function tick() {
    if (!catRunning) return;
    for (var i = 0; i < COUNT; i++) {
      if (i === STATIC_INDEX) continue;
      var s = state[i];
      if (s.vibration < 0.01 && !s.touched) continue;
      s.vibration *= 0.91;
      s.phase += 0.45 + s.vibration * 0.04;
      var offset = Math.sin(s.phase) * s.vibration;
      strings[i].style.transform = "translateY(calc(-50% + " + offset + "px))";
    }
    pointer.speed *= 0.8;
    requestAnimationFrame(tick);
  }
  intro.addEventListener("resume-cat", () => requestAnimationFrame(tick));
})();

/* ---------- Лапа: поворачивается вслед за курсором ----------
   Как в оригинале: точка вращения 50% / 23%, максимум 18 градусов,
   задержка 110 мс, сглаживание 0.08. */
(function () {
  var MAX_ANGLE = 18;
  var DELAY = 110;
  var SMOOTHNESS = 0.08;
  var PIVOT_X = 50;
  var PIVOT_Y = 23;

  var paw = document.getElementById("paw");
  var target = { x: 0, y: 0 };
  var smooth = { x: 0, y: 0 };
  var angle = 0;
  var targetAngle = 0;
  var last = performance.now();

  window.addEventListener(
    "mousemove",
    function (event) {
      target.x = event.clientX;
      target.y = event.clientY;
    },
    { passive: true }
  );

  function tick(now) {
    if (!catRunning) return;
    var dt = Math.min(now - last, 32);
    last = now;

    var k = 1 - Math.exp(-dt / DELAY);
    smooth.x += (target.x - smooth.x) * k;
    smooth.y += (target.y - smooth.y) * k;

    var rect = paw.getBoundingClientRect();
    var px = rect.left + rect.width * (PIVOT_X / 100);
    var py = rect.top + rect.height * (PIVOT_Y / 100);
    var dx = smooth.x - px;
    var dy = smooth.y - py;

    var a = -((180 / Math.PI) * Math.atan2(dx, dy));
    a = Math.max(-MAX_ANGLE, Math.min(MAX_ANGLE, a));
    targetAngle = a;

    var ease = 1 - Math.pow(1 - SMOOTHNESS, dt / 16.67);
    angle += (targetAngle - angle) * ease;
    paw.style.transform = "rotate(" + angle + "deg)";

    requestAnimationFrame(tick);
  }
  intro.addEventListener("resume-cat", () => requestAnimationFrame(tick));
})();

catVideo.autoplay = false;
catVideo.pause();
syncCat();
