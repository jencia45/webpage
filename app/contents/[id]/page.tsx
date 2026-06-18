import Link from "next/link";
import { notFound } from "next/navigation";
import { createPublicClient } from "@/lib/supabase/public";
import type { Content } from "@/lib/types";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Thumb from "@/components/Thumb";
import { youtubeEmbedUrl, storageUrl } from "@/lib/media";

export const revalidate = 60;

export default async function ContentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = createPublicClient();

  const { data } = await supabase
    .from("contents")
    .select("*")
    .eq("id", id)
    .eq("status", "published")
    .maybeSingle();

  if (!data) notFound();
  const content = data as Content;
  const embed = youtubeEmbedUrl(content.video_url);

  return (
    <div className="min-h-screen bg-white">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-10">
        <Link href="/#contents" className="text-sm text-gray-500 hover:text-black">
          ← 콘텐츠 목록
        </Link>

        <div className="mt-4 mb-3 flex items-center gap-2">
          <span
            className={`rounded px-2 py-0.5 text-xs font-semibold ${
              content.type === "video" ? "bg-rose-100 text-rose-600" : "bg-emerald-100 text-emerald-600"
            }`}
          >
            {content.type === "video" ? "영상" : "글"}
          </span>
          {content.is_pinned && (
            <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-600">
              📌 추천
            </span>
          )}
        </div>

        <h1 className="text-2xl font-extrabold md:text-3xl">{content.title}</h1>
        {content.summary && <p className="mt-2 text-gray-600">{content.summary}</p>}

        <div className="mt-6">
          {content.type === "video" ? (
            embed ? (
              <div className="aspect-video w-full overflow-hidden rounded-2xl bg-black">
                <iframe
                  className="h-full w-full"
                  src={embed}
                  title={content.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <p className="text-sm text-gray-400">영상 링크가 없습니다.</p>
            )
          ) : (
            <>
              {content.thumbnail_path && (
                <Thumb
                  src={storageUrl(content.thumbnail_path)}
                  alt={content.title}
                  className="mb-6 aspect-video w-full"
                />
              )}
              <article className="whitespace-pre-line leading-relaxed text-gray-800">
                {content.body}
              </article>
            </>
          )}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
