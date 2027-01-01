import { ogImages } from "@/lib/ogImage";
import type { Metadata } from "next";
import Link from "next/link";
import { NoteScene, NoteStreet } from "@/components/figures/NoteScenes";

export const metadata: Metadata = {
  title: "30代の決断ノート｜エリア選び・出産・子育て・住まいのお金｜30Lab",
  description:
    "都内で家を買うか、子どもをどう育てるか、車を持つか。30代が直面する大きな決断を、実際の数字と自分の目線で整理したノート。エリア・資産価値、出産・子育て、住まいの選び方まで。",
  openGraph: {
    images: ogImages("articles"),
    title: "30代の決断ノート｜30Lab",
    description: "エリア選び・出産・子育て・住まいのお金。30代の大きな決断を数字で整理する。",
  },
};

type Article = {
  href: string;
  title: string;
  description: string;
  /** 一覧で大きく見せる、その記事の要になる数字や言葉。本文にあるものだけを使う */
  key: string;
};

/**
 * アラサーが直面する決断の順に並べる。
 * 住宅ローンや諸費用といった一般論は、調べ物として必要なときに開くものなので最後に置く。
 * （検索ボリュームを追って金融系の比重が上がっていたのを、サイトの軸に戻している）
 */
const GROUPS: { id: string; short: string; heading: string; lead: string; tool?: { href: string; label: string }; articles: Article[] }[] = [
  {
    id: "area",
    short: "街",
    heading: "どこに住むかを決める",
    tool: { href: "/mansion", label: "予算で届く区を見る" },
    lead: "23区のどこなら手が届くのか。値下がりしにくいのはどんな街か。予算と現実の折り合いをつけるための材料。",
    articles: [
      {
        href: "/articles/jonan-mansion-takakute-kaenai",
        title: "城南エリアのマンションが高くて買えない人へ｜現実的な代替と狙い方",
        description:
          "品川・目黒・大田・世田谷の城南エリアが高すぎる…そんな人向けに、同じ城南で狙える割安区・隣接エリア・妥協ポイントを坪単価データで解説。",
        key: "城南4区",
      },
      {
        href: "/articles/jonan-daitai-area",
        title: "城南エリアの代わりになる街は？代替候補5エリアを比較",
        description:
          "大田区・武蔵小杉・川崎・日吉綱島・品川区西部を城南っぽさ・価格・都心アクセス・資産性で比較。予算内で城南的な暮らしを実現する現実解。",
        key: "代わりの5エリア",
      },
      {
        href: "/articles/tokyo-23ku-shisan-kachi-ranking",
        title: "東京23区 マンション資産価値ランキング2026｜値下がりしにくい区を一覧解説",
        description:
          "23区を坪単価・資産性グレード（S〜D）・価格トレンドで一覧ランキング。値下がりしにくい区の4条件と予算別のエリアの狙い方を解説。",
        key: "23区を一覧",
      },
      {
        href: "/articles/mansion-baibai-shisan-kachi",
        title: "資産価値が落ちにくいマンションの条件とは？立地・築年数で解説",
        description:
          "売却時に値下がりしにくいマンションの共通点を、立地・築年数・管理状態の観点から解説。将来の資産性を意識した物件選びの基準。",
        key: "立地と築年数",
      },
      {
        href: "/articles/mansion-developer-brand",
        title: "マンションデベロッパー大手のブランド比較｜三井・野村・東急・モリモト",
        description:
          "主要デベロッパー（売主）のブランド特徴を比較。大手〜デザイナーズ系の強みと資産価値の見方を解説。気になる物件メモも随時更新。",
        key: "大手の違い",
      },
      {
        href: "/articles/mansion-kaidoki-2025",
        title: "マンションの買い時はいつ？2026年の相場と判断基準を解説",
        description:
          "価格は高止まり・金利は上昇トレンド。2026年の市況を整理し「今買うべき人・待つべき人」の判断基準を解説します。",
        key: "2026年の相場",
      },
    ],
  },
  {
    id: "budget",
    short: "家計",
    heading: "世帯のお金をどう回すか",
    tool: { href: "/plan", label: "わが家の家計で計算する" },
    lead: "結婚してから家を買うまでの間に決めることが集中する。分担の仕方、貯め方、借り方。ここが固まっていないと物件も決められない。",
    articles: [
      {
        href: "/articles/home-car-budget",
        title: "住宅ローンと車、両方払える？ 手取り45万円の家計で比較",
        description: "車なし・車あり・育休で収入が減った月を比較。自分の金額に置き換えて毎月の残りを試算できます。",
        key: "手取り45万円",
      },
      {
        href: "/articles/kekkon-chochiku-30dai",
        title: "結婚費用と貯金、30代夫婦のリアルな平均額｜挙式・新生活・将来の住宅資金の目安",
        description:
          "結婚にかかる費用の平均相場と30代の貯蓄額の実態。挙式・新生活準備・新婚旅行の内訳から、結婚後にマンション購入資金をどう貯めるかまで。",
        key: "挙式と新生活",
      },
      {
        href: "/articles/tomobataraki-kakei-buntan",
        title: "共働き夫婦の家計分担、みんなどうしてる？割合制・費目別・共同口座を比較",
        description:
          "折半・収入比例・費目別・共同口座それぞれのメリットとデメリット。揉めないためのルールの決め方を比較しました。",
        key: "折半か割合か",
      },
      {
        href: "/articles/shin-nisa-30dai-hajimekata",
        title: "新NISA、30代はいくらから始めるべき？住宅資金と両立させる考え方",
        description:
          "つみたて投資枠・成長投資枠の仕組みと、毎月いくらが目安か。住宅購入資金やライフイベントと両立させる積立額の考え方。",
        key: "毎月いくら",
      },
      {
        href: "/articles/tomobataraki-jutaku-loan",
        title: "共働き夫婦の住宅ローン｜世帯年収別の購入可能額と注意すべきリスク",
        description:
          "夫婦2人の年収を合算するとどこまで借りられる？収入合算・ペアローンの違いと、育休・転職を踏まえた現実的な試算。",
        key: "ふたりで借りる",
      },
    ],
  },
  {
    id: "child",
    short: "子ども",
    heading: "子どもとお金",
    tool: { href: "/birth", label: "出産でいくら出て、いつ戻るか計算する" },
    lead: "出産でいくら出ていき、いくら戻るのか。育てるのに何がかかるのか。住居費と並行して考える必要があるもの。",
    articles: [
      {
        href: "/articles/ikukyu-jutaku-loan",
        title: "育休中の住宅ローン、給付金が入るまで払える？ 夫は何か月休めるか計算",
        description:
          "給付金の最初の入金は、夫で3か月目、妻で5か月目あたりが目安。それまでを貯金で越えられるかを、月ごとの残高で確かめられます。",
        key: "夫3か月目 妻5か月目",
      },
      {
        href: "/articles/shussan-junbi-otto",
        title: "夫がやる出産準備ジャーニー｜妊娠判明から1歳まで、お金で先回りすること",
        description:
          "出産の情報はほぼ妊娠している側に向けて書かれている。体調に左右されない夫が引き取れる、お金と手続きの準備を時系列で整理しました。",
        key: "妊娠から1歳まで",
      },
      {
        href: "/articles/ie-kau-mae-ni-kodomo",
        title: "家を買う前に、子どもが生まれることになった｜お金の順番を並べ直したメモ",
        description:
          "転職でローンが通りにくく、同じ時期に妊娠がわかった。家が先か子どもが先か、出産費用・育休中の収入減・住宅ローンを並べて、調べた順番と判断が変わった場所を残した備忘メモ。",
        key: "家が先か子が先か",
      },
      {
        href: "/articles/teiosekkai-hiyou",
        title: "帝王切開になったら費用はいくらか｜東京で産む場合の自己負担を調べたメモ",
        description:
          "保険が効くので手術部分は3割負担、さらに高額療養費の対象で一時金50万円とも併用できる。一方で差額ベッド代は保険の外。月をまたぐと上限が2回分かかる仕組みまで整理。",
        key: "手術は3割負担",
      },
      {
        href: "/articles/kourei-shussan-hiyou",
        title: "高齢出産で費用は高くなる？35歳からの出産で実際に増えるお金",
        description:
          "分娩そのものの値段は年齢では変わらない。増えるのは出生前診断の自費分で、NIPTが8万〜25万円、陽性なら確定検査が10万〜20万円。お金より先に検査の期限が来る話も。",
        key: "検査に8〜25万円",
      },
      {
        href: "/articles/tokyo-mutsubunben-joseikin",
        title: "東京都の無痛分娩助成（最大10万円）｜産院を決める前に確認したい条件と段取り",
        description:
          "対象医療機関、都内での妊娠届と住民登録、電子申請のみ・出産翌日から1年以内、後日振込。使うために落としやすい条件を、夫の備忘メモとして整理。一時金75万円は要望の段階である点も。",
        key: "最大10万円",
      },
      {
        href: "/articles/kosodate-hiyou-sougaku",
        title: "子育て費用は総額いくら？0歳〜大学卒業までの目安【公立vs私立の早見表】",
        description:
          "子ども1人の総額は教育費＋養育費で2,000万〜4,000万円超。公立・私立別の早見表、家計負担の山が来る時期、住宅ローンとの両立の順番まで解説。",
        key: "2,000〜4,000万円",
      },
    ],
  },
  {
    id: "car",
    short: "車",
    heading: "車を持つかどうか",
    tool: { href: "/car", label: "車を持つ・持たないを10年で比べる" },
    lead: "都内で車を持つと何にいくらかかるのか。EVの補助金は大きいが、駐車場代はもっと大きい。持たない選択も含めて数字で見る。",
    articles: [
      {
        href: "/articles/tokyo-ev-hojokin",
        title: "都内でEVを買うと実際いくらか｜補助金を引いた後の金額を車種別に並べた",
        description:
          "国のCEV補助金と東京都のZEV補助金で最大260万円。ただし車種によって額は3倍近く違う。サクラ・リーフ・テスラ・BYDの補助後価格と、保有義務や受付終了のリスクまで。",
        key: "補助は最大260万円",
      },
      {
        href: "/articles/tokyo-chushajo-sagashikata",
        title: "都内の駐車場代が高すぎる｜23区の相場と、少しでも安く探す方法",
        description:
          "都心で月4〜7万円、10年なら最大840万円。エリア別の相場と、ポータル・地場の不動産屋・マンションの空き区画という探し方の違い、そして持つべきかどうか。",
        key: "都心は月4〜7万円",
      },
    ],
  },
  {
    id: "choice",
    short: "買う・借りる",
    heading: "買うか、借りるか",
    tool: { href: "/loan", label: "毎月の返済額を出す" },
    lead: "そもそも買うべきなのか。買うなら新築か中古か、どんな間取りか。決める前に一度整理しておきたいこと。",
    articles: [
      {
        href: "/articles/chintai-vs-kounyu",
        title: "賃貸 vs 購入、結局どっちが得？30代向けに徹底比較",
        description:
          "30年間の総費用シミュレーション・メリットデメリット・ライフステージ別の判断基準を解説。都内在住30代が賃貸か購入かを判断するための比較記事。",
        key: "30年で比べる",
      },
      {
        href: "/articles/mansion-floor-plan",
        title: "マンションの間取り選び方｜1LDK・2LDK・3LDKの違いと資産価値",
        description:
          "ライフステージ別の間取り選び。1LDK・2LDK・3LDKの価格差と使い勝手を比較し、資産価値が高い間取りの条件を解説。",
        key: "1LDK〜3LDK",
      },
      {
        href: "/articles/mansion-dokushin-kounyu",
        title: "独身でマンションを買うのはアリ？メリット・デメリットを解説",
        description:
          "独身のマンション購入は資産形成になるのか。結婚・転勤など将来の変化を踏まえたリスクと、売却・賃貸しやすい物件の条件を解説。",
        key: "ひとりで買う",
      },
    ],
  },
  {
    id: "visit",
    short: "内見・契約",
    heading: "買うと決めたあとに",
    tool: { href: "/check", label: "見ている物件を区の平均と比べる" },
    lead: "内見で何を見るか、契約まで何が起きるか、どんな物件を避けるか。動き出してから使うもの。",
    articles: [
      {
        href: "/articles/mansion-kounyu-checklist",
        title: "マンション購入チェックリスト｜契約前に必ず確認すべき15項目【保存版】",
        description:
          "内覧から契約まで使えるチェックリスト15項目。立地・建物・価格・管理組合・住宅ローン・重要事項説明まで、見落としがちなポイントを網羅。",
        key: "15項目",
      },
      {
        href: "/articles/mansion-kattewa-ikenai-joken",
        title: "買ってはいけないマンションの特徴10選【立地・建物・管理で後悔しない】",
        description:
          "資産価値が落ちやすい・住んでから後悔しやすいマンションの特徴を10個に整理。内覧時に見抜くためのチェックポイントも解説。",
        key: "避けたい10の特徴",
      },
      {
        href: "/articles/mansion-kounyu-nagare",
        title: "マンション購入の流れと手順【初めてでも迷わない完全ガイド】",
        description:
          "情報収集から内覧・申込・住宅ローン審査・契約・引き渡しまで、マンション購入の全ステップと各段階の注意点を時系列で解説。",
        key: "内覧から引き渡し",
      },
    ],
  },
  {
    id: "papers",
    short: "資料",
    heading: "お金まわりの調べもの",
    lead: "住宅ローンや諸費用の一般論。必要になったときに開く用の資料としてまとめてあります。",
    articles: [
      {
        href: "/articles/nenshu-mansion-price",
        title: "年収別マンション購入可能額の目安【早見表・返済比率・年収倍率・頭金】",
        description:
          "年収500万〜1000万の購入可能額を早見表で提示。あわせて返済比率の安全ライン、年収倍率の考え方、頭金の適正額まで一本で解説します。",
        key: "年収500〜1,000万円",
      },
      {
        href: "/articles/mansion-shohiyo",
        title: "マンションの諸費用・維持費の完全ガイド｜購入時＋購入後にかかるお金の全額",
        description:
          "購入時の諸費用（物件価格の5〜10%）と、購入後の維持費（管理費・修繕積立金・固定資産税）を一本に集約。10年間の総額シミュレーションつき。",
        key: "価格の5〜10%",
      },
      {
        href: "/articles/jutaku-loan-shinsa-ochita",
        title: "住宅ローン審査の完全ガイド｜年収基準・落ちる原因・収入合算・保証料",
        description:
          "審査に落ちる原因TOP5と対策、年収別の借入可能額の基準、共働きの収入合算とペアローンの違い、保証料の仕組みまでまとめて解説。",
        key: "落ちる原因5つ",
      },
      {
        href: "/articles/jutaku-loan-hendokinri-koteikinri",
        title: "住宅ローン金利の完全ガイド｜変動vs固定・金融機関比較・団信・繰上返済",
        description:
          "変動と固定の比較・金利上昇シミュレーション、金融機関タイプ別の金利と手数料、団信の選び方、繰り上げ返済とボーナス払いの考え方まで。",
        key: "変動か固定か",
      },
      {
        href: "/articles/mansion-kasai-hoken",
        title: "マンション火災保険の相場はいくら？広さ・プラン別の早見表付き",
        description:
          "広さ×プラン別の相場早見表で自分の保険料の目安がすぐわかる。保険料を決める5要素、地震保険セットの目安、節約方法まで解説。",
        key: "広さ別の早見表",
      },
    ],
  },
];

