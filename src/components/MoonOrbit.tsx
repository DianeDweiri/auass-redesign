"use client";

function MoonPhase({ phaseIndex }: { phaseIndex: number }) {
  const size = 48;
  const r = size / 2;

  const phases = [
    <circle key="0" cx={r} cy={r} r={r} fill="#0d0d1a" />,
    <><circle cx={r} cy={r} r={r} fill="#0d0d1a" /><path d={`M ${r} 0 A ${r} ${r} 0 0 1 ${r} ${size} A ${r*0.35} ${r} 0 0 0 ${r} 0`} fill="#DAA520" opacity="0.95" /></>,
    <><circle cx={r} cy={r} r={r} fill="#0d0d1a" /><path d={`M ${r} 0 A ${r} ${r} 0 0 1 ${r} ${size} L ${r} 0`} fill="#DAA520" opacity="0.95" /></>,
    <><circle cx={r} cy={r} r={r} fill="#DAA520" opacity="0.95" /><path d={`M ${r} 0 A ${r*0.35} ${r} 0 0 0 ${r} ${size} A ${r} ${r} 0 0 0 ${r} 0`} fill="#0d0d1a" /></>,
    <circle key="4" cx={r} cy={r} r={r} fill="#DAA520" opacity="0.98" />,
    <><circle cx={r} cy={r} r={r} fill="#DAA520" opacity="0.95" /><path d={`M ${r} 0 A ${r*0.35} ${r} 0 0 1 ${r} ${size} A ${r} ${r} 0 0 1 ${r} 0`} fill="#0d0d1a" /></>,
    <><circle cx={r} cy={r} r={r} fill="#0d0d1a" /><path d={`M ${r} 0 A ${r} ${r} 0 0 0 ${r} ${size} L ${r} 0`} fill="#DAA520" opacity="0.95" /></>,
    <><circle cx={r} cy={r} r={r} fill="#0d0d1a" /><path d={`M ${r} 0 A ${r*0.35} ${r} 0 0 1 ${r} ${size} A ${r} ${r} 0 0 1 ${r} 0`} fill="#DAA520" opacity="0.95" /></>,
  ];

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <defs>
        <filter id={`glow-${phaseIndex}`}>
          <feGaussianBlur stdDeviation="2.5" result="coloredBlur" />
          <feMerge>
            <feMergeNode in="coloredBlur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter={`url(#glow-${phaseIndex})`}>{phases[phaseIndex]}</g>
    </svg>
  );
}

export default function MoonOrbit() {
  const labels = ["🌑", "🌒", "🌓", "🌔", "🌕", "🌖", "🌗", "🌘"];

  return (
    <div className="flex items-center justify-center gap-6 mb-8">
      {[0,1,2,3,4,5,6,7].map((i) => (
        <div
          key={i}
          className="flex flex-col items-center gap-1"
          style={{
            animation: `moonFloat 3s ease-in-out infinite`,
            animationDelay: `${i * 0.2}s`,
          }}
        >
          <MoonPhase phaseIndex={i} />
        </div>
      ))}
      <style>{`
        @keyframes moonFloat {
          0%, 100% { transform: translateY(0px); opacity: 0.85; }
          50% { transform: translateY(-6px); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
