import type { ReactNode } from "react";
import { Car } from "./CarFigures";
import { LyingBaby, Person } from "./People";

const G = 122;
const INK = "#1b2328";

/** 窓の並んだ建物 */
function Block({ x, w, h, fill, lit = 3 }: { x: number; w: number; h: number; fill: string; lit?: number }) {
  const cols = Math.floor((w - 4) / 11);
  return (
    <g>
      <rect x={x} y={G - h} width={w} height={h} fill={fill} />
      {Array.from({ length: Math.floor((h - 8) / 13) }, (_, r) =>
        Array.from({ length: cols }, (_, c) => <rect key={`${r}-${c}`} x={x + 5 + c * 11} y={G - h + 6 + r * 13} width="6" height="7" fill="#fff" fillOpacity={(r * 3 + c * 5) % lit === 0 ? 0.95 : 0.4} />),
      )}
    </g>
  );
}

function House({ x, w = 74, wall = "#fff", roof = "#1f4a66" }: { x: number; w?: number; wall?: string; roof?: string }) {
  const t = G - w * 0.62;
  return (
    <g>
      <rect x={x + 5} y={t} width={w - 10} height={G - t} fill={wall} stroke="#2f5f80" strokeWidth="1.5" />
      <path d={`M${x - 3} ${t + 3}L${x + w / 2} ${t - w * 0.38}L${x + w + 3} ${t + 3}Z`} fill={roof} />
      <rect x={x + w * 0.2} y={G - w * 0.36} width={w * 0.2} height={w * 0.36} fill="#d9b08c" />
      <path d={`M${x + w * 0.52} ${t + w * 0.16}h${w * 0.28}v${w * 0.22}h${-w * 0.28}ZM${x + w * 0.66} ${t + w * 0.16}v${w * 0.22}`} fill="#f8efe2" stroke="#2f5f80" strokeWidth="1.3" />
    </g>
  );
}

const Ground = () => <path d={`M0 ${G}H360`} stroke={INK} strokeWidth="2.5" />;

