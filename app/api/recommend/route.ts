export async function POST(req: Request) {
  const { query, restaurants } = await req.json()

  const list = restaurants
    .slice(0, 30)
    .map((r: any) => `${r.name} | ${r.cuisine ?? 'unknown'} | ${Math.round(r.distance)}m`)
    .join('\n')

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'openai/gpt-oss-120b',
      messages: [
        {
          role: 'system',
          content: 'Recommend up to 3 places ONLY from the list. You only know name, cuisine and distance. Never invent prices, menus or opening hours. If nothing fits, say so. Be brief. Use plain text. Reply in the language of the request.',
        },
        { role: 'user', content: `Request: ${query}\n\nPlaces:\n${list}` },
      ],
    }),
  })

  const data = await response.json()
  const answer = data.choices?.[0]?.message?.content
  if (!answer) return Response.json({ error: 'AI is unavailable right now.' }, { status: 500 })
  return Response.json({ answer })
}