"use client";

import { useState, useEffect, useRef } from "react";
import { sendGAEvent } from "@next/third-parties/google";
import { TOKYO_AREAS, findArea } from "@/lib/areaData";
import { calcPriceMetrics } from "@/lib/calculator";
import { DiagnosisInput } from "@/types";
import { priceBand } from "@/lib/analytics";
import PropertyTowers from "@/components/figures/PropertyTowers";

type Signal = "ok" | "warn" | "ng" | "na";

interface Props {
  input?: DiagnosisInput;
  safePrice?: number;
}

interface FormState {
  price:         string;
  sqm:           string;
  area:          string;
  buildingAge:   string;
  walkMinutes:   string;
  managementFee: string;
}

interface ResultState {
  price:         number;
  sqm:           number;
  managementFee: number;
  buildingAge:   number;
  walkMinutes:   number;
  area:          string;
}

/** GA4のシェア計測にだけ使う区分。画面では判定せず、数字の比較だけを見せる */
function getVerdict(signals: Signal[]): string {
  if (signals.includes("ng")) return "慎重に検討を";
  const warnCount = signals.filter((s) => s === "warn").length;
  if (warnCount >= 2) return "要確認項目あり";
  if (warnCount === 1) return "概ね良好・要確認あり";
  return "買い候補";
}

function calcFutureRatio(area: string, walkMinutes: number, buildingAge: number): number {
  const areaData = findArea(area);
  const avgPpm   = areaData?.avgPricePerSqm ?? 80;
  const areaAdj  = avgPpm >= 150 ? 0.05 : avgPpm >= 100 ? 0.02 : avgPpm >= 70 ? 0.00 : -0.03;
  const walkAdj  = walkMinutes <= 5 ? 0.04 : walkMinutes <= 10 ? 0.00 : walkMinutes <= 15 ? -0.03 : -0.07;
  const ageAdj   = buildingAge <= 5 ? 0.00 : buildingAge <= 15 ? -0.03 : buildingAge <= 25 ? -0.08 : -0.12;
  return Math.max(0.60, 0.82 + areaAdj + walkAdj + ageAdj);
}

const sortedAreas = [...TOKYO_AREAS].sort((a, b) => b.avgPricePerSqm - a.avgPricePerSqm);

