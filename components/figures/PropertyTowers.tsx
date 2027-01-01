import { Person } from "./People";

const VIEW = 360;
const GROUND = 226;
const RISE = 180;
const W = 78;
const RED = "#ab372d";

interface Props {
  price: number;
  /** 同じ広さを、その区の平均単価で買った場合の価格 */
  areaPrice: number | null;
  areaName: string;
  futurePrice: number;
  /** マンション診断で出した、無理なく買える価格 */
  safePrice?: number;
  walkMinutes: number;
}

const yen = (v: number) => Math.round(v).toLocaleString("ja-JP");

/** 検討中の物件を、区の平均と10年後の推計に挟んで比べる図。下の道は駅からの距離 */
export default function PropertyTowers({ price, areaPrice, areaName, futurePrice, safePrice, walkMinutes }: Props) {
  const towers = [
    ...(areaPrice ? [{ name: `${areaName}の平均`, value: areaPrice, fill: "#9dbfd4" }] : []),
    { name: "この物件", value: price, fill: "#3b749b" },
    { name: "10年後の推計", value: futurePrice, fill: "#7fa9c3" },
  ];
  const tallest = Math.max(...towers.map((t) => t.value), 1);
  const showSafe = safePrice !== undefined && safePrice > 0 && safePrice <= tallest * 1.25;
  const unit = RISE / Math.max(tallest, showSafe ? safePrice : 0);
  const floor = tallest > 10000 ? 1000 : 500;
  const col = VIEW / towers.length;
  const safeY = showSafe ? GROUND - safePrice * unit : 0;
  const road = 52 + Math.min(walkMinutes, 30) * 8;
  const alt = `${towers.map((t) => `${t.name}は${yen(t.value)}万円`).join("、")}。駅から徒歩${walkMinutes}分。`;

  return (
    <figure>
      <svg viewBox={`0 0 ${VIEW} 326`} role="img" aria-label={alt} className="block h-auto w-full">
        <rect x="0" y={GROUND} width={VIEW} height="5" fill="#b9ccd7" />
        {towers.map((t, i) => {
          const cx = col * (i + 0.5);
          const x = cx - W / 2;
          const top = GROUND - t.value * unit;
          const isThis = t.name === "この物件";
          const overTop = isThis && showSafe && price > safePrice;
          const purchase = GROUND - price * unit;
          return (
            <g key={t.name}>
              {/* 10年後に下がる分は輪郭だけ残す */}
              {t.name === "10年後の推計" && purchase < top && <rect x={x + 0.5} y={purchase} width={W - 1} height={top - purchase} fill="none" stroke="#7fa9c3" strokeDasharray="3 3" />}
              <rect x={x} y={top} width={W} height={GROUND - top} fill={t.fill} />
              {overTop && <rect x={x} y={top} width={W} height={safeY - top} fill={RED} />}
              {Array.from({ length: Math.ceil(t.value / floor) }, (_, n) => {
                const y = GROUND - Math.min(t.value, (n + 1) * floor) * unit;
                const h = GROUND - n * floor * unit - y;
                return (
                  <g key={n}>
                    <path d={`M${x} ${y}h${W}`} stroke="#fff" strokeWidth="1.2" />
                    {h > 6 && [0, 1, 2, 3].map((c) => <rect key={c} x={x + 8 + c * 17} y={y + h * 0.3} width="10" height={h * 0.45} fill="#fff" fillOpacity={(n * 3 + c * 5 + i) % 4 === 0 ? 0.9 : 0.4} />)}
                  </g>
                );
              })}
              <text x={cx} y={(t.name === "10年後の推計" ? Math.min(top, purchase) : top) - 9} textAnchor="middle" fontSize={isThis ? 20 : 17} fontWeight="800" fill={overTop ? RED : "#1b2328"}>{yen(t.value)}<tspan fontSize="11">万</tspan></text>
              <text x={cx} y={GROUND + 22} textAnchor="middle" fontSize="13" fontWeight="700" fill="#1b2328">{t.name}</text>
            </g>
          );
        })}
        {showSafe && <path d={`M4 ${safeY}H${VIEW - 4}`} stroke="#1b2328" strokeWidth="1.5" strokeDasharray="4 3" />}

        {/* 駅からの道のり。点ひとつが徒歩1分 */}
        <path d="M12 290V313M34 290V313" stroke="#58666e" strokeWidth="3" />
        <rect x="3" y="274" width="40" height="22" fill="#fff" stroke="#2f5f80" strokeWidth="1.5" />
        <rect x="3" y="290" width="40" height="6" fill="#3b749b" />
        <text x="23" y="287" textAnchor="middle" fontSize="12" fontWeight="800" fill="#1b2328">駅</text>
        <path d="M0 313.500H360" stroke="#b9ccd7" strokeWidth="2" />
        {Array.from({ length: Math.min(walkMinutes, 30) }, (_, n) => <circle key={n} cx={52 + n * 8} cy="309" r="2.600" fill="#3b749b" />)}
        <Person x={road + 4} y={313} h={38} />
        <text x={road + 18} y="306" fontSize="17" fontWeight="800" fill="#1b2328">{walkMinutes}<tspan fontSize="11">分</tspan></text>
      </svg>
      <figcaption className="mt-1 text-xs leading-relaxed text-slate-400">
        1階分が{floor.toLocaleString("ja-JP")}万円。{areaPrice && `平均は、同じ広さを${areaName}の平均単価で買った場合です。`}
        {showSafe && `点線は、マンション診断で出した無理なく買える価格（${yen(safePrice)}万円）です。`}
        10年後は、エリア・駅徒歩・築年数からの推計です。
      </figcaption>
    </figure>
  );
}
