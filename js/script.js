/* =========================================
   RUHI BAKEHOUSE
   Main JavaScript
   ========================================= */

/* 1. DATA
   ========================================= */

const WHATSAPP_NUMBER = "919xxxx00000";
const MENU_LIMIT = 6; // products shown before "View More"
const DELIVERY_CHARGE = 120;
const BAG_ORDER_TYPE = "Bakery Items Pre-order (from bag)";

// Menu products (ids must match data-product-id in index.html)
const products = [
  {
    id: "chocolate-truffle",
    name: "Chocolate Truffle Cake",
    price: 650,
    category: "cakes",
    unit: "500g",
  },
  {
    id: "pineapple-cake",
    name: "Pineapple Cake",
    price: 550,
    category: "cakes",
    unit: "500g",
  },
  {
    id: "butter-cookies",
    name: "Butter Cookies",
    price: 220,
    category: "cookies",
    unit: "250g",
  },
  {
    id: "veg-puff",
    name: "Veg Puff",
    price: 25,
    category: "savory",
    unit: "1 piece",
  },
  {
    id: "brownie-box",
    name: "Brownie Box",
    price: 360,
    category: "brownies",
    unit: "6 pieces",
  },
  {
    id: "fresh-bread",
    name: "Fresh Bread Loaf",
    price: 60,
    category: "bread",
    unit: "1 loaf",
  },
  {
    id: "red-velvet-cake",
    name: "Red Velvet Cake",
    price: 650,
    category: "cakes",
    unit: "500g",
  },
  {
    id: "cupcake-box",
    name: "Assorted Cupcake Box",
    price: 540,
    category: "cakes",
    unit: "Box of 6",
  },
  {
    id: "choco-chip-cookies",
    name: "Choco Chip Cookies",
    price: 280,
    category: "cookies",
    unit: "Box of 8",
  },
  {
    id: "butter-croissants",
    name: "Butter Croissants",
    price: 260,
    category: "bread",
    unit: "Pair (2 pcs)",
  },
];

// Cake flavours. pricePerKg = price of a 1 kg cake. 500g is half.
const flavors = [
  {
    name: "Belgian Dark Chocolate",
    note: "Rich dark chocolate ganache with cocoa sponge",
    pricePerKg: 1300,
  },
  {
    name: "Rasmalai Fusion",
    note: "Saffron milk soak, cardamom and pistachio",
    pricePerKg: 1350,
  },
  {
    name: "Assam Black Tea Caramel",
    note: "Assam tea-infused sponge with salted caramel",
    pricePerKg: 1330,
  },
  {
    name: "Red Velvet Cream Cheese",
    note: "Velvety crimson sponge with tangy frosting",
    pricePerKg: 1300,
  },
  {
    name: "Lotus Biscoff",
    note: "Spiced caramelised cookie butter crunch",
    pricePerKg: 1400,
  },
  {
    name: "Fresh Pineapple Cream",
    note: "Light sponge, whipped cream and pineapple",
    pricePerKg: 1100,
  },
  {
    name: "Fresh Berry Vanilla",
    note: "Vanilla bean sponge with seasonal berries",
    pricePerKg: 1270,
  },
  {
    name: "Classic Butterscotch",
    note: "Caramel drizzle with crunchy praline",
    pricePerKg: 1150,
  },
];

const OTHER_FLAVOR = {
  name: "Other / Custom Flavour",
  note: "Tell us your idea in the notes",
  pricePerKg: 1300,
};

// Size multipliers (relative to the 1 kg price)
const sizeFactors = {
  "500g": 0.5,
  "1kg": 1,
  "1.5kg": 1.5,
  "2kg": 2,
  "3kg+": 3,
};

/* 2. GLOBAL STATE
   ========================================= */

let bag = loadBag();
let activeCategory = "all";
let menuExpanded = false;
let selectedFlavor = flavors[0].name;

/* 3. HELPERS
   ========================================= */

function getElement(id) {
  return document.getElementById(id);
}

