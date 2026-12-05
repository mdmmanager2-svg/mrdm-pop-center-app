/* ============================================================
   ui.js — chhote helpers: icons, toast, modal, forms, format
   ============================================================ */

export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => (
  { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
));

export const money = (n) => "₹" + Number(n || 0).toLocaleString("en-IN");

export function fmtDate(d) {
  if (!d) return "—";
  const dt = new Date(d);
  if (isNaN(dt)) return String(d);
  const p = (x) => String(x).padStart(2, "0");
  return `${p(dt.getDate())}/${p(dt.getMonth() + 1)}/${dt.getFullYear()}`;
}

export function fmtTime(d) {
  if (!d) return "";
  const dt = new Date(d);
  if (isNaN(dt)) return String(d);
  let h = dt.getHours(); const m = String(dt.getMinutes()).padStart(2, "0");
  const ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12;
  return `${h}:${m} ${ap}`;
}

export const todayISO = () => new Date().toISOString().slice(0, 10);

export function monthISO(d = new Date()) {
  return d.toISOString().slice(0, 7);
}

export const initials = (name) => String(name || "?").trim().split(/\s+/).slice(0, 2)
  .map((w) => w[0]).join("").toUpperCase();

/* ---------- placeholder image (offline, no network needed) ---------- */
export function ph(label = "PHOTO", a = "#2a2415", b = "#0c0c0c") {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420">
  <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
  <rect width="640" height="420" fill="url(#g)"/>
  <g fill="none" stroke="#d4af37" stroke-opacity=".35" stroke-width="1.5">
    <rect x="24" y="24" width="592" height="372" rx="12"/>
  </g>
  <text x="50%" y="49%" fill="#d4af37" fill-opacity=".85" font-family="Georgia,serif"
    font-size="26" letter-spacing="3" text-anchor="middle">${label}</text>
  <text x="50%" y="58%" fill="#8a8378" font-family="Helvetica,Arial" font-size="12"
    letter-spacing="4" text-anchor="middle">MR DM P.O.P CENTER</text>
</svg>`;
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

/* ---------- icons ---------- */
const P = {
  crown: '<path d="M3 18h18l-1.4-9-4.6 4.2L12 5l-3 8.2L4.4 9 3 18z" fill="currentColor" stroke="none"/>',
  bell: '<path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="M16 17l5-5-5-5"/><path d="M21 12H9"/>',
  close: '<path d="M18 6L6 18M6 6l12 12"/>',
  home: '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
  dashboard: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/>',
  services: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.7-3.7a6 6 0 0 1-7.9 7.9l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a6 6 0 0 1 7.9-7.9z"/>',
  portfolio: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
  gallery: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>',
  employee: '<path d="M17 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9.5" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9"/><path d="M16 3.1a4 4 0 0 1 0 7.8"/>',
  payment: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
  contacts: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
  profile: '<circle cx="12" cy="12" r="10"/><path d="M12 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/><path d="M6.2 19a6 6 0 0 1 11.6 0"/>',
  admin: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
  about: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
  ghost: '<path d="M12 2a8 8 0 0 0-8 8v12l3-3 2.5 3L12 19l2.5 3L17 19l3 3V10a8 8 0 0 0-8-8z"/><path d="M9 10h.01"/><path d="M15 10h.01"/>',
  workers: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  edit: '<path d="M11 4H4v16h16v-7"/><path d="M18.5 2.5l3 3L12 15l-4 1 1-4z"/>',
  trash: '<path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
  whatsapp: '<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M22 7l-10 6L2 7"/>',
  instagram: '<rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  star: '<path d="M12 3l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 18l-5.9 3 1.2-6.5L2.5 9.9 9.1 9z"/>',
  check: '<path d="M20 6L9 17l-5-5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pin: '<path d="M21 10c0 6-9 12-9 12s-9-6-9-12a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  download: '<path d="M12 3v12"/><path d="M7 10l5 5 5-5"/><path d="M4 21h16"/>'
};

export function icon(name, cls = "") {
  const body = P[name] || P.about;
  return `<span class="ico ${cls}"><svg viewBox="0 0 24 24" aria-hidden="true">${body}</svg></span>`;
}

export function hydrateIcons(root = document) {
  root.querySelectorAll(".ico[data-icon]").forEach((el) => {
    el.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${P[el.dataset.icon] || P.about}</svg>`;
  });
}

/* ---------- toast ---------- */
export function toast(msg, kind = "") {
  const root = document.getElementById("toast-root");
  const t = document.createElement("div");
  t.className = "toast " + kind;
  t.textContent = msg;
  root.appendChild(t);
  setTimeout(() => { t.style.opacity = "0"; t.style.transition = "opacity .3s"; }, 2600);
  setTimeout(() => t.remove(), 3000);
}

/* ---------- modal ---------- */
export function openModal({ title, body, foot = "" }) {
  const root = document.getElementById("modal-root");
  const wrap = document.createElement("div");
  wrap.className = "modal-wrap";
  wrap.innerHTML = `
    <div class="modal" role="dialog" aria-modal="true">
      <div class="modal-head"><h3>${esc(title)}</h3>
        <button class="icon-btn" data-mclose aria-label="Close">${icon("close")}</button></div>
      <div class="modal-body">${body}</div>
      ${foot ? `<div class="modal-foot">${foot}</div>` : ""}
    </div>`;
  root.appendChild(wrap);
  const close = () => wrap.remove();
  wrap.addEventListener("click", (e) => { if (e.target === wrap) close(); });
  wrap.querySelector("[data-mclose]").addEventListener("click", close);
  document.addEventListener("keydown", function onKey(e) {
    if (e.key === "Escape") { close(); document.removeEventListener("keydown", onKey); }
  });
  hydrateIcons(wrap);
  return { wrap, close };
}

