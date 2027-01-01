import type { PhaseBreakdown } from "@/lib/childCost";
import { LyingBaby, Person } from "./People";

const PX = 360 / 22;
const GROUND = 142;
/** 各時期の開始年齢と年数。lib/childCost.ts の並び（0〜5・6〜11・12〜17・18〜21歳）に対応 */
const SPANS = [[0, 6], [6, 6], [12, 6], [18, 4]] as const;
const TONES = ["#9dbfd4", "#7fa9c3", "#3b749b", "#1f4a66"];
/** 身長（cm）の目安。図では1cm＝0.72で描く */
const S = 0.72;

/** 子どもの成長と、その年齢で1年にかかるお金。柱の面積がその時期の合計になる */
export default function GrowthChart({ phases, jukenMan = 0 }: { phases: PhaseBreakdown[]; jukenMan?: number }) {
  const yearly = phases.map((p, i) => p.costPerChild / SPANS[i][1]);
  const unit = 110 / Math.max(...yearly, 1);
  return (
    <figure>
      <figcaption className="text-base font-extrabold text-white">何歳のときに、いちばんかかる？</figcaption>
      <svg viewBox="0 0 360 304" role="img" aria-label={phases.map((p, i) => `${p.ageRange}は合計${Math.round(p.costPerChild)}万円、年${Math.round(yearly[i])}万円`).join("。")} className="mt-2 block h-auto w-full">
        {[50, 100, 150].map((cm) => (
          <g key={cm}>
            <path d={`M0 ${GROUND - cm * S}H360`} stroke="#d3dde3" strokeDasharray="2 4" />
            <text x="1" y={GROUND - cm * S - 3} fontSize="10" fill="#55626a">{cm}cm</text>
          </g>
        ))}
        <LyingBaby x={20} y={GROUND} w={60 * S * 0.8} />
        <Person x={3.4 * PX} y={GROUND} h={96 * S} heads={4.8} shirt="#d9b08c" />
        <Person x={7.300 * PX} y={GROUND} h={122 * S} heads={5.8} shirt="#9dbfd4" bag="#8a4a3c" />
        <Person x={10.400 * PX} y={GROUND} h={139 * S} heads={6.1} shirt="#d9b08c" pants="#2f5f80" />
        <Person x={13.700 * PX} y={GROUND} h={159 * S} heads={6.7} shirt="#2f3a41" pants="#2f3a41" bag="#3b749b" />
        <Person x={16.700 * PX} y={GROUND} h={170 * S} heads={7} shirt="#7fa9c3" pants="#4a5960" bag="#1f4a66" />
        <Person x={20 * PX} y={GROUND} h={171 * S} heads={7.1} shirt="#3b749b" pants="#2f3a41" />
        <path d={`M0 ${GROUND}H360`} stroke="#1b2328" strokeWidth="2.5" />
        {phases.map((p, i) => {
          const [from, span] = SPANS[i];
          const x = from * PX;
          const w = span * PX;
          const h = yearly[i] * unit;
          const mid = x + w / 2;
          return (
            <g key={p.label}>
              <rect x={x + 1} y={GROUND + 2} width={w - 2} height={h} fill={TONES[i]} />
              <text x={mid} y={GROUND + h + 20} textAnchor="middle" fontSize="17" fontWeight="800" fill="#1b2328">{Math.round(p.costPerChild).toLocaleString("ja-JP")}<tspan fontSize="11">万円</tspan></text>
              <text x={mid} y={GROUND + h + 35} textAnchor="middle" fontSize="11.500" fill="#3a464d">{p.ageRange}</text>
            </g>
          );
        })}
      </svg>
      <p className="mt-2 text-xs leading-relaxed text-slate-400">青い部分が深いほど、1年あたりの負担が重い時期です。1人分で、習い事の費用は含めていません。{jukenMan > 0 && `6〜11歳には、中学受験の塾代${jukenMan}万円が入っています。`}</p>
    </figure>
  );
}
