/* ============================================================
   Panel de administración — Emblemas 3D
   ------------------------------------------------------------
   Categorías + imágenes de productos del ERP para el carrusel
   del inicio y la galería. No modifica la base de datos.
   ============================================================ */

(function () {
  "use strict";

  var API = "../api/admin/";
  var $ = function (selector, context) { return (context || document).querySelector(selector); };
  var $$ = function (selector, context) { return Array.prototype.slice.call((context || document).querySelectorAll(selector)); };

  var PLACEHOLDER =
    "data:image/svg+xml;charset=utf-8," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="100%" height="100%" fill="#e8eef9"/><text x="50%" y="50%" font-family="Arial" font-size="15" fill="#7a8ba6" text-anchor="middle">Sin miniatura</text></svg>'
    );

  var state = {
    csrf: null,
    categories: [],
    selectedId: null,
    brandFilter: "all",
    itemSearch: "",
    meta: { brands: [], families: [], maxVideoMb: 0 },
    diagnostics: null,
    saving: false,
    saveTimer: null,
    slugLocked: false,
    nameEnLocked: false,
    picker: { q: "", brand: "", family: 0, page: 1, pages: 1, total: 0, loading: false, items: [] }
  };

  var toastTimer = null;

  /* ---------- Utilidades ---------- */

  function toast(message, isError) {
    var el = $("#toast");
    el.textContent = message;
    el.className = "toast" + (isError ? " is-error" : "");
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 3200);
  }

  function genId(prefix) {
    var chars = "abcdefghijklmnopqrstuvwxyz0123456789";
    var out = "";
    for (var i = 0; i < 10; i++) out += chars.charAt(Math.floor(Math.random() * chars.length));
    return prefix + "_" + out;
  }

  function slugify(text) {
    var value = String(text || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    return value.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
  }

  function normalizeText(text) {
    return String(text || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  function imageUrl(mediaId, width) {
    return "../api/image.php?m=" + encodeURIComponent(mediaId) + "&w=" + encodeURIComponent(width || 400);
  }

  function currentCategory() {
    for (var i = 0; i < state.categories.length; i++) {
      if (state.categories[i].id === state.selectedId) return state.categories[i];
    }
    return null;
  }

  function uniqueSlug(base, ignoreId) {
    var slug = slugify(base) || "categoria";
    var candidate = slug;
    var n = 2;
    while (state.categories.some(function (cat) { return cat.slug === candidate && cat.id !== ignoreId; })) {
      candidate = slug + "-" + n;
      n++;
    }
    return candidate;
  }

  function setSaveState(text, kind) {
    var el = $("#saveState");
    if (!el) return;
    el.textContent = text || "";
    el.className = "save-state" + (kind ? " is-" + kind : "");
  }

  /* ---------- API ---------- */

  function networkHint() {
    if (window.location.protocol === "file:") {
      return (
        "Estás abriendo el panel como archivo, sin servidor. Entra a http://127.0.0.1:8099/admin/ " +
        "con el servidor local encendido (doble clic en servidor-local.cmd) o a https://tudominio.com/admin/ en el hosting."
      );
    }
    return (
      "No se pudo conectar con el servidor PHP (" + API + "). " +
      "En tu PC: cierra esta pestaña, abre servidor-local.cmd (doble clic) y entra a http://127.0.0.1:8099/admin/. " +
      "En el hosting: revisa que la carpeta api/ esté subida y que PHP esté activo."
    );
  }

  function api(path, options) {
    options = options || {};
    var opts = {
      credentials: "same-origin",
      method: options.method || "GET",
      headers: Object.assign({ Accept: "application/json" }, options.headers || {})
    };
    if (typeof FormData !== "undefined" && options.body instanceof FormData) {
      opts.body = options.body;
    } else if (options.body && typeof options.body !== "string") {
      opts.headers["Content-Type"] = "application/json";
      opts.body = JSON.stringify(options.body);
    } else if (options.body) {
      opts.body = options.body;
    }
    if (state.csrf) opts.headers["X-CSRF-Token"] = state.csrf;

    return fetch(API + path, opts)
      .catch(function () {
        throw new Error(networkHint());
      })
      .then(function (response) {
      return response.text().then(function (text) {
        var data = null;
        try { data = text ? JSON.parse(text) : null; } catch (e) { data = null; }
        if (response.status === 401) {
          state.csrf = null;
          showLogin("Tu sesión expiró. Inicia sesión de nuevo.");
          throw new Error("Sesión expirada");
        }
        if (!response.ok || !data || data.ok === false) {
          throw new Error((data && data.error) || "No se pudo completar la operación.");
        }
        return data;
      });
    });
  }

  /* ---------- Sesión ---------- */

  function showLogin(message) {
    $("#appView").hidden = true;
    $("#loginView").hidden = false;
    var error = $("#loginError");
    if (message) {
      error.textContent = message;
      error.hidden = false;
    } else {
      error.hidden = true;
    }
    var pass = $("#loginPass");
    if (pass) pass.value = "";
    var user = $("#loginUser");
    if (user && !user.value) user.focus();
  }

  function showApp() {
    $("#loginView").hidden = true;
    $("#appView").hidden = false;
  }

  /* ---------- Carga de datos ---------- */

  function loadMeta() {
    return api("meta.php")
      .then(function (meta) {
        state.meta = meta;
        state.meta.maxVideoMb = Number(meta.maxVideoMb) || 0;
        renderVideoHint();
        var list = $("#brandOptions");
        list.textContent = "";
        (meta.brands || []).forEach(function (brand) {
          var option = document.createElement("option");
          option.value = brand.name;
          list.appendChild(option);
        });

        var familySelect = $("#pickerFamily");
        if (familySelect) {
          familySelect.textContent = "";
          var all = document.createElement("option");
          all.value = "0";
          all.textContent = "Todas las familias";
          familySelect.appendChild(all);
          (meta.families || []).forEach(function (family) {
            var option = document.createElement("option");
            option.value = String(family.id);
            option.textContent = family.name;
            familySelect.appendChild(option);
          });
        }
      })
      .catch(function () {
        state.meta = { brands: [], families: [], maxVideoMb: 0 };
        renderVideoHint();
      });
  }

  function loadData() {
    return api("data.php").then(function (data) {
      state.categories = (data.categories || []).map(function (cat) {
        return {
          id: cat.id,
          slug: cat.slug,
          name: { es: cat.name.es || "", en: cat.name.en || "" },
          items: cat.items.slice(),
          brands: cat.brands || [],
          videos: (cat.videos || []).slice()
        };
      });
      state.diagnostics = data.diagnostics || null;

      var exists = state.categories.some(function (cat) { return cat.id === state.selectedId; });
      if (!exists) state.selectedId = state.categories.length ? state.categories[0].id : null;

      renderCatList();
      renderEditor();
      renderSideNote();
      if (!state.categories.length && !data.updatedAt) {
        showCatalogHint();
      }
    });
  }

  function startApp() {
    showApp();
    setSaveState("");
    resetEmptyState();
    return loadMeta().then(loadData).catch(function (error) {
      toast(error.message, true);
      showLoadError(error.message);
      renderSideNote();
    });
  }

  function resetEmptyState() {
    var empty = $("#emptyState");
    if (!empty) return;
    var heading = $("h2", empty);
    if (heading) heading.textContent = "Empieza creando una categoría";
    var copy = $("p", empty);
    if (copy) copy.textContent = "Las categorías que crees aquí aparecen en el carrusel del inicio y en los filtros de la galería.";
    var create = $("#emptyNewBtn");
    if (create) create.hidden = false;
    var retry = $("#emptyRetryBtn");
    if (retry) retry.hidden = true;
  }

  /* Si el API falla (base de datos, permisos, .env) el mensaje se queda a la vista */
  function showLoadError(message) {
    var empty = $("#emptyState");
    if (!empty) {
      toast(message, true);
      return;
    }
    $("#categoryEditor").hidden = true;
    empty.hidden = false;
    var heading = $("h2", empty);
    if (heading) heading.textContent = "No se pudo cargar el catálogo";
    var copy = $("p", empty);
    if (copy) copy.textContent = message;
    var create = $("#emptyNewBtn");
    if (create) create.hidden = true;
    var retry = $("#emptyRetryBtn");
    if (retry) retry.hidden = false;
  }

  /* El servidor respondió bien pero no hay catálogo guardado (api/data/gallery.php) */
  function showCatalogHint() {
    var empty = $("#emptyState");
    if (!empty) return;
    empty.hidden = false;
    var heading = $("h2", empty);
    if (heading) heading.textContent = "No hay un catálogo guardado en el servidor";
    var copy = $("p", empty);
    if (copy) {
      copy.textContent =
        "Si ya tenías categorías, restaura api/data/gallery.php o un respaldo de api/data/backups/. " +
        "También puedes empezar de nuevo creando una categoría.";
    }
    var create = $("#emptyNewBtn");
    if (create) create.hidden = false;
    var retry = $("#emptyRetryBtn");
    if (retry) retry.hidden = true;
  }

  /* ---------- Lista de categorías ---------- */

  function renderCatList() {
    var list = $("#catList");
    list.textContent = "";
    state.categories.forEach(function (cat) {
      var li = document.createElement("li");
      var button = document.createElement("button");
      button.type = "button";
      button.className = "cat-item" + (cat.id === state.selectedId ? " is-active" : "");
      var name = document.createElement("span");
      name.className = "cat-name";
      name.textContent = cat.name.es || cat.slug;
      var count = document.createElement("small");
      count.textContent = String(cat.items.length);
      button.appendChild(name);
      button.appendChild(count);
      button.addEventListener("click", function () { selectCategory(cat.id); });
      li.appendChild(button);
      list.appendChild(li);
    });
  }

  function selectCategory(id) {
    state.selectedId = id;
    state.brandFilter = "all";
    state.itemSearch = "";
    state.slugLocked = false;
    var search = $("#itemSearch");
    if (search) search.value = "";
    setBrandMenu(false);
    setVideoState("");
    renderCatList();
    renderEditor();
  }

  /* ---------- Editor de categoría ---------- */

  function renderEditor() {
    var cat = currentCategory();
    $("#emptyState").hidden = Boolean(cat);
    $("#categoryEditor").hidden = !cat;
    if (!cat) return;

    $("#catNameEs").value = cat.name.es || "";
    $("#catNameEn").value = cat.name.en || "";
    $("#catSlug").value = cat.slug || "";
    state.slugLocked = false;
    state.nameEnLocked = Boolean(cat.name.en) && cat.name.en !== cat.name.es;

    renderBrands();
    renderVideoHint();
    renderVideos();
    renderItems();
  }

  function brandsOf(cat) {
    var map = {};
    var order = [];
    cat.items.forEach(function (item) {
      var key = item.brandId === null || item.brandId === undefined ? "0" : String(item.brandId);
      if (!map[key]) {
        map[key] = {
          key: key,
          name: item.brand || "Sin marca",
          count: 0
        };
        order.push(key);
      }
      map[key].count++;
    });
    return order.map(function (key) { return map[key]; }).sort(function (a, b) {
      return a.name.localeCompare(b.name, "es", { sensitivity: "base" });
    });
  }

  function setBrandMenu(open) {
    var menu = $("#brandFilterMenu");
    var btn = $("#brandFilterBtn");
    var wrap = $("#brandFilter");
    if (!menu || !btn || !wrap) return;
    menu.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
    wrap.classList.toggle("is-open", open);
  }

  function updateBrandLabel(total) {
    var label = $("#brandFilterLabel");
    if (!label) return;
    var active = null;
    if (state.brandFilter !== "all") {
      brandsOf(currentCategory()).forEach(function (brand) {
        if (brand.key === state.brandFilter) active = brand;
      });
    }
    label.textContent = active ? active.name + " (" + active.count + ")" : "Todas las marcas (" + total + ")";
  }

  function brandOption(label, count, key) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "brand-option" + (state.brandFilter === key ? " is-active" : "");
    button.dataset.brand = key;
    button.setAttribute("role", "option");
    button.setAttribute("aria-selected", String(state.brandFilter === key));

    var name = document.createElement("span");
    name.className = "brand-option-name";
    name.textContent = label;
    var badge = document.createElement("small");
    badge.textContent = String(count);
    button.appendChild(name);
    button.appendChild(badge);

    button.addEventListener("click", function () {
      state.brandFilter = key;
      setBrandMenu(false);
      renderBrands();
      renderItems();
    });
    return button;
  }

  function renderBrands() {
    var cat = currentCategory();
    var wrap = $("#brandFilter");
    var list = $("#brandFilterList");
    if (!wrap || !list) return;

    list.textContent = "";
    if (!cat) {
      wrap.hidden = true;
      setBrandMenu(false);
      return;
    }

    var brands = brandsOf(cat);
    if (cat.items.length > 1 && state.brandFilter !== "all" && !brands.some(function (b) { return b.key === state.brandFilter; })) {
      state.brandFilter = "all";
    }
    if (!brands.length) {
      wrap.hidden = true;
      setBrandMenu(false);
      return;
    }

    wrap.hidden = false;
    list.appendChild(brandOption("Todas las marcas", cat.items.length, "all"));
    brands.forEach(function (brand) {
      list.appendChild(brandOption(brand.name, brand.count, brand.key));
    });
    updateBrandLabel(cat.items.length);
  }

  function renderItems() {
    var cat = currentCategory();
    var grid = $("#itemsGrid");
    grid.textContent = "";
    if (!cat) return;

    var search = state.itemSearch.trim().toLowerCase();
    var items = cat.items.filter(function (item) {
      var key = item.brandId === null || item.brandId === undefined ? "0" : String(item.brandId);
      if (state.brandFilter !== "all" && key !== state.brandFilter) return false;
      if (!search) return true;
      return (item.name + " " + item.code + " " + item.brand).toLowerCase().indexOf(search) !== -1;
    });

    $("#itemsEmpty").hidden = cat.items.length > 0;

    if (!items.length) {
      if (cat.items.length > 0) {
        var note = document.createElement("p");
        note.className = "picker-empty";
        note.textContent = "No hay imágenes que coincidan con el filtro.";
        grid.appendChild(note);
      }
      return;
    }

    var fragment = document.createDocumentFragment();
    items.forEach(function (item) {
      fragment.appendChild(buildItemCard(cat, item));
    });
    grid.appendChild(fragment);
  }

  function buildItemCard(cat, item) {
    var card = document.createElement("article");
    card.className = "item-card";

    var thumb = document.createElement("div");
    thumb.className = "item-thumb";

    var img = document.createElement("img");
    img.loading = "lazy";
    img.alt = "";
    img.src = imageUrl(item.mediaId, 400);
    img.addEventListener("error", function () { img.src = PLACEHOLDER; });
    thumb.appendChild(img);

    var remove = document.createElement("button");
    remove.type = "button";
    remove.className = "item-remove";
    remove.title = "Quitar de la categoría";
    remove.setAttribute("aria-label", "Quitar " + item.name);
    remove.textContent = "×";
    remove.addEventListener("click", function () { removeItem(cat, item); });
    thumb.appendChild(remove);

    var copy = document.createElement("div");
    copy.className = "item-copy";

    var name = document.createElement("strong");
    name.textContent = item.name || "";
    copy.appendChild(name);

    var code = document.createElement("span");
    code.className = "item-code";
    code.textContent = item.code || "";
    copy.appendChild(code);

    if (item.brand) {
      var brand = document.createElement("button");
      brand.type = "button";
      brand.className = "item-brand";
      brand.textContent = item.brand;
      brand.title = "Ver solo esta marca";
      brand.addEventListener("click", function () {
        state.brandFilter = item.brandId === null || item.brandId === undefined ? "0" : String(item.brandId);
        setBrandMenu(false);
        renderBrands();
        renderItems();
      });
      copy.appendChild(brand);
    }

    card.appendChild(thumb);
    card.appendChild(copy);
    return card;
  }

  /* ---------- Videos de la categoría ---------- */

  function renderVideoHint() {
    var hint = $("#videoHint");
    if (!hint) return;
    var max = Number(state.meta.maxVideoMb) || 0;
    hint.textContent = (max ? "Máximo " + max + " MB por video · " : "") + "MP4, WebM, MOV, OGV o M4V.";
  }

  function setVideoState(text, kind) {
    var el = $("#videoState");
    if (!el) return;
    el.textContent = text || "";
    el.className = "videos-state" + (kind ? " is-" + kind : "");
  }

  function videoFileName(path) {
    var parts = String(path || "").split("/");
    return parts[parts.length - 1] || "video";
  }

  function formatSize(bytes) {
    var size = Number(bytes) || 0;
    if (size >= 1024 * 1024) {
      return (size / (1024 * 1024)).toFixed(size >= 10 * 1024 * 1024 ? 0 : 1) + " MB";
    }
    if (size >= 1024) return Math.round(size / 1024) + " KB";
    return size + " B";
  }

  function renderVideos() {
    var cat = currentCategory();
    var grid = $("#videosGrid");
    var empty = $("#videosEmpty");
    if (!grid || !empty) return;

    grid.textContent = "";
    if (!cat) return;
    var videos = cat.videos || [];
    empty.hidden = videos.length > 0;

    var fragment = document.createDocumentFragment();
    videos.forEach(function (video) {
      var card = document.createElement("article");
      card.className = "video-card";

      var link = document.createElement("a");
      link.className = "video-thumb";
      link.href = "../" + video.file;
      link.target = "_blank";
      link.rel = "noopener";
      link.title = "Abrir video en una pestaña nueva";

      var preview = document.createElement("video");
      preview.src = "../" + video.file + "#t=0.1";
      preview.preload = "metadata";
      preview.muted = true;
      preview.playsInline = true;
      preview.setAttribute("aria-hidden", "true");
      link.appendChild(preview);

      var play = document.createElement("span");
      play.className = "video-play";
      play.setAttribute("aria-hidden", "true");
      play.innerHTML = '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5-11-6.5Z" fill="currentColor"/></svg>';
      link.appendChild(play);

      var remove = document.createElement("button");
      remove.type = "button";
      remove.className = "video-remove";
      remove.textContent = "×";
      remove.title = "Eliminar video";
      remove.setAttribute("aria-label", "Eliminar el video " + videoFileName(video.file));
      remove.addEventListener("click", function () { removeVideo(video); });

      var copy = document.createElement("div");
      copy.className = "video-copy";
      var name = document.createElement("strong");
      name.textContent = videoFileName(video.file);
      var size = document.createElement("span");
      size.textContent = formatSize(video.size);
      copy.appendChild(name);
      copy.appendChild(size);

      card.appendChild(link);
      card.appendChild(remove);
      card.appendChild(copy);
      fragment.appendChild(card);
    });
    grid.appendChild(fragment);
  }

  function uploadVideos(files) {
    var cat = currentCategory();
    if (!cat) return;

    var list = Array.prototype.slice.call(files || []);
    if (!list.length) return;

    var maxMb = Number(state.meta.maxVideoMb) || 0;
    var maxBytes = maxMb * 1024 * 1024;
    var accepted = list.filter(function (file) {
      if (maxBytes && file.size > maxBytes) {
        toast('"' + file.name + '" pesa más de ' + maxMb + ' MB.', true);
        return false;
      }
      if (file.type && file.type.indexOf("video/") !== 0) {
        toast('"' + file.name + '" no es un video.', true);
        return false;
      }
      return true;
    });
    if (!accepted.length) return;

    var index = 0;
    var uploaded = 0;
    setVideoState("Subiendo 0 de " + accepted.length + "…", "saving");

    var next = function () {
      if (index >= accepted.length) {
        setVideoState("");
        if (uploaded) {
          renderVideos();
          renderSideNote();
          saveNow();
          toast(uploaded === 1 ? "Video subido" : uploaded + " videos subidos");
        }
        return;
      }

      var file = accepted[index++];
      var form = new FormData();
      form.append("category", cat.slug);
      form.append("video", file);
      setVideoState("Subiendo " + index + " de " + accepted.length + "…", "saving");

      api("upload-video.php", { method: "POST", body: form })
        .then(function (data) {
          if (data && data.video) {
            cat.videos = cat.videos || [];
            cat.videos.push(data.video);
            uploaded++;
            renderVideos();
          }
        })
        .catch(function (error) {
          toast(error.message, true);
        })
        .then(next);
    };
    next();
  }

  function removeVideo(video) {
    var cat = currentCategory();
    if (!cat) return;
    if (!window.confirm("¿Eliminar este video? También se borrará del servidor.")) return;

    setVideoState("Eliminando…", "saving");
    api("delete-video.php", { method: "POST", body: { file: video.file } })
      .then(function () {
        cat.videos = (cat.videos || []).filter(function (entry) { return entry.file !== video.file; });
        renderVideos();
        renderSideNote();
        saveNow();
        setVideoState("");
        toast("Video eliminado");
      })
      .catch(function (error) {
        setVideoState("");
        toast(error.message, true);
      });
  }

  /* ---------- Acciones de la categoría ---------- */

  function addCategory() {
    var cat = {
      id: genId("c"),
      slug: uniqueSlug("nueva-categoria"),
      name: { es: "Nueva categoría", en: "Nueva categoría" },
      items: [],
      brands: [],
      videos: []
    };
    state.categories.push(cat);
    state.selectedId = cat.id;
    state.brandFilter = "all";
    state.itemSearch = "";
    setBrandMenu(false);
    setVideoState("");
    renderCatList();
    renderEditor();
    renderSideNote();
    var input = $("#catNameEs");
    if (input) {
      input.focus();
      input.select();
    }
    scheduleSave();
  }

  function removeItem(cat, item) {
    cat.items = cat.items.filter(function (entry) { return entry.mediaId !== item.mediaId; });
    renderBrands();
    renderItems();
    renderCatList();
    renderPickerIfOpen();
    scheduleSave();
    toast("Imagen quitada de " + (cat.name.es || "la categoría"));
  }

  function deleteCategory() {
    var cat = currentCategory();
    if (!cat) return;
    var label = cat.name.es || cat.slug;
    if (!window.confirm('¿Eliminar la categoría "' + label + '"? Se borrarán también sus videos. Las imágenes seguirán disponibles en el ERP.')) return;

    var videos = cat.videos || [];
    var cleanup = videos.length
      ? Promise.all(videos.map(function (video) {
          return api("delete-video.php", { method: "POST", body: { file: video.file } }).catch(function () {});
        }))
      : Promise.resolve();

    cleanup.then(function () {
      state.categories = state.categories.filter(function (entry) { return entry.id !== cat.id; });
      state.selectedId = state.categories.length ? state.categories[0].id : null;
      state.brandFilter = "all";
      setBrandMenu(false);
      renderCatList();
      renderEditor();
      renderSideNote();
      scheduleSave();
      toast("Categoría eliminada");
    });
  }

  /* ---------- Guardado ---------- */

  function scheduleSave() {
    setSaveState("Cambios sin guardar");
    clearTimeout(state.saveTimer);
    state.saveTimer = setTimeout(saveNow, 700);
  }

  function saveNow() {
    if (state.saving) {
      clearTimeout(state.saveTimer);
      state.saveTimer = setTimeout(saveNow, 900);
      return;
    }
    state.saving = true;
    setSaveState("Guardando…", "saving");

    var payload = {
      categories: state.categories.map(function (cat) {
        return {
          id: cat.id,
          slug: cat.slug,
          name: { es: cat.name.es || "", en: cat.name.en || "" },
          items: cat.items.map(function (item) {
            return { id: item.id, mediaId: item.mediaId, productId: item.productId };
          }),
          videos: (cat.videos || []).map(function (video) {
            return { id: video.id, file: video.file, mime: video.mime, size: video.size, addedAt: video.addedAt };
          })
        };
      })
    };

    api("save.php", { method: "POST", body: payload })
      .then(function () {
        setSaveState("Guardado ✓", "saved");
      })
      .catch(function (error) {
        setSaveState("Error al guardar", "error");
        toast(error.message, true);
      })
      .then(function () {
        state.saving = false;
      });
  }

  function renderSideNote() {
    var el = $("#sideNote");
    el.textContent = "";
    var total = state.categories.reduce(function (sum, cat) { return sum + cat.items.length; }, 0);
    var videos = state.categories.reduce(function (sum, cat) { return sum + (cat.videos || []).length; }, 0);
    var summary = document.createElement("div");
    summary.textContent = state.categories.length + " categorías · " +
      total + (total === 1 ? " imagen" : " imágenes") + " · " +
      videos + (videos === 1 ? " video" : " videos");
    el.appendChild(summary);

    var info = document.createElement("div");
    info.textContent = "Las imágenes se toman del ERP; no se copian al sitio.";
    el.appendChild(info);

    var diagnostics = state.diagnostics || {};
    if (diagnostics.db === false) {
      el.appendChild(warnLine("No se pudo conectar a la base de datos del ERP. Revisa api/.env."));
    }
    if (diagnostics.writable === false) {
      el.appendChild(warnLine("La carpeta api/data no tiene permisos de escritura."));
    }
    if (diagnostics.gd === false) {
      el.appendChild(warnLine("GD no está disponible: las miniaturas se sirven sin redimensionar."));
    }
  }

  function warnLine(text) {
    var line = document.createElement("div");
    line.className = "warn";
    line.textContent = text;
    return line;
  }

  /* ---------- Selector de imágenes del ERP ---------- */

  function resolveBrandId(name) {
    var clean = String(name || "").trim().toLowerCase();
    if (!clean) return 0;
    for (var i = 0; i < state.meta.brands.length; i++) {
      if (state.meta.brands[i].name.toLowerCase() === clean) return state.meta.brands[i].id;
    }
    return 0;
  }

  /* Familia del ERP que corresponde al nombre de la categoría (Llaveros → Llavero) */
  function familyGuessForCategory(cat) {
    var families = state.meta.families || [];
    if (!cat || !families.length) return 0;
    var name = normalizeText(cat.name.es || cat.slug || "");
    if (!name) return 0;
    var singular = name.replace(/s$/, "");

    var exact = families.find(function (family) {
      return normalizeText(family.name) === name || normalizeText(family.name) === singular;
    });
    if (exact) return Number(exact.id);

    var partial = families.find(function (family) {
      var key = normalizeText(family.name);
      return key && (name.indexOf(key) === 0 || key.indexOf(singular) === 0);
    });
    return partial ? Number(partial.id) : 0;
  }

  function openPicker() {
    var cat = currentCategory();
    if (!cat) return;
    state.picker = { q: "", brand: "", family: 0, page: 1, pages: 1, total: 0, loading: false, items: [] };
    $("#pickerSubtitle").textContent = "Agregando a: " + (cat.name.es || cat.slug);
    $("#pickerSearch").value = "";
    $("#pickerBrand").value = "";
    $("#pickerFamily").value = String(familyGuessForCategory(cat));
    state.picker.family = Number($("#pickerFamily").value) || 0;
    $("#pickerResults").textContent = "";
    $("#pickerMore").hidden = true;
    $("#pickerInfo").textContent = "";
    $("#pickerModal").hidden = false;
    document.body.style.overflow = "hidden";
    searchProducts(true);
    $("#pickerSearch").focus();
  }

  function closePicker() {
    $("#pickerModal").hidden = true;
    document.body.style.overflow = "";
  }

  function searchProducts(reset) {
    var picker = state.picker;
    if (picker.loading) return;

    if (reset) {
      picker.page = 1;
      picker.items = [];
      picker.total = 0;
      $("#pickerResults").textContent = "";
    }
    picker.q = $("#pickerSearch").value.trim();
    picker.brand = resolveBrandId($("#pickerBrand").value);
    picker.family = Number($("#pickerFamily").value) || 0;
    picker.loading = true;
    $("#pickerGo").disabled = true;
    $("#pickerInfo").textContent = "Buscando…";

    var params = new URLSearchParams();
    params.set("page", String(picker.page));
    if (picker.q) params.set("q", picker.q);
    if (picker.brand) params.set("brand", String(picker.brand));
    if (picker.family) params.set("family", String(picker.family));

    api("products.php?" + params.toString())
      .then(function (data) {
        picker.total = data.total;
        picker.pages = data.pages;
        picker.items = reset ? data.items : picker.items.concat(data.items);
        renderPickerResults();
        $("#pickerInfo").textContent =
          data.total + (data.total === 1 ? " imagen" : " imágenes") +
          " · mostrando " + picker.items.length;
        $("#pickerMore").hidden = picker.items.length >= data.total;
      })
      .catch(function (error) {
        $("#pickerInfo").textContent = error.message;
        toast(error.message, true);
      })
      .then(function () {
        picker.loading = false;
        $("#pickerGo").disabled = false;
      });
  }

  function renderPickerResults() {
    var cat = currentCategory();
    var box = $("#pickerResults");
    box.textContent = "";
    if (!cat) return;

    if (!state.picker.items.length) {
      var empty = document.createElement("p");
      empty.className = "picker-empty";
      empty.textContent = "Sin resultados. Prueba con otro nombre, código o marca.";
      box.appendChild(empty);
      return;
    }

    var added = {};
    cat.items.forEach(function (item) { added[item.mediaId] = true; });

    var fragment = document.createDocumentFragment();
    state.picker.items.forEach(function (item) {
      var isAdded = Boolean(added[item.mediaId]);

      var card = document.createElement("article");
      card.className = "pick-card" + (isAdded ? " is-added" : "");

      var thumb = document.createElement("div");
      thumb.className = "pick-thumb";
      var img = document.createElement("img");
      img.loading = "lazy";
      img.alt = "";
      img.src = imageUrl(item.mediaId, 320);
      img.addEventListener("error", function () { img.src = PLACEHOLDER; });
      thumb.appendChild(img);

      var copy = document.createElement("div");
      copy.className = "pick-copy";
      var name = document.createElement("strong");
      name.textContent = item.name || "";
      var code = document.createElement("span");
      code.className = "pick-code";
      code.textContent = item.code || "";
      copy.appendChild(name);
      copy.appendChild(code);

      var meta = document.createElement("div");
      meta.className = "pick-meta";
      if (item.brand) {
        var brand = document.createElement("span");
        brand.className = "pick-tag";
        brand.textContent = item.brand;
        meta.appendChild(brand);
      }
      if (item.family) {
        var family = document.createElement("span");
        family.className = "pick-tag";
        family.textContent = item.family;
        meta.appendChild(family);
      }

      var add = document.createElement("button");
      add.type = "button";
      add.className = "pick-add" + (isAdded ? " is-added" : "");
      add.textContent = isAdded ? "✓ Agregada" : "Agregar";
      add.disabled = isAdded;
      add.addEventListener("click", function () { addPickItem(item); });

      card.appendChild(thumb);
      card.appendChild(copy);
      card.appendChild(meta);
      card.appendChild(add);
      fragment.appendChild(card);
    });

    box.appendChild(fragment);
  }

  function addPickItem(item) {
    var cat = currentCategory();
    if (!cat) return;
    if (cat.items.some(function (entry) { return entry.mediaId === item.mediaId; })) return;

    cat.items.push({
      id: genId("i"),
      mediaId: item.mediaId,
      productId: item.productId,
      name: item.name,
      code: item.code,
      brand: item.brand,
      brandId: item.brandId,
      family: item.family
    });

    renderBrands();
    renderItems();
    renderCatList();
    renderPickerResults();
    renderSideNote();
    scheduleSave();
  }

  function renderPickerIfOpen() {
    if (!$("#pickerModal").hidden) renderPickerResults();
  }

  /* ---------- Eventos ---------- */

  $("#loginForm").addEventListener("submit", function (event) {
    event.preventDefault();
    var button = $("#loginBtn");
    var error = $("#loginError");
    error.hidden = true;
    button.disabled = true;
    button.textContent = "Entrando…";

    api("login.php", {
      method: "POST",
      body: {
        username: $("#loginUser").value.trim(),
        password: $("#loginPass").value
      }
    })
      .then(function (data) {
        state.csrf = data.csrf;
        return startApp();
      })
      .catch(function (exception) {
        error.textContent = exception.message;
        error.hidden = false;
      })
      .then(function () {
        button.disabled = false;
        button.textContent = "Entrar";
      });
  });

  $("#logoutBtn").addEventListener("click", function () {
    api("logout.php", { method: "POST" })
      .catch(function () {})
      .then(function () {
        state.csrf = null;
        state.categories = [];
        state.selectedId = null;
        showLogin();
      });
  });

  $("#newCategoryBtn").addEventListener("click", addCategory);
  $("#emptyNewBtn").addEventListener("click", addCategory);
  $("#deleteCategoryBtn").addEventListener("click", deleteCategory);

  var retryBtn = $("#emptyRetryBtn");
  if (retryBtn) {
    retryBtn.addEventListener("click", function () { startApp(); });
  }

  $("#catNameEs").addEventListener("input", function () {
    var cat = currentCategory();
    if (!cat) return;
    cat.name.es = this.value;
    if (!state.nameEnLocked) {
      cat.name.en = this.value;
      $("#catNameEn").value = this.value;
    }
    if (!state.slugLocked) {
      cat.slug = uniqueSlug(this.value, cat.id);
      $("#catSlug").value = cat.slug;
    }
    renderCatList();
    scheduleSave();
  });

  $("#catNameEn").addEventListener("input", function () {
    var cat = currentCategory();
    if (!cat) return;
    state.nameEnLocked = true;
    cat.name.en = this.value;
    scheduleSave();
  });

  $("#catSlug").addEventListener("input", function () {
    var cat = currentCategory();
    if (!cat) return;
    state.slugLocked = true;
    cat.slug = slugify(this.value);
    scheduleSave();
  });

  $("#catSlug").addEventListener("blur", function () {
    var cat = currentCategory();
    if (!cat) return;
    cat.slug = uniqueSlug(this.value, cat.id);
    this.value = cat.slug;
  });

  $("#itemSearch").addEventListener("input", function () {
    state.itemSearch = this.value;
    renderItems();
  });

  $("#addImagesBtn").addEventListener("click", openPicker);
  $("#emptyAddBtn").addEventListener("click", openPicker);

  var brandBtn = $("#brandFilterBtn");
  if (brandBtn) {
    brandBtn.addEventListener("click", function (event) {
      event.stopPropagation();
      var menu = $("#brandFilterMenu");
      setBrandMenu(Boolean(menu && menu.hidden));
    });
  }
  document.addEventListener("click", function (event) {
    var wrap = $("#brandFilter");
    var menu = $("#brandFilterMenu");
    if (!wrap || !menu || menu.hidden) return;
    if (wrap.contains(event.target)) return;
    setBrandMenu(false);
  });

  var uploadBtn = $("#uploadVideoBtn");
  if (uploadBtn) {
    uploadBtn.addEventListener("click", function () {
      var input = $("#videoInput");
      if (input) input.click();
    });
  }
  var videoInput = $("#videoInput");
  if (videoInput) {
    videoInput.addEventListener("change", function () {
      uploadVideos(this.files);
      this.value = "";
    });
  }

  $("#pickerClose").addEventListener("click", closePicker);
  $("#pickerGo").addEventListener("click", function () { searchProducts(true); });
  $("#pickerMore").addEventListener("click", function () {
    state.picker.page += 1;
    searchProducts(false);
  });
  $("#pickerSearch").addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      event.preventDefault();
      searchProducts(true);
    }
  });
  $("#pickerBrand").addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      event.preventDefault();
      searchProducts(true);
    }
  });
  $("#pickerFamily").addEventListener("change", function () {
    searchProducts(true);
  });
  document.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    if (!$("#pickerModal").hidden) closePicker();
    var menu = $("#brandFilterMenu");
    if (menu && !menu.hidden) {
      setBrandMenu(false);
      $("#brandFilterBtn").focus();
    }
  });

  window.addEventListener("beforeunload", function (event) {
    if (state.saving) {
      event.preventDefault();
      event.returnValue = "";
    }
  });

  /* ---------- Arranque ---------- */

  if (window.location.protocol === "file:") {
    showLogin(networkHint());
  }

  fetch(API + "session.php", { credentials: "same-origin", headers: { Accept: "application/json" } })
    .then(function (response) { return response.json(); })
    .then(function (session) {
      if (session && session.authenticated) {
        state.csrf = session.csrf;
        return startApp();
      }
      showLogin();
    })
    .catch(function () {
      showLogin(networkHint());
    });
})();
