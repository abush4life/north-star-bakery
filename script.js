/* North Star Bakery — Touchstone 4 interactive features */
const FAVORITES_KEY = "northStarBakeryFavorites";
const productCategories = [
  { name: "Breads", description: "Fresh-baked breads" },
  { name: "Pastries", description: "Breakfast treats and pastries" },
  { name: "Cakes & special orders", description: "Celebration cakes and custom requests" }
];

function loadFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]");
    return Array.isArray(saved) ? saved.filter(item => productCategories.some(product => product.name === item)) : [];
  } catch (error) {
    return [];
  }
}

function saveFavorites(favorites) {
  localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
}

function renderFavorites(favorites) {
  const list = document.querySelector("#favorites-list");
  const count = document.querySelector("#favorites-count");
  if (!list || !count) return;
  list.replaceChildren();
  if (favorites.length === 0) {
    const emptyItem = document.createElement("li");
    emptyItem.textContent = "No favorites saved yet.";
    list.append(emptyItem);
  } else {
    favorites.forEach(name => {
      const item = document.createElement("li");
      item.textContent = name;
      list.append(item);
    });
  }
  count.textContent = `${favorites.length} ${favorites.length === 1 ? "category" : "categories"} saved`;
  document.querySelectorAll("[data-favorite]").forEach(button => {
    const isSaved = favorites.includes(button.dataset.favorite);
    button.textContent = isSaved ? `✓ Saved ${button.dataset.favorite}` : `♡ Save ${button.dataset.favorite}`;
    button.setAttribute("aria-pressed", String(isSaved));
  });
}

function initializeFavorites() {
  let favorites = loadFavorites();
  renderFavorites(favorites);
  document.querySelectorAll("[data-favorite]").forEach(button => {
    button.addEventListener("click", () => {
      const name = button.dataset.favorite;
      favorites = favorites.includes(name)
        ? favorites.filter(item => item !== name)
        : [...favorites, name];
      saveFavorites(favorites);
      renderFavorites(favorites);
    });
  });
  const clearButton = document.querySelector("#clear-favorites");
  if (clearButton) {
    clearButton.addEventListener("click", () => {
      favorites = [];
      saveFavorites(favorites);
      renderFavorites(favorites);
    });
  }
}

function showFieldError(id, message) {
  const error = document.getElementById(id);
  if (error) error.textContent = message;
}

function validateInquiryForm(form) {
  let isValid = true;
  const name = form.querySelector("#customer-name");
  const email = form.querySelector("#customer-email");
  const date = form.querySelector("#pickup-date");
  const details = form.querySelector("#item-details");
  const requestType = form.querySelector('input[name="request-type"]:checked');

  const checks = [
    ["name-error", name.value.trim().length >= 2, "Please enter your name (at least 2 characters).", name],
    ["email-error", /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()), "Please enter a valid email address.", email],
    ["date-error", Boolean(date.value) && date.value >= new Date().toISOString().slice(0, 10), "Please choose today or a future pickup date.", date],
    ["details-error", details.value.trim().length >= 10, "Please describe your question or order in at least 10 characters.", details]
  ];
  checks.forEach(([errorId, passed, message, field]) => {
    showFieldError(errorId, passed ? "" : message);
    field.setAttribute("aria-invalid", String(!passed));
    if (!passed) isValid = false;
  });
  showFieldError("request-error", requestType ? "" : "Please select pre-order or general question.");
  if (!requestType) isValid = false;
  return isValid;
}

function initializeInquiryForm() {
  const form = document.querySelector("#inquiry-form");
  if (!form) return;
  const feedback = document.querySelector("#form-feedback");
  form.addEventListener("submit", event => {
    event.preventDefault();
    feedback.textContent = "";
    if (!validateInquiryForm(form)) {
      feedback.textContent = "Please correct the highlighted fields and review your request again.";
      const firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
      return;
    }
    feedback.textContent = "Your request passed the form checks. This demonstration does not send an order; the bakery would need a connected form service to receive it.";
  });
  form.querySelectorAll("input, textarea").forEach(field => {
    field.addEventListener("input", () => {
      field.removeAttribute("aria-invalid");
      const errorId = {"customer-name":"name-error", "customer-email":"email-error", "pickup-date":"date-error", "item-details":"details-error"}[field.id];
      if (errorId) showFieldError(errorId, "");
    });
    field.addEventListener("change", () => {
      if (field.name === "request-type") showFieldError("request-error", "");
    });
  });
  const useFavoritesButton = document.querySelector("#use-favorites");
  if (useFavoritesButton) {
    useFavoritesButton.addEventListener("click", () => {
      const favorites = loadFavorites();
      const details = form.querySelector("#item-details");
      const status = document.querySelector("#favorite-prefill-status");
      if (favorites.length === 0) {
        status.textContent = "You have no saved favorites yet. Visit Our Products to save an item first.";
        return;
      }
      const addition = `Interested in: ${favorites.join(", ")}.`;
      details.value = details.value.trim() ? `${details.value.trim()}\n${addition}` : addition;
      status.textContent = "Your saved favorites were added to the order details.";
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initializeFavorites();
  initializeInquiryForm();
});
