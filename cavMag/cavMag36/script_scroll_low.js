/* Re-use of this code on stories not produced by Harpoon Productions is not permitted */

(function () {
  console.log("CavMag contents navigation");

  let currentPageIndex = null;

  var logoUrl =
    "https://harpn.s3.eu-west-2.amazonaws.com/cavmag/cavmag35/cavmag_logo_edition35.jpg";

  var logoUrlInner =
    "https://harpn.s3.eu-west-2.amazonaws.com/cavmag/cavmag35/cavmag_wide_edition35.png";

  /* =========================================
     FIND RELATED STORIES
     ========================================= */

  function getContentsSection() {
    const sections = document.querySelectorAll(
      ".Theme-RelatedStoriesSection"
    );

    return sections[sections.length - 1] || null;
  }

  function getContentsList(section) {
    if (!section) return null;

    return Array.from(
      section.querySelectorAll(".related-stories-list ul")
    ).find(
      list => list.querySelector("a.related-story-card[href]")
    ) || null;
  }

  /* =========================================
     NORMALISE URLS
     ========================================= */

  function normaliseUrl(url) {
    const parsed = new URL(url, window.location.href);

    return parsed.origin + parsed.pathname
      .replace(/\/index\.html$/i, "")
      .replace(/\/+$/, "");
  }

  /* =========================================
     EXTRACT CONTENTS LINKS
     ========================================= */

  function extractLinks(list) {
    const currentUrl = normaliseUrl(window.location.href);

    const links = Array.from(
      list.querySelectorAll("a.related-story-card[href]")
    )
      .filter(card => card.getAttribute("href").trim())
      .map(card => ({
        href: card.getAttribute("href"),
        label: (
          card.querySelector(".related-story-title") || card
        ).textContent.trim(),
        current: normaliseUrl(card.href) === currentUrl
      }));

    const index = links.findIndex(link => link.current);

    currentPageIndex = Math.max(0, index);

    return links;
  }

  /* =========================================
     FETCH STORY IMAGES
     ========================================= */

  function fetchSrcset(url) {
    return fetch(url)
      .then(response => {
        if (!response.ok) {
          throw new Error("Network response was not ok");
        }

        return response.text();
      })
      .then(html => {
        const parser = new DOMParser();

        const doc = parser.parseFromString(
          html,
          "text/html"
        );

        const imageElement = doc.querySelector(
          ".Theme-TitleSection .Theme-BackgroundMedia .Theme-Item-InstantImage source"
        );

        const srcset = imageElement
          ? imageElement.getAttribute("srcset")
          : null;

        return srcset;
      })
      .catch(error => {
        console.error("Error fetching srcset:", error);
        return null;
      });
  }

  function createImageElement(srcset) {
    const imgDiv = document.createElement("div");

    imgDiv.classList.add("image_div");

    const img = new Image();

    img.onload = () => {
      imgDiv.style.opacity = "1";
    };

    img.srcset = srcset;

    imgDiv.appendChild(img);

    return imgDiv;
  }

  /* =========================================
     PREVIOUS / NEXT BUTTONS
     ========================================= */

  function createButtonWithImage(
    text,
    url,
    isPrevious,
    hide
  ) {
    const buttonContainer = document.createElement("a");
    const button = document.createElement("div");
    const arrow = document.createElement("div");

    buttonContainer.classList.add("button_container");

    if (isPrevious) {
      buttonContainer.classList.add("prev");
      buttonContainer.setAttribute("tabindex", "1");

      if (!hide) {
        buttonContainer.setAttribute(
          "aria-label",
          "Link To Previous Story"
        );
      }

      if (url) {
        let touchstartX = 0;
        let touchstartY = 0;
        let touchendX = 0;
        let touchendY = 0;

        const minSwipeDistance = 75;
        const maxVerticalDistance = 100;

        document.body.addEventListener(
          "touchstart",
          e => {
            touchstartX = e.changedTouches[0].screenX;
            touchstartY = e.changedTouches[0].screenY;
          },
          { passive: true }
        );

        document.body.addEventListener(
          "touchend",
          e => {
            touchendX = e.changedTouches[0].screenX;
            touchendY = e.changedTouches[0].screenY;

            let horizontalDistance =
              touchendX - touchstartX;

            let verticalDistance = Math.abs(
              touchendY - touchstartY
            );

            if (
              !e.target.closest(".Theme-RelatedStories") &&
              horizontalDistance > minSwipeDistance &&
              verticalDistance < maxVerticalDistance
            ) {
              window.location.href = url;
            }

            touchstartX = 0;
            touchstartY = 0;
            touchendX = 0;
            touchendY = 0;
          },
          { passive: true }
        );
      }

    } else {

      buttonContainer.classList.add("next");
      buttonContainer.setAttribute("tabindex", "2");

      if (!hide) {
        buttonContainer.setAttribute(
          "aria-label",
          "Link To Next Story"
        );
      }

      if (url) {
        let touchstartX = 0;
        let touchstartY = 0;
        let touchendX = 0;
        let touchendY = 0;

        const minSwipeDistance = 75;
        const maxVerticalDistance = 100;

        document.body.addEventListener(
          "touchstart",
          e => {
            touchstartX = e.changedTouches[0].screenX;
            touchstartY = e.changedTouches[0].screenY;
          },
          { passive: true }
        );

        document.body.addEventListener(
          "touchend",
          e => {
            touchendX = e.changedTouches[0].screenX;
            touchendY = e.changedTouches[0].screenY;

            let horizontalDistance =
              touchstartX - touchendX;

            let verticalDistance = Math.abs(
              touchendY - touchstartY
            );

            if (
              !e.target.closest(".Theme-RelatedStories") &&
              horizontalDistance > minSwipeDistance &&
              verticalDistance < maxVerticalDistance
            ) {
              window.location.href = url;
            }

            touchstartX = 0;
            touchstartY = 0;
            touchendX = 0;
            touchendY = 0;
          },
          { passive: true }
        );
      }
    }

    if (hide) {
      buttonContainer.classList.add("hide");
      buttonContainer.setAttribute("tabindex", "-1");
    }

    button.classList.add("button");
    arrow.classList.add("arrow");

    arrow.innerHTML = isPrevious
      ? "&#8592;"
      : "&#8594;";

    button.textContent =
      text &&
      text.replace(
        /\b(\w)(\w*)/g,
        function (_, firstLetter, restOfString) {
          return (
            firstLetter.toUpperCase() +
            restOfString.toLowerCase()
          );
        }
      );

    buttonContainer.appendChild(button);
    buttonContainer.appendChild(arrow);

    if (url) {
      buttonContainer.setAttribute("href", url);

      fetchSrcset(url).then(srcset => {
        if (srcset) {
          const imgDiv = createImageElement(srcset);
          buttonContainer.appendChild(imgDiv);
        }
      });
    }

    return buttonContainer;
  }

  /* =========================================
     RENDER BOTTOM NAVIGATION
     ========================================= */

  function renderCustomNavigation(links) {
    console.log("Completed contents list:", links);

    const currentIndex = links.findIndex(
      link => link.current
    );

    document.body.classList.add("custom-nav-hidden");

    const navContainer = document.createElement("div");

    navContainer.classList.add("nav_container");

    /* Previous button */

    const prevUrl =
      currentIndex > 0
        ? links[currentIndex - 1].href
        : null;

    const prevText =
      currentIndex > 0 ? "Previous" : null;

    const prevButton = createButtonWithImage(
      prevText,
      prevUrl,
      true,
      currentIndex <= 0
    );

    navContainer.appendChild(prevButton);

    /* Contents button */

    const middleLogoContainer =
      document.createElement("div");

    const middleLogo = document.createElement("img");

    const contentsLabel = document.createElement("p");

    contentsLabel.classList.add("contents-label");
    contentsLabel.innerText = "Contents";

    middleLogo.setAttribute("src", logoUrl);
    middleLogo.classList.add("edition-logo");

    middleLogoContainer.classList.add(
      "button_container",
      "contents"
    );

    middleLogoContainer.appendChild(middleLogo);
    middleLogoContainer.appendChild(contentsLabel);

    navContainer.appendChild(middleLogoContainer);

    middleLogoContainer.addEventListener("click", () => {
      document.body.classList.add(
        "show-custom-mini-nav"
      );

      const miniNavCurrentLink = document.querySelector(
        ".show-custom-mini-nav .current-link"
      );

      if (miniNavCurrentLink) {
        miniNavCurrentLink.scrollIntoView({
          block: "start"
        });
      }

      document.body.classList.remove("scroll-up");
    });

    /* Next button */

    const nextUrl =
      currentIndex < links.length - 1
        ? links[currentIndex + 1].href
        : null;

    const nextText =
      currentIndex < links.length - 1
        ? "Next"
        : null;

    const nextButton = createButtonWithImage(
      nextText,
      nextUrl,
      false,
      currentIndex === links.length - 1
    );

    navContainer.appendChild(nextButton);

    document.body.appendChild(navContainer);

    /* =========================================
       SLIDE-UP CONTENTS PANEL
       ========================================= */

    const customMiniNavContainer =
      document.createElement("div");

    customMiniNavContainer.classList.add(
      "custom-min-nav-container"
    );

    /* Inner logo */

    const innerLogoAnchor = document.createElement("a");

    innerLogoAnchor.setAttribute(
      "href",
      links[0].href
    );

    const innerLogoContainer =
      document.createElement("div");

    const innerLogo = document.createElement("img");

    innerLogo.setAttribute("src", logoUrlInner);
    innerLogo.classList.add("edition-logo-inner");

    innerLogoContainer.classList.add(
      "inner-logo-container"
    );

    innerLogoContainer.appendChild(innerLogo);
    innerLogoAnchor.appendChild(innerLogoContainer);

    customMiniNavContainer.appendChild(
      innerLogoAnchor
    );

    customMiniNavContainer.addEventListener(
      "click",
      () => {
        document.body.classList.remove("scroll-up");
      }
    );

    document.body.appendChild(customMiniNavContainer);

    /* Close contents when clicking outside */

    document.body.addEventListener(
      "click",
      function (event) {

        function hasClassInParents(
          element,
          className
        ) {
          while (element) {
            if (
              element.classList &&
              element.classList.contains(className)
            ) {
              return true;
            }

            element = element.parentElement;
          }

          return false;
        }

        const isCustomNavContainer =
          hasClassInParents(
            event.target,
            "custom-min-nav-container"
          );

        const isButtonContainer =
          hasClassInParents(
            event.target,
            "button_container"
          );

        if (
          !isCustomNavContainer &&
          !isButtonContainer &&
          !event.target.closest(".Theme-RelatedStories")
        ) {
          document.body.classList.remove(
            "show-custom-mini-nav",
            "tab_container",
            "tab_options"
          );
        }
      }
    );
  }

  /* =========================================
     SHOW / HIDE NAVIGATION ON SCROLL
     ========================================= */

  let lastScrollTop = 0;

  window.addEventListener(
    "scroll",
    () => {
      const currentScrollTop =
        window.pageYOffset ||
        document.documentElement.scrollTop;

      if (currentScrollTop > lastScrollTop) {

        if (currentScrollTop > 150) {
          document.body.classList.add(
            "custom-nav-hidden"
          );

          document.body.classList.remove(
            "show-custom-mini-nav",
            "tab_container",
            "tab_options"
          );
        }

      } else {

        document.body.classList.remove(
          "custom-nav-hidden"
        );

        document.body.classList.add("scroll-up");
      }

      lastScrollTop =
        currentScrollTop <= 0
          ? 0
          : currentScrollTop;
    },
    { passive: true }
  );

  /* =========================================
     INITIALISE RELATED STORIES CONTENTS
     ========================================= */

  function initContents() {

    let completed = false;

    /* =========================================
       SPLIDE CAROUSEL
       ========================================= */

    const initializeCarousel = list => {

      const clonedSlides = list.cloneNode(true);
      const parent = list.parentNode;

      if (typeof Glider === "function") {
        initializeCarousel2(parent, clonedSlides);
      }

      if (typeof Splide !== "function") return;

      const slides = list.querySelectorAll("li");

      slides.forEach(slide => {
        slide.classList.add("splide__slide");
      });

      const splideContainer =
        document.createElement("div");

      splideContainer.classList.add("splide");

      const track = document.createElement("div");

      track.classList.add("splide__track");

      list.classList.add("splide__list");

      parent.insertBefore(splideContainer, list);

      splideContainer.appendChild(track);
      track.appendChild(list);

      console.log(
        "Current Page Index:",
        currentPageIndex
      );

      new Splide(splideContainer, {
        type: "loop",
        perPage: 1,
        perMove: 1,
        gap: "1rem",
        pagination: true,
        arrows: true,
        start: currentPageIndex
      }).mount();
    };

    /* =========================================
       GLIDER CAROUSEL
       ========================================= */

    const initializeCarousel2 = (parent, list) => {

      const gliderContain =
        document.createElement("div");

      gliderContain.classList.add("glider-contain");

      list.classList.add("glider");

      gliderContain.appendChild(list);
      parent.appendChild(gliderContain);

      /* Previous arrow */

      const prevArrow = document.createElement("button");

      prevArrow.setAttribute("aria-label", "Previous");
      prevArrow.classList.add("glider-prev");
      prevArrow.textContent = "«";

      /* Next arrow */

      const nextArrow = document.createElement("button");

      nextArrow.setAttribute("aria-label", "Next");
      nextArrow.classList.add("glider-next");
      nextArrow.textContent = "»";

      /* Pagination */

      const dots = document.createElement("div");

      dots.classList.add("dots");
      dots.setAttribute("role", "tablist");

      gliderContain.appendChild(prevArrow);
      gliderContain.appendChild(nextArrow);
      gliderContain.appendChild(dots);

      const links = list.querySelectorAll("li a");

      links.forEach((element, i) => {
        element.setAttribute("tabindex", i + 4);
      });

      new Glider(list, {
        slidesToShow: "auto",
        type: "carousel",
        slidesToScroll: 1,
        itemWidth: 250,
        draggable: true,

        arrows: {
          prev: prevArrow,
          next: nextArrow
        },

        dots: dots,
        scrollLock: true,
        scrollLockDelay: 150,
        startAt: currentPageIndex,
        gap: 92,
        dragVelocity: 1,
        duration: 0.5
      });

      /* Hide dots if only one page */

      function checkDotsVisibility() {
        const dotsContainer =
          document.querySelector(".glider-dots");

        if (dotsContainer) {
          dotsContainer.style.display =
            dotsContainer.children.length <= 1
              ? "none"
              : "";
        }
      }

      function debounce(func, wait, immediate) {
        let timeout;

        return function () {
          const context = this;
          const args = arguments;

          const later = function () {
            timeout = null;

            if (!immediate) {
              func.apply(context, args);
            }
          };

          const callNow = immediate && !timeout;

          clearTimeout(timeout);

          timeout = setTimeout(later, wait);

          if (callNow) {
            func.apply(context, args);
          }
        };
      }

      const debouncedCheckDotsVisibility =
        debounce(checkDotsVisibility, 250);

      window.addEventListener(
        "resize",
        debouncedCheckDotsVisibility
      );

      checkDotsVisibility();
    };

    /* =========================================
       WAIT FOR SHORTHAND RELATED STORIES
       ========================================= */

    function tryInitialise() {

      if (completed) return;

      const section = getContentsSection();
      const list = getContentsList(section);

      if (!list) return;

      const links = extractLinks(list);

      if (
        !links.length ||
        links.some(link => !link.label)
      ) {
        return;
      }

      completed = true;

      observer.disconnect();
      clearInterval(poller);

      renderCustomNavigation(links);

      const nav = document.querySelector(
        ".custom-min-nav-container"
      );

      if (!nav) return;

      /* =========================================
         COPY RENDERED RELATED STORIES MARKUP
         ========================================= */

      const contents = section.cloneNode(false);

      const layer = section.querySelector(
        ".Theme-RelatedStories"
      ).cloneNode(false);

      const layout = section.querySelector(
        ".Theme-RelatedStories .Layout"
      ).cloneNode(false);

      const host = section.querySelector(
        ".related-stories-list"
      ).cloneNode(false);

      contents.appendChild(layer);
      layer.appendChild(layout);
      layout.appendChild(host);

      contents.removeAttribute("id");

      contents.classList.add(
        "cavmag-contents-section"
      );

      const copiedList = list.cloneNode(true);

      host.replaceChildren(copiedList);

      /* Add Related Stories to contents panel */

      nav.appendChild(contents);

      /* =========================================
         HIDE ORIGINAL RELATED STORIES SECTION
         ========================================= */

      section.style.setProperty(
        "display",
        "none",
        "important"
      );

      contents.style.setProperty(
        "display",
        "block",
        "important"
      );

      /* Hide original heading */

      const heading = contents.querySelector(
        ".RelatedStories-title"
      );

      if (heading) {
        heading.style.display = "none";
      }

      /* Highlight current article */

      copiedList.querySelectorAll("a").forEach(
        (a, i) => {
          if (links[i]?.current) {
            a.classList.add("current-link");
          }
        }
      );

      /* =========================================
         INITIALISE CAROUSELS ON FIRST OPEN
         ========================================= */

      let mounted = false;

      document.querySelector(
        ".nav_container .contents"
      )?.addEventListener("click", () => {

        if (mounted) return;

        mounted = true;

        requestAnimationFrame(() => {
          initializeCarousel(copiedList);
        });
      });

      console.log(
        "CavMag contents populated:",
        links.length
      );
    }

    /* Watch for dynamically generated content */

    const observer = new MutationObserver(
      tryInitialise
    );

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["href"]
    });

    /* Fallback polling */

    const poller = setInterval(
      tryInitialise,
      250
    );

    tryInitialise();

    /* Stop after 30 seconds */

    setTimeout(() => {
      observer.disconnect();
      clearInterval(poller);
    }, 30000);
  }

  /* =========================================
     START INITIALISATION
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

  /* =========================================
     KEYBOARD ACCESSIBILITY
     ========================================= */

  document.addEventListener("keydown", e => {

    if (e.key === "Tab") {

      setTimeout(() => {

        if (
          document.activeElement.closest(
            ".custom-min-nav-container"
          )
        ) {

          document.body.classList.add(
            "tab_options"
          );

          document.body.classList.remove(
            "tab_container"
          );

        } else if (
          document.activeElement.classList.contains(
            "button_container"
          )
        ) {

          document.body.classList.add(
            "tab_container"
          );

          document.body.classList.remove(
            "tab_options"
          );

        } else {

          document.body.classList.remove(
            "tab_container",
            "tab_options"
          );
        }

      }, 0);
    }
  });

})();