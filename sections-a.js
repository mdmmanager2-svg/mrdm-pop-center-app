/* ============================================================
   sections-a.js — HOME, DASHBOARD, SERVICES, PORTFOLIO, GALLERY, EMPLOYEE
   Har section: render(ctx) -> { html, mount(root) }
   ============================================================ */
import { store, isLive } from "./store.js";
import { canEdit, canDelete, isOwner, isStaff, role } from "./auth.js";
import {
  esc, icon, toast, formModal, confirmDialog, openModal, copyText,
  ph, fmtDate, todayISO, money, waLink, initials, monthISO
} from "./ui.js";

/* ---------------- shared bits ---------------- */
export function sectionHead(num, title, sub, actions = "") {
  return `<div class="sec-head">
    <div>
      <p class="sec-kicker">Section ${num}</p>
      <h2 class="sec-title">${esc(title)}</h2>
      ${sub ? `<p class="sec-sub">${esc(sub)}</p>` : ""}
    </div>
    ${actions ? `<div class="head-actions">${actions}</div>` : ""}
  </div>`;
}

const img = (u, alt = "", cls = "") =>
  `<img src="${esc(u || ph(alt || "IMAGE"))}" alt="${esc(alt)}" class="${cls}" loading="lazy" />`;

const svcOptions = (list) => list.map((s) => ({ value: s.name, label: s.name }));

/* ============================================================
   01 · HOME
   ============================================================ */
export async function home(ctx) {
  const s = ctx.settings;
  const services = await store.list("services", { order: "sort_order", asc: true });
  const hero = (s.hero_images && s.hero_images.length ? s.hero_images : [ph("MAIN WORK"), ph("CEILING"), ph("MOULDING"), ph("TV UNIT"), ph("TEXTURE")]);
  const own = isOwner() && !ctx.ghost;

  const bento = hero.slice(0, 5).map((u, i) =>
    `<div class="cell ${i === 0 ? "big" : ""}">
       ${u ? img(u, "Work " + (i + 1)) : `<div class="ph">PHOTO</div>`}
     </div>`).join("");

  const actions = own
    ? `<button class="btn btn-ghost btn-sm" data-act="edit-hero">${icon("edit")} Edit Content</button>
       <button class="btn btn-gold btn-sm" data-act="go-services">${icon("services")} Manage Categories</button>`
    : "";

  const html = `
  ${sectionHead("01", "Home", "Company profile, tagline aur latest work — sabse pehle yahi dikhta hai.", actions)}
  <section class="hero">
    <h2>${esc(s.company_name || "MR DM P.O.P CENTER")}</h2>
    <p class="tag">${esc(s.tagline || "Luxury P.O.P work aur complete interior finishing.")}</p>
    <div class="chips">
      ${services.slice(0, 6).map((x) => `<span class="chip">${esc(x.name)}</span>`).join("")}
    </div>
    <div class="row" style="margin-top:16px">
      <a class="btn btn-gold btn-sm" href="#/portfolio">${icon("portfolio")} Portfolio dekhein</a>
      <a class="btn btn-ghost btn-sm" href="#/contacts">${icon("contacts")} Inquiry / Quote</a>
      <span class="badge dim">${isLive ? "Live · Supabase" : "Demo mode"}</span>
    </div>
  </section>

  <div class="bento">${bento}</div>

  <div class="grid g-3" style="margin-top:18px">
    <div class="card"><h3 style="font-size:15px;margin:0 0 6px">${icon("star")} Clean Finishing</h3>
      <p class="small muted" style="margin:0">Sharp edges, smooth surface aur neat handover.</p></div>
    <div class="card"><h3 style="font-size:15px;margin:0 0 6px">${icon("workers")} Skilled Team</h3>
      <p class="small muted" style="margin:0">Craftsman, helper aur supervisor ki trained team.</p></div>
    <div class="card"><h3 style="font-size:15px;margin:0 0 6px">${icon("clock")} On-time Work</h3>
      <p class="small muted" style="margin:0">Site check se handover tak clear timeline.</p></div>
  </div>`;

  return {
    html,
    mount(root) {
      root.querySelector('[data-act="go-services"]')?.addEventListener("click", () => ctx.go("services"));
      root.querySelector('[data-act="edit-hero"]')?.addEventListener("click", async () => {
        await formModal({
          title: "Home content edit",
          values: s,
          fields: [
            { name: "tagline", label: "Tagline text", type: "textarea", required: true },
            { name: "hero_images_0", label: "Image 1 (big)", type: "image", value: (s.hero_images || [])[0] || "" },
            { name: "hero_images_1", label: "Image 2", type: "image", value: (s.hero_images || [])[1] || "" },
            { name: "hero_images_2", label: "Image 3", type: "image", value: (s.hero_images || [])[2] || "" },
            { name: "hero_images_3", label: "Image 4", type: "image", value: (s.hero_images || [])[3] || "" },
            { name: "hero_images_4", label: "Image 5", type: "image", value: (s.hero_images || [])[4] || "" }
          ],
          upload: (f) => store.upload(f, "home"),
          onSubmit: async (v) => {
            const imgs = [v.hero_images_0, v.hero_images_1, v.hero_images_2, v.hero_images_3, v.hero_images_4].filter(Boolean);
            await store.saveSettings({ tagline: v.tagline, hero_images: imgs });
            await store.log("UPDATE", "app_settings", "Home tagline/images update");
            toast("Home update ho gaya", "ok");
            ctx.refresh();
          }
        });
      });
    }
  };
}

