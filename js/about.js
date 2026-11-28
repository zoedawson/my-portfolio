
/* =========================================
   TAROT — INTERACTIONS
========================================= */

const stage = document.getElementById("tarot-stage");
const cards = [...document.querySelectorAll(".tarot-card")];
const shuffleButton = document.getElementById("shuffle-cards");

let activeCard = null;
let offsetX = 0;
let offsetY = 0;
let hasDragged = false;
let dragThreshold = 5;


/* =========================================
   RANDOM SCATTER
   AVOID CENTRAL INTRO
========================================= */

function randomiseLayout(animated = true) {

  const stageRect = stage.getBoundingClientRect();

  const stageWidth = stageRect.width;
  const stageHeight = stageRect.height;

  const padding = 20;
  const intro = stage.querySelector(".about-centre");

  // Create a protected zone around the name and intro
  let exclusionZone = null;

  if (intro) {

    const introRect = intro.getBoundingClientRect();

    const zonePadding = 50;

    exclusionZone = {
      left: introRect.left - stageRect.left - zonePadding,
      right: introRect.right - stageRect.left + zonePadding,
      top: introRect.top - stageRect.top - zonePadding,
      bottom: introRect.bottom - stageRect.top + zonePadding
    };

  }

  cards.forEach((card, index) => {

    const cardWidth = card.offsetWidth;
    const cardHeight = card.offsetHeight;

    const maxX = Math.max(
      padding,
      stageWidth - cardWidth - padding
    );

    const maxY = Math.max(
      padding,
      stageHeight - cardHeight - padding
    );

    let x = padding;
    let y = padding;
    let rotation = 0;
    let validPosition = false;

    // Try to find a position outside the intro zone
    for (let attempt = 0; attempt < 250; attempt++) {

      x = padding + Math.random() * (maxX - padding);
      y = padding + Math.random() * (maxY - padding);

      rotation = Math.random() * 30 - 15;

      // Account approximately for card rotation
      const radians = Math.abs(rotation) * Math.PI / 180;

      const rotatedWidth =
        cardWidth * Math.cos(radians) +
        cardHeight * Math.sin(radians);

      const rotatedHeight =
        cardHeight * Math.cos(radians) +
        cardWidth * Math.sin(radians);

      const cardCentreX = x + cardWidth / 2;
      const cardCentreY = y + cardHeight / 2;

      const cardBounds = {
        left: cardCentreX - rotatedWidth / 2,
        right: cardCentreX + rotatedWidth / 2,
        top: cardCentreY - rotatedHeight / 2,
        bottom: cardCentreY + rotatedHeight / 2
      };

      // Check whether the card intersects the intro zone
      const overlapsIntro = exclusionZone && (
        cardBounds.right > exclusionZone.left &&
        cardBounds.left < exclusionZone.right &&
        cardBounds.bottom > exclusionZone.top &&
        cardBounds.top < exclusionZone.bottom
      );

      if (!overlapsIntro) {
        validPosition = true;
        break;
      }

    }

    // Fallback position if a valid random position wasn't found
    if (!validPosition) {

      x = padding;
      y = padding;
      rotation = 0;

    }

    card.style.left = x + "px";
    card.style.top = y + "px";

    card.style.right = "auto";
    card.style.bottom = "auto";

    card.style.rotate = rotation + "deg";

    card.style.transition = animated
      ? "left 1.1s cubic-bezier(.22,1,.36,1), " +
        "top 1.1s cubic-bezier(.22,1,.36,1), " +
        "rotate 1.1s cubic-bezier(.22,1,.36,1)"
      : "none";

    card.style.zIndex = index + 1;

  });

}

/* =========================================
   INITIAL CARD STACK
========================================= */

function initialiseDeck() {

  const stageRect = stage.getBoundingClientRect();

  // Stack directly over the name
  const centreX = stageRect.width / 2;
  const centreY = stageRect.height / 2;

  const stackRotations = [-4, 3, -2, 5, -5, 2, -3, 4];

  cards.forEach((card, index) => {

    card.style.transition = "none";

    card.style.left = centreX - card.offsetWidth / 2 + "px";
    card.style.top = centreY - card.offsetHeight / 2 + "px";

    card.style.right = "auto";
    card.style.bottom = "auto";

    card.style.rotate = stackRotations[index] + "deg";

    card.style.opacity = "1";
    card.style.zIndex = 30 + index;

  });

  // Keep intro beneath the stacked deck
  const intro = stage.querySelector(".about-centre");

  if (intro) {
    intro.style.zIndex = "20";
  }

  // Force initial render
  stage.offsetHeight;

  // Deal cards out
  setTimeout(() => {

    randomiseLayout(true);

  }, 900);

}


/* =========================================
   SHUFFLE
========================================= */

shuffleButton.addEventListener("click", () => {

  randomiseLayout(true);

});


/* =========================================
   FLIP / MOBILE FULLSCREEN REVEAL
========================================= */

