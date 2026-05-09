// Preloader - minimum display time so the brand moment is visible
function initPreloader() {
  const preloader = document.getElementById("preloader");
  if (!preloader) return;

  const MIN_DISPLAY_MS = 1500;
  const MAX_DISPLAY_MS = 5000;
  const start = performance.now();

  let hidden = false;
  function hide() {
    if (hidden) return;
    hidden = true;
    preloader.classList.add("loaded");
    document.body.classList.remove("preloading");
    setTimeout(() => preloader.remove(), 700);
  }

  function tryHide() {
    const elapsed = performance.now() - start;
    const remaining = Math.max(0, MIN_DISPLAY_MS - elapsed);
    setTimeout(hide, remaining);
  }

  if (document.readyState === "complete") {
    tryHide();
  } else {
    window.addEventListener("load", tryHide);
    setTimeout(hide, MAX_DISPLAY_MS);
  }
}

initPreloader();

// Language
let currentLang = localStorage.getItem("lang") || "bs";

function setLanguage(lang) {
  currentLang = lang;
  localStorage.setItem("lang", lang);
  document.documentElement.lang = lang;

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (translations[lang] && translations[lang][key]) {
      if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") {
        el.placeholder = translations[lang][key];
      } else if (el.tagName === "OPTION") {
        el.textContent = translations[lang][key];
      } else {
        el.innerHTML = translations[lang][key];
      }
    }
  });

  // Update active state on language buttons
  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.lang === lang);
  });
}

// Mobile menu
function initMobileMenu() {
  const hamburger = document.querySelector(".hamburger");
  const navLinks = document.querySelector(".nav-links");
  const body = document.body;

  if (!hamburger || !navLinks) return;

  hamburger.addEventListener("click", () => {
    hamburger.classList.toggle("active");
    navLinks.classList.toggle("active");
    body.classList.toggle("no-scroll");
  });

  navLinks.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      hamburger.classList.remove("active");
      navLinks.classList.remove("active");
      body.classList.remove("no-scroll");
    });
  });
}

// Navbar scroll effect + scroll progress bar
function initNavScroll() {
  const nav = document.querySelector(".navbar");
  if (!nav) return;

  // Inject scroll progress bar
  let progress = document.querySelector(".scroll-progress");
  if (!progress) {
    progress = document.createElement("div");
    progress.className = "scroll-progress";
    document.body.appendChild(progress);
  }

  let ticking = false;
  function update() {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollY / docHeight) * 100 : 0;

    nav.classList.toggle("scrolled", scrollY > 50);
    progress.style.width = pct + "%";
    ticking = false;
  }

  window.addEventListener("scroll", () => {
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });

  update();
}

// Scroll animations
function initScrollAnimations() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -50px 0px" }
  );

  document.querySelectorAll(".fade-in").forEach((el) => observer.observe(el));
}

// Hero parallax
function initHeroParallax() {
  const heroImg = document.querySelector(".hero-bg img");
  if (!heroImg) return;

  let ticking = false;
  function update() {
    const scrollY = window.scrollY;
    if (scrollY < window.innerHeight) {
      heroImg.style.transform = `translateY(${scrollY * 0.3}px) scale(${1 + scrollY * 0.0005})`;
    }
    ticking = false;
  }

  window.addEventListener("scroll", () => {
    if (!ticking) {
      requestAnimationFrame(update);
      ticking = true;
    }
  }, { passive: true });
}

// Active nav link
function setActiveNav() {
  const currentPage = window.location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-links a").forEach((link) => {
    const href = link.getAttribute("href");
    link.classList.toggle(
      "active",
      href === currentPage || (currentPage === "" && href === "index.html")
    );
  });
}

// Portfolio filter
function initPortfolioFilter() {
  const filterBtns = document.querySelectorAll(".filter-btn");
  const items = document.querySelectorAll(".portfolio-item");

  if (!filterBtns.length) return;

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const filter = btn.dataset.filter;

      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");

      items.forEach((item) => {
        if (filter === "all" || item.dataset.category === filter) {
          item.style.display = "";
          setTimeout(() => item.classList.add("visible"), 10);
        } else {
          item.classList.remove("visible");
          setTimeout(() => (item.style.display = "none"), 400);
        }
      });
    });
  });
}

// Contact form
function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const success = document.querySelector(".form-success");
    if (success) {
      success.classList.add("visible");
      form.reset();
      setTimeout(() => success.classList.remove("visible"), 5000);
    }
  });
}

// Lightbox - works on every page, auto-injects markup, binds to all gallery images
function initLightbox() {
  let lightbox = document.getElementById("lightbox");
  if (!lightbox) {
    lightbox = document.createElement("div");
    lightbox.className = "lightbox";
    lightbox.id = "lightbox";
    lightbox.innerHTML = `
      <button class="lightbox-close" aria-label="Close">&times;</button>
      <img class="lightbox-img" src="" alt="" />
    `;
    document.body.appendChild(lightbox);
  }

  const lightboxImg = lightbox.querySelector(".lightbox-img");
  const closeBtn = lightbox.querySelector(".lightbox-close");

  const selector = [
    ".portfolio-item img",
    ".intro-image img",
    ".about-image img",
    ".team-photo img",
    ".hero-bg img"
  ].join(",");

  document.querySelectorAll(selector).forEach((img) => {
    img.style.cursor = "zoom-in";
    img.addEventListener("click", () => {
      lightboxImg.src = img.src;
      lightboxImg.alt = img.alt;
      lightbox.classList.add("active");
      document.body.classList.add("no-scroll");
    });
  });

  function closeLightbox() {
    lightbox.classList.remove("active");
    document.body.classList.remove("no-scroll");
  }

  if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeLightbox();
  });
}

// Init
document.addEventListener("DOMContentLoaded", () => {
  setLanguage(currentLang);
  initMobileMenu();
  initNavScroll();
  initScrollAnimations();
  initHeroParallax();
  setActiveNav();
  initPortfolioFilter();
  initContactForm();
  initLightbox();

  document.querySelectorAll(".lang-btn").forEach((btn) => {
    btn.addEventListener("click", () => setLanguage(btn.dataset.lang));
  });
});