/* ============================================================
   02 · DASHBOARD (owner only)
   ============================================================ */
export async function dashboard(ctx) {
  const [workers, services, portfolio, gallery, inquiries, sites, pays] = await Promise.all([
    store.list("employees"), store.list("services"), store.list("portfolio"),
    store.list("gallery"), store.list("inquiries"), store.list("sites"),
    store.list("salary_payments")
  ]);
  const today = todayISO();
  const att = await store.list("attendance", { match: { date: today } });
  const present = att.filter((a) => a.status === "Present").length;
  const half = att.filter((a) => a.status === "Half-Day").length;
  const absent = att.filter((a) => a.status === "Absent").length;
  const salaryTotal = workers.reduce((n, w) => n + Number(w.salary_monthly || 0), 0);

  const stat = (v, l) => `<div class="stat"><b>${v}</b><span>${esc(l)}</span></div>`;

  const html = `
  ${sectionHead("02", "Dashboard", "Aaj ka summary — workers, services, portfolio aur inquiries.", "")}
  <div class="grid g-4">
    ${stat(workers.length, "Total Workers")}
    ${stat(present + "/" + workers.length, "Active Today")}
    ${stat(services.length, "Services")}
    ${stat(portfolio.length, "Portfolio Projects")}
  </div>
  <div class="grid g-4" style="margin-top:14px">
    ${stat(gallery.length, "Gallery Items")}
    ${stat(inquiries.length, "Client Inquiries")}
    ${stat(sites.length, "Active Sites")}
    ${stat(money(salaryTotal), "Monthly Salary Load")}
  </div>

  <div class="grid g-2" style="margin-top:18px">
    <div class="card">
      <h3 style="font-size:15px;margin:0 0 10px">Today attendance</h3>
      <div class="row" style="gap:8px">
        <span class="badge ok">Present ${present}</span>
        <span class="badge warn">Half-day ${half}</span>
        <span class="badge bad">Absent ${absent}</span>
      </div>
      <a class="btn btn-line btn-sm" style="margin-top:12px" href="#/workers">${icon("workers")} Active Workers kholein</a>
    </div>
    <div class="card">
      <h3 style="font-size:15px;margin:0 0 10px">Quick management</h3>
      <div class="row">
        <a class="btn btn-line btn-sm" href="#/portfolio">${icon("portfolio")} Portfolio</a>
        <a class="btn btn-line btn-sm" href="#/gallery">${icon("gallery")} Gallery</a>
        <a class="btn btn-line btn-sm" href="#/employee">${icon("employee")} Employee</a>
        <a class="btn btn-line btn-sm" href="#/admin">${icon("admin")} Admin</a>
        <a class="btn btn-line btn-sm" href="#/payment">${icon("payment")} Payment</a>
      </div>
    </div>
  </div>

  <div class="card" style="margin-top:14px">
    <h3 style="font-size:15px;margin:0 0 10px">Latest inquiries</h3>
    ${inquiries.length ? `<div class="list">${inquiries.slice(0, 5).map((q) => `
      <div class="li"><div class="grow"><b>${esc(q.name)}</b>
        <small>${esc(q.service || "—")} · ${esc(q.city || "—")} · ${esc(q.mobile || "")}</small></div>
        <span class="badge dim">${fmtDate(q.created_at)}</span></div>`).join("")}</div>`
      : `<div class="empty">Abhi koi inquiry nahi aayi.</div>`}
  </div>`;

  return { html, mount() {} };
}

