/* ============================================================
   sections-b.js — PAYMENT, CONTACTS, PROFILE, ADMIN, ABOUT,
                   GHOST MODE, ACTIVE WORKERS
   ============================================================ */
import { store, isLive, client } from "./store.js";
import { canEdit, isOwner, isStaff, isManager, role } from "./auth.js";
import {
  esc, icon, toast, formModal, confirmDialog, openModal, copyText,
  ph, fmtDate, fmtTime, todayISO, money, waLink, initials
} from "./ui.js";
import { sectionHead, idCardHTML } from "./sections-a.js";

const img = (u, alt = "") => `<img src="${esc(u || ph(alt || "IMAGE"))}" alt="${esc(alt)}" loading="lazy" />`;

/* ============================================================
   07 · PAYMENT METHOD
   ============================================================ */
export async function payment(ctx) {
  const s = ctx.settings;
  const own = isOwner() && !ctx.ghost;
  const actions = own ? `<button class="btn btn-gold btn-sm" data-act="edit">${icon("edit")} Edit Payment</button>` : "";

  const html = `
  ${sectionHead("07", "Payment Method", "UPI, QR aur bank details — client billing aur advance payments ke liye.", actions)}
  <div class="grid g-2">
    <div class="card">
      <h3 style="font-size:16px;margin:0 0 12px">UPI & QR Payment</h3>
      <div class="qr-box">
        ${img(s.upi_qr_url, "Business QR")}
        <span class="small muted">Official business QR — scan karke pay karein</span>
      </div>
      <div class="copy-row" style="margin-top:12px">
        <div><small class="muted" style="font-size:10px;letter-spacing:.14em">UPI ID</small>
          <div class="mono">${esc(s.upi_id || "—")}</div></div>
        <button class="btn btn-line btn-sm" data-copy="${esc(s.upi_id || "")}">${icon("copy")} Copy</button>
      </div>
      <p class="small muted" style="margin:12px 0 6px">Accepted apps</p>
      <div class="apps">
        ${["GPay", "PhonePe", "Paytm", "BHIM UPI", "Any Method"].map((a) => `<span class="chip">${a}</span>`).join("")}
      </div>
    </div>

    <div class="card">
      <h3 style="font-size:16px;margin:0 0 12px">Bank Account (large contracts)</h3>
      <div class="list">
        <div class="li"><div class="grow"><small>Account holder</small><b>${esc(s.account_holder || "—")}</b></div></div>
        <div class="li"><div class="grow"><small>Bank & branch</small><b>${esc(s.bank_name || "—")}</b></div></div>
        <div class="li"><div class="grow"><small>Account number</small><b class="mono">${esc(s.account_number || "—")}</b></div>
          <button class="btn btn-line btn-sm" data-copy="${esc(s.account_number || "")}">${icon("copy")}</button></div>
        <div class="li"><div class="grow"><small>IFSC code</small><b class="mono">${esc(s.ifsc || "—")}</b></div>
          <button class="btn btn-line btn-sm" data-copy="${esc(s.ifsc || "")}">${icon("copy")}</button></div>
      </div>
      <div class="notice" style="margin-top:14px">${icon("about")} ${esc(s.payment_note || "")}</div>
    </div>
  </div>

  <div class="card" style="margin-top:14px">
    <div class="between">
      <div><h3 style="font-size:15px;margin:0 0 4px">Payment screenshot bhejein</h3>
        <p class="small muted" style="margin:0">Transfer ke baad WhatsApp par screenshot bhejein — instant receipt confirmation.</p></div>
      <a class="btn btn-gold btn-sm wp" target="_blank" rel="noopener"
         href="${esc(waLink(s.whatsapp1, `Hello ${s.company_name}, payment screenshot bhej raha hoon.`))}">
         ${icon("whatsapp")} WhatsApp</a>
    </div>
  </div>`;

  return {
    html,
    mount(root) {
      root.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", () => copyText(b.dataset.copy)));
      root.querySelector('[data-act="edit"]')?.addEventListener("click", async () => {
        await formModal({
          title: "Payment details edit", values: s, upload: (f) => store.upload(f, "payment"),
          fields: [
            { name: "upi_id", label: "UPI ID", value: s.upi_id, required: true },
            { name: "upi_qr_url", label: "Business QR image", type: "image", value: s.upi_qr_url || "" },
            { name: "account_holder", label: "Account holder name", value: s.account_holder },
            { name: "bank_name", label: "Bank name & branch", value: s.bank_name },
            { name: "account_number", label: "Account number", value: s.account_number },
            { name: "ifsc", label: "IFSC code", value: s.ifsc },
            { name: "payment_note", label: "Payment note", type: "textarea", value: s.payment_note }
          ],
          onSubmit: async (v) => {
            await store.saveSettings(v);
            await store.log("UPDATE", "app_settings", "Payment details update");
            toast("Payment details save ho gayi", "ok"); ctx.refresh();
          }
        });
      });
    }
  };
}

