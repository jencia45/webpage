import Link from "next/link";

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-black/5 bg-white/80 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-bold">
          <span className="text-xl">🐧</span>
          <span>펭수 콘텐츠</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm text-gray-600">
          <Link href="/#team" className="hover:text-black">팀 소개</Link>
          <Link href="/#contents" className="hover:text-black">콘텐츠</Link>
          <Link href="/#notices" className="hover:text-black">공지</Link>
          <Link
            href="/admin"
            className="rounded-full bg-black px-3 py-1.5 font-medium text-white hover:bg-gray-800"
          >
            어드민
          </Link>
        </nav>
      </div>
    </header>
  );
}
