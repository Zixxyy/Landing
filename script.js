// lightbox

const lightbox = document.getElementById("lightbox");
const frame = lightbox.querySelector(".lightbox-frame");
const closeBtn = lightbox.querySelector(".lightbox-close");

let closeTimer;
let lightboxOpen = false;

// video optimisation

const videos = document.querySelectorAll(".shot video");
const visibleVideos = new Set();

function updateVideos() {
  videos.forEach((video) => {
    const shouldPlay =
      visibleVideos.has(video) &&
      !document.hidden &&
      !lightboxOpen;

    if (shouldPlay) {
      if (video.paused) {
        video.play().catch(() => {});
      }
    } else {
      video.pause();
    }
  });
}

// play only visible videos

const videoObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        visibleVideos.add(entry.target);
      } else {
        visibleVideos.delete(entry.target);
      }
    });

    updateVideos();
  },
  {
    threshold: 0.15
  }
);

videos.forEach((video) => {
  video.muted = true;
  videoObserver.observe(video);
});

// pause videos when switching tabs

document.addEventListener("visibilitychange", () => {
  updateVideos();

  const video = frame.querySelector("video");

  if (video && document.hidden) {
    video.pause();
  }
});

// image zoom and drag

const zoomTools = lightbox.querySelector(".zoom-tools");
const zoomLabel = zoomTools.querySelector('[data-zoom="0"]');
let scale = 1;
let x = 0;
let y = 0;
let drag = null;

function clamp(value, limit) {
  return Math.max(-limit, Math.min(limit, value));
}

function renderZoom() {
  const img = frame.querySelector("img");
  if (!img) return;

  x = clamp(x, img.clientWidth * (scale - 1) / 2);
  y = clamp(y, img.clientHeight * (scale - 1) / 2);
  img.style.transform = "translate(" + x + "px, " + y + "px) scale(" + scale + ")";
  img.classList.toggle("enlarged", scale > 1);
  zoomLabel.textContent = Math.round(scale * 100) + "%";
}

function changeZoom(step, cx = 0, cy = 0) {
  const next = step ? Math.max(1, Math.min(5, scale + step * 0.5)) : 1;
  x = cx + (x - cx) * next / scale;
  y = cy + (y - cy) * next / scale;
  scale = next;
  renderZoom();
}

zoomTools.addEventListener("click", (e) => {
  if (e.target.matches("button")) changeZoom(Number(e.target.dataset.zoom));
});

frame.addEventListener("wheel", (e) => {
  if (zoomTools.hidden || e.ctrlKey) return;
  e.preventDefault();
  const rect = frame.getBoundingClientRect();
  changeZoom(-Math.sign(e.deltaY), e.clientX - rect.left - rect.width / 2,
    e.clientY - rect.top - rect.height / 2);
}, { passive: false });

frame.addEventListener("pointerdown", (e) => {
  if (zoomTools.hidden || scale === 1 || !e.isPrimary || e.button !== 0) return;
  frame.setPointerCapture(e.pointerId);
  drag = { id: e.pointerId, left: e.clientX - x, top: e.clientY - y };
});

frame.addEventListener("pointermove", (e) => {
  if (drag?.id !== e.pointerId) return;
  x = e.clientX - drag.left;
  y = e.clientY - drag.top;
  renderZoom();
});

frame.addEventListener("lostpointercapture", () => { drag = null; });
window.addEventListener("resize", renderZoom);

// open image or video

function openLightbox(media) {
  clearTimeout(closeTimer);

  lightboxOpen = true;
  updateVideos();

  frame.replaceChildren();

  const clone = media.cloneNode(true);
  zoomTools.hidden = clone.tagName !== "IMG";

  if (clone.tagName === "VIDEO") {
    clone.controls = true;
    clone.autoplay = true;
    clone.preload = "auto";
    clone.muted = false;
  } else {
    clone.draggable = false;
    clone.loading = "eager";
  }

  frame.appendChild(clone);

  lightbox.hidden = false;
  changeZoom(0);

  requestAnimationFrame(() => {
    if (lightboxOpen) {
      lightbox.classList.add("active");
    }
  });

  document.body.style.overflow = "hidden";

  if (clone.tagName === "VIDEO") {
    clone.play().catch(() => {});
  }
}