/* ============================================================
   08 · CONTACTS
   ============================================================ */
export async function contacts(ctx) {
  const s = ctx.settings;
  const own = isOwner() && !ctx.ghost;
  const services = await store.list("services", { order: "sort_order", asc: true });
  const actions = own ? `<button class="btn btn-gold btn-sm" data-act="edit">${icon("edit")} Edit Contacts</button>` : "";

  const callRow = (label, num) => num ? `
    <div class="li"><div class="grow"><small>Call ${label}</small><b class="mono">${esc(num)}</b></div>
      <div class="actions">
        <a class="btn btn-line btn-sm" href="tel:${esc(num)}">${icon("contacts")} Call</a>
        <button class="btn btn-line btn-sm" data-copy="${esc(num)}">${icon("copy")}</button>
      </div></div>` : "";

  const waRow = (label, num) => num ? `
    <div class="li"><div class="grow"><small>WhatsApp ${label}</small><b class="mono">+${esc(num)}</b></div>
      <a class="btn btn-sm wp" target="_blank" rel="noopener"
         href="${esc(waLink(num, `Hello ${s.company_name}, mujhe interior/P.O.P work ke baare mein jaankari chahiye.`))}">
         ${icon("whatsapp")} WhatsApp</a></div>` : "";

  const mailRow = (label, mail) => mail ? `
    <div class="li"><div class="grow"><small>Email ${label}</small><b>${esc(mail)}</b></div>
      <a class="btn btn-line btn-sm" href="mailto:${esc(mail)}">${icon("mail")} Email</a></div>` : "";

  const igRow = (label, url) => url ? `
    <div class="li"><div class="grow"><small>Instagram ${label}</small><b class="small">${esc(url)}</b></div>
      <a class="btn btn-sm ig" target="_blank" rel="noopener" href="${esc(url)}">${icon("instagram")} Open</a></div>` : "";

  const html = `
  ${sectionHead("08", "Contacts", "Call, WhatsApp, email, Instagram aur quick quote form.", actions)}
  <div class="grid g-2">
    <div class="card"><h3 style="font-size:15px;margin:0 0 10px">Call</h3>
      <div class="list">${callRow("A", s.phone1) + callRow("B", s.phone2) + callRow("C", s.phone3) || `<div class="empty">Number add nahi hai.</div>`}</div>
    </div>
    <div class="card"><h3 style="font-size:15px;margin:0 0 10px">WhatsApp</h3>
      <div class="list">${waRow("A", s.whatsapp1) + waRow("B", s.whatsapp2) || `<div class="empty">WhatsApp add nahi hai.</div>`}</div>
    </div>
    <div class="card"><h3 style="font-size:15px;margin:0 0 10px">Email</h3>
      <div class="list">${mailRow("A", s.email1) + mailRow("B", s.email2) || `<div class="empty">Email add nahi hai.</div>`}</div>
    </div>
    <div class="card"><h3 style="font-size:15px;margin:0 0 10px">Instagram</h3>
      <div class="list">${igRow("A", s.instagram1) + igRow("B", s.instagram2) || `<div class="empty">Instagram add nahi hai.</div>`}</div>
    </div>
  </div>

  <div class="card" style="margin-top:14px">
    <h3 style="font-size:15px;margin:0 0 10px">Business details</h3>
    <div class="grid g-2">
      <div class="li"><div class="grow"><small>Organizer</small><b>${esc(s.organizer || "MDM BOSS")}</b></div></div>
      <div class="li"><div class="grow"><small>Working hours</small><b>${esc(s.hours || "—")}</b></div></div>
      <div class="li"><div class="grow"><small>Office / workshop</small><b class="small">${esc(s.address || "—")}</b></div></div>
      <div class="li"><div class="grow"><small>Service areas</small><b class="small">${esc(s.service_areas || "—")}</b></div></div>
    </div>
  </div>

  <div class="card" style="margin-top:14px">
    <h3 style="font-size:16px;margin:0 0 4px">Quick Quote Form</h3>
    <p class="small muted" style="margin:0 0 12px">Details bharein — inquiry seedha owner ke dashboard par pahunchegi.</p>
    <form id="quote-form" class="grid g-2" style="gap:12px">
      <label class="fld"><span>Name</span><input name="name" required placeholder="Aapka naam" /></label>
      <label class="fld"><span>Mobile number</span><input name="mobile" required inputmode="tel" placeholder="10 digit mobile" /></label>
      <label class="fld"><span>Service required</span>
        <select name="service" required>${services.map((x) => `<option>${esc(x.name)}</option>`).join("")}</select></label>
      <label class="fld"><span>City / Village</span><input name="city" required placeholder="Raipur / Bilaspur…" /></label>
      <label class="fld" style="grid-column:1/-1"><span>Message (optional)</span>
        <textarea name="message" placeholder="Kaam ka detail, area, budget…"></textarea></label>
      <div style="grid-column:1/-1"><button class="btn btn-gold" type="submit">${icon("check")} Send Inquiry</button></div>
    </form>
  </div>`;

  return {
    html,
    mount(root) {
      root.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", () => copyText(b.dataset.copy)));

      root.querySelector('[data-act="edit"]')?.addEventListener("click", async () => {
        await formModal({
          title: "Contact details edit", values: s,
          fields: [
            { name: "phone1", label: "Call A", value: s.phone1 },
            { name: "phone2", label: "Call B", value: s.phone2 },
            { name: "phone3", label: "Call C", value: s.phone3 },
            { name: "whatsapp1", label: "WhatsApp A (91XXXXXXXXXX)", value: s.whatsapp1 },
            { name: "whatsapp2", label: "WhatsApp B (91XXXXXXXXXX)", value: s.whatsapp2 },
            { name: "email1", label: "Email A", type: "email", value: s.email1 },
            { name: "email2", label: "Email B", type: "email", value: s.email2 },
            { name: "instagram1", label: "Instagram A (full link)", value: s.instagram1 },
            { name: "instagram2", label: "Instagram B (full link)", value: s.instagram2 },
            { name: "organizer", label: "Organizer", value: s.organizer },
            { name: "address", label: "Office / workshop address", type: "textarea", value: s.address },
            { name: "hours", label: "Working hours", value: s.hours },
            { name: "service_areas", label: "Service areas", type: "textarea", value: s.service_areas }
          ],
          onSubmit: async (v) => {
            await store.saveSettings(v);
            await store.log("UPDATE", "app_settings", "Contact details update");
            toast("Contacts save ho gaye", "ok"); ctx.refresh();
          }
        });
      });

      root.querySelector("#quote-form")?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const f = e.target;
        const data = {
          name: f.name.value.trim(), mobile: f.mobile.value.trim(),
          service: f.service.value, city: f.city.value.trim(),
          message: f.message.value.trim(), status: "New"
        };
        if (!data.name || !data.mobile) { toast("Name aur mobile zaroori hai", "bad"); return; }
        try {
          await store.insert("inquiries", data);
          await store.insert("notifications", {
            title: "Naya inquiry", body: `${data.name} — ${data.service}, ${data.city}`,
            kind: "inquiry", target_role: "owner"
          });
          await store.log("CREATE", "inquiries", `${data.name} · ${data.service}`);
          f.reset();
          toast("Inquiry bhej di gayi — hum jaldi sampark karenge", "ok");
        } catch (err) {
          toast("Inquiry save nahi hui: " + err.message, "bad");
        }
      });
    }
  };
}

