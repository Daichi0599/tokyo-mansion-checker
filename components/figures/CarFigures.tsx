import { OWNERSHIP, type CostResult } from "@/lib/carCost";

/** 横向きの車。左下が (0,0)、幅は約200 */
export function Car({ body = "#3b749b" }: { body?: string }) {
  return (
    <g>
      <path d="M8 -22C6 -40 14 -46 34 -49L58 -74C63 -79 69 -81 77 -81H122C131 -81 137 -78 143 -72L163 -50C184 -47 195 -43 197 -32L198 -20C198 -16 195 -14 191 -14H14C10 -14 8 -17 8 -22Z" fill={body} />
      <path d="M50 -50L67 -69C70 -72 73 -73 78 -73H94V-50ZM101 -73H121C127 -73 131 -71 135 -67L149 -50H101Z" fill="#e6f0f6" />
      <path d="M97 -48V-17M106 -41h10" stroke="#1f4a66" strokeOpacity="0.5" strokeWidth="2" strokeLinecap="round" />
      <path d="M183 -39h11l2 8h-10zM8 -38h8v9H8z" fill="#f8efe2" />
      <path d="M12 -22H196" stroke="#1f4a66" strokeOpacity="0.35" strokeWidth="3" />
      {[48, 158].map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy="-16" r="18" fill="#2f3a41" />
          <circle cx={cx} cy="-16" r="9.500" fill="#d3dde3" />
          <circle cx={cx} cy="-16" r="3" fill="#2f3a41" />
        </g>
      ))}
    </g>
  );
}

const man = (v: number) => (Math.round(v * 100) / 100).toLocaleString("ja-JP");

/** 車1台に毎月かかるお金を、車の部位に書き込んだ図 */
export function CarAnatomy({ parkingFeeMan }: { parkingFeeMan: number }) {
  const c = OWNERSHIP.used;
  const total = (c.insurance + c.tax + c.gas + c.maintenance) / 10000 + parkingFeeMan;
  const notes: { label: string; value: number; x: number; y: number; line: string; end?: boolean }[] = [
    { label: "保険", value: c.insurance / 10000, x: 8, y: 30, line: "M40 46V66L120 92" },
    { label: "税金", value: c.tax / 10000, x: 160, y: 18, line: "M180 34V74" },
    { label: "ガソリン", value: c.gas / 10000, x: 352, y: 40, line: "M318 56V78L262 104", end: true },
    { label: "車検・整備", value: c.maintenance / 10000, x: 356, y: 122, line: "M300 138L254 148", end: true },
  ];
  return (
    <figure>
      <figcaption className="text-base font-extrabold text-white">中古車1台に、毎月{man(total)}万円</figcaption>
      <svg viewBox="0 0 360 224" role="img" aria-label={`中古車の毎月の費用。${notes.map((n) => `${n.label}${man(n.value)}万円`).join("、")}、駐車場${man(parkingFeeMan)}万円`} className="mt-2 block h-auto w-full">
        {/* 駐車場の区画 */}
        <path d="M52 156H300L330 216H22Z" fill="#dbe5eb" />
        <path d="M52 156L22 216M300 156L330 216" stroke="#fff" strokeWidth="5" />
        <text x="176" y="194" textAnchor="middle" fontSize="13" fontWeight="700" fill="#1b2328">駐車場</text>
        <text x="176" y="213" textAnchor="middle" fontSize="20" fontWeight="800" fill="#1b2328">{man(parkingFeeMan)}<tspan fontSize="12">万円</tspan></text>
        <g transform="translate(76 166)"><Car /></g>
        {notes.map((n) => (
          <g key={n.label}>
            <path d={n.line} fill="none" stroke="#1b2328" strokeWidth="1.2" />
            <text x={n.x} y={n.y - 6} textAnchor={n.end ? "end" : "start"} fontSize="12.5" fontWeight="700" fill="#3a464d">{n.label}</text>
            <text x={n.x} y={n.y + 12} textAnchor={n.end ? "end" : "start"} fontSize="18" fontWeight="800" fill="#1b2328">{man(n.value)}<tspan fontSize="11">万円</tspan></text>
          </g>
        ))}
      </svg>
    </figure>
  );
}

/** 10年の総額を、走った道の長さで比べる図 */
export function CarRoads({ results }: { results: CostResult[] }) {
  const max = Math.max(...results.map((r) => r.totalMan), 1);
  const tone: Record<string, string> = { カーシェア: "#7fa9c3", 中古車購入: "#3b749b", 新車購入: "#1f4a66" };
  return (
    <div className="space-y-5">
      {results.map((r) => {
        const end = 70 + (r.totalMan / max) * 288;
        return (
          <div key={r.label}>
            <p className="flex items-baseline justify-between gap-2 text-slate-100">
              <span className="text-sm font-bold">{r.label}{r.isRecommended && <span className="ml-2 font-extrabold text-blue-400">いちばん安い</span>}</span>
              <span className="whitespace-nowrap"><strong className="text-2xl font-extrabold tabular-nums">{r.totalMan.toLocaleString("ja-JP")}</strong><span className="text-xs">万円</span></span>
            </p>
            <svg viewBox="0 0 360 46" aria-hidden="true" className="block h-auto w-full">
              <rect x="0" y="27" width="360" height="17" fill="#eef3f6" />
              <rect x="0" y="27" width={end} height="17" fill="#58666e" />
              <path d={`M4 35.500H${end - 4}`} stroke="#fff" strokeWidth="2" strokeDasharray="10 8" />
              <g transform={`translate(${end - 70} 38) scale(0.34)`}><Car body={tone[r.label]} /></g>
            </svg>
            <p className="text-xs text-slate-400">毎月 約{r.monthlyMan.toLocaleString("ja-JP")}万円{r.label !== "カーシェア" && "＋最初の車両代"}</p>
          </div>
        );
      })}
    </div>
  );
}
