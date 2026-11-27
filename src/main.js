import "./styles/base.css";
import "./styles/sections.css";
import "./styles/pages.css";
import "./styles/editorial.css";
import "./styles/awwwards.css";
import "./styles/ig-media.css";
import "./styles/hero-prism.css";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

import { pricing } from "./data/pricing.js";

gsap.registerPlugin(ScrollTrigger);

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(pointer: fine)").matches;

const $ = (selector, scope = document) => scope.querySelector(selector);
const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

const page = document.body.dataset.page || "home";

init();

function init() {
  const yearEl = $("[data-year]");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  const lenis = setupSmoothScroll();
  const closeMenu = setupNavigation(lenis);

  setupActivePage();
  setupPricing();
  setupCursor();
  setupMagnetic();
  setupServiceSpotlight();
  setupProcess();
  setupWorkGallery();
  setupKnotScene();
  setupKineticType();
  setupTiltCards();
  setupSectionTransitions();
  setupContactForm();
  setupCaseStudyToast();
  setupHeroScene();
  setupReveals();
  setupWordReveal();
  setupPageTransitions();

  setupAnchors(lenis, closeMenu);
  runIntro(lenis);

  window.addEventListener("load", () => ScrollTrigger.refresh());
}

/* ==========================================================================
   Smooth scroll
   ========================================================================== */
function setupSmoothScroll() {
  if (reduceMotion) return null;

  const lenis = new Lenis({
    duration: 1.15,
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.5,
  });

  lenis.on("scroll", ScrollTrigger.update);

  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);

  return lenis;
}

/* ==========================================================================
   Preloader + page intro
   ========================================================================== */
function hasSeenIntro() {
  try {
    return sessionStorage.getItem("sahora-intro") === "1";
  } catch {
    return false;
  }
}

function markIntroSeen() {
  try {
    sessionStorage.setItem("sahora-intro", "1");
  } catch {
    /* private mode — ignore */
  }
}

async function runIntro(lenis) {
  const loader = $("[data-loader]");
  const firstVisit = !hasSeenIntro();

  if (reduceMotion || !loader || !firstVisit) {
    loader?.remove();
    playPageIntro();
    ScrollTrigger.refresh();
    return;
  }

  document.body.classList.add("is-locked");
  lenis?.stop();

  const countEl = $("[data-loader-count]", loader);
  const barEl = $("[data-loader-bar]", loader);
  const progress = { value: 0 };

  const counter = gsap.to(progress, {
    value: 100,
    duration: 1.6,
    ease: "power2.inOut",
    onUpdate: () => {
      const value = Math.round(progress.value);
      if (countEl) countEl.textContent = String(value).padStart(2, "0");
      if (barEl) barEl.style.transform = `scaleX(${value / 100})`;
    },
  });

  const fonts = document.fonts ? document.fonts.ready.catch(() => {}) : Promise.resolve();
  const fontTimeout = new Promise((resolve) => setTimeout(resolve, 2500));

  await Promise.all([counter.then(), Promise.race([fonts, fontTimeout])]);

  markIntroSeen();

  await new Promise((resolve) => {
    gsap.to(loader, {
      yPercent: -100,
      duration: 0.9,
      ease: "expo.inOut",
      onComplete: () => {
        loader.remove();
        resolve();
      },
    });
  });

  document.body.classList.remove("is-locked");
  lenis?.start();
  playPageIntro();
  ScrollTrigger.refresh();
}

function playPageIntro() {
  const nav = $("[data-nav]");
  const heroTitle = $(".hero__title .line__in");

  if (reduceMotion) {
    gsap.set(".hero__title .line__in, [data-hero-intro]", { clearProps: "all" });
    if (nav) gsap.set(nav, { clearProps: "all" });
    return;
  }

  if (heroTitle) {
    gsap.set(".hero__title .line__in", { yPercent: 115 });
    gsap.set("[data-hero-intro]", { y: 22, opacity: 0 });
  }
  if (nav) gsap.set(nav, { y: -16, opacity: 0 });

  const tl = gsap.timeline({ defaults: { ease: "expo.out" } });

  if (heroTitle) {
    tl.to(".hero__title .line__in", {
      yPercent: 0,
      duration: 1.3,
      stagger: 0.09,
    }).to(
      "[data-hero-intro]",
      { y: 0, opacity: 1, duration: 1, stagger: 0.07 },
      "-=0.95"
    );
  }

  if (nav) {
    tl.to(nav, { y: 0, opacity: 1, duration: 0.9 }, heroTitle ? "-=1" : 0);
  }

}

