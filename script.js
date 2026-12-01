
/* ==========================================
   ZAWADUL / EDITORIAL ENGINEERING
   COMPLETE JAVASCRIPT
========================================== */

document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const header = document.getElementById("siteHeader");
  const menuToggle = document.getElementById("menuToggle");
  const siteNav = document.getElementById("siteNav");
  const backTop = document.getElementById("backTop");
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const scrollBehavior = reduceMotion ? "auto" : "smooth";

  /* HEADER AND BACK TO TOP */

  function updateScrollUI() {
    const y = window.scrollY;

    if (header) {
      header.classList.toggle("scrolled", y > 30);
    }

    if (backTop) {
      backTop.classList.toggle("visible", y > 650);
    }
  }

  window.addEventListener("scroll", updateScrollUI, {
    passive: true
  });

  updateScrollUI();

  if (backTop) {
    backTop.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: scrollBehavior
      });
    });
  }

  /* MOBILE MENU */

  function closeMenu() {
    if (!menuToggle || !siteNav) return;

    siteNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
    document.body.classList.remove("menu-open");
  }

  if (menuToggle && siteNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = siteNav.classList.toggle("open");

      menuToggle.setAttribute(
        "aria-expanded",
        String(isOpen)
      );

      menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Close menu" : "Open menu"
      );

      document.body.classList.toggle("menu-open", isOpen);
    });

    siteNav.querySelectorAll("a").forEach(link => {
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
        siteNav.classList.contains("open") &&
        !siteNav.contains(event.target) &&
        !menuToggle.contains(event.target)
      ) {
        closeMenu();
      }
    });
  }

  /* ACTIVE NAVIGATION */

  const navLinks = Array.from(
    document.querySelectorAll('.site-nav a[href^="#"]')
  );

  const sections = navLinks
    .map(link => document.getElementById(
      link.getAttribute("href").slice(1)
    ))
    .filter(Boolean);

  let navTicking = false;

  function updateActiveNavigation() {
    const position = window.scrollY + 150;
    let current = sections[0];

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

    navTicking = false;
  }

  if (sections.length) {
    window.addEventListener("scroll", () => {
      if (!navTicking) {
        requestAnimationFrame(updateActiveNavigation);
        navTicking = true;
      }
    }, { passive: true });

    updateActiveNavigation();
  }

  /* VIEW ALL PROJECTS */

  const projectGrid = document.getElementById("projectGrid");
  const toggleProjects = document.getElementById("toggleProjects");
  const toggleText = document.getElementById("toggleProjectsText");

  if (projectGrid && toggleProjects) {
    const extraProjects = Array.from(
      projectGrid.querySelectorAll(".extra-project")
    );

    let expanded = false;

    function updateProjects() {
      extraProjects.forEach(card => {
        card.hidden = !expanded;
      });

      toggleProjects.setAttribute(
        "aria-expanded",
        String(expanded)
      );

      if (toggleText) {
        toggleText.textContent = expanded
          ? "SHOW FEWER PROJECTS"
          : "VIEW ALL NINE PROJECTS";
      }

      const icon = toggleProjects.querySelector(".expand-icon");
      if (icon) {
        icon.textContent = expanded ? "↖" : "↘";
      }
    }

    updateProjects();

    toggleProjects.addEventListener("click", () => {
      expanded = !expanded;
      updateProjects();

      if (!expanded) {
        document.getElementById("projects").scrollIntoView({
          behavior: scrollBehavior,
          block: "start"
        });
      }
    });
  }

  /* COPY EMAIL */

  const copyEmailBtn = document.getElementById("copyEmailBtn");
  const copyEmailStatus = document.getElementById("copyEmailStatus");

  if (copyEmailBtn) {
    copyEmailBtn.addEventListener("click", async () => {
      const email = copyEmailBtn.dataset.email;

      try {
        await navigator.clipboard.writeText(email);
        if (copyEmailStatus) {
          copyEmailStatus.textContent = "Email address copied.";
        }
      } catch (error) {
        if (copyEmailStatus) {
          copyEmailStatus.textContent =
            "Copy unavailable. Email: " + email;
        }
      }
    });
  }

  /* SUBTLE INTERACTION ON HERO PORTRAIT */

  const portrait = document.querySelector(".portrait-mat");

  if (portrait && !reduceMotion) {
    portrait.addEventListener("mousemove", event => {
      if (window.innerWidth <= 850) return;

      const rect = portrait.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;

      portrait.style.transform =
        `perspective(900px) rotateY(${x * 5}deg) rotateX(${-y * 5}deg) rotate(2deg)`;
    });

    portrait.addEventListener("mouseleave", () => {
      portrait.style.transform = "";
    });
  }

});
