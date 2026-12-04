const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const nav = document.querySelector(".site-nav");
const menu = document.querySelector(".menu-toggle");
function closeMenu() {
  nav.classList.remove("is-open");
  menu.setAttribute("aria-expanded", "false");
  menu.setAttribute("aria-label", "メニューを開く");
}
menu.addEventListener("click", () => {
  const open = nav.classList.toggle("is-open");
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "メニューを閉じる" : "メニューを開く");
});
nav.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
document.addEventListener("keydown", event => { if (event.key === "Escape") closeMenu(); });

const dialog = document.getElementById("zoom");
const zoomed = dialog.querySelector("img");
document.querySelectorAll(".gallery img").forEach(img => {
  img.tabIndex = 0;
  img.setAttribute("role", "button");
  img.setAttribute("aria-label", img.alt + "を拡大");
  const open = () => {
    zoomed.src = img.src;
    zoomed.alt = img.alt;
    dialog.showModal();
  };
  img.addEventListener("click", open);
  img.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") { event.preventDefault(); open(); }
  });
});
dialog.querySelector("button").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });


// Wireframe controller drawn from original 3D outlines, with no external library.
const canvas = document.getElementById("wireframe");
const ctx = canvas.getContext("2d");
let width = 0, height = 0, visible = true, pointerX = 0, pointerY = 0;
let smoothX = 0, smoothY = 0;
function resize() {
  const box = canvas.getBoundingClientRect();
  width = box.width; height = box.height;
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = width * dpr; canvas.height = height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
new ResizeObserver(resize).observe(canvas);
new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(canvas);
canvas.addEventListener("pointermove", event => {
  const box = canvas.getBoundingClientRect();
  pointerX = (event.clientX - box.left) / width - .5;
  pointerY = (event.clientY - box.top) / height - .5;
});
canvas.addEventListener("pointerleave", () => { pointerX = pointerY = 0; });

const controllerLines = [];
function outline(points, opacity = .7, weight = .95, closed = true) {
  controllerLines.push({ points: closed ? [...points, points[0]] : points, opacity, weight });
}
function circle(x, y, radius, z, opacity = .7) {
  outline(Array.from({length:40}, (_, i) => {
    const angle = i / 40 * Math.PI * 2;
    return [x + Math.cos(angle) * radius, y + Math.sin(angle) * radius, z];
  }), opacity);
}
// Sample a rounded silhouette: shoulder bar, tapered grips, and central arch.
const contour = [];
function curve(a, b, c, d) {
  for (let step = 0; step < 10; step++) {
    const t = step / 10, u = 1 - t;
    contour.push([
      u*u*u*a[0] + 3*u*u*t*b[0] + 3*u*t*t*c[0] + t*t*t*d[0],
      u*u*u*a[1] + 3*u*u*t*b[1] + 3*u*t*t*c[1] + t*t*t*d[1]
    ]);
  }
}
curve([-1.1,-.53],[-.85,-.72],[.85,-.72],[1.1,-.53]);
curve([1.1,-.53],[1.35,-.35],[1.57,.54],[1.39,.84]);
curve([1.39,.84],[1.19,1.12],[.93,.55],[.72,.35]);
curve([.72,.35],[.42,.23],[-.42,.23],[-.72,.35]);
curve([-.72,.35],[-.93,.55],[-1.19,1.12],[-1.39,.84]);
curve([-1.39,.84],[-1.57,.54],[-1.35,-.35],[-1.1,-.53]);
const frontZ = -.23;
outline(contour.map(([x,y]) => [x,y,frontZ]), .85, 1.2);
outline(contour.map(([x,y]) => [x*.97,y*.97,.23]), .38);
outline(contour.map(([x,y]) => [x*1.005,y*1.005,.04]), .25, .65);
contour.forEach(([x,y], index) => {
  if (index % 5 === 0) outline([[x,y,frontZ],[x*.97,y*.97,.23]], .26, .65, false);
});
// Shoulder buttons.
for (const side of [-1,1]) {
  outline([[side*.63,-.6,-.24],[side*.7,-.74,-.05],
    [side*1.04,-.67,-.05],[side*1.12,-.5,-.24]], .58);
}
// Central touch surface and two small menu buttons.
outline([[-.37,-.48,-.25],[.37,-.48,-.25],[.32,-.05,-.25],[-.32,-.05,-.25]], .55);
for (const side of [-1,1]) {
  outline([[side*.46,-.36,-.25],[side*.54,-.36,-.25],
    [side*.54,-.24,-.25],[side*.46,-.24,-.25]], .6);
}
// Raised analog sticks, with concentric rims and visible stems.
for (const x of [-.48,.48]) {
  circle(x,.2,.22,-.25,.48);
  circle(x,.2,.165,-.36,.8);
  circle(x,.2,.12,-.37,.35);
  for (const angle of [0,Math.PI/2,Math.PI,Math.PI*1.5]) {
    outline([[x+Math.cos(angle)*.22,.2+Math.sin(angle)*.22,-.25],
      [x+Math.cos(angle)*.165,.2+Math.sin(angle)*.165,-.36]], .32,.7,false);
  }
}
// Directional pad on the left.
const cross = [[-.07,-.2],[.07,-.2],[.07,-.07],[.2,-.07],[.2,.07],
  [.07,.07],[.07,.2],[-.07,.2],[-.07,.07],[-.2,.07],[-.2,-.07],[-.07,-.07]];
outline(cross.map(([x,y])=>[x-.88,y-.21,-.29]), .8);
circle(-.88,-.21,.045,-.3,.3);
// Four face buttons on the right.
for (const [x,y] of [[.88,-.42],[1.08,-.22],[.88,-.02],[.68,-.22]]) {
  circle(x,y,.075,-.26,.4);
  circle(x,y,.067,-.32,.8);
}
circle(0,.14,.045,-.26,.65);
// Grip seams.
for (const side of [-1,1]) {
  outline([[side*1.18,-.1,-.24],[side*1.04,.25,-.24],
    [side*1.26,.76,-.24]], .28,.7,false);
}

function draw(time) {
  if (visible && width && height) {
    ctx.clearRect(0, 0, width, height);
    smoothX += (pointerX - smoothX) * .045;
    smoothY += (pointerY - smoothY) * .045;
    // Gentle rotation keeps the controls recognizable throughout the motion.
    const angle = reducedMotion.matches ? -.3 : -.3 + Math.sin(time*.00035)*.48 + smoothX*.65;
    const tilt = reducedMotion.matches ? -.28 : -.28 + Math.sin(time*.00024)*.1 - smoothY*.4;
    const roll = -.08;
    const scale = Math.min(width*.255,height*.42);
    const float = reducedMotion.matches ? 0 : Math.sin(time*.0008)*5;
    function project([x,y,z]) {
      const a = x*Math.cos(angle)+z*Math.sin(angle);
      const b = -x*Math.sin(angle)+z*Math.cos(angle);
      const c = y*Math.cos(tilt)-b*Math.sin(tilt);
      const depth = y*Math.sin(tilt)+b*Math.cos(tilt);
      const perspective = 6/(6+depth);
      return [width/2+(a*Math.cos(roll)-c*Math.sin(roll))*scale*perspective,
        height/2+(a*Math.sin(roll)+c*Math.cos(roll)-.05)*scale*perspective+float];
    }
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    for (const line of controllerLines) {
      ctx.strokeStyle = "rgba(42,53,39," + line.opacity + ")";
      ctx.lineWidth = line.weight;
      ctx.beginPath();
      line.points.forEach((point,index) => {
        const [x,y] = project(point);
        if (index === 0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
      });
      ctx.stroke();
    }
  }
  requestAnimationFrame(draw);
}
resize();
requestAnimationFrame(draw);
// A file:// document cannot send the HTTP referrer YouTube requires.
// Show a direct video preview there; HTTP(S) pages keep the embedded players.
if (location.protocol === "file:") {
  document.querySelectorAll('.project iframe').forEach(player => {
    const id = new URL(player.src).pathname.split("/").pop();
    const preview = document.createElement("a");
    preview.className = "video-preview";
    preview.href = "https://www.youtube.com/watch?v=" + id;
    preview.target = "_blank";
    preview.rel = "noopener";
    preview.setAttribute("aria-label", player.title + "をYouTubeで見る");
    const thumbnail = document.createElement("img");
    thumbnail.src = "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg";
    thumbnail.alt = player.title;
    thumbnail.loading = "lazy";
    const label = document.createElement("span");
    label.textContent = "▶ YouTubeで再生";
    preview.append(thumbnail, label);
    player.replaceWith(preview);
  });
}

// Reveal and reset content as it enters and leaves the viewport.
(() => {
  if (reducedMotion.matches || !("IntersectionObserver" in window)) return;

  const selector = [
    ".hero-topline", ".hero h1", ".hero-description", ".hero-object", ".hero-bottom",
    ".about > img", ".about .section-label", ".about h2", ".about > div > p", ".facts li",
    "section:not(#about) > .wrap > .section-label",
    "section:not(#about) > .wrap > h2", "section:not(#about) > .wrap > .lead",
    ".skill-group h3", ".skill-list li", ".gallery img", ".site-footer .section-label",
    ".site-footer h2", ".site-footer .lead", ".site-footer .mail",
    '.site-footer a[href*="github"]', ".footer-bottom"
  ].join(", ");
  const targets = [...document.querySelectorAll(selector)];
  let observer;

  function reveal(element, delay = 0) {
    element.style.setProperty("--reveal-delay", delay + "ms");
    element.classList.remove("reveal-pending");

  }

  try {
    observer = new IntersectionObserver(entries => {
      // Reset outside the viewport so the entrance can play again in either direction.
      entries.filter(entry => !entry.isIntersecting).forEach(entry => {
        if (entry.target.contains(document.activeElement)) return;
        entry.target.style.setProperty("--reveal-delay", "0ms");
        entry.target.classList.add("reveal-pending");
      });
      // Sort by visible position so masonry images appear in a natural sequence.
      entries.filter(entry => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top ||
          a.boundingClientRect.left - b.boundingClientRect.left)
        .forEach((entry, index) => reveal(entry.target, Math.min(index * 65, 260)));
    }, { threshold: 0, rootMargin: "0px 0px -24px 0px" });

    targets.forEach(element => {
      element.classList.add("scroll-reveal", "reveal-pending");
      observer.observe(element);
    });
  } catch {
    observer?.disconnect();
    targets.forEach(element => element.classList.remove("scroll-reveal", "reveal-pending"));
    return;
  }

  // Keyboard navigation should never focus an invisible control.
  document.addEventListener("focusin", event => {
    const pending = event.target.closest(".reveal-pending");
    if (pending) reveal(pending);
  });
  reducedMotion.addEventListener("change", event => {
    if (event.matches) {
      observer.disconnect();
      targets.forEach(element => element.classList.remove("reveal-pending"));
    }
  });
})();







// Picture-card carousel: select a project, then open its video and case details.
(() => {
  const deck = document.querySelector(".game-deck");
  if (!deck) return;
  const cards = [...deck.querySelectorAll(".game-card")];
  const selectors = [...document.querySelectorAll("[data-select-game]")];
  const detail = document.getElementById("game-detail");
  const panels = [...detail.querySelectorAll("[data-detail-game]")];
  const status = document.querySelector(".game-deck-status");
  const titles = cards.map(card => card.querySelector(".game-card-title").textContent);
  const slots = ["active", "next", "back", "previous"];
  let selected = 0;
  let gesture = null;
  let ignoreClickUntil = 0;

  function select(index) {
    selected = (index + cards.length) % cards.length;
    cards.forEach((card, i) => {
      card.dataset.slot = slots[(i - selected + cards.length) % cards.length];
      card.setAttribute("aria-label", titles[i] + (i === selected ? "：動画と制作内容を見る" : "：選択する"));
    });
    selectors.forEach((button, i) => button.setAttribute("aria-pressed", String(i === selected)));
    status.textContent = String(selected + 1).padStart(2, "0") + " / 04 — " + titles[selected];
  }

  function openDetail() {
    panels.forEach((panel, i) => { panel.hidden = i !== selected; });
    detail.setAttribute("aria-label", titles[selected] + "：動画と制作内容");
    detail.showModal();
    detail.scrollTop = 0;
  }

  cards.forEach((card, i) => card.addEventListener("click", () => {
    if (performance.now() < ignoreClickUntil) return;
    if (selected === i) openDetail();
    else select(i);
  }));
  selectors.forEach((button, i) => button.addEventListener("click", () => select(i)));
  document.getElementById("games").addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const index = { ArrowLeft: selected - 1, ArrowRight: selected + 1, Home: 0, End: cards.length - 1 }[event.key];
    if (index === undefined) return;
    event.preventDefault();
    select(index);
    selectors[selected].focus({ preventScroll: true });
  });

  deck.addEventListener("pointerdown", event => {
    if (event.button !== 0) return;
    gesture = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
  });
  deck.addEventListener("pointermove", event => {
    if (!gesture || gesture.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    if (!gesture.moved && Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) {
      gesture = null;
      return;
    }
    if (Math.abs(dx) > 10) {
      gesture.moved = true;
      if (!deck.hasPointerCapture(event.pointerId)) deck.setPointerCapture(event.pointerId);
      event.preventDefault();
    }
  });
  function release(event) {
    if (!gesture || gesture.id !== event.pointerId) return;
    const dx = event.clientX - gesture.x;
    const moved = gesture.moved;
    gesture = null;
    if (deck.hasPointerCapture(event.pointerId)) deck.releasePointerCapture(event.pointerId);
    if (moved) {
      ignoreClickUntil = performance.now() + 400;
      if (event.type === "pointerup" && Math.abs(dx) > 35) select(selected + (dx < 0 ? 1 : -1));
    }
  }
  window.addEventListener("pointerup", release);
  deck.addEventListener("pointercancel", release);
  deck.addEventListener("lostpointercapture", release);
  deck.addEventListener("dragstart", event => event.preventDefault());
  detail.querySelector(".game-detail-close").addEventListener("click", () => detail.close());
  detail.addEventListener("click", event => {
    if (event.target !== detail) return;
    const bounds = detail.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) detail.close();
  });
  detail.addEventListener("close", () => {
    // Unload playback when closing, while retaining the user's original URLs.
    panels.forEach(panel => panel.querySelectorAll("iframe").forEach(player => {
      player.src = player.src;
    }));
  });
  select(0);
})();

