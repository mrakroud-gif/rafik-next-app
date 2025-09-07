export type Lang = "ar" | "fr" | "en" | "mix";
export type Entities = { product?: string; budget?: number; city?: string };

const CITIES = [
  "agadir","casablanca","rabat","marrakech","fes","tanger","meknes","oujda","tetouan",
  "kenitra","safi","mohammedia","el jadida","beni mellal","nador","khouribga",
  "laayoune","dakhla","essaouira","errachidia","taroudant","temara","sale","khemisset"
];

function stripDiacritics(s: string) {
  return s.normalize("NFD").replace(/\p{Diacritic}/gu, "");
}

export function detectLang(text: string): Lang {
  if (/[؀-ۿ]/u.test(text)) return "ar";
  const t = text.toLowerCase();
  const hasFr = /[àâçéèêëîïôûùüÿœ]/i.test(t) || /bonjour|salut|dh|mad|dirham|dirhams|maroc|ville/.test(t);
  const hasEn = /\b(hi|hello|buy|price|city)\b/i.test(t);
  if (hasFr && hasEn) return "mix";
  if (hasFr) return "fr";
  if (hasEn) return "en";
  return "fr";
}

function parseBudget(raw: string): number | undefined {
  // Prefer "number + (dh|mad|درهم)"; then "2k", then largest standalone 3–6 digits (to avoid iPhone 16 etc.)
  const withUnit = raw.match(/(\d{3,6})(?:[ \t]*)(?:dh|mad|درهم)/i);
  if (withUnit) return parseInt(withUnit[1], 10);

  const kForm = raw.match(/(\d+(?:[.,]\d+)?)[ \t]*k\b/i);
  if (kForm) return Math.round(parseFloat(kForm[1].replace(",", ".")) * 1000);

  const num = raw.match(/\b(\d{3,6})\b/);
  if (num) {
    const n = parseInt(num[1], 10);
    if (n >= 300 && n <= 100000) return n;
  }
  return undefined;
}

function parseCity(raw: string): string | undefined {
  const t = stripDiacritics(raw.toLowerCase());
  for (const c of CITIES) {
    const re = new RegExp(`\\b${c.replace(" ", "[\\s-]") }\\b`, "i");
    if (re.test(t)) return c;
  }
  // common “à … / f … / fi …” patterns
  const m = t.match(/\b(?:a|à|fi|f)\s+([a-z\u0600-\u06FF-]+)\b/);
  if (m && CITIES.includes(m[1])) return m[1];
  return undefined;
}

export function parseEntities(raw: string): Entities {
  let text = raw.trim();
  const budget = parseBudget(text);
  const city = parseCity(text);

  // remove budget text
  text = text
    .replace(/(\d{3,6})(?:[ \t]*)(?:dh|mad|درهم)/ig, " ")
    .replace(/(\d+(?:[.,]\d+)?)\s*k\b/ig, " ")
    .replace(/\b(\d{3,6})\b/g, " ");

  // remove city
  for (const c of CITIES) {
    const re = new RegExp(`\\b${c.replace(" ", "[\\s-]")}\\b`, "ig");
    text = text.replace(re, " ");
  }

  // common fillers
  text = text
    .replace(/\b(bonjour|salut|salam|hi|hello|svp|stp|je veux|bghit|kanqal|acheter|achète|achat)\b/ig, " ")
    .replace(/\s+/g, " ")
    .trim();

  // still allow plain categories like "tel", "iphone 13", "tv 55", "chaussures"
  let product = text || undefined;
  if (product) {
    // short normalizations
    product = product
      .replace(/\btel\b/i, "téléphone")
      .replace(/\bsmart phone\b/i, "smartphone")
      .trim();
  }
  return { product, budget, city };
}

export function detectIntent(text: string, ent: Entities): "search" | "buy" | "greet" | "unknown" {
  const t = text.toLowerCase();
  if (/\b(bonjour|salut|salam|hi|hello)\b/i.test(t)) return "greet";
  if (/\b(acheter|achète|buy|order|commander)\b/.test(t)) return "buy";
  if (ent.product || ent.budget || ent.city) return "search";
  return "unknown";
}

export function suggestionsLocal(ent: Entities, lang: Lang): string {
  const p = ent.product || "produit";
  const b = ent.budget;
  const c = ent.city ? ent.city[0].toUpperCase() + ent.city.slice(1) : "ta ville";

  const line = (name: string, minMul: number, maxMul: number) => {
    if (!b) return `- ${name} — prix indicatif selon stock local (${c})`;
    const min = Math.max(1, Math.round(b * minMul));
    const max = Math.max(min+1, Math.round(b * maxMul));
    return `- ${name} — ~${min}–${max} DH (${c})`;
  };

  // light heuristic demo
  let opts: string[] = [];
  const low = (p.toLowerCase().includes("tel") || p.toLowerCase().includes("téléphone") || p.toLowerCase().includes("smartphone"))
  const isIphone = /iphone/i.test(p);

  if (isIphone) {
    opts = [
      line("iPhone 11 reconditionné (batterie ≥85%)", 0.9, 1.1),
      line("iPhone 12 mini reconditionné", 0.95, 1.2),
      line("iPhone 13 d’occasion (garantie boutique)", 1.0, 1.3),
      line("Alternative Android: Pixel 6 (recond.)", 0.6, 0.9),
    ];
  } else if (low) {
    opts = [
      line("Android milieu de gamme (Snapdragon 7xx)", 0.9, 1.2),
      line("Samsung série A reconditionné", 0.8, 1.1),
      line("Xiaomi Redmi (neuf)", 0.7, 1.0),
    ];
  } else if (/tv|télé|55|pouces|television/i.test(p)) {
    opts = [
      line("TCL P63/P635 55\"", 0.9, 1.1),
      line("Hisense A7/A6 55\"", 0.85, 1.05),
      line("Samsung série AU 55\"", 1.0, 1.3),
    ];
  } else {
    opts = [
      line(`${p} — option 1`, 0.8, 1.1),
      line(`${p} — option 2`, 0.9, 1.2),
      line(`${p} — option 3`, 1.0, 1.3),
    ];
  }

  if (lang === "ar" || lang === "mix") {
    return [
      `تمام! كنقلب على «${p}» ${b ? `حوالي ~${b} درهم` : ""} ${ent.city ? `فـ ${c}` : ""}.`,
      "اقتراحات (تقريبية):",
      ...opts.map(o => "• " + o),
      "ملاحظة: هاد الأثمنة تقريبية كتبدل حسب المحل والضمان."
    ].join("\n");
  }

  return [
    `OK, je regarde pour « ${p} » ${b ? `~ ${b} DH` : ""} ${ent.city ? `à ${c}` : ""}.`,
    "Options (estimatifs, démo):",
    ...opts.map(o => "• " + o),
    "Note: prix indicatifs, varient selon boutique/garantie."
  ].join("\n");
}
