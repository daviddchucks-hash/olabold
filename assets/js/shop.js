(function () {
  const grid = document.querySelector("[data-catalogue]");
  if (!grid) return;
  const { api, productCardHtml, categoryName, observeReveals } = window.Bold;
  const searchInput = document.querySelector("[data-search]");
  const sortSelect = document.querySelector("[data-sort]");
  const chipBar = document.querySelector("[data-chips]");
  const counter = document.querySelector("[data-count]");
  const params = new URLSearchParams(window.location.search);
  const requested = params.get("category");
  const initialQuery = params.get("q") || "";
  const validCategory = window.BOLD_CATEGORIES.some((category) => category.id === requested);
  const state = { products: [], category: validCategory ? requested : "all", query: initialQuery, sort: "featured" };
  if (initialQuery && searchInput) searchInput.value = initialQuery;

  function byPrice(direction) {
    return (first, second) => {
      const left = typeof first.price === "number" ? first.price : null;
      const right = typeof second.price === "number" ? second.price : null;
      if (left === null && right === null) return 0;
      if (left === null) return 1;
      if (right === null) return -1;
      return (left - right) * direction;
    };
  }

  const comparers = {
    featured: (first, second) => Number(second.featured) - Number(first.featured),
    "price-asc": byPrice(1),
    "price-desc": byPrice(-1),
    name: (first, second) => first.name.localeCompare(second.name)
  };

  function visibleProducts() {
    const query = state.query.trim().toLowerCase();
    return state.products
      .filter((product) => state.category === "all" || product.category === state.category)
      .filter((product) => !query || [product.name, product.description, categoryName(product.category)].join(" ").toLowerCase().includes(query))
      .sort(comparers[state.sort]);
  }

  function renderChips() {
    const options = [{ id: "all", name: "All Pieces" }].concat(window.BOLD_CATEGORIES);
    chipBar.innerHTML = options
      .map((option) => '<button class="chip" type="button" data-category="' + option.id + '" aria-pressed="' + (option.id === state.category) + '">' + option.name + '</button>')
      .join("");
  }

  function render() {
    const items = visibleProducts();
    counter.textContent = items.length + (items.length === 1 ? " piece" : " pieces");
    grid.innerHTML = items.length
      ? items.map((product) => productCardHtml(product)).join("")
      : '<div class="empty-state"><h2>No garments found</h2><p>Try another search term or category.</p><button class="button button--outline" type="button" data-reset>Clear filters</button></div>';
    observeReveals(grid);
  }

  chipBar.addEventListener("click", (event) => {
    const chip = event.target.closest("[data-category]");
    if (!chip) return;
    state.category = chip.dataset.category;
    renderChips();
    render();
  });

  grid.addEventListener("click", (event) => {
    if (!event.target.closest("[data-reset]")) return;
    state.category = "all";
    state.query = "";
    searchInput.value = "";
    renderChips();
    render();
  });

  searchInput.addEventListener("input", () => {
    state.query = searchInput.value;
    render();
  });

  sortSelect.addEventListener("change", () => {
    state.sort = sortSelect.value;
    render();
  });

  grid.innerHTML = '<p class="loading-state">Loading collection...</p>';
  api.listProducts().then((products) => {
    state.products = products;
    renderChips();
    render();
  });
})();
