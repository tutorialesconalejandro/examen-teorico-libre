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
})();
