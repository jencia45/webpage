-- 0001_init.sql
-- 콘텐츠 홍보 홈페이지 (펭수 데모) — 테이블 + RLS + Storage
-- PRD 5. 데이터 모델 / 3. 권한 참고

-- ────────────────────────────────────────────────────────────
-- 1. 테이블
-- ────────────────────────────────────────────────────────────

-- 허용목록(관리자 이메일)
create table if not exists public.admins (
  email      text primary key,
  created_at timestamptz not null default now()
);

-- 배너
create table if not exists public.banners (
  id         uuid primary key default gen_random_uuid(),
  title      text not null,
  subtitle   text,
  cta_text   text,
  cta_link   text,
  image_path text,           -- Storage 경로 (public-assets 버킷)
  video_url  text,           -- 유튜브 임베드 URL
  is_active  boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- 팀 멤버
create table if not exists public.team_members (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  role        text,
  description text,
  image_path  text,
  sort_order  int not null default 0,
  updated_at  timestamptz not null default now()
);

-- 콘텐츠 (영상/글)
create table if not exists public.contents (
  id             uuid primary key default gen_random_uuid(),
  type           text not null check (type in ('video', 'article')),
  title          text not null,
  summary        text,
  body           text,
  thumbnail_path text,
  video_url      text,
  is_pinned      boolean not null default false,
  status         text not null default 'draft' check (status in ('draft', 'published')),
  published_at   timestamptz,
  created_at     timestamptz not null default now()
);

-- 공지
create table if not exists public.notices (
  id         uuid primary key default gen_random_uuid(),
  title      text not null,
  body       text,
  status     text not null default 'draft' check (status in ('draft', 'published')),
  starts_at  timestamptz,
  ends_at    timestamptz,
  created_at timestamptz not null default now()
);

-- 정렬/필터 인덱스
create index if not exists banners_active_sort_idx  on public.banners (is_active, sort_order);
create index if not exists team_sort_idx            on public.team_members (sort_order);
create index if not exists contents_status_idx      on public.contents (status, is_pinned, published_at desc);
create index if not exists notices_status_idx       on public.notices (status, starts_at, ends_at);

-- ────────────────────────────────────────────────────────────
-- 2. 관리자 판별 함수 (security definer — admins RLS 우회하여 검사)
-- ────────────────────────────────────────────────────────────
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admins
    where email = (auth.jwt() ->> 'email')
  );
$$;

-- ────────────────────────────────────────────────────────────
-- 3. RLS
-- 읽기: 방문자(anon)는 공개분만 / 관리자는 전부
-- 쓰기: 관리자만
-- ────────────────────────────────────────────────────────────
alter table public.admins       enable row level security;
alter table public.banners      enable row level security;
alter table public.team_members enable row level security;
alter table public.contents     enable row level security;
alter table public.notices      enable row level security;

-- admins: 관리자 본인만 조회/관리
create policy "admins_select" on public.admins
  for select using (public.is_admin());
create policy "admins_write" on public.admins
  for all using (public.is_admin()) with check (public.is_admin());

-- banners: 활성 배너는 공개, 그 외/쓰기는 관리자
create policy "banners_read" on public.banners
  for select using (is_active or public.is_admin());
create policy "banners_write" on public.banners
  for all using (public.is_admin()) with check (public.is_admin());

-- team_members: 전부 공개 읽기, 쓰기는 관리자
create policy "team_read" on public.team_members
  for select using (true);
create policy "team_write" on public.team_members
  for all using (public.is_admin()) with check (public.is_admin());

-- contents: published만 공개, 그 외/쓰기는 관리자
create policy "contents_read" on public.contents
  for select using (status = 'published' or public.is_admin());
create policy "contents_write" on public.contents
  for all using (public.is_admin()) with check (public.is_admin());

-- notices: published + 노출기간 내만 공개, 그 외/쓰기는 관리자
create policy "notices_read" on public.notices
  for select using (
    public.is_admin()
    or (
      status = 'published'
      and (starts_at is null or starts_at <= now())
      and (ends_at   is null or ends_at   >= now())
    )
  );
create policy "notices_write" on public.notices
  for all using (public.is_admin()) with check (public.is_admin());

-- ────────────────────────────────────────────────────────────
-- 4. Storage — public-assets 버킷 (이미지)
-- ────────────────────────────────────────────────────────────
insert into storage.buckets (id, name, public)
values ('public-assets', 'public-assets', true)
on conflict (id) do nothing;

-- 공개 읽기
create policy "public_assets_read" on storage.objects
  for select using (bucket_id = 'public-assets');

-- 업로드/수정/삭제는 관리자만
create policy "public_assets_insert" on storage.objects
  for insert with check (bucket_id = 'public-assets' and public.is_admin());
create policy "public_assets_update" on storage.objects
  for update using (bucket_id = 'public-assets' and public.is_admin());
create policy "public_assets_delete" on storage.objects
  for delete using (bucket_id = 'public-assets' and public.is_admin());
