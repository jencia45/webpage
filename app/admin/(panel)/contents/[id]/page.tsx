import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import type { Content } from "@/lib/types";
import { Text, Textarea, Select, Checkbox, ImageField } from "@/components/admin/Fields";
import { SubmitButton } from "@/components/admin/FormControls";
import { saveContent } from "../actions";

export const dynamic = "force-dynamic";

export default async function ContentEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const isNew = id === "new";
  const { supabase } = await requireAdmin();

  let content: Content | null = null;
  if (!isNew) {
    const { data } = await supabase.from("contents").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    content = data as Content;
  }

  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/admin/contents" className="text-sm text-gray-500 hover:text-black">← 콘텐츠 목록</Link>
      <h1 className="mb-6 mt-2 text-2xl font-bold">{isNew ? "새 콘텐츠" : "콘텐츠 수정"}</h1>

      <form action={saveContent} className="space-y-4 rounded-2xl border border-black/5 bg-white p-6">
        {!isNew && <input type="hidden" name="id" value={content!.id} />}

        <div className="grid gap-4 sm:grid-cols-2">
          <Select
            label="유형"
            name="type"
            defaultValue={content?.type}
            options={[
              { value: "video", label: "영상 (유튜브)" },
              { value: "article", label: "글" },
            ]}
          />
          <Select
            label="상태"
            name="status"
            defaultValue={content?.status}
            options={[
              { value: "draft", label: "비공개 (draft)" },
              { value: "published", label: "공개 (published)" },
            ]}
          />
        </div>

        <Text label="제목" name="title" defaultValue={content?.title} required />
        <Textarea label="요약" name="summary" defaultValue={content?.summary} rows={2} />

        <Text
          label="유튜브 URL (영상일 때)"
          name="video_url"
          defaultValue={content?.video_url}
          placeholder="https://www.youtube.com/watch?v=..."
        />
        <Textarea
          label="본문 (글일 때)"
          name="body"
          defaultValue={content?.body}
          rows={8}
        />

        <ImageField label="썸네일 (글, 선택)" name="image" current={content?.thumbnail_path} />

        <div className="grid grid-cols-2 items-center gap-4">
          <Text
            label="발행일 (선택)"
            name="published_at"
            type="datetime-local"
            defaultValue={content?.published_at ? content.published_at.slice(0, 16) : undefined}
          />
          <Checkbox label="추천 핀 (상단 고정)" name="is_pinned" defaultChecked={content?.is_pinned ?? false} />
        </div>

        <p className="text-xs text-gray-400">
          영상은 유튜브 URL을, 글은 본문을 채우세요. 발행일을 비워두면 공개 시 현재 시각으로 저장됩니다.
        </p>
        <SubmitButton />
      </form>
    </div>
  );
}
