"use client";

import { useState } from "react";

const initial = { income: 45, home: 18, living: 20, car: 5, drop: 10 };
const labels = { income: "手取り", home: "住居費", living: "生活費", car: "車の費用", drop: "育休中の手取り減少額" };

export default function MonthlyBudget() {
  const [values, setValues] = useState(initial);
  const balance = values.income - values.home - values.living;
  return (
    <section className="bg-slate-800 p-5 rounded-2xl text-sm space-y-4">
      <h2 className="font-bold text-lg">毎月いくら残る？（万円/月）</h2>
      {(Object.keys(initial) as (keyof typeof initial)[]).map(key => (
        <label key={key} className="block">
          <span className="float-right font-bold tabular-nums">{values[key]}万円</span>{labels[key]}
          <input className="block w-full mt-2 accent-blue-400" type="range" min={0}
            max={key === "drop" ? values.income : 100} value={values[key]}
            onChange={e => {
              const next = { ...values, [key]: Number(e.target.value) };
              setValues({ ...next, drop: Math.min(next.drop, next.income) });
            }} />
        </label>
      ))}
      <table aria-live="polite" className="w-full text-right tabular-nums">
        <thead><tr><th className="text-left">月の残り</th><th>車なし</th><th>車あり</th></tr></thead>
        <tbody>{[0, values.drop].map((drop, i) => (
          <tr key={i} className="border-t border-slate-600">
            <th className="text-left py-3">{i ? "育休中" : "通常"}</th>
            {[0, values.car].map((cost, j) => {
              const left = balance - drop - cost;
              return <td key={j} className={left < 0 ? "text-rose-300" : "text-emerald-300"}>{left}万円</td>;
            })}
          </tr>
        ))}</tbody>
      </table>
      <button className="text-blue-300 underline" type="button" onClick={() => setValues(initial)}>初期例に戻す</button>
    </section>
  );
}