/* ============================================================
   09 · SELF-PROFILE
   ============================================================ */
export async function profile(ctx) {
  const u = ctx.user;
  const s = ctx.settings;
  if (!u) {
    return {
      html: `${sectionHead("09", "Self Profile", "Login karke apna profile dekhein.", "")}
        <div class="empty">Aap guest mode me hain. Header me <b>Login</b> par click karein.</div>`,
      mount() {}
    };
  }
  const employees = await store.list("employees");
  const mine = employees.find((e) => ("MRDM-" + e.code) === u.employee_code || e.name === u.name);
  const sites = await store.list("sites");
  const mySite = mine ? sites.find((x) => String(x.id) === String(mine.site_id)) : null;

  const html = `
  ${sectionHead("09", "Self Profile", "Logged-in account, role badge aur actions.", "")}
  <div class="grid g-2">
    <div class="card">
      <div class="row" style="gap:14px">
        <div class="avatar" style="width:62px;height:62px;font-size:20px">${esc(initials(u.name))}</div>
        <div>
          <h3 style="font-size:18px;margin:0 0 4px">${esc(u.name)}</h3>
          <span class="badge">${esc(u.role.toUpperCase())}</span>
          ${mine ? `<span class="badge dim" style="margin-left:6px">MRDM-${esc(mine.code)}</span>` : ""}
        </div>
      </div>
      <div class="list" style="margin-top:14px">
        <div class="li"><div class="grow"><small>Registered email</small><b>${esc(u.email || "—")}</b></div></div>
        ${mine ? `<div class="li"><div class="grow"><small>Mobile</small><b class="mono">${esc(mine.contact || "—")}</b></div></div>
          <div class="li"><div class="grow"><small>Employee ID</small><b class="mono">MRDM-${esc(mine.code)}</b></div></div>
          <div class="li"><div class="grow"><small>Assigned site</small><b>${esc(mySite ? mySite.name : "—")}</b></div></div>
          <div class="li"><div class="grow"><small>Role / position</small><b>${esc(mine.role_title || "—")}</b></div></div>` : ""}
      </div>
      <div class="actions" style="margin-top:14px">
        <button class="btn btn-ghost btn-sm" data-act="edit-profile">${icon("edit")} Edit Profile</button>
        <button class="btn btn-line btn-sm" data-act="password">${icon("lock")} Change Password</button>
        <button class="btn btn-danger btn-sm" data-act="logout">${icon("logout")} Logout</button>
      </div>
    </div>
    <div class="card">
      <h3 style="font-size:15px;margin:0 0 10px">My permissions</h3>
      <p class="small muted">${esc(roleSummary(u.role))}</p>
      ${mine ? `<div style="margin-top:10px">${idCardHTML(mine, s, { salary: isStaff() })}</div>` : ""}
    </div>
  </div>`;

  return {
    html,
    mount(root) {
      root.querySelector('[data-act="edit-profile"]')?.addEventListener("click", async () => {
        await formModal({
          title: "Edit profile",
          values: { full_name: u.name, phone: mine ? mine.contact : "" },
          fields: [
            { name: "full_name", label: "Full name", required: true, value: u.name },
            { name: "phone", label: "Mobile number", value: mine ? mine.contact : "" }
          ],
          onSubmit: async (v) => {
            if (isLive) {
              const sb = await client();
              const { error } = await sb.from("profiles").update({ full_name: v.full_name, phone: v.phone }).eq("id", u.id);
              if (error) throw new Error(error.message);
            } else {
              const list = await store.list("profiles");
              const p = list.find((x) => x.id === u.id);
              if (p) await store.update("profiles", p.id, { full_name: v.full_name });
            }
            if (mine && v.phone) await store.update("employees", mine.id, { contact: v.phone });
            await store.log("UPDATE", "profiles", v.full_name);
            toast("Profile update ho gaya", "ok");
            ctx.reloadUser(); ctx.refresh();
          }
        });
      });

      root.querySelector('[data-act="password"]')?.addEventListener("click", async () => {
        await formModal({
          title: "Change password",
          fields: [
            { name: "pass1", label: "New password", type: "password", required: true },
            { name: "pass2", label: "Confirm password", type: "password", required: true }
          ],
          onSubmit: async (v) => {
            if (v.pass1.length < 6) throw new Error("Password kam se kam 6 characters");
            if (v.pass1 !== v.pass2) throw new Error("Dono password match nahi kar rahe");
            if (!isLive) { toast("Demo mode: password change live Supabase me hota hai", ""); return; }
            const sb = await client();
            const { error } = await sb.auth.updateUser({ password: v.pass1 });
            if (error) throw new Error(error.message);
            toast("Password change ho gaya", "ok");
          }
        });
      });

      root.querySelector('[data-act="logout"]')?.addEventListener("click", async () => {
        if (!(await confirmDialog("Logout karna hai?", "Logout"))) return;
        await ctx.logout();
      });
    }
  };
}

