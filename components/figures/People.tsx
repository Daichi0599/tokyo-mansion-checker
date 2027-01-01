/** 図に立たせる人物。足元の中心が (x, y)、h が身長。背の高さは図の中で実際の比率に合わせて渡す */
const SKIN = "#efcfb6";
const HAIR = "#2f3a41";

interface PersonProps {
  x: number;
  y: number;
  h: number;
  /** 頭身。大人は7前後、6歳で5.5、1歳で4 */
  heads?: number;
  shirt?: string;
  pants?: string;
  hair?: "short" | "bob";
  belly?: boolean;
  /** ランドセル・通学かばん */
  bag?: string;
  /** 腕に赤ちゃんを抱いている */
  holding?: boolean;
}

export function Person({ x, y, h, heads = 7, shirt = "#3b749b", pants = "#4a5960", hair = "short", belly, bag, holding }: PersonProps) {
  const head = h / heads;
  const r = head * 0.5;
  const headY = y - h + r;
  const shoulder = y - h + head * 1.12;
  const hip = y - h * (heads > 6 ? 0.47 : 0.38);
  const half = h * (heads > 6 ? 0.095 : 0.115);
  const leg = h * (heads > 6 ? 0.075 : 0.09);
  const arm = h * 0.055;
  return (
    <g strokeLinecap="round" strokeLinejoin="round">
      {bag && <rect x={x - half * 1.9} y={shoulder + h * 0.02} width={half * 1.6} height={(hip - shoulder) * 0.85} rx={h * 0.025} fill={bag} />}
      <path d={`M${x - half * 0.5} ${hip}V${y - leg / 2}M${x + half * 0.5} ${hip}V${y - leg / 2}`} stroke={pants} strokeWidth={leg} fill="none" />
      <path d={`M${x - half * 0.75} ${shoulder}Q${x} ${shoulder - h * 0.03} ${x + half * 0.75} ${shoulder}L${x + half} ${hip + h * 0.03}H${x - half}Z`} fill={shirt} stroke={shirt} strokeWidth={h * 0.03} />
      {belly && <ellipse cx={x + half * 0.95} cy={hip - h * 0.06} rx={h * 0.125} ry={h * 0.115} fill={shirt} />}
      {holding ? (
        <>
          <ellipse cx={x + half * 0.5} cy={shoulder + h * 0.13} rx={h * 0.11} ry={h * 0.06} fill="#fff" stroke="#9dbfd4" strokeWidth={h * 0.012} />
          <circle cx={x + half * 1.35} cy={shoulder + h * 0.095} r={h * 0.045} fill={SKIN} />
          <path d={`M${x - half} ${shoulder + h * 0.03}L${x - half * 0.9} ${shoulder + h * 0.17}L${x + half * 0.9} ${shoulder + h * 0.19}`} stroke={shirt} strokeWidth={arm} fill="none" />
        </>
      ) : (
        <path d={`M${x - half} ${shoulder + h * 0.03}L${x - half * 1.35} ${hip}M${x + half} ${shoulder + h * 0.03}L${belly ? x + half * 1.7 : x + half * 1.35} ${belly ? hip - h * 0.1 : hip}`} stroke={belly ? "#c0926c" : shirt} strokeWidth={arm} fill="none" />
      )}
      <rect x={x - r * 0.3} y={headY + r * 0.6} width={r * 0.6} height={r * 0.7} fill={SKIN} />
      {hair === "bob" && <path d={`M${x - r * 1.05} ${headY}a${r * 1.05} ${r * 1.05} 0 0 1 ${r * 2.1} 0V${headY + r * 0.95}H${x - r * 1.05}Z`} fill={HAIR} />}
      <ellipse cx={x} cy={headY + r * 0.08} rx={r * 0.82} ry={r * 0.92} fill={SKIN} />
      <path d={`M${x - r * 0.88} ${headY + r * 0.02}C${x - r} ${headY - r * 1.25} ${x + r} ${headY - r * 1.25} ${x + r * 0.88} ${headY + r * 0.02}C${x + r * 0.5} ${headY - r * 0.45} ${x - r * 0.2} ${headY - r * 0.5} ${x - r * 0.88} ${headY + r * 0.02}Z`} fill={HAIR} />
    </g>
  );
}

/** 寝ている赤ちゃん。w は体長 */
export function LyingBaby({ x, y, w }: { x: number; y: number; w: number }) {
  return (
    <g>
      <rect x={x - w * 0.6} y={y - w * 0.1} width={w * 1.2} height={w * 0.1} rx={w * 0.05} fill="#9dbfd4" />
      <path d={`M${x - w * 0.18} ${y - w * 0.1}C${x - w * 0.2} ${y - w * 0.46} ${x + w * 0.5} ${y - w * 0.42} ${x + w * 0.52} ${y - w * 0.1}Z`} fill="#fff" stroke="#7fa9c3" strokeWidth={w * 0.03} />
      <circle cx={x - w * 0.32} cy={y - w * 0.28} r={w * 0.17} fill={SKIN} />
      <path d={`M${x - w * 0.48} ${y - w * 0.3}a${w * 0.17} ${w * 0.17} 0 0 1 ${w * 0.17} ${-w * 0.15}`} fill="none" stroke={HAIR} strokeWidth={w * 0.05} strokeLinecap="round" />
    </g>
  );
}
