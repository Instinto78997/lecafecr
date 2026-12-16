"use strict";

(function () {
  const RESTAURANT_PHONE = "50640349031";
  const STORAGE_KEY = "lecafe_reservations_v1";

  const MENU_ITEMS = [
    {
      id: "des-brioche",
      name: "Tostada Brioche y Huevos Pochados",
      category: "desayunos",
      price: 5400,
      description: "Pan brioche artesanal tostado en mantequilla, aguacate hass, dos huevos pochados, tomates cherry rostizados y brotes tiernos.",
      tags: ["vegetariano"]
    },
    {
      id: "des-pinto",
      name: "Desayuno Alajuelense de la Casa",
      category: "desayunos",
      price: 4900,
      description: "Gallo pinto tradicional aromático con culantro coyote, huevos al gusto, queso blanco prensado, plátano maduro y tortilla palmeada.",
      tags: ["sin-gluten"]
    },
    {
      id: "des-croissant-ben",
      name: "Croissant Benedictino",
      category: "desayunos",
      price: 5800,
      description: "Croissant recién horneado relleno de jamón artesanal curado, espinaca salteada, huevos pochados y salsa holandesa ligera.",
      tags: []
    },
    {
      id: "des-bowl",
      name: "Parfait de Yogur Griego y Granola",
      category: "desayunos",
      price: 4200,
      description: "Yogur natural sin azúcar añadido, granola tostada con miel de abeja de altura, frutos rojos frescos y semillas de chía.",
      tags: ["vegetariano", "sin-gluten"]
    },
    {
      id: "rep-croissant",
      name: "Croissant de Mantequilla Francesa",
      category: "reposteria",
      price: 2200,
      description: "Laminado de 72 horas con fermentación lenta, corteza crujiente dorada y miga aireada.",
      tags: ["vegetariano"]
    },
    {
      id: "rep-tartaleta",
      name: "Tartaleta de Frutos Rojos y Vainilla",
      category: "reposteria",
      price: 3400,
      description: "Masa sablé de almendra, crema diplomática de vainilla natural y selección de fresas, moras y arándanos.",
      tags: ["vegetariano"]
    },
    {
      id: "rep-pain-choc",
      name: "Pain au Chocolat 70%",
      category: "reposteria",
      price: 2600,
      description: "Hojaldre clásico con doble barra de chocolate oscuro costarricense de origen único.",
      tags: ["vegetariano"]
    },
    {
      id: "rep-vasco",
      name: "Cheesecake Vasco de Maracuyá",
      category: "reposteria",
      price: 3800,
      description: "Horneado a alta temperatura con centro cremoso, servido con reducción natural de maracuyá.",
      tags: ["vegetariano", "sin-gluten"]
    },
    {
      id: "rep-eclair",
      name: "Éclair de Café Tarrazú",
      category: "reposteria",
      price: 3100,
      description: "Pasta choux ligera rellena de crema pastelera infusionada con espresso y glaseado de moka.",
      tags: ["vegetariano"]
    },
    {
      id: "caf-espresso",
      name: "Espresso Doble de Altura",
      category: "cafe",
      price: 1800,
      description: "Micro-lote costarricense de tueste medio, notas a cacao tostado, panela y acidez cítrica balanceada.",
      tags: ["vegetariano", "sin-gluten"]
    },
    {
      id: "caf-latte",
      name: "Latte Clásico Le Café",
      category: "cafe",
      price: 2400,
      description: "Doble carga de espresso con leche texturizada sedosa. Disponible con leche de almendra o avena.",
      tags: ["vegetariano", "sin-gluten"]
    },
    {
      id: "caf-v60",
      name: "Método Filtrado V60",
      category: "cafe",
      price: 2900,
      description: "Extracción manual en mesa para resaltar perfiles florales y frutales de nuestra cosecha de temporada.",
      tags: ["vegetariano", "sin-gluten"]
    },
    {
      id: "caf-coldbrew",
      name: "Cold Brew Macerado 18 Horas",
      category: "cafe",
      price: 2700,
      description: "Infusión en frío de cuerpo limpio y dulzor natural, servida sobre hielo cristalino con piel de naranja.",
      tags: ["vegetariano", "sin-gluten"]
    },
    {
      id: "alm-pavo-brie",
      name: "Sándwich de Pavo y Brie en Masa Madre",
      category: "almuerzos",
      price: 6200,
      description: "Pechuga de pavo rostizada, queso brie fundido, mermelada casera de higos y rúgula fresca en pan de masa madre.",
      tags: []
    },
    {
      id: "alm-quiche",
      name: "Quiche de Espinaca y Queso de Cabra",
      category: "almuerzos",
      price: 5200,
      description: "Masa quebrada artesanal rellena de espinaca, puerro confitado y queso de cabra, acompañada de ensalada verde.",
      tags: ["vegetariano"]
    },
    {
      id: "alm-crema",
      name: "Crema de Tomate Rostizado y Focaccia",
      category: "almuerzos",
      price: 4800,
      description: "Tomates maduros asados con albahaca fresca y aceite de oliva extra virgen, servida con focaccia de romero.",
      tags: ["vegetariano"]
    }
  ];

  const CATEGORY_LABELS = {
    desayunos: "Desayunos",
    reposteria: "Repostería",
    cafe: "Café de Especialidad",
    almuerzos: "Almuerzos"
  };

  const TAG_LABELS = {
    vegetariano: "Vegetariano",
    "sin-gluten": "Sin gluten"
  };

  const state = {
    category: "todos",
    diet: "todos",
    search: ""
  };

  function normalizeText(value) {
    return value
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
  }

  function formatCRC(amount) {
    return "\u20A1" + amount.toLocaleString("es-CR");
  }

  /* 1. Estado abierto/cerrado según hora de Costa Rica */
  function updateOpenStatus() {
    const pill = document.getElementById("open-status");
    const textEl = document.getElementById("open-status-text");
    if (!pill || !textEl) return;

    const now = new Date();
    const crTime = new Date(
      now.toLocaleString("en-US", { timeZone: "America/Costa_Rica" })
    );
    const day = crTime.getDay(); // 0 = Domingo
    const hour = crTime.getHours() + crTime.getMinutes() / 60;

    const openHour = day === 0 ? 8 : 7;
    const closeHour = day === 0 ? 18 : 19;
    const isOpen = hour >= openHour && hour < closeHour;

    pill.classList.toggle("is-closed", !isOpen);
    textEl.textContent = isOpen
      ? `Abierto ahora · Cierra a las ${closeHour}:00`
      : `Cerrado ahora · Abre a las 0${openHour}:00`;
  }

  /* 2. Menú móvil accesible */
  function initMobileMenu() {
    const toggle = document.getElementById("menu-toggle");
    const drawer = document.getElementById("mobile-drawer");
    if (!toggle || !drawer) return;

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", String(open));
      drawer.hidden = !open;
    }

    toggle.addEventListener("click", () => {
      const isExpanded = toggle.getAttribute("aria-expanded") === "true";
      setOpen(!isExpanded);
    });

    drawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && !drawer.hidden) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* 3. Renderizado y filtrado de La Carta */
  function renderMenu() {
    const container = document.getElementById("menu-list");
    const emptyState = document.getElementById("menu-empty");
    if (!container || !emptyState) return;

    const query = normalizeText(state.search.trim());

    const filtered = MENU_ITEMS.filter((item) => {
      const matchCategory =
        state.category === "todos" || item.category === state.category;
      const matchDiet =
        state.diet === "todos" || item.tags.includes(state.diet);
      const matchSearch =
        !query ||
        normalizeText(item.name).includes(query) ||
        normalizeText(item.description).includes(query);

      return matchCategory && matchDiet && matchSearch;
    });

    container.innerHTML = "";

    if (filtered.length === 0) {
      emptyState.hidden = false;
      return;
    }

    emptyState.hidden = true;
    const fragment = document.createDocumentFragment();

    filtered.forEach((item) => {
      const article = document.createElement("article");
      article.className = "menu-item";

      const tagsHtml = [
        `<span class="tag">${CATEGORY_LABELS[item.category]}</span>`,
        ...item.tags.map((t) => `<span class="tag">${TAG_LABELS[t]}</span>`)
      ].join("");

      article.innerHTML = `
        <div class="menu-item-top">
          <h3 class="menu-item-name">${item.name}</h3>
          <span class="menu-item-price">${formatCRC(item.price)}</span>
        </div>
        <p class="menu-item-desc">${item.description}</p>
        <div class="menu-item-tags">${tagsHtml}</div>
      `;

      fragment.appendChild(article);
    });

    container.appendChild(fragment);
  }

  function initMenuFilters() {
    const tabButtons = document.querySelectorAll(".tab-btn");
    const pillButtons = document.querySelectorAll(".pill-btn");
    const searchInput = document.getElementById("menu-search");
    const resetBtn = document.getElementById("reset-menu-filters");

    tabButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        tabButtons.forEach((b) => {
          b.classList.remove("is-active");
          b.setAttribute("aria-selected", "false");
        });
        btn.classList.add("is-active");
        btn.setAttribute("aria-selected", "true");
        state.category = btn.dataset.category || "todos";
        renderMenu();
      });
    });

    pillButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        pillButtons.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        state.diet = btn.dataset.diet || "todos";
        renderMenu();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", (event) => {
        state.search = event.target.value;
        renderMenu();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        state.category = "todos";
        state.diet = "todos";
        state.search = "";
        if (searchInput) searchInput.value = "";
        tabButtons.forEach((b) => {
          const active = b.dataset.category === "todos";
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-selected", String(active));
        });
        pillButtons.forEach((b) => {
          b.classList.toggle("is-active", b.dataset.diet === "todos");
        });
        renderMenu();
      });
    }

    renderMenu();
  }

  /* 4. Sistema de Reservaciones */
  function populateTimeSlots(dateStr) {
    const timeSelect = document.getElementById("res-time");
    if (!timeSelect) return;

    let isSunday = false;
    if (dateStr) {
      const [y, m, d] = dateStr.split("-").map(Number);
      const selected = new Date(y, m - 1, d);
      isSunday = selected.getDay() === 0;
    }

    const startHour = isSunday ? 8 : 7;
    const endHour = isSunday ? 17.5 : 18.5;

    const previous = timeSelect.value;
    timeSelect.innerHTML = "";

    for (let h = startHour; h <= endHour; h += 0.5) {
      const hours = Math.floor(h);
      const mins = h % 1 === 0 ? "00" : "30";
      const label = `${String(hours).padStart(2, "0")}:${mins}`;
      const option = document.createElement("option");
      option.value = label;
      option.textContent = label;
      timeSelect.appendChild(option);
    }

    if (previous && Array.from(timeSelect.options).some((o) => o.value === previous)) {
      timeSelect.value = previous;
    }
  }

  function loadSavedReservations() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  function saveReservation(record) {
    const existing = loadSavedReservations();
    const updated = [record, ...existing].slice(0, 4);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignorar si localStorage no está disponible
    }
    renderSavedReservations();
  }

  function renderSavedReservations() {
    const box = document.getElementById("saved-reservations-box");
    const list = document.getElementById("saved-reservations-list");
    if (!box || !list) return;

    const items = loadSavedReservations();
    if (items.length === 0) {
      box.hidden = true;
      return;
    }

    box.hidden = false;
    list.innerHTML = "";
    items.forEach((item) => {
      const li = document.createElement("li");
      li.innerHTML = `
        <span><strong>${item.code}</strong> · ${item.date} a las ${item.time}</span>
        <span>${item.guests} pers.</span>
      `;
      list.appendChild(li);
    });
  }

  function formatDisplayDate(dateStr) {
    const [y, m, d] = dateStr.split("-").map(Number);
    const dateObj = new Date(y, m - 1, d);
    return dateObj.toLocaleDateString("es-CR", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  }

  function initReservations() {
    const form = document.getElementById("reservation-form");
    const dateInput = document.getElementById("res-date");
    const confPanel = document.getElementById("confirmation-panel");
    const confCode = document.getElementById("conf-code");
    const confSummary = document.getElementById("conf-summary");
    const confWhatsapp = document.getElementById("conf-whatsapp");
    const confCopy = document.getElementById("conf-copy");
    const confNew = document.getElementById("conf-new");

    if (!form || !dateInput) return;

    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, "0");
    const dd = String(today.getDate()).padStart(2, "0");
    const todayIso = `${yyyy}-${mm}-${dd}`;

    dateInput.min = todayIso;
    dateInput.value = todayIso;
    populateTimeSlots(todayIso);
    renderSavedReservations();

    dateInput.addEventListener("change", () => {
      populateTimeSlots(dateInput.value);
    });

    let lastSummaryPlain = "";

    function setError(inputId, errorId, message) {
      const input = document.getElementById(inputId);
      const err = document.getElementById(errorId);
      if (input) input.classList.toggle("is-invalid", Boolean(message));
      if (err) err.textContent = message || "";
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const name = document.getElementById("res-name").value.trim();
      const phone = document.getElementById("res-phone").value.trim();
      const email = document.getElementById("res-email").value.trim();
      const date = dateInput.value;
      const time = document.getElementById("res-time").value;
      const guests = document.getElementById("res-guests").value;
      const zone = document.getElementById("res-zone").value;
      const notes = document.getElementById("res-notes").value.trim();

      let valid = true;

      if (name.length < 2) {
        setError("res-name", "err-name", "Ingrese su nombre completo.");
        valid = false;
      } else {
        setError("res-name", "err-name", "");
      }

      if (phone.replace(/\D/g, "").length < 8) {
        setError("res-phone", "err-phone", "Ingrese un teléfono válido de al menos 8 dígitos.");
        valid = false;
      } else {
        setError("res-phone", "err-phone", "");
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setError("res-email", "err-email", "Ingrese un correo electrónico válido.");
        valid = false;
      } else {
        setError("res-email", "err-email", "");
      }

      if (!date || date < todayIso) {
        setError("res-date", "err-date", "Seleccione una fecha actual o futura.");
        valid = false;
      } else {
        setError("res-date", "err-date", "");
      }

      if (!valid) return;

      const code = "LC-" + Math.floor(1000 + Math.random() * 9000);
      const niceDate = formatDisplayDate(date);

      saveReservation({ code, name, date, time, guests, zone });

      lastSummaryPlain = [
        `Solicitud de Reserva ${code} — Le Café Alajuela`,
        `Nombre: ${name}`,
        `Teléfono: ${phone}`,
        `Fecha: ${niceDate}`,
        `Hora: ${time}`,
        `Personas: ${guests}`,
        `Ambiente: ${zone}`,
        notes ? `Notas: ${notes}` : null
      ]
        .filter(Boolean)
        .join("\n");

      if (confCode) confCode.textContent = code;
      if (confSummary) {
        confSummary.innerHTML = `
          <strong>Titular:</strong> ${name}<br>
          <strong>Fecha y hora:</strong> ${niceDate} a las ${time}<br>
          <strong>Mesa:</strong> ${guests} ${Number(guests) === 1 ? "persona" : "personas"} · ${zone}<br>
          ${notes ? `<strong>Notas:</strong> ${notes}` : ""}
        `;
      }

      if (confWhatsapp) {
        confWhatsapp.href = `https://wa.me/${RESTAURANT_PHONE}?text=${encodeURIComponent(lastSummaryPlain)}`;
      }

      form.hidden = true;
      confPanel.hidden = false;
    });

    if (confCopy) {
      confCopy.addEventListener("click", async () => {
        if (!lastSummaryPlain) return;
        try {
          await navigator.clipboard.writeText(lastSummaryPlain);
          const original = confCopy.textContent;
          confCopy.textContent = "Resumen copiado";
          setTimeout(() => {
            confCopy.textContent = original;
          }, 2200);
        } catch {
          confCopy.textContent = "No se pudo copiar";
        }
      });
    }

    if (confNew) {
      confNew.addEventListener("click", () => {
        form.reset();
        dateInput.value = todayIso;
        populateTimeSlots(todayIso);
        confPanel.hidden = true;
        form.hidden = false;
      });
    }
  }

  function initFooterYear() {
    const yearEl = document.getElementById("footer-year");
    if (yearEl) {
      yearEl.textContent = `© ${new Date().getFullYear()} Le Café`;
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    updateOpenStatus();
    initMobileMenu();
    initMenuFilters();
    initReservations();
    initFooterYear();
  });
})();