function roleSummary(r) {
  return {
    owner: "Full control: add / edit / delete, payment edit lock, dashboard, audit log, ghost mode, settings.",
    manager: "Portfolio aur gallery edit/upload, attendance mark, payment history view. Delete aur settings nahi.",
    employee: "Apna ID card, apni attendance aur self-profile. Baaki sab view only.",
    guest: "Public sections view only + inquiry, call, WhatsApp, email."
  }[r] || "";
}

/* ============================================================
   10 · ADMIN (owner only)
   ============================================================ */
export async function admin(ctx) {
  if (!isOwner()) {
    return { html: `<div class="empty">Ye section sirf Owner ke liye hai.</div>`, mount() {} };
  }
  const s = ctx.settings;
  const [profiles, logs, inquiries] = await Promise.all([
    store.list("profiles"), store.list("audit_log", { order: "created_at", limit: 40 }),
    store.list("inquiries", { order: "created_at" })
  ]);

  const matrix = [
    ["Owner (MDM BOSS)", "Full access + delete + payment edit lock", "ok"],
    ["Admin (Manager)", "Add/Edit gallery, services, attendance (no delete / no payment edit)", "warn"],
    ["Staff (Employee)", "View only + self profile, own attendance", "dim"],
    ["Normal User", "View only public sections", "dim"]
  ];

  const html = `
  ${sectionHead("10", "Admin", "Role & permission control, audit log aur app settings.", "")}
  <div class="grid g-2">
    <div class="card">
      <h3 style="font-size:15px;margin:0 0 10px">Role matrix</h3>
      <div class="list">${matrix.map((m) => `<div class="li">
        <div class="grow"><b>${esc(m[0])}</b><small>${esc(m[1])}</small></div>
        <span class="badge ${m[2]}">${esc(m[0].split(" ")[0])}</span></div>`).join("")}</div>
    </div>
    <div class="card">
      <h3 style="font-size:15px;margin:0 0 10px">App settings</h3>
      <p class="small muted">Company name, logo, tagline, contact, payment, about — sab yahan se.</p>
      <div class="actions">
        <button class="btn btn-ghost btn-sm" data-act="business">${icon("edit")} Business details</button>
        <button class="btn btn-line btn-sm" data-act="brand">${icon("star")} Brand / logo</button>
        ${!isLive ? `<button class="btn btn-danger btn-sm" data-act="reset">${icon("trash")} Reset demo data</button>` : ""}
      </div>
      <div class="notice" style="margin-top:12px">${icon("lock")}
        <b>Security:</b> ${isLive ? "Supabase RLS active — role ke bina koi write nahi hota." : "Demo mode localStorage me chal raha hai. Supabase keys daalte hi RLS live ho jayega."}
      </div>
    </div>
  </div>

  <div class="card" style="margin-top:14px">
    <div class="between" style="margin-bottom:10px">
      <h3 style="font-size:15px;margin:0">Users & roles</h3>
      <button class="btn btn-ghost btn-sm" data-act="add-user">${icon("plus")} Add user</button>
    </div>
    <div class="tbl-wrap"><table>
      <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Change role</th></tr></thead>
      <tbody>${profiles.map((p) => `<tr>
        <td>${esc(p.full_name)}</td><td>${esc(p.email || "—")}</td>
        <td><span class="badge">${esc(p.role)}</span></td>
        <td><select data-role-for="${esc(p.id)}" style="padding:6px 8px;border-radius:8px;background:#0d0d0d;color:var(--txt);border:1px solid var(--line)">
          ${["owner", "manager", "employee", "guest"].map((r) => `<option ${r === p.role ? "selected" : ""}>${r}</option>`).join("")}
        </select></td></tr>`).join("") || `<tr><td colspan="4" class="muted">Koi user nahi.</td></tr>`}</tbody>
    </table></div>
    ${isLive ? `<p class="hint" style="margin-top:10px">Naya user pehle Supabase Dashboard → Authentication → Add user se banayein, phir yahan role set karein.</p>` : ""}
  </div>

  <div class="card" style="margin-top:14px">
    <h3 style="font-size:15px;margin:0 0 10px">Client inquiries (${inquiries.length})</h3>
    <div class="tbl-wrap"><table>
      <thead><tr><th>Date</th><th>Name</th><th>Mobile</th><th>Service</th><th>City</th><th>Status</th></tr></thead>
      <tbody>${inquiries.map((q) => `<tr>
        <td>${fmtDate(q.created_at)}</td><td>${esc(q.name)}</td><td class="mono">${esc(q.mobile)}</td>
        <td>${esc(q.service)}</td><td>${esc(q.city)}</td><td><span class="badge dim">${esc(q.status || "New")}</span></td>
      </tr>`).join("") || `<tr><td colspan="6" class="muted">Koi inquiry nahi.</td></tr>`}</tbody>
    </table></div>
  </div>

  <div class="card" style="margin-top:14px">
    <h3 style="font-size:15px;margin:0 0 10px">Activity & audit log</h3>
    <div class="list">${logs.map((l) => `<div class="li">
      <div class="grow"><b class="small">${esc(l.action)} · ${esc(l.entity)}</b>
        <small>${esc(l.detail || "")} — ${esc(l.actor_name || "—")}</small></div>
      <span class="badge dim">${fmtDate(l.created_at)} ${fmtTime(l.created_at)}</span></div>`).join("") || `<div class="empty">Log khali hai.</div>`}</div>
  </div>`;

  return {
    html,
    mount(root) {
      root.querySelectorAll("[data-role-for]").forEach((sel) => {
        sel.addEventListener("change", async () => {
          const id = sel.dataset.roleFor;
          const newRole = sel.value;
          try {
            if (isLive) {
              const sb = await client();
              const { error } = await sb.from("profiles").update({ role: newRole }).eq("id", id);
              if (error) throw new Error(error.message);
            } else {
              await store.update("profiles", id, { role: newRole });
            }
            await store.log("UPDATE", "profiles", `role → ${newRole}`);
            toast("Role update ho gaya", "ok");
          } catch (e) { toast("Role update fail: " + e.message, "bad"); }
        });
      });

      root.querySelector('[data-act="add-user"]')?.addEventListener("click", async () => {
        await formModal({
          title: "Add user",
          fields: [
            { name: "full_name", label: "Full name", required: true },
            { name: "email", label: "Email", type: "email", required: true },
            { name: "role", label: "Role", type: "select", options: ["manager", "employee", "guest"], value: "manager" }
          ],
          onSubmit: async (v) => {
            if (isLive) {
              toast("Live mode: user pehle Supabase Auth me banayein, phir role yahan set karein", "");
              return;
            }
            await store.insert("profiles", { ...v, demo_password: "demo1234" });
            await store.log("CREATE", "profiles", v.email);
            toast("User add ho gaya (demo password: demo1234)", "ok"); ctx.refresh();
          }
        });
      });

      root.querySelector('[data-act="brand"]')?.addEventListener("click", async () => {
        await formModal({
          title: "Brand settings", values: s, upload: (f) => store.upload(f, "brand"),
          fields: [
            { name: "company_name", label: "Company name", required: true, value: s.company_name },
            { name: "id_card_company", label: "ID card company line", value: s.id_card_company },
            { name: "logo_url", label: "Logo", type: "image", value: s.logo_url || "" },
            { name: "tagline", label: "Tagline", type: "textarea", value: s.tagline }
          ],
          onSubmit: async (v) => {
            await store.saveSettings(v);
            await store.log("UPDATE", "app_settings", "Brand update");
            toast("Brand update ho gaya", "ok"); ctx.refresh();
          }
        });
      });

      root.querySelector('[data-act="business"]')?.addEventListener("click", async () => {
        await formModal({
          title: "Business details", values: s,
          fields: [
            { name: "organizer", label: "Organizer", value: s.organizer },
            { name: "address", label: "Office / workshop address", type: "textarea", value: s.address },
            { name: "hours", label: "Working hours", value: s.hours },
            { name: "service_areas", label: "Service areas", type: "textarea", value: s.service_areas },
            { name: "phone1", label: "Call A", value: s.phone1 },
            { name: "whatsapp1", label: "WhatsApp A", value: s.whatsapp1 },
            { name: "email1", label: "Email A", value: s.email1 },
            { name: "ghost_pin", label: "Ghost mode PIN (4 digit)", value: s.ghost_pin || "1234" }
          ],
          onSubmit: async (v) => {
            await store.saveSettings(v);
            await store.log("UPDATE", "app_settings", "Business details update");
            toast("Save ho gaya", "ok"); ctx.refresh();
          }
        });
      });

      root.querySelector('[data-act="reset"]')?.addEventListener("click", async () => {
        if (!(await confirmDialog("Demo data reset karna hai? Aapke saare local changes mit jayenge.", "Reset"))) return;
        store.resetDemo(); location.reload();
      });
    }
  };
}