/* ==========================================================================
   Hero WebGL (home only)
   ========================================================================== */
async function setupHeroScene() {
  const canvas = $("[data-hero-canvas]");
  if (!canvas) return;

  let scene = null;

  try {
    const { createHeroScene } = await import("./gl/HeroScene.js");
    scene = createHeroScene(canvas, { reducedMotion: reduceMotion });
  } catch (error) {
    console.warn("WebGL hero disabled:", error);
    canvas.style.display = "none";
    return;
  }

  if (!scene) return;

  ScrollTrigger.create({
    trigger: ".hero",
    start: "top top",
    end: "bottom top",
    onUpdate: (self) => scene.setScroll(self.progress),
  });
}

/* ==========================================================================
   Scroll-driven chrome knot + kinetic ribbons
   ========================================================================== */
async function setupKnotScene() {
  const canvas = $("[data-knot-canvas]");
  const section = $(".chrome-section");
  if (!canvas || !section) return;

  let scene = null;

  try {
    const { createKnotScene } = await import("./gl/KnotScene.js");
    scene = createKnotScene(canvas, { reducedMotion: reduceMotion });
  } catch (error) {
    console.warn("Chrome knot disabled:", error);
    canvas.style.display = "none";
    return;
  }

  if (!scene) return;

  ScrollTrigger.create({
    trigger: section,
    start: "top bottom",
    end: "bottom top",
    onUpdate: (self) => scene.setScroll(self.progress),
  });

  if (finePointer && !reduceMotion) {
    section.addEventListener("pointermove", (event) => {
      const rect = section.getBoundingClientRect();
      scene.setPointer(
        ((event.clientX - rect.left) / rect.width - 0.5) * 2,
        ((event.clientY - rect.top) / rect.height - 0.5) * 2
      );
    });
    section.addEventListener("pointerleave", () => scene.setPointer(0, 0));
  }

  const ribbons = $$(".ribbon");
  if (ribbons.length && !reduceMotion) {
    gsap.fromTo(
      ribbons,
      { strokeDashoffset: 1000, y: 60, opacity: 0 },
      {
        strokeDashoffset: 0,
        y: 0,
        opacity: 1,
        ease: "none",
        stagger: 0.08,
        scrollTrigger: {
          trigger: section,
          start: "top 85%",
          end: "center 42%",
          scrub: 1,
        },
      }
    );

    gsap.to(ribbons, {
      yPercent: -16,
      xPercent: 4,
      ease: "none",
      scrollTrigger: {
        trigger: section,
        start: "center 60%",
        end: "bottom top",
        scrub: 1,
      },
    });
  }
}

/* ==========================================================================
   Kinetic editorial typography
   ========================================================================== */
function setupKineticType() {
  const words = $$(".kinetic__track span");
  if (!words.length || reduceMotion) return;

  gsap.fromTo(
    words,
    { letterSpacing: "0.02em", opacity: 0.5 },
    {
      letterSpacing: "-0.055em",
      opacity: 1,
      ease: "none",
      stagger: 0.06,
      scrollTrigger: {
        trigger: ".kinetic",
        start: "top 92%",
        end: "top 32%",
        scrub: 1,
      },
    }
  );
}

/* ==========================================================================
   3D tilt on editorial showcase cards
   ========================================================================== */
function setupTiltCards() {
  if (!finePointer || reduceMotion) return;

  $$("[data-tilt]").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      card.style.setProperty("--rx", `${((0.5 - y) * 10).toFixed(2)}deg`);
      card.style.setProperty("--ry", `${((x - 0.5) * 12).toFixed(2)}deg`);
      card.style.setProperty("--mx", `${(x * 100).toFixed(1)}%`);
      card.style.setProperty("--my", `${(y * 100).toFixed(1)}%`);
      card.style.setProperty("--lift", "-6px");
    });

    card.addEventListener("pointerleave", () => {
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
      card.style.setProperty("--lift", "0px");
    });
  });
}

/* ==========================================================================
   Soft fade-scale curtain between sections
   ========================================================================== */
function setupSectionTransitions() {
  if (reduceMotion) return;

  $$("[data-section-transition]").forEach((section) => {
    gsap.from(section, {
      scale: 0.985,
      y: 34,
      opacity: 0,
      filter: "blur(8px)",
      duration: 1.1,
      ease: "power3.out",
      scrollTrigger: {
        trigger: section,
        start: "top 88%",
        once: true,
      },
    });
  });
}

