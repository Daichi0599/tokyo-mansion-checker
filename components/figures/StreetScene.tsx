import { Person } from "./People";

const GROUND = 204;
const BX = 262;
const BW = 86;
const yen = (v: number) => Math.round(v).toLocaleString("ja-JP");

function Tree({ x, h }: { x: number; h: number }) {
  return (
    <g>
      <path d={`M${x} ${GROUND}v${-h * 0.5}`} stroke="#8a6a50" strokeWidth={2 + h * 0.03} />
      <ellipse cx={x} cy={GROUND - h * 0.66} rx={h * 0.25} ry={h * 0.34} fill="#7fa9c3" />
      <path d={`M${x} ${GROUND - h * 0.3}v${-h * 0.4}M${x} ${GROUND - h * 0.5}l${h * 0.1} ${-h * 0.1}`} stroke="#58809a" strokeWidth="1.2" fill="none" />
    </g>
  );
}

interface Props { price: number; areaPrice: number; areaName: string; futurePrice: number; age: number; walk: number }

/** 駅から物件までの通り。道の長さ＝徒歩分数、建物の高さ＝価格。築年数で建物が古び、木が育つ */
export default function StreetScene({ price, areaPrice, areaName, futurePrice, age, walk }: Props) {
  const unit = 150 / Math.max(price, areaPrice, 10000);
  const top = GROUND - price * unit;
  const minutes = Math.min(Math.max(walk, 1), 30);
  const stationX = BX - 22 - minutes * 5.8 - 42;
  const tone = age <= 5 ? "#3b749b" : age <= 15 ? "#5b87a3" : age <= 25 ? "#7c939f" : "#8d9799";
  const floors = Math.max(3, Math.round((price * unit) / 15));
  const fh = (price * unit) / floors;
  const avgY = GROUND - areaPrice * unit;
  const futY = GROUND - futurePrice * unit;
  const close = Math.abs(avgY - futY) < 30;
  const avgText = close && avgY >= futY ? futY + 30 : avgY;
  const futText = close && avgY < futY ? avgY + 30 : futY;
  const mark = (y: number, textY: number, name: string, value: number) => (
    <g>
      <path d={`M${BX - 5} ${y}h-9L${BX - 20} ${textY}`} fill="none" stroke="#1b2328" strokeWidth="1.5" />
      <text x={BX - 24} y={textY - 2} textAnchor="end" fontSize="11.5" fontWeight="700" fill="#3a464d">{name}</text>
      <text x={BX - 24} y={textY + 13} textAnchor="end" fontSize="15" fontWeight="800" fill="#1b2328">{yen(value)}<tspan fontSize="11">万円</tspan></text>
    </g>
  );
  return (
    <svg viewBox="0 0 360 236" role="img" aria-label={`駅から徒歩${walk}分、築${age}年、${yen(price)}万円の物件。${areaName}の平均は${yen(areaPrice)}万円、10年後の推計は${yen(futurePrice)}万円`} className="block h-auto w-full">
      {/* 遠くの街 */}
      {[[0, 34], [26, 52], [50, 28], [78, 44], [104, 60], [130, 36], [158, 48], [184, 30], [208, 42]].map(([x, h], i) => <rect key={x} x={x} y={GROUND - h} width={i % 2 ? 20 : 25} height={h} fill="#d3e1ea" />)}
      <rect x="0" y={GROUND} width="360" height="32" fill="#cbd6dc" />
      <path d={`M0 ${GROUND}H360`} stroke="#1b2328" strokeWidth="2.5" />

      {/* 駅 */}
      <g transform={`translate(${stationX} ${GROUND})`}>
        <rect x="0" y="-34" width="42" height="34" fill="#fff" stroke="#1f4a66" strokeWidth="1.5" />
        <path d="M-4 -34H46L40 -44H2Z" fill="#1f4a66" />
        <rect x="13" y="-17" width="16" height="17" fill="#9dbfd4" />
        <path d="M21 -17v17" stroke="#1f4a66" strokeWidth="1.2" />
        <text x="21" y="-21" textAnchor="middle" fontSize="11" fontWeight="800" fill="#1b2328">駅</text>
      </g>
      {Array.from({ length: minutes }, (_, n) => <circle key={n} cx={stationX + 46 + n * 5.8} cy={GROUND + 9} r="1.9" fill="#3b749b" />)}
      <text x={Math.max(stationX + 44 + (minutes * 5.8) / 2, 34)} y={GROUND + 27} textAnchor="middle" fontSize="14" fontWeight="800" fill="#1b2328">徒歩{walk}分</text>
      {minutes >= 3 && <Person x={stationX + 46 + minutes * 3.4} y={GROUND - 1} h={30} />}

      {/* 建物 */}
      <rect x={BX + 30} y={top - 8} width="22" height="8" fill="#1f4a66" />
      <rect x={BX} y={top} width={BW} height={GROUND - top} fill={tone} />
      {Array.from({ length: floors }, (_, n) => {
        const y = top + n * fh;
        return (
          <g key={n}>
            <path d={`M${BX} ${y}h${BW}`} stroke="#fff" strokeWidth="1" />
            {n < floors - 1 && [0, 1, 2, 3].map((c) => (
              <g key={c}>
                <rect x={BX + 6 + c * 20} y={y + fh * 0.2} width="14" height={fh * 0.5} fill={(n * 3 + c * 5) % 4 === 0 ? "#f8efe2" : "#dbe8f0"} />
                <path d={`M${BX + 5 + c * 20} ${y + fh * 0.84}h16`} stroke="#fff" strokeOpacity="0.8" strokeWidth="1.6" />
              </g>
            ))}
          </g>
        );
      })}
      <rect x={BX + 34} y={GROUND - Math.min(fh * 0.85, 16)} width="18" height={Math.min(fh * 0.85, 16)} fill="#1f4a66" />
      {age > 15 && <path d={`M${BX + 8} ${top + 2}l5 12l-4 9l6 11M${BX + 76} ${GROUND - 40}l-5 10l4 8l-6 12`} stroke="#4a5960" strokeWidth="1.4" fill="none" />}
      {age > 25 && <path d={`M${BX + 44} ${top + 4}l-5 14l6 10l-4 12M${BX + 22} ${GROUND - 50}l5 11l-3 12`} stroke="#4a5960" strokeWidth="1.4" fill="none" />}
      <Tree x={352} h={26 + Math.min(age, 40) * 1.5} />
      <text x={BX + BW / 2} y={top - 13} textAnchor="middle" fontSize="20" fontWeight="800" fill="#1b2328">{yen(price)}<tspan fontSize="12">万円</tspan></text>
      <text x={BX + BW / 2} y={GROUND + 20} textAnchor="middle" fontSize="14" fontWeight="800" fill="#1b2328">{age === 0 ? "新築" : `築${age}年`}</text>
      {mark(avgY, avgText, `${areaName}の平均`, areaPrice)}
      {mark(futY, futText, "10年後の推計", futurePrice)}
    </svg>
  );
}
