"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { MoneyScene } from "@/components/MoneyStacks";
import { trackPlanEvent } from "@/lib/analytics";
import { createDefaultProfile, loadLifeProfile, saveLifeProfile } from "@/lib/lifePlan";
import {
  birthCost, carCost, homeCost, sumLines,
  type BirthChoice, type CarChoice, type CostLine, type HomeChoice, type Range,
} from "@/lib/eventCosts";

type EventKey = "home" | "birth" | "car";
type Choices = {
  home: Exclude<HomeChoice, "none">;
  birth: Exclude<BirthChoice, "none">;
  car: Exclude<CarChoice, "none">;
};

const EVENTS: {
  key: EventKey; name: string; question: string;
  options: [Choices[EventKey], string][]; link: { href: string; label: string };
}[] = [
  {
    key: "home", name: "家を買う", question: "いくらの家",
    options: [[5000, "5,000万"], [6000, "6,000万"], [8000, "8,000万"], [10000, "1億"]],
    link: { href: "/loan", label: "金利や期間を変えて計算する" },
  },
  {
    key: "birth", name: "子ども", question: "産み方",
    options: [["standard", "正常分娩"], ["premium", "無痛分娩"]],
    link: { href: "/articles/ikukyu-jutaku-loan", label: "給付金が入るまで、貯金で足りるか計算する" },
  },
  {
    key: "car", name: "車", question: "持ち方",
    options: [["carshare", "カーシェア"], ["used", "中古車"], ["new", "新車"]],
    link: { href: "/car", label: "使う日数や駐車場代を変えて計算する" },
  },
];

/** 10万円以上は整数、それ未満は0.5刻み。幅がなくなれば1つの数字で出す。単位は表の見出しに書く */
function amount([low, high]: Range): string {
  const round = (v: number) => (v < 10 ? Math.round(v * 2) / 2 : Math.round(v));
  const text = (v: number) => round(v).toLocaleString("ja-JP");
  return round(low) === round(high) ? text(low) : `${text(low)}〜${text(high)}`;
}

/** PCでは表の見出しが付かないので、金額のそばに「最初に」「毎月」を出す */
function Unit({ label }: { label: string }) {
  return <span className="mr-2 hidden text-sm font-normal text-[var(--ink-soft)] lg:inline">{label}</span>;
}