function setText(id, value) {
  const element = getElement(id);
  if (element) element.textContent = value;
}

function formatPrice(amount) {
  return `₹${Number(amount).toLocaleString("en-IN")}`;
}

function loadBag() {
  try {
    const saved = JSON.parse(localStorage.getItem("ruhiBakehouseBag"));

    if (!Array.isArray(saved)) return [];

    // Rebuild from the product list so prices cannot be tampered with
    return saved
      .map((item) => {
        const product = products.find((p) => p.id === item.id);
        const qty = Math.floor(Number(item.qty));
        return product && qty > 0 ? { ...product, qty } : null;
      })
      .filter(Boolean);
  } catch (error) {
    return [];
  }
}

function saveBag() {
  try {
    localStorage.setItem("ruhiBakehouseBag", JSON.stringify(bag));
  } catch (error) {
    /* storage unavailable: ignore */
  }
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    const characters = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;",
    };
    return characters[character];
  });
}

function generateOrderId() {
  const randomNumber = Math.floor(1000 + Math.random() * 9000);
  const timestamp = Date.now().toString().slice(-4);
  return `RBH-${timestamp}-${randomNumber}`;
}

function getLocalToday() {
  const today = new Date();
  return new Date(today.getTime() - today.getTimezoneOffset() * 60000)
    .toISOString()
    .split("T")[0];
}

function getFlavorByName(name) {
  if (name === OTHER_FLAVOR.name) return OTHER_FLAVOR;
  return flavors.find((flavor) => flavor.name === name) || null;
}

/* 4. MOBILE NAVIGATION
   ========================================= */

function initializeMobileMenu() {
  const menuButton = getElement("mobileMenuBtn");
  const mobileMenu = getElement("mobileMenu");

  if (!menuButton || !mobileMenu) return;

  menuButton.addEventListener("click", () => {
    const isOpening = mobileMenu.hidden;
    mobileMenu.hidden = !isOpening;
    menuButton.setAttribute("aria-expanded", String(isOpening));
  });

  mobileMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileMenu.hidden = true;
      menuButton.setAttribute("aria-expanded", "false");
    });
  });
}

/* 5. MENU FILTERS + VIEW MORE
   ========================================= */

function applyMenuFilter() {
  const cards = document.querySelectorAll(".product-card");
  const viewMoreWrap = getElement("viewMoreWrap");
  const viewMoreBtn = getElement("viewMoreBtn");

  const matching = [...cards].filter((card) => {
    return activeCategory === "all" || card.dataset.category === activeCategory;
  });

  cards.forEach((card) => {
    card.hidden = true;
  });

  matching.forEach((card, index) => {
    card.hidden = !(menuExpanded || index < MENU_LIMIT);
  });

  if (viewMoreWrap && viewMoreBtn) {
    const needsButton = matching.length > MENU_LIMIT;
    viewMoreWrap.hidden = !needsButton;
    viewMoreBtn.textContent = menuExpanded ? "Show Less" : "View More";
    viewMoreBtn.setAttribute("aria-expanded", String(menuExpanded));
  }
}

function initializeMenuFilters() {
  const menuTabs = document.querySelectorAll(".menu-tab");
  const viewMoreBtn = getElement("viewMoreBtn");

  if (!menuTabs.length) return;

  menuTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      activeCategory = tab.dataset.category;
      menuExpanded = false;

      menuTabs.forEach((item) => {
        item.classList.remove("active");
        item.setAttribute("aria-pressed", "false");
      });

      tab.classList.add("active");
      tab.setAttribute("aria-pressed", "true");

      applyMenuFilter();
    });
  });

  viewMoreBtn?.addEventListener("click", () => {
    menuExpanded = !menuExpanded;
    applyMenuFilter();

    if (!menuExpanded) {
      getElement("menu")?.scrollIntoView({ behavior: "smooth" });
    }
  });

  applyMenuFilter();
}

/* 6. SHOPPING BAG
   ========================================= */

