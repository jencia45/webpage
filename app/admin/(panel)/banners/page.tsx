import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import type { Banner } from "@/lib/types";
import { DeleteButton } from "@/components/admin/FormControls";
import { deleteBanner } from "./actions";

export const dynamic = "force-dynamic";

export default async function BannersPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("banners").select("*").order("sort_order");
  const banners = (data ?? []) as Banner[];

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">배너 관리</h1>
        <Link href="/admin/banners/new" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
          + 새 배너
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-black/5 bg-white">
        {banners.length === 0 ? (
          <p className="p-6 text-sm text-gray-400">배너가 없습니다.</p>
        ) : (
          <ul className="divide-y divide-black/5">
            {banners.map((b) => (
              <li key={b.id} className="flex items-center gap-4 p-4">
                <span className="w-8 text-center text-xs text-gray-400">{b.sort_order}</span>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{b.title}</span>
                    {!b.is_active && <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[11px] text-gray-500">비활성</span>}
                  </div>
                  {b.subtitle && <p className="line-clamp-1 text-sm text-gray-500">{b.subtitle}</p>}
                </div>
                <Link href={`/admin/banners/${b.id}`} className="text-sm font-medium text-indigo-600 hover:underline">
                  수정
                </Link>
                <form action={deleteBanner}>
                  <input type="hidden" name="id" value={b.id} />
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
