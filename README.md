# 펭수 콘텐츠 홍보 홈페이지

Next.js 14 (App Router) + Supabase (DB · Storage · Auth) + Tailwind CSS 기반의
콘텐츠 홍보 홈페이지와, **배포 없이** 콘텐츠를 관리하는 어드민(`/admin`)입니다.

> 포트폴리오/연습용 프로젝트입니다. 펭수는 EBS 소유 캐릭터로, 실제 자산은
> 재호스팅하지 않고 이미지는 플레이스홀더, 영상은 유튜브 임베드만 사용합니다.
> 자세한 요구사항은 [`PRD.md`](./PRD.md) 참고.

## 스크린샷

| 공개 홈 (`/`) | 어드민 로그인 (`/admin/login`) |
|:---:|:---:|
| [![홈](./docs/screenshots/home.png)](./docs/screenshots/home.png) | [![어드민 로그인](./docs/screenshots/admin-login.png)](./docs/screenshots/admin-login.png) |
| 배너 · 사업팀 소개 · 콘텐츠 · 공지 | Supabase Auth + 허용목록 관리자 |

## 주요 기능

- **공개 홈(`/`)** — 메인 배너 · 사업팀 소개 · 콘텐츠 목록(영상/글 탭) · 공지 (ISR 캐시)
- **콘텐츠 상세(`/contents/[id]`)** — 유튜브 임베드 또는 글 본문
- **어드민(`/admin`)** — 배너 / 팀 / 콘텐츠 / 공지 CRUD, 이미지 업로드(Storage)
- **인증** — Supabase Auth + `admins` 허용목록, 미들웨어(1차) + 서버 액션(2차) 이중 가드
- **즉시 반영** — 어드민 저장 시 `revalidatePath()`로 해당 경로만 재검증

## 셋업

### 1. 환경 변수

`.env.local.example`를 복사해 `.env.local`을 만들고 Supabase 프로젝트 값으로 채웁니다.

```bash
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR-ANON-KEY
REVALIDATE_SECRET=아무-랜덤-문자열
```

### 2. DB 스키마 · RLS · 시드

Supabase 프로젝트의 **SQL Editor**에서 순서대로 실행합니다.

1. `supabase/migrations/0001_init.sql` — 테이블 + `is_admin()` + RLS + Storage 버킷/정책
2. `supabase/seed.sql` — 펭수 예시 데이터 + 관리자 허용목록

> 시드의 `admins`에는 `jencia45@gmail.com`이 들어 있습니다. 본인 이메일로 바꾸거나 추가하세요.

### 3. 관리자 계정 생성

Supabase 대시보드 **Authentication → Users → Add user**에서 위 허용목록과 **같은 이메일**로
계정을 만듭니다(이메일/비밀번호). 이 계정으로 `/admin/login`에서 로그인합니다.

### 4. 실행

```bash
npm install
npm run dev
```

[http://localhost:3000](http://localhost:3000) — 공개 홈 / [http://localhost:3000/admin](http://localhost:3000/admin) — 어드민

## 폴더 구조

```
app/
  page.tsx                     홈 (ISR)
  contents/[id]/page.tsx       콘텐츠 상세 (ISR)
  admin/
    login/page.tsx             로그인 (가드 밖)
    actions.ts                 로그인/로그아웃 서버 액션
    (panel)/                   가드된 어드민 영역
      layout.tsx               requireAdmin 2차 가드 + 네비
      page.tsx                 대시보드
      banners|team|contents|notices/   각 CRUD (page · [id] · actions)
lib/
  supabase/{client,server,middleware,public}.ts
  auth.ts  storage.ts  media.ts  form.ts  types.ts
components/                    공개/어드민 공용 UI
supabase/
  migrations/0001_init.sql     스키마 + RLS + Storage
  seed.sql                     펭수 예시 데이터
middleware.ts                  세션 갱신 + /admin 1차 가드
```

## 배포 (Vercel)

1. Vercel에 GitHub 저장소를 연결
2. 환경 변수(`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `REVALIDATE_SECRET`) 등록
3. 배포 후에도 어드민 수정은 `revalidatePath`로 즉시 반영됩니다.
