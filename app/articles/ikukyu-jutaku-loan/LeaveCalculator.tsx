"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createDefaultProfile, loadLifeProfile, saveLifeProfile } from "@/lib/lifePlan";
import {
  DEFAULT_LEAVE_INPUT,
  compareLeaveLengths,
  longestSafeLeave,
  type LeaveCashflowInput,
} from "@/lib/leaveCashflow";

type Field = { key: keyof LeaveCashflowInput; label: string; min: number; max: number; step: number; unit: string };

const MAIN_FIELDS: Field[] = [
  { key: "savings", label: "いまの貯金（出産費用を払ったあと）", min: 0, max: 1000, step: 10, unit: "万円" },
  { key: "husbandSalary", label: "夫の月給（額面・賞与を除く）", min: 0, max: 100, step: 1, unit: "万円" },
  { key: "wifeSalary", label: "妻の月給（額面・賞与を除く）", min: 0, max: 100, step: 1, unit: "万円" },
  { key: "housing", label: "住居費（ローン＋管理費、または家賃）", min: 0, max: 50, step: 1, unit: "万円/月" },
  { key: "living", label: "生活費", min: 0, max: 60, step: 1, unit: "万円/月" },
];

const DETAIL_FIELDS: Field[] = [
  { key: "reserve", label: "手をつけずに残したい貯金", min: 0, max: 300, step: 10, unit: "万円" },
  { key: "husbandFirstPayment", label: "夫の初回入金（出産から）", min: 2, max: 7, step: 1, unit: "か月目" },
  { key: "wifeFirstPayment", label: "妻の初回入金（出産から）", min: 4, max: 9, step: 1, unit: "か月目" },
  { key: "husbandResidentTax", label: "夫の住民税", min: 0, max: 8, step: 0.5, unit: "万円/月" },
  { key: "wifeResidentTax", label: "妻の住民税", min: 0, max: 8, step: 0.5, unit: "万円/月" },
];

const fmt = (value: number) => Math.round(value).toLocaleString("ja-JP");

