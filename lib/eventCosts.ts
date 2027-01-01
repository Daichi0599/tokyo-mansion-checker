import { BIRTH_LUMP_SUM, calcBirth } from "@/lib/childCost";
import { calculate } from "@/lib/carCost";
import { PROPERTY_TAX_RATE } from "@/lib/calculator";

/**
 * トップ用。ライフイベントごとの「最初に用意する現金」と「毎月の支払い」（万円）。
 * 詳しい計算は各ツールに任せ、ここでは選択肢1つから幅で出す。
 */
export type Range = [low: number, high: number];
export interface CostLine { label: string; value: Range; note?: string }
export interface EventCost { initial: CostLine[]; monthly: CostLine[] }

export type HomeChoice = "none" | 5000 | 6000 | 8000 | 10000;
export type BirthChoice = "none" | "standard" | "premium";
export type CarChoice = "none" | "carshare" | "used" | "new";

const LOAN_RATE = 1.0;
const LOAN_YEARS = 35;
const MANAGEMENT_FEE = 3;
const DEPOSIT: Range = [0.05, 0.1];
const CLOSING_COST: Range = [0.05, 0.1];
/** ベビー用品一式。lib/childCost.ts の乳幼児期と同じ額 */
const BABY_GOODS = 50;
/** おむつ・ミルクなど。公的な平均が見つからず、仮置きの幅 */
const BABY_SUPPLIES: Range = [1, 2];
const PARKING_FEE = 3;

const EMPTY: EventCost = { initial: [], monthly: [] };
const fixed = (value: number): Range => [value, value];

function monthlyLoan(principal: number): number {
  const r = LOAN_RATE / 100 / 12;
  const factor = Math.pow(1 + r, LOAN_YEARS * 12);
  return (principal * r * factor) / (factor - 1);
}

export function homeCost(price: HomeChoice): EventCost {
  if (price === "none") return EMPTY;
  return {
    initial: [
      { label: "手付金", value: [price * DEPOSIT[0], price * DEPOSIT[1]], note: "契約の日に払う。価格の5〜10%が目安で、あとで代金の一部になる" },
      { label: "諸費用", value: [price * CLOSING_COST[0], price * CLOSING_COST[1]], note: "税金・登記・手数料など。価格の5〜10%" },
    ],
    monthly: [
      { label: "ローン", value: [monthlyLoan(price * (1 - DEPOSIT[1])), monthlyLoan(price * (1 - DEPOSIT[0]))], note: `手付金を引いた額を、金利${LOAN_RATE}%・${LOAN_YEARS}年で借りた場合` },
      { label: "管理費・修繕積立金", value: fixed(MANAGEMENT_FEE) },
      { label: "固定資産税の月割り", value: fixed((price * PROPERTY_TAX_RATE) / 12) },
    ],
  };
}

export function birthCost(choice: BirthChoice): EventCost {
  if (choice === "none") return EMPTY;
  const birth = calcBirth({ birthCost: choice, numChildren: 1, parentIncome: 0 });
  return {
    initial: [
      { label: "出産費用の手出し", value: fixed(birth.netCost), note: `都内の目安${birth.grossCost}万円から、一時金${BIRTH_LUMP_SUM}万円を引いた額` },
      { label: "ベビー用品", value: fixed(BABY_GOODS) },
    ],
    monthly: [
      { label: "おむつ・ミルクなど", value: BABY_SUPPLIES, note: "仮の額。都内の認可保育園は、0〜2歳も保育料が無償" },
    ],
  };
}

export function carCost(choice: CarChoice): EventCost {
  if (choice === "none") return EMPTY;
  const [share, used, brandNew] = calculate({ usageDaysPerMonth: 4, hoursPerUse: 3, parkingFeeMan: PARKING_FEE });
  if (choice === "carshare") {
    return { initial: [], monthly: [{ label: "利用料", value: fixed(share.monthlyMan), note: "月4日、1回3時間の場合" }] };
  }
  const plan = choice === "used" ? used : brandNew;
  return {
    initial: [{ label: "車両代", value: fixed(Math.round(plan.totalMan - plan.monthlyMan * 120)), note: "一括で買う場合" }],
    monthly: [
      { label: "駐車場", value: fixed(PARKING_FEE) },
      { label: "保険・車検・税金・ガソリンなど", value: fixed(plan.monthlyMan - PARKING_FEE) },
    ],
  };
}

export function sumLines(lines: CostLine[]): Range {
  return lines.reduce<Range>(([low, high], { value }) => [low + value[0], high + value[1]], [0, 0]);
}