function addToBag(productId) {
  const product = products.find((item) => item.id === productId);

  if (!product) {
    showToast("Product not found.");
    return;
  }

  const existingItem = bag.find((item) => item.id === productId);

  if (existingItem) {
    existingItem.qty += 1;
  } else {
    bag.push({ ...product, qty: 1 });
  }

  saveBag();
  updateBagCount();
  renderBag();
  updateEstimate();

  showToast(`${product.name} added to your bag!`);
}

function removeFromBag(productId) {
  bag = bag.filter((item) => item.id !== productId);

  saveBag();
  updateBagCount();
  renderBag();
  updateEstimate();

  showToast("Item removed from your bag.");
}

function updateQuantity(productId, change) {
  const item = bag.find((entry) => entry.id === productId);

  if (!item) return;

  item.qty += change;

  if (item.qty <= 0) {
    removeFromBag(productId);
    return;
  }

  saveBag();
  updateBagCount();
  renderBag();
  updateEstimate();
}

function getBagTotal() {
  return bag.reduce((total, item) => total + item.price * item.qty, 0);
}

function getBagItemCount() {
  return bag.reduce((total, item) => total + item.qty, 0);
}

function updateBagCount() {
  const badge = getElement("bagCountBadge");

  if (!badge) return;

  const count = getBagItemCount();
  badge.textContent = count;
  badge.setAttribute("aria-label", `${count} items in bag`);
}

function renderBag() {
  const container = getElement("bagItemsContainer");
  const totalDisplay = getElement("bagTotalDisplay");

  if (!container || !totalDisplay) return;

  container.replaceChildren();

  if (bag.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.textContent = "Your bag is empty. Explore our fresh bakes!";
    emptyMessage.className = "bag-empty-message";
    container.appendChild(emptyMessage);
    totalDisplay.textContent = formatPrice(0);
    return;
  }

  bag.forEach((item) => {
    const itemElement = document.createElement("div");
    itemElement.className = "bag-item";

    const details = document.createElement("div");

    const name = document.createElement("h3");
    name.textContent = item.name;

    const unit = document.createElement("p");
    unit.textContent = `${item.unit} · ${formatPrice(item.price)} each`;

    const subtotal = document.createElement("p");
    subtotal.textContent = formatPrice(item.price * item.qty);

    details.append(name, unit, subtotal);

    const controls = document.createElement("div");
    controls.className = "bag-quantity-controls";

    const decreaseButton = document.createElement("button");
    decreaseButton.type = "button";
    decreaseButton.textContent = "−";
    decreaseButton.setAttribute("aria-label", `Decrease ${item.name} quantity`);
    decreaseButton.addEventListener("click", () => updateQuantity(item.id, -1));

    const quantity = document.createElement("span");
    quantity.textContent = item.qty;

    const increaseButton = document.createElement("button");
    increaseButton.type = "button";
    increaseButton.textContent = "+";
    increaseButton.setAttribute("aria-label", `Increase ${item.name} quantity`);
    increaseButton.addEventListener("click", () => updateQuantity(item.id, 1));

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.textContent = "Remove";
    removeButton.className = "bag-remove-button";
    removeButton.addEventListener("click", () => removeFromBag(item.id));

    controls.append(decreaseButton, quantity, increaseButton, removeButton);
    itemElement.append(details, controls);
    container.appendChild(itemElement);
  });

  totalDisplay.textContent = formatPrice(getBagTotal());
}

/* 7. BAG DRAWER OPEN / CLOSE
   ========================================= */

function initializeBagDrawer() {
  const openButton = getElement("openBagBtn");
  const closeButton = getElement("closeBagBtn");
  const backdrop = getElement("bagBackdrop");
  const bagOverlay = getElement("bagOverlay");

  if (!bagOverlay) return;

  function openBag() {
    renderBag();
    bagOverlay.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeBag() {
    bagOverlay.hidden = true;
    document.body.style.overflow = "";
  }

  openButton?.addEventListener("click", openBag);
  closeButton?.addEventListener("click", closeBag);
  backdrop?.addEventListener("click", closeBag);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !bagOverlay.hidden) {
      closeBag();
    }
  });

  window.closeRuhiBag = closeBag;
}