function closeMobileCard() {

  const openCard = stage.querySelector(".mobile-open");

  if (!openCard) return;

  openCard.classList.remove("mobile-open", "flipped");
  stage.classList.remove("card-open");

}


cards.forEach(card => {

  card.addEventListener("click", event => {

    event.stopPropagation();

    if (hasDragged) {
      hasDragged = false;
      return;
    }

    /* MOBILE */

    if (window.innerWidth <= 600) {

      if (card.classList.contains("mobile-open")) {
        closeMobileCard();
        return;
      }

      closeMobileCard();

      card.classList.add("mobile-open");
      stage.classList.add("card-open");

      // Flip after expansion begins
      setTimeout(() => {
        card.classList.add("flipped");
      }, 180);

      return;

    }

    /* DESKTOP */

    card.classList.toggle("flipped");

  });

});


/* =========================================
   TAP OUTSIDE — CLOSE
========================================= */

stage.addEventListener("click", () => {

  if (window.innerWidth <= 600) {
    closeMobileCard();
  }

});


/* =========================================
   ESCAPE — CLOSE / UNFLIP
========================================= */

document.addEventListener("keydown", event => {

  if (event.key === "Escape") {

    closeMobileCard();

    cards.forEach(card => {
      card.classList.remove("flipped");
    });

  }

});


/* =========================================
   DRAG CARDS
========================================= */

cards.forEach(card => {

  card.addEventListener("pointerdown", event => {

    if (event.button !== 0) return;

    // Don't drag an expanded mobile card
    if (card.classList.contains("mobile-open")) return;

    activeCard = card;
    hasDragged = false;

    const rect = card.getBoundingClientRect();

    offsetX = event.clientX - rect.left;
    offsetY = event.clientY - rect.top;

    card.style.transition = "none";
    card.style.zIndex = 50;

    card.setPointerCapture(event.pointerId);

  });


  card.addEventListener("pointermove", event => {

    if (activeCard !== card) return;

    const stageRect = stage.getBoundingClientRect();

    const x = event.clientX - stageRect.left - offsetX;
    const y = event.clientY - stageRect.top - offsetY;

    if (
      Math.abs(event.movementX) > dragThreshold ||
      Math.abs(event.movementY) > dragThreshold
    ) {
      hasDragged = true;
    }

    activeCard.style.left = x + "px";
    activeCard.style.top = y + "px";

    activeCard.style.right = "auto";
    activeCard.style.bottom = "auto";

  });


  card.addEventListener("pointerup", () => {

    if (activeCard === card) {

      card.style.transition =
        "left 0.3s ease, top 0.3s ease, rotate 0.3s ease";

      activeCard = null;

      setTimeout(() => {
        hasDragged = false;
      }, 100);

    }

  });


  card.addEventListener("pointercancel", () => {

    activeCard = null;
    hasDragged = false;

  });

});


/* =========================================
   INITIAL LOAD
   STACK → RANDOM SCATTER
========================================= */

initialiseDeck();


/* =========================================
   RESIZE
========================================= */

window.addEventListener("resize", () => {

  // Don't rearrange cards while one is expanded on mobile
  if (stage.classList.contains("card-open")) return;

  randomiseLayout(false);

});


/* =========================================
   OPTIMISED COLOURED DIGITAL GRAIN
   MATCHED TO HOME PAGE
========================================= */

(() => {

  const existing = document.getElementById("digital-grain");

  if (existing) existing.remove();

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", { alpha: true });

  canvas.id = "digital-grain";

  Object.assign(canvas.style, {
    position: "fixed",
    inset: "0",
    width: "100%",
    height: "100%",
    pointerEvents: "none",
    zIndex: "99999",
    opacity: "0.24",
    mixBlendMode: "overlay",
    imageRendering: "pixelated"
  });

  document.body.appendChild(canvas);

  const grainScale = 2;
  const frameInterval = 100;

  let imageData;
  let lastFrame = 0;

  function resizeGrain() {

    canvas.width = Math.ceil(window.innerWidth / grainScale);
    canvas.height = Math.ceil(window.innerHeight / grainScale);

    imageData = ctx.createImageData(
      canvas.width,
      canvas.height
    );

  }

  function generateGrain(timestamp) {

    if (document.hidden) {
      requestAnimationFrame(generateGrain);
      return;
    }

    if (timestamp - lastFrame >= frameInterval) {

      lastFrame = timestamp;

      const pixels = imageData.data;

      for (let i = 0; i < pixels.length; i += 4) {

        pixels[i] = Math.random() * 255;
        pixels[i + 1] = Math.random() * 255;
        pixels[i + 2] = Math.random() * 255;
        pixels[i + 3] = Math.random() * 255;

      }

      ctx.putImageData(imageData, 0, 0);

    }

    requestAnimationFrame(generateGrain);

  }

  resizeGrain();

  window.addEventListener("resize", resizeGrain);

  requestAnimationFrame(generateGrain);

})();
