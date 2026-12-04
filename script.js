(() => {
  "use strict";

  const body = document.body;
  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const prefersReduced = motionQuery.matches;
  const desktopQuery = window.matchMedia("(min-width: 1061px)");
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Diccionario de textos (ES / EN) ---------- */
  const I18N = {
    es: {
      "hero.eyebrow": "Diseño y manufactura 3D · Desde 2004",
      "hero.title": 'Emblemas <span class="grad">3D</span>',
      "hero.subtitle": "Ingeniería en emblemas automotrices y corporativos.",
      "hero.ctaPrimary": "Cotiza tu proyecto",
      "hero.ctaGallery": "Ver galería completa",
      "hero.titleRight": "Originales y Personalizados",
      "hero.subtitleRight": "Acabados de alta precisión",
      "hero.catsLabel": "Explora por categoría",
      "hero.catsHint": "Desliza para ver todas",
      "hero.prev": "Producto anterior",
      "hero.next": "Producto siguiente",
      "hero.lang": "Idioma",
      "hero.view": "Ver",
      "hero.pieces": "piezas",
      "hero.piece": "pieza",
      "gallery.eyebrow": "Galería",
      "gallery.title": 'Trabajos que hablan <em class="serif">por sí solos.</em>',
      "gallery.subtitle": "Una muestra de piezas creadas para marcas de distintos sectores. Filtra por categoría y toca cualquier imagen para verla en grande.",
      "gallery.filters": "Filtrar galería por categoría",
      "gallery.brandsFilter": "Filtrar galería por marca",
      "gallery.foot": "Más de 500 proyectos entregados en México y Estados Unidos.",
      "gallery.lightbox": "Vista ampliada de la galería",
      "gallery.close": "Cerrar vista ampliada",
      "gallery.prev": "Imagen anterior",
      "gallery.next": "Imagen siguiente",
      "gallery.video": "Video",
      "gallery.videoSoon": "Video próximamente",
      "gallery.videoAria": "Ver video",
      "gallery.all": "Todas",
      "gallery.allBrands": "Todas las marcas",
      "gallery.mediaPhotos": "Fotos",
      "gallery.mediaVideos": "Videos",
      "gallery.mediaFilter": "Filtrar por tipo de archivo",
      "gallery.brandBtn": "Marca",
      "gallery.noVideos": "Aún no hay videos en la galería.",
      "gallery.more": "Ver más imágenes",
      "gallery.empty": "Aún no hay imágenes en esta selección.",
      "gallery.zoomGroup": "Zoom de la imagen",
      "gallery.zoomIn": "Acercar imagen",
      "gallery.zoomOut": "Alejar imagen",
      "gallery.zoomReset": "Restablecer zoom",
      "nav.label": "Navegación principal",
      "nav.brandHome": "Emblemas 3D — ir al inicio",
      "nav.home": "Inicio",
      "nav.products": "Productos",
      "nav.gallery": "Galería",
      "nav.services": "Servicios",
      "nav.servicesHint": "Inyección de plástico a la medida",
      "nav.ddOverlays": "Policarbonato a la medida",
      "nav.ddCovers": "La presentación del auto",
      "nav.clients": "Clientes",
      "nav.about": "Nosotros",
      "nav.contact": "Contacto",
      "nav.quote": "Cotizar",
      "nav.open": "Abrir menú",
      "nav.close": "Cerrar menú",
      "nav.specialty": "Nuestra especialidad",
      "nav.categories": "08 categorías",
      "nav.ddEmblems": "Metálicos y a medida",
      "nav.ddKeychains": "Originales y propios",
      "nav.ddFrames": "Metálicos y de ABS",
      "nav.ddMats": "Genéricos y a la medida",
      "nav.ddSunshades": "Protección con marca",
      "nav.ddStyrene": "Acabado espejo",
      "nav.featureKicker": "A tu medida",
      "nav.featureTitle": "Emblemas a tu gusto",
      "nav.featureDesc": "Tamaño, color, acabado y material",
      "logos.title": "Marcas que ya llevan nuestro sello",
      "logos.presence": "México · USA",
      "logos.aria": "Marcas que confían en Emblemas 3D",
      "products.eyebrow": "01 — Catálogo",
      "products.title": 'Todo lo que tu marca <em class="serif">puede tocar.</em>',
      "products.desc": "Piezas diseñadas para verse bien, sentirse premium y acompañar a tu marca en cada detalle.",
      "products.emblemas": "Emblemas",
      "products.emblemasDesc": "Presencia metálica que se nota a simple vista.",
      "products.llaveros": "Llaveros",
      "products.llaverosDesc": "El detalle que tus clientes llevan a todas partes: originales de agencia o diseños propios.",
      "products.tapetes": "Tapetes",
      "products.tapetesDesc": "Bienvenida con identidad, kilómetro a kilómetro. Genéricos u originales a la medida de cada unidad.",
      "products.portaplacas": "Porta placas",
      "products.portaplacasDesc": "Tu marca, enmarcada en cada trayecto.",
      "products.portaplacasMetal": "Metálicos",
      "products.portaplacasAbs": "ABS",
      "products.parasoles": "Parasoles",
      "products.parasolesDesc": "Protección para el auto, presencia para tu marca.",
      "products.overlays": "Overlays",
      "products.overlaysDesc": "Paneles de control impresos a la medida, resistentes a químicos y uso rudo.",
      "products.mantas": "Mantas de develación",
      "products.mantasDesc": "La presentación del auto nuevo: tela stretch impresa con tu marca.",
      "products.inyeccionKicker": "Servicio de manufactura",
      "products.inyeccion": "Inyección de plástico",
      "products.inyeccionDesc": "Piezas en ABS y PP a la medida.",
      "products.inyeccionCta": "Cotizar inyección",
      "products.styrene": "Placas de estireno",
      "products.link": "Ver galería",
      "products.featureKicker": "Diseño a medida",
      "products.featureTitle": "Diseñamos lo que aún no existe.",
      "products.featureDesc": "Cuéntanos tu idea y la convertimos en una pieza única.",
      "products.featureCta": "Cotizar mi emblema",
      "products.also": "También fabricamos",
      "products.also1": "Placas de estireno",
      "products.also2": "Portadocumentos",
      "products.also3": "Perfumeros colgantes",
      "products.also4": "Impresión 3D",
      "products.also5": "Diseño gráfico",
      "products.also6": "Empaques personalizados",
      "products.also7": "Kits de bienvenida",
      "services.eyebrow": "03 — Manufactura",
      "services.title": 'Inyección de plástico y <em class="serif">maquila.</em>',
      "services.desc": "Molde propio, máquinas de inyección y control de calidad en cada lote. Producimos piezas en ABS y PP, portaplacas y componentes, y también hacemos maquila para tu proyecto o tu marca.",
      "services.point1": "Molde propio",
      "services.point2": "ABS y PP",
      "services.point3": "Maquila por volumen",
      "services.point4": "Control de calidad",
      "services.caption": "Maquila de piezas plásticas, portaplacas y componentes inyectados con molde propio.",
      "services.cta": "Cotiza tu proyecto",
      "config.eyebrow": "02 — A tu medida",
      "config.title": 'Cualquier emblema, <em class="serif">a tu gusto.</em>',
      "config.desc": "Fabricamos emblemas a la medida de tu marca: tú eliges tamaño, color, acabado y material. Te compartimos el boceto antes de producir y entregamos la pieza terminada.",
      "config.live": "Vista previa en vivo",
      "config.code": "E3D · SERIE 2026",
      "config.rating": "<strong>4.9</strong> · 128 proyectos entregados",
      "config.name": 'Emblema personalizado <span>Serie automotriz · Edición premium</span>',
      "config.summary": "Fabricado en metal con grabado de alta precisión. Adaptamos tu logotipo, colores y dimensiones para que cada pieza se sienta hecha para ti.",
      "config.finish": "Acabado",
      "config.finishAria": "Elige el acabado",
      "config.finishSilver": "Plata",
      "config.finishBlack": "Negro",
      "config.finishCopper": "Cobre",
      "config.finishBlue": "Azul",
      "config.size": "Tamaño",
      "config.sizeAria": "Elige el tamaño",
      "config.quoteTitle": "Cotización a tu medida",
      "config.quoteSub": "Sin costo y sin compromiso",
      "config.cta": "Solicitar cotización",
      "config.note": "Cada pieza se fabrica a la medida. Te compartimos una propuesta visual antes de producir.",
      "made.size": "Tamaño",
      "made.color": "Color",
      "made.finish": "Acabado",
      "made.material": "Material",
      "made.sizeValue": "Desde 20 mm hasta 1.5 m",
      "made.colorValue": "Pantone o muestra física",
      "made.finishValue": "Cromo, mate, cobre o espejo",
      "made.materialValue": "Metal, ABS, acrílico, Encapsulado y más...",
      "made.boceto": "Boceto",
      "made.final": "Resultado final",
      "made.acuraName": "Emblema Acura",
      "made.acuraNote": "Automotriz · relieve cromado",
      "made.acuraColor": "Azul profundo",
      "made.acuraFinish": "Cromo pulido",
      "made.acuraMaterial": "ABS inyectado",
      "made.av360Name": "Emblema 360",
      "made.av360Note": "Automotriz · óvalo cromado",
      "made.av360Color": "Negro brillante",
      "made.av360Finish": "Serigrafía blanca",
      "made.av360Material": "ABS inyectado",
      "made.note": "Cada proyecto se aprueba con un boceto técnico: medidas, colores, acabado y material antes de producir.",
      "clients.eyebrow": "04 — Clientes",
      "clients.title": 'Marcas que ya llevan <em class="serif">nuestro sello.</em>',
      "clients.desc": "Desde agencias automotrices hasta marcas de consumo, diseñamos identidad que se puede tocar.",
      "clients.moreAria": "Ver más marcas atendidas",
      "clients.moreLabel": "<strong>+200</strong><small>marcas más</small>",
      "clients.metricPlace": "Plantas de producción",
      "clients.metricDesign": "Diseño y desarrollo propio",
      "clients.metricDesignSub": "De la idea a la pieza final",
      "clients.metricQuality": "Calidad garantizada",
      "clients.metricQualitySub": "Control en cada proceso",
      "about.eyebrow": "05 — Nosotros",
      "about.title": 'Más que piezas, <em class="serif">presencia.</em>',
      "about.lead": "Somos una empresa dedicada al diseño, fabricación, investigación y distribución de emblemas, llaveros, porta placas, tapetes de uso rudo, placas de estireno, portadocumentos, overlays de policarbonato, mantas de develación y kits de bienvenida.",
      "about.body": "Fundada en 2004 con socios comerciales nacionales e internacionales, contamos con plantas de producción en México, Estados Unidos y Corea. Nuestra misión es que tu imagen corporativa se vea tan bien como lo que tu empresa hace.",
      "about.li1": "Diseño y desarrollo 3D propio",
      "about.li2": "Manufactura y control de calidad",
      "about.li3": "Cobertura en México y Estados Unidos",
      "about.cta": "Hablemos de tu proyecto",
      "about.badge": "Desde 2004",
      "about.tagRole": "Dirección General",
      "about.stat": "Años creando<br>identidad",
      "about.pillar1Title": "Misión",
      "about.pillar1": "Convertirnos en tu aliado estratégico para el posicionamiento de tu imagen, con trabajo de alta calidad que diferencie a tu empresa.",
      "about.pillar2Title": "Visión",
      "about.pillar2": "Ser la marca #1 de América Latina en innovación y manufactura de emblemas, llaveros y porta placas para 2030.",
      "about.pillar3Title": "Propuesta de valor",
      "about.pillar3": "Una empresa familiar con manufactura propia, atención cercana y soluciones a la medida que cumplen tiempo, precio y calidad.",
      "process.title": 'De la idea al emblema en <em class="serif">cuatro pasos.</em>',
      "process.note": "Un proceso claro, sin sorpresas.",
      "process.step1Label": "Paso 01",
      "process.step1Title": "Comparte tu idea",
      "process.step1Desc": "Envíanos tu logotipo y cuéntanos qué tienes en mente.",
      "process.step2Label": "Paso 02",
      "process.step2Title": "Diseñamos en 3D",
      "process.step2Desc": "Creamos una propuesta visual para tu aprobación.",
      "process.step3Label": "Paso 03",
      "process.step3Title": "Producimos",
      "process.step3Desc": "Fabricamos con materiales y acabados de alta calidad.",
      "process.step4Label": "Paso 04",
      "process.step4Title": "Entregamos",
      "process.step4Desc": "Recibe tus piezas listas para instalar, en toda latinoamérica o USA.",
      "cta.eyebrow": "Hagamos algo memorable",
      "cta.title": '¿Listo para darle <em class="serif">relieve</em> <span class="nowrap">a tu marca?</span>',
      "cta.desc": "Cuéntanos tu idea y recibe una propuesta visual sin compromiso. Respondemos en menos de 24 horas.",
      "cta.primary": "Empezar mi proyecto",
      "cta.secondary": "Ver galería",
      "contact.eyebrow": "06 — Contacto",
      "contact.title": 'Hablemos de tu <em class="serif">próximo emblema.</em>',
      "contact.lead": "Estamos a un mensaje de distancia. Escríbenos y recibe asesoría personalizada para tu proyecto.",
      "contact.sales": "Ventas",
      "contact.director": "Dirección comercial",
      "contact.office": "Oficina",
      "contact.presence": "Presencia",
      "contact.mexico": "México",
      "contact.usa": "Estados Unidos",
      "contact.socials": "Redes sociales",
      "advisors.kicker": "Asesores de venta",
      "advisors.title": "Habla directo con tu asesor.",
      "advisors.desc": "Contáctanos por WhatsApp, teléfono o correo. Te respondemos en menos de 24 horas.",
      "advisors.whatsapp": "WhatsApp",
      "advisors.officeKicker": "Oficinas",
      "advisors.name1": "Nombre asesor 1",
      "advisors.phone1": "Teléfono asesor 1",
      "advisors.email1": "correoasesor 1",
      "advisors.name2": "Nombre asesor 2",
      "advisors.phone2": "Teléfono asesor 2",
      "advisors.email2": "correoasesor 2",
      "advisors.name3": "Nombre asesor 3",
      "advisors.phone3": "Teléfono asesor 3",
      "advisors.email3": "correoasesor 3",
      "advisors.name4": "Nombre asesor 4",
      "advisors.phone4": "Teléfono asesor 4",
      "advisors.email4": "correoasesor 4",
      "advisors.name5": "Nombre asesor 5",
      "advisors.phone5": "Teléfono asesor 5",
      "advisors.email5": "correoasesor 5",
      "footer.tagline": "Diseñamos, fabricamos y distribuimos identidad corporativa que se puede tocar. Desde 2004.",
      "footer.crestAdmin": "Sherman Corporation — acceso al panel de administración",
      "footer.products": "Productos",
      "footer.company": "Empresa",
      "footer.contactHeading": "Contacto",
      "footer.design": "Emblemas a tu medida",
      "footer.rights": "Emblemas 3D. Todos los derechos reservados.",
      "footer.privacy": "Aviso de privacidad",
      "footer.terms": "Términos",
      "footer.toTop": "Volver arriba",
      "footer.intranet": "Intranet",
      "faq.eyebrow": "Preguntas frecuentes",
      "faq.title": 'Calidad, tiempos y <em class="serif">pedidos a la medida.</em>',
      "faq.desc": "Lo que más nos preguntan antes de cotizar: materiales, entregas, pedido mínimo y las marcas que confían en nosotros.",
      "faq.q1": "¿Hacen piezas a la medida?",
      "faq.a1": "Sí. Adaptamos tu logotipo, colores, materiales y dimensiones. Primero compartimos una propuesta visual para tu aprobación.",
      "faq.q2": "¿Cuánto tarda un pedido?",
      "faq.a2": "El tiempo depende de la pieza y la cantidad. Te confirmamos el tiempo de entrega junto con la cotización y buscamos siempre entregas rápidas.",
      "faq.q3": "¿Hay pedido mínimo?",
      "faq.a3": "Depende del producto y del proceso. Consúltalo con un asesor al solicitar tu cotización.",
      "faq.q4": "¿Qué garantía de calidad tienen?",
      "faq.a4": "Tenemos manufactura propia y control de calidad en cada lote: revisamos material, acabado y medidas antes de empacar. Más de 20 años fabricando identidad corporativa respaldan cada pieza.",
      "faq.q5": "¿Trabajan con marcas reconocidas?",
      "faq.a5": "Sí. Hemos fabricado para BMW, Mercedes-Benz, Honda, Volvo, MG, MINI, Mary Kay, Bosch y Teka, entre más de 200 marcas en México y Estados Unidos.",
      "faq.q6": "¿Hacen envíos a todo México y Estados Unidos?",
      "faq.a6": "Sí. Tenemos cobertura en México y Estados Unidos, con plantas de producción en México, Estados Unidos y Corea.",
      "faq.q7": "¿Ofrecen manufactura propia?",
      "faq.a7": "Sí. Nuestro servicio de manufactura es la inyección de plástico, con molde propio. Los overlays, mantas de develación y kits de bienvenida son productos del catálogo y se cotizan como cualquier otra pieza.",
      "chat.today": "Hoy",
      "chat.welcome": "¡Hola! Bienvenido a Emblemas 3D. ¿Necesitas ayuda con algo?",
      "chat.stamp": "Ahora · Asistente IA",
      "chat.placeholder": "Escribe tu mensaje...",
      "chat.send": "Enviar mensaje",
      "chat.demo": "Asistente con IA. Si no puede ayudarte, te damos el contacto de un asesor.",
      "chat.open": "Abrir chat",
      "chat.close": "Cerrar chat",
      "chat.advisorReply": "Con gusto te conecto con un asesor de ventas. Puedes escribirle directamente:",
      "chat.advisorAsk": "¿Quieres que te atienda un asesor de ventas para preparar tu cotización?",
      "chat.advisorFound": "Claro: {name} es tu asesor de ventas.",
      "chat.advisorPhone": "Teléfono",
      "chat.advisorEmail": "Correo",
      "chat.advisorPhonePending": "por confirmar",
      "chat.advisorWhatsapp": "Toca el botón de abajo para abrir su WhatsApp con un mensaje ya escrito sobre lo que necesitas.",
      "chat.advisorNoWhatsapp": "El WhatsApp de {name} todavía no está configurado; puedes escribirle a su correo.",
      "chat.advisorMore": "Toca el botón con el nombre de un asesor para abrir su WhatsApp con tu solicitud ya escrita.",
      "chat.advisorAreas": "Atiende",
      "chat.advisorEnglishOnly": "Ese asesor atiende en español; los asesores que hablan inglés son:",
      "chat.noAdvisor": "Todavía no hay asesores configurados. Escríbenos a ventas@emblemas3d.com y te atendemos.",
      "chat.whatsappAria": "Abrir WhatsApp de {name}",
      "chat.whatsappPrefill": "Hola {name}, te escribo desde el sitio web de Emblemas 3D. {need}",
      "chat.whatsappNeed": "Quiero información y una cotización sobre productos de identidad corporativa.",
      "chat.quickTitle": "¿Qué necesitas hoy?",
      "chat.quickQuote": "Cotizar algún producto",
      "chat.quickCatalog": "Conocer nuestro catálogo",
      "chat.quickAdvisor": "Hablar con un asesor de ventas",
      "chat.quickOther": "Otro",
      "chat.quickProduct": "¿Qué producto quieres cotizar?",
      "chat.quickOpen": "Ver opciones",
      "chat.quoteAsk": "Perfecto. ¿Qué producto quieres cotizar?",
      "chat.quoteDetail": "Gracias. Cuéntame cantidad aproximada, tamaño o fecha de entrega para dejar el contexto listo para tu asesor.",
      "chat.quoteSelected": "Perfecto, quieres cotizar {product}.",
      "chat.quoteOtherAsk": "Cuéntame qué producto tienes en mente y para qué fecha lo necesitas.",
      "chat.quoteReady": "Listo, ya tengo el contexto de tu solicitud. Elige un asesor para enviarla por WhatsApp o sigue escribiendo aquí.",
      "chat.otherAsk": "Claro, cuéntame qué necesitas y te ayudo a aterrizarlo.",
      "chat.otherThanks": "Gracias, ya tengo tu contexto.",
      "chat.needQuote": "Quiero cotizar un producto.",
      "chat.needQuoteProduct": "Quiero cotizar {product}.",
      "chat.needCatalog": "Quiero conocer el catálogo.",
      "chat.needAdvisor": "Quiero hablar con un asesor de ventas.",
      "chat.needDetail": "Detalle: {detail}",
      "chat.fallback": "No tengo ese dato con certeza. Puedo ayudarte con esto:",
      "chat.greetReply": "¡Hola! Soy el asistente de Emblemas 3D. ¿En qué te puedo ayudar?",
      "chat.catalogIntro": "Estos son los productos que manejamos:",
      "chat.catalogOutro": "¿Te interesa alguna categoría o quieres una cotización?",
      "chat.manufacturingReply": "Nuestro servicio de manufactura es la inyección de plástico: piezas en ABS y PP a la medida, con molde propio. Los overlays, mantas de develación y kits son productos del catálogo.",
      "chat.thanksReply": "¡Con gusto! ¿Hay algo más en lo que te pueda ayudar?",
      "chat.byeReply": "Gracias por escribirnos. Aquí estamos cuando necesites.",
      "chat.officeLine": "Oficina",
      "chat.emailsLine": "Correos",
      "chat.statusAi": "IA conectada",
      "chat.statusLocal": "Modo local",
      "chat.localNotice": "Estoy en modo local: {reason}. Mientras tanto te ayudo con el catálogo, precios y contactos.",
      "chat.reasonOffline": "no encuentro el servidor del asistente",
      "chat.reasonMissingKey": "falta el token de DeepSeek en server/.env",
      "chat.reasonInvalidKey": "el token de DeepSeek no es válido",
      "chat.reasonBalance": "la cuenta de DeepSeek no tiene saldo",
      "chat.reasonRate": "hay demasiadas consultas seguidas",
      "chat.reasonTimeout": "el asistente tardó demasiado en responder",
      "chat.reasonUpstream": "el servicio de IA devolvió un error",
      "chat.reasonCurl": "falta activar la extensión cURL de PHP en el hosting",
      "chat.reasonHostBlocked": "el hosting bloqueó la petición (revisa ModSecurity)",
      "chat.reasonEndpoint": "el endpoint del chat no responde como debería (sube el script.js actualizado)",
      "toast.request": "Solicitud enviada"
    },
    en: {
      "hero.eyebrow": "3D design & manufacturing · Since 2004",
      "hero.title": '<span class="grad">3D</span> Emblems',
      "hero.subtitle": "Engineering for automotive and corporate emblems.",
      "hero.ctaPrimary": "Request a quote",
      "hero.ctaGallery": "View full gallery",
      "hero.titleRight": "OEM &amp; Custom",
      "hero.subtitleRight": "High-precision finishes",
      "hero.catsLabel": "Shop by category",
      "hero.catsHint": "Swipe to see all",
      "hero.prev": "Previous product",
      "hero.next": "Next product",
      "hero.lang": "Language",
      "hero.view": "View",
      "hero.pieces": "pieces",
      "hero.piece": "piece",
      "gallery.eyebrow": "Gallery",
      "gallery.title": 'Work that <em class="serif">speaks for itself.</em>',
      "gallery.subtitle": "A selection of pieces created for brands across industries. Filter by category and tap any image to view it larger.",
      "gallery.filters": "Filter gallery by category",
      "gallery.brandsFilter": "Filter gallery by brand",
      "gallery.foot": "Over 500 projects delivered in Mexico and the United States.",
      "gallery.lightbox": "Enlarged gallery view",
      "gallery.close": "Close enlarged view",
      "gallery.prev": "Previous image",
      "gallery.next": "Next image",
      "gallery.video": "Video",
      "gallery.videoSoon": "Video coming soon",
      "gallery.videoAria": "Play video",
      "gallery.all": "All",
      "gallery.allBrands": "All brands",
      "gallery.mediaPhotos": "Photos",
      "gallery.mediaVideos": "Videos",
      "gallery.mediaFilter": "Filter by file type",
      "gallery.brandBtn": "Brand",
      "gallery.noVideos": "No videos in the gallery yet.",
      "gallery.more": "Show more images",
      "gallery.empty": "No images in this selection yet.",
      "gallery.zoomGroup": "Image zoom",
      "gallery.zoomIn": "Zoom in",
      "gallery.zoomOut": "Zoom out",
      "gallery.zoomReset": "Reset zoom",
      "nav.label": "Main navigation",
      "nav.brandHome": "Emblemas 3D — go to home",
      "nav.home": "Home",
      "nav.products": "Products",
      "nav.gallery": "Gallery",
      "nav.services": "Services",
      "nav.servicesHint": "Custom plastic injection",
      "nav.ddOverlays": "Custom polycarbonate",
      "nav.ddCovers": "The car reveal",
      "nav.clients": "Clients",
      "nav.about": "About us",
      "nav.contact": "Contact",
      "nav.quote": "Get a quote",
      "nav.open": "Open menu",
      "nav.close": "Close menu",
      "nav.specialty": "Our specialty",
      "nav.categories": "08 categories",
      "nav.ddEmblems": "Metal, made to measure",
      "nav.ddKeychains": "Original and in-house",
      "nav.ddFrames": "Metal and ABS",
      "nav.ddMats": "Generic and custom-fit",
      "nav.ddSunshades": "Branded protection",
      "nav.ddStyrene": "Mirror finish",
      "nav.featureKicker": "Made to measure",
      "nav.featureTitle": "Emblems your way",
      "nav.featureDesc": "Size, color, finish and material",
      "logos.title": "Brands that already carry our seal",
      "logos.presence": "Mexico · USA",
      "logos.aria": "Brands that trust Emblemas 3D",
      "products.eyebrow": "01 — Catalog",
      "products.title": 'Everything your brand <em class="serif">can touch.</em>',
      "products.desc": "Pieces designed to look good, feel premium and accompany your brand in every detail.",
      "products.emblemas": "Emblems",
      "products.emblemasDesc": "Metallic presence you notice at a glance.",
      "products.llaveros": "Keychains",
      "products.llaverosDesc": "The detail your clients take everywhere: original dealer pieces or in-house designs.",
      "products.tapetes": "Floor mats",
      "products.tapetesDesc": "A branded welcome, mile after mile. Generic or custom-fit for every vehicle.",
      "products.portaplacas": "Plate frames",
      "products.portaplacasDesc": "Your brand, framed on every trip.",
      "products.portaplacasMetal": "Metal",
      "products.portaplacasAbs": "ABS",
      "products.parasoles": "Sunshades",
      "products.parasolesDesc": "Protection for the car, presence for your brand.",
      "products.overlays": "Overlays",
      "products.overlaysDesc": "Custom-printed control panels that resist chemicals and heavy use.",
      "products.mantas": "Unveiling covers",
      "products.mantasDesc": "The new car reveal: stretch fabric printed with your brand.",
      "products.inyeccionKicker": "Manufacturing service",
      "products.inyeccion": "Plastic injection",
      "products.inyeccionDesc": "Custom ABS and PP parts.",
      "products.inyeccionCta": "Quote plastic injection",
      "products.styrene": "Styrene plates",
      "products.link": "View gallery",
      "products.featureKicker": "Custom design",
      "products.featureTitle": "We design what doesn't exist yet.",
      "products.featureDesc": "Tell us your idea and we turn it into a one-of-a-kind piece.",
      "products.featureCta": "Quote my emblem",
      "products.also": "We also make",
      "products.also1": "Styrene plates",
      "products.also2": "Document holders",
      "products.also3": "Hanging air fresheners",
      "products.also4": "3D printing",
      "products.also5": "Graphic design",
      "products.also6": "Custom packaging",
      "products.also7": "Welcome kits",
      "services.eyebrow": "03 — Manufacturing",
      "services.title": 'Plastic injection and <em class="serif">contract manufacturing.</em>',
      "services.desc": "Our own tooling, injection machines and quality control on every batch. We produce ABS and PP parts, plate frames and components, and we also run contract manufacturing for your project or brand.",
      "services.point1": "Our own tooling",
      "services.point2": "ABS and PP",
      "services.point3": "Contract runs",
      "services.point4": "Quality control",
      "services.caption": "Contract manufacturing of plastic parts, plate frames and injected components with our own tooling.",
      "services.cta": "Quote your project",
      "config.eyebrow": "02 — Made to measure",
      "config.title": 'Any emblem, <em class="serif">your way.</em>',
      "config.desc": "We make emblems to your brand's specs: you choose size, color, finish and material. We share the sketch before production and deliver the finished piece.",
      "config.live": "Live preview",
      "config.code": "E3D · 2026 SERIES",
      "config.rating": "<strong>4.9</strong> · 128 projects delivered",
      "config.name": 'Custom emblem <span>Automotive series · Premium edition</span>',
      "config.summary": "Made of metal with high-precision engraving. We adapt your logo, colors and dimensions so every piece feels made for you.",
      "config.finish": "Finish",
      "config.finishAria": "Choose the finish",
      "config.finishSilver": "Silver",
      "config.finishBlack": "Black",
      "config.finishCopper": "Copper",
      "config.finishBlue": "Blue",
      "config.size": "Size",
      "config.sizeAria": "Choose the size",
      "config.quoteTitle": "Tailored quote",
      "config.quoteSub": "Free and with no obligation",
      "config.cta": "Request a quote",
      "config.note": "Every piece is made to measure. We share a visual proposal with you before production.",
      "made.size": "Size",
      "made.color": "Color",
      "made.finish": "Finish",
      "made.material": "Material",
      "made.sizeValue": "From 20 mm up to 1.5 m",
      "made.colorValue": "Pantone or physical sample",
      "made.finishValue": "Chrome, matte, copper or mirror",
      "made.materialValue": "Metal, ABS or acrylic",
      "made.boceto": "Sketch",
      "made.final": "Final result",
      "made.acuraName": "Acura emblem",
      "made.acuraNote": "Automotive · chrome relief",
      "made.acuraColor": "Deep blue",
      "made.acuraFinish": "Polished chrome",
      "made.acuraMaterial": "Injected ABS",
      "made.av360Name": "360 emblem",
      "made.av360Note": "Automotive · chrome oval",
      "made.av360Color": "Gloss black",
      "made.av360Finish": "White screen print",
      "made.av360Material": "Injected ABS",
      "made.note": "Every project is approved with a technical sketch: size, colors, finish and material before production.",
      "clients.eyebrow": "04 — Clients",
      "clients.title": 'Brands that already carry <em class="serif">our seal.</em>',
      "clients.desc": "From automotive dealers to consumer brands, we design identity you can touch.",
      "clients.moreAria": "See more brands we serve",
      "clients.moreLabel": "<strong>+200</strong><small>more brands</small>",
      "clients.metricPlace": "Production plants",
      "clients.metricDesign": "In-house design and development",
      "clients.metricDesignSub": "From idea to final piece",
      "clients.metricQuality": "Guaranteed quality",
      "clients.metricQualitySub": "Control at every stage",
      "about.eyebrow": "05 — About us",
      "about.title": 'More than pieces, <em class="serif">presence.</em>',
      "about.lead": "We are a company dedicated to the design, manufacturing, research and distribution of emblems, keychains, plate frames, heavy-duty floor mats, styrene plates, document holders, polycarbonate overlays, unveiling covers and welcome kits.",
      "about.body": "Founded in 2004 with national and international business partners, we have production plants in Mexico, the United States and Korea. Our mission is for your corporate image to look as good as the work your company does.",
      "about.li1": "In-house 3D design and development",
      "about.li2": "Manufacturing and quality control",
      "about.li3": "Coverage in Mexico and the United States",
      "about.cta": "Let's talk about your project",
      "about.badge": "Since 2004",
      "about.tagRole": "General Management",
      "about.stat": "Years creating<br>identity",
      "about.pillar1Title": "Mission",
      "about.pillar1": "To become your strategic partner for positioning your image, with high-quality work that sets your company apart.",
      "about.pillar2Title": "Vision",
      "about.pillar2": "To be Latin America's #1 brand in innovation and manufacturing of emblems, keychains and plate frames by 2030.",
      "about.pillar3Title": "Value proposition",
      "about.pillar3": "A family-owned company with its own manufacturing, close support and tailored solutions that meet time, price and quality.",
      "process.title": 'From idea to emblem in <em class="serif">four steps.</em>',
      "process.note": "A clear process, no surprises.",
      "process.step1Label": "Step 01",
      "process.step1Title": "Share your idea",
      "process.step1Desc": "Send us your logo and tell us what you have in mind.",
      "process.step2Label": "Step 02",
      "process.step2Title": "We design in 3D",
      "process.step2Desc": "We create a visual proposal for your approval.",
      "process.step3Label": "Step 03",
      "process.step3Title": "We produce",
      "process.step3Desc": "We manufacture with high-quality materials and finishes.",
      "process.step4Label": "Step 04",
      "process.step4Title": "We deliver",
      "process.step4Desc": "Receive your pieces ready to install, throughout Latin America or the USA.",
      "cta.eyebrow": "Let's make something memorable",
      "cta.title": 'Ready to give your brand <em class="serif">relief</em> <span class="nowrap">and dimension?</span>',
      "cta.desc": "Tell us your idea and get a visual proposal with no obligation. We reply in less than 24 hours.",
      "cta.primary": "Start my project",
      "cta.secondary": "View gallery",
      "contact.eyebrow": "06 — Contact",
      "contact.title": 'Let\'s talk about your <em class="serif">next emblem.</em>',
      "contact.lead": "We are one message away. Write to us and get personalized advice for your project.",
      "contact.sales": "Sales",
      "contact.director": "Commercial management",
      "contact.office": "Office",
      "contact.presence": "Presence",
      "contact.mexico": "Mexico",
      "contact.usa": "United States",
      "contact.socials": "Social media",
      "advisors.kicker": "Sales advisors",
      "advisors.title": "Talk directly with your advisor.",
      "advisors.desc": "Reach us on WhatsApp, phone or email. We reply in less than 24 hours.",
      "advisors.whatsapp": "WhatsApp",
      "advisors.officeKicker": "Main office",
      "advisors.name1": "Advisor name 1",
      "advisors.phone1": "Advisor phone 1",
      "advisors.email1": "advisor email 1",
      "advisors.name2": "Advisor name 2",
      "advisors.phone2": "Advisor phone 2",
      "advisors.email2": "advisor email 2",
      "advisors.name3": "Advisor name 3",
      "advisors.phone3": "Advisor phone 3",
      "advisors.email3": "advisor email 3",
      "advisors.name4": "Advisor name 4",
      "advisors.phone4": "Advisor phone 4",
      "advisors.email4": "advisor email 4",
      "advisors.name5": "Advisor name 5",
      "advisors.phone5": "Advisor phone 5",
      "advisors.email5": "advisor email 5",
      "footer.tagline": "We design, manufacture and distribute corporate identity you can touch. Since 2004.",
      "footer.crestAdmin": "Sherman Corporation — admin panel access",
      "footer.products": "Products",
      "footer.company": "Company",
      "footer.contactHeading": "Contact",
      "footer.design": "Design your emblem",
      "footer.rights": "Emblemas 3D. All rights reserved.",
      "footer.privacy": "Privacy notice",
      "footer.terms": "Terms",
      "footer.toTop": "Back to top",
      "footer.intranet": "Intranet",
      "faq.eyebrow": "Frequently asked questions",
      "faq.title": 'Quality, timing and <em class="serif">made-to-measure orders.</em>',
      "faq.desc": "What we get asked most before quoting: materials, deliveries, minimum order and the brands that trust us.",
      "faq.q1": "Do you make custom pieces?",
      "faq.a1": "Yes. We adapt your logo, colors, materials and dimensions. First we share a visual proposal for your approval.",
      "faq.q2": "How long does an order take?",
      "faq.a2": "Timing depends on the piece and the quantity. We confirm the delivery time with your quote and always aim for fast deliveries.",
      "faq.q3": "Is there a minimum order?",
      "faq.a3": "It depends on the product and process. Ask an advisor when requesting your quote.",
      "faq.q4": "What quality guarantee do you offer?",
      "faq.a4": "We have our own manufacturing and quality control in every batch: we check material, finish and measurements before packing. More than 20 years making corporate identity back every piece.",
      "faq.q5": "Do you work with well-known brands?",
      "faq.a5": "Yes. We have manufactured for BMW, Mercedes-Benz, Honda, Volvo, MG, MINI, Mary Kay, Bosch and Teka, among more than 200 brands in Mexico and the United States.",
      "faq.q6": "Do you ship across Mexico and the United States?",
      "faq.a6": "Yes. We cover Mexico and the United States, with production plants in Mexico, the United States and Korea.",
      "faq.q7": "Do you have in-house manufacturing?",
      "faq.a7": "Yes. Our manufacturing service is plastic injection, with our own tooling. Overlays, unveiling covers and welcome kits are catalog products and are quoted like any other piece.",
      "chat.today": "Today",
      "chat.welcome": "Hi! Welcome to Emblemas 3D. Do you need help with anything?",
      "chat.stamp": "Now · AI assistant",
      "chat.placeholder": "Type your message...",
      "chat.send": "Send message",
      "chat.demo": "AI assistant. If it can't help you, we share an advisor's contact.",
      "chat.open": "Open chat",
      "chat.close": "Close chat",
      "chat.advisorReply": "I'll gladly connect you with a sales advisor. You can reach them directly:",
      "chat.advisorAsk": "Would you like a sales advisor to help you with your quote?",
      "chat.advisorFound": "Sure: {name} is your sales advisor.",
      "chat.advisorPhone": "Phone",
      "chat.advisorEmail": "Email",
      "chat.advisorPhonePending": "to be confirmed",
      "chat.advisorWhatsapp": "Tap the button below to open their WhatsApp with a message already written about what you need.",
      "chat.advisorNoWhatsapp": "{name}'s WhatsApp is not set up yet; you can email them instead.",
      "chat.advisorMore": "Tap the button with an advisor's name to open their WhatsApp with your request already written.",
      "chat.advisorAreas": "Covers",
      "chat.advisorEnglishOnly": "That advisor serves clients in Spanish; the advisors who speak English are:",
      "chat.noAdvisor": "There are no advisors configured yet. Email ventas@emblemas3d.com and we'll help you.",
      "chat.whatsappAria": "Open {name}'s WhatsApp",
      "chat.whatsappPrefill": "Hi {name}, I'm writing from the Emblemas 3D website. {need}",
      "chat.whatsappNeed": "I'd like information and a quote about corporate identity products.",
      "chat.quickTitle": "What do you need today?",
      "chat.quickQuote": "Get a quote for a product",
      "chat.quickCatalog": "See our catalog",
      "chat.quickAdvisor": "Talk to a sales advisor",
      "chat.quickOther": "Other",
      "chat.quickProduct": "Which product would you like to quote?",
      "chat.quickOpen": "Show options",
      "chat.quoteAsk": "Great. Which product would you like to quote?",
      "chat.quoteDetail": "Thanks. Tell me approximate quantity, size or delivery date so I can get the context ready for your advisor.",
      "chat.quoteSelected": "Great, you want a quote for {product}.",
      "chat.quoteOtherAsk": "Tell me which product you have in mind and when you need it.",
      "chat.quoteReady": "Your request context is ready. Pick an advisor to send it on WhatsApp or keep typing here.",
      "chat.otherAsk": "Sure, tell me what you need and I'll help you shape it.",
      "chat.otherThanks": "Thanks, I have your context now.",
      "chat.needQuote": "I'd like a quote for a product.",
      "chat.needQuoteProduct": "I'd like a quote for {product}.",
      "chat.needCatalog": "I'd like to see the catalog.",
      "chat.needAdvisor": "I'd like to talk to a sales advisor.",
      "chat.needDetail": "Details: {detail}",
      "chat.fallback": "I don't have that information for sure. I can help you with this:",
      "chat.greetReply": "Hi! I'm the Emblemas 3D assistant. How can I help you?",
      "chat.catalogIntro": "These are the products we make:",
      "chat.catalogOutro": "Are you interested in a category, or would you like a quote?",
      "chat.manufacturingReply": "Our manufacturing service is plastic injection: custom ABS and PP parts with our own tooling. Overlays, unveiling covers and kits are catalog products.",
      "chat.thanksReply": "You're welcome! Is there anything else I can help you with?",
      "chat.byeReply": "Thanks for reaching out. We're here whenever you need us.",
      "chat.officeLine": "Office",
      "chat.emailsLine": "Emails",
      "chat.statusAi": "AI connected",
      "chat.statusLocal": "Local mode",
      "chat.localNotice": "I'm in local mode: {reason}. Meanwhile I can help you with the catalog, pricing and contacts.",
      "chat.reasonOffline": "I can't reach the assistant server",
      "chat.reasonMissingKey": "the DeepSeek token is missing in server/.env",
      "chat.reasonInvalidKey": "the DeepSeek token is not valid",
      "chat.reasonBalance": "the DeepSeek account has no balance",
      "chat.reasonRate": "there are too many requests in a row",
      "chat.reasonTimeout": "the assistant took too long to answer",
      "chat.reasonUpstream": "the AI service returned an error",
      "chat.reasonCurl": "the PHP cURL extension is not enabled on the hosting",
      "chat.reasonHostBlocked": "the hosting blocked the request (check ModSecurity)",
      "chat.reasonEndpoint": "the chat endpoint is not responding as expected (upload the updated script.js)",
      "toast.request": "Request sent"
    }
  };

  const LANG_KEY = "e3d-lang";
  let lang = "es";
  try {
    const savedLang = window.localStorage.getItem(LANG_KEY);
    if (savedLang === "es" || savedLang === "en") lang = savedLang;
  } catch (error) {
    /* almacenamiento no disponible */
  }

  const t = (key) => (I18N[lang] && I18N[lang][key]) || I18N.es[key] || key;
  const pick = (value) => {
    if (value && typeof value === "object" && !Array.isArray(value)) return value[lang] || value.es;
    return value;
  };
  const langSwitches = $$("[data-lang-switch]");
  const langHooks = [];

  function applyLanguage(next, persist) {
    lang = next === "en" ? "en" : "es";
    document.documentElement.lang = lang;

    $$("[data-i18n]", document).forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    $$("[data-i18n-html]", document).forEach((el) => {
      el.innerHTML = t(el.dataset.i18nHtml);
    });
    $$("[data-i18n-aria]", document).forEach((el) => {
      el.setAttribute("aria-label", t(el.dataset.i18nAria));
    });
    $$("[data-i18n-placeholder]", document).forEach((el) => {
      el.setAttribute("placeholder", t(el.dataset.i18nPlaceholder));
    });
    $$("[data-en]", document).forEach((el) => {
      if (el.dataset.esText === undefined) el.dataset.esText = el.textContent;
      el.textContent = lang === "en" ? el.dataset.en : el.dataset.esText;
    });
    $$("[data-demo-toast]", document).forEach((el) => {
      if (el.dataset.demoToastEs === undefined) el.dataset.demoToastEs = el.dataset.demoToast;
      el.dataset.demoToast = lang === "en" ? el.dataset.demoToastEn || el.dataset.demoToastEs : el.dataset.demoToastEs;
    });
    $$("img[data-alt-en]", document).forEach((img) => {
      if (img.dataset.altEs === undefined) img.dataset.altEs = img.alt;
      img.alt = lang === "en" ? img.dataset.altEn : img.dataset.altEs;
    });

    langSwitches.forEach((sw) => {
      sw.classList.toggle("is-en", lang === "en");
      sw.setAttribute("aria-label", t("hero.lang"));
      $$(".lang-opt", sw).forEach((opt) => {
        const active = opt.dataset.lang === lang;
        opt.classList.toggle("is-active", active);
        opt.setAttribute("aria-pressed", String(active));
      });
    });

    langHooks.forEach((hook) => hook());

    const lightboxEl = document.getElementById("lightbox");
    if (lightboxEl && lightboxEl.classList.contains("is-open") && typeof renderLightbox === "function") {
      renderLightbox();
    }

    if (persist) {
      try {
        window.localStorage.setItem(LANG_KEY, lang);
      } catch (error) {
        /* almacenamiento no disponible */
      }
    }
  }

  langSwitches.forEach((sw) => {
    $$(".lang-opt", sw).forEach((opt) => {
      opt.addEventListener("click", () => applyLanguage(opt.dataset.lang, true));
    });
  });


  const toast = $("#toast");
  const toastText = $("#toastText");
  let toastTimer;

  function showToast(message) {
    if (!toast || !toastText) return;
    toastText.textContent = message;
    toast.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("is-visible"), 3600);
  }

  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* Intro loader: sube y revela el hero antes de disparar las entradas */
  const loader = $("#loader");
  const startPage = (immediate) => {
    if (immediate || !loader) {
      body.classList.remove("is-loading");
      body.classList.add("is-ready");
      if (loader) loader.remove();
      return;
    }

    loader.classList.add("is-done");
    window.setTimeout(() => {
      body.classList.remove("is-loading");
      body.classList.add("is-ready");
      window.setTimeout(() => loader.remove(), 1200);
    }, 620);
  };

  if (prefersReduced || !loader) {
    startPage(true);
  } else {
    window.setTimeout(() => startPage(false), 700);
  }

  /* Header */
  const header = $("#header");
  let islandCompact = false;
  const onScroll = () => {
    if (!header) return;
    const y = window.scrollY;
    header.classList.toggle("is-scrolled", y > 24);

    if (!islandCompact && y > 80) {
      islandCompact = true;
    } else if (islandCompact && y < 12) {
      islandCompact = false;
    }

    header.classList.toggle("is-compact", islandCompact);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  /* Mobile navigation */
  const navToggle = $("#navToggle");
  const navMenu = $("#navMenu");

  function setMenu(open) {
    if (!navMenu || !navToggle) return;
    navMenu.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", t(open ? "nav.close" : "nav.open"));
    if (open && !desktopQuery.matches) body.classList.add("nav-open");
    if (!open) body.classList.remove("nav-open");

    if (open) {
      const chatEl = document.getElementById("chat");
      if (chatEl && chatEl.classList.contains("is-open")) {
        chatEl.classList.remove("is-open");
        const launcher = document.getElementById("chatLauncher");
        const panel = document.getElementById("chatPanel");
        if (launcher) {
          launcher.setAttribute("aria-expanded", "false");
          launcher.setAttribute("aria-label", "Abrir chat");
        }
        if (panel) panel.setAttribute("aria-hidden", "true");
      }
    }
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", () => {
      setMenu(!navMenu.classList.contains("is-open"));
    });

    langHooks.push(() => {
      navToggle.setAttribute("aria-label", t(navMenu.classList.contains("is-open") ? "nav.close" : "nav.open"));
    });

    navMenu.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        setMenu(false);
        closeAllDropdowns();
      }
    });

    if (desktopQuery.addEventListener) {
      desktopQuery.addEventListener("change", (event) => {
        if (event.matches) setMenu(false);
      });
    }
  }

  /* Nav dropdowns: quick to open, softly settled */
  const dropdowns = $$(".has-dropdown");

  function closeAllDropdowns(except) {
    dropdowns.forEach((dropdown) => {
      if (dropdown === except) return;
      dropdown.classList.remove("is-open");
      const panel = $(".dropdown", dropdown);
      if (panel) panel.inert = true;
      const toggle = $(".dropdown-toggle", dropdown);
      if (toggle) toggle.setAttribute("aria-expanded", "false");
    });
  }

  dropdowns.forEach((dropdown) => {
    const toggle = $(".dropdown-toggle", dropdown);
    const dropdownPanel = $(".dropdown", dropdown);
    let timer;

    const open = () => {
      window.clearTimeout(timer);
      dropdown.classList.add("is-open");
      if (dropdownPanel) dropdownPanel.inert = false;
      if (toggle) toggle.setAttribute("aria-expanded", "true");
    };

    const close = () => {
      window.clearTimeout(timer);
      dropdown.classList.remove("is-open");
      if (dropdownPanel) dropdownPanel.inert = true;
      if (toggle) toggle.setAttribute("aria-expanded", "false");
    };

    dropdown.addEventListener("mouseenter", () => {
      if (!desktopQuery.matches) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        closeAllDropdowns(dropdown);
        open();
      }, 60);
    });

    dropdown.addEventListener("mouseleave", () => {
      if (!desktopQuery.matches) return;
      window.clearTimeout(timer);
      timer = window.setTimeout(close, 180);
    });

    if (toggle) {
      toggle.addEventListener("click", () => {
        const isOpen = dropdown.classList.contains("is-open");
        closeAllDropdowns(dropdown);
        if (!desktopQuery.matches) {
          dropdown.classList.toggle("is-open", !isOpen);
          if (dropdownPanel) dropdownPanel.inert = isOpen;
          toggle.setAttribute("aria-expanded", String(!isOpen));
          return;
        }
        if (isOpen) {
          close();
        } else {
          open();
        }
      });
    }

    dropdown.addEventListener("focusin", (event) => {
      if (!desktopQuery.matches) return;
      if (event.target === toggle) return;
      open();
    });

    dropdown.addEventListener("focusout", (event) => {
      if (!desktopQuery.matches) return;
      if (!dropdown.contains(event.relatedTarget)) close();
    });
  });

  document.addEventListener("click", (event) => {
    if (!event.target.closest(".has-dropdown")) closeAllDropdowns();
  });

  const compactQuery = window.matchMedia("(max-width: 960px)");
  if (compactQuery.addEventListener) {
    compactQuery.addEventListener("change", (event) => {
      if (event.matches) {
        closeAllDropdowns();
        setMenu(false);
      }
    });
  }

  /* Active section in the nav */
  const navAnchors = $$(".nav-list > li > a.nav-link");
  const productToggle = $(".has-dropdown .dropdown-toggle");
  const sections = $$("main section[id]");

  function setActiveNav() {
    if (document.documentElement.dataset.page === "galeria") return;
    if (!sections.length) return;
    const probe = window.scrollY + window.innerHeight * 0.45;
    let current = sections[0];
    sections.forEach((section) => {
      if (section.offsetTop <= probe) current = section;
    });
    const hash = "#" + current.id;
    navAnchors.forEach((link) => {
      link.classList.toggle("is-active", link.getAttribute("href") === hash);
    });
    if (productToggle) {
      productToggle.classList.toggle("is-active", hash === "#productos");
    }
  }

  window.addEventListener("scroll", setActiveNav, { passive: true });
  setActiveNav();

  /* Scroll reveals */
  const revealEls = $$(".reveal");
  if (prefersReduced || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-inview"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-inview");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -7% 0px" }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* Footer wordmark: letters light up in sequence and stay illuminated */
  const footerWordmark = $("#footerWordmark");
  if (footerWordmark) {
    if (prefersReduced || !("IntersectionObserver" in window)) {
      footerWordmark.classList.add("is-lit");
    } else {
      const wordmarkObserver = new IntersectionObserver(
        (entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            footerWordmark.classList.add("is-lit");
            observer.disconnect();
          });
        },
        { threshold: 0.3 }
      );
      wordmarkObserver.observe(footerWordmark);
    }
  }

  /* Stat counters */
  const counters = $$("[data-count]");
  const runCounter = (el) => {
    const target = Number.parseInt(el.dataset.count || "0", 10);
    if (!Number.isFinite(target)) return;
    if (prefersReduced) {
      el.textContent = String(target);
      return;
    }
    const duration = 1500;
    const started = performance.now();
    const tick = (now) => {
      const progress = Math.min((now - started) / duration, 1);
      const eased = 1 - Math.pow(2, -10 * progress);
      el.textContent = String(Math.round(target * eased));
      if (progress < 1) window.requestAnimationFrame(tick);
      else el.textContent = String(target);
    };
    window.requestAnimationFrame(tick);
  };

  if ("IntersectionObserver" in window) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          runCounter(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach((el) => {
      if (prefersReduced) {
        runCounter(el);
      } else {
        counterObserver.observe(el);
      }
    });
  } else {
    counters.forEach(runCounter);
  }

  /* Catálogo de la galería: se combinan las imágenes estáticas de config/gallery.js
     con el catálogo administrable del ERP (las estáticas solo salen sin filtro de marca). */
  const STATIC_DATA = window.E3D_GALLERY || {};
  const STATIC_CATEGORIES = [
    { id: "emblemas", label: { es: "Emblemas", en: "Emblems" } },
    { id: "llaveros", label: { es: "Llaveros", en: "Keychains" } },
    { id: "portaplacas", label: { es: "Porta placas", en: "Plate frames" } },
    { id: "overlays", label: { es: "Overlays", en: "Overlays" } },
    { id: "mantas", label: { es: "Mantas de develación", en: "Unveiling covers" } },
    { id: "tapetes", label: { es: "Tapetes", en: "Floor mats" } },
    { id: "parasoles", label: { es: "Parasoles", en: "Sunshades" } },
    { id: "perfumeros", label: { es: "Perfumeros", en: "Air fresheners" } },
    { id: "pines", label: { es: "Pines", en: "Pins" } },
    { id: "portadocumentos", label: { es: "Porta documentos", en: "Document holders" } }
  ];

  let GALLERY_DATA = STATIC_DATA;
  let GALLERY_CATEGORIES = STATIC_CATEGORIES.slice();

  /* Las entradas estáticas traen "file"; el catálogo administrable trae URLs por tamaño */
  const imageSrc = (entry, size) => {
    if (entry && entry.sizes && entry.sizes[size]) return entry.sizes[size];
    if (entry && entry.src) return entry.src;
    return "images/" + (entry ? entry.file : "");
  };

  const buildHeroCategories = (data, categories) =>
    (categories || GALLERY_CATEGORIES).map((category) => ({
      id: category.id,
      label: category.label,
      products: ((data || GALLERY_DATA)[category.id] || []).map((entry) => ({ img: imageSrc(entry, "hero") }))
    })).filter((category) => category.products.length);

  /* Hero: carrusel de productos y selector de categorías
     (muestra el catálogo del panel cuando existe; si no, el estático) */
  let HERO_CATEGORIES = buildHeroCategories(STATIC_DATA, STATIC_CATEGORIES);
  let refreshHero = () => {};
  let refreshGallery = () => {};

  const hero = $(".hero");
  const heroDock = hero ? $("[data-hero-dock]", hero) : null;

  if (hero && heroDock) {
    const stage = $("#heroStage");
    const carousel = $("[data-hero-carousel]", hero);
    const track = $("[data-hero-track]", hero);
    const stepButtons = $$("[data-hero-step]", hero);

    let categoryIndex = 0;
    let pos = 1;
    let resetTimer = null;

    /* Autoplay: cambia de imagen cada 3 s y se pausa al pasar el cursor
       o al navegar con el teclado, para no interrumpir al usuario. */
    const AUTOPLAY_DELAY = 3000;
    let autoplayTimer = null;
    let autoplayPaused = false;

    function stopAutoplay() {
      if (autoplayTimer === null) return;
      window.clearInterval(autoplayTimer);
      autoplayTimer = null;
    }

    function scheduleAutoplay() {
      stopAutoplay();
      if (prefersReduced || autoplayPaused) return;
      autoplayTimer = window.setInterval(() => {
        if (!document.hidden) step(1);
      }, AUTOPLAY_DELAY);
    }

    function setAutoplayPaused(paused) {
      if (autoplayPaused === paused) return;
      autoplayPaused = paused;
      scheduleAutoplay();
    }

    const pad = (value) => String(value).padStart(2, "0");
    const currentCategory = () => HERO_CATEGORIES[categoryIndex];
    const currentProducts = () => currentCategory().products;

    /* Las categorías pueden tener decenas de imágenes: solo se descargan
       las que están cerca de la posición actual del carrusel. */
    const IMAGE_WINDOW = 2;

    function loadSlideImage(index) {
      const slide = track && track.children[index];
      const image = slide && slide.firstElementChild;
      if (!image || image.getAttribute("src") || !image.dataset.src) return;
      image.src = image.dataset.src;
    }

    function updateCarousel(instant) {
      if (!track) return;
      if (instant) track.classList.add("is-instant");
      Array.from(track.children).forEach((slide, index) => {
        slide.classList.toggle("is-active", index === pos);
        slide.classList.toggle("is-prev", index === pos - 1);
        slide.classList.toggle("is-next", index === pos + 1);
      });
      for (let offset = -IMAGE_WINDOW; offset <= IMAGE_WINDOW; offset += 1) loadSlideImage(pos + offset);
      track.style.setProperty("--idx", String(pos));
      if (instant) {
        void track.offsetWidth;
        track.classList.remove("is-instant");
      }
    }

    function buildCarousel() {
      if (!track) return;
      const list = currentProducts();
      if (!list.length) {
        track.textContent = "";
        return;
      }
      const single = list.length < 2;
      const sequence = single ? [list[0]] : [list[list.length - 1]].concat(list, [list[0]]);
      track.classList.add("is-instant");
      track.textContent = "";
      sequence.forEach((product, index) => {
        const slide = document.createElement("article");
        slide.className = "stage-slide";
        slide.setAttribute("aria-hidden", "true");
        const image = document.createElement("img");
        image.dataset.src = product.img;
        image.alt = "";
        image.decoding = "async";
        if (index === (single ? 0 : 1)) image.setAttribute("fetchpriority", "high");
        slide.appendChild(image);
        slide.addEventListener("click", () => {
          if (slide.classList.contains("is-prev")) step(-1);
          else if (slide.classList.contains("is-next")) step(1);
        });
        track.appendChild(slide);
      });
      pos = single ? 0 : 1;
      stepButtons.forEach((button) => {
        button.disabled = list.length < 2;
      });
      updateCarousel(true);
    }

    function normalize() {
      const total = currentProducts().length;
      if (total < 2) {
        window.clearTimeout(resetTimer);
        resetTimer = null;
        return;
      }
      if (pos === 0) {
        pos = total;
        updateCarousel(true);
      } else if (pos === total + 1) {
        pos = 1;
        updateCarousel(true);
      }
      window.clearTimeout(resetTimer);
      resetTimer = null;
    }

    function step(direction) {
      const total = currentProducts().length;
      if (total < 2) return;
      normalize();
      pos += direction;
      updateCarousel(false);
      scheduleAutoplay();

      if (pos === 0 || pos === total + 1) {
        resetTimer = window.setTimeout(normalize, 850);
      }
    }

    function selectCategory(index) {
      if (index === categoryIndex) return;
      categoryIndex = index;
      $$(".cat-card", heroDock).forEach((item, i) => {
        item.setAttribute("aria-pressed", String(i === index));
      });
      window.clearTimeout(resetTimer);
      resetTimer = null;
      buildCarousel();
      scheduleAutoplay();
    }

    function renderDock() {
      heroDock.textContent = "";
      HERO_CATEGORIES.forEach((category, index) => {
        const item = document.createElement("button");
        const product = category.products[0];
        item.type = "button";
        item.className = "cat-card";
        item.dataset.cat = category.id;
        item.setAttribute("aria-pressed", String(index === categoryIndex));
        item.style.setProperty("--i", index);
        item.innerHTML =
          '<span class="cat-media"><img alt="" loading="lazy" decoding="async"></span>' +
          '<span class="cat-copy"><strong></strong><small></small></span>' +
          '<span class="cat-arrow" aria-hidden="true"><svg class="icon"><use href="#i-arrow"/></svg></span>';

        const image = $("img", item);
        image.src = category.icon || product.img;
        image.alt = "";
        /* Si la portada de la categoría ya no existe, prueba con la siguiente imagen */
        let attempt = 0;
        image.addEventListener("error", () => {
          attempt += 1;
          const next = category.products[attempt];
          if (next && next.img) image.src = next.img;
          else item.classList.add("is-noimg");
        });
        $("strong", item).textContent = pick(category.label);
        const count = category.products.length;
        $("small", item).textContent = pad(count) + " " + t(count === 1 ? "hero.piece" : "hero.pieces");

        item.addEventListener("click", () => selectCategory(index));
        heroDock.appendChild(item);
      });
    }

    stepButtons.forEach((button) => {
      button.addEventListener("click", () => {
        step(Number(button.dataset.heroStep) || 1);
      });
    });

    heroDock.addEventListener("keydown", (event) => {
      const keys = ["ArrowRight", "ArrowLeft", "Home", "End"];
      if (keys.indexOf(event.key) === -1) return;

      const items = $$(".cat-card", heroDock);
      const current = items.indexOf(document.activeElement);
      if (current === -1) return;

      event.preventDefault();
      let nextIndex = current;
      if (event.key === "ArrowRight") nextIndex = (current + 1) % items.length;
      else if (event.key === "ArrowLeft") nextIndex = (current - 1 + items.length) % items.length;
      else if (event.key === "Home") nextIndex = 0;
      else nextIndex = items.length - 1;

      items[nextIndex].focus();
      items[nextIndex].click();
    });

    if (stage) {
      stage.addEventListener("keydown", (event) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          step(-1);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          step(1);
        }
      });

      stage.addEventListener("focusin", () => setAutoplayPaused(true));
      stage.addEventListener("focusout", (event) => {
        if (!stage.contains(event.relatedTarget)) setAutoplayPaused(false);
      });
    }

    const pauseOnHover = (event) => {
      if (event.pointerType === "mouse") setAutoplayPaused(true);
    };
    const resumeOnLeave = (event) => {
      if (event.pointerType === "mouse") setAutoplayPaused(false);
    };
    if (carousel) {
      carousel.addEventListener("pointerenter", pauseOnHover);
      carousel.addEventListener("pointerleave", resumeOnLeave);
    }
    heroDock.addEventListener("pointerenter", pauseOnHover);
    heroDock.addEventListener("pointerleave", resumeOnLeave);

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) stopAutoplay();
      else scheduleAutoplay();
    });

    if (carousel) {
      let startX = 0;
      let startY = 0;
      let tracking = false;

      carousel.addEventListener(
        "pointerdown",
        (event) => {
          if (event.pointerType === "mouse") return;
          tracking = true;
          startX = event.clientX;
          startY = event.clientY;
        },
        { passive: true }
      );

      carousel.addEventListener(
        "pointerup",
        (event) => {
          if (!tracking) return;
          tracking = false;
          const dx = event.clientX - startX;
          const dy = event.clientY - startY;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
            step(dx < 0 ? 1 : -1);
          }
        },
        { passive: true }
      );

      carousel.addEventListener("pointercancel", () => {
        tracking = false;
      });
    }

    renderDock();
    buildCarousel();
    scheduleAutoplay();

    refreshHero = () => {
      categoryIndex = 0;
      pos = 1;
      renderDock();
      if (HERO_CATEGORIES.length) buildCarousel();
      scheduleAutoplay();
    };

    langHooks.push(renderDock);
    /* Inclinación sutil del escenario (sin efectos de luz) */
    if (carousel && canHover && !prefersReduced) {
      let targetX = 0;
      let targetY = 0;
      let currentX = 0;
      let currentY = 0;
      let frame = null;

      const loop = () => {
        currentX += (targetX - currentX) * 0.12;
        currentY += (targetY - currentY) * 0.12;
        carousel.style.setProperty("--tx", currentX.toFixed(4));
        carousel.style.setProperty("--ty", currentY.toFixed(4));

        if (Math.abs(targetX - currentX) > 0.001 || Math.abs(targetY - currentY) > 0.001) {
          frame = window.requestAnimationFrame(loop);
        } else {
          frame = null;
        }
      };

      const kick = () => {
        if (!frame) frame = window.requestAnimationFrame(loop);
      };

      carousel.addEventListener(
        "pointermove",
        (event) => {
          const rect = carousel.getBoundingClientRect();
          targetX = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2));
          targetY = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2));
          kick();
        },
        { passive: true }
      );

      carousel.addEventListener("pointerleave", () => {
        targetX = 0;
        targetY = 0;
        kick();
      });
    }
  }

  /* Galería: combina las imágenes estáticas de config/gallery.js con el catálogo del ERP */
  const galleryGrid = $("#galleryGrid");
  const moreWrapEl = $("#galleryMoreWrap");
  const galleryFiltersEl = $("#galleryFilters");
  const brandFilterEl = $("#brandFilters");
  const brandBtnEl = $("#brandFilterBtn");
  const brandLabelEl = $("#brandFilterLabel");
  const brandMenuEl = $("#brandMenu");
  const brandListEl = $("#brandMenuList");
  const mediaFilterEl = $("#mediaFilter");
  const GALLERY_VIDEO = window.E3D_GALLERY_VIDEO || {};
  const GALLERY_CHUNK = 45;
  let galleryItems = [];
  let filterButtons = [];
  let brandItems = [];
  let activeFilter = "all";
  let activeBrand = "all";
  let activeMedia = "photo";
  let pendingEntries = [];
  let moreTile = null;

  const categoryVideos = (category) => (category && Array.isArray(category.videos) ? category.videos : []);

  /* Tarjeta de video: los subidos desde el panel o el video de config/gallery.js */
  function buildVideoTile(category, video) {
    const file = String(video && video.file ? video.file : "").trim();
    const poster = String((video && video.poster) || "").trim();
    const caption = pick(category.label);

    const tile = document.createElement("button");
    tile.type = "button";
    tile.className = "gallery-item gallery-item--video";
    tile.dataset.cat = category.id;
    tile.dataset.label = category.label.es;
    tile.dataset.labelEn = category.label.en;
    tile.dataset.caption = caption;
    tile.dataset.captionEn = category.label.en || caption;
    tile.dataset.video = file;
    tile.setAttribute("aria-label", t("gallery.videoAria") + " · " + caption);

    tile.innerHTML =
      '<span class="gallery-video-media">' +
      (poster
        ? '<img loading="lazy" decoding="async" alt="">'
        : '<video muted playsinline preload="metadata" aria-hidden="true"></video>') +
      '<span class="gallery-play"><svg class="icon"><use href="#i-play"/></svg></span>' +
      "</span>" +
      '<span class="gallery-cap"></span>';

    const cover = $("img", tile);
    if (cover) cover.src = poster;
    const frame = $("video", tile);
    if (frame && file) frame.src = file + "#t=0.1";
    $(".gallery-cap", tile).textContent = caption;

    tile.addEventListener("click", () => openLightbox(tile));
    return tile;
  }

  const entryMissing = (entry) => Boolean(entry && entry.file) && missingImages.has(imageSrc(entry, "full"));

  const hasPhotos = (category) => (GALLERY_DATA[category.id] || []).some((entry) => !entryMissing(entry));
  const hasVideos = (category) => categoryVideos(category).length > 0;

  /* Las pestañas de categoría cambian según se vean fotos o videos */
  const galleryCategories = (media = activeMedia) =>
    GALLERY_CATEGORIES.filter((category) => (media === "video" ? hasVideos(category) : hasPhotos(category)));

  const brandValueOf = (entry) =>
    entry && entry.brandId !== undefined && entry.brandId !== null && entry.brandId !== ""
      ? String(entry.brandId)
      : entry && entry.brand
        ? "n:" + String(entry.brand)
        : "";

  /* Marcas disponibles dentro de la categoría activa (solo fotos) */
  function availableBrands(categoryId) {
    const map = new Map();
    galleryCategories("photo").forEach((category) => {
      if (categoryId !== "all" && category.id !== categoryId) return;
      (GALLERY_DATA[category.id] || []).forEach((entry) => {
        const value = brandValueOf(entry);
        if (!value || !entry.brand) return;
        if (!map.has(value)) map.set(value, { value: value, name: entry.brand, count: 0 });
        map.get(value).count += 1;
      });
    });
    return Array.from(map.values()).sort(
      (a, b) => b.count - a.count || a.name.localeCompare(b.name)
    );
  }

  function renderCategoryFilters() {
    if (!galleryFiltersEl) return;
    const categories = galleryCategories();
    if (!categories.length) {
      galleryFiltersEl.textContent = "";
      filterButtons = [];
      return;
    }
    /* No hay pestaña "Todas": se muestra la primera categoría disponible */
    if (!categories.some((category) => category.id === activeFilter)) {
      activeFilter = categories[0].id;
    }

    galleryFiltersEl.textContent = "";
    categories.forEach((category) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "filter";
      button.dataset.filter = category.id;
      button.textContent = pick(category.label);
      button.addEventListener("click", () => setFilter(category.id));
      galleryFiltersEl.appendChild(button);
    });

    filterButtons = $$(".filter", galleryFiltersEl);
    filterButtons.forEach((button) => {
      const active = button.dataset.filter === activeFilter;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  const isBrandMenuOpen = () => Boolean(brandMenuEl) && !brandMenuEl.hidden;

  function setBrandMenu(open) {
    if (!brandMenuEl || !brandBtnEl || !brandFilterEl) return;
    brandMenuEl.hidden = !open;
    brandBtnEl.setAttribute("aria-expanded", String(open));
    brandFilterEl.classList.toggle("is-open", open);
  }

  function updateBrandButton() {
    if (brandLabelEl) {
      const current = brandItems.find((brand) => brand.value === activeBrand);
      brandLabelEl.textContent = current ? current.name : t("gallery.allBrands");
    }
    if (!brandListEl) return;
    $$(".brand-option", brandListEl).forEach((button) => {
      const active = button.dataset.brand === activeBrand;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-checked", String(active));
    });
  }

  /* Las marcas se muestran dentro de un desplegable para no llenar la vista */
  function renderBrandFilters() {
    if (!brandFilterEl || !brandListEl) return;
    if (activeMedia === "video") {
      brandListEl.textContent = "";
      brandItems = [];
      activeBrand = "all";
      brandFilterEl.hidden = true;
      setBrandMenu(false);
      return;
    }
    const brands = availableBrands(activeFilter);
    if (activeBrand !== "all" && !brands.some((brand) => brand.value === activeBrand)) {
      activeBrand = "all";
    }
    if (!brands.length) {
      brandListEl.textContent = "";
      brandItems = [];
      brandFilterEl.hidden = true;
      setBrandMenu(false);
      return;
    }

    brandFilterEl.hidden = false;
    brandListEl.textContent = "";

    const total = brands.reduce((sum, brand) => sum + brand.count, 0);
    brandItems = [{ value: "all", name: t("gallery.allBrands"), count: total }].concat(brands);

    brandItems.forEach((brand) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "brand-option";
      button.dataset.brand = brand.value;
      button.setAttribute("role", "option");
      button.textContent = brand.name;
      button.addEventListener("click", () => {
        setBrand(brand.value);
        setBrandMenu(false);
      });
      brandListEl.appendChild(button);
    });

    updateBrandButton();
  }

  /* Imágenes estáticas que ya no existen en disco: se recuerdan para no volver a mostrarlas */
  const MISSING_KEY = "e3d:missing-images";
  const missingImages = new Set(loadMissingImages());
  let missingTimer = null;

  function loadMissingImages() {
    try {
      const raw = window.localStorage.getItem(MISSING_KEY);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list.filter((value) => typeof value === "string") : [];
    } catch (error) {
      return [];
    }
  }

  function markMissing(src) {
    if (!src || missingImages.has(src)) return;
    missingImages.add(src);
    try {
      window.localStorage.setItem(MISSING_KEY, JSON.stringify(Array.from(missingImages).slice(-500)));
    } catch (error) {
      /* almacenamiento no disponible */
    }
    if (missingTimer !== null) return;
    missingTimer = window.setTimeout(() => {
      missingTimer = null;
      refreshGallery();
    }, 400);
  }

  function collectEntries() {
    if (activeMedia === "video") return [];
    const list = [];
    galleryCategories("photo").forEach((category) => {
      if (activeFilter !== "all" && category.id !== activeFilter) return;
      (GALLERY_DATA[category.id] || []).forEach((entry) => {
        if (activeBrand !== "all" && brandValueOf(entry) !== activeBrand) return;
        if (entryMissing(entry)) return;
        list.push({ category: category, entry: entry });
      });
    });
    return list;
  }

  function buildGalleryItem(entry, category) {
    const caption = entry.label || category.label.es;
    const item = document.createElement("button");
    item.type = "button";
    item.className = "gallery-item";
    item.dataset.cat = category.id;
    item.dataset.label = category.label.es;
    item.dataset.labelEn = category.label.en;
    item.dataset.caption = caption;
    item.dataset.captionEn = entry.labelEn || caption;
    item.dataset.full = imageSrc(entry, "full");
    item.innerHTML =
      '<img loading="lazy" decoding="async">' +
      '<span class="gallery-cap"></span>' +
      '<span class="gallery-plus"><svg class="icon"><use href="#i-plus"/></svg></span>';

    const img = $("img", item);
    img.src = imageSrc(entry, "thumb");
    img.alt = entry.label ? caption + " · " + category.label.es : category.label.es;
    img.addEventListener("error", () => {
      /* Si el archivo ya no existe, se retira la tarjeta (como si se hubiera borrado) */
      item.remove();
      galleryItems = galleryItems.filter((tile) => tile !== item);
      if (entry.file) markMissing(imageSrc(entry, "full"));
    });

    const cap = $(".gallery-cap", item);
    cap.textContent = caption;
    cap.dataset.esText = caption;
    cap.dataset.en = entry.labelEn || caption;

    item.addEventListener("click", () => openLightbox(item));
    return item;
  }

  function updateMoreTile() {
    if (!moreTile) return;
    const text = $(".gallery-more-text", moreTile);
    if (text) text.textContent = t("gallery.more");
  }

  /* Las galerías administrables pueden tener cientos de imágenes: se anexan por bloques */
  function appendGalleryChunk() {
    if (!galleryGrid) return;
    if (moreTile) {
      moreTile.remove();
      moreTile = null;
    }

    pendingEntries.splice(0, GALLERY_CHUNK).forEach(({ entry, category }) => {
      const item = buildGalleryItem(entry, category);
      galleryGrid.appendChild(item);
      galleryItems.push(item);
    });

    if (pendingEntries.length) {
      moreTile = document.createElement("button");
      moreTile.type = "button";
      moreTile.className = "gallery-more";
      moreTile.innerHTML = '<span class="gallery-more-text"></span>' +
        '<svg class="icon gallery-more-arrow" aria-hidden="true"><use href="#i-chevron"/></svg>';
      updateMoreTile();
      moreTile.addEventListener("click", appendGalleryChunk);
      (moreWrapEl || galleryGrid).appendChild(moreTile);
    }
  }

  const MEDIA_KEYS = { photo: "gallery.mediaPhotos", video: "gallery.mediaVideos" };

  function renderMediaFilter() {
    if (!mediaFilterEl) return;
    if (activeMedia !== "video") activeMedia = "photo";
    $$("[data-media]", mediaFilterEl).forEach((button) => {
      const key = button.dataset.media;
      const active = key === activeMedia;
      button.textContent = t(MEDIA_KEYS[key] || MEDIA_KEYS.photo);
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  }

  function buildGallery() {
    if (!galleryGrid) return;
    galleryGrid.textContent = "";
    if (moreWrapEl) moreWrapEl.textContent = "";
    galleryItems = [];
    moreTile = null;

    if (activeMedia === "video") {
      pendingEntries = [];
      const categories = galleryCategories("video");
      if (categories.length && !categories.some((category) => category.id === activeFilter)) {
        activeFilter = categories[0].id;
      }
      const category = categories.find((item) => item.id === activeFilter) || categories[0] || null;
      const videos = category ? categoryVideos(category) : [];

      if (videos.length) {
        videos.forEach((video) => {
          const tile = buildVideoTile(category, video);
          galleryGrid.appendChild(tile);
          galleryItems.push(tile);
        });
      } else if (category && String(GALLERY_VIDEO.file || "").trim() && category === categories[0]) {
        /* Compatibilidad: video destacado definido a mano en config/gallery.js */
        const legacy = buildVideoTile(category, {
          file: GALLERY_VIDEO.file,
          poster: GALLERY_VIDEO.poster
        });
        galleryGrid.appendChild(legacy);
        galleryItems.push(legacy);
      }

      if (!galleryItems.length) {
        const empty = document.createElement("p");
        empty.className = "gallery-empty";
        empty.textContent = t("gallery.noVideos");
        galleryGrid.appendChild(empty);
      }
      galleryGrid.classList.add("is-inview");
      return;
    }

    const entries = collectEntries();

    if (!entries.length) {
      pendingEntries = [];
      const empty = document.createElement("p");
      empty.className = "gallery-empty";
      empty.textContent = t("gallery.empty");
      galleryGrid.appendChild(empty);
      galleryGrid.classList.add("is-inview");
      return;
    }

    pendingEntries = entries;
    appendGalleryChunk();
    galleryGrid.classList.add("is-inview");
  }

  function setFilter(filter) {
    activeFilter = filter || "all";
    filterButtons.forEach((button) => {
      const active = button.dataset.filter === activeFilter;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    renderBrandFilters();
    setBrandMenu(false);
    buildGallery();
  }

  function setBrand(brand) {
    activeBrand = brand || "all";
    updateBrandButton();
    buildGallery();
  }

  function setMedia(media) {
    activeMedia = media || "all";
    renderMediaFilter();
    renderCategoryFilters();
    renderBrandFilters();
    buildGallery();
  }

  /* Tarjetas del catálogo en el inicio: muestran la primera imagen de su categoría */
  function syncProductCards() {
    $$("[data-cat-img]").forEach((img) => {
      const category = GALLERY_CATEGORIES.find((item) => item.id === img.dataset.catImg);
      const entry = category && (GALLERY_DATA[category.id] || [])[0];
      if (!entry) return;

      const src = imageSrc(entry, "hero");
      if (!src || img.getAttribute("src") === src) return;
      if (!img.dataset.fallback) img.dataset.fallback = img.getAttribute("src");
      img.addEventListener(
        "error",
        () => {
          if (img.dataset.fallback) img.src = img.dataset.fallback;
        },
        { once: true }
      );
      img.src = src;
    });
  }

  refreshGallery = () => {
    renderCategoryFilters();
    renderBrandFilters();
    renderMediaFilter();
    buildGallery();
    syncProductCards();
  };

  langHooks.push(() => {
    if (!galleryGrid) return;
    $$(".gallery-item--video", galleryGrid).forEach((tile) => {
      const caption = lang === "en" ? tile.dataset.labelEn || tile.dataset.label : tile.dataset.label;
      const cap = $(".gallery-cap", tile);
      if (cap) cap.textContent = caption || "";
      if (tile.dataset.video) tile.setAttribute("aria-label", t("gallery.videoAria") + " · " + caption);
    });
    if (moreTile) updateMoreTile();
    if (galleryFiltersEl) {
      renderCategoryFilters();
      renderBrandFilters();
      renderMediaFilter();
    }
  });

  const slugifyText = (value) =>
    String(value || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

  /* Permite abrir la galería con filtros ya aplicados: galeria.html?cat=llaveros&brand=bmw */
  function applyUrlFilters() {
    if (!window.URLSearchParams) return;
    const params = new URLSearchParams(window.location.search);
    const requested = (params.get("cat") || "").trim().toLowerCase();
    const requestedBrand = (params.get("brand") || "").trim().toLowerCase();

    if (requested) {
      const bySlug = GALLERY_CATEGORIES.find((category) => category.id === requested);
      const byName = bySlug
        ? null
        : GALLERY_CATEGORIES.find(
            (category) =>
              slugifyText(category.label.es) === requested || slugifyText(category.label.en) === requested
          );
      if (bySlug) activeFilter = bySlug.id;
      else if (byName) activeFilter = byName.id;
    }
    if (requestedBrand) {
      const match = availableBrands(activeFilter).find(
        (brand) => brand.value.toLowerCase() === requestedBrand || slugifyText(brand.name) === requestedBrand
      );
      if (match) activeBrand = match.value;
    }
  }

  if (brandBtnEl) {
    brandBtnEl.addEventListener("click", () => setBrandMenu(!isBrandMenuOpen()));
    document.addEventListener("click", (event) => {
      if (!isBrandMenuOpen()) return;
      if (brandFilterEl && brandFilterEl.contains(event.target)) return;
      setBrandMenu(false);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && isBrandMenuOpen()) {
        setBrandMenu(false);
        brandBtnEl.focus();
      }
    });
  }

  if (mediaFilterEl) {
    $$("[data-media]", mediaFilterEl).forEach((button) => {
      button.addEventListener("click", () => setMedia(button.dataset.media));
    });
  }

  if (galleryGrid) {
    applyUrlFilters();
    renderCategoryFilters();
    renderBrandFilters();
    renderMediaFilter();
    buildGallery();
  }

  /* En el inicio también se sincronizan las tarjetas del catálogo */
  syncProductCards();

  /* El catálogo del panel se combina con las imágenes estáticas de config/gallery.js:
     las estáticas no tienen marca, así que solo se ven con "Todas las marcas". */
  function applyCatalog(catalog) {
    const remoteData = {};
    const remoteCategories = [];

    (catalog.categories || []).forEach((category) => {
      const slug = String(category.slug || category.id || "").trim();
      if (!slug) return;
      const nameEs = (category.name && category.name.es) || slug;
      const nameEn = (category.name && category.name.en) || nameEs;

      const entries = (category.items || [])
        .filter((item) => item && Number(item.mediaId) > 0)
        .map((item) => {
          const base = "api/image.php?m=" + encodeURIComponent(item.mediaId);
          return {
            sizes: { hero: base + "&w=900", thumb: base + "&w=520", full: base + "&w=1600" },
            label: item.name || "",
            labelEn: item.name || "",
            brand: item.brand || "",
            brandId: item.brandId === undefined ? null : item.brandId
          };
        });

      const videos = (category.videos || [])
        .filter((video) => video && video.file)
        .map((video) => ({
          id: video.id || video.file,
          file: String(video.file).replace(/^\/+/, ""),
          poster: video.poster || "",
          mime: video.mime || "video/mp4",
          size: Number(video.size) || 0
        }));

      if (!entries.length && !videos.length) return;
      remoteData[slug] = entries;
      remoteCategories.push({ id: slug, label: { es: nameEs, en: nameEn }, videos: videos });
    });

    if (!remoteCategories.length) return false;

    /* Galería: primero lo administrado en el panel y después las carpetas estáticas.
       Las categorías estáticas se fusionan con la del panel si el nombre coincide
       (así "Mantas de develación" no aparece dos veces). */
    const galleryData = {};
    const galleryCats = remoteCategories.map((category) => {
      galleryData[category.id] = remoteData[category.id].slice();
      return category;
    });

    const staticKey = (value) =>
      String(value || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, " ")
        .trim();

    const categoryIndex = new Map();
    galleryCats.forEach((category) => {
      categoryIndex.set(category.id, category.id);
      [staticKey(category.label.es), staticKey(category.label.en)].forEach((key) => {
        if (key) categoryIndex.set(key, category.id);
      });
    });

    STATIC_CATEGORIES.forEach((category) => {
      const entries = STATIC_DATA[category.id] || [];
      if (!entries.length) return;

      const nameKey = staticKey(category.label.es);
      const nameKeyEn = staticKey(category.label.en);
      const target = galleryData[category.id]
        ? category.id
        : categoryIndex.get(nameKey) || categoryIndex.get(nameKeyEn) || null;

      if (target) {
        galleryData[target] = galleryData[target].concat(entries);
        return;
      }

      galleryData[category.id] = entries.slice();
      galleryCats.push(category);
      categoryIndex.set(category.id, category.id);
      if (nameKey) categoryIndex.set(nameKey, category.id);
    });

    GALLERY_DATA = galleryData;
    GALLERY_CATEGORIES = galleryCats;
    /* El carrusel del inicio usa el mismo catálogo: si una categoría no tiene
       imágenes del panel, muestra sus imágenes estáticas en lugar de quedarse vacía */
    HERO_CATEGORIES = buildHeroCategories(galleryData, galleryCats);
    applyUrlFilters();
    refreshHero();
    refreshGallery();
    return true;
  }

  (function loadCatalog() {
    if (!window.fetch || !window.URLSearchParams) return;
    const endpoint = document.body.dataset.catalog || "api/gallery.php";
    window
      .fetch(endpoint, { cache: "no-cache", headers: { Accept: "application/json" } })
      .then((response) => (response.ok ? response.json() : null))
      .then((payload) => {
        if (payload && Array.isArray(payload.categories)) applyCatalog(payload);
      })
      .catch(() => {});
  })();


  /* Lightbox */
  const lightbox = $("#lightbox");
  const lightboxImg = $("#lightboxImg");
  const lightboxVideo = $("#lightboxVideo");
  const lightboxStage = $("#lightboxStage");
  const lightboxTools = $("#lightboxTools");
  const lightboxZoomIn = $("#lightboxZoomIn");
  const lightboxZoomOut = $("#lightboxZoomOut");
  const lightboxZoomReset = $("#lightboxZoomReset");
  const lightboxZoomLevel = $("#lightboxZoomLevel");
  const lightboxCat = $("#lightboxCat");
  const lightboxCap = $("#lightboxCap");
  const lightboxCount = $("#lightboxCount");
  const lightboxClose = $("#lightboxClose");
  const lightboxPrev = $("#lightboxPrev");
  const lightboxNext = $("#lightboxNext");
  let currentItems = [];
  let currentIndex = 0;
  let lastFocused = null;

  /* Zoom y desplazamiento de la imagen ampliada */
  const ZOOM_MIN = 1;
  const ZOOM_MAX = 4;
  const ZOOM_STEP = 0.5;
  let zoomLevel = 1;
  let panX = 0;
  let panY = 0;
  let dragging = false;
  let dragStartX = 0;
  let dragStartY = 0;
  let panStartX = 0;
  let panStartY = 0;

  const currentIsVideo = () => Boolean(currentItems[currentIndex] && currentItems[currentIndex].dataset.video);

  /* Tamaño real que ocupa la imagen dentro del visor (object-fit: contain) */
  const paintedSize = () => {
    if (!lightboxStage || !lightboxImg) return { w: 0, h: 0 };
    const stageW = lightboxStage.clientWidth;
    const stageH = lightboxStage.clientHeight;
    const naturalW = lightboxImg.naturalWidth;
    const naturalH = lightboxImg.naturalHeight;
    if (!naturalW || !naturalH) return { w: stageW, h: stageH };
    const fit = Math.min(stageW / naturalW, stageH / naturalH);
    return { w: naturalW * fit, h: naturalH * fit };
  };

  const panLimits = () => {
    if (!lightboxStage || zoomLevel <= ZOOM_MIN) return { x: 0, y: 0 };
    const painted = paintedSize();
    return {
      x: Math.max(0, (painted.w * zoomLevel - lightboxStage.clientWidth) / 2),
      y: Math.max(0, (painted.h * zoomLevel - lightboxStage.clientHeight) / 2)
    };
  };

  function applyZoom() {
    const limits = panLimits();
    panX = Math.max(-limits.x, Math.min(limits.x, panX));
    panY = Math.max(-limits.y, Math.min(limits.y, panY));
    if (zoomLevel <= ZOOM_MIN) {
      panX = 0;
      panY = 0;
    }
    if (lightboxImg) {
      lightboxImg.style.transform =
        "translate3d(" + panX + "px, " + panY + "px, 0) scale(" + zoomLevel + ")";
    }
    if (lightboxStage) lightboxStage.classList.toggle("is-zoomed", zoomLevel > ZOOM_MIN);
    if (lightboxZoomLevel) lightboxZoomLevel.textContent = Math.round(zoomLevel * 100) + "%";
    if (lightboxZoomOut) lightboxZoomOut.disabled = zoomLevel <= ZOOM_MIN;
    if (lightboxZoomIn) lightboxZoomIn.disabled = zoomLevel >= ZOOM_MAX;
  }

  function setZoom(next) {
    zoomLevel = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Number(next) || ZOOM_MIN));
    applyZoom();
  }

  function resetZoom() {
    zoomLevel = ZOOM_MIN;
    panX = 0;
    panY = 0;
    dragging = false;
    if (lightboxStage) lightboxStage.classList.remove("is-dragging");
    applyZoom();
  }

  function stopLightboxVideo() {
    if (!lightboxVideo) return;
    lightboxVideo.pause();
    lightboxVideo.hidden = true;
    lightboxVideo.removeAttribute("src");
    lightboxVideo.load();
  }

  const visibleGallery = () => galleryItems.filter((item) => !item.hidden);

  function renderLightbox() {
    const item = currentItems[currentIndex];
    if (!item || !lightboxImg) return;

    const label = lang === "en" ? item.dataset.labelEn || item.dataset.label : item.dataset.label;
    const caption = lang === "en" ? item.dataset.captionEn || item.dataset.caption : item.dataset.caption;
    if (lightboxCat) lightboxCat.textContent = label || "";
    if (lightboxCap) lightboxCap.textContent = caption || "";
    if (lightboxCount) lightboxCount.textContent = currentIndex + 1 + " / " + currentItems.length;

    resetZoom();

    if (item.dataset.video) {
      lightboxImg.hidden = true;
      lightboxImg.removeAttribute("src");
      if (lightboxTools) lightboxTools.hidden = true;
      if (lightboxVideo) {
        lightboxVideo.hidden = false;
        lightboxVideo.src = item.dataset.video;
      }
      return;
    }

    stopLightboxVideo();
    if (lightboxTools) lightboxTools.hidden = false;

    const img = $("img", item);
    lightboxImg.hidden = false;
    lightboxImg.src = item.dataset.full || (img ? img.getAttribute("src") : "");
    lightboxImg.alt = img ? img.alt || "" : "";
  }

  function openLightbox(item) {
    if (!lightbox) return;
    lastFocused = document.activeElement;
    currentItems = visibleGallery();
    currentIndex = Math.max(0, currentItems.indexOf(item));
    renderLightbox();
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    body.classList.add("lightbox-open");
    window.setTimeout(() => lightboxClose && lightboxClose.focus(), 90);
  }

  function closeLightbox() {
    if (!lightbox) return;
    stopLightboxVideo();
    resetZoom();
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    body.classList.remove("lightbox-open");
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  }

  function stepLightbox(direction) {
    if (!currentItems.length) return;
    currentIndex = (currentIndex + direction + currentItems.length) % currentItems.length;
    renderLightbox();
  }

  function endDrag() {
    dragging = false;
    if (lightboxStage) lightboxStage.classList.remove("is-dragging");
  }

  if (lightboxStage) {
    lightboxStage.addEventListener("pointerdown", (event) => {
      if (currentIsVideo() || zoomLevel <= ZOOM_MIN) return;
      dragging = true;
      dragStartX = event.clientX;
      dragStartY = event.clientY;
      panStartX = panX;
      panStartY = panY;
      lightboxStage.classList.add("is-dragging");
      if (typeof lightboxStage.setPointerCapture === "function") {
        lightboxStage.setPointerCapture(event.pointerId);
      }
      event.preventDefault();
    });

    lightboxStage.addEventListener("pointermove", (event) => {
      if (!dragging) return;
      const limits = panLimits();
      panX = Math.max(-limits.x, Math.min(limits.x, panStartX + event.clientX - dragStartX));
      panY = Math.max(-limits.y, Math.min(limits.y, panStartY + event.clientY - dragStartY));
      applyZoom();
    });

    lightboxStage.addEventListener("pointerup", endDrag);
    lightboxStage.addEventListener("pointercancel", endDrag);

    lightboxStage.addEventListener("dblclick", () => {
      if (currentIsVideo()) return;
      setZoom(zoomLevel > ZOOM_MIN ? ZOOM_MIN : 2);
    });

    lightboxStage.addEventListener(
      "wheel",
      (event) => {
        if (!lightbox || !lightbox.classList.contains("is-open") || currentIsVideo()) return;
        event.preventDefault();
        setZoom(zoomLevel + (event.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP));
      },
      { passive: false }
    );
  }

  if (lightboxZoomIn) lightboxZoomIn.addEventListener("click", () => setZoom(zoomLevel + ZOOM_STEP));
  if (lightboxZoomOut) lightboxZoomOut.addEventListener("click", () => setZoom(zoomLevel - ZOOM_STEP));
  if (lightboxZoomReset) lightboxZoomReset.addEventListener("click", resetZoom);

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightboxPrev) lightboxPrev.addEventListener("click", () => stepLightbox(-1));
  if (lightboxNext) lightboxNext.addEventListener("click", () => stepLightbox(1));
  const lightboxBackdrop = $("[data-close-lightbox]");
  if (lightboxBackdrop) lightboxBackdrop.addEventListener("click", closeLightbox);

  /* Contactos de venta (config/advisors.js) */
  const advisorList = $("#advisorList");
  const ADVISORS = Array.isArray(window.E3D_ADVISORS) ? window.E3D_ADVISORS : [];
  const ALL_CONTACTS = ADVISORS.filter((advisor) => advisor.name);
  const OFFICE_CONTACTS = ALL_CONTACTS.filter((advisor) => advisor.office);
  const ADVISOR_LIST = ALL_CONTACTS.filter((advisor) => !advisor.office);

  const waDigits = (value) => String(value || "").replace(/\D/g, "");
  const advisorPhone = (advisor) => (waDigits(advisor.phone).length >= 10 ? advisor.phone : "");
  const advisorWhatsapp = (advisor) => {
    const direct = waDigits(advisor.whatsapp);
    if (direct.length >= 10) return direct;
    const fallback = waDigits(advisor.phone);
    return fallback.length >= 10 ? fallback : "";
  };
  const NAME_TITLES = /^(lic|ing|dr|dra|mtro|mtra|cp|c)\.?\s+/i;
  const stripTitle = (value) => String(value || "").replace(NAME_TITLES, "").trim();
  const firstName = (value) => stripTitle(value).split(/\s+/)[0] || "";

  const FLAGS = {
    mx: { src: "images/es-mx.png", altEs: "Bandera de México", altEn: "Mexico flag", label: "contact.mexico" },
    us: { src: "images/en-us.png", altEs: "Bandera de Estados Unidos", altEn: "United States flag", label: "contact.usa" }
  };

  function advisorCard(advisor) {
    const item = document.createElement("li");
    item.className = "advisor-card" + (advisor.office ? " advisor-card--office" : "");
    item.innerHTML =
      '<span class="advisor-avatar" aria-hidden="true"><svg class="icon"><use href="#i-user"/></svg></span>' +
      '<div class="advisor-body"><strong></strong>' +
      '<span class="advisor-meta advisor-area"><svg class="icon"><use href="#i-pin"/></svg><span></span></span>' +
      '<span class="advisor-meta advisor-phone"><svg class="icon"><use href="#i-phone"/></svg><span></span></span>' +
      '<span class="advisor-meta advisor-mail"><svg class="icon"><use href="#i-mail"/></svg><span></span></span>' +
      '<span class="advisor-flags"></span></div>' +
      '<a class="advisor-wa" target="_blank" rel="noopener noreferrer"><svg class="icon"><use href="#i-whatsapp"/></svg><span></span></a>';

    $("strong", item).textContent = advisor.name || "";

    const area = pick(advisor.areas);
    const areaRow = $(".advisor-area", item);
    if (area && areaRow) $("span", areaRow).textContent = area;
    else if (areaRow) areaRow.remove();

    const phone = advisorPhone(advisor);
    const phoneRow = $(".advisor-phone", item);
    if (phone && phoneRow) $("span", phoneRow).textContent = phone;
    else if (phoneRow) phoneRow.remove();

    const mailRow = $(".advisor-mail", item);
    if (advisor.email && mailRow) $("span", mailRow).textContent = advisor.email;
    else if (mailRow) mailRow.remove();

    const flagRow = $(".advisor-flags", item);
    (advisor.international ? ["mx", "us"] : ["mx"]).forEach((code) => {
      const flag = FLAGS[code];
      if (!flag || !flagRow) return;
      const chip = document.createElement("span");
      chip.className = "advisor-flag";
      chip.title = t(flag.label);
      chip.innerHTML = '<img alt=""><span></span>';
      const img = $("img", chip);
      img.src = flag.src;
      img.alt = lang === "en" ? flag.altEn : flag.altEs;
      $("span", chip).textContent = t(flag.label);
      flagRow.appendChild(chip);
    });

    const waLink = $(".advisor-wa", item);
    const waNumber = advisorWhatsapp(advisor);
    if (waLink && waNumber) {
      const prefill = t("chat.whatsappPrefill")
        .replace("{name}", firstName(advisor.name))
        .replace("{need}", t("chat.whatsappNeed"));
      waLink.href = "https://wa.me/" + waNumber + "?text=" + encodeURIComponent(prefill);
      waLink.setAttribute("aria-label", t("chat.whatsappAria").replace("{name}", advisor.name));
      $("span", waLink).textContent = t("advisors.whatsapp");
    } else if (waLink) {
      waLink.remove();
    }

    return item;
  }

  function advisorGroup(labelKey, contacts) {
    if (!advisorList || !contacts.length) return;
    if (labelKey) {
      const group = document.createElement("li");
      group.className = "advisor-group";
      const label = document.createElement("span");
      label.className = "advisor-group-label";
      label.textContent = t(labelKey);
      group.appendChild(label);
      advisorList.appendChild(group);
    }
    contacts.forEach((advisor) => advisorList.appendChild(advisorCard(advisor)));
  }

  function renderAdvisors() {
    if (!advisorList) return;
    advisorList.textContent = "";
    advisorGroup("advisors.officeKicker", OFFICE_CONTACTS);
    advisorGroup(null, ADVISOR_LIST);
  }

  renderAdvisors();
  langHooks.push(renderAdvisors);

  /* Chat con IA (DeepSeek a través de server/) */
  const chat = $("#chat");
  const chatLauncher = $("#chatLauncher");
  const chatPanel = $("#chatPanel");
  const chatClose = $("#chatClose");
  const chatForm = $("#chatForm");
  const chatInput = $("#chatInput");
  const chatBody = $("#chatBody");
  const chatTyping = $("#chatTyping");
  const chatWelcome = $("#chatWelcome");
  const chatStamp = $(".chat-stamp", chatBody || document);
  const chatStatus = $("#chatStatus");
  const chatStatusText = $("#chatStatusText");
  const chatQuick = $("#chatQuick");
  const chatQuickTitle = $("#chatQuickTitle");
  const chatQuickList = $("#chatQuickList");
  let firstOpen = true;
  let chatSending = false;
  let chatIntent = null;
  let awaitingDetail = false;
  let quickMode = null;
  const CHAT_HISTORY = [];
  const CHAT_MAX_HISTORY = 10;
  const chatEndpoints = [
    "/api/chat/index.php",
    "/api/chat",
    "/api/chat/",
    "http://127.0.0.1:3000/api/chat",
    "http://localhost:3000/api/chat"
  ];
  let chatEndpoint = null;
  const KNOWLEDGE = window.E3D_KNOWLEDGE || {};

  const normalizeText = (value) =>
    String(value || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, " ")
      .trim();

  const COMPANY = KNOWLEDGE.company || {};
  const PRODUCTS = Array.isArray(KNOWLEDGE.products) ? KNOWLEDGE.products : [];
  const FAQ = Array.isArray(KNOWLEDGE.faq) ? KNOWLEDGE.faq : [];

  /* ---------- Respaldo local: respuestas sin IA ---------- */
  const STOP_WORDS = new Set([
    "para", "con", "los", "las", "del", "por", "que", "una", "unos", "unas", "como", "mas",
    "sin", "sus", "este", "esta", "desde", "sobre", "the", "and", "for", "with", "your", "our"
  ]);

  const toWords = (value) =>
    normalizeText(value)
      .split(/[^a-z0-9ñ]+/)
      .filter((word) => word.length >= 3 && !STOP_WORDS.has(word));

  const findProduct = (text) => {
    let best = null;
    let bestScore = 0;
    PRODUCTS.forEach((product) => {
      const tokens = new Set(toWords(pick(product.name)).concat(toWords(product.id)));
      let score = 0;
      tokens.forEach((token) => {
        if (text.includes(token)) score += 1;
      });
      if (score > bestScore) {
        bestScore = score;
        best = product;
      }
    });
    return bestScore >= 1 ? best : null;
  };

  const findFaq = (text) => {
    let best = null;
    let bestScore = 0;
    FAQ.forEach((entry) => {
      const tokens = new Set(toWords(pick(entry.q)));
      let score = 0;
      tokens.forEach((token) => {
        if (text.includes(token)) score += 1;
      });
      if (score > bestScore) {
        bestScore = score;
        best = entry;
      }
    });
    return bestScore >= 2 ? best : null;
  };

  const firstSentence = (value) => {
    const content = String(value || "").trim();
    const cut = content.search(/[.!?]\s/);
    return cut > 0 ? content.slice(0, cut + 1) : content;
  };

  const productList = () =>
    PRODUCTS.map((product) => "• " + pick(product.name) + " — " + firstSentence(pick(product.summary))).join("\n");

  /* Idioma del visitante: con la página en inglés —o si escribe en inglés—
     el chat solo ofrece a los contactos internacionales (hablan inglés). */
  const EN_WORDS = new Set([
    "the", "this", "that", "these", "please", "hello", "hi", "hey", "thanks", "thank", "need", "want",
    "would", "like", "quote", "prices", "price", "cost", "shipping", "delivery", "order", "orders",
    "product", "products", "advisor", "advisors", "sales", "salesperson", "email", "phone", "number",
    "speak", "talking", "talk", "call", "chat", "english", "spanish", "how", "much", "can", "do",
    "does", "is", "are", "you", "your", "we", "our", "my", "me", "i", "to", "of", "for", "with",
    "and", "about", "someone", "anyone", "who", "what", "where", "which", "catalog", "catalogue"
  ]);
  const ES_WORDS = new Set([
    "hola", "buenos", "buenas", "dias", "tardes", "noches", "quiero", "necesito", "hablar",
    "asesor", "asesores", "vendedor", "precio", "precios", "cotizar", "cotizacion", "cuanto",
    "cuesta", "cuestan", "producto", "productos", "catalogo", "gracias", "correo", "telefono",
    "numero", "con", "para", "por", "una", "uno", "los", "las", "del", "que", "como", "donde",
    "cuando", "puedo", "puede", "tengo", "esta", "estoy", "estan", "favor", "informacion",
    "oficina", "oficinas", "hablan", "ingles", "espanol", "envian", "hacen", "manejan", "me", "mi"
  ]);
  const looksEnglish = (value) => {
    const words = new Set(normalizeText(value).split(/[^a-z0-9ñ]+/).filter(Boolean));
    let english = 0;
    let spanish = 0;
    words.forEach((word) => {
      if (EN_WORDS.has(word)) english += 1;
      if (ES_WORDS.has(word)) spanish += 1;
    });
    return english >= 2 && english > spanish;
  };
  const chatIsEnglish = () => {
    if (lang === "en") return true;
    const said = CHAT_HISTORY.filter((entry) => entry.role === "user")
      .map((entry) => normalizeText(entry.content))
      .filter((text) => /[a-z]{3}/.test(text));
    return said.length ? looksEnglish(said[said.length - 1]) : false;
  };
  const contactsForLanguage = () => {
    if (!chatIsEnglish()) return ALL_CONTACTS;
    const international = ALL_CONTACTS.filter((advisor) => advisor.international);
    return international.length ? international : ALL_CONTACTS;
  };
  const activeAdvisors = () => contactsForLanguage();

  /* Respuestas de asesores en el idioma del visitante, aunque el sitio esté en español. */
  const ct = (key) => (chatIsEnglish() && I18N.en && I18N.en[key]) || t(key);

  const advisorAreas = (advisor) => {
    const areas = advisor.areas;
    if (!areas) return "";
    if (typeof areas === "string") return areas;
    return (chatIsEnglish() && areas.en) || areas.es || areas.en || "";
  };

  const advisorLines = (contacts) =>
    (contacts || activeAdvisors()).map((advisor) => {
      const contact = [advisorPhone(advisor), advisor.email].filter(Boolean).join(" · ");
      const areas = advisorAreas(advisor);
      return "• " + advisor.name + (areas ? " (" + areas + ")" : "") + (contact ? " — " + contact : "");
    }).join("\n");

  const advisorContactReply = (advisor) => {
    const phone = advisorPhone(advisor);
    const areas = advisorAreas(advisor);
    const lines = [ct("chat.advisorFound").replace("{name}", advisor.name)];
    if (areas) lines.push(ct("chat.advisorAreas") + ": " + areas);
    lines.push(ct("chat.advisorPhone") + ": " + (phone || ct("chat.advisorPhonePending")));
    if (advisor.email) lines.push(ct("chat.advisorEmail") + ": " + advisor.email);
    lines.push("");
    lines.push(
      advisorWhatsapp(advisor)
        ? ct("chat.advisorWhatsapp")
        : ct("chat.advisorNoWhatsapp").replace("{name}", firstName(advisor.name))
    );
    return lines.join("\n");
  };

  const nameTokens = (value) => toWords(stripTitle(value));

  const findAdvisor = (text, contacts) => {
    let best = null;
    let bestScore = 0;
    (contacts || ALL_CONTACTS).forEach((advisor) => {
      let score = 0;
      nameTokens(advisor.name).forEach((token, index) => {
        if (new RegExp("\\b" + token + "\\b").test(text)) score += index === 0 ? 3 : 1;
      });
      if (score > bestScore) {
        bestScore = score;
        best = advisor;
      }
    });
    return bestScore >= 1 ? best : null;
  };

  const MATCH = {
    greeting: /\b(hola|buen dia|buenos dias|buenas tardes|buenas noches|hey|hi|hello|saludos|quien eres|quienes son)\b/,
    thanks: /\b(gracias|thanks|thank you)\b/,
    bye: /\b(adios|hasta luego|bye|goodbye|nos vemos)\b/,
    advisor:
      /\b(asesor\w*|vendedor\w*|humano|persona|alguien|whats\w*|telefon\w*|phone\w*|celular|movil|numeros?|contact\w*|comunicar|llamar|llamada|marcar|advisor\w*|salesperson|talk\w*|speak\w*|call\w*|chat\w*)\b/,
    pricing: /\b(cotiz\w*|precio\w*|cuanto|cuesta\w*|presupuesto|quote|price|cost\w*)\b/,
    catalog:
      /\b(producto\w*|catalogo|categoria\w*|maneja\w*|vende\w*|ofrece\w*|servicios|que hacen|catalog|products)\b/,
    process: /\b(proceso|pasos|como funciona|como trabajan|fabricacion|entrega|process|steps)\b/,
    coverage:
      /\b(cobertura|donde estan|ubicacion|direccion|oficina|planta\w*|envian|envio|shipping|location|address|where)\b/,
    manufacturing: /\b(manufactura|manufactur\w*|inyeccion|inyectad\w*|molde\w*|injection|molding|mould)\b/,
    about: /\b(empresa|compania|historia|sobre ustedes|about|company)\b/
  };

  const catalogReply = () =>
    t("chat.catalogIntro") + "\n" + productList() + "\n\n" + t("chat.catalogOutro");

  const advisorRequested = (text) => MATCH.advisor.test(text) || Boolean(findAdvisor(text));

  function localReply(message) {
    const text = normalizeText(message);

    if (MATCH.greeting.test(text) && text.length < 44) return t("chat.greetReply") + "\n\n" + t("chat.catalogOutro");
    if (MATCH.bye.test(text) && text.length < 30) return t("chat.byeReply");
    if (MATCH.thanks.test(text) && text.length < 30) return t("chat.thanksReply");

    const wantsAdvisor = advisorRequested(text);
    const contacts = activeAdvisors();
    const namedAdvisor = wantsAdvisor ? findAdvisor(text, ALL_CONTACTS) : null;
    if (namedAdvisor) {
      if (chatIsEnglish() && !namedAdvisor.international) {
        return ct("chat.advisorEnglishOnly") + "\n\n" + advisorLines(contacts) + "\n\n" + ct("chat.advisorMore");
      }
      return advisorContactReply(namedAdvisor);
    }
    if (wantsAdvisor) {
      if (!contacts.length) return ct("chat.noAdvisor");
      return ct("chat.advisorReply") + "\n\n" + advisorLines(contacts) + "\n\n" + ct("chat.advisorMore");
    }

    const product = findProduct(text);
    const contextProduct =
      !product && chatIntent && chatIntent.product
        ? PRODUCTS.find((entry) => pick(entry.name) === chatIntent.product)
        : null;
    const target = product || contextProduct;

    if (MATCH.pricing.test(text)) {
      return (
        (target ? pick(target.summary) + "\n\n" : "") +
        pick(COMPANY.pricing) +
        "\n\n" +
        pick(COMPANY.responseTime) +
        "\n\n" +
        t("chat.advisorAsk")
      );
    }
    if (MATCH.manufacturing.test(text)) return t("chat.manufacturingReply") + "\n\n" + t("chat.advisorAsk");
    if (MATCH.catalog.test(text)) return catalogReply();
    if (MATCH.process.test(text)) return pick(COMPANY.process) + "\n\n" + t("chat.advisorAsk");
    if (MATCH.coverage.test(text)) {
      return (
        pick(COMPANY.coverage) +
        "\n\n" +
        t("chat.officeLine") +
        ": " +
        (COMPANY.office || "") +
        "\n" +
        t("chat.emailsLine") +
        ": " +
        (COMPANY.emails || []).join(" · ")
      );
    }
    if (MATCH.about.test(text)) return pick(COMPANY.about) + "\n\n" + pick(COMPANY.coverage);
    if (target) return pick(target.summary) + "\n\n" + t("chat.advisorAsk");

    const faq = findFaq(text);
    if (faq) return pick(faq.a) + "\n\n" + t("chat.advisorAsk");

    return t("chat.fallback") + "\n\n" + productList() + "\n\n" + t("chat.advisorAsk");
  }

  /* Contexto que se precarga en el mensaje de WhatsApp del asesor */
  function intentNeed() {
    if (!chatIntent) return "";
    const parts = [];
    if (chatIntent.kind === "quote") {
      parts.push(
        chatIntent.product
          ? t("chat.needQuoteProduct").replace("{product}", chatIntent.product)
          : t("chat.needQuote")
      );
    } else if (chatIntent.kind === "catalog") {
      parts.push(t("chat.needCatalog"));
    } else if (chatIntent.kind === "advisor") {
      parts.push(t("chat.needAdvisor"));
    }
    if (chatIntent.detail) parts.push(t("chat.needDetail").replace("{detail}", chatIntent.detail));
    return parts.join(" ").slice(0, 300);
  }

  function whatsappNeed(message) {
    const fromIntent = intentNeed();
    if (fromIntent) return fromIntent;

    const clean = String(message || "").replace(/\s+/g, " ").trim();
    const users = CHAT_HISTORY.filter((entry) => entry.role === "user")
      .map((entry) => entry.content.replace(/\s+/g, " ").trim())
      .filter(Boolean);
    if (clean && users[users.length - 1] !== clean) users.push(clean);

    const candidates = (clean ? [clean] : []).concat(users.slice().reverse());
    const topic = candidates.find(
      (text) => text.length > 18 && !MATCH.advisor.test(normalizeText(text))
    );
    if (topic) return topic.slice(0, 180);

    const product = findProduct(normalizeText(clean || users[users.length - 1] || ""));
    return product ? pick(product.name) : ct("chat.whatsappNeed");
  }

  function whatsappActions(advisors, need) {
    return advisors
      .map((advisor) => {
        const digits = advisorWhatsapp(advisor);
        if (!digits) return null;
        const prefill = ct("chat.whatsappPrefill")
          .replace("{name}", firstName(advisor.name))
          .replace("{need}", need);
        return {
          label: advisor.name,
          href: "https://wa.me/" + digits + "?text=" + encodeURIComponent(prefill)
        };
      })
      .filter(Boolean);
  }

  function advisorActions(message) {
    const text = normalizeText(message);
    if (!advisorRequested(text)) return [];

    const contacts = activeAdvisors();
    const specific = findAdvisor(text, ALL_CONTACTS);
    const allowed = specific && (!chatIsEnglish() || specific.international) ? specific : null;
    return whatsappActions(allowed ? [allowed] : contacts, whatsappNeed(message));
  }

  /* ---------- Conexión con el asistente ---------- */
  const buildContext = () => ({
    company: COMPANY,
    products: PRODUCTS,
    faq: FAQ,
    advisors: contactsForLanguage(),
    intent: chatIntent
  });

  let assistantState = { state: "unknown", reason: null };
  let assistantNoticeShown = false;
  let lastProbeAt = 0;

  async function probeAssistant() {
    lastProbeAt = Date.now();
    const probeLog = [];
    for (let index = 0; index < chatEndpoints.length; index += 1) {
      const endpoint = chatEndpoints[index];
      try {
        const response = await fetch(endpoint, { method: "GET", headers: { Accept: "application/json" } });
        if (!response.ok) {
          probeLog.push(endpoint + " → HTTP " + response.status);
          continue;
        }
        const data = await response.json().catch(() => null);
        if (!data || data.ok !== true) {
          probeLog.push(endpoint + " → respuesta inesperada (¿es HTML?)");
          continue;
        }
        chatEndpoint = endpoint;
        assistantState = data.hasKey
          ? { state: "ai", reason: null }
          : { state: "local", reason: "missing_api_key" };
        return assistantState;
      } catch (error) {
        probeLog.push(endpoint + " → " + (error && error.message ? error.message : "sin conexión"));
      }
    }
    /* Queda visible en la consola del navegador para diagnosticar el hosting. */
    window.E3D_CHAT_DEBUG = probeLog;
    if (probeLog.length) console.warn("[chat] servidor del asistente no disponible:\n" + probeLog.join("\n"));
    assistantState = { state: "local", reason: "server_offline" };
    return assistantState;
  }

  async function ensureAssistant() {
    if (assistantState.state === "ai" && chatEndpoint) return assistantState;
    if (Date.now() - lastProbeAt < 15000) return assistantState;
    return probeAssistant();
  }

  const reasonText = (reason) => {
    const keys = {
      server_offline: "chat.reasonOffline",
      missing_api_key: "chat.reasonMissingKey",
      invalid_key: "chat.reasonInvalidKey",
      insufficient_balance: "chat.reasonBalance",
      rate_limited: "chat.reasonRate",
      timeout: "chat.reasonTimeout",
      upstream_error: "chat.reasonUpstream",
      php_curl_missing: "chat.reasonCurl",
      bad_request: "chat.reasonHostBlocked",
      empty_message: "chat.reasonHostBlocked",
      wrong_endpoint: "chat.reasonEndpoint",
      empty_reply: "chat.reasonEndpoint",
      method_not_allowed: "chat.reasonEndpoint"
    };
    return t(keys[reason] || "chat.reasonOffline");
  };

  function updateChatStatus() {
    if (!chatStatus || !chatStatusText) return;
    const isLocal = assistantState.state !== "ai";
    chatStatus.classList.toggle("is-local", isLocal);
    chatStatus.classList.toggle("is-ai", !isLocal);
    if (isLocal && assistantState.state === "local") {
      chatStatus.setAttribute("title", reasonText(assistantState.reason));
    } else {
      chatStatus.removeAttribute("title");
    }
    chatStatusText.textContent = isLocal ? t("chat.statusLocal") : t("chat.statusAi");
  }

  const localNotice = () => t("chat.localNotice").replace("{reason}", reasonText(assistantState.reason));

  async function askAssistant(message) {
    await ensureAssistant();

    const payload = {
      lang,
      message,
      history: CHAT_HISTORY.slice(-CHAT_MAX_HISTORY),
      context: buildContext()
    };
    const candidates = chatEndpoint
      ? [chatEndpoint].concat(chatEndpoints.filter((url) => url !== chatEndpoint))
      : chatEndpoints;
    let lastError = null;

    for (let index = 0; index < candidates.length; index += 1) {
      try {
        const response = await fetch(candidates[index], {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const data = await response.json().catch(() => null);

        if (!response.ok) {
          lastError = (data && data.error) || "upstream_error";
          console.warn("[chat] POST " + candidates[index] + " → " + response.status + " (" + lastError + ")");
          if (lastError === "missing_api_key" || lastError === "invalid_key" || lastError === "insufficient_balance") break;
          continue;
        }
        /* Un endpoint que responde con el estado (ok/hasKey) en lugar de la
           respuesta suele ser una redirección del servidor: probamos el siguiente. */
        if (data && data.ok === true && !data.reply) {
          lastError = "wrong_endpoint";
          console.warn("[chat] POST " + candidates[index] + " → respuesta de estado, no de chat");
          continue;
        }
        if (data && typeof data.reply === "string" && data.reply.trim()) {
          chatEndpoint = candidates[index];
          assistantState = { state: "ai", reason: null };
          updateChatStatus();
          return data.reply.trim();
        }
        lastError = lastError || "empty_reply";
      } catch (error) {
        lastError = lastError || "server_offline";
        console.warn("[chat] POST " + candidates[index] + " → " + error.message);
      }
    }

    assistantState = { state: "local", reason: lastError || assistantState.reason || "server_offline" };
    updateChatStatus();
    return localReply(message);
  }

  const scrollChat = () => {
    if (chatBody) chatBody.scrollTop = chatBody.scrollHeight;
  };

  const insertChat = (element) => {
    if (!chatBody || !element) return;
    if (chatStamp && chatStamp.parentNode === chatBody) {
      chatBody.insertBefore(element, chatStamp);
    } else {
      chatBody.appendChild(element);
    }
  };

  /* ---------- Opciones iniciales (contexto preciso para el asesor) ---------- */
  const QUICK_START = [
    { id: "quote", key: "chat.quickQuote" },
    { id: "catalog", key: "chat.quickCatalog" },
    { id: "advisor", key: "chat.quickAdvisor" },
    { id: "other", key: "chat.quickOther" }
  ];
  const QUICK_CORE_PRODUCTS = [
    "emblemas",
    "llaveros",
    "portaplacas",
    "tapetes",
    "parasoles",
    "perfumeros",
    "pines",
    "portadocumentos"
  ];

  const quickProducts = () =>
    QUICK_CORE_PRODUCTS.map((id) => PRODUCTS.find((product) => product.id === id)).filter(Boolean);

  function renderQuick(title, options) {
    if (!chatQuick || !chatQuickTitle || !chatQuickList) return;
    chatQuickTitle.textContent = title;
    chatQuickList.textContent = "";
    options.forEach((option) => {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "chat-chip" + (option.primary ? " is-primary" : "");
      chip.textContent = option.label;
      chip.addEventListener("click", option.onSelect);
      chatQuickList.appendChild(chip);
    });
    chatQuick.hidden = false;
  }

  function hideQuick() {
    quickMode = null;
    if (chatQuick) chatQuick.hidden = true;
  }

  const say = (text, fromUser, actions) => {
    addChatBubble(text, fromUser, actions);
    CHAT_HISTORY.push({ role: fromUser ? "user" : "assistant", content: text });
  };

  function showQuickStart() {
    quickMode = "start";
    renderQuick(
      t("chat.quickTitle"),
      QUICK_START.map((option) => ({
        label: t(option.key),
        primary: option.id === "quote",
        onSelect: () => chooseQuick(option.id)
      }))
    );
  }

  function showQuickProducts() {
    quickMode = "product";
    const options = quickProducts().map((product) => ({
      label: pick(product.name),
      onSelect: () => chooseProduct(product)
    }));
    options.push({ label: t("chat.quickOther"), onSelect: () => askDetail("chat.quoteOtherAsk") });
    renderQuick(t("chat.quickProduct"), options);
  }

  function askDetail(promptKey) {
    hideQuick();
    awaitingDetail = true;
    say(t(promptKey), false);
  }

  function chooseQuick(id) {
    hideQuick();
    say(t(QUICK_START.find((option) => option.id === id).key), true);

    if (id === "quote") {
      chatIntent = { kind: "quote", product: "", detail: "" };
      awaitingDetail = false;
      say(t("chat.quoteAsk"), false);
      showQuickProducts();
      return;
    }
    if (id === "catalog") {
      chatIntent = { kind: "catalog", product: "", detail: "" };
      awaitingDetail = false;
      say(catalogReply(), false);
      return;
    }
    if (id === "advisor") {
      chatIntent = { kind: "advisor", product: "", detail: "" };
      awaitingDetail = false;
      const contacts = activeAdvisors();
      const reply = contacts.length
        ? ct("chat.advisorReply") + "\n\n" + advisorLines(contacts) + "\n\n" + ct("chat.advisorMore")
        : ct("chat.noAdvisor");
      say(reply, false, whatsappActions(contacts, whatsappNeed("")));
      return;
    }

    chatIntent = { kind: "other", product: "", detail: "" };
    askDetail("chat.otherAsk");
  }

  function chooseProduct(product) {
    hideQuick();
    const name = pick(product.name);
    chatIntent = { kind: "quote", product: name, detail: "" };
    awaitingDetail = true;
    say(name, true);
    say(
      [
        t("chat.quoteSelected").replace("{product}", name),
        pick(product.summary),
        pick(COMPANY.pricing),
        t("chat.quoteDetail")
      ].join("\n\n"),
      false
    );
  }

  function openChat() {
    if (!chat || !chatLauncher || !chatPanel) return;
    setMenu(false);
    closeAllDropdowns();
    chat.classList.add("is-open");
    chatLauncher.setAttribute("aria-expanded", "true");
    chatLauncher.setAttribute("aria-label", t("chat.close"));
    chatPanel.setAttribute("aria-hidden", "false");

    if (firstOpen) {
      firstOpen = false;
      CHAT_HISTORY.push({ role: "assistant", content: t("chat.welcome") });
      if (chatWelcome) chatWelcome.hidden = true;
      if (chatTyping) chatTyping.hidden = false;
      scrollChat();
      window.setTimeout(() => {
        if (chatTyping) chatTyping.hidden = true;
        if (chatWelcome) chatWelcome.hidden = false;
        scrollChat();
        if (!chatIntent && !quickMode) showQuickStart();
      }, 900);
    }

    if (!assistantNoticeShown) {
      ensureAssistant().then(() => {
        updateChatStatus();
        if (assistantState.state !== "ai") {
          assistantNoticeShown = true;
          window.setTimeout(() => addChatBubble(localNotice(), false), 1050);
        }
      });
    }

    window.setTimeout(() => {
      if (chatInput) chatInput.focus({ preventScroll: true });
    }, 340);
  }

  function closeChat() {
    if (!chat || !chatLauncher || !chatPanel) return;
    chat.classList.remove("is-open");
    chatLauncher.setAttribute("aria-expanded", "false");
    chatLauncher.setAttribute("aria-label", t("chat.open"));
    chatPanel.setAttribute("aria-hidden", "true");
  }

  langHooks.push(() => {
    if (!chat || !chatLauncher) return;
    chatLauncher.setAttribute("aria-label", t(chat.classList.contains("is-open") ? "chat.close" : "chat.open"));
    if (quickMode === "start") showQuickStart();
    else if (quickMode === "product") showQuickProducts();
  });

  langHooks.push(updateChatStatus);

  if (chatLauncher) {
    chatLauncher.addEventListener("click", () => {
      if (!chat) return;
      if (chat.classList.contains("is-open")) closeChat();
      else openChat();
    });
  }

  if (chatClose) chatClose.addEventListener("click", closeChat);

  /* Bienvenida automática: abre el chat 10 s después de entrar a la página. */
  if (chat) {
    window.setTimeout(() => {
      if (!firstOpen || chat.classList.contains("is-open") || document.hidden) return;
      const active = document.activeElement;
      if (active && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName)) return;
      openChat();
    }, 10000);
  }

  const addChatBubble = (text, fromUser, actions) => {
    if (!chatBody) return;
    const bubble = document.createElement("div");
    bubble.className = "chat-bubble" + (fromUser ? " chat-bubble--user" : "");

    const copy = document.createElement("span");
    copy.className = "chat-text";
    copy.textContent = text;
    bubble.appendChild(copy);

    if (actions && actions.length) {
      const list = document.createElement("div");
      list.className = "chat-actions";
      actions.forEach((action) => {
        const link = document.createElement("a");
        link.className = "chat-wa";
        link.href = action.href;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.setAttribute("aria-label", t("chat.whatsappAria").replace("{name}", action.label));
        link.innerHTML = '<svg class="icon"><use href="#i-whatsapp"/></svg><span></span>';
        link.querySelector("span").textContent = action.label;
        list.appendChild(link);
      });
      bubble.appendChild(list);
    }

    insertChat(bubble);
    scrollChat();
  };

  if (chatForm) {
    chatForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!chatInput || chatSending) return;
      const message = chatInput.value.trim();
      if (!message) return;

      chatSending = true;
      addChatBubble(message, true);
      CHAT_HISTORY.push({ role: "user", content: message });
      chatInput.value = "";

      const wasAwaiting = awaitingDetail;
      awaitingDetail = false;
      if (wasAwaiting) {
        chatIntent = Object.assign({ kind: "other", product: "", detail: "" }, chatIntent, {
          detail: message.slice(0, 200)
        });
      }
      if (chatIntent && chatIntent.kind === "quote") {
        const detectedProduct = findProduct(normalizeText(message));
        if (detectedProduct) chatIntent.product = pick(detectedProduct.name);
      }

      if (chatTyping) {
        insertChat(chatTyping);
        chatTyping.hidden = false;
      }
      scrollChat();

      let reply = await askAssistant(message);
      let actions = advisorActions(message);

      if (wasAwaiting && chatIntent) {
        if (chatIntent.kind === "quote") {
          reply += "\n\n" + t("chat.quoteReady");
          actions = whatsappActions(activeAdvisors(), intentNeed());
        } else if (chatIntent.kind === "other") {
          reply += "\n\n" + t("chat.otherThanks");
        }
      }

      if (chatTyping) chatTyping.hidden = true;
      addChatBubble(reply, false, actions);
      CHAT_HISTORY.push({ role: "assistant", content: reply });
      chatSending = false;
      scrollChat();

      if (chatInput) chatInput.focus({ preventScroll: true });
    });
  }

  /* Demo-only links */
  $$("[data-demo-toast]").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      showToast(link.dataset.demoToast);
    });
  });

  /* Keyboard */
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (lightbox && lightbox.classList.contains("is-open")) {
        closeLightbox();
      } else if (chat && chat.classList.contains("is-open")) {
        closeChat();
      } else if (navMenu && navMenu.classList.contains("is-open")) {
        setMenu(false);
      }
      closeAllDropdowns();
    }

    if (!lightbox || !lightbox.classList.contains("is-open")) return;
    if (event.key === "+" || event.key === "=") {
      event.preventDefault();
      setZoom(zoomLevel + ZOOM_STEP);
    } else if (event.key === "-" || event.key === "_") {
      event.preventDefault();
      setZoom(zoomLevel - ZOOM_STEP);
    } else if (event.key === "0") {
      resetZoom();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      stepLightbox(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      stepLightbox(1);
    }
  });
  /* Idioma inicial (solo hero por ahora) */
  applyLanguage(lang, false);

})();
