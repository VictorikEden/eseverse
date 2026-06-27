const header = document.querySelector("[data-header]");
const menuToggle = document.querySelector("[data-menu-toggle]");
const nav = document.querySelector("[data-nav]");
const filterButtons = document.querySelectorAll("[data-filter]");
const portfolioItems = document.querySelectorAll("[data-category]");
const contactForm = document.querySelector("[data-contact-form]");
const formStatus = document.querySelector("[data-form-status]");
const revealItems = document.querySelectorAll(".process-grid article");
const portfolioFigures = document.querySelectorAll(".portfolio-gallery figure");
const portfolioModal = document.querySelector("[data-portfolio-modal]");
const modalImage = document.querySelector("[data-modal-image]");
const modalTitle = document.querySelector("[data-modal-title]");
const modalGallery = document.querySelector("[data-modal-gallery]");
const modalDescription = document.querySelector("[data-modal-description]");
const modalFabric = document.querySelector("[data-modal-fabric]");
const modalTime = document.querySelector("[data-modal-time]");
const modalRelated = document.querySelector("[data-modal-related]");
const modalCloseItems = document.querySelectorAll("[data-modal-close]");
const siteSearchForms = document.querySelectorAll("[data-site-search]");
const searchInputs = document.querySelectorAll("[data-search-input]");
const homeCarousel = document.querySelector("[data-home-carousel]");

const syncHeader = () => {
  header?.classList.toggle("scrolled", window.scrollY > 20);
};

syncHeader();
window.addEventListener("scroll", syncHeader, { passive: true });

menuToggle?.addEventListener("click", () => {
  const isOpen = nav?.classList.toggle("open");
  header?.classList.toggle("open", isOpen);
  document.body.classList.toggle("menu-open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close menu" : "Open menu");
});

nav?.addEventListener("click", (event) => {
  if (event.target.matches("a")) {
    nav.classList.remove("open");
    header?.classList.remove("open");
    document.body.classList.remove("menu-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open menu");
  }
});

if (homeCarousel) {
  const slides = [...homeCarousel.querySelectorAll(".carousel-slide")];
  const prevButton = homeCarousel.querySelector("[data-carousel-prev]");
  const nextButton = homeCarousel.querySelector("[data-carousel-next]");
  const dotsWrap = homeCarousel.querySelector("[data-carousel-dots]");
  let currentSlide = Math.max(0, slides.findIndex((slide) => slide.classList.contains("is-active")));
  let carouselTimer = null;

  const dots = slides.map((_, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.setAttribute("aria-label", `Show look ${index + 1}`);
    dot.addEventListener("click", () => showSlide(index));
    dotsWrap?.append(dot);
    return dot;
  });

  function showSlide(index) {
    if (!slides.length) return;
    currentSlide = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      slide.classList.toggle("is-active", slideIndex === currentSlide);
    });
    dots.forEach((dot, dotIndex) => {
      dot.classList.toggle("is-active", dotIndex === currentSlide);
      dot.setAttribute("aria-current", dotIndex === currentSlide ? "true" : "false");
    });
  }

  const startCarousel = () => {
    stopCarousel();
    carouselTimer = window.setInterval(() => showSlide(currentSlide + 1), 3000);
  };

  const stopCarousel = () => {
    if (carouselTimer) window.clearInterval(carouselTimer);
  };

  prevButton?.addEventListener("click", () => {
    showSlide(currentSlide - 1);
    startCarousel();
  });

  nextButton?.addEventListener("click", () => {
    showSlide(currentSlide + 1);
    startCarousel();
  });

  homeCarousel.addEventListener("mouseenter", stopCarousel);
  homeCarousel.addEventListener("mouseleave", startCarousel);
  homeCarousel.addEventListener("focusin", stopCarousel);
  homeCarousel.addEventListener("focusout", startCarousel);

  showSlide(currentSlide);
  startCarousel();
}

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const filter = button.dataset.filter;

    filterButtons.forEach((item) => item.classList.remove("active"));
    button.classList.add("active");

    portfolioItems.forEach((item) => {
      const shouldShow = filter === "all" || item.dataset.category === filter;
      item.classList.toggle("portfolio-item-hidden", !shouldShow);
    });
  });
});

contactForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(contactForm);
  const name = String(formData.get("name") || "").trim().split(" ")[0] || "there";
  formStatus.textContent = `Thank you, ${name}. Your message is noted. Eseverse will take it from here.`;
  contactForm.reset();
});

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.25 }
  );

  revealItems.forEach((item, index) => {
    item.style.transitionDelay = `${index * 90}ms`;
    revealObserver.observe(item);
  });
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

