/* =========================================
   PROJECT PAGE — JAVASCRIPT
========================================= */

document.addEventListener("DOMContentLoaded", () => {
    console.log("Project JS loaded successfully!");

    /* =========================================
       GLASS NAV — MOUSE PARALLAX
    ========================================= */

    const nav = document.querySelector(".project-floating-nav");

    if (nav) {
        const reduceMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        if (!reduceMotion) {
            nav.addEventListener("mousemove", (event) => {
                nav.classList.remove("is-resetting-glow");

                const bounds = nav.getBoundingClientRect();

                if (!bounds.width || !bounds.height) return;

                const x = (event.clientX - bounds.left) / bounds.width;
                const y = (event.clientY - bounds.top) / bounds.height;

                const rotateY = (x - 0.5) * 12;
                const rotateX = (0.5 - y) * 12;

                nav.style.setProperty("--mouse-x", `${x * 100}%`);
                nav.style.setProperty("--mouse-y", `${y * 100}%`);

                nav.style.setProperty("--tilt-x", `${rotateX}deg`);
                nav.style.setProperty("--tilt-y", `${rotateY}deg`);

                nav.querySelectorAll("a").forEach((link, index) => {
                    const depth = index === 0 ? -1 : 1;

                    link.style.transform = `translate3d(
                        ${(x - 0.5) * 5 * depth}px,
                        ${(y - 0.5) * 5}px,
                        8px
                    )`;
                });
            });

            nav.addEventListener("mouseleave", () => {
                nav.classList.add("is-resetting-glow");

                nav.style.setProperty("--mouse-x", "50%");
                nav.style.setProperty("--mouse-y", "50%");

                nav.style.setProperty("--tilt-x", "0deg");
                nav.style.setProperty("--tilt-y", "0deg");

                nav.querySelectorAll("a").forEach(link => {
                    link.style.transform = "translate3d(0, 0, 0)";
                });
            });
        }
    }


  /* =========================================
   PROJECT TITLE — RESPONSIVE AUTO FIT
========================================= */

const title = document.querySelector(".project-title");
const container = document.querySelector(".project-title-section__content");

if (title && container) {

    function fitTitle() {

        if (window.innerWidth <= 700) {
            title.style.fontSize = "";
            title.style.whiteSpace = "normal";
            return;
        }

        title.style.whiteSpace = "nowrap";

        let fontSize = 64;
        title.style.fontSize = `${fontSize}px`;

        const availableWidth = container.clientWidth;

        if (!availableWidth) return;

        while (title.scrollWidth > availableWidth && fontSize > 20) {
            fontSize -= 1;
            title.style.fontSize = `${fontSize}px`;
        }
    }

    if (document.fonts) {
        document.fonts.ready.then(fitTitle);
    } else {
        fitTitle();
    }

    window.addEventListener("resize", fitTitle);
}

    /* =========================================
       PROJECT NAVIGATION — PREVIOUS / NEXT
    ========================================= */

    const projects = [
        {
            name: "NETFIX",
            url: "netfix.html"
        },
        {
            name: "DON'T TEST YOUR LUCK",
            url: "lumo.html"
        },
        {
            name: "UNIGNORABLE ORANGE",
            url: "orangeguy.html"
        },
        {
            name: "CURA",
            url: "cura.html"
        },
        {
            name: "SOUR POWER-UP",
            url: "powerade.html"
        }
    ];

    if (nav) {

        const currentPage = window.location.pathname
            .replace(/\/+$/, "")
            .split("/")
            .pop()
            .replace(/\.html$/i, "")
            .toLowerCase();

        const currentIndex = projects.findIndex(project =>
            project.url
                .replace(/\.html$/i, "")
                .toLowerCase() === currentPage
        );

        if (currentIndex !== -1) {

            const previousIndex =
                (currentIndex - 1 + projects.length) % projects.length;

            const nextIndex =
                (currentIndex + 1) % projects.length;

            const previousProject = projects[previousIndex];
            const nextProject = projects[nextIndex];

            const previousLink = nav.querySelector(
                ".project-floating-nav__previous"
            );

            const nextLink = nav.querySelector(
                ".project-floating-nav__next"
            );

            if (previousLink) {

                previousLink.href = previousProject.url;

                previousLink.setAttribute(
                    "aria-label",
                    `Previous project: ${previousProject.name}`
                );

                const previousName = previousLink.querySelector(
                    ".project-floating-nav__name"
                );

                if (previousName) {
                    previousName.textContent = previousProject.name;
                }
            }

            if (nextLink) {

                nextLink.href = nextProject.url;

                nextLink.setAttribute(
                    "aria-label",
                    `Next project: ${nextProject.name}`
                );

                const nextName = nextLink.querySelector(
                    ".project-floating-nav__name"
                );

                if (nextName) {
                    nextName.textContent = nextProject.name;
                }
            }

        } else {
            console.error("Project page not matched:", currentPage);
        }
    }


    /* =========================================
       SCROLL REVEAL — PROJECT SECTIONS
    ========================================= */

    const revealSections = document.querySelectorAll(".project-section");

    revealSections.forEach(section => {
        section.classList.add("scroll-reveal");
    });

    if ("IntersectionObserver" in window) {

        const revealObserver = new IntersectionObserver(
            entries => {
                entries.forEach(entry => {

                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        revealObserver.unobserve(entry.target);
                    }

                });
            },
            {
                threshold: 0,
                rootMargin: "0px 0px -10% 0px"
            }
        );

        revealSections.forEach(section => {
            revealObserver.observe(section);
        });

    } else {

        revealSections.forEach(section => {
            section.classList.add("is-visible");
        });
    }


    /* =========================================
       GLASS PAGE PROGRESS
    ========================================= */

    const progressBar = document.querySelector(".page-progress__fill");

    const percentageText = document.querySelector(
        ".page-progress__percentage"
    );

    if (progressBar && percentageText) {

        function updateProgress() {

            const scrollTop = window.scrollY;
            const scrollHeight = document.documentElement.scrollHeight;
            const clientHeight = window.innerHeight;

            const scrollableHeight = scrollHeight - clientHeight;

            let progress = scrollableHeight > 0
                ? (scrollTop / scrollableHeight) * 100
                : 0;

            progress = Math.min(100, Math.max(0, progress));

            progressBar.style.width = `${progress}%`;

            percentageText.textContent =
                `${Math.round(progress).toString().padStart(2, "0")}%`;
        }

        window.addEventListener("scroll", updateProgress, {
            passive: true
        });

        window.addEventListener("resize", updateProgress);

        updateProgress();
    }


    /* =========================================
       CLICK TO EXPAND PROJECT IMAGES
       SINGLE DELEGATED HANDLER
    ========================================= */

    document.addEventListener("click", (event) => {

        const image = event.target.closest(".project-page img");

        if (!image || image.closest(".project-image-overlay")) return;

        if (document.querySelector(".project-image-overlay")) return;

        const overlay = document.createElement("div");

        overlay.className = "project-image-overlay";

        const expandedImage = document.createElement("img");

        expandedImage.src = image.currentSrc || image.src;
        expandedImage.alt = image.alt || "";

        const closeButton = document.createElement("button");

        closeButton.className = "project-image-overlay__close";
        closeButton.innerHTML = "&times;";
        closeButton.setAttribute("aria-label", "Close image");
        closeButton.type = "button";

        overlay.appendChild(expandedImage);
        overlay.appendChild(closeButton);

        document.body.appendChild(overlay);

        requestAnimationFrame(() => {
            overlay.classList.add("active");
        });

        let closed = false;

        function closeOverlay() {

            if (closed) return;

            closed = true;

            overlay.classList.remove("active");

            setTimeout(() => {
                overlay.remove();
            }, 300);

            document.removeEventListener("keydown", handleKey);
        }

        function handleKey(e) {

            if (e.key === "Escape") {
                closeOverlay();
            }
        }

        closeButton.addEventListener("click", closeOverlay);

        overlay.addEventListener("click", e => {

            if (e.target !== expandedImage) {
                closeOverlay();
            }
        });

        document.addEventListener("keydown", handleKey);

    });

});