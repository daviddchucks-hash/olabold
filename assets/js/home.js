(function () {
  const target = document.querySelector("[data-featured]");
  if (!target) return;
  window.Bold.api.listProducts().then((products) => {
    const featured = products.filter((product) => product.featured).slice(0, 4);
    target.innerHTML = featured.length
      ? featured.map((product) => window.Bold.productCardHtml(product)).join("")
      : '<div class="empty-state"><p>Featured pieces will appear here soon. Explore our full collection in the shop.</p></div>';
    window.Bold.observeReveals(target);
  });
})();
