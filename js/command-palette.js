/**
 * Command Palette (Ctrl+K / Cmd+K)
 * Glassmorphic quick-search modal for sections, projects, and instant actions.
 */
(function () {
  "use strict";

  let modalEl = null;
  let inputEl = null;
  let listEl = null;
  let activeIndex = 0;
  let filteredItems = [];
  let lastTriggerEl = null;
  let currentLang = "en";
  let handlers = {};

  function getDict() {
    const i18n = window.PORTFOLIO_I18N || {};
    return (i18n[currentLang] && i18n[currentLang].cmdk) || i18n.en.cmdk;
  }

  function buildCatalog() {
    const d = getDict();
    const it = d.items;
    const g = d.groups;

    const jumpToProject = (projectId) => {
      if (document.body.classList.contains("quick-scan-mode") && handlers.setQuickScan) {
        handlers.setQuickScan(false);
      }
      const card = document.getElementById(projectId);
      if (!card) return;
      // Ensure filter is reset to all so card is visible
      const allTab = document.querySelector('.filter-tab[data-filter="all"]');
      if (allTab) allTab.click();
      card.scrollIntoView({ behavior: "smooth", block: "center" });
      const toggle = card.querySelector(".arch-flow-toggle");
      if (toggle && toggle.getAttribute("aria-expanded") !== "true") {
        setTimeout(() => toggle.click(), 350);
      }
    };

    const jumpToSection = (sectionId) => {
      if (
        document.body.classList.contains("quick-scan-mode") &&
        (sectionId === "about" || sectionId === "experience" || sectionId === "skills") &&
        handlers.setQuickScan
      ) {
        handlers.setQuickScan(false);
      }
      const sec = document.getElementById(sectionId);
      if (sec) sec.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    return [
      // Quick Actions
      {
        id: "download-cv",
        group: g.actions,
        icon: "⬇",
        title: it.downloadCv.title,
        sub: it.downloadCv.sub,
        keywords: "download cv pdf resume سيرة تحميل",
        run: () => {
          const link = document.createElement("a");
          link.href = "assets/Zaid-Muaiql-CV.pdf";
          link.download = "Zaid-Muaiql-CV.pdf";
          document.body.appendChild(link);
          link.click();
          link.remove();
        }
      },
      {
        id: "view-cv",
        group: g.actions,
        icon: "📄",
        title: it.viewCv.title,
        sub: it.viewCv.sub,
        keywords: "view preview cv modal resume معاينة السيرة",
        run: () => handlers.openCvModal && handlers.openCvModal()
      },
      {
        id: "switch-lang",
        group: g.actions,
        icon: "🌐",
        title: it.switchLang.title,
        sub: it.switchLang.sub,
        keywords: "arabic english language rtl ltr عربي إنجليزي لغة",
        run: () => handlers.toggleLanguage && handlers.toggleLanguage()
      },
      {
        id: "toggle-theme",
        group: g.actions,
        icon: "◐",
        title: it.toggleTheme.title,
        sub: it.toggleTheme.sub,
        keywords: "dark light theme mode ثيم داكن فاتح مظهر",
        run: () => handlers.toggleTheme && handlers.toggleTheme()
      },
      {
        id: "quick-scan",
        group: g.actions,
        icon: "⚡",
        title: it.quickScan.title,
        sub: it.quickScan.sub,
        keywords: "quick scan recruiter 15s فحص سريع",
        run: () => handlers.toggleQuickScan && handlers.toggleQuickScan()
      },
      {
        id: "copy-email",
        group: g.actions,
        icon: "✉",
        title: it.copyEmail.title,
        sub: it.copyEmail.sub,
        keywords: "copy email mail zaidmagil بريد ايميل نسخ",
        run: () => handlers.copyEmail && handlers.copyEmail()
      },
      {
        id: "open-github",
        group: g.actions,
        icon: "⌘",
        title: it.openGithub.title,
        sub: it.openGithub.sub,
        keywords: "github repo code zaidmaqel جيت هب",
        run: () => window.open("https://github.com/Zaidmaqel", "_blank", "noopener,noreferrer")
      },
      {
        id: "open-linkedin",
        group: g.actions,
        icon: "in",
        title: it.openLinkedin.title,
        sub: it.openLinkedin.sub,
        keywords: "linkedin profile connect لينكدإن",
        run: () => window.open("https://www.linkedin.com/in/zaid-muaiql", "_blank", "noopener,noreferrer")
      },

      // Sections
      {
        id: "sec-about",
        group: g.sections,
        icon: "01",
        title: it.secAbout.title,
        sub: it.secAbout.sub,
        keywords: "about terminal console bio education نبذة طرفية",
        run: () => jumpToSection("about")
      },
      {
        id: "sec-exp",
        group: g.sections,
        icon: "02",
        title: it.secExp.title,
        sub: it.secExp.sub,
        keywords: "experience training rpa step by step honors خبرات تدريب",
        run: () => jumpToSection("experience")
      },
      {
        id: "sec-skills",
        group: g.sections,
        icon: "03",
        title: it.secSkills.title,
        sub: it.secSkills.sub,
        keywords: "skills stack c# .net sql server python مهارات تقنيات",
        run: () => jumpToSection("skills")
      },
      {
        id: "sec-projects",
        group: g.sections,
        icon: "04",
        title: it.secProjects.title,
        sub: it.secProjects.sub,
        keywords: "projects portfolio architecture flow مشاريع",
        run: () => jumpToSection("projects")
      },
      {
        id: "sec-pulse",
        group: g.sections,
        icon: "04.5",
        title: it.secPulse.title,
        sub: it.secPulse.sub,
        keywords: "pulse github telemetry repos commits نبض احصائيات",
        run: () => jumpToSection("pulse")
      },
      {
        id: "sec-contact",
        group: g.sections,
        icon: "05",
        title: it.secContact.title,
        sub: it.secContact.sub,
        keywords: "contact whatsapp form email location تواصل واتساب",
        run: () => jumpToSection("contact")
      },

      // Projects
      {
        id: "proj-bader",
        group: g.projects,
        icon: "◈",
        title: it.projBader.title,
        sub: it.projBader.sub,
        keywords: "bader municipal signalr mvc ef core بادر بلاغات",
        run: () => jumpToProject("project-bader")
      },
      {
        id: "proj-oxygen",
        group: g.projects,
        icon: "◈",
        title: it.projOxygen.title,
        sub: it.projOxygen.sub,
        keywords: "oxygen consulting threejs gsap asp.net 8 اوكسجين",
        run: () => jumpToProject("project-oxygen")
      },
      {
        id: "proj-home",
        group: g.projects,
        icon: "◈",
        title: it.projHome.title,
        sub: it.projHome.sub,
        keywords: "home services booking flask sqlite خدمات منزلية",
        run: () => jumpToProject("project-homeservices")
      },
      {
        id: "proj-protria",
        group: g.projects,
        icon: "◈",
        title: it.projProtria.title,
        sub: it.projProtria.sub,
        keywords: "protria arabic voice assistant raspberry pi بروتريا صوتي",
        run: () => jumpToProject("project-protria")
      },
      {
        id: "proj-aurafx",
        group: g.projects,
        icon: "◈",
        title: it.projAurafx.title,
        sub: it.projAurafx.sub,
        keywords: "aurafx scalping mt5 metatrader trading تداول",
        run: () => jumpToProject("project-aurafx")
      },
      {
        id: "proj-clash",
        group: g.projects,
        icon: "◈",
        title: it.projClash.title,
        sub: it.projClash.sub,
        keywords: "clashbot opencv bert sentiment classifier مشاعر",
        run: () => jumpToProject("project-clashbot")
      }
    ];
  }

  function renderList(query) {
    if (!listEl) return;
    const q = (query || "").trim().toLowerCase();
    const catalog = buildCatalog();

    filteredItems = q
      ? catalog.filter(
          (item) =>
            item.title.toLowerCase().includes(q) ||
            item.sub.toLowerCase().includes(q) ||
            item.keywords.toLowerCase().includes(q)
        )
      : catalog;

    activeIndex = 0;
    listEl.innerHTML = "";

    if (filteredItems.length === 0) {
      const empty = document.createElement("div");
      empty.className = "cmdk-empty";
      empty.textContent = getDict().empty;
      listEl.appendChild(empty);
      return;
    }

    let lastGroup = "";
    filteredItems.forEach((item, idx) => {
      if (item.group !== lastGroup) {
        lastGroup = item.group;
        const gHead = document.createElement("div");
        gHead.className = "cmdk-group-title";
        gHead.textContent = lastGroup;
        listEl.appendChild(gHead);
      }

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cmdk-item" + (idx === activeIndex ? " is-selected" : "");
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-selected", idx === activeIndex ? "true" : "false");
      btn.dataset.index = String(idx);

      const iconSpan = document.createElement("span");
      iconSpan.className = "cmdk-item-icon";
      iconSpan.textContent = item.icon;

      const textWrap = document.createElement("span");
      textWrap.className = "cmdk-item-text";

      const titleSpan = document.createElement("span");
      titleSpan.className = "cmdk-item-title";
      titleSpan.textContent = item.title;

      const subSpan = document.createElement("span");
      subSpan.className = "cmdk-item-sub";
      subSpan.textContent = item.sub;

      textWrap.appendChild(titleSpan);
      textWrap.appendChild(subSpan);
      btn.appendChild(iconSpan);
      btn.appendChild(textWrap);

      btn.addEventListener("mouseenter", () => setActiveIndex(idx));
      btn.addEventListener("click", () => executeItem(idx));

      listEl.appendChild(btn);
    });
  }

  function setActiveIndex(idx) {
    if (!listEl || filteredItems.length === 0) return;
    activeIndex = (idx + filteredItems.length) % filteredItems.length;
    const buttons = listEl.querySelectorAll(".cmdk-item");
    buttons.forEach((btn) => {
      const isSel = Number(btn.dataset.index) === activeIndex;
      btn.classList.toggle("is-selected", isSel);
      btn.setAttribute("aria-selected", isSel ? "true" : "false");
      if (isSel) {
        btn.scrollIntoView({ block: "nearest" });
      }
    });
  }

  function executeItem(idx) {
    const item = filteredItems[idx];
    if (!item) return;
    close();
    item.run();
  }

  function open(trigger) {
    if (!modalEl) return;
    lastTriggerEl = trigger || document.activeElement;
    modalEl.hidden = false;
    document.body.style.overflow = "hidden";
    if (inputEl) {
      inputEl.value = "";
      renderList("");
      setTimeout(() => inputEl.focus(), 20);
    }
  }

  function close() {
    if (!modalEl || modalEl.hidden) return;
    modalEl.hidden = true;
    document.body.style.overflow = "";
    if (lastTriggerEl && typeof lastTriggerEl.focus === "function") {
      lastTriggerEl.focus();
    }
  }

  function init(configHandlers) {
    handlers = configHandlers || {};
    modalEl = document.getElementById("cmdkModal");
    inputEl = document.getElementById("cmdkInput");
    listEl = document.getElementById("cmdkList");
    const triggerBtn = document.getElementById("cmdkTrigger");
    const closeBtn = document.getElementById("cmdkCloseBtn");

    if (!modalEl || !inputEl || !listEl) return;

    if (triggerBtn) {
      triggerBtn.addEventListener("click", () => open(triggerBtn));
    }
    if (closeBtn) {
      closeBtn.addEventListener("click", close);
    }

    modalEl.addEventListener("click", (e) => {
      if (e.target === modalEl) close();
    });

    inputEl.addEventListener("input", () => {
      renderList(inputEl.value);
    });

    inputEl.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActiveIndex(activeIndex + 1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActiveIndex(activeIndex - 1);
      } else if (e.key === "Enter") {
        e.preventDefault();
        executeItem(activeIndex);
      } else if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
    });

    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (modalEl.hidden) {
          open(document.activeElement);
        } else {
          close();
        }
      } else if (e.key === "Escape" && !modalEl.hidden) {
        close();
      }
    });
  }

  window.CommandPalette = {
    init: init,
    open: open,
    close: close,
    setLanguage: function (lang) {
      currentLang = lang === "ar" ? "ar" : "en";
      if (modalEl && !modalEl.hidden) {
        renderList(inputEl ? inputEl.value : "");
      }
    }
  };
})();