/* ============================================================
   03 · SERVICES
   ============================================================ */
export async function services(ctx) {
  const list = await store.list("services", { order: "sort_order", asc: true });
  const own = isOwner() && !ctx.ghost;

  const actions = own ? `<button class="btn btn-gold btn-sm" data-act="add">${icon("plus")} Add Category</button>` : "";

  const cards = list.map((sv, i) => `
    <div class="card" data-id="${esc(sv.id)}">
      <div class="between" style="align-items:flex-start">
        <div>
          <span class="nav-num mono">${String(i + 1).padStart(2, "0")}</span>
          <h3 style="font-size:15px;margin:2px 0 6px">${esc(sv.name)}</h3>
        </div>
        ${own ? `<div class="actions">
          <button class="iconbtn-mini" data-edit title="Edit">${icon("edit")}</button>
          <button class="iconbtn-mini" data-del title="Delete">${icon("trash")}</button></div>` : ""}
      </div>
      <p class="small muted" style="margin:0">${esc(sv.description || "")}</p>
    </div>`).join("");

  const html = `
  ${sectionHead("03", "Services", "12 service categories — owner add / edit / delete kar sakta hai.", actions)}
  <div class="grid g-3">${cards || `<div class="empty">Koi service nahi.</div>`}</div>`;

  const fields = (v = {}) => [
    { name: "name", label: "Category name", required: true, value: v.name },
    { name: "description", label: "Short description", type: "textarea", value: v.description },
    { name: "sort_order", label: "Order number", type: "number", value: v.sort_order ?? list.length + 1 }
  ];

  return {
    html,
    mount(root) {
      root.querySelector('[data-act="add"]')?.addEventListener("click", async () => {
        await formModal({
          title: "Add service category", fields: fields(),
          onSubmit: async (v) => {
            await store.insert("services", { ...v, icon: "services", is_active: true });
            await store.log("CREATE", "services", v.name);
            toast("Category add ho gayi", "ok"); ctx.refresh();
          }
        });
      });
      root.querySelectorAll(".card[data-id]").forEach((card) => {
        const id = card.dataset.id;
        const rec = list.find((x) => String(x.id) === id);
        card.querySelector("[data-edit]")?.addEventListener("click", async () => {
          await formModal({
            title: "Edit service", values: rec, fields: fields(rec),
            onSubmit: async (v) => {
              await store.update("services", id, v);
              await store.log("UPDATE", "services", v.name);
              toast("Update ho gaya", "ok"); ctx.refresh();
            }
          });
        });
        card.querySelector("[data-del]")?.addEventListener("click", async () => {
          if (!(await confirmDialog(`"${rec.name}" delete karna hai?`))) return;
          await store.remove("services", id);
          await store.log("DELETE", "services", rec.name);
          toast("Delete ho gaya", "ok"); ctx.refresh();
        });
      });
    }
  };
}

/* ============================================================
   04 · PORTFOLIO
   ============================================================ */