const CURRENT_DECISIONS = [
  { href: "/articles/shussan-junbi-otto", title: "出産前、夫が先に調べること" },
  { href: "/articles/kosodate-hiyou-sougaku", title: "子どもの人数と進路で、いつお金が要るか" },
  { href: "/articles/tomobataraki-jutaku-loan", title: "転職・育休が重なるときの住宅ローン" },
  { href: "/articles/jonan-mansion-takakute-kaenai", title: "城南に住みたいけれど予算が届かない" },
  { href: "/articles/tokyo-23ku-shisan-kachi-ranking", title: "予算内で、どの区から探すか" },
  { href: "/articles/tokyo-ev-hojokin", title: "都内でEVを持つ前に、駐車場まで見る" },
];

export default function ArticlesIndexPage() {
  return (
    <main className="min-h-screen bg-slate-900 text-white">
      <div className="bg-slate-800 border-b border-slate-700">
        <div className="page-w px-4 py-3 flex items-center gap-2 text-xs text-slate-400">
          <Link href="/" className="hover:text-slate-200 transition-colors">ホーム</Link>
          <span>/</span>
          <span>決断ノート</span>
        </div>
      </div>

      <div className="bg-[var(--pale)]">
        <div className="page-w px-4 pt-6 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:items-end lg:gap-12 lg:pt-8">
          <div className="lg:self-center lg:pb-8">
            <h1 className="hero-title text-[1.875rem] font-extrabold leading-[1.3] text-white sm:text-4xl lg:text-5xl lg:leading-[1.3]">30代の決断ノート</h1>
            <p className="mt-2 text-sm leading-relaxed text-slate-300 lg:text-base lg:leading-loose">
              都内で家を買うか、子どもをどう育てるか、車を持つか。そのつど調べたことを、自分の数字で整理しています。
            </p>
          </div>
          <div className="mt-3 lg:mt-0"><NoteStreet /></div>
        </div>
      </div>
      <nav aria-label="テーマ" className="on-main bg-[var(--main)]">
        <ul className="page-w flex flex-wrap px-2 lg:px-0">
          {GROUPS.map((group) => (
            <li key={group.id}>
              <a href={`#${group.id}`} className="flex min-h-11 items-center px-2.5 text-sm font-bold text-white underline-offset-4 hover:underline lg:min-h-14 lg:px-5 lg:text-base"><span>{group.short}</span></a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="page-w px-4 py-10">
        <section className="mb-14">
          <h2 className="mb-2 text-xl font-extrabold text-white">いま迷っていることから読む</h2>
          <ul className="lg:grid lg:grid-cols-2 lg:gap-x-12">
            {CURRENT_DECISIONS.map((article) => (
              <li key={article.href}>
                <Link href={article.href} className="flex min-h-12 items-center border-t border-[var(--rule)] py-2.5 text-base font-bold leading-snug text-slate-100 hover:bg-[var(--pale)]">{article.title}</Link>
              </li>
            ))}
          </ul>
        </section>

        <div className="space-y-16">
          {GROUPS.map((group) => (
            <section key={group.id} id={group.id} className="scroll-mt-16 lg:grid lg:grid-cols-[22rem_minmax(0,1fr)] lg:gap-12">
              <div className="lg:sticky lg:top-20 lg:self-start">
                <NoteScene id={group.id} />
                <h2 className="mt-4 text-2xl font-extrabold text-white">{group.heading}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-400">{group.lead}</p>
                {group.tool && (
                  <Link href={group.tool.href} className="on-main mt-4 flex min-h-12 items-center justify-center bg-[var(--main)] px-4 text-center text-sm font-extrabold text-white hover:bg-[var(--ink)]">{group.tool.label}</Link>
                )}
              </div>

              <ul className="mt-5 border-b border-[var(--rule)] lg:mt-0">
                {group.articles.map((article) => (
                  <li key={article.href}>
                    <a href={article.href} className="group block border-t border-[var(--rule)] py-4 sm:grid sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-6 hover:bg-[var(--pale)]">
                      <span className="hero-title block text-xl font-extrabold leading-snug text-blue-400">{article.key}</span>
                      <span className="mt-1 block sm:mt-0">
                        <h3 className="text-base font-bold leading-snug text-slate-100 group-hover:underline group-hover:underline-offset-4">{article.title}</h3>
                        <span className="mt-1 line-clamp-2 block text-xs leading-relaxed text-slate-400">{article.description}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <footer className="text-center text-xs text-slate-400 mt-12 pb-4 space-y-1">
          <p>本コンテンツは参考情報の提供を目的としています。投資・金融アドバイスではありません。</p>
          <p>© 2026 30Lab</p>
        </footer>
      </div>
    </main>
  );
}
