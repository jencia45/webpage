// 오리지널 SVG 일러스트 (펭수 실제 자산이 아닌 자체 제작 벡터) + 배경 장식

function Penguin({ x, y, s }: { x: number; y: number; s: number }) {
  // 0~64 박스 펭귄을 바닥-중앙(32,64) 기준으로 (x,y)에 배치
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) translate(-32 -64)`}>
      <ellipse cx="25" cy="55" rx="6" ry="3" fill="#f59e0b" />
      <ellipse cx="39" cy="55" rx="6" ry="3" fill="#f59e0b" />
      <path d="M32 9c-12 0-19 9-19 24 0 11 8 18 19 18s19-7 19-18C51 18 44 9 32 9z" fill="#111827" />
      <path d="M14 31c-2 7 0 13 4 16-4-7-3-13-1-18z" fill="#0b1220" />
      <path d="M50 31c2 7 0 13-4 16 4-7 3-13 1-18z" fill="#0b1220" />
      <ellipse cx="32" cy="37" rx="11" ry="15" fill="#ffffff" />
      <ellipse cx="32" cy="24" rx="12" ry="10" fill="#ffffff" />
      <circle cx="27" cy="23" r="2.6" fill="#111827" />
      <circle cx="37" cy="23" r="2.6" fill="#111827" />
      <circle cx="28" cy="22.2" r="0.8" fill="#ffffff" />
      <circle cx="38" cy="22.2" r="0.8" fill="#ffffff" />
      <path d="M32 27l-4.5 5h9z" fill="#f59e0b" />
    </g>
  );
}

const STARS = [
  [40, 50], [80, 30], [120, 70], [300, 40], [350, 90], [260, 25], [180, 45],
];
const FLAKES = [
  [60, 140], [110, 180], [200, 120], [320, 160], [370, 200], [150, 220], [250, 200],
];

// 메인 배너용 일러스트 (눈 언덕 + 펭귄 + 해 + 별)
export function HeroArt({ className = "" }: { className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-3xl shadow-lg ring-1 ring-black/5 ${className}`}>
      <svg viewBox="0 0 400 320" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        <defs>
          <linearGradient id="heroSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4f46e5" />
            <stop offset="0.55" stopColor="#38bdf8" />
            <stop offset="1" stopColor="#bae6fd" />
          </linearGradient>
        </defs>
        <rect width="400" height="320" fill="url(#heroSky)" />

        {/* 해 */}
        <circle cx="318" cy="72" r="52" fill="#fde68a" opacity="0.25" />
        <circle cx="318" cy="72" r="36" fill="#fde68a" opacity="0.95" />

        {/* 별 */}
        {STARS.map(([cx, cy], i) => (
          <circle key={`s${i}`} cx={cx} cy={cy} r={i % 2 ? 1.6 : 2.4} fill="#ffffff" opacity="0.85" />
        ))}

        {/* 눈송이 */}
        {FLAKES.map(([cx, cy], i) => (
          <circle key={`f${i}`} cx={cx} cy={cy} r="2.2" fill="#ffffff" opacity="0.7" />
        ))}

        {/* 눈 언덕 */}
        <path d="M0 250 Q100 208 200 246 T400 240 V320 H0 Z" fill="#ffffff" opacity="0.9" />
        <path d="M0 282 Q120 250 240 282 T400 276 V320 H0 Z" fill="#ffffff" />

        {/* 펭귄들 */}
        <Penguin x={232} y={300} s={1.05} />
        <Penguin x={148} y={272} s={1.6} />
      </svg>
    </div>
  );
}

// 페이지 배경에 은은하게 깔리는 그라데이션 블롭
export function BlobField() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -left-24 top-8 h-72 w-72 rounded-full bg-indigo-300/30 blur-3xl" />
      <div className="absolute -right-10 top-72 h-80 w-80 rounded-full bg-sky-300/30 blur-3xl" />
      <div className="absolute left-1/4 top-[44rem] h-72 w-72 rounded-full bg-rose-300/20 blur-3xl" />
      <div className="absolute right-1/4 top-[72rem] h-72 w-72 rounded-full bg-amber-200/30 blur-3xl" />
    </div>
  );
}