/* ==========================================================================
   Scroll reveals
   ========================================================================== */
function setupReveals() {
  if (reduceMotion) return;

  $$("[data-reveal]").forEach((el) => {
    gsap.from(el, {
      y: 30,
      opacity: 0,
      duration: 1.05,
      ease: "power3.out",
      scrollTrigger: {
        trigger: el,
        start: "top 88%",
        once: true,
      },
    });
  });

  $$("main .line__in").forEach((el) => {
    if (el.closest(".hero")) return;

    gsap.from(el, {
      yPercent: 112,
      duration: 1.2,
      ease: "expo.out",
      scrollTrigger: {
        trigger: el.closest(".line") || el,
        start: "top 93%",
        once: true,
      },
    });
  });
}

/* ==========================================================================
   Word-by-word statement reveal
   ========================================================================== */
function setupWordReveal() {
  $$("[data-word-reveal]").forEach((block) => {
    const words = $$(".word", block);
    if (!words.length) return;

    if (reduceMotion) {
      words.forEach((word) => word.classList.add("is-lit"));
      return;
    }

    gsap.to(words, {
      opacity: 1,
      y: 0,
      stagger: 0.12,
      ease: "power2.out",
      scrollTrigger: {
        trigger: block,
        start: "top 78%",
        end: "bottom 55%",
        scrub: 0.6,
      },
    });
  });
}

/* ==========================================================================
   Active page state
   ========================================================================== */
function setupActivePage() {
  $$("a[data-page]").forEach((el) => {
    if (el.dataset.page !== page) return;
    el.classList.add("is-active");
    if (!el.hasAttribute("aria-current")) {
      el.setAttribute("aria-current", "page");
    }
  });
}

/* ==========================================================================
   Pricing
   ========================================================================== */
function setupPricing() {
  $$("[data-price]").forEach((el) => {
    const key = el.dataset.price;
    const value = pricing?.prices?.[key];
    el.textContent = value && String(value).trim() ? value : "Custom quote";
  });

  const note = $("[data-pricing-note]");
  if (note && pricing?.note) note.textContent = pricing.note;
}

/* ==========================================================================
   Navigation
   ========================================================================== */
function setupNavigation(lenis) {
  const nav = $("[data-nav]");
  const toggle = $("[data-nav-toggle]");
  const menu = $("[data-mobile-menu]");

  /* Scroll state */
  if (nav) {
    const onScroll = () => nav.classList.toggle("is-scrolled", window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* Mobile menu */
  let menuTl = null;

  if (!reduceMotion && menu) {
    menuTl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
    menuTl
      .from(".mobile-menu__nav a", {
        yPercent: 70,
        opacity: 0,
        duration: 0.8,
        stagger: 0.05,
      })
      .from(".mobile-menu__foot", { y: 14, opacity: 0, duration: 0.5 }, "-=0.45");
  }

  let isOpen = false;

  function setMenu(open) {
    if (!menu || !toggle || isOpen === open) return;
    isOpen = open;

    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", String(!open));
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("menu-open", open);
    document.body.classList.toggle("is-locked", open);

    if (open) {
      lenis?.stop();
      menuTl?.restart();
    } else {
      lenis?.start();
    }
  }

  toggle?.addEventListener("click", () => setMenu(!isOpen));

  $$("[data-mobile-link]").forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen) setMenu(false);
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 860 && isOpen) setMenu(false);
  });

  return () => setMenu(false);
}

/* ==========================================================================
   Anchor scrolling
   ========================================================================== */
function setupAnchors(lenis, closeMenu) {
  $$('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const href = link.getAttribute("href");
      if (!href || href === "#" || href.length < 2) return;

      const target = document.getElementById(href.slice(1));
      const isTop = href === "#top";

      if (!target && !isTop) return;

      event.preventDefault();
      closeMenu?.();

      if (isTop) {
        if (lenis) lenis.scrollTo(0, { duration: 1.35 });
        else window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
        return;
      }

      const offset = -70;

      if (lenis) {
        lenis.scrollTo(target, { offset, duration: 1.35 });
      } else {
        const top = target.getBoundingClientRect().top + window.scrollY + offset;
        window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
      }
    });
  });
}

/* ==========================================================================
   Page transitions
   ========================================================================== */
