/* Re-use of this code on stories not produced by Harpoon Productions is not permitted */

(function () {

    "use strict";

    console.log("CavMag 36 contents navigation");

    /* =========================================
       CONFIGURATION
       ========================================= */

    /* New CavMag 36 Contents button image */

    const logoUrl =
        "https://harpn.s3.eu-west-2.amazonaws.com/cavmag/cavmag36/cavmag_logo_edition36.png";

    /* Original wide logo for expanded panel */

    const logoUrlInner =
        "https://harpn.s3.eu-west-2.amazonaws.com/cavmag/cavmag35/cavmag_wide_edition35.png";

    let currentPageIndex = -1;
    let gliderInstance = null;
    let splideInstance = null;
    let contentsButton = null;
    let contentsPanel = null;
    let panelOpen = false;
    let initialised = false;

    const desktopMedia = window.matchMedia(
        "(min-width: 800px)"
    );

    /* =========================================
       FIND RELATED STORIES
       ========================================= */

    function getContentsSection() {

        const sections = document.querySelectorAll(
            ".Theme-RelatedStoriesSection:not(.cavmag-contents-section)"
        );

        return sections[sections.length - 1] || null;

    }

    function getContentsList(section) {

        if (!section) return null;

        return Array.from(
            section.querySelectorAll("ul")
        ).find(list =>
            list.querySelector(
                "a.related-story-card[href]"
            )
        ) || null;

    }

    /* =========================================
       NORMALISE URLS
       ========================================= */

    function normaliseUrl(url) {

        try {

            const parsed = new URL(
                url,
                window.location.href
            );

            return parsed.origin +
                parsed.pathname
                    .replace(/\/index\.html$/i, "")
                    .replace(/\/+$/, "");

        } catch (error) {

            return url;

        }

    }

    /* =========================================
       EXTRACT ARTICLE LINKS
       ========================================= */

    function extractLinks(list) {

        const currentUrl = normaliseUrl(
            window.location.href
        );

        const links = Array.from(
            list.querySelectorAll(
                "a.related-story-card[href]"
            )
        )
        .filter(card =>
            card.getAttribute("href").trim()
        )
        .map(card => ({

            href: card.href,

            label: (
                card.querySelector(
                    ".related-story-title"
                ) || card
            ).textContent.trim(),

            current:
                normaliseUrl(card.href) === currentUrl

        }));

        currentPageIndex = links.findIndex(
            link => link.current
        );

        return links;

    }

    /* =========================================
       PREVIOUS / NEXT BUTTONS
       ========================================= */

    function createNavigationButton(
        text,
        url,
        isPrevious
    ) {

        const buttonContainer =
            document.createElement("a");

        buttonContainer.classList.add(
            "button_container",
            isPrevious ? "prev" : "next"
        );

        const button = document.createElement("div");

        button.className = "button";
        button.textContent = text;

        const arrow = document.createElement("div");

        arrow.className = "arrow";

        arrow.textContent =
            isPrevious ? "←" : "→";

        arrow.setAttribute("aria-hidden", "true");

        buttonContainer.appendChild(button);
        buttonContainer.appendChild(arrow);

        if (url) {

            buttonContainer.href = url;

            buttonContainer.setAttribute(
                "aria-label",
                isPrevious
                    ? "Previous article"
                    : "Next article"
            );

        } else {

            buttonContainer.classList.add("hide");

            buttonContainer.setAttribute(
                "tabindex",
                "-1"
            );

            buttonContainer.setAttribute(
                "aria-hidden",
                "true"
            );

        }

        return buttonContainer;

    }

    /* =========================================
       OPEN CONTENTS PANEL
       ========================================= */

    function openContents() {

        if (!contentsPanel) return;

        panelOpen = true;

        document.body.classList.add(
            "show-custom-mini-nav"
        );

        document.body.classList.remove(
            "scroll-up"
        );

        contentsButton.setAttribute(
            "aria-expanded",
            "true"
        );

        contentsPanel.removeAttribute("inert");

        contentsPanel.setAttribute(
            "aria-hidden",
            "false"
        );

        requestAnimationFrame(() => {

            initialiseVisibleCarousel();

            contentsPanel.querySelector(
                ".cavmag-contents-close"
            )?.focus({ preventScroll: true });

        });

    }

    /* =========================================
       CLOSE CONTENTS PANEL
       ========================================= */

    function closeContents(restoreFocus = false) {

        if (!contentsPanel) return;

        panelOpen = false;

        document.body.classList.remove(
            "show-custom-mini-nav",
            "tab_options",
            "tab_container"
        );

        contentsButton.setAttribute(
            "aria-expanded",
            "false"
        );

        if (restoreFocus) {

            document.body.classList.remove(
                "custom-nav-hidden"
            );

            contentsButton.focus({
                preventScroll: true
            });

        } else if (
            contentsPanel.contains(document.activeElement)
        ) {

            document.activeElement.blur();

        }

        contentsPanel.setAttribute(
            "inert",
            ""
        );

        contentsPanel.setAttribute(
            "aria-hidden",
            "true"
        );

    }

    /* =========================================
       RENDER BOTTOM NAVIGATION
       ========================================= */

    function renderCustomNavigation(links) {

        document.body.classList.add(
            "custom-nav-hidden"
        );

        const navContainer =
            document.createElement("nav");

        navContainer.className = "nav_container";

        navContainer.setAttribute(
            "aria-label",
            "Magazine navigation"
        );

        /* Previous article */

        const prevUrl =
            currentPageIndex > 0
                ? links[currentPageIndex - 1].href
                : null;

        const prevButton =
            createNavigationButton(
                "Previous",
                prevUrl,
                true
            );

        navContainer.appendChild(prevButton);

        /* Central Contents button */

        contentsButton =
            document.createElement("button");

        contentsButton.type = "button";

        contentsButton.classList.add(
            "button_container",
            "contents"
        );

        contentsButton.setAttribute(
            "aria-label",
            "Open magazine contents"
        );

        contentsButton.setAttribute(
            "aria-expanded",
            "false"
        );

        contentsButton.setAttribute(
            "aria-controls",
            "cavmag-contents-panel"
        );

        const middleLogo =
            document.createElement("img");

        middleLogo.src = logoUrl;
        middleLogo.className = "edition-logo";
        middleLogo.alt = "";

        const contentsLabel =
            document.createElement("span");

        contentsLabel.className = "contents-label";
        contentsLabel.textContent = "Contents";

        contentsButton.appendChild(middleLogo);
        contentsButton.appendChild(contentsLabel);

        contentsButton.addEventListener(
            "click",
            openContents
        );

        navContainer.appendChild(contentsButton);

        /* Next article */

        const nextUrl =
            currentPageIndex >= 0 &&
            currentPageIndex < links.length - 1
                ? links[currentPageIndex + 1].href
                : null;

        const nextButton =
            createNavigationButton(
                "Next",
                nextUrl,
                false
            );

        navContainer.appendChild(nextButton);

        document.body.appendChild(navContainer);

        initialiseSwipeNavigation(
            prevUrl,
            nextUrl
        );

    }

    /* =========================================
       CREATE CONTENTS PANEL
       ========================================= */

    function renderContentsPanel(links, list) {

        contentsPanel =
            document.createElement("div");

        contentsPanel.className =
            "custom-min-nav-container";

        contentsPanel.id =
            "cavmag-contents-panel";

        contentsPanel.setAttribute(
            "role",
            "region"
        );

        contentsPanel.setAttribute(
            "aria-label",
            "Magazine contents"
        );

        contentsPanel.setAttribute(
            "aria-hidden",
            "true"
        );

        contentsPanel.setAttribute("inert", "");

        /* =====================================
           HEADER — ORIGINAL WIDE LOGO
           ===================================== */

        const header =
            document.createElement("div");

        header.className = "inner-logo-container";

        const logoAnchor =
            document.createElement("a");

        logoAnchor.href = links[0].href;

        logoAnchor.setAttribute(
            "aria-label",
            "Magazine cover"
        );

        const innerLogo =
            document.createElement("img");

        innerLogo.src = logoUrlInner;
        innerLogo.className = "edition-logo-inner";
        innerLogo.alt = "CavMag";

        logoAnchor.appendChild(innerLogo);

        const heading =
            document.createElement("div");

        heading.className = "cavmag-panel-heading";
        heading.textContent = "Contents";

        const closeButton =
            document.createElement("button");

        closeButton.type = "button";
        closeButton.className = "cavmag-contents-close";
        closeButton.textContent = "×";

        closeButton.setAttribute(
            "aria-label",
            "Close contents"
        );

        closeButton.addEventListener(
            "click",
            () => closeContents(true)
        );

        header.appendChild(logoAnchor);
        header.appendChild(heading);
        header.appendChild(closeButton);

        contentsPanel.appendChild(header);

        /* =====================================
           CAROUSEL STRUCTURE
           ===================================== */

        const section =
            document.createElement("div");

        section.classList.add(
            "Theme-RelatedStoriesSection",
            "cavmag-contents-section"
        );

        const layer =
            document.createElement("div");

        layer.classList.add(
            "Theme-RelatedStories",
            "Theme-RelatedStories--Title"
        );

        const host =
            document.createElement("div");

        host.className = "related-stories-list";

        /* Desktop and mobile copies */

        const desktopList = list.cloneNode(true);
        const mobileList = list.cloneNode(true);

        prepareCards(desktopList, links);
        prepareCards(mobileList, links);

        createGliderMarkup(host, desktopList);
        createSplideMarkup(host, mobileList);

        layer.appendChild(host);
        section.appendChild(layer);

        contentsPanel.appendChild(section);

        document.body.appendChild(contentsPanel);

    }

    /* =========================================
       PREPARE ARTICLE CARDS
       ========================================= */

    function prepareCards(list, links) {

        list.removeAttribute("id");
        list.removeAttribute("style");

        list.querySelectorAll("[id]").forEach(
            element => element.removeAttribute("id")
        );

        list.querySelectorAll("li").forEach(
            item => {

                item.removeAttribute("style");

            }
        );

        const cards = list.querySelectorAll(
            "a.related-story-card"
        );

        cards.forEach(card => {

            card.removeAttribute("tabindex");

            const link = links.find(item =>
                normaliseUrl(item.href) ===
                normaliseUrl(card.href)
            );

            if (link?.current) {

                card.classList.add("current-link");

                card.setAttribute(
                    "aria-current",
                    "page"
                );

            }

            card.querySelectorAll("img").forEach(
                img => {

                    img.loading = "eager";

                }
            );

        });

    }

    /* =========================================
       GLIDER MARKUP — DESKTOP
       ========================================= */

    function createGliderMarkup(parent, list) {

        const container =
            document.createElement("div");

        container.className = "glider-contain";

        list.className = "glider";

        const prevArrow =
            document.createElement("button");

        prevArrow.type = "button";
        prevArrow.className = "glider-prev";
        prevArrow.textContent = "«";

        prevArrow.setAttribute(
            "aria-label",
            "Previous contents slide"
        );

        const nextArrow =
            document.createElement("button");

        nextArrow.type = "button";
        nextArrow.className = "glider-next";
        nextArrow.textContent = "»";

        nextArrow.setAttribute(
            "aria-label",
            "Next contents slide"
        );

        const dots =
            document.createElement("div");

        dots.className = "dots";

        container.appendChild(list);
        container.appendChild(prevArrow);
        container.appendChild(nextArrow);
        container.appendChild(dots);

        parent.appendChild(container);

    }

    /* =========================================
       SPLIDE MARKUP — MOBILE
       ========================================= */

    function createSplideMarkup(parent, list) {

        const container =
            document.createElement("div");

        container.className = "splide";

        container.setAttribute(
            "aria-label",
            "Magazine articles"
        );

        const track =
            document.createElement("div");

        track.className = "splide__track";

        list.className = "splide__list";

        list.querySelectorAll("li").forEach(
            slide => {

                slide.classList.add(
                    "splide__slide"
                );

            }
        );

        track.appendChild(list);
        container.appendChild(track);

        parent.appendChild(container);

    }

    /* =========================================
       INITIALISE VISIBLE CAROUSEL
       ========================================= */

    function initialiseVisibleCarousel() {

        if (!contentsPanel || !panelOpen) return;

        const startIndex = Math.max(
            0,
            currentPageIndex
        );

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        /* Desktop */

        if (desktopMedia.matches) {

            const container =
                contentsPanel.querySelector(
                    ".glider-contain"
                );

            const list =
                container.querySelector(".glider");

            if (typeof Glider !== "function") {

                console.warn("Glider is not loaded");
                return;

            }

            if (!gliderInstance) {

                gliderInstance = new Glider(list, {

                    slidesToShow: 2,
                    slidesToScroll: 1,
                    draggable: true,

                    arrows: {
                        prev: container.querySelector(
                            ".glider-prev"
                        ),
                        next: container.querySelector(
                            ".glider-next"
                        )
                    },

                    dots: container.querySelector(
                        ".dots"
                    ),

                    scrollLock: true,
                    scrollLockDelay: 150,
                    dragVelocity: 1,
                    duration: reducedMotion ? 0 : 0.5

                });

            } else {

                gliderInstance.refresh(true);

            }

            gliderInstance.scrollItem(startIndex);

        } else {

            /* Mobile */

            const container =
                contentsPanel.querySelector(".splide");

            if (typeof Splide !== "function") {

                console.warn("Splide is not loaded");
                return;

            }

            if (!splideInstance) {

                splideInstance = new Splide(
                    container,
                    {

                        type: "slide",
                        rewind: true,

                        perPage: 1,
                        perMove: 1,

                        gap: "12px",

                        pagination: true,
                        arrows: false,

                        start: startIndex,

                        speed: reducedMotion ? 0 : 450,
                        drag: true,

                        reducedMotion: {
                            speed: 0,
                            rewindSpeed: 0
                        }

                    }
                );

                splideInstance.mount();

            } else {

                splideInstance.refresh();
                splideInstance.go(startIndex);

            }

        }

    }

    /* =========================================
       REFRESH ON RESPONSIVE BREAKPOINT CHANGE
       ========================================= */

    desktopMedia.addEventListener(
        "change",
        () => {

            if (panelOpen) {

                requestAnimationFrame(
                    initialiseVisibleCarousel
                );

            }

        }
    );

    /* =========================================
       ARTICLE SWIPE NAVIGATION
       ========================================= */

    function initialiseSwipeNavigation(
        prevUrl,
        nextUrl
    ) {

        let touchStartX = 0;
        let touchStartY = 0;
        let validSwipe = false;

        document.body.addEventListener(
            "touchstart",
            event => {

                validSwipe = false;

                if (panelOpen) return;

                if (
                    event.target.closest(
                        ".Theme-RelatedStories, " +
                        ".custom-min-nav-container, " +
                        ".nav_container, " +
                        ".glider, .splide, " +
                        "button, a, input, textarea"
                    )
                ) return;

                if (event.touches.length !== 1) return;

                touchStartX =
                    event.changedTouches[0].screenX;

                touchStartY =
                    event.changedTouches[0].screenY;

                validSwipe = true;

            },
            { passive: true }
        );

        document.body.addEventListener(
            "touchend",
            event => {

                if (!validSwipe || panelOpen) return;

                validSwipe = false;

                const distanceX =
                    event.changedTouches[0].screenX -
                    touchStartX;

                const distanceY = Math.abs(
                    event.changedTouches[0].screenY -
                    touchStartY
                );

                if (distanceY > 100) return;

                if (Math.abs(distanceX) < 75) return;

                if (
                    Math.abs(distanceX) <
                    distanceY * 1.5
                ) return;

                if (distanceX > 75 && prevUrl) {

                    window.location.href = prevUrl;

                } else if (
                    distanceX < -75 && nextUrl
                ) {

                    window.location.href = nextUrl;

                }

            },
            { passive: true }
        );

        document.body.addEventListener(
            "touchcancel",
            () => {

                validSwipe = false;

            },
            { passive: true }
        );

    }

    /* =========================================
       SHOW / HIDE NAVIGATION ON SCROLL
       ========================================= */

    function initialiseScrollNavigation() {

        let lastScrollTop = Math.max(
            0,
            window.scrollY
        );

        let ticking = false;

        const scrollThreshold = 5;

        window.addEventListener(
            "scroll",
            () => {

                if (ticking) return;

                ticking = true;

                requestAnimationFrame(() => {

                    const currentScrollTop =
                        Math.max(
                            0,
                            window.scrollY
                        );

                    const difference =
                        currentScrollTop -
                        lastScrollTop;

                    if (
                        Math.abs(difference) <
                        scrollThreshold
                    ) {

                        ticking = false;
                        return;

                    }

                    if (
                        difference > 0 &&
                        currentScrollTop > 150
                    ) {

                        /* Scrolling down */

                        document.body.classList.add(
                            "custom-nav-hidden"
                        );

                        document.body.classList.remove(
                            "scroll-up"
                        );

                        if (panelOpen) {

                            closeContents();

                        }

                    } else if (difference < 0) {

                        /* Scrolling up */

                        document.body.classList.remove(
                            "custom-nav-hidden"
                        );

                        document.body.classList.add(
                            "scroll-up"
                        );

                    }

                    lastScrollTop = currentScrollTop;

                    ticking = false;

                });

            },
            { passive: true }
        );

    }

    /* =========================================
       CLOSE CONTENTS WHEN CLICKING OUTSIDE
       ========================================= */

    document.addEventListener(
        "click",
        event => {

            if (!panelOpen) return;

            if (
                event.target.closest(
                    ".custom-min-nav-container"
                )
            ) return;

            if (
                event.target.closest(
                    ".nav_container"
                )
            ) return;

            closeContents();

        }
    );

    /* =========================================
       KEYBOARD ACCESSIBILITY
       ========================================= */

    document.addEventListener(
        "keydown",
        event => {

            if (
                event.key === "Escape" &&
                panelOpen
            ) {

                closeContents(true);

            }

        }
    );

    document.addEventListener(
        "focusin",
        event => {

            if (
                event.target.closest(
                    ".nav_container"
                )
            ) {

                if (panelOpen) {

                    closeContents();

                }

                document.body.classList.remove(
                    "custom-nav-hidden"
                );

                document.body.classList.add(
                    "scroll-up"
                );

            }

        }
    );

    /* =========================================
       WAIT FOR SHORTHAND RELATED STORIES
       ========================================= */

    function initContents() {

        let observer;
        let poller;
        let timeout;

        function stopWatching() {

            if (observer) observer.disconnect();

            clearInterval(poller);
            clearTimeout(timeout);

        }

        function tryInitialise() {

            if (initialised) return;

            const section = getContentsSection();
            const list = getContentsList(section);

            if (!section || !list) return;

            const links = extractLinks(list);

            if (
                !links.length ||
                links.some(link => !link.label)
            ) return;

            initialised = true;

            stopWatching();

            /* Create navigation */

            renderCustomNavigation(links);

            /* Create expanded contents panel */

            renderContentsPanel(links, list);

            /* Hide original Related Stories */

            section.style.setProperty(
                "display",
                "none",
                "important"
            );

            /* Activate scroll behaviour */

            initialiseScrollNavigation();

            console.log(
                "CavMag 36 contents populated:",
                links.length,
                "articles"
            );

        }

        observer = new MutationObserver(
            tryInitialise
        );

        observer.observe(document.body, {

            childList: true,
            subtree: true,
            characterData: true,
            attributes: true,

            attributeFilter: ["href"]

        });

        poller = setInterval(
            tryInitialise,
            250
        );

        timeout = setTimeout(() => {

            stopWatching();

            if (!initialised) {

                console.warn(
                    "CavMag navigation: " +
                    "No populated Related Stories section found."
                );

            }

        }, 30000);

        tryInitialise();

    }

    /* =========================================
       START
       ========================================= */

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initContents,
            { once: true }
        );

    } else {

        initContents();

    }

})();
