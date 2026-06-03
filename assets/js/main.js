/* ================================================================
   DATA ACARA
   GANTI: Nama, usia, tanggal, dan teks utama dari satu tempat ini.
================================================================ */
const eventConfig = {
  celebrantName: "Aurora",
  eventDate: "2026-06-08T16:00:00+07:00"
};

const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => Array.from(parent.querySelectorAll(selector));

function padNumber(value) {
  return String(value).padStart(2, "0");
}

function updateCountdown() {
  const target = new Date(eventConfig.eventDate).getTime();
  const diff = target - Date.now();
  const safeDiff = Math.max(diff, 0);

  const days = Math.floor(safeDiff / 86400000);
  const hours = Math.floor((safeDiff % 86400000) / 3600000);
  const minutes = Math.floor((safeDiff % 3600000) / 60000);
  const seconds = Math.floor((safeDiff % 60000) / 1000);

  $("#days").textContent = padNumber(days);
  $("#hours").textContent = padNumber(hours);
  $("#minutes").textContent = padNumber(minutes);
  $("#seconds").textContent = padNumber(seconds);
}

function setupHeader() {
  const header = $("#siteHeader");
  const setSolid = () => header.classList.toggle("is-solid", window.scrollY > 40);
  setSolid();
  window.addEventListener("scroll", setSolid, { passive: true });
}

function setupMobileMenu() {
  const button = $("#menuButton");
  const panel = $("#mobilePanel");
  const backdrop = $("#panelBackdrop");

  const close = () => {
    panel.classList.remove("open");
    backdrop.classList.remove("show");
    panel.setAttribute("aria-hidden", "true");
    button.setAttribute("aria-expanded", "false");
  };

  const open = () => {
    panel.classList.add("open");
    backdrop.classList.add("show");
    panel.setAttribute("aria-hidden", "false");
    button.setAttribute("aria-expanded", "true");
  };

  button.addEventListener("click", () => {
    panel.classList.contains("open") ? close() : open();
  });

  backdrop.addEventListener("click", close);
  $$("#mobilePanel a").forEach((link) => link.addEventListener("click", close));
}

function setupRevealAnimation() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.16 });

  $$(".reveal").forEach((element) => observer.observe(element));
}

function setupPartySparks() {
  const container = $("#partySparks");
  if (!container) return;

  const colors = ["#ffd9e4", "#ff8a66", "#8b6ee8", "#2ab7a9", "#d8a84f", "#ffffff"];
  const total = window.matchMedia("(max-width: 640px)").matches ? 18 : 30;

  for (let i = 0; i < total; i += 1) {
    const spark = document.createElement("span");
    const size = 6 + Math.random() * 10;
    spark.className = "spark";
    spark.style.left = `${Math.random() * 100}%`;
    spark.style.width = `${size}px`;
    spark.style.height = `${size * 1.35}px`;
    spark.style.background = colors[Math.floor(Math.random() * colors.length)];
    spark.style.animationDuration = `${8 + Math.random() * 9}s`;
    spark.style.animationDelay = `${-Math.random() * 8}s`;
    container.appendChild(spark);
  }
}

function setupGalleryLightbox() {
  const lightbox = $("#lightbox");
  const image = $("#lightboxImage");
  const closeButton = $("#closeLightbox");

  function close() {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    image.src = "";
    document.body.style.overflow = "";
  }

  $$(".gallery-item").forEach((item) => {
    item.addEventListener("click", () => {
      const img = $("img", item);
      if (!img || item.dataset.empty === "true") return;
      image.src = img.src;
      image.alt = img.alt || "Foto galeri ulang tahun";
      lightbox.classList.add("open");
      lightbox.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
    });
  });

  closeButton.addEventListener("click", close);
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && lightbox.classList.contains("open")) close();
  });
}

function setupRsvp() {
  const form = $("#rsvpForm");
  const message = $("#rsvpMessage");
  if (!form || !message) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());
    localStorage.setItem("birthday_rsvp", JSON.stringify({
      ...data,
      submittedAt: new Date().toISOString()
    }));

    message.textContent = "Terima kasih, RSVP Anda sudah tersimpan di browser ini.";
    form.reset();
  });
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function createWishCard(wish) {
  const card = document.createElement("article");
  card.className = "wish-card";
  const date = new Date(wish.createdAt).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  card.innerHTML = `
    <div>
      <strong>${escapeHtml(wish.name)}</strong>
      <span>${date}</span>
    </div>
    <p>${escapeHtml(wish.message)}</p>
  `;

  return card;
}

function setupGuestbook() {
  const form = $("#wishForm");
  const list = $("#wishList");
  if (!form || !list) return;

  const saved = JSON.parse(localStorage.getItem("birthday_wishes") || "[]");
  saved.forEach((wish) => list.prepend(createWishCard(wish)));

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const wish = {
      name: formData.get("guestName").trim(),
      message: formData.get("message").trim(),
      createdAt: new Date().toISOString()
    };

    if (!wish.name || !wish.message) return;

    const allWishes = JSON.parse(localStorage.getItem("birthday_wishes") || "[]");
    allWishes.push(wish);
    localStorage.setItem("birthday_wishes", JSON.stringify(allWishes));
    list.prepend(createWishCard(wish));
    form.reset();
  });
}

function setupMusicButton() {
  const audio = $("#bgMusic");
  const button = $("#musicButton");
  const source = $("source", audio);
  if (!audio || !button) return;

  if (!source || !source.getAttribute("src")) {
    button.style.opacity = "0.5";
    button.style.cursor = "default";
    button.disabled = true;
    return;
  }

  audio.preload = "auto";
  audio.playsInline = true;
  audio.volume = 1;

  audio.addEventListener("play", () => {
    button.classList.add("is-playing");
    button.setAttribute("aria-label", "Pause background music");
  });

  audio.addEventListener("pause", () => {
    button.classList.remove("is-playing");
    button.setAttribute("aria-label", "Play background music");
  });

  button.addEventListener("click", () => {
    if (audio.paused) {
      audio.play().catch(() => {
        button.classList.remove("is-playing");
      });
    } else {
      audio.pause();
    }
  });
}

function attemptAutoplayMusic() {
  const audio = $("#bgMusic");
  if (!audio) return;

  const playPromise = audio.play();
  if (playPromise && typeof playPromise.then === "function") {
    playPromise.catch(() => {
      // autoplay blocked, wait for user interaction via button
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  updateCountdown();
  setInterval(updateCountdown, 1000);
  setupHeader();
  setupMobileMenu();
  setupRevealAnimation();
  setupPartySparks();
  setupGalleryLightbox();
  setupRsvp();
  setupGuestbook();
  setupMusicButton();
  attemptAutoplayMusic();
});
