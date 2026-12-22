-- =====================================================================
-- Pocket Story - CUSTOMER REVIEWS (stars, comments, proof photos)
-- Run ONCE in Supabase > SQL Editor (safe on top of setup.sql).
-- New reviews start as "pending" and only appear on the homepage after
-- the admin approves them (Admin > tab "Ulasan").
-- =====================================================================
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 2 and 60),
  rating smallint not null check (rating between 1 and 5),
  comment text not null check (char_length(comment) between 5 and 1000),
  images text[] not null default '{}' check (cardinality(images) <= 3),
  reg_code text check (reg_code is null or char_length(reg_code) <= 24),
  status text not null default 'pending' check (status in ('pending','approved','hidden'))
);
create index if not exists reviews_status_idx on public.reviews (status, created_at desc);

alter table public.reviews enable row level security;
revoke all on public.reviews from anon, authenticated;
grant insert (name, rating, comment, images, reg_code) on public.reviews to anon;   -- visitors can NOT set the status
grant select, update, delete on public.reviews to authenticated;

drop policy if exists "public can review" on public.reviews;
create policy "public can review" on public.reviews for insert to anon with check (true);
drop policy if exists "admin read reviews" on public.reviews;
create policy "admin read reviews" on public.reviews for select to authenticated using (public.is_admin());
drop policy if exists "admin update reviews" on public.reviews;
create policy "admin update reviews" on public.reviews for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "admin delete reviews" on public.reviews;
create policy "admin delete reviews" on public.reviews for delete to authenticated using (public.is_admin());

-- validation + anti-spam on every new review
create or replace function public.reviews_validate() returns trigger
language plpgsql security definer set search_path = public as $$
declare p text;
begin
  foreach p in array new.images loop
    if p !~ '^reviews/[0-9]{4}/[0-9]{2}/[a-f0-9-]{36}\.(jpg|png|webp)$' then
      raise exception 'Format foto tidak valid';
    end if;
  end loop;
  if (select count(*) from public.reviews where created_at > now() - interval '10 minutes') >= 20 then
    raise exception 'Terlalu banyak ulasan masuk, coba lagi nanti';
  end if;
  new.status := 'pending';
  return new;
end $$;
drop trigger if exists trg_reviews_validate on public.reviews;
create trigger trg_reviews_validate before insert on public.reviews
  for each row execute function public.reviews_validate();
revoke all on function public.reviews_validate() from public, anon, authenticated;

-- what visitors can see: approved reviews only, without private fields
create or replace view public.reviews_public as
  select id, created_at, name, rating, comment, images from public.reviews where status = 'approved';
grant select on public.reviews_public to anon, authenticated;

-- numbers shown on the homepage (customers = number of registrations)
create or replace function public.review_stats() returns jsonb
language sql security definer set search_path = public stable as $$
  select jsonb_build_object(
    'customers', (select count(*) from public.registrations),
    'reviews', count(*),
    'avg', coalesce(round(avg(rating)::numeric, 2), 0),
    'c1', count(*) filter (where rating = 1), 'c2', count(*) filter (where rating = 2),
    'c3', count(*) filter (where rating = 3), 'c4', count(*) filter (where rating = 4),
    'c5', count(*) filter (where rating = 5))
  from public.reviews where status = 'approved'
$$;
revoke all on function public.review_stats() from public;
grant execute on function public.review_stats() to anon, authenticated;

-- (already ran an older version? just re-run this file, or run only:
--  update storage.buckets set file_size_limit = 10485760 where id = 'review-images';)
-- storage bucket for the proof photos (public read, max 10 MB per photo, images only)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('review-images', 'review-images', true, 10485760, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 10485760,
  allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "anon upload review images" on storage.objects;
create policy "anon upload review images" on storage.objects for insert to anon
  with check (bucket_id = 'review-images' and name ~ '^reviews/[0-9]{4}/[0-9]{2}/[a-f0-9-]{36}\.(jpg|png|webp)$');
drop policy if exists "admin delete review images" on storage.objects;
create policy "admin delete review images" on storage.objects for delete to authenticated
  using (bucket_id = 'review-images' and public.is_admin());
