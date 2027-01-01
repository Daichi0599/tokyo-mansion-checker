import { ogImages } from "@/lib/ogImage";
import type { Metadata } from "next";
import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import LeaveCalculator from "./LeaveCalculator";
import { DEFAULT_LEAVE_INPUT as BASE, compareLeaveLengths, longestSafeLeave } from "@/lib/leaveCashflow";

const TITLE = "育休中の住宅ローン、給付金が入るまで払える？｜夫は何か月休めるか計算";
const DESCRIPTION =
  "育児休業給付金は休み始めてすぐには入りません。最初の入金までの数か月を貯金で越えられるか、夫は何か月育休を取れるかを、住宅ローンと生活費を入れて月ごとに計算できます。";

export const metadata: Metadata = {
  title: `${TITLE}｜30Lab`,
  description: DESCRIPTION,
  alternates: { canonical: "/articles/ikukyu-jutaku-loan" },
  openGraph: { images: ogImages("articles"), title: TITLE, description: DESCRIPTION, locale: "ja_JP", type: "article" },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

const articleJsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: TITLE,
  description: DESCRIPTION,
  author: { "@type": "Person", name: "たろう｜都内マンション研究中", url: "https://x.com/30lab_jp" },
  publisher: { "@type": "Organization", name: "30Lab", url: "https://30lab.vercel.app" },
  datePublished: "2026-12-31",
  dateModified: "2026-12-31",
  mainEntityOfPage: "https://30lab.vercel.app/articles/ikukyu-jutaku-loan",
};

// 本文の数字は計算機と同じ関数から出す
const base = compareLeaveLengths(BASE);
const late = compareLeaveLengths({ ...BASE, husbandFirstPayment: 5, wifeFirstPayment: 7 });
const man = (value: number) => Math.round(value).toLocaleString("ja-JP");
const leaveText = (n: number | null) => (n === null ? "休まなくても割り込む" : n === 0 ? "1か月でも割り込む" : `${n}か月まで`);
const drop = (r: { lowest: number }) => BASE.savings - r.lowest;

const h2 = "text-lg font-black text-white mb-4 pb-2 border-b-2 border-pink-500/20";
const p = "text-sm text-slate-300 leading-relaxed mb-3";
const link = "text-pink-300 underline underline-offset-2 hover:text-pink-200";

