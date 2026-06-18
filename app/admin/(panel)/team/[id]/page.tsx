import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import type { TeamMember } from "@/lib/types";
import { Text, Textarea, ImageField } from "@/components/admin/Fields";
import { SubmitButton } from "@/components/admin/FormControls";
import { saveMember } from "../actions";

export const dynamic = "force-dynamic";

export default async function MemberEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const isNew = id === "new";
  const { supabase } = await requireAdmin();

  let member: TeamMember | null = null;
  if (!isNew) {
    const { data } = await supabase.from("team_members").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    member = data as TeamMember;
  }

  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/admin/team" className="text-sm text-gray-500 hover:text-black">← 팀 목록</Link>
      <h1 className="mb-6 mt-2 text-2xl font-bold">{isNew ? "새 멤버" : "멤버 수정"}</h1>

      <form action={saveMember} className="space-y-4 rounded-2xl border border-black/5 bg-white p-6">
        {!isNew && <input type="hidden" name="id" value={member!.id} />}
        <Text label="이름" name="name" defaultValue={member?.name} required />
        <Text label="역할" name="role" defaultValue={member?.role} placeholder="콘텐츠 기획 리드" />
        <Textarea label="소개" name="description" defaultValue={member?.description} rows={3} />
        <ImageField label="프로필 이미지" name="image" current={member?.image_path} />
        <Text label="정렬 순서" name="sort_order" type="number" defaultValue={member?.sort_order ?? 0} />
        <SubmitButton />
      </form>
    </div>
  );
}
