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

// open image or video

function openLightbox(media) {
  clearTimeout(closeTimer);

  lightboxOpen = true;
  updateVideos();

  frame.replaceChildren();

  const clone = media.cloneNode(true);

  if (clone.tagName === "VIDEO") {
    clone.controls = true;
    clone.autoplay = true;
    clone.preload = "auto";
    clone.muted = false;
  } else {
    clone.loading = "eager";
  }

  frame.appendChild(clone);

  lightbox.hidden = false;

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

gallery.addEventListener("click", (e) => {
  const zoom = e.target.closest(".zoom-btn");

  if (zoom) {
    const wrap = zoom.closest(".shot-img-wrap");
    const media = wrap.querySelector("img, video");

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
    hint.textContent = open ? "hide" : "click for note";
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
