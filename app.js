/* ============================================================
   app.js — boot, router, header, drawer, auth UI
   ============================================================ */
import { SECTIONS, ACCESS, boot, login, demoLogin, logout, user, canAccess, isOwner } from "./auth.js";
import { store, isLive, config, mode } from "./store.js";
import { icon, hydrateIcons, toast, esc, initials } from "./ui.js";
import * as A from "./sections-a.js";
import * as B from "./sections-b.js";

const RENDER = {
  home: A.home, dashboard: A.dashboard, services: A.services, portfolio: A.portfolio,
  gallery: A.gallery, employee: A.employee,
  payment: B.payment, contacts: B.contacts, profile: B.profile, admin: B.admin,
  about: B.about, ghost: B.ghost, workers: B.workers
};

const state = {
  settings: {},
  ghost: false,
  galleryTab: "All",
  busy: false
};

const $ = (id) => document.getElementById(id);

/* ============================================================
   SPLASH
   ============================================================ */
function paintSplash() {
  $("splash-crown").innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor">${'<path d="M2.6 18.5h18.8l-1.6-9.4-4.7 4.3L12 5.2 8.9 13.4 4.2 9.1 2.6 18.5z"/><rect x="2.6" y="19.6" width="18.8" height="1.6" rx=".8"/>'}</svg>`;
  $("splash-icons").innerHTML = ["services", "portfolio", "gallery", "payment", "workers"]
    .map((n) => `<span>${icon(n)}</span>`).join("");
  $("brand-mark").innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor">${'<path d="M2.6 18.5h18.8l-1.6-9.4-4.7 4.3L12 5.2 8.9 13.4 4.2 9.1 2.6 18.5z"/>'}</svg>`;
}

let progress = 0;
function tickSplash() {
  progress = Math.min(100, progress + Math.random() * 18 + 6);
  $("loadbar-fill").style.width = progress + "%";
  if (progress < 100) setTimeout(tickSplash, 140);
}
function hideSplash() {
  const sp = $("splash");
  $("loadbar-fill").style.width = "100%";
  sp.classList.add("hide");
  $("app").hidden = false;
  setTimeout(() => { sp.style.display = "none"; }, 700);
}

/* ============================================================
   HEADER + DRAWER
   ============================================================ */
function paintHeader() {
  const s = state.settings;
  $("brand-name").textContent = s.company_name || "MR DM P.O.P CENTER";
  const u = user();
  $("login-label").textContent = u ? (u.name.split(" ")[0]) : "Login";
  $("logout-box").hidden = !u;
  $("login-form").hidden = !!u;
  $("demo-logins").hidden = isLive || !!u;
  if (u) $("logout-who").textContent = `${u.name} · ${u.role.toUpperCase()}`;
  document.body.classList.toggle("ghost-on", state.ghost);
}

function paintDrawer() {
  const nav = $("drawer-nav");
  const visible = SECTIONS.filter((s) => {
    if (state.ghost) return ACCESS.guest.includes(s.key);
    return canAccess(s.key);
  });
  const current = currentKey();
  nav.innerHTML = visible.map((s) => `
    <div class="nav-item ${s.key === current ? "active" : ""}" data-nav="${s.key}">
      <span class="nav-num">${s.num}</span>
      <span class="ico" data-icon="${esc(s.icon)}"></span>
      <span class="nav-label">${esc(s.label)}</span>
    </div>`).join("");
  hydrateIcons(nav);

  nav.querySelectorAll("[data-nav]").forEach((el) => el.addEventListener("click", () => {
    location.hash = "#/" + el.dataset.nav;
    closeDrawer();
  }));

  const u = user();
  $("drawer-user").innerHTML = `
    <div class="avatar">${esc(initials(u ? u.name : "Guest"))}</div>
    <div class="who">
      <b>${esc(u ? u.name : "Guest user")}</b>
      <small>${esc(u ? u.role.toUpperCase() : "PUBLIC VIEW")}</small>
    </div>`;

  $("drawer-foot").innerHTML = `
    <span>${isLive ? "Live · Supabase connected" : "Demo mode · localStorage"}</span>
    <span>${state.ghost ? "Ghost Mode ON — client showcase" : "13 sections · 4 roles"}</span>`;
}

function openDrawer() {
  $("drawer").classList.add("open");
  $("drawer").setAttribute("aria-hidden", "false");
  $("scrim").hidden = false;
  $("btn-menu").setAttribute("aria-expanded", "true");
}
function closeDrawer() {
  $("drawer").classList.remove("open");
  $("drawer").setAttribute("aria-hidden", "true");
  $("scrim").hidden = true;
  $("btn-menu").setAttribute("aria-expanded", "false");
}

function closeDropdowns() {
  $("notif-panel").hidden = true;
  $("login-panel").hidden = true;
  $("btn-notif").setAttribute("aria-expanded", "false");
  $("btn-login").setAttribute("aria-expanded", "false");
}

/* ============================================================
   ROUTER
   ============================================================ */
