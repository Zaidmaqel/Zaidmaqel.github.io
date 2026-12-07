/**
 * TypewriterController & Interactive Developer Terminal (zaid@dotnet-engine:~)
 * Zero-dependency ES6+ controllers exposed on window.
 */
(function () {
  "use strict";

  class TypewriterController {
    constructor(elementId) {
      this.el = document.getElementById(elementId);
      this.phrases = [];
      this.phraseIdx = 0;
      this.charIdx = 0;
      this.isDeleting = false;
      this.timer = null;
      this.reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    }

    setPhrases(phrases) {
      if (!this.el || !Array.isArray(phrases) || phrases.length === 0) return;
      this.phrases = phrases;
      this.phraseIdx = 0;
      this.charIdx = 0;
      this.isDeleting = false;

      if (this.timer) {
        clearTimeout(this.timer);
        this.timer = null;
      }

      if (this.reducedMotion) {
        this.el.textContent = this.phrases[0];
        return;
      }

      this.el.textContent = "";
      this.tick();
    }

    tick() {
      const current = this.phrases[this.phraseIdx] || "";
      let delay = this.isDeleting ? 28 : 52;

      if (!this.isDeleting) {
        this.charIdx += 1;
        this.el.textContent = current.slice(0, this.charIdx);

        if (this.charIdx >= current.length) {
          this.isDeleting = true;
          delay = 1900;
        }
      } else {
        this.charIdx -= 1;
        this.el.textContent = current.slice(0, this.charIdx);

        if (this.charIdx <= 0) {
          this.isDeleting = false;
          this.phraseIdx = (this.phraseIdx + 1) % this.phrases.length;
          delay = 360;
        }
      }

      this.timer = setTimeout(() => this.tick(), delay);
    }
  }

  class DeveloperTerminal {
    constructor() {
      this.outputEl = document.getElementById("terminalOutput");
      this.bodyEl = document.getElementById("terminalBody");
      this.inputEl = document.getElementById("terminalInput");
      this.formEl = document.getElementById("terminalForm");
      this.chips = document.querySelectorAll(".terminal-chip");
      this.lang = "en";
      this.history = [];
      this.historyIdx = -1;

      if (!this.outputEl || !this.inputEl || !this.formEl) return;
      this.bindEvents();
      this.printWelcome();
    }

    setLanguage(lang) {
      this.lang = lang === "ar" ? "ar" : "en";
    }

    getDict() {
      const i18n = window.PORTFOLIO_I18N || {};
      return (i18n[this.lang] && i18n[this.lang].terminal) || i18n.en.terminal;
    }

    bindEvents() {
      this.formEl.addEventListener("submit", (e) => {
        e.preventDefault();
        const raw = this.inputEl.value.trim();
        if (!raw) return;
        this.history.unshift(raw);
        this.historyIdx = -1;
        this.inputEl.value = "";
        this.execute(raw);
      });

      this.inputEl.addEventListener("keydown", (e) => {
        if (e.key === "ArrowUp") {
          if (this.history.length === 0) return;
          e.preventDefault();
          this.historyIdx = Math.min(this.historyIdx + 1, this.history.length - 1);
          this.inputEl.value = this.history[this.historyIdx];
        } else if (e.key === "ArrowDown") {
          if (this.history.length === 0) return;
          e.preventDefault();
          this.historyIdx = Math.max(this.historyIdx - 1, -1);
          this.inputEl.value = this.historyIdx === -1 ? "" : this.history[this.historyIdx];
        }
      });

      this.chips.forEach((chip) => {
        chip.addEventListener("click", () => {
          const cmd = chip.getAttribute("data-cmd");
          if (cmd) {
            this.execute(cmd);
            this.inputEl.focus();
          }
        });
      });

      if (this.bodyEl) {
        this.bodyEl.addEventListener("click", (e) => {
          if (e.target.tagName !== "A" && e.target.tagName !== "BUTTON") {
            this.inputEl.focus();
          }
        });
      }
    }

    printWelcome() {
      const t = this.getDict();
      this.appendLine(t.welcome, "term-entry-out term-highlight");
    }

    appendLine(text, className) {
      const div = document.createElement("div");
      div.className = className;
      div.textContent = text;
      this.outputEl.appendChild(div);
      this.scrollToBottom();
    }

    appendRichLines(nodesBuilder) {
      const wrapper = document.createElement("div");
      wrapper.className = "term-entry-out";
      nodesBuilder(wrapper);
      this.outputEl.appendChild(wrapper);
      this.scrollToBottom();
    }

    scrollToBottom() {
      if (this.bodyEl) {
        this.bodyEl.scrollTop = this.bodyEl.scrollHeight;
      }
    }

    createLink(href, label) {
      const a = document.createElement("a");
      a.href = href;
      if (href.startsWith("http")) {
        a.target = "_blank";
        a.rel = "noopener noreferrer";
      }
      a.textContent = label;
      return a;
    }

    execute(rawCmd) {
      const cmd = rawCmd.trim().toLowerCase();
      const t = this.getDict();

      if (cmd === "clear") {
        this.outputEl.innerHTML = "";
        this.printWelcome();
        return;
      }

      this.appendLine(`$ ${rawCmd.trim()}`, "term-entry-cmd");

      switch (cmd) {
        case "help":
          this.appendLine(
            `${t.helpTitle}\n  whoami    - Engineer profile & availability\n  stack     - Core .NET, SQL Server & Python AI stack\n  projects  - Top 6 repositories & links\n  certs     - Certifications & hackathons\n  contact   - Email, WhatsApp & LinkedIn\n  clear     - Clear terminal buffer`,
            "term-entry-out"
          );
          break;

        case "whoami":
          this.appendLine(t.whoami, "term-entry-out");
          break;

        case "stack":
          this.appendLine(
            `[${t.stackLabels.backend}]   C#, ASP.NET Core 8 MVC, Web API, SignalR\n[${t.stackLabels.data}]   EF Core (Code-First), Microsoft SQL Server, SSMS, SQLite\n[${t.stackLabels.ai}]    Python, NLP / BERT, OpenCV, Blue Prism (RPA), Raspberry Pi\n[${t.stackLabels.frontend}]  JavaScript (ES6+), HTML5, CSS3, Three.js, GSAP, Bootstrap`,
            "term-entry-out"
          );
          break;

        case "projects":
          this.appendRichLines((wrap) => {
            const header = document.createElement("div");
            header.className = "term-highlight";
            header.textContent = t.projectsHeader;
            wrap.appendChild(header);

            const repos = [
              { name: "1. Bader-Project (ASP.NET Core MVC + SignalR)", url: "https://github.com/Zaidmaqel/Bader-Project" },
              { name: "2. oxygen-consulting-website (ASP.NET 8 + Three.js)", url: "https://github.com/Zaidmaqel/oxygen-consulting-website" },
              { name: "3. Home Services Booking System (Flask + SQLite)", url: null },
              { name: "4. Protria (Raspberry Pi Arabic AI Assistant)", url: "https://github.com/Zaidmaqel/Protria" },
              { name: "5. AuraFX (Python + MT5 Algorithmic Engine)", url: null },
              { name: "6. bert-sentiment-emotion-detector (BERT + OpenCV)", url: "https://github.com/Zaidmaqel/bert-sentiment-emotion-detector" }
            ];

            repos.forEach((repo) => {
              const row = document.createElement("div");
              row.appendChild(document.createTextNode(`${repo.name} -> `));
              if (repo.url) {
                row.appendChild(this.createLink(repo.url, repo.url.replace("https://", "")));
              } else {
                const priv = document.createElement("span");
                priv.className = "term-highlight";
                priv.textContent = `[${t.privateLabel}]`;
                row.appendChild(priv);
              }
              wrap.appendChild(row);
            });
          });
          break;

        case "certs":
          this.appendLine(
            `${t.certsHeader}\n• ASP.NET Core 8 MVC Full-Stack Web Dev (90 Hours) — Step by Step\n• Fintech Rally 2025 University Hackathon — JOIN Fincubator & JoPACC\n• Robotic Process Automation (Blue Prism) — Cyborg Automation Hub\n• IEEE CS Tech Battle Competition — Tafila Technical University\n• Project Management Fundamentals — KAFD (Dec 2024)\n• Networking Essentials — Cisco Networking Academy (2024)`,
            "term-entry-out"
          );
          break;

        case "contact":
          this.appendRichLines((wrap) => {
            const header = document.createElement("div");
            header.className = "term-highlight";
            header.textContent = t.contactHeader;
            wrap.appendChild(header);

            const lines = [
              { label: "Email:    ", href: "mailto:zaidmagil1@gmail.com", text: "zaidmagil1@gmail.com" },
              { label: "WhatsApp: ", href: "https://wa.me/962788463363", text: "+962 788 463 363" },
              { label: "LinkedIn: ", href: "https://www.linkedin.com/in/zaid-muaiql", text: "linkedin.com/in/zaid-muaiql" },
              { label: "GitHub:   ", href: "https://github.com/Zaidmaqel", text: "github.com/Zaidmaqel" }
            ];

            lines.forEach((item) => {
              const row = document.createElement("div");
              row.appendChild(document.createTextNode(item.label));
              row.appendChild(this.createLink(item.href, item.text));
              wrap.appendChild(row);
            });
          });
          break;

        default:
          this.appendLine(`${t.unknownCmd} '${rawCmd.trim()}'. ${t.unknownHint}`, "term-entry-error");
          break;
      }
    }
  }

  window.TypewriterController = TypewriterController;
  window.DeveloperTerminal = DeveloperTerminal;
})();
