-- ============================================================
--  MR DM P.O.P CENTER — Supabase schema + Row Level Security
--  Supabase Dashboard → SQL Editor → ye pura file paste → Run
--  (Ek hi baar chalayein. Dobara chalane par "already exists" aayega.)
-- ============================================================

-- ---------- 1. PROFILES + ROLE ----------
create table if not exists public.profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  email         text,
  full_name     text,
  role          text not null default 'guest'
                check (role in ('owner','manager','employee','guest')),
  phone         text,
  employee_code text,
  created_at    timestamptz not null default now()
);

-- naya auth user banne par profile apne aap ban jaye
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name, role)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', new.email), 'guest')
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- 2. ROLE HELPERS (RLS inhi par chalti hai) ----------
create or replace function public.my_role()
returns text language sql stable security definer set search_path = public as $$
  select coalesce((select role from public.profiles where id = auth.uid()), 'guest');
$$;

create or replace function public.is_owner()
returns boolean language sql stable security definer set search_path = public as $$
  select public.my_role() = 'owner';
$$;

create or replace function public.is_staff()   -- owner + manager
returns boolean language sql stable security definer set search_path = public as $$
  select public.my_role() in ('owner','manager');
$$;

-- ---------- 3. TABLES ----------
create table if not exists public.app_settings (
  id             int primary key default 1 check (id = 1),
  company_name   text default 'MR DM P.O.P CENTER',
  id_card_company text default 'P.O.P VENTURE',
  tagline        text,
  logo_url       text,
  hero_images    text[] default '{}',
  phone1 text, phone2 text, phone3 text,
  whatsapp1 text, whatsapp2 text,
  email1 text, email2 text,
  instagram1 text, instagram2 text,
  address text, hours text, service_areas text, organizer text,
  upi_id text, upi_qr_url text,
  account_holder text, bank_name text, account_number text, ifsc text,
  payment_note text,
  ghost_mode boolean not null default false,
  ghost_pin  text default '1234',
  about_a text, about_b text, about_c text, about_d text, about_e text, about_f text,
  updated_at timestamptz not null default now()
);

create table if not exists public.services (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  description text,
  icon        text default 'services',
  sort_order  int default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now()
);

create table if not exists public.portfolio (
  id            uuid primary key default gen_random_uuid(),
  title         text not null,
  category      text,
  location      text,
  status        text default 'Completed' check (status in ('Completed','Ongoing')),
  before_photos text[] default '{}',
  after_photos  text[] default '{}',
  created_at    timestamptz not null default now()
);

create table if not exists public.gallery (
  id          uuid primary key default gen_random_uuid(),
  design_code text,
  title       text,
  category    text,
  image_url   text,
  folder      text default 'Designs',
  created_at  timestamptz not null default now()
);

