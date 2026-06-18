import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// 쿠키를 읽지 않는 익명(anon) 클라이언트.
// 공개 페이지(ISR)에서 사용 — cookies()를 건드리지 않아 정적/ISR 캐시가 가능하다.
// RLS는 anon 역할로 적용되어 공개 데이터(published/active)만 조회된다.
export function createPublicClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}
