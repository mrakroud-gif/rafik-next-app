const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL ?? 'http://localhost:11434';
const OLLAMA_MODEL    = process.env.OLLAMA_MODEL    ?? 'qwen2.5:1.5b';

export async function ollamaGenerate(prompt: string, opts: { stream?: boolean } = {}) {
  const res = await fetch(${OLLAMA_BASE_URL}/api/generate, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      prompt,
      stream: opts.stream ?? false,
    }),
    cache: 'no-store',
  });
  if (!res.ok) {
    const t = await res.text().catch(()=>'');
    throw new Error('Ollama error ' + res.status + ': ' + t);
  }
  return res.json();
}

export async function ollamaTags() {
  const res = await fetch(${OLLAMA_BASE_URL}/api/tags, { cache: 'no-store' });
  if (!res.ok) throw new Error('Ollama tags error ' + res.status);
  return res.json();
}

export function ollamaInfo() {
  return { baseUrl: OLLAMA_BASE_URL, model: OLLAMA_MODEL };
}
