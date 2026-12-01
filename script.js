
/* ==========================================
   ZAWADUL — EDITORIAL ENGINEERING V2
   COMPLETE JAVASCRIPT
========================================== */

document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) =>
    Array.from(document.querySelectorAll(selector));

  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const scrollBehavior = reduceMotion ? "auto" : "smooth";

  /* ========================================
     01. HEADER AND NAVIGATION
  ======================================== */

  const header = $("#siteHeader");
  const menuToggle = $("#menuToggle");
  const siteNav = $("#siteNav");
  const backTop = $("#backTop");

  function updateScrollUI() {
    header?.classList.toggle("scrolled", window.scrollY > 30);
    backTop?.classList.toggle("visible", window.scrollY > 650);
  }

  window.addEventListener("scroll", updateScrollUI, {
    passive: true
  });

  updateScrollUI();

  backTop?.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: scrollBehavior
    });
  });

  function closeMenu() {
    if (!menuToggle || !siteNav) return;

    siteNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
    document.body.classList.remove("menu-open");
  }

  menuToggle?.addEventListener("click", () => {
    if (!siteNav) return;

    const open = siteNav.classList.toggle("open");

    menuToggle.setAttribute(
      "aria-expanded",
      String(open)
    );

    menuToggle.setAttribute(
      "aria-label",
      open ? "Close menu" : "Open menu"
    );

    document.body.classList.toggle("menu-open", open);
  });

  siteNav?.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMenu();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 850) closeMenu();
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

  /* ACTIVE NAVIGATION */

  const navLinks = $$('.site-nav a[href^="#"]');

  const sections = navLinks
    .map(link => {
      return document.getElementById(
        link.getAttribute("href").slice(1)
      );
    })
    .filter(Boolean);

  function updateActiveNavigation() {
    let current = null;
    const position = window.scrollY + 150;

    sections.forEach(section => {
      if (section.offsetTop <= position) {
        current = section;
      }
    });

    navLinks.forEach(link => {
      const active = current &&
        link.getAttribute("href") === "#" + current.id;

      link.classList.toggle("active", Boolean(active));

      if (active) {
        link.setAttribute("aria-current", "location");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  window.addEventListener("scroll", updateActiveNavigation, {
    passive: true
  });

  updateActiveNavigation();

  /* ========================================
     02. PROJECT EXPLORER
  ======================================== */

  const projectCards = $$("#projectGrid .project-card");
  const projectSearch = $("#projectSearch");
  const filterButtons = $$("#projectFilters .filter-btn");
  const projectStatus = $("#projectStatus");
  const emptyProjects = $("#emptyProjects");
  const projectExpand = $("#projectExpand");
  const toggleProjects = $("#toggleProjects");
  const toggleProjectsText = $("#toggleProjectsText");

  let activeFilter = "all";
  let expanded = false;

  function updateProjects() {
    const query = (projectSearch?.value || "")
      .trim()
      .toLowerCase();

    const filtering =
      query.length > 0 || activeFilter !== "all";

    let matches = 0;
    let visible = 0;

    projectCards.forEach((card, index) => {
      const category = card.dataset.category || "";
      const searchable = (
        card.dataset.search + " " + card.textContent
      ).toLowerCase();

      const categoryMatch =
        activeFilter === "all" ||
        category === activeFilter;

      const textMatch = searchable.includes(query);
      const match = categoryMatch && textMatch;

      if (match) matches++;

      const shouldShow =
        match && (filtering || expanded || index < 4);

      card.hidden = !shouldShow;

      if (shouldShow) visible++;
    });

    if (projectStatus) {
      projectStatus.textContent = filtering
        ? `Showing ${visible} of ${matches} matching projects`
        : expanded
          ? "Showing all 9 engineering projects"
          : "Showing 4 featured projects";
    }

    if (emptyProjects) {
      emptyProjects.hidden = matches !== 0;
    }

    if (projectExpand) {
      projectExpand.hidden = filtering;
    }

    toggleProjects?.setAttribute(
      "aria-expanded",
      String(expanded)
    );

    if (toggleProjectsText) {
      toggleProjectsText.textContent = expanded
        ? "SHOW FEWER PROJECTS"
        : "VIEW ALL NINE PROJECTS";
    }

    const arrow = toggleProjects?.querySelector(".expand-icon");
    if (arrow) arrow.textContent = expanded ? "↖" : "↘";
  }

  projectSearch?.addEventListener("input", updateProjects);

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

  /* ========================================
     03. TECHNICAL IMAGE VIEWER
  ======================================== */

  const imageDialog = $("#imageDialog");
  const dialogImage = $("#dialogImage");
  const imageDialogTitle = $("#imageDialogTitle");
  const imageCounter = $("#imageCounter");

  const imageButtons = $$(".project-image-button");

  let currentImageIndex = 0;
  let imageGallery = [];
  let touchStartX = null;

  function getImageGallery() {
    return imageButtons.filter(button => {
      return !button.closest(".project-card")?.hidden;
    });
  }

  function showImage(index) {
    if (!imageGallery.length) return;

    currentImageIndex =
      (index + imageGallery.length) % imageGallery.length;

    const button = imageGallery[currentImageIndex];

    if (dialogImage) {
      dialogImage.src = button.dataset.image;
      dialogImage.alt = button.dataset.caption || "Project image";
    }

    if (imageDialogTitle) {
      imageDialogTitle.textContent =
        button.dataset.caption || "PROJECT IMAGE";
    }

    if (imageCounter) {
      imageCounter.textContent =
        `${currentImageIndex + 1} / ${imageGallery.length}`;
    }
  }

  imageButtons.forEach(button => {
    button.addEventListener("click", () => {
      if (!imageDialog) return;

      imageGallery = getImageGallery();
      const index = imageGallery.indexOf(button);

      if (index < 0) return;

      showImage(index);

      if (!imageDialog.open) {
        imageDialog.showModal();
      }
    });
  });

  $("#closeImageDialog")?.addEventListener("click", () => {
    imageDialog?.close();
  });

  $("#previousImage")?.addEventListener("click", () => {
    showImage(currentImageIndex - 1);
  });

  $("#nextImage")?.addEventListener("click", () => {
    showImage(currentImageIndex + 1);
  });

  imageDialog?.addEventListener("click", event => {
    if (event.target === imageDialog) {
      imageDialog.close();
    }
  });

  imageDialog?.addEventListener("close", () => {
    if (dialogImage) dialogImage.removeAttribute("src");
  });

  document.addEventListener("keydown", event => {
    if (!imageDialog?.open) return;

    if (event.key === "ArrowRight") {
      event.preventDefault();
      showImage(currentImageIndex + 1);
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showImage(currentImageIndex - 1);
    }
  });

  dialogImage?.addEventListener("touchstart", event => {
    touchStartX = event.changedTouches[0].screenX;
  }, { passive: true });

  dialogImage?.addEventListener("touchend", event => {
    if (touchStartX === null) return;

    const difference =
      event.changedTouches[0].screenX - touchStartX;

    if (Math.abs(difference) > 50) {
      showImage(
        currentImageIndex + (difference < 0 ? 1 : -1)
      );
    }

    touchStartX = null;
  }, { passive: true });

  /* ========================================
     04. PROJECT REPORT PREVIEW

     IMPORTANT:
     Add exact PDF paths for older projects
     only after checking the filenames.
  ======================================== */

  const reports = {
    inverter:
      "assets/projects/h-bridge-inverter/inverter-report.pdf",

    motor:
      "assets/projects/induction-motor-protection/motor-report.pdf",

    obstacle: "assets/projects/obstacle-bot/obstacle-bot-report.docs",
   overload: "assets/projects/overload-protection/overload-protection-report.pdf",

  am: "assets/projects/am-receiver/am-receiver-report.pdf",

  voting: "assets/projects/digital-voting/digital-voting-report.pdf",

  ar: "assets/projects/ar-frequency/ar-frequency-report.pdf",

  fsr: "assets/projects/fsr-force/fsr-force-report.pdf",

  mole: "assets/projects/mole-game/mole-game-report.pdf"
  };

  const reportDialog = $("#reportDialog");
  const reportFrame = $("#reportFrame");
  const reportMessage = $("#reportMessage");
  const reportTitle = $("#reportDialogTitle");
  const reportNewTab = $("#openReportNewTab");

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

  $$(".report-trigger").forEach(button => {
    button.addEventListener("click", () => {
      const key = button.dataset.project;
      const path = reports[key];

      if (!reportDialog) return;

      if (reportTitle) {
        reportTitle.textContent =
          reportNames[key] || "PROJECT REPORT";
      }

      if (reportFrame) {
        reportFrame.removeAttribute("src");
        reportFrame.hidden = !path;
      }

      if (reportMessage) {
        reportMessage.hidden = Boolean(path);
        reportMessage.textContent = path
          ? ""
          : "The PDF path for this project has not been configured yet. You can still open the complete case study from its project card.";
      }

      if (reportNewTab) {
        reportNewTab.hidden = !path;

        if (path) {
          reportNewTab.href = path;
        } else {
          reportNewTab.removeAttribute("href");
        }
      }

      if (path && reportFrame) {
        reportFrame.src = path;
      }

      reportDialog.showModal();
    });
  });

  function closeReport() {
    reportDialog?.close();
  }

  $("#closeReportDialog")?.addEventListener("click", closeReport);

  reportDialog?.addEventListener("click", event => {
    if (event.target === reportDialog) {
      closeReport();
    }
  });

  reportDialog?.addEventListener("close", () => {
    if (reportFrame) {
      reportFrame.removeAttribute("src");
    }
  });

  /* ========================================
     05. ENGINEERING LAB TABS
  ======================================== */

  const labTabs = $$(".lab-tab");
  const motorPanel = $("#motorPanel");
  const inverterPanel = $("#inverterPanel");

  function selectLab(name, focusTab = false) {
    labTabs.forEach(tab => {
      const active = tab.dataset.lab === name;

      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;

      if (active && focusTab) tab.focus();
    });

    if (motorPanel) motorPanel.hidden = name !== "motor";
    if (inverterPanel) inverterPanel.hidden = name !== "inverter";

    if (name === "inverter") {
      drawInverter();
    }
  }

  labTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => {
      selectLab(tab.dataset.lab);
    });

    tab.addEventListener("keydown", event => {
      if (
        event.key !== "ArrowRight" &&
        event.key !== "ArrowLeft"
      ) return;

      event.preventDefault();

      const direction =
        event.key === "ArrowRight" ? 1 : -1;

      const next =
        (index + direction + labTabs.length) %
        labTabs.length;

      selectLab(labTabs[next].dataset.lab, true);
    });
  });

  selectLab("motor");

  /* ========================================
     06. MOTOR PROTECTION SIMULATION
  ======================================== */

  const motorCurrent = $("#motorCurrent");
  const motorVoltage = $("#motorVoltage");
  const motorVibration = $("#motorVibration");
  const motorFlame = $("#motorFlame");
  const motorWater = $("#motorWater");

  function updateMotor() {
    if (!motorCurrent || !motorVoltage) return;

    const current = Number(motorCurrent.value);
    const voltage = Number(motorVoltage.value);

    const faults = [];

    if (current > 1) faults.push("OVERCURRENT");
    if (voltage > 300) faults.push("OVERVOLTAGE");
    if (motorVibration?.checked) faults.push("VIBRATION");
    if (motorFlame?.checked) faults.push("FLAME");
    if (motorWater?.checked) faults.push("WATER");

    const fault = faults.length > 0;

    if ($("#currentValue")) {
      $("#currentValue").textContent =
        current.toFixed(2) + " A";
    }

    if ($("#voltageValue")) {
      $("#voltageValue").textContent = voltage + " V";
    }

    if ($("#diagramVoltage")) {
      $("#diagramVoltage").textContent = voltage + " V";
    }

    if ($("#motorStateLabel")) {
      $("#motorStateLabel").textContent =
        fault ? "FAULT DETECTED" : "NORMAL OPERATION";
    }

    if ($("#relayText")) {
      $("#relayText").textContent =
        fault ? "OPEN" : "CLOSED";
    }

    if ($("#relayStatus")) {
      $("#relayStatus").textContent =
        fault ? "OPEN" : "CLOSED";
    }

    if ($("#buzzerStatus")) {
      $("#buzzerStatus").textContent =
        fault ? "ON" : "OFF";
    }

    if ($("#faultStatus")) {
      $("#faultStatus").textContent =
        fault ? faults.join(", ") : "NONE";
    }

    $("#motorPanel .lab-output")
      ?.classList.toggle("fault", fault);
  }

  [
    motorCurrent,
    motorVoltage,
    motorVibration,
    motorFlame,
    motorWater
  ].forEach(input => {
    input?.addEventListener("input", updateMotor);
  });

  $("#resetMotor")?.addEventListener("click", () => {
    motorCurrent.value = "0.6";
    motorVoltage.value = "220";

    motorVibration.checked = false;
    motorFlame.checked = false;
    motorWater.checked = false;

    updateMotor();
  });

  updateMotor();

  /* ========================================
     07. INVERTER WAVEFORM SIMULATION
  ======================================== */

  const inverterCanvas = $("#inverterCanvas");
  const inverterFrequency = $("#inverterFrequency");
  const inverterZero = $("#inverterZero");

  function drawInverter() {
    if (!inverterCanvas) return;

    const ctx = inverterCanvas.getContext("2d");
    if (!ctx) return;

    const width = inverterCanvas.width;
    const height = inverterCanvas.height;

    const frequency =
      Number(inverterFrequency?.value || 54.88);

    const zeroPercent =
      Number(inverterZero?.value || 20);

    const period = 1 / frequency;
    const totalTime = 3 * period;

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#202522";
    ctx.fillRect(0, 0, width, height);

    const left = 55;
    const right = width - 25;
    const top = 28;
    const bottom = height - 45;

    const graphWidth = right - left;
    const graphHeight = bottom - top;

    /* GRID */

    ctx.strokeStyle = "#3e483e";
    ctx.lineWidth = 1;

    for (let i = 0; i <= 12; i++) {
      const x = left + i * graphWidth / 12;

      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x, bottom);
      ctx.stroke();
    }

    for (let i = 0; i <= 6; i++) {
      const y = top + i * graphHeight / 6;

      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(right, y);
      ctx.stroke();
    }

    const centerY = (top + bottom) / 2;
    const amplitude = graphHeight * 0.36;

    function voltageAt(time) {
      const phase = (time % period) / period;
      const zeroFraction = zeroPercent / 100;
      const halfZero = zeroFraction / 2;

      if (phase < halfZero) return 0;
      if (phase < 0.5 - halfZero) return 12;
      if (phase < 0.5 + halfZero) return 0;
      if (phase < 1 - halfZero) return -12;
      return 0;
    }

    /* STEPPED WAVEFORM */

    ctx.strokeStyle = "#d9ff43";
    ctx.lineWidth = 3;
    ctx.lineJoin = "miter";
    ctx.beginPath();

    let previousY = null;

    const samples = 1500;

    for (let i = 0; i <= samples; i++) {
      const time = i / samples * totalTime;
      const value = voltageAt(time);

      const x = left + i / samples * graphWidth;
      const y = centerY - value / 12 * amplitude;

      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        if (y !== previousY) {
          ctx.lineTo(x, previousY);
        }
        ctx.lineTo(x, y);
      }

      previousY = y;
    }

    ctx.stroke();

    /* AXIS LABELS */

    ctx.fillStyle = "#eaece4";
    ctx.font = "15px monospace";
    ctx.textAlign = "right";

    ctx.fillText("+12 V", left - 10, centerY - amplitude + 5);
    ctx.fillText("0 V", left - 10, centerY + 5);
    ctx.fillText("-12 V", left - 10, centerY + amplitude + 5);

    ctx.textAlign = "left";
    ctx.fillText(
      frequency.toFixed(2) + " Hz",
      left,
      height - 12
    );

    ctx.textAlign = "right";
    ctx.fillText(
      "3 CYCLES",
      right,
      height - 12
    );
  }

  function updateInverter() {
    if ($("#frequencyValue")) {
      $("#frequencyValue").textContent =
        Number(inverterFrequency.value).toFixed(2) + " Hz";
    }

    if ($("#zeroValue")) {
      $("#zeroValue").textContent =
        inverterZero.value + "%";
    }

    drawInverter();
  }

  inverterFrequency?.addEventListener(
    "input",
    updateInverter
  );

  inverterZero?.addEventListener(
    "input",
    updateInverter
  );

  $("#resetInverter")?.addEventListener("click", () => {
    inverterFrequency.value = "54.88";
    inverterZero.value = "20";
    updateInverter();
  });

  updateInverter();

  /* ========================================
     08. INTERACTIVE CAREER TIMELINE
  ======================================== */

  const timelineData = {
    "2022": {
      title: "Beginning engineering studies",
      text:
        "Started the BSc in Electrical & Electronic Engineering at Ahsanullah University of Science and Technology."
    },

    "2023": {
      title: "Developing the engineering foundation",
      text:
        "Continued undergraduate engineering studies at AUST. This year is shown as part of the academic timeline; no separate organizational appointment is listed."
    },

    "2024": {
      title: "Moving into organizational roles",
      text:
        "Began the Organizing Director role at AIAA AUST Student Branch in December 2024. Also held campus engagement roles during 2024–2025 with Ulterior Engineering Ltd. and Interactive Cares."
    },

    "2025": {
      title: "Event execution and campus engagement",
      text:
        "Continued organizational and campus outreach responsibilities, including the AIAA AUST Student Branch role through June 2025."
    },

    "2026": {
      title: "Engineering graduation and leadership",
      text:
        "Completed BSc studies in Electrical & Electronic Engineering at AUST and served as Vice President of the AUST Robotics Club from January to July 2026."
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

    if ($("#timelineBigYear")) {
      $("#timelineBigYear").textContent = year;
    }

    const timelineCopy = $("#timelineCopy");

    if (timelineCopy) {
      const heading = timelineCopy.querySelector("h3");
      const paragraph = timelineCopy.querySelector("p");

      if (heading) heading.textContent = data.title;
      if (paragraph) paragraph.textContent = data.text;
    }
  }

  timelineButtons.forEach(button => {
    button.addEventListener("click", () => {
      selectYear(button.dataset.year);
    });
  });

  selectYear("2026");

  /* ========================================
     09. COPY EMAIL
  ======================================== */

  const copyEmailBtn = $("#copyEmailBtn");
  const copyEmailStatus = $("#copyEmailStatus");

  copyEmailBtn?.addEventListener("click", async () => {
    const email = copyEmailBtn.dataset.email;

    try {
      await navigator.clipboard.writeText(email);

      if (copyEmailStatus) {
        copyEmailStatus.textContent =
          "Email address copied.";
      }
    } catch (error) {
      if (copyEmailStatus) {
        copyEmailStatus.textContent =
          "Copy unavailable. Email: " + email;
      }
    }
  });

  /* ========================================
     10. ANIMATED Z/ LOGO
  ======================================== */

  const brand = $(".brand");
  const logoSlash = $(".logo-slash");

  if (brand && logoSlash && !reduceMotion) {
    brand.addEventListener("mouseenter", () => {
      logoSlash.style.transform =
        "rotate(22deg) translateY(-4px)";
    });

    brand.addEventListener("mouseleave", () => {
      logoSlash.style.transform = "";
    });

    brand.addEventListener("focusin", () => {
      logoSlash.style.transform =
        "rotate(22deg) translateY(-4px)";
    });

    brand.addEventListener("focusout", () => {
      logoSlash.style.transform = "";
    });
  }

});
