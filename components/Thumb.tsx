import Image from "next/image";

// 이미지가 있으면 next/image, 없으면 다채로운 그라데이션 플레이스홀더.
// (펭수 실제 이미지는 재호스팅하지 않으므로 시드에는 image_path가 없음 → 플레이스홀더)
const TINTS = [
  { grad: "from-sky-100 to-indigo-200", icon: "text-indigo-400" },
  { grad: "from-rose-100 to-orange-200", icon: "text-rose-400" },
  { grad: "from-emerald-100 to-teal-200", icon: "text-emerald-500" },
  { grad: "from-amber-100 to-yellow-200", icon: "text-amber-500" },
  { grad: "from-fuchsia-100 to-violet-200", icon: "text-fuchsia-400" },
  { grad: "from-cyan-100 to-sky-200", icon: "text-cyan-500" },
];

export default function Thumb({
  src,
  alt,
  label,
  className = "",
  rounded = "rounded-xl",
  tint = 0,
  video = false,
}: {
  src: string | null;
  alt: string;
  label?: string;
  className?: string;
  rounded?: string;
  tint?: number;
  video?: boolean;
}) {
  const t = TINTS[Math.abs(tint) % TINTS.length];
  return (
    <div className={`relative overflow-hidden ${rounded} bg-gradient-to-br ${t.grad} ${className}`}>
      {src ? (
        <Image src={src} alt={alt} fill className="object-cover" sizes="(max-width:768px) 100vw, 33vw" />
      ) : (
        <div className={`absolute inset-0 flex flex-col items-center justify-center gap-1 ${t.icon}`}>
          <span className="text-4xl drop-shadow-sm">🐧</span>
          {label && <span className="line-clamp-2 px-3 text-center text-xs font-medium opacity-80">{label}</span>}
        </div>
      )}

      {video && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-black/55 shadow-lg backdrop-blur transition group-hover:scale-110">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="white" aria-hidden>
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
        </div>
      )}
    </div>
  );
}
