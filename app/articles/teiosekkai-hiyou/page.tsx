import { ogImages } from "@/lib/ogImage";
import type { Metadata } from "next";
import Link from "next/link";
import ContentBridgeCta from "@/components/ContentBridgeCta";

const MHLW_URL = "https://www.mhlw.go.jp/content/12401000/001336297.pdf";

export const metadata: Metadata = {
  title: "帝王切開の費用はいくら？東京で産む場合の自己負担を夫が調べたメモ｜30Lab",
  description:
    "帝王切開は保険が効くので手術部分は3割負担、さらに高額療養費の対象になる。東京の出産費用は全国で最も高く妊婦の負担合計は75万円台。一時金50万円との併用、保険が効かない差額ベッド代、月をまたぐと損をする仕組みまで、出産前に調べた内容を整理。",
  keywords: [
    "帝王切開 費用",
    "帝王切開 費用 東京",
    "帝王切開 保険適用 自己負担",
    "帝王切開 高額療養費",
    "出産費用 東京 平均",
  ],
  openGraph: {
    images: ogImages("articles"),
    title: "帝王切開の費用はいくら？東京で産む場合の自己負担を調べたメモ",
    description:
      "手術部分は3割負担＋高額療養費の対象。一時金50万円とも併用できる。ただし差額ベッド代は別で、月をまたぐと損をする。",
    locale: "ja_JP",
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "帝王切開の費用はいくら？東京で産む場合の自己負担",
    description: "保険が効く部分と効かない部分、月をまたぐと損をする仕組みまで整理しました。",
  },
};

const FAQ_ITEMS = [
  {
    q: "都内で帝王切開にかかる費用はいくらですか？",
    a: "厚生労働省が公表している令和6年度の集計では、東京都の出産費用は64万8,309円で全国で最も高く、個室代などを含めた妊婦の負担合計は75万4,243円でした。ただしこれは正常分娩を含む全体の平均です。帝王切開の場合は手術と入院の保険診療部分が3割負担になり、さらに高額療養費の対象にもなるため、窓口での請求額は上がる一方で、あとから戻る分も大きくなります。出産育児一時金50万円も変わらず受け取れます。",
  },
  {
    q: "帝王切開だと正常分娩より高くつきますか？",
    a: "窓口で見る請求額は入院が長くなるぶん上がりやすいのですが、最終的な持ち出しは正常分娩より安くなることもあります。正常分娩は病気ではない扱いなので保険が1円も効かず、全額が自己負担になります。帝王切開は保険診療なので3割で済み、高額療養費の上限もかかり、民間の医療保険に入っていれば手術給付金も出ます。「高くなる」と身構えていたのですが、調べてみると逆方向の力がいくつも働いていました。",
  },
  {
    q: "帝王切開でも出産育児一時金はもらえますか？",
    a: "もらえます。高額療養費と出産育児一時金は対象にしている費用が別なので、両方を同時に使えます。一時金は2026年12月時点で原則50万円（産科医療補償制度に加入していない医療機関での出産は48.8万円）です。",
  },
  {
    q: "高額療養費を使えば入院費は全部戻ってきますか？",
    a: "戻るのは保険診療の部分だけです。差額ベッド代（個室代）、食事代、新生児管理保育料、文書料などは保険の外にあるので、高額療養費の計算にも入りません。東京は個室しか空いていないことも珍しくないので、ここが結局いちばん読みにくい費用になります。",
  },
  {
    q: "出産前に夫がやっておくことはありますか？",
    a: "3つあります。加入している医療保険が帝王切開を手術給付金の対象にしているかを証券で確認すること、健康保険証の情報をマイナンバーカードに紐づけておくか限度額適用認定証を取り寄せておくこと、そして産院に個室しか空いていない場合の差額ベッド代を聞いておくことです。どれも産んだあとでは動きにくいので、調べる係に回った側が先に片付けておくと楽だと思います。",
  },
  {
    q: "月をまたぐと損をするというのは本当ですか？",
    a: "高額療養費が月ごとの計算になっているためです。月末に手術をして翌月まで入院すると、同じ一回の出産なのに自己負担の上限が2か月分かかります。予定帝王切開で日程を選べる場合は、月初に寄せたほうが有利になることがあります。ただし日程は医学的な判断が最優先なので、あくまで選択肢がある場合の話です。",
  },
];

const articleJsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "帝王切開の費用はいくら？東京で産む場合の自己負担を夫が調べたメモ",
  description:
    "帝王切開は保険診療で3割負担、高額療養費の対象。東京の出産費用の実額と、保険が効かない費用、月をまたぐ落とし穴までを整理。",
  author: { "@type": "Person", name: "たろう｜都内マンション研究中", url: "https://x.com/30lab_jp" },
  publisher: { "@type": "Organization", name: "30Lab", url: "https://30lab.vercel.app" },
  datePublished: "2026-12-20",
  dateModified: "2026-12-20",
  mainEntityOfPage: "https://30lab.vercel.app/articles/teiosekkai-hiyou",
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQ_ITEMS.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: { "@type": "Answer", text: item.a },
  })),
};

const NOT_COVERED = [
  {
    head: "差額ベッド代（個室代）",
    body: "いちばん読めない費用。1日数千円から2万円を超えるところまで幅があり、入院が長くなる帝王切開では効いてきます。希望して個室に入った場合は自己負担ですが、病院の都合で個室になった場合は請求されない決まりになっています。満床で個室しかない、と言われたときにどう扱われるのかは、産院に先に聞いておくところだと思っています。",
  },
  {
    head: "食事代",
    body: "入院中の食事は定額の自己負担があり、ここも保険診療とは別枠です。お祝い膳のような任意のものは、さらに別で請求されます。",
  },
  {
    head: "新生児管理保育料・文書料",
    body: "生まれた子どものぶんの費用や、保険金の請求に使う診断書の作成料です。診断書は民間の医療保険を請求するときに要るので、何通必要かを先に数えておくと二度手間になりません。",
  },
];

const BEFORE_BIRTH = [
  {
    step: "保険証券を出してくる",
    text: "民間の医療保険に入っているなら、帝王切開が手術給付金の対象になっているか、入院給付金が何日目から出るかを確認します。妊娠がわかったあとに入ろうとすると、妊娠・出産に関する部分だけ対象外という条件が付くことが多いので、すでに入っている契約の中身を見るのが先です。",
  },
  {
    step: "限度額の手続きを済ませる",
    text: "高額療養費は、あとから申請して返してもらうこともできますが、先に手続きしておけば窓口での支払い自体が上限までで止まります。マイナンバーカードを健康保険証として使えるようにしてあれば、その場で確認が取れる形になっています。紙の限度額適用認定証を使う場合は、加入している健保に取り寄せを頼みます。立て替える額が十数万円変わるので、ここはやっておいて損がないところ。",
  },
  {
    step: "個室の扱いを産院に聞く",
    text: "満床で個室になった場合に差額ベッド代がかかるのか、1日いくらなのか。保険の効かない費用で金額が大きいのはここなので、見学のときに聞いておきます。",
  },
  {
    step: "領収書と明細を1か所にまとめる",
    text: "高額療養費、民間保険の請求、医療費控除で、同じ書類を何度か使います。産後に探し回る余裕はないはずなので、封筒を1つ決めて全部そこに入れておく、くらいの雑さでいいと思っています。",
  },
];

