import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

// 현재 세션 + 허용목록 여부를 반환
export async function getAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) return { supabase, user: null, isAdmin: false };

  const { data: admin } = await supabase
    .from("admins")
    .select("email")
    .eq("email", user.email)
    .maybeSingle();

  return { supabase, user, isAdmin: !!admin };
}

// 서버 액션/페이지에서 2차 가드. 미인증/비허용이면 로그인으로 보낸다.
// 통과 시 인증된 supabase 클라이언트를 반환.
export async function requireAdmin() {
  const { supabase, user, isAdmin } = await getAdmin();
  if (!user || !isAdmin) redirect("/admin/login");
  return { supabase, user };
}
