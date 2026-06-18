import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import type { TeamMember } from "@/lib/types";
import { DeleteButton } from "@/components/admin/FormControls";
import { deleteMember } from "./actions";

export const dynamic = "force-dynamic";

export default async function TeamPage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("team_members").select("*").order("sort_order");
  const members = (data ?? []) as TeamMember[];

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">팀 소개 관리</h1>
        <Link href="/admin/team/new" className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
          + 새 멤버
        </Link>
      </div>

      <div className="overflow-hidden rounded-2xl border border-black/5 bg-white">
        {members.length === 0 ? (
          <p className="p-6 text-sm text-gray-400">멤버가 없습니다.</p>
        ) : (
          <ul className="divide-y divide-black/5">
            {members.map((m) => (
              <li key={m.id} className="flex items-center gap-4 p-4">
                <span className="w-8 text-center text-xs text-gray-400">{m.sort_order}</span>
                <div className="flex-1">
                  <span className="font-semibold">{m.name}</span>
                  {m.role && <span className="ml-2 text-sm text-indigo-600">{m.role}</span>}
                  {m.description && <p className="line-clamp-1 text-sm text-gray-500">{m.description}</p>}
                </div>
                <Link href={`/admin/team/${m.id}`} className="text-sm font-medium text-indigo-600 hover:underline">수정</Link>
                <form action={deleteMember}>
                  <input type="hidden" name="id" value={m.id} />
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
