import { ogImages } from "@/lib/ogImage";
import type { Metadata } from "next";
import LoanSimulatorPage from "@/components/LoanSimulatorPage";
import JsonLd, { toolJsonLd } from "@/components/JsonLd";
import { LOAN_FAQ } from "@/lib/toolFaq";

/* タイトルと説明は「銀行の計算機と同じことが書いてある」状態を避ける方向で書いている。
 * 1ページ目に出ているクエリ（住宅ローン 返済シュミレーション / 計算機 ほか）で
 * CTRが0%だったため、順位ではなく検索結果での選ばれ方の問題と判断した。
 * 金利上昇シナリオと返済比率の目安は、銀行のシミュレーターにはあまり無い。 */
export const metadata: Metadata = {
  title: "住宅ローン返済シミュレーション｜月々いくら＋金利上昇後も同時計算【無料】",
  description:
    "借入額・金利・返済期間を入れるだけで、月々の返済額・総返済額・利息総額を計算します。金利が0.5%・1%上がったときの返済額も同時に並べて表示。年収を入れると、返済比率を目安の25%・35%と見比べられます。登録不要・匿名、入力内容は送信されません。",
  keywords: [
    "住宅ローン 計算 月々",
    "住宅ローン 計算機",
    "住宅ローン 返済シミュレーション",
    "住宅ローン シミュレーター 無料",
    "住宅ローン 返済 計算",
    "住宅ローン 月返済額 計算",
    "住宅ローン 総返済額",
    "住宅ローン 返済比率 計算",
    "住宅ローン シミュレーション",
  ],
  alternates: { canonical: "/loan" },
  openGraph: {
    images: ogImages("loan"),
    title: "住宅ローン返済シミュレーション｜月々いくら＋金利上昇後も同時計算",
    description:
      "借入額・金利・返済期間を入力するだけで月返済額・総返済額を即計算。金利が0.5%・1%上がったときの返済額も並べて表示します。",
    locale: "ja_JP",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "住宅ローン返済シミュレーション｜月々いくら＋金利上昇後も",
    description: "借入額・金利・返済期間から月返済額を即計算。金利が上がったときの返済額も同時に確認できます。",
  },
};

const loanJsonLd = toolJsonLd({
  name: "住宅ローン返済シミュレーター",
  description:
    "借入額・金利・返済期間から月々の返済額・総返済額・利息総額を計算し、金利が0.5%・1%上昇した場合の返済額と、返済比率の目安まで確認できる無料ツール。",
  faq: LOAN_FAQ,
});

export default function LoanPage() {
  return (
    <>
      <JsonLd data={loanJsonLd} />
      <LoanSimulatorPage />
    </>
  );
}
