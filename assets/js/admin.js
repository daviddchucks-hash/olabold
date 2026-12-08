(function () {
  const root = document.querySelector("[data-admin]");
  if (!root) return;
  const { api, escapeHtml, formatPrice, showToast, categoryName } = window.Bold;
  const form = root.querySelector("[data-product-form]");
  const state = { products: [], editingId: "" };
  const recordViews = {
    productEnquiries: { collection: "enquiries", filter: (record) => record.type === "product" },
    customerEnquiries: { collection: "enquiries", filter: (record) => record.type !== "product" },
    customOrders: { collection: "customOrders", filter: () => true },
    appointments: { collection: "appointments", filter: () => true },
    partnerships: { collection: "partnerships", filter: () => true }
  };
  const counts = {};

  function humanise(key) {
    return key.replace(/([A-Z])/g, " $1").replace(/^./, (character) => character.toUpperCase());
  }

  function splitList(text) {
    return text.split(",").map((item) => item.trim()).filter(Boolean);
  }

  function parseColours(text) {
    return splitList(text).map((part) => {
      const pieces = part.split(":").map((piece) => piece.trim());
      return { name: pieces[0], hex: /^#[0-9a-f]{6}$/i.test(pieces[1] || "") ? pieces[1] : "#B9BDC2" };
    });
  }

  function uniqueId(name) {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "product";
    return state.products.some((product) => product.id === slug) ? slug + "-" + Date.now().toString(36).slice(-4) : slug;
  }

  async function renderRecords(key) {
    const target = root.querySelector('[data-records="' + key + '"]');
    const view = recordViews[key];
    const records = (await api.listRecords(view.collection)).filter(view.filter);
    counts[key] = records.length;
    if (!records.length) {
      target.innerHTML = '<div class="empty-state"><p>Nothing here yet. Submissions made in this browser will appear here.</p></div>';
      return;
    }
    const hidden = ["id", "createdAt", "type"];
    const columns = Array.from(new Set(records.flatMap((record) => Object.keys(record)))).filter((column) => !hidden.includes(column));
    const head = "<th>Received</th>" + columns.map((column) => "<th>" + escapeHtml(humanise(column)) + "</th>").join("") + '<th><span class="visually-hidden">Actions</span></th>';
    const rows = records.slice().reverse().map((record) =>
      "<tr><td>" + escapeHtml(new Date(record.createdAt).toLocaleString()) + "</td>" +
      columns.map((column) => "<td>" + escapeHtml(record[column] || "") + "</td>").join("") +
      '<td><button class="button button--outline button--small" type="button" data-delete-record="' + key + '" data-id="' + escapeHtml(record.id) + '">Delete</button></td></tr>'
    ).join("");
    target.innerHTML = '<div class="table-scroll"><table class="data-table"><thead><tr>' + head + "</tr></thead><tbody>" + rows + "</tbody></table></div>";
  }

  function renderProducts() {
    const target = root.querySelector("[data-product-table]");
    if (!state.products.length) {
      target.innerHTML = '<div class="empty-state"><p>No products yet. Add one above.</p></div>';
      return;
    }
    const rows = state.products.map((product) =>
      "<tr><td>" + escapeHtml(product.name) + "</td><td>" + escapeHtml(categoryName(product.category)) + "</td><td>" + formatPrice(product.price) + "</td><td>" + escapeHtml(product.availability) + "</td>" +
      '<td><button class="button button--outline button--small" type="button" data-edit-product="' + escapeHtml(product.id) + '">Edit</button> ' +
      '<button class="button button--outline button--small" type="button" data-delete-product="' + escapeHtml(product.id) + '">Delete</button></td></tr>'
    ).join("");
    target.innerHTML = '<div class="table-scroll"><table class="data-table"><thead><tr><th>Name</th><th>Category</th><th>Price</th><th>Availability</th><th>Actions</th></tr></thead><tbody>' + rows + "</tbody></table></div>";
  }

  function renderStats() {
    const stats = [
      ["Products", state.products.length],
      ["Order enquiries", counts.productEnquiries],
      ["Custom orders", counts.customOrders],
      ["Appointments", counts.appointments],
      ["Partnership enquiries", counts.partnerships],
      ["Customer enquiries", counts.customerEnquiries]
    ];
    root.querySelector("[data-stats]").innerHTML = stats
      .map((stat) => '<div class="stat"><strong>' + stat[1] + "</strong>" + stat[0] + "</div>")
      .join("");
  }

  async function refresh() {
    state.products = await api.listProducts();
    await Promise.all(Object.keys(recordViews).map(renderRecords));
    renderProducts();
    renderStats();
  }

  function resetForm() {
    form.reset();
    state.editingId = "";
    root.querySelector("[data-form-title]").textContent = "Add product";
    root.querySelector("[data-cancel-edit]").hidden = true;
  }

  function fillForm(product) {
    const fields = form.elements;
    fields["name"].value = product.name;
    fields["category"].value = product.category;
    fields["price"].value = product.price === null ? "" : product.price;
    fields["description"].value = product.description;
    fields["sizes"].value = product.sizes.join(", ");
    fields["colours"].value = product.colours.map((colour) => colour.name + ":" + colour.hex).join(", ");
    fields["availability"].value = product.availability;
    fields["fulfilment"].value = product.fulfilment;
    fields["images"].value = product.images.join(", ");
    fields["featured"].checked = Boolean(product.featured);
    state.editingId = product.id;
    root.querySelector("[data-form-title]").textContent = "Edit product";
    root.querySelector("[data-cancel-edit]").hidden = false;
    form.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function showPanel(name) {
    root.querySelectorAll("[data-panel]").forEach((panel) => {
      panel.hidden = panel.dataset.panel !== name;
    });
    root.querySelectorAll("[data-tab]").forEach((tab) => tab.setAttribute("aria-pressed", String(tab.dataset.tab === name)));
  }

  form.elements["category"].innerHTML = window.BOLD_CATEGORIES
    .map((category) => '<option value="' + category.id + '">' + category.name + "</option>")
    .join("");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const fields = form.elements;
    const priceText = fields["price"].value.trim();
    const product = {
      id: state.editingId || uniqueId(fields["name"].value.trim()),
      name: fields["name"].value.trim(),
      category: fields["category"].value,
      price: priceText === "" ? null : Number(priceText),
      description: fields["description"].value.trim(),
      sizes: splitList(fields["sizes"].value),
      colours: parseColours(fields["colours"].value),
      availability: fields["availability"].value,
      fulfilment: fields["fulfilment"].value,
      images: splitList(fields["images"].value),
      featured: fields["featured"].checked
    };
    const exists = state.products.some((item) => item.id === product.id);
    const next = exists ? state.products.map((item) => (item.id === product.id ? product : item)) : state.products.concat(product);
    await api.saveProducts(next);
    showToast(exists ? "Product updated." : "Product added.");
    resetForm();
    await refresh();
  });

  root.addEventListener("click", async (event) => {
    const target = event.target.closest("button");
    if (!target) return;
    if (target.dataset.tab) showPanel(target.dataset.tab);
    else if (target.dataset.editProduct) fillForm(state.products.find((product) => product.id === target.dataset.editProduct));
    else if (target.dataset.deleteProduct) {
      const product = state.products.find((item) => item.id === target.dataset.deleteProduct);
      if (!window.confirm("Delete " + product.name + "?")) return;
      await api.saveProducts(state.products.filter((item) => item.id !== product.id));
      await refresh();
    } else if (target.dataset.deleteRecord) {
      const view = recordViews[target.dataset.deleteRecord];
      const all = await api.listRecords(view.collection);
      await api.replaceRecords(view.collection, all.filter((record) => record.id !== target.dataset.id));
      await refresh();
    } else if (target.hasAttribute("data-cancel-edit")) resetForm();
    else if (target.hasAttribute("data-export")) {
      const text = "window.BOLD_PRODUCTS = " + JSON.stringify(state.products, null, 2) + ";";
      try {
        await navigator.clipboard.writeText(text);
        showToast("Catalogue copied. Paste it into assets/js/products.js.");
      } catch (error) {
        showToast("Copy failed. Your browser blocked clipboard access.");
      }
    } else if (target.hasAttribute("data-restore")) {
      if (!window.confirm("Replace the catalogue in this browser with the sample products?")) return;
      await api.saveProducts(window.BOLD_PRODUCTS);
      await refresh();
    }
  });

  showPanel("overview");
  refresh();
})();
