"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import type { LifeProfile } from "@/types/lifePlan";
import { consumePlanCompletionPending, useLifeProfile, saveLifeProfile, isLifeProfileCalculable } from "@/lib/lifePlan";
import { buildScenarios, findWorstScenario, householdAnnualNetBonus } from "@/lib/lifePlan/scenarios";
import { buildRecommendations } from "@/lib/lifePlan/recommendations";
import { buildSafePlan } from "@/lib/lifePlan/safePlan";
import { trackPlanEvent } from "@/lib/analytics";
import HouseholdTowers, { scenarioName } from "@/components/figures/HouseholdTowers";
import ScenarioComparison from "@/components/lifePlan/ScenarioComparison";
import RecommendationList from "@/components/lifePlan/RecommendationList";
import PlanEditPanel from "@/components/lifePlan/PlanEditPanel";
import WealthProjectionSection from "@/components/lifePlan/WealthProjectionSection";
import CalculationNotes from "@/components/lifePlan/CalculationNotes";
import AffiliateCta from "@/components/AffiliateCta";
import ResultSectionTracker from "@/components/lifePlan/ResultSectionTracker";

const DETAIL_TOOLS: { tool: "mansion" | "check" | "birth" | "child" | "car"; href: string; icon: string; label: string }[] = [
  { tool: "mansion", href: "/mansion?from=plan", icon: "", label: "マンション購入診断" },
  { tool: "check", href: "/check?from=plan", icon: "", label: "物件診断" },
  { tool: "birth", href: "/birth?from=plan", icon: "", label: "出産費用シミュレーター" },
  { tool: "child", href: "/child?from=plan", icon: "", label: "子育て費用試算" },
  { tool: "car", href: "/car?from=plan", icon: "", label: "車コスト診断" },
];

