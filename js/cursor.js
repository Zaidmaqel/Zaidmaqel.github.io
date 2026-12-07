/**
 * Custom Cursor & Magnetic Button System (pointer: fine & hover: hover only)
 * - Two elements: .cursor-dot (6px instant) and .cursor-ring (lerp 0.15)
 * - States: default, hover-link (1.8x, difference), hover-project (96px VIEW/عرض),
 *           hover-text (vertical bar), mousedown (0.8x)
 * - Magnetic buttons ([data-magnetic]): shift toward cursor within 80px radius (max 12px)
 * - Zero layout reads inside requestAnimationFrame; animates only transform & opacity.
 */
(function () {
  "use strict";

  const canUseCustomCursor =
    window.matchMedia("(pointer: fine) and (hover: hover)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!canUseCustomCursor) {
    window.CustomCursorSystem = { setLanguage: function () {}, refreshMagnetics: function () {} };
    return;
  }

  let dotEl = null;
  let ringEl = null;
  let labelEl = null;
  let currentLang = "en";

  let pointerX = -200;
  let pointerY = -200;
  let ringX = -200;
  let ringY = -200;
  let hasMoved = false;

  let currentState = "default";
  let isMouseDown = false;
  let magneticItems = [];
  let cacheTimer = null;

  function cacheMagneticRects() {
    const els = document.querySelectorAll("[data-magnetic]");
    magneticItems = [];
    for (let i = 0; i < els.length; i++) {
      const el = els[i];
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) continue;
      magneticItems.push({
        el: el,
        cx: rect.left + rect.width / 2,
        cy: rect.top + rect.height / 2,
        active: false
      });
    }
  }

  function scheduleRecache() {
    if (cacheTimer) return;
    cacheTimer = setTimeout(() => {
      cacheTimer = null;
      cacheMagneticRects();
    }, 120);
  }

  function getViewLabel() {
    const i18n = window.PORTFOLIO_I18N || {};
    return (i18n[currentLang] && i18n[currentLang].cursor && i18n[currentLang].cursor.view) ||
      (currentLang === "ar" ? "عرض" : "VIEW");
  }

  function updateRingClasses() {
    if (!ringEl) return;
    ringEl.classList.toggle("is-link", currentState === "link");
    ringEl.classList.toggle("is-project", currentState === "project");
    ringEl.classList.toggle("is-text", currentState === "text");
    ringEl.classList.toggle("is-down", isMouseDown);
  }

  function detectTargetState(target) {
    if (!target || typeof target.closest !== "function") return "default";
    if (target.closest(".project-media")) return "project";
    if (target.closest("a, button, [role='button'], [role='tab'], .terminal-chip")) return "link";
    if (target.closest("input, textarea, p, h1, h2, h3, h4, .about-text, .hero-bio, .timeline-desc")) return "text";
    return "default";
  }

  function tick() {
    ringX += (pointerX - ringX) * 0.15;
    ringY += (pointerY - ringY) * 0.15;

    if (hasMoved) {
      dotEl.style.transform = `translate3d(${pointerX}px, ${pointerY}px, 0) translate(-50%, -50%)`;
      ringEl.style.transform = `translate3d(${ringX}px, ${ringY}px, 0) translate(-50%, -50%)`;
    }

    // Magnetic offset calculation using ONLY cached coordinates (zero layout reads in rAF)
    const radius = 80;
    const maxOffset = 12;
    for (let i = 0; i < magneticItems.length; i++) {
      const item = magneticItems[i];
      const dx = pointerX - item.cx;
      const dy = pointerY - item.cy;
      const dist = Math.hypot(dx, dy);

      if (dist < radius && dist > 0.01) {
        const strength = 1 - dist / radius;
        const tx = Math.max(-maxOffset, Math.min(maxOffset, dx * 0.28 * strength));
        const ty = Math.max(-maxOffset, Math.min(maxOffset, dy * 0.28 * strength));
        item.el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
        item.active = true;
      } else if (item.active) {
        item.el.style.transform = "";
        item.active = false;
      }
    }

    requestAnimationFrame(tick);
  }

  function init() {
    document.documentElement.classList.add("has-custom-cursor");

    dotEl = document.createElement("div");
    dotEl.className = "cursor-dot";
    dotEl.setAttribute("aria-hidden", "true");

    ringEl = document.createElement("div");
    ringEl.className = "cursor-ring";
    ringEl.setAttribute("aria-hidden", "true");

    const inner = document.createElement("div");
    inner.className = "cursor-ring-inner";

    labelEl = document.createElement("span");
    labelEl.className = "cursor-label";
    labelEl.textContent = getViewLabel();

    inner.appendChild(labelEl);
    ringEl.appendChild(inner);
    document.body.appendChild(dotEl);
    document.body.appendChild(ringEl);

    cacheMagneticRects();

    window.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType && e.pointerType !== "mouse" && e.pointerType !== "pen") return;
        pointerX = e.clientX;
        pointerY = e.clientY;
        if (!hasMoved) {
          hasMoved = true;
          ringX = pointerX;
          ringY = pointerY;
          dotEl.style.opacity = "1";
          ringEl.style.opacity = "1";
        }
        const nextState = detectTargetState(e.target);
        if (nextState !== currentState) {
          currentState = nextState;
          updateRingClasses();
        }
      },
      { passive: true }
    );

    window.addEventListener("pointerdown", () => {
      isMouseDown = true;
      updateRingClasses();
    });

    window.addEventListener("pointerup", () => {
      isMouseDown = false;
      updateRingClasses();
    });

    document.addEventListener("mouseleave", () => {
      if (dotEl) dotEl.style.opacity = "0";
      if (ringEl) ringEl.style.opacity = "0";
    });

    document.addEventListener("mouseenter", () => {
      if (hasMoved) {
        if (dotEl) dotEl.style.opacity = "1";
        if (ringEl) ringEl.style.opacity = "1";
      }
    });

    window.addEventListener("resize", scheduleRecache, { passive: true });
    window.addEventListener("scroll", scheduleRecache, { passive: true });

    requestAnimationFrame(tick);
  }

  window.CustomCursorSystem = {
    init: init,
    setLanguage: function (lang) {
      currentLang = lang === "ar" ? "ar" : "en";
      if (labelEl) labelEl.textContent = getViewLabel();
    },
    refreshMagnetics: cacheMagneticRects
  };
})();
