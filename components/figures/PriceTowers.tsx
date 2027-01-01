import { Person } from "./People";

const VIEW = 360;
const GROUND = 232;
const RISE = 190;
const TONES = ["#3b749b", "#a8742a", "#ab372d"];

/** 買える価格を、建物の階数で比べる図。無理なく買える高さから上は色を変える */
export default function PriceTowers({ prices, downPayment }: { prices: [safe: number, stretch: number, limit: number]; downPayment: number }) {
  const names = ["無理なく買える", "背伸びすれば", "家計が苦しい"];
  const floor = Math.max(...prices) > 10000 ? 1000 : 500;
  const unit = RISE / Math.max(...prices);
  const w = 74;
  const safeY = GROUND - prices[0] * unit;
  const down = Math.min(downPayment, prices[0]);
  return (
    <figure>
      <svg viewBox={`0 0 ${VIEW} ${GROUND + 30}`} role="img" aria-label={prices.map((p, i) => `${names[i]}価格は${p.toLocaleString("ja-JP")}万円`).join("、")} className="block h-auto w-full">
        <rect x="0" y={GROUND} width={VIEW} height="5" fill="#b9ccd7" />
        {prices.map((price, i) => {
          const x = 30 + i * 116;
          const top = GROUND - price * unit;
          const floors = Math.ceil(price / floor);
          return (
            <g key={names[i]}>
              <rect x={x} y={Math.max(top, safeY)} width={w} height={GROUND - Math.max(top, safeY)} fill={TONES[0]} fillOpacity={i === 0 ? 1 : 0.5} />
              {top < safeY && <rect x={x} y={top} width={w} height={safeY - top} fill={TONES[i]} />}
              {i === 0 && down > 0 && <rect x={x} y={GROUND - down * unit} width={w} height={down * unit} fill="#1f4a66" />}
              {Array.from({ length: floors }, (_, n) => {
                const y = GROUND - Math.min(price, (n + 1) * floor) * unit;
                const h = GROUND - n * floor * unit - y;
                return (
                  <g key={n}>
                    <path d={`M${x} ${y}h${w}`} stroke="#fff" strokeWidth="1.2" />
                    {h > 6 && [0, 1, 2, 3].map((c) => <rect key={c} x={x + 7 + c * 16.5} y={y + h * 0.3} width="10" height={h * 0.45} fill="#fff" fillOpacity={(n * 3 + c * 5 + i) % 4 === 0 ? 0.9 : 0.4} />)}
                  </g>
                );
              })}
              <rect x={x - 3} y={top - 3} width={w + 6} height="4" fill={i === 0 ? "#1f4a66" : TONES[i]} />
              <text x={x + w / 2} y={top - 10} textAnchor="middle" fontSize="18" fontWeight="800" fill="#1b2328">{price.toLocaleString("ja-JP")}<tspan fontSize="11">万</tspan></text>
              <text x={x + w / 2} y={GROUND + 22} textAnchor="middle" fontSize="13" fontWeight="700" fill="#1b2328">{names[i]}</text>
            </g>
          );
        })}
        <path d={`M${30 + w} ${safeY}H${VIEW - 4}`} stroke="#1b2328" strokeWidth="1.5" strokeDasharray="4 3" />
        <Person x={12} y={GROUND} h={27} />
        <Person x={22} y={GROUND} h={25} shirt="#d9b08c" hair="bob" />
      </svg>
      <figcaption className="mt-2 text-xs leading-relaxed text-slate-400">
        1階分が{floor.toLocaleString("ja-JP")}万円。{down > 0 && `左の建物の濃い部分は、頭金の${down.toLocaleString("ja-JP")}万円です。`}
      </figcaption>
    </figure>
  );
}
