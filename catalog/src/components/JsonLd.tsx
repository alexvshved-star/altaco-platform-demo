// JSON-LD блоки сторінки (згенеровані з контракту).
export default function JsonLd({ blocks }: { blocks: Record<string, unknown>[] }) {
  return (
    <>
      {blocks.map((b, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(b).replace(/</g, "\\u003c") }} />
      ))}
    </>
  );
}