const getFigureData = (figure) => {
  const image = figure.querySelector("img");
  const title = figure.querySelector("figcaption strong")?.textContent || "";
  const story = figure.querySelector("figcaption span")?.textContent || "";

  return {
    figure,
    image,
    title,
    story,
    gallery: figure.dataset.gallery || "Eseverse Portfolio",
    description: figure.dataset.description || story,
    fabric: figure.dataset.fabric || "Custom fabric selection",
    time: figure.dataset.time || "By consultation",
  };
};

const getSearchText = (figure) => {
  const item = getFigureData(figure);
  return [
    item.title,
    item.story,
    item.gallery,
    item.description,
    item.fabric,
    item.time,
    figure.querySelector("img")?.alt || "",
  ]
    .join(" ")
    .toLowerCase();
};

let portfolioEmpty = null;

const ensurePortfolioEmpty = () => {
  if (portfolioEmpty || !document.querySelector(".portfolio-page")) return portfolioEmpty;
  portfolioEmpty = document.createElement("p");
  portfolioEmpty.className = "portfolio-empty";
  portfolioEmpty.hidden = true;
  portfolioEmpty.textContent = "No style matched that search. Try lace, bridal, coral, beaded, cultural, or tailored.";
  document.querySelector(".portfolio-page").append(portfolioEmpty);
  return portfolioEmpty;
};

const filterPortfolio = (query) => {
  const cleanQuery = query.trim().toLowerCase();
  if (!portfolioFigures.length) return;

  let visibleCount = 0;
  portfolioFigures.forEach((figure) => {
    const shouldShow = !cleanQuery || getSearchText(figure).includes(cleanQuery);
    figure.classList.toggle("portfolio-item-hidden", !shouldShow);
    if (shouldShow) visibleCount += 1;
  });

  document.querySelectorAll(".style-group").forEach((group) => {
    const hasVisibleItems = !!group.querySelector(".portfolio-gallery figure:not(.portfolio-item-hidden)");
    group.classList.toggle("is-hidden", !hasVisibleItems && !!cleanQuery);
  });

  const empty = ensurePortfolioEmpty();
  if (empty) {
    empty.hidden = visibleCount > 0 || !cleanQuery;
  }
};

const updateModal = (figure) => {
  if (!portfolioModal || !modalImage || !modalTitle) return;

  const item = getFigureData(figure);
  modalImage.src = item.image?.currentSrc || item.image?.src || "";
  modalImage.alt = item.image?.alt || item.title;
  modalTitle.textContent = item.title;
  modalGallery.textContent = item.gallery;
  modalDescription.textContent = item.description;
  modalFabric.textContent = item.fabric;
  modalTime.textContent = item.time;

  modalRelated.innerHTML = "";
  [...portfolioFigures]
    .filter((related) => related.dataset.gallery === item.gallery)
    .forEach((related) => {
      const relatedData = getFigureData(related);
      const button = document.createElement("button");
      button.type = "button";
      button.classList.toggle("is-active", related === figure);
      button.setAttribute("aria-label", `View ${relatedData.title}`);
      button.innerHTML = `<img src="${relatedData.image.src}" alt="">`;
      button.addEventListener("click", () => updateModal(related));
      modalRelated.append(button);
    });
};

const openPortfolioModal = (figure) => {
  if (!portfolioModal) return;
  updateModal(figure);
  portfolioModal.hidden = false;
  document.body.classList.add("menu-open");
  portfolioModal.querySelector(".modal-close")?.focus();
};

const closePortfolioModal = () => {
  if (!portfolioModal || portfolioModal.hidden) return;
  portfolioModal.hidden = true;
  document.body.classList.remove("menu-open");
};

portfolioFigures.forEach((figure) => {
  const title = figure.querySelector("figcaption strong")?.textContent || "portfolio image";
  figure.setAttribute("role", "button");
  figure.setAttribute("aria-label", `Open ${title}`);

  figure.addEventListener("click", () => openPortfolioModal(figure));
  figure.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openPortfolioModal(figure);
    }
  });
});

siteSearchForms.forEach((form) => {
  form.addEventListener("submit", (event) => {
    if (!portfolioFigures.length) return;
    event.preventDefault();
    const input = form.querySelector("[data-search-input]");
    filterPortfolio(input?.value || "");
  });
});

searchInputs.forEach((input) => {
  input.addEventListener("input", () => {
    if (portfolioFigures.length) filterPortfolio(input.value);
  });
});

const initialSearch = new URLSearchParams(window.location.search).get("q") || "";
if (initialSearch && portfolioFigures.length) {
  searchInputs.forEach((input) => {
    input.value = initialSearch;
  });
  filterPortfolio(initialSearch);
}

modalCloseItems.forEach((item) => {
  item.addEventListener("click", closePortfolioModal);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closePortfolioModal();
  }
});
