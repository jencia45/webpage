# PRD — 콘텐츠 홍보 홈페이지 (펭수 데모)

> 작성일: 2026-06-18 · 상태: 확정(구현 시작)

## 1. 개요

펭수 콘텐츠를 홍보하는 홈페이지와, 배포 없이 콘텐츠를 관리할 수 있는 어드민을 만든다.
Next.js 14(App Router) + Supabase 기반.

- **목적**: 연습/포트폴리오 (실서비스 운영 아님)
- **저작권 처리**: 펭수는 EBS 소유 캐릭터이므로 실제 자산을 재호스팅하지 않는다.
  - 이미지: 플레이스홀더 사용
  - 영상: 유튜브 임베드 링크만 (다운로드/재업로드 X)
  - 텍스트: "예시 데이터"임을 명시

## 2. 목표 / 비목표

### 목표
- 홈페이지에서 배너·팀소개·콘텐츠·공지를 노출
- 어드민에서 위 항목을 CRUD, **배포 없이 즉시 반영**
- 인증된 관리자만 어드민 접근

### 비목표 (이번 범위 아님)
- 댓글/좋아요 등 사용자 인터랙션
- 다국어, 결제, 검색엔진 고도화
- 다수 관리자 권한 세분화(역할별 화면 차등)

## 3. 사용자 & 권한

| 사용자 | 접근 범위 |
|--------|-----------|
| 방문자 | 홈페이지 공개 콘텐츠(`published`)만 조회 |
| 관리자 | `/admin` 전체 + 모든 콘텐츠 CRUD |

- 인증: **Supabase Auth (이메일/비밀번호) + 허용목록 이메일**만 통과
- 가드: **미들웨어(1차) + 서버 액션(2차)** 이중 검증
- DB: **RLS 적용** — 읽기는 public(published), 쓰기는 허용목록 관리자만

## 4. 페이지 구성

### 4.1 홈페이지 `/`
- 메인 배너 (문구 + 이미지/영상, 활성 배너만, `sort_order` 순)
- 사업팀 소개
- 콘텐츠 목록 (영상/글 탭, 추천 핀 우선)
- 공지사항 (노출 기간 내 `published`만)

### 4.2 콘텐츠 상세 `/contents/[id]`
- 영상(유튜브 임베드) 또는 글 본문

### 4.3 어드민 `/admin` (로그인 보호)
- 대시보드 (각 항목 요약/바로가기)
- 배너 관리 (`/admin/banners`)
- 팀 소개 수정 (`/admin/team`)
- 콘텐츠 업로드/수정/삭제 (`/admin/contents`)
- 공지 작성/수정 (`/admin/notices`)

## 5. 데이터 모델

```
banners
├ id, title, subtitle, cta_text, cta_link
├ image_path(Storage), video_url(유튜브)
└ is_active, sort_order, created_at

team_members            # 멤버 카드형 (결정 대기 → 5.1 참고)
├ id, name, role, description, image_path
└ sort_order, updated_at

contents
├ id, type('video'|'article'), title, summary, body
├ thumbnail_path, video_url, is_pinned
└ status('draft'|'published'), published_at, created_at

notices
├ id, title, body, status('draft'|'published')
└ starts_at, ends_at, created_at

admins                  # 허용목록 (결정 대기 → 5.1 참고)
└ email, created_at
```

### 5.1 확정 사항
- **허용목록 위치**: `admins` 테이블 (관리자 추가가 쉬움)
- **팀 소개 구성**: `team_members` 멤버 카드형
- **git init**: 시작 시 저장소 초기화

## 6. 반영 방식 (즉시 반영)

- 공개 페이지는 **ISR**로 캐시
- 어드민 저장(서버 액션) 성공 시 `revalidatePath()` 호출로 해당 경로 재검증
- → 평소엔 캐시로 빠르고, 수정 시에만 갱신

## 7. 저장소(Storage)

- Supabase Storage 버킷: `public-assets` (이미지)
- DB에는 경로(`*_path`)만 저장, 렌더 시 `next/image`로 표시
- `next.config`에 Supabase 도메인 등록 필요

## 8. 기술 스택

- Next.js 14 (App Router) / TypeScript
- Supabase (Postgres + Storage + Auth), `@supabase/ssr`
- Tailwind CSS
- Vercel 배포

## 9. 폴더 구조(안)

```
app/
  (public)/page.tsx              홈 (ISR)
  (public)/contents/[id]/page.tsx
  admin/
    layout.tsx                   인증 가드
    page.tsx                     대시보드
    banners/ team/ contents/ notices/
  api/revalidate/route.ts
lib/supabase/{client,server}.ts
components/
supabase/
  migrations/                    테이블 + RLS SQL
  seed.ts                        펭수 예시 데이터 시드
```

## 10. 마일스톤

1. 프로젝트 셋업 (Next + Tailwind + Supabase 클라이언트, git init)
2. DB 스키마 + RLS 마이그레이션 + 시드 데이터
3. 공개 홈페이지 (배너/팀/콘텐츠/공지) — ISR
4. 어드민 인증 가드 (미들웨어 + 액션)
5. 어드민 CRUD 4종 + revalidate 연동
6. Storage 업로드 연동, 마무리/배포

## 11. 미해결 / 확인 필요

- [x] 허용목록: `admins` 테이블
- [x] 팀 소개: 멤버 카드형
- [x] git init 진행
- [ ] 시드에 넣을 펭수 예시 콘텐츠 개수/내용 (구현 중 채움)
