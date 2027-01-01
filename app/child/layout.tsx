import { ogImages } from "@/lib/ogImage";
import type { Metadata } from "next";
import JsonLd, { toolJsonLd } from "@/components/JsonLd";
import { CHILD_FAQ } from "@/lib/toolFaq";

export const metadata: Metadata = {
  title: "子育て総費用シミュレーター | 0歳〜大学卒業まで無料試算【30Lab】",
  description:
    "保育園・学校・大学・習い事の選択肢ごとに、0歳〜大学卒業までの総費用を即試算。補助金・児童手当で実質いくら？月々いくら積立てばいい？共働きアラサー向け無料ツール。",
  keywords: [
    "子育て費用 シミュレーター", "教育費 試算", "子育て 総費用",
    "児童手当 補助金 計算", "学資保険 NISA 比較", "子育て 共働き 費用",
    "保育園 費用 計算", "大学費用 試算",
  ],
  openGraph: {
    images: ogImages("child"),
    title: "子育て総費用シミュレーター | 0歳〜大学卒業まで無料試算",
    description:
      "保育園・学校・大学・習い事ごとに子育て総費用を即試算。補助金差し引きの実質負担額も表示。完全無料・匿名OK。",
    locale: "ja_JP",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "子育て総費用シミュレーター | 0歳〜大学卒業まで無料試算",
    description:
      "子育て総費用を即試算、補助金差し引きの実質負担額も表示。完全無料・匿名OK。",
  },
};

const childJsonLd = toolJsonLd({
  name: "子育て総費用シミュレーター",
  description:
    "0歳から大学卒業までの子育て費用と、児童手当・018サポートを含めた実質負担を試算できる無料ツール。",
  faq: CHILD_FAQ,
});

export default function ChildLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <JsonLd data={childJsonLd} />
      {children}
    </>
  );
}