/* ============================================================
   11 · ABOUT
   ============================================================ */
export async function about(ctx) {
  const s = ctx.settings;
  const own = isOwner() && !ctx.ghost;
  const blocks = [
    ["A", "Who We Are", "about_a"],
    ["B", "What We Specialize In", "about_b"],
    ["C", "How We Work", "about_c"],
    ["D", "Why Clients Choose Us", "about_d"],
    ["E", "Privacy & Policy", "about_e"],
    ["F", "Terms & Condition", "about_f"]
  ];
  const actions = own ? `<button class="btn btn-gold btn-sm" data-act="edit">${icon("edit")} Edit About</button>` : "";

  const html = `
  ${sectionHead("11", "About", "Our identity, specialties, working process, privacy policy aur terms.", actions)}
  <div class="grid" style="gap:12px">
    ${blocks.map(([code, title, key]) => `
      <div class="card">
        <div class="between" style="align-items:flex-start">
          <div>
            <span class="nav-num mono">${code}</span>
            <h3 style="font-size:15px;margin:2px 0 8px">${esc(title)}</h3>
          </div>
          ${own ? `<button class="iconbtn-mini" data-edit="${key}" title="Edit">${icon("edit")}</button>` : ""}
        </div>
        <p class="small" style="margin:0;white-space:pre-line;color:#cfc8bd">${esc(s[key] || "")}</p>
      </div>`).join("")}
  </div>`;

  const openEdit = async (key, label) => {
    await formModal({
      title: "Edit — " + label,
      fields: [{ name: "text", label: label, type: "textarea", required: true, value: s[key] || "" }],
      submitLabel: "Save",
      onSubmit: async (v) => {
        await store.saveSettings({ [key]: v.text });
        await store.log("UPDATE", "app_settings", "About " + label);
        toast("Save ho gaya", "ok"); ctx.refresh();
      }
    });
  };

  return {
    html,
    mount(root) {
      root.querySelector('[data-act="edit"]')?.addEventListener("click", async () => {
        await formModal({
          title: "Edit About (A–F)", values: s,
          fields: blocks.map(([code, title, key]) => ({ name: key, label: `${code}. ${title}`, type: "textarea", value: s[key] })),
          onSubmit: async (v) => {
            await store.saveSettings(v);
            await store.log("UPDATE", "app_settings", "About A–F update");
            toast("About save ho gaya", "ok"); ctx.refresh();
          }
        });
      });
      root.querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => {
        const key = b.dataset.edit;
        const blk = blocks.find((x) => x[2] === key);
        openEdit(key, blk ? blk[1] : key);
      }));
    }
  };
}

