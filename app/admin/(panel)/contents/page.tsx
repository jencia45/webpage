import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import type { Content } from "@/lib/types";
import { DeleteButton } from "@/components/admin/FormControls";
import { deleteContent } from "./actions";

export const dynamic = "force-dynamic";

export default async function ContentsPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase
    .from("contents")
    .select("*")
    .order("is_pinned", { ascending: false })
    .order("created_at", { ascending: false });
  const contents = (data ?? []) as Content[];

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">콘텐츠 관리</h1>
        <Link href="/admin/contents/new" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
          + 새 콘텐츠
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-black/5 bg-white">
        {contents.length === 0 ? (
          <p className="p-6 text-sm text-gray-400">콘텐츠가 없습니다.</p>
        ) : (
          <ul className="divide-y divide-black/5">
            {contents.map((c) => (
              <li key={c.id} className="flex items-center gap-3 p-4">
                <span className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${c.type === "video" ? "bg-rose-100 text-rose-600" : "bg-emerald-100 text-emerald-600"}`}>
                  {c.type === "video" ? "영상" : "글"}
                </span>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{c.title}</span>
                    {c.is_pinned && <span className="text-amber-500">📌</span>}
                  </div>
                  {c.summary && <p className="line-clamp-1 text-sm text-gray-500">{c.summary}</p>}
                </div>
                <span className={`rounded px-2 py-0.5 text-[11px] font-medium ${c.status === "published" ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                  {c.status === "published" ? "공개" : "비공개"}
                </span>
                <Link href={`/admin/contents/${c.id}`} className="text-sm font-medium text-indigo-600 hover:underline">수정</Link>
                <form action={deleteContent}>
                  <input type="hidden" name="id" value={c.id} />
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
