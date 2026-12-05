/* ============================================================
   auth.js — session, roles aur permission matrix
   Roles: owner | manager | employee | guest (normal user)
   ============================================================ */
import { isLive, client, store, setActor } from "./store.js";

const LS = "mrdm_session_v1";

/* 13 sections, fixed numbering */
export const SECTIONS = [
  { key: "home",        num: "01", label: "HOME",           icon: "home" },
  { key: "dashboard",   num: "02", label: "DASHBOARD",      icon: "dashboard" },
  { key: "services",    num: "03", label: "SERVICES",       icon: "services" },
  { key: "portfolio",   num: "04", label: "PORTFOLIO",      icon: "portfolio" },
  { key: "gallery",     num: "05", label: "GALLERY",        icon: "gallery" },
  { key: "employee",    num: "06", label: "EMPLOYEE",       icon: "employee" },
  { key: "payment",     num: "07", label: "PAYMENT METHOD", icon: "payment" },
  { key: "contacts",    num: "08", label: "CONTACTS",       icon: "contacts" },
  { key: "profile",     num: "09", label: "SELF-PROFILE",   icon: "profile" },
  { key: "admin",       num: "10", label: "ADMIN",          icon: "admin" },
  { key: "about",       num: "11", label: "ABOUT",          icon: "about" },
  { key: "ghost",       num: "12", label: "GHOST MODE",     icon: "ghost" },
  { key: "workers",     num: "13", label: "ACTIVE WORKERS", icon: "workers" }
];

const PUBLIC = ["home", "services", "portfolio", "gallery", "payment", "contacts", "about", "workers"];

/* kaun kaun sa section dekh sakta hai */
export const ACCESS = {
  guest:    PUBLIC,
  employee: [...PUBLIC, "employee", "profile"],
  manager:  [...PUBLIC, "employee", "profile"],
  owner:    SECTIONS.map((s) => s.key)
};

/* kaun edit / delete kar sakta hai (section-wise) */
const EDIT = {
  owner:   "*",
  manager: ["portfolio", "gallery", "employee", "workers"],
  employee: [],
  guest:    []
};
const DELETE = {
  owner:   "*",
  manager: ["gallery"],
  employee: [],
  guest:    []
};

let session = null; // { id, name, email, role, employee_code }

export const user = () => session;
export const role = () => (session ? session.role : "guest");
export const isOwner = () => role() === "owner";
export const isManager = () => role() === "manager";
export const isStaff = () => ["owner", "manager"].includes(role());

export function canAccess(key) {
  return (ACCESS[role()] || PUBLIC).includes(key);
}
export function canEdit(key) {
  const list = EDIT[role()] || [];
  return list === "*" || list.includes(key);
}
export function canDelete(key) {
  const list = DELETE[role()] || [];
  return list === "*" || list.includes(key);
}

/* ---------- boot ---------- */
export async function boot() {
  if (isLive) {
    const sb = await client();
    const { data } = await sb.auth.getSession();
    if (data && data.session) {
      const uid = data.session.user.id;
      const { data: prof } = await sb.from("profiles").select("*").eq("id", uid).maybeSingle();
      session = {
        id: uid,
        email: data.session.user.email,
        name: (prof && prof.full_name) || data.session.user.email,
        role: (prof && prof.role) || "guest",
        employee_code: (prof && prof.employee_code) || ""
      };
    }
  } else {
    try {
      const raw = localStorage.getItem(LS);
      if (raw) session = JSON.parse(raw);
    } catch { session = null; }
  }
  setActor(session);
  return session;
}

/* ---------- login ---------- */
export async function login(email, password) {
  const mail = String(email || "").trim().toLowerCase();

  if (isLive) {
    const sb = await client();
    const { data, error } = await sb.auth.signInWithPassword({ email: mail, password });
    if (error) throw new Error(error.message);
    const { data: prof } = await sb.from("profiles").select("*").eq("id", data.user.id).maybeSingle();
    session = {
      id: data.user.id, email: data.user.email,
      name: (prof && prof.full_name) || data.user.email,
      role: (prof && prof.role) || "guest",
      employee_code: (prof && prof.employee_code) || ""
    };
  } else {
    const dbProfiles = await store.list("profiles");
    const prof = dbProfiles.find((p) => String(p.email).toLowerCase() === mail);
    if (!prof || password !== "demo1234") {
      throw new Error("Galat email ya password. Demo password: demo1234");
    }
    session = { id: prof.id, email: prof.email, name: prof.full_name, role: prof.role, employee_code: prof.employee_code || "" };
    localStorage.setItem(LS, JSON.stringify(session));
  }
  setActor(session);
  return session;
}

/* demo quick login — demo mode me hi dikhta hai */
export async function demoLogin(which) {
  const map = { owner: "owner@mrdm.demo", manager: "manager@mrdm.demo", employee: "employee@mrdm.demo" };
  return login(map[which], "demo1234");
}

export async function logout() {
  if (isLive) {
    const sb = await client();
    await sb.auth.signOut();
  } else {
    localStorage.removeItem(LS);
  }
  session = null;
  setActor(null);
}