export default function IkukyuJutakuLoanPage() {
  return (
    <main className="min-h-screen bg-slate-900 text-white">
      <JsonLd data={articleJsonLd} />
      <div className="max-w-2xl mx-auto px-4 py-10">
        <nav className="text-xs text-slate-400 mb-6 flex items-center gap-1">
          <Link href="/" className="hover:text-blue-300">ホーム</Link>
          <span>/</span>
          <Link href="/articles" className="hover:text-blue-300">決断ノート</Link>
          <span>/</span>
          <span className="text-slate-200">育休中の住宅ローン</span>
        </nav>

        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs bg-pink-500/10 text-pink-200 font-semibold px-2 py-0.5 rounded-full border border-pink-500/20">育休 × 住宅ローン</span>
          <span className="text-xs text-slate-400">2026年12月公開</span>
        </div>

        <h1 className="text-2xl font-black text-white leading-tight mb-6">
          育休中の住宅ローン、
          <br />
          <span className="text-pink-400">給付金が入るまで</span>払える？
        </h1>

        <p className={p}>
          育休に入ると給料は止まるのに、給付金がすぐ入るわけではありません。自分は「もらえるのは半年近く先なんじゃないか」と思っていて、だとしたらその間の住宅ローンはどこから払うのか、というのが気になって調べました。まだ家は買っていないので、いまの自分なら家賃の話ですが、考えることは同じです。
        </p>
        <p className="text-sm text-slate-300 leading-relaxed mb-8">
          調べてみると、半年近いのは妻のほうで、夫はもう少し早いようでした。そして夫が何か月休めるかは、給付金の合計より、最初の入金までを貯金で越えられるかで決まりそうです。
        </p>

        <section className="mb-10">
          <h2 className={h2}>最初の入金はいつになるのか</h2>
          <p className={p}>
            育児休業給付金は、原則として2か月分をまとめて会社経由で申請します。支給が決まってから振り込まれるまでは、厚労省のQ&amp;Aでおおむね1週間。つまり、休んだ2か月に、会社の書類づくりとハローワークの審査の時間が乗ります。
          </p>
          <p className={p}>
            夫が出産日から休むなら、早くて3か月目くらいと見ました。実際に、入金まで3か月かかったという<a className={link} href="https://www.ben54.jp/news/3243" target="_blank" rel="noopener noreferrer">夫婦の記事</a>もあります。妻は産後8週間が産後休業で、育休はそのあと（出産日から数えて58日目）に始まります。そこから2か月と手続きなので、5か月目あたりです。
          </p>
          <p className={p}>
            ただし、これは順調に進んだ場合の話です。初回の申請期限は「育休開始から4か月たつ日が属する月の末日」なので、会社が期限近くに出すと、妻の入金は産後半年を過ぎます。
          </p>
          <p className="text-sm text-slate-300 leading-relaxed">
            早める方法も2つありました。本人が希望すれば申請は1か月ごとにできます。もう1つ、産後パパ育休を28日取った場合は、2026年8月以降の案内だと28日に達した翌日から申請できます。どちらも会社の手続き次第なので、休む前に「初回の申請はいつ出しますか」と聞いておくのがよさそうです。
          </p>
        </section>

        <section className="mb-10">
          <h2 className={h2}>夫は何か月休めるか</h2>
          <p className={p}>
            下の初期値は、夫の月給{BASE.husbandSalary}万円、妻の月給{BASE.wifeSalary}万円、住居費{BASE.housing}万円、生活費{BASE.living}万円、貯金{BASE.savings}万円という架空の家計です。貯金を{BASE.reserve}万円残す条件だと、夫の育休は{leaveText(longestSafeLeave(base))}になりました。自分の数字に変えてみてください。
          </p>
          <LeaveCalculator />
        </section>

        <section className="mb-10">
          <h2 className={h2}>苦しいのは2か月目と4か月目</h2>
          <p className={p}>
            この例で夫が3か月休むと、2か月目の終わりには貯金が{man(base[3].lowest)}万円まで減ります。2か月間、夫の給料も、夫婦どちらの給付金も入らないからです。4か月以上休むと、底は{base[4].lowestMonth}か月目の{man(base[4].lowest)}万円に移ります。夫の1回目の給付金を使ったあと、妻の入金がまだ来ない時期です。
          </p>
          <p className={p}>
            意外だったのは、そこから先です。4か月休んでも6か月休んでも、いちばん減るときの額は変わりませんでした。つまりこの例では、出産の時点で{man(drop(base[4]))}万円に、残しておきたい額を足した分があれば、長く休む選択肢が残ります。足りなければ、3か月以内にするか、休む時期をずらすことになります。もちろん長く休めば1年後の貯金は減りますし、賞与への影響もここには入っていません。
          </p>
          <p className="text-sm text-slate-300 leading-relaxed">
            入金が遅れると、余裕はさらに減ります。同じ家計で夫婦とも2か月ずつ遅れたとすると、休めるのは{leaveText(longestSafeLeave(late))}。4か月休んだ場合の底は、{man(base[4].lowest)}万円から{man(late[4].lowest)}万円まで下がります。何か月休むかを決める前に、申請の時期を会社に確かめたほうがいいと思った理由です。
          </p>
        </section>

        <section className="mb-10">
          <h2 className={h2}>もらえる額と、休んでいても出ていくお金</h2>
          <p className={p}>
            給付金は、育休開始から180日目までが休業前の賃金の67%、そのあとは50%です。夫婦それぞれが14日以上の育休を取るなどの条件を満たすと、最大28日分は13%上乗せされます。月給が高い人は上限があり、2027年7月までは67%の期間で30日あたり33万2,454円です。計算の元になる賃金に賞与は入りません。
          </p>
          <p className="text-sm text-slate-300 leading-relaxed">
            給付金は非課税で、育休中は社会保険料も免除されます。一方、住民税は前年の所得で決まるので、休んでいる間も払います。給料から引けなくなると自分で納めることになるため、計算機では別に引いています。ローンも、育休だからといって止まりません。払えなくなりそうなら、引き落とせなくなる前に銀行へ相談するしかなさそうです。
          </p>
        </section>

        <section className="mb-10">
          <h2 className={h2}>転職したばかりなら、先に確かめること</h2>
          <p className={p}>
            給付金には、育休前の2年間に、11日以上働いた月などが12か月以上あるという条件があります。それとは別に、会社が労使協定を結んでいると、入社1年未満の人は育休の対象外になることがあります。自分も転職しているので、ここは人ごとではありませんでした。
          </p>
          <p className="text-sm text-slate-300 leading-relaxed">
            前の会社で働いた期間を足せるかどうかは、自分では確かめきれませんでした。ここは会社の人事かハローワークに聞くのが確実です。「給付金の対象になるか」「入社1年未満でも取れるか」「初回の申請はいつか」の3つを、まとめて聞いてしまうのがいいと思います。
          </p>
        </section>

        <section className="mb-10">
          <h2 className={h2}>この計算に入れていないもの</h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            賞与、児童手当、出産前の産休中の収入減、出産費用は入っていません。妻は産後1年間休み、出産手当金は最初の給付金と同じ月に入ると仮定しています。夫は出産日から続けて休み、復帰した月から給料が入る計算です。給料が翌月払いの会社なら、休み始めは最後の給料が入る分だけ楽になり、復帰した月は逆に苦しくなります。手取りは年収からの概算です。
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-sm font-bold text-slate-200 mb-3">関連</h2>
          <div className="grid gap-3 text-sm">
            <Link className={link} href="/loan">住宅ローンの毎月の返済額を計算する</Link>
            <Link className={link} href="/articles/ie-kau-mae-ni-kodomo">家を買う前に子どもが生まれる年のお金の順番</Link>
            <Link className={link} href="/articles/home-car-budget">住宅ローンと車、両方払える？</Link>
            <Link className={link} href="/birth/checklist">出産までの手続きを、予定日から確認する</Link>
          </div>
        </section>

        <section className="text-xs text-slate-400 leading-relaxed">
          <p className="mb-2">
            参考：厚生労働省
            <a className={link} href="https://www.mhlw.go.jp/content/11600000/001551858.pdf" target="_blank" rel="noopener noreferrer">Q&amp;A 育児休業等給付（令和8年8月版）</a>、
            <a className={link} href="https://www.mhlw.go.jp/content/11600000/001461102.pdf" target="_blank" rel="noopener noreferrer">育児休業等給付の内容と支給申請手続（令和8年8月改訂版）</a>、日本年金機構
            <a className={link} href="https://www.nenkin.go.jp/oshirase/topics/2022/0729.files/ikukyu-chirashi.pdf" target="_blank" rel="noopener noreferrer">育児休業等期間中の社会保険料免除要件</a>、協会けんぽ
            <a className={link} href="https://www.kyoukaikenpo.or.jp/g6/cat620/r311/" target="_blank" rel="noopener noreferrer">出産手当金</a>
          </p>
          <p>個人の備忘メモで、専門家の助言ではありません。入金の時期は公式に決まっている日数ではなく、手続きの流れからの目安です。制度は2026年12月時点のものです。</p>
        </section>
      </div>
    </main>
  );
}
