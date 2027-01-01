import { ogImages } from "@/lib/ogImage";
import type { Metadata } from "next";
import Link from "next/link";
import EventCosts from "@/components/EventCosts";

export const metadata: Metadata = {
  title: "30Lab｜30代の大きな決断を、数字で整理する",
  description:
    "住宅ローン、出産・教育費、車の維持費をまとめて試算。どこが判断の分かれ目になるかを確認できる無料ツール。完全無料・匿名OK・入力内容はブラウザ内だけで使用。",
  keywords: ["マンション購入診断", "物件診断", "車コスト比較", "出産費用 シミュレーション", "子育て費用試算", "30代 お金", "ライフプラン"],
  openGraph: {
    images: ogImages("top"),
    title: "30Lab｜30代の大きな決断を、数字で整理する",
    description: "家、車、出産、子育て。これからのお金をまとめて整理し、育休中の家計や、将来の貯蓄の変化を比べられます。",
    locale: "ja_JP",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "30Lab｜30代の大きな決断を、数字で整理する",
    description: "家、車、出産、子育て。これからのお金をまとめて整理し、どこが判断の分かれ目になるかを確認できます。",
  },
};

/**
 * v2: 状況を選んで /plan（横断診断）へ誘導する4つの入口。
 * ツール一覧ではなく「わが家のプランを作る」を主役にするため、
 * 個別ツールは下の「個別に計算したい方へ」セクションへ移動した。
 */
const SITUATIONS: { label: string; intent: "housing" | "family" | "car" | "all" }[] = [
  { label: "家を買いたい", intent: "housing" },
  { label: "子どもを考えている／妊娠した", intent: "family" },
  { label: "車を持つか迷っている", intent: "car" },
  { label: "複数の予定をまとめて考えたい", intent: "all" },
];

/**
 * 個別に計算したい方へ。既存6ツールは維持しつつ、横断診断（主要CTA）より
 * 視覚的に弱い二次セクションへ移動した。
 */
const TOOLS = [
  { title: "買える価格", href: "/mansion" },
  { title: "物件の割高・割安", href: "/check" },
  { title: "出産費用", href: "/birth" },
  { title: "子育て費用", href: "/child" },
  { title: "車の維持費", href: "/car" },
  { title: "ローン返済", href: "/loan" },
];

const ARTICLES = [
  { title: "城南エリアのマンションが高くて買えない人へ", href: "/articles/jonan-mansion-takakute-kaenai" },
  { title: "城南の代わりになる街は？代替候補5エリアを比較", href: "/articles/jonan-daitai-area" },
  { title: "子育て費用は総額いくら？0歳〜大学卒業までの目安", href: "/articles/kosodate-hiyou-sougaku" },
  { title: "都内でEVを買うと実際いくらか", href: "/articles/tokyo-ev-hojokin" },
];

const HEADING = "mb-3 text-2xl font-extrabold";
const LINK_ROW = "flex min-h-13 items-center border-t border-[var(--rule)] py-2.5 text-base font-bold leading-snug hover:bg-[var(--pale)]";

/** トップ。色と書体は theme.css にまとめている */
export default function HomePage() {
  return (
    <main className="min-h-screen">
      <EventCosts />

      <section className="page-w px-4 py-14 page-narrow">
        <h2 className={HEADING}>年収や貯金も入れて考える</h2>
        <ul className="lg:grid lg:grid-cols-2 lg:gap-x-12">
          {SITUATIONS.map((s) => (
            <li key={s.intent}><Link href={`/plan?intent=${s.intent}`} className={LINK_ROW}>{s.label}</Link></li>
          ))}
        </ul>
        <p className="mt-3 text-sm leading-relaxed text-[var(--ink-soft)]">
          無料で、登録はいりません。入れた数字はこの端末の中だけに残ります。
        </p>
      </section>

      <section className="bg-[var(--pale)] px-4 py-10 lg:px-0">
        <div className="page-w page-narrow">
          <h2 className={HEADING}>ひとつだけ計算する</h2>
          <ul className="grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-6 lg:gap-2">
            {TOOLS.map((tool) => (
              <li key={tool.href}>
                <Link href={tool.href} className="flex min-h-16 items-end lg:min-h-24 bg-white p-3 font-extrabold leading-tight hover:bg-[var(--main)] hover:text-white">{tool.title}</Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="page-w px-4 py-14 page-narrow">
        <h2 className={HEADING}>30代の決断ノート</h2>
        <ul className="lg:grid lg:grid-cols-2 lg:gap-x-12">
          {ARTICLES.map((a) => (
            <li key={a.href}><Link href={a.href} className={LINK_ROW}>{a.title}</Link></li>
          ))}
        </ul>
        <Link href="/articles" className="mt-3 inline-block py-2 text-sm font-bold underline underline-offset-4">ノートをすべて見る</Link>
      </section>
    </main>
  );
}