function initializeAddToBagButtons() {
  document.querySelectorAll(".add-to-bag").forEach((button) => {
    button.addEventListener("click", () => {
      addToBag(button.dataset.productId);
    });
  });
}

/* 8. BAG -> ORDER FORM
   ========================================= */

function initializeBagToForm() {
  const button = getElement("bagToFormBtn");

  if (!button) return;

  button.addEventListener("click", () => {
    if (bag.length === 0) {
      showToast("Your bag is empty. Add some products first.");
      return;
    }

    const orderSummary = bag
      .map(
        (item) =>
          `${item.qty} × ${item.name} — ${formatPrice(item.price * item.qty)}`,
      )
      .join("\n");

    const notesField = getElement("designNotes");

    if (notesField) {
      const existingNotes = notesField.value.trim();

      notesField.value =
        `Selected Products:\n${orderSummary}` +
        (existingNotes && !existingNotes.startsWith("Selected Products:")
          ? `\n\nAdditional Notes:\n${existingNotes}`
          : "");
    }

    const categoryField = getElement("orderCategory");

    if (categoryField) {
      categoryField.value = BAG_ORDER_TYPE;
    }

    updateEstimate();
    window.closeRuhiBag?.();

    getElement("order")?.scrollIntoView({ behavior: "smooth" });

    showToast("Your bag items have been added to the order form.");
  });
}

/* 9. QUICK WHATSAPP ORDER (from bag)
   ========================================= */

function initializeQuickOrder() {
  const button = getElement("bagInstantConfirmBtn");

  if (!button) return;

  button.addEventListener("click", () => {
    if (bag.length === 0) {
      showToast("Your bag is empty.");
      return;
    }

    const orderId = generateOrderId();

    const itemsText = bag
      .map(
        (item) =>
          `${item.qty} × ${item.name} — ${formatPrice(item.price * item.qty)}`,
      )
      .join("\n");

    const total = formatPrice(getBagTotal());

    const message =
      `Hello Ruhi Bakehouse!\n\n` +
      `I would like to enquire about this order.\n\n` +
      `Order ID: ${orderId}\n\n` +
      `Items:\n${itemsText}\n\n` +
      `Estimated Total: ${total}\n\n` +
      `Please confirm availability and delivery/pickup details.`;

    window.closeRuhiBag?.();

    openConfirmationModal({
      orderId,
      details: `
        <p><strong>Order Type:</strong> Product Bag</p>
        <p><strong>Items:</strong><br>${escapeHTML(itemsText).replace(/\n/g, "<br>")}</p>
        <p><strong>Estimated Total:</strong> ${total}</p>
      `,
      whatsappText: message,
    });
  });
}

/* 10. CAKE FLAVOURS SECTION
   ========================================= */

function renderFlavors() {
  const grid = getElement("flavourGrid");

  if (!grid) return;

  grid.replaceChildren();

  flavors.forEach((flavor) => {
    const card = document.createElement("button");
    const isSelected = flavor.name === selectedFlavor;

    card.type = "button";
    card.className = "flavour-card" + (isSelected ? " is-selected" : "");
    card.setAttribute("aria-pressed", String(isSelected));

    card.innerHTML = `
      <span class="flavour-name">${flavor.name}</span>
      <span class="flavour-note">${flavor.note}</span>
      <span class="flavour-price">
        <strong>${formatPrice(flavor.pricePerKg)}</strong> / 1 kg
        <em>· 500g ${formatPrice(flavor.pricePerKg / 2)}</em>
      </span>
    `;

    card.addEventListener("click", () => selectFlavor(flavor.name));

    grid.appendChild(card);
  });
}

