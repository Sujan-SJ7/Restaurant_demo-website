const header = document.querySelector("#site-header");
const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector("#site-nav");
const navLinks = siteNav.querySelectorAll("a");
const menuGrid = document.querySelector("#menu-grid");
const filterButtons = document.querySelectorAll(".filter");
const lightbox = document.querySelector("#lightbox");
const lightboxImage = document.querySelector("#lightbox-image");
const lightboxCaption = document.querySelector("#lightbox-caption");
const lightboxClose = document.querySelector(".lightbox-close");
const galleryButtons = document.querySelectorAll(".gallery-item");
const enquiryForm = document.querySelector("#enquiry-form");
const formSuccess = document.querySelector("#form-success");
const successText = document.querySelector("#success-text");
const successWhatsapp = document.querySelector("#success-whatsapp");
const whatsappFloat = document.querySelector("#whatsapp-float");
const heroWhatsapp = document.querySelector("#hero-whatsapp");

let lastGalleryTrigger = null;

function setupWhatsappDemo() {
  const demoDialog = document.querySelector("#whatsapp-demo");
  [whatsappFloat, heroWhatsapp, successWhatsapp].forEach(function (link) {
    link.addEventListener("click", function (event) {
      event.preventDefault();
      demoDialog.showModal();
    });
  });
}

function renderMenu(category) {
  const chosen = category === "All"
    ? menuItems
    : menuItems.filter(function (item) {
      return item.category === category;
    });

  menuGrid.replaceChildren();

  chosen.forEach(function (item) {
    const card = document.createElement("article");
    card.className = "menu-card";

    const top = document.createElement("div");
    top.className = "menu-card-top";

    const title = document.createElement("h3");
    title.textContent = item.name;

    const price = document.createElement("p");
    price.className = "price";
    price.textContent = "\u20B9" + item.price;

    const description = document.createElement("p");
    description.textContent = item.description;

    top.append(title, price);
    card.append(top, description);

    if (item.vegetarian) {
      const tag = document.createElement("span");
      tag.className = "tag";
      tag.textContent = "Vegetarian";
      card.append(tag);
    }

    menuGrid.append(card);
  });
}

function setupMenuFilters() {
  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      filterButtons.forEach(function (other) {
        other.classList.remove("is-active");
        other.removeAttribute("aria-pressed");
      });
      button.classList.add("is-active");
      button.setAttribute("aria-pressed", "true");
      renderMenu(button.dataset.filter);
    });
  });
}

function closeNav() {
  header.classList.remove("is-open");
  navToggle.setAttribute("aria-expanded", "false");
}

function setupNav() {
  navToggle.addEventListener("click", function () {
    const open = navToggle.getAttribute("aria-expanded") === "true";
    navToggle.setAttribute("aria-expanded", open ? "false" : "true");
    header.classList.toggle("is-open", !open);
  });

  navLinks.forEach(function (link) {
    link.addEventListener("click", closeNav);
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && header.classList.contains("is-open")) {
      closeNav();
      navToggle.focus();
    }
  });
}

function setupCurrentSection() {
  const sections = document.querySelectorAll("main section[id]");
  const byId = {};

  navLinks.forEach(function (link) {
    const id = link.getAttribute("href").slice(1);
    if (!byId[id]) {
      byId[id] = [];
    }
    byId[id].push(link);
  });

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) {
        return;
      }
      navLinks.forEach(function (link) {
        link.removeAttribute("aria-current");
      });
      const matches = byId[entry.target.id] || [];
      matches.forEach(function (link) {
        link.setAttribute("aria-current", "true");
      });
    });
  }, {
    rootMargin: "-45% 0px -50% 0px",
    threshold: 0
  });

  sections.forEach(function (section) {
    observer.observe(section);
  });
}

function openLightbox(button) {
  lastGalleryTrigger = button;
  lightboxImage.src = button.dataset.full;
  lightboxImage.alt = button.querySelector("img").alt;
  lightboxCaption.textContent = button.dataset.caption;
  lightbox.showModal();
}

function closeLightbox() {
  lightbox.close();
  if (lastGalleryTrigger) {
    lastGalleryTrigger.focus();
  }
}

function setupLightbox() {
  galleryButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      openLightbox(button);
    });
  });

  lightboxClose.addEventListener("click", closeLightbox);

  lightbox.addEventListener("click", function (event) {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  lightbox.addEventListener("close", function () {
    if (lastGalleryTrigger) {
      lastGalleryTrigger.focus();
    }
  });
}

function showError(input, errorElement, message) {
  errorElement.hidden = false;
  errorElement.textContent = message;
  input.setAttribute("aria-invalid", "true");
}

function clearError(input, errorElement) {
  errorElement.hidden = true;
  errorElement.textContent = "";
  input.removeAttribute("aria-invalid");
}

function setupForm() {
  enquiryForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = document.querySelector("#guest-name");
    const phone = document.querySelector("#guest-phone");
    const date = document.querySelector("#guest-date");
    const party = document.querySelector("#guest-party");
    const nameError = document.querySelector("#name-error");
    const phoneError = document.querySelector("#phone-error");
    const dateError = document.querySelector("#date-error");
    const partyError = document.querySelector("#party-error");

    let valid = true;

    if (name.value.trim() === "") {
      showError(name, nameError, "Enter your name.");
      valid = false;
    } else {
      clearError(name, nameError);
    }

    if (!/^\d{10}$/.test(phone.value.trim())) {
      showError(phone, phoneError, "Enter a 10-digit phone number.");
      valid = false;
    } else {
      clearError(phone, phoneError);
    }

    if (date.value === "") {
      showError(date, dateError, "Choose a date.");
      valid = false;
    } else {
      clearError(date, dateError);
    }

    const partySize = Number(party.value);
    if (!Number.isInteger(partySize) || partySize < 1 || partySize > 20) {
      showError(party, partyError, "Enter a party size from 1 to 20.");
      valid = false;
    } else {
      clearError(party, partyError);
    }

    if (!valid) {
      return;
    }

    const guestName = name.value.trim();
    successText.textContent = "Thanks, " + guestName + ". To send this enquiry, continue on WhatsApp.";
    enquiryForm.hidden = true;
    formSuccess.hidden = false;
    successWhatsapp.focus();
  });
}

function setupHeaderShadow() {
  function onScroll() {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
}

setupWhatsappDemo();
renderMenu("All");
setupMenuFilters();
setupNav();
setupCurrentSection();
setupLightbox();
setupForm();
setupHeaderShadow();