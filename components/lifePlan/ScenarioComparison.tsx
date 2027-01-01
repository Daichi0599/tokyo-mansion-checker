import type { ScenarioSnapshot } from "@/lib/lifePlan/scenarios";
import HouseholdTowers from "@/components/figures/HouseholdTowers";
import type { SafePlanResult } from "@/lib/lifePlan/safePlan";

interface Props {
  wishScenarios: ScenarioSnapshot[];
  safePlan: SafePlanResult;
  safeScenarios: ScenarioSnapshot[];
}

export default function ScenarioComparison({ wishScenarios, safePlan, safeScenarios }: Props) {
  const wishWorst = wishScenarios.reduce((w, s) => (s.monthlyBalance < w.monthlyBalance ? s : w), wishScenarios[0]);
  const safeWorst = safeScenarios.reduce((w, s) => (s.monthlyBalance < w.monthlyBalance ? s : w), safeScenarios[0]);
  const noAdjustment = safePlan.adjustments.length === 0;

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-black text-white">希望プランと安全プラン</h2>
        <p className="text-sm text-slate-400 mt-1">
          {noAdjustment
            ? wishWorst.monthlyBalance < 0
              ? "この赤字は、車や住宅の見直しでは埋まりません。家賃・生活費・積立額の見直しが必要です。"
              : "希望プランのまま、すべての時点で赤字は出ていません。"
            : `希望プランで赤字が出る時点があったため、車・住宅価格の順に自動で調整した安全プランと比較します。頭金・子どもの人数・出産や教育の方針は価値観に関わるため変更していません。${safeWorst.monthlyBalance < 0 ? "調整しても赤字が残るため、家賃・生活費・積立額の見直しも必要です。" : ""}`}
        </p>
      </div>

      {!noAdjustment && <div className="mx-auto max-w-sm">
        <HouseholdTowers
          scenarios={[wishWorst, safeWorst]}
          names={[`希望（${wishWorst.label}）`, `安全（${safeWorst.label}）`]}
        />
      </div>}

      {!noAdjustment && (
        <div className="bg-slate-800/60 rounded-xl border border-slate-700 p-4 space-y-1">
          <p className="text-xs font-bold text-slate-300">安全プランでの調整内容</p>
          {safePlan.adjustments.map((a) => (
            <p key={a} className="text-sm text-slate-400">・{a}</p>
          ))}
        </div>
      )}
    </div>
  );
}