export default function PropertyDiagnosis({ input, safePrice }: Props) {
  const [form, setForm] = useState<FormState>({
    price: "", sqm: "", area: "世田谷区",
    buildingAge: "", walkMinutes: "", managementFee: "",
  });
  const [result, setResult] = useState<ResultState | null>(null);
  const [localSafePrice, setLocalSafePrice] = useState<number | undefined>(undefined);
  const [copied, setCopied] = useState(false);
  const hasStarted = useRef(false);

  useEffect(() => {
    if (safePrice !== undefined) return;
    try {
      const stored = localStorage.getItem("30lab_safe_price");
      if (stored) setLocalSafePrice(parseInt(stored));
    } catch (_) {}
  }, [safePrice]);

  const effectiveSafePrice = safePrice ?? localSafePrice;

  const set = (key: keyof FormState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      if (!hasStarted.current) {
        hasStarted.current = true;
        sendGAEvent("event", "tool_start", { tool: "property_diagnosis" });
      }
      setForm((prev) => ({ ...prev, [key]: e.target.value }));
    };

  const handleDiagnose = () => {
    const priceNum = parseInt(form.price);
    const sqmNum   = parseInt(form.sqm);
    if (!priceNum || !sqmNum) return;

    setResult({
      price:         priceNum,
      sqm:           sqmNum,
      managementFee: parseFloat(form.managementFee) || 0,
      buildingAge:   parseInt(form.buildingAge) || 5,
      walkMinutes:   parseInt(form.walkMinutes) || 10,
      area:          form.area,
    });

    sendGAEvent("event", "diagnosis_run", { tool: "property_diagnosis", area: form.area, price_band: priceBand(priceNum) });
  };

  const isDisabled = !form.price || !form.sqm;

  // ── 計算 ─────────────────────────────────────────────────────────
  const areaData        = result ? findArea(result.area) : null;
  const pricePerSqm     = result ? result.price / result.sqm : null;
  const pricePerTsubo   = pricePerSqm ? Math.round(pricePerSqm * 3.3) : null;
  const areaAvgPerSqm   = areaData?.avgPricePerSqm ?? null;
  const areaAvgPerTsubo = areaAvgPerSqm ? Math.round(areaAvgPerSqm * 3.3) : null;
  const priceVsAvg      = pricePerSqm && areaAvgPerSqm
    ? ((pricePerSqm - areaAvgPerSqm) / areaAvgPerSqm) * 100 : null;

  const mgmtPerSqm = result && result.sqm > 0 && result.managementFee > 0
    ? Math.round((result.managementFee * 10000) / result.sqm) : null;

  const futureRatio = result
    ? calcFutureRatio(result.area, result.walkMinutes, result.buildingAge) : null;
  const futurePrice = result && futureRatio
    ? Math.round(result.price * futureRatio) : null;

  const metrics = result && input ? calcPriceMetrics(result.price, input) : null;

  // ── シグナル ──────────────────────────────────────────────────────
  const budgetSignal: Signal = (() => {
    if (!result || !effectiveSafePrice) return "na";
    if (result.price <= effectiveSafePrice)       return "ok";
    if (result.price <= effectiveSafePrice * 1.1) return "warn";
    return "ng";
  })();

  const priceSignal: Signal = (() => {
    if (priceVsAvg === null) return "na";
    if (priceVsAvg <= 5)  return "ok";
    if (priceVsAvg <= 20) return "warn";
    return "ng";
  })();

  const mgmtSignal: Signal = (() => {
    if (mgmtPerSqm === null) return "na";
    if (mgmtPerSqm <= 300) return "ok";
    if (mgmtPerSqm <= 400) return "warn";
    return "ng";
  })();

  const verdict = result ? getVerdict([budgetSignal, priceSignal, mgmtSignal]) : null;

  const inputCls = "w-full rounded-lg border border-slate-600 bg-slate-700 px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500";

  return (
    <div className="rounded-2xl border border-slate-700 bg-slate-800 overflow-hidden">
      {/* ヘッダー */}
      <div className="px-6 py-4 border-b border-slate-700 bg-slate-900/50">
        <h2 className="text-base font-bold text-white">気になる物件を診断する</h2>
        <p className="text-xs text-slate-400 mt-0.5">
          SUUMOなどで見つけた物件のスペックを入力 → 予算・割安感・管理費を即確認
        </p>
      </div>

      <div className={`px-6 py-5 space-y-4 ${result ? "tool-page" : ""}`}>
        {/* 入力フォーム */}
        <div className="tool-form tool-form-sticky space-y-4">
        <div className={`grid grid-cols-2 gap-3 ${result ? "" : "lg:grid-cols-4"}`}>
          {/* 物件価格 */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">
              物件価格（万円）<span className="text-red-400 ml-0.5">*</span>
            </label>
            <input
              type="number" value={form.price} onChange={set("price")}
              placeholder="例: 7500" min={100} step={100}
              className={inputCls}
            />
          </div>

          {/* 広さ */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">
              広さ（㎡）<span className="text-red-400 ml-0.5">*</span>
            </label>
            <input
              type="number" value={form.sqm} onChange={set("sqm")}
              placeholder="例: 70" min={20} step={1}
              className={inputCls}
            />
          </div>

          {/* エリア */}
          <div className="col-span-2 space-y-1">
            <label className="text-xs font-semibold text-slate-300">エリア（区）</label>
            <select
              value={form.area} onChange={set("area")}
              className={inputCls}
              style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='%2358636a' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3E%3C/svg%3E")`, backgroundPosition: "right 0.5rem center", backgroundRepeat: "no-repeat", backgroundSize: "1.5em 1.5em", paddingRight: "2.5rem", appearance: "none" }}
            >
              {sortedAreas.map((a) => (
                <option key={a.name} value={a.name}>
                  {a.name}（相場 {a.avgPricePerSqm}万円/㎡）
                </option>
              ))}
            </select>
          </div>

          {/* 築年数 */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">築年数（年）</label>
            <input
              type="number" value={form.buildingAge} onChange={set("buildingAge")}
              placeholder="例: 5" min={0} max={60}
              className={inputCls}
            />
          </div>

          {/* 駅徒歩 */}
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">駅徒歩（分）</label>
            <input
              type="number" value={form.walkMinutes} onChange={set("walkMinutes")}
              placeholder="例: 5" min={1} max={30}
              className={inputCls}
            />
          </div>

          {/* 管理費＋修繕積立金 */}
          <div className="col-span-2 space-y-1">
            <label className="text-xs font-semibold text-slate-300">
              管理費＋修繕積立金（万円/月）
            </label>
            <input
              type="number" value={form.managementFee} onChange={set("managementFee")}
              placeholder="例: 2.5（SUUMOに記載あり）" min={0} step={0.1}
              className={inputCls}
            />
          </div>
        </div>

        <button
          onClick={handleDiagnose}
          disabled={isDisabled}
          className="w-full bg-blue-600 hover:bg-blue-500 disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition-colors text-sm"
        >
          この物件を診断する
        </button>
        </div>

        {/* 診断結果 */}
        {result && futurePrice !== null && (
          <div className="space-y-5 border-t border-slate-700 pt-5 lg:border-t-0 lg:pt-0">
            <p className="text-xl font-black leading-snug text-white">
              {priceVsAvg === null
                ? "この物件を、10年後の推計と比べると"
                : Math.round(priceVsAvg) === 0
                  ? `${result.area}の平均と、ほぼ同じ価格。`
                  : <>{result.area}の平均より、<span className="inline-block">{Math.abs(Math.round(priceVsAvg))}%{priceVsAvg > 0 ? "高い" : "安い"}。</span></>}
            </p>
            <PropertyTowers
              price={result.price}
              areaPrice={areaAvgPerSqm ? areaAvgPerSqm * result.sqm : null}
              areaName={result.area}
              futurePrice={futurePrice}
              safePrice={effectiveSafePrice}
              walkMinutes={result.walkMinutes}
            />
            <dl className="divide-y divide-slate-700 border-y border-slate-700 text-sm">
              {[
                {
                  name: "毎月の支払い",
                  value: `${((metrics ? metrics.monthlyPayment : result.price * 0.9 * 0.0026) + result.managementFee).toFixed(1)}万円`,
                  note: result.managementFee > 0 ? `うち管理費・修繕積立金 ${result.managementFee}万円` : "管理費・修繕積立金は未入力のため含めていません",
                },
                ...(pricePerTsubo !== null && areaAvgPerTsubo !== null
                  ? [{ name: "坪単価", value: `${pricePerTsubo.toLocaleString()}万円`, note: `${result.area}の平均は${areaAvgPerTsubo.toLocaleString()}万円` }]
                  : []),
                ...(mgmtPerSqm !== null
                  ? [{ name: "管理費など（1㎡・月）", value: `${mgmtPerSqm.toLocaleString()}円`, note: "目安は250〜300円" }]
                  : []),
                ...(effectiveSafePrice
                  ? [{
                      name: "無理なく買える価格との差",
                      value: `${result.price > effectiveSafePrice ? "＋" : "−"}${Math.abs(result.price - effectiveSafePrice).toLocaleString()}万円`,
                      note: result.price > effectiveSafePrice ? "図の赤い部分" : "範囲に収まっています",
                    }]
                  : []),
              ].map((row) => (
                <div key={row.name} className="flex items-start justify-between gap-4 py-3">
                  <dt className="text-slate-200">{row.name}<span className="mt-0.5 block text-xs text-slate-400">{row.note}</span></dt>
                  <dd className="whitespace-nowrap text-lg font-extrabold tabular-nums text-white">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {/* モゲチェック アフィリエイトCTA */}
        {result && (
          <div className="rounded-2xl border border-blue-500/30 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex-1 space-y-1">
              <p className="text-xs font-bold text-blue-400 uppercase tracking-wide">PR</p>
              <p className="text-sm font-bold text-slate-100">
                この物件、実際に借りられる？金利は？— モゲチェックで無料確認
              </p>
              <p className="text-xs text-slate-400">
                複数の金融機関を一括比較。借入可能額・金利・月返済を最短3分・完全無料でチェック。
              </p>
            </div>
            <a
              href="https://px.a8.net/svt/ejp?a8mat=4AZGC3+F9J44Y+3SUE+15RCDE"
              rel="sponsored nofollow noopener"
              target="_blank"
              onClick={() => sendGAEvent("event", "affiliate_click", { link_name: "モゲチェック", page: "check" })}
              className="shrink-0 inline-block bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm px-5 py-2.5 rounded-xl text-center transition-colors"
            >
              無料で金利を確認する →
            </a>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img width={1} height={1} src="https://www12.a8.net/0.gif?a8mat=4AZGC3+F9J44Y+3SUE+15RCDE" alt="" style={{ display: "block" }} />
          </div>
        )}

        {/* シェアボタン */}
        {result && verdict && (
          <div className="space-y-2 pt-1">
            <p className="text-xs font-bold text-slate-400">結果をシェアして相談する</p>
            <div className="flex gap-2">
              {(() => {
                const loan = metrics ? metrics.monthlyPayment : result.price * 0.9 * 0.0026;
                const totalMonthly = loan + result.managementFee;
                const lines = [
                  `この物件どう思う？みんなの意見が聞きたい`,
                  ``,
                  `${result.area} ${result.price.toLocaleString()}万円 / ${result.sqm}㎡`,
                  `　築${result.buildingAge}年・徒歩${result.walkMinutes}分`,
                  ``,
                  pricePerTsubo !== null && priceVsAvg !== null
                    ? `坪単価 ${pricePerTsubo}万円（エリア相場比 ${priceVsAvg >= 0 ? "+" : ""}${Math.round(priceVsAvg)}%）`
                    : null,
                  `月々の実質負担：${totalMonthly.toFixed(1)}万円`,
                  futureRatio !== null
                    ? `10年後推定：購入価格の${Math.round(futureRatio * 100)}%`
                    : null,
                  ``,
                  `#マンション購入 #物件診断 #30Lab`,
                ].filter((l): l is string => l !== null).join("\n");

                const shareUrl = "https://30lab.vercel.app/check";

                return (
                  <>
                    <a
                      href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(lines)}&url=${encodeURIComponent(shareUrl)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => sendGAEvent("event", "property_share_click", { platform: "x", verdict })}
                      className="flex-1 flex items-center justify-center gap-1.5 bg-black hover:bg-gray-800 text-white text-xs font-bold py-2.5 rounded-xl transition-colors"
                    >
                      <span>𝕏</span> でシェア
                    </a>
                    <a
                      href={`https://line.me/R/msg/text/?${encodeURIComponent(lines + "\n" + shareUrl)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => sendGAEvent("event", "property_share_click", { platform: "line", verdict })}
                      className="flex-1 flex items-center justify-center gap-1.5 bg-[#06C755] hover:bg-[#05b34c] text-white text-xs font-bold py-2.5 rounded-xl transition-colors"
                    >
                      LINE
                    </a>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(shareUrl).then(() => {
                          setCopied(true);
                          setTimeout(() => setCopied(false), 2000);
                        });
                        sendGAEvent("event", "property_share_click", { platform: "copy", verdict });
                      }}
                      className="flex-1 flex items-center justify-center gap-1.5 bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-bold py-2.5 rounded-xl transition-colors"
                    >
                      {copied ? "✓ コピー済" : "URLコピー"}
                    </button>
                  </>
                );
              })()}
            </div>
          </div>
        )}

        <p className="text-xs text-slate-400">
          ※ 診断結果は公開情報をもとにした推計です。実際の価格変動・費用を保証するものではありません。
        </p>
      </div>
    </div>
  );
}