/* ============================================================
   12 · GHOST MODE (owner only)
   ============================================================ */
export async function ghost(ctx) {
  if (!isOwner()) return { html: `<div class="empty">Ghost Mode sirf Owner ke liye hai.</div>`, mount() {} };
  const s = ctx.settings;
  const on = !!s.ghost_mode;

  const hidden = [
    "Dashboard — financial & worker counts",
    "Manager & Employee — salary aur personal numbers",
    "Edit / Delete buttons — app clean Client Showcase Mode ban jayega"
  ];

  const html = `
  ${sectionHead("12", "Ghost Mode", "Client ko phone dikhate waqt private data hide karne ke liye.", "")}
  <div class="card">
    <div class="between">
      <div>
        <h3 style="font-size:16px;margin:0 0 4px">Ghost Mode: <span class="badge ${on ? "ok" : "dim"}">${on ? "ON" : "OFF"}</span></h3>
        <p class="small muted" style="margin:0">Toggle karne ke liye PIN chahiye — default 1234 (Admin se badal sakte hain).</p>
      </div>
      <div class="switch ${on ? "on" : ""}" id="ghost-switch" role="switch" aria-checked="${on}" tabindex="0"><i></i></div>
    </div>
    <hr class="gold-rule" />
    <p class="small muted">Ghost Mode ON hone par ye hide hoga:</p>
    <div class="list">${hidden.map((h) => `<div class="li"><div class="grow"><b class="small">${icon("lock")} ${esc(h)}</b></div></div>`).join("")}</div>
    <div class="notice" style="margin-top:12px">${icon("ghost")} Ghost Mode me app sirf Home, Services, Portfolio, Gallery, Payment, Contacts aur About dikhata hai — pura Client Showcase Mode.</div>
  </div>`;

  return {
    html,
    mount(root) {
      const sw = root.querySelector("#ghost-switch");
      const toggle = async () => {
        const next = !on;
        // ON karne par bhi PIN — galti se on na ho
        const pin = await formModal({
          title: next ? "Ghost Mode ON" : "Ghost Mode OFF",
          fields: [{ name: "pin", label: "Enter PIN", type: "password", required: true }],
          submitLabel: next ? "Turn ON" : "Turn OFF",
          onSubmit: async (v) => {
            if (String(v.pin) !== String(s.ghost_pin || "1234")) throw new Error("Galat PIN");
          }
        });
        if (!pin) return;
        await store.saveSettings({ ghost_mode: next });
        await store.log("UPDATE", "app_settings", "Ghost mode " + (next ? "ON" : "OFF"));
        toast("Ghost Mode " + (next ? "ON" : "OFF"), "ok");
        ctx.setGhost(next); ctx.refresh();
      };
      sw.addEventListener("click", toggle);
      sw.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") toggle(); });
    }
  };
}