const SCENES: Record<string, { alt: string; art: ReactNode }> = {
  area: {
    alt: "高さの違う街を見比べる夫婦",
    art: (
      <>
        {([[0, 30, 64, "#c9dae5"], [32, 36, 96, "#9dbfd4"], [70, 44, 78, "#3b749b"], [116, 30, 110, "#1f4a66"], [148, 40, 58, "#7fa9c3"], [190, 32, 40, "#c9dae5"]] as const).map(([x, w, h, f]) => <Block key={x} x={x} w={w} h={h} fill={f} />)}
        <Ground />
        <path d="M236 122V52M236 56h46l8 9l-8 9h-46ZM236 82h-34l-8 9l8 9h34Z" fill="#fff" stroke="#1f4a66" strokeWidth="2" strokeLinejoin="round" />
        <Person x={312} y={G} h={78} />
        <Person x={336} y={G} h={73} shirt="#d9b08c" hair="bob" />
      </>
    ),
  },
  budget: {
    alt: "食卓で家計簿を広げる夫婦",
    art: (
      <>
        <rect x="18" y="22" width="62" height="50" fill="#fff" stroke="#7fa9c3" strokeWidth="2" />
        <path d="M49 22v50M18 47h62" stroke="#7fa9c3" strokeWidth="1.5" />
        <path d="M180 0v26" stroke={INK} strokeWidth="1.5" /><path d="M160 40Q180 14 200 40Z" fill="#d9b08c" />
        <Ground />
        <Person x={112} y={G} h={88} />
        <Person x={250} y={G} h={83} shirt="#d9b08c" hair="bob" />
        <path d="M132 84H230M142 84V122M220 84V122" stroke="#8a6a50" strokeWidth="5" />
        <path d="M156 81l22 -7l22 7Z" fill="#fff" stroke="#2f5f80" strokeWidth="1.3" /><path d="M178 74v7" stroke="#2f5f80" />
        <rect x="206" y="70" width="11" height="12" fill="#3b749b" /><path d="M217 73h4v5h-4" fill="none" stroke="#3b749b" strokeWidth="1.8" />
        <g transform="translate(292 122)">
          <rect x="0" y="-88" width="50" height="88" fill="#9dbfd4" /><path d="M0 -58h50M0 -29h50" stroke="#fff" strokeWidth="2" />
          <path d="M6 -60v-18M12 -60v-22M18 -60v-16M26 -60l6 -18M8 -31v-16M14 -31v-20M30 -31v-14M36 -31v-18" stroke="#1f4a66" strokeWidth="4" />
        </g>
      </>
    ),
  },
  child: {
    alt: "妊娠から小学生までの成長",
    art: (
      <>
        <Ground />
        <Person x={34} y={G} h={92} shirt="#d9b08c" hair="bob" belly />
        <Person x={92} y={G} h={98} holding />
        <LyingBaby x={152} y={G - 1} w={50} />
        <Person x={208} y={G} h={48} heads={4.3} shirt="#9dbfd4" />
        <Person x={258} y={G} h={66} heads={5.5} shirt="#d9b08c" bag="#8a4a3c" />
        <Person x={316} y={G} h={90} heads={6.7} shirt="#2f3a41" pants="#2f3a41" bag="#3b749b" />
      </>
    ),
  },
  car: {
    alt: "駐車場に停まる車",
    art: (
      <>
        {([[0, 46, 50, "#d3e1ea"], [50, 34, 74, "#d3e1ea"], [284, 40, 62, "#d3e1ea"], [326, 34, 44, "#d3e1ea"]] as const).map(([x, w, h, f]) => <Block key={x} x={x} w={w} h={h} fill={f} />)}
        <path d="M0 122H360V134H0Z" fill="#4d5b63" />
        <Ground />
        <path d="M44 122V40" stroke="#1f4a66" strokeWidth="4" /><rect x="26" y="14" width="36" height="36" fill="#3b749b" /><text x="44" y="42" textAnchor="middle" fontSize="28" fontWeight="800" fill="#fff">P</text>
        <g transform="translate(92 124)"><Car /></g>
        <Person x={322} y={G} h={80} />
      </>
    ),
  },
  choice: {
    alt: "賃貸の部屋と、買った家の間に立つ人",
    art: (
      <>
        <Block x={22} w={92} h={100} fill="#7fa9c3" />
        <rect x="52" y="36" width="32" height="22" fill="#fff" stroke="#1f4a66" strokeWidth="1.5" /><text x="68" y="52" textAnchor="middle" fontSize="13" fontWeight="800" fill={INK}>賃貸</text>
        <House x={242} w={96} wall="#f8efe2" />
        <Ground />
        <path d="M128 130L176 130M236 130L190 130" stroke="#3b749b" strokeWidth="2.5" strokeDasharray="5 4" />
        <Person x={172} y={G} h={82} />
        <Person x={194} y={G} h={77} shirt="#d9b08c" hair="bob" />
      </>
    ),
  },
  visit: {
    alt: "チェック表を持って部屋を内見する夫婦",
    art: (
      <>
        <path d="M0 0H360V122H0Z" fill="#f3f8fb" />
        <rect x="24" y="14" width="96" height="70" fill="#cfe0ea" stroke="#7fa9c3" strokeWidth="3" /><path d="M72 14v70" stroke="#7fa9c3" strokeWidth="2.5" />
        <path d="M34 84V58h14v26M52 84V44h14v40M82 84V62h12v22M98 84V50h14v34" fill="#9dbfd4" />
        <rect x="292" y="22" width="48" height="100" fill="#d9b08c" stroke="#8a6a50" strokeWidth="2" /><circle cx="301" cy="76" r="3" fill="#4a5960" />
        <Ground />
        <path d="M138 116H276M138 112v8M276 112v8" stroke="#ab372d" strokeWidth="1.8" /><text x="207" y="111" textAnchor="middle" fontSize="12" fontWeight="800" fill="#ab372d">2.7m</text>
        <Person x={170} y={G} h={88} />
        <Person x={240} y={G} h={83} shirt="#d9b08c" hair="bob" />
        <rect x="194" y="50" width="27" height="34" fill="#fff" stroke="#2f5f80" strokeWidth="1.5" /><path d="M199 59l2.5 2.5l4 -5M199 69l2.5 2.5l4 -5M209 60h8M209 70h8M200 78h17" fill="none" stroke="#2f5f80" strokeWidth="1.6" />
      </>
    ),
  },
  papers: {
    alt: "机の上の書類と電卓",
    art: (
      <>
        <path d="M0 112H360V134H0Z" fill="#d9b08c" />
        <g transform="translate(40 18) rotate(-4)"><rect width="70" height="92" fill="#fff" stroke="#7fa9c3" strokeWidth="1.5" /><path d="M10 16h34M10 30h50M10 40h50M10 50h38M10 64h50M10 74h44" stroke="#9dbfd4" strokeWidth="3" /></g>
        <g transform="translate(118 12)"><rect width="74" height="98" fill="#fff" stroke="#2f5f80" strokeWidth="1.5" /><path d="M12 80V60M26 80V48M40 80V34M54 80V22" stroke="#3b749b" strokeWidth="9" /><path d="M6 86h62" stroke={INK} strokeWidth="1.5" /></g>
        <g transform="translate(222 26)"><rect width="56" height="84" rx="3" fill="#1f4a66" /><rect x="7" y="8" width="42" height="16" fill="#dbe8f0" />{[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => <rect key={`${r}${c}`} x={7 + c * 15} y={32 + r * 12} width="11" height="8" fill={r === 3 && c === 2 ? "#d9b08c" : "#7fa9c3"} />))}</g>
        <path d="M300 110L338 30l8 4L308 112l-9 6Z" fill="#3b749b" /><path d="M300 110l-1 8l9 -6" fill="#f8efe2" />
      </>
    ),
  },
};