function setupPageTransitions() {
  const overlay = $("[data-page-transition]");
  if (!overlay || reduceMotion) return;

  window.addEventListener("pageshow", () => {
    document.body.classList.remove("is-leaving");
  });

  document.addEventListener("click", (event) => {
    if (document.body.classList.contains("is-leaving")) return;
    if (event.defaultPrevented) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (event.button !== 0) return;

    const link = event.target.closest?.("a[href]");
    if (!link) return;
    if (link.target && link.target !== "_self") return;
    if (link.hasAttribute("download")) return;
    if (link.hasAttribute("data-no-transition")) return;

    const href = link.getAttribute("href");
    if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
      return;
    }

    let url;
    try {
      url = new URL(link.href, window.location.href);
    } catch {
      return;
    }

    if (url.origin !== window.location.origin) return;

    const samePage =
      url.pathname === window.location.pathname && url.search === window.location.search;
    if (samePage && url.hash) return;

    event.preventDefault();
    document.body.classList.add("is-leaving");

    /* CSS-driven glass curtain — compositor friendly, no JS ticker dependency */
    window.setTimeout(() => {
      window.location.href = url.href;
    }, 720);
  });
}

/* ==========================================================================
   Custom cursor
   ========================================================================== */
function setupCursor() {
  if (!finePointer || reduceMotion) return;

  const cursor = $("[data-cursor]");
  const dot = $("[data-cursor-dot]");
  const ring = $("[data-cursor-ring]");
  const label = $("[data-cursor-label]");

  if (!cursor || !dot || !ring) return;

  document.body.classList.add("has-cursor");

  const dotX = gsap.quickTo(dot, "x", { duration: 0.1, ease: "power3.out" });
  const dotY = gsap.quickTo(dot, "y", { duration: 0.1, ease: "power3.out" });
  const ringX = gsap.quickTo(ring, "x", { duration: 0.42, ease: "power3.out" });
  const ringY = gsap.quickTo(ring, "y", { duration: 0.42, ease: "power3.out" });

  let visible = false;

  window.addEventListener(
    "pointermove",
    (event) => {
      if (!visible) {
        visible = true;
        cursor.classList.add("is-visible");
      }
      dotX(event.clientX);
      dotY(event.clientY);
      ringX(event.clientX);
      ringY(event.clientY);
    },
    { passive: true }
  );

  document.addEventListener("pointerleave", () => {
    visible = false;
    cursor.classList.remove("is-visible");
  });

  const interactive = "a, button, input, textarea, select, [data-service], .project, .svc-card";

  document.addEventListener("pointerover", (event) => {
    const el = event.target.closest?.(interactive);
    if (!el) return;

    cursor.classList.add("is-hover");

    let text = "";
    if (el.matches("[data-case-study]") || el.closest("[data-case-study]")) text = "View";
    else if (el.matches("[data-service], .svc-card") || el.closest("[data-service], .svc-card"))
      text = "Explore";

    if (text && label) {
      label.textContent = text;
      cursor.classList.add("is-label");
    }
  });

  document.addEventListener("pointerout", (event) => {
    const el = event.target.closest?.(interactive);
    if (!el) return;
    cursor.classList.remove("is-hover", "is-label");
  });
}

/* ==========================================================================
   Magnetic buttons
   ========================================================================== */
function setupMagnetic() {
  if (!finePointer || reduceMotion) return;

  $$("[data-magnetic]").forEach((el) => {
    const strength = 0.24;

    el.addEventListener("pointermove", (event) => {
      const rect = el.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;

      gsap.to(el, {
        x: x * strength,
        y: y * strength,
        duration: 0.6,
        ease: "power3.out",
      });
    });

    el.addEventListener("pointerleave", () => {
      gsap.to(el, {
        x: 0,
        y: 0,
        duration: 0.8,
        ease: "elastic.out(1, 0.4)",
      });
    });
  });
}

/* ==========================================================================
   Service card spotlight
   ========================================================================== */
function setupServiceSpotlight() {
  if (!finePointer) return;

  $$("[data-service]").forEach((card) => {
    card.addEventListener("pointermove", (event) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      card.style.setProperty("--my", `${event.clientY - rect.top}px`);
    });
  });
}

/* ==========================================================================
   Process timeline
   ========================================================================== */
