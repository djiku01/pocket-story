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
