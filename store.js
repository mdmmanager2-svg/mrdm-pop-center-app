/* ============================================================
   store.js — data layer
   ------------------------------------------------------------
   LIVE  : Supabase (Postgres + RLS) — jab config.js me URL/key ho
   DEMO  : browser localStorage — keys na hone par, app turant chalta hai
   Dono ka API bilkul same hai, isliye baaki app ko farq nahi padta.
   ============================================================ */
import { ph, todayISO } from "./ui.js";

export const config = Object.assign(
  { supabaseUrl: "", supabaseAnonKey: "", build: "1.0.0", buildTime: "" },
  window.APP_CONFIG || {}
);

export const isLive = Boolean(config.supabaseUrl && config.supabaseAnonKey);

let _sb = null;
export async function client() {
  if (!isLive) return null;
  if (_sb) return _sb;
  const mod = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
  _sb = mod.createClient(config.supabaseUrl, config.supabaseAnonKey, {
    auth: { persistSession: true, autoRefreshToken: true }
  });
  return _sb;
}

export const mode = () => (isLive ? "live" : "demo");

let ACTOR = { id: null, name: "System" };
export function setActor(u) { ACTOR = { id: u ? u.id : null, name: u ? u.name : "Guest" }; }

/* ============================================================
   DEMO DATABASE (seed)
   ============================================================ */
const KEY = "mrdm_pop_center_db_v1";

const SERVICE_NAMES = [
  ["Home Interior", "Complete home interior planning, execution aur finishing."],
  ["Lighting & Renovation", "Profile light, cove light, re-wiring aur renovation work."],
  ["Full P.O.P Minus Plus Design", "Minus plus layered ceiling design with sharp edges."],
  ["Full P.O.P False Ceiling Design", "Plain, designer aur multi-layer false ceiling."],
  ["Painting & Texture", "Putty, primer, premium paint aur texture finish."],
  ["Commercial Interior", "Shop, showroom, office aur clinic interior work."],
  ["Wall Punai & Moulding", "Wall punai, moulding patti aur panel detailing."],
  ["Interior Decor", "Decor styling, wall art aur finishing accessories."],
  ["Wall Screedding", "Wall screeding se perfect smooth surface."],
  ["Wall Frame Works E.T.C", "Wall frame, niche aur display frame work."],
  ["T.V Stand", "Designer TV unit, back panel aur storage."],
  ["Window Art", "Window frame design, jali aur art detailing."]
];

const ABOUT = {
  about_a: "P.O.P VENTURE delivers clean, durable, and well-finished Plaster of Paris (P.O.P) and interior work for homes, offices, and commercial spaces.",
  about_b: "We specialize in False Ceiling, Wall Molding, Minus Plus Work, Jali Plaster, Cornice & Detailing, and Complete Interior Finishing.",
  about_c: "1. Measurement & Scope: Site check and work planning.\n2. Execution: Skilled team work and clean finishing.\n3. Handover: Final review and tidy completion.",
  about_d: "Clean finishing, sharp details, coordinated team work, clear communication, and dependable execution across projects.",
  about_e: "Information shared for inquiries, site visits, or project coordination (such as name, phone number, address, or payment details) is used only for business communication and service delivery. We do not sell personal client data to third parties.",
  about_f: "Scope & Additional Work: Any work discussed or agreed upon initially applies to that decided scope. Once work starts, if the work area, design, or total work increases beyond what was initially agreed, the payment will also increase accordingly based on the additional work/rate.\nBooking & Milestones: Advance and stage-wise payments follow the mutually agreed work terms.\nSite Readiness: Proper site access and agreed work conditions are expected during execution."
};

