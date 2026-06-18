"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/admin/actions";

const LINKS = [
  { href: "/admin", label: "대시보드", exact: true },
  { href: "/admin/banners", label: "배너" },
  { href: "/admin/team", label: "팀 소개" },
  { href: "/admin/contents", label: "콘텐츠" },
  { href: "/admin/notices", label: "공지" },
];

export default function AdminNav({ email }: { email: string }) {
  const pathname = usePathname();

  return (
    <header className="border-b border-black/5 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/admin" className="flex items-center gap-2 font-bold">
          <span>🐧</span> 어드민
        </Link>
        <nav className="flex flex-1 flex-wrap gap-1 text-sm">
          {LINKS.map((l) => {
            const active = l.exact ? pathname === l.href : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-lg px-3 py-1.5 font-medium transition ${
                  active ? "bg-indigo-600 text-white" : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-3 text-sm text-gray-500">
          <Link href="/" target="_blank" className="hover:text-black">
            홈페이지 ↗
          </Link>
          <span className="hidden sm:inline">{email}</span>
          <form action={signOut}>
            <button className="rounded-lg border border-gray-300 px-3 py-1.5 font-medium hover:bg-gray-100">
              로그아웃
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}