function updateFlavorBanner() {
  const flavor = getFlavorByName(selectedFlavor);

  setText("selectedFlavorName", selectedFlavor);
  setText(
    "selectedFlavorPrice",
    flavor ? `· ${formatPrice(flavor.pricePerKg)} / 1 kg` : "",
  );
}

function selectFlavor(name) {
  selectedFlavor = name;

  const flavorSelect = getElement("cakeFlavor");
  if (flavorSelect) flavorSelect.value = name;

  renderFlavors();
  updateFlavorBanner();
  updateEstimate();
}

function populateFlavorSelect() {
  const select = getElement("cakeFlavor");

  if (!select) return;

  select.replaceChildren();

  [...flavors, OTHER_FLAVOR].forEach((flavor) => {
    const option = document.createElement("option");
    option.value = flavor.name;
    option.textContent = flavor.name;
    select.appendChild(option);
  });

  select.value = selectedFlavor;
}

function initializeFlavors() {
  populateFlavorSelect();
  renderFlavors();
  updateFlavorBanner();

  getElement("orderSelectedFlavorBtn")?.addEventListener("click", () => {
    const categoryField = getElement("orderCategory");

    // If a bag order was selected earlier, switch back to a cake order
    if (categoryField && categoryField.value === BAG_ORDER_TYPE) {
      categoryField.value = "Custom Celebration Cake";
    }

    selectFlavor(selectedFlavor);

    getElement("order")?.scrollIntoView({ behavior: "smooth" });
    showToast(`${selectedFlavor} selected for your cake`);
  });

  // Order form dropdown -> keep the flavour section in sync
  getElement("cakeFlavor")?.addEventListener("change", (event) => {
    selectedFlavor = event.target.value;
    renderFlavors();
    updateFlavorBanner();
    updateEstimate();
  });
}

/* 11. LIVE ESTIMATE (order form, left side)
   ========================================= */

function updateEstimate() {
  const category = getElement("orderCategory")?.value || "";
  const flavorName = getElement("cakeFlavor")?.value || selectedFlavor;
  const sizeSelect = getElement("cakeWeight");
  const sizeValue = sizeSelect?.value || "1kg";
  const sizeLabel =
    sizeSelect?.selectedOptions[0]?.textContent.trim() || "1 kg";
  const fulfillment = getElement("fulfillmentType")?.value || "Store Pickup";
  const date = getElement("orderDate")?.value || "";
  const time = getElement("orderTime")?.value || "";

  const isBagOrder = category === BAG_ORDER_TYPE;
  const delivery = fulfillment === "Local Delivery" ? DELIVERY_CHARGE : 0;

  let priceText;

  if (isBagOrder) {
    const bagTotal = getBagTotal();
    priceText = bagTotal > 0 ? formatPrice(bagTotal + delivery) : "—";
    setText("estimateModeLabel", "Pre-order from Bag");
    setText(
      "summaryFlavor",
      bag.length ? `${getBagItemCount()} item(s) in bag` : "Bag is empty",
    );
    setText("summarySize", "As per items");
  } else {
    const flavor = getFlavorByName(flavorName) || OTHER_FLAVOR;
    const factor = sizeFactors[sizeValue] ?? 1;
    const price = Math.round(flavor.pricePerKg * factor) + delivery;

    priceText = `From ${formatPrice(price)}`;
    setText("estimateModeLabel", "Custom Cake Order");
    setText("summaryFlavor", flavorName);
    setText("summarySize", sizeLabel);
  }

  let dateText = "Select a date";

  if (date) {
    const readable = new Date(`${date}T12:00:00`).toLocaleDateString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
    });
    dateText = `${readable} • ${time}`;
  }

  setText("livePriceDisplay", priceText);
  setText("summaryType", category || "Not selected");
  setText("summaryDateTime", dateText);
  setText(
    "summaryFulfillment",
    fulfillment === "Local Delivery"
      ? "Local Delivery (+₹120)"
      : "Store Pickup",
  );
}

/* 12. DATE RESTRICTION (no Sundays, no past dates)
   ========================================= */

