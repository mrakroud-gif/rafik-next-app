export async function webSearchDuckDuckGo(q: string): Promise<string[]> {
  try {
    const url = "https://duckduckgo.com/?q=" + encodeURIComponent(q);
    const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
    const html = await res.text();
    const hits = Array.from(html.matchAll(/<a rel="nofollow" class="result__a".*?>(.*?)<\/a>/g))
      .slice(0, 3)
      .map(m => m[1].replace(/<.*?>/g, ""))
    return hits;
  } catch {
    return [];
  }
}
