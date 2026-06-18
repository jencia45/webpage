import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import type { Notice } from "@/lib/types";
import { DeleteButton } from "@/components/admin/FormControls";
import { deleteNotice } from "./actions";

export const dynamic = "force-dynamic";

export default async function NoticesPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("notices").select("*").order("starts_at", { ascending: false });
  const notices = (data ?? []) as Notice[];

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">공지 관리</h1>
        <Link href="/admin/notices/new" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
          + 새 공지
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-black/5 bg-white">
        {notices.length === 0 ? (
          <p className="p-6 text-sm text-gray-400">공지가 없습니다.</p>
        ) : (
          <ul className="divide-y divide-black/5">
            {notices.map((n) => (
              <li key={n.id} className="flex items-center gap-3 p-4">
                <div className="flex-1">
                  <span className="font-semibold">{n.title}</span>
                  {n.body && <p className="line-clamp-1 text-sm text-gray-500">{n.body}</p>}
                </div>
                <span className={`rounded px-2 py-0.5 text-[11px] font-medium ${n.status === "published" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                  {n.status === "published" ? "공개" : "비공개"}
                </span>
                <Link href={`/admin/notices/${n.id}`} className="text-sm font-medium text-indigo-600 hover:underline">수정</Link>
                <form action={deleteNotice}>
                  <input type="hidden" name="id" value={n.id} />
                  <DeleteButton />
                </form>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
