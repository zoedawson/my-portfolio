
document.addEventListener("DOMContentLoaded", () => {

  // =====================================
  // ELEMENTS
  // =====================================

  const journey = document.querySelector(".home__star-scroll-journey");
  const portal = document.querySelector(".home__star-portal");
  const home = document.querySelector(".home");
  const blueStar = document.querySelector(".home__blue-star");
  const orange = document.querySelector(".home__orange");
  const projects = document.querySelector(".home__projects");

  if (!journey || !portal || !home || !blueStar || !orange || !projects) {
    console.error("Portal elements not found.");
    return;
  }

  const isMobile = window.matchMedia("(max-width: 700px)");

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  const directProjectEntry =
  document.documentElement.classList.contains("direct-project-entry");

  const maxZoom =
    parseFloat(
      getComputedStyle(home).getPropertyValue("--portal-zoom")
    ) || 24;


  // =====================================
  // DIRECT ENTRY STATE
  // =====================================

  if (directProjectEntry) {
    document.documentElement.classList.add("direct-project-entry");
    document.documentElement.classList.add("skip-welcome");

    document.body.classList.add("page-ready", "skip-welcome");

    home.classList.add("is-loaded", "projects-active");

    projects.style.opacity = "1";
    projects.style.visibility = "visible";

    orange.style.opacity = "0";
    blueStar.style.opacity = "0";
  }


  // =====================================
  // SCROLL PROGRESS
  // =====================================

  function getProgress() {
    const distance = journey.offsetHeight - portal.clientHeight;

    if (distance <= 0) return 0;

    const progress =
      -journey.getBoundingClientRect().top / distance;

    return Math.max(0, Math.min(1, progress));
  }

  function smoothRange(value, start, end) {
    const x = Math.max(
      0,
      Math.min(1, (value - start) / (end - start))
    );

    return x * x * (3 - 2 * x);
  }


  // =====================================
  // JOURNEY POSITIONS
  // =====================================

  function getJourneyStart() {
    return journey.getBoundingClientRect().top + window.scrollY;
  }

  function getJourneyEnd() {
    return (
      getJourneyStart() +
      journey.offsetHeight -
      portal.clientHeight
    );
  }


  // =====================================
  // PORTAL ANIMATION
  // =====================================

  let previousProjectsActive = directProjectEntry;
  let scrollFrameRequested = false;

  function updateScroll() {
    scrollFrameRequested = false;

    const progress = getProgress();

    const name = home.querySelector(".home__name");
    const intro = home.querySelector(".home__intro");


    // Text movement
    const textProgress = smoothRange(progress, 0.02, 0.18);

    if (name) {
      name.style.setProperty(
        "--scroll-y",
        `${-120 * textProgress}px`
      );

      name.style.setProperty(
        "--scroll-opacity",
        1 - textProgress
      );
    }

    if (intro) {
      intro.style.setProperty(
        "--scroll-y",
        `${120 * textProgress}px`
      );

      intro.style.setProperty(
        "--scroll-opacity",
        1 - textProgress
      );
    }


    // Star zoom
    const zoomProgress = smoothRange(progress, 0.02, 0.70);
    const scale = 1 + zoomProgress * (maxZoom - 1);

    blueStar.style.transform =
      `translate3d(-50%, -50%, 0) scale(${scale})`;


    // Projects appear
    projects.style.opacity = smoothRange(progress, 0.16, 0.42);


    // Orange artwork fades
    orange.style.opacity =
      1 - smoothRange(progress, 0.42, 0.62);


    // Star fades
    blueStar.style.opacity =
      1 - smoothRange(progress, 0.52, 0.72);


    // Activate gallery
    const projectsActive = progress >= 0.72;

    if (projectsActive && !previousProjectsActive) {
      projects.scrollTop = 0;
    }

    home.classList.toggle("projects-active", projectsActive);

    previousProjectsActive = projectsActive;
  }


  function requestScrollUpdate() {
    if (scrollFrameRequested) return;

    scrollFrameRequested = true;
    requestAnimationFrame(updateScroll);
  }

  window.addEventListener("scroll", requestScrollUpdate, {
    passive: true
  });

  window.addEventListener("resize", requestScrollUpdate);


// =====================================
// DIRECT ENTRY POSITIONING
// =====================================

if (directProjectEntry) {

  function enterProjectsDirectly() {

    // Prevent transitions from animating during positioning
    home.classList.add("direct-positioning");

    // Calculate the final gallery position
    const destination = getJourneyEnd();

    // Jump without animation
    window.scrollTo(0, destination);

    // Reset the internal gallery scroll
    projects.scrollTop = 0;

    // Set the gallery to its final visual state
    projects.style.opacity = "1";
    projects.style.visibility = "visible";

    orange.style.opacity = "0";
    blueStar.style.opacity = "0";

    home.classList.add("projects-active", "is-loaded");
    previousProjectsActive = true;


    // Wait until the browser has painted the correct position
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {

        document.documentElement.classList.remove(
          "direct-project-entry",
          "skip-welcome"
        );

        document.body.classList.remove("skip-welcome");

        document.documentElement.classList.add("direct-entry-ready");

        home.classList.remove("direct-positioning");

        // Resume normal scroll-driven animation
        updateScroll();

      });
    });
  }

  if (document.readyState === "complete") {
    requestAnimationFrame(() => {
      requestAnimationFrame(enterProjectsDirectly);
    });
  } else {
    window.addEventListener("load", () => {
      requestAnimationFrame(() => {
        requestAnimationFrame(enterProjectsDirectly);
      });
    }, { once: true });
  }
}

  // =====================================
  // DESKTOP — CLICK TO ENTER
  // =====================================

  portal.addEventListener("click", (event) => {
    if (isMobile.matches) return;

    if (event.target.closest("a, button")) return;

    const start = getJourneyStart();

    if (Math.abs(window.scrollY - start) > 30) return;

    window.scrollTo({
      top: getJourneyEnd(),
      behavior: reducedMotion ? "auto" : "smooth"
    });
  });


  // =====================================
  // DESKTOP — WHEEL TO ENTER / RETURN
  // =====================================

  window.addEventListener("wheel", (event) => {
    if (isMobile.matches) return;

    const start = getJourneyStart();
    const end = getJourneyEnd();
    const current = window.scrollY;

    if (
      event.deltaY > 0 &&
      Math.abs(current - start) < 30
    ) {
      event.preventDefault();

      window.scrollTo({
        top: end,
        behavior: reducedMotion ? "auto" : "smooth"
      });

    } else if (
      event.deltaY < 0 &&
      Math.abs(current - end) < 30
    ) {
      event.preventDefault();

      window.scrollTo({
        top: start,
        behavior: reducedMotion ? "auto" : "smooth"
      });
    }

  }, { passive: false });


  // =====================================
  // MOBILE — SWIPE / SCROLL UP TO RETURN
  // =====================================

  let touchStartY = 0;
  let startedAtTop = false;

  function returnHome() {
    window.scrollTo({
      top: getJourneyStart(),
      behavior: reducedMotion ? "auto" : "smooth"
    });
  }


  // Real touch devices
  projects.addEventListener("touchstart", (event) => {
    if (!home.classList.contains("projects-active")) return;

    touchStartY = event.touches[0].clientY;
    startedAtTop = projects.scrollTop <= 2;

  }, { passive: true });


  projects.addEventListener("touchend", (event) => {
    if (!home.classList.contains("projects-active")) return;

    const movement =
      event.changedTouches[0].clientY - touchStartY;

    if (
      startedAtTop &&
      projects.scrollTop <= 2 &&
      movement > 80
    ) {
      returnHome();
    }

  }, { passive: true });


  // Mouse wheel — useful for Chrome device emulation
  projects.addEventListener("wheel", (event) => {
    if (!isMobile.matches) return;
    if (!home.classList.contains("projects-active")) return;

    if (event.deltaY < 0 && projects.scrollTop <= 2) {
      event.preventDefault();
      returnHome();
    }

  }, { passive: false });


  // =====================================
  // CAROUSEL CENTRE FOCUS
  // =====================================

  const carousel = document.querySelector(".projects-carousel");

  if (carousel) {

    const cards = carousel.querySelectorAll(
      ".projects-carousel__group:not([aria-hidden='true']) .project-card"
    );

    function updateCenterCard() {
      if (!cards.length) return;

      const rect = carousel.getBoundingClientRect();
      const mobile = isMobile.matches;

      const center = mobile
        ? rect.top + rect.height / 2
        : rect.left + rect.width / 2;

      let closest = null;
      let closestDistance = Infinity;

      cards.forEach((card) => {
        const cardRect = card.getBoundingClientRect();

        const cardCenter = mobile
          ? cardRect.top + cardRect.height / 2
          : cardRect.left + cardRect.width / 2;

        const distance = Math.abs(center - cardCenter);

        if (distance < closestDistance) {
          closestDistance = distance;
          closest = card;
        }
      });

      cards.forEach((card) => {
        card.classList.toggle("is-centered", card === closest);
      });
    }

    updateCenterCard();

    window.setInterval(updateCenterCard, 200);

    window.addEventListener("resize", updateCenterCard);

    carousel.addEventListener("scroll", updateCenterCard, {
      passive: true
    });
  }


  // =====================================
  // INITIALISE
  // =====================================

  if (directProjectEntry) {

    projects.style.opacity = "1";
    projects.style.visibility = "visible";

    orange.style.opacity = "0";
    blueStar.style.opacity = "0";

    home.classList.add("is-loaded", "projects-active");

    previousProjectsActive = true;

  } else {

    projects.style.opacity = "0";
    projects.style.visibility = "";

    orange.style.opacity = "1";
    blueStar.style.opacity = "1";

    home.classList.remove("projects-active");

    previousProjectsActive = false;

    requestAnimationFrame(updateScroll);
  }

});


