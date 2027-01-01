import type { ScenarioSnapshot } from "@/lib/lifePlan/scenarios";
import { Person } from "./People";

type Kind = "home" | "living" | "education" | "car" | "invest";
const KINDS: { kind: Kind; name: string; fill: string; ink: string; test: RegExp }[] = [
  { kind: "home", name: "住まい", fill: "#2f5f80", ink: "#fff", test: /家賃|ローン|管理費|固定資産税|住宅/ },
  { kind: "living", name: "生活費", fill: "#7fa9c3", ink: "#1b2328", test: /生活費/ },
  { kind: "education", name: "教育費", fill: "#d9b08c", ink: "#1b2328", test: /教育/ },
  { kind: "car", name: "車", fill: "#8a969c", ink: "#1b2328", test: /車/ },
  { kind: "invest", name: "積立", fill: "#cfdfe8", ink: "#1b2328", test: /NISA/ },
];
const RED = "#ab372d";
const VIEW = 360;
const TOP = 44;
const FLOORS = 190;
const GROUND = TOP + FLOORS;

const num = (v: number) => (Math.round(v * 10) / 10).toLocaleString("ja-JP");
const signed = (v: number) => (v > 0 ? `+${num(v)}` : v < 0 ? `−${num(-v)}` : "0");

/** 図と見出しで使う、時点の短い呼び名 */
export const scenarioName = (s: ScenarioSnapshot) =>
  s.label.replace("住宅購入後", "購入後").replace("教育費ピーク", "教育費の山").replace("金利上昇時", "金利上昇");

/** 時点ごとの住人。建物の足元に立たせて、いつの話かが分かるようにする */
function Residents({ id, x }: { id: ScenarioSnapshot["id"]; x: number }) {
  const y = GROUND + 50;
  const him = <Person x={x - 9} y={y} h={42} />;
  const her = <Person x={x + 9} y={y} h={39} shirt="#d9b08c" hair="bob" />;
  if (id === "parental_leave") return <>{him}<Person x={x + 9} y={y} h={39} shirt="#d9b08c" hair="bob" holding /></>;
  if (id === "education_peak") return <><Person x={x - 16} y={y} h={42} /><Person x={x} y={y} h={38} shirt="#7fa9c3" pants="#2f5f80" bag="#8a5a44" /><Person x={x + 16} y={y} h={39} shirt="#d9b08c" hair="bob" /></>;
  return <>{him}{her}</>;
}

/**
 * 毎月の支出を階として積んだ建物を、時点ごとに並べる図。
 * 太い線が手取り収入で、線より上の階が赤字になる。
 */
export default function HouseholdTowers({ scenarios, names }: { scenarios: ScenarioSnapshot[]; names?: string[] }) {
  const max = Math.max(1, ...scenarios.flatMap((s) => [s.monthlyIncome, s.monthlyExpenses]));
  const unit = FLOORS / max;
  const col = VIEW / scenarios.length;
  const w = Math.min(54, col - 14);
  const used = KINDS.filter((k) => scenarios.some((s) => s.costs.some((c) => c.amount > 0 && k.test.test(c.label))));
  const nameOf = (i: number) => names?.[i] ?? scenarioName(scenarios[i]);
  const alt = scenarios.map((s, i) => `${nameOf(i)}は手取り${num(s.monthlyIncome)}万円、支出${num(s.monthlyExpenses)}万円、差は${signed(s.monthlyBalance)}万円`).join("。");

  return (
    <figure>
      <svg viewBox={`0 0 ${VIEW} ${GROUND + 76}`} role="img" aria-label={alt} className="block h-auto w-full">
        <rect x="0" y={GROUND} width={VIEW} height="54" fill="#e6f0f6" />
        {scenarios.map((s, i) => {
          const cx = col * (i + 0.5);
          const x = cx - w / 2;
          const incomeY = GROUND - s.monthlyIncome * unit;
          const roofY = GROUND - s.monthlyExpenses * unit;
          const floors = used
            .map((k) => ({ ...k, amount: s.costs.filter((c) => k.test.test(c.label)).reduce((n, c) => n + c.amount, 0) }))
            .filter((f) => f.amount > 0);
          const over = s.monthlyBalance < 0;
          const short = Math.max(0, incomeY - roofY);
          const clip = `over-${s.id}-${i}`;
          return (
            <g key={`${s.id}-${i}`}>
              {/* 収入の線まで余っている分は、空き部屋として輪郭だけ描く */}
              {!over && <rect x={x + 0.5} y={incomeY} width={w - 1} height={Math.max(0, roofY - incomeY)} fill="none" stroke="#7fa9c3" strokeDasharray="3 3" />}
              {floors.map((f, n) => {
                const below = floors.slice(0, n).reduce((m, v) => m + v.amount, 0);
                const h = f.amount * unit;
                const y = GROUND - (below + f.amount) * unit;
                return (
                  <g key={f.kind}>
                    <rect x={x} y={y} width={w} height={h} fill={f.fill} stroke="#fff" strokeWidth="1.5" />
                    {/* 窓。高さに応じて段数が増える */}
                    {Array.from({ length: Math.floor((h - 3) / 13) }, (_, row) => (
                      <path key={row} d={`M${x + 6} ${y + 5 + row * 13}v6M${x + w - 6} ${y + 5 + row * 13}v6`} stroke="#fff" strokeOpacity="0.65" strokeWidth="5" />
                    ))}
                    {h >= 12 && (!over || y + h / 2 - 7 >= incomeY) && <text x={cx} y={y + h / 2 + 4.5} textAnchor="middle" fontSize="12.5" fontWeight="700" fill={f.ink}>{num(f.amount)}</text>}
                  </g>
                );
              })}
              {over && (
                <>
                  <clipPath id={clip}><rect x={x} y={roofY} width={w} height={short} /></clipPath>
                  <rect x={x} y={roofY} width={w} height={short} fill={RED} fillOpacity="0.9" />
                  <path clipPath={`url(#${clip})`} d={Array.from({ length: 40 }, (_, n) => `M${x - 200 + n * 7} ${incomeY}l200 -200`).join("")} stroke="#fff" strokeOpacity="0.4" strokeWidth="1.5" />
                </>
              )}
              <path d={`M${x - 5} ${incomeY}H${x + w + 5}`} stroke="#1b2328" strokeWidth="3" />
              <text x={cx} y={Math.min(roofY, incomeY) - 8} textAnchor="middle" fontSize={scenarios.length > 3 ? 17 : 22} fontWeight="800" fill={over ? RED : "#1b2328"}>{signed(s.monthlyBalance)}</text>
              <Residents id={s.id} x={cx} />
              <text x={cx} y={GROUND + 70} textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#1b2328">{nameOf(i)}</text>
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-3 text-xs leading-relaxed text-slate-400">
        <span className="flex flex-wrap gap-x-3 gap-y-1">
          {used.map((k) => (
            <span key={k.kind} className="inline-flex items-center gap-1"><span aria-hidden="true" className="h-3 w-3" style={{ backgroundColor: k.fill }} />{k.name}</span>
          ))}
          <span className="inline-flex items-center gap-1"><span aria-hidden="true" className="h-[3px] w-4 bg-[#1b2328]" />手取り収入</span>
          {scenarios.some((s) => s.monthlyBalance < 0) && <span className="inline-flex items-center gap-1"><span aria-hidden="true" className="h-3 w-3" style={{ backgroundColor: RED }} />足りない分</span>}
        </span>
        <span className="mt-1 block">単位は万円／月。上の数字は、毎月の残り。</span>
      </figcaption>
    </figure>
  );
}
