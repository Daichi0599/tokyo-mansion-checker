const VIEW = 360;
const BASE = 96;

/** 返済が進むにつれて、家のどこまでが自分のものになるか。塗った高さ＝返し終えた元金の割合 */
export default function LoanHouses({ loanMan, rate, years }: { loanMan: number; rate: number; years: number }) {
  const r = rate / 100 / 12;
  const total = years * 12;
  const remaining = (month: number) =>
    r === 0 ? loanMan * (1 - month / total) : (loanMan * (Math.pow(1 + r, total) - Math.pow(1 + r, month))) / (Math.pow(1 + r, total) - 1);
  const marks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(years * t));
  const houses = marks.map((year) => {
    const left = Math.max(0, remaining(year * 12));
    return { year, left, paid: 1 - left / loanMan };
  });
  const house = "M4 40L32 14L60 40V82H4Z";
  return (
    <figure>
      <figcaption className="text-base font-extrabold text-white">何年目に、どこまで自分の家になる？</figcaption>
      <svg viewBox={`0 0 ${VIEW} 146`} role="img" aria-label={houses.map((h) => `${h.year}年後は${Math.round(h.paid * 100)}%、残り${Math.round(h.left).toLocaleString("ja-JP")}万円`).join("、")} className="mt-2 block h-auto w-full">
        <path d={`M0 ${BASE}H${VIEW}`} stroke="#b9ccd7" strokeWidth="4" />
        {houses.map((h, i) => {
          const x = 4 + i * 72;
          const fill = 68 * h.paid;
          return (
            <g key={h.year} transform={`translate(${x} 12)`}>
              <clipPath id={`house-${i}`}><path d={house} /></clipPath>
              <path d="M44 15v12l8 8V15Z" fill={h.paid >= 1 ? "#3b749b" : "#fff"} stroke="#2f5f80" strokeWidth="1.5" />
              <path d={house} fill="#fff" />
              <rect x="0" y={82 - fill} width="64" height={fill} fill="#3b749b" clipPath={`url(#house-${i})`} />
              <path d={house} fill="none" stroke="#2f5f80" strokeWidth="2" strokeLinejoin="round" />
              <path d="M0 42L32 12L64 42" fill="none" stroke="#1f4a66" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
              <rect x="13" y="58" width="13" height="24" fill="#d9b08c" stroke="#fff" strokeWidth="1.5" />
              <path d="M36 50h15v14h-15zM43.500 50v14M36 57h15" fill="#f8efe2" stroke="#2f5f80" strokeWidth="1.3" />
              <text x="32" y="102" textAnchor="middle" fontSize="13" fontWeight="800" fill="#1b2328">{h.year === 0 ? "いま" : `${h.year}年後`}</text>
              <text x="32" y="117" textAnchor="middle" fontSize="12.5" fill="#3a464d">{Math.round(h.paid * 100)}%</text>
              <text x="32" y="131" textAnchor="middle" fontSize="11" fill="#55626a">残り{Math.round(h.left).toLocaleString("ja-JP")}万</text>
            </g>
          );
        })}
      </svg>
    </figure>
  );
}
