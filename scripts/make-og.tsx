/**
 * シェア用画像（1200×630）を、サイトと同じ図の部品から書き出す。図や見出しを変えたら実行し直す。
 *   npx tsx scripts/make-og.tsx [名前...]
 * 出力先は public/og/*.png。Edge か Chrome のヘッドレスモードを使う（BROWSER_PATH で指定可）。
 */
import React, { type ReactNode } from "react";
import { execFile } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";
import { renderToStaticMarkup } from "react-dom/server";
import BirthTimeline from "../components/figures/BirthTimeline";
import { CarAnatomy } from "../components/figures/CarFigures";
import GrowthChart from "../components/figures/GrowthChart";
import HouseholdTowers from "../components/figures/HouseholdTowers";
import LoanHouses from "../components/figures/LoanHouses";
import { LyingBaby, Person } from "../components/figures/People";
import PriceTowers from "../components/figures/PriceTowers";
import PropertyTowers from "../components/figures/PropertyTowers";
import { MoneyScene } from "../components/MoneyStacks";
import { calcBirth } from "../lib/childCost";
import { birthCost, carCost, homeCost, sumLines } from "../lib/eventCosts";
import { createDefaultProfile } from "../lib/lifePlan/defaults";
import { buildScenarios } from "../lib/lifePlan/scenarios";

const [homeLow, homeHigh] = sumLines(homeCost(6000).initial);
const [birthLow, birthHigh] = sumLines(birthCost("standard").initial);
const [carLow, carHigh] = sumLines(carCost("used").initial);

const phases = [
  { label: "乳幼児期", ageRange: "0〜5歳", costPerChild: 68 },
  { label: "小学期", ageRange: "6〜11歳", costPerChild: 58 },
  { label: "中高期", ageRange: "12〜17歳", costPerChild: 90 },
  { label: "大学期", ageRange: "18〜21歳", costPerChild: 244 },
];

function Family() {
  const y = 190;
  return (
    <svg viewBox="0 0 360 210">
      <path d={`M0 ${y}H360`} stroke="#1b2328" strokeWidth="2.5" />
      <Person x={30} y={y} h={156} />
      <Person x={76} y={y} h={146} shirt="#d9b08c" hair="bob" belly />
      <Person x={140} y={y} h={146} shirt="#d9b08c" hair="bob" holding />
      <LyingBaby x={196} y={y} w={42} />
      <Person x={244} y={y} h={84} heads={4.8} shirt="#9dbfd4" />
      <Person x={290} y={y} h={110} heads={5.8} shirt="#d9b08c" bag="#8a4a3c" />
      <Person x={334} y={y} h={140} heads={6.7} shirt="#2f3a41" pants="#2f3a41" bag="#3b749b" />
    </svg>
  );
}

