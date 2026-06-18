import { requireAdmin } from "@/lib/auth";
import AdminNav from "@/components/AdminNav";

// 어드민 패널 가드 (2차 검증) — 미인증/비허용이면 requireAdmin이 로그인으로 리다이렉트
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireAdmin();

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminNav email={user.email ?? ""} />
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
