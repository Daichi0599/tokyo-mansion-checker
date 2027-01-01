import { ogImages } from "@/lib/ogImage";
import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import CheckPageTabs from "@/components/CheckPageTabs";
import { CheckPlanBanner, CheckPlanBridgeCta } from "@/components/CheckPlanBridge";
import JsonLd, { toolJsonLd } from "@/components/JsonLd";

export const metadata: Metadata = {
  title: "物件診断 | 坪単価・管理費・10年後まで即チェック — 30Lab",
  description:
    "SUUMOなどで見つけた物件のスペックを入力するだけ。坪単価のエリア相場比較・管理費の適正チェック・10年後の推定売却価格を無料診断。結果をシェアしてパートナーと一緒に検討できます。",
  openGraph: {
    images: ogImages("check"),
    title: "物件診断 | 坪単価・管理費・10年後まで即チェック",
    description:
      "気になるマンションのスペックを入力 → 予算・割安感・管理費を即判定。結果をシェアして相談できます。",
    locale: "ja_JP",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "物件診断 | 坪単価・管理費・10年後まで即チェック",
    description: "坪単価・管理費・10年後推定を無料で診断。結果をシェアして相談できます。",
  },
};

const checkJsonLd = toolJsonLd({
  name: "物件診断",
  description:
    "物件のスペックを入力するだけで、坪単価のエリア相場比較・管理費の適正チェック・10年後の推定売却価格を確認できる無料ツール。",
});

export default function CheckPage() {
  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <JsonLd data={checkJsonLd} />

      {/* ブレッドクラム */}
      <nav className="bg-slate-800 border-b border-slate-700 px-4 py-2.5">
        <div className="page-w flex items-center gap-2 text-xs text-slate-400">
          <Link href="/" className="hover:text-slate-200 transition-colors">30Lab</Link>
          <span>/</span>
          <span className="text-slate-200">物件診断</span>
        </div>
      </nav>

      <Suspense fallback={null}>
        <div className="page-w px-4"><CheckPlanBanner /></div>
      </Suspense>

      <CheckPageTabs />

      <div className="page-w space-y-6 px-4 py-6">
        <p className="text-sm leading-relaxed text-slate-300">
          自分の予算をまだ出していなければ、<Link href="/mansion" className="font-bold text-blue-300 underline underline-offset-4">無理なく買える価格</Link>を先に計算すると、物件の図に予算の線が入ります。
        </p>

        <Suspense fallback={null}>
          <CheckPlanBridgeCta />
        </Suspense>

        {/* フッター */}
        <footer className="text-center text-xs text-slate-400 pb-4 space-y-1">
          <p>本ツールは参考情報の提供を目的としています。投資・金融アドバイスではありません。</p>
          <p>© 2026 30Lab</p>
        </footer>
      </div>
    </div>
  );
}
