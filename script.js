const carousel = document.querySelector("[data-carousel]");

if (carousel) {
  const slides = [...carousel.querySelectorAll(".hero-slide")];
  const tabs = [...carousel.querySelectorAll("[data-slide-to]")];
  const caption = carousel.querySelector(".hero-caption");
  const captionTitle = caption.querySelector("strong");
  const captionText = caption.querySelector("span");
  const toggle = carousel.querySelector("[data-carousel-toggle]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const interval = 6500;
  let activeIndex = 0;
  let timer;
  let paused = reduceMotion.matches;

  function showSlide(index) {
    activeIndex = (index + slides.length) % slides.length;

    slides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === activeIndex;
      slide.classList.toggle("is-active", isActive);
      slide.setAttribute("aria-hidden", String(!isActive));
      slide.tabIndex = isActive ? 0 : -1;
    });

    tabs.forEach((tab, tabIndex) => {
      if (tabIndex === activeIndex) {
        tab.setAttribute("aria-current", "true");
      } else {
        tab.removeAttribute("aria-current");
      }
    });

    const activeSlide = slides[activeIndex];
    captionTitle.textContent = activeSlide.dataset.title;
    captionText.textContent = activeSlide.dataset.caption;
  }

  function stopRotation() {
    window.clearInterval(timer);
    timer = undefined;
  }

  function startRotation() {
    stopRotation();
    if (!paused && !reduceMotion.matches) {
      timer = window.setInterval(() => showSlide(activeIndex + 1), interval);
    }
  }

  function setPaused(nextPaused) {
    paused = nextPaused;
    toggle.textContent = paused ? "Play" : "Pause";
    toggle.setAttribute(
      "aria-label",
      paused ? "Play automatic slides" : "Pause automatic slides",
    );
    caption.setAttribute("aria-live", paused ? "polite" : "off");
    startRotation();
  }

  function chooseSlide(index) {
    showSlide(index);
    setPaused(true);
  }

  carousel.querySelector("[data-carousel-prev]").addEventListener("click", () => {
    chooseSlide(activeIndex - 1);
  });

  carousel.querySelector("[data-carousel-next]").addEventListener("click", () => {
    chooseSlide(activeIndex + 1);
  });

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => chooseSlide(Number(tab.dataset.slideTo)));
  });

  toggle.addEventListener("click", () => setPaused(!paused));
  reduceMotion.addEventListener("change", () => setPaused(reduceMotion.matches));

  setPaused(paused);
}

const detailedWork = document.querySelector(".work");
const backToIndex = document.querySelector("[data-back-to-index]");

if (detailedWork && backToIndex) {
  let frame;

  function syncBackToIndex() {
    backToIndex.hidden = detailedWork.getBoundingClientRect().top > window.innerHeight;
    frame = undefined;
  }

  function queueBackToIndexSync() {
    if (frame === undefined) {
      frame = window.requestAnimationFrame(syncBackToIndex);
    }
  }

  window.addEventListener("scroll", queueBackToIndexSync, { passive: true });
  window.addEventListener("resize", queueBackToIndexSync);
  window.addEventListener("pageshow", queueBackToIndexSync);
  window.addEventListener("portfolio-filter", queueBackToIndexSync);
  syncBackToIndex();
}

const tagFilter = document.querySelector("[data-tag-filter]");

if (tagFilter) {
  const toggle = tagFilter.querySelector("[data-tag-filter-toggle]");
  const label = tagFilter.querySelector("[data-tag-filter-label]");
  const menu = tagFilter.querySelector("[data-tag-filter-menu]");
  const options = tagFilter.querySelector("[data-tag-filter-options]");
  const clear = tagFilter.querySelector("[data-tag-filter-clear]");
  const status = document.querySelector("[data-tag-filter-status]");
  const projects = [...document.querySelectorAll(".ai-index-grid > a")];
  const loadMoreContainer = document.querySelector("[data-project-load-more-container]");
  const loadMore = document.querySelector("[data-project-load-more]");
  const tagCounts = new Map();
  const initialVisible = 6;
  const loadMoreCount = 3;
  let activeTag = "";
  let visibleLimit = initialVisible;

  projects.forEach((project) => {
    project.querySelectorAll(".ai-index-tags li").forEach((item) => {
      const tag = item.textContent.trim();
      tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
    });
  });

  function setMenuOpen(open) {
    toggle.setAttribute("aria-expanded", String(open));
    menu.hidden = !open;
  }

  function matchingProjects() {
    return projects.filter((project) => {
      const tags = [...project.querySelectorAll(".ai-index-tags li")].map((item) => item.textContent.trim());
      return !activeTag || tags.includes(activeTag);
    });
  }

  function applyFilter(tag = "", resetLimit = true) {
    activeTag = tag;
    if (resetLimit) visibleLimit = initialVisible;
    const matches = matchingProjects();

    projects.forEach((project) => {
      const matchIndex = matches.indexOf(project);
      project.hidden = matchIndex === -1 || matchIndex >= visibleLimit;
    });

    options.querySelectorAll("button").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.tag === activeTag));
    });
    label.textContent = activeTag || "Filter";
    clear.hidden = !activeTag;
    const visible = Math.min(visibleLimit, matches.length);
    status.textContent = activeTag
      ? `Showing ${visible} of ${matches.length} ${matches.length === 1 ? "project" : "projects"} tagged ${activeTag}.`
      : `Showing ${visible} of ${matches.length} projects.`;
    loadMoreContainer.hidden = visible >= matches.length;
    window.dispatchEvent(new Event("portfolio-filter"));
  }

  [...tagCounts.entries()]
    .sort(([tagA, countA], [tagB, countB]) => countB - countA || tagA.localeCompare(tagB))
    .forEach(([tag, count]) => {
      const button = document.createElement("button");
      const name = document.createElement("span");
      const total = document.createElement("span");
      button.type = "button";
      button.dataset.tag = tag;
      button.setAttribute("aria-pressed", "false");
      name.textContent = tag;
      total.textContent = String(count);
      total.className = "tag-filter-count";
      button.append(name, total);
      button.addEventListener("click", () => {
        applyFilter(tag);
        setMenuOpen(false);
        toggle.focus();
      });
      options.append(button);
    });

  toggle.addEventListener("click", () => setMenuOpen(menu.hidden));
  clear.addEventListener("click", () => {
    applyFilter();
    setMenuOpen(false);
    toggle.focus();
  });
  document.addEventListener("click", (event) => {
    if (!tagFilter.contains(event.target)) setMenuOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !menu.hidden) {
      setMenuOpen(false);
      toggle.focus();
    }
  });
  loadMore.addEventListener("click", () => {
    const previousVisible = visibleLimit;
    visibleLimit += loadMoreCount;
    applyFilter(activeTag, false);
    matchingProjects()[previousVisible]?.focus();
  });

  tagFilter.hidden = false;
  loadMoreContainer.hidden = false;
  applyFilter();
}
