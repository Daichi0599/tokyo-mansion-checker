import { calcParentalLeaveBenefitTotal, type BirthResult } from "@/lib/childCost";
import { LyingBaby, Person } from "./People";

const PEOPLE = 84;
/** 妻の最初の給付金が入る月。lib/leaveCashflow.ts・育休の記事と同じ目安（手当金も同じ月に入ると仮定） */
const FIRST_DEPOSIT = 5;

/** 妊娠から1歳すぎまでの暦に、お金が出る月と入る月を置いた図 */
export default function BirthCalendar({ result, monthlyIncome, leaveMonths }: { result: BirthResult; monthlyIncome: number; leaveMonths: number }) {
  const paid = monthlyIncome > 0;
  // 2か月分ずつの入金。累計の差をとるので、合計は試算結果と一致する
  const upTo = (m: number) => calcParentalLeaveBenefitTotal(monthlyIncome, Math.min(m, leaveMonths), 1);
  const deposits = paid
    ? Array.from({ length: Math.ceil(leaveMonths / 2) }, (_, i) => ({ month: FIRST_DEPOSIT + i * 2, value: upTo((i + 1) * 2) - upTo(i * 2) }))
    : [];
  if (paid) {
    if (deposits.length) deposits[0].value += result.maternityAllowance;
    else deposits.push({ month: FIRST_DEPOSIT, value: result.maternityAllowance });
  }
  const ins = [
    { month: -5, value: Math.round(result.gifts * 0.75) },
    { month: 0, value: result.lumpSum + Math.round(result.gifts * 0.25) },
    ...deposits,
  ];
  const last = Math.max(13, ...ins.map((d) => d.month));
  const pitch = 340 / (last + 7.5);
  const X = (m: number) => 12 + (m + 7) * pitch;
  const maxIn = Math.max(...ins.map((d) => d.value));
  const unit = 92 / Math.max(maxIn, result.grossCost);
  const base = PEOPLE + 46 + maxIn * unit;
  const bottom = base + result.grossCost * unit;
  const w = Math.min(pitch * 1.3, 22);
  const ticks: [number, string][] = [[-5, "妊娠中"], [0, "出産"], [5, "5か月"], [12, "1歳"]];
  return (
    <svg viewBox={`0 0 360 ${bottom + 26}`} role="img" aria-label={`出産で${result.grossCost}万円が出る。入るお金は、${ins.map((d) => `${d.month < 0 ? "妊娠中" : d.month === 0 ? "出産時" : `産後${d.month}か月目`}に${d.value}万円`).join("、")}`} className="block h-auto w-full">
      <path d={`M0 ${PEOPLE}H360`} stroke="#1b2328" strokeWidth="2.5" />
      <Person x={X(-6)} y={PEOPLE - 1} h={70} shirt="#d9b08c" hair="bob" />
      <Person x={X(-2.5)} y={PEOPLE - 1} h={70} shirt="#d9b08c" hair="bob" belly />
      <Person x={X(0) - 2} y={PEOPLE - 1} h={74} />
      <Person x={X(0) + 17} y={PEOPLE - 1} h={70} shirt="#d9b08c" hair="bob" holding />
      <LyingBaby x={X(4)} y={PEOPLE - 1} w={32} />
      <LyingBaby x={X(7.3)} y={PEOPLE - 1} w={40} />
      <Person x={X(last - 1.8)} y={PEOPLE - 1} h={74} />
      <Person x={X(last - 1.8) + 19} y={PEOPLE - 1} h={33} heads={4.2} shirt="#9dbfd4" />
      {ticks.map(([m, label]) => (
        <text key={label} x={X(m)} y={PEOPLE + 17} textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#1b2328">{label}</text>
      ))}

      {paid && (
        <g>
          <rect x={X(0) + w / 2 + 3} y={base - 34} width={X(FIRST_DEPOSIT) - X(0) - w - 6} height="34" fill="#fff" stroke="#ab372d" strokeWidth="1.3" strokeDasharray="4 3" />
          <text x={(X(0) + X(FIRST_DEPOSIT)) / 2} y={base - 13} textAnchor="middle" fontSize="12" fontWeight="800" fill="#ab372d">入金なし</text>
        </g>
      )}
      {ins.map((d) => (
        <g key={d.month}>
          <rect x={X(d.month) - w / 2} y={base - d.value * unit} width={w} height={d.value * unit} fill="#3b749b" />
          <text x={X(d.month)} y={base - d.value * unit - 5} textAnchor="middle" fontSize="13.5" fontWeight="800" fill="#1b2328">{d.value}</text>
        </g>
      ))}
      <path d={`M0 ${base}H360`} stroke="#7d8b93" strokeWidth="1.2" />
      <rect x={X(0) - w / 2} y={base} width={w} height={result.grossCost * unit} fill="#ab372d" />
      <text x={X(0) + w / 2 + 6} y={base + Math.max(17, result.grossCost * unit * 0.5 + 5)} fontSize="13.5" fontWeight="800" fill="#ab372d">出産費用 −{result.grossCost}万円</text>
      <text x={X(-7) - 4} y={base + 17} fontSize="12" fontWeight="700" fill="#265779">上が入るお金</text>
      <text x={X(-7) - 4} y={base + 33} fontSize="12" fontWeight="700" fill="#ab372d">下が出るお金</text>
    </svg>
  );
}
