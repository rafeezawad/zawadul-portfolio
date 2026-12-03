
/* ZAWADUL — DARK CYAN PORTFOLIO */

document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const $ = selector => document.querySelector(selector);
  const $$ = selector =>
    Array.from(document.querySelectorAll(selector));

  const setText = (selector, value) => {
    const element = $(selector);
    if (element) element.textContent = value;
  };

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const scrollBehavior = reducedMotion ? "auto" : "smooth";

  /* NAVIGATION */

  const header = $("#siteHeader");
  const backTop = $("#backTop");
  const menuToggle = $("#menuToggle");
  const siteNav = $("#siteNav");

  function updateScroll() {
    header?.classList.toggle("scrolled", window.scrollY > 30);
    backTop?.classList.toggle("visible", window.scrollY > 650);
  }

  window.addEventListener("scroll", updateScroll, {
    passive: true
  });

  updateScroll();

  backTop?.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: scrollBehavior
    });
  });

  function closeMenu() {
    siteNav?.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.setAttribute("aria-label", "Open navigation");
    document.body.classList.remove("menu-open");
  }

  menuToggle?.addEventListener("click", () => {
    if (!siteNav) return;

    const open = siteNav.classList.toggle("open");

    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute(
      "aria-label",
      open ? "Close navigation" : "Open navigation"
    );

    document.body.classList.toggle("menu-open", open);
  });

  siteNav?.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMenu();
  });

  document.addEventListener("click", event => {
    if (
      siteNav?.classList.contains("open") &&
      !siteNav.contains(event.target) &&
      !menuToggle?.contains(event.target)
    ) {
      closeMenu();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 950) closeMenu();
  });

  /* ACTIVE NAVIGATION */

  const navLinks = $$('.site-nav a[href^="#"]');

  const sections = navLinks.map(link =>
    document.getElementById(link.hash.slice(1))
  ).filter(Boolean);

  function updateActiveNav() {
    let active = "home";
    const position = window.scrollY + 180;

    sections.forEach(section => {
      if (section.offsetTop <= position) {
        active = section.id;
      }
    });

    navLinks.forEach(link => {
      const selected = link.hash === "#" + active;

      link.classList.toggle("active", selected);

      if (selected) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  window.addEventListener("scroll", updateActiveNav, {
    passive: true
  });

  updateActiveNav();

  /* PROJECT EXPLORER */

  const cards = $$("#projectGrid .project-card");
  const searchInput = $("#projectSearch");
  const filterButtons = $$("#projectFilters .filter-btn");
  const toggleProjects = $("#toggleProjects");

  let activeFilter = "all";
  let expanded = false;

  function updateProjects() {
    const query = (searchInput?.value || "")
      .trim()
      .toLowerCase();

    const filtering =
      query !== "" || activeFilter !== "all";

    let matches = 0;
    let visible = 0;

    cards.forEach((card, index) => {
      const categoryMatch =
        activeFilter === "all" ||
        card.dataset.category === activeFilter;

      const searchable = (
        (card.dataset.search || "") +
        " " +
        card.textContent
      ).toLowerCase();

      const match =
        categoryMatch && searchable.includes(query);

      if (match) matches++;

      const show = match && (
        filtering || expanded || index < 4
      );

      card.hidden = !show;

      if (show) visible++;
    });

    setText(
      "#projectStatus",
      filtering
        ? `Showing ${visible} of ${matches} matching projects`
        : expanded
          ? "Showing all 9 engineering projects"
          : "Showing 4 featured projects"
    );

    if ($("#emptyProjects")) {
      $("#emptyProjects").hidden = matches !== 0;
    }

    if ($("#projectExpand")) {
      $("#projectExpand").hidden = filtering;
    }

    toggleProjects?.setAttribute(
      "aria-expanded",
      String(expanded)
    );

    setText(
      "#toggleProjectsText",
      expanded
        ? "SHOW FEWER PROJECTS"
        : "VIEW ALL NINE PROJECTS"
    );

    setText(
      ".expand-icon",
      expanded ? "↖" : "↘"
    );
  }

  searchInput?.addEventListener("input", updateProjects);

  filterButtons.forEach(button => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter;

      filterButtons.forEach(item => {
        const active = item === button;

        item.classList.toggle("active", active);
        item.setAttribute("aria-pressed", String(active));
      });

      updateProjects();
    });
  });

  toggleProjects?.addEventListener("click", () => {
    expanded = !expanded;
    updateProjects();

    if (!expanded) {
      $("#projects")?.scrollIntoView({
        behavior: scrollBehavior,
        block: "start"
      });
    }
  });

  updateProjects();

  /* PROJECT IMAGE VIEWER */

  const imageDialog = $("#imageDialog");
  const dialogImage = $("#dialogImage");
  const imageButtons = $$(".project-image-button");

  let imageGallery = [];
  let imageIndex = 0;
  let touchX = null;
  let previousFocus = null;

  function showImage(index) {
    if (!imageGallery.length) return;

    imageIndex =
      (index + imageGallery.length) % imageGallery.length;

    const button = imageGallery[imageIndex];

    if (dialogImage) {
      dialogImage.src = button.dataset.image;
      dialogImage.alt =
        button.dataset.caption || "Project image";
    }

    setText(
      "#imageDialogTitle",
      button.dataset.caption || "PROJECT IMAGE"
    );

    setText(
      "#imageCounter",
      `${imageIndex + 1} / ${imageGallery.length}`
    );
  }

  imageButtons.forEach(button => {
    button.addEventListener("click", () => {
      if (!imageDialog) return;

      imageGallery = imageButtons.filter(item =>
        !item.closest(".project-card")?.hidden
      );

      const index = imageGallery.indexOf(button);

      if (index < 0) return;

      previousFocus = document.activeElement;
      showImage(index);
      imageDialog.showModal();
    });
  });

  $("#previousImage")?.addEventListener("click", () => {
    showImage(imageIndex - 1);
  });

  $("#nextImage")?.addEventListener("click", () => {
    showImage(imageIndex + 1);
  });

  $("#closeImageDialog")?.addEventListener("click", () => {
    imageDialog?.close();
  });

  document.addEventListener("keydown", event => {
    if (!imageDialog?.open) return;

    if (event.key === "ArrowRight") {
      event.preventDefault();
      showImage(imageIndex + 1);
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showImage(imageIndex - 1);
    }
  });

  dialogImage?.addEventListener("touchstart", event => {
    touchX = event.changedTouches[0].screenX;
  }, { passive: true });

  dialogImage?.addEventListener("touchend", event => {
    if (touchX === null) return;

    const delta =
      event.changedTouches[0].screenX - touchX;

    if (Math.abs(delta) > 50) {
      showImage(
        imageIndex + (delta < 0 ? 1 : -1)
      );
    }

    touchX = null;
  }, { passive: true });

  imageDialog?.addEventListener("click", event => {
    if (event.target === imageDialog) {
      imageDialog.close();
    }
  });

  imageDialog?.addEventListener("close", () => {
    dialogImage?.removeAttribute("src");

    if (previousFocus?.isConnected) {
      previousFocus.focus();
    }
  });

  /* PROJECT REPORTS */

  const reports = {
    obstacle:
      "assets/projects/obstacle-bot/obstacle-bot-report.pdf",

    inverter:
      "assets/projects/h-bridge-inverter/inverter-report.pdf",

    motor:
      "assets/projects/induction-motor-protection/motor-report.pdf",

    overload: null,

    am:
      "assets/projects/am-receiver/am-receiver-report.pdf",

    voting:
      "assets/projects/digital-voting/digital-voting-report.pdf",

    ar:
      "assets/projects/ar-frequency/ar-frequency-report.pdf",

    fsr:
      "assets/projects/fsr-force/fsr-force-report.pdf",

    mole: null
  };

  const reportNames = {
    obstacle: "Obstacle Handling Bot",
    inverter: "3-Level H-Bridge Inverter",
    motor: "Induction Motor Protection",
    overload: "Overload Protection",
    am: "AM Receiver",
    voting: "Digital Voting System",
    ar: "AR Frequency Estimation",
    fsr: "FSR Force Measurement",
    mole: "Mole Game"
  };

  const reportDialog = $("#reportDialog");
  const reportFrame = $("#reportFrame");
  const reportMessage = $("#reportMessage");
  const reportLink = $("#openReportNewTab");

  $$(".report-trigger").forEach(button => {
    button.addEventListener("click", () => {
      if (!reportDialog) return;

      const key = button.dataset.project;
      const path = reports[key];

      setText(
        "#reportDialogTitle",
        reportNames[key] || "PROJECT REPORT"
      );

      if (reportFrame) {
        reportFrame.removeAttribute("src");
        reportFrame.hidden = !path;
      }

      if (reportMessage) {
        reportMessage.hidden = Boolean(path);

        reportMessage.textContent = path
          ? ""
          : "A PDF preview has not been configured for this project. Open its case study for available documentation.";
      }

      if (reportLink) {
        reportLink.hidden = !path;

        if (path) {
          reportLink.href = path;
        } else {
          reportLink.removeAttribute("href");
        }
      }

      if (path && reportFrame) {
        reportFrame.src = path;
      }

      reportDialog.showModal();
    });
  });

  $("#closeReportDialog")?.addEventListener("click", () => {
    reportDialog?.close();
  });

  reportDialog?.addEventListener("click", event => {
    if (event.target === reportDialog) {
      reportDialog.close();
    }
  });

  reportDialog?.addEventListener("close", () => {
    reportFrame?.removeAttribute("src");
  });

  
