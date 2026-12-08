(function () {
  const config = window.BOLD_CONFIG;
  const pages = [
    ["index.html", "Home"],
    ["shop.html", "Shop"],
    ["custom-orders.html", "Custom orders"],
    ["appointments.html", "Appointments"],
    ["about.html", "About"],
    ["locations.html", "Locations"],
    ["partnerships.html", "Partnerships"],
    ["contact.html", "Contact"]
  ];

  const strip = '<div class="swatch-strip" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span><span></span></div>';

  const header = strip +
    '<header class="site-header"><div class="wrap site-header__bar">' +
    '<a class="logo" href="index.html" aria-label="BOLD home"><span class="logo__mark">BOLD</span><span class="logo__slogan">' + config.slogan + '</span></a>' +
    '<button class="nav-toggle" type="button" data-nav-toggle aria-expanded="false" aria-controls="site-nav">Menu</button>' +
    '<nav class="nav" id="site-nav" data-nav aria-label="Main"><ul>' +
    pages.map((page) => '<li><a href="' + page[0] + '">' + page[1] + '</a></li>').join("") +
    '</ul></nav></div></header>';

  const social = Object.keys(config.social)
    .map((name) => '<li><a href="' + config.social[name] + '" target="_blank" rel="noopener noreferrer">' + name.charAt(0).toUpperCase() + name.slice(1) + '</a></li>')
    .join("");

  const footer = '<footer class="site-footer"><div class="wrap site-footer__grid">' +
    '<div><p class="logo__mark">BOLD</p><p>' + config.slogan + '</p><p>African menswear, tailoring and custom garments.</p></div>' +
    '<div><h2 class="footer-title">Explore</h2><ul class="footer-list">' +
    pages.map((page) => '<li><a href="' + page[0] + '">' + page[1] + '</a></li>').join("") +
    '</ul></div>' +
    '<div><h2 class="footer-title">Contact</h2><ul class="footer-list">' +
    '<li><a href="#" data-whatsapp>WhatsApp</a></li>' +
    '<li><a href="#" data-tel><span data-config="phone"></span></a></li>' +
    '<li><a href="#" data-mailto><span data-config="email"></span></a></li>' +
    social + '</ul></div></div>' +
    '<div class="wrap footer-base"><p>&copy; ' + new Date().getFullYear() + ' BOLD. Frontend prototype.</p><a href="admin.html">Admin demo</a></div></footer>';

  const mount = (selector, markup) => {
    const element = document.querySelector(selector);
    if (element) element.outerHTML = markup;
  };

  mount("[data-site-header]", header);
  mount("[data-site-footer]", footer);
})();
