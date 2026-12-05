# MR DM P.O.P CENTER — Interior Designer (Web App)

Luxury **Gold & Black** responsive web app — 13 sections, 4 roles, Supabase backend (Auth + Postgres + RLS + Storage) aur GitHub Pages hosting.

---

## 1. Kya kya bana hai

| # | Section | Kya karta hai |
|---|---------|----------------|
| 01 | Home | Company name + logo, editable tagline, service chips, 5-image bento grid (1 big + 4 small) |
| 02 | Dashboard | Owner-only summary cards: workers, active today, services, portfolio, gallery, inquiries, salary load |
| 03 | Services | 12 categories — owner add / edit / delete |
| 04 | Portfolio | Project cards (title, category, location, Completed/Ongoing, before & after photos) |
| 05 | Gallery | Category filter tabs, design code (MRDM-DES-101), bulk upload, WhatsApp "Inquire" button |
| 06 | Employee | Directory + search, A–L digital ID card (photo, gov ID, blood group, role, area, contact, QR, signature, stamp), salary tracking |
| 07 | Payment Method | UPI QR, UPI ID copy button, GPay/PhonePe/Paytm/BHIM, bank details, payment note |
| 08 | Contacts | Call A/B/C, WhatsApp A/B (pre-filled message), Email A/B, Instagram A/B, business details, Quick Quote form |
| 09 | Self-Profile | User photo/initials, role badge, employee ID, assigned site, edit profile, change password, logout |
| 10 | Admin | Role matrix, users & roles, inquiries, audit log, business/brand settings (owner only) |
| 11 | About | A–F blocks with fixed headings, editable text (privacy policy + terms included) |
| 12 | Ghost Mode | PIN-protected toggle — dashboard, salary, personal numbers aur edit/delete buttons hide |
| 13 | Active Workers | Aaj ki attendance, site-wise grouping, Present / Half-Day / Absent marking, in-time |

Plus: splash screen (crown logo, loading bar, 5 service icons), sticky header (logo, notification bell, login dropdown, 3-line hamburger), numbered drawer menu, build stamp footer.

## 2. Roles aur access

| Role | Access |
|------|--------|
| **Guest / Normal User** | Home, Services, Portfolio, Gallery, Payment, Contacts, About, Active Workers (sirf naam) + inquiry / call / WhatsApp |
| **Employee** | Guest sab kuch + apna ID card, apni attendance, self-profile |
| **Manager** | + Portfolio edit, Gallery edit/upload/delete, Employee directory, attendance marking, payment history view |
| **Owner** | Sab kuch: delete, payment edit, dashboard, admin, audit log, ghost mode, settings |

Ye control **frontend menu me bhi** aur **Supabase RLS me bhi** lagu hai — koi browser console se data nahi badal sakta.

## 3. Setup (10 minute)

### Step 1 — Supabase project
1. [supabase.com](https://supabase.com) → New project → naam `mrdm-pop-center`
2. **SQL Editor** → `supabase/schema.sql` ka pura content paste karke **Run**
   (tables, RLS policies, storage bucket `media`, seed data — sab ban jayega)

### Step 2 — Keys daalein
`js/config.js` kholein — project URL pehle se set hai, sirf publishable key paste karni hai:

```js
window.APP_CONFIG = {
  supabaseUrl: "https://cucdolljuxdnlfyrmzce.supabase.co",  // set
  supabaseAnonKey: "sb_publishable_…",                       // yahan paste karein
  ...
};
```

Key milegi: Supabase → **Project Settings → API Keys → Publishable key**.
Jab tak ye khali hai, app demo mode me chalega (kuch nahi tootega).

> `anon` key public hoti hai — usmein koi secret nahi. Asli security **RLS policies** se aati hai.
> `service_role` key kabhi frontend me na daalein.

### Step 3 — Owner account
1. Supabase → **Authentication → Users → Add user** → apna email + password
2. SQL Editor me:
```sql
update public.profiles set role = 'owner', full_name = 'MDM BOSS'
where email = 'aapka@email.com';
```
3. Manager / employee ke liye bhi user banayein, phir `role` = `manager` / `employee` set karein.
   (App ke Admin panel se bhi role badal sakte hain.)

### Step 4 — GitHub par push (khud banaya hua khali repo)

github.com/new se khali repo banayein (README/gitignore add na karein), phir:

```bash
cd mrdm-pop-center
git init -b main
git config user.name "MR DM P.O.P CENTER"
git config user.email "aapka@email.com"
git add -A
git commit -m "MR DM P.O.P Center web app v1.0.2"
git remote add origin https://github.com/<username>/<repo-name>.git
git push -u origin main
```

### Step 5 — GitHub Pages (Actions workflow se)

Repo me `.github/workflows/deploy-pages.yml` already hai — har `main` push par site apne aap deploy ho jayegi.

1. Settings → **Pages** → Source: **GitHub Actions** (branch nahi)
2. Push karne par workflow khud chalega, ya **Actions → Deploy to GitHub Pages → Run workflow** se manually chalayein
3. Site live: `https://<username>.github.io/<repo-name>/`

Workflow pehle `node --check` se saari JS files verify karta hai, phir Pages par deploy karta hai.
2 minute me live: `https://<username>.github.io/mrdm-pop-center/`

## 4. Demo mode (bina keys)

`js/config.js` khali chhod dein to app **localStorage demo mode** me chalta hai — sab sections, CRUD, attendance, ghost mode kaam karte hain.

Demo logins (login dropdown me buttons hain):

| Role | Email | Password |
|------|-------|----------|
| Owner | owner@mrdm.demo | demo1234 |
| Manager | manager@mrdm.demo | demo1234 |
| Employee | employee@mrdm.demo | demo1234 |

Guest ke liye login ki zaroorat nahi — bas page kholein.
Demo data reset: Admin → Reset demo data.

## 5. File structure

```
index.html              app shell (splash, header, drawer)
css/app.css             gold-black theme, mobile responsive
js/config.js            Supabase URL + anon key (yahi edit karna hai)
js/store.js             data layer — Supabase ya localStorage demo
js/auth.js              session, roles, permission matrix, 13 sections list
js/ui.js                icons, toast, modal, form builder
js/sections-a.js        01–06 sections
js/sections-b.js        07–13 sections
js/app.js               boot, router, header/drawer, login
supabase/schema.sql     tables + RLS + storage + seed
```

## 6. Security notes

- Har table par **RLS enabled** hai; policies role helper functions (`my_role`, `is_owner`, `is_staff`) se chalti hain.
- `audit_log` sirf owner padh sakta hai, koi update/delete nahi kar sakta.
- Salary aur attendance employee ko sirf apna dikhta hai.
- Storage bucket `media` public read hai, write sirf staff.
- Ghost Mode PIN default `1234` hai — Admin → Business details se badal lein.

## 7. Aage kya jod sakte hain

- Push notifications (Supabase Edge Function + Web Push)
- Live location tracking (browser Geolocation + `attendance` table me lat/lng)
- Razorpay / UPI payment link auto-generate
- PDF ID card export server-side

---
Built: 05/12/2026 · v1.0.2
