const siteTools = document.querySelector("[data-site-tools]");
const themeToggle = document.querySelector("[data-theme-toggle]");
const themeColor = document.querySelector("[data-theme-color]");
const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

function savedTheme() {
  try {
    const value = localStorage.getItem("devrei-theme");
    return value === "light" || value === "dark" ? value : "system";
  } catch {
    return "system";
  }
}

function resolvedTheme(preference = savedTheme()) {
  return preference === "system" ? (systemDark.matches ? "dark" : "light") : preference;
}

function syncThemeColor(preference = savedTheme()) {
  if (themeColor) themeColor.content = resolvedTheme(preference) === "dark" ? "#111315" : "#f6f7f9";
}

function syncThemeToggle(preference = savedTheme()) {
  if (!themeToggle) return;
  const nextTheme = resolvedTheme(preference) === "dark" ? "light" : "dark";
  const label = `Switch to ${nextTheme} theme`;
  themeToggle.setAttribute("aria-label", label);
  themeToggle.title = label;
  themeToggle.querySelectorAll("[data-theme-icon]").forEach((icon) => {
    icon.toggleAttribute("hidden", icon.dataset.themeIcon !== nextTheme);
  });
}

function setTheme(preference) {
  document.documentElement.dataset.theme = preference;
  try {
    if (preference === "system") localStorage.removeItem("devrei-theme");
    else localStorage.setItem("devrei-theme", preference);
  } catch {
    // The theme still applies for this page when storage is unavailable.
  }
  syncThemeColor(preference);
  syncThemeToggle(preference);
}

if (siteTools && themeToggle) {
  const preference = savedTheme();
  setTheme(preference);
  themeToggle.addEventListener("click", () => {
    const nextTheme = resolvedTheme() === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    showStatus(`${nextTheme === "dark" ? "Dark" : "Light"} theme on.`);
  });
  systemDark.addEventListener("change", () => {
    if (savedTheme() === "system") {
      syncThemeColor("system");
      syncThemeToggle("system");
    }
  });
  siteTools.hidden = false;
} else {
  syncThemeColor();
}

const actionStatus = document.querySelector("[data-action-status]");
let statusTimer;

function showStatus(message) {
  if (!actionStatus) return;
  window.clearTimeout(statusTimer);
  actionStatus.textContent = message;
  statusTimer = window.setTimeout(() => {
    actionStatus.textContent = "";
  }, 3200);
}

function plainText(value) {
  return value?.textContent.replace(/\s+/g, " ").trim() ?? "";
}

function projectSummary(project) {
  const title = plainText(project.querySelector("h3"));
  const type = plainText(project.querySelector(".project-type"));
  const headline = plainText(project.querySelector(".project-copy h4"));
  const summary = [...project.querySelector(".project-copy").children]
    .find((child) => child.matches("p:not(.project-type)"));
  const links = [...project.querySelectorAll(".entry-links a")]
    .map((link) => `${plainText(link)}: ${link.href}`)
    .join("\n");

  return [
    title,
    type,
    headline,
    plainText(summary),
    links ? `Links\n${links}` : "",
  ].filter(Boolean).join("\n\n");
}

async function copyPlainText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement("textarea");
  const previousFocus = document.activeElement;
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.append(textarea);
  textarea.select();
  const copied = document.execCommand("copy");
  textarea.remove();
  previousFocus?.focus();
  if (!copied) throw new Error("Copy was not available");
}

function clearPrintProject() {
  delete document.body.dataset.printProject;
  document.querySelector(".project-entry.is-print-target")?.classList.remove("is-print-target");
}

function printProject(project) {
  clearPrintProject();
  document.body.dataset.printProject = project.id;
  project.classList.add("is-print-target");
  window.requestAnimationFrame(() => window.print());
}

document.querySelector("[data-share-site]")?.addEventListener("click", async (event) => {
  const button = event.currentTarget;
  const share = {
    title: button.dataset.shareTitle,
    text: button.dataset.shareText,
    url: button.dataset.shareUrl,
  };

  if (navigator.share) {
    try {
      await navigator.share(share);
      showStatus("Portfolio shared.");
      return;
    } catch (error) {
      if (error?.name === "AbortError") return;
    }
  }

  try {
    await copyPlainText(share.url);
    showStatus("Portfolio link copied.");
  } catch {
    showStatus("Sharing is unavailable in this browser.");
  }
});

document.querySelector("[data-print-all]")?.addEventListener("click", () => {
  clearPrintProject();
  window.print();
});

window.addEventListener("afterprint", clearPrintProject);

document.querySelectorAll(".project-entry").forEach((project) => {
  const links = project.querySelector(".entry-links");
  if (!links) return;
  const title = plainText(project.querySelector("h3"));
  links.setAttribute("aria-label", `${title} links and actions`);

  const copy = document.createElement("button");
  copy.type = "button";
  copy.className = "secondary-link project-action";
  copy.textContent = "Copy summary";
  copy.addEventListener("click", async () => {
    try {
      await copyPlainText(projectSummary(project));
      showStatus(`${title} summary copied as plain text.`);
    } catch {
      showStatus("Copy is unavailable in this browser. Try selecting the project text instead.");
    }
  });

  const print = document.createElement("button");
  print.type = "button";
  print.className = "secondary-link project-action";
  print.textContent = "Print project";
  print.addEventListener("click", () => printProject(project));

  links.append(copy, print);
});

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
  let interactionPaused = false;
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
    if (!paused && !interactionPaused && !document.hidden) {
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
    setPaused(true);
    showSlide(index);
  }

  function setInteractionPaused(nextPaused) {
    interactionPaused = nextPaused;
    startRotation();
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
  reduceMotion.addEventListener("change", () => {
    if (reduceMotion.matches) setPaused(true);
  });
  carousel.addEventListener("pointerenter", () => setInteractionPaused(true));
  carousel.addEventListener("pointerleave", () => setInteractionPaused(false));
  carousel.addEventListener("focusin", () => setInteractionPaused(true));
  carousel.addEventListener("focusout", (event) => {
    if (!carousel.contains(event.relatedTarget)) setInteractionPaused(false);
  });
  document.addEventListener("visibilitychange", startRotation);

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
