/**
 * Main Portfolio Controller
 * Handles Theme, Bilingual I18N (EN/AR + RTL/LTR), Quick-Scan Mode,
 * Mouse Spotlight Glow, Scroll Progress, Filtering, Architecture Flow,
 * Resume Modal, Toast Notifications, and Contact Form.
 */
const WEB3FORMS_ACCESS_KEY = ""; // Add your Web3Forms key here to enable direct API delivery

(function () {
  "use strict";

  const STORAGE_THEME = "zm_theme";
  const STORAGE_LANG = "zm_lang";

  let currentLang = "en";
  let currentTheme = "dark";
  let typewriter = null;
  let terminal = null;
  let lastFocusedEl = null;

  function getNestedValue(obj, path) {
    return path.split(".").reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
  }

  function showToast(message) {
    const container = document.getElementById("toastContainer");
    if (!container || !message) return;

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(8px)";
      toast.style.transition = "opacity 220ms ease, transform 220ms ease";
      setTimeout(() => toast.remove(), 240);
    }, 3000);
  }

  /* ========================================================================
     Theme Management
     ======================================================================== */
  function applyTheme(theme) {
    currentTheme = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", currentTheme);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute("content", currentTheme === "light" ? "#f4f7fb" : "#090d16");
    }
    try {
      localStorage.setItem(STORAGE_THEME, currentTheme);
    } catch (_) {}
  }

  function initTheme() {
    let saved = "dark";
    try {
      saved = localStorage.getItem(STORAGE_THEME) || "dark";
    } catch (_) {}
    applyTheme(saved);

    const btn = document.getElementById("themeToggle");
    if (btn) {
      btn.addEventListener("click", () => {
        applyTheme(currentTheme === "dark" ? "light" : "dark");
      });
    }
  }

  /* ========================================================================
     Language & RTL/LTR Management
     ======================================================================== */
  function applyLanguage(lang) {
    const i18n = window.PORTFOLIO_I18N || {};
    currentLang = lang === "ar" ? "ar" : "en";
    const dict = i18n[currentLang] || i18n.en;
    if (!dict) return;

    document.documentElement.lang = currentLang;
    document.documentElement.dir = currentLang === "ar" ? "rtl" : "ltr";

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      const val = getNestedValue(dict, key);
      if (typeof val === "string") {
        el.textContent = val;
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      const val = getNestedValue(dict, key);
      if (typeof val === "string") {
        el.setAttribute("placeholder", val);
      }
    });

    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      const key = el.getAttribute("data-i18n-aria");
      const val = getNestedValue(dict, key);
      if (typeof val === "string") {
        el.setAttribute("aria-label", val);
      }
    });

    document.querySelectorAll("[data-i18n-content]").forEach((el) => {
      const key = el.getAttribute("data-i18n-content");
      const val = getNestedValue(dict, key);
      if (typeof val === "string") {
        el.setAttribute("content", val);
      }
    });

    // Swap Oxygen Consulting screenshot to match active language
    const oxygenImg = document.getElementById("oxygenScreenshot");
    if (oxygenImg) {
      const targetSrc = currentLang === "ar"
        ? oxygenImg.getAttribute("data-src-ar")
        : oxygenImg.getAttribute("data-src-en");
      if (targetSrc) oxygenImg.setAttribute("src", targetSrc);
    }

    if (typewriter && dict.hero && Array.isArray(dict.hero.typewriter)) {
      typewriter.setPhrases(dict.hero.typewriter);
    }

    if (terminal) {
      terminal.setLanguage(currentLang);
    }

    try {
      localStorage.setItem(STORAGE_LANG, currentLang);
    } catch (_) {}
  }

  function initLanguage() {
    let saved = "en";
    try {
      saved = localStorage.getItem(STORAGE_LANG) || "en";
    } catch (_) {}
    applyLanguage(saved);

    const langBtn = document.getElementById("langToggle");
    if (langBtn) {
      langBtn.addEventListener("click", () => {
        applyLanguage(currentLang === "en" ? "ar" : "en");
      });
    }
  }

  /* ========================================================================
     Recruiter 15-Second Quick-Scan Mode
     ======================================================================== */
  function initQuickScan() {
    const toggleBtn = document.getElementById("quickScanToggle");
    const exitBtn = document.getElementById("exitQuickScanBtn");
    if (!toggleBtn) return;

    const setQuickScan = (active) => {
      document.body.classList.toggle("quick-scan-mode", active);
      toggleBtn.setAttribute("aria-pressed", active ? "true" : "false");

      // Ensure all visible flagship cards and contact cards are revealed immediately
      document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));

      const dict = (window.PORTFOLIO_I18N && window.PORTFOLIO_I18N[currentLang]) || {};
      if (dict.quickScan) {
        showToast(active ? dict.quickScan.activatedToast : dict.quickScan.deactivatedToast);
      }

      if (active) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    };

    toggleBtn.addEventListener("click", () => {
      const isCurrentlyActive = document.body.classList.contains("quick-scan-mode");
      setQuickScan(!isCurrentlyActive);
    });

    if (exitBtn) {
      exitBtn.addEventListener("click", () => setQuickScan(false));
    }
  }

  /* ========================================================================
     Mouse Spotlight Glow & Magnetic Buttons
     ======================================================================== */
  function initSpotlightAndMagnetics() {
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reducedMotion) return;

    const cards = Array.from(document.querySelectorAll(".spotlight-card"));
    let rafPending = false;
    let lastX = -1000;
    let lastY = -1000;

    const updateCards = () => {
      rafPending = false;
      for (const card of cards) {
        const rect = card.getBoundingClientRect();
        if (rect.bottom < -120 || rect.top > window.innerHeight + 120) continue;
        card.style.setProperty("--mouse-x", `${lastX - rect.left}px`);
        card.style.setProperty("--mouse-y", `${lastY - rect.top}px`);
      }
    };

    window.addEventListener(
      "pointermove",
      (e) => {
        lastX = e.clientX;
        lastY = e.clientY;
        if (!rafPending) {
          rafPending = true;
          requestAnimationFrame(updateCards);
        }
      },
      { passive: true }
    );

    document.querySelectorAll(".magnetic-btn").forEach((btn) => {
      btn.addEventListener("pointermove", (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.14;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.14;
        btn.style.transform = `translate(${dx.toFixed(1)}px, ${(dy - 2).toFixed(1)}px)`;
      });
      btn.addEventListener("pointerleave", () => {
        btn.style.transform = "";
      });
    });
  }

  /* ========================================================================
     Neon Scroll Progress Bar, Active Nav Spy & Scroll Reveal
     ======================================================================== */
  function initScrollAndReveal() {
    let scrollRaf = false;
    const updateScrollProgress = () => {
      scrollRaf = false;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      document.documentElement.style.setProperty("--scroll-progress", ratio.toFixed(4));
    };

    window.addEventListener(
      "scroll",
      () => {
        if (!scrollRaf) {
          scrollRaf = true;
          requestAnimationFrame(updateScrollProgress);
        }
      },
      { passive: true }
    );
    updateScrollProgress();

    // Scroll Reveal
    const revealEls = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
      const revealObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
      );
      revealEls.forEach((el) => revealObserver.observe(el));

      // Section Spy
      const navLinks = document.querySelectorAll(".desktop-nav .nav-link");
      const sections = document.querySelectorAll("main section[id]");
      const spyObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = entry.target.getAttribute("id");
            navLinks.forEach((link) => {
              link.classList.toggle("is-active", link.getAttribute("data-section") === id);
            });
          });
        },
        { rootMargin: "-35% 0px -55% 0px" }
      );
      sections.forEach((sec) => spyObserver.observe(sec));
    } else {
      revealEls.forEach((el) => el.classList.add("is-visible"));
    }
  }

  /* ========================================================================
     Project Filtering & Interactive Architecture Flow Drawers
     ======================================================================== */
  function initProjects() {
    const filterBtns = document.querySelectorAll(".filter-tab");
    const cards = document.querySelectorAll(".project-card");

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-filter");
        filterBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", active ? "true" : "false");
        });

        cards.forEach((card) => {
          const cat = card.getAttribute("data-category");
          const show = filter === "all" || cat === filter;
          card.classList.toggle("is-hidden", !show);
          if (show) card.classList.add("is-visible");
        });
      });
    });

    document.querySelectorAll(".arch-flow-toggle").forEach((toggle) => {
      toggle.addEventListener("click", () => {
        const drawer = toggle.nextElementSibling;
        if (!drawer) return;
        const expanded = toggle.getAttribute("aria-expanded") === "true";
        toggle.setAttribute("aria-expanded", expanded ? "false" : "true");
        drawer.classList.toggle("is-open", !expanded);
      });
    });
  }

  /* ========================================================================
     Mobile Drawer
     ======================================================================== */
  function initMobileDrawer() {
    const openBtn = document.getElementById("mobileMenuBtn");
    const closeBtn = document.getElementById("closeDrawerBtn");
    const drawer = document.getElementById("mobileDrawer");
    const backdrop = document.getElementById("drawerBackdrop");
    if (!openBtn || !drawer || !backdrop) return;

    const setOpen = (open) => {
      drawer.classList.toggle("is-open", open);
      drawer.setAttribute("aria-hidden", open ? "false" : "true");
      openBtn.setAttribute("aria-expanded", open ? "true" : "false");
      backdrop.hidden = !open;
    };

    openBtn.addEventListener("click", () => setOpen(true));
    if (closeBtn) closeBtn.addEventListener("click", () => setOpen(false));
    backdrop.addEventListener("click", () => setOpen(false));

    drawer.querySelectorAll("a, button.open-cv-modal").forEach((el) => {
      el.addEventListener("click", () => setOpen(false));
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && drawer.classList.contains("is-open")) {
        setOpen(false);
        openBtn.focus();
      }
    });
  }

  /* ========================================================================
     Built-In Resume Preview Modal
     ======================================================================== */
  function initCvModal() {
    const modal = document.getElementById("cvModal");
    const closeBtn = document.getElementById("closeCvModalBtn");
    if (!modal) return;

    const openModal = (trigger) => {
      lastFocusedEl = trigger || document.activeElement;
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      if (closeBtn) closeBtn.focus();
    };

    const closeModal = () => {
      modal.hidden = true;
      document.body.style.overflow = "";
      if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
        lastFocusedEl.focus();
      }
    };

    document.querySelectorAll(".open-cv-modal").forEach((btn) => {
      btn.addEventListener("click", () => openModal(btn));
    });

    if (closeBtn) closeBtn.addEventListener("click", closeModal);

    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) {
        closeModal();
      }
    });
  }

  /* ========================================================================
     Copy Email & Contact Form Handler
     ======================================================================== */
  function initContact() {
    const copyBtn = document.getElementById("copyEmailBtn");
    if (copyBtn) {
      copyBtn.addEventListener("click", async () => {
        const email = "zaidmagil1@gmail.com";
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(email);
          } else {
            const ta = document.createElement("textarea");
            ta.value = email;
            ta.style.position = "fixed";
            ta.style.opacity = "0";
            document.body.appendChild(ta);
            ta.select();
            document.execCommand("copy");
            ta.remove();
          }
          const dict = (window.PORTFOLIO_I18N && window.PORTFOLIO_I18N[currentLang]) || {};
          showToast((dict.contact && dict.contact.copiedToast) || `Copied: ${email}`);
        } catch (_) {
          showToast(email);
        }
      });
    }

    const form = document.getElementById("contactForm");
    const successBox = document.getElementById("contactSuccess");
    const submitBtn = document.getElementById("contactSubmitBtn");
    const fallbackMailto = document.getElementById("fallbackMailtoLink");
    const resetBtn = document.getElementById("resetContactFormBtn");

    if (!form || !successBox) return;

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = (document.getElementById("contactName")?.value || "").trim();
      const email = (document.getElementById("contactEmail")?.value || "").trim();
      const subject = (document.getElementById("contactSubject")?.value || "").trim();
      const message = (document.getElementById("contactMessage")?.value || "").trim();

      if (!name || !email || !subject || !message) return;

      const mailtoHref =
        `mailto:zaidmagil1@gmail.com?subject=${encodeURIComponent(subject)}` +
        `&body=${encodeURIComponent(`From: ${name} (${email})\n\n${message}`)}`;

      if (fallbackMailto) {
        fallbackMailto.setAttribute("href", mailtoHref);
      }

      const dict = (window.PORTFOLIO_I18N && window.PORTFOLIO_I18N[currentLang]) || {};
      const btnSpan = submitBtn ? submitBtn.querySelector("span") : null;
      const originalBtnText = btnSpan ? btnSpan.textContent : "";

      if (WEB3FORMS_ACCESS_KEY) {
        if (submitBtn) submitBtn.disabled = true;
        if (btnSpan && dict.contact) btnSpan.textContent = dict.contact.sendingBtn;

        try {
          const resp = await fetch("https://api.web3forms.com/submit", {
            method: "POST",
            headers: { "Content-Type": "application/json", Accept: "application/json" },
            body: JSON.stringify({
              access_key: WEB3FORMS_ACCESS_KEY,
              name,
              email,
              subject,
              message
            })
          });
          if (!resp.ok) throw new Error("Network error");
        } catch (_) {
          window.location.href = mailtoHref;
        } finally {
          if (submitBtn) submitBtn.disabled = false;
          if (btnSpan) btnSpan.textContent = originalBtnText;
        }
      } else {
        window.location.href = mailtoHref;
      }

      form.hidden = true;
      successBox.hidden = false;
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        form.reset();
        successBox.hidden = true;
        form.hidden = false;
      });
    }
  }

  /* ========================================================================
     Bootstrap
     ======================================================================== */
  document.addEventListener("DOMContentLoaded", () => {
    if (window.TypewriterController) {
      typewriter = new window.TypewriterController("typewriterText");
    }
    if (window.DeveloperTerminal) {
      terminal = new window.DeveloperTerminal();
    }

    initTheme();
    initLanguage();
    initQuickScan();
    initSpotlightAndMagnetics();
    initScrollAndReveal();
    initProjects();
    initMobileDrawer();
    initCvModal();
    initContact();
  });
})();
