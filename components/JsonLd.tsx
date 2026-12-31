import type { FaqItem } from "@/lib/toolFaq";

/**
 * 構造化データをサーバーレンダリングされたHTMLに埋め込むためのコンポーネント。
 *
 * 重要: "use client" のページの JSX に <script type="application/ld+json"> を書くと、
 * ハイドレーション後にクライアント側でDOMへ挿入されるだけで、
 * 配信される生HTMLには入らない（2026-12-31に /birth /child /car で実測）。
 * Googleはレンダリング後のDOMも読むが、二次処理なので確実性が落ちる。
 * そのため構造化データはサーバーコンポーネント（layout.tsx か素の page.tsx）から出す。
 */
export default function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}

/** 無料Webツール1件 + FAQ をまとめた @graph を組み立てる */
export function toolJsonLd({
  name,
  description,
  faq,
}: {
  name: string;
  description: string;
  faq?: FaqItem[];
}) {
  const graph: object[] = [
    {
      "@type": "WebApplication",
      name,
      applicationCategory: "FinanceApplication",
      operatingSystem: "Web",
      offers: { "@type": "Offer", price: "0", priceCurrency: "JPY" },
      description,
    },
  ];

  if (faq?.length) {
    graph.push({
      "@type": "FAQPage",
      mainEntity: faq.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    });
  }

  return { "@context": "https://schema.org", "@graph": graph };
}