export async function portfolio(ctx) {
  const [list, svcs] = await Promise.all([
    store.list("portfolio", { order: "created_at" }),
    store.list("services", { order: "sort_order", asc: true })
  ]);
  const edit = canEdit("portfolio") && !ctx.ghost;
  const del = canDelete("portfolio") && !ctx.ghost;

  const actions = edit ? `<button class="btn btn-gold btn-sm" data-act="add">${icon("plus")} Add Project</button>` : "";

  const card = (p) => {
    const after = (p.after_photos && p.after_photos[0]) || ph("AFTER");
    const before = (p.before_photos && p.before_photos[0]) || ph("BEFORE");
    return `<div class="card" data-id="${esc(p.id)}" style="padding:0;overflow:hidden">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:1px;background:rgba(212,175,55,.2)">
        <div style="position:relative">${img(before, "Before")}
          <span class="badge dim" style="position:absolute;left:8px;top:8px">Before</span></div>
        <div style="position:relative">${img(after, "After")}
          <span class="badge" style="position:absolute;left:8px;top:8px">After</span></div>
      </div>
      <div style="padding:14px">
        <div class="between" style="align-items:flex-start">
          <h3 style="font-size:15px;margin:0 0 4px">${esc(p.title)}</h3>
          <span class="badge ${p.status === "Completed" ? "ok" : "warn"}">${esc(p.status || "—")}</span>
        </div>
        <p class="small muted" style="margin:6px 0 0">${esc(p.category || "—")} · ${icon("pin")} ${esc(p.location || "—")}</p>
        ${(edit || del) ? `<div class="actions" style="margin-top:10px">
          ${edit ? `<button class="btn btn-line btn-sm" data-edit>${icon("edit")} Edit</button>` : ""}
          ${del ? `<button class="btn btn-danger btn-sm" data-del>${icon("trash")} Delete</button>` : ""}
        </div>` : ""}
      </div>
    </div>`;
  };

  const html = `
  ${sectionHead("04", "Portfolio", "Completed projects aur client proof — before & after photos ke saath.", actions)}
  <div class="grid g-2">${list.map(card).join("") || `<div class="empty">Koi project add nahi hua.</div>`}</div>`;

  const fields = (v = {}) => [
    { name: "title", label: "Project title", required: true, value: v.title, placeholder: "3BHK Modern False Ceiling" },
    { name: "category", label: "Category", type: "select", options: svcOptions(svcs), value: v.category, placeholder: "Select service" },
    { name: "location", label: "Location", value: v.location, placeholder: "Raipur / Bilaspur / Narayanpur" },
    { name: "status", label: "Completion status", type: "select", options: ["Completed", "Ongoing"], value: v.status || "Completed" },
    { name: "before_1", label: "Before photo 1", type: "image", value: (v.before_photos || [])[0] || "" },
    { name: "before_2", label: "Before photo 2", type: "image", value: (v.before_photos || [])[1] || "" },
    { name: "after_1", label: "After photo 1", type: "image", value: (v.after_photos || [])[0] || "" },
    { name: "after_2", label: "After photo 2", type: "image", value: (v.after_photos || [])[1] || "" }
  ];

  const pack = (v) => ({
    title: v.title, category: v.category, location: v.location, status: v.status,
    before_photos: [v.before_1, v.before_2].filter(Boolean),
    after_photos: [v.after_1, v.after_2].filter(Boolean)
  });

  return {
    html,
    mount(root) {
      root.querySelector('[data-act="add"]')?.addEventListener("click", async () => {
        await formModal({
          title: "Add project", fields: fields(), upload: (f) => store.upload(f, "portfolio"),
          onSubmit: async (v) => {
            await store.insert("portfolio", pack(v));
            await store.log("CREATE", "portfolio", v.title);
            toast("Project add ho gaya", "ok"); ctx.refresh();
          }
        });
      });
      root.querySelectorAll(".card[data-id]").forEach((cardEl) => {
        const id = cardEl.dataset.id;
        const rec = list.find((x) => String(x.id) === id);
        cardEl.querySelector("[data-edit]")?.addEventListener("click", async () => {
          await formModal({
            title: "Edit project", values: rec, fields: fields(rec), upload: (f) => store.upload(f, "portfolio"),
            onSubmit: async (v) => {
              await store.update("portfolio", id, pack(v));
              await store.log("UPDATE", "portfolio", v.title);
              toast("Update ho gaya", "ok"); ctx.refresh();
            }
          });
        });
        cardEl.querySelector("[data-del]")?.addEventListener("click", async () => {
          if (!(await confirmDialog(`"${rec.title}" delete karna hai?`))) return;
          await store.remove("portfolio", id);
          await store.log("DELETE", "portfolio", rec.title);
          toast("Delete ho gaya", "ok"); ctx.refresh();
        });
      });
    }
  };
}

/* ============================================================
   05 · GALLERY
   ============================================================ */
