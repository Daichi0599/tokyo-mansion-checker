/**
 * 金額を「100万円の札束」の高さで見せる図。1束＝100万円（1万円札100枚、厚さ約1cm）で、
 * 札の縦横と厚みの比率も実物に近づけている。動きは付けない静止画（SVG）。
 */

/** 10束（1,000万円）で1山 */
const PER_PILE = 10;
const W = 80; // 束の横幅
const T = 9; // 束の厚み
const DX = 22; // 奥行き（斜め）
const DY = 14;
const PILE_W = W + DX + 12;

export interface MoneyItem {
  label: string;
  /** 万円。幅があるときは low〜high */
  low: number;
  high?: number;
  /** 合計に入れていないもの。輪郭だけで描く */
  outlined?: boolean;
}

/** 1束分（端数は薄くなる）。y は底面の位置 */
function Bundle({ x, y, t, top, ghost }: { x: number; y: number; t: number; top: boolean; ghost: boolean }) {
  const side = `${x + W},${y} ${x + W + DX},${y - DY} ${x + W + DX},${y - DY - t} ${x + W},${y - t}`;
  const face = `${x},${y - t} ${x + DX},${y - t - DY} ${x + W + DX},${y - t - DY} ${x + W},${y - t}`;
  if (ghost) {
    return (
      <g fill="none" stroke="var(--main)" strokeWidth="1" strokeDasharray="3 2.5" strokeLinejoin="round">
        <rect x={x} y={y - t} width={W} height={t} />
        <polygon points={side} />
        {top && <polygon points={face} />}
      </g>
    );
  }
  // 上面の座標（u:横 0-1、v:奥行き 0-1）
  const p = (u: number, v: number) => `${x + u * W + v * DX},${y - t - v * DY}`;
  return (
    <g strokeLinejoin="round">
      <rect x={x} y={y - t} width={W} height={t} fill="#fff" stroke="var(--stack-line)" strokeWidth="0.8" />
      {t > 4 && <path d={`M${x} ${y - t / 3}h${W}M${x} ${y - (t * 2) / 3}h${W}`} stroke="var(--stack-paper)" strokeWidth="0.7" />}
      <polygon points={side} fill="var(--stack-side)" stroke="var(--stack-line)" strokeWidth="0.8" />
      {top && (
        <>
          <polygon points={face} fill="var(--stack-top)" stroke="var(--stack-line)" strokeWidth="0.8" />
          <polygon points={`${p(0.06, 0.14)} ${p(0.06, 0.86)} ${p(0.94, 0.86)} ${p(0.94, 0.14)}`} fill="none" stroke="var(--main)" strokeOpacity="0.45" strokeWidth="0.7" />
          <ellipse cx={x + 0.76 * W + 0.5 * DX} cy={y - t - 0.5 * DY} rx="7.5" ry="3.6" fill="var(--main)" fillOpacity="0.28" />
          <polygon points={`${p(0.4, 0)} ${p(0.4, 1)} ${p(0.54, 1)} ${p(0.54, 0)}`} fill="var(--main)" />
        </>
      )}
      <rect x={x + 0.4 * W} y={y - t} width={0.14 * W} height={t} fill="var(--main)" />
    </g>
  );
}

function piles(item: MoneyItem) {
  return Math.max(1, Math.ceil((item.high ?? item.low) / 100 / PER_PILE - 1e-9));
}

/** 1項目ぶんの山。x は左端、y は床 */
function Stacks({ item, x, y }: { item: MoneyItem; x: number; y: number }) {
  const low = item.low / 100;
  const high = (item.high ?? item.low) / 100;
  // 実線と点線の境目で切り、残りは1束ずつ積む
  const slabs: { from: number; to: number; ghost: boolean }[] = [];
  let at = 0;
  while (at < high - 1e-6) {
    const ghost = item.outlined || at >= low - 1e-6;
    const next = Math.min(Math.floor(at + 1 + 1e-6), high, ghost ? high : low);
    slabs.push({ from: at, to: next, ghost });
    at = next;
  }
  return (
    <>
      {slabs.map((s) => {
        const pile = Math.floor(s.from / PER_PILE + 1e-6);
        const isTop = s.to >= high - 1e-6 || Math.abs(s.to - (pile + 1) * PER_PILE) < 1e-6 || (!s.ghost && s.to >= low - 1e-6);
        return <Bundle key={s.from} x={x + pile * PILE_W} y={y - (s.from - pile * PER_PILE) * T} t={Math.max(1.2, (s.to - s.from) * T)} top={isTop} ghost={s.ghost} />;
      })}
    </>
  );
}

const yen = (v: number) => (v < 10 ? Math.round(v * 2) / 2 : Math.round(v)).toLocaleString("ja-JP");
const range = ({ low, high }: MoneyItem) => (high === undefined || yen(low) === yen(high) ? yen(low) : `${yen(low)}〜${yen(high)}`);
const describe = (items: MoneyItem[]) => `100万円の札束で表した図。${items.map((i) => `${i.label} ${range(i)}万円`).join("、")}`;
const height = (items: MoneyItem[]) =>
  Math.max(...items.map((i) => Math.min(PER_PILE, (i.high ?? i.low) / 100))) * T + DY;

/** 横に並べる版。トップ用。全項目が同じ床の上に立つ */
export function MoneyScene({ items }: { items: MoneyItem[] }) {
  const LABEL = 30;
  const total = items.reduce((n, i) => n + piles(i), 0);
  const gap = 14;
  const width = total * PILE_W + (items.length - 1) * gap;
  // 札束が少ないときも大きくなりすぎないよう、最低幅を決めておく
  const view = Math.max(width, 4 * PILE_W + 2 * gap);
  const h = Math.max(height(items), 7 * T + DY) + LABEL;
  const starts = items.map((_, i) => items.slice(0, i).reduce((n, prev) => n + piles(prev) * PILE_W + gap, 0));
  return (
    <svg viewBox={`0 0 ${view} ${h + 1}`} role="img" aria-label={describe(items)} className="block h-auto w-full">
      {items.map((item, i) => {
        const x = starts[i];
        const own = Math.min(PER_PILE, (item.high ?? item.low) / 100) * T + DY;
        return (
          <g key={item.label}>
            <text x={x + 2} y={h - own - 8} fontSize="19" fontWeight="700" fill={item.outlined ? "var(--ink-soft)" : "var(--ink)"}>{item.label}</text>
            <Stacks item={item} x={x} y={h} />
          </g>
        );
      })}
    </svg>
  );
}