// =====================================
// LIGHTWEIGHT DIGITAL GRAIN
// =====================================

(() => {

  const existing = document.getElementById("digital-grain");

  if (existing) existing.remove();

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { alpha: true });

  if (!ctx) return;

  canvas.id = "digital-grain";

  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100%",
    height: "100%",
    pointerEvents: "none",
    zIndex: "99999",
    opacity: "0.16",
    mixBlendMode: "overlay",
    imageRendering: "pixelated"
  });

  document.body.appendChild(canvas);

  const grainScale = 4;
  const frameInterval = 140;

  let imageData;
  let lastFrame = 0;

  function resizeGrain() {
    canvas.width = Math.ceil(window.innerWidth / grainScale);
    canvas.height = Math.ceil(window.innerHeight / grainScale);

    imageData = ctx.createImageData(canvas.width, canvas.height);
  }

  function generateGrain(timestamp) {

    if (!document.hidden && timestamp - lastFrame >= frameInterval) {

      lastFrame = timestamp;

      const pixels = imageData.data;

      for (let i = 0; i < pixels.length; i += 4) {
        const value = Math.random() * 255;

        pixels[i] = value;
        pixels[i + 1] = value;
        pixels[i + 2] = value;
        pixels[i + 3] = 100;
      }

      ctx.putImageData(imageData, 0, 0);
    }

    requestAnimationFrame(generateGrain);
  }

  resizeGrain();

  window.addEventListener("resize", resizeGrain);

  requestAnimationFrame(generateGrain);

})();