export default function LeaveCalculator() {
  const router = useRouter();
  const [input, setInput] = useState(DEFAULT_LEAVE_INPUT);
  const [selected, setSelected] = useState(3);
  const [saveError, setSaveError] = useState(false);

  const results = useMemo(() => compareLeaveLengths(input), [input]);
  const longest = longestSafeLeave(results);
  const current = results[selected];

  function continuePlan() {
    const previous = loadLifeProfile();
    if (previous && !window.confirm("保存済みプランの年収・賞与・貯金・生活費・育休の条件を、ここで入れた内容に変更します。住まい・教育・車の条件は維持します。")) return;
    const profile = previous ?? createDefaultProfile();
    profile.entryIntent = "all";
    // /plan では「あなた」が出産する側、「パートナー」がもう一方
    profile.household = {
      ...profile.household,
      userIncome: input.wifeSalary * 12,
      userBonusAnnual: 0,
      partnerIncome: input.husbandSalary * 12,
      partnerBonusAnnual: 0,
      savings: input.savings,
      monthlyLivingCost: input.living,
    };
    profile.family = {
      ...profile.family,
      children: profile.family.children === 0 ? 1 : profile.family.children,
      leaveTakerIncome: input.wifeSalary * 12,
      leaveMonths: 10,
      partnerLeaveMonths: selected,
    };
    if (!saveLifeProfile(profile)) {
      setSaveError(true);
      return;
    }
    router.push("/plan?source=leave_loan");
  }

  const renderField = ({ key, label, min, max, step, unit }: Field) => (
    <label key={key} className="block text-sm">
      <span className="flex justify-between gap-3">
        <span className="text-slate-300">{label}</span>
        <span className="shrink-0 font-bold tabular-nums">{input[key]}{unit}</span>
      </span>
      <input
        type="range"
        className="mt-2 block w-full accent-pink-400"
        min={min}
        max={max}
        step={step}
        value={input[key]}
        onChange={(e) => setInput({ ...input, [key]: Number(e.target.value) })}
      />
    </label>
  );

  return (
    <div className="rounded-2xl border border-slate-700 bg-slate-800 p-4 sm:p-5 space-y-5">
      {MAIN_FIELDS.map(renderField)}

      <details className="rounded-xl border border-slate-700 bg-slate-900/40 p-4">
        <summary className="cursor-pointer text-sm font-bold text-slate-200">入金の時期・住民税・残したい貯金を変える</summary>
        <div className="mt-4 space-y-5">{DETAIL_FIELDS.map(renderField)}</div>
      </details>

      <div aria-live="polite" className="rounded-xl border border-pink-500/30 bg-pink-500/10 p-4 text-center">
        <p className="text-xs text-pink-200">貯金を{input.reserve}万円残せる、夫の育休の長さ</p>
        <p className="mt-1 text-2xl font-black text-white">
          {longest === null
            ? "休まなくても足りない月がある"
            : longest === 0
              ? "1か月でも割り込む"
              : longest === 12
                ? "12か月まで"
                : `${longest}か月まで`}
        </p>
      </div>

      <table className="w-full text-right text-sm tabular-nums">
        <caption className="mb-2 text-left text-xs text-slate-400">月数を押すと、下に毎月の残高が出ます</caption>
        <thead className="text-xs text-slate-400">
          <tr>
            <th scope="col" className="text-left font-normal">夫の育休</th>
            <th scope="col" className="font-normal">いちばん減る月</th>
            <th scope="col" className="font-normal">そのときの貯金</th>
          </tr>
        </thead>
        <tbody>
          {results.filter((r) => [0, 1, 2, 3, 4, 6, 9, 12].includes(r.leaveMonths) || r.leaveMonths === longest).map((r) => (
            <tr key={r.leaveMonths} className={`border-t border-slate-700 ${r.leaveMonths === selected ? "bg-pink-500/10" : ""}`}>
              <th scope="row" className="text-left">
                <button
                  type="button"
                  aria-pressed={r.leaveMonths === selected}
                  onClick={() => setSelected(r.leaveMonths)}
                  className="min-h-11 text-pink-200 underline underline-offset-4"
                >
                  {r.leaveMonths === 0 ? "取らない" : `${r.leaveMonths}か月`}
                </button>
              </th>
              <td>{r.lowestMonth}か月目</td>
              <td className={r.ok ? "text-emerald-300" : "text-rose-300"}>{fmt(r.lowest)}万円</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div>
        <p className="text-sm font-bold text-white">
          {selected === 0 ? "夫が育休を取らない場合" : `夫が${selected}か月休む場合`}の毎月
        </p>
        <table className="mt-2 w-full text-right text-xs sm:text-sm tabular-nums">
          <thead className="text-slate-400">
            <tr>
              <th scope="col" className="text-left font-normal">産後</th>
              <th scope="col" className="font-normal">給料</th>
              <th scope="col" className="font-normal">給付金など</th>
              <th scope="col" className="font-normal">支出</th>
              <th scope="col" className="font-normal">貯金</th>
            </tr>
          </thead>
          <tbody>
            {current.months.map((m) => {
              const income = m.salary + m.husbandBenefit + m.wifeBenefit;
              return (
                <tr key={m.month} className={`border-t border-slate-700 ${income === 0 ? "bg-rose-500/10" : ""}`}>
                  <th scope="row" className="py-2 text-left font-normal">{m.month}か月目</th>
                  <td>{fmt(m.salary)}</td>
                  <td>{fmt(m.husbandBenefit + m.wifeBenefit)}</td>
                  <td>{fmt(m.spending)}</td>
                  <td className={m.balance < input.reserve ? "text-rose-300" : "text-slate-100"}>{fmt(m.balance)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="mt-2 text-xs text-slate-400">単位は万円。赤い行は、給料も給付金も入らない月です。</p>
      </div>

      <div className="border-t border-slate-700 pt-4">
        <button type="button" onClick={continuePlan} className="w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-500">
          この条件で、教育費や車まで含めて見る →
        </button>
        <p className="mt-2 text-xs leading-relaxed text-slate-400">
          月給・貯金・生活費・育休の月数を引き継ぎます。次の画面では「あなた」が出産する側です。住居費は物件価格から計算し直すので引き継ぎません。賞与も次の画面で足してください。
        </p>
        {saveError && (
          <p role="alert" className="mt-2 text-sm">
            条件を保存できませんでした。<Link href="/plan" className="underline">手入力で診断する</Link>
          </p>
        )}
      </div>
    </div>
  );
}