function Lines({ title, lines }: { title: string; lines: CostLine[] }) {
  if (lines.length === 0) return null;
  return (
    <div>
      <p className="font-bold">{title}</p>
      <ul>
        {lines.map((line) => (
          <li key={line.label} className="border-b border-[var(--rule)] py-1.5">
            <span className="flex justify-between gap-3">
              <span>{line.label}</span>
              <span className="shrink-0 tabular-nums">{amount(line.value)}万円</span>
            </span>
            {line.note && <span className="block text-xs leading-relaxed text-[var(--ink-soft)]">{line.note}</span>}
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * トップの入り口。合計を一番大きく見せ、予定に印を付けると合計に入る。
 * 最初から家の答えが入っていて、何も押さなくても読める。判定はしない。
 */
export default function EventCosts() {
  const router = useRouter();
  const [added, setAdded] = useState<Record<EventKey, boolean>>({ home: true, birth: false, car: false });
  const [choices, setChoices] = useState<Choices>({ home: 6000, birth: "standard", car: "used" });
  const [saveError, setSaveError] = useState(false);
  const tracked = useRef(new Set<EventKey>());

  // 選んだ内容は送らず、触ったイベントだけを1回ずつ数える
  const track = (event: EventKey) => {
    if (tracked.current.has(event)) return;
    tracked.current.add(event);
    trackPlanEvent("event_cost_change", { event });
  };

  const costs = { home: homeCost(choices.home), birth: birthCost(choices.birth), car: carCost(choices.car) };
  const active = EVENTS.filter((e) => added[e.key]);
  const initial = sumLines(active.flatMap((e) => costs[e.key].initial));
  const monthly = sumLines(active.flatMap((e) => costs[e.key].monthly));
  const deposit = costs.home.initial[0].value;

  function continuePlan() {
    const previous = loadLifeProfile();
    if (previous && !window.confirm("保存済みプランの家・子ども・車の条件を、ここで選んだ内容に変更します。年収や貯金は維持します。")) return;
    const profile = previous ?? createDefaultProfile();
    profile.entryIntent = "all";
    profile.housing = added.home
      ? { ...profile.housing, intent: "considering", targetPrice: choices.home, downPayment: deposit[1] }
      : { ...profile.housing, intent: "none" };
    profile.family = added.birth
      ? { ...profile.family, children: profile.family.children === 0 ? 1 : profile.family.children, birthPlan: choices.birth }
      : { ...profile.family, children: 0 };
    profile.car = { ...profile.car, plan: added.car ? choices.car : "none" };
    if (!saveLifeProfile(profile)) {
      setSaveError(true);
      return;
    }
    router.push("/plan?source=top_costs");
  }

  const row = "grid grid-cols-[1fr_7.25rem_4rem] sm:grid-cols-[1fr_9rem_6rem]";
  const cell = "flex items-center justify-end whitespace-nowrap tabular-nums lg:items-baseline lg:justify-start lg:text-xl";
  const totals: [string, Range][] = [["最初に", initial], ["毎月", monthly]];

  return (
    <div>
      <div className="bg-[var(--pale)]">
        <div className="page-w px-4 pt-6 page-narrow lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-end lg:gap-12 lg:pt-10">
        <h1 className="text-[2.125rem] font-extrabold leading-[1.25] sm:text-5xl sm:leading-[1.2] lg:self-center lg:pb-8 lg:text-6xl lg:leading-[1.2]">
          家、子ども、車。
          <br />
          最初にいくら、
          <br />
          毎月いくら？
        </h1>
        <div className="mt-3">
          <MoneyScene
            items={EVENTS.map((e) => {
              const [low, high] = sumLines(costs[e.key].initial);
              return { label: e.name, low, high, outlined: !added[e.key] };
            })}
          />
        </div>
        </div>
      </div>

      <div aria-live="polite" className="sticky top-12 on-main z-10 bg-[var(--main)] text-white">
        <dl className="page-w px-4 py-3 page-narrow lg:grid lg:grid-cols-2 lg:gap-12">
          {totals.map(([label, value]) => (
            <div key={label} className="flex items-baseline justify-between gap-3 lg:justify-start lg:gap-6">
              <dt className="text-sm font-bold lg:text-xl">{label}</dt>
              <dd className="whitespace-nowrap font-extrabold tabular-nums">
                <span key={value.join()} className="cost-pop inline-block text-[2.125rem] leading-tight tracking-tight sm:text-5xl">{amount(value)}</span>
                <span className="ml-1 text-base">万円</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="page-w px-4 pt-4 page-narrow lg:pt-8">
        <div className={`${row} pb-1 text-xs text-[var(--ink-soft)] lg:block lg:pb-3 lg:text-sm`}>
          <p>足したい予定に印をつける</p>
          <p className="text-right lg:hidden">最初に</p>
          <p className="text-right lg:hidden">毎月</p>
        </div>

        <div className="lg:grid lg:grid-cols-3 lg:gap-x-10">

        {EVENTS.map((e) => {
          const on = added[e.key];
          return (
            <div key={e.key} className="border-t border-[var(--rule)]">
              <button
                type="button"
                aria-pressed={on}
                onClick={() => { track(e.key); setAdded({ ...added, [e.key]: !on }); }}
                className={`${row} group min-h-14 w-full lg:grid-cols-[1.5fr_1fr] lg:gap-x-3 lg:gap-y-2 lg:py-4 text-left font-bold ${on ? "" : "text-[var(--ink-soft)]"}`}
              >
                <span className="flex items-center gap-3 text-xl font-extrabold lg:col-span-2 lg:text-2xl">
                  <span aria-hidden="true" className={`flex h-6 w-6 shrink-0 items-center justify-center border-2 ${on ? "border-[var(--main)] bg-[var(--main)]" : "border-[var(--ink-soft)] group-hover:bg-[var(--pale)]"}`}>
                    {on && (
                      <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="#fff" strokeWidth="3.5">
                        <path d="M3.5 10.5 8 15 16.5 5" />
                      </svg>
                    )}
                  </span>
                  <span className={on ? "bg-[linear-gradient(transparent_55%,var(--pale)_55%)] px-0.5" : "px-0.5"}>{e.name}</span>
                </span>
                <span className={cell}><Unit label="最初に" />{amount(sumLines(costs[e.key].initial))}</span>
                <span className={cell}><Unit label="毎月" />{amount(sumLines(costs[e.key].monthly))}</span>
              </button>
              {on && (
                <div className="pb-4">
                  <div role="group" aria-label={e.question} className="flex gap-1">
                    {e.options.map(([option, label]) => (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={choices[e.key] === option}
                        onClick={() => { track(e.key); setChoices({ ...choices, [e.key]: option } as Choices); }}
                        className="min-h-11 flex-1 whitespace-nowrap bg-[#f1f3f4] text-sm font-bold hover:bg-[var(--rule)] aria-pressed:bg-[var(--main)] aria-pressed:text-white aria-pressed:font-extrabold"
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  {e.key === "home" && (
                    <p className="mt-2 text-sm leading-relaxed">うち<strong>{amount(deposit)}万円</strong>は、契約の日に払う手付金。</p>
                  )}
                  {e.key === "birth" && <p className="mt-2 text-sm leading-relaxed">ほかに、育休中は収入が減る。</p>}
                </div>
              )}
            </div>
          );
        })}
        </div>

        {active.length > 0 && (
          <button type="button" onClick={continuePlan} className="mt-2 min-h-14 on-main w-full lg:mt-6 lg:block lg:w-auto lg:px-12 bg-[var(--main)] px-4 text-lg font-extrabold text-white hover:bg-[var(--ink)]">
            わが家の収入で払えるか計算する
          </button>
        )}
        {saveError && (
          <p role="alert" className="mt-2 text-sm">
            条件を保存できませんでした。<Link href="/plan" className="underline">手入力で試算する</Link>
          </p>
        )}
        <p className="mt-3 text-xs leading-relaxed text-[var(--ink-soft)]">
          絵は、最初に用意する現金を100万円の束で積んだもの（1山で1,000万円）。点線は、条件で増える分と、まだ足していない予定です。東京で暮らす場合の目安です。家を買うと、いまの家賃はかからなくなります。
        </p>

        <div className="mt-4 lg:grid lg:grid-cols-3 lg:items-start lg:gap-x-10">
          {active.map((e) => (
            <details
              key={e.key}
              className="border-t border-[var(--rule)] text-sm"
              onToggle={(ev) => { if (ev.currentTarget.open) trackPlanEvent("event_cost_detail", { event: e.key }); }}
            >
              <summary className="cursor-pointer py-3 font-bold">{e.name}：何にいくら？</summary>
              <div className="space-y-4 pb-4">
                <Lines title="最初に" lines={costs[e.key].initial} />
                <Lines title="毎月" lines={costs[e.key].monthly} />
                <Link href={e.link.href} className="inline-block font-bold underline underline-offset-4">{e.link.label}</Link>
              </div>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
