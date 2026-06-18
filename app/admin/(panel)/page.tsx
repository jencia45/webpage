import Link from "next/link";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

const CARDS = [
  { href: "/admin/banners", label: "배너", table: "banners", emoji: "🖼️" },
  { href: "/admin/team", label: "팀 소개", table: "team_members", emoji: "👥" },
  { href: "/admin/contents", label: "콘텐츠", table: "contents", emoji: "🎬" },
  { href: "/admin/notices", label: "공지", table: "notices", emoji: "📢" },
] as const;

export default async function DashboardPage() {
  const { supabase } = await requireAdmin();

  const counts = await Promise.all(
    CARDS.map((c) => supabase.from(c.table).select("*", { count: "exact", head: true }))
  );

  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold">대시보드</h1>
      <p className="mb-6 text-sm text-gray-500">
        항목을 수정하면 <strong>배포 없이</strong> 홈페이지에 바로 반영됩니다.
      </p>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {CARDS.map((c, i) => (
          <Link
            key={c.href}
            href={c.href}
            className="rounded-2xl border border-black/5 bg-white p-5 shadow-sm transition hover:shadow-md"
          >
            <div className="text-2xl">{c.emoji}</div>
            <div className="mt-3 text-sm text-gray-500">{c.label}</div>
            <div className="text-2xl font-bold">{counts[i].count ?? 0}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
