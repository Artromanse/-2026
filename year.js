(() => {
  const space = document.querySelector(".space");
  const stars = document.querySelector("#stars");
  const comet = document.querySelector("#comet");
  const earth = document.querySelector("#earth");
  const poster = document.querySelector(".earth-poster");
  const bar = document.querySelector(".orbit-bar");
  const pause = bar.querySelector(".motion");
  const links = [...bar.querySelectorAll("nav a")];
  const chapters = links.map(link => document.querySelector(link.hash));
  const title = chapters[0].querySelector(".copy");
  const stage = intro.querySelector(".stage");
  const jump = intro.querySelector(".jump");
  const theme = document.querySelector("#year-theme");
  theme.volume = 0.314; // 0.448 × 0.7
  theme.muted = true;
  let soundtrackReady = false;
  const clamp = value => Math.min(1, Math.max(0, value));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = t => clamp(t) ** 2 * (3 - 2 * clamp(t));
  let width, height, stops, camera;
  let render, loading = false, paused = false, visible = false;
  let frame, lastTime, elapsed = 0, dirty = true;
  const cometPeriod = 100; // seconds per continuous pass
  let cometStart, cometMidY;

  function drawStars() {
    const ctx = stars.getContext("2d");
    const density = Math.min(devicePixelRatio, 2);
    stars.width = width * density;
    stars.height = height * density;
    ctx.scale(density, density);
    // Keep the same constellation on resize.
    let seed = 2026;
    const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < width * height / 1150; i++) {
      const x = random() * width, y = random() * height;
      const size = .35 + random() ** 7 * 1.35;
      ctx.fillStyle = i % 3 ? "#dbefff" : "#80baff";
      ctx.globalAlpha = .24 + random() * .72;
      ctx.fillRect(x, y, size, size);
      if (size > 1.58) {
        ctx.globalAlpha = .18;
        ctx.fillRect(x - 3, y + .5, 8, .6);
        ctx.fillRect(x + .5, y - 3, .6, 8);
      }
    }
  }

  // Paint at 2x once. Only the small canvas moves, not the star field.
  function paintComet() {
    const ctx = comet.getContext("2d");
    ctx.clearRect(0, 0, comet.width, comet.height);
    if (reducedMotion.matches) return;

    ctx.save();
    ctx.setTransform(2, 0, 0, 2, 64, 80);
    ctx.globalCompositeOperation = "lighter";
    function glow(length, radius, color, angle = 0) {
      ctx.save();
      ctx.rotate(angle);
      ctx.scale(length, radius);
      // Shift the outer circle to the right to taper the light behind the head.
      const offset = length > radius ? .48 : 0;
      const light = ctx.createRadialGradient(0, 0, 0, offset, 0, 1 - offset);
      light.addColorStop(0, color);
      light.addColorStop(1, "transparent");
      ctx.fillStyle = light;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    }
    glow(278, 22, "#82baff55", .045);
    glow(176, 5, "#a5e4ffcc");
    glow(21, 21, "#459eff88");
    glow(6, 6, "#bbecff");
    glow(3, 3, "#ffffff");
    ctx.restore();
  }

  function moveComet() {
    if (cometStart === undefined) return;
    const progress = ((elapsed - cometStart) % cometPeriod) / cometPeriod;
    // Follow the marked diagonal behind the lower edge of the heading.
    const x = mix(.95, .04, progress) * width;
    const slope = .055;
    const y = cometMidY + (width / 2 - x) * slope;
    const angle = -Math.atan(slope);
    comet.style.transform = `translate(${x}px, ${y}px) translate(-10%, -50%) rotate(${angle}rad)`;
    comet.style.opacity = smooth(Math.min(progress, 1 - progress) / .01);
  }

  // Each chapter owns a camera position. The opening horizon pulls back
  // into a globe, then crosses the frame between alternating text columns.
  function pose(index) {
    const cover = index === 0;
    const right = index % 2 === 1;
    if (cover) {
      const radius = width * .79;
      return { x: width / 2, y: height * .56 + radius, radius, angle: .54, tilt: -.51, sunZ: -.58 };
    }
    return {
      x: width * (right ? .83 : .17),
      y: height * (right ? .54 : .49),
      radius: Math.min(width * .34, height * .49) * (index % 3 === 0 ? .83 : 1),
      angle: .54 + index * .94,
      tilt: .42,
      sunZ: .14,
    };
  }

  function updateScroll() {
    const t = clamp(scrollY / stops[0]);
    const still = reducedMotion.matches;
    const fade = still ? 0 : smooth((t - .04) / .64);
    intro.style.opacity = 1 - fade;
    stage.style.transform = `translateY(${-26 * fade}%)`;
    jump.style.transform = `translateY(${-24 * fade}%)`;
    // Let the horizon rise below the title, never through the lettering.
    title.style.opacity = still ? 1 : smooth((t - .52) / .36);
    title.style.transform = still ? "" : `translateY(${-height * .8 * (1 - t)}px)`;
    intro.inert = t >= .68;
    syncCat();
    visible = t > .04;
    bar.hidden = t < .84;
    pause.hidden = !render || still;

    // Measure real document offsets rather than assuming every section fits 100vh.
    let index = 0;
    while (index + 1 < stops.length && scrollY >= stops[index + 1]) index++;
    const next = Math.min(index + 1, stops.length - 1);
    const progress = next === index ? 0 : clamp((scrollY - stops[index]) / (stops[next] - stops[index]));
    const active = progress < .5 ? index : next;
    links.forEach((link, i) => {
      if (i === active) link.setAttribute("aria-current", "step");
      else link.removeAttribute("aria-current");
    });
    const from = pose(index), to = pose(next);
    const pan = smooth((progress - .16) / .68);
    camera = {};
    for (const key of Object.keys(from)) camera[key] = mix(from[key], to[key], pan);
    camera.y += (1 - smooth(t)) * height * .55;
    camera.angle -= .55 * (1 - t);
    stars.style.transform = still ? "" : `translateY(${-3 * (index + progress + t)}px)`;
    const crossing = smooth((progress - .1) / .29) * smooth((.92 - progress) / .29);
    space.style.setProperty("--planet-opacity", still ? 1 : 1 - crossing * .73);
    // Cover of «Итоги года» after the cat. The next scroll mutes the bed.
    const onCover = t >= .68 && index === 0 && progress < .08;
    syncTheme(onCover && !document.hidden);
    if (onCover && !bar.hidden && render && !still) {
      cometStart ??= elapsed;
    } else {
      cometStart = undefined;
      comet.style.opacity = 0;
    }

    if (!render || still) {
      const fallback = still ? pose(0) : camera;
      poster.style.width = `${2 * fallback.radius}px`;
      poster.style.left = `${fallback.x}px`;
      poster.style.top = `${fallback.y}px`;
      space.classList.remove("live");
    }
  }

  function draw(now) {
    frame = null;
    const changed = dirty;
    if (dirty) {
      updateScroll();
      dirty = false;
    }
    if (!visible || !render || reducedMotion.matches || document.hidden) {
      lastTime = undefined;
      return;
    }
    // Cap idle rotation at 30 fps, but always respond to a scroll event.
    if (changed || !lastTime || now - lastTime >= 32) {
      if (!paused && lastTime) elapsed += Math.min(80, now - lastTime) / 1000;
      lastTime = now;
      moveComet();
      render(camera, elapsed, width, height);
      space.classList.add("live");
    }
    if (!paused) frame = requestAnimationFrame(draw);
  }

  function invalidate() {
    dirty = true;
    if (!frame) frame = requestAnimationFrame(draw);
  }

  async function loadEarth() {
    if (loading || reducedMotion.matches) return;
    loading = true;
    try {
      render = await createEarth(earth);
    } catch (error) {
      console.warn("Земля: используется статичный кадр.", error);
    }
    invalidate();
  }

  function measure() {
    width = space.clientWidth;
    height = space.clientHeight;
    stops = chapters.map(section => section.getBoundingClientRect().top + scrollY);
    // Measure relative to the copy so its scroll transform cancels out.
    const heading = title.querySelector("h2").getBoundingClientRect();
    cometMidY = title.offsetTop + heading.bottom - title.getBoundingClientRect().top - heading.height * .08;
    drawStars();
    invalidate();
  }

  function unlockTheme() {
    if (soundtrackReady) return;
    soundtrackReady = true;
    theme.play().catch(() => { soundtrackReady = false; });
  }

  function syncTheme(onCover) {
    theme.muted = !onCover;
    if (onCover && soundtrackReady) theme.play().catch(() => {});
  }

  jump.addEventListener("click", unlockTheme);
  window.addEventListener("wheel", unlockTheme, { once: true, passive: true });
  window.addEventListener("pointerdown", unlockTheme, { once: true });

  pause.addEventListener("click", () => {
    paused = !paused;
    pause.classList.toggle("paused", paused);
    pause.setAttribute("aria-label", paused ? "Включить вращение Земли" : "Остановить вращение Земли");
    invalidate();
  });
  earth.addEventListener("webglcontextlost", event => {
    event.preventDefault();
    render = null;
    loading = false;
    invalidate();
  });
  earth.addEventListener("webglcontextrestored", loadEarth);
  document.documentElement.classList.add("with-orbit");
  window.addEventListener("scroll", invalidate, { passive: true });
  window.addEventListener("resize", measure);
  document.addEventListener("visibilitychange", invalidate);
  reducedMotion.addEventListener("change", () => {
    paintComet();
    measure();
    loadEarth();
  });
  const observer = new ResizeObserver(measure);
  chapters.forEach(section => observer.observe(section));
  observer.observe(title);
  paintComet();
  measure();
  loadEarth();
})();