function initializeDateRestriction() {
  const dateInput = getElement("orderDate");

  if (!dateInput) return;

  dateInput.min = getLocalToday();

  dateInput.addEventListener("change", () => {
    if (!dateInput.value) {
      updateEstimate();
      return;
    }

    const selectedDate = new Date(`${dateInput.value}T12:00:00`);

    if (selectedDate.getDay() === 0) {
      showToast("We are closed on Sundays. Please choose another date.");
      dateInput.value = "";
    }

    updateEstimate();
  });
}

/* 13. ORDER FORM
   ========================================= */

function initializeOrderForm() {
  const form = getElement("bakehouseOrderForm");

  if (!form) return;

  ["orderCategory", "cakeWeight", "orderTime", "fulfillmentType"].forEach(
    (id) => {
      getElement(id)?.addEventListener("change", updateEstimate);
    },
  );

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const errorBox = getElement("formError");

    if (errorBox) {
      errorBox.hidden = true;
      errorBox.textContent = "";
    }

    const name = getElement("customerName")?.value.trim() || "";
    const phone = getElement("customerPhone")?.value.trim() || "";
    const email = getElement("customerEmail")?.value.trim() || "";

    const date = getElement("orderDate")?.value || "";
    const time = getElement("orderTime")?.value || "";

    const category = getElement("orderCategory")?.value || "";
    const flavor = getElement("cakeFlavor")?.value || "";
    const weight =
      getElement("cakeWeight")?.selectedOptions[0]?.textContent.trim() || "";

    const cakeMessage = getElement("cakeMessage")?.value.trim() || "None";
    const notes = getElement("designNotes")?.value.trim() || "None";
    const fulfillment = getElement("fulfillmentType")?.value || "Not specified";

    if (!name || !phone || !date) {
      showFormError(
        "Please enter your name, phone number, and preferred order date.",
      );
      return;
    }

    if (!category) {
      showFormError("Please select what you would like to order.");
      return;
    }

    const cleanPhone = phone.replace(/[\s()+-]/g, "");

    if (!/^\d{10,13}$/.test(cleanPhone)) {
      showFormError("Please enter a valid phone or WhatsApp number.");
      return;
    }

    const selectedDate = new Date(`${date}T12:00:00`);

    if (selectedDate.getDay() === 0) {
      showFormError(
        "We are closed on Sundays. Please choose Monday to Saturday.",
      );
      return;
    }

    if (date < getLocalToday()) {
      showFormError("Please select today or a future date.");
      return;
    }

    const orderId = generateOrderId();
    const isBagOrder = category === BAG_ORDER_TYPE;
    const estimatedPrice =
      getElement("livePriceDisplay")?.textContent || "To be confirmed";

    const details = `
      <p><strong>Name:</strong> ${escapeHTML(name)}</p>
      <p><strong>Phone:</strong> ${escapeHTML(phone)}</p>
      <p><strong>Email:</strong> ${escapeHTML(email || "Not provided")}</p>
      <p><strong>Order Type:</strong> ${escapeHTML(category)}</p>
      ${
        isBagOrder
          ? ""
          : `<p><strong>Flavour:</strong> ${escapeHTML(flavor || "Not specified")}</p>
      <p><strong>Size:</strong> ${escapeHTML(weight || "Not specified")}</p>`
      }
      <p><strong>Date:</strong> ${escapeHTML(date)}</p>
      <p><strong>Time:</strong> ${escapeHTML(time || "Not specified")}</p>
      <p><strong>Fulfilment:</strong> ${escapeHTML(fulfillment)}</p>
      <p><strong>Cake Message:</strong> ${escapeHTML(cakeMessage)}</p>
      <p><strong>Additional Notes:</strong> ${escapeHTML(notes).replace(/\n/g, "<br>")}</p>
      <p><strong>Estimated Price:</strong> ${escapeHTML(estimatedPrice)}</p>
    `;

    const whatsappMessage =
      `Hello Ruhi Bakehouse!\n\n` +
      `I would like to enquire about an order.\n\n` +
      `Order ID: ${orderId}\n` +
      `Name: ${name}\n` +
      `Phone: ${phone}\n` +
      `Email: ${email || "Not provided"}\n\n` +
      `Order Type: ${category}\n` +
      (isBagOrder ? "" : `Flavour: ${flavor}\nSize: ${weight}\n`) +
      `Date: ${date}\n` +
      `Time: ${time || "Not specified"}\n` +
      `Fulfilment: ${fulfillment}\n` +
      `Cake Message: ${cakeMessage}\n` +
      `Additional Notes: ${notes}\n\n` +
      `Estimated Price: ${estimatedPrice}\n\n` +
      `Please confirm availability and the final price.`;

    openConfirmationModal({
      orderId,
      details,
      whatsappText: whatsappMessage,
    });
  });
}

