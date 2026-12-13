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
  syncBackToIndex();
}
