"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { sendGAEvent } from "@next/third-parties/google";

import AffiliateCta from "@/components/AffiliateCta";
import {
  calcBirth,
  BIRTH_GROSS,
  BIRTH_LUMP_SUM,
  BIRTH_GIFT,
  CHECKUP_SUBSIDY,
  CESAREAN_EXTRA,
  EPIDURAL_SUBSIDY_TOKYO,
  type BirthInput,
  type BirthCost,
} from "@/lib/childCost";
import { useLifeProfile, saveLifeProfile, createDefaultProfile, toBirthInput, applyBirthResultToProfile } from "@/lib/lifePlan";
import { trackPlanEvent } from "@/lib/analytics";

/** LifeProfile由来の値がこのツールの固定option一覧に無い場合、最も近い値に丸める */
function snapNumber(value: number, options: number[]): number {
  return options.reduce((closest, opt) => (Math.abs(opt - value) < Math.abs(closest - value) ? opt : closest), options[0]);
}

/** 列挙値版。一致するoptionが無ければ先頭（フォールバック）を返す */
function snapEnum<T extends string>(value: T, options: T[]): T {
  return options.includes(value) ? value : options[0];
}

/* ───────── 申請タイムライン ───────── */

const TIMELINE = [
  {
    when: "妊娠がわかったら",
    items: [
      { name: "母子健康手帳・妊婦健診受診票", detail: "区市町村の窓口。14回分の健診費補助（約10万円分）が受け取れます", money: "＋10万円分" },
      { name: "出産・子育て応援ギフト（妊娠届出時）", detail: "面談を受けると5万円相当。区市町村により現金・クーポンなど形式が異なります", money: "＋5万円" },
    ],
  },
  {
    when: "産前（出産予定日の6週前〜）",
    items: [
      { name: "無痛分娩をするなら、産院が助成の対象か確認", detail: "東京都の助成は、都が公表する「対象医療機関」で出産した場合だけです。産院選びの段階で一覧を確認しておかないと、あとから対象外とわかっても取り返せません", money: "最大10万円に関わる" },
      { name: "出産手当金の申請準備", detail: "産前42日・産後56日の計98日が対象。勤務先経由で健保に申請します", money: "標準報酬日額の2/3" },
      { name: "出産育児一時金の直接支払制度", detail: "産院で手続きすると50万円が病院に直接支払われ、窓口では差額だけ払えば済みます", money: "＋50万円" },
    ],
  },
  {
    when: "出産後",
    items: [
      { name: "出生届・児童手当・健康保険の加入", detail: "児童手当は申請月の翌月分から。遅れるとその分もらえません", money: "月1〜1.5万円" },
      { name: "出産・子育て応援ギフト（出生届出時）", detail: "5万円相当。妊娠時とは別に申請が必要です", money: "＋5万円" },
      { name: "018サポート（東京都）", detail: "0〜18歳に月5,000円。所得制限なし。年1回の申請が必要です", money: "18年で108万円" },
      { name: "無痛分娩費用の助成（東京都）", detail: "対象医療機関で無痛分娩をした都民が、出産日の翌日から1年以内に電子申請（郵送不可）。領収書・明細に「無痛分娩費用」の金額が必要で、窓口では差し引かれず後日の振込です", money: "最大10万円" },
    ],
  },
  {
    when: "育休に入ったら",
    items: [
      { name: "育児休業給付金", detail: "開始から180日は休業前賃金の67%、以降50%。勤務先経由でハローワークへ", money: "月給の50〜67%" },
      { name: "社会保険料の免除", detail: "産休・育休中は健康保険・厚生年金の保険料が免除されます（申請制）", money: "月数万円の負担減" },
    ],
  },
  {
    when: "翌年の確定申告",
    items: [
      { name: "医療費控除", detail: "出産費用は対象。無痛分娩の費用も含められます。一時金で補填された分は差し引きます", money: "数万〜十数万円の還付" },
    ],
  },
];

