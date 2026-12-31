(function () {
  const config = window.BOLD_CONFIG;
  const shopLinks = [
    ["shop.html", "All Collections"],
    ["shop.html?category=embroidered-natives", "Embroidered Natives (Kaftans)"]
  ];
  const atelierLinks = [
    ["custom-orders.html", "Custom Orders"],
    ["appointments.html", "Appointments"],
    ["locations.html", "Atelier Locations"]
  ];
  const footerExplore = [
    ["index.html", "Home"],
    ["shop.html", "Shop"],
    ["custom-orders.html", "Custom Orders"],
    ["appointments.html", "Appointments"],
    ["about.html", "About"],
    ["locations.html", "Locations"],
    ["partnerships.html", "Partnerships"],
    ["contact.html", "Contact"]
  ];

  const chevronSvg = '<svg class="nav__chevron" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const searchSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5" stroke-linecap="round"/></svg>';
  const bagSvg = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 8h12l-1 12H7L6 8z" stroke-linejoin="round"/><path d="M9 8V6a3 3 0 0 1 6 0v2" stroke-linecap="round"/></svg>';

  const renderDropdown = (label, href, items, id) =>
    '<li class="nav__item" data-dropdown>' +
      '<button class="nav__dropdown-trigger" type="button" aria-expanded="false" aria-controls="' + id + '">' +
        '<span>' + label + '</span>' + chevronSvg +
      '</button>' +
      '<ul class="nav__submenu" id="' + id + '">' +
        items.map((item) => '<li><a href="' + item[0] + '">' + item[1] + '</a></li>').join("") +
      '</ul>' +
    '</li>';

  const header =
    '<header class="site-header" data-site-nav-header>' +
      '<div class="wrap site-header__bar">' +
        '<a class="logo" href="index.html" aria-label="BOLD home"><span class="logo__mark">BOLD</span></a>' +
        '<nav class="nav" id="site-nav" data-nav aria-label="Main">' +
          '<ul class="nav__list">' +
            renderDropdown("Shop", "shop.html", shopLinks, "menu-shop") +
            renderDropdown("Atelier", "custom-orders.html", atelierLinks, "menu-atelier") +
            '<li class="nav__item"><a class="nav__link" href="about.html">About</a></li>' +
            '<li class="nav__item"><a class="nav__link" href="partnerships.html">Partnerships</a></li>' +
            '<li class="nav__item"><a class="nav__link" href="contact.html">Contact</a></li>' +
          '</ul>' +
          '<div class="nav__mobile-foot">' +
            '<p>' + config.slogan + ' Unisex African fashion &amp; bespoke tailoring.</p>' +
            '<div class="actions"><a class="button button--gold" href="appointments.html">Book Fitting</a><a class="button button--ghost" href="#" data-whatsapp>WhatsApp</a></div>' +
          '</div>' +
        '</nav>' +
        '<div class="header-actions">' +
          '<button class="icon-btn" type="button" data-search-toggle aria-expanded="false" aria-controls="site-search" aria-label="Search collection">' + searchSvg + '</button>' +
          '<button class="icon-btn" type="button" data-bag-toggle aria-expanded="false" aria-controls="bag-drawer" aria-label="Saved enquiries">' + bagSvg + '<span class="icon-btn__count" data-bag-count hidden>0</span></button>' +
          '<a class="button button--gold button--small header-cta" href="appointments.html">Book Fitting</a>' +
          '<button class="nav-toggle" type="button" data-nav-toggle aria-expanded="false" aria-controls="site-nav" aria-label="Toggle menu"><span class="nav-toggle__lines" aria-hidden="true"><i></i><i></i></span><span class="nav-toggle__label">Menu</span></button>' +
        '</div>' +
      '</div>' +
    '</header>' +
    '<div class="search-bar" id="site-search" data-search-bar aria-hidden="true">' +
      '<div class="wrap">' +
        '<form class="search-bar__form" data-header-search-form>' +
          '<label class="visually-hidden" for="header-search-input">Search BOLD collection</label>' +
          '<input class="search-bar__input" id="header-search-input" type="search" name="q" placeholder="Search embroidered natives, kaftans..." autocomplete="off">' +
          '<button class="button button--gold button--small" type="submit">Search</button>' +
          '<button class="button button--ghost button--small" type="button" data-search-close>Close</button>' +
        '</form>' +
      '</div>' +
    '</div>';

  const social = Object.keys(config.social)
    .map((name) => '<li><a href="' + config.social[name] + '" target="_blank" rel="noopener noreferrer">' + name.charAt(0).toUpperCase() + name.slice(1) + '</a></li>')
    .join("");

  const footer =
    '<footer class="site-footer">' +
      '<div class="wrap site-footer__grid">' +
        '<div><span class="logo__mark">BOLD</span><p>' + config.slogan + '</p><p>Unisex African fashion house starting with embroidered natives (kaftans) and custom-made garments crafted for distinction.</p></div>' +
        '<div><h2 class="footer-title">Explore</h2><ul class="footer-list">' +
          footerExplore.map((page) => '<li><a href="' + page[0] + '">' + page[1] + '</a></li>').join("") +
        '</ul></div>' +
        '<div><h2 class="footer-title">Concierge</h2><ul class="footer-list">' +
          '<li><a href="#" data-whatsapp>WhatsApp Atelier</a></li>' +
          '<li><a href="#" data-tel><span data-config="phone"></span></a></li>' +
          '<li><a href="#" data-mailto><span data-config="email"></span></a></li>' +
          social +
        '</ul></div>' +
      '</div>' +
      '<div class="wrap footer-base">' +
        '<p>&copy; ' + new Date().getFullYear() + ' BOLD. Wear Your Colour.</p>' +
        '<p class="footer-credit">Proudly made and developed by <a href="https://drexxora.name.ng" target="_blank" rel="noopener noreferrer">Drexora</a></p>' +
      '</div>' +
    '</footer>' +
    '<div class="modal-backdrop" data-quick-view aria-hidden="true">' +
      '<div class="modal-panel" role="dialog" aria-modal="true" aria-labelledby="quick-view-title">' +
        '<button class="modal-close" type="button" data-quick-view-close aria-label="Close quick view">&times;</button>' +
        '<div class="modal-media"><img data-qv-image src="" alt=""></div>' +
        '<div class="modal-body" data-qv-body></div>' +
      '</div>' +
    '</div>' +
    '<div class="drawer-backdrop" id="bag-drawer" data-bag-drawer aria-hidden="true">' +
      '<div class="drawer-panel" role="dialog" aria-modal="true" aria-labelledby="bag-drawer-title">' +
        '<div class="drawer-head"><h2 id="bag-drawer-title">Saved Enquiries</h2><button class="modal-close" style="position:static" type="button" data-bag-close aria-label="Close saved enquiries">&times;</button></div>' +
        '<div class="drawer-body" data-bag-list></div>' +
        '<div class="drawer-foot"><a class="button button--gold" href="shop.html">Explore Collection</a><a class="button button--outline" href="custom-orders.html">Start Custom Order</a></div>' +
      '</div>' +
    '</div>';

  const mount = (selector, markup) => {
    const element = document.querySelector(selector);
    if (element) element.outerHTML = markup;
  };

  mount("[data-site-header]", header);
  mount("[data-site-footer]", footer);
})();