export default function PlanResultPage() {
  // useSyncExternalStore経由でlocalStorageを購読する。setStateをuseEffect内で
  // 呼ばずに済むため react-hooks/set-state-in-effect を踏まず、かつ
  // SSR/初回ハイドレーションでは常にundefined（読み込み中）を返すためハイドレーション不整合も起きない。
  const profile = useLifeProfile();

  const calculationsReady = profile ? isLifeProfileCalculable(profile) : false;
  const scenarios = useMemo(
    () => (profile && isLifeProfileCalculable(profile) ? buildScenarios(profile) : null),
    [profile]
  );
  const worst = useMemo(() => (scenarios ? findWorstScenario(scenarios) : null), [scenarios]);
  const recommendations = useMemo(
    () => (profile && scenarios ? buildRecommendations(profile, scenarios) : []),
    [profile, scenarios]
  );
  const safePlan = useMemo(
    () => (profile && isLifeProfileCalculable(profile) ? buildSafePlan(profile) : null),
    [profile]
  );
  const safeScenarios = useMemo(
    () => (safePlan ? buildScenarios(safePlan.profile) : null),
    [safePlan]
  );

  useEffect(() => {
    if (profile && scenarios && consumePlanCompletionPending()) {
      const includedTopics = [
        profile.housing.intent !== "none" ? "housing" : null,
        profile.family.children > 0 ? "family" : null,
        profile.car.plan !== "none" ? "car" : null,
      ]
        .filter(Boolean)
        .join(",");
      trackPlanEvent("plan_complete", { entry_intent: profile.entryIntent, included_topics: includedTopics });
    }
  }, [profile, scenarios]);

  // loading中（undefined）はローディング表示、明示的にnull（データ不足）は案内表示
  if (profile === undefined) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
        <p className="text-slate-400 text-sm">読み込み中…</p>
      </div>
    );
  }

  if (profile && !calculationsReady) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center px-4">
        <div className="max-w-md text-center space-y-4">
          <p className="text-lg font-black text-white">保存データを更新する必要があります</p>
          <p className="text-sm text-slate-400">
            古い入力データを安全に計算できませんでした。入力画面を開くと、不足項目を初期値で補って続けられます。
          </p>
          <Link href="/plan" className="inline-block bg-blue-600 hover:bg-blue-500 text-white font-bold px-6 py-3 rounded-xl">
            入力内容を確認する →
          </Link>
        </div>
      </div>
    );
  }

  if (!profile || !scenarios || !worst || !safePlan || !safeScenarios) {
    return (
      <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center px-4">
        <div className="max-w-md text-center space-y-4">
          <p className="text-lg font-black text-white">まだプランが作成されていません</p>
          <p className="text-sm text-slate-400">
            結果を見るには、先に「わが家のプラン」で条件を入力してください。
          </p>
          <Link
            href="/plan"
            className="inline-block bg-blue-600 hover:bg-blue-500 text-white font-bold px-6 py-3 rounded-xl transition-colors"
          >
            わが家のプランを作る →
          </Link>
        </div>
      </div>
    );
  }

  const handleProfileChange = (next: LifeProfile, fieldGroup: "household" | "housing" | "family" | "car") => {
    // saveLifeProfile が useLifeProfile の購読者に変更通知するため、
    // ローカルstateを別途更新する必要はない
    saveLifeProfile(next);
    trackPlanEvent("scenario_change", { field_group: fieldGroup });
  };

  const annualNetBonus = householdAnnualNetBonus(profile);

  // スマホでは折りたたみ、PCでは図の右に出す
  const breakdown = (
      <div className="mt-2 grid gap-x-8 gap-y-5 sm:grid-cols-2">
        {scenarios.map((s) => (
          <dl key={s.id}>
            <div className="flex justify-between border-b border-slate-600 py-1.5 font-bold text-white">
              <dt>{s.label}</dt>
              <dd className="tabular-nums">手取り {s.monthlyIncome}万円</dd>
            </div>
            {s.costs.filter((c) => c.amount > 0).map((c) => (
              <div key={c.label} className="flex justify-between py-1 text-slate-300">
                <dt>{c.label}</dt>
                <dd className="tabular-nums">{Math.round(c.amount * 10) / 10}万円</dd>
              </div>
            ))}
          </dl>
        ))}
      </div>
  );

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <div className="page-w px-4 py-8 space-y-6">
        <nav className="flex items-center gap-1.5 text-sm text-slate-400">
          <Link href="/" className="hover:text-blue-300">ホーム</Link>
          <span>/</span>
          <Link href="/plan" className="hover:text-blue-300">わが家のプラン</Link>
          <span>/</span>
          <span className="text-slate-200">結果</span>
        </nav>

        <ResultSectionTracker section="scenarios">
          <section className="space-y-3">
            <h1 className="text-2xl font-black leading-snug text-white lg:text-4xl lg:leading-tight">
              <span className="block">{scenarios.length === 1 ? (profile.car.plan === "none" ? "いまの暮らしは、" : "車の費用も入れると、") : <>{worst.monthlyBalance < 0 ? "いちばん苦しいのは" : "いちばん余裕が少ないのは"}<span className="inline-block">{scenarioName(worst)}。</span></>}</span>
              {worst.monthlyBalance < 0
                ? <span className="block text-red-400">毎月{-worst.monthlyBalance}万円足りない。</span>
                : <span className="block">{scenarios.length > 1 && "それでも"}毎月{worst.monthlyBalance}万円残る。</span>}
            </h1>
            <div className="space-y-3 lg:grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:items-start lg:gap-x-12 lg:space-y-0 lg:pt-4">
            <HouseholdTowers scenarios={scenarios} />
            <div className="hidden text-sm lg:block">{breakdown}</div>
            <details className="text-sm lg:hidden">
              <summary className="cursor-pointer font-bold text-blue-400">費目ごとの金額を見る</summary>
              {breakdown}
            </details>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              残りは、手取り月収から住居費・生活費・車・積立などを引いた額です。手取りは年収帯ごとの概算で、
              {annualNetBonus > 0 ? `ボーナス（手取りで年 約${annualNetBonus}万円）は含めていません。` : "ボーナスは含めていません。"}
            </p>
            {scenarios.flatMap((s) => s.notes.map((note) => (
              <p key={`${s.id}-${note}`} className="text-xs leading-relaxed text-slate-400"><strong>{s.label}：</strong>{note}</p>
            )))}
          </section>
        </ResultSectionTracker>

        <div className="space-y-6 lg:grid lg:grid-cols-2 lg:items-start lg:gap-12 lg:space-y-0 lg:py-6">
        <ResultSectionTracker section="comparison">
          <ScenarioComparison wishScenarios={scenarios} safePlan={safePlan} safeScenarios={safeScenarios} />
        </ResultSectionTracker>

        <ResultSectionTracker section="wealth">
          <WealthProjectionSection profile={profile} safePlan={safePlan ?? undefined} />
        </ResultSectionTracker>
        </div>

        <ResultSectionTracker section="recommendations">
          <RecommendationList recommendations={recommendations} />
        </ResultSectionTracker>

        <ResultSectionTracker section="edit">
          <PlanEditPanel profile={profile} onChange={handleProfileChange} />
        </ResultSectionTracker>

        <ResultSectionTracker section="detail_tools">
          <section className="space-y-3">
            <h2 className="text-lg font-black text-white">詳細な診断へ</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {DETAIL_TOOLS.filter((t) =>
                (t.tool === "mansion" || t.tool === "check")
                  ? profile.entryIntent === "housing" || profile.housing.intent !== "none"
                  : (t.tool === "birth" || t.tool === "child")
                    ? profile.entryIntent === "family" || profile.family.children > 0
                    : profile.entryIntent === "car" || profile.car.plan !== "none"
              ).map((t) => (
                <Link
                  key={t.tool}
                  href={t.href}
                  onClick={() => trackPlanEvent("detail_tool_open", { tool: t.tool, source: "plan_result" })}
                  className="flex flex-col items-center gap-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-4 hover:border-slate-500 transition-colors"
                >
                  <span className="text-2xl">{t.icon}</span>
                  <span className="text-xs font-semibold text-slate-300 text-center">{t.label}</span>
                </Link>
              ))}
            </div>
          </section>
        </ResultSectionTracker>

        {profile.housing.intent !== "none" && (
          <ResultSectionTracker section="affiliate">
            <section className="pt-2">
              <AffiliateCta
                program="hikkoshi"
                page="plan-result"
                heading="購入が具体化したあとで大丈夫"
                title="引っ越し費用も、1社だけで決めずに比べる"
                note="物件が決まってから使うサービスです。今すぐ申し込む必要はありません。時期が来たら、最大10社の見積もりを同じ条件で比較できます。"
                cta="引っ越し料金を無料で比較する →"
              />
            </section>
          </ResultSectionTracker>
        )}

        <CalculationNotes />
      </div>
    </div>
  );
}