// Size the UI overview from its actual heading height, including wrapped text.
(() => {
  const section = document.getElementById("ui");
  const gallery = section?.querySelector(".gallery");
  if (!gallery) return;
  let scheduled = false;
  function fitOverview() {
    scheduled = false;
    const topSpace = gallery.getBoundingClientRect().top - section.getBoundingClientRect().top;
    const bottomSpace = parseFloat(getComputedStyle(section).paddingBottom);
    const gap = parseFloat(getComputedStyle(gallery).rowGap) || 0;
    const available = document.documentElement.clientHeight - topSpace - bottomSpace - gap - 16;
    // Keep small previews usable and allow natural section growth at high text zoom.
    const cap = matchMedia("(max-width: 640px)").matches ? 210 : 280;
    const height = Math.max(84, Math.min(cap, Math.floor(available / 2)));
    if (gallery.style.getPropertyValue("--ui-preview-height") !== height + "px") {
      gallery.style.setProperty("--ui-preview-height", height + "px");
    }
  }
  function scheduleFit() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(fitOverview);
  }
  window.addEventListener("resize", scheduleFit, { passive: true });
  new ResizeObserver(scheduleFit).observe(section.querySelector(".wrap"));
  document.fonts?.ready.then(scheduleFit);
  scheduleFit();
})();

