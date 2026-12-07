/**
 * Main Portfolio Controller (Upgraded)
 * Coordinates: Intro Preloader, View Transitions Theme Toggle, Bilingual I18N,
 * Hero Portrait 3D Tilt & Parallax, Amman Live Clock, Project 3D Tilt,
 * Animated SVG Architecture Flow, Numeric Count-Up, Live GitHub Pulse,
 * Custom Cursor System, Command Palette, Quick-Scan Mode, CV Modal & Contact.
 */
const WEB3FORMS_ACCESS_KEY = ""; // Add your Web3Forms key here to enable direct API delivery

(function () {
  "use strict";

  const STORAGE_THEME = "zm_theme";
  const STORAGE_LANG = "zm_lang";
  const STORAGE_INTRO = "zm_intro_seen";
  const STORAGE_PULSE = "zm_github_pulse_v1";
  const PULSE_TTL_MS = 60 * 60 * 1000; // 1 hour

  let currentLang = "en";
  let currentTheme = "dark";
  let typewriter = null;
  let terminal = null;
  let lastFocusedEl = null;
  let pulseSnapshot = {
    repos: 11,
    stars: 0,
    pushedAt: new Date().toISOString(),
    source: "static"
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
     Hero Portrait: Grayscale-to-Color, 3D Tilt (8deg) & 0.15x Parallax
     ======================================================================== */
  function initHeroPortrait() {
    const img = document.getElementById("heroPortraitImg");
    const stage = document.getElementById("portraitStage");
    const glare = document.getElementById("portraitGlare");

    if (img) {
      if (reducedMotion) {
        img.classList.add("is-colorized");
      } else if ("IntersectionObserver" in window) {
        const io = new IntersectionObserver(
          (entries, obs) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                img.classList.add("is-colorized");
                obs.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.25 }
        );
        io.observe(img);
      } else {
        img.classList.add("is-colorized");
      }
    }

    if (!stage || !isFinePointer || reducedMotion || window.innerWidth <= 920) return;

    let cachedRect = null;
    let tiltRaf = false;
    let mx = 0;
    let my = 0;

    stage.addEventListener("pointerenter", () => {
      cachedRect = stage.getBoundingClientRect();
    });

    stage.addEventListener(
      "pointermove",
      (e) => {
        if (!cachedRect) cachedRect = stage.getBoundingClientRect();
        mx = (e.clientX - cachedRect.left) / cachedRect.width;
        my = (e.clientY - cachedRect.top) / cachedRect.height;

        if (!tiltRaf) {
          tiltRaf = true;
          requestAnimationFrame(() => {
            tiltRaf = false;
            const rotY = (mx - 0.5) * 16; // max ±8deg
            const rotX = (0.5 - my) * 16;
            stage.style.transform = `rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
            if (glare) {
              glare.style.setProperty("--glare-x", `${(mx * 100).toFixed(1)}%`);
              glare.style.setProperty("--glare-y", `${(my * 100).toFixed(1)}%`);
            }
          });
        }
      },
      { passive: true }
    );

    stage.addEventListener("pointerleave", () => {
      cachedRect = null;
      stage.style.transform = "";
    });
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
      window.scrollTo({ top: 0, behavior: "smooth" });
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

    // 3D tilt (max 6deg) on .tilt-card using cached rect on pointerenter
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
              const rotY = (cx - 0.5) * 12; // max ±6deg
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
     Scroll Progress, Portrait Parallax (0.15x), Active Nav & Reveals
     ======================================================================== */
  function initScrollAndReveal() {
    const parallaxEl = document.getElementById("heroPortraitParallax");
    const allowParallax = Boolean(parallaxEl && isFinePointer && !reducedMotion && window.innerWidth > 920);
    let scrollRaf = false;

    const updateOnScroll = () => {
      scrollRaf = false;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
      document.documentElement.style.setProperty("--scroll-progress", ratio.toFixed(4));

      if (allowParallax) {
        const offset = Math.min(90, window.scrollY * 0.15);
        parallaxEl.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
      }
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
     Numeric Count-Up Observer
     ======================================================================== */
  function animateCount(el) {
    const target = parseFloat(el.getAttribute("data-count-to") || "0");
    const decimals = parseInt(el.getAttribute("data-decimals") || "0", 10);
    const suffix = el.getAttribute("data-suffix") || "";

    if (reducedMotion) {
      el.textContent = target.toFixed(decimals) + suffix;
      return;
    }

    const duration = 900;
    const start = performance.now();

    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = target * eased;
      el.textContent = val.toFixed(decimals) + suffix;
      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target.toFixed(decimals) + suffix;
      }
    };
    requestAnimationFrame(step);
  }

  function initCountUps() {
    const els = document.querySelectorAll("[data-count-to]");
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => animateCount(el));
      return;
    }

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
     Project Filtering & Animated SVG Architecture Flow Drawers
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

  /* ========================================================================
     Live Engineering Pulse (GitHub API + 1h Cache + Static Fallback)
     ======================================================================== */
  function renderPulseText() {
    const reposEl = document.getElementById("pulseReposVal");
    const starsEl = document.getElementById("pulseStarsVal");
    const pushEl = document.getElementById("pulseLastPushVal");
    const srcEl = document.getElementById("pulseSourceLabel");
    const dict = (window.PORTFOLIO_I18N && window.PORTFOLIO_I18N[currentLang] && window.PORTFOLIO_I18N[currentLang].pulse) || null;
    if (!dict) return;

    if (reposEl) {
      reposEl.setAttribute("data-count-to", String(pulseSnapshot.repos));
      reposEl.textContent = String(pulseSnapshot.repos);
    }
    if (starsEl) {
      starsEl.setAttribute("data-count-to", String(pulseSnapshot.stars));
      starsEl.textContent = String(pulseSnapshot.stars);
    }
    if (pushEl && pulseSnapshot.pushedAt) {
      const diffMs = Math.max(0, Date.now() - new Date(pulseSnapshot.pushedAt).getTime());
      const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      if (days <= 0) {
        pushEl.textContent = dict.pushedToday;
      } else if (days === 1) {
        pushEl.textContent = dict.pushedYesterday;
      } else {
        pushEl.textContent = dict.pushedDaysAgo.replace("{n}", String(days));
      }
    }
    if (srcEl) {
      if (pulseSnapshot.source === "live") srcEl.textContent = dict.sourceLive;
      else if (pulseSnapshot.source === "cached") srcEl.textContent = dict.sourceCached;
      else srcEl.textContent = dict.sourceStatic;
    }
  }

  async function initEngineeringPulse() {
    try {
      const raw = localStorage.getItem(STORAGE_PULSE);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.ts && Date.now() - parsed.ts < PULSE_TTL_MS) {
          pulseSnapshot = {
            repos: parsed.repos,
            stars: parsed.stars,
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

      const totalStars = Array.isArray(repos)
        ? repos.reduce((sum, r) => sum + (Number(r.stargazers_count) || 0), 0)
        : 0;
      const latestPush =
        Array.isArray(repos) && repos.length > 0 && repos[0].pushed_at
          ? repos[0].pushed_at
          : new Date().toISOString();

      pulseSnapshot = {
        repos: Number(user.public_repos) || (Array.isArray(repos) ? repos.length : 11),
        stars: totalStars,
        pushedAt: latestPush,
        source: "live"
      };

      try {
        localStorage.setItem(
          STORAGE_PULSE,
          JSON.stringify({
            ts: Date.now(),
            repos: pulseSnapshot.repos,
            stars: pulseSnapshot.stars,
            pushedAt: pulseSnapshot.pushedAt
          })
        );
      } catch (_) {}
    } catch (_) {
      pulseSnapshot.source = "static";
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
     Copy Email & Contact Form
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

  function initContact() {
    const copyBtn = document.getElementById("copyEmailBtn");
    if (copyBtn) {
      copyBtn.addEventListener("click", copyEmailToClipboard);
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

      if (fallbackMailto) fallbackMailto.setAttribute("href", mailtoHref);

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