/** ノート一覧で、テーマの見出しに添える情景 */
export function NoteScene({ id }: { id: string }) {
  const scene = SCENES[id];
  return <svg viewBox="0 0 360 134" role="img" aria-label={scene.alt} className="block h-auto w-full bg-[var(--pale)]">{scene.art}</svg>;
}

/** ノート一覧の最初の絵。街・家・子ども・車を1本の通りに並べる */
export function NoteStreet() {
  return (
    <svg viewBox="0 -28 360 168" role="img" aria-label="マンションと家が並ぶ通りに、子ども連れの家族と車がいる" className="block h-auto w-full">
      {([[0, 34, 84, "#d3e1ea"], [38, 28, 120, "#d3e1ea"], [150, 30, 104, "#d3e1ea"], [184, 36, 136, "#d3e1ea"], [300, 30, 98, "#d3e1ea"], [332, 28, 70, "#d3e1ea"]] as const).map(([x, w, h, f]) => <Block key={x} x={x} w={w} h={h} fill={f} />)}
      <Block x={62} w={70} h={112} fill="#3b749b" lit={2} />
      <rect x="84" y="2" width="24" height="8" fill="#1f4a66" />
      <House x={222} w={82} />
      <path d="M0 122H360V140H0Z" fill="#4d5b63" /><path d="M6 131H360" stroke="#fff" strokeWidth="1.8" strokeDasharray="14 10" />
      <path d={`M0 ${G}H360`} stroke={INK} strokeWidth="2.5" />
      <Person x={22} y={G} h={60} />
      <Person x={39} y={G} h={57} shirt="#d9b08c" hair="bob" holding />
      <Person x={54} y={G} h={34} heads={4.8} shirt="#9dbfd4" />
      <g transform="translate(138 132) scale(0.5)"><Car body="#1f4a66" /></g>
      <Person x={326} y={G} h={60} shirt="#d9b08c" hair="bob" belly />
      <Person x={344} y={G} h={63} shirt="#7fa9c3" />
    </svg>
  );
}