export async function gallery(ctx) {
  const list = await store.list("gallery", { order: "created_at" });
  const edit = canEdit("gallery") && !ctx.ghost;
  const del = canDelete("gallery") && !ctx.ghost;
  const s = ctx.settings;
  const cats = ["All", ...Array.from(new Set(list.map((x) => x.category).filter(Boolean)))];
  const activeCat = ctx.state.galleryTab || "All";

  const shown = activeCat === "All" ? list : list.filter((x) => x.category === activeCat);

  const actions = edit
    ? `<button class="btn btn-ghost btn-sm" data-act="bulk">${icon("download")} Bulk Upload</button>
       <button class="btn btn-gold btn-sm" data-act="add">${icon("plus")} Add Design</button>` : "";

  const card = (g) => `
    <div class="ph-card" data-id="${esc(g.id)}">
      ${img(g.image_url, g.design_code || "DESIGN")}
      <div class="overlay">
        ${edit ? `<button class="iconbtn-mini" data-edit title="Edit">${icon("edit")}</button>` : ""}
        ${del ? `<button class="iconbtn-mini" data-del title="Delete">${icon("trash")}</button>` : ""}
      </div>
      <div class="meta">
        <span class="code">${esc(g.design_code || "—")}</span>
        <span class="small">${esc(g.title || g.category || "")}</span>
        <div class="between" style="margin-top:6px">
          <span class="badge dim">${esc(g.category || "—")}</span>
          <a class="btn btn-line btn-sm wp" target="_blank" rel="noopener"
             href="${esc(waLink(s.whatsapp1, `Hello ${s.company_name}, mujhe design ${g.design_code || ""} ke baare mein jaankari chahiye.`))}">
             ${icon("whatsapp")} Inquire</a>
        </div>
      </div>
    </div>`;

  const html = `
  ${sectionHead("05", "Gallery", "Design showcase — category tabs, design code aur WhatsApp inquiry.", actions)}
  <div class="tabs">
    ${cats.map((c) => `<button class="tab ${c === activeCat ? "active" : ""}" data-tab="${esc(c)}">${esc(c)}</button>`).join("")}
  </div>
  <div class="grid g-auto">${shown.map(card).join("") || `<div class="empty">Is category me koi design nahi.</div>`}</div>`;

  const nextCode = () => {
    const nums = list.map((g) => Number(String(g.design_code || "").replace(/\D/g, "")) || 0);
    return "MRDM-DES-" + String((Math.max(0, ...nums) + 1)).padStart(3, "0");
  };

  const fields = (v = {}) => [
    { name: "design_code", label: "Design code", required: true, value: v.design_code || nextCode() },
    { name: "title", label: "Design title", value: v.title, placeholder: "Multi layer cove ceiling" },
    { name: "category", label: "Category", type: "select", options: ["False Ceiling", "Minus Plus", "Wall Moulding", "TV Unit", "Painting", "Other"], value: v.category || "False Ceiling" },
    { name: "image_url", label: "Design photo", type: "image", value: v.image_url || "" }
  ];

  return {
    html,
    mount(root) {
      root.querySelectorAll("[data-tab]").forEach((t) => t.addEventListener("click", () => {
        ctx.state.galleryTab = t.dataset.tab; ctx.refresh();
      }));

      root.querySelector('[data-act="add"]')?.addEventListener("click", async () => {
        await formModal({
          title: "Add design", fields: fields(), upload: (f) => store.upload(f, "gallery"),
          onSubmit: async (v) => {
            await store.insert("gallery", { ...v, folder: "Designs" });
            await store.log("CREATE", "gallery", v.design_code);
            toast("Design add ho gaya", "ok"); ctx.refresh();
          }
        });
      });

      /* ---- bulk upload ---- */
      root.querySelector('[data-act="bulk"]')?.addEventListener("click", () => {
        const { wrap, close } = openModal({
          title: "Bulk photo upload",
          body: `<div class="grid" style="gap:12px">
            <label class="fld"><span>Photos (ek saath kai chunein)</span>
              <input type="file" accept="image/*" multiple id="bulk-files" /></label>
            <label class="fld"><span>Category</span>
              <select id="bulk-cat">
                <option>False Ceiling</option><option>Minus Plus</option><option>Wall Moulding</option>
                <option>TV Unit</option><option>Painting</option><option>Other</option>
              </select></label>
            <label class="fld"><span>Code prefix</span><input id="bulk-prefix" value="MRDM-DES-" /></label>
            <p class="hint" id="bulk-status">Codes apne aap badhte rahenge.</p>
          </div>`,
          foot: `<button class="btn btn-line" data-cancel>Cancel</button>
                 <button class="btn btn-gold" data-go>Upload</button>`
        });
        wrap.querySelector("[data-cancel]").onclick = close;
        wrap.querySelector("[data-go]").onclick = async () => {
          const files = Array.from(wrap.querySelector("#bulk-files").files || []);
          if (!files.length) { toast("Pehle photo chunein", "bad"); return; }
          const cat = wrap.querySelector("#bulk-cat").value;
          const prefix = wrap.querySelector("#bulk-prefix").value || "MRDM-DES-";
          const status = wrap.querySelector("#bulk-status");
          let n = Number(String(nextCode()).replace(/\D/g, "")) || 1;
          for (let i = 0; i < files.length; i++) {
            status.textContent = `Upload ${i + 1}/${files.length}…`;
            try {
              const url = await store.upload(files[i], "gallery");
              const code = prefix + String(n++).padStart(3, "0");
              await store.insert("gallery", { design_code: code, category: cat, title: cat + " design", image_url: url, folder: "Designs" });
            } catch (e) {
              status.textContent = "Error: " + e.message; return;
            }
          }
          await store.log("CREATE", "gallery", files.length + " photos bulk upload");
          toast(files.length + " photos upload ho gayi", "ok");
          close(); ctx.refresh();
        };
      });

      root.querySelectorAll(".ph-card[data-id]").forEach((cardEl) => {
        const id = cardEl.dataset.id;
        const rec = list.find((x) => String(x.id) === id);
        cardEl.querySelector("[data-edit]")?.addEventListener("click", async () => {
          await formModal({
            title: "Edit design", values: rec, fields: fields(rec), upload: (f) => store.upload(f, "gallery"),
            onSubmit: async (v) => {
              await store.update("gallery", id, v);
              await store.log("UPDATE", "gallery", v.design_code);
              toast("Update ho gaya", "ok"); ctx.refresh();
            }
          });
        });
        cardEl.querySelector("[data-del]")?.addEventListener("click", async () => {
          if (!(await confirmDialog(`Design ${rec.design_code} delete karna hai?`))) return;
          await store.remove("gallery", id);
          await store.log("DELETE", "gallery", rec.design_code);
          toast("Delete ho gaya", "ok"); ctx.refresh();
        });
      });
    }
  };
}

