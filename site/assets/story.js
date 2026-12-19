const root = document.getElementById("root");
const observer = new MutationObserver(setup);

function setup() {
  const instagram = root.querySelector("header .insta");
  const story = root.querySelector("#biz");
  if (!instagram || !story) return;
  observer.disconnect();

  const socials = document.createElement("div");
  socials.className = "social-links";
  instagram.before(socials);
  instagram.append(Object.assign(document.createElement("span"), { textContent: "Instagram" }));

  const whatsapp = document.createElement("a");
  whatsapp.href = "https://wa.me/905334037024";
  whatsapp.target = "_blank";
  whatsapp.rel = "noopener noreferrer";
  whatsapp.setAttribute("aria-label", "WhatsApp");
  whatsapp.innerHTML = `
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"
         stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M4 16.6 3 21l4.5-1.2a9 9 0 1 0-3.5-3.2Z"/>
      <path d="M9 7.5c-1.8.5-1.3 3 .4 5 1.7 2 4.3 3.4 5.9 2.5.7-.4 1.2-1.4.6-1.7l-2-1-1.1 1c-1.4-.6-2.5-1.8-3.2-3.3l.8-1-1-1.5Z"/>
    </svg><span>WhatsApp</span>`;
  socials.append(instagram, whatsapp);

  mountPetals(story);
}

observer.observe(root, { childList: true, subtree: true });
setup();

async function mountPetals(story) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Keep the illustrated textures small enough for repeated draws on mobile.
  const files = ["rose-BvTBTY2D.webp", "petal-pyFujtU4.webp"];
  const textures = await Promise.all(files.map(async file => {
    const image = new Image();
    image.src = new URL(file, import.meta.url);
    await image.decode();
    const sprite = document.createElement("canvas");
    sprite.width = 84;
    sprite.height = Math.round(84 * image.height / image.width);
    sprite.getContext("2d").drawImage(image, 0, 0, sprite.width, sprite.height);
    return sprite;
  })).catch(() => null);
  if (!textures) return;

  canvas.className = "petal-field";
  canvas.setAttribute("aria-hidden", "true");
  story.prepend(canvas);
  story.classList.add("petals-ready");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let width, height, petals;
  let time = 0, previous = 0, frame = 0, visible = false;

  function resize() {
    width = story.clientWidth;
    height = story.clientHeight;
    const density = Math.min(2, devicePixelRatio);
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    ctx.setTransform(density, 0, 0, density, 0, 0);
    const count = Math.round(Math.min(320, Math.max(115, width * height / 4600)));
    petals = Array.from({ length: count }, () => {
      const depth = Math.random();
      return {
        x: Math.random() * width, y: Math.random() * height,
        vx: 0, vy: 15 + depth * 22, depth,
        size: (5 + depth ** 2 * 20) * Math.min(1.25, Math.max(.68, width / 1300)),
        phase: Math.random() * Math.PI * 2, spin: .5 + Math.random() * .9,
        angle: Math.random() * 6.28, texture: textures[Math.random() < .5 ? 0 : 1]
      };
    }).sort((a, b) => a.depth - b.depth);
    paint(0);
  }

  function paint(dt) {
    time += dt;
    ctx.clearRect(0, 0, width, height);
    for (const p of petals) {
      const turn = p.phase + time * p.spin;
      const face = Math.cos(turn);
      const wind = 9 * Math.sin(time * .24 + p.y / 190) + 15 * Math.sin(turn * 1.3);
      // Gravity accelerates each petal. The broad face catches more air than the edge.
      const gravity = 10 + 21 * p.depth;
      const drag = .012 + .011 * Math.abs(face);
      p.vy += (gravity - drag * p.vy * Math.abs(p.vy)) * dt;
      p.vx += (wind - p.vx) * dt * 1.2;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.y > height + p.size) {
        p.y = -p.size;
        p.x = Math.random() * width;
        p.vy = 6;
      }
      if (p.x < -p.size) p.x = width + p.size;
      if (p.x > width + p.size) p.x = -p.size;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle + .65 * Math.sin(turn) + .1 * time * p.spin);
      ctx.scale(face < 0 ? -1 : 1, .25 + .75 * Math.abs(face));
      ctx.globalAlpha = .3 + .64 * p.depth;
      ctx.drawImage(p.texture, -p.size / 2, -p.size * .4, p.size, p.size * .8);
      ctx.restore();
    }
  }

  function tick(now) {
    if (now - previous >= 1000 / 30) {
      paint(previous ? Math.min(.08, (now - previous) / 1000) : 0);
      previous = now;
    }
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    previous = 0;
    if (visible && !document.hidden && !motion.matches) frame = requestAnimationFrame(tick);
  }

  resize();
  new ResizeObserver(resize).observe(story);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(story);
  document.addEventListener("visibilitychange", sync);
  motion.addEventListener("change", sync);
}
