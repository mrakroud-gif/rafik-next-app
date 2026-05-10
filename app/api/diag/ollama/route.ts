import { ollamaTags, ollamaInfo } from '../../../../lib/ollama';

export async function GET() {
  try {
    const tags = await ollamaTags();
    return Response.json({ ok: true, ...ollamaInfo(), tags });
  } catch (e: any) {
    return Response.json({ ok: false, ...ollamaInfo(), error: String(e?.message ?? e) }, { status: 500 });
  }
}
