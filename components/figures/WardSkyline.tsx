import { TOKYO_AREAS, calcAreaPrice } from "@/lib/areaData";
import { Person } from "./People";

const GROUND = 186;
const RISE = 160;
const PITCH = 14.5;
const W = 11.5;
const WARDS = [...TOKYO_AREAS].sort((a, b) => b.avgPricePerSqm - a.avgPricePerSqm);

export const wardsWithin = (priceMan: number, sqm: number) => WARDS.filter((w) => calcAreaPrice(w, sqm) <= priceMan).length;

/** 23区の平均価格を建物の高さにした街並み。予算で届く区だけを塗る */
export default function WardSkyline({ priceMan, sqm }: { priceMan: number; sqm: number }) {
  const unit = RISE / calcAreaPrice(WARDS[0], sqm);
  const lineY = Math.max(GROUND - priceMan * unit, 16);
  return (
    <svg viewBox="0 0 360 228" role="img" aria-label={`${sqm}㎡の平均価格が${priceMan.toLocaleString("ja-JP")}万円以内の区は、${WARDS.filter((w) => calcAreaPrice(w, sqm) <= priceMan).map((w) => w.name).join("、") || "ありません"}`} className="block h-auto w-full">
      {WARDS.map((ward, i) => {
        const price = calcAreaPrice(ward, sqm);
        const ok = price <= priceMan;
        const h = price * unit;
        const x = 2 + i * PITCH;
        const top = GROUND - h;
        const name = ward.name.slice(0, -1);
        const edge = ok ? "#1f4a66" : "#a3bccb";
        return (
          <g key={ward.name}>
            {i % 4 === 0 && <path d={`M${x + W / 2} ${top}v-9`} stroke={edge} strokeWidth="1.2" />}
            {i % 4 === 2 && <rect x={x + 2.5} y={top - 4} width="5" height="4" fill={edge} />}
            <rect x={x} y={top} width={W} height={h} fill={ok ? "#3b749b" : "#fff"} stroke={edge} strokeWidth="0.8" />
            {Array.from({ length: Math.floor((h - 6) / 7) }, (_, n) => (
              <g key={n} fill={ok ? "#fff" : "#cfdfe8"}>
                <rect x={x + 2.2} y={top + 4 + n * 7} width="2.8" height="3.6" fillOpacity={ok && (n * 3 + i) % 4 ? 0.5 : 1} />
                <rect x={x + 6.5} y={top + 4 + n * 7} width="2.8" height="3.6" fillOpacity={ok && (n * 5 + i) % 3 ? 0.5 : 1} />
              </g>
            ))}
            {[...name].map((c, n) => (
              <text key={n} x={x + W / 2} y={GROUND + 15 + n * 11.5} textAnchor="middle" fontSize="11" fontWeight={ok ? 800 : 500} fill={ok ? "#1b2328" : "#55626a"}>{c}</text>
            ))}
          </g>
        );
      })}
      <path d={`M0 ${GROUND}H360`} stroke="#1b2328" strokeWidth="2.5" />
      <path d={`M0 ${lineY}H360`} stroke="#ab372d" strokeWidth="1.6" strokeDasharray="5 3" />
      <text x="358" y={lineY - 6} textAnchor="end" fontSize="14" fontWeight="800" fill="#ab372d" stroke="#e6f0f6" strokeWidth="4" paintOrder="stroke">わが家の予算</text>
      <Person x={342} y={GROUND - 1} h={27} />
      <Person x={352} y={GROUND - 1} h={25} shirt="#d9b08c" hair="bob" />
    </svg>
  );
}
