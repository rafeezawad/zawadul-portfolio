
document.addEventListener("DOMContentLoaded", () => {
  "use strict";

  const menu = document.getElementById("projectMenuToggle");
  const nav = document.getElementById("projectNavigation");

  function closeMenu() {
    nav?.classList.remove("open");
    menu?.setAttribute("aria-expanded", "false");
    menu?.setAttribute("aria-label", "Open navigation");
    document.body.classList.remove("project-menu-open");
  }

  menu?.addEventListener("click", () => {
    if (!nav) return;
    const open = nav.classList.toggle("open");
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label",
      open ? "Close navigation" : "Open navigation");
    document.body.classList.toggle("project-menu-open", open);
  });

  nav?.querySelectorAll("a").forEach(link =>
    link.addEventListener("click", closeMenu)
  );

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeMenu();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 850) closeMenu();
  });

  document.addEventListener("click", event => {
    if (nav?.classList.contains("open") &&
        !nav.contains(event.target) &&
        !menu?.contains(event.target)) closeMenu();
  });

  /* IMAGE GALLERY */

  const gallery = Array.from(document.querySelectorAll(
    ".project-gallery img, .case-gallery img"
  ));

  const dialog = document.getElementById("projectLightbox");
  const dialogImage = document.getElementById("projectLightboxImage");
  const dialogTitle = document.getElementById("projectLightboxTitle");
  const counter = document.getElementById("projectImageCount");
  let currentIndex = 0;
  let touchX = null;
  let previousFocus = null;

  function showImage(index) {
    if (!gallery.length || !dialogImage) return;
    currentIndex = (index + gallery.length) % gallery.length;
    const image = gallery[currentIndex];
    dialogImage.src = image.currentSrc || image.src;
    dialogImage.alt = image.alt || "Project image";
    if (dialogTitle) dialogTitle.textContent =
      image.alt || "PROJECT IMAGE";
    if (counter) counter.textContent =
      `${currentIndex + 1} / ${gallery.length}`;
  }

  gallery.forEach((image, index) => {
    image.tabIndex = 0;
    image.setAttribute("role", "button");
    image.setAttribute("aria-label",
      "Enlarge " + (image.alt || "project image"));

    function openImage() {
      if (!dialog || !image.complete || !image.naturalWidth) return;
      previousFocus = document.activeElement;
      showImage(index);
      dialog.showModal();
    }

    image.addEventListener("click", openImage);
    image.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openImage();
      }
    });
  });

  document.getElementById("projectLightboxClose")
    ?.addEventListener("click", () => dialog?.close());

  document.getElementById("projectImagePrevious")
    ?.addEventListener("click", () => showImage(currentIndex - 1));

  document.getElementById("projectImageNext")
    ?.addEventListener("click", () => showImage(currentIndex + 1));

  document.addEventListener("keydown", event => {
    if (!dialog?.open) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      showImage(currentIndex + 1);
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      showImage(currentIndex - 1);
    }
  });

  dialogImage?.addEventListener("touchstart", event => {
    touchX = event.changedTouches[0].screenX;
  }, { passive: true });

  dialogImage?.addEventListener("touchend", event => {
    if (touchX === null) return;
    const delta = event.changedTouches[0].screenX - touchX;
    if (Math.abs(delta) > 50) {
      showImage(currentIndex + (delta < 0 ? 1 : -1));
    }
    touchX = null;
  }, { passive: true });

  dialog?.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });

  dialog?.addEventListener("close", () => {
    dialogImage?.removeAttribute("src");
    if (previousFocus && document.contains(previousFocus))
      previousFocus.focus();
  });

  /* PDF REPORT PREVIEW */

  const reportDialog = document.getElementById("projectReportDialog");
  const reportFrame = document.getElementById("projectReportFrame");
  const reportLink = document.getElementById("projectReportNewTab");

  document.querySelectorAll(".project-report-preview")
    .forEach(button => {
      button.addEventListener("click", () => {
        const path = button.dataset.report;
        if (!path || !reportDialog || !reportFrame) return;
        reportFrame.src = path;
        if (reportLink) reportLink.href = path;
        reportDialog.showModal();
      });
    });

  document.getElementById("projectReportClose")
    ?.addEventListener("click", () => reportDialog?.close());

  reportDialog?.addEventListener("click", event => {
    if (event.target === reportDialog) reportDialog.close();
  });

  reportDialog?.addEventListener("close", () => {
    reportFrame?.removeAttribute("src");
  });
});