const currentKey = () => {
  const raw = (location.hash || "#/home").replace(/^#\/?/, "").trim();
  return SECTIONS.some((s) => s.key === raw) ? raw : "home";
};

async function render() {
  if (state.busy) return;
  state.busy = true;
  const key = currentKey();
  const view = $("view");
  try {
    if (!state.ghost && !canAccess(key)) {
      toast("Is section ka access nahi hai", "bad");
      location.hash = "#/home";
      state.busy = false;
      return;
    }
    if (state.ghost && !ACCESS.guest.includes(key)) {
      location.hash = "#/home";
      state.busy = false;
      return;
    }
    paintDrawer();
    view.innerHTML = `<div class="empty">Loading…</div>`;

    const ctx = {
      settings: state.settings,
      user: user(),
      state,
      ghost: state.ghost,
      go: (k) => { location.hash = "#/" + k; },
      refresh: () => { state.busy = false; render(); },
      logout: doLogout,
      reloadUser: reloadUser,
      setGhost: (v) => { state.ghost = v; paintHeader(); }
    };

    const mod = RENDER[key] || RENDER.home;
    const out = await mod(ctx);
    view.innerHTML = out.html;
    hydrateIcons(view);
    if (out.mount) await out.mount(view);
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
  } catch (err) {
    console.error(err);
    view.innerHTML = `<div class="empty">Kuch galat hua: ${esc(err.message || err)}<br/>
      <button class="btn btn-line btn-sm" onclick="location.reload()">Reload</button></div>`;
  } finally {
    state.busy = false;
  }
}

/* ============================================================
   AUTH ACTIONS
   ============================================================ */
async function reloadUser() {
  await boot();
  paintHeader();
  paintDrawer();
}

async function doLogout() {
  await logout();
  state.ghost = false;
  paintHeader();
  paintDrawer();
  location.hash = "#/home";
  render();
  toast("Logout ho gaya");
}

async function doLogin(email, password) {
  const err = $("login-err");
  err.hidden = true;
  try {
    await login(email, password);
    const s = await store.settings();
    state.settings = s;
    state.ghost = !!s.ghost_mode;
    closeDropdowns();
    paintHeader();
    paintDrawer();
    render();
    toast("Welcome, " + user().name, "ok");
  } catch (e) {
    err.hidden = false;
    err.textContent = e.message || "Login fail";
  }
}

/* ============================================================
   NOTIFICATIONS
   ============================================================ */
async function paintNotifications() {
  const list = await store.list("notifications", { order: "created_at", limit: 20 });
  const dot = $("notif-dot");
  dot.hidden = !list.length;
  $("notif-list").innerHTML = list.length
    ? list.map((n) => `<div class="li" style="display:block">
        <b class="small">${esc(n.title)}</b>
        <small>${esc(n.body || "")}</small></div>`).join("")
    : `<p class="hint">Koi notification nahi.</p>`;
}

/* ============================================================
   BOOT
   ============================================================ */
async function start() {
  paintSplash();
  tickSplash();

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".dd-wrap")) closeDropdowns();
  });

  $("btn-menu").addEventListener("click", () => {
    $("drawer").classList.contains("open") ? closeDrawer() : openDrawer();
  });
  $("btn-close-menu").addEventListener("click", closeDrawer);
  $("scrim").addEventListener("click", closeDrawer);

  $("btn-notif").addEventListener("click", (e) => {
    e.stopPropagation();
    const p = $("notif-panel");
    const open = p.hidden;
    closeDropdowns();
    p.hidden = !open;
    $("btn-notif").setAttribute("aria-expanded", String(open));
    if (open) paintNotifications();
  });

  $("btn-login").addEventListener("click", (e) => {
    e.stopPropagation();
    const p = $("login-panel");
    const open = p.hidden;
    closeDropdowns();
    p.hidden = !open;
    $("btn-login").setAttribute("aria-expanded", String(open));
  });
  document.querySelectorAll("[data-close-dd]").forEach((b) =>
    b.addEventListener("click", closeDropdowns));

  $("login-form").addEventListener("submit", async (e) => {
    e.preventDefault();
    const f = e.target;
    await doLogin(f.email.value, f.password.value);
    f.password.value = "";
  });

  document.querySelectorAll("[data-demo-login]").forEach((b) => b.addEventListener("click", async () => {
    try {
      await demoLogin(b.dataset.demoLogin);
      const s = await store.settings();
      state.settings = s; state.ghost = !!s.ghost_mode;
      closeDropdowns(); paintHeader(); paintDrawer(); render();
      toast("Welcome, " + user().name, "ok");
    } catch (err) { toast(err.message, "bad"); }
  }));

  $("btn-logout").addEventListener("click", doLogout);

  window.addEventListener("hashchange", render);

  $("foot-year").textContent = new Date().getFullYear();
  $("build-stamp").textContent = `v${config.build} · ${config.buildTime} · ${mode()}`;

  try {
    await boot();
    state.settings = await store.settings();
    state.ghost = !!state.settings.ghost_mode;
  } catch (e) {
    console.error("boot error", e);
    toast("Data load nahi hua: " + (e.message || e), "bad");
  }

  paintHeader();
  paintDrawer();
  hydrateIcons(document);

  if (!location.hash) location.hash = "#/home";
  await render();

  setTimeout(hideSplash, 900);
}

start();
