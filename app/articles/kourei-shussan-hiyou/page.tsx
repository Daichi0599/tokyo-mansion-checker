import { ogImages } from "@/lib/ogImage";
import type { Metadata } from "next";
import Link from "next/link";
import ContentBridgeCta from "@/components/ContentBridgeCta";

export const metadata: Metadata = {
  title: "高齢出産で費用は高くなる？35歳からの出産で実際に増えるお金を調べたメモ｜30Lab",
  description:
    "分娩そのものの費用は年齢では変わらない。増えるのは出生前診断（NIPT）の自費分と、帝王切開や管理入院になった場合の医療費。ただし後者は保険が効く。東京の出産費用の実額と、お金より先に来る「検査の期限」まで整理。",
  keywords: [
    "高齢出産 費用",
    "高齢出産 35歳 費用",
    "NIPT 費用 相場",
    "出生前診断 費用",
    "高齢出産 東京 費用",
  ],
  openGraph: {
    images: ogImages("articles"),
    title: "高齢出産で費用は高くなる？35歳からの出産で実際に増えるお金",
    description:
      "分娩費用は年齢で変わらない。増えるのは検査のほう。NIPTの相場と、お金より先に来る期限を整理。",
    locale: "ja_JP",
    type: "article",
  },
  twitter: {
    card: "summary_large_image",
    title: "高齢出産で費用は高くなる？実際に増えるお金",
    description: "分娩費用は年齢で変わらない。増えるのは出生前診断の自費分でした。",
  },
};

const FAQ_ITEMS = [
  {
    q: "都内で高齢出産にかかる費用はいくらですか？",
    a: "分娩そのものの費用は年齢によって変わりません。厚生労働省の令和6年度の集計では東京都の出産費用は64万8,309円で全国最高、個室代などを含めた妊婦の負担合計は75万4,243円でした。35歳以上だからという理由でこの金額が上がることはありません。年齢で増えるのは、受けるかどうかを選べる出生前診断の費用と、帝王切開や管理入院になった場合の医療費です。後者は保険診療なので3割負担と高額療養費の対象になります。",
  },
  {
    q: "高齢出産は何歳からですか？",
    a: "日本産科婦人科学会の定義では、35歳以上で初めて出産する場合を高年初産婦と呼びます。2人目以降については明確な線引きはありません。ただし健診で説明される内容や、すすめられる検査の話は35歳が一つの目安になっていることが多いようです。",
  },
  {
    q: "NIPT（出生前診断）はいくらかかりますか？",
    a: "全額自己負担で、調べた範囲では基本の3疾患のみのプランで8万〜15万円、大学病院などの認可施設の基本プランで10万円前後、全染色体や微小欠失症候群まで含む広いプランだと20万〜25万円程度が目安でした。施設ごとに設定が違うので、受ける予定の施設で総額を直接確認するのが確実です。",
  },
  {
    q: "検査で陽性が出たら追加で費用がかかりますか？",
    a: "かかります。NIPTは確定診断ではないので、陽性だった場合は羊水検査などの確定検査を受けることになり、これが単体で10万〜20万円ほど。合計で40万円を超えることもあります。施設によっては陽性時の確定検査費用を負担する仕組みを持っているところがあるので、受ける前に確認しておくところだと思います。",
  },
  {
    q: "出生前診断に保険は使えますか？",
    a: "使えません。妊婦健診の費用の一部は自治体の補助券でまかなわれますが、NIPTなどの出生前診断は補助券の対象外で、全額自費になります。費用の面では、分娩費用とはまったく別の財布として見ておく必要があります。",
  },
  {
    q: "高齢出産だと帝王切開になりやすいですか？",
    a: "年齢が上がると帝王切開になる割合も上がる傾向があるとされています。ただし費用の面で言えば、帝王切開は保険診療なので手術と入院の保険対象部分は3割負担になり、高額療養費の上限もかかります。正常分娩は保険がまったく効かないので、最終的な持ち出しで見ると帝王切開のほうが安くなることもあります。構えるほどの話ではなさそう、というのが調べたあとの感想でした。",
  },
];

