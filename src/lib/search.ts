export type WebDoc = { title: string; url: string; content: string };
const PROVIDER = process.env.WEB_SEARCH_PROVIDER || "tavily";
const TAVILY_KEY = process.env.TAVILY_API_KEY || "";
const MAXR = Number(process.env.WEB_SEARCH_MAXRESULTS || "5");

export async function webSearch(q: string): Promise<WebDoc[]> {
  if (PROVIDER !== "tavily" || !TAVILY_KEY || !q.trim()) return [];
  const r = await fetch("https://api.tavily.com/search", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": `Bearer ${TAVILY_KEY}` },
    body: JSON.stringify({ query: q, max_results: Math.min(MAXR, 8), include_answer: false })
  });
  if (!r.ok) return [];
  const j = await r.json().catch(()=>null);
  const results = (j?.results||[]) as any[];
  return results.map(x => ({ title: x.title||"", url: x.url||"", content: x.content||"" }));
}
