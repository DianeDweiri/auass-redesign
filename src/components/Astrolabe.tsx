const GOLD = "#d4a73a";

export default function Astrolabe() {
  const ticks = Array.from({ length: 72 }, (_, i) => i * 5);
  const pointers = [20, 75, 140, 200, 265, 320];
  return (
    <svg
      viewBox="0 0 400 400"
      aria-hidden
      className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(95vw,760px)] opacity-30 pointer-events-none"
      fill="none"
      stroke={GOLD}
    >
      {/* outer limb with degree ticks */}
      <g className="spin-slower">
        <circle cx="200" cy="200" r="192" strokeWidth="1.5" />
        <circle cx="200" cy="200" r="178" strokeWidth="0.6" />
        {ticks.map((a) => (
          <line
            key={a}
            x1="200" y1="8" x2="200" y2={a % 30 === 0 ? 24 : 15}
            strokeWidth={a % 30 === 0 ? 1.4 : 0.6}
            transform={`rotate(${a} 200 200)`}
          />
        ))}
      </g>

      {/* rete: ecliptic ring + star pointers, turns the other way */}
      <g className="spin-rev">
        <circle cx="200" cy="170" r="125" strokeWidth="1.2" strokeDasharray="2 5" />
        <circle cx="200" cy="200" r="150" strokeWidth="0.8" />
        {pointers.map((a) => (
          <path
            key={a}
            d="M200 44 L205 56 L200 68 L195 56 Z"
            fill={GOLD}
            stroke="none"
            transform={`rotate(${a} 200 200)`}
          />
        ))}
      </g>

      {/* fixed plate: horizon, meridian, tropics */}
      <g>
        <circle cx="200" cy="200" r="100" strokeWidth="0.8" />
        <circle cx="200" cy="200" r="64" strokeWidth="0.8" />
        <circle cx="200" cy="200" r="28" strokeWidth="1" />
        <line x1="200" y1="60" x2="200" y2="340" strokeWidth="0.6" />
        <line x1="60" y1="200" x2="340" y2="200" strokeWidth="0.6" />
        <circle cx="200" cy="200" r="3" fill={GOLD} stroke="none" />
      </g>

      {/* alidade (slow sweeping pointer) */}
      <g className="spin-slow">
        <line x1="200" y1="30" x2="200" y2="370" strokeWidth="1" />
        <circle cx="200" cy="30" r="4" fill={GOLD} stroke="none" />
      </g>
    </svg>
  );
}