/* ============================================================
   13 · ACTIVE WORKERS (live attendance)
   ============================================================ */
export async function workers(ctx) {
  const [emps, sites, att] = await Promise.all([
    store.list("employees"), store.list("sites"),
    store.list("attendance", { match: { date: todayISO() } })
  ]);
  const today = todayISO();
  const mark = isStaff() && !ctx.ghost;
  const me = ctx.user;

  /* guest / non-staff: sirf naam */
  if (!isStaff()) {
    const mine = me && me.role === "employee"
      ? emps.find((e) => ("MRDM-" + e.code) === me.employee_code || e.name === me.name) : null;
    const myAtt = mine ? att.find((a) => String(a.employee_id) === String(mine.id)) : null;

    return {
      html: `${sectionHead("13", "Active Workers", "Aaj site par kaun kaun hai — sirf naam.", "")}
        ${mine ? `<div class="card" style="margin-bottom:14px">
          <h3 style="font-size:15px;margin:0 0 8px">Aapka aaj ka status</h3>
          <span class="badge ${myAtt && myAtt.status === "Present" ? "ok" : myAtt && myAtt.status === "Half-Day" ? "warn" : "bad"}">
            ${esc(myAtt ? myAtt.status : "Not marked")}</span>
          ${myAtt && myAtt.in_time ? `<span class="small muted" style="margin-left:8px">In-time ${esc(myAtt.in_time)}</span>` : ""}
        </div>` : ""}
        <div class="card"><div class="list">
          ${emps.map((e) => `<div class="li"><div class="grow"><b>${esc(e.name)}</b>
            <small class="mono">MRDM-${esc(e.code)}</small></div></div>`).join("") || `<div class="empty">Koi worker nahi.</div>`}
        </div></div>`,
      mount() {}
    };
  }

  const statusOf = (id) => att.find((a) => String(a.employee_id) === String(id));
  const present = emps.filter((e) => statusOf(e.id) && statusOf(e.id).status === "Present").length;
  const half = emps.filter((e) => statusOf(e.id) && statusOf(e.id).status === "Half-Day").length;
  const absent = emps.filter((e) => statusOf(e.id) && statusOf(e.id).status === "Absent").length;

  const bySite = sites.map((site) => ({
    site, list: emps.filter((e) => String(e.site_id) === String(site.id))
  })).filter((g) => g.list.length);
  const noSite = emps.filter((e) => !e.site_id || !sites.some((x) => String(x.id) === String(e.site_id)));

  const row = (e) => {
    const a = statusOf(e.id);
    const cls = !a ? "dim" : a.status === "Present" ? "ok" : a.status === "Half-Day" ? "warn" : "bad";
    return `<div class="li" data-id="${esc(e.id)}">
      <div class="grow" style="min-width:0">
        <b>${esc(e.name)} <span class="mono small muted">MRDM-${esc(e.code)}</span></b>
        <small>${esc(e.role_title || "")} ${a && a.in_time ? "· In-time " + esc(a.in_time) : ""}</small>
      </div>
      <div class="row" style="gap:6px">
        <span class="badge ${cls}">${esc(a ? a.status : "Not marked")}</span>
        ${mark ? `<div class="actions">
          <button class="btn btn-line btn-sm" data-mark="Present">P</button>
          <button class="btn btn-line btn-sm" data-mark="Half-Day">½</button>
          <button class="btn btn-line btn-sm" data-mark="Absent">A</button>
        </div>` : ""}
      </div>
    </div>`;
  };

  const html = `
  ${sectionHead("13", "Active Workers", `Aaj ${fmtDate(today)} — site-wise live attendance.`, "")}
  <div class="grid g-4">
    <div class="stat"><b>${present}</b><span>Active Today</span></div>
    <div class="stat"><b>${emps.length}</b><span>Total Workers</span></div>
    <div class="stat"><b>${half}</b><span>Half-Day</span></div>
    <div class="stat"><b>${absent}</b><span>Absent / Leave</span></div>
  </div>

  ${bySite.map((g) => `
    <div class="card" style="margin-top:14px">
      <div class="between" style="margin-bottom:10px">
        <h3 style="font-size:15px;margin:0">${icon("pin")} ${esc(g.site.name)}</h3>
        <span class="badge dim">${g.list.filter((e) => statusOf(e.id) && statusOf(e.id).status === "Present").length} / ${g.list.length} active</span>
      </div>
      <div class="list">${g.list.map(row).join("")}</div>
    </div>`).join("")}

  ${noSite.length ? `<div class="card" style="margin-top:14px">
    <h3 style="font-size:15px;margin:0 0 10px">Site assign nahi hua</h3>
    <div class="list">${noSite.map(row).join("")}</div></div>` : ""}`;

  return {
    html,
    mount(root) {
      root.querySelectorAll("[data-mark]").forEach((btn) => btn.addEventListener("click", async () => {
        const li = btn.closest("[data-id]");
        const id = li.dataset.id;
        const status = btn.dataset.mark;
        const emp = emps.find((e) => String(e.id) === id);
        const now = new Date();
        const inTime = status === "Absent" ? "" :
          `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
        try {
          const existing = statusOf(id);
          if (existing) {
            await store.update("attendance", existing.id, { status, in_time: inTime });
          } else {
            await store.insert("attendance", {
              employee_id: id, date: today, status, in_time: inTime,
              site_id: emp ? emp.site_id : null
            });
          }
          await store.log("UPDATE", "attendance", `${emp ? emp.name : id} → ${status}`);
          toast(`${emp ? emp.name : "Worker"}: ${status}`, "ok");
          ctx.refresh();
        } catch (e) { toast("Save nahi hua: " + e.message, "bad"); }
      }));
    }
  };
}