/* ============================================================
   06 · EMPLOYEE (directory + A–L ID card + salary)
   ============================================================ */
export function idCardHTML(e, s, opts = {}) {
  const photo = e.photo_url || ph("PHOTO");
  const qr = e.qr_url || "";
  return `<div class="idcard">
    <div class="top">
      <img class="pic" src="${esc(photo)}" alt="${esc(e.name)}" />
      <div class="nm" style="flex:1">
        <small class="mono" style="color:var(--gold);font-size:10px;letter-spacing:.18em">${esc(s.id_card_company || "P.O.P VENTURE")}</small>
        <b>${esc(e.name)}</b>
        <small class="muted">${esc(e.role_title || "")}</small><br/>
        <span class="badge" style="margin-top:6px">MRDM-${esc(e.code)}</span>
      </div>
    </div>
    <div class="rows">
      <div class="r"><span>ID No</span><span class="mono">MRDM-${esc(e.code)}</span></div>
      <div class="r"><span>Government ID</span><span>${esc(e.gov_id || "—")}
        ${e.gov_verified ? `<span class="badge ok" style="margin-left:6px">Verified</span>` : ""}</span></div>
      <div class="r"><span>Blood Group</span><span>${esc(e.blood_group || "—")}</span></div>
      <div class="r"><span>Area / Distance</span><span>${esc(e.area || "—")}</span></div>
      <div class="r"><span>Contact</span><span>${esc(e.contact || "—")}</span></div>
      ${opts.salary && e.salary_monthly ? `<div class="r"><span>Salary (monthly)</span><span>${money(e.salary_monthly)}</span></div>` : ""}
    </div>
    <div class="foot">
      <div>
        <small class="muted" style="display:block;font-size:10px;letter-spacing:.14em">AUTHORIZED BY</small>
        <span class="sig">${esc(e.signature || s.organizer || "MDM BOSS")}</span>
      </div>
      ${qr ? `<img src="${esc(qr)}" alt="QR" />` : `<span class="badge dim">QR</span>`}
      ${e.stamp_url ? `<img src="${esc(e.stamp_url)}" alt="Stamp" />` : `<span class="badge dim">STAMP</span>`}
    </div>
  </div>`;
}