const FAQ = [
  {
    q: "東京で出産するといくらかかりますか？",
    a: "正常分娩で総額60〜70万円、無痛分娩や人気の産院だと130〜150万円が目安です。出産育児一時金50万円が直接支払われるため、窓口での自己負担は正常分娩なら10〜20万円、無痛分娩なら80〜100万円程度になります（東京都の無痛分娩助成を使える場合は、後日さらに最大10万円が戻ります）。",
  },
  {
    q: "東京都の無痛分娩の助成は、いくら・誰がもらえますか？",
    a: "2025年10月1日以降に出産した都民が対象で、助成額は最大10万円です。条件は、①東京都が公表する「対象医療機関」で出産したこと、②硬膜外麻酔などによる無痛分娩であること、③都内の自治体で妊娠届出をして母子健康手帳の交付を受け、申請日まで都内に住民登録があることです。申請は出産日の翌日から1年以内に電子申請（郵送不可）で、領収書・明細書に「無痛分娩費用」の金額が必要です。室料差額や食事代は対象外で、窓口では差し引かれず後日の振込になります。",
  },
  {
    q: "出産費用の無償化や、一時金の「75万円」はもう決まったのですか？",
    a: "決まっていません。2026年に正常分娩を公的医療保険の対象にする改正法が成立し、公布から2年以内に施行されます。全国一律の価格（基本単価）は厚生労働省が検討中で、施行日も未確定です。日本産婦人科医会は標準的な分娩の給付水準を「75万円以上」にするよう求めていますが、あくまで要望の段階です。決まった内容は、このツールにも反映します（2026年10月時点）。",
  },
  {
    q: "無痛分娩は追加でいくらかかりますか？",
    a: "無痛分娩の加算だけで10〜20万円が一般的です。ただし無痛分娩を扱う産院は総額の設定自体が高めのことが多く、結果として正常分娩より50〜80万円高くなるケースがよくあります。",
  },
  {
    q: "帝王切開だと費用は高くなりますか？",
    a: "手術自体は健康保険の適用対象になり、高額療養費制度も使えるため、自己負担が跳ね上がることはありません。入院日数が伸びるぶん室料差額などが増えますが、正常分娩と大きく変わらないか、むしろ安く済むこともあります。",
  },
  {
    q: "育児休業給付金はいくらもらえますか？",
    a: "休業開始前の賃金をもとに、最初の180日は67%、それ以降は50%が支給されます。月額には上限があり、2025年時点でおおむね月31万円（67%期間）が上限です。また産休・育休中は社会保険料が免除されるため、手取りベースでは休業前の8割前後になることが多いです。",
  },
  {
    q: "申請を忘れて損することはありますか？",
    a: "あります。児童手当は申請した月の翌月分からの支給で、遡ってはもらえません。018サポートも年1回の申請制です。出産・子育て応援ギフトも面談や申請が前提のため、自動では受け取れません。",
  },
];

const articleJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "出産費用シミュレーター（東京版）",
  applicationCategory: "FinanceApplication",
  operatingSystem: "Web",
  offers: { "@type": "Offer", price: "0", priceCurrency: "JPY" },
  description: "東京で出産する場合の費用と、もらえる給付金の収支を試算できる無料ツール。",
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

/* ───────── UI ───────── */

function Field({ label, hint, value, onChange, options }: {
  label: string; hint?: string; value: string;
  onChange: (v: string) => void; options: { value: string; label: string }[];
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-base font-bold text-white">{label}</label>
      {hint && <p className="text-sm text-slate-300 leading-relaxed">{hint}</p>}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-slate-600 rounded-xl px-4 py-3.5 text-base text-white bg-slate-700 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent appearance-none"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23cbd5e1' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E\")",
          backgroundRepeat: "no-repeat",
          backgroundPosition: "right 14px center",
        }}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </div>
  );
}

function Row({ label, value, positive }: { label: string; value: string; positive?: boolean }) {
  return (
    <div className="flex items-baseline justify-between gap-3 py-1.5">
      <span className="text-sm text-slate-300">{label}</span>
      <span className={`text-base font-bold shrink-0 ${positive ? "text-emerald-400" : "text-pink-400"}`}>{value}</span>
    </div>
  );
}

const DEFAULT_BIRTH_INPUT: BirthInput = {
  birthCost: "standard",
  numChildren: 1,
  parentIncome: 0,
  leaveMonths: 10,
  cesarean: false,
  epiduralSubsidy: false,
};

const PARENT_INCOME_OPTIONS = [0, 300, 400, 500, 600, 700, 800];
const LEAVE_MONTHS_OPTIONS = [0, 6, 10, 16];
const BIRTH_COST_OPTIONS: BirthCost[] = ["standard", "premium"];

function BirthCostPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fromPlan = searchParams.get("from") === "plan";
  const profile = useLifeProfile();

  // ユーザーが一度でも入力を変更したらmanualInputに確定値が入り、以降は
  // 「わが家のプラン」側の変更で上書きされない。未編集の間だけ初期値として表示する。
  const [manualInput, setManualInput] = useState<BirthInput | null>(null);
  const profileInput = profile ? toBirthInput(profile) : null;
  const input: BirthInput = manualInput ?? {
    ...DEFAULT_BIRTH_INPUT,
    ...(profileInput
      ? {
          birthCost: snapEnum(profileInput.birthCost, BIRTH_COST_OPTIONS),
          parentIncome: snapNumber(profileInput.parentIncome, PARENT_INCOME_OPTIONS),
          leaveMonths: snapNumber(profileInput.leaveMonths ?? 10, LEAVE_MONTHS_OPTIONS),
        }
      : {}),
  };
  const [result, setResult] = useState<ReturnType<typeof calcBirth> | null>(null);

  const update = <K extends keyof BirthInput>(k: K, v: BirthInput[K]) =>
    setManualInput({ ...input, [k]: v });

  const run = () => {
    const diagnosis = calcBirth(input);
    setResult(diagnosis);
    sendGAEvent("event", "diagnosis_run", { tool: "birth" });
    if (fromPlan && profile) {
      saveLifeProfile(applyBirthResultToProfile(profile, input));
      trackPlanEvent("plan_sync_writeback", { tool: "birth" });
    }
    setTimeout(() => document.getElementById("birth-result")?.scrollIntoView({ behavior: "smooth", block: "start" }), 80);
  };

  const handleBridgeToPlan = () => {
    if (!result) return;
    const base = profile ?? createDefaultProfile("all");
    saveLifeProfile(applyBirthResultToProfile(base, input));
    trackPlanEvent("detail_tool_bridge", { tool: "birth" });
    router.push("/plan");
  };

  const grossPerChild = BIRTH_GROSS[input.birthCost] + (input.cesarean ? CESAREAN_EXTRA : 0);

  return (
    <main className="min-h-screen bg-slate-900 text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-8">
        <nav className="text-xs text-slate-400 flex items-center gap-1">
          <Link href="/" className="hover:text-pink-300">ホーム</Link>
          <span>/</span>
          <span className="text-slate-200">出産費用シミュレーター</span>
        </nav>

        {fromPlan && profile && (
          <div className="flex items-center justify-between gap-3 bg-indigo-500/10 border border-indigo-500/30 rounded-xl px-4 py-2.5">
            <p className="text-xs text-indigo-300">📋 『わが家のプラン』の内容を表示しています</p>
            <Link href="/plan/result" className="text-xs font-bold text-indigo-300 hover:text-indigo-200 shrink-0 whitespace-nowrap">
              プランに戻る →
            </Link>
          </div>
        )}

        {/* ヒーロー：入力欄をすぐ触れるよう最小限に留める */}
        <header className="space-y-3">
          <span className="inline-block text-xs font-bold bg-pink-500/15 text-pink-200 border border-pink-500/30 px-2.5 py-1 rounded-full">
            東京版・無料
          </span>
          <h1 className="text-3xl font-black leading-tight">
            出産って、<span className="text-pink-400">結局いくら</span>かかる？
          </h1>
          <p className="text-base text-slate-200 leading-relaxed">
            費用だけでなく、<strong className="text-white">もらえる給付金</strong>まで差し引きした収支を出します。無痛分娩・帝王切開・育休の長さにも対応。
          </p>
        </header>

        {/* 入力 */}
        <section className="bg-slate-800 rounded-2xl border border-slate-700 p-5 space-y-5">
          <Field
            label="分娩方法・産院"
            hint={`出産育児一時金${BIRTH_LUMP_SUM}万円はあとで自動的に差し引きます`}
            value={input.birthCost}
            onChange={(v) => update("birthCost", v as BirthCost)}
            options={[
              { value: "standard", label: `正常分娩 — 総額 約${BIRTH_GROSS.standard}万円` },
              { value: "premium", label: `無痛分娩・人気の産院 — 総額 約${BIRTH_GROSS.premium}万円` },
            ]}
          />
          {input.birthCost === "premium" && (
            <Field
              label="東京都の無痛分娩助成"
              hint={`最大${EPIDURAL_SUBSIDY_TOKYO}万円。都の「対象医療機関」で出産し、都内で妊娠届出をした方が対象です。窓口では差し引かれず、出産後に申請して後日の振込になります`}
              value={input.epiduralSubsidy ? "yes" : "no"}
              onChange={(v) => update("epiduralSubsidy", v === "yes")}
              options={[
                { value: "no", label: "見込まない（対象かどうか未確認）" },
                { value: "yes", label: `受けられる前提で計算する（＋${EPIDURAL_SUBSIDY_TOKYO}万円）` },
              ]}
            />
          )}
          <Field
            label="帝王切開になる可能性"
            hint="手術は健康保険が使え、高額療養費も効くため自己負担は大きく増えません"
            value={input.cesarean ? "yes" : "no"}
            onChange={(v) => update("cesarean", v === "yes")}
            options={[
              { value: "no", label: "考えない（経腟分娩の想定）" },
              { value: "yes", label: `帝王切開を想定する（＋約${CESAREAN_EXTRA}万円）` },
            ]}
          />
          <p className="-mt-2 mb-1 text-xs text-slate-400 leading-relaxed">
            保険が効く部分と効かない部分の内訳は
            <Link href="/articles/teiosekkai-hiyou" className="text-pink-300 underline underline-offset-2 hover:text-pink-200">
              帝王切開の費用を調べたメモ
            </Link>
            に書いています。
          </p>
          <Field
            label="産休・育休を取る方の年収（月給×12）"
            hint="賞与を除いた額面月給の12ヶ月分。出産手当金と育児休業給付金の概算に使います"
            value={String(input.parentIncome)}
            onChange={(v) => update("parentIncome", Number(v))}
            options={[
              { value: "0", label: "計算しない（費用だけ見る）" },
              ...[300, 400, 500, 600, 700, 800].map((v) => ({ value: String(v), label: `${v}万円` })),
            ]}
          />
          <Field
            label="育休を取る期間"
            hint="最初の180日は67%、それ以降は50%が支給されます"
            value={String(input.leaveMonths)}
            onChange={(v) => update("leaveMonths", Number(v))}
            options={[
              { value: "0", label: "取らない" },
              { value: "6", label: "6ヶ月" },
              { value: "10", label: "1歳まで（産後休業を除き約10ヶ月）" },
              { value: "16", label: "1歳半まで" },
            ]}
          />

          <button
            onClick={run}
            className="w-full bg-pink-600 hover:bg-pink-500 text-white font-black text-lg px-6 py-4 rounded-xl transition-colors"
          >
            出産の収支を試算する →
          </button>
          <p className="text-sm text-slate-300 text-center">完全無料・入力データは保存されません</p>
        </section>

        {/* 結果 */}
        {result && (
          <section id="birth-result" className="scroll-mt-4 space-y-5">
            <div className="bg-slate-800 rounded-2xl border border-pink-500/30 p-5 space-y-4">
              <p className="text-sm font-bold text-pink-300">試算結果</p>

              <div className="rounded-xl bg-slate-700/50 border border-slate-600 p-4">
                <p className="text-sm text-slate-300 mb-1">窓口で実際に払う額（総額 − 一時金）</p>
                <p className="text-4xl font-black text-white">
                  {result.netCost.toLocaleString()}
                  <span className="text-lg font-bold text-slate-300 ml-1">万円</span>
                </p>
                <p className="text-sm text-slate-300 mt-1">
                  総額 {result.grossCost.toLocaleString()}万円 のうち {result.lumpSum}万円は一時金でまかなわれます
                </p>
              </div>

              <div className="divide-y divide-slate-700">
                <Row label="出産費用の総額" value={`−${result.grossCost.toLocaleString()}万円`} />
                <Row label={`出産育児一時金`} value={`＋${result.lumpSum}万円`} positive />
                <Row label="応援ギフト・妊婦健診補助" value={`＋${result.gifts}万円`} positive />
                {result.epiduralSubsidy > 0 && (
                  <Row label="東京都の無痛分娩助成（後日振込）" value={`＋${result.epiduralSubsidy}万円`} positive />
                )}
                {result.maternityAllowance > 0 && (
                  <Row label="出産手当金（産休98日）" value={`＋${result.maternityAllowance.toLocaleString()}万円`} positive />
                )}
                {result.parentalLeaveBenefit > 0 && (
                  <Row label={`育児休業給付金（${input.leaveMonths}ヶ月）`} value={`＋${result.parentalLeaveBenefit.toLocaleString()}万円`} positive />
                )}
              </div>

              <div className="rounded-xl bg-pink-500/10 border border-pink-500/30 px-4 py-3 flex items-baseline justify-between">
                <span className="text-sm font-bold text-white">差引（もらえる額 − かかる額）</span>
                <span className={`text-2xl font-black ${result.netBalance >= 0 ? "text-emerald-400" : "text-pink-400"}`}>
                  {result.netBalance >= 0 ? "＋" : "−"}{Math.abs(result.netBalance).toLocaleString()}
                  <span className="text-base font-bold ml-0.5">万円</span>
                </span>
              </div>

              {input.birthCost === "premium" && (
                <div className="rounded-xl border border-sky-500/30 bg-sky-500/10 px-4 py-3 space-y-1.5">
                  <p className="text-sm font-bold text-sky-300">無痛分娩なら、東京都の助成を忘れずに</p>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    最大{EPIDURAL_SUBSIDY_TOKYO}万円。ただし<strong className="text-white">都が公表する「対象医療機関」で出産した場合だけ</strong>です。産院選びの段階で一覧を確認し、出産後は
                    <strong className="text-white">1年以内に電子申請</strong>します。窓口で払う額は変わらず、振込は後日になるので、いったん全額を立て替える前提で資金を見ておくと安全です。
                  </p>
                  <a
                    href="https://www.fukushi.metro.tokyo.lg.jp/kodomo/shussan/mutsubunben/subsidy"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-sm font-bold text-sky-300 underline underline-offset-2 hover:text-sky-200"
                  >
                    東京都福祉局「無痛分娩費用の助成」（公式） ↗
                  </a>
                  <p className="text-xs text-slate-400">
                    <Link href="/articles/tokyo-mutsubunben-joseikin" className="font-bold text-sky-300 underline underline-offset-2 hover:text-sky-200">条件と申請の段取りを整理した記事</Link>
                  </p>
                </div>
              )}

              {result.parentalLeaveBenefit > 0 ? (
                <p className="text-sm text-slate-300 leading-relaxed">
                  ※ 出産手当金・育児休業給付金は<strong className="text-white">働いていれば得られたはずの給与の代わり</strong>に支給されるものです。この差引がそのまま貯金になるわけではありません。
                </p>
              ) : (
                <p className="text-sm text-slate-300 leading-relaxed">
                  ※ 年収を入力すると、出産手当金・育児休業給付金まで含めた収支が出ます。
                </p>
              )}
            </div>

            {!fromPlan && (
              <div className="rounded-2xl border border-indigo-500/30 bg-indigo-500/10 px-5 py-4 space-y-2">
                <p className="text-sm font-bold text-white">住宅・車と合わせて見るとどうなる？</p>
                <p className="text-sm text-slate-300 leading-relaxed">
                  この試算結果を引き継いで、「わが家のプラン」で住宅・車の費用もまとめて確認できます。
                </p>
                <button
                  onClick={handleBridgeToPlan}
                  className="inline-block bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-base px-5 py-3 rounded-xl transition-colors"
                >
                  わが家のプランで確認する →
                </button>
              </div>
            )}

            <AffiliateCta
              program="fpsoudan"
              page="birth"
              heading="出産前後は、家計の組み替えどきです"
              title="産休・育休で収入が変わる前に、家計をプロに見てもらう"
              note="育休中の生活費、保険の見直し、教育費の積立開始時期。産まれてからでは動きにくいので、身重のうちに整理しておくと後が楽です。"
            />

            <div className="bg-slate-800 rounded-2xl border border-slate-700 p-5 space-y-3">
              <p className="text-base font-bold text-white">この先の20年も見ておきますか？</p>
              <p className="text-sm text-slate-300 leading-relaxed">
                出産はスタート地点です。0歳から大学卒業までにかかる総額と、児童手当・018サポートを含めた実質負担は子育てシミュレーターで試算できます。
              </p>
              <Link
                href="/child"
                className="inline-block bg-slate-700 hover:bg-slate-600 text-white font-bold text-base px-5 py-3 rounded-xl transition-colors"
              >
                👶 子育て総費用シミュレーターへ →
              </Link>
            </div>
          </section>
        )}

        {/* 制度の動き。決定事項と要望・検討中を混ぜないため、断定できる事実だけを書く */}
        <section className="rounded-2xl border border-slate-700 bg-slate-800 p-5 space-y-3">
          <div>
            <p className="text-xs font-bold text-amber-300">制度の動き（2026年10月時点）</p>
            <h2 className="text-xl font-black text-white mt-1">一時金50万円は、これから変わるかもしれません</h2>
          </div>
          <ul className="space-y-3 text-sm text-slate-300 leading-relaxed">
            <li>
              <strong className="text-white">いま：</strong>
              出産育児一時金は2023年4月に42万円から50万円へ上がりました。それでも厚生労働省によると、2024年度の全国の平均出産費用は52万円で、都市部では実費が一時金を上回って自己負担が出ています。
            </li>
            <li>
              <strong className="text-white">これから：</strong>
              2026年に、正常分娩を公的医療保険の対象にする改正法が成立しました。公布から2年以内に施行され、全国一律の価格（基本単価）を厚生労働省が検討しています。施行日も価格も、まだ決まっていません。
            </li>
            <li>
              <strong className="text-white">争点：</strong>
              日本産婦人科医会は、標準的な分娩の給付水準を「75万円以上」にするよう求めています（現行一時金の1.5倍）。これは要望であって、決定ではありません。
            </li>
          </ul>
          <p className="text-sm text-slate-400 leading-relaxed">
            このツールは現行制度（一時金50万円）で計算しています。新しい制度の内容が決まったら更新します。対象範囲（無痛分娩や個室などをどう扱うか）の詳細も、今後の検討次第です。
          </p>
        </section>

        {/* 申請タイムライン */}
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-black text-white">もらい漏れを防ぐ申請タイムライン</h2>
            <p className="text-sm text-slate-300 mt-1 leading-relaxed">
              出産まわりの制度は<strong className="text-white">申請しないともらえないもの</strong>がほとんどです。いつ何をするかを時系列で並べました。
            </p>
          </div>

          {TIMELINE.map((group) => (
            <div key={group.when} className="rounded-2xl border border-slate-700 bg-slate-800 p-5 space-y-3">
              <p className="text-sm font-bold text-pink-300">{group.when}</p>
              {group.items.map((item) => (
                <div key={item.name} className="border-l-2 border-slate-600 pl-3 space-y-0.5">
                  <div className="flex items-baseline justify-between gap-2 flex-wrap">
                    <p className="text-base font-bold text-white">{item.name}</p>
                    <span className="text-sm font-bold text-emerald-400 shrink-0">{item.money}</span>
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed">{item.detail}</p>
                </div>
              ))}
            </div>
          ))}

          <p className="text-sm text-slate-300 leading-relaxed">
            ※ 金額・制度は2025年度時点の一般的な内容です。区市町村によって上乗せや独自制度があるため、お住まいの自治体の窓口でご確認ください。
          </p>
        </section>

        {/* 夫向けの導線。ツールは費用の話で完結するが、実際には
            「いつ何を決めるか」のほうが金額を左右する */}
        <section className="bg-slate-800 rounded-2xl border border-slate-700 p-5 space-y-3">
          <p className="text-base font-bold text-white">お金は「いつ動くか」で変わります</p>
          <p className="text-sm text-slate-300 leading-relaxed">
            医療保険の加入、夫の育休、児童手当の申請期限——出産まわりには、あとから気づいても遡れないものがあります。
            とくに<strong className="text-white">夫が育休を取るかどうか</strong>で、給付は数十万円変わります。
            妊娠判明から1歳までにやることを、時系列で整理しました。
          </p>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/birth/checklist"
              className="inline-block bg-pink-600 hover:bg-pink-500 text-white font-bold text-base px-5 py-3 rounded-xl transition-colors"
            >
              ✅ 出産準備チェックリストを開く →
            </Link>
            <Link
              href="/articles/shussan-junbi-otto"
              className="inline-block bg-slate-700 hover:bg-slate-600 text-white font-bold text-base px-5 py-3 rounded-xl transition-colors"
            >
              📝 背景を読む
            </Link>
          </div>
        </section>

        {/* FAQ */}
        <section className="space-y-3">
          <h2 className="text-xl font-black text-white">よくある質問</h2>
          <div className="bg-slate-800 rounded-2xl border border-slate-700 px-5 divide-y divide-slate-700">
            {FAQ.map((f) => (
              <details key={f.q} className="py-4 group">
                <summary className="text-base font-bold text-white cursor-pointer list-none flex items-start justify-between gap-3">
                  <span>{f.q}</span>
                  <span className="text-slate-400 shrink-0 group-open:rotate-180 transition-transform">▼</span>
                </summary>
                <p className="text-sm text-slate-300 leading-relaxed mt-2">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <p className="text-sm text-slate-400 leading-relaxed pb-4">
          本ツールは一般的な相場をもとにした参考情報です。実際の費用は産院・分娩方法・入院日数により大きく異なります。給付金の額は加入している健康保険や雇用保険の加入状況によって変わります。
        </p>
      </div>
    </main>
  );
}

export default function BirthCostPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
          <p className="text-slate-400 text-sm">読み込み中…</p>
        </div>
      }
    >
      <BirthCostPageInner />
    </Suspense>
  );
}
