// Ending mode: "friend" (default) or "ask"
const ENDING = "friend";

const SONG_PATH = "song/a fool for u.mp3";

// Primary folder is "photos" (matches /photos); falls back to "photos nd 1 video" if not renamed yet.
const PHOTO_FOLDERS = ["photos", "photos nd 1 video"];

// Pick which filenames from /photos appear on the two captioned polaroids:
const FEATURED_POLAROIDS = [
  {
    file: "1.PNG",
    caption: "This smile. That's it, that's the caption.",
  },
  {
    file: "3.PNG",
    caption: "Proof that ordinary days can look beautiful.",
  },
];

// Additional photos shown in the polaroid gallery below (leave empty [] to hide)
const EXTRA_POLAROIDS = [
  { file: "2.PNG", caption: "A smile worth waiting for." },
  { file: "4.PNG", caption: "Effortlessly pretty." },
  { file: "5.PNG", caption: "Soft light looks good on you." },
  { file: "6.PNG", caption: "Not even trying, still stunning." },
  { file: "7.PNG", caption: "The kind of face that calms a long day." },
  { file: "8.PNG", caption: "Soft smile, big warmth." },
  { file: "9.PNG", caption: "Pure comfort in one frame." },
  { file: "10.PNG", caption: "So easy to admire." },
  { file: "11.PNG", caption: "You bring your own sunshine." },
  { file: "12.PNG", caption: "A whole vibe on your own." },
  { file: "13.PNG", caption: "Quietly unforgettable." },
  { file: "14.PNG", caption: "My favourite distraction." },
  { file: "15.PNG", caption: "Always looking like a good day." },
  { file: "16.PNG", caption: "Unfiltered and lovely." },
  { file: "17.PNG", caption: "Every detail suits you." },
  { file: "18.PNG", caption: "Simple, real, and so pretty." },
  { file: "19.PNG", caption: "Just being you is enough." },
  { file: "20.PNG", caption: "Still my favourite view." },
  { file: "vid 1.mp4", caption: "Watching you like this never gets old." },
];

const OVERLAY_COLORS = ["#f3a7b8", "#f7c2cf", "#dfd1ff", "#ffd6c2", "#eaa0b2"];