// close lightbox

function closeLightbox() {
  lightboxOpen = false;

  lightbox.classList.remove("active");
  document.body.style.overflow = "";

  const video = frame.querySelector("video");

  if (video) {
    video.pause();
  }

  clearTimeout(closeTimer);

  closeTimer = setTimeout(() => {
    if (!lightboxOpen) {
      lightbox.hidden = true;
      frame.replaceChildren();
    }
  }, 200);

  updateVideos();
}

// gallery click handler

const gallery = document.querySelector(".grid");

// Each photo series keeps its own position.

gallery.querySelectorAll(".photo-nav").forEach((nav) => {
  const photos = nav.parentElement.querySelectorAll("img");
  const descriptions = nav.closest(".shot").querySelectorAll(".more > span");
  const counter = nav.querySelector("span");
  let index = 0;

  function showPhoto(next) {
    index = (next + photos.length) % photos.length;
    photos.forEach((photo, i) => { photo.hidden = i !== index; });
    descriptions.forEach((text, i) => { text.hidden = i !== index; });
    counter.textContent = (index + 1) + " / " + photos.length;
  }

  showPhoto(0);
  nav.addEventListener("click", (e) => {
    const button = e.target.closest("button");
    if (button) showPhoto(index + Number(button.dataset.step));
  });
});

gallery.addEventListener("click", (e) => {
  if (e.target.closest(".photo-nav")) return;

  const zoom = e.target.closest(".zoom-btn");

  if (zoom) {
    const wrap = zoom.closest(".shot-img-wrap");
    const media = wrap.querySelector("img:not([hidden]), video");

    if (media) {
      openLightbox(media);
    }

    return;
  }

  // do not toggle cards when opening links

  if (e.target.closest("a")) {
    return;
  }

  const shot = e.target.closest(".shot");

  if (!shot) {
    return;
  }

  const open = shot.classList.toggle("open");
  const hint = shot.querySelector(".hint");

  if (hint) {
    if (open) hint.dataset.original = hint.textContent;
    hint.textContent = open ? "hide" : hint.dataset.original;
  }
});

// close button

closeBtn.addEventListener("click", closeLightbox);

// close by clicking outside

lightbox.addEventListener("click", (e) => {
  if (e.target === lightbox) {
    closeLightbox();
  }
});

// close by escape

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && lightboxOpen) {
    closeLightbox();
  }
});

// Footer dates
const currentYear = new Date().getFullYear();
document.getElementById("project-year").textContent = currentYear;
document.getElementById("site-year").textContent = currentYear;

// Likes and visitors: use only the public Supabase URL and publishable key here.
const supabaseUrl = "https://opcrjuaikgrboirnhnbw.supabase.co";
const publishableKey = "sb_publishable_ZEcy8DKpCJ2yhm-ON8GHhA_1sT0Mi9w";

