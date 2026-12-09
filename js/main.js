/**
 * Main Portfolio Controller
 * Coordinates: Intro Preloader, View Transitions Theme Toggle, Bilingual I18N,
 * Hero Portrait Loading/Error State, Amman Live Clock, Project 3D Tilt,
 * Animated SVG Architecture Flow, Accessible Architecture Details Modal,
 * Request Live Demo Flow, Numeric Count-Up, Live GitHub Pulse,
 * Custom Cursor System, Command Palette, Quick-Scan Mode, CV Modal & Contact Validation.
 */
const FORM_ENDPOINT = "{{FORM_ENDPOINT}}"; // Formspree or Web3Forms endpoint
const GRADUATION_DATE = "{{GRADUATION_DATE}}"; // Falls back to "September 2025" / "سبتمبر 2025"
const CERTIFICATE_URL = "{{CERTIFICATE_URL}}"; // Optional training certificate URL

(function () {
  "use strict";

  const STORAGE_THEME = "zm_theme";
  const STORAGE_LANG = "zm_lang";
  const STORAGE_INTRO = "zm_intro_seen";
  const STORAGE_PULSE = "zm_github_pulse_v2";
  const PULSE_TTL_MS = 60 * 60 * 1000; // 1 hour

  let currentLang = "en";
  let currentTheme = "dark";
  let typewriter = null;
  let terminal = null;
  let lastFocusedEl = null;
  let activeArchProjectId = null;

  let pulseSnapshot = {
    repos: null,
    pushedAt: null,
    source: "fallback"
  };

  const isFinePointer = window.matchMedia("(pointer: fine) and (hover: hover)").matches;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
     Intro Preloader (< 1.2s, skipped on repeat visits)
     ======================================================================== */
  function initPreloader() {
    const overlay = document.getElementById("introPreloader");
    const textEl = document.getElementById("preloaderText");
    if (!overlay || document.documentElement.classList.contains("skip-preloader")) {
      if (overlay) overlay.remove();
      return;
    }

    const fullText = (textEl && textEl.textContent.trim()) || "ZAID HASAN MUAIQL";
    if (textEl) {
      textEl.textContent = "";
      Array.from(fullText).forEach((ch, idx) => {
        const span = document.createElement("span");
        span.className = "preloader-char";
        span.textContent = ch === " " ? "\u00A0" : ch;
        textEl.appendChild(span);
        setTimeout(() => span.classList.add("is-in"), idx * 24);
      });
    }

    setTimeout(() => {
      overlay.classList.add("is-lifting");
      try {
        localStorage.setItem(STORAGE_INTRO, "1");
      } catch (_) {}
      setTimeout(() => overlay.remove(), 480);
    }, 680);
  }

  /* ========================================================================
     Theme Management + View Transitions API Circular Reveal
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

  function toggleThemeWithTransition(event) {
    const nextTheme = currentTheme === "dark" ? "light" : "dark";
    if (!document.startViewTransition || reducedMotion) {
      applyTheme(nextTheme);
      return;
    }

    const x = event && typeof event.clientX === "number" && event.clientX > 0 ? event.clientX : window.innerWidth / 2;
    const y = event && typeof event.clientY === "number" && event.clientY > 0 ? event.clientY : window.innerHeight / 2;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const transition = document.startViewTransition(() => {
      applyTheme(nextTheme);
    });

    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`
            ]
          },
          {
            duration: 480,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)"
          }
        );
      })
      .catch(() => {});
  }

  function initTheme() {
    let saved = "dark";
    try {
      saved = localStorage.getItem(STORAGE_THEME) || "dark";
    } catch (_) {}
    applyTheme(saved);

    const btn = document.getElementById("themeToggle");
    if (btn) {
      btn.addEventListener("click", (e) => toggleThemeWithTransition(e));
    }
  }

  /* ========================================================================
     Language, URL ?lang=, Dynamic OG Image & RTL/LTR Management
     ======================================================================== */
  function applyLanguage(lang) {
    const i18n = window.PORTFOLIO_I18N || {};
    currentLang = lang === "ar" ? "ar" : "en";
    const dict = i18n[currentLang] || i18n.en;
    if (!dict) return;

    document.documentElement.lang = currentLang;
    document.documentElement.dir = currentLang === "ar" ? "rtl" : "ltr";

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const val = getNestedValue(dict, el.getAttribute("data-i18n"));
      if (typeof val === "string") el.textContent = val;
    });

    // Apply optional {{GRADUATION_DATE}} override if configured
    const gradEl = document.getElementById("graduationDateEl");
    if (gradEl && GRADUATION_DATE && GRADUATION_DATE !== "{{GRADUATION_DATE}}") {
      gradEl.textContent = GRADUATION_DATE;
    }

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const val = getNestedValue(dict, el.getAttribute("data-i18n-placeholder"));
      if (typeof val === "string") el.setAttribute("placeholder", val);
    });

    document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
      const val = getNestedValue(dict, el.getAttribute("data-i18n-aria"));
      if (typeof val === "string") el.setAttribute("aria-label", val);
    });

    document.querySelectorAll("[data-i18n-alt]").forEach((el) => {
      const val = getNestedValue(dict, el.getAttribute("data-i18n-alt"));
      if (typeof val === "string") el.setAttribute("alt", val);
    });

    document.querySelectorAll("[data-i18n-content]").forEach((el) => {
      const val = getNestedValue(dict, el.getAttribute("data-i18n-content"));
      if (typeof val === "string") el.setAttribute("content", val);
    });

    // Dynamic OG Image per language
    const ogImg = `https://zaidmaqel.github.io/assets/og-${currentLang}.png`;
    const ogMeta = document.getElementById("ogImageMeta");
    const twMeta = document.getElementById("twitterImageMeta");
    if (ogMeta) ogMeta.setAttribute("content", ogImg);
    if (twMeta) twMeta.setAttribute("content", ogImg);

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
    if (terminal) terminal.setLanguage(currentLang);
    if (window.CustomCursorSystem) window.CustomCursorSystem.setLanguage(currentLang);
    if (window.CommandPalette) window.CommandPalette.setLanguage(currentLang);

    updateAmmanClock();
    renderPulseText();

    // Re-render active architecture modal if open
    if (activeArchProjectId) {
      renderArchModalContent(activeArchProjectId);
    }

    // Re-translate visible inline contact errors if any are currently shown
    refreshVisibleContactErrors();

    try {
      localStorage.setItem(STORAGE_LANG, currentLang);
    } catch (_) {}
  }

  function initLanguage() {
    let initial = "en";
    try {
      const params = new URLSearchParams(window.location.search);
      const qLang = params.get("lang");
      if (qLang === "ar" || qLang === "en") {
        initial = qLang;
      } else {
        initial = localStorage.getItem(STORAGE_LANG) || "en";
      }
    } catch (_) {}
    applyLanguage(initial);

    const langBtn = document.getElementById("langToggle");
    if (langBtn) {
      langBtn.addEventListener("click", () => {
        applyLanguage(currentLang === "en" ? "ar" : "en");
      });
    }
  }

  /* ========================================================================
     Amman Live Availability Clock (Asia/Amman)
     ======================================================================== */
  function updateAmmanClock() {
    const el = document.getElementById("ammanTimeValue");
    if (!el) return;
    try {
      const locale = currentLang === "ar" ? "ar-JO" : "en-GB";
      const formatted = new Intl.DateTimeFormat(locale, {
        timeZone: "Asia/Amman",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
      }).format(new Date());
      el.textContent = `${formatted} (GMT+3)`;
    } catch (_) {
      el.textContent = "GMT+3";
    }
  }

  /* ========================================================================
     Hero Portrait: Skeleton Loading State & ZM Error Fallback
     ======================================================================== */
  function initHeroPortrait() {
    const frame = document.getElementById("heroPortraitFrame");
    const img = document.getElementById("heroPortraitImg");
    if (!frame || !img) return;

    const markLoaded = () => {
      frame.classList.remove("is-loading");
      frame.classList.remove("has-error");
    };

    const markError = () => {
      frame.classList.remove("is-loading");
      frame.classList.add("has-error");
    };

    if (img.complete) {
      if (img.naturalWidth > 0) markLoaded();
      else markError();
      return;
    }

    img.addEventListener("load", markLoaded, { once: true });
    img.addEventListener("error", markError, { once: true });
  }

  /* ========================================================================
     Recruiter 15-Second Quick-Scan Mode
     ======================================================================== */
  function setQuickScan(active) {
    const toggleBtn = document.getElementById("quickScanToggle");
    document.body.classList.toggle("quick-scan-mode", active);
    if (toggleBtn) toggleBtn.setAttribute("aria-pressed", active ? "true" : "false");

    document.querySelectorAll(".reveal, .line-reveal").forEach((el) => el.classList.add("is-visible"));

    const dict = (window.PORTFOLIO_I18N && window.PORTFOLIO_I18N[currentLang]) || {};
    if (dict.quickScan) {
      showToast(active ? dict.quickScan.activatedToast : dict.quickScan.deactivatedToast);
    }
    if (active) {
      window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
    }
    if (window.CustomCursorSystem) {
      setTimeout(() => window.CustomCursorSystem.refreshMagnetics(), 100);
    }
  }

  function initQuickScan() {
    const toggleBtn = document.getElementById("quickScanToggle");
    const exitBtn = document.getElementById("exitQuickScanBtn");
    if (!toggleBtn) return;

    toggleBtn.addEventListener("click", () => {
      setQuickScan(!document.body.classList.contains("quick-scan-mode"));
    });

    if (exitBtn) {
      exitBtn.addEventListener("click", () => setQuickScan(false));
    }
  }

  /* ========================================================================
     Mouse Spotlight Tracker & Project Card 3D Tilt (6deg max)
     ======================================================================== */
  function initSpotlightAndCardTilt() {
    if (!isFinePointer || reducedMotion) return;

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

    document.querySelectorAll(".tilt-card").forEach((card) => {
      let rect = null;
      let tiltPending = false;
      let cx = 0;
      let cy = 0;

      card.addEventListener("pointerenter", () => {
        rect = card.getBoundingClientRect();
      });

      card.addEventListener(
        "pointermove",
        (e) => {
          if (!rect) rect = card.getBoundingClientRect();
          cx = (e.clientX - rect.left) / rect.width;
          cy = (e.clientY - rect.top) / rect.height;

          if (!tiltPending) {
            tiltPending = true;
            requestAnimationFrame(() => {
              tiltPending = false;
              const rotY = (cx - 0.5) * 12;
              const rotX = (0.5 - cy) * 12;
              card.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-4px)`;
            });
          }
        },
        { passive: true }
      );

      card.addEventListener("pointerleave", () => {
        rect = null;
        card.style.transform = "";
      });
    });
  }

  /* ========================================================================
     Scroll Progress, Active Nav Spy & Reveals
     ======================================================================== */
  function initScrollAndReveal() {
    let scrollRaf = false;

    const updateOnScroll = () => {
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
          requestAnimationFrame(updateOnScroll);
        }
      },
      { passive: true }
    );
    updateOnScroll();

    const revealEls = document.querySelectorAll(".reveal, .line-reveal");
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
     About Stat Counters (data-target, skips on reduced motion, never 0)
     ======================================================================== */
  function animateCount(el) {
    const rawTarget = el.getAttribute("data-target");
    if (!rawTarget) return;
    const target = parseFloat(rawTarget);
    if (Number.isNaN(target) || target <= 0) return;

    const decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    const suffix = el.getAttribute("data-suffix") || "";
    const finalLabel = target.toFixed(decimals) + suffix;

    if (reducedMotion) {
      el.textContent = finalLabel;
      return;
    }

    const duration = 900;
    const start = performance.now();

    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = target * eased;
      if (t < 1) {
        el.textContent = val.toFixed(decimals) + suffix;
        requestAnimationFrame(step);
      } else {
        el.textContent = finalLabel;
      }
    };
    requestAnimationFrame(step);
  }

  function initCountUps() {
    const els = document.querySelectorAll("[data-target]");
    if (els.length === 0 || reducedMotion || !("IntersectionObserver" in window)) return;

    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateCount(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );
    els.forEach((el) => io.observe(el));
  }

  /* ========================================================================
     Project Filtering, Animated Flows, Architecture Modal & Request Demo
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

        if (window.CustomCursorSystem) {
          setTimeout(() => window.CustomCursorSystem.refreshMagnetics(), 80);
        }
      });
    });

    document.querySelectorAll(".arch-flow-toggle").forEach((toggle) => {
      let seqInterval = null;
      let seqTimeouts = [];

      const stopSequence = (drawer) => {
        if (seqInterval) {
          clearInterval(seqInterval);
          seqInterval = null;
        }
        seqTimeouts.forEach((id) => clearTimeout(id));
        seqTimeouts = [];
        drawer.querySelectorAll(".arch-node").forEach((n) => n.classList.remove("is-lit"));
      };

      const runSequence = (drawer) => {
        const nodes = Array.from(drawer.querySelectorAll(".arch-node"));
        if (nodes.length === 0) return;
        const triggerPass = () => {
          nodes.forEach((n) => n.classList.remove("is-lit"));
          nodes.forEach((node, idx) => {
            const tid = setTimeout(() => {
              node.classList.add("is-lit");
            }, idx * 250);
            seqTimeouts.push(tid);
          });
        };
        triggerPass();
        seqInterval = setInterval(triggerPass, Math.max(2000, nodes.length * 250 + 700));
      };

      toggle.addEventListener("click", () => {
        const drawer = toggle.nextElementSibling;
        if (!drawer) return;
        const expanded = toggle.getAttribute("aria-expanded") === "true";
        const willOpen = !expanded;
        toggle.setAttribute("aria-expanded", willOpen ? "true" : "false");
        drawer.classList.toggle("is-open", willOpen);

        if (willOpen && !reducedMotion) {
          runSequence(drawer);
        } else {
          stopSequence(drawer);
        }
      });
    });
  }

  /* Accessible Architecture Details Modal (Focus Trap + Esc + Backdrop + Bilingual) */
  function renderArchModalContent(projectId) {
    const store = window.PROJECT_ARCHITECTURE_DETAILS || {};
    const entry = store[projectId];
    if (!entry) return;
    const data = entry[currentLang] || entry.en;

    const titleEl = document.getElementById("archModalTitle");
    const subEl = document.getElementById("archModalSubtitle");
    const flowEl = document.getElementById("archModalFlow");
    const schemaEl = document.getElementById("archModalSchema");
    const challengesEl = document.getElementById("archModalChallenges");
    const repoLink = document.getElementById("archModalRepoLink");

    if (titleEl) titleEl.textContent = data.title;
    if (subEl) subEl.textContent = data.subtitle;
    if (schemaEl) schemaEl.textContent = data.schema;
    if (repoLink) repoLink.setAttribute("href", entry.repoUrl);

    if (flowEl) {
      flowEl.innerHTML = "";
      data.flow.forEach((step, idx) => {
        const node = document.createElement("span");
        node.className = "arch-node" + (idx === data.flow.length - 1 ? " arch-node-db" : "");
        node.textContent = step;
        flowEl.appendChild(node);

        if (idx < data.flow.length - 1) {
          const arrow = document.createElement("span");
          arrow.className = "arch-arrow";
          arrow.setAttribute("aria-hidden", "true");
          arrow.textContent = "➔";
          flowEl.appendChild(arrow);
        }
      });
    }

    if (challengesEl) {
      challengesEl.innerHTML = "";
      data.challenges.forEach((item) => {
        const li = document.createElement("li");
        li.textContent = item;
        challengesEl.appendChild(li);
      });
    }
  }

  function initArchModal() {
    const modal = document.getElementById("archModal");
    const closeBtn = document.getElementById("closeArchModalBtn");
    if (!modal) return;

    const getFocusables = () =>
      Array.from(modal.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'));

    const openModal = (projectId, trigger) => {
      activeArchProjectId = projectId;
      lastFocusedEl = trigger || document.activeElement;
      renderArchModalContent(projectId);
      modal.hidden = false;
      document.body.style.overflow = "hidden";
      if (closeBtn) closeBtn.focus();
    };

    const closeModal = () => {
      if (modal.hidden) return;
      activeArchProjectId = null;
      modal.hidden = true;
      document.body.style.overflow = "";
      if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
        lastFocusedEl.focus();
      }
    };

    document.querySelectorAll("[data-arch-modal]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-arch-modal");
        if (id) openModal(id, btn);
      });
    });

    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });

    modal.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeModal();
        return;
      }
      if (e.key === "Tab") {
        const focusables = getFocusables();
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });
  }

  /* Request Live Demo -> Smooth Scroll + Subject Prefill + Message Focus */
  function initDemoRequests() {
    document.querySelectorAll("[data-demo-project]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-demo-project");
        const i18n = window.PORTFOLIO_I18N || {};
        const dict = i18n[currentLang] || i18n.en;
        const projItem = dict.projects && dict.projects.items && dict.projects.items[key];
        const projTitle = (projItem && projItem.title) || key;
        const prefix = (dict.projects && dict.projects.demoSubjectPrefix) || "Live demo request: ";

        if (document.body.classList.contains("quick-scan-mode")) {
          setQuickScan(false);
        }

        const form = document.getElementById("contactForm");
        const successBox = document.getElementById("contactSuccess");
        if (form && successBox) {
          successBox.hidden = true;
          form.hidden = false;
        }

        const subjectEl = document.getElementById("contactSubject");
        const messageEl = document.getElementById("contactMessage");
        const contactSec = document.getElementById("contact");

        if (subjectEl) {
          subjectEl.value = `${prefix}${projTitle}`;
          clearFieldError(subjectEl, "contactSubjectError");
        }

        if (contactSec) {
          contactSec.scrollIntoView({
            behavior: reducedMotion ? "auto" : "smooth",
            block: "start"
          });
        }

        if (messageEl) {
          setTimeout(() => {
            messageEl.focus({ preventScroll: true });
          }, reducedMotion ? 10 : 420);
        }
      });
    });
  }

  /* ========================================================================
     Live Engineering Pulse (GitHub API + 1h Cache + Zero-Free Fallback)
     ======================================================================== */
  function formatRelativePush(isoDate, pulseDict) {
    const diffMs = Math.max(0, Date.now() - new Date(isoDate).getTime());
    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);

    if (hours < 1) return pulseDict.pushedJustNow;
    if (hours === 1) return pulseDict.pushedOneHourAgo;
    if (days < 1) return pulseDict.pushedHoursAgo.replace("{n}", String(hours));
    if (days === 1) return pulseDict.pushedYesterday;
    return pulseDict.pushedDaysAgo.replace("{n}", String(days));
  }

  function renderPulseFallbackLink(el, href, label) {
    if (!el) return;
    el.innerHTML = "";
    const a = document.createElement("a");
    a.href = href;
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.className = "pulse-fallback-link";
    a.textContent = label;
    el.appendChild(a);
  }

  function renderPulseText() {
    const reposEl = document.getElementById("pulseReposVal");
    const pushEl = document.getElementById("pulseLastPushVal");
    const srcEl = document.getElementById("pulseSourceLabel");
    const dict = (window.PORTFOLIO_I18N && window.PORTFOLIO_I18N[currentLang] && window.PORTFOLIO_I18N[currentLang].pulse) || null;
    if (!dict) return;

    if (pulseSnapshot.source === "fallback" || pulseSnapshot.repos === null) {
      renderPulseFallbackLink(reposEl, "https://github.com/Zaidmaqel?tab=repositories", dict.visitGithub);
      renderPulseFallbackLink(pushEl, "https://github.com/Zaidmaqel", dict.visitGithub);
      if (srcEl) srcEl.textContent = dict.sourceFallback;
      return;
    }

    if (reposEl) {
      reposEl.textContent = String(pulseSnapshot.repos);
    }
    if (pushEl && pulseSnapshot.pushedAt) {
      pushEl.textContent = formatRelativePush(pulseSnapshot.pushedAt, dict);
    }
    if (srcEl) {
      srcEl.textContent = pulseSnapshot.source === "live" ? dict.sourceLive : dict.sourceCached;
    }
  }

  async function initEngineeringPulse() {
    try {
      const raw = localStorage.getItem(STORAGE_PULSE);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.ts && Date.now() - parsed.ts < PULSE_TTL_MS && typeof parsed.repos === "number") {
          pulseSnapshot = {
            repos: parsed.repos,
            pushedAt: parsed.pushedAt,
            source: "cached"
          };
          renderPulseText();
          return;
        }
      }
    } catch (_) {}

    try {
      const [userRes, reposRes] = await Promise.all([
        fetch("https://api.github.com/users/Zaidmaqel"),
        fetch("https://api.github.com/users/Zaidmaqel/repos?per_page=100&sort=pushed")
      ]);
      if (!userRes.ok || !reposRes.ok) throw new Error("GitHub API error");

      const user = await userRes.json();
      const repos = await reposRes.json();

      const repoCount = typeof user.public_repos === "number"
        ? user.public_repos
        : Array.isArray(repos) ? repos.length : null;
      const latestPush =
        Array.isArray(repos) && repos.length > 0 && repos[0].pushed_at
          ? repos[0].pushed_at
          : null;

      if (repoCount === null || !latestPush) throw new Error("Incomplete GitHub payload");

      pulseSnapshot = {
        repos: repoCount,
        pushedAt: latestPush,
        source: "live"
      };

      try {
        localStorage.setItem(
          STORAGE_PULSE,
          JSON.stringify({
            ts: Date.now(),
            repos: pulseSnapshot.repos,
            pushedAt: pulseSnapshot.pushedAt
          })
        );
      } catch (_) {}
    } catch (_) {
      pulseSnapshot = { repos: null, pushedAt: null, source: "fallback" };
    }

    renderPulseText();
  }

  /* ========================================================================
     Mobile Drawer & CV Modal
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

  function openCvModal(trigger) {
    const modal = document.getElementById("cvModal");
    const closeBtn = document.getElementById("closeCvModalBtn");
    if (!modal) return;
    lastFocusedEl = trigger || document.activeElement;
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    if (closeBtn) closeBtn.focus();
  }

  function initCvModal() {
    const modal = document.getElementById("cvModal");
    const closeBtn = document.getElementById("closeCvModalBtn");
    if (!modal) return;

    const closeModal = () => {
      modal.hidden = true;
      document.body.style.overflow = "";
      if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
        lastFocusedEl.focus();
      }
    };

    document.querySelectorAll(".open-cv-modal").forEach((btn) => {
      btn.addEventListener("click", () => openCvModal(btn));
    });

    if (closeBtn) closeBtn.addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !modal.hidden) closeModal();
    });
  }

  /* ========================================================================
     Copy Email & Accessible Contact Form Validation + Formspree/Mailto
     ======================================================================== */
  async function copyEmailToClipboard() {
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
  }

  function setFieldError(inputEl, errorId, message) {
    const errEl = document.getElementById(errorId);
    if (inputEl) inputEl.setAttribute("aria-invalid", "true");
    if (errEl) errEl.textContent = message;
  }

  function clearFieldError(inputEl, errorId) {
    const errEl = document.getElementById(errorId);
    if (inputEl) inputEl.setAttribute("aria-invalid", "false");
    if (errEl) errEl.textContent = "";
  }

  function validateField(fieldKey) {
    const dict = (window.PORTFOLIO_I18N && window.PORTFOLIO_I18N[currentLang] && window.PORTFOLIO_I18N[currentLang].contact) || {};
    const errs = dict.errors || {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (fieldKey === "name") {
      const el = document.getElementById("contactName");
      const val = (el && el.value.trim()) || "";
      if (val.length < 2) {
        setFieldError(el, "contactNameError", errs.name || "Name required (min 2 chars).");
        return false;
      }
      clearFieldError(el, "contactNameError");
      return true;
    }

    if (fieldKey === "email") {
      const el = document.getElementById("contactEmail");
      const val = (el && el.value.trim()) || "";
      if (!emailRegex.test(val)) {
        setFieldError(el, "contactEmailError", errs.email || "Valid email required.");
        return false;
      }
      clearFieldError(el, "contactEmailError");
      return true;
    }

    if (fieldKey === "subject") {
      const el = document.getElementById("contactSubject");
      const val = (el && el.value.trim()) || "";
      if (val.length < 1) {
        setFieldError(el, "contactSubjectError", errs.subject || "Subject required.");
        return false;
      }
      clearFieldError(el, "contactSubjectError");
      return true;
    }

    if (fieldKey === "message") {
      const el = document.getElementById("contactMessage");
      const val = (el && el.value.trim()) || "";
      if (val.length < 10) {
        setFieldError(el, "contactMessageError", errs.message || "Message required (min 10 chars).");
        return false;
      }
      clearFieldError(el, "contactMessageError");
      return true;
    }
    return true;
  }

  function refreshVisibleContactErrors() {
    const map = [
      ["name", "contactName"],
      ["email", "contactEmail"],
      ["subject", "contactSubject"],
      ["message", "contactMessage"]
    ];
    map.forEach(([key, id]) => {
      const el = document.getElementById(id);
      if (el && el.getAttribute("aria-invalid") === "true") {
        validateField(key);
      }
    });
  }

  function initContact() {
    const copyBtn = document.getElementById("copyEmailBtn");
    if (copyBtn) copyBtn.addEventListener("click", copyEmailToClipboard);

    const form = document.getElementById("contactForm");
    const successBox = document.getElementById("contactSuccess");
    const stateIcon = document.getElementById("contactStateIcon");
    const stateTitle = document.getElementById("contactStateTitle");
    const stateBody = document.getElementById("contactStateBody");
    const submitBtn = document.getElementById("contactSubmitBtn");
    const fallbackMailto = document.getElementById("fallbackMailtoLink");
    const resetBtn = document.getElementById("resetContactFormBtn");

    if (!form || !successBox) return;

    const fieldPairs = [
      ["name", "contactName", "contactNameError"],
      ["email", "contactEmail", "contactEmailError"],
      ["subject", "contactSubject", "contactSubjectError"],
      ["message", "contactMessage", "contactMessageError"]
    ];

    fieldPairs.forEach(([key, inputId, errorId]) => {
      const el = document.getElementById(inputId);
      if (!el) return;
      el.addEventListener("blur", () => validateField(key));
      el.addEventListener("input", () => {
        if (el.getAttribute("aria-invalid") === "true") {
          validateField(key);
        }
      });
    });

    const showResultState = (isError, mailtoHref, customBody) => {
      const dict = (window.PORTFOLIO_I18N && window.PORTFOLIO_I18N[currentLang] && window.PORTFOLIO_I18N[currentLang].contact) || {};
      if (fallbackMailto) fallbackMailto.setAttribute("href", mailtoHref);
      if (stateIcon) {
        stateIcon.textContent = isError ? "!" : "✓";
        stateIcon.classList.toggle("is-error", isError);
      }
      if (stateTitle) stateTitle.textContent = isError ? dict.errorTitle : dict.successTitle;
      if (stateBody) stateBody.textContent = customBody || (isError ? dict.errorBody : dict.successBody);
      form.hidden = true;
      successBox.hidden = false;
    };

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const validResults = fieldPairs.map(([key]) => validateField(key));
      if (validResults.includes(false)) {
        const firstInvalid = form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const name = document.getElementById("contactName").value.trim();
      const email = document.getElementById("contactEmail").value.trim();
      const subject = document.getElementById("contactSubject").value.trim();
      const message = document.getElementById("contactMessage").value.trim();

      const mailtoHref =
        `mailto:zaidmagil1@gmail.com?subject=${encodeURIComponent(subject)}` +
        `&body=${encodeURIComponent(`From: ${name} (${email})\n\n${message}`)}`;

      const dict = (window.PORTFOLIO_I18N && window.PORTFOLIO_I18N[currentLang] && window.PORTFOLIO_I18N[currentLang].contact) || {};
      const btnSpan = submitBtn ? submitBtn.querySelector("span") : null;
      const originalBtnText = btnSpan ? btnSpan.textContent : "";

      const hasEndpoint = Boolean(FORM_ENDPOINT && FORM_ENDPOINT.trim() && FORM_ENDPOINT !== "{{FORM_ENDPOINT}}");

      if (hasEndpoint) {
        if (submitBtn) submitBtn.disabled = true;
        if (btnSpan && dict.sendingBtn) btnSpan.textContent = dict.sendingBtn;

        try {
          form.setAttribute("action", FORM_ENDPOINT);
          const resp = await fetch(FORM_ENDPOINT, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json"
            },
            body: JSON.stringify({ name, email, subject, message })
          });
          if (!resp.ok) throw new Error("Form endpoint error");
          showResultState(false, mailtoHref, dict.successBody);
        } catch (_) {
          window.location.href = mailtoHref;
          showResultState(true, mailtoHref, dict.errorBody);
        } finally {
          if (submitBtn) submitBtn.disabled = false;
          if (btnSpan) btnSpan.textContent = originalBtnText;
        }
      } else {
        window.location.href = mailtoHref;
        showResultState(false, mailtoHref, dict.mailtoSuccessBody);
      }
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        form.reset();
        fieldPairs.forEach(([, inputId, errorId]) => {
          clearFieldError(document.getElementById(inputId), errorId);
        });
        successBox.hidden = true;
        form.hidden = false;
      });
    }
  }

  /* ========================================================================
     Bootstrap
     ======================================================================== */
  document.addEventListener("DOMContentLoaded", () => {
    initPreloader();

    if (window.TypewriterController) {
      typewriter = new window.TypewriterController("typewriterText");
    }
    if (window.DeveloperTerminal) {
      terminal = new window.DeveloperTerminal();
    }

    initTheme();
    initLanguage();
    initHeroPortrait();
    initQuickScan();
    initSpotlightAndCardTilt();
    initScrollAndReveal();
    initCountUps();
    initProjects();
    initArchModal();
    initDemoRequests();
    initMobileDrawer();
    initCvModal();
    initContact();
    initEngineeringPulse();

    updateAmmanClock();
    setInterval(updateAmmanClock, 15000);

    if (window.CustomCursorSystem) {
      window.CustomCursorSystem.init();
      window.CustomCursorSystem.setLanguage(currentLang);
    }

    if (window.CommandPalette) {
      window.CommandPalette.init({
        openCvModal: () => openCvModal(document.activeElement),
        toggleLanguage: () => applyLanguage(currentLang === "en" ? "ar" : "en"),
        toggleTheme: () => toggleThemeWithTransition(null),
        toggleQuickScan: () => setQuickScan(!document.body.classList.contains("quick-scan-mode")),
        setQuickScan: setQuickScan,
        copyEmail: copyEmailToClipboard
      });
      window.CommandPalette.setLanguage(currentLang);
    }
  });
})();