function setupProcess() {
  const steps = $$("[data-step]");
  const bar = $("[data-steps-progress]");
  const stepsWrap = $("[data-steps]");

  if (!steps.length || !stepsWrap) return;

  if (reduceMotion) {
    steps.forEach((step) => step.classList.add("is-active"));
    if (bar) bar.style.transform = "scaleY(1)";
    return;
  }

  gsap.from(steps, {
    y: 28,
    opacity: 0,
    duration: 0.9,
    stagger: 0.1,
    ease: "power3.out",
    scrollTrigger: {
      trigger: stepsWrap,
      start: "top 82%",
      once: true,
    },
  });

  ScrollTrigger.create({
    trigger: stepsWrap,
    start: "top 72%",
    end: "bottom 58%",
    scrub: true,
    onUpdate: (self) => {
      if (bar) bar.style.transform = `scaleY(${self.progress})`;

      const activeIndex = Math.floor(self.progress * steps.length + 0.12);
      steps.forEach((step, index) => {
        step.classList.toggle("is-active", index <= activeIndex && self.progress > 0.02);
      });
    },
  });
}

/* ==========================================================================
   Horizontal work gallery (home only)
   ========================================================================== */
function setupWorkGallery() {
  const track = $("[data-work-track]");
  const section = $(".work");

  if (!track || !section || reduceMotion) return;

  const mm = gsap.matchMedia();

  mm.add("(min-width: 900px)", () => {
    const getDistance = () => Math.max(0, track.scrollWidth - window.innerWidth);

    const tween = gsap.to(track, {
      x: () => -getDistance(),
      ease: "none",
      scrollTrigger: {
        trigger: section,
        start: "top top",
        end: () => `+=${getDistance() + window.innerHeight * 0.35}`,
        pin: true,
        scrub: 0.8,
        anticipatePin: 1,
        invalidateOnRefresh: true,
      },
    });

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
      gsap.set(track, { clearProps: "transform" });
    };
  });
}

/* ==========================================================================
   Contact form (mailto)
   ========================================================================== */
function setupContactForm() {
  const form = $("[data-contact-form]");
  if (!form) return;

  const status = $("[data-form-status]", form);
  const serviceSelect = form.elements.service;
  const message = form.elements.message;

  /* Prefill from ?package= or ?service= */
  const params = new URLSearchParams(window.location.search);
  const preset = params.get("package") || params.get("service");

  if (preset && serviceSelect) {
    const clean = preset.trim();
    const match = Array.from(serviceSelect.options).find(
      (option) => option.value.toLowerCase() === clean.toLowerCase()
    );

    if (match) {
      serviceSelect.value = match.value;
    } else if (clean) {
      const option = new Option(clean, clean, true, true);
      serviceSelect.add(option);
      serviceSelect.value = clean;
    }

    if (message && !message.value.trim()) {
      message.value = `Hi SahoraTech, I'd like to talk about ${serviceSelect.value}.`;
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = form.elements.name?.value.trim() ?? "";
    const email = form.elements.email?.value.trim() ?? "";
    const service = form.elements.service?.value ?? "";
    const budget = form.elements.budget?.value ?? "";
    const text = form.elements.message?.value.trim() ?? "";

    const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (!name || !emailValid || !text) {
      if (status) {
        status.textContent = "Please add your name, a valid email and a short message.";
        status.classList.add("is-error");
      }
      return;
    }

    const subject = `Project inquiry — ${name}`;
    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Service: ${service}`,
      budget ? `Budget: ${budget}` : "",
      "",
      text,
    ]
      .filter((line) => line !== "")
      .join("\n");

    window.location.href = `mailto:sahoratech@gmail.com?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    if (status) {
      status.textContent =
        "Opening your email app… If nothing happens, write to sahoratech@gmail.com.";
      status.classList.remove("is-error");
    }

    form.reset();
  });
}

/* ==========================================================================
   Placeholder case-study links
   ========================================================================== */
function setupCaseStudyToast() {
  const toast = $("[data-toast]");
  const toastText = $("[data-toast-text]");
  const links = $$("[data-case-study]");
  let timer = 0;

  links.forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();

      const project = link.closest("[data-project], [data-work-card]");
      const title = project?.querySelector("h3")?.textContent?.trim();

      if (toastText) {
        toastText.textContent = title
          ? `${title} — full case study coming soon.`
          : "Full case study coming soon.";
      }

      if (toast) {
        toast.classList.add("is-visible");
        window.clearTimeout(timer);
        timer = window.setTimeout(() => toast.classList.remove("is-visible"), 4500);
      }
    });
  });
}
