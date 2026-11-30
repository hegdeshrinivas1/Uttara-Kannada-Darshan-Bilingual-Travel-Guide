/* Uttara Kannada Darshan — Step 1 Core Application */
(() => {
  "use strict";

  const STORAGE_KEYS = {
    theme: "ukd_theme",
    wishlist: "ukd_wishlist",
    lang: "ukd_lang",
  };

  const CATEGORY_COLORS = {
    beaches: "#0e6b6b",
    waterfalls: "#1b6b93",
    temples: "#c48414",
    heritage: "#a84a28",
    nature: "#1e6b43",
  };

  const state = {
    places: [],
    activeCategory: "all",
    searchQuery: "",
    wishlist: new Set(loadWishlist()),
    activePlaceSlug: null,
    lastFocusedElement: null,
    lang: loadSavedLang(),
    i18n: { en: null, kn: null },
    userCoords: null,
    sortBy: "default",
    activeTaluk: "all",
    activeSeason: "all",
    activeFee: "all",
    mapInstance: null,
    markerCluster: null,
    userMarker: null,
    itineraries: [],
    activeItineraryId: null,
    lightboxItems: [],
    lightboxIndex: 0,
    weatherAbort: null,
  };

  function loadSavedLang() {
    try {
      const saved = localStorage.getItem("ukd_lang");
      return saved === "kn" ? "kn" : "en";
    } catch {
      return "en";
    }
  }

  const els = {
    placesGrid: document.getElementById("places-grid"),
    savedGrid: document.getElementById("saved-grid"),
    savedEmpty: document.getElementById("saved-empty"),
    clearSavedBtn: document.getElementById("btn-clear-saved"),
    shareSavedBtn: document.getElementById("btn-share-saved"),
    savedShareFeedback: document.getElementById("saved-share-feedback"),
    resultsSummary: document.getElementById("results-summary"),
    statPlacesCount: document.getElementById("stat-places-count"),
    emptyState: document.getElementById("empty-state"),
    errorBanner: document.getElementById("places-error"),
    errorDetail: document.getElementById("places-error-detail"),
    retryBtn: document.getElementById("btn-retry-fetch"),
    searchInput: document.getElementById("search-input"),
    talukSelect: document.getElementById("filter-taluk"),
    seasonSelect: document.getElementById("filter-season"),
    feeSelect: document.getElementById("filter-fee"),
    sortSelect: document.getElementById("sort-select"),
    categoryChips: document.getElementById("category-chips"),
    mapCategoryChips: document.getElementById("map-category-chips"),
    nearMeBtn: document.getElementById("btn-near-me"),
    mapNearMeBtn: document.getElementById("btn-map-near-me"),
    geoStatus: document.getElementById("geo-status"),
    districtMap: document.getElementById("district-map"),
    itineraryTabs: document.getElementById("itinerary-tabs"),
    itineraryPanel: document.getElementById("itinerary-panel"),
    resetFiltersBtn: document.getElementById("btn-reset-filters"),
    themeBtn: document.getElementById("btn-theme"),
    themeIcon: document.getElementById("theme-icon"),
    themeLabel: document.getElementById("theme-label"),
    langBtn: document.getElementById("btn-lang"),
    wishlistCount: document.getElementById("wishlist-count"),
    heroWishlistCount: document.getElementById("hero-wishlist-count"),
    savedJumpBtn: document.getElementById("btn-saved-jump"),
    heroSavedBtn: document.getElementById("hero-saved-btn"),
    modal: document.getElementById("place-modal"),
    modalDialog: document.querySelector("#place-modal .modal-dialog"),
    modalClose: document.getElementById("modal-close"),
    modalMedia: document.getElementById("modal-media"),
    modalGalleryStrip: document.getElementById("modal-gallery-strip"),
    modalTaluk: document.getElementById("modal-taluk"),
    modalCategories: document.getElementById("modal-categories"),
    modalTitle: document.getElementById("modal-title"),
    modalKnTitle: document.getElementById("modal-kn-title"),
    modalWeather: document.getElementById("modal-weather"),
    modalWeatherValue: document.getElementById("modal-weather-value"),
    modalMonsoon: document.getElementById("modal-monsoon"),
    modalLongDesc: document.getElementById("modal-long-desc"),
    modalSeason: document.getElementById("modal-season"),
    modalFee: document.getElementById("modal-fee"),
    modalTimings: document.getElementById("modal-timings"),
    modalReach: document.getElementById("modal-reach"),
    modalTips: document.getElementById("modal-tips"),
    modalNearbyWrap: document.getElementById("modal-nearby-wrap"),
    modalNearby: document.getElementById("modal-nearby"),
    modalGmapsView: document.getElementById("modal-gmaps-view"),
    modalGmapsDir: document.getElementById("modal-gmaps-dir"),
    modalSaveBtn: document.getElementById("modal-save-btn"),
    modalShareBtn: document.getElementById("modal-share-btn"),
    modalWhatsappBtn: document.getElementById("modal-whatsapp-btn"),
    modalCopyBtn: document.getElementById("modal-copy-btn"),
    lightbox: document.getElementById("lightbox"),
    lightboxClose: document.getElementById("lightbox-close"),
    lightboxPrev: document.getElementById("lightbox-prev"),
    lightboxNext: document.getElementById("lightbox-next"),
    lightboxImg: document.getElementById("lightbox-img"),
    lightboxCaption: document.getElementById("lightbox-caption"),
    contactForm: document.getElementById("contact-form"),
    contactSuccess: document.getElementById("contact-success"),
    contactError: document.getElementById("contact-error"),
    contactSubmit: document.getElementById("contact-submit"),
    heroVideo: document.getElementById("hero-video"),
    ytFacade: document.getElementById("yt-facade"),
    playFilmBtn: document.getElementById("btn-play-film"),
  };

  function initHeroVideo() {
    const video = els.heroVideo;
    if (!video) return;

    const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    const slowConnection = Boolean(
      conn && (conn.saveData || conn.effectiveType === "slow-2g" || conn.effectiveType === "2g")
    );

    if (prefersReduced || slowConnection) {
      return;
    }

    const webm = document.createElement("source");
    webm.src = "./videos/hero-coast.webm";
    webm.type = "video/webm";

    const mp4 = document.createElement("source");
    mp4.src = "./videos/hero-coast.mp4";
    mp4.type = "video/mp4";

    video.append(webm, mp4);
    video.addEventListener(
      "canplay",
      () => {
        video.classList.add("is-ready");
      },
      { once: true }
    );
    video.load();
    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        // Keep poster image silently if autoplay is blocked by browser policy
      });
    }
  }

  function initFilmFacade() {
    if (!els.ytFacade || !els.playFilmBtn) return;
    els.playFilmBtn.addEventListener("click", () => {
      const id = els.ytFacade.dataset.videoId;
      const title = els.ytFacade.dataset.videoTitle || "Uttara Kannada travel film";
      if (!id) return;
      const iframe = document.createElement("iframe");
      iframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`;
      iframe.title = title;
      iframe.loading = "lazy";
      iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      iframe.allowFullscreen = true;
      els.ytFacade.innerHTML = "";
      els.ytFacade.appendChild(iframe);
    });
  }

  function t(path, fallback = "") {
    const dict = state.i18n[state.lang] || state.i18n.en;
    if (!dict) return fallback;
    const value = path.split(".").reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), dict);
    return typeof value === "string" ? value : fallback;
  }

  function getPlaceDisplayName(place) {
    if (state.lang === "kn") {
      return t(`places.${place.slug}.name`, place.kannadaName || place.name);
    }
    return t(`places.${place.slug}.name`, place.name);
  }

  function getPlaceDisplayShortDesc(place) {
    if (state.lang === "kn") {
      return t(`places.${place.slug}.shortDesc`, place.shortDesc);
    }
    return t(`places.${place.slug}.shortDesc`, place.shortDesc);
  }

  function getCategoryLabel(cat) {
    return t(`categories.${cat}`, cat);
  }

  function applyTranslations() {
    document.documentElement.lang = state.lang;
    if (els.langBtn) {
      els.langBtn.setAttribute("aria-pressed", String(state.lang === "kn"));
    }

    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.getAttribute("data-i18n");
      const val = t(key);
      if (val) node.textContent = val;
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
      const key = node.getAttribute("data-i18n-placeholder");
      const val = t(key);
      if (val) node.setAttribute("placeholder", val);
    });
  }

  async function setLanguage(lang) {
    const target = lang === "kn" ? "kn" : "en";
    state.lang = target;
    try {
      localStorage.setItem(STORAGE_KEYS.lang, target);
    } catch {
      // Ignore storage error
    }
    if (!state.i18n[target]) {
      try {
        const res = await fetch(`./i18n/${target}.json`);
        if (res.ok) {
          state.i18n[target] = await res.json();
        }
      } catch {
        // Keep existing text if offline
      }
    }
    applyTranslations();
    if (state.places.length) {
      populateTalukOptions();
      renderPlaces();
      renderSaved();
      refreshMapMarkers();
      renderItineraries();
      if (state.activePlaceSlug) {
        openPlaceModal(state.activePlaceSlug, false, false);
      }
    }
  }

  function haversineKm(lat1, lon1, lat2, lon2) {
    const R = 6371;
    const toRad = (d) => (d * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(a));
  }

  function formatDistance(km) {
    if (typeof km !== "number" || Number.isNaN(km)) return "";
    const rounded = km < 10 ? km.toFixed(1) : Math.round(km);
    return `${rounded} ${t("explore.awaySuffix", "km away")}`;
  }

  function syncCategoryButtons(category) {
    state.activeCategory = category;
    [els.categoryChips, els.mapCategoryChips].forEach((container) => {
      if (!container) return;
      container.querySelectorAll("button[data-category]").forEach((chip) => {
        const active = chip.dataset.category === category;
        chip.classList.toggle("active", active);
        chip.setAttribute("aria-pressed", String(active));
      });
    });
  }

  function requestNearMe() {
    if (!navigator.geolocation) {
      if (els.geoStatus) {
        els.geoStatus.textContent = t("map.geoUnsupported", "Geolocation is not supported in your browser.");
        els.geoStatus.hidden = false;
      }
      return;
    }

    if (els.geoStatus) {
      els.geoStatus.textContent = t("map.geoPending", "Locating you…");
      els.geoStatus.hidden = false;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        state.userCoords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        state.places.forEach((p) => {
          p._distanceKm = haversineKm(
            state.userCoords.lat,
            state.userCoords.lng,
            p.lat,
            p.lng
          );
        });
        state.sortBy = "distance";
        els.nearMeBtn?.classList.add("active");
        els.mapNearMeBtn?.classList.add("active");
        if (els.geoStatus) {
          els.geoStatus.hidden = true;
        }
        renderPlaces();
        renderSaved();
        updateUserMapPin();
      },
      () => {
        if (els.geoStatus) {
          els.geoStatus.textContent = t(
            "map.geoDenied",
            "Location permission denied. Showing all destinations without distance sorting."
          );
          els.geoStatus.hidden = false;
        }
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  }

  function initDistrictMap() {
    if (!els.districtMap) return;
    if (typeof window.L === "undefined") {
      els.districtMap.innerHTML = `<div class="map-offline-fallback"><p>Map tiles require an internet connection. All destination coordinates and Google Maps links remain available in the cards.</p></div>`;
      return;
    }

    const map = L.map(els.districtMap, {
      scrollWheelZoom: false,
      tap: true,
    }).setView([14.68, 74.55], 9);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
      maxZoom: 18,
    }).addTo(map);

    const clusterGroup =
      typeof L.markerClusterGroup === "function"
        ? L.markerClusterGroup({
            showCoverageOnHover: false,
            maxClusterRadius: 42,
            iconCreateFunction: (cluster) =>
              L.divIcon({
                html: `<span class="uk-cluster-badge" style="width:36px;height:36px;">${cluster.getChildCount()}</span>`,
                className: "uk-pin-icon",
                iconSize: [36, 36],
              }),
          })
        : L.layerGroup();

    clusterGroup.addTo(map);
    state.mapInstance = map;
    state.markerCluster = clusterGroup;

    // Event delegation for popup "View details" buttons
    els.districtMap.addEventListener("click", (ev) => {
      const btn = ev.target.closest("button[data-map-place]");
      if (btn) {
        openPlaceModal(btn.dataset.mapPlace);
      }
    });

    refreshMapMarkers(true);
  }

  function updateUserMapPin() {
    if (!state.mapInstance || !state.userCoords || typeof window.L === "undefined") return;
    if (state.userMarker) {
      state.userMarker.setLatLng([state.userCoords.lat, state.userCoords.lng]);
    } else {
      state.userMarker = L.marker([state.userCoords.lat, state.userCoords.lng], {
        icon: L.divIcon({
          className: "uk-pin-icon",
          html: '<span class="uk-user-dot" title="Your location"></span>',
          iconSize: [18, 18],
          iconAnchor: [9, 9],
        }),
      }).addTo(state.mapInstance);
    }
  }

  function createPopupNode(place) {
    const wrap = document.createElement("div");
    wrap.className = "map-popup-card";

    if (place.photo) {
      const img = document.createElement("img");
      img.src = place.photo.replace(/\.jpg$/i, "-800.jpg");
      img.alt = place.photoAlt || place.name;
      img.width = 238;
      img.height = 120;
      img.loading = "lazy";
      wrap.appendChild(img);
    } else {
      const fb = document.createElement("div");
      fb.className = "map-popup-fallback";
      fb.textContent = getPlaceDisplayName(place);
      wrap.appendChild(fb);
    }

    const body = document.createElement("div");
    body.className = "map-popup-body";

    const title = document.createElement("h4");
    title.className = "map-popup-title";
    title.textContent = getPlaceDisplayName(place);

    const meta = document.createElement("p");
    meta.className = "map-popup-meta";
    const dist = typeof place._distanceKm === "number" ? ` · ${formatDistance(place._distanceKm)}` : "";
    meta.textContent = `${place.taluk}${dist}`;

    const actions = document.createElement("div");
    actions.className = "map-popup-actions";

    const detailBtn = document.createElement("button");
    detailBtn.type = "button";
    detailBtn.className = "map-popup-btn";
    detailBtn.dataset.mapPlace = place.slug;
    detailBtn.textContent = t("map.viewDetails", "View details");

    const gmapsLink = document.createElement("a");
    gmapsLink.className = "map-popup-btn secondary";
    gmapsLink.href = buildGoogleMapsSearchUrl(place);
    gmapsLink.target = "_blank";
    gmapsLink.rel = "noopener noreferrer";
    gmapsLink.textContent = t("map.openGmaps", "Google Maps");

    actions.append(detailBtn, gmapsLink);
    body.append(title, meta, actions);
    wrap.appendChild(body);
    return wrap;
  }

  function refreshMapMarkers(fitBounds = false) {
    if (!state.mapInstance || !state.markerCluster || typeof window.L === "undefined") return;
    state.markerCluster.clearLayers();
    const visible = getFilteredPlaces();
    const latLngs = [];

    visible.forEach((place) => {
      if (typeof place.lat !== "number" || typeof place.lng !== "number") return;
      const primaryCat = place.category[0] || "nature";
      const color = CATEGORY_COLORS[primaryCat] || CATEGORY_COLORS.nature;
      const icon = L.divIcon({
        className: "uk-pin-icon",
        html: `<span class="uk-pin-dot" style="background:${color};"></span>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9],
      });
      const marker = L.marker([place.lat, place.lng], { icon, title: getPlaceDisplayName(place) });
      marker.bindPopup(() => createPopupNode(place));
      state.markerCluster.addLayer(marker);
      latLngs.push([place.lat, place.lng]);
    });

    if (fitBounds && latLngs.length > 0) {
      state.mapInstance.fitBounds(latLngs, { padding: [32, 32], maxZoom: 12 });
    }
  }

  function loadWishlist() {
    try {
      const raw = localStorage.getItem(STORAGE_KEYS.wishlist);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function persistWishlist() {
    try {
      localStorage.setItem(
        STORAGE_KEYS.wishlist,
        JSON.stringify(Array.from(state.wishlist))
      );
    } catch {
      // Ignore storage quota errors cleanly
    }
  }

  function applyTheme(theme) {
    const resolved = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", resolved);
    if (els.themeBtn) {
      els.themeBtn.setAttribute("aria-pressed", String(resolved === "dark"));
    }
    if (els.themeIcon) {
      els.themeIcon.textContent = resolved === "dark" ? "☀" : "☾";
    }
    if (els.themeLabel) {
      els.themeLabel.textContent = resolved === "dark" ? "Light" : "Dark";
    }
    try {
      localStorage.setItem(STORAGE_KEYS.theme, resolved);
    } catch {
      // Ignore storage error
    }
  }

  function initTheme() {
    let saved = null;
    try {
      saved = localStorage.getItem(STORAGE_KEYS.theme);
    } catch {
      saved = null;
    }
    if (saved) {
      applyTheme(saved);
    } else if (window.matchMedia?.("(prefers-color-scheme: dark)").matches) {
      applyTheme("dark");
    } else {
      applyTheme("light");
    }
  }

  function buildGoogleMapsSearchUrl(place) {
    const query = place.mapsQuery || `${place.name}, ${place.taluk}, Uttara Kannada`;
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
  }

  function buildGoogleMapsDirectionsUrl(place) {
    const query = place.mapsQuery || `${place.name}, ${place.taluk}, Uttara Kannada`;
    return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(query)}`;
  }

  const QUIET_QUERY_RE = /\b(silenc\w*|silent|quiet\w*|less\s*crowd\w*|uncrowded|peaceful|secluded|empty|hidden)\b|ಶಾಂತ|ಜನಸಂದಣಿ/gi;

  function normalizeSearchText(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/\bshri\b/g, "sri")
      .replace(/\bswarnvalli\b/g, "swarnavalli")
      .replace(/\bsodhe\b/g, "sonda")
      .replace(/\bmutt\b/g, "matha")
      .replace(/\bshuvaganga\b/g, "shivaganga")
      .replace(/\bbheemana\b/g, "bhimana");
  }

  function getFilteredPlaces() {
    const rawQ = state.searchQuery.trim();
    const normalizedQ = normalizeSearchText(rawQ);
    QUIET_QUERY_RE.lastIndex = 0;
    const wantsQuiet = QUIET_QUERY_RE.test(rawQ);
    const cleanedQ = normalizedQ
      .replace(QUIET_QUERY_RE, " ")
      .replace(/\b(best|for|with|in|near|and|the|to|visit|beaches?|beach|places?)\b/g, " ")
      .replace(/\s+/g, " ")
      .trim();

    const filtered = state.places.filter((place) => {
      const catMatch =
        state.activeCategory === "all" ||
        (state.activeCategory === "quiet"
          ? Boolean(place.quiet)
          : place.category.includes(state.activeCategory));
      if (!catMatch) return false;

      if (wantsQuiet && !place.quiet) {
        return false;
      }

      if (state.activeTaluk !== "all" && place.taluk !== state.activeTaluk) {
        return false;
      }

      if (state.activeSeason !== "all") {
        const tags = place.seasonTags || [];
        if (!tags.includes(state.activeSeason) && !tags.includes("all-year")) {
          return false;
        }
      }

      if (state.activeFee !== "all") {
        const feeType = place.feeType || "check";
        if (feeType !== state.activeFee) {
          return false;
        }
      }

      if (!rawQ) return true;
      const knName = state.i18n.kn?.places?.[place.slug]?.name || place.kannadaName || "";
      const knDesc = state.i18n.kn?.places?.[place.slug]?.shortDesc || "";
      const haystack = normalizeSearchText(
        [
          place.name,
          place.kannadaName,
          knName,
          knDesc,
          place.taluk,
          place.shortDesc,
          place.category.join(" "),
          (place.searchAliases || []).join(" "),
          place.quiet ? "quiet silent less crowd uncrowded peaceful" : "",
        ].join(" ")
      );

      if (haystack.includes(normalizedQ)) return true;
      if (wantsQuiet && (!cleanedQ || haystack.includes(cleanedQ))) {
        return place.category.includes("beaches") && Boolean(place.quiet);
      }
      return false;
    });

    if (state.sortBy === "distance" && state.userCoords) {
      filtered.sort((a, b) => (a._distanceKm ?? Infinity) - (b._distanceKm ?? Infinity));
    } else if (state.sortBy === "name") {
      filtered.sort((a, b) => getPlaceDisplayName(a).localeCompare(getPlaceDisplayName(b)));
    }
    return filtered;
  }

  function populateTalukOptions() {
    if (!els.talukSelect) return;
    const current = els.talukSelect.value || "all";
    const taluks = Array.from(new Set(state.places.map((p) => p.taluk))).sort();
    els.talukSelect.innerHTML = "";
    const allOpt = document.createElement("option");
    allOpt.value = "all";
    allOpt.textContent = t("explore.talukAll", "All taluks");
    els.talukSelect.appendChild(allOpt);
    taluks.forEach((taluk) => {
      const opt = document.createElement("option");
      opt.value = taluk;
      opt.textContent = taluk;
      els.talukSelect.appendChild(opt);
    });
    els.talukSelect.value = current;
  }

  function buildPictureElement(place, isModal = false) {
    if (!place.photo) return null;
    const base = place.photo.replace(/\.jpg$/i, "");
    const picture = document.createElement("picture");
    const sizes = isModal
      ? "(max-width: 780px) 94vw, 760px"
      : "(max-width: 640px) 92vw, (max-width: 1024px) 46vw, 380px";

    const webpSource = document.createElement("source");
    webpSource.type = "image/webp";
    webpSource.srcset = `${base}-800.webp 800w, ${base}.webp 1600w`;
    webpSource.sizes = sizes;

    const img = document.createElement("img");
    img.src = place.photo;
    img.srcset = `${base}-800.jpg 800w, ${base}.jpg 1600w`;
    img.sizes = sizes;
    img.loading = isModal ? "eager" : "lazy";
    img.decoding = "async";
    img.width = place.photoWidth || 1600;
    img.height = place.photoHeight || 1067;
    img.alt = place.photoAlt || `${place.name}, ${place.taluk}, Uttara Kannada`;
    if (place.photoPosition) {
      img.style.objectPosition = place.photoPosition;
    }

    img.addEventListener("error", () => {
      picture.remove();
    });

    picture.append(webpSource, img);
    return picture;
  }

  function createPlaceCard(place) {
    const article = document.createElement("article");
    article.className = "place-card";
    article.dataset.slug = place.slug;

    const primaryCat = place.category[0] || "nature";
    const saved = state.wishlist.has(place.slug);

    const media = document.createElement("div");
    media.className = "card-media";
    media.dataset.cat = primaryCat;

    const fallback = document.createElement("div");
    fallback.className = "card-fallback-label";
    fallback.textContent = place.name;
    media.appendChild(fallback);

    const picture = buildPictureElement(place, false);
    if (picture) {
      fallback.classList.add("sr-only");
      media.appendChild(picture);
    }

    const talukPill = document.createElement("span");
    talukPill.className = "card-taluk-pill";
    talukPill.textContent = place.taluk;
    media.appendChild(talukPill);

    if (typeof place._distanceKm === "number") {
      const distPill = document.createElement("span");
      distPill.className = "card-distance-pill";
      distPill.textContent = formatDistance(place._distanceKm);
      media.appendChild(distPill);
    }

    const wishBtn = document.createElement("button");
    wishBtn.type = "button";
    wishBtn.className = "card-wishlist-btn";
    wishBtn.setAttribute("aria-pressed", String(saved));
    wishBtn.setAttribute(
      "aria-label",
      saved ? `Remove ${place.name} from saved` : `Save ${place.name} to wishlist`
    );
    wishBtn.textContent = saved ? "♥" : "♡";
    wishBtn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      toggleWishlist(place.slug);
    });
    media.appendChild(wishBtn);

    const body = document.createElement("div");
    body.className = "card-body";

    const cats = document.createElement("div");
    cats.className = "card-cats";
    place.category.forEach((cat) => {
      const badge = document.createElement("span");
      badge.className = "badge";
      badge.textContent = getCategoryLabel(cat);
      cats.appendChild(badge);
    });
    if (place.quiet) {
      const quietBadge = document.createElement("span");
      quietBadge.className = "badge badge-quiet";
      quietBadge.textContent = t("explore.quietTag", "Quiet & less crowded");
      cats.appendChild(quietBadge);
    }

    const title = document.createElement("h3");
    title.className = "card-title";
    title.textContent = getPlaceDisplayName(place);

    const kn = document.createElement("p");
    kn.className = "card-kn";
    kn.textContent = state.lang === "kn" ? place.name : place.kannadaName;

    const desc = document.createElement("p");
    desc.className = "card-desc";
    desc.textContent = getPlaceDisplayShortDesc(place);

    const footer = document.createElement("div");
    footer.className = "card-footer";

    const season = document.createElement("span");
    season.className = "card-season";
    season.textContent = place.bestSeason;

    const detailBtn = document.createElement("button");
    detailBtn.type = "button";
    detailBtn.className = "card-detail-btn";
    detailBtn.textContent = t("explore.exploreBtn", "Explore");
    detailBtn.addEventListener("click", () => openPlaceModal(place.slug));

    footer.append(season, detailBtn);
    body.append(cats, title, kn, desc, footer);
    article.append(media, body);
    return article;
  }

  function renderPlaces() {
    const filtered = getFilteredPlaces();
    els.placesGrid.innerHTML = "";

    if (filtered.length === 0) {
      els.emptyState.hidden = false;
    } else {
      els.emptyState.hidden = true;
      const frag = document.createDocumentFragment();
      filtered.forEach((place) => frag.appendChild(createPlaceCard(place)));
      els.placesGrid.appendChild(frag);
    }

    const prefix = t("explore.showingPrefix", "Showing");
    const ofWord = t("explore.showingOf", "of");
    const suffix = t("explore.showingSuffix", "places");
    els.resultsSummary.textContent = `${prefix} ${filtered.length} ${ofWord} ${state.places.length} ${suffix}`;
    if (els.statPlacesCount) {
      els.statPlacesCount.textContent = String(state.places.length);
    }
  }

  function renderSaved() {
    const savedPlaces = state.places.filter((p) => state.wishlist.has(p.slug));
    els.wishlistCount.textContent = String(savedPlaces.length);
    els.heroWishlistCount.textContent = String(savedPlaces.length);
    els.savedGrid.innerHTML = "";

    if (savedPlaces.length === 0) {
      els.savedEmpty.hidden = false;
      els.clearSavedBtn.hidden = true;
      if (els.shareSavedBtn) els.shareSavedBtn.hidden = true;
      return;
    }

    els.savedEmpty.hidden = true;
    els.clearSavedBtn.hidden = false;
    if (els.shareSavedBtn) els.shareSavedBtn.hidden = false;
    const frag = document.createDocumentFragment();
    savedPlaces.forEach((place) => frag.appendChild(createPlaceCard(place)));
    els.savedGrid.appendChild(frag);
  }

  function toggleWishlist(slug) {
    if (state.wishlist.has(slug)) {
      state.wishlist.delete(slug);
    } else {
      state.wishlist.add(slug);
    }
    persistWishlist();
    renderPlaces();
    renderSaved();
    if (state.activePlaceSlug === slug) {
      syncModalSaveButton(slug);
    }
  }

  function syncModalSaveButton(slug) {
    const saved = state.wishlist.has(slug);
    els.modalSaveBtn.setAttribute("aria-pressed", String(saved));
    const saveText = saved ? t("modal.saved", "Saved") : t("modal.save", "Save");
    els.modalSaveBtn.textContent = `${saved ? "♥" : "♡"} ${saveText}`;
  }

  function wmoWeatherLabel(code) {
    if (code === 0) return "Clear sky";
    if (code <= 3) return "Partly cloudy";
    if (code === 45 || code === 48) return "Misty";
    if (code >= 51 && code <= 67) return "Rain";
    if (code >= 71 && code <= 77) return "Haze / Drizzle";
    if (code >= 80 && code <= 82) return "Showers";
    if (code >= 95) return "Thunderstorms";
    return "Coastal breeze";
  }

  async function fetchModalWeather(place) {
    if (!els.modalWeather || !els.modalWeatherValue) return;
    els.modalWeather.hidden = true;
    if (state.weatherAbort) {
      state.weatherAbort.abort();
    }
    if (typeof place.lat !== "number" || typeof place.lng !== "number") return;

    const controller = new AbortController();
    state.weatherAbort = controller;
    const timer = setTimeout(() => controller.abort(), 5000);

    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${place.lat}&longitude=${place.lng}&current=temperature_2m,weather_code,wind_speed_10m&timezone=Asia%2FKolkata`;
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timer);
      if (!res.ok) return;
      const json = await res.json();
      const cur = json.current;
      if (!cur || typeof cur.temperature_2m !== "number") return;
      if (state.activePlaceSlug !== place.slug) return;
      const temp = Math.round(cur.temperature_2m);
      const wind = Math.round(cur.wind_speed_10m ?? 0);
      const cond = wmoWeatherLabel(cur.weather_code);
      els.modalWeatherValue.textContent = `${temp}°C · ${cond} · ${wind} km/h wind`;
      els.modalWeather.hidden = false;
    } catch {
      clearTimeout(timer);
      // Fail silently in poor network / offline conditions
    }
  }

  function renderLightboxSlide() {
    const item = state.lightboxItems[state.lightboxIndex];
    if (!item || !els.lightboxImg || !els.lightboxCaption) return;
    els.lightboxImg.src = item.src;
    els.lightboxImg.alt = item.alt;
    const credit = item.photographer ? ` — Photo: ${item.photographer}` : "";
    els.lightboxCaption.textContent = `${state.lightboxIndex + 1} / ${state.lightboxItems.length} · ${item.alt}${credit}`;
  }

  function openLightbox(items, startIndex = 0) {
    if (!items.length || !els.lightbox) return;
    state.lightboxItems = items;
    state.lightboxIndex = startIndex;
    renderLightboxSlide();
    els.lightbox.hidden = false;
    els.lightboxClose?.focus();
  }

  function closeLightbox() {
    if (!els.lightbox) return;
    els.lightbox.hidden = true;
    els.modalClose?.focus();
  }

  function buildPlaceShareUrl(slug) {
    return `${window.location.origin}${window.location.pathname}#place=${encodeURIComponent(slug)}`;
  }

  function openPlaceModal(slug, manageFocus = true, updateHash = true) {
    const place = state.places.find((p) => p.slug === slug);
    if (!place) return;

    if (manageFocus) {
      state.lastFocusedElement = document.activeElement;
    }
    state.activePlaceSlug = slug;
    if (updateHash) {
      history.replaceState(null, "", `#place=${encodeURIComponent(slug)}`);
    }

    const gallery = Array.isArray(place.gallery) && place.gallery.length
      ? place.gallery.slice(0, 5)
      : [];

    const setMainModalPhoto = (item, idx = 0) => {
      const primaryCat = place.category[0] || "nature";
      els.modalMedia.dataset.cat = primaryCat;
      els.modalMedia.innerHTML = "";
      const label = document.createElement("div");
      label.className = "card-fallback-label";
      label.textContent = `${getPlaceDisplayName(place)} · ${place.taluk}`;
      els.modalMedia.appendChild(label);

      if (item) {
        label.classList.add("sr-only");
        const picture = document.createElement("picture");
        const srcWebp = document.createElement("source");
        srcWebp.type = "image/webp";
        srcWebp.srcset = `${item.webp800 || item.webp} 800w, ${item.webp} 1600w`;
        srcWebp.sizes = "(max-width: 780px) 94vw, 760px";

        const img = document.createElement("img");
        img.src = item.src;
        img.srcset = `${item.src800 || item.src} 800w, ${item.src} 1600w`;
        img.sizes = "(max-width: 780px) 94vw, 760px";
        img.width = item.width || 1600;
        img.height = item.height || 1067;
        img.alt = item.alt || place.photoAlt || place.name;
        if (item.position || (idx === 0 && place.photoPosition)) {
          img.style.objectPosition = item.position || place.photoPosition;
        }
        picture.append(srcWebp, img);
        els.modalMedia.appendChild(picture);
        els.modalMedia.classList.add("has-gallery");
        els.modalMedia.onclick = () => openLightbox(gallery, idx);

        const photographer = item.photographer || place.photoCredit?.photographer;
        const sourceUrl = item.sourceUrl || place.photoCredit?.sourceUrl;
        if (photographer) {
          const creditEl = sourceUrl
            ? document.createElement("a")
            : document.createElement("span");
          creditEl.className = "photo-credit-badge";
          creditEl.textContent = `Photo: ${photographer}`;
          if (creditEl.tagName === "A") {
            creditEl.href = sourceUrl;
            creditEl.target = "_blank";
            creditEl.rel = "noopener noreferrer";
            creditEl.addEventListener("click", (ev) => ev.stopPropagation());
          }
          els.modalMedia.appendChild(creditEl);
        }
      } else {
        els.modalMedia.classList.remove("has-gallery");
        els.modalMedia.onclick = null;
      }
    };

    if (gallery.length) {
      setMainModalPhoto(gallery[0], 0);
    } else if (place.photo) {
      setMainModalPhoto({
        src: place.photo,
        webp: place.photo.replace(/\.jpg$/i, ".webp"),
        width: place.photoWidth,
        height: place.photoHeight,
        alt: place.photoAlt,
        photographer: place.photoCredit?.photographer,
        sourceUrl: place.photoCredit?.sourceUrl,
      }, 0);
    } else {
      setMainModalPhoto(null, 0);
    }

    if (els.modalGalleryStrip) {
      els.modalGalleryStrip.innerHTML = "";
      if (gallery.length > 1) {
        els.modalGalleryStrip.hidden = false;
        gallery.forEach((gItem, idx) => {
          const thumbBtn = document.createElement("button");
          thumbBtn.type = "button";
          thumbBtn.className = `gallery-thumb-btn${idx === 0 ? " active" : ""}`;
          thumbBtn.setAttribute("aria-label", `View photo ${idx + 1} of ${place.name}`);
          const img = document.createElement("img");
          img.src = gItem.src800 || gItem.src;
          img.alt = gItem.alt || `${place.name} photo ${idx + 1}`;
          img.width = 82;
          img.height = 54;
          img.loading = "lazy";
          thumbBtn.appendChild(img);
          thumbBtn.addEventListener("click", () => {
            setMainModalPhoto(gItem, idx);
            els.modalGalleryStrip.querySelectorAll(".gallery-thumb-btn").forEach((b, bIdx) => {
              b.classList.toggle("active", bIdx === idx);
            });
          });
          els.modalGalleryStrip.appendChild(thumbBtn);
        });
      } else {
        els.modalGalleryStrip.hidden = true;
      }
    }

    els.modalTaluk.textContent = `${place.taluk}`;
    els.modalCategories.innerHTML = "";
    place.category.forEach((cat) => {
      const b = document.createElement("span");
      b.className = "badge";
      b.textContent = getCategoryLabel(cat);
      els.modalCategories.appendChild(b);
    });
    if (place.quiet) {
      const qb = document.createElement("span");
      qb.className = "badge badge-quiet";
      qb.textContent = t("explore.quietTag", "Quiet & less crowded");
      els.modalCategories.appendChild(qb);
    }

    els.modalTitle.textContent = getPlaceDisplayName(place);
    els.modalKnTitle.textContent = state.lang === "kn" ? place.name : place.kannadaName;
    els.modalLongDesc.textContent = state.lang === "kn" ? `${getPlaceDisplayShortDesc(place)} — ${place.longDesc}` : place.longDesc;

    // Monsoon caution on beaches & waterfalls
    if (els.modalMonsoon) {
      const needsCaution =
        Boolean(place.monsoonCaution) ||
        place.category.includes("beaches") ||
        place.category.includes("waterfalls");
      els.modalMonsoon.hidden = !needsCaution;
    }

    els.modalSeason.textContent = place.bestSeason;
    els.modalFee.textContent = place.entryFee;
    els.modalTimings.textContent = place.timings;
    els.modalReach.textContent = place.howToReach;

    els.modalTips.innerHTML = "";
    place.tips.forEach((tip) => {
      const li = document.createElement("li");
      li.textContent = tip;
      els.modalTips.appendChild(li);
    });

    // Nearby places chips
    if (els.modalNearby && els.modalNearbyWrap) {
      els.modalNearby.innerHTML = "";
      const nearbyPlaces = (place.nearby || [])
        .map((nslug) => state.places.find((p) => p.slug === nslug))
        .filter(Boolean);
      if (nearbyPlaces.length) {
        els.modalNearbyWrap.hidden = false;
        nearbyPlaces.forEach((np) => {
          const chip = document.createElement("button");
          chip.type = "button";
          chip.className = "nearby-chip";
          chip.textContent = getPlaceDisplayName(np);
          chip.addEventListener("click", () => openPlaceModal(np.slug, false, true));
          els.modalNearby.appendChild(chip);
        });
      } else {
        els.modalNearbyWrap.hidden = true;
      }
    }

    const shareUrl = buildPlaceShareUrl(place.slug);
    els.modalGmapsView.href = buildGoogleMapsSearchUrl(place);
    els.modalGmapsDir.href = buildGoogleMapsDirectionsUrl(place);
    if (els.modalWhatsappBtn) {
      const msg = `${getPlaceDisplayName(place)} (${place.taluk}, Uttara Kannada) — ${shareUrl}`;
      els.modalWhatsappBtn.href = `https://wa.me/?text=${encodeURIComponent(msg)}`;
    }
    if (els.modalCopyBtn) {
      els.modalCopyBtn.textContent = t("modal.copyLink", "Copy link");
    }

    syncModalSaveButton(slug);
    fetchModalWeather(place);

    els.modal.hidden = false;
    document.body.style.overflow = "hidden";
    if (manageFocus) {
      els.modalClose.focus();
    }
  }

  function closePlaceModal() {
    els.modal.hidden = true;
    document.body.style.overflow = "";
    state.activePlaceSlug = null;
    if (window.location.hash.startsWith("#place=")) {
      history.replaceState(null, "", "#explore");
    }
    if (state.lastFocusedElement instanceof HTMLElement) {
      state.lastFocusedElement.focus();
    }
  }

  function trapModalFocus(ev) {
    if (els.modal.hidden || ev.key !== "Tab") return;
    const focusables = els.modalDialog.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (ev.shiftKey && document.activeElement === first) {
      ev.preventDefault();
      last.focus();
    } else if (!ev.shiftKey && document.activeElement === last) {
      ev.preventDefault();
      first.focus();
    }
  }

  function buildFullRouteGoogleMapsUrl(stops) {
    if (!stops.length) return "#";
    const resolveQuery = (slug) => {
      const place = state.places.find((p) => p.slug === slug);
      return place ? place.mapsQuery || `${place.name}, ${place.taluk}, Uttara Kannada` : `${slug}, Uttara Kannada`;
    };
    const queries = stops.map((s) => resolveQuery(s.slug));
    const origin = queries[0];
    const destination = queries[queries.length - 1];
    const waypoints = queries.slice(1, -1);
    let url = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}`;
    if (waypoints.length) {
      url += `&waypoints=${encodeURIComponent(waypoints.join("|"))}`;
    }
    return url;
  }

  function renderItineraries() {
    if (!els.itineraryTabs || !els.itineraryPanel || !state.itineraries.length) return;
    if (!state.activeItineraryId) {
      state.activeItineraryId = state.itineraries[0].id;
    }

    els.itineraryTabs.innerHTML = "";
    state.itineraries.forEach((route) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "itinerary-tab";
      btn.role = "tab";
      const active = route.id === state.activeItineraryId;
      btn.setAttribute("aria-selected", String(active));
      const daysWord = t("plan.daysLabel", "Days");
      const shortTitle = state.lang === "kn" ? route.kannadaTitle : route.title;
      btn.textContent = `${route.days} ${daysWord} · ${shortTitle.split(":")[0].replace(/^\d+\s+\S+\s+/, "")}`;
      btn.addEventListener("click", () => {
        state.activeItineraryId = route.id;
        renderItineraries();
      });
      els.itineraryTabs.appendChild(btn);
    });

    const route =
      state.itineraries.find((r) => r.id === state.activeItineraryId) ||
      state.itineraries[0];
    els.itineraryPanel.innerHTML = "";

    const header = document.createElement("div");
    header.className = "itinerary-header";

    const info = document.createElement("div");
    const h3 = document.createElement("h3");
    h3.className = "itinerary-title";
    h3.textContent = state.lang === "kn" ? route.kannadaTitle : route.title;

    const sum = document.createElement("p");
    sum.className = "itinerary-summary";
    sum.textContent = state.lang === "kn" ? route.kannadaSummary : route.summary;
    info.append(h3, sum);

    const routeBtn = document.createElement("a");
    routeBtn.className = "btn btn-primary";
    routeBtn.href = buildFullRouteGoogleMapsUrl(route.stops);
    routeBtn.target = "_blank";
    routeBtn.rel = "noopener noreferrer";
    routeBtn.textContent = t("plan.openFullRoute", "Open full route in Google Maps");

    header.append(info, routeBtn);

    const list = document.createElement("ol");
    list.className = "timeline";

    route.stops.forEach((stop) => {
      const li = document.createElement("li");
      li.className = "timeline-item";

      const dot = document.createElement("span");
      dot.className = "timeline-dot";
      dot.setAttribute("aria-hidden", "true");

      const card = document.createElement("div");
      card.className = "timeline-card";

      const meta = document.createElement("div");
      meta.className = "timeline-meta";
      const timeSpan = document.createElement("span");
      timeSpan.textContent = stop.time;
      const travelSpan = document.createElement("span");
      travelSpan.className = "timeline-travel";
      travelSpan.textContent = `${t("plan.travelNote", "Travel:")} ${stop.travelTime}`;
      meta.append(timeSpan, travelSpan);

      const place = state.places.find((p) => p.slug === stop.slug);
      const stopBtn = document.createElement("button");
      stopBtn.type = "button";
      stopBtn.className = "timeline-stop-btn";
      stopBtn.textContent = place ? getPlaceDisplayName(place) : stop.slug;
      stopBtn.addEventListener("click", () => openPlaceModal(stop.slug));

      const note = document.createElement("p");
      note.className = "timeline-note";
      note.textContent = stop.note;

      card.append(meta, stopBtn, note);
      li.append(dot, card);
      list.appendChild(li);
    });

    els.itineraryPanel.append(header, list);
  }

  async function loadItineraries() {
    if (!els.itineraryPanel) return;
    try {
      const res = await fetch("./data/itineraries.json");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (Array.isArray(data)) {
        state.itineraries = data;
        renderItineraries();
      }
    } catch {
      els.itineraryPanel.innerHTML = `<p class="section-meta">Could not load itineraries right now. Please check your connection and reload.</p>`;
    }
  }

  function injectStructuredData(places) {
    const existing = document.getElementById("places-jsonld");
    if (existing) existing.remove();

    const baseDomain = "https://uttarakannadadarshan.in";
    const graph = places.map((p) => {
      const node = {
        "@type": "TouristAttraction",
        name: p.name,
        alternateName: p.kannadaName,
        description: p.shortDesc,
        url: `${baseDomain}/#place=${encodeURIComponent(p.slug)}`,
        touristType: p.category,
        address: {
          "@type": "PostalAddress",
          addressLocality: p.taluk,
          addressRegion: "Karnataka",
          addressCountry: "IN",
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: p.lat,
          longitude: p.lng,
        },
      };
      if (p.photo) {
        node.image = `${baseDomain}${p.photo.replace(/^\./, "")}`;
      }
      if (p.feeType === "free") {
        node.isAccessibleForFree = true;
      }
      return node;
    });

    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = "places-jsonld";
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": graph,
    });
    document.head.appendChild(script);
  }

  function registerServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./service-worker.js").catch(() => {
        // Ignore SW registration failure on unsupported local origins
      });
    });
  }

  function initContactForm() {
    const form = els.contactForm;
    if (!form) return;
    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      if (els.contactError) els.contactError.hidden = true;
      if (els.contactSuccess) els.contactSuccess.hidden = true;
      if (els.contactSubmit) els.contactSubmit.disabled = true;

      try {
        const body = new URLSearchParams(new FormData(form)).toString();
        const res = await fetch("/", {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body,
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        form.reset();
        if (els.contactSuccess) els.contactSuccess.hidden = false;
      } catch {
        if (els.contactError) {
          els.contactError.textContent =
            "Form submission requires Netlify hosting (or an active connection). Please try again once deployed.";
          els.contactError.hidden = false;
        }
      } finally {
        if (els.contactSubmit) els.contactSubmit.disabled = false;
      }
    });
  }

  async function loadPlaces() {
    els.errorBanner.hidden = true;
    try {
      const response = await fetch("./data/places.json");
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = await response.json();
      if (!Array.isArray(data)) {
        throw new Error("Unexpected JSON payload");
      }
      state.places = data;
      injectStructuredData(data);
      populateTalukOptions();
      handleDeepLink();
      renderPlaces();
      renderSaved();
      initDistrictMap();
      refreshMapMarkers(true);
      renderItineraries();
    } catch (err) {
      els.placesGrid.innerHTML = "";
      els.resultsSummary.textContent = "Failed to load places";
      els.errorBanner.hidden = false;
      els.errorDetail.textContent = `Could not fetch ./data/places.json (${err.message}). Serve this folder over HTTP (e.g. npx serve) and retry.`;
    }
  }

  function handleDeepLink() {
    const hash = window.location.hash || "";
    if (hash.startsWith("#place=")) {
      const slug = decodeURIComponent(hash.slice("#place=".length));
      if (state.places.some((p) => p.slug === slug)) {
        openPlaceModal(slug, true, false);
      }
    } else if (hash.startsWith("#saved=")) {
      const raw = decodeURIComponent(hash.slice("#saved=".length));
      const slugs = raw.split(",").map((s) => s.trim()).filter(Boolean);
      const valid = slugs.filter((slug) => state.places.some((p) => p.slug === slug));
      if (valid.length) {
        valid.forEach((s) => state.wishlist.add(s));
        persistWishlist();
        renderPlaces();
        renderSaved();
        document.getElementById("saved")?.scrollIntoView({ behavior: "smooth" });
      }
    }
  }

  function bindEvents() {
    window.addEventListener("hashchange", handleDeepLink);

    els.langBtn?.addEventListener("click", () => {
      setLanguage(state.lang === "kn" ? "en" : "kn");
    });

    els.themeBtn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme");
      applyTheme(current === "dark" ? "light" : "dark");
    });

    els.searchInput.addEventListener("input", (ev) => {
      state.searchQuery = ev.target.value;
      renderPlaces();
      refreshMapMarkers();
    });

    els.talukSelect?.addEventListener("change", (ev) => {
      state.activeTaluk = ev.target.value;
      renderPlaces();
      refreshMapMarkers(true);
    });

    els.seasonSelect?.addEventListener("change", (ev) => {
      state.activeSeason = ev.target.value;
      renderPlaces();
      refreshMapMarkers(true);
    });

    els.feeSelect?.addEventListener("change", (ev) => {
      state.activeFee = ev.target.value;
      renderPlaces();
      refreshMapMarkers(true);
    });

    els.sortSelect?.addEventListener("change", (ev) => {
      const val = ev.target.value;
      if (val === "distance" && !state.userCoords) {
        requestNearMe();
      } else {
        state.sortBy = val;
        renderPlaces();
      }
    });

    const handleCategoryClick = (ev) => {
      const btn = ev.target.closest("button[data-category]");
      if (!btn) return;
      syncCategoryButtons(btn.dataset.category);
      renderPlaces();
      refreshMapMarkers(true);
    };

    els.categoryChips.addEventListener("click", handleCategoryClick);
    els.mapCategoryChips?.addEventListener("click", handleCategoryClick);

    els.nearMeBtn?.addEventListener("click", requestNearMe);
    els.mapNearMeBtn?.addEventListener("click", requestNearMe);

    els.resetFiltersBtn.addEventListener("click", () => {
      state.searchQuery = "";
      state.activeTaluk = "all";
      state.activeSeason = "all";
      state.activeFee = "all";
      state.sortBy = "default";
      els.searchInput.value = "";
      if (els.talukSelect) els.talukSelect.value = "all";
      if (els.seasonSelect) els.seasonSelect.value = "all";
      if (els.feeSelect) els.feeSelect.value = "all";
      if (els.sortSelect) els.sortSelect.value = "default";
      syncCategoryButtons("all");
      renderPlaces();
      refreshMapMarkers(true);
    });

    els.retryBtn.addEventListener("click", loadPlaces);

    els.clearSavedBtn.addEventListener("click", () => {
      state.wishlist.clear();
      persistWishlist();
      renderPlaces();
      renderSaved();
    });

    els.shareSavedBtn?.addEventListener("click", async () => {
      const slugs = Array.from(state.wishlist);
      if (!slugs.length) return;
      const listUrl = `${window.location.origin}${window.location.pathname}#saved=${encodeURIComponent(slugs.join(","))}`;
      if (navigator.share) {
        try {
          await navigator.share({
            title: "My Uttara Kannada Darshan Wishlist",
            text: `Explore ${slugs.length} places I saved in Uttara Kannada:`,
            url: listUrl,
          });
          return;
        } catch {
          // Fall through to clipboard copy
        }
      }
      try {
        await navigator.clipboard.writeText(listUrl);
        if (els.savedShareFeedback) {
          els.savedShareFeedback.textContent = t("saved.copied", "Wishlist link copied!");
          els.savedShareFeedback.hidden = false;
          setTimeout(() => {
            els.savedShareFeedback.hidden = true;
          }, 3500);
        }
      } catch {
        window.prompt("Copy your wishlist link:", listUrl);
      }
    });

    els.modalShareBtn?.addEventListener("click", async () => {
      const place = state.places.find((p) => p.slug === state.activePlaceSlug);
      if (!place) return;
      const url = buildPlaceShareUrl(place.slug);
      if (navigator.share) {
        try {
          await navigator.share({
            title: getPlaceDisplayName(place),
            text: getPlaceDisplayShortDesc(place),
            url,
          });
          return;
        } catch {
          // User cancelled or unsupported; fallback silently
        }
      }
      els.modalCopyBtn?.click();
    });

    els.modalCopyBtn?.addEventListener("click", async () => {
      if (!state.activePlaceSlug) return;
      const url = buildPlaceShareUrl(state.activePlaceSlug);
      try {
        await navigator.clipboard.writeText(url);
        els.modalCopyBtn.textContent = t("modal.copied", "Copied!");
        setTimeout(() => {
          if (els.modalCopyBtn) {
            els.modalCopyBtn.textContent = t("modal.copyLink", "Copy link");
          }
        }, 2500);
      } catch {
        window.prompt("Copy destination link:", url);
      }
    });

    els.lightboxClose?.addEventListener("click", closeLightbox);
    els.lightboxPrev?.addEventListener("click", () => {
      if (!state.lightboxItems.length) return;
      state.lightboxIndex = (state.lightboxIndex - 1 + state.lightboxItems.length) % state.lightboxItems.length;
      renderLightboxSlide();
    });
    els.lightboxNext?.addEventListener("click", () => {
      if (!state.lightboxItems.length) return;
      state.lightboxIndex = (state.lightboxIndex + 1) % state.lightboxItems.length;
      renderLightboxSlide();
    });
    els.lightbox?.addEventListener("click", (ev) => {
      if (ev.target === els.lightbox) closeLightbox();
    });

    const scrollToSaved = () => {
      document.getElementById("saved")?.scrollIntoView({ behavior: "smooth" });
    };
    els.savedJumpBtn.addEventListener("click", scrollToSaved);
    els.heroSavedBtn.addEventListener("click", scrollToSaved);

    els.modalClose.addEventListener("click", closePlaceModal);
    els.modal.addEventListener("click", (ev) => {
      if (ev.target === els.modal) {
        closePlaceModal();
      }
    });
    els.modalSaveBtn.addEventListener("click", () => {
      if (state.activePlaceSlug) {
        toggleWishlist(state.activePlaceSlug);
      }
    });

    document.addEventListener("keydown", (ev) => {
      if (els.lightbox && !els.lightbox.hidden) {
        if (ev.key === "Escape") {
          closeLightbox();
          return;
        }
        if (ev.key === "ArrowLeft") {
          els.lightboxPrev?.click();
          return;
        }
        if (ev.key === "ArrowRight") {
          els.lightboxNext?.click();
          return;
        }
      }
      if (ev.key === "Escape" && !els.modal.hidden) {
        closePlaceModal();
      }
      trapModalFocus(ev);
    });
  }

  initTheme();
  initHeroVideo();
  initFilmFacade();
  initContactForm();
  registerServiceWorker();
  bindEvents();
  Promise.all([setLanguage(state.lang), loadPlaces(), loadItineraries()]);
})();