const articleJsonLd = {
  "@context": "https://schema.org",
  "@type": "Article",
  headline: "高齢出産で費用は高くなる？35歳からの出産で実際に増えるお金を調べたメモ",
  description:
    "分娩費用は年齢で変わらない。増えるのは出生前診断の自費分と、帝王切開になった場合の医療費。NIPTの相場と検査の期限を整理。",
  author: { "@type": "Person", name: "たろう｜都内マンション研究中", url: "https://x.com/30lab_jp" },
  publisher: { "@type": "Organization", name: "30Lab", url: "https://30lab.vercel.app" },
  datePublished: "2026-12-20",
  dateModified: "2026-12-20",
  mainEntityOfPage: "https://30lab.vercel.app/articles/kourei-shussan-hiyou",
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

const NIPT_PRICES = [
  { plan: "基本の3疾患のみ", price: "8万〜15万円", note: "21・18・13トリソミーを対象にした、いちばん狭いプラン" },
  { plan: "認可施設の基本プラン", price: "10万円前後", note: "大学病院など。遺伝カウンセリングが前後に付く形が多い" },
  { plan: "全染色体・微小欠失まで含む", price: "20万〜25万円程度", note: "対象を広げるほど上がる。施設によってはさらに高い設定もある" },
  { plan: "陽性時の確定検査（羊水検査など）", price: "＋10万〜20万円", note: "NIPTは確定診断ではないため、陽性なら別途必要になる" },
];

export default function KoureiShussanHiyouPage() {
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
          <span className="text-slate-200">高齢出産の費用</span>
        </nav>

        <div className="flex items-center gap-2 mb-3">
          <span className="text-xs bg-pink-500/10 text-pink-200 font-semibold px-2 py-0.5 rounded-full border border-pink-500/20">
            出産・お金
          </span>
          <span className="text-xs text-slate-400">2026年12月公開</span>
        </div>

        <h1 className="text-2xl font-black text-white leading-tight mb-4">
          <span className="text-pink-400">高齢出産</span>で費用は高くなるのか
          <br />
          35歳からの出産で実際に増えるお金
        </h1>

        <p className="text-sm text-slate-300 leading-relaxed mb-4">
          出産費用を調べていると「高齢出産」という言葉が何度も出てきます。
          リスクの説明はたくさん見つかるのですが、
          <strong className="text-white">結局いくら余計にかかるのかを書いているものが見当たらなくて</strong>、
          そこが知りたかったので自分で調べました。
        </p>

        <p className="text-sm text-slate-300 leading-relaxed mb-8">
          結論から言うと、分娩そのものの値段は年齢では変わりません。産院が決めた金額がそのまま請求されるだけで、
          年齢で割増されるような仕組みはなかった。増えるとすれば別のところで、しかも
          <strong className="text-white">そのうち金額が大きいほうは、受けるかどうかを自分たちで選べる費用</strong>でした。
        </p>

        <aside className="mb-10 rounded-2xl border border-pink-500/30 bg-pink-500/10 p-5">
          <p className="text-sm font-black text-pink-200 mb-2">先に結論</p>
          <ul className="text-sm text-slate-200 leading-relaxed space-y-1.5 list-disc pl-5">
            <li><strong className="text-white">分娩費用は年齢で変わらない</strong>。東京は全国最高で、負担合計は75万円台</li>
            <li>増えるのは<strong className="text-white">出生前診断の自費分</strong>。NIPTで8万〜25万円、陽性なら＋10万〜20万円</li>
            <li>帝王切開や管理入院になった場合の医療費は増えるが、<strong className="text-white">そちらは保険が効く</strong></li>
            <li>お金より先に<strong className="text-white">検査の期限</strong>が来る。妊娠10週前後から決める話になる</li>
          </ul>
        </aside>

        <section className="mb-10">
          <h2 className="text-lg font-black text-white mb-4 pb-2 border-b-2 border-pink-500/20">
            そもそも何歳からが高齢出産なのか
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed mb-4">
            日本産科婦人科学会の定義では、<strong className="text-white">35歳以上で初めて出産する場合を高年初産婦</strong>と呼びます。
            2人目以降については明確な線引きはありません。調べていて意外だったのは、
            この言葉が費用の区分ではなく、あくまで医学的な分類だという点でした。
            35歳を超えたから分娩費が上がる、という制度上の仕組みはどこにもない。
          </p>
          <p className="text-sm text-slate-300 leading-relaxed">
            ただ実際には、この線を境にすすめられる検査の話が出てくるので、
            <strong className="text-white">結果としてお金の話になります</strong>。
            そこが混ざって「高齢出産は高い」と語られているように見えました。
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-lg font-black text-white mb-4 pb-2 border-b-2 border-pink-500/20">
            土台になる分娩費用（年齢とは関係なく高い）
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed mb-4">
            厚生労働省が公表している令和6年度の集計では、出産費用の全国平均が52.0万円。
            そのなかで<strong className="text-white">東京都は64万8,309円で全国最高</strong>でした。
            個室代などを含めた妊婦の負担合計で見ると東京都は75万4,243円で、
            出産育児一時金の50万円では足りません。
          </p>
          <p className="text-sm text-slate-300 leading-relaxed mb-4">
            これは年齢に関係なく、東京で産むなら誰にでもかかる土台の部分です。
            「高齢出産だから」ではなく「東京だから」高い。ここを分けて見ないと、
            何にいくら備えるべきかが見えなくなります。
          </p>
          <div className="bg-slate-800 rounded-xl border border-slate-700 p-4">
            <p className="text-xs text-slate-300 leading-relaxed">
              沿線や最寄り駅で金額が決まるわけではなく、効いているのは産院ごとの設定でした。
              同じ区内でも公的病院と私的な産院で十数万円変わるので、
              エリアから絞るより候補の産院に直接聞いたほうが早いです。
            </p>
          </div>
        </section>

        <section className="mb-10">
          <h2 className="text-lg font-black text-white mb-4 pb-2 border-b-2 border-pink-500/20">
            実際に増えるのは出生前診断の費用
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed mb-4">
            いちばん金額が動くのがここでした。NIPT（新型出生前診断）をはじめとする出生前診断は
            <strong className="text-white">全額自己負担</strong>で、妊婦健診の補助券も使えません。
            分娩費用とはまったく別の財布として見ておく必要があります。
          </p>

          <div className="overflow-x-auto rounded-xl border border-slate-700 mb-3">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-800">
                  <th className="text-left px-3 py-3 font-bold text-slate-200 border-b border-slate-700">プラン</th>
                  <th className="text-right px-3 py-3 font-bold text-pink-300 border-b border-slate-700">費用の目安</th>
                </tr>
              </thead>
              <tbody>
                {NIPT_PRICES.map((row, i) => (
                  <tr key={row.plan} className={i % 2 === 0 ? "bg-slate-800" : "bg-slate-700/30"}>
                    <td className="px-3 py-3 text-xs">
                      <span className="font-bold text-white block mb-0.5">{row.plan}</span>
                      <span className="text-slate-400">{row.note}</span>
                    </td>
                    <td className="px-3 py-3 text-right text-pink-300 font-semibold text-xs whitespace-nowrap align-top">
                      {row.price}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-400 mb-4">
            料金は施設ごとに設定されていて、出典の多くは検査を提供しているクリニック自身の情報です。公的な料金基準はないため、受ける予定の施設で総額を確認してください。
          </p>

          <p className="text-sm text-slate-300 leading-relaxed mb-4">
            調べていて引っかかったのは、<strong className="text-white">安いプランほど対象が狭い</strong>という点でした。
            金額だけ並べて比べると、見ている範囲が違うものを比べることになる。
            それと、カウンセリングが付くかどうかも施設によって差があります。
            結果が出たあとに相談できる相手がいるかどうかは、費用と同じくらい効いてくる部分だと思います。
          </p>
          <p className="text-sm text-slate-300 leading-relaxed">
            もう一つ見落としやすいのが、<strong className="text-white">陽性だったときの追加費用</strong>です。
            NIPTは確定診断ではないので、陽性なら羊水検査などで確かめることになり、そこで10万〜20万円が乗ります。
            合計40万円を超えることもある。施設によっては陽性時の確定検査費用を負担する仕組みを持っているので、
            受ける前に確認しておくところだと思っています。
          </p>
        </section>

        <section className="mb-10">
          <h2 className="text-lg font-black text-white mb-4 pb-2 border-b-2 border-pink-500/20">
            お金より先に期限が来る
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed mb-4">
            これが調べていていちばん焦った部分でした。出生前診断には受けられる時期があって、
            NIPTは<strong className="text-white">妊娠10週前後から</strong>、羊水検査はもう少しあとになります。
            つまり「受けるかどうか」を夫婦で話す時間は、妊娠がわかってから
            そう長くは残っていないということになる。
          </p>
          <p className="text-sm text-slate-300 leading-relaxed mb-4">
            しかも、受けるかどうかの判断は費用の話では決まりません。
            結果が出たときに自分たちがどうするのかという話であって、
            そこを詰めないまま「とりあえず安いところで」と選べるものではなさそうでした。
          </p>
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-4">
            <p className="text-sm font-black text-amber-200 mb-1">夫側が先にやれること</p>
            <p className="text-xs text-slate-200 leading-relaxed">
              健診で説明を受けているのは産む側なので、話は「知っている前提」で進みがちです。
              費用がいくらで、いつまでに決める必要があって、陽性だったら追加でいくらかかるのか。
              <strong className="text-white">この3つを調べて並べておくだけでも、話をする土台にはなります</strong>。
              体調に左右されないぶん、調べる役はこちらで引き取れる部分だと思っています。
            </p>
          </div>
        </section>

        <section className="mb-10">
          <h2 className="text-lg font-black text-white mb-4 pb-2 border-b-2 border-pink-500/20">
            帝王切開や管理入院は、お金の面では構えなくていい
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed mb-4">
            年齢が上がると帝王切開になる割合も上がる傾向があるとされています。
            リスクの話として読むと不安になるのですが、
            <strong className="text-white">費用の面だけで言えば、むしろ軽くなる方向に働きます</strong>。
          </p>
          <p className="text-sm text-slate-300 leading-relaxed mb-4">
            正常分娩は病気ではない扱いなので健康保険が1円も効かず、全額が自己負担です。
            一方で帝王切開は保険診療になるため、手術と入院の保険対象部分は3割負担で済み、
            さらに高額療養費の上限もかかります。民間の医療保険に入っていれば手術給付金も出る。
            出産育児一時金も変わらず受け取れます。管理入院で長引いた場合も同じで、
            保険が効く治療であれば高額療養費の対象です。
          </p>
          <p className="text-sm text-slate-300 leading-relaxed">
            このあたりは別の記事に詳しく書いたので、金額の内訳を見たい場合はそちらへどうぞ。
          </p>
          <div className="mt-4">
            <Link
              href="/articles/teiosekkai-hiyou"
              className="flex items-center gap-3 bg-slate-800 rounded-xl border border-pink-500/30 px-4 py-3 hover:border-pink-400/60 transition-colors"
            >
              <span className="text-sm font-bold text-slate-200 flex-1">
                帝王切開になったら費用はいくらか
              </span>
              <span className="text-slate-500 text-sm">→</span>
            </Link>
          </div>
        </section>

        <ContentBridgeCta
          href="/birth"
          source="birth_cost_article"
          destination="birth"
          eyebrow="自分の数字で見る"
          title="出産費用シミュレーターで差引を見る"
          body="産院の費用と分娩の種類を入れると、一時金や給付を差し引いたあとに手元からいくら出ていくかが出ます。出生前診断の自費分は別途かかるので、そこは足して見ておくつもりでいます。"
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
              { href: "/articles/teiosekkai-hiyou", label: "帝王切開になったら費用はいくらか", desc: "保険が効く部分と効かない部分" },
              { href: "/articles/tokyo-mutsubunben-joseikin", label: "東京都の無痛分娩助成（最大10万円）", desc: "産院を決める前に確認したい条件" },
              { href: "/articles/shussan-junbi-otto", label: "夫がやる出産準備ジャーニー", desc: "妊娠判明から1歳まで、お金で先回りすること" },
              { href: "/articles/ie-kau-mae-ni-kodomo", label: "家を買う前に、子どもが生まれることになった", desc: "お金の順番を並べ直したメモ" },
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
          内容は2026年12月20日時点で調べたものです。出産費用の都道府県別の金額は厚生労働省が社会保障審議会医療保険部会に提出した令和6年度の集計、
          出生前診断の費用は検査を提供している医療機関が公表している料金によります。料金は施設ごとに異なり、変更されることがあります。
          検査を受けるかどうかの判断は費用だけで決まるものではないので、産院や遺伝カウンセリングの場で相談してください。
          ここに書いたのは医学的な助言ではなく、出産を控えた一人が調べた範囲の整理です。
        </p>
      </div>
    </main>
  );
}