document.addEventListener("DOMContentLoaded", () => {
  const openingScreen = document.getElementById("opening-screen");
  const openBtn = document.getElementById("open-btn");
  const mainContent = document.getElementById("main-content");
  const bgMusic = document.getElementById("bg-music");
  const musicPill = document.getElementById("music-pill");
  const musicStatus = document.getElementById("music-status");

  const featuredContainer = document.getElementById("featured-polaroids");
  const extraWrap = document.getElementById("extra-moments-wrap");
  const momentsGallery = document.getElementById("moments-gallery");
  const petalOverlay = document.getElementById("petal-overlay");

  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxVideo = document.getElementById("lightbox-video");
  const lightboxCaption = document.getElementById("lightbox-caption");
  const lightboxClose = document.getElementById("lightbox-close");

  let resumeMusicOnLightboxClose = false;

  bgMusic.src = encodeURI(SONG_PATH);

  // Build candidate URLs (tries photos/... first, then fallback folder)
  function getCandidates(filename) {
    return PHOTO_FOLDERS.map((folder) => encodeURI(`${folder}/${filename}`));
  }

  // Attach image with automatic fallback across PHOTO_FOLDERS
  function createImageWithFallback(filename, altText) {
    const img = document.createElement("img");
    const candidates = getCandidates(filename);
    let idx = 0;

    img.alt = altText;
    img.loading = "lazy";
    img.src = candidates[idx];

    img.addEventListener("error", () => {
      idx += 1;
      if (idx < candidates.length) {
        img.src = candidates[idx];
      }
    });

    return img;
  }

  function openLightbox(src, isVideo = false, captionText = "") {
    if (isVideo) {
      lightboxImg.classList.add("is-hidden");
      lightboxImg.src = "";
      lightboxVideo.src = src;
      lightboxVideo.classList.remove("is-hidden");

      if (!bgMusic.paused) {
        resumeMusicOnLightboxClose = true;
        bgMusic.pause();
      }
      lightboxVideo.play().catch(() => {});
    } else {
      lightboxVideo.pause();
      lightboxVideo.classList.add("is-hidden");
      lightboxVideo.src = "";
      lightboxImg.src = src;
      lightboxImg.classList.remove("is-hidden");
    }

    if (captionText) {
      lightboxCaption.textContent = captionText;
      lightboxCaption.classList.remove("is-hidden");
    } else {
      lightboxCaption.textContent = "";
      lightboxCaption.classList.add("is-hidden");
    }

    lightbox.classList.remove("is-hidden");
  }

  function closeLightbox() {
    lightbox.classList.add("is-hidden");
    lightboxImg.src = "";
    lightboxImg.classList.add("is-hidden");
    lightboxVideo.pause();
    lightboxVideo.src = "";
    lightboxVideo.classList.add("is-hidden");
    lightboxCaption.textContent = "";
    lightboxCaption.classList.add("is-hidden");

    if (resumeMusicOnLightboxClose) {
      resumeMusicOnLightboxClose = false;
      bgMusic.play().catch(() => syncMusicUI(false));
    }
  }

  lightboxClose.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) {
      closeLightbox();
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !lightbox.classList.contains("is-hidden")) {
      closeLightbox();
    }
  });

  // Render the two featured polaroids
  FEATURED_POLAROIDS.forEach((item, index) => {
    const card = document.createElement("figure");
    card.className = "polaroid-card";
    card.tabIndex = 0;
    card.setAttribute("role", "button");
    card.setAttribute("aria-label", `View photo ${index + 1}`);

    const wrap = document.createElement("div");
    wrap.className = "polaroid-photo-wrap";

    const img = createImageWithFallback(item.file, item.caption);
    wrap.appendChild(img);

    const caption = document.createElement("figcaption");
    caption.className = "polaroid-caption";
    caption.textContent = item.caption;

    card.appendChild(wrap);
    card.appendChild(caption);

    const triggerLightbox = () => openLightbox(img.currentSrc || img.src, false, item.caption);
    card.addEventListener("click", triggerLightbox);
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        triggerLightbox();
      }
    });

    featuredContainer.appendChild(card);
  });

  // Floating heart & flower overlay generator
  function createHeartOrFlowerSVG(kind, color) {
    if (kind === "heart") {
      return `<svg viewBox="0 0 24 24" fill="${color}" aria-hidden="true">
        <path d="M12 21s-7.2-4.6-9.2-8.9C1.2 8.7 3.3 5.3 6.7 5.3c2 0 3.6 1.1 4.3 2.4.7-1.3 2.3-2.4 4.3-2.4 3.4 0 5.5 3.4 3.9 6.8C19.2 16.4 12 21 12 21z"/>
      </svg>`;
    }

    if (kind === "sparkle") {
      return `<svg viewBox="0 0 24 24" fill="${color}" aria-hidden="true">
        <path d="M12 2l2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2L12 2z"/>
      </svg>`;
    }

    return `<svg viewBox="0 0 24 24" fill="${color}" aria-hidden="true">
      <circle cx="12" cy="6.2" r="3.4"/>
      <circle cx="17.5" cy="10.2" r="3.4"/>
      <circle cx="15.4" cy="16.6" r="3.4"/>
      <circle cx="8.6" cy="16.6" r="3.4"/>
      <circle cx="6.5" cy="10.2" r="3.4"/>
      <circle cx="12" cy="12" r="2.4" fill="#fff6d6"/>
    </svg>`;
  }

  function spawnOverlayParticle(initialDelay = 0) {
    if (petalOverlay.childElementCount > 28) return;

    const el = document.createElement("span");
    el.className = "overlay-particle";

    const roll = Math.random();
    const kind = roll < 0.42 ? "flower" : roll < 0.8 ? "heart" : "sparkle";
    const color = OVERLAY_COLORS[Math.floor(Math.random() * OVERLAY_COLORS.length)];
    const size = (12 + Math.random() * 12).toFixed(1);
    const startX = (Math.random() * 96).toFixed(1);
    const driftX = ((Math.random() - 0.5) * 65).toFixed(1);
    const maxOpacity = (0.5 + Math.random() * 0.3).toFixed(2);

    if (kind === "sparkle") {
      el.classList.add("is-sparkle");
      el.style.setProperty("--start-y", `${(8 + Math.random() * 82).toFixed(1)}%`);
      el.style.setProperty("--fall-duration", `${(3 + Math.random() * 2.2).toFixed(2)}s`);
    } else if (kind === "heart" && Math.random() > 0.45) {
      el.classList.add("is-rising");
      el.style.setProperty("--fall-duration", `${(8 + Math.random() * 5).toFixed(2)}s`);
    } else {
      el.style.setProperty("--fall-duration", `${(8.5 + Math.random() * 5.5).toFixed(2)}s`);
    }

    el.style.setProperty("--start-x", `${startX}%`);
    el.style.setProperty("--size", `${size}px`);
    el.style.setProperty("--sway-duration", `${(2.6 + Math.random() * 2.2).toFixed(2)}s`);
    el.style.setProperty("--drift-x", `${driftX}px`);
    el.style.setProperty("--max-opacity", maxOpacity);
    el.style.animationDelay = `${initialDelay}s`;
    el.innerHTML = createHeartOrFlowerSVG(kind, color);

    el.addEventListener("animationend", (e) => {
      if (e.animationName === "petalFall" || e.animationName === "heartRise" || e.animationName === "sparkleTwinkle") {
        el.remove();
      }
    });

    petalOverlay.appendChild(el);
  }

  function spawnBurst(x, y, count = 8) {
    const kinds = ["heart", "flower", "sparkle"];
    for (let i = 0; i < count; i += 1) {
      const el = document.createElement("span");
      el.className = "burst-particle";

      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const distance = 32 + Math.random() * 52;
      const tx = (Math.cos(angle) * distance).toFixed(1);
      const ty = (Math.sin(angle) * distance - 18).toFixed(1);
      const kind = kinds[i % kinds.length];
      const color = OVERLAY_COLORS[Math.floor(Math.random() * OVERLAY_COLORS.length)];
      const size = (11 + Math.random() * 8).toFixed(1);

      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.setProperty("--tx", `${tx}px`);
      el.style.setProperty("--ty", `${ty}px`);
      el.style.setProperty("--size", `${size}px`);
      el.style.setProperty("--rot-end", `${((Math.random() - 0.5) * 90).toFixed(0)}deg`);
      el.innerHTML = createHeartOrFlowerSVG(kind, color);

      el.addEventListener("animationend", () => el.remove());
      petalOverlay.appendChild(el);
    }
  }

  for (let i = 0; i < 12; i += 1) {
    spawnOverlayParticle((i * 0.45).toFixed(2));
  }
  window.setInterval(() => {
    if (!document.hidden) {
      spawnOverlayParticle(0);
    }
  }, 780);

  // Gentle tap sparkle anywhere on the screen
  document.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button, .flip-card, .polaroid-card, .mini-polaroid")) return;
    spawnBurst(e.clientX, e.clientY, 4);
  });

  // Probe and render all additional photos in the scrapbook polaroid gallery
  function probeMedia(item) {
    const candidates = getCandidates(item.file);
    const isVideo = /\.(mp4|webm|mov)$/i.test(item.file);

    return new Promise((resolve) => {
      let idx = 0;

      const tryNext = () => {
        if (idx >= candidates.length) {
          resolve(null);
          return;
        }
        const url = candidates[idx];
        idx += 1;

        if (isVideo) {
          const v = document.createElement("video");
          v.preload = "metadata";
          v.onloadedmetadata = () => resolve({ src: url, isVideo: true, caption: item.caption });
          v.onerror = tryNext;
          v.src = url;
        } else {
          const im = new Image();
          im.onload = () => resolve({ src: url, isVideo: false, caption: item.caption });
          im.onerror = tryNext;
          im.src = url;
        }
      };

      tryNext();
    });
  }

  if (EXTRA_POLAROIDS.length > 0) {
    Promise.all(EXTRA_POLAROIDS.map(probeMedia)).then((results) => {
      const availableExtras = results.filter(Boolean);
      if (availableExtras.length === 0) return;

      availableExtras.forEach((item, index) => {
        const card = document.createElement("figure");
        card.className = "mini-polaroid";
        card.style.transitionDelay = `${(index % 2) * 0.12}s`;
        card.tabIndex = 0;
        card.setAttribute("role", "button");
        card.setAttribute("aria-label", item.caption || `View photo ${index + 1}`);

        const wrap = document.createElement("div");
        wrap.className = "polaroid-photo-wrap";

        if (item.isVideo) {
          const video = document.createElement("video");
          video.src = item.src;
          video.muted = true;
          video.loop = true;
          video.playsInline = true;
          video.autoplay = true;
          wrap.appendChild(video);

          const badge = document.createElement("span");
          badge.className = "video-badge";
          badge.setAttribute("aria-hidden", "true");
          badge.innerHTML = "&#9654;";
          wrap.appendChild(badge);
        } else {
          const img = document.createElement("img");
          img.src = item.src;
          img.alt = item.caption || `Photo ${index + 1}`;
          img.loading = "lazy";
          wrap.appendChild(img);
        }

        card.appendChild(wrap);

        if (item.caption) {
          const caption = document.createElement("figcaption");
          caption.className = "mini-polaroid-caption";
          caption.textContent = item.caption;
          card.appendChild(caption);
        }

        const openItem = () => openLightbox(item.src, item.isVideo, item.caption);
        card.addEventListener("click", openItem);
        card.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openItem();
          }
        });

        momentsGallery.appendChild(card);
        revealObserver.observe(card);
      });

      extraWrap.classList.remove("is-hidden");
    });
  }

  // Music UI sync
  function syncMusicUI(isPlaying) {
    musicPill.classList.toggle("is-paused", !isPlaying);
    musicStatus.textContent = isPlaying ? "Playing" : "Paused";
    musicPill.setAttribute("aria-pressed", String(isPlaying));
    musicPill.setAttribute("aria-label", isPlaying ? "Pause music" : "Play music");
  }

  bgMusic.addEventListener("play", () => syncMusicUI(true));
  bgMusic.addEventListener("pause", () => syncMusicUI(false));

  musicPill.addEventListener("click", () => {
    if (bgMusic.paused) {
      bgMusic.play().catch(() => syncMusicUI(false));
    } else {
      bgMusic.pause();
    }
  });

  // Scroll reveal observer
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const target = entry.target;
          target.classList.add("is-visible");
          if (target.style.transitionDelay) {
            window.setTimeout(() => {
              target.style.transitionDelay = "";
            }, 950);
          }
          revealObserver.unobserve(target);
        }
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -20px 0px" }
  );

  // Opening button starts the song and reveals the story
  openBtn.addEventListener("click", (e) => {
    const rect = openBtn.getBoundingClientRect();
    const cx = e.clientX || rect.left + rect.width / 2;
    const cy = e.clientY || rect.top + rect.height / 2;
    spawnBurst(cx, cy, 12);

    bgMusic.play().catch(() => syncMusicUI(false));

    openingScreen.classList.add("is-leaving");
    setTimeout(() => {
      openingScreen.classList.add("is-hidden");
      mainContent.classList.remove("is-hidden");
      musicPill.classList.remove("is-hidden");

      document.querySelectorAll(".reveal").forEach((el) => {
        revealObserver.observe(el);
      });
    }, 620);
  });

  // Flip cards ("How lovely you are")
  document.querySelectorAll(".flip-card").forEach((card) => {
    const toggleFlip = (clientX, clientY) => {
      const flipped = card.classList.toggle("is-flipped");
      card.setAttribute("aria-pressed", String(flipped));
      if (flipped) {
        const rect = card.getBoundingClientRect();
        spawnBurst(clientX || rect.left + rect.width / 2, clientY || rect.top + rect.height / 2, 7);
      }
    };

    card.addEventListener("click", (e) => {
      toggleFlip(e.clientX, e.clientY);
    });

    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggleFlip();
      }
    });
  });

  // Questions (tap to reveal my answer)
  document.querySelectorAll(".qa-question").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const item = btn.closest(".qa-item");
      const isOpen = item.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", String(isOpen));
      if (isOpen) {
        const rect = btn.getBoundingClientRect();
        spawnBurst(e.clientX || rect.left + rect.width / 2, e.clientY || rect.top + rect.height / 2, 6);
      }
    });
  });

  // Ending section controlled by ENDING ("friend" or "ask")
  const endingContainer = document.getElementById("ending-container");

  if (ENDING === "ask") {
    const question = document.createElement("p");
    question.className = "ending-question";
    question.textContent = "Will you be mine?";

    const actions = document.createElement("div");
    actions.className = "ending-actions";

    const yesBtn = document.createElement("button");
    yesBtn.type = "button";
    yesBtn.className = "choice-btn";
    yesBtn.textContent = "Yes";

    const notYetBtn = document.createElement("button");
    notYetBtn.type = "button";
    notYetBtn.className = "choice-btn";
    notYetBtn.textContent = "Not yet";

    const reply = document.createElement("p");
    reply.className = "ending-reply is-hidden";

    function selectChoice(selectedBtn, otherBtn, text) {
      selectedBtn.classList.add("is-selected");
      otherBtn.classList.remove("is-selected");
      reply.textContent = text;
      reply.classList.remove("is-hidden");
    }

    yesBtn.addEventListener("click", (e) => {
      const rect = yesBtn.getBoundingClientRect();
      spawnBurst(e.clientX || rect.left + rect.width / 2, e.clientY || rect.top + rect.height / 2, 12);
      selectChoice(yesBtn, notYetBtn, "You just made my whole year.");
    });

    notYetBtn.addEventListener("click", () => {
      selectChoice(notYetBtn, yesBtn, "That's okay. No rush.");
    });

    actions.appendChild(yesBtn);
    actions.appendChild(notYetBtn);
    endingContainer.appendChild(question);
    endingContainer.appendChild(actions);
    endingContainer.appendChild(reply);
  } else {
    const msg = document.createElement("p");
    msg.className = "ending-message";
    msg.textContent = "Whatever happens, I'm grateful I got to know you.";
    endingContainer.appendChild(msg);
  }
});
