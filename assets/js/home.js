(function () {
  const target = document.querySelector("[data-featured]");
  if (!target) return;
  window.Bold.api.listProducts().then((products) => {
    const featured = products.filter((product) => product.featured).slice(0, 4);
    target.innerHTML = featured.length
      ? featured.map((product) => window.Bold.productCardHtml(product)).join("")
      : '<div class="empty-state"><p>No featured products yet. Mark products as featured in the admin demo or in products.js.</p></div>';
    window.Bold.observeReveals(target);
  });
})();
