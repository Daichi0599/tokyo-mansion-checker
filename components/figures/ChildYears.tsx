import { LyingBaby, Person } from "./People";

const GROUND = 128;
const P = 360 / 22;
const S = 0.7;
const tone = (age: number) => (age < 6 ? "#9dbfd4" : age < 12 ? "#7fa9c3" : age < 18 ? "#3b749b" : "#1f4a66");

/** 0歳から21歳までの背丈と、その1年にかかるお金。棒1本が1年分 */
export default function ChildYears({ yearly, now }: { yearly: number[]; now: number }) {
  const max = Math.max(...yearly, 1);
  const peak = yearly.indexOf(Math.max(...yearly));
  const unit = 96 / max;
  const ph = yearly[peak] * unit;
  return (
    <svg viewBox="0 0 360 270" role="img" aria-label={`1年にかかるお金は、${yearly.map((v, a) => `${a}歳${Math.round(v)}万円`).join("、")}`} className="block h-auto w-full">
      <LyingBaby x={17} y={GROUND} w={32} />
      <Person x={3.4 * P} y={GROUND} h={96 * S} heads={4.8} shirt="#d9b08c" />
      <Person x={7.3 * P} y={GROUND} h={122 * S} heads={5.8} shirt="#9dbfd4" bag="#8a4a3c" />
      <Person x={10.4 * P} y={GROUND} h={139 * S} heads={6.1} shirt="#d9b08c" pants="#2f5f80" />
      <Person x={13.7 * P} y={GROUND} h={159 * S} heads={6.7} shirt="#2f3a41" pants="#2f3a41" bag="#3b749b" />
      <Person x={16.7 * P} y={GROUND} h={170 * S} heads={7} shirt="#7fa9c3" pants="#4a5960" bag="#1f4a66" />
      <Person x={20 * P} y={GROUND} h={171 * S} heads={7.1} shirt="#3b749b" pants="#2f3a41" />
      {yearly.map((v, age) => (
        <rect key={age} x={age * P + 1} y={GROUND + 21} width={P - 2} height={Math.max(v * unit, 1)} fill={tone(age)} fillOpacity={age < now ? 0.3 : 1} />
      ))}
      <path d={`M0 ${GROUND + 1}H360`} stroke="#1b2328" strokeWidth="2.5" />
      <path d={`M0 ${GROUND + 20}H360`} stroke="#7d8b93" strokeWidth="1" />
      {[0, 3, 6, 9, 12, 15, 18, 21].map((age) => (
        <text key={age} x={Math.min(Math.max((age + 0.5) * P, 13), 345)} y={GROUND + 15} textAnchor="middle" fontSize="11.5" fontWeight="700" fill="#1b2328">{age}歳</text>
      ))}
      <rect x={peak * P} y={GROUND + 20} width={P} height={ph + 2} fill="none" stroke="#ab372d" strokeWidth="2" />
      <text x={Math.min(Math.max((peak + 0.5) * P, 48), 312)} y={GROUND + ph + 38} textAnchor="middle" fontSize="15" fontWeight="800" fill="#ab372d">{peak}歳の1年 {Math.round(yearly[peak])}万円</text>
    </svg>
  );
}

/** 進路3つの、1年ごとの重さを帯の太さで並べる図。面積がその進路の総額 */
export function SchoolRoutes({ routes }: { routes: { name: string; yearly: number[]; selected: boolean }[] }) {
  const unit = 44 / Math.max(...routes.flatMap((r) => r.yearly), 1);
  return (
    <figure>
      <figcaption className="text-base font-extrabold text-white">進路で、どれだけ変わる？</figcaption>
      <div className="mt-2 space-y-3">
        {routes.map((r) => (
          <div key={r.name}>
            <p className="flex items-baseline justify-between gap-2 text-slate-100">
              <span className={`text-sm ${r.selected ? "font-extrabold" : "font-medium"}`}>{r.name}</span>
              <span className="whitespace-nowrap"><strong className="text-2xl font-extrabold tabular-nums">{Math.round(r.yearly.reduce((a, b) => a + b, 0)).toLocaleString("ja-JP")}</strong><span className="text-xs">万円</span></span>
            </p>
            <svg viewBox="0 0 360 46" aria-hidden="true" className="block h-auto w-full">
              {r.yearly.map((v, age) => <rect key={age} x={age * P + 0.8} y={45 - v * unit} width={P - 1.6} height={Math.max(v * unit, 1)} fill={r.selected ? tone(age) : "#cfdfe8"} />)}
              <path d="M0 45.5H360" stroke="#7d8b93" />
            </svg>
          </div>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-xs text-slate-400"><span>0歳</span><span>6歳</span><span>12歳</span><span>18歳</span><span>21歳</span></div>
      <p className="mt-2 text-xs leading-relaxed text-slate-400">1人分。棒の高さが、その1年にかかるお金です。保育園・習い事・大学・受験の条件は、選んだ内容に揃えています。</p>
    </figure>
  );
}
