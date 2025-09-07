import type { NextRequest } from "next/server";
export const runtime = "nodejs";

type Lang = "ar"|"fr"|"en";
type Entities = { product?: string; budget?: number; city?: string };

const CITIES = ["agadir","casablanca","rabat","marrakech","fes","tanger","meknes","oujda","tetouan","kenitra","safi","mohammedia","el jadida","beni mellal","nador","khouribga","laayoune","dakhla","essaouira","errachidia","taroudant","temara","sale","khemisset"];
const AR_CITY_MAP: Record<string,string> = { "اكادير":"agadir","أكادير":"agadir","الرباط":"rabat","فاس":"fes","طنجة":"tanger","مراكش":"marrakech","سلا":"sale","القنيطرة":"kenitra","وجدة":"oujda","تطوان":"tetouan","الصويرة":"essaouira","خريبكة":"khouribga" };

function detectLang(t:string):Lang{ if (/[؀-ۿ]/.test(t)) return "ar"; if (/\b(hi|hello)\b/i.test(t)) return "en"; return "fr"; }
function parseBudget(t:string){ const m1=t.match(/(\d{3,6})\s*(dh|mad|درهم)?/i); if(m1){const n=parseInt(m1[1],10); if(n>=200&&n<=200000) return n;} const mk=t.match(/(\d+(?:[.,]\d+)?)\s*k\b/i); if(mk){return Math.round(parseFloat(mk[1].replace(",","."))*1000);} }
function parseCity(t:string){ for(const [ar,fr] of Object.entries(AR_CITY_MAP)) if(t.includes(ar)) return fr; for(const c of CITIES){ if(new RegExp("\\b"+c+"\\b","i").test(t)) return c; } const m=t.match(/\b(?:a|à|fi|f)\s+([a-z\u0600-\u06FF-]+)\b/i); if(m){const g=m[1].toLowerCase(); if(AR_CITY_MAP[g]) return AR_CITY_MAP[g]; if(CITIES.includes(g)) return g;} }
function inferProduct(t:string){ if(/\b(iphone|apple\s*phone)\b/i.test(t)) return "iPhone"; if(/\b(tv|télé|tele|television|pouces?)\b/i.test(t)) return "TV"; if(/\b(pc portable|laptop|ordinateur portable|notebook)\b/i.test(t)) return "PC portable"; if(/\b(frigo|réfrigérateur)\b/i.test(t)) return "réfrigérateur"; if(/\b(airpods|écouteurs|buds|casque)\b/i.test(t)) return "écouteurs"; if(/\b(tel|téléphone|telephone|smart\s*phone|smartphone|هاتف|تلفون|تليفون)\b/i.test(t)) return "smartphone"; }
function parseEntities(t:string){ const budget=parseBudget(t); const city=parseCity(t.toLowerCase()); let product=inferProduct(t); if(!product){ let r=t.replace(/(\d{3,6})\s*(dh|mad|درهم)?/ig," ").replace(/(\d+(?:[.,]\d+)?)\s*k\b/ig," "); for(const c of [...CITIES, ...Object.keys(AR_CITY_MAP)]) r=r.replace(new RegExp("\\b"+c+"\\b","ig")," "); r=r.replace(/\b(bonjour|salut|salam|slm|hi|hello|svp|stp|acheter|achète|achat|buy|order|que|quoi|chno|شنو)\b/ig," ").replace(/\s+/g," ").trim(); if(r.length>=2) product=r; }
  return { product, budget, city }; }
