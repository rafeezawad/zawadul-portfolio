
/* ==========================================
   ZAWADUL — EDITORIAL ENGINEERING
   COMPLETE INTERACTIVE SCRIPT
========================================== */

document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const $ = selector => document.querySelector(selector);
  const $$ = selector => Array.from(
    document.querySelectorAll(selector)
  );

  const setText = (selector, value) => {
    const element = $(selector);
    if (element) element.textContent = value;
  };

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const scrollBehavior = reducedMotion ? "auto" : "smooth";

  /* HEADER */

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
    window.scrollTo({ top: 0, behavior: scrollBehavior });
  });

  function closeMenu() {
    siteNav?.classList.remove("open");
    menuToggle?.setAttribute("aria-expanded", "false");
    menuToggle?.setAttribute("aria-label", "Open menu");
    document.body.classList.remove("menu-open");
  }

  menuToggle?.addEventListener("click", () => {
    if (!siteNav) return;
    const open = siteNav.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute(
      "aria-label", open ? "Close menu" : "Open menu"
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
    ) closeMenu();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 850) closeMenu();
  });

  /* ACTIVE NAVIGATION */

  const navLinks = $$('.site-nav a[href^="#"]');
  const sections = navLinks.map(link =>
    document.getElementById(link.hash.slice(1))
  ).filter(Boolean);

  function updateActiveNav() {
    let active = null;
    const position = window.scrollY + 150;

    sections.forEach(section => {
      if (section.offsetTop <= position) active = section.id;
    });

    navLinks.forEach(link => {
      const selected = link.hash === "#" + active;
      link.classList.toggle("active", selected);
      if (selected) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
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
      .trim().toLowerCase();

    const filtering = query !== "" || activeFilter !== "all";
    let matches = 0;
    let visible = 0;

    cards.forEach((card, index) => {
      const categoryMatch =
        activeFilter === "all" ||
        card.dataset.category === activeFilter;

      const searchable = (
        (card.dataset.search || "") + " " + card.textContent
      ).toLowerCase();

      const match = categoryMatch && searchable.includes(query);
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
        ? `Showing ${visible} matching projects`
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
      "aria-expanded", String(expanded)
    );

    setText(
      "#toggleProjectsText",
      expanded ? "SHOW FEWER PROJECTS" : "VIEW ALL NINE PROJECTS"
    );

    setText(".expand-icon", expanded ? "↖" : "↘");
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

    imageIndex = (
      index + imageGallery.length
    ) % imageGallery.length;

    const button = imageGallery[imageIndex];

    if (dialogImage) {
      dialogImage.src = button.dataset.image;
      dialogImage.alt = button.dataset.caption || "Project image";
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
    const delta = event.changedTouches[0].screenX - touchX;

    if (Math.abs(delta) > 50) {
      showImage(imageIndex + (delta < 0 ? 1 : -1));
    }
    touchX = null;
  }, { passive: true });

  imageDialog?.addEventListener("click", event => {
    if (event.target === imageDialog) imageDialog.close();
  });

  imageDialog?.addEventListener("close", () => {
    dialogImage?.removeAttribute("src");
    if (previousFocus?.isConnected) previousFocus.focus();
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

      setText("#reportDialogTitle", reportNames[key] || "PROJECT REPORT");

      if (reportFrame) {
        reportFrame.removeAttribute("src");
        reportFrame.hidden = !path;
      }

      if (reportMessage) {
        reportMessage.hidden = Boolean(path);
        reportMessage.textContent = path ? "" :
          "A PDF preview has not been configured for this project. Open its case study for the available documentation.";
      }

      if (reportLink) {
        reportLink.hidden = !path;
        if (path) reportLink.href = path;
        else reportLink.removeAttribute("href");
      }

      if (path && reportFrame) reportFrame.src = path;
      reportDialog.showModal();
    });
  });

  $("#closeReportDialog")?.addEventListener("click", () => {
    reportDialog?.close();
  });

  reportDialog?.addEventListener("click", event => {
    if (event.target === reportDialog) reportDialog.close();
  });

  reportDialog?.addEventListener("close", () => {
    reportFrame?.removeAttribute("src");
  });

  /* CAREER TIMELINE */

  const timelineData = {
    "2022": {
      title: "Beginning engineering studies",
      text: "Started the BSc in Electrical & Electronic Engineering at Ahsanullah University of Science and Technology."
    },
    "2023": {
      title: "Developing the engineering foundation",
      text: "Continued undergraduate engineering studies at AUST, building technical knowledge through coursework and laboratory work."
    },
    "2024": {
      title: "Moving into organizational roles",
      text: "Began serving as Organizing Director at AIAA AUST Student Branch in December 2024. Also held campus engagement roles during 2024–2025."
    },
    "2025": {
      title: "Event execution and campus engagement",
      text: "Continued engineering event coordination and campus outreach, including the AIAA AUST Student Branch role through June 2025."
    },
    "2026": {
      title: "Engineering graduation and leadership",
      text: "Completed BSc studies in Electrical & Electronic Engineering at AUST and served as Vice President of AUST Robotics Club from January to July 2026."
    }
  };

  $$("#timelineYears button").forEach(button => {
    button.addEventListener("click", () => {
      const year = button.dataset.year;
      const data = timelineData[year];
      if (!data) return;

      $$("#timelineYears button").forEach(item => {
        const active = item === button;
        item.classList.toggle("active", active);
        item.setAttribute("aria-pressed", String(active));
      });

      setText("#timelineBigYear", year);
      setText("#timelineCopy h3", data.title);
      setText("#timelineCopy p", data.text);
    });
  });

  /* ENGINEERING LAB TABS */

  const labTabs = $$(".lab-tab");
  const labPanels = {
    motor: $("#motorPanel"),
    inverter: $("#inverterPanel"),
    robot: $("#robotPanel"),
    overload: $("#overloadPanel"),
    am: $("#amPanel"),
    fsr: $("#fsrPanel")
  };

  function selectLab(name, focus = false) {
    labTabs.forEach(tab => {
      const active = tab.dataset.lab === name;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      if (active && focus) tab.focus();
    });

    Object.entries(labPanels).forEach(([key, panel]) => {
      if (panel) panel.hidden = key !== name;
    });

    if (name === "inverter") drawInverter();
    if (name === "am") drawAMCurve();
  }

  labTabs.forEach((tab, index) => {
    tab.addEventListener("click", () => {
      selectLab(tab.dataset.lab);
    });

    tab.addEventListener("keydown", event => {
      if (
        event.key !== "ArrowLeft" &&
        event.key !== "ArrowRight"
      ) return;

      event.preventDefault();
      const direction = event.key === "ArrowRight" ? 1 : -1;
      const next = (
        index + direction + labTabs.length
      ) % labTabs.length;

      selectLab(labTabs[next].dataset.lab, true);
    });
  });

  selectLab("motor");

  /* 01 MOTOR PROTECTION */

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

    setText("#currentValue", current.toFixed(2) + " A");
    setText("#voltageValue", voltage + " V");
    setText("#diagramVoltage", voltage + " V");
    setText("#motorStateLabel",
      fault ? "FAULT DETECTED" : "NORMAL OPERATION");
    setText("#relayText", fault ? "OPEN" : "CLOSED");
    setText("#relayStatus", fault ? "OPEN" : "CLOSED");
    setText("#buzzerStatus", fault ? "ON" : "OFF");
    setText("#faultStatus", fault ? faults.join(", ") : "NONE");

    $("#motorOutput")?.classList.toggle("fault", fault);
  }

  [
    motorCurrent, motorVoltage, motorVibration,
    motorFlame, motorWater
  ].forEach(input => input?.addEventListener(
    "input", updateMotor
  ));

  $("#resetMotor")?.addEventListener("click", () => {
    motorCurrent.value = "0.6";
    motorVoltage.value = "220";
    motorVibration.checked = false;
    motorFlame.checked = false;
    motorWater.checked = false;
    updateMotor();
  });

  updateMotor();

  /* 02 INVERTER */

  const inverterCanvas = $("#inverterCanvas");
  const inverterFrequency = $("#inverterFrequency");
  const inverterZero = $("#inverterZero");

  function drawInverter() {
    if (!inverterCanvas) return;
    const ctx = inverterCanvas.getContext("2d");
    if (!ctx) return;

    const w = inverterCanvas.width;
    const h = inverterCanvas.height;
    const frequency = Number(inverterFrequency.value);
    const zero = Number(inverterZero.value) / 100;

    ctx.fillStyle = "#202522";
    ctx.fillRect(0, 0, w, h);

    const left = 65, right = w - 25;
    const top = 30, bottom = h - 50;
    const middle = (top + bottom) / 2;
    const amplitude = (bottom - top) * .36;

    ctx.strokeStyle = "#3e483e";
    ctx.lineWidth = 1;

    for (let i = 0; i <= 12; i++) {
      const x = left + i * (right - left) / 12;
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x, bottom);
      ctx.stroke();
    }

    for (let i = 0; i <= 6; i++) {
      const y = top + i * (bottom - top) / 6;
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(right, y);
      ctx.stroke();
    }

    function voltageAt(phase) {
      const p = phase % 1;
      if (p < zero / 2) return 0;
      if (p < .5 - zero / 2) return 12;
      if (p < .5 + zero / 2) return 0;
      if (p < 1 - zero / 2) return -12;
      return 0;
    }

    ctx.strokeStyle = "#d9ff43";
    ctx.lineWidth = 3;
    ctx.beginPath();

    let previousY = null;
    const samples = 1500;

    for (let i = 0; i <= samples; i++) {
      const phase = i / samples * 3;
      const value = voltageAt(phase);
      const x = left + i / samples * (right - left);
      const y = middle - value / 12 * amplitude;

      if (i === 0) ctx.moveTo(x, y);
      else {
        if (y !== previousY) ctx.lineTo(x, previousY);
        ctx.lineTo(x, y);
      }
      previousY = y;
    }

    ctx.stroke();

    ctx.fillStyle = "#eaece4";
    ctx.font = "15px monospace";
    ctx.textAlign = "right";
    ctx.fillText("+12 V", left - 10, middle - amplitude + 5);
    ctx.fillText("0 V", left - 10, middle + 5);
    ctx.fillText("-12 V", left - 10, middle + amplitude + 5);

    ctx.textAlign = "left";
    ctx.fillText(frequency.toFixed(2) + " Hz", left, h - 12);
    ctx.textAlign = "right";
    ctx.fillText("3 CYCLES", right, h - 12);
  }

  function updateInverter() {
    setText("#frequencyValue",
      Number(inverterFrequency.value).toFixed(2) + " Hz");
    setText("#zeroValue", inverterZero.value + "%");
    drawInverter();
  }

  inverterFrequency?.addEventListener("input", updateInverter);
  inverterZero?.addEventListener("input", updateInverter);

  $("#resetInverter")?.addEventListener("click", () => {
    inverterFrequency.value = "54.88";
    inverterZero.value = "20";
    updateInverter();
  });

  updateInverter();

  /* 03 ROBOTICS */

  const robotDistance = $("#robotDistance");
  const robotBody = $("#robotBody");
  const robotObject = $("#robotObject");

  let robotRunning = false;
  let robotTimers = [];

  function clearRobotTimers() {
    robotTimers.forEach(clearTimeout);
    robotTimers = [];
  }

  function scheduleRobot(callback, delay) {
    robotTimers.push(setTimeout(callback, delay));
  }

  function updateRobotDistance() {
    const distance = Number(robotDistance?.value || 40);
    setText("#robotDistanceValue", distance + " cm");
    setText("#robotReadoutDistance", distance + " cm");

    if (!robotRunning) {
      setText("#robotStateLabel",
        distance <= 15 ? "OBSTACLE DETECTED" : "PATH CLEAR");
      setText("#robotStatus",
        distance <= 15 ? "STOP REQUIRED" : "READY");
    }
  }

  function resetRobot() {
    clearRobotTimers();
    robotRunning = false;
    robotBody?.classList.remove("robot-moving");
    robotObject?.classList.remove(
      "robot-carried", "robot-delivered"
    );

    if (robotDistance) robotDistance.value = "40";
    setText("#robotStatus", "READY");
    setText("#robotStateLabel", "READY");
    setText("#robotGripper", "OPEN");
    updateRobotDistance();
  }

  robotDistance?.addEventListener("input", () => {
    if (!robotRunning) updateRobotDistance();
  });

  $("#robotStart")?.addEventListener("click", () => {
    if (robotRunning) return;

    clearRobotTimers();
    robotBody?.classList.remove("robot-moving");
    robotObject?.classList.remove(
      "robot-carried", "robot-delivered"
    );

    const distance = Number(robotDistance.value);

    if (distance > 15) {
      setText("#robotStatus", "MOVING FORWARD");
      setText("#robotStateLabel", "PATH CLEAR");
      setText("#robotGripper", "OPEN");
      return;
    }

    robotRunning = true;
    robotDistance.disabled = true;
    setText("#robotStatus", "OBSTACLE DETECTED");
    setText("#robotStateLabel", "STOPPING");

    scheduleRobot(() => {
      setText("#robotStatus", "APPROACHING OBJECT");
      robotBody?.classList.add("robot-moving");
    }, 500);

    scheduleRobot(() => {
      setText("#robotStatus", "GRIPPING OBJECT");
      setText("#robotGripper", "CLOSED");
      robotObject?.classList.add("robot-carried");
    }, 1800);

    scheduleRobot(() => {
      setText("#robotStatus", "MOVING TO DROP ZONE");
    }, 3000);

    scheduleRobot(() => {
      robotObject?.classList.remove("robot-carried");
      robotObject?.classList.add("robot-delivered");
      setText("#robotGripper", "OPEN");
      setText("#robotStatus", "OBJECT DELIVERED");
      setText("#robotStateLabel", "SEQUENCE COMPLETE");
      robotRunning = false;
      robotDistance.disabled = false;
    }, 4200);
  });

  $("#robotReset")?.addEventListener("click", () => {
    if (robotDistance) robotDistance.disabled = false;
    resetRobot();
  });

  updateRobotDistance();

  /* 04 OVERLOAD */

  const bulbCount = $("#bulbCount");
  let overloadTripped = false;

  function updateOverload() {
    if (!bulbCount) return;

    const count = Number(bulbCount.value);
    const current = count * 100 / 220;

    if (current > .7) overloadTripped = true;

    setText("#bulbCountValue", count);
    setText("#overloadCurrent", current.toFixed(3) + " A");
    setText("#overloadRelay",
      overloadTripped ? "OPEN" : "CLOSED");
    setText("#overloadBuzzer",
      overloadTripped ? "ON" : "OFF");
    setText("#overloadStateLabel",
      overloadTripped ? "OVERLOAD TRIPPED" : "NORMAL");

    $$(".sim-bulb").forEach((bulb, index) => {
      const connected = index < count;
      bulb.classList.toggle("connected", connected);
      bulb.classList.toggle(
        "lit", connected && !overloadTripped
      );
    });

    $("#overloadOutput")?.classList.toggle(
      "fault", overloadTripped
    );
  }

  bulbCount?.addEventListener("input", updateOverload);

  $("#overloadReset")?.addEventListener("click", () => {
    overloadTripped = false;
    bulbCount.value = "1";
    updateOverload();
  });

  updateOverload();

  /* 05 AM RECEIVER */

  const amCapacitance = $("#amCapacitance");
  const amCanvas = $("#amCanvas");
  const AM_L = 44e-6;

  function amFrequencyHz(capacitancePF) {
    return 1 / (
      2 * Math.PI *
      Math.sqrt(AM_L * capacitancePF * 1e-12)
    );
  }

  function drawAMCurve() {
    if (!amCanvas) return;
    const ctx = amCanvas.getContext("2d");
    if (!ctx) return;

    const w = amCanvas.width, h = amCanvas.height;
    const resonance =
      amFrequencyHz(Number(amCapacitance.value)) / 1e6;

    ctx.fillStyle = "#202522";
    ctx.fillRect(0, 0, w, h);

    const left = 65, right = w - 30;
    const top = 30, bottom = h - 50;

    ctx.strokeStyle = "#3d493d";
    ctx.lineWidth = 1;

    for (let i = 0; i <= 10; i++) {
      const x = left + (right - left) * i / 10;
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x, bottom);
      ctx.stroke();
    }

    for (let i = 0; i <= 5; i++) {
      const y = top + (bottom - top) * i / 5;
      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(right, y);
      ctx.stroke();
    }

    const minF = .4, maxF = 2.5;
    const xAt = f =>
      left + (f - minF) / (maxF - minF) * (right - left);

    ctx.strokeStyle = "#d9ff43";
    ctx.lineWidth = 3;
    ctx.beginPath();

    for (let i = 0; i <= 700; i++) {
      const f = minF + (maxF - minF) * i / 700;
      const response = 1 / Math.sqrt(
        1 + Math.pow((f - resonance) / .11, 2)
      );
      const x = xAt(f);
      const y = bottom - response * (bottom - top) * .9;

      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    const markerX = xAt(resonance);
    if (markerX >= left && markerX <= right) {
      ctx.strokeStyle = "#c65c3a";
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(markerX, top);
      ctx.lineTo(markerX, bottom);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.fillStyle = "#eaece4";
    ctx.font = "14px monospace";
    ctx.textAlign = "left";
    ctx.fillText("0.4 MHz", left, h - 15);
    ctx.textAlign = "right";
    ctx.fillText("2.5 MHz", right, h - 15);
  }

  function updateAM() {
    if (!amCapacitance) return;

    const capacitance = Number(amCapacitance.value);
    const mhz = amFrequencyHz(capacitance) / 1e6;
    const value = mhz.toFixed(3) + " MHz";

    setText("#amCapValue", capacitance + " pF");
    setText("#amCapReadout", capacitance + " pF");
    setText("#amFrequency", value);
    setText("#amFrequencyReadout", value);
    setText("#amBandStatus",
      mhz >= .53 && mhz <= 1.6
        ? "AM BROADCAST BAND"
        : "OUTSIDE AM BAND");

    drawAMCurve();
  }

  amCapacitance?.addEventListener("input", updateAM);

  $("#amReset")?.addEventListener("click", () => {
    amCapacitance.value = "400";
    updateAM();
  });

  updateAM();

  /* 06 FSR FORCE MEASUREMENT */

  const fsrForce = $("#fsrForce");
  const fsrLEDs = $$("#fsrLedBar span");

  function updateFSR() {
    if (!fsrForce) return;

    const force = Number(fsrForce.value);

    // Illustrative response, not a measured calibration.
    const resistance = 100 / Math.pow(force + .5, 1.3);
    const normalized = (force - .1) / 9.9;
    const ledCount = Math.max(
      1, Math.min(10, Math.ceil(normalized * 10))
    );

    fsrLEDs.forEach((led, index) => {
      led.classList.toggle("active", index < ledCount);
    });

    const forceText = force.toFixed(1) + " N";
    setText("#fsrForceValue", forceText);
    setText("#fsrMainForce", forceText);
    setText("#fsrReadoutForce", forceText);
    setText("#fsrResistance", resistance.toFixed(2) + " kΩ");
    setText("#fsrLedLevel", ledCount + " / 10");
  }

  fsrForce?.addEventListener("input", updateFSR);

  $("#fsrReset")?.addEventListener("click", () => {
    fsrForce.value = "2";
    updateFSR();
  });

  updateFSR();

  /* COPY EMAIL */

  $("#copyEmailBtn")?.addEventListener("click", async () => {
    const email = $("#copyEmailBtn").dataset.email;

    try {
      await navigator.clipboard.writeText(email);
      setText("#copyEmailStatus", "Email address copied.");
    } catch (error) {
      setText("#copyEmailStatus",
        "Copy unavailable. Email: " + email);
    }
  });

});