export async function employee(ctx) {
  const [list, sites, pays] = await Promise.all([
    store.list("employees", { order: "created_at" }),
    store.list("sites"),
    store.list("salary_payments", { order: "paid_on" })
  ]);
  const s = ctx.settings;
  const edit = canEdit("employee") && !ctx.ghost;
  const del = canDelete("employee") && !ctx.ghost;
  const me = ctx.user;
  const mine = me && me.role === "employee"
    ? list.find((e) => ("MRDM-" + e.code) === me.employee_code || e.name === me.name)
    : null;
  const canSeeAll = isStaff();

  const actions = edit
    ? `<button class="btn btn-gold btn-sm" data-act="add">${icon("plus")} Add Employee</button>` : "";

  const rowHtml = (e) => `
    <div class="li" data-id="${esc(e.id)}">
      <div class="row" style="gap:10px;flex:1;min-width:0">
        <img src="${esc(e.photo_url || ph("PHOTO"))}" alt="" style="width:38px;height:38px;border-radius:9px;object-fit:cover;border:1px solid var(--line)" />
        <div class="grow" style="min-width:0">
          <b>${esc(e.name)}</b>
          <small class="mono">MRDM-${esc(e.code)} · ${esc(e.role_title || "")} · ${esc(e.area || "")}</small>
        </div>
      </div>
      <div class="actions">
        <button class="btn btn-line btn-sm" data-card>${icon("profile")} ID Card</button>
        ${edit ? `<button class="btn btn-line btn-sm" data-edit>${icon("edit")}</button>` : ""}
        ${del ? `<button class="btn btn-danger btn-sm" data-del>${icon("trash")}</button>` : ""}
      </div>
    </div>`;

  const salaryRows = pays.filter((p) => !mine || p.employee_id === mine.id).map((p) => {
    const emp = list.find((e) => String(e.id) === String(p.employee_id));
    return `<tr><td>${esc(emp ? emp.name : "—")}</td><td>${esc(p.month)}</td>
      <td>${money(p.amount)}</td><td>${fmtDate(p.paid_on)}</td><td>${esc(p.note || "")}</td></tr>`;
  }).join("");

  const html = `
  ${sectionHead("06", "Employee", "Team directory, digital ID card (A–L) aur salary tracking.", actions)}
  ${canSeeAll ? `
    <div class="searchbar" style="margin-bottom:14px">
      ${icon("search")}<input id="emp-search" placeholder="Search by Name, ID No (MRDM-0001), Role, ya Area…" />
    </div>
    <div class="list" id="emp-list">${list.map(rowHtml).join("") || `<div class="empty">Koi employee add nahi hua.</div>`}</div>
  ` : mine ? `
    <div class="grid g-2">
      <div>${idCardHTML(mine, s, { salary: true })}</div>
      <div class="card">
        <h3 style="font-size:15px;margin:0 0 8px">Aapka record</h3>
        <p class="small muted">Role: ${esc(mine.role_title)} · Area: ${esc(mine.area)}</p>
        <p class="small muted">Salary: ${money(mine.salary_monthly)} / month</p>
        <a class="btn btn-line btn-sm" href="#/workers">${icon("workers")} Attendance dekhein</a>
      </div>
    </div>
  ` : `<div class="empty">Aapke account se koi employee record link nahi hai. Admin se sampark karein.</div>`}

  ${canSeeAll ? `
  <div class="card" style="margin-top:18px">
    <div class="between" style="margin-bottom:10px">
      <h3 style="font-size:15px;margin:0">Salary payments</h3>
      ${isOwner() && !ctx.ghost ? `<button class="btn btn-ghost btn-sm" data-act="salary">${icon("plus")} Add Payment</button>` : ""}
    </div>
    <div class="tbl-wrap"><table>
      <thead><tr><th>Employee</th><th>Month</th><th>Amount</th><th>Paid on</th><th>Note</th></tr></thead>
      <tbody>${salaryRows || `<tr><td colspan="5" class="muted">Koi salary entry nahi.</td></tr>`}</tbody>
    </table></div>
  </div>` : ""}`;

  const fields = (v = {}) => [
    { name: "code", label: "ID No (prefix MRDM- fixed)", required: true, value: v.code || "0001", placeholder: "0001" },
    { name: "name", label: "Name", required: true, value: v.name },
    { name: "photo_url", label: "Employee photo", type: "image", value: v.photo_url || "" },
    { name: "gov_id", label: "Government ID / Reference", value: v.gov_id },
    { name: "gov_verified", label: "Gov ID status", type: "select", options: [{ value: "yes", label: "Auto-Verified" }, { value: "no", label: "Pending" }], value: v.gov_verified === false ? "no" : "yes" },
    { name: "blood_group", label: "Blood group", type: "select", options: ["O+", "O-", "A+", "A-", "B+", "B-", "AB+", "AB-"], value: v.blood_group || "O+" },
    { name: "role_title", label: "Position / Role", type: "select", options: ["Organizer", "Manager", "Craftsman", "Helper", "Labor"], value: v.role_title || "Craftsman" },
    { name: "area", label: "Area / Distance", value: v.area, placeholder: "Local Site / 15 km" },
    { name: "contact", label: "Contact number", value: v.contact },
    { name: "qr_url", label: "QR code image", type: "image", value: v.qr_url || "" },
    { name: "signature", label: "Owner signature (text)", value: v.signature || "MDM BOSS" },
    { name: "stamp_url", label: "Company stamp", type: "image", value: v.stamp_url || "" },
    { name: "salary_monthly", label: "Monthly salary (₹)", type: "number", value: v.salary_monthly ?? 12000 },
    { name: "site_id", label: "Assigned site", type: "select", options: sites.map((x) => ({ value: x.id, label: x.name })), value: v.site_id || "" },
    { name: "salary_paid_upto", label: "Salary paid till (YYYY-MM)", value: v.salary_paid_upto || monthISO() }
  ];

  const pack = (v) => ({
    code: String(v.code).replace(/[^\dA-Za-z]/g, ""),
    name: v.name, photo_url: v.photo_url, gov_id: v.gov_id,
    gov_verified: v.gov_verified === "yes", blood_group: v.blood_group,
    role_title: v.role_title, area: v.area, contact: v.contact, qr_url: v.qr_url,
    signature: v.signature, stamp_url: v.stamp_url,
    salary_monthly: Number(v.salary_monthly || 0), site_id: v.site_id || null,
    salary_paid_upto: v.salary_paid_upto, active: true
  });

  return {
    html,
    mount(root) {
      /* search */
      const search = root.querySelector("#emp-search");
      if (search) {
        search.addEventListener("input", () => {
          const q = search.value.trim().toLowerCase();
          root.querySelectorAll("#emp-list .li").forEach((li) => {
            const rec = list.find((x) => String(x.id) === li.dataset.id);
            const hay = `MRDM-${rec.code} ${rec.name} ${rec.role_title} ${rec.area} ${rec.contact}`.toLowerCase();
            li.style.display = hay.includes(q) ? "" : "none";
          });
        });
      }

      root.querySelector('[data-act="add"]')?.addEventListener("click", async () => {
        await formModal({
          title: "Add employee", fields: fields(), upload: (f) => store.upload(f, "employee"),
          onSubmit: async (v) => {
            await store.insert("employees", pack(v));
            await store.log("CREATE", "employees", v.name);
            toast("Employee add ho gaya", "ok"); ctx.refresh();
          }
        });
      });

      root.querySelector('[data-act="salary"]')?.addEventListener("click", async () => {
        await formModal({
          title: "Add salary payment",
          fields: [
            { name: "employee_id", label: "Employee", type: "select", required: true, options: list.map((e) => ({ value: e.id, label: `${e.name} (MRDM-${e.code})` })) },
            { name: "month", label: "Month (YYYY-MM)", required: true, value: monthISO() },
            { name: "amount", label: "Amount (₹)", type: "number", required: true, value: 12000 },
            { name: "paid_on", label: "Paid on", type: "date", value: todayISO() },
            { name: "note", label: "Note", value: "Cash" }
          ],
          onSubmit: async (v) => {
            await store.insert("salary_payments", { ...v, amount: Number(v.amount) });
            await store.update("employees", v.employee_id, { salary_paid_upto: v.month });
            await store.log("CREATE", "salary_payments", `${v.month} · ₹${v.amount}`);
            toast("Salary entry save ho gayi", "ok"); ctx.refresh();
          }
        });
      });

      root.querySelectorAll("#emp-list .li").forEach((li) => {
        const rec = list.find((x) => String(x.id) === li.dataset.id);
        li.querySelector("[data-card]")?.addEventListener("click", () => {
          const { wrap } = openModal({
            title: "Digital ID Card",
            body: `<div style="display:flex;justify-content:center">${idCardHTML(rec, s, { salary: isStaff() })}</div>`,
            foot: `<button class="btn btn-line" data-print>Print / Save PDF</button>
                   <button class="btn btn-gold" data-mclose2>Close</button>`
          });
          wrap.querySelector("[data-mclose2]").onclick = () => wrap.remove();
          wrap.querySelector("[data-print]").onclick = () => window.print();
        });
        li.querySelector("[data-edit]")?.addEventListener("click", async () => {
          await formModal({
            title: "Edit employee", values: rec, fields: fields(rec), upload: (f) => store.upload(f, "employee"),
            onSubmit: async (v) => {
              await store.update("employees", rec.id, pack(v));
              await store.log("UPDATE", "employees", v.name);
              toast("Update ho gaya", "ok"); ctx.refresh();
            }
          });
        });
        li.querySelector("[data-del]")?.addEventListener("click", async () => {
          if (!(await confirmDialog(`${rec.name} delete karna hai?`))) return;
          await store.remove("employees", rec.id);
          await store.log("DELETE", "employees", rec.name);
          toast("Delete ho gaya", "ok"); ctx.refresh();
        });
      });
    }
  };
}