function showFormError(message) {
  const errorBox = getElement("formError");

  if (!errorBox) {
    showToast(message);
    return;
  }

  errorBox.textContent = message;
  errorBox.hidden = false;

  errorBox.scrollIntoView({ behavior: "smooth", block: "center" });
}

/* 14. CONFIRMATION MODAL
   ========================================= */

function openConfirmationModal({ orderId, details, whatsappText }) {
  const modal = getElement("confirmationModal");

  if (!modal) return;

  setText("modalOrderId", orderId);

  const detailsElement = getElement("modalOrderDetails");
  const whatsappLink = getElement("whatsappConfirmLink");

  if (detailsElement) {
    detailsElement.innerHTML = details;
  }

  if (whatsappLink) {
    whatsappLink.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappText)}`;
    whatsappLink.target = "_blank";
    whatsappLink.rel = "noopener noreferrer";
  }

  modal.hidden = false;
  document.body.style.overflow = "hidden";
}

function closeConfirmationModal() {
  const modal = getElement("confirmationModal");

  if (!modal) return;

  modal.hidden = true;
  document.body.style.overflow = "";
}

function initializeConfirmationModal() {
  getElement("closeModalBtn")?.addEventListener(
    "click",
    closeConfirmationModal,
  );
  getElement("modalDoneBtn")?.addEventListener("click", closeConfirmationModal);
  getElement("modalBackdrop")?.addEventListener(
    "click",
    closeConfirmationModal,
  );

  document.addEventListener("keydown", (event) => {
    const modal = getElement("confirmationModal");

    if (event.key === "Escape" && modal && !modal.hidden) {
      closeConfirmationModal();
    }
  });
}

/* 15. NEWSLETTER
   ========================================= */

function initializeNewsletter() {
  const form = getElement("newsletterForm");

  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const emailInput = getElement("newsletterEmail");
    const message = getElement("newsletterMsg");

    if (!emailInput || !message) return;

    if (!emailInput.value.trim()) return;

    message.textContent =
      "Thanks for your interest! Newsletter subscriptions are not connected yet.";
    message.hidden = false;

    emailInput.value = "";
  });
}

/* 16. TOAST
   ========================================= */

let toastTimer;

function showToast(message) {
  const toast = getElement("toast");

  if (!toast) return;

  toast.textContent = message;
  toast.hidden = false;

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 2800);
}

/* 17. CURRENT YEAR
   ========================================= */

function initializeCurrentYear() {
  setText("currentYear", new Date().getFullYear());
}

/* 18. INITIALIZE EVERYTHING
   ========================================= */

document.addEventListener("DOMContentLoaded", () => {
  initializeMobileMenu();
  initializeMenuFilters();
  initializeAddToBagButtons();
  initializeBagDrawer();
  initializeBagToForm();
  initializeQuickOrder();
  initializeFlavors();
  initializeDateRestriction();
  initializeOrderForm();
  initializeConfirmationModal();
  initializeNewsletter();
  initializeCurrentYear();

  updateBagCount();
  renderBag();
  updateEstimate();
});
