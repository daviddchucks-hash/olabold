(function () {
  const config = window.BOLD_CONFIG;

  const storage = {
    read(key, fallback) {
      try {
        const raw = window.localStorage.getItem(config.storagePrefix + key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (error) {
        return fallback;
      }
    },
    write(key, value) {
      try {
        window.localStorage.setItem(config.storagePrefix + key, JSON.stringify(value));
        return true;
      } catch (error) {
        return false;
      }
    }
  };

  const api = {
    async listProducts() {
      return storage.read("products", window.BOLD_PRODUCTS);
    },
    async getProduct(id) {
      const products = await api.listProducts();
      return products.find((product) => product.id === id) || null;
    },
    async listRelated(product, limit = 4) {
      const products = await api.listProducts();
      return products
        .filter((item) => item.id !== product.id && item.category === product.category)
        .slice(0, limit);
    },
    async saveProducts(products) {
      return storage.write("products", products);
    },
    async submitRecord(collection, record) {
      const records = storage.read(collection, []);
      const saved = { id: Date.now().toString(36), createdAt: new Date().toISOString(), ...record };
      records.push(saved);
      storage.write(collection, records);
      return saved;
    },
    async listRecords(collection) {
      return storage.read(collection, []);
    },
    async replaceRecords(collection, records) {
      return storage.write(collection, records);
    }
  };

  function formatPrice(amount) {
    if (typeof amount !== "number") return "Price on request";
    return config.currencySymbol + amount.toLocaleString("en-NG");
  }

  function buildWhatsAppLink(lines) {
    return "https://wa.me/" + config.whatsappNumber + "?text=" + encodeURIComponent(lines.join("\n"));
  }

  function buildOrderMessage({ product, size, colour, quantity }) {
    return buildWhatsAppLink([
      "Hello BOLD, I would like to order:",
      "Product: " + product.name,
      "Price: " + formatPrice(product.price),
      "Size: " + size,
      "Colour: " + colour,
      "Quantity: " + quantity
    ]);
  }

  function escapeHtml(value) {
    const entities = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return String(value).replace(/[&<>"']/g, (character) => entities[character]);
  }

  function categoryName(id) {
    const match = window.BOLD_CATEGORIES.find((category) => category.id === id);
    return match ? match.name : id;
  }

  function productCardHtml(product) {
    let badge = '<span class="badge badge--ready">Ready-made</span>';
    if (product.availability === "out-of-stock") badge = '<span class="badge badge--out">Out of stock</span>';
    else if (product.fulfilment === "made-to-order") badge = '<span class="badge badge--custom">Made to order</span>';
    const dots = product.colours
      .map((colour) => '<i style="background:' + escapeHtml(colour.hex) + '" title="' + escapeHtml(colour.name) + '"></i>')
      .join("");
    return '<a class="product-card" href="product.html?id=' + encodeURIComponent(product.id) + '">' +
      '<div class="product-card__media"><img src="' + escapeHtml(product.images[0] || "") + '" alt="' + escapeHtml(product.name) + '" loading="lazy" width="600" height="800"></div>' +
      '<div class="product-card__body">' + badge +
      '<h3 class="product-card__name">' + escapeHtml(product.name) + '</h3>' +
      '<p class="product-card__price">' + formatPrice(product.price) + '</p>' +
      '<div class="colour-dots">' + dots + '</div></div></a>';
  }

  function whatsappReady() {
    return !/x/i.test(config.whatsappNumber);
  }

  function openWhatsApp(url) {
    if (!whatsappReady()) {
      showToast("The WhatsApp number is not set yet. Edit assets/js/config.js.");
      return;
    }
    window.open(url, "_blank", "noopener");
  }

  function showToast(message) {
    let region = document.getElementById("toast-region");
    if (!region) {
      region = document.createElement("div");
      region.id = "toast-region";
      region.className = "toast-region";
      region.setAttribute("role", "status");
      document.body.appendChild(region);
    }
    const toast = document.createElement("p");
    toast.className = "toast";
    toast.textContent = message;
    region.appendChild(toast);
    window.setTimeout(() => toast.remove(), 3600);
  }

  function initNavigation() {
    const toggle = document.querySelector("[data-nav-toggle]");
    const nav = document.querySelector("[data-nav]");
    if (!toggle || !nav) return;
    const setOpen = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
      document.body.classList.toggle("nav-locked", open);
    };
    toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setOpen(false);
    });
    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) setOpen(false);
    });
    const current = location.pathname.split("/").pop() || "index.html";
    nav.querySelectorAll("a").forEach((link) => {
      if (link.getAttribute("href") === current) link.setAttribute("aria-current", "page");
    });
  }

  function initReveal() {
    const targets = document.querySelectorAll("[data-reveal]");
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      targets.forEach((target) => target.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    targets.forEach((target) => observer.observe(target));
  }

  function initContactLinks() {
    document.querySelectorAll("[data-whatsapp]").forEach((link) => {
      link.href = buildWhatsAppLink(["Hello BOLD, I have an enquiry."]);
      link.target = "_blank";
      link.rel = "noopener";
      link.addEventListener("click", (event) => {
        if (!whatsappReady()) {
          event.preventDefault();
          showToast("The WhatsApp number is not set yet. Edit assets/js/config.js.");
        }
      });
    });
    document.querySelectorAll("[data-config]").forEach((element) => {
      element.textContent = config[element.dataset.config];
    });
    document.querySelectorAll("[data-mailto]").forEach((link) => {
      link.href = "mailto:" + config.email;
    });
    document.querySelectorAll("[data-tel]").forEach((link) => {
      link.href = "tel:" + config.phone.replace(/[^\d+]/g, "");
    });
  }

  function initImageFallbacks() {
    document.addEventListener("error", (event) => {
      if (event.target.tagName === "IMG") event.target.classList.add("is-missing");
    }, true);
    document.querySelectorAll("img").forEach((image) => {
      if (image.complete && image.naturalWidth === 0) image.classList.add("is-missing");
    });
  }

  window.Bold = { config, storage, api, formatPrice, buildWhatsAppLink, buildOrderMessage, showToast, escapeHtml, categoryName, productCardHtml, openWhatsApp };

  document.addEventListener("DOMContentLoaded", () => {
    initNavigation();
    initReveal();
    initContactLinks();
    initImageFallbacks();
  });
})();
