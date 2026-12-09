-- =====================================================================
-- Pocket Story registration - run ONCE in Supabase > SQL Editor
-- =====================================================================
create extension if not exists pgcrypto;

create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  full_name text not null check (char_length(full_name) between 2 and 120),
  whatsapp text not null check (char_length(whatsapp) between 8 and 20),
  instagram text not null check (char_length(instagram) between 1 and 40),
  email text not null check (char_length(email) between 5 and 160 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  domicile text not null check (char_length(domicile) between 2 and 120),
  rental_destination text not null check (rental_destination in ('domestic','international')),
  -- answers to later questions (domestic / international sections) land here,
  -- so adding questions needs NO database change
  answers jsonb not null default '{}'::jsonb check (pg_column_size(answers) < 20000)
);
create index if not exists registrations_created_idx on public.registrations (created_at desc);

-- who is an admin
create table if not exists public.admins (email text primary key);
alter table public.admins enable row level security;      -- no policies = nobody can read it directly

create or replace function public.is_admin() returns boolean
language sql security definer set search_path = public stable as $$
  select exists (select 1 from public.admins where lower(email) = lower(coalesce(auth.jwt() ->> 'email','')))
$$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- security: public visitors may ONLY insert; only admins may read / delete
alter table public.registrations enable row level security;
revoke all on public.registrations from anon, authenticated;
grant insert on public.registrations to anon;
grant select, delete, update on public.registrations to authenticated;

drop policy if exists "public can register" on public.registrations;
create policy "public can register" on public.registrations for insert to anon with check (true);
drop policy if exists "admin read" on public.registrations;
create policy "admin read" on public.registrations for select to authenticated using (public.is_admin());
drop policy if exists "admin delete" on public.registrations;
create policy "admin delete" on public.registrations for delete to authenticated using (public.is_admin());
drop policy if exists "admin update" on public.registrations;
create policy "admin update" on public.registrations for update to authenticated using (public.is_admin()) with check (public.is_admin());

-- >>> put YOUR admin email here (must match the user you create in Authentication > Users)
insert into public.admins (email) values ('YOUR_ADMIN_EMAIL@example.com') on conflict do nothing;


-- =====================================================================
-- Pocket Story - AVAILABILITY CALENDAR (run ONCE in Supabase > SQL Editor)
-- Safe to run on top of setup.sql. Dates listed here = NOT available.
-- =====================================================================
create table if not exists public.blocked_dates (
  day date primary key,
  note text check (note is null or char_length(note) <= 120),
  created_at timestamptz not null default now()
);
alter table public.blocked_dates enable row level security;
revoke all on public.blocked_dates from anon, authenticated;
grant select (day) on public.blocked_dates to anon;                       -- visitors can see ONLY the date (never the note)
grant select, insert, update, delete on public.blocked_dates to authenticated;

drop policy if exists "public read days" on public.blocked_dates;
create policy "public read days" on public.blocked_dates for select to anon using (true);
drop policy if exists "admin read days" on public.blocked_dates;
create policy "admin read days" on public.blocked_dates for select to authenticated using (public.is_admin());
drop policy if exists "admin insert days" on public.blocked_dates;
create policy "admin insert days" on public.blocked_dates for insert to authenticated with check (public.is_admin());
drop policy if exists "admin update days" on public.blocked_dates;
create policy "admin update days" on public.blocked_dates for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin delete days" on public.blocked_dates;
create policy "admin delete days" on public.blocked_dates for delete to authenticated using (public.is_admin());

-- Final safety net: even if someone bypasses the website, a registration that
-- covers an unavailable date is rejected by the database itself.
create or replace function public.check_dates_available() returns trigger
language plpgsql security definer set search_path = public as $$
declare s date; e date;
begin
  begin
    s := nullif(new.answers ->> 'rental_start_date','')::date;
    e := nullif(new.answers ->> 'rental_end_date','')::date;
  exception when others then
    raise exception 'Format tanggal tidak valid';
  end;
  if s is not null and e is not null then
    if e < s then raise exception 'Tanggal selesai tidak boleh sebelum tanggal mulai'; end if;
    if exists (select 1 from public.blocked_dates b where b.day between s and e) then
      raise exception 'Tanggal yang dipilih tidak tersedia';
    end if;
  end if;
  return new;
end $$;
drop trigger if exists trg_check_dates on public.registrations;
create trigger trg_check_dates before insert on public.registrations
  for each row execute function public.check_dates_available();