create table if not exists public.sites (
  id       uuid primary key default gen_random_uuid(),
  name     text not null,
  location text,
  active   boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.employees (
  id               uuid primary key default gen_random_uuid(),
  profile_id       uuid references public.profiles(id) on delete set null,
  code             text not null,                -- MRDM- prefix fixed, ye number
  name             text not null,
  photo_url        text,
  gov_id           text,
  gov_verified     boolean default false,
  blood_group      text,
  role_title       text,
  area             text,
  contact          text,
  qr_url           text,
  signature        text default 'MDM BOSS',
  stamp_url        text,
  salary_monthly   numeric default 0,
  salary_paid_upto text,
  site_id          uuid references public.sites(id) on delete set null,
  active           boolean not null default true,
  created_at       timestamptz not null default now()
);

create table if not exists public.attendance (
  id          uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete cascade,
  date        date not null default current_date,
  status      text not null check (status in ('Present','Half-Day','Absent')),
  in_time     text,
  site_id     uuid references public.sites(id) on delete set null,
  marked_by   uuid default auth.uid(),
  created_at  timestamptz not null default now(),
  unique (employee_id, date)
);

create table if not exists public.salary_payments (
  id          uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete cascade,
  month       text not null,
  amount      numeric not null default 0,
  paid_on     date default current_date,
  note        text,
  created_at  timestamptz not null default now()
);

create table if not exists public.inquiries (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  mobile     text not null,
  service    text,
  city       text,
  message    text,
  status     text default 'New',
  created_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id          uuid primary key default gen_random_uuid(),
  title       text not null,
  body        text,
  kind        text default 'alert',
  target_role text default 'owner',
  created_at  timestamptz not null default now()
);

create table if not exists public.audit_log (
  id         uuid primary key default gen_random_uuid(),
  actor_id   uuid default auth.uid(),
  actor_name text,
  action     text not null,
  entity     text,
  detail     text,
  created_at timestamptz not null default now()
);

-- ---------- 4. RLS ON ----------
alter table public.profiles        enable row level security;
alter table public.app_settings    enable row level security;
alter table public.services        enable row level security;
alter table public.portfolio       enable row level security;
alter table public.gallery         enable row level security;
alter table public.sites           enable row level security;
alter table public.employees       enable row level security;
alter table public.attendance      enable row level security;
alter table public.salary_payments enable row level security;
alter table public.inquiries       enable row level security;
alter table public.notifications   enable row level security;
alter table public.audit_log       enable row level security;

-- ---------- 5. POLICIES ----------
-- profiles
drop policy if exists p_profiles_self_read on public.profiles;
create policy p_profiles_self_read on public.profiles
  for select using (id = auth.uid() or public.is_staff());

drop policy if exists p_profiles_self_update on public.profiles;
create policy p_profiles_self_update on public.profiles
  for update using (id = auth.uid() or public.is_owner())
  with check (id = auth.uid() or public.is_owner());

drop policy if exists p_profiles_owner_insert on public.profiles;
create policy p_profiles_owner_insert on public.profiles
  for insert with check (public.is_owner());

-- app_settings: sab padh sakte hain, sirf owner likh sakta hai
drop policy if exists p_settings_read on public.app_settings;
create policy p_settings_read on public.app_settings for select using (true);
drop policy if exists p_settings_write on public.app_settings;
create policy p_settings_write on public.app_settings
  for all using (public.is_owner()) with check (public.is_owner());

-- services
drop policy if exists p_services_read on public.services;
create policy p_services_read on public.services for select using (true);
drop policy if exists p_services_write on public.services;
create policy p_services_write on public.services
  for all using (public.is_owner()) with check (public.is_owner());

-- portfolio: public read, manager+owner write, delete owner only
drop policy if exists p_portfolio_read on public.portfolio;
create policy p_portfolio_read on public.portfolio for select using (true);
drop policy if exists p_portfolio_insert on public.portfolio;
create policy p_portfolio_insert on public.portfolio for insert with check (public.is_staff());
drop policy if exists p_portfolio_update on public.portfolio;
create policy p_portfolio_update on public.portfolio for update using (public.is_staff());
drop policy if exists p_portfolio_delete on public.portfolio;
create policy p_portfolio_delete on public.portfolio for delete using (public.is_owner());

-- gallery: public read, manager+owner full
drop policy if exists p_gallery_read on public.gallery;
create policy p_gallery_read on public.gallery for select using (true);
drop policy if exists p_gallery_write on public.gallery;
create policy p_gallery_write on public.gallery
  for all using (public.is_staff()) with check (public.is_staff());

-- sites
drop policy if exists p_sites_read on public.sites;
create policy p_sites_read on public.sites for select using (true);
drop policy if exists p_sites_write on public.sites;
create policy p_sites_write on public.sites
  for all using (public.is_staff()) with check (public.is_staff());

-- employees: staff all rows, employee apna row, guest kuch nahi (naam workers section se aata hai)
drop policy if exists p_emp_read on public.employees;
create policy p_emp_read on public.employees
  for select using (public.is_staff() or profile_id = auth.uid());
drop policy if exists p_emp_insert on public.employees;
create policy p_emp_insert on public.employees for insert with check (public.is_staff());
drop policy if exists p_emp_update on public.employees;
create policy p_emp_update on public.employees for update using (public.is_staff());
drop policy if exists p_emp_delete on public.employees;
create policy p_emp_delete on public.employees for delete using (public.is_owner());

-- attendance
drop policy if exists p_att_read on public.attendance;
create policy p_att_read on public.attendance
  for select using (public.is_staff() or employee_id in
    (select id from public.employees where profile_id = auth.uid()));
drop policy if exists p_att_write on public.attendance;
create policy p_att_write on public.attendance
  for all using (public.is_staff()) with check (public.is_staff());

-- salary: sirf staff dekh sakta hai, likhna owner
drop policy if exists p_sal_read on public.salary_payments;
create policy p_sal_read on public.salary_payments for select using (public.is_staff());
drop policy if exists p_sal_write on public.salary_payments;
create policy p_sal_write on public.salary_payments
  for all using (public.is_owner()) with check (public.is_owner());

-- inquiries: koi bhi bhej sakta hai, padhna staff
drop policy if exists p_inq_insert on public.inquiries;
create policy p_inq_insert on public.inquiries for insert with check (true);
drop policy if exists p_inq_read on public.inquiries;
create policy p_inq_read on public.inquiries for select using (public.is_staff());
drop policy if exists p_inq_update on public.inquiries;
create policy p_inq_update on public.inquiries for update using (public.is_staff());
drop policy if exists p_inq_delete on public.inquiries;
create policy p_inq_delete on public.inquiries for delete using (public.is_owner());

-- notifications
drop policy if exists p_notif_read on public.notifications;
create policy p_notif_read on public.notifications for select using (true);
drop policy if exists p_notif_write on public.notifications;
create policy p_notif_write on public.notifications
  for all using (public.is_staff()) with check (public.is_staff());

-- audit log: sirf owner padhe, staff likhe, koi edit/delete nahi
drop policy if exists p_log_read on public.audit_log;
create policy p_log_read on public.audit_log for select using (public.is_owner());
drop policy if exists p_log_insert on public.audit_log;
create policy p_log_insert on public.audit_log
  for insert with check (auth.uid() is not null and public.is_staff());

-- ---------- 6. GRANTS ----------
grant usage on schema public to anon, authenticated;
grant select on public.app_settings, public.services, public.portfolio, public.gallery,
  public.sites, public.notifications to anon, authenticated;
grant insert on public.inquiries to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;

-- ---------- 7. STORAGE (media bucket) ----------
insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

drop policy if exists p_media_read on storage.objects;
create policy p_media_read on storage.objects
  for select using (bucket_id = 'media');

drop policy if exists p_media_write on storage.objects;
create policy p_media_write on storage.objects
  for insert to authenticated with check (bucket_id = 'media' and public.is_staff());

drop policy if exists p_media_update on storage.objects;
create policy p_media_update on storage.objects
  for update to authenticated using (bucket_id = 'media' and public.is_staff());

drop policy if exists p_media_delete on storage.objects;
create policy p_media_delete on storage.objects
  for delete to authenticated using (bucket_id = 'media' and public.is_staff());

-- ---------- 8. SEED (sirf pehli baar) ----------
insert into public.app_settings (id, tagline, phone1, whatsapp1, email1,
  instagram1, address, hours, service_areas, organizer, upi_id,
  account_holder, bank_name, account_number, ifsc, payment_note,
  about_a, about_b, about_c, about_d, about_e, about_f)
values (1,
  'Luxury P.O.P work, false ceiling aur complete interior finishing — clean detail, on-time handover.',
  '6283055044', '916283055044', 'popcenter@gmail.com',
  'https://instagram.com/popcenter',
  'Office / Workshop — Main Road, Raipur, Chhattisgarh',
  'Mon – Sun: 9:00 AM – 8:00 PM',
  'Raipur, Bilaspur, Narayanpur aur aas-paas ke gaon',
  'MDM BOSS', 'yourname@upi',
  'MR DM P.O.P CENTER', 'State Bank of India — Main Branch',
  '0000 1111 2222 3333', 'SBIN0001234',
  'Please share a payment screenshot on WhatsApp after transfer for instant receipt confirmation.',
  'P.O.P VENTURE delivers clean, durable, and well-finished Plaster of Paris (P.O.P) and interior work for homes, offices, and commercial spaces.',
  'We specialize in False Ceiling, Wall Molding, Minus Plus Work, Jali Plaster, Cornice & Detailing, and Complete Interior Finishing.',
  E'1. Measurement & Scope: Site check and work planning.\n2. Execution: Skilled team work and clean finishing.\n3. Handover: Final review and tidy completion.',
  'Clean finishing, sharp details, coordinated team work, clear communication, and dependable execution across projects.',
  'Information shared for inquiries, site visits, or project coordination is used only for business communication and service delivery. We do not sell personal client data to third parties.',
  E'Scope & Additional Work: work scope badhne par payment bhi badhega.\nBooking & Milestones: advance aur stage-wise payment mutually agreed terms ke hisaab se.\nSite Readiness: execution ke dauran proper site access expected hai.'
)
on conflict (id) do nothing;

insert into public.services (name, description, sort_order) values
  ('Home Interior', 'Complete home interior planning, execution aur finishing.', 1),
  ('Lighting & Renovation', 'Profile light, cove light, re-wiring aur renovation work.', 2),
  ('Full P.O.P Minus Plus Design', 'Minus plus layered ceiling design with sharp edges.', 3),
  ('Full P.O.P False Ceiling Design', 'Plain, designer aur multi-layer false ceiling.', 4),
  ('Painting & Texture', 'Putty, primer, premium paint aur texture finish.', 5),
  ('Commercial Interior', 'Shop, showroom, office aur clinic interior work.', 6),
  ('Wall Punai & Moulding', 'Wall punai, moulding patti aur panel detailing.', 7),
  ('Interior Decor', 'Decor styling, wall art aur finishing accessories.', 8),
  ('Wall Screedding', 'Wall screeding se perfect smooth surface.', 9),
  ('Wall Frame Works E.T.C', 'Wall frame, niche aur display frame work.', 10),
  ('T.V Stand', 'Designer TV unit, back panel aur storage.', 11),
  ('Window Art', 'Window frame design, jali aur art detailing.', 12)
on conflict do nothing;

insert into public.sites (name, location) values
  ('Sharma Ji Residence', 'Raipur'),
  ('Main Market Showroom', 'Bilaspur')
on conflict do nothing;

-- ---------- 9. OWNER BANANE KA STEP ----------
-- 1) Supabase → Authentication → Users → "Add user" se apna owner email/password banayein
-- 2) Us user ka UUID copy karke ye chalayein:
--    update public.profiles set role = 'owner', full_name = 'MDM BOSS' where email = 'aapka@email.com';
-- 3) Manager/employee ke liye wahi user banakar role 'manager' / 'employee' set karein.
