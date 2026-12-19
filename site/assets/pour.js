const reduced = matchMedia("(prefers-reduced-motion: reduce)");

function createPour(side) {
  const layer = document.createElement("div");
  layer.className = "pour " + side;
  layer.setAttribute("aria-hidden", "true");
  layer.innerHTML = `
    <svg viewBox="0 0 320 420" preserveAspectRatio="none" width="100%" height="100%">
      <defs>
        <linearGradient id="jam-${side}" x2="0" y2="1">
          <stop stop-color="#ff637c"/>
          <stop offset=".23" stop-color="#f8194a"/>
          <stop offset=".75" stop-color="#c30534"/>
          <stop offset="1" stop-color="#ec1440"/>
        </linearGradient>
      </defs>
      <path fill="url(#jam-${side})" stroke="#ad002b" stroke-width="3" paint-order="stroke"/>
      <path fill="none" stroke="#ffd1c8" stroke-linecap="round" stroke-width="5"/>
      <g fill="#dd0637">
        <ellipse rx="6" ry="9"/>
        <ellipse rx="4" ry="6"/>
      </g>
    </svg>`;
  menu.prepend(layer);
  const [jam, shine] = layer.querySelectorAll("path");
  const [large, small] = layer.querySelectorAll("ellipse");

  return (progress, reach) => {
    const outer = 129 + reach * progress;
    const middle = 51 + 155 * progress;
    const inner = 39 + 56 * progress;
    jam.setAttribute("d", `M-3 -3 H322 Q278 3 244 21
      C202 44 181 6 181 ${inner - 18}
      C184 ${inner + 9} 157 ${inner + 4} 160 ${inner - 16}
      C168 18 106 26 106 ${middle - 24}
      C112 ${middle + 6} 76 ${middle + 10} 81 ${middle - 22}
      C90 46 39 49 37 84
      C33 110 32 ${outer - 38} 41 ${outer - 26}
      C47 ${outer - 13} 46 ${outer} 29 ${outer}
      C10 ${outer} 14 ${outer - 16} 18 ${outer - 26}
      C24 ${outer - 42} 23 110 11 90 Q5 82 -3 86 Z`);
    shine.setAttribute("d", `M33 ${outer - 27} q9 14 -1 19
      M98 ${middle - 25} q2 12 -5 15
      M173 ${inner - 17} l-2 7 M201 21 Q219 26 236 17`);
    large.setAttribute("transform", `translate(29 ${outer + 14})`);
    small.setAttribute("transform", `translate(94 ${middle + 12})`);
  };
}

function mount(menu) {
  const left = createPour("left");
  const right = createPour("right");
  const frame = menu.querySelector(".pour svg");
  let pending = false;

  function draw() {
    pending = false;
    const { top, height } = menu.getBoundingClientRect();
    // Extend the outer stream down the margins while keeping the short drips above the tabs.
    const length = Math.min(height * 0.94, innerHeight * 1.45);
    const reach = Math.max(0, length * 420 / frame.clientHeight - 165);
    const distance = innerHeight * 0.72 - top;
    const progress = reduced.matches ? 0.28 :
      Math.max(0, Math.min(1, distance / (innerHeight * 0.45 + length * 0.66)));
    left(progress, reach);
    right(progress ** 1.25, reach);
  }

  function schedule() {
    if (!pending) {
      pending = true;
      requestAnimationFrame(draw);
    }
  }

  new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {
      window.addEventListener("scroll", schedule, { passive: true });
      schedule();
    } else {
      window.removeEventListener("scroll", schedule);
    }
  }).observe(menu);
  new ResizeObserver(schedule).observe(menu);
  window.addEventListener("resize", schedule);
  reduced.addEventListener("change", schedule);
  draw();
}

// React may commit its initial render after this module runs.
const observer = new MutationObserver(start);
function start() {
  const menu = document.querySelector("#menu");
  if (menu) {
    observer.disconnect();
    mount(menu);
  }
}
observer.observe(document.getElementById("root"), { childList: true, subtree: true });
start();
