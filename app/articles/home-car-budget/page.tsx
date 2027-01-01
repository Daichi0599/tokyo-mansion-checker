import type { Metadata } from "next";
import { ogImages } from "@/lib/ogImage";
import Link from "next/link";
import MonthlyBudget from "./MonthlyBudget";

export const metadata: Metadata = {
  title: "住宅ローンと車、両方払える？ 手取り45万円の家計で比較｜30Lab",
  description: "住居費18万円と車の費用5万円が重なると毎月いくら残る？ 車の有無と育休中の収入減を、自分の数字に置き換えて比較できます。",
  alternates: { canonical: "/articles/home-car-budget" },
  openGraph: {
    images: ogImages("articles"),
    title: "住宅ローンと車、両方払える？ 手取り45万円の家計で比較",
    description: "住居費18万円と車の費用5万円が重なると毎月いくら残る？ 車の有無と育休中の収入減を比較できます。",
    locale: "ja_JP",
    type: "article",
  },
};

export default function HomeCarBudget() {
  return (
    <main className="max-w-2xl mx-auto px-4 py-10 text-slate-200 leading-8">
      <Link className="text-blue-300 text-sm" href="/articles">← 30代の決断ノート</Link>
      <article className="space-y-6">
        <h1 className="mt-5 text-2xl sm:text-3xl font-black text-white leading-snug">住宅ローンと車、両方払える？<br />手取り45万円の家計で比較</h1>
        <p>「月々の返済は今の家賃と同じ」。それでも、引っ越しを機に車を持つと、毎月の残りは変わります。駐車場を契約する前に、育休で収入が減る月まで並べてみましょう。</p>
        <h2 className="text-xl font-bold text-white">駐車場代のほかに、何を足す？</h2>
        <p>例として、ローン返済15万円と管理費・修繕積立金3万円で住居費は月18万円。車は駐車場2万円、燃料1万円、保険・税金・車検の月割り1万円、買い替え積立1万円の合計5万円と仮定します。いずれも架空の家計の金額です。</p>
        <MonthlyBudget />
        <h2 className="text-xl font-bold text-white">育休の半年間だけ車を見送ったら</h2>
        <p>初期例では手取りが月10万円減ると、車ありで月8万円、車なしでも月3万円の赤字です。半年の不足は48万円と18万円。車を半年先送りすると差は30万円ですが、代わりにレンタカーを月1万円使えば差は24万円に縮まります。</p>
        <p>この比較は毎月の現金収支だけを扱います。車両の購入代や引っ越し費用などの一時金は別枠です。固定資産税や年払いの支出は月割りで加え、生活費と二重に数えないようにしてください。</p>
        <Link href="/plan?source=home_car" className="block bg-blue-600 hover:bg-blue-500 text-center rounded-xl p-3 font-bold text-white">家族構成とローン条件を入れて診断する →</Link>
        <p className="text-xs text-slate-400">このページの月額は簡易試算用です。総合診断では額面年収や物件価格から入力するため、ここでの金額は引き継ぎません。</p>
        <nav className="grid gap-3 text-blue-300 underline">
          <Link href="/loan">借入額から月のローン返済額を計算する</Link>
          <Link href="/articles/tomobataraki-jutaku-loan">共働きで住宅ローンを組むときに比べたいこと</Link>
          <Link href="/articles/ie-kau-mae-ni-kodomo">家を買う前に子どもが生まれる年の支払い順</Link>
          <Link href="/articles/tokyo-chushajo-sagashikata">都内で駐車場を探すには</Link>
        </nav>
      </article>
    </main>
  );
}