// =====================================
// LOADING SCREEN
// =====================================

(async function finishPageLoading() {

  const home = document.querySelector(".home");
  const directProjectEntry =
  document.documentElement.classList.contains("direct-project-entry");

  // Returning directly to Projects
if (directProjectEntry) {
  document.body.classList.add("page-ready");
  return;
}


  // Normal homepage loading
  const minimumTime = new Promise(resolve => {
    setTimeout(resolve, 2000);
  });


  // Wait for fonts
  if (document.fonts) {
    await document.fonts.ready;
  }


  // Wait for homepage images
  const images = [...document.querySelectorAll(".home img")]
    .filter(img => img.loading !== "lazy");

  await Promise.all(
    images.map(async (img) => {

      if (!img.complete) {
        await new Promise(resolve => {
          img.addEventListener("load", resolve, { once: true });
          img.addEventListener("error", resolve, { once: true });
        });
      }

      if (img.naturalWidth && img.decode) {
        await img.decode().catch(() => { });
      }

    })
  );


  // Reveal homepage
  if (home) {
    home.classList.add("is-loaded");
  }

  await minimumTime;

  document.body.classList.add("page-ready");

})();


// =====================================
// MOBILE NAVIGATION
// =====================================

(() => {

  const menuToggle = document.querySelector(".projects-menu-toggle");
  const mobileNav = document.querySelector(".projects-nav--mobile");

  if (!menuToggle || !mobileNav) return;

  const navLinks = mobileNav.querySelectorAll("a");


  function openMenu() {

    mobileNav.classList.add("is-open");
    menuToggle.classList.add("is-active");

    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Close menu");

    mobileNav.setAttribute("aria-hidden", "false");
    mobileNav.inert = false;

    document.body.style.overflow = "hidden";
  }


  function closeMenu() {

    mobileNav.classList.remove("is-open");
    menuToggle.classList.remove("is-active");

    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");

    mobileNav.setAttribute("aria-hidden", "true");
    mobileNav.inert = true;

    document.body.style.overflow = "";
  }


  menuToggle.addEventListener("click", () => {

    if (mobileNav.classList.contains("is-open")) {
      closeMenu();
    } else {
      openMenu();
    }

  });


  navLinks.forEach(link => {
    link.addEventListener("click", closeMenu);
  });


  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });


  window.addEventListener("resize", () => {
    if (window.innerWidth > 768) closeMenu();
  });


  closeMenu();

})();
