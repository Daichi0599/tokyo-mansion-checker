import { ogImages } from "@/lib/ogImage";
import type { Metadata } from "next";
import Link from "next/link";
import Script from "next/script";
import { Geist, Geist_Mono, M_PLUS_1p } from "next/font/google";
import { GoogleAnalytics } from "@next/third-parties/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import "./theme.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// 端末ごとに書体が変わらないよう、日本語も指定する。容量が大きいので先読みはしない
const jpFont = M_PLUS_1p({
  variable: "--font-jp",
  weight: ["400", "700", "800"],
  preload: false,
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://30lab.vercel.app"),
  title: "30Lab | 気になったら、まずここから。",
  description:
    "マンション購入・物件診断・車・子育て費用——大きな決断の前に数字で整理できる無料ツール集。完全無料・匿名OK・端末内にのみ保存・営業電話なし。",
  keywords: [
    "マンション購入診断", "物件診断", "車コスト比較", "子育て費用試算", "30代 お金",
    "住宅ローン シミュレーション", "都内マンション", "住居費負担率",
  ],
  openGraph: {
    images: ogImages("top"),
    title: "30Lab | 気になったら、まずここから。",
    description:
      "マンション・車・子育て費用。大きな決断の前に数字で整理できる無料ツール集。",
    locale: "ja_JP",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "30Lab | 気になったら、まずここから。",
    description:
      "マンション・車・子育て費用。大きな決断の前に数字で整理できる無料ツール集。完全無料・匿名OK。",
  },
  verification: {
    google: "YJQaoLidiFiUXU1gk17pOzulSMSM8KbNYV0NnZ18uDU",
  },
};

const NAV = [
  ["/mansion", "マンション", "マンション購入診断"],
  ["/check", "物件", "物件診断"],
  ["/car", "車", "車コスト診断"],
  ["/birth", "出産", "出産費用シミュレーター"],
  ["/child", "子育て", "子育て費用シミュレーター"],
  ["/articles", "ノート", "30代の決断ノート"],
];

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <head>
        {/* 構造化データ (WebSite + Organization) */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "WebSite",
                  "@id": "https://30lab.vercel.app/#website",
                  "url": "https://30lab.vercel.app",
                  "name": "30Lab",
                  "description": "30代の大きな決断を、数字で整理する無料ツール集",
                  "inLanguage": "ja",
                  "potentialAction": {
                    "@type": "SearchAction",
                    "target": {
                      "@type": "EntryPoint",
                      "urlTemplate": "https://30lab.vercel.app/articles?q={search_term_string}"
                    },
                    "query-input": "required name=search_term_string"
                  }
                },
                {
                  "@type": "Organization",
                  "@id": "https://30lab.vercel.app/#organization",
                  "name": "30Lab",
                  "url": "https://30lab.vercel.app",
                  "sameAs": ["https://x.com/30lab_jp", "https://note.com/30lab"]
                }
              ]
            })
          }}
        />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${jpFont.variable} antialiased`}
      >
        {/* グローバルナビゲーション */}
        <nav className="site-bar sticky top-0 z-50 border-b">
          <div className="mx-auto flex max-w-2xl items-center justify-between px-4">
            <Link href="/" className="py-3 text-lg font-extrabold">30Lab</Link>
            <div className="flex items-center text-xs sm:text-sm">
              {NAV.map(([href, label, name]) => (
                <a key={href} href={href} aria-label={name} className="whitespace-nowrap px-1.5 py-3.5 underline-offset-4 hover:underline sm:px-2.5">{label}</a>
              ))}
            </div>
          </div>
        </nav>
        {children}
        {/* フッター */}
        <footer className="site-bar border-t">
          <div className="max-w-2xl mx-auto px-4 py-8">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-sm font-bold">30Lab</div>
              <nav className="flex items-center flex-wrap justify-center gap-4 text-xs">
                <a href="/about" className="hover:underline underline-offset-4">このサイトについて</a>
                <a href="/privacy-policy" className="hover:underline underline-offset-4">プライバシーポリシー</a>
                <a href="https://note.com/30lab" target="_blank" rel="noopener noreferrer" className="hover:underline underline-offset-4">note</a>
                <a href="https://x.com/30lab_jp" target="_blank" rel="noopener noreferrer" className="hover:underline underline-offset-4">X @30lab_jp</a>
              </nav>
            </div>
            <p className="text-center text-xs mt-4">
              © 2026 30Lab. 当サイトの情報は参考目的であり、投資・購入の意思決定を保証するものではありません。
            </p>
          </div>
        </footer>
        {/* Google AdSense — next/script 経由で読み込む。
            head に生の <script> を置くと AdSense が実行時に head を書き換え、
            React の hydration と衝突して警告が出るため。 */}
        <Script
          id="google-adsense"
          async
          strategy="afterInteractive"
          crossOrigin="anonymous"
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8547173454903621"
        />
        {/* 運営者自身・開発中のアクセスをGA4から除外する。
            ?internal=1 を付けて開いた端末はlocalStorageに印を残して以後送信しない（?internal=0で解除）。
            localhostも常に除外。GA本体より先に実行する必要があるためbeforeInteractiveにしている。 */}
        <Script id="ga-internal-guard" strategy="beforeInteractive">
          {`(function(){try{var id='G-MVF8CEE9X9';var q=new URLSearchParams(location.search).get('internal');if(q==='1')localStorage.setItem('30lab:internal','1');if(q==='0')localStorage.removeItem('30lab:internal');var h=location.hostname;if(localStorage.getItem('30lab:internal')==='1'||h==='localhost'||h==='127.0.0.1'){window['ga-disable-'+id]=true;}}catch(e){}})();`}
        </Script>
      </body>
      <GoogleAnalytics gaId="G-MVF8CEE9X9" />
      <Analytics />
    </html>
  );
}