export function confirmDialog(message, label = "Delete") {
  return new Promise((resolve) => {
    const { wrap, close } = openModal({
      title: "Confirm",
      body: `<p class="muted" style="margin:0">${esc(message)}</p>`,
      foot: `<button class="btn btn-line" data-no>Cancel</button>
             <button class="btn btn-danger" data-yes>${esc(label)}</button>`
    });
    wrap.querySelector("[data-no]").onclick = () => { close(); resolve(false); };
    wrap.querySelector("[data-yes]").onclick = () => { close(); resolve(true); };
  });
}

/* ---------- form modal ----------
   fields: [{name,label,type,options,required,placeholder,rows,step}]
   type: text|number|email|tel|date|time|month|password|textarea|select|image
   spec.upload(file) -> Promise<url>  (optional; default = dataURL)
----------------------------------------------------------- */
export function formModal(spec) {
  return new Promise((resolve) => {
    const vals = Object.assign({}, spec.values || {});
    const fieldHtml = spec.fields.map((f) => {
      const v = vals[f.name] ?? f.value ?? "";
      const req = f.required ? "required" : "";
      if (f.type === "select") {
        const opts = (f.options || []).map((o) => {
          const val = typeof o === "object" ? o.value : o;
          const lab = typeof o === "object" ? o.label : o;
          return `<option value="${esc(val)}" ${String(val) === String(v) ? "selected" : ""}>${esc(lab)}</option>`;
        }).join("");
        return `<label class="fld"><span>${esc(f.label)}</span>
          <select name="${f.name}" ${req}>${f.placeholder ? `<option value="">${esc(f.placeholder)}</option>` : ""}${opts}</select></label>`;
      }
      if (f.type === "textarea") {
        return `<label class="fld"><span>${esc(f.label)}</span>
          <textarea name="${f.name}" placeholder="${esc(f.placeholder || "")}" ${req}>${esc(v)}</textarea></label>`;
      }
      if (f.type === "image") {
        return `<div class="fld"><span>${esc(f.label)}</span>
          <input type="text" name="${f.name}" value="${esc(v)}" placeholder="Image URL ya neeche se file chunein" />
          <input type="file" accept="image/*" data-upload="${f.name}" />
          <img data-preview="${f.name}" alt="" src="${esc(v)}"
               style="max-height:96px;border-radius:9px;border:1px solid rgba(212,175,55,.3);${v ? "" : "display:none"}" />
        </div>`;
      }
      return `<label class="fld"><span>${esc(f.label)}</span>
        <input type="${f.type || "text"}" name="${f.name}" value="${esc(v)}"
          placeholder="${esc(f.placeholder || "")}" ${req} ${f.step ? `step="${f.step}"` : ""}
          ${f.min !== undefined ? `min="${f.min}"` : ""} /></label>`;
    }).join("");

    const { wrap, close } = openModal({
      title: spec.title || "Form",
      body: `<form id="mform" class="grid" style="gap:12px">${fieldHtml}
        <p class="err" id="merr" hidden></p></form>`,
      foot: `<button class="btn btn-line" data-cancel>Cancel</button>
             <button class="btn btn-gold" data-save form="mform" type="submit">${esc(spec.submitLabel || "Save")}</button>`
    });

    const form = wrap.querySelector("#mform");
    const errBox = wrap.querySelector("#merr");

    // file -> value
    wrap.querySelectorAll("input[type=file][data-upload]").forEach((inp) => {
      inp.addEventListener("change", async () => {
        const file = inp.files && inp.files[0];
        if (!file) return;
        const name = inp.dataset.upload;
        const textInput = form.querySelector(`[name="${name}"]`);
        const preview = wrap.querySelector(`[data-preview="${name}"]`);
        try {
          let url;
          if (spec.upload) url = await spec.upload(file);
          else url = await new Promise((res, rej) => {
            const r = new FileReader();
            r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file);
          });
          if (!url) throw new Error("Upload failed");
          textInput.value = url;
          if (preview) { preview.src = url; preview.style.display = ""; }
          toast("File attach ho gayi", "ok");
        } catch (e) {
          errBox.hidden = false;
          errBox.textContent = "Upload error: " + (e.message || e);
        }
      });
    });

    wrap.querySelector("[data-cancel]").onclick = () => { close(); resolve(null); };

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const out = {};
      for (const f of spec.fields) {
        const el = form.querySelector(`[name="${f.name}"]`);
        let val = el ? el.value : "";
        if (f.required && !String(val).trim()) {
          errBox.hidden = false; errBox.textContent = `${f.label} zaroori hai`;
          el && el.focus(); return;
        }
        if (f.type === "number") val = val === "" ? null : Number(val);
        out[f.name] = val;
      }
      try {
        if (spec.onSubmit) await spec.onSubmit(out);
        close(); resolve(out);
      } catch (err) {
        errBox.hidden = false;
        errBox.textContent = "Save nahi hua: " + (err.message || err);
      }
    });

    setTimeout(() => { const f = form.querySelector("input,textarea,select"); f && f.focus(); }, 60);
  });
}

/* ---------- misc ---------- */
export async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    toast("Copy ho gaya: " + text, "ok");
  } catch {
    const ta = document.createElement("textarea");
    ta.value = text; document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); toast("Copy ho gaya", "ok"); }
    catch { toast("Copy nahi hua", "bad"); }
    ta.remove();
  }
}

export const waLink = (num, msg = "") =>
  `https://wa.me/${String(num || "").replace(/\D/g, "")}${msg ? "?text=" + encodeURIComponent(msg) : ""}`;
