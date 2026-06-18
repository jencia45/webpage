import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import type { Banner } from "@/lib/types";
import { Text, Textarea, Checkbox, ImageField } from "@/components/admin/Fields";
import { SubmitButton } from "@/components/admin/FormControls";
import { saveBanner } from "../actions";

export const dynamic = "force-dynamic";

export default async function BannerEditPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const isNew = id === "new";
  const { supabase } = await requireAdmin();

  let banner: Banner | null = null;
  if (!isNew) {
    const { data } = await supabase.from("banners").select("*").eq("id", id).maybeSingle();
    if (!data) notFound();
    banner = data as Banner;
  }

  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/admin/banners" className="text-sm text-gray-500 hover:text-black">← 배너 목록</Link>
      <h1 className="mb-6 mt-2 text-2xl font-bold">{isNew ? "새 배너" : "배너 수정"}</h1>

      <form action={saveBanner} className="space-y-4 rounded-2xl border border-black/5 bg-white p-6">
        {!isNew && <input type="hidden" name="id" value={banner!.id} />}
        <Text label="제목" name="title" defaultValue={banner?.title} required />
        <Textarea label="부제목" name="subtitle" defaultValue={banner?.subtitle} rows={2} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Text label="버튼 텍스트" name="cta_text" defaultValue={banner?.cta_text} placeholder="콘텐츠 보러가기" />
          <Text label="버튼 링크" name="cta_link" defaultValue={banner?.cta_link} placeholder="#contents 또는 /contents/..." />
        </div>
        <Text label="유튜브 URL (선택)" name="video_url" defaultValue={banner?.video_url} placeholder="https://youtu.be/..." />
        <ImageField label="배너 이미지" name="image" current={banner?.image_path} />
        <div className="grid grid-cols-2 items-center gap-4">
          <Text label="정렬 순서" name="sort_order" type="number" defaultValue={banner?.sort_order ?? 0} />
          <Checkbox label="활성화 (홈에 노출)" name="is_active" defaultChecked={banner?.is_active ?? true} />
        </div>
        <SubmitButton />
      </form>
    </div>
  );
}