export default function TeiosekkaiHiyouPage() {
  return (
    <main className="min-h-screen bg-slate-900 text-white">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />

      <div className="max-w-2xl mx-auto px-4 py-10">
        <nav className="text-xs text-slate-400 mb-6 flex items-center gap-1">
          <Link href="/" className="hover:text-blue-300">ホーム</Link>
          <span>/</span>
          <Link href="/articles" className="hover:text-blue-300">決断ノート</Link>
          <span>/</span>
          <span className="text-slate-200">帝王切開の費用</span>
        </nav>

        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs bg-pink-500/10 text-pink-200 font-semibold px-2 py-0.5 rounded-full border border-pink-500/20">
            出産・お金
          </span>
          <span className="text-xs text-slate-400">2026年12月公開</span>
        </div>

        <h1 className="text-2xl font-black text-white leading-tight mb-4">
          <span className="text-pink-400">帝王切開</span>になったら費用はいくらか
          <br />
          東京で産む場合の自己負担を調べたメモ
        </h1>

        <p className="text-sm text-slate-300 leading-relaxed mb-4">
          年が明けたら子どもが生まれます。予定帝王切開になる話は出ていないのですが、
          <strong className="text-white">決まるとしたら当日か、その直前</strong>
          だということは聞いていて、そのときに「で、いくらかかるんですか」と聞ける気がしませんでした。
          調べる係はだいたい自分に回ってくるので、先に一度整理しておくことにしました。
        </p>

        <p className="text-sm text-slate-300 leading-relaxed mb-8">
          調べてみると、身構えていた方向と逆の話がいくつも出てきます。帝王切開は保険が効くぶん、
          最終的な持ち出しは正常分娩より小さくなることすらある。一方で、
          <strong className="text-white">保険がまったく効かない費用が別にあって、そっちのほうが読みにくい</strong>
          というのが、調べ終わったあとの感想です。
        </p>

        <aside className="mb-10 rounded-2xl border border-pink-500/30 bg-pink-500/10 p-5">
          <p className="text-sm font-black text-pink-200 mb-2">先に結論</p>
          <ul className="text-sm text-slate-200 leading-relaxed space-y-1.5 list-disc pl-5">
            <li>帝王切開は<strong className="text-white">保険診療なので3割負担</strong>。正常分娩は全額自己負担なので、ここが逆転する</li>
            <li>さらに<strong className="text-white">高額療養費の対象</strong>。出産育児一時金50万円とも併用できる</li>
            <li>ただし<strong className="text-white">差額ベッド代・食事代は保険の外</strong>。東京はここが大きい</li>
            <li>高額療養費は月ごとの計算。<strong className="text-white">月をまたぐと上限が2回分</strong>かかる</li>
          </ul>
        </aside>

        <section className="mb-10">
          <h2 className="text-lg font-black text-white mb-4 pb-2 border-b-2 border-pink-500/20">
            そもそも東京の出産費用が高い
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed mb-4">
            帝王切開の話に入る前に、土台になる数字を確認しておきます。厚生労働省が公表している令和6年度の集計では、
            正常分娩を含む出産費用の全国平均が52.0万円。そのなかで
            <strong className="text-white">東京都は64万8,309円で全国最高</strong>でした。
            最も低い熊本県が40万4,411円なので、同じ国で産むのに24万円の差があることになります。
          </p>

          <div className="overflow-x-auto rounded-xl border border-slate-700 mb-4">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-800">
                  <th className="text-left px-3 py-3 font-bold text-slate-200 border-b border-slate-700">令和6年度</th>
                  <th className="text-right px-3 py-3 font-bold text-slate-200 border-b border-slate-700">出産費用</th>
                  <th className="text-right px-3 py-3 font-bold text-pink-300 border-b border-slate-700">個室代等を含む<br />妊婦の負担合計</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { area: "東京都（全国最高）", cost: "64万8,309円", total: "75万4,243円" },
                  { area: "全国平均", cost: "52.0万円", total: "—" },
                  { area: "熊本県（全国最低）", cost: "40万4,411円", total: "46万634円" },
                ].map((row, i) => (
                  <tr key={row.area} className={i % 2 === 0 ? "bg-slate-800" : "bg-slate-700/30"}>
                    <td className="px-3 py-3 font-bold text-white text-xs">{row.area}</td>
                    <td className="px-3 py-3 text-right text-slate-300 text-xs">{row.cost}</td>
                    <td className="px-3 py-3 text-right text-pink-300 font-semibold text-xs">{row.total}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-400 mb-4">
            厚生労働省が社会保障審議会医療保険部会に出した集計より。「出産費用」には個室代・産科医療補償制度の掛金・お祝い膳などが含まれておらず、窓口で実際に払う総額は右の列に近くなります。
          </p>

          <p className="text-sm text-slate-300 leading-relaxed">
            注意したいのは、<strong className="text-white">この差が駅や沿線で決まるわけではない</strong>という点です。
            調べる前は「世田谷だと高いのか」「沿線で変わるのか」と思って探していたのですが、
            実際に効いているのは産院ごとの設定で、同じ区内でも公的病院と私的な産院で十数万円変わります。
            住んでいる場所から絞るより、候補の産院に直接金額を聞いたほうが早い、というのが結論でした。
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-lg font-black text-white mb-4 pb-2 border-b-2 border-pink-500/20">
            帝王切開は「病気の扱い」になるので保険が効く
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed mb-4">
            ここがいちばん大きな違いでした。正常分娩は病気ではないという整理なので、健康保険が1円も効きません。
            請求された額がそのまま自己負担になります。ところが帝王切開は医学的な処置なので
            <strong className="text-white">保険診療になり、手術と入院の保険対象部分は3割負担</strong>で済みます。
          </p>
          <p className="text-sm text-slate-300 leading-relaxed mb-4">
            手術そのものの値段は国が決めていて、調べた時点では予定帝王切開でおよそ20万1,400円、
            緊急帝王切開でおよそ22万2,000円でした。3割をかけると、手術部分の自己負担は
            <strong className="text-white">6万円から6万7,000円くらい</strong>。
            ここに入院料や投薬などの保険診療分が積み上がっていきます。
          </p>
          <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
            <p className="text-xs text-slate-300 leading-relaxed">
              診療報酬の点数は定期的に改定されるので、金額は変わります。手術の種類も、
              あらかじめ日程を決める予定帝王切開と、分娩中に判断される緊急帝王切開で違います。
              正確な額は産院か、加入している健康保険に確認してください。
            </p>
          </div>
        </section>

        <section className="mb-10">
          <h2 className="text-lg font-black text-white mb-4 pb-2 border-b-2 border-pink-500/20">
            高額療養費がもう一段ブレーキをかける
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed mb-4">
            3割負担になったうえで、さらに上限がかかります。1か月の保険診療の自己負担が一定額を超えたぶんは、
            高額療養費として戻ってきます。会社員の標準的なところ（年収およそ370万〜770万円の区分）だと、
            <strong className="text-white">2026年8月から月85,800円に医療費に応じた1%分を足した額</strong>
            が上限です。改定前は80,100円＋1%分でした。
          </p>
          <p className="text-sm text-slate-300 leading-relaxed mb-4">
            そして、これは<strong className="text-white">出産育児一時金50万円とは別の話</strong>です。
            対象にしている費用が違うので、両方そのまま使えます。
            保険診療の部分は高額療養費で上限が付き、分娩にかかる費用には一時金が充てられる、という二階建てになります。
          </p>

          <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4 mb-4">
            <p className="text-sm font-black text-amber-200 mb-1">月をまたぐと上限が2回分かかる</p>
            <p className="text-xs text-slate-200 leading-relaxed">
              高額療養費は暦の月ごとに計算されます。月末に手術をして翌月に退院すると、
              同じ一回の出産なのに「今月分の上限」と「来月分の上限」が別々にかかる。
              予定帝王切開で日程に選択肢がある場合は、月初に寄せたほうが有利になることがあります。
              もちろん日程は医学的な判断が最優先で、お金の都合で動かす話ではありません。
              ただ、<strong className="text-white">選べる余地があるなら知っておいて損はない</strong>と思って書いています。
            </p>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed">
            なお、この上限額は2026年8月に引き上げられたばかりで、2027年8月にも所得区分を細かく分ける改正が予定されています。
            自分がどの区分なのか、いくらが上限なのかは、加入している健康保険組合のページで確認するのが確実です。
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-lg font-black text-white mb-4 pb-2 border-b-2 border-pink-500/20">
            保険が効かない費用のほうが読みにくい
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed mb-4">
            ここまでは「思ったより負担が軽くなる」話でしたが、逆の方向もあります。
            以下は保険診療の外にあるので、3割にもならず、高額療養費の計算にも入りません。
            全額が自己負担です。
          </p>
          <div className="space-y-3 mb-4">
            {NOT_COVERED.map((c) => (
              <div key={c.head} className="bg-slate-800 rounded-xl border border-slate-700 p-4">
                <p className="text-sm font-bold text-white mb-1">{c.head}</p>
                <p className="text-xs text-slate-300 leading-relaxed">{c.body}</p>
              </div>
            ))}
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">
            東京の妊婦の負担合計が75万円台になるのは、出産費用そのものより
            <strong className="text-white">この保険の外側が積み上がるから</strong>という面があります。
            制度の話をいくら調べても、ここだけは産院に聞かないと分かりません。
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-lg font-black text-white mb-4 pb-2 border-b-2 border-pink-500/20">
            民間の医療保険はだいたい出る
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed mb-4">
            帝王切開は手術なので、医療保険に入っていれば手術給付金と入院給付金の対象になることが多いです。
            これは公的な制度とは関係なく上乗せで受け取れるぶんなので、ここまでの話に重ねて効きます。
          </p>
          <p className="text-sm text-slate-300 leading-relaxed">
            ただし、<strong className="text-white">妊娠がわかったあとに加入しようとすると、妊娠・出産に関する部分だけ対象外</strong>
            という条件が付くのが一般的でした。つまり今から入って間に合わせる、という手はあまり使えません。
            すでに入っている契約の内容を確認する、というのが現実的な動き方になります。
            請求には診断書が要るので、退院のときにまとめて頼めるよう、必要な枚数を先に数えておくと楽です。
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-lg font-black text-white mb-4 pb-2 border-b-2 border-pink-500/20">
            産む前に片付けておけること
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed mb-4">
            帝王切開になるかどうかは、こちらでは決められません。決められるのは、
            そうなったときに慌てないための準備のほうです。産後に動けるのは、たぶん自分のほうなので、
            先にやっておくつもりでいるのが以下です。
          </p>
          <ol className="space-y-3">
            {BEFORE_BIRTH.map((f, i) => (
              <li key={f.step} className="flex gap-3 bg-slate-800 rounded-xl border border-slate-700 p-4">
                <span className="shrink-0 w-6 h-6 rounded-full bg-pink-500/20 text-pink-200 text-xs font-black flex items-center justify-center">
                  {i + 1}
                </span>
                <div>
                  <p className="text-sm font-bold text-white mb-0.5">{f.step}</p>
                  <p className="text-xs text-slate-300 leading-relaxed">{f.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="mb-10">
          <h2 className="text-lg font-black text-white mb-4 pb-2 border-b-2 border-pink-500/20">
            制度が変わる話との関係
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed mb-3">
            正常分娩を保険適用にする法律は2026年5月に成立し、6月に公布されています。
            ただし施行日は政令で定めることになっていて、2026年12月の時点ではまだ決まっていません。
            期限は公布から2年以内なので、遅くとも2028年6月までには始まります。
          </p>
          <p className="text-sm text-slate-300 leading-relaxed mb-3">
            新しい制度では出産育児一時金が「分娩費」と「出産時一時金」に分かれる予定で、金額もまだ公表されていません。
            「75万円になる」という見出しを見かけますが、確認できたのは産婦人科医会がその水準を求めているところまでで、
            <strong className="text-white">決まった話ではありません</strong>。
          </p>
          <p className="text-sm text-slate-300 leading-relaxed">
            いま産む予定がある人にとっては、制度の変更を待つ余地はありません。
            今ある仕組みを取りこぼさないほうが実入りが大きいので、この記事もそこに寄せて書いています。
            内容が決まったら更新します。
          </p>
        </section>

        <ContentBridgeCta
          href="/birth"
          source="birth_cost_article"
          destination="birth"
          eyebrow="自分の数字で見る"
          title="出産費用シミュレーターで差引を見る"
          body="分娩の種類と産院の費用を入れると、一時金や給付を差し引いたあとに手元からいくら出ていくかが出ます。自分で調べた額を入れて、立て替えがいつ発生するかを確認するのに使っています。"
          cta="出産費用を試算する"
        />

        <section className="mb-10">
          <h2 className="text-lg font-black text-white mb-4 pb-2 border-b-2 border-pink-500/20">
            よくある質問
          </h2>
          <div className="bg-slate-800 rounded-2xl border border-slate-700 px-5 divide-y divide-slate-700">
            {FAQ_ITEMS.map((f) => (
              <details key={f.q} className="py-4 group">
                <summary className="text-sm font-bold text-white cursor-pointer list-none flex items-start justify-between gap-3">
                  <span>{f.q}</span>
                  <span className="text-slate-400 shrink-0 group-open:rotate-180 transition-transform">▼</span>
                </summary>
                <p className="text-sm text-slate-300 leading-relaxed mt-2">{f.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mb-10">
          <h2 className="text-sm font-bold text-slate-200 mb-3">関連</h2>
          <div className="space-y-2">
            {[
              { href: "/articles/kourei-shussan-hiyou", label: "高齢出産で増えるお金", desc: "分娩費用は変わらない。増えるのは検査のほう" },
              { href: "/articles/tokyo-mutsubunben-joseikin", label: "東京都の無痛分娩助成（最大10万円）", desc: "産院を決める前に確認したい条件" },
              { href: "/articles/shussan-junbi-otto", label: "夫がやる出産準備ジャーニー", desc: "妊娠判明から1歳まで、お金で先回りすること" },
              { href: "/birth/checklist", label: "出産準備チェックリスト", desc: "予定日を入れると今週の分だけ出る" },
            ].map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="flex items-center gap-3 bg-slate-800 rounded-xl border border-slate-700 px-4 py-3 hover:border-slate-500 transition-colors"
              >
                <span className="text-sm font-bold text-slate-200 flex-1">{l.label}</span>
                <span className="text-xs text-slate-400 hidden sm:inline">{l.desc}</span>
                <span className="text-slate-500 text-sm">→</span>
              </Link>
            ))}
          </div>
        </section>

        <p className="text-sm text-slate-400 leading-relaxed pb-4">
          内容は2026年12月20日時点で調べたものです。出産費用の都道府県別の金額は
          <a href={MHLW_URL} target="_blank" rel="noopener noreferrer" className="text-pink-300 hover:underline">
            厚生労働省が社会保障審議会医療保険部会に提出した資料
          </a>
          の令和6年度集計によります。診療報酬の点数、高額療養費の上限額、出産育児一時金の金額はいずれも改定されることがあり、
          自己負担額は加入している健康保険や産院によって変わります。実際の手続きの前に、必ず加入先の健康保険と産院で最新の内容を確認してください。
          ここに書いたのは医学的な助言ではなく、出産を控えた一人が調べた範囲の整理です。
        </p>
      </div>
    </main>
  );
}
