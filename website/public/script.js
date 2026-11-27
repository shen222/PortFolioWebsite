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
    ".project > div", ".skill-group h3", ".skill-list li", ".gallery img", ".site-footer .section-label",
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






// Pin the desktop game section and scrub horizontally using native vertical scroll.
(() => {
  const section = document.getElementById("games");
  const track = document.getElementById("games-track");
  if (!track) return;
  const frame = section.querySelector(".wrap");
  const slides = [...track.querySelectorAll(".project")];
  const previous = document.querySelector(".games-prev");
  const next = document.querySelector(".games-next");
  const status = document.querySelector(".games-status");
  const desktop = matchMedia("(min-width: 1000px) and (pointer: fine)");
  let pinned = false;
  let current = 0;
  let start = 0;
  let distance = 1;
  let target = 0;
  let animation = null;
  let lastTime = 0;
  let measuring = false;

  const position = index => slides[index].offsetLeft - slides[0].offsetLeft;

  function updateStatus() {
    current = slides.reduce((best, slide, index) =>
      Math.abs(position(index) - track.scrollLeft) <
      Math.abs(position(best) - track.scrollLeft) ? index : best, 0);
    previous.disabled = current === 0;
    next.disabled = current === slides.length - 1;
    const text = String(current + 1).padStart(2, "0") + " / " +
      String(slides.length).padStart(2, "0") + " — " +
      slides[current].querySelector("h3").textContent;
    if (status.textContent !== text) status.textContent = text;
  }

  function animate(now) {
    const elapsed = lastTime ? Math.min(64, now - lastTime) : 16;
    lastTime = now;
    // Immediate response, followed by a soft, frame-rate-independent settle.
    const remaining = target - track.scrollLeft;
    track.scrollLeft += remaining * (1 - Math.exp(-elapsed / 110));
    updateStatus();
    if (Math.abs(remaining) > .75) animation = requestAnimationFrame(animate);
    else {
      track.scrollLeft = target;
      animation = null;
      lastTime = 0;
    }
  }

  function sync() {
    if (!pinned || drag?.moved) return;
    const progress = Math.max(0, Math.min(1, (scrollY - start) / distance));
    target = progress * position(slides.length - 1);
    if (animation === null) animation = requestAnimationFrame(animate);
  }

  function measure() {
    if (measuring) return;
    measuring = true;
    if (animation !== null) cancelAnimationFrame(animation);
    animation = null;
    lastTime = 0;
    section.classList.remove("games--pinned");
    section.style.removeProperty("min-height");
    pinned = desktop.matches && !reducedMotion.matches;
    if (pinned) {
      section.classList.add("games--pinned");
      // Use rectangles instead: offset parents can differ for headings and frames.
      const headingY = frame.querySelector("h2").getBoundingClientRect().top -
        frame.getBoundingClientRect().top;
      const pinTop = 20 - headingY;
      section.style.setProperty("--games-pin-top", pinTop + "px");
      // Never pin a frame whose lower content would become unreadable.
      if (frame.offsetHeight + pinTop > innerHeight - 8) {
        pinned = false;
        section.classList.remove("games--pinned");
      } else {
        const padding = parseFloat(getComputedStyle(section).paddingTop);
        distance = Math.max(720, innerHeight * .9) * (slides.length - 1);
        start = section.getBoundingClientRect().top + scrollY + padding - pinTop;
        section.style.minHeight = (padding + frame.offsetHeight + distance) + "px";
      }
    }
    measuring = false;
    if (pinned) {
      target = Math.max(0, Math.min(1, (scrollY - start) / distance)) * position(slides.length - 1);
      track.scrollLeft = target;
    }
    updateStatus();
  }

  function goTo(index) {
    index = Math.max(0, Math.min(index, slides.length - 1));
    if (pinned) {
      window.scrollTo({ top: start + distance * index / (slides.length - 1), behavior: "smooth" });
    } else {
      track.scrollTo({ left: position(index), behavior: reducedMotion.matches ? "instant" : "smooth" });
    }
  }

  previous.addEventListener("click", () => goTo(current - 1));
  next.addEventListener("click", () => goTo(current + 1));
  track.addEventListener("keydown", event => {
    if (event.target !== track || event.altKey || event.ctrlKey || event.metaKey) return;
    const destinations = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: slides.length - 1 };
    if (event.key in destinations) {
      event.preventDefault();
      goTo(destinations[event.key]);
    }
  });
  // Left-button dragging keeps links and controls usable until the pointer actually moves.
  let drag = null;
  let suppressClickUntil = 0;

  function finishDrag(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const released = drag;
    const id = released.id;
    if (released.moved) suppressClickUntil = performance.now() + 400;
    drag = null;
    if (track.hasPointerCapture(id)) track.releasePointerCapture(id);
    track.classList.remove("is-dragging");
    if (released.moved && event.type !== "pointercancel") {
      const velocity = performance.now() - released.time < 100 ? released.velocity : 0;
      const projected = track.scrollLeft + velocity * 180;
      let index = slides.reduce((best, slide, candidate) =>
        Math.abs(position(candidate) - projected) <
        Math.abs(position(best) - projected) ? candidate : best, 0);
      const displacement = track.scrollLeft - released.left;
      const deliberateSwipe = Math.abs(displacement) > Math.min(100, track.clientWidth * .1);
      if (index === released.index && (deliberateSwipe || Math.abs(velocity) > .45)) {
        index += Math.sign(deliberateSwipe ? displacement : velocity);
      }
      goTo(index);
    }
  }

  track.addEventListener("pointerdown", event => {
    if (event.button !== 0 || event.pointerType !== "mouse" ||
        event.target.closest("a, button, input, textarea, select, iframe")) return;
    drag = {
      id: event.pointerId, x: event.clientX, left: track.scrollLeft,
      index: current, moved: false, velocity: 0,
      lastX: event.clientX, time: performance.now()
    };
  });
  track.addEventListener("pointermove", event => {
    if (!drag || event.pointerId !== drag.id) return;
    if (!(event.buttons & 1)) {
      finishDrag(event);
      return;
    }
    const movement = event.clientX - drag.x;
    if (!drag.moved && Math.abs(movement) < 5) return;
    if (!drag.moved) {
      drag.moved = true;
      track.setPointerCapture(event.pointerId);
      window.getSelection()?.removeAllRanges();
    }
    event.preventDefault();
    track.classList.add("is-dragging");
    if (animation !== null) cancelAnimationFrame(animation);
    animation = null;
    lastTime = 0;
    const now = performance.now();
    const elapsed = Math.max(8, now - drag.time);
    const speed = (drag.lastX - event.clientX) * 1.65 / elapsed;
    drag.velocity = elapsed > 100 ? speed : drag.velocity * .35 + speed * .65;
    drag.lastX = event.clientX;
    drag.time = now;
    target = Math.max(0, Math.min(position(slides.length - 1), drag.left - movement * 1.65));
    track.scrollLeft = target;
    if (pinned) {
      window.scrollTo({
        top: start + distance * target / position(slides.length - 1),
        behavior: "instant"
      });
    }
    updateStatus();
  });
  window.addEventListener("pointerup", finishDrag);
  track.addEventListener("pointercancel", finishDrag);
  track.addEventListener("lostpointercapture", finishDrag);
  track.addEventListener("click", event => {
    if (performance.now() < suppressClickUntil) {
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);
  track.addEventListener("dragstart", event => {
    if (drag) event.preventDefault();
  });

  track.addEventListener("scroll", updateStatus, { passive: true });
  window.addEventListener("scroll", sync, { passive: true });
  window.addEventListener("resize", measure);
  window.addEventListener("load", measure);
  desktop.addEventListener("change", measure);
  reducedMotion.addEventListener("change", measure);
  // Image and font loading can change the pin position after initial layout.
  new ResizeObserver(measure).observe(frame);
  document.querySelectorAll("main img").forEach(image => image.addEventListener("load", measure, { once: true }));
  document.fonts?.ready.then(measure);
  document.querySelector(".games-controls").hidden = false;
  measure();
})();

