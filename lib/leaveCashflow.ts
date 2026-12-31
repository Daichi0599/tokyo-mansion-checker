import { estimateNetRate } from "@/lib/lifePlan/netIncome";

/**
 * 産後1年間の現金残高を月ごとに追う。
 *
 * /plan の育休計算は給付金を「月平均」で均しているため、入金が数か月遅れて
 * 残高が底をつく時期が見えない。ここでは「いつ振り込まれるか」だけを扱う。
 * 記事本文の数字と画面の計算の両方で、この関数を使う。金額はすべて万円。
 *
 * 前提:
 * - 1か月目 = 出産直後の1か月。夫は出産日から連続して休み、終わったら翌月から通常の手取りに戻る
 * - 妻は産後2か月が産後休業、3か月目から12か月目までが育休
 * - 給付金は2か月分ずつの申請（原則）。初回の入金月は入力、以降は2か月おき
 * - 賞与は含めない
 */

/** 令和8年8月1日〜令和9年7月31日の上限額。毎年8月に改定される（厚労省 育児休業等給付パンフレット） */
const DAILY_WAGE_CAP = 1.654;
const RATE_FIRST = 0.67;
const RATE_LATER = 0.5;
/** 出生後休業支援給付金。夫婦とも14日以上の育休などが条件、最大28日 */
const RATE_EXTRA = 0.13;
const FIRST_RATE_MONTHS = 6;

export const HORIZON_MONTHS = 12;
/** 妻の育休が始まる月（産後休業8週間のあと） */
const WIFE_LEAVE_START = 3;
/** 出産手当金: 産前42日+出産日の翌日から56日 = 98日分 × 標準報酬日額の2/3 */
const MATERNITY_DAYS = 98;

export interface LeaveCashflowInput {
  /** 出産費用の手出しを払い終えたあとの貯金 */
  savings: number;
  /** 残しておきたい額 */
  reserve: number;
  /** 額面の月給（賞与を除く） */
  husbandSalary: number;
  wifeSalary: number;
  housing: number;
  living: number;
  /** 休業中も納める住民税（月額） */
  husbandResidentTax: number;
  wifeResidentTax: number;
  /** 初回の給付金が振り込まれるのは出産から何か月目か */
  husbandFirstPayment: number;
  wifeFirstPayment: number;
}

export const DEFAULT_LEAVE_INPUT: LeaveCashflowInput = {
  savings: 150,
  reserve: 50,
  husbandSalary: 40,
  wifeSalary: 30,
  housing: 18,
  living: 20,
  husbandResidentTax: 2,
  wifeResidentTax: 1,
  husbandFirstPayment: 3,
  wifeFirstPayment: 5,
};

export interface LeaveMonth {
  month: number;
  salary: number;
  husbandBenefit: number;
  wifeBenefit: number;
  spending: number;
  balance: number;
}

export interface LeaveResult {
  leaveMonths: number;
  months: LeaveMonth[];
  lowest: number;
  lowestMonth: number;
  ok: boolean;
}

function monthlyBenefit(salary: number, nthMonth: number, withExtra: boolean): number {
  const daily = Math.min(salary / 30, DAILY_WAGE_CAP);
  const base = daily * 30 * (nthMonth <= FIRST_RATE_MONTHS ? RATE_FIRST : RATE_LATER);
  return base + (withExtra && nthMonth === 1 ? daily * 28 * RATE_EXTRA : 0);
}

/** 休業のn か月目の分が振り込まれる月。2か月分ずつまとめて申請する */
function paymentMonth(nthMonth: number, firstPayment: number): number {
  return firstPayment + Math.floor((nthMonth - 1) / 2) * 2;
}

export function calcLeaveCashflow(input: LeaveCashflowInput, leaveMonths: number): LeaveResult {
  const husbandBenefits = new Array<number>(HORIZON_MONTHS + 1).fill(0);
  const wifeBenefits = new Array<number>(HORIZON_MONTHS + 1).fill(0);
  const add = (target: number[], month: number, amount: number) => {
    if (month <= HORIZON_MONTHS) target[month] += amount;
  };

  // 夫側の上乗せは、妻が産後休業中なら妻の育休を待たずに満たせる
  for (let n = 1; n <= leaveMonths; n++) {
    add(husbandBenefits, paymentMonth(n, input.husbandFirstPayment), monthlyBenefit(input.husbandSalary, n, true));
  }

  // 出産手当金は、妻の初回給付金と同じ月に入ると仮定する
  add(wifeBenefits, input.wifeFirstPayment, ((input.wifeSalary / 30) * 2 / 3) * MATERNITY_DAYS);
  for (let n = 1; n <= HORIZON_MONTHS - WIFE_LEAVE_START + 1; n++) {
    // 妻側の上乗せは、夫が産後8週以内に14日以上休むことが条件
    add(wifeBenefits, paymentMonth(n, input.wifeFirstPayment), monthlyBenefit(input.wifeSalary, n, leaveMonths > 0));
  }

  const netSalary = input.husbandSalary * estimateNetRate(input.husbandSalary * 12);
  let balance = input.savings;
  const months: LeaveMonth[] = [];
  for (let month = 1; month <= HORIZON_MONTHS; month++) {
    const onLeave = month <= leaveMonths;
    const salary = onLeave ? 0 : netSalary;
    // 働いている月の住民税は手取り率に含まれているので、休業中だけ別に引く
    const spending =
      input.housing + input.living + input.wifeResidentTax + (onLeave ? input.husbandResidentTax : 0);
    balance += salary + husbandBenefits[month] + wifeBenefits[month] - spending;
    months.push({
      month,
      salary,
      husbandBenefit: husbandBenefits[month],
      wifeBenefit: wifeBenefits[month],
      spending,
      balance,
    });
  }

  const lowestRow = months.reduce((min, row) => (row.balance < min.balance ? row : min), months[0]);
  return {
    leaveMonths,
    months,
    lowest: lowestRow.balance,
    lowestMonth: lowestRow.month,
    ok: lowestRow.balance >= input.reserve,
  };
}

export function compareLeaveLengths(input: LeaveCashflowInput): LeaveResult[] {
  return Array.from({ length: HORIZON_MONTHS + 1 }, (_, n) => calcLeaveCashflow(input, n));
}

/** 0か月から順に見て、残したい額を割らずに済む最長の月数。休まなくても割るなら null */
export function longestSafeLeave(results: LeaveResult[]): number | null {
  const firstNg = results.findIndex((r) => !r.ok);
  if (firstNg === -1) return results.length - 1;
  return firstNg === 0 ? null : firstNg - 1;
}