function seed() {
  const t = todayISO();
  const services = SERVICE_NAMES.map((s, i) => ({
    id: "svc-" + (i + 1), name: s[0], description: s[1], icon: "services",
    sort_order: i + 1, is_active: true
  }));

  const portfolio = [
    {
      id: "pf-1", title: "3BHK Modern False Ceiling & Wall Moulding", category: "Full P.O.P False Ceiling Design",
      location: "Raipur", status: "Completed",
      before_photos: [ph("BEFORE 1"), ph("BEFORE 2")],
      after_photos: [ph("AFTER 1", "#3a3016"), ph("AFTER 2", "#3a3016")],
      created_at: new Date(Date.now() - 86400000 * 12).toISOString()
    },
    {
      id: "pf-2", title: "Showroom Minus Plus Ceiling", category: "Full P.O.P Minus Plus Design",
      location: "Bilaspur", status: "Completed",
      before_photos: [ph("BEFORE 1")],
      after_photos: [ph("AFTER 1", "#3a3016")],
      created_at: new Date(Date.now() - 86400000 * 26).toISOString()
    },
    {
      id: "pf-3", title: "Villa TV Unit & Wall Panelling", category: "T.V Stand",
      location: "Narayanpur", status: "Ongoing",
      before_photos: [ph("SITE 1")],
      after_photos: [ph("WORK 1", "#3a3016")],
      created_at: new Date(Date.now() - 86400000 * 4).toISOString()
    }
  ];

  const g = [
    ["MRDM-DES-101", "False Ceiling", "Multi layer cove ceiling"],
    ["MRDM-DES-102", "Minus Plus", "Minus plus centre design"],
    ["MRDM-DES-103", "Wall Moulding", "Wall moulding patti design"],
    ["MRDM-DES-104", "TV Unit", "Designer TV unit panel"],
    ["MRDM-DES-105", "Painting", "Texture wall finish"],
    ["MRDM-DES-106", "False Ceiling", "Plain ceiling with profile light"]
  ];
  const gallery = g.map((x, i) => ({
    id: "gl-" + (i + 1), design_code: x[0], category: x[1], title: x[2],
    image_url: ph(x[0], i % 2 ? "#332a12" : "#241f10"), folder: "Designs",
    created_at: new Date(Date.now() - 86400000 * (i + 2)).toISOString()
  }));

  const sites = [
    { id: "site-1", name: "Sharma Ji Residence", location: "Raipur", active: true },
    { id: "site-2", name: "Main Market Showroom", location: "Bilaspur", active: true }
  ];

  const emp = [
    ["0001", "Ramesh Kumar", "Craftsman", "O+", "Raipur · 15 km", "6283055044", 18000, "site-1"],
    ["0002", "Suresh Sahu", "Helper", "B+", "Raipur · 8 km", "9876543210", 12000, "site-1"],
    ["0003", "Imran Khan", "Craftsman", "A+", "Bilaspur · 22 km", "9123456780", 19000, "site-2"],
    ["0004", "Dinesh Yadav", "Labor", "AB+", "Narayanpur · 40 km", "9012345678", 11000, "site-2"],
    ["0005", "Vikram Netam", "Helper", "O-", "Raipur · 6 km", "9345678901", 12000, "site-1"]
  ];
  const employees = emp.map((e, i) => ({
    id: "emp-" + (i + 1), code: e[0], name: e[1], role_title: e[2], blood_group: e[3],
    area: e[4], contact: e[5], salary_monthly: e[6], site_id: e[7],
    photo_url: ph("PHOTO", "#2b2413"), gov_id: "GOV-" + (4820000 + i * 137),
    gov_verified: true, qr_url: ph("QR", "#1c1c1c"), signature: "MDM BOSS",
    stamp_url: ph("STAMP", "#1c1c1c"), salary_paid_upto: "2026-11", active: true,
    created_at: new Date().toISOString()
  }));

  const attendance = [
    { id: "at-1", employee_id: "emp-1", date: t, status: "Present", in_time: "09:15", site_id: "site-1" },
    { id: "at-2", employee_id: "emp-2", date: t, status: "Present", in_time: "09:05", site_id: "site-1" },
    { id: "at-3", employee_id: "emp-3", date: t, status: "Present", in_time: "09:40", site_id: "site-2" },
    { id: "at-4", employee_id: "emp-4", date: t, status: "Half-Day", in_time: "11:10", site_id: "site-2" },
    { id: "at-5", employee_id: "emp-5", date: t, status: "Absent", in_time: "", site_id: "site-1" }
  ];

  return {
    settings: {
      id: 1,
      company_name: "MR DM P.O.P CENTER",
      id_card_company: "P.O.P VENTURE",
      tagline: "Luxury P.O.P work, false ceiling aur complete interior finishing — clean detail, on-time handover.",
      logo_url: ph("LOGO", "#2b2413"),
      phone1: "6283055044", phone2: "9876543210", phone3: "9123456780",
      whatsapp1: "916283055044", whatsapp2: "916283055044",
      email1: "popcenter@gmail.com", email2: "popcenter@gmail.com",
      instagram1: "https://instagram.com/popcenter", instagram2: "https://instagram.com/popcenter",
      address: "Office / Workshop — Main Road, Raipur, Chhattisgarh",
      hours: "Mon – Sun: 9:00 AM – 8:00 PM",
      service_areas: "Raipur, Bilaspur, Narayanpur aur aas-paas ke gaon",
      organizer: "MDM BOSS",
      upi_id: "yourname@upi",
      upi_qr_url: ph("UPI QR", "#1c1c1c"),
      account_holder: "MR DM P.O.P CENTER",
      bank_name: "State Bank of India — Main Branch",
      account_number: "0000 1111 2222 3333",
      ifsc: "SBIN0001234",
      payment_note: "Please share a payment screenshot on WhatsApp after transfer for instant receipt confirmation.",
      ghost_mode: false, ghost_pin: "1234",
      hero_images: [ph("MAIN WORK", "#3a3016"), ph("CEILING"), ph("MOULDING"), ph("TV UNIT"), ph("TEXTURE")],
      ...ABOUT
    },
    services, portfolio, gallery, employees, sites, attendance,
    inquiries: [],
    notifications: [
      { id: "nt-1", title: "Naya inquiry aaya", body: "Rakesh Verma — False Ceiling, Raipur", kind: "inquiry", target_role: "owner", created_at: new Date().toISOString() },
      { id: "nt-2", title: "Attendance pending", body: "Aaj 2 workers ka status pending hai", kind: "alert", target_role: "manager", created_at: new Date().toISOString() }
    ],
    audit_log: [
      { id: "au-1", actor_name: "MDM BOSS", action: "SEED", entity: "app", detail: "Demo data load hua", created_at: new Date().toISOString() }
    ],
    salary_payments: [
      { id: "sp-1", employee_id: "emp-1", month: "2026-11", amount: 18000, paid_on: "2026-11-05", note: "Cash" }
    ],
    profiles: [
      { id: "u-owner", email: "owner@mrdm.demo", full_name: "MDM BOSS", role: "owner" },
      { id: "u-manager", email: "manager@mrdm.demo", full_name: "Site Manager", role: "manager" },
      { id: "u-employee", email: "employee@mrdm.demo", full_name: "Ramesh Kumar", role: "employee", employee_code: "MRDM-0001" }
    ]
  };
}

