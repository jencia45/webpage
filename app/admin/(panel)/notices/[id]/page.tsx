import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import type { Notice } from "@/lib/types";
import { Text, Textarea, Select } from "@/components/admin/Fields";
import { SubmitButton } from "@/components/admin/FormControls";
import { saveNotice } from "../actions";

export const dynamic = "force-dynamic";

export default async function NoticeEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const isNew = id === "new";
  const { supabase } = await requireAdmin();

  let notice: Notice | null = null;
  if (!isNew) {
    const { data } = await supabase.from("notices").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    notice = data as Notice;
  }

  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/admin/notices" className="text-sm text-gray-500 hover:text-black">← 공지 목록</Link>
      <h1 className="mb-6 mt-2 text-2xl font-bold">{isNew ? "새 공지" : "공지 수정"}</h1>

      <form action={saveNotice} className="space-y-4 rounded-2xl border border-black/5 bg-white p-6">
        {!isNew && <input type="hidden" name="id" value={notice!.id} />}
        <Text label="제목" name="title" defaultValue={notice?.title} required />
        <Textarea label="내용" name="body" defaultValue={notice?.body} rows={5} />
        <Select
          label="상태"
          name="status"
          defaultValue={notice?.status}
          options={[
            { value: "draft", label: "비공개 (draft)" },
            { value: "published", label: "공개 (published)" },
          ]}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Text label="노출 시작 (선택)" name="starts_at" type="datetime-local" defaultValue={notice?.starts_at ? notice.starts_at.slice(0, 16) : undefined} />
          <Text label="노출 종료 (선택)" name="ends_at" type="datetime-local" defaultValue={notice?.ends_at ? notice.ends_at.slice(0, 16) : undefined} />
        </div>
        <p className="text-xs text-gray-400">노출 기간을 비워두면 상시 노출됩니다.</p>
        <SubmitButton />
      </form>
    </div>
  );
}
