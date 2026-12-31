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
      return storage.read("products_v2", window.BOLD_PRODUCTS);
    },
    async getProduct(id) {
      const products = await api.listProducts();
      return products.find((product) => product.id === id) || null;
    },
    async listRelated(product, limit = 4) {
      const products = await api.listProducts();
      return products
        .filter((item) => item.id !== product.id)
        .sort((a, b) => Number(b.category === product.category) - Number(a.category === product.category))
        .slice(0, limit);
    },
    async saveProducts(products) {
      return storage.write("products_v2", products);
    },
    async submitRecord(collection, record) {
      const records = storage.read(collection, []);
      const saved = { id: Date.now().toString(36), createdAt: new Date().toISOString(), ...record };
      records.push(saved);
      storage.write(collection, records);
      updateBagCount();
      return saved;
    },
    async listRecords(collection) {
      return storage.read(collection, []);
    },
    async replaceRecords(collection, records) {
      const ok = storage.write(collection, records);
      updateBagCount();
      return ok;
    }
  };

  function formatPrice(amount) {
    if (typeof amount !== "number") return "Price on request";
    return config.currencySymbol + amount.toLocaleString("en-NG");
  }

  function buildWhatsAppLink(lines) {
    const digits = String(config.whatsappNumber || "").replace(/[^\d]/g, "");
    return "https://wa.me/" + digits + "?text=" + encodeURIComponent(lines.join("\n"));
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
    let statusText = "Ready-made";
    let statusClass = "";
    if (product.availability === "out-of-stock") {
      statusText = "Out of stock";
      statusClass = " product-card__status--out";
    } else if (product.fulfilment === "made-to-order") {
      statusText = "Made to order";
    }
    const dots = product.colours
      .map((colour) => '<i style="background:' + escapeHtml(colour.hex) + '" title="' + escapeHtml(colour.name) + '"></i>')
      .join("");
    const detailHref = "product.html?id=" + encodeURIComponent(product.id);
    return (
      '<article class="product-card" data-reveal>' +
        '<div class="product-card__media">' +
          '<a class="product-card__link" href="' + detailHref + '">' +
            '<img src="' + escapeHtml(product.images[0] || "") + '" alt="' + escapeHtml(product.name) + '" loading="lazy" width="600" height="800">' +
          '</a>' +
          '<div class="product-card__overlay">' +
            '<button class="button button--gold button--small" type="button" data-quick-view-id="' + escapeHtml(product.id) + '">Quick View</button>' +
          '</div>' +
        '</div>' +
        '<div class="product-card__body">' +
          '<div class="product-card__meta">' +
            '<span>' + escapeHtml(categoryName(product.category)) + '</span>' +
            '<span class="product-card__meta-sep" aria-hidden="true">/</span>' +
            '<span class="' + statusClass.trim() + '">' + statusText + '</span>' +
          '</div>' +
          '<a class="product-card__title-link" href="' + detailHref + '">' +
            '<h3 class="product-card__name">' + escapeHtml(product.name) + '</h3>' +
          '</a>' +
          '<div class="product-card__bottom">' +
            '<p class="product-card__price">' + formatPrice(product.price) + '</p>' +
            '<div class="colour-dots">' + dots + '</div>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function whatsappReady() {
    const digits = String(config.whatsappNumber || "").replace(/[^\d]/g, "");
    return digits.length >= 7 && !/x/i.test(config.whatsappNumber);
  }

  function openWhatsApp(url) {
    if (!whatsappReady()) {
      showToast("WhatsApp concierge is temporarily unavailable. Please try again shortly.");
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

  function initHeaderScroll() {
    const header = document.querySelector("[data-site-nav-header]");
    if (!header) return;
    const sync = () => header.classList.toggle("is-scrolled", window.scrollY > 36);
    sync();
    window.addEventListener("scroll", sync, { passive: true });
  }

  function initNavigation() {
    const toggle = document.querySelector("[data-nav-toggle]");
    const nav = document.querySelector("[data-nav]");
    if (!toggle || !nav) return;

    const setOpen = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
      document.body.classList.toggle("nav-locked", open);
      document.body.classList.toggle("nav-menu-open", open);
    };

    window.addEventListener("resize", () => {
      if (window.innerWidth >= 1056 && nav.classList.contains("is-open")) {
        setOpen(false);
      }
    }, { passive: true });

    toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));

    nav.querySelectorAll("[data-dropdown]").forEach((item) => {
      const trigger = item.querySelector(".nav__dropdown-trigger");
      if (!trigger) return;
      trigger.addEventListener("click", (event) => {
        event.stopPropagation();
        const isOpen = item.classList.contains("is-dropdown-open");
        nav.querySelectorAll("[data-dropdown]").forEach((other) => {
          other.classList.remove("is-dropdown-open");
          const otherBtn = other.querySelector(".nav__dropdown-trigger");
          if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
        });
        item.classList.toggle("is-dropdown-open", !isOpen);
        trigger.setAttribute("aria-expanded", String(!isOpen));
      });
    });

    document.addEventListener("click", (event) => {
      if (!event.target.closest("[data-dropdown]")) {
        nav.querySelectorAll("[data-dropdown]").forEach((item) => {
          item.classList.remove("is-dropdown-open");
          const btn = item.querySelector(".nav__dropdown-trigger");
          if (btn) btn.setAttribute("aria-expanded", "false");
        });
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setOpen(false);
    });

    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) setOpen(false);
    });

    const current = location.pathname.split("/").pop() || "index.html";
    nav.querySelectorAll("a").forEach((link) => {
      const href = link.getAttribute("href");
      if (href === current) link.setAttribute("aria-current", "page");
    });
  }

  function initHeaderSearch() {
    const toggle = document.querySelector("[data-search-toggle]");
    const bar = document.querySelector("[data-search-bar]");
    const closeBtn = document.querySelector("[data-search-close]");
    const form = document.querySelector("[data-header-search-form]");
    const input = document.getElementById("header-search-input");
    if (!toggle || !bar || !form || !input) return;

    const setOpen = (open) => {
      bar.classList.toggle("is-open", open);
      bar.setAttribute("aria-hidden", String(!open));
      toggle.setAttribute("aria-expanded", String(open));
      if (open) window.setTimeout(() => input.focus(), 60);
    };

    toggle.addEventListener("click", () => setOpen(!bar.classList.contains("is-open")));
    if (closeBtn) closeBtn.addEventListener("click", () => setOpen(false));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && bar.classList.contains("is-open")) setOpen(false);
    });
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const q = input.value.trim();
      window.location.href = q ? "shop.html?q=" + encodeURIComponent(q) : "shop.html";
    });
  }

  let revealObserver = null;

  function observeReveals(scope = document) {
    const targets = scope.querySelectorAll("[data-reveal]:not(.is-visible)");
    if (!targets.length) return;
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      targets.forEach((target) => target.classList.add("is-visible"));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            revealObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -24px 0px" });
    }
    targets.forEach((target, index) => {
      target.style.transitionDelay = Math.min(index * 55, 240) + "ms";
      revealObserver.observe(target);
    });
  }

  function initRipples() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.addEventListener("pointerdown", (event) => {
      const target = event.target.closest(".button, .chip, .option, .category-tile, .icon-btn, .nav-toggle");
      if (!target || target.disabled || target.getAttribute("disabled") !== null) return;
      const rect = target.getBoundingClientRect();
      const size = Math.max(rect.width, rect.height);
      const ripple = document.createElement("span");
      ripple.className = "ripple";
      ripple.style.width = size + "px";
      ripple.style.height = size + "px";
      ripple.style.left = (event.clientX - rect.left - size / 2) + "px";
      ripple.style.top = (event.clientY - rect.top - size / 2) + "px";
      target.querySelectorAll(".ripple").forEach((old) => old.remove());
      target.appendChild(ripple);
      ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
    });
  }

  function initParallax() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const node = document.querySelector("[data-parallax]");
    if (!node) return;
    let ticking = false;
    const update = () => {
      const offset = Math.min(window.scrollY * 0.18, 90);
      node.style.transform = "translate3d(0, " + offset + "px, 0)";
      ticking = false;
    };
    window.addEventListener("scroll", () => {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    }, { passive: true });
  }

  function updateBagCount() {
    const badges = document.querySelectorAll("[data-bag-count]");
    if (!badges.length) return;
    const total = storage.read("enquiries", []).length;
    badges.forEach((badge) => {
      badge.textContent = String(total);
      badge.hidden = total === 0;
    });
  }

  function initBagDrawer() {
    const toggle = document.querySelector("[data-bag-toggle]");
    const drawer = document.querySelector("[data-bag-drawer]");
    const closeBtn = document.querySelector("[data-bag-close]");
    const listEl = document.querySelector("[data-bag-list]");
    if (!toggle || !drawer || !listEl) return;

    const renderBag = async () => {
      const items = await api.listRecords("enquiries");
      if (!items.length) {
        listEl.innerHTML = '<div class="empty-state"><p>No saved enquiries yet. Select any garment and save an enquiry to keep track of pieces here.</p></div>';
        return;
      }
      listEl.innerHTML = items.slice().reverse().map((item) =>
        '<div class="drawer-item">' +
          '<strong>' + escapeHtml(item.product || item.subject || "Enquiry") + '</strong>' +
          (item.price ? '<p>' + escapeHtml(item.price) + (item.size ? ' · Size ' + escapeHtml(item.size) : '') + (item.colour ? ' · ' + escapeHtml(item.colour) : '') + '</p>' : '') +
          (item.message ? '<p>' + escapeHtml(item.message) + '</p>' : '') +
          '<button class="button button--outline button--small" type="button" data-remove-bag="' + escapeHtml(item.id) + '">Remove</button>' +
        '</div>'
      ).join("");
    };

    const setOpen = async (open) => {
      if (open) await renderBag();
      drawer.classList.toggle("is-open", open);
      drawer.setAttribute("aria-hidden", String(!open));
      toggle.setAttribute("aria-expanded", String(open));
      document.body.classList.toggle("nav-locked", open);
    };

    toggle.addEventListener("click", () => setOpen(!drawer.classList.contains("is-open")));
    if (closeBtn) closeBtn.addEventListener("click", () => setOpen(false));
    drawer.addEventListener("click", async (event) => {
      if (event.target === drawer) {
        setOpen(false);
        return;
      }
      const removeBtn = event.target.closest("[data-remove-bag]");
      if (!removeBtn) return;
      const items = await api.listRecords("enquiries");
      await api.replaceRecords("enquiries", items.filter((item) => item.id !== removeBtn.dataset.removeBag));
      await renderBag();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && drawer.classList.contains("is-open")) setOpen(false);
    });
  }

  function initQuickView() {
    const modal = document.querySelector("[data-quick-view]");
    const closeBtn = document.querySelector("[data-quick-view-close]");
    const imgEl = document.querySelector("[data-qv-image]");
    const bodyEl = document.querySelector("[data-qv-body]");
    if (!modal || !imgEl || !bodyEl) return;

    let activeProduct = null;
    const state = { size: "", colour: "", quantity: 1 };

    const setOpen = (open) => {
      modal.classList.toggle("is-open", open);
      modal.setAttribute("aria-hidden", String(!open));
      document.body.classList.toggle("nav-locked", open);
    };

    const openProduct = async (id) => {
      const product = await api.getProduct(id);
      if (!product) return;
      activeProduct = product;
      state.size = product.sizes[0] || "Not specified";
      state.colour = product.colours[0] ? product.colours[0].name : "Not specified";
      state.quantity = 1;
      imgEl.src = product.images[0] || "";
      imgEl.alt = product.name;
      const available = product.availability !== "out-of-stock";

      bodyEl.innerHTML =
        '<p class="detail__kicker">' + escapeHtml(categoryName(product.category)) + '</p>' +
        '<h2 id="quick-view-title" class="product-title" style="font-size:2rem">' + escapeHtml(product.name) + '</h2>' +
        '<p class="product-price">' + formatPrice(product.price) + '</p>' +
        '<p>' + escapeHtml(product.description) + '</p>' +
        (product.sizes.length
          ? '<fieldset class="option-group"><legend>Size</legend><div class="options">' +
              product.sizes.map((s, idx) => '<button class="option" type="button" data-qv-size="' + escapeHtml(s) + '" aria-pressed="' + (idx === 0) + '">' + escapeHtml(s) + '</button>').join("") +
            '</div></fieldset>'
          : '') +
        (product.colours.length
          ? '<fieldset class="option-group"><legend>Colour</legend><div class="options">' +
              product.colours.map((c, idx) => '<button class="option option--colour" type="button" data-qv-colour="' + escapeHtml(c.name) + '" aria-pressed="' + (idx === 0) + '"><i style="background:' + escapeHtml(c.hex) + '"></i>' + escapeHtml(c.name) + '</button>').join("") +
            '</div></fieldset>'
          : '') +
        '<div class="actions">' +
          '<button class="button button--gold" type="button" data-qv-order' + (available ? '' : ' disabled') + '>Order on WhatsApp</button>' +
          '<button class="button button--outline" type="button" data-qv-save>Save Enquiry</button>' +
        '</div>' +
        '<p style="margin-top:1rem;font-size:0.88rem"><a href="product.html?id=' + encodeURIComponent(product.id) + '">View full garment details</a></p>';
      setOpen(true);
    };

    document.addEventListener("click", async (event) => {
      const trigger = event.target.closest("[data-quick-view-id]");
      if (trigger) {
        event.preventDefault();
        await openProduct(trigger.dataset.quickViewId);
        return;
      }
      if (event.target === modal || event.target === closeBtn) {
        setOpen(false);
        return;
      }
      const sizeBtn = event.target.closest("[data-qv-size]");
      if (sizeBtn) {
        sizeBtn.parentElement.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === sizeBtn)));
        state.size = sizeBtn.dataset.qvSize;
        return;
      }
      const colourBtn = event.target.closest("[data-qv-colour]");
      if (colourBtn) {
        colourBtn.parentElement.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b === colourBtn)));
        state.colour = colourBtn.dataset.qvColour;
        return;
      }
      if (event.target.closest("[data-qv-order]") && activeProduct) {
        openWhatsApp(buildOrderMessage({ product: activeProduct, size: state.size, colour: state.colour, quantity: state.quantity }));
        return;
      }
      if (event.target.closest("[data-qv-save]") && activeProduct) {
        await api.submitRecord("enquiries", {
          type: "product",
          product: activeProduct.name,
          price: formatPrice(activeProduct.price),
          size: state.size,
          colour: state.colour,
          quantity: String(state.quantity)
        });
        showToast("Enquiry saved.");
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && modal.classList.contains("is-open")) setOpen(false);
    });
  }

  function initContactLinks() {
    document.querySelectorAll("[data-whatsapp]").forEach((link) => {
      link.href = buildWhatsAppLink(["Hello BOLD, I have an enquiry."]);
      link.target = "_blank";
      link.rel = "noopener";
      link.addEventListener("click", (event) => {
        if (!whatsappReady()) {
          event.preventDefault();
          showToast("WhatsApp concierge is temporarily unavailable. Please try again shortly.");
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

  window.Bold = { config, storage, api, formatPrice, buildWhatsAppLink, buildOrderMessage, showToast, escapeHtml, categoryName, productCardHtml, openWhatsApp, observeReveals };

  document.addEventListener("DOMContentLoaded", () => {
    initHeaderScroll();
    initNavigation();
    initHeaderSearch();
    initBagDrawer();
    initQuickView();
    initRipples();
    initParallax();
    observeReveals();
    updateBagCount();
    initContactLinks();
    initImageFallbacks();
  });
})();