function loadDB() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* corrupt -> reseed */ }
  const d = seed();
  try { localStorage.setItem(KEY, JSON.stringify(d)); } catch { /* quota */ }
  return d;
}
function saveDB(d) {
  try { localStorage.setItem(KEY, JSON.stringify(d)); }
  catch { throw new Error("Local storage full — chhoti image use karein"); }
}

const uid = () => (crypto.randomUUID ? crypto.randomUUID() : "id-" + Date.now() + Math.random().toString(16).slice(2));

/* ============================================================
   PUBLIC API
   ============================================================ */
export const store = {
  /* ---- read ---- */
  async list(table, opts = {}) {
    if (isLive) {
      const sb = await client();
      let q = sb.from(table).select("*");
      if (opts.match) for (const [k, v] of Object.entries(opts.match)) q = q.eq(k, v);
      if (opts.order) q = q.order(opts.order, { ascending: !!opts.asc });
      if (opts.limit) q = q.limit(opts.limit);
      const { data, error } = await q;
      if (error) throw new Error(error.message);
      return data || [];
    }
    let rows = loadDB()[table] || [];
    if (opts.match) rows = rows.filter((r) => Object.entries(opts.match).every(([k, v]) => String(r[k]) === String(v)));
    if (opts.order) {
      const dir = opts.asc ? 1 : -1;
      rows = [...rows].sort((a, b) => (a[opts.order] > b[opts.order] ? dir : a[opts.order] < b[opts.order] ? -dir : 0));
    }
    if (opts.limit) rows = rows.slice(0, opts.limit);
    return JSON.parse(JSON.stringify(rows));
  },

  async one(table, id) {
    const rows = await this.list(table, { match: { id } });
    return rows[0] || null;
  },

  /* ---- write ---- */
  async insert(table, row) {
    const payload = { ...row };
    if (isLive) {
      const sb = await client();
      const { data, error } = await sb.from(table).insert(payload).select().single();
      if (error) throw new Error(error.message);
      return data;
    }
    const d = loadDB();
    d[table] = d[table] || [];
    const rec = { id: uid(), created_at: new Date().toISOString(), ...payload };
    d[table].unshift(rec);
    saveDB(d);
    return rec;
  },

  async update(table, id, patch) {
    if (isLive) {
      const sb = await client();
      const { data, error } = await sb.from(table).update(patch).eq("id", id).select().single();
      if (error) throw new Error(error.message);
      return data;
    }
    const d = loadDB();
    d[table] = (d[table] || []).map((r) => (String(r.id) === String(id) ? { ...r, ...patch } : r));
    saveDB(d);
    return d[table].find((r) => String(r.id) === String(id));
  },

  async remove(table, id) {
    if (isLive) {
      const sb = await client();
      const { error } = await sb.from(table).delete().eq("id", id);
      if (error) throw new Error(error.message);
      return true;
    }
    const d = loadDB();
    d[table] = (d[table] || []).filter((r) => String(r.id) !== String(id));
    saveDB(d);
    return true;
  },

  /* ---- settings (singleton row) ---- */
  async settings() {
    if (isLive) {
      const sb = await client();
      const { data, error } = await sb.from("app_settings").select("*").eq("id", 1).maybeSingle();
      if (error) throw new Error(error.message);
      return data || {};
    }
    return loadDB().settings || {};
  },

  async saveSettings(patch) {
    if (isLive) {
      const sb = await client();
      const { data, error } = await sb.from("app_settings").update(patch).eq("id", 1).select().single();
      if (error) throw new Error(error.message);
      return data;
    }
    const d = loadDB();
    d.settings = { ...d.settings, ...patch };
    saveDB(d);
    return d.settings;
  },

  /* ---- audit log ---- */
  async log(action, entity, detail = "") {
    const row = {
      actor_id: ACTOR.id, actor_name: ACTOR.name,
      action, entity, detail: String(detail).slice(0, 400),
      created_at: new Date().toISOString()
    };
    try {
      if (isLive) {
        const sb = await client();
        await sb.from("audit_log").insert(row);
      } else {
        const d = loadDB();
        d.audit_log = d.audit_log || [];
        d.audit_log.unshift({ id: uid(), ...row });
        d.audit_log = d.audit_log.slice(0, 300);
        saveDB(d);
      }
    } catch { /* log fail hone se app nahi rukna chahiye */ }
  },

  /* ---- file upload ---- */
  async upload(file, folder = "misc") {
    if (!file) return "";
    if (isLive) {
      const sb = await client();
      const safe = file.name.replace(/[^\w.\-]/g, "_");
      const path = `${folder}/${Date.now()}-${safe}`;
      const { error } = await sb.storage.from("media").upload(path, file, { upsert: false, cacheControl: "3600" });
      if (error) throw new Error(error.message);
      const { data } = sb.storage.from("media").getPublicUrl(path);
      return data.publicUrl;
    }
    if (file.size > 400 * 1024) throw new Error("Demo mode me image 400KB se chhoti rakhein (ya Supabase keys daalein)");
    return await new Promise((res, rej) => {
      const r = new FileReader();
      r.onload = () => res(r.result); r.onerror = () => rej(new Error("File read fail"));
      r.readAsDataURL(file);
    });
  },

  /* ---- demo reset ---- */
  resetDemo() {
    localStorage.removeItem(KEY);
  }
};
