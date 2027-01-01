/** 真上から見た車。中心が (0,0) */
function TopCar({ body }: { body: string }) {
  return (
    <g>
      <path d="M-12 -7h-2.5M12 -7h2.5" stroke={body} strokeWidth="2.5" />
      <path d="M-10 -17C-10 -22 -6 -23 0 -23S10 -22 10 -17V17C10 21 7 22 0 22S-10 21 -10 17Z" fill={body} />
      <path d="M-8 -9C-4 -12 4 -12 8 -9L6.5 -3H-6.5ZM-6.5 11H6.5L7.5 16C4 18 -4 18 -7.5 16Z" fill="#26343d" />
      <rect x="-6.5" y="-1.5" width="13" height="11" rx="1.5" fill="#fff" fillOpacity="0.22" />
      <path d="M-8.5 -19.5l3 -1.5M8.5 -19.5l-3 -1.5" stroke="#f8efe2" strokeWidth="2" strokeLinecap="round" />
    </g>
  );
}

const TONES = ["#dbe5eb", "#9dbfd4", "#c3cdd3", "#7fa9c3"];

/** 1か月を30台分の駐車場にした図。車に乗る日だけ、そのマスが空く */
export default function ParkingMonth({ days }: { days: number }) {
  const out = new Set(Array.from({ length: days }, (_, k) => Math.floor(((k + 0.5) * 30) / days)));
  return (
    <svg viewBox="0 0 360 206" role="img" aria-label={`30日のうち、車に乗るのは${days}日、停めたままの日は${30 - days}日`} className="block h-auto w-full">
      <path d="M0 0H360V206H0Z" fill="#4d5b63" />
      {Array.from({ length: 30 }, (_, i) => {
        const x = 5 + (i % 10) * 35;
        const y = 5 + Math.floor(i / 10) * 67;
        const gone = out.has(i);
        return (
          <g key={i}>
            {gone && <rect x={x + 1} y={y} width="33" height="60" fill="#3b749b" />}
            <path d={`M${x} ${y + 60}V${y}H${x + 35}V${y + 60}`} fill="none" stroke="#fff" strokeWidth="1.8" />
            {gone ? (
              <text x={x + 17.5} y={y + 37} textAnchor="middle" fontSize="16" fontWeight="800" fill="#fff">{i + 1}</text>
            ) : (
              <g transform={`translate(${x + 17.5} ${y + 31})`}><TopCar body={TONES[(i * 7) % 4]} /></g>
            )}
          </g>
        );
      })}
    </svg>
  );
}
