import { ollamaGenerate } from '../../../../lib/ollama';

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();
    if (!prompt) return new Response('Bad Request: prompt', { status: 400 });
    const data = await ollamaGenerate(prompt, { stream: false });
    return Response.json({ ok: true, data });
  } catch (e: any) {
    return Response.json({ ok: false, error: String(e?.message ?? e) }, { status: 500 });
  }
}