const IMAGES: Record<string, { title: string[]; figure: ReactNode; width?: number; note?: string }> = {
  top: {
    title: ["家、子ども、車。", "最初にいくら、", "毎月いくら？"],
    figure: <MoneyScene items={[{ label: "家を買う", low: homeLow, high: homeHigh }, { label: "子ども", low: birthLow, high: birthHigh }, { label: "車", low: carLow, high: carHigh }]} />,
    note: `最初に要る現金。家は${homeLow.toLocaleString("ja-JP")}〜${homeHigh.toLocaleString("ja-JP")}万円、車は${carLow}万円`,
  },
  plan: { title: ["わが家の家計、", "いちばん苦しい", "のは、いつ？"], figure: <HouseholdTowers scenarios={buildScenarios(createDefaultProfile("all"))} />, note: "世帯年収800万円の計算例。上の数字は毎月の残り（万円）" },
  loan: { title: ["このローン、", "毎月いくら？", "いつ返し終わる？"], figure: <LoanHouses loanMan={5000} rate={1} years={35} />, note: "5,000万円・金利1.0%・35年の計算例" },
  mansion: { title: ["わが家の年収で、", "いくらの家まで", "買える？"], figure: <PriceTowers prices={[5341, 6522, 7703]} downPayment={500} />, width: 560, note: "年収800万円・頭金500万円の計算例" },
  check: { title: ["気になる物件、", "この値段は", "高い？安い？"], figure: <PropertyTowers price={7500} areaPrice={9240} areaName="世田谷区" futurePrice={6075} walkMinutes={8} />, width: 520, note: "世田谷区・70㎡の計算例" },
  car: { title: ["都内で車を持つと、", "毎月いくら？"], figure: <CarAnatomy parkingFeeMan={3} />, note: "中古車・駐車場3万円の計算例。1か月分" },
  birth: { title: ["出産のお金は、", "いつ出て、", "いつ入る？"], figure: <BirthTimeline result={calcBirth({ birthCost: "standard", numChildren: 1, parentIncome: 300, leaveMonths: 10 })} leaveMonths={10} />, note: "年収300万円の人が10か月休む計算例（万円）" },
  child: { title: ["子ども1人、", "大学を出るまで", "いくら？"], figure: <GrowthChart phases={phases} />, width: 560, note: "公立・国立大の計算例。受験塾と習い事は別" },
  articles: { title: ["30代の", "決断ノート"], figure: <Family />, note: "家・子ども・車・お金を、決める前に調べたメモ" },
};

const css = readFileSync("app/theme.css", "utf8").match(/:root\s*\{[^}]*\}/)?.[0] ?? "";
const page = (title: string[], figure: ReactNode, width: number, note = "") => `<!doctype html><html lang="ja"><meta charset="utf-8">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=M+PLUS+1p:wght@500;700;800&display=block">
<style>${css}
*{margin:0;box-sizing:border-box}body{width:1200px;height:630px;display:flex;background:#fff;color:#1b2328;font-family:"M PLUS 1p",sans-serif;overflow:hidden}
.l{width:500px;padding:56px 0 48px 48px;background:#3b749b;color:#fff;display:flex;flex-direction:column;justify-content:space-between}
.b{font-size:34px;font-weight:800}h1{font-size:${title.some((t) => t.length > 8) ? 47 : 54}px;line-height:1.42;font-weight:800;white-space:nowrap}.u{font-size:22px;font-weight:500}
.r{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px}.f{width:${width}px}
svg{display:block;width:100%;height:auto}svg text{font-family:inherit}figcaption,figure>p{display:none}.n{font-size:21px;font-weight:500;color:#3a464d}</style>
<div class="l"><p class="b">30Lab</p><h1>${title.join("<br>")}</h1><p class="u">無料・登録不要</p></div>
<div class="r"><div class="f">${renderToStaticMarkup(<>{figure}</>)}</div><p class="n">${note}</p></div>`;

const browser = [process.env.BROWSER_PATH, "C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => p && existsSync(p));
if (!browser) throw new Error("ChromeかEdgeが見つかりません。BROWSER_PATHで指定してください");

const names = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(IMAGES);
const work = mkdtempSync(join(tmpdir(), "og-"));
mkdirSync("public/og", { recursive: true });
const run = promisify(execFile);

async function shoot(name: string) {
  const { title, figure, width = 620, note } = IMAGES[name];
  const html = join(work, `${name}.html`);
  writeFileSync(html, page(title, figure, width, note));
  await run(browser!, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1", "--window-size=1200,630", "--virtual-time-budget=8000", `--user-data-dir=${join(work, name)}`, `--screenshot=${resolve("public/og", `${name}.png`)}`, pathToFileURL(html).href], { timeout: 45000 });
}

async function main() {
  const queue = [...names];
  await Promise.all(Array.from({ length: 3 }, async () => {
    for (let n = queue.shift(); n; n = queue.shift()) await shoot(n);
  }));
  rmSync(work, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
  console.log(`${names.length}枚を書き出しました`);
}
main();
