(function () {
  const root = document.querySelector("[data-product]");
  if (!root) return;
  const { api, escapeHtml, formatPrice, showToast, productCardHtml, categoryName, buildOrderMessage, openWhatsApp, observeReveals } = window.Bold;
  const relatedSection = document.querySelector("[data-related-section]");
  const relatedGrid = document.querySelector("[data-related]");
  const id = new URLSearchParams(window.location.search).get("id");
  const selection = { size: "", colour: "", quantity: 1 };
  let current = null;

  function pressedButtons(items, attribute, labelOf) {
    return items
      .map((item, index) => '<button class="option" type="button" data-' + attribute + '="' + escapeHtml(labelOf(item)) + '" aria-pressed="' + (index === 0) + '">' + escapeHtml(labelOf(item)) + '</button>')
      .join("");
  }

  function colourButtons(colours) {
    return colours
      .map((colour, index) => '<button class="option option--colour" type="button" data-colour="' + escapeHtml(colour.name) + '" aria-pressed="' + (index === 0) + '"><i style="background:' + escapeHtml(colour.hex) + '"></i>' + escapeHtml(colour.name) + '</button>')
      .join("");
  }

  function group(legend, content) {
    return content ? '<fieldset class="option-group"><legend>' + legend + '</legend><div class="options">' + content + '</div></fieldset>' : "";
  }

  function render(product) {
    const available = product.availability !== "out-of-stock";
    const madeToOrder = product.fulfilment === "made-to-order";
    const thumbs = product.images.length > 1
      ? '<div class="gallery__thumbs">' + product.images.map((image, index) => '<button type="button" data-image="' + escapeHtml(image) + '" aria-label="View photo ' + (index + 1) + '"><img src="' + escapeHtml(image) + '" alt="" width="90" height="120"></button>').join("") + '</div>'
      : "";
    root.innerHTML =
      '<div class="gallery"><div class="gallery__main"><img data-main-image src="' + escapeHtml(product.images[0] || "") + '" alt="' + escapeHtml(product.name) + '" width="900" height="1200"></div>' + thumbs + '</div>' +
      '<div class="detail__info">' +
      '<p class="detail__kicker">' + escapeHtml(categoryName(product.category)) + '</p>' +
      '<h1 class="product-title">' + escapeHtml(product.name) + '</h1>' +
      '<p class="product-price">' + formatPrice(product.price) + '</p>' +
      '<p class="detail__status-line">' + (madeToOrder ? 'Made to order' : 'Ready-made') + ' &middot; ' + (available ? 'Available' : 'Out of stock') + '</p>' +
      '<p>' + escapeHtml(product.description) + '</p>' +
      (madeToOrder ? '<p class="form-note">Crafted to your measurements. Confirm atelier timing with BOLD before payment.</p>' : "") +
      group("Size", pressedButtons(product.sizes, "size", (size) => size)) +
      group("Colour", colourButtons(product.colours)) +
      '<fieldset class="option-group"><legend>Quantity</legend><div class="quantity"><button class="option" type="button" data-step="-1" aria-label="Decrease quantity">-</button><input id="quantity" type="number" min="1" max="20" value="1" aria-label="Quantity"><button class="option" type="button" data-step="1" aria-label="Increase quantity">+</button></div></fieldset>' +
      '<div class="actions"><button class="button button--gold" type="button" data-order' + (available ? "" : " disabled") + '>Order on WhatsApp</button><button class="button button--outline" type="button" data-enquire>Save enquiry</button></div>' +
      '<p class="form-note">Saved enquiries remain in this browser and appear in your Enquiries drawer.</p></div>';
    selection.size = product.sizes[0] || "";
    selection.colour = product.colours[0] ? product.colours[0].name : "";
    selection.quantity = 1;
  }

  function pick(button, attribute) {
    button.parentElement.querySelectorAll("button").forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    selection[attribute] = button.dataset[attribute];
  }

  function setQuantity(value) {
    const input = root.querySelector("#quantity");
    const next = Math.min(20, Math.max(1, Math.round(Number(value)) || 1));
    input.value = next;
    selection.quantity = next;
  }

  function orderDetails() {
    return { product: current, size: selection.size || "Not specified", colour: selection.colour || "Not specified", quantity: selection.quantity };
  }

  root.addEventListener("click", async (event) => {
    const target = event.target.closest("button");
    if (!target) return;
    if (target.dataset.size !== undefined) pick(target, "size");
    else if (target.dataset.colour !== undefined) pick(target, "colour");
    else if (target.dataset.image) root.querySelector("[data-main-image]").src = target.dataset.image;
    else if (target.dataset.step) setQuantity(selection.quantity + Number(target.dataset.step));
    else if (target.hasAttribute("data-order")) openWhatsApp(buildOrderMessage(orderDetails()));
    else if (target.hasAttribute("data-enquire")) {
      const details = orderDetails();
      await api.submitRecord("enquiries", { type: "product", product: current.name, price: formatPrice(current.price), size: details.size, colour: details.colour, quantity: String(details.quantity) });
      showToast("Enquiry saved in your enquiries drawer.");
    }
  });

  root.addEventListener("change", (event) => {
    if (event.target.id === "quantity") setQuantity(event.target.value);
  });

  api.getProduct(id).then(async (product) => {
    if (!product) {
      document.title = "Product not found | BOLD";
      root.innerHTML = '<div class="empty-state"><h1 class="product-title">Product not found</h1><p>This garment may have been removed.</p><a class="button button--gold" href="shop.html">Browse the collection</a></div>';
      return;
    }
    current = product;
    document.title = product.name + " | BOLD";
    render(product);
    const related = await api.listRelated(product);
    if (related.length) {
      relatedGrid.innerHTML = related.map((item) => productCardHtml(item)).join("");
      relatedSection.hidden = false;
      observeReveals(relatedGrid);
    }
  });
})();
