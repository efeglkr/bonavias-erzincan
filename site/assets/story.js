const root = document.getElementById("root");
const observer = new MutationObserver(setup);

function setup() {
  const instagram = root.querySelector("header .insta");
  const butterfly = root.querySelector("#biz .wing");
  if (!instagram || !butterfly) return;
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

  const pair = document.createElement("span");
  pair.className = "story-flight story-flight--small";
  pair.setAttribute("aria-hidden", "true");
  const companion = document.createElement("img");
  companion.src = butterfly.src;
  companion.alt = "";
  companion.loading = "lazy";
  pair.append(companion);
  butterfly.before(pair);

  const large = document.createElement("span");
  large.className = "story-flight story-flight--large";
  large.setAttribute("aria-hidden", "true");
  butterfly.before(large);
  large.append(butterfly);
}

observer.observe(root, { childList: true, subtree: true });
setup();
