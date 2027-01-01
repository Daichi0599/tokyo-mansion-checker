import type { BirthResult } from "@/lib/childCost";
import { LyingBaby, Person } from "./People";

const GROUND = 150;
const COL = 90;

/** 妊娠から1歳ごろまで、お金が出る時期と入る時期を成長と並べた図。柱の高さは金額に比例 */
export default function BirthTimeline({ result, leaveMonths }: { result: BirthResult; leaveMonths: number }) {
  const stages = [
    { name: "妊娠中から", sub: "ギフト・健診補助", into: result.gifts, out: 0 },
    { name: "出産", sub: "一時金と費用", into: result.lumpSum, out: result.grossCost },
    { name: "産後すぐ", sub: "出産手当金", into: result.maternityAllowance, out: 0 },
    { name: "育休中", sub: `給付金・${leaveMonths}か月分`, into: result.parentalLeaveBenefit, out: 0 },
  ];
  const max = Math.max(...stages.flatMap((s) => [s.into, s.out]), 1);
  const unit = 104 / max;
  const depth = result.grossCost * unit;
  const textY = GROUND + Math.max(depth + 22, 24) + 14;
  return (
    <figure>
      <figcaption className="text-base font-extrabold text-white">お金は、いつ出て、いつ入る？</figcaption>
      <svg viewBox={`0 0 360 ${textY + 22}`} role="img" aria-label={stages.map((s) => `${s.name}に${s.into ? `入るお金${s.into}万円` : ""}${s.out ? `、出るお金${s.out}万円` : ""}${!s.into && !s.out ? "入るお金は計算していません" : ""}`).join("。")} className="mt-2 block h-auto w-full">
        {stages.map((s, i) => {
          const x = i * COL;
          const bar = x + 55;
          const up = s.into * unit;
          return (
            <g key={s.name}>
              {s.into > 0 && (
                <>
                  <rect x={bar} y={GROUND - up} width="28" height={up} fill="#3b749b" />
                  <text x={bar + 14} y={GROUND - up - 6} textAnchor="middle" fontSize="15" fontWeight="800" fill="#265779">＋{s.into.toLocaleString("ja-JP")}</text>
                </>
              )}
              {s.out > 0 && (
                <>
                  <rect x={bar} y={GROUND + 2} width="28" height={s.out * unit} fill="#ab372d" />
                  <text x={bar + 14} y={GROUND + s.out * unit + 18} textAnchor="middle" fontSize="15" fontWeight="800" fill="#ab372d">−{s.out.toLocaleString("ja-JP")}</text>
                </>
              )}
              <text x={x + 46} y={textY} textAnchor="middle" fontSize="13" fontWeight="800" fill="#1b2328">{s.name}</text>
              <text x={x + 46} y={textY + 16} textAnchor="middle" fontSize="10.500" fill="#55626a">{s.sub}</text>
            </g>
          );
        })}
        <path d={`M0 ${GROUND}H360`} stroke="#1b2328" strokeWidth="2.5" />
        <Person x={28} y={GROUND - 1} h={84} shirt="#d9b08c" hair="bob" belly />
        <Person x={COL + 28} y={GROUND - 1} h={84} shirt="#d9b08c" hair="bob" holding />
        <LyingBaby x={COL * 2 + 27} y={GROUND - 1} w={38} />
        <Person x={COL * 3 + 18} y={GROUND - 1} h={88} />
        <Person x={COL * 3 + 42} y={GROUND - 1} h={38} heads={4.2} shirt="#9dbfd4" />
      </svg>
      <p className="mt-2 text-xs leading-relaxed text-slate-400">単位は万円。給付金は申請のあとに振り込まれるので、実際の入金は休み始めて2〜3か月後からが目安です。</p>
    </figure>
  );
}