function missing(lang:Lang, ent:Entities){ const need=[] as string[]; if(!ent.product) need.push(lang==="ar"?"المنتوج":"produit"); if(!ent.budget) need.push(lang==="ar"?"الميزانية":"budget"); if(!ent.city) need.push(lang==="ar"?"المدينة":"ville"); return lang==="ar" ? `خاصني: ${need.join(", ")}. عطيني المنتوج + الميزانية (درهم) + المدينة.` : `Il me manque: ${need.join(", ")}. Dis le produit + budget (DH) + ville.`; }
function sugg(ent:Entities, lang:Lang){ const p=ent.product!, b=ent.budget!, c=(ent.city||"").replace(/^./,x=>x.toUpperCase()); const line=(name:string,a:number,z:number)=>{ const min=Math.max(1,Math.round(b*a)), max=Math.max(min+1,Math.round(b*z)); return `• ${name} — ~${min}–${max} DH (${c})`; }; let opts:string[]=[]; const t=p.toLowerCase();
  if(/iphone/.test(t)) opts=[line("iPhone 11 reconditionné (batt. ≥85%)",0.9,1.1),line("iPhone 12 mini reconditionné",0.95,1.2),line("iPhone 13 d’occasion (garantie)",1.0,1.3),line("Alt Android: Pixel 6 (recond.)",0.6,0.9)];
  else if(/smartphone|téléphone|telephone|tel/.test(t)) opts=[line("Android milieu de gamme (SD7xx)",0.9,1.2),line("Samsung série A (recond.)",0.8,1.1),line("Xiaomi Redmi (neuf)",0.7,1.0)];
  else if(/tv|télé|tele/.test(t)) opts=[line('TCL P63/P635 55"',0.9,1.1),line('Hisense A7/A6 55"',0.85,1.05),line('Samsung série AU 55"',1.0,1.3)];
  else if(/pc|laptop|portable/.test(t)) opts=[line("i5 11e gen + 16Go (recond.)",0.9,1.15),line("Ryzen 5 5500U (neuf)",0.95,1.2),line("ThinkPad reconditionné",0.7,0.95)];
  else opts=[line(p+" — option 1",0.8,1.1),line(p+" — option 2",0.9,1.2),line(p+" — option 3",1.0,1.3)];
  return (lang==="ar")
    ? ["تمام! كنقلب على «"+p+"» ~"+b+" درهم فـ "+c+".","اقتراحات تقريبية:",...opts,"ملاحظة: أثمنة تقريبية كتبدّل حسب المحل/الضمان."].join("\n")
    : ["OK, je regarde pour « "+p+" » ~ "+b+" DH à "+c+".","Options (estimatives) :",...opts,"Note: prix indicatifs, varient selon boutique/garantie."].join("\n"); }

const OLLAMA_URL   = process.env.OLLAMA_URL   || "http://127.0.0.1:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "qwen2.5:3b-instruct";
async function askOllama(prompt:string){
  const res=await fetch(`${OLLAMA_URL}/api/generate`,{
    method:"POST", headers:{"Content-Type":"application/json"},
    body: JSON.stringify({ model: OLLAMA_MODEL, prompt, stream:false })
  });
  if(!res.ok) throw new Error("ollama "+res.status);
  const j=await res.json(); return (j?.response as string||"").trim();
}

export async function POST(req: NextRequest){
  const body = await req.json().catch(()=>null) as { text?: string } | null;
  const user = (body?.text || "").trim();
  if (!user) return new Response("Dis le produit + budget (DH) + ville.", { headers:{ "Content-Type":"text/plain; charset=utf-8" } });

  const lang=detectLang(user); const ent=parseEntities(user);
  const sys = (lang==="ar")
    ? "أنت رفيق، مساعد مشتريات مغربي. جاوب باختصار ووضوح وبنقاط. لا تخترع أثمنة دقيقة؛ أعطِ نطاقات تقريبية فقط. لا تطلب بيانات بطاقة داخل الدردشة."
    : "Tu es Rafik, assistant shopping marocain. Réponds brièvement, clair, en listes. Pas de prix exacts inventés, uniquement des fourchettes. Ne demande jamais de carte dans ce chat.";
  const goal = (!ent.product||!ent.budget||!ent.city)
    ? (lang==="ar" ? "المعلومات ناقصة. اسأل سؤالاً واحداً مباشرًا للحصول على (المنتوج/الميزانية/المدينة) المتبقية." : "Infos manquantes. Pose UNE question claire pour obtenir le(s) champ(s) manquant(s) : produit/budget/ville.")
    : (lang==="ar" ? "اقترح 2–4 اختيارات مع نطاقات ثمن تقريبية ونصائح قصيرة." : "Propose 2–4 options avec fourchettes de prix et 1–2 conseils.");

  const prompt = `${sys}

[Contexte]
Utilisateur: """${user}"""
Entités déduites: ${JSON.stringify(ent)}

[Objectif]
${goal}

[Réponds dans la langue détectée (${lang}).]`;

  try {
    const out = await askOllama(prompt);
    if(out) return new Response(out, { headers:{ "Content-Type":"text/plain; charset=utf-8", "Cache-Control":"no-store" } });
    throw new Error("empty");
  } catch (e){
    // Fallback deterministic si Ollama KO
    const out = (!ent.product||!ent.budget||!ent.city) ? missing(lang, ent) : sugg(ent, lang);
    return new Response(out, { headers:{ "Content-Type":"text/plain; charset=utf-8", "Cache-Control":"no-store" } });
  }
}