/* ==========================================
   INTERACTIVE CAREER TIMELINE
   MD. ZAWADUL ISLAM
========================================== */

const timelineData = {

  "2022": {
    title: "Beginning My Engineering Journey",
    text:
      "Started my Bachelor of Science in Electrical & Electronic Engineering at Ahsanullah University of Science and Technology (AUST), beginning my academic journey in engineering."
  },

  "2023": {
    title: "First Step into Robotics & Leadership",
    text:
      "Joined AUST Robotics Club as a Sub-Executive in 2023. This marked the beginning of my involvement in student-led technical activities, robotics initiatives and organizational teamwork."
  },

  "2024": {
    title: "Growing Responsibilities & Professional Exposure",
    text:
      "Promoted to Assistant Director of the Content Writing Wing at AUST Robotics Club in December 2024. Also joined AIAA AUST Student Branch as Organizing Director in December. During 2024–2025, served as Campus Partner at Ulterior Engineering Ltd. and Brand Representative at Interactive Cares, gaining experience in campus outreach, communication and student engagement."
  },

  "2025": {
    title: "Advancing into Organizational Leadership",
    text:
      "Promoted to Organizing Secretary of AUST Robotics Club in August 2025, taking on greater organizational responsibilities. Continued serving as Organizing Director at AIAA AUST Student Branch until June 2025. Also remained involved in campus engagement and promotional activities as Campus Partner at Ulterior Engineering Ltd. and Brand Representative at Interactive Cares during 2024–2025."
  },

  "2026": {
    title: "Engineering Graduation & Executive Leadership",
    text:
      "Graduated with a BSc in Electrical & Electronic Engineering from Ahsanullah University of Science and Technology. Served as Vice President of AUST Robotics Club from January to July 2026, contributing to technical initiatives, project coordination, engineering events and organizational leadership."
  }

};

  const timelineButtons = $$("#timelineYears button");

  function selectYear(year) {
    const data = timelineData[year];
    if (!data) return;

    timelineButtons.forEach(button => {
      const active = button.dataset.year === year;

      button.classList.toggle("active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    setText("#timelineBigYear", year);
    setText("#timelineCopy h3", data.title);
    setText("#timelineCopy p", data.text);
  }

  timelineButtons.forEach(button => {
    button.addEventListener("click", () => {
      selectYear(button.dataset.year);
    });
  });

  selectYear("2026");

  /* COPY EMAIL */

  $("#copyEmailBtn")?.addEventListener("click", async () => {
    const email = $("#copyEmailBtn").dataset.email;

    try {
      await navigator.clipboard.writeText(email);
      setText("#copyEmailStatus", "Email address copied.");
    } catch (error) {
      setText(
        "#copyEmailStatus",
        "Copy unavailable. Email: " + email
      );
    }
  });

});
