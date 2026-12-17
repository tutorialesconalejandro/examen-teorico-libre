(() => {
  const STORAGE_KEY = "dgt-por-libre-checklist-v1";
  const checkboxes = Array.from(document.querySelectorAll('input[type="checkbox"][data-step]'));
  const progressFill = document.getElementById("progress-fill");
  const progressText = document.getElementById("progress-text");
  const progressWrap = document.getElementById("progress-bar-wrap");
  const resetBtn = document.getElementById("reset-progress");

  // Load saved state
  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    saved = {};
  }

  function updateProgress() {
    const total = checkboxes.length;
    const done = checkboxes.filter((cb) => cb.checked).length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    progressFill.style.width = `${pct}%`;
    progressText.textContent = `${done} / ${total}`;
    progressWrap.setAttribute("aria-valuenow", String(pct));
  }

  checkboxes.forEach((cb) => {
    const key = cb.dataset.step;
    if (saved[key]) cb.checked = true;
    cb.addEventListener("change", () => {
      saved[key] = cb.checked;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
      } catch {
        // ignore storage errors
      }
      updateProgress();
    });
  });

  resetBtn.addEventListener("click", () => {
    saved = {};
    checkboxes.forEach((cb) => (cb.checked = false));
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    updateProgress();
  });

  updateProgress();

  // Generator for REG (reg.redsara.es)
  const permisoSelect = document.getElementById("permiso-select");
  const provinciaInput = document.getElementById("provincia-input");
  const outOrganismo = document.getElementById("out-organismo");
  const outAsunto = document.getElementById("out-asunto");
  const outExpone = document.getElementById("out-expone");
  const outSolicita = document.getElementById("out-solicita");

  function renderTemplates() {
    const permiso = permisoSelect.value;
    const provRaw = (provinciaInput.value || "").trim();
    const prov = provRaw || "tu provincia";

    outOrganismo.textContent = `Jefatura Provincial de Tráfico de ${prov}`;
    outAsunto.textContent = `Solicitud de prueba de aptitud teórica por libre - Permiso ${permiso}`;
    outExpone.textContent =
      `Que deseo presentarme por libre a la prueba teórica para la obtención del permiso de conducción de la clase ${permiso}, aportando junto a este registro toda la documentación requerida: impreso oficial de solicitud (Mod. 04-ES) cumplimentado y firmado, justificante de pago de la tasa correspondiente de la DGT, copia del DNI/NIE en vigor e informe de aptitud psicofísica.`;
    outSolicita.textContent =
      `Que se admita la presente solicitud y la documentación adjunta, y se me asigne fecha, hora y lugar para realizar la prueba teórica por libre del permiso de conducción clase ${permiso} en la Jefatura Provincial de Tráfico de ${prov}.`;
  }

  permisoSelect.addEventListener("change", renderTemplates);
  provinciaInput.addEventListener("input", renderTemplates);
  renderTemplates();

  // Copy buttons
  document.querySelectorAll(".btn-copy").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const targetId = btn.dataset.copyTarget;
      const el = document.getElementById(targetId);
      if (!el) return;
      const text = el.textContent;
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      const prev = btn.textContent;
      btn.textContent = "¡Copiado!";
      btn.classList.add("copied");
      setTimeout(() => {
        btn.textContent = prev;
        btn.classList.remove("copied");
      }, 1500);
    });
  });
  // Multi-language support (ES / AR / EN / FR / DE / PT) via ?lang= or selector
  const langSelect = document.getElementById("lang-select");
  const LANG_KEY = "dgt-por-libre-lang";
  let currentLang = "es";

  function applyLang(lang) {
    const dict = (window.I18N && window.I18N[lang]) || window.I18N.es;
    currentLang = window.I18N && window.I18N[lang] ? lang : "es";
    document.documentElement.lang = currentLang;
    document.documentElement.dir = dict.dir || "ltr";
    if (langSelect) langSelect.value = currentLang;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.dataset.i18n;
      if (dict[k]) el.textContent = dict[k];
    });
    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const k = el.dataset.i18nHtml;
      if (dict[k]) el.innerHTML = dict[k];
    });

    // Translate key section headings & cards cleanly
    const mapText = [
      [".progress-label", "progLabel"],
      [".progress-hint", "progHint"],
      ["#reset-progress", "resetBtn"],
      ["#requisitos .step-badge", "p0Badge"],
      ["#requisitos h2", "p0Title"],
      ["#requisitos .section-head p", "p0Sub"],
      ["#paso-1 .step-badge", "p1Badge"],
      ["#paso-1 h2", "p1Title"],
      ["#paso-1 .section-head p", "p1Sub"],
      ["#paso-1 .step-done-pill span", "markP1"],
      ["#paso-1 .btn-primary", "p1Btn"],
      ["#paso-2 .step-badge", "p2Badge"],
      ["#paso-2 h2", "p2Title"],
      ["#paso-2 .section-head p", "p2Sub"],
      ["#paso-2 .step-done-pill span", "markP2"],
      ["#paso-2 .btn-primary", "p2Btn1"],
      ["#paso-2 .btn-secondary", "p2Btn2"],
      ["#paso-3 .step-badge", "p3Badge"],
      ["#paso-3 h2", "p3Title"],
      ["#paso-3 .step-done-pill span", "markP3"],
      ["#paso-3 .btn-red", "p3Btn"],
      ["#generador h3", "genTitle"],
      ["label[for='permiso-select']", "lblPermiso"],
      ["label[for='provincia-input']", "lblProv"],
      ["#despues .step-badge", "p4Badge"],
      ["#despues h2", "p4Title"],
      ["#despues .section-head p", "p4Sub"],
      ["#faq .step-badge", "faqBadge"],
      ["#faq h2", "faqTitle"],
    ];
    mapText.forEach(([sel, key]) => {
      const el = document.querySelector(sel);
      if (el && dict[key]) el.textContent = dict[key];
    });
    const mapHtml = [
      ["#paso-3 .section-head p", "p3Sub"],
      ["#generador .generator-head p", "genSub"],
    ];
    mapHtml.forEach(([sel, key]) => {
      const el = document.querySelector(sel);
      if (el && dict[key]) el.innerHTML = dict[key];
    });
    const reqCards = document.querySelectorAll("#requisitos .check-card");
    if (reqCards.length === 3) {
      [["c1Title", "c1Text"], ["c2Title", "c2Text"], ["c3Title", "c3Text"]].forEach(([tk, pk], idx) => {
        const h3 = reqCards[idx].querySelector("h3");
        const p = reqCards[idx].querySelector("p");
        const sp = reqCards[idx].querySelector(".check-toggle span");
        if (h3 && dict[tk]) h3.textContent = dict[tk];
        if (p && dict[pk]) p.innerHTML = dict[pk];
        if (sp && dict.doneLbl) sp.textContent = dict.doneLbl;
      });
    }
    const ql = document.querySelectorAll(".quick-links-mini a span:first-child");
    ["ql1", "ql2", "ql3"].forEach((k, idx) => {
      if (ql[idx] && dict[k]) ql[idx].textContent = dict[k];
    });
    document.querySelectorAll(".btn-copy").forEach((b) => {
      if (dict.copyBtn) b.textContent = dict.copyBtn;
    });
  }

  const params = new URLSearchParams(window.location.search);
  const urlLang = (params.get("lang") || "").toLowerCase().slice(0, 2);
  let savedLang = "";
  try { savedLang = localStorage.getItem(LANG_KEY) || ""; } catch {}
  const navLang = (navigator.language || "es").toLowerCase().slice(0, 2);
  const initLang = (window.I18N && window.I18N[urlLang]) ? urlLang
    : (window.I18N && window.I18N[savedLang]) ? savedLang
    : (window.I18N && window.I18N[navLang]) ? navLang : "es";
  applyLang(initLang);

  if (langSelect) {
    langSelect.addEventListener("change", () => {
      try { localStorage.setItem(LANG_KEY, langSelect.value); } catch {}
      applyLang(langSelect.value);
    });
  }
})();
