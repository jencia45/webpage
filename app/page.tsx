import Link from "next/link";
import { createPublicClient } from "@/lib/supabase/public";
import type { Banner, TeamMember, Content, Notice } from "@/lib/types";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import Thumb from "@/components/Thumb";
import ContentList from "@/components/ContentList";
import { HeroArt, BlobField } from "@/components/Illustrations";
import { storageUrl } from "@/lib/media";

// ISR — 평소엔 캐시, 어드민 저장 시 revalidatePath("/")로 갱신
export const revalidate = 60;

export default async function HomePage() {
  const supabase = createPublicClient();

  const [bannersRes, teamRes, contentsRes, noticesRes] = await Promise.all([
    supabase.from("banners").select("*").eq("is_active", true).order("sort_order"),
    supabase.from("team_members").select("*").order("sort_order"),
    supabase
      .from("contents")
      .select("*")
      .eq("status", "published")
      .order("is_pinned", { ascending: false })
      .order("published_at", { ascending: false }),
    supabase.from("notices").select("*").order("starts_at", { ascending: false }),
  ]);

  const banners = (bannersRes.data ?? []) as Banner[];
  const team = (teamRes.data ?? []) as TeamMember[];
  const contents = (contentsRes.data ?? []) as Content[];
  const notices = (noticesRes.data ?? []) as Notice[];

  const hero = banners[0];

  return (
    <div className="relative min-h-screen overflow-hidden">
      <BlobField />
      <div className="relative z-10">
        <SiteHeader />

        <main className="mx-auto max-w-5xl px-4">
        {/* ── 메인 배너 ── */}
        {hero && (
          <section className="grid items-center gap-8 py-12 md:grid-cols-2 md:py-16">
            <div>
              <span className="mb-4 inline-flex items-center gap-1 rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700">
                🐧 펭수 콘텐츠
              </span>
              <h1 className="text-balance text-3xl font-extrabold leading-tight md:text-4xl">
                {hero.title}
              </h1>
              {hero.subtitle && <p className="mt-4 text-gray-600">{hero.subtitle}</p>}
              {hero.cta_text && hero.cta_link && (
                <Link
                  href={hero.cta_link}
                  className="mt-6 inline-block rounded-full bg-indigo-600 px-6 py-3 font-medium text-white shadow-lg shadow-indigo-600/20 transition hover:bg-indigo-700"
                >
                  {hero.cta_text}
                </Link>
              )}
            </div>
            {storageUrl(hero.image_path) ? (
              <Thumb
                src={storageUrl(hero.image_path)}
                alt={hero.title}
                className="aspect-[4/3] w-full"
                rounded="rounded-3xl"
              />
            ) : (
              <HeroArt className="aspect-[4/3] w-full" />
            )}
          </section>
        )}

        {/* 추가 배너 */}
        {banners.length > 1 && (
          <section className="grid gap-4 pb-8 sm:grid-cols-2">
            {banners.slice(1).map((b, i) => (
              <Link
                key={b.id}
                href={b.cta_link ?? "#"}
                className={`group flex items-start gap-3 rounded-2xl bg-gradient-to-r p-6 shadow-sm transition hover:shadow-md ${
                  i % 2 ? "from-rose-50 to-amber-50" : "from-indigo-50 to-sky-50"
                }`}
              >
                <span className="text-2xl">{i % 2 ? "🎬" : "🐧"}</span>
                <div>
                  <h3 className="font-bold">{b.title}</h3>
                  {b.subtitle && <p className="mt-1 text-sm text-gray-600">{b.subtitle}</p>}
                  {b.cta_text && (
                    <span className="mt-2 inline-block text-sm font-medium text-indigo-600 group-hover:underline">
                      {b.cta_text} →
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </section>
        )}

        {/* ── 사업팀 소개 ── */}
        <section id="team" className="scroll-mt-20 border-t border-black/5 py-12">
          <h2 className="mb-2 text-2xl font-bold">콘텐츠 사업팀</h2>
          <p className="mb-6 text-gray-500">펭수 콘텐츠를 만드는 사람들을 소개합니다.</p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {team.map((m, i) => (
              <div key={m.id} className="rounded-2xl border border-black/5 bg-white/70 p-4 text-center shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                <Thumb
                  src={storageUrl(m.image_path)}
                  alt={m.name}
                  tint={i + 2}
                  className="mx-auto aspect-square w-20 ring-2 ring-white"
                  rounded="rounded-full"
                />
                <h3 className="mt-3 font-semibold">{m.name}</h3>
                {m.role && <p className="text-xs text-indigo-600">{m.role}</p>}
                {m.description && <p className="mt-2 text-xs text-gray-500">{m.description}</p>}
              </div>
            ))}
          </div>
        </section>

        {/* ── 콘텐츠 목록 ── */}
        <section id="contents" className="scroll-mt-20 border-t border-black/5 py-12">
          <h2 className="mb-2 text-2xl font-bold">콘텐츠</h2>
          <p className="mb-6 text-gray-500">영상과 글을 확인해 보세요.</p>
          <ContentList contents={contents} />
        </section>

        {/* ── 공지사항 ── */}
        <section id="notices" className="scroll-mt-20 border-t border-black/5 py-12">
          <h2 className="mb-6 text-2xl font-bold">공지사항</h2>
          {notices.length === 0 ? (
            <p className="text-sm text-gray-400">공지가 없습니다.</p>
          ) : (
            <ul className="divide-y divide-black/5 rounded-2xl border border-black/5">
              {notices.map((n) => (
                <li key={n.id} className="flex gap-3 p-5">
                  <span className="mt-0.5 text-lg">📢</span>
                  <div>
                    <h3 className="font-semibold">{n.title}</h3>
                    {n.body && <p className="mt-1 whitespace-pre-line text-sm text-gray-600">{n.body}</p>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
        </main>

        <SiteFooter />
      </div>
    </div>
  );
}
