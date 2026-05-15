export async function humanizeWithGemini(opts: {
  apiKey: string;
  prompt: string;
  text: string;
}): Promise<string> {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${encodeURIComponent(
    opts.apiKey,
  )}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [{ text: `${opts.prompt}\n\n---\n${opts.text}` }],
        },
      ],
      generationConfig: { temperature: 0.9, topP: 0.95 },
    }),
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`Gemini error ${res.status}: ${err}`);
  }
  const data = await res.json();
  const out = data?.candidates?.[0]?.content?.parts?.map((p: any) => p.text).join("") ?? "";
  return out.trim();
}

// Heuristic AI-likelihood score based on text features.
export function scoreText(text: string): { human: number; ai: number } {
  if (!text.trim()) return { human: 0, ai: 0 };
  const words = text.split(/\s+/).filter(Boolean);
  const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  const avgLen = words.length / Math.max(sentences.length, 1);
  const lengths = sentences.map((s) => s.split(/\s+/).filter(Boolean).length);
  const mean = lengths.reduce((a, b) => a + b, 0) / Math.max(lengths.length, 1);
  const variance =
    lengths.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(lengths.length, 1);
  const burstiness = Math.sqrt(variance) / Math.max(mean, 1);

  const aiPhrases = [
    /furthermore/i, /moreover/i, /in conclusion/i, /it is important/i, /utilize/i,
    /следовательно/i, /таким образом/i, /более того/i,
    /binobarin/i, /shu sababli/i, /mazkur/i,
  ];
  const flagHits = aiPhrases.reduce((n, r) => n + (r.test(text) ? 1 : 0), 0);

  // Higher burstiness + lower flag hits => more human
  let human = 60 + burstiness * 40 - flagHits * 8 - Math.max(0, avgLen - 22) * 1.5;
  human = Math.max(2, Math.min(99, human));
  return { human: Math.round(human), ai: Math.round(100 - human) };
}
