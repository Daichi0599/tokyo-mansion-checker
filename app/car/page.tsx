"use client";

import { CarAnatomy, CarRoads } from "@/components/figures/CarFigures";
import ParkingMonth from "@/components/figures/ParkingMonth";
import ToolHero from "@/components/ToolHero";
import { CAR_FAQ } from "@/lib/toolFaq";

import { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { sendGAEvent } from "@next/third-parties/google";
import AffiliateCta from "@/components/AffiliateCta";
import { calculate, getDiagnosisComment, type CarInputs } from "@/lib/carCost";
import { useLifeProfile, saveLifeProfile, createDefaultProfile, toCarInputs, applyCarResultToProfile } from "@/lib/lifePlan";
import { trackPlanEvent } from "@/lib/analytics";

/* ───────────────────────────────────────────
   サブコンポーネント
─────────────────────────────────────────── */

function LogicPoint({ title, desc }: { title: string; desc: string }) {
  return (
    <div className="flex items-start gap-3">
      <div>
        <p className="text-sm font-bold text-slate-200">{title}</p>
        <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-slate-700 last:border-0">
      <button
        className="w-full flex items-start justify-between gap-3 py-4 text-left"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span className="text-sm font-semibold text-slate-200 leading-relaxed">{q}</span>
        <span className={`shrink-0 text-slate-500 transition-transform duration-200 ${open ? "rotate-180" : ""}`}>▼</span>
      </button>
      {open && <p className="text-sm text-slate-400 leading-relaxed pb-4 pr-6">{a}</p>}
    </div>
  );
}

function SelectField({
  label,
  sublabel,
  value,
  onChange,
  options,
}: {
  label: string;
  sublabel?: string;
  value: number;
  onChange: (v: number) => void;
  options: { value: number; label: string }[];
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-bold text-slate-200">
        {label}
        {sublabel && <span className="ml-1.5 text-xs font-normal text-slate-500">{sublabel}</span>}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full border border-slate-600 rounded-xl px-4 py-3 text-sm text-white bg-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  );
}

/* ───────────────────────────────────────────
   メインページ
─────────────────────────────────────────── */


function CarPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fromPlan = searchParams.get("from") === "plan";

  const DEFAULT_CAR_INPUTS: CarInputs = { usageDaysPerMonth: 4, hoursPerUse: 3, parkingFeeMan: 2 };
  // ユーザーが一度でも入力を変更したらmanualInputsに確定値が入り、以降はLifeProfile側の
  // 変更で上書きされない。未編集の間は「わが家のプラン」保存済みの値を初期値として表示する
  // （setStateをeffect内で呼ばずに導出するため、プロフィール読み込み前後で余計な再描画が起きない）。
  const [manualInputs, setManualInputs] = useState<CarInputs | null>(null);
  const [opened, setOpened] = useState(false);
  const hasStarted = useRef(false);
  const [mansionIncome, setMansionIncome] = useState<number | null>(null);
  const profile = useLifeProfile();
  const inputs = manualInputs ?? (profile ? toCarInputs(profile) : DEFAULT_CAR_INPUTS);
  // 図は選ぶたびに動かす。ボタンは、内訳と次の行動を開くときだけ使う
  const results = calculate(inputs);
  const perMonth = (label: string) => (Math.round((results.find((r) => r.label === label)?.totalMan ?? 0) / 12) / 10).toFixed(1);

  const handleInputChange = <K extends keyof CarInputs>(key: K, value: CarInputs[K]) => {
    if (!hasStarted.current) {
      hasStarted.current = true;
      sendGAEvent("event", "tool_start", { tool: "car_diagnosis" });
    }
    setManualInputs({ ...inputs, [key]: value });
  };

  useEffect(() => {
    try {
      const saved = localStorage.getItem("30lab_diagnosis_input");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.annualIncome === "number") {
          setMansionIncome(parsed.annualIncome);
        }
      }
    } catch (_) {}
  }, []);

  const handleDiagnose = () => {
    setOpened(true);
    sendGAEvent("event", "diagnosis_run", {
      page: "car",
      usage_days: inputs.usageDaysPerMonth,
      hours_per_use: inputs.hoursPerUse,
      parking_fee_man: inputs.parkingFeeMan,
      recommended: results.find((x) => x.isRecommended)?.label ?? "unknown",
    });
    // 「わが家のプラン」経由で来た場合のみ、再診断結果を自動でプランへ書き戻す。
    // それ以外（検索流入など）では、既存のプランを黙って上書きしない。
    if (fromPlan && profile) {
      saveLifeProfile(applyCarResultToProfile(profile, inputs, results.find((x) => x.isRecommended)?.label));
      trackPlanEvent("plan_sync_writeback", { tool: "car" });
    }
    setTimeout(() => document.getElementById("car-result")?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
  };

  const handleBridgeToPlan = () => {
    const recommended = results.find((r) => r.isRecommended);
    const base = profile ?? createDefaultProfile("all");
    saveLifeProfile(applyCarResultToProfile(base, inputs, recommended?.label));
    trackPlanEvent("detail_tool_bridge", { tool: "car" });
    router.push("/plan");
  };

  const comment = getDiagnosisComment(results, inputs);

  return (
    <>
      {/* 構造化データは app/car/layout.tsx（サーバー側）から出している */}
      <div className="min-h-screen bg-slate-900 text-white">
      {/* ブレッドクラム */}
      <div className="bg-slate-800 border-b border-slate-700">
        <div className="page-w px-4 py-3 flex items-center gap-2 text-xs text-slate-400">
          <Link href="/" className="hover:text-slate-300 transition-colors">ホーム</Link>
          <span>/</span>
          <span>車コスト診断</span>
        </div>
      </div>

      {fromPlan && profile && (
        <div className="page-w px-4 pt-4">
          <div className="flex items-center justify-between gap-3 bg-indigo-500/10 border border-indigo-500/30 rounded-xl px-4 py-2.5">
            <p className="text-xs text-indigo-300">『わが家のプラン』の内容を表示しています</p>
            <Link href="/plan/result" className="text-xs font-bold text-indigo-300 hover:text-indigo-200 shrink-0 whitespace-nowrap">
              プランに戻る →
            </Link>
          </div>
        </div>
      )}

      <ToolHero
        tool="car"
        title={<>都内で車は持つべき？<br /><span className="text-blue-400">乗るのは、月{inputs.usageDaysPerMonth}日。</span></>}
        figure={<ParkingMonth days={inputs.usageDaysPerMonth} />}
        answers={[
          { label: "カーシェアなら月", value: perMonth("カーシェア"), unit: "万円" },
          { label: "中古車を持つと月", value: perMonth("中古車購入"), unit: "万円" },
        ]}
        choices={[
          { label: "月に何日乗る？", value: inputs.usageDaysPerMonth, onChange: (v: number) => handleInputChange("usageDaysPerMonth", v), options: [[2, "2日"], [4, "4日"], [8, "8日"], [12, "12日"], [20, "20日"]] },
          { label: "駐車場は月いくら？", value: inputs.parkingFeeMan, onChange: (v: number) => handleInputChange("parkingFeeMan", v), options: [[0, "なし"], [1, "1万"], [2, "2万"], [3, "3万"], [5, "5万"]] },
        ]}
        note="青いマスが車に乗る日で、残りは駐車場に停めたままの日です。金額は、車の購入費も含めた10年の総額を1か月分にならしたもの。"
      />

      <div className="page-w tool-page px-4 py-8 space-y-8">

        {/* ─── 入力フォーム ─── */}
        <section className="tool-form tool-form-sticky bg-slate-800 rounded-2xl border border-slate-700 p-6 space-y-5">
          <div>
            <h2 className="text-base font-extrabold text-white">使い方を細かく合わせる</h2>
          </div>

          <div className="space-y-4">
            <SelectField
              label="月の利用日数"
              sublabel="外出・お出かけに車を使う日数"
              value={inputs.usageDaysPerMonth}
              onChange={(v) => handleInputChange("usageDaysPerMonth", v)}
              options={[
                { value: 2, label: "2日（週1未満）" },
                { value: 4, label: "4日（週1程度）" },
                { value: 8, label: "8日（週2程度）" },
                { value: 12, label: "12日（週3程度）" },
                { value: 16, label: "16日（週4程度）" },
                { value: 20, label: "20日（ほぼ毎日）" },
              ]}
            />
            <SelectField
              label="1回あたり平均利用時間"
              sublabel="1回の外出で車を使う平均時間"
              value={inputs.hoursPerUse}
              onChange={(v) => handleInputChange("hoursPerUse", v)}
              options={[
                { value: 2, label: "2時間（近場の買い物など）" },
                { value: 3, label: "3時間（ショッピングモールなど）" },
                { value: 4, label: "4時間（半日外出）" },
                { value: 6, label: "6時間（終日ドライブ）" },
              ]}
            />
            <SelectField
              label="月の駐車場代"
              sublabel="自宅・マンション駐車場の費用"
              value={inputs.parkingFeeMan}
              onChange={(v) => handleInputChange("parkingFeeMan", v)}
              options={[
                { value: 0, label: "0万円（なし・無料）" },
                { value: 1, label: "1万円" },
                { value: 2, label: "2万円" },
                { value: 3, label: "3万円" },
                { value: 4, label: "4万円" },
                { value: 5, label: "5万円" },
              ]}
            />
          </div>

          <button
            onClick={handleDiagnose}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-extrabold py-4 rounded-xl transition-colors text-base"
          >
            内訳と、手放すときの話を見る
          </button>
        </section>

        <section className="space-y-6">
          <h2 className="text-xl font-extrabold text-white">10年でいくら走る？</h2>
          <CarRoads results={results} />
          <CarAnatomy parkingFeeMan={inputs.parkingFeeMan} />
        </section>

        {/* ─── 内訳 ─── */}
        {opened && (
          <div id="car-result" className="scroll-mt-6 space-y-6">

            {mansionIncome && (() => {
              const recommended = results.find((r) => r.isRecommended);
              if (!recommended) return null;
              const carAnnualMan = recommended.monthlyMan * 12;
              const carIncomeRatio = (carAnnualMan / mansionIncome) * 100;
              return (
                <div className="rounded-xl bg-indigo-500/10 border border-indigo-500/30 px-4 py-3 space-y-1">
                  <p className="text-xs font-bold text-indigo-400">マンション診断との連携</p>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    マンション診断の年収 <strong>{mansionIncome.toLocaleString()}万円</strong> をベースにすると、最安の {recommended.label}（月 <strong>{recommended.monthlyMan}万円</strong>）は年収比 <strong className={carIncomeRatio > 10 ? "text-orange-400" : "text-indigo-300"}>{carIncomeRatio.toFixed(1)}%</strong>{carIncomeRatio > 10 ? "（住居費と合わせると家計が圧迫されやすい水準です）" : "（家計への負担は比較的小さい水準です）"}
                  </p>
                </div>
              );
            })()}

            <div className="bg-slate-800 rounded-xl border border-slate-700 px-4 py-3 text-xs text-slate-400 space-y-1 leading-relaxed">
              <p className="font-bold text-slate-400 mb-1.5">計算の内訳（目安）</p>
              <p><span className="font-semibold text-slate-300">カーシェア：</span>時間料金 1,500円/時 + 距離料金目安 500円/回</p>
              <p><span className="font-semibold text-slate-300">中古車：</span>初期費用150万 + 保険8,000 + 税金3,000 + ガソリン8,000 + 車検・整備16,000円/月</p>
              <p><span className="font-semibold text-slate-300">新車：</span>初期費用350万 + 保険10,000 + 税金3,500 + ガソリン8,000 + 車検・整備13,000円/月</p>
              <p className="pt-1 text-slate-600">※中古車・新車の月維持費には駐車場代が加算されます。カーシェアは駐車場代不要として計算。</p>
            </div>

            <section className="bg-slate-800 rounded-2xl border border-slate-700 p-5 space-y-2">
              <h3 className="text-base font-extrabold text-white">{comment.title}</h3>
              <p className="text-sm text-slate-400 leading-relaxed">{comment.body}</p>
            </section>

            {!fromPlan && (
              <section className="rounded-2xl border border-indigo-500/30 bg-indigo-500/10 px-5 py-4 space-y-2">
                <p className="text-sm font-bold text-white">教育費・住宅費と合わせて見るとどうなる？</p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  この診断結果を引き継いで、「わが家のプラン」で住宅・子育て費用もまとめて確認できます。
                </p>
                <button
                  onClick={handleBridgeToPlan}
                  className="inline-block bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm px-5 py-2.5 rounded-xl transition-colors"
                >
                  わが家のプランで確認する →
                </button>
              </section>
            )}

            {/* 診断結果と広告を一致させる。
                「車を持つ」判定なら維持費を下げる話（自動車保険）が続きになるが、
                「持たない方が得」と出た人に保険を出しても意味がないので出し分ける。
                「持たない」判定側には、手放す人向けに車買取（カーネクスト・ソコカラ）を出す。 */}
            {results.find((r) => r.isRecommended)?.label !== "カーシェア" ? (
              <AffiliateCta program="jidoshahoken" page="car-keep" />
            ) : (
              <div className="rounded-2xl border border-sky-500/30 bg-sky-500/10 px-5 py-4 space-y-2">
                <p className="text-sm font-bold text-white">今の車を手放すか迷っているなら</p>
                <p className="text-sm text-slate-300 leading-relaxed">
                  この診断では<strong className="text-white">カーシェアが最安</strong>という結果でした。すでに車をお持ちの場合、手放して浮く維持費は月
                  {" "}
                  <strong className="text-white">
                    {(results.find((r) => r.label === "中古車購入")?.monthlyMan ?? 0).toLocaleString()}万円前後
                  </strong>
                  です。売却価格が上乗せされるぶん、乗り換えの判断はしやすくなります。
                </p>
                <p className="text-sm text-slate-400 leading-relaxed">
                  駐車場代が月{inputs.parkingFeeMan}万円かかる前提での試算です。手放す前に、駐車場を解約できるかと、週末の移動をカーシェアで回せるかを確認してみてください。
                </p>
              </div>
            )}
            {results.find((r) => r.isRecommended)?.label === "カーシェア" && (
              <div className="space-y-4">
                <AffiliateCta program="carnext" page="car-share" />
                <AffiliateCta program="socokara" page="car-share" />
              </div>
            )}

            <div className="rounded-2xl border border-teal-500/30 bg-teal-500/10 px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex-1 space-y-1">
                <p className="text-xs font-bold text-teal-400 uppercase tracking-wide">PR</p>
                <p className="text-sm font-bold text-white">「車は持つべき？」の答えを、家計のプロに相談する</p>
                <p className="text-xs text-slate-400">車コスト・住宅費・教育費…お金の不安をFPに無料相談。オンラインで気軽に話せます。</p>
              </div>
              <a
                href="https://px.a8.net/svt/ejp?a8mat=4AZGC3+FAPZCI+5UJQ+5YJRM"
                rel="sponsored nofollow noopener"
                target="_blank"
                onClick={() => sendGAEvent("event", "affiliate_click", { link_name: "おかねと暮らし相談", page: "car" })}
                className="shrink-0 inline-block bg-teal-600 hover:bg-teal-500 text-white font-bold text-sm px-5 py-2.5 rounded-xl text-center transition-colors"
              >
                無料で相談してみる →
              </a>
              <img width={1} height={1} src="https://www12.a8.net/0.gif?a8mat=4AZGC3+FAPZCI+5UJQ+5YJRM" alt="" style={{ display: "block" }} />
            </div>

          </div>
        )}

        {/* ─── 計算の考え方 ─── */}
        <section className="tool-about bg-slate-800 rounded-2xl border border-slate-700 p-6 space-y-5">
          <div>
            <p className="text-xs font-bold text-blue-400 uppercase tracking-wide mb-1">計算の考え方</p>
            <h2 className="text-base font-extrabold text-white">「所有コスト」と「利用コスト」を正しく比較します</h2>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              車の費用は購入価格だけではありません。保険・税金・ガソリン・車検・駐車場など毎月かかる維持費を含めた「10年間の総支出」で比較するのが正しい見方です。
            </p>
          </div>
          <div className="space-y-4">
            <LogicPoint title="カーシェアは固定費ゼロが強み" desc="時間料金（1,500円/時）＋距離料金目安（500円/回）のみ。保険・税金・駐車場・車検が一切不要なため、利用頻度が低いほど有利です。" />
            <LogicPoint title="所有コストは維持費が本体" desc="中古車は初期費用150万円＋月約3.5万円の維持費、新車は350万円＋月約3.4万円。この月次固定費×120ヶ月が10年コストの大半を占めます。" />
            <LogicPoint title="駐車場代が分岐点を左右する" desc="都内の駐車場代は月1〜5万円とエリアで大きく差があります。駐車場代が高いほど所有コストが膨らみ、カーシェアが有利になります。" />
          </div>
          <div className="rounded-xl bg-blue-500/10 border border-blue-500/20 px-4 py-3">
            <p className="text-xs text-blue-300 leading-relaxed">
              <strong>簡易診断について：</strong>費用は一般的な相場をもとにした参考値です。実際のカーシェア料金・保険内容・ガソリン価格などにより異なります。
            </p>
          </div>
        </section>

        {/* ─── 注意書き ─── */}
        <div className="tool-after rounded-xl bg-blue-500/10 border border-blue-500/20 px-4 py-3">
          <p className="text-xs text-blue-300 leading-relaxed">
            <strong>簡易診断について：</strong>本ツールはあくまで参考情報です。カーシェアの実際の料金・中古車の状態・保険内容・ガソリン代などにより総コストは変動します。
          </p>
        </div>

        {/* ─── FAQ ─── */}
        <section className="tool-after bg-slate-800 rounded-2xl border border-slate-700 px-6 py-6">
          <h2 className="text-base font-extrabold text-white mb-1 text-center">よくある質問</h2>
          <p className="text-xs text-slate-400 mb-5 text-center">車コスト診断についてよく寄せられる疑問にお答えします</p>
          {CAR_FAQ.map((f) => (
            <FaqItem key={f.q} q={f.q} a={f.a} />
          ))}
        </section>

        {/* ─── 関連リンク ─── */}
        <section className="tool-after bg-slate-800 rounded-2xl border border-slate-700 p-5 space-y-3">
          <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">30Labの他の診断ツール</h3>
          <Link href="/" className="flex items-center gap-3 p-3 rounded-xl border border-slate-700 hover:border-slate-500 transition-colors group">
            <div>
              <p className="text-sm font-bold text-slate-200 group-hover:text-white transition-colors">都内マンション購入診断</p>
              <p className="text-xs text-slate-400">無理なく買える価格を3分でチェック</p>
            </div>
            <span className="ml-auto text-slate-600 group-hover:text-slate-400 transition-colors">→</span>
          </Link>
          <Link href="/child" className="flex items-center gap-3 p-3 rounded-xl border border-slate-700 hover:border-slate-500 transition-colors group">
            <div>
              <p className="text-sm font-bold text-slate-200 group-hover:text-white transition-colors">子育て総費用シミュレーター</p>
              <p className="text-xs text-slate-400">0歳〜大学卒業まで費用を一括試算</p>
            </div>
            <span className="ml-auto text-slate-600 group-hover:text-slate-400 transition-colors">→</span>
          </Link>
        </section>

        {/* ─── フッター ─── */}
        <footer className="tool-after text-center text-xs text-slate-400 pb-4 space-y-1">
          <p>本ツールは参考情報の提供を目的としています。</p>
          <p>© 2026 30Lab</p>
        </footer>

      </div>
      </div>
    </>
  );
}

export default function CarPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
          <p className="text-slate-400 text-sm">読み込み中…</p>
        </div>
      }
    >
      <CarPageInner />
    </Suspense>
  );
}
