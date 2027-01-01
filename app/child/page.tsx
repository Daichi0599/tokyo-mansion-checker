"use client";

import ChildYears, { SchoolRoutes } from "@/components/figures/ChildYears";
import ToolHero from "@/components/ToolHero";
import { CHILD_FAQ } from "@/lib/toolFaq";

import { useState, useEffect, useRef, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { sendGAEvent } from "@next/third-parties/google";

import { useLifeProfile, saveLifeProfile, createDefaultProfile, toChildInput, applyChildResultToProfile } from "@/lib/lifePlan";
import { trackPlanEvent } from "@/lib/analytics";
import {
  calculateCosts,
  yearlyChildCosts,
  calcSubsidies,
  BIRTH_GROSS,
  BIRTH_LUMP_SUM,
  JUKEN_COST,
  CHILD_ALLOWANCE_TOTAL,
  HIGHSCHOOL_SUPPORT,
  TOKYO_018_TOTAL,
  type ChildInput,
  type ChildResult,
  type NumChildren,
  type NurseryType,
  type SchoolPolicy,
  type UniversityType,
  type ExtracurricularsLevel,
  type BirthCost,
  type JukenPlan,
} from "@/lib/childCost";

/* ───────────────────────────────────────────
   UI Components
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
      <button className="w-full flex items-start justify-between gap-3 py-4 text-left" onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        <span className="text-sm font-semibold text-slate-200 leading-relaxed">{q}</span>
        <span className={`shrink-0 text-slate-500 transition-transform duration-200 ${open ? "rotate-180" : ""}`}>▼</span>
      </button>
      {open && <p className="text-sm text-slate-400 leading-relaxed pb-4 pr-6">{a}</p>}
    </div>
  );
}

function SelectField({ label, value, onChange, options, hint }: {
  label: string; value: string; onChange: (v: string) => void;
  options: { value: string; label: string }[]; hint?: string;
}) {
  return (
    <div className="space-y-1">
      <label className="block text-sm font-semibold text-slate-200">{label}</label>
      {hint && <p className="text-xs text-slate-400">{hint}</p>}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-slate-600 rounded-xl px-4 py-3 text-sm text-white bg-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all appearance-none"
        style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2358636a' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E\")", backgroundRepeat: "no-repeat", backgroundPosition: "right 14px center" }}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>{opt.label}</option>
        ))}
      </select>
    </div>
  );
}

/* ───────────────────────────────────────────
   Subsidy Section
─────────────────────────────────────────── */

interface SubsidyItem { name: string; amount: string; source: string; note: string; }
interface SubsidyPhase { phase: string; items: SubsidyItem[]; }

const SUBSIDY_DATA: SubsidyPhase[] = [
  { phase: "妊娠〜出産", items: [
    { name: "出産育児一時金", amount: "50万円/子", source: "国", note: "出産後に健保申請" },
    { name: "妊婦健診費補助", amount: "約10万円分/子（14回）", source: "区市町村", note: "母子手帳取得時" },
    { name: "出産・子育て応援ギフト", amount: "計10万円/子（妊娠時5万＋出生時5万）", source: "国・区市町村", note: "面談・アンケート後に支給" },
    { name: "出産手当金", amount: "標準報酬日額の2/3 × 産休98日", source: "健保", note: "会社経由で申請（会社員・公務員）" },
    { name: "育児休業給付金", amount: "180日まで67%、以降50%", source: "雇用保険", note: "2025年から出生後休業支援給付の上乗せあり" },
    { name: "医療費控除", amount: "出産費用は対象（無痛分娩含む）", source: "国", note: "確定申告で還付" },
  ]},
  { phase: "0〜2歳", items: [
    { name: "児童手当（0〜2歳）", amount: "月1.5万円/子", source: "国", note: "出生届後に市区町村申請" },
    { name: "018サポート（東京都）", amount: "月5,000円/子（0〜18歳・所得制限なし）", source: "都", note: "年1回の申請制。18年で計108万円" },
    { name: "乳幼児医療費助成（マル乳）", amount: "医療費ほぼ無料", source: "都・区", note: "自動適用（区による）" },
    { name: "ベビーシッター補助（東京都）", amount: "月2.4万円まで", source: "都", note: "申請制" },
  ]},
  { phase: "3〜5歳", items: [
    { name: "幼保無償化", amount: "保育料全額（認可）", source: "国", note: "2019年〜恒久制度・自動適用" },
    { name: "こども医療費助成（マル子）", amount: "医療費ほぼ無料", source: "都・区", note: "自動適用" },
  ]},
  { phase: "小学校（6〜12歳）", items: [
    { name: "児童手当（3歳〜中学生）", amount: "月1万円/子（第3子以降1.5万）", source: "国", note: "継続（現況届不要に）" },
    { name: "こども医療費（区による）", amount: "医療費無料（高校まで無料の区あり）", source: "区", note: "自動" },
  ]},
  { phase: "中学〜高校（13〜18歳）", items: [
    { name: "高等学校就学支援金", amount: "年最大11.88万（公立）〜39.6万（私立）", source: "国", note: "学校経由で申請" },
    { name: "東京都私立高校授業料実質無償化", amount: "年最大59.4万円（所得制限なし・2024年〜）", source: "都", note: "学校経由で申請" },
  ]},
  { phase: "大学（18〜22歳）", items: [
    { name: "高等教育修学支援制度", amount: "授業料免除＋給付型奨学金（低所得世帯向け）", source: "国", note: "大学経由" },
  ]},
];

const phaseColors: Record<string, { border: string; bg: string; badgeText: string }> = {
  "妊娠〜出産": { border: "border-pink-500/40", bg: "bg-pink-500/10", badgeText: "text-pink-300" },
  "0〜2歳": { border: "border-blue-500/40", bg: "bg-blue-500/10", badgeText: "text-blue-300" },
  "3〜5歳": { border: "border-sky-500/40", bg: "bg-sky-500/10", badgeText: "text-sky-300" },
  "小学校（6〜12歳）": { border: "border-emerald-500/40", bg: "bg-emerald-500/10", badgeText: "text-emerald-300" },
  "中学〜高校（13〜18歳）": { border: "border-blue-500/40", bg: "bg-blue-500/10", badgeText: "text-blue-400" },
  "大学（18〜22歳）": { border: "border-purple-500/40", bg: "bg-purple-500/10", badgeText: "text-purple-300" },
};

function SubsidySection({ result, input }: { result: ChildResult | null; input: ChildInput }) {
  const numChildren = input.numChildren;
  const subsidy = result ? calcSubsidies(input, result.birth) : null;
  // 出産一時金・給付は出産期の収支で相殺済みなので、ここでは育てる側の制度だけを差し引く
  const raisingSupport = subsidy ? subsidy.childAllowance + subsidy.highSchoolSupport + subsidy.tokyo018 : 0;
  const netCost = result ? Math.max(0, result.grandTotal - raisingSupport) : null;

  return (
    <section className="tool-about bg-slate-800 rounded-2xl border border-slate-700 px-6 py-6 space-y-5">
      <div>
        <p className="text-xs font-bold text-emerald-400 uppercase tracking-wide mb-1">補助金・支援制度</p>
        <h2 className="text-base font-extrabold text-white">もらえる補助金・支援制度（2024年度版）</h2>
        <p className="text-xs text-slate-400 mt-1 leading-relaxed">国・都・区の主要制度を時系列でまとめました。申請しないと受け取れないものもあります。</p>
      </div>

      <div className="space-y-4">
        {SUBSIDY_DATA.map((group) => {
          const c = phaseColors[group.phase] ?? { border: "border-slate-600", bg: "bg-slate-700/50", badgeText: "text-slate-300" };
          return (
            <div key={group.phase} className={`rounded-xl border ${c.border} ${c.bg} p-4 space-y-2`}>
              <p className={`text-xs font-bold ${c.badgeText} mb-1`}>{group.phase}</p>
              {group.items.map((item) => (
                <div key={item.name} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-xs">
                  <div className="flex-1">
                    <span className="font-semibold text-slate-200">{item.name}</span>
                    <span className="text-slate-500 ml-1">({item.note})</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${c.bg} ${c.badgeText} border ${c.border}`}>{item.source}</span>
                    <span className="font-bold text-slate-300">{item.amount}</span>
                  </div>
                </div>
              ))}
            </div>
          );
        })}
      </div>

      {result && subsidy && (
        <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-4 space-y-3">
          <p className="text-xs font-bold text-emerald-400">子供の人数に応じた主要制度の合計概算（{numChildren}人）</p>
          <div className="space-y-1 text-xs text-emerald-300">
            <div className="flex justify-between">
              <span>児童手当 0〜18歳合計（{CHILD_ALLOWANCE_TOTAL}万 × {numChildren}人）</span>
              <span className="font-semibold">{subsidy.childAllowance.toLocaleString()}万円</span>
            </div>
            <div className="flex justify-between">
              <span>018サポート（東京都・{TOKYO_018_TOTAL}万 × {numChildren}人）</span>
              <span className="font-semibold">{subsidy.tokyo018.toLocaleString()}万円</span>
            </div>
            <div className="flex justify-between">
              <span>高校就学支援金・都補助概算（{HIGHSCHOOL_SUPPORT}万 × {numChildren}人）</span>
              <span className="font-semibold">{subsidy.highSchoolSupport.toLocaleString()}万円</span>
            </div>
            <div className="flex justify-between border-t border-emerald-500/30 pt-1 mt-1">
              <span className="font-bold text-emerald-300">育てる期間に軽減される額</span>
              <span className="font-extrabold text-emerald-400 text-sm">{raisingSupport.toLocaleString()}万円</span>
            </div>
          </div>
          <div className="rounded-lg bg-slate-800 border border-emerald-500/20 px-3 py-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-300">実質負担額（総費用 − 補助金概算）</span>
            <span className="text-lg font-extrabold text-emerald-400">{netCost!.toLocaleString()}<span className="text-sm font-semibold ml-0.5 text-emerald-500">万円</span></span>
          </div>
          {(subsidy.maternityAllowance > 0 || subsidy.parentalLeaveBenefit > 0) && (
            <p className="text-xs text-emerald-400/80 leading-relaxed">
              ※ 出産一時金・応援ギフト・出産手当金・育児休業給付（合計{(subsidy.birthLumpSum + subsidy.birthGifts + subsidy.maternityAllowance + subsidy.parentalLeaveBenefit).toLocaleString()}万円）は、出産期の収支ですでに差し引いています。
            </p>
          )}
        </div>
      )}

      <div className="rounded-xl bg-blue-500/10 border border-blue-500/20 px-4 py-3 space-y-1">
        <ul className="text-xs text-slate-300 space-y-1 leading-relaxed">
          <li>・自治体（区・市）によって内容が大きく異なります。</li>
          <li>・制度は毎年見直されます。申請時期を逃さないよう市区町村の窓口やWebサイトで最新情報を確認してください。</li>
          <li>・東京都の例を参考にしています。</li>
        </ul>
      </div>

      <div className="border-t border-slate-700 pt-4 space-y-1.5">
        <p className="text-xs font-bold text-slate-500">出典・参考</p>
        <ul className="space-y-1">
          {[
            { label: "出産育児一時金｜厚生労働省", url: "https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/kenkou_iryou/iryouhoken/shussan/index.html" },
            { label: "児童手当制度｜こども家庭庁", url: "https://www.cfa.go.jp/policies/jidouteate/" },
            { label: "幼児教育・保育の無償化｜内閣府", url: "https://www8.cao.go.jp/shoushi/shinseido/musyouka/about/index.html" },
            { label: "高等学校就学支援金｜文部科学省", url: "https://www.mext.go.jp/a_menu/shotou/mushouka/" },
            { label: "東京都私立高校授業料実質無償化｜東京都", url: "https://www.metro.tokyo.lg.jp/tosei/hodohappyo/press/2024/02/16/19.html" },
            { label: "高等教育の修学支援制度｜文部科学省", url: "https://www.mext.go.jp/a_menu/koutou/hutankeigen/" },
          ].map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-xs text-blue-400 hover:text-blue-300 hover:underline leading-relaxed">
                ↗ {s.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="text-xs text-slate-600 pt-1">※ 2024年度時点の情報をもとにしています。最新情報は各公式サイトでご確認ください。</p>
      </div>
    </section>
  );
}

/* ───────────────────────────────────────────
   Main Page
─────────────────────────────────────────── */


const DEFAULT_CHILD_INPUT: ChildInput = {
  numChildren: 2,
  nursery: "hoiku_public",
  schoolPolicy: "all_public",
  university: "private_arts",
  extracurriculars: "standard",
  birthCost: "standard",
  juken: "none",
  parentIncome: 0,
  childCurrentAge: 0,
};

const PARENT_INCOME_OPTIONS = [0, 300, 400, 500, 600, 700, 800];

function snapNumber(value: number, options: number[]): number {
  return options.reduce((closest, opt) => (Math.abs(opt - value) < Math.abs(closest - value) ? opt : closest), options[0]);
}

function ChildCostPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fromPlan = searchParams.get("from") === "plan";
  const profile = useLifeProfile();

  // ユーザーが一度でも入力を変更したらmanualInputに確定値が入り、以降は
  // 「わが家のプラン」側の変更で上書きされない。未編集の間だけ初期値として表示する。
  const [manualInput, setManualInput] = useState<ChildInput | null>(null);
  const profileInput = profile ? toChildInput(profile) : null;
  const input: ChildInput = manualInput ?? {
    ...DEFAULT_CHILD_INPUT,
    ...(profileInput
      ? { ...profileInput, parentIncome: snapNumber(profileInput.parentIncome, PARENT_INCOME_OPTIONS) }
      : {}),
  };
  const [opened, setOpened] = useState(false);
  const result = calculateCosts(input);
  const yearly = yearlyChildCosts(input);
  const peak = Math.max(...yearly);
  const [mansionIncome, setMansionIncome] = useState<number | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("30lab_diagnosis_input");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.annualIncome === "number") setMansionIncome(parsed.annualIncome);
      }
    } catch (_) {}
  }, []);

  const handleCalculate = () => {
    setOpened(true);
    sendGAEvent("event", "diagnosis_run", {
      page: "child",
      num_children: input.numChildren,
      nursery: input.nursery,
      school_policy: input.schoolPolicy,
      university: input.university,
      extracurriculars: input.extracurriculars,
      grand_total_man: result.grandTotal,
    });
    if (fromPlan && profile) {
      saveLifeProfile(applyChildResultToProfile(profile, input));
      trackPlanEvent("plan_sync_writeback", { tool: "child" });
    }
    setTimeout(() => document.getElementById("child-result")?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
  };

  const handleBridgeToPlan = () => {
    const base = profile ?? createDefaultProfile("all");
    saveLifeProfile(applyChildResultToProfile(base, input));
    trackPlanEvent("detail_tool_bridge", { tool: "child" });
    router.push("/plan");
  };

  const hasStarted = useRef(false);
  const update = <K extends keyof ChildInput>(key: K, value: ChildInput[K]) => {
    if (!hasStarted.current) {
      hasStarted.current = true;
      sendGAEvent("event", "tool_start", { tool: "child_diagnosis" });
    }
    setManualInput({ ...input, [key]: value });
  };

  const extraLabelMap: Record<ExtracurricularsLevel, string> = {
    none: "",
    light: "月1万円 × 144ヶ月",
    standard: "月2万円 × 144ヶ月",
    enriched: "月3万円 × 144ヶ月",
    intensive: "月5万円 × 144ヶ月",
  };

  return (
    <>
      {/* 構造化データは app/child/layout.tsx（サーバー側）から出している */}
      <div className="min-h-screen bg-slate-900 text-white">
      {/* ブレッドクラム */}
      <div className="bg-slate-800 border-b border-slate-700">
        <div className="page-w px-4 py-3 flex items-center gap-2 text-xs text-slate-400">
          <Link href="/" className="hover:text-slate-300 transition-colors">ホーム</Link>
          <span>/</span>
          <span>子育て費用試算</span>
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
        tool="child"
        title={<>子育て費用は、<br /><span className="text-blue-400">何歳でいちばんかかる？</span></>}
        figure={<ChildYears yearly={yearly} now={input.childCurrentAge} />}
        answers={[
          { label: "1人あたり、大学まで", value: Math.round(result.totalPerChild).toLocaleString(), unit: "万円" },
          { label: `いちばん重い${yearly.indexOf(peak)}歳の1年`, value: Math.round(peak).toLocaleString(), unit: "万円" },
        ]}
        choices={[
          { label: "小中高は？", value: input.schoolPolicy, onChange: (v: SchoolPolicy) => update("schoolPolicy", v), options: [["all_public", "ずっと公立"], ["junior_private", "中学から私立"], ["elem_private", "小学校から私立"]] },
          { label: "大学は？", value: input.university, onChange: (v: UniversityType) => update("university", v), options: [["national", "国立"], ["private_arts", "私立文系"], ["private_science", "私立理系"]] },
        ]}
        note="棒1本が1年分で、薄い棒はもう過ぎた年。食費や住居費、児童手当などの支援は入っていません。"
      />

      <div className="page-w tool-page px-4 py-8 space-y-8">

        {/* ─── 入力フォーム ─── */}
        <section id="form" className="tool-form bg-slate-800 rounded-2xl border border-slate-700 px-6 py-6 space-y-5">
          <div>
            <h2 className="text-base font-extrabold text-white">条件を細かく合わせる</h2>
          </div>

          <div className="space-y-4">
            <SelectField label="子供の人数" value={String(input.numChildren)} onChange={(v) => update("numChildren", Number(v) as NumChildren)}
              options={[{ value: "1", label: "1人" }, { value: "2", label: "2人" }, { value: "3", label: "3人" }]} />
            <SelectField label="お子さんの現在の年齢" value={String(input.childCurrentAge)} onChange={(v) => update("childCurrentAge", Number(v))}
              hint="今から積み立てると月いくら必要かを計算します"
              options={Array.from({ length: 11 }, (_, i) => ({ value: String(i), label: `${i}歳` }))} />
            <SelectField label="出産費用（総額）" value={input.birthCost} onChange={(v) => update("birthCost", v as BirthCost)}
              hint={`出産育児一時金${BIRTH_LUMP_SUM}万円は自動で差し引きます`}
              options={[
                { value: "none", label: "含めない" },
                { value: "standard", label: `正常分娩 — 総額 約${BIRTH_GROSS.standard}万円` },
                { value: "premium", label: `無痛分娩・人気産院 — 総額 約${BIRTH_GROSS.premium}万円` },
              ]} />
            <SelectField label="産休・育休を取る方の年収（月給×12）" value={String(input.parentIncome)} onChange={(v) => update("parentIncome", Number(v))}
              hint="賞与を除いた額面月給の12ヶ月分。給付金の概算に使います（入力しなくても試算できます）"
              options={[
                { value: "0", label: "計算しない" },
                ...[300, 400, 500, 600, 700, 800].map((v) => ({ value: String(v), label: `${v}万円` })),
              ]} />
            <SelectField label="保育園（0〜2歳）" value={input.nursery} onChange={(v) => update("nursery", v as NurseryType)}
              hint="3〜5歳は幼保無償化対象（副食費等の実費のみ）"
              options={[
                { value: "hoiku_public", label: "認可保育園 — 0円（都内は無償）" },
                { value: "hoiku_private", label: "認可外保育園 — 約7万円/月（補助を引く前）" },
              ]} />
            <SelectField label="小中高の教育方針" value={input.schoolPolicy} onChange={(v) => update("schoolPolicy", v as SchoolPolicy)}
              options={[
                { value: "all_public", label: "全公立" },
                { value: "junior_private", label: "中学から私立" },
                { value: "elem_private", label: "小学校から私立" },
              ]} />
            <SelectField label="中学受験（小4〜小6の塾）" value={input.juken} onChange={(v) => update("juken", v as JukenPlan)}
              hint={input.schoolPolicy === "elem_private" ? "小学校から私立の場合は計上しません" : "都内の大手進学塾は3年間で約300万円かかります"}
              options={[
                { value: "none", label: "受験しない" },
                { value: "juken", label: `受験する — 約${JUKEN_COST}万円（小4〜6の3年間）` },
              ]} />
            <SelectField label="大学" value={input.university} onChange={(v) => update("university", v as UniversityType)}
              options={[
                { value: "national", label: "国立大学 — 約244万円（4年）" },
                { value: "private_arts", label: "私立文系 — 約350万円（4年）" },
                { value: "private_science", label: "私立理系 — 約510万円（4年）" },
              ]} />
            <SelectField label="習い事レベル（6〜18歳）" value={input.extracurriculars} onChange={(v) => update("extracurriculars", v as ExtracurricularsLevel)}
              options={[
                { value: "none", label: "なし" },
                { value: "light", label: "月1万円（1種類）— 12年で144万円" },
                { value: "standard", label: "月2万円（2種類）— 12年で288万円" },
                { value: "enriched", label: "月3万円（充実）— 12年で432万円" },
                { value: "intensive", label: "月5万円（本格的）— 12年で720万円" },
              ]} />
          </div>

          <button
            onClick={handleCalculate}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold text-base px-6 py-4 rounded-xl transition-colors"
          >
            人数分の総額と内訳を見る
          </button>
        </section>

        {/* ─── 結果 ─── */}
        <SchoolRoutes
          routes={([["all_public", "ずっと公立"], ["junior_private", "中学から私立"], ["elem_private", "小学校から私立"]] as const).map(([policy, name]) => ({
            name,
            yearly: yearlyChildCosts({ ...input, schoolPolicy: policy }),
            selected: input.schoolPolicy === policy,
          }))}
        />

        {opened && (
          <div id="child-result" className="scroll-mt-6 space-y-5">

            {/* 総額サマリー */}
            <section className="bg-slate-800 rounded-2xl border border-slate-700 px-6 py-6 space-y-4">
              <div>
                <p className="text-base font-bold text-slate-200">{input.numChildren}人分、0歳から大学卒業まで</p>
                <p className="mt-1 whitespace-nowrap text-5xl font-black leading-none text-slate-100">{Math.round(result.grandTotal).toLocaleString()}<span className="ml-1 text-2xl font-bold">万円</span></p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-blue-500/10 border border-blue-500/20 p-4 text-center">
                  <p className="text-xs text-blue-400 font-semibold mb-1">1人あたり</p>
                  <p className="text-2xl font-extrabold text-blue-300">
                    {result.totalPerChild.toLocaleString()}
                    <span className="text-sm font-semibold ml-0.5 text-blue-400">万円</span>
                  </p>
                </div>
                <div className="rounded-xl bg-indigo-500/10 border border-indigo-500/20 p-4 text-center">
                  <p className="text-xs text-indigo-400 font-semibold mb-1">月換算の積立目安</p>
                  <p className="text-2xl font-extrabold text-indigo-300">
                    {result.monthlyBurden.toLocaleString()}
                    <span className="text-sm font-semibold ml-0.5 text-indigo-400">万円/月</span>
                  </p>
                  <p className="text-xs text-slate-600 mt-0.5">総額÷264ヶ月</p>
                </div>
              </div>

              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-bold text-emerald-400">今から始めると月いくら？</p>
                  <p className="text-xs text-slate-400 mt-0.5">現在{input.childCurrentAge}歳 → 残り{result.monthsRemaining}ヶ月（22歳まで）</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-2xl font-extrabold text-emerald-400">
                    {result.monthlyFromNow.toLocaleString()}
                    <span className="text-sm font-semibold ml-0.5 text-emerald-500">万円/月</span>
                  </p>
                </div>
              </div>

              {result.birth.grossCost > 0 && (
                <div className="rounded-xl border border-pink-500/30 bg-pink-500/10 px-4 py-3 space-y-2">
                  <p className="text-xs font-bold text-pink-400">出産期の収支（{input.numChildren}人分）</p>
                  <div className="space-y-1 text-xs text-slate-300">
                    <div className="flex justify-between">
                      <span>出産費用の総額</span>
                      <span className="font-semibold text-slate-200">−{result.birth.grossCost.toLocaleString()}万円</span>
                    </div>
                    <div className="flex justify-between">
                      <span>出産育児一時金</span>
                      <span className="font-semibold text-emerald-400">＋{result.birth.lumpSum}万円</span>
                    </div>
                    <div className="flex justify-between">
                      <span>応援ギフト・妊婦健診補助</span>
                      <span className="font-semibold text-emerald-400">＋{result.birth.gifts}万円</span>
                    </div>
                    {result.birth.maternityAllowance > 0 && (
                      <div className="flex justify-between">
                        <span>出産手当金（産休98日）</span>
                        <span className="font-semibold text-emerald-400">＋{result.birth.maternityAllowance.toLocaleString()}万円</span>
                      </div>
                    )}
                    {result.birth.parentalLeaveBenefit > 0 && (
                      <div className="flex justify-between">
                        <span>育児休業給付金（約10ヶ月）</span>
                        <span className="font-semibold text-emerald-400">＋{result.birth.parentalLeaveBenefit.toLocaleString()}万円</span>
                      </div>
                    )}
                  </div>
                  <div className="border-t border-pink-500/30 pt-2 flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-200">差引（給付 − 費用）</span>
                    <span className={`text-lg font-extrabold ${result.birth.netBalance >= 0 ? "text-emerald-400" : "text-pink-400"}`}>
                      {result.birth.netBalance >= 0 ? "＋" : "−"}{Math.abs(result.birth.netBalance).toLocaleString()}
                      <span className="text-sm font-semibold ml-0.5">万円</span>
                    </span>
                  </div>
                  {result.birth.parentalLeaveBenefit > 0 ? (
                    <p className="text-xs text-slate-400 leading-relaxed">
                      ※ 出産手当金・育児休業給付金は<strong className="text-slate-400">休業中の収入の代わり</strong>に支給されるものです。働き続けた場合と比べれば減収になるため、この差引がそのまま貯金になるわけではありません。
                    </p>
                  ) : (
                    <p className="text-xs text-slate-400 leading-relaxed">
                      ※ 産休・育休を取る方の年収を入力すると、出産手当金・育児休業給付金も含めた収支が出ます。
                    </p>
                  )}
                </div>
              )}
            </section>

            {mansionIncome && (
              <div className="rounded-xl bg-indigo-500/10 border border-indigo-500/30 px-4 py-3 space-y-1">
                <p className="text-xs font-bold text-indigo-400">マンション診断との連携</p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  マンション診断の年収 <strong>{mansionIncome.toLocaleString()}万円</strong> をベースにすると、月換算の積立目安 <strong>{result.monthlyBurden}万円</strong> は月収比 <strong className={(result.monthlyBurden * 12 / mansionIncome) * 100 > 15 ? "text-orange-400" : "text-indigo-300"}>{((result.monthlyBurden * 12 / mansionIncome) * 100).toFixed(1)}%</strong>{(result.monthlyBurden * 12 / mansionIncome) * 100 > 15 ? "（住居費と並行すると家計が厳しくなる可能性があります）" : "（住居費と並行しても比較的管理しやすい水準です）"}
                </p>
              </div>
            )}

            {/* フェーズ別カード */}
            <section className="bg-slate-800 rounded-2xl border border-slate-700 px-6 py-6 space-y-4">
              <div>
                <h2 className="text-base font-extrabold text-white">1人あたりの内訳</h2>
                <p className="text-xs text-slate-400 mt-0.5">※ 習い事費用（6〜18歳）は各フェーズに含まれていません。総額に別途加算されています。</p>
              </div>
              <dl className="divide-y divide-slate-700 text-sm">
                {result.phases.map((phase) => (
                  <div key={phase.label} className="flex items-baseline justify-between gap-3 py-2.5">
                    <dt className="text-slate-200">{phase.label}<span className="ml-2 text-xs text-slate-400">{phase.ageRange}</span></dt>
                    <dd className="whitespace-nowrap font-bold tabular-nums">{phase.costPerChild.toLocaleString()}万円</dd>
                  </div>
                ))}
              </dl>
              {input.extracurriculars !== "none" && (
                <div className="rounded-xl border border-slate-600 bg-slate-700/50 p-4 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold text-slate-300">習い事（6〜18歳）</p>
                    <p className="text-xs text-slate-400">{extraLabelMap[input.extracurriculars]}</p>
                  </div>
                  <p className="text-lg font-extrabold text-slate-200">
                    {result.extraCostPerChild.toLocaleString()}
                    <span className="text-sm font-semibold ml-0.5 text-slate-400">万円/人</span>
                  </p>
                </div>
              )}
            </section>

            <div className="rounded-xl bg-blue-500/10 border border-blue-500/20 px-4 py-3">
              <p className="text-xs text-blue-300 leading-relaxed">
                <strong>簡易試算について：</strong>本ツールは一般的な費用相場をもとにした参考情報です。実際の費用は地域・学校・家庭状況により異なります。
              </p>
            </div>

            {/* FP CTA */}
            <div className="rounded-2xl border border-teal-500/30 bg-teal-500/10 px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex-1 space-y-1">
                <p className="text-xs font-bold text-teal-400 uppercase tracking-wide">PR</p>
                <p className="text-sm font-bold text-white">
                  住宅費と教育費の両立を、FPに無料で相談できます
                </p>
                <p className="text-xs text-slate-400">お金のプロが家計全体を診断。子育て費用・積立プランを個別にアドバイス。</p>
              </div>
              <a href="https://px.a8.net/svt/ejp?a8mat=4AZGC3+FAPZCI+5UJQ+5YJRM" rel="sponsored nofollow noopener" target="_blank"
                onClick={() => sendGAEvent("event", "affiliate_click", { link_name: "おかねと暮らし相談", page: "child" })}
                className="shrink-0 inline-block bg-teal-600 hover:bg-teal-500 text-white font-bold text-sm px-5 py-2.5 rounded-xl text-center transition-colors">
                FPに無料で相談する →
              </a>
              <img width={1} height={1} src="https://www10.a8.net/0.gif?a8mat=4AZGC3+FAPZCI+5UJQ+5YJRM" alt="" style={{ display: "block" }} />
            </div>

            {!fromPlan && (
              <section className="rounded-2xl border border-indigo-500/30 bg-indigo-500/10 px-5 py-4 space-y-2">
                <p className="text-sm font-bold text-white">住宅・車と合わせて見るとどうなる？</p>
                <p className="text-xs text-slate-300 leading-relaxed">
                  この試算結果を引き継いで、「わが家のプラン」で住宅・車の費用もまとめて確認できます。
                </p>
                <button
                  onClick={handleBridgeToPlan}
                  className="inline-block bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm px-5 py-2.5 rounded-xl transition-colors"
                >
                  わが家のプランで確認する →
                </button>
              </section>
            )}

            {/* マンション診断CTA */}
            <section className="rounded-2xl border border-blue-500/30 bg-gradient-to-r from-blue-600/20 to-indigo-600/20 px-5 py-5">
              <div className="space-y-3">
                <p className="text-xs font-bold text-blue-400 uppercase tracking-wide">関連ツール</p>
                <p className="text-sm font-bold text-white">住宅ローンとの両立シミュレーションもチェックしませんか？</p>
                <p className="text-xs text-slate-400 leading-relaxed">都内マンション購入診断では、世帯年収・頭金・管理費から「無理なく買える価格」を算出します。</p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <Link href="/" className="inline-block bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm px-5 py-2.5 rounded-xl text-center transition-colors">
                    マンション購入診断を試す →
                  </Link>
                  <Link href="/birth" className="inline-block bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold text-sm px-5 py-2.5 rounded-xl text-center transition-colors">
                    出産費用シミュレーターを試す →
                  </Link>
                  <Link href="/car" className="inline-block bg-slate-700 hover:bg-slate-600 text-slate-200 font-bold text-sm px-5 py-2.5 rounded-xl text-center transition-colors">
                    車コスト診断を試す →
                  </Link>
                </div>
              </div>
            </section>

            {/* 保険相談 CTA */}
            <div className="rounded-2xl border border-pink-500/30 bg-pink-500/10 px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex-1 space-y-1">
                <p className="text-xs font-bold text-pink-400 uppercase tracking-wide">PR</p>
                <p className="text-sm font-bold text-white">子育て中ママのための保険、見直していますか？</p>
                <p className="text-xs text-slate-400">妊娠・出産・子育て期に合わせた保険プランをFPが無料で診断。20社以上から最適な保険を提案。</p>
              </div>
              <a href="https://px.a8.net/svt/ejp?a8mat=4AZLSJ+79YQYA+503M+60H7M" rel="sponsored nofollow noopener" target="_blank"
                onClick={() => sendGAEvent("event", "affiliate_click", { link_name: "ベビープラネット", page: "child" })}
                className="shrink-0 inline-block bg-pink-500 hover:bg-pink-400 text-white font-bold text-sm px-5 py-2.5 rounded-xl text-center transition-colors">
                無料で保険を相談する →
              </a>
              <img width={1} height={1} src="https://www18.a8.net/0.gif?a8mat=4AZLSJ+79YQYA+503M+60H7M" alt="" style={{ display: "block" }} />
            </div>

            {/* 学資保険 CTA */}
            <div className="rounded-2xl border border-blue-500/30 bg-blue-500/10 px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex-1 space-y-1">
                <p className="text-xs font-bold text-blue-400 uppercase tracking-wide">PR</p>
                <p className="text-sm font-bold text-white">学資保険で教育費を確実に準備しませんか？</p>
                <p className="text-xs text-slate-400">元本保証＋返戻率110〜120%の学資保険。子どもが生まれたら早めに始めるほど有利。</p>
              </div>
              <a href="https://px.a8.net/svt/ejp?a8mat=4AZLSJ+7AK6K2+4GN2+5ZEMP" rel="sponsored nofollow noopener" target="_blank"
                onClick={() => sendGAEvent("event", "affiliate_click", { link_name: "ガーデン学資保険", page: "child" })}
                className="shrink-0 inline-block bg-blue-600 hover:bg-blue-500 text-white font-bold text-sm px-5 py-2.5 rounded-xl text-center transition-colors">
                学資保険を無料で相談する →
              </a>
              <img width={1} height={1} src="https://www18.a8.net/0.gif?a8mat=4AZLSJ+7AK6K2+4GN2+5ZEMP" alt="" style={{ display: "block" }} />
            </div>
          </div>
        )}

        {/* ─── 計算の考え方 ─── */}
        <section className="tool-about bg-slate-800 rounded-2xl border border-slate-700 p-6 space-y-5">
          <div>
            <p className="text-xs font-bold text-blue-400 uppercase tracking-wide mb-1">計算の考え方</p>
            <h2 className="text-base font-extrabold text-white">「フェーズ別コスト」で教育費の全体像を把握します</h2>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              子育て費用は「生まれた瞬間から大学卒業まで」の長期にわたります。フェーズごとに費用の山があり、特に大学期と中高私立期は一時的に家計負担が急増します。
            </p>
          </div>
          <div className="space-y-4">
            <LogicPoint title="乳幼児期が最初の山（0〜5歳）" desc="認可外なら保育園が月7万円ほど、初期のベビー用品が50万円ほどかかります。都内の認可保育園は2025年9月から第1子も無償なので、0円で計算しています。3〜5歳は幼保無償化の対象ですが、副食費等の実費は発生します。" />
            <LogicPoint title="教育方針で中高期が大きく変わる" desc="全公立なら中高の月コストは約0.5〜2万円ですが、中学から私立になると月7万円に跳ね上がります。この差が最も影響を与える選択です。" />
            <LogicPoint title="大学費用は4年間で一気にかかる" desc="国立244万・私立文系350万・私立理系510万（入学金込み）。奨学金・学資保険・NISAなどの準備が間に合うよう、早めの積立計画が重要です。" />
          </div>
          <div className="rounded-xl bg-blue-500/10 border border-blue-500/20 px-4 py-3">
            <p className="text-xs text-blue-300 leading-relaxed">
              <strong>簡易試算について：</strong>費用は文部科学省・各種調査の平均値をもとにした参考値です。地域・学校・家庭状況により実際の費用は異なります。
            </p>
          </div>
        </section>

        {/* ─── 学資保険・NISA ─── */}
        <section className="tool-about bg-slate-800 rounded-2xl border border-slate-700 p-6 space-y-5">
          <div>
            <p className="text-xs font-bold text-blue-400 uppercase tracking-wide mb-1">教育費の準備方法</p>
            <h2 className="text-base font-extrabold text-white">積立は早く始めるほど有利です</h2>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              子どもが0歳のうちに月3〜5万円の積立を始めると、大学入学までに200〜400万円を無理なく準備できます。
            </p>
          </div>
          <div className="rounded-xl bg-blue-500/10 border border-blue-500/20 px-4 py-3 space-y-1">
            <p className="text-xs font-bold text-slate-200">よくある準備パターン</p>
            <ul className="text-xs text-slate-300 space-y-1 leading-relaxed">
              <li>・<strong>学資保険</strong>：元本保証型。返戻率110〜120%が目安。低リスクで確実に積み立てたい方向け。</li>
              <li>・<strong>NISA（つみたて投資枠）</strong>：長期で運用すればリターンが期待できる。18年あれば複利効果も。</li>
              <li>・<strong>組み合わせ</strong>：必要額の半分を学資保険で確保、残りをNISAで運用するのが一般的。</li>
            </ul>
          </div>
        </section>

        {/* ─── 補助金セクション ─── */}
        <SubsidySection result={opened ? result : null} input={input} />

        {/* ─── FAQ ─── */}
        <section className="tool-after bg-slate-800 rounded-2xl border border-slate-700 px-6 py-6">
          <h2 className="text-base font-extrabold text-white mb-1 text-center">よくある質問</h2>
          <p className="text-xs text-slate-400 mb-5 text-center">子育て費用診断についてよく寄せられる疑問にお答えします</p>
          {CHILD_FAQ.map((f) => (
            <FaqItem key={f.q} q={f.q} a={f.a} />
          ))}
        </section>

        {/* ─── フッター ─── */}
        <footer className="tool-after text-center text-xs text-slate-400 pb-4 space-y-1">
          <p>本ツールは参考情報の提供を目的としています。投資・金融アドバイスではありません。</p>
          <p>© 2026 30Lab</p>
        </footer>

      </div>
      </div>
    </>
  );
}

export default function ChildCostPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-900 text-white flex items-center justify-center">
          <p className="text-slate-400 text-sm">読み込み中…</p>
        </div>
      }
    >
      <ChildCostPageInner />
    </Suspense>
  );
}
