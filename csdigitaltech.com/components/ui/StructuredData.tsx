type JsonLd = Record<string, unknown> | Array<Record<string, unknown>>

function serializeJsonLd(data: Record<string, unknown>) {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

export default function StructuredData({ data }: { data: JsonLd }) {
  const graphs = Array.isArray(data) ? data : [data]

  return (
    <>
      {graphs.map((graph, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: serializeJsonLd(graph) }}
        />
      ))}
    </>
  )
}
