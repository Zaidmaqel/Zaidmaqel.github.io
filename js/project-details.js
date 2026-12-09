/**
 * Factual Project Architecture Details Dataset (EN / AR)
 * Sourced from repository READMEs, DbContext schemas, and verified project metadata.
 */
window.PROJECT_ARCHITECTURE_DETAILS = {
  bader: {
    repoUrl: "https://github.com/Zaidmaqel/Bader-Project",
    en: {
      title: "Bader — Public Reporting System",
      subtitle: "ASP.NET Core MVC • SignalR • Entity Framework Core • SQL Server",
      flow: [
        "Citizen UI",
        "ASP.NET Core MVC + SignalR",
        "Repository & DI",
        "EF Core",
        "SQL Server"
      ],
      schema:
        "IdentityDbContext<IdentityUser> on Microsoft SQL Server managed via EF Core Code-First Migrations. Core entities: Agencies (with IsActive flag), Categories (linked to AgencyId), Tickets (TicketStatus.Pending default, GETDATE() CreatedAt), Institutions (optional FK to IdentityUser), Requests (FK InstitutionId, cascade delete), Reports, and Notifications.",
      challenges: [
        "Delivering real-time status notifications between citizens and municipal agencies using ASP.NET Core SignalR.",
        "Enforcing clean separation across Bader.Domain, Bader.Data, and Bader.Web via Repository Pattern and Dependency Injection.",
        "Securing citizen submissions and institution dashboards with ASP.NET Core Identity role-based authentication and seeded agency/category baselines."
      ]
    },
    ar: {
      title: "بادر — نظام البلاغات المجتمعية",
      subtitle: "ASP.NET Core MVC • SignalR • Entity Framework Core • SQL Server",
      flow: [
        "واجهة المواطن",
        "ASP.NET Core MVC + SignalR",
        "طبقة Repository و DI",
        "EF Core",
        "SQL Server"
      ],
      schema:
        "سياق IdentityDbContext<IdentityUser> على Microsoft SQL Server باستخدام EF Core Code-First Migrations. الجداول الأساسية: Agencies، Categories (مرتبطة بـ AgencyId)، Tickets (حالة افتراضية Pending وتاريخ GETDATE())، Institutions (مرتبطة بـ IdentityUser)، Requests، Reports، وNotifications.",
      challenges: [
        "توفير إشعارات فورية ولحظية لتحديثات البلاغات بين المواطنين والمؤسسات المختصة عبر SignalR.",
        "فصل طبقات النظام (Bader.Domain و Bader.Data و Bader.Web) باستخدام Repository Pattern وحقن التبعيات (DI).",
        "حماية بيانات المواطنين ولوحات المؤسسات عبر نظام المصادقة والصلاحيات المبني على ASP.NET Core Identity."
      ]
    }
  },
  oxygen: {
    repoUrl: "https://github.com/Zaidmaqel/oxygen-consulting-website",
    en: {
      title: "Oxygen Consulting Corporate Platform",
      subtitle: "ASP.NET Core 8 MVC • EF Core • Three.js • GSAP",
      flow: [
        "Bilingual RTL/LTR View",
        "Three.js + GSAP",
        "ASP.NET Core 8 Controllers",
        "EF Core"
      ],
      schema:
        "Provider-agnostic EF Core 8 IdentityDbContext<ApplicationUser> supporting SQLite and SQL Server. Core tables: Services (TitleAr/TitleEn, indexed SortOrder), CaseStudies (bilingual titles/industries, indexed IsFeatured), ContactMessages (FK Service, indexed CreatedAt & IsRead), and SiteSettings.",
      challenges: [
        "Engineering bilingual AR/EN RTL/LTR routing with sub-second page delivery and dual-language EF Core entities.",
        "Rendering a procedural Three.js translucent glass torus hero with graceful CSS fallbacks for reduced-motion and mobile hardware.",
        "Sequencing GSAP ScrollTrigger storytelling while preserving unbroken Arabic cursive ligatures."
      ]
    },
    ar: {
      title: "منصة Oxygen Consulting المؤسسية",
      subtitle: "ASP.NET Core 8 MVC • EF Core • Three.js • GSAP",
      flow: [
        "واجهة RTL/LTR ثنائية اللغة",
        "Three.js + GSAP",
        "متحكمات ASP.NET Core 8",
        "EF Core"
      ],
      schema:
        "سياق EF Core 8 مستقل عن المزود (IdentityDbContext<ApplicationUser>) يدعم SQLite و SQL Server. الجداول الأساسية: Services (عناوين عربية وإنجليزية وفهرس SortOrder)، CaseStudies (فهرس IsFeatured)، ContactMessages (مرتبط بـ Service وفهارس CreatedAt و IsRead)، وSiteSettings.",
      challenges: [
        "تطوير توجيه ثنائي اللغة (عربي/إنجليزي) مع بنية RTL/LTR كاملة ونماذج بيانات ثنائية اللغة في EF Core.",
        "تصميم مجسم زجاجي ثلاثي الأبعاد عبر Three.js مع بدائل CSS متكيفة للهواتف وإعدادات تقليل الحركة.",
        "تنسيق حركة GSAP ScrollTrigger مع الحفاظ على ترابط الحروف العربية دون تقطيع."
      ]
    }
  },
  protria: {
    repoUrl: "https://github.com/Zaidmaqel/Protria",
    en: {
      title: "Protria — Embedded Arabic AI Voice Assistant",
      subtitle: "Python • Arabic NLP • Raspberry Pi IoT • OOP STT/TTS",
      flow: [
        "Mic Input",
        "Arabic STT Engine",
        "Python NLP Intent Parser",
        "TTS Audio Out"
      ],
      schema:
        "File-based structured Arabic intent/response dataset (data-ar.json) stored locally on Raspberry Pi — no SQL relational server (TODO: confirm if external persistence or cloud telemetry is used in deployment).",
      challenges: [
        "Integrating custom Python Arabic NLP intent recognition pipelines directly on constrained Raspberry Pi hardware.",
        "Designing modular Object-Oriented Speech-to-Text (STT) and Text-to-Speech (TTS) components to streamline real-time voice command throughput (TODO: confirm measured end-to-end latency in ms)."
      ]
    },
    ar: {
      title: "بروتريا — المساعد الصوتي العربي المدمج",
      subtitle: "Python • Arabic NLP • Raspberry Pi IoT • OOP STT/TTS",
      flow: [
        "التقاط الصوت",
        "محرك STT العربي",
        "محلل النوايا Python NLP",
        "إخراج صوتي TTS"
      ],
      schema:
        "مجموعة بيانات محلية مهيكلة بصيغة JSON للنوايا والردود العربية (data-ar.json) على وحدة تخزين Raspberry Pi بدون قاعدة بيانات SQL علائقية (TODO: confirm ما إذا كان هناك تخزين خارجي في الإنتاج).",
      challenges: [
        "تشغيل مسار معالجة اللغة العربية (Python NLP) لتحليل النوايا مباشرة على عتاد Raspberry Pi المحدود الموارد.",
        "بناء وحدات برمجية معزولة بنمط OOP لتحويل الصوت إلى نص (STT) والنص إلى صوت (TTS) لتسريع الاستجابة الصوتية (TODO: confirm زمن الاستجابة الفعلي بالمللي ثانية)."
      ]
    }
  },
  clashbot: {
    repoUrl: "https://github.com/Zaidmaqel/bert-sentiment-emotion-detector",
    en: {
      title: "ClashBot & Sentiment Emotion Classifier",
      subtitle: "OpenCV • PyAutoGUI • BERT Transformer NLP • TensorFlow/Keras",
      flow: [
        "Screen/Text Stream",
        "OpenCV / BERT Model",
        "State Decision Engine",
        "Action Output"
      ],
      schema:
        "ClashBot uses local JSON tactical metadata (assets/cards.json), reference PNG templates, and rotating session logs (clashbot.log). The Sentiment Classifier loads tweet_emotions.csv alongside serialized BERT weights (trained_BERT_Classifier.h5) and tokenizer.json — no SQL server (TODO: confirm if an external results store is configured).",
      challenges: [
        "Implementing zero-injection vision perception via single-frame-per-tick mss capture + OpenCV with normalized resolution-independent ROIs (0.0–1.0) and Per-Monitor V2 DPI awareness.",
        "Simulating humanized mouse trajectories (easeInOutQuad tweening + ±3px micro-jitter) guarded by a Win32 'q' emergency abort thread.",
        "Training and serving a transformer-based BERT emotion/sentiment classifier for real-time unstructured text analysis."
      ]
    },
    ar: {
      title: "ClashBot ومصنّف المشاعر BERT",
      subtitle: "OpenCV • PyAutoGUI • BERT Transformer NLP • TensorFlow/Keras",
      flow: [
        "تدفق الشاشة / النص",
        "نموذج OpenCV / BERT",
        "محرك اتخاذ القرار",
        "تنفيذ الإجراء"
      ],
      schema:
        "يعتمد ClashBot على بيانات تكتيكية محلية (assets/cards.json) وقوالب صور PNG وسجلات تشغيل دوارة. ويعتمد مصنف المشاعر على بيانات tweet_emotions.csv مع أوزان نموذج BERT المحفوظة (trained_BERT_Classifier.h5) وملف tokenizer.json بدون قاعدة بيانات SQL (TODO: confirm ما إذا كان هناك تخزين خارجي لنتائج التصنيف).",
      challenges: [
        "تطبيق رؤية حاسوبية غير تداخلية عبر التقاط إطار واحد لكل دورة باستخدام mss و OpenCV مع مناطق اهتمام نسبية (0.0–1.0) مستقلة عن دقة الشاشة ودعم DPI.",
        "محاكاة حركة فأرة بشرية (منحنيات easeInOutQuad وإزاحة دقيقة ±3px) مع خيط أمان فوري للإيقاف عبر مفتاح 'q'.",
        "تدريب وتشغيل مصنف مشاعر لحظي مبني على محولات BERT لتحليل النصوص غير المهيكلة بدقة سياقية."
      ]
    }
  }
};
