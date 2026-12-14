-- =====================================================================
-- Ăn Gì Hợp Lý: database cho ảnh món ăn / gia vị và công thức chia sẻ
-- Chạy 1 lần trong Supabase: Dashboard → SQL Editor → New query → dán toàn bộ → Run.
-- Sau đó bật: Authentication → Sign In / Providers → "Allow anonymous sign-ins".
-- =====================================================================

-- ---------- Công thức người dùng chia sẻ (biến tấu) ----------
create table if not exists public.shared_recipes (
  id           uuid primary key default gen_random_uuid(),
  author_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  author_name  text not null check (char_length(author_name) between 1 and 60),
  base_dish_id text check (base_dish_id is null or char_length(base_dish_id) <= 80), -- id món gốc trong js/data.js
  title        text not null check (char_length(title) between 3 and 120),
  description  text not null default '' check (char_length(description) <= 2000),
  ingredients  jsonb not null default '[]'::jsonb check (jsonb_typeof(ingredients) = 'array' and jsonb_array_length(ingredients) between 1 and 40),
  steps        jsonb not null default '[]'::jsonb check (jsonb_typeof(steps) = 'array' and jsonb_array_length(steps) between 1 and 30),
  servings     int check (servings between 1 and 50),
  time_min     int check (time_min between 0 and 1440),
  kcal         int check (kcal between 0 and 5000),
  image_path   text,
  created_at   timestamptz not null default now()
);
create index if not exists shared_recipes_base_dish_idx on public.shared_recipes (base_dish_id);
create index if not exists shared_recipes_created_idx on public.shared_recipes (created_at desc);

-- ---------- Lượt thích ----------
create table if not exists public.recipe_likes (
  recipe_id  uuid not null references public.shared_recipes (id) on delete cascade,
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (recipe_id, user_id)
);

-- ---------- Ảnh món ăn và ảnh nguyên liệu / gia vị ----------
-- kind = 'dish'       => ref_key là id món (VD: 'pho-bo-tai-chin')
-- kind = 'ingredient' => ref_key là tên nguyên liệu viết thường không dấu (VD: 'hat tieu', 'nuoc mam')
create table if not exists public.food_images (
  id          uuid primary key default gen_random_uuid(),
  kind        text not null check (kind in ('dish', 'ingredient')),
  ref_key     text not null check (char_length(ref_key) between 1 and 80),
  image_path  text not null,
  author_id   uuid not null default auth.uid() references auth.users (id) on delete cascade,
  author_name text not null default 'Ẩn danh' check (char_length(author_name) <= 60),
  created_at  timestamptz not null default now()
);
create index if not exists food_images_ref_idx on public.food_images (kind, ref_key);

-- ---------- Row Level Security: ai cũng xem được, chỉ chủ mới sửa/xoá ----------
alter table public.shared_recipes enable row level security;
alter table public.recipe_likes   enable row level security;
alter table public.food_images    enable row level security;

drop policy if exists "recipes readable" on public.shared_recipes;
create policy "recipes readable" on public.shared_recipes for select using (true);
drop policy if exists "recipes insert own" on public.shared_recipes;
create policy "recipes insert own" on public.shared_recipes for insert to authenticated with check (author_id = auth.uid());
drop policy if exists "recipes update own" on public.shared_recipes;
create policy "recipes update own" on public.shared_recipes for update to authenticated using (author_id = auth.uid()) with check (author_id = auth.uid());
drop policy if exists "recipes delete own" on public.shared_recipes;
create policy "recipes delete own" on public.shared_recipes for delete to authenticated using (author_id = auth.uid());

drop policy if exists "likes readable" on public.recipe_likes;
create policy "likes readable" on public.recipe_likes for select using (true);
drop policy if exists "likes insert own" on public.recipe_likes;
create policy "likes insert own" on public.recipe_likes for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "likes delete own" on public.recipe_likes;
create policy "likes delete own" on public.recipe_likes for delete to authenticated using (user_id = auth.uid());

drop policy if exists "images readable" on public.food_images;
create policy "images readable" on public.food_images for select using (true);
drop policy if exists "images insert own" on public.food_images;
create policy "images insert own" on public.food_images for insert to authenticated with check (author_id = auth.uid());
drop policy if exists "images delete own" on public.food_images;
create policy "images delete own" on public.food_images for delete to authenticated using (author_id = auth.uid());

-- ---------- Storage: bucket ảnh công khai, tối đa 3 MB/ảnh ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('food-images', 'food-images', true, 3145728, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set public = excluded.public,
  file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- Mỗi người chỉ được ghi/xoá trong thư mục mang id của mình: <user_id>/...
drop policy if exists "food images public read" on storage.objects;
create policy "food images public read" on storage.objects for select using (bucket_id = 'food-images');
drop policy if exists "food images upload own folder" on storage.objects;
create policy "food images upload own folder" on storage.objects for insert to authenticated
  with check (bucket_id = 'food-images' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "food images delete own folder" on storage.objects;
create policy "food images delete own folder" on storage.objects for delete to authenticated
  using (bucket_id = 'food-images' and (storage.foldername(name))[1] = auth.uid()::text);
