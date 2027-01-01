"use client";

import { useRef, useState } from "react";
import { sendGAEvent } from "@next/third-parties/google";
import PropertyDiagnosis, { calcFutureRatio, type FormState } from "@/components/PropertyDiagnosis";
import TsuboPriceComparison from "@/components/TsuboPriceComparison";
import ToolHero from "@/components/ToolHero";
import StreetScene from "@/components/figures/StreetScene";
import { calcAreaPrice, findArea } from "@/lib/areaData";

const TABS = [
  { id: "single",  label: "1件を見る" },
  { id: "compare", label: "物件どうしを比べる" },
] as const;

type TabId = (typeof TABS)[number]["id"];

/** 入力が空の間に図へ出す例。築年数と徒歩は、診断で未入力のときに使う値と同じ */
const SAMPLE = { price: 7500, sqm: 70, age: 5, walk: 10 };

const num = (text: string, fallback: number) => {
  const n = parseFloat(text);
  return Number.isFinite(n) ? n : fallback;
};

export default function CheckPageTabs() {
  const [active, setActive] = useState<TabId>("single");
  const [form, setForm] = useState<FormState>({
    price: "", sqm: "", area: "世田谷区",
    buildingAge: "", walkMinutes: "", managementFee: "",
  });
  const hasStarted = useRef(false);

  const change = (key: keyof FormState, value: string) => {
    if (!hasStarted.current) {
      hasStarted.current = true;
      sendGAEvent("event", "tool_start", { tool: "property_diagnosis" });
    }
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  // 打ち込んでいる途中の「7」や「75」で図が潰れないよう、現実的な桁になるまでは例を出しておく
  const typed = num(form.price, 0);
  const price = typed >= 500 ? typed : SAMPLE.price;
  const typedSqm = num(form.sqm, 0);
  const sqm = typedSqm >= 10 ? typedSqm : SAMPLE.sqm;
  const age = Math.max(0, num(form.buildingAge, SAMPLE.age));
  const walk = Math.max(1, num(form.walkMinutes, SAMPLE.walk));
  const area = findArea(form.area);
  const areaPrice = area ? calcAreaPrice(area, sqm) : price;
  const futurePrice = Math.round(price * calcFutureRatio(form.area, walk, age));
  const diff = Math.round(((price - areaPrice) / areaPrice) * 100);
  const isSample = typed < 500;

  return (
    <div>
      <ToolHero
        tool="property"
        title={<>気になる物件、<br /><span className="text-blue-400">この値段は高い？</span></>}
        figure={<StreetScene price={price} areaPrice={areaPrice} areaName={form.area} futurePrice={futurePrice} age={age} walk={walk} />}
        answers={[
          { label: `${form.area}の平均より`, value: String(Math.abs(diff)), unit: diff === 0 ? "%（ほぼ同じ）" : diff > 0 ? "% 高い" : "% 安い" },
          { label: "10年後は、いまより", value: (futurePrice - price).toLocaleString().replace("-", "−"), unit: "万円" },
        ]}
        choices={[
          { label: "駅から何分？", value: walk, onChange: (v: number) => change("walkMinutes", String(v)), options: [[3, "3分"], [7, "7分"], [10, "10分"], [15, "15分"], [20, "20分"]] },
          { label: "築何年？", value: age, onChange: (v: number) => change("buildingAge", String(v)), options: [[0, "新築"], [5, "5年"], [10, "10年"], [20, "20年"], [30, "30年"]] },
        ]}
        note={<>{isSample && <>いまは、{form.area}の{sqm}㎡・{price.toLocaleString()}万円の部屋を例にしています。見ている物件の価格を下に入れると、図も変わります。</>}区の平均は2024年の推計単価から、10年後は区・駅徒歩・築年数から計算した推計で、値下がりや値上がりを保証するものではありません。</>}
      />

      <div className="page-w space-y-4 px-4 pt-8">
        <div role="group" aria-label="使い方" className="grid grid-cols-2 gap-1">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              aria-pressed={active === tab.id}
              onClick={() => setActive(tab.id)}
              className="min-h-12 bg-[#f1f3f4] px-1 text-sm font-bold text-[var(--ink)] hover:bg-[var(--rule)] aria-pressed:bg-[var(--main)] aria-pressed:text-white"
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className={active === "single" ? "block" : "hidden"}>
          <PropertyDiagnosis form={form} onFormChange={change} />
        </div>
        <div className={active === "compare" ? "block" : "hidden"}>
          <TsuboPriceComparison />
        </div>
      </div>
    </div>
  );
}
