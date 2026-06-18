"use client";

import { useState } from "react";
import Link from "next/link";
import Thumb from "./Thumb";
import type { Content } from "@/lib/types";
import { youtubeThumb, storageUrl } from "@/lib/media";

type Tab = "all" | "video" | "article";

export default function ContentList({ contents }: { contents: Content[] }) {
  const [tab, setTab] = useState<Tab>("all");

  const filtered = contents.filter((c) => tab === "all" || c.type === tab);

  const tabs: { key: Tab; label: string }[] = [
    { key: "all", label: "전체" },
    { key: "video", label: "영상" },
    { key: "article", label: "글" },
  ];

  return (
    <div>
      <div className="mb-5 flex gap-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
              tab === t.key ? "bg-black text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="py-10 text-center text-sm text-gray-400">콘텐츠가 없습니다.</p>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c, i) => {
            const thumb = c.type === "video" ? youtubeThumb(c.video_url) : storageUrl(c.thumbnail_path);
            return (
              <Link
                key={c.id}
                href={`/contents/${c.id}`}
                className="group rounded-2xl border border-black/5 bg-white p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <Thumb
                  src={thumb}
                  alt={c.title}
                  label={c.title}
                  tint={i}
                  video={c.type === "video"}
                  className="aspect-video w-full"
                />
                <div className="mt-3 px-1 pb-1">
                  <div className="mb-1 flex items-center gap-2">
                    <span
                      className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${
                        c.type === "video" ? "bg-rose-100 text-rose-600" : "bg-emerald-100 text-emerald-600"
                      }`}
                    >
                      {c.type === "video" ? "영상" : "글"}
                    </span>
                    {c.is_pinned && (
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-semibold text-amber-600">
                        📌 추천
                      </span>
                    )}
                  </div>
                  <h3 className="line-clamp-1 font-semibold group-hover:text-indigo-600">{c.title}</h3>
                  {c.summary && <p className="mt-1 line-clamp-2 text-sm text-gray-500">{c.summary}</p>}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