// Keep the entire card collection and its picker inside the available section.
(() => {
  const section = document.getElementById("games");
  const deck = section?.querySelector(".game-deck");
  if (!deck) return;
  const cards = [...deck.querySelectorAll(".game-card")];
  const showcase = section.querySelector(".game-showcase");
  const footer = section.querySelector(".game-deck-footer");
  const intro = section.querySelector(".wrap");
  let pending = false;
  function fit() {
    pending = false;
    const viewport = document.documentElement.clientHeight;
    const sectionStyle = getComputedStyle(section);
    const showcaseStyle = getComputedStyle(showcase);
    const reserved = parseFloat(sectionStyle.paddingTop) + parseFloat(sectionStyle.paddingBottom) +
      intro.offsetHeight + parseFloat(showcaseStyle.paddingTop) +
      parseFloat(showcaseStyle.paddingBottom) + footer.offsetHeight;
    let imageHeight = Math.min(300, viewport * .32, cards[0].offsetWidth * .5625);
    section.style.setProperty("--game-image-height", Math.round(imageHeight) + "px");
    let cardHeight = Math.max(...cards.map(card => card.offsetHeight));
    const top = parseFloat(getComputedStyle(cards[0]).top);
    const overflow = reserved + cardHeight + top + 12 - viewport;
    if (overflow > 0) {
      imageHeight = Math.max(110, imageHeight - overflow);
      section.style.setProperty("--game-image-height", Math.round(imageHeight) + "px");
      cardHeight = Math.max(...cards.map(card => card.offsetHeight));
    }
    section.style.setProperty("--game-deck-height", Math.ceil(cardHeight + top + 12) + "px");
  }
  function schedule() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(fit);
  }
  window.addEventListener("resize", schedule, { passive: true });
  new ResizeObserver(schedule).observe(intro);
  new ResizeObserver(schedule).observe(footer);
  document.fonts?.ready.then(schedule);
  cards.forEach(card => {
    card.querySelector("img").addEventListener("load", schedule, { once: true });
    new MutationObserver(schedule).observe(card, { attributes: true, attributeFilter: ["data-slot"] });
  });
  schedule();
})();
