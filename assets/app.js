(function () {
  const LOCAL_API_BASE = "http://localhost:3000";
  const LANG_KEY = "fleetLang";

  function resolveApiBase() {
    if (window.__API_BASE__) {
      return String(window.__API_BASE__).replace(/\/$/, "");
    }

    const metaApiBase = document.querySelector('meta[name="fleet-api-base"]');
    if (metaApiBase && metaApiBase.content) {
      return String(metaApiBase.content).replace(/\/$/, "");
    }

    const storedApiBase = localStorage.getItem("fleetApiBase");
    if (storedApiBase) {
      return String(storedApiBase).replace(/\/$/, "");
    }

    const { protocol, origin, hostname, port } = window.location;

    if (protocol === "file:") {
      return LOCAL_API_BASE;
    }

    // If frontend is served from a non-backend local port (for example Live Server),
    // route API calls to backend default port.
    if ((hostname === "localhost" || hostname === "127.0.0.1") && port && port !== "3000") {
      return LOCAL_API_BASE;
    }

    return origin;
  }

  const apiBase = resolveApiBase();

  const dictionaries = {
    en: {
      language: "Language",
      deleteConfirm: "Are you sure you want to delete this record?",
      save: "Save",
      update: "Update",
      cancel: "Cancel",
      add: "Add",
      edit: "Edit",
      remove: "Delete",
      noData: "No data available",
    },
    de: {
      language: "Sprache",
      deleteConfirm: "Mochten Sie diesen Datensatz wirklich loschen?",
      save: "Speichern",
      update: "Aktualisieren",
      cancel: "Abbrechen",
      add: "Neu",
      edit: "Bearbeiten",
      remove: "Loschen",
      noData: "Keine Daten verfugbar",
    },
  };

  const deTextMap = {
    "Home": "Startseite",
    "Dashboard": "Dashboard",
    "Vehicles": "Fahrzeuge",
    "Employees": "Mitarbeiter",
    "Service": "Service",
    "Expenses": "Ausgaben",
    "Reports": "Berichte",
    "Enterprise": "Unternehmen",
    "Help": "Hilfe",
    "My Account": "Mein Konto",
    "Navigation": "Navigation",
    "Executive Overview": "Gesamtubersicht",
    "Fleet Manager": "Flottenmanager",
    "Vehicle Detail": "Fahrzeugdetail",
    "Reporting Centre": "Berichtszentrum",
    "Fleet Summary": "Flottenubersicht",
    "Urgent Alerts": "Dringende Warnungen",
    "No critical alerts.": "Keine kritischen Warnungen.",
    "Vehicle List": "Fahrzeugliste",
    "Add Vehicle": "Fahrzeug hinzufugen",
    "License Plate": "Kennzeichen",
    "Make": "Marke",
    "Model": "Modell",
    "Mileage": "Kilometerstand",
    "Status": "Status",
    "TUV Expiry Date": "TUV Ablaufdatum",
    "Save": "Speichern",
    "Update": "Aktualisieren",
    "Cancel": "Abbrechen",
    "Filters": "Filter",
    "Assigned": "Zugewiesen",
    "Unassigned": "Nicht zugewiesen",
    "Assign Vehicle": "Fahrzeug zuweisen",
    "Driver": "Fahrer",
    "Start Date": "Startdatum",
    "Assign": "Zuweisen",
    "Edit": "Bearbeiten",
    "Delete": "Loschen",
    "Employees Directory": "Mitarbeiterverzeichnis",
    "Employee and Driver Registry": "Mitarbeiter- und Fahrerregister",
    "Role and assignment management": "Rollen- und Zuordnungsverwaltung",
    "Add Employee": "Mitarbeiter hinzufugen",
    "Employee Code": "Mitarbeiternummer",
    "First Name": "Vorname",
    "Last Name": "Nachname",
    "Role": "Rolle",
    "Email": "E-Mail",
    "Phone": "Telefon",
    "Assigned Vehicle": "Zugewiesenes Fahrzeug",
    "Service and Maintenance": "Service und Wartung",
    "Maintenance": "Wartung",
    "TUV Alerts": "TUV Warnungen",
    "Service Records": "Serviceeintrage",
    "Add Service": "Service hinzufugen",
    "Vehicle": "Fahrzeug",
    "Service Type": "Servicetyp",
    "Date": "Datum",
    "Cost": "Kosten",
    "Expense Management": "Ausgabenverwaltung",
    "Expense and Financial Tracking": "Ausgaben- und Finanzverfolgung",
    "Expense Category Totals": "Ausgabensummen nach Kategorie",
    "Expense Records": "Ausgabeneintrage",
    "Add Expense": "Ausgabe hinzufugen",
    "Category": "Kategorie",
    "Amount": "Betrag",
    "Description": "Beschreibung",
    "Quick Exports": "Schnellexporte",
    "Report Catalogue": "Berichtskatalog",
    "Report Summary": "Berichtszusammenfassung",
    "Top Vehicles by Expenses": "Top-Fahrzeuge nach Ausgaben",
    "Expense by Category": "Ausgaben nach Kategorie",
    "Vehicle Report PDF": "Fahrzeugbericht PDF",
    "TUV Compliance Report (Excel)": "TUV Konformitatsbericht (Excel)",
    "Expense Excel Export": "Ausgaben-Excel-Export",
    "Open Enterprise Dashboard": "Unternehmensdashboard offnen",
    "Enterprise Fleet Dashboard": "Unternehmens-Flottendashboard",
    "Cross-business KPIs, compliance, and financial performance": "Bereichsubergreifende KPIs, Compliance und Finanzleistung",
    "Exports": "Exporte",
    "Export Overview (Excel)": "Ubersicht exportieren (Excel)",
    "Export Compliance (Excel)": "Compliance exportieren (Excel)",
    "Export Finance (Excel)": "Finanzen exportieren (Excel)",
    "Export PDF": "PDF exportieren",
    "Enterprise KPI Summary": "Unternehmens-KPI-Ubersicht",
    "Current Vehicle Assignments": "Aktuelle Fahrzeugzuweisungen",
    "Compliance Status": "Compliance-Status",
    "Financial Reports": "Finanzberichte"
  };

  const dePlaceholderMap = {
    "Search this site": "Diese Seite durchsuchen",
    "Search vehicles or reports": "Fahrzeuge oder Berichte suchen",
    "Search by plate or VIN": "Nach Kennzeichen oder VIN suchen",
    "Search employee": "Mitarbeiter suchen",
    "Search service records": "Serviceeintrage suchen",
    "Search expenses": "Ausgaben suchen",
    "Search reports": "Berichte suchen",
    "Search dashboard": "Dashboard durchsuchen",
    "e.g. Volkswagen": "z. B. Volkswagen",
    "Technician": "Techniker",
    "Oil Change": "Olwechsel"
  };

  const deTitleMap = {
    "Fleet Dashboard": "Flotten-Dashboard",
    "Fleet Manager": "Flottenmanager",
    "Employees": "Mitarbeiter",
    "Service": "Service",
    "Expenses": "Ausgaben",
    "Reports": "Berichte",
    "Enterprise Dashboard": "Unternehmens-Dashboard",
    "Fleet Store Login": "Flottenportal Anmeldung",
    "Vehicle Detail": "Fahrzeugdetail"
  };

  function apiUrl(path) {
    const normalized = String(path || "");
    return `${apiBase}${normalized.startsWith("/") ? normalized : `/${normalized}`}`;
  }

  function withCacheBust(url, method) {
    if (String(method || "GET").toUpperCase() !== "GET") return url;
    const sep = url.includes("?") ? "&" : "?";
    return `${url}${sep}_ts=${Date.now()}`;
  }

  function getCurrentUser() {
    try {
      return JSON.parse(localStorage.getItem("currentUser") || "null");
    } catch (_err) {
      return null;
    }
  }

  function getCurrentUserRole() {
    const user = getCurrentUser();
    if (!user || !user.role) return null;
    return String(user.role).toLowerCase();
  }

  function canWriteRole() {
    const role = getCurrentUserRole();
    if (!role) return true;
    return role === "admin" || role === "manager";
  }

  async function apiFetch(path, options) {
    const role = getCurrentUserRole();
    const merged = { ...(options || {}) };
    const headers = { ...(merged.headers || {}) };
    if (role) {
      headers["x-user-role"] = role;
    }
    headers["Cache-Control"] = "no-cache";
    headers.Pragma = "no-cache";
    merged.headers = headers;
    const url = withCacheBust(apiUrl(path), merged.method);
    return fetch(url, merged);
  }

  async function readJson(response) {
    try {
      return await response.json();
    } catch (_err) {
      return { success: false, message: `Request failed (${response.status})` };
    }
  }

  function getLang() {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === "de" || saved === "en") return saved;
    const byBrowser = (navigator.language || "en").toLowerCase();
    return byBrowser.startsWith("de") ? "de" : "en";
  }

  function setLang(lang) {
    const normalized = lang === "de" ? "de" : "en";
    localStorage.setItem(LANG_KEY, normalized);
    document.documentElement.lang = normalized;
    return normalized;
  }

  function t(key) {
    const lang = getLang();
    return dictionaries[lang][key] || dictionaries.en[key] || key;
  }

  function locale() {
    return getLang() === "de" ? "de-DE" : "en-US";
  }

  function formatNumber(value) {
    return Number(value || 0).toLocaleString(locale());
  }

  function formatCurrency(value) {
    return new Intl.NumberFormat(locale(), {
      style: "currency",
      currency: "EUR",
      minimumFractionDigits: 2,
    }).format(Number(value || 0));
  }

  function confirmDelete(message) {
    return window.confirm(message || t("deleteConfirm"));
  }

  function injectLanguageSelector() {
    const topContainers = document.querySelectorAll(".site-top .container");
    if (!topContainers.length) return;
    const host = topContainers[0];
    if (host.querySelector("#langSelect")) return;

    const wrapper = document.createElement("div");
    wrapper.className = "lang-switch";
    wrapper.innerHTML = `<label for="langSelect">${t("language")}</label>
      <select id="langSelect"><option value="en">English</option><option value="de">Deutsch</option></select>`;
    host.appendChild(wrapper);
    const sel = wrapper.querySelector("#langSelect");
    sel.value = getLang();
    sel.addEventListener("change", () => {
      setLang(sel.value);
      window.location.reload();
    });
  }

  function logout() {
    localStorage.removeItem("authToken");
    localStorage.removeItem("currentUser");
    window.location.href = "login.html";
  }

  function injectLogoutButton() {
    const topContainers = document.querySelectorAll(".site-top .container");
    if (!topContainers.length) return;
    const host = topContainers[0];
    if (host.querySelector("#logoutBtn")) return;
    const currentPage = window.location.pathname.split("/").pop().toLowerCase();
    if (currentPage === "login.html" || currentPage === "") return;

    const btn = document.createElement("button");
    btn.id = "logoutBtn";
    btn.className = "btn";
    btn.style.padding = "4px 8px";
    btn.style.fontSize = "12px";
    btn.textContent = getLang() === "de" ? "Abmelden" : "Logout";
    btn.addEventListener("click", logout);
    host.appendChild(btn);
  }

  function applyAuthGuard() {
    const currentPage = window.location.pathname.split("/").pop().toLowerCase();
    if (currentPage === "login.html" || currentPage === "") return;
    const token = localStorage.getItem("authToken");
    if (!token) {
      window.location.href = "login.html";
    }
  }

  function escapeRegExp(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function applyGermanTranslations() {
    const title = document.title;
    if (deTitleMap[title]) {
      document.title = deTitleMap[title];
    }

    document.querySelectorAll("input[placeholder], textarea[placeholder]").forEach((el) => {
      const current = el.getAttribute("placeholder") || "";
      if (dePlaceholderMap[current]) {
        el.setAttribute("placeholder", dePlaceholderMap[current]);
      }
    });

    const entries = Object.entries(deTextMap).sort((a, b) => b[0].length - a[0].length);
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        const tag = parent.tagName;
        if (tag === "SCRIPT" || tag === "STYLE") return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });

    const nodes = [];
    let currentNode = walker.nextNode();
    while (currentNode) {
      nodes.push(currentNode);
      currentNode = walker.nextNode();
    }

    nodes.forEach((node) => {
      let text = node.nodeValue;
      entries.forEach(([en, de]) => {
        const pattern = new RegExp(`\\b${escapeRegExp(en)}\\b`, "g");
        text = text.replace(pattern, de);
      });
      node.nodeValue = text;
    });
  }

  function toCsvCell(value) {
    const text = String(value ?? "").replace(/"/g, '""');
    return `"${text}"`;
  }

  function downloadCsv(filename, headers, rows) {
    const csvLines = [];
    csvLines.push(headers.map(toCsvCell).join(","));
    rows.forEach((row) => csvLines.push(row.map(toCsvCell).join(",")));
    const blob = new Blob([csvLines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  function exportPagePdf() {
    window.print();
  }

  function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => reject(new Error("Failed to read file"));
      reader.readAsDataURL(file);
    });
  }

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Failed to load image"));
      img.src = src;
    });
  }

  async function compressImageDataUrl(dataUrl, maxSide = 1280, maxLength = 1_000_000) {
    const img = await loadImage(dataUrl);
    const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, width, height);

    let quality = 0.82;
    let out = canvas.toDataURL("image/jpeg", quality);
    while (out.length > maxLength && quality > 0.35) {
      quality -= 0.1;
      out = canvas.toDataURL("image/jpeg", quality);
    }
    return out;
  }

  async function processImageFile(file, options) {
    const opts = options || {};
    const raw = await fileToDataUrl(file);
    return compressImageDataUrl(raw, opts.maxSide || 1280, opts.maxLength || 1_000_000);
  }

  function applyRoleAccess() {
    const role = getCurrentUserRole();
    if (!role) return;

    if (role === "driver") {
      const currentPage = window.location.pathname.split("/").pop().toLowerCase();
      const allowedPages = ["fleet_manager.html", "employees.html", "login.html"];
      if (!allowedPages.includes(currentPage)) {
        window.location.href = "fleet_manager.html";
        return;
      }
      document.querySelectorAll(".role-write").forEach((el) => {
        el.style.display = "none";
      });
    }
  }

  setLang(getLang());
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      applyAuthGuard();
      injectLanguageSelector();
      injectLogoutButton();
      applyRoleAccess();
      if (getLang() === "de") {
        applyGermanTranslations();
      }
    });
  } else {
    applyAuthGuard();
    injectLanguageSelector();
    injectLogoutButton();
    applyRoleAccess();
    if (getLang() === "de") {
      applyGermanTranslations();
    }
  }

  window.apiBase = apiBase;
  window.apiUrl = apiUrl;
  window.apiFetch = apiFetch;
  window.readJson = readJson;
  window.getLang = getLang;
  window.setLang = setLang;
  window.t = t;
  window.locale = locale;
  window.formatNumber = formatNumber;
  window.formatCurrency = formatCurrency;
  window.confirmDelete = confirmDelete;
  window.downloadCsv = downloadCsv;
  window.exportPagePdf = exportPagePdf;
  window.getCurrentUserRole = getCurrentUserRole;
  window.canWriteRole = canWriteRole;
  window.logout = logout;
  window.processImageFile = processImageFile;
})();
