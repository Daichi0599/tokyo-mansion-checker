"use client";

import { useRef, type ReactNode } from "react";
import { trackPlanEvent } from "@/lib/analytics";

export interface HeroAnswer { label: string; value: string; unit: string }
export interface HeroChoice {
  label: string;
  options: readonly (readonly [value: string | number, label: string])[];
  value: string | number;
  onChange: (value: never) => void;
}

/**
 * 各ツールの最初の画面。トップと同じ並びで、問い・図・答え・選択肢を1画面に収める。
 * 何も押さなくても例の答えが出ていて、選ぶと図と数字がその場で変わる。
 */
export default function ToolHero({ tool, title, figure, answers = [], choices = [], note }: {
  tool: "mansion" | "property" | "car" | "birth" | "child";
  title: ReactNode;
  figure: ReactNode;
  answers?: HeroAnswer[];
  choices?: HeroChoice[];
  note?: ReactNode;
}) {
  const tracked = useRef(false);
  const choose = (choice: HeroChoice, value: string | number) => {
    if (!tracked.current) {
      tracked.current = true;
      trackPlanEvent("hero_choice", { tool });
    }
    choice.onChange(value as never);
  };

  return (
    <section>
      <div className="bg-[var(--pale)]">
        <div className="page-w page-narrow px-4 pt-5 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:items-end lg:gap-12 lg:pt-8">
          <h1 className="hero-title text-[1.875rem] font-extrabold leading-[1.3] text-[var(--ink)] sm:text-4xl lg:self-center lg:pb-8 lg:text-5xl lg:leading-[1.3]">{title}</h1>
          <div className="mt-3 lg:mt-0">{figure}</div>
        </div>
      </div>
      {answers.length > 0 && (
        <div aria-live="polite" className="on-main bg-[var(--main)] text-white">
          <dl className="page-w page-narrow px-4 py-3 lg:grid lg:grid-cols-2 lg:gap-12">
            {answers.map((a) => (
              <div key={a.label} className="flex items-baseline justify-between gap-3 lg:justify-start lg:gap-5">
                <dt className="text-sm font-bold lg:text-lg">{a.label}</dt>
                <dd className="whitespace-nowrap font-extrabold tabular-nums">
                  <span className="text-[1.875rem] leading-tight tracking-tight sm:text-5xl">{a.value}</span>
                  <span className="ml-1 text-base">{a.unit}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}
      <div className="page-w page-narrow px-4 pt-4 lg:pt-6">
        <div className="space-y-3 lg:grid lg:grid-cols-2 lg:gap-12 lg:space-y-0">
          {choices.map((c) => (
            <div key={c.label} role="group" aria-label={c.label}>
              <p className="mb-1.5 text-sm font-bold text-[var(--ink)]">{c.label}</p>
              <div className="flex gap-1">
                {c.options.map(([value, label]) => (
                  <button
                    key={value}
                    type="button"
                    aria-pressed={c.value === value}
                    onClick={() => choose(c, value)}
                    className="min-h-11 flex-1 whitespace-nowrap bg-[#f1f3f4] px-1 text-sm font-bold text-[var(--ink)] hover:bg-[var(--rule)] aria-pressed:bg-[var(--main)] aria-pressed:font-extrabold aria-pressed:text-white"
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        {note && <p className="mt-3 text-xs leading-relaxed text-[var(--ink-soft)]">{note}</p>}
      </div>
    </section>
  );
}