async function setupLikesAndVisitors() {
  const shared = Boolean(supabaseUrl && publishableKey);
  const localPreview = ["localhost", "127.0.0.1", ""].includes(location.hostname);
  if (!shared && !localPreview) return;

  const preference = "landing-visitor-consent";
  const visitorKey = "landing-stats-id";
  const likeKey = "landing-likes-id";
  const panel = document.getElementById("visit-choice");
  const settings = document.getElementById("privacy-settings");
  const status = document.getElementById("privacy-status");
  const counter = document.querySelector(".visitors");

  function read(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  }

  async function rpc(name, browserId, data = {}) {
    const response = await fetch(supabaseUrl + "/rest/v1/rpc/" + name, {
      method: "POST",
      referrerPolicy: "no-referrer",
      headers: { apikey: publishableKey, "Content-Type": "application/json" },
      body: JSON.stringify({ browser_id: browserId, ...data }),
      signal: AbortSignal.timeout(10000)
    });
    if (!response.ok) throw new Error("Supabase unavailable: " + response.status);
    return response.json();
  }

  async function showVisitors() {
    const id = read(visitorKey) || crypto.randomUUID();
    localStorage.setItem(visitorKey, id);
    const total = shared ? await rpc("portfolio_visit", id) : 1;
    if (read(preference) !== "yes" || read(visitorKey) !== id) return;
    counter.textContent = "Visitors: " + total.toLocaleString("en-US");
    counter.title = shared ? "Opted-in browsers" : "Local preview";
    counter.hidden = false;
  }

  function applyChoice() {
    const choice = read(preference);
    panel.hidden = choice === "yes" || choice === "no";
    settings.hidden = !panel.hidden;
    settings.textContent = choice === "yes" ? "Privacy settings (stats on)" : "Privacy settings (stats off)";
    counter.hidden = true;
    if (choice === "yes") showVisitors().catch(console.warn);
  }

  settings.addEventListener("click", () => {
    // Reopen beside the settings button without jumping to the top.
    settings.parentElement.after(panel, status);
    settings.hidden = true;
    panel.hidden = false;
    panel.querySelector("button").focus();
  });

  panel.querySelectorAll("button").forEach((button) => {
    button.addEventListener("click", () => {
      try {
        localStorage.setItem(preference, button.dataset.choice);
        if (button.dataset.choice === "no") localStorage.removeItem(visitorKey);
        status.textContent = "";
        applyChoice();
        if (panel.closest("footer")) settings.focus({ preventScroll: true });
      } catch {
        panel.hidden = true;
        counter.hidden = true;
        status.textContent = "Storage unavailable. No new visit recorded. Your choice couldn’t be saved.";
      }
    });
  });

  window.addEventListener("storage", (e) => {
    if (e.key === preference || e.key === null) applyChoice();
  });
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) applyChoice();
  });
  applyChoice();

  // Public totals need no browser ID. Create a separate ID on the first like.
  const counts = shared ? await rpc("portfolio_counts", read(likeKey)) : [];

  gallery.querySelectorAll(".shot").forEach((shot) => {
    // A unique heading is enough. Optional data-id keeps likes across renames.
    const title = shot.dataset.id || shot.querySelector("h3").textContent.trim();
    const key = "preview-like:" + title;
    const row = counts.find((item) => item.project === title);
    let liked = shared ? Boolean(row?.liked) : read(key) === "1";
    let total = shared ? (row?.total ?? 0) : Number(liked);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "like-btn";
    button.setAttribute("aria-label", "Like " + title);
    const error = document.createElement("span");
    error.className = "like-error";
    error.setAttribute("role", "status");

    function render() {
      button.setAttribute("aria-pressed", String(liked));
      button.textContent = (liked ? "♥ " : "♡ ") + total;
      button.title = shared ? (liked ? "Unlike" : "Like") : "Local preview";
    }

    button.addEventListener("click", async (event) => {
      event.stopPropagation();
      button.disabled = true;
      error.textContent = "";
      try {
        if (shared) {
          const id = read(likeKey) || crypto.randomUUID();
          localStorage.setItem(likeKey, id);
          total = await rpc("portfolio_like", id, { title, enabled: !liked });
        } else {
          localStorage.setItem(key, liked ? "0" : "1");
          total = Number(!liked);
        }
        liked = !liked;
        render();
      } catch {
        error.textContent = "Couldn’t save. Try again.";
      } finally {
        button.disabled = false;
      }
    });

    render();
    shot.querySelector(".meta").prepend(button, error);
  });
}

setupLikesAndVisitors().catch(console.warn);
