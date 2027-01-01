/** シェア用画像。public/og/ の静止画で、scripts/make-og.tsx が書き出す */
const ALT = {
  top: "家、子ども、車。最初にいくら、毎月いくら？",
  plan: "わが家の家計、いちばん苦しいのは、いつ？",
  loan: "このローン、毎月いくら？いつ返し終わる？",
  mansion: "わが家の年収で、いくらの家まで買える？",
  check: "気になる物件、この値段は高い？安い？",
  car: "都内で車を持つと、毎月いくら？",
  birth: "出産のお金は、いつ出て、いつ入る？",
  child: "子ども1人、大学を出るまでいくら？",
  articles: "30代の決断ノート",
} as const;

export function ogImages(name: keyof typeof ALT) {
  return [{ url: `/og/${name}.png`, width: 1200, height: 630, alt: `${ALT[name]}｜30Lab` }];
}
