(function () {
  "use strict";

  const root = document.documentElement;
  const isHome = (root.dataset.page || "home") === "home";
  const activeKey = root.dataset.nav || (isHome ? "inicio" : "galeria");
  const link = (hash) => (isHome ? hash : "index.html" + hash);
  const activeClass = (section) => (section === activeKey ? " is-active" : "");

  const langSwitch = (variant) =>
    '<div class="lang-switch lang-switch--' + variant + '" data-lang-switch role="group" aria-label="Idioma" data-i18n-aria="hero.lang">' +
    '<span class="lang-pill" aria-hidden="true"></span>' +
    '<button class="lang-opt is-active" type="button" data-lang="es" aria-pressed="true"><img src="images/es-mx.png" alt="" aria-hidden="true"><span>ES</span></button>' +
    '<button class="lang-opt" type="button" data-lang="en" aria-pressed="false"><img src="images/en-us.png" alt="" aria-hidden="true"><span>EN</span></button>' +
    "</div>";

  const headerMarkup = `
  <header class="site-header" id="header">
    <nav class="nav" aria-label="Navegación principal" data-i18n-aria="nav.label">
      <a class="brand" href="${link("#inicio")}" aria-label="Emblemas 3D — ir al inicio" data-i18n-aria="nav.brandHome">
        <span class="brand-logo-box">
          <img class="brand-logo" src="images/logo-blanco-01-768x448.png" alt="Emblemas 3D">
        </span>
        <span class="brand-island-mark" aria-hidden="true">
          <img src="images/isoLogoEmblems.png" alt="">
        </span>
      </a>

      ${langSwitch("bar")}

      <button class="nav-toggle" id="navToggle" aria-expanded="false" aria-controls="navMenu" aria-label="Abrir menú" data-i18n-aria="nav.open">
        <span></span><span></span><span></span>
      </button>

      <div class="nav-menu" id="navMenu">
        <ul class="nav-list">
          <li><a class="nav-link${activeClass("inicio")}" href="${link("#inicio")}" data-i18n="nav.home">Inicio</a></li>
          <li class="has-dropdown">
            <button class="nav-link dropdown-toggle" aria-expanded="false" aria-controls="productsDropdown">
              <span data-i18n="nav.products">Productos</span>
              <svg class="icon icon--chevron"><use href="#i-chevron"/></svg>
            </button>
            <div class="dropdown" id="productsDropdown" inert>
              <div class="dropdown-inner">
                <div class="dropdown-head">
                  <span data-i18n="nav.specialty">Nuestra especialidad</span>
                  <span class="dropdown-count" data-i18n="nav.categories">08 categorías</span>
                </div>
                <ul class="dropdown-grid">
                  <li><a class="dropdown-item" href="${link("#productos")}"><span class="dd-ic"><svg class="icon"><use href="#i-shield"/></svg></span><span><strong data-i18n="products.emblemas">Emblemas</strong><small data-i18n="nav.ddEmblems">Metálicos y a medida</small></span></a></li>
                  <li><a class="dropdown-item" href="${link("#productos")}"><span class="dd-ic"><svg class="icon"><use href="#i-key"/></svg></span><span><strong data-i18n="products.llaveros">Llaveros</strong><small data-i18n="nav.ddKeychains">Diseño y precisión</small></span></a></li>
                  <li><a class="dropdown-item" href="${link("#productos")}"><span class="dd-ic"><svg class="icon"><use href="#i-plate"/></svg></span><span><strong data-i18n="products.portaplacas">Porta placas</strong><small data-i18n="nav.ddFrames">Identidad en movimiento</small></span></a></li>
                  <li><a class="dropdown-item" href="${link("#productos")}"><span class="dd-ic"><svg class="icon"><use href="#i-layers"/></svg></span><span><strong data-i18n="products.overlays">Overlays</strong><small data-i18n="nav.ddOverlays">Policarbonato a la medida</small></span></a></li>
                  <li><a class="dropdown-item" href="${link("#productos")}"><span class="dd-ic"><svg class="icon"><use href="#i-spark"/></svg></span><span><strong data-i18n="products.mantas">Mantas de develación</strong><small data-i18n="nav.ddCovers">La presentación del auto</small></span></a></li>
                  <li><a class="dropdown-item" href="${link("#productos")}"><span class="dd-ic"><svg class="icon"><use href="#i-mat"/></svg></span><span><strong data-i18n="products.tapetes">Tapetes</strong><small data-i18n="nav.ddMats">Uso rudo y premium</small></span></a></li>
                  <li><a class="dropdown-item" href="${link("#productos")}"><span class="dd-ic"><svg class="icon"><use href="#i-sun"/></svg></span><span><strong data-i18n="products.parasoles">Parasoles</strong><small data-i18n="nav.ddSunshades">Protección con marca</small></span></a></li>
                  <li><a class="dropdown-item" href="${link("#productos")}"><span class="dd-ic"><svg class="icon"><use href="#i-sheet"/></svg></span><span><strong data-i18n="products.styrene">Placas de estireno</strong><small data-i18n="nav.ddStyrene">Acabado espejo</small></span></a></li>
                  <li class="dropdown-wide"><a class="dropdown-item" href="${link("#servicios")}"><span class="dd-ic"><svg class="icon"><use href="#i-cube"/></svg></span><span><strong data-i18n="nav.services">Servicios</strong><small data-i18n="nav.servicesHint">Inyección de plástico a la medida</small></span></a></li>
                </ul>
                <a class="dropdown-feature" href="${link("#configurador")}">
                  <span class="dd-feature-kicker" data-i18n="nav.featureKicker">A tu medida</span>
                  <span class="dd-feature-copy"><strong data-i18n="nav.featureTitle">Emblemas a tu gusto</strong><small data-i18n="nav.featureDesc">Tamaño, color, acabado y material</small></span>
                  <span class="dd-feature-arrow"><svg class="icon"><use href="#i-arrow"/></svg></span>
                </a>
              </div>
            </div>
          </li>
          <li><a class="nav-link${activeClass("galeria")}" href="galeria.html" data-i18n="nav.gallery">Galería</a></li>
          <li><a class="nav-link" href="${link("#clientes")}" data-i18n="nav.clients">Clientes</a></li>
          <li><a class="nav-link" href="${link("#nosotros")}" data-i18n="nav.about">Nosotros</a></li>
          <li><a class="nav-link" href="${link("#contacto")}" data-i18n="nav.contact">Contacto</a></li>
        </ul>
        <div class="nav-actions">
          ${langSwitch("menu")}
          <a class="btn btn-dark nav-cta" href="${link("#contacto")}">
            <span data-i18n="nav.quote">Cotizar</span>
            <span class="btn-ico"><svg class="icon"><use href="#i-arrow"/></svg></span>
          </a>
        </div>
      </div>
    </nav>
  </header>`;

  const footerMarkup = `
  <footer class="site-footer">
    <div class="shell footer-top">
      <div class="footer-brand">
        <a class="brand brand--footer" href="${link("#inicio")}" aria-label="Emblemas 3D — ir al inicio" data-i18n-aria="nav.brandHome">
          <span class="brand-logo-box brand-logo-box--footer">
            <img class="brand-logo" src="images/logo-blanco-01-768x448.png" alt="Emblemas 3D">
          </span>
        </a>
        <p data-i18n="footer.tagline">Diseñamos, fabricamos y distribuimos identidad corporativa que se puede tocar. Desde 2004.</p>
        <div class="footer-crest">
          <span class="footer-crest-media">
            <img src="images/escudo-sherman.webp" alt="Escudo de Sherman Corporation" data-alt-en="Sherman Corporation crest">
          </span>
          <span class="footer-crest-copy">
            <small data-i18n="footer.crestKicker">Grupo</small>
            <strong>Sherman Corporation</strong>
            <span data-i18n="footer.crestNote">Casa matriz de Emblemas 3D</span>
          </span>
        </div>
        <div class="socials socials--footer" aria-label="Redes sociales" data-i18n-aria="contact.socials">
          <a href="https://www.instagram.com/emblems3dusa/" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><svg class="icon"><use href="#i-instagram"/></svg></a>
          <a href="https://www.facebook.com/emblems3dusa" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><svg class="icon"><use href="#i-facebook"/></svg></a>
          <a href="https://www.linkedin.com/company/emblems-3d-usa/home/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><svg class="icon"><use href="#i-linkedin"/></svg></a>
          <a href="https://www.tiktok.com/@emblems3dusa" target="_blank" rel="noopener noreferrer" aria-label="TikTok"><svg class="icon"><use href="#i-tiktok"/></svg></a>
          <a href="https://x.com/Emblems3dUSA" target="_blank" rel="noopener noreferrer" aria-label="X"><svg class="icon"><use href="#i-x-social"/></svg></a>
          <a href="https://www.youtube.com/channel/UCX-_hkNfHqhoPmcSBiop6CQ" target="_blank" rel="noopener noreferrer" aria-label="YouTube"><svg class="icon"><use href="#i-youtube"/></svg></a>
        </div>
      </div>

      <div class="footer-col">
        <h4 data-i18n="footer.products">Productos</h4>
        <ul>
          <li><a href="${link("#productos")}" data-i18n="products.emblemas">Emblemas</a></li>
          <li><a href="${link("#productos")}" data-i18n="products.llaveros">Llaveros</a></li>
          <li><a href="${link("#productos")}" data-i18n="products.portaplacas">Porta placas</a></li>
          <li><a href="${link("#productos")}" data-i18n="products.tapetes">Tapetes</a></li>
          <li><a href="${link("#productos")}" data-i18n="products.parasoles">Parasoles</a></li>
          <li><a href="${link("#productos")}" data-i18n="products.styrene">Placas de estireno</a></li>
        </ul>
      </div>

      <div class="footer-col">
        <h4 data-i18n="footer.company">Empresa</h4>
        <ul>
          <li><a href="${link("#nosotros")}" data-i18n="nav.about">Nosotros</a></li>
          <li><a href="${link("#servicios")}" data-i18n="nav.services">Servicios</a></li>
          <li><a href="galeria.html" data-i18n="nav.gallery">Galería</a></li>
          <li><a href="${link("#clientes")}" data-i18n="nav.clients">Clientes</a></li>
          <li><a href="${link("#configurador")}" data-i18n="footer.design">Diseña tu emblema</a></li>
          <li><a href="${link("#contacto")}" data-i18n="nav.contact">Contacto</a></li>
        </ul>
      </div>

      <div class="footer-col">
        <h4 data-i18n="footer.contactHeading">Contacto</h4>
        <ul>
          <li><a href="mailto:ventas@emblemas3d.com">ventas@emblemas3d.com</a></li>
          <li><a href="mailto:asistente.director@emblemas3d.com">asistente.director@emblemas3d.com</a></li>
          <li><span class="footer-address">5460 Babcock Rd, Suite 120-145<br>San Antonio, TX 78240</span></li>
          <li class="footer-flags">
            <img src="images/es-mx.png" alt="Bandera de México" data-alt-en="Mexico flag">
            <img src="images/en-us.png" alt="Bandera de Estados Unidos" data-alt-en="United States flag">
            <span data-i18n="logos.presence">México · USA</span>
          </li>
        </ul>
      </div>
    </div>

    <div class="footer-wordmark" id="footerWordmark" aria-hidden="true"><span class="fw-letter" style="--i:0">e</span><span class="fw-letter" style="--i:1">m</span><span class="fw-letter" style="--i:2">b</span><span class="fw-letter" style="--i:3">l</span><span class="fw-letter" style="--i:4">e</span><span class="fw-letter" style="--i:5">m</span><span class="fw-letter" style="--i:6">a</span><span class="fw-letter" style="--i:7">s</span><span class="fw-letter fw-letter--three" style="--i:8">3</span><span class="fw-letter fw-letter--accent" style="--i:9">d</span></div>

    <div class="shell footer-bottom">
      <span>© <span id="year">2026</span> <span data-i18n="footer.rights">Emblemas 3D. Todos los derechos reservados.</span></span>
      <span class="footer-legal">
        <a class="footer-intranet" href="https://www.intranetemblems3d.dtw.com.mx/" target="_blank" rel="noopener noreferrer">
          <svg class="icon"><use href="#i-lock"/></svg>
          <span data-i18n="footer.intranet">Intranet</span>
        </a>
        <a href="#" data-demo-toast="Aviso de privacidad — en preparación" data-demo-toast-en="Privacy notice — coming soon" data-i18n="footer.privacy">Aviso de privacidad</a>
        <a href="#" data-demo-toast="Términos y condiciones — en preparación" data-demo-toast-en="Terms and conditions — coming soon" data-i18n="footer.terms">Términos</a>
      </span>
      <a class="to-top" href="${isHome ? "#inicio" : "#top"}"><span data-i18n="footer.toTop">Volver arriba</span> <svg class="icon"><use href="#i-arrow-up"/></svg></a>
    </div>
  </footer>`;

  const SPRITE = `<svg width="0" height="0" class="sprite" aria-hidden="true" focusable="false">
    <symbol id="i-arrow" viewBox="0 0 24 24"><path d="M7 17 17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
    <symbol id="i-arrow-left" viewBox="0 0 24 24"><path d="M19 12H5m6-6-6 6 6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
    <symbol id="i-arrow-right" viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
    <symbol id="i-arrow-up" viewBox="0 0 24 24"><path d="M12 19V5m-6 6 6-6 6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
    <symbol id="i-chevron" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></symbol>
    <symbol id="i-check" viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></symbol>
    <symbol id="i-close" viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></symbol>
    <symbol id="i-plus" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></symbol>
    <symbol id="i-play" viewBox="0 0 24 24"><path d="M8.4 5.4v13.2L19 12 8.4 5.4Z" fill="currentColor"/></symbol>
    <symbol id="i-zoom-in" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M11 8.2v5.6M8.2 11h5.6M16 16l4.2 4.2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></symbol>
    <symbol id="i-zoom-out" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.6" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M8.2 11h5.6M16 16l4.2 4.2" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></symbol>
    <symbol id="i-spark" viewBox="0 0 24 24"><path d="M12 2.6c.8 5 2.6 6.8 7.6 7.6-5 .8-6.8 2.6-7.6 7.6-.8-5-2.6-6.8-7.6-7.6 5-.8 6.8-2.6 7.6-7.6Z" fill="currentColor"/></symbol>
    <symbol id="i-star" viewBox="0 0 24 24"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z" fill="currentColor"/></symbol>
    <symbol id="i-shield" viewBox="0 0 24 24"><path d="M12 3.2 20 6.3v5.2c0 4.6-3.2 7.9-8 9.5-4.8-1.6-8-4.9-8-9.5V6.3l8-3.1Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9.2 8.6h5.9v1.9h-3.6v1.3h2.8v1.8h-2.8v1.4h3.7v1.9H9.2V8.6Z" fill="currentColor"/></symbol>
    <symbol id="i-key" viewBox="0 0 24 24"><circle cx="12" cy="6.4" r="3.1" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="7.6" y="11.6" width="8.8" height="8.2" rx="2.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10.4 15.3h3.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
    <symbol id="i-plate" viewBox="0 0 24 24"><rect x="3.2" y="6.4" width="17.6" height="11.2" rx="2.6" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="7" y="9.8" width="10" height="4.4" rx="1.1" fill="none" stroke="currentColor" stroke-width="1.6"/></symbol>
    <symbol id="i-mat" viewBox="0 0 24 24"><path d="M7.4 3.8h9.2c1.6 0 2.8 1.2 2.8 2.8v9.6c0 2-1.5 3.4-3.5 3.4H8.1c-2 0-3.5-1.4-3.5-3.4V6.6c0-1.6 1.2-2.8 2.8-2.8Z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9 8h6M9 11.5h6M9 15h6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></symbol>
    <symbol id="i-sun" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 2.8v2.1M12 19.1v2.1M2.8 12h2.1M19.1 12h2.1M5.5 5.5l1.5 1.5M17 17l1.5 1.5M18.5 5.5 17 7M7 17l-1.5 1.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
    <symbol id="i-sheet" viewBox="0 0 24 24"><rect x="5" y="3.4" width="14" height="17.2" rx="2.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M9 8h6M9 12h6M9 16h4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
    <symbol id="i-cube" viewBox="0 0 24 24"><path d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M4 7.5 12 12l8-4.5M12 12v9" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></symbol>
    <symbol id="i-layers" viewBox="0 0 24 24"><path d="m12 3.4 9 4.8-9 4.8-9-4.8 9-4.8Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="m4.4 12.3 7.6 4.1 7.6-4.1M4.4 16.2 12 20.3l7.6-4.1" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></symbol>
    <symbol id="i-mail" viewBox="0 0 24 24"><rect x="3" y="5.5" width="18" height="13" rx="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="m4.5 8 6.4 4.6c.7.5 1.5.5 2.2 0L19.5 8" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
    <symbol id="i-phone" viewBox="0 0 24 24"><path d="M7.2 3.9h2.5l1.4 3.8-1.8 1.5a11.4 11.4 0 0 0 5.5 5.5l1.5-1.8 3.8 1.4v2.5c0 1-.8 1.8-1.8 1.9C10.9 19.2 4.8 13.1 5.3 5.7c.1-1 .9-1.8 1.9-1.8Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></symbol>
    <symbol id="i-user" viewBox="0 0 24 24"><circle cx="12" cy="8.4" r="3.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M4.9 19.9c.8-3.5 3.6-5.5 7.1-5.5s6.3 2 7.1 5.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
    <symbol id="i-pin" viewBox="0 0 24 24"><path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="12" cy="9.8" r="2.6" fill="none" stroke="currentColor" stroke-width="1.6"/></symbol>
    <symbol id="i-globe" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M3.6 12h16.8M12 3.4c2.3 2.4 3.5 5.4 3.5 8.6S14.3 18.2 12 20.6c-2.3-2.4-3.5-5.4-3.5-8.6S9.7 5.8 12 3.4Z" fill="none" stroke="currentColor" stroke-width="1.5"/></symbol>
    <symbol id="i-download" viewBox="0 0 24 24"><path d="M12 4v10m-4-4 4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 17.5v1a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-1" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></symbol>
    <symbol id="i-chat" viewBox="0 0 24 24"><path d="M20.5 11.5a8.3 8.3 0 0 1-8.5 8.1 9 9 0 0 1-3.3-.7L4 20l1.3-4a7.8 7.8 0 0 1-1.8-5c0-4.5 3.9-8.1 8.5-8.1s8.5 3.9 8.5 8.6Z" fill="currentColor"/><circle cx="8.5" cy="11.6" r="1.2" fill="#fff"/><circle cx="12" cy="11.6" r="1.2" fill="#fff"/><circle cx="15.5" cy="11.6" r="1.2" fill="#fff"/></symbol>
    <symbol id="i-send" viewBox="0 0 24 24"><path d="m4 11.7 15.6-7.3c.6-.3 1.2.3.9.9L13.4 21c-.3.6-1.2.6-1.5-.1l-2-5.6a1 1 0 0 0-.6-.6l-5.4-2c-.7-.3-.7-1.1.1-1Z" fill="currentColor"/><path d="m10 14.5 4.6-4.6" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/></symbol>
    <symbol id="i-whatsapp" viewBox="0 0 24 24"><path d="M12 3.3a8.7 8.7 0 0 0-7.4 13.2l-1.3 4.2 4.3-1.2A8.7 8.7 0 1 0 12 3.3Z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><path d="M9.1 8.1c.2-.5.5-.5.8-.5h.5c.2 0 .4 0 .6.5l.6 1.5c.1.3 0 .5-.2.7l-.5.5c-.1.2-.2.3 0 .6.4.7 1.3 1.6 2 2 .3.2.4.1.6-.1l.4-.5c.2-.2.4-.3.7-.2l1.4.7c.4.2.5.3.5.5 0 .6-.4 1.4-1 1.7-.5.3-1.2.3-2 0-1.6-.6-3.4-2.3-4.1-3.9-.3-.8-.3-1.4 0-2Z" fill="currentColor"/></symbol>
    <symbol id="i-lock" viewBox="0 0 24 24"><rect x="4.8" y="10" width="14.4" height="10" rx="2.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8.4 10V7.8a3.6 3.6 0 0 1 7.2 0V10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></symbol>
    <symbol id="i-instagram" viewBox="0 0 24 24"><rect x="3.6" y="3.6" width="16.8" height="16.8" rx="5" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="17.1" cy="6.9" r="1.1" fill="currentColor"/></symbol>
    <symbol id="i-facebook" viewBox="0 0 24 24"><path d="M14.4 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.6-1.5h1.5V4.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H8.7v3h2.6V21h3.1Z" fill="currentColor"/></symbol>
    <symbol id="i-tiktok" viewBox="0 0 24 24"><path d="M14.2 3.5v10.2a3.6 3.6 0 1 1-3.1-3.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M14.2 3.5c.5 2.6 2 4.2 4.6 4.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></symbol>
    <symbol id="i-linkedin" viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="3.4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 10.4v5.7M8 7.6v.1M11.8 16.1v-3.3c0-1.1.9-2 2-2s2 .9 2 2v3.3" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></symbol>
    <symbol id="i-youtube" viewBox="0 0 24 24"><rect x="2.6" y="5.8" width="18.8" height="12.4" rx="3.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="m10.4 9.3 5 2.7-5 2.7V9.3Z" fill="currentColor"/></symbol>
    <symbol id="i-panel" viewBox="0 0 24 24"><rect x="3.2" y="5" width="17.6" height="14" rx="2.6" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M7 9.2h6M7 12.4h10M7 15.6h4" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><circle cx="17.2" cy="15.6" r="1.8" fill="none" stroke="currentColor" stroke-width="1.5"/></symbol>
    <symbol id="i-gift" viewBox="0 0 24 24"><rect x="3.6" y="9.4" width="16.8" height="4" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M5.4 13.4v6.2c0 .7.5 1.2 1.2 1.2h10.8c.7 0 1.2-.5 1.2-1.2v-6.2M12 9.4v11.4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 9.4C10.8 6 9.4 5 7.6 5.4 6.4 5.6 6 6.6 6.2 7.4c.2 1 1.4 1.8 2.9 2H12Zm0 0c1.2-3.4 2.6-4.4 4.4-4 1.2.2 1.6 1.2 1.4 2-.2 1-1.4 1.8-2.9 2H12Z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></symbol>
    <symbol id="i-x" viewBox="0 0 24 24"><path d="M4.5 4.5 19.5 19.5M19.5 4.5 4.5 19.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></symbol>
    <symbol id="i-x-social" viewBox="0 0 24 24"><path d="M17.53 3h2.97l-6.49 7.42L21.5 21h-5.98l-4.68-6.12L5.5 21H2.53l6.94-7.93L2 3h6.13l4.23 5.59L17.53 3Zm-1.05 16.2h1.65L7.6 4.7H5.84L16.48 19.2Z" fill="currentColor"/></symbol>
  </svg>`;

  const headerHost = document.querySelector("[data-site-header]");
  const footerHost = document.querySelector("[data-site-footer]");

  if (headerHost) headerHost.innerHTML = headerMarkup;
  if (footerHost) footerHost.innerHTML = footerMarkup;

  if (!document.querySelector(".sprite")) {
    const holder = document.createElement("div");
    holder.innerHTML = SPRITE;
    const sprite = holder.firstElementChild;
    if (sprite) document.body.insertBefore(sprite, document.body.firstChild);
  }
})();
