import fs from "fs/promises";
import path from "path";

export type Memory = { name?: string; city?: string; budgetDH?: number; lastSeenAt?: string; };

const MEM_DIR = path.join(process.cwd(), "data", "mem");
const LOG_FILE = path.join(process.cwd(), "data", "logs", "chat.jsonl");
const CITIES = ["casablanca","rabat","agadir","marrakech","fes","tanger","oujda","meknes","tetouan","safi","sale"];

const tryCity = (t:string)=>{ t=t.toLowerCase(); for(const c of CITIES) if(t.includes(c)) return c[0].toUpperCase()+c.slice(1); };
const tryName = (t:string)=> t.match(/(?:je m'appelle|je suis|mon nom est)\s+([A-Za-zÀ-ÖØ-öø-ÿ' -]{2,30})/i)?.[1]?.trim();
const tryBudget = (t:string)=>{ const m=t.match(/(\d[\d\s]{0,8})\s*(dh|mad|dhs)?/i); if(!m) return; const v=Number(m[1].replace(/\s/g,"")); return Number.isFinite(v)&&v>0? v:undefined; };
const extractProduct = (t:string)=>{ t=t.toLowerCase(); t=t.replace(/\d[\d\s]{0,8}\s*(dh|mad|dhs)?/ig,""); for(const c of CITIES) t=t.replace(new RegExp("\\b"+c+"\\b","ig"),""); t=t.replace(/\s+/g," ").trim(); return t||undefined; };

export async function loadMem(sid:string){ await fs.mkdir(MEM_DIR,{recursive:true}); try{ return JSON.parse(await fs.readFile(path.join(MEM_DIR, sid+".json"),"utf-8")); }catch{ return {}; } }
export async function saveMem(sid:string, mem:Memory){ mem.lastSeenAt=new Date().toISOString(); await fs.writeFile(path.join(MEM_DIR, sid+".json"), JSON.stringify(mem,null,2),"utf-8"); }
export async function logTurn(user:string, assistant:string){ const line=JSON.stringify({ts:new Date().toISOString(),user,assistant})+"\n"; await fs.appendFile(LOG_FILE,line,"utf-8").catch(()=>{}); }

export async function think(user:string, sid:string){
  const mem = await loadMem(sid);
  const name = tryName(user) || mem.name;
  const city = tryCity(user) || mem.city;
  const budget = tryBudget(user) || mem.budgetDH;
  const product = extractProduct(user);

  const missing:string[] = [];
  if(!product) missing.push("produit");
  if(!budget)  missing.push("budget (DH)");
  if(!city)    missing.push("ville");

  let assistant:string;
  if(missing.length){
    const hi = name ? `Salut ${name} 👋.` : "Salut 👋.";
    assistant = `${hi} Il me manque: **${missing.join(", ")}**. Dis-moi *produit + budget (DH) + ville* et je te donne 2–4 options.`;
  }else{
    const opts = [
      `${product} ~${Math.round((budget||1000)*0.9)}–${Math.round((budget||1000)*1.1)} DH (${city})`,
      `Compare Jumia / Electroplanet / magasins locaux (${city})`,
      `Rappel: prix indicatifs. Je ne collecte jamais CB/CVV.`
    ];
    assistant = `OK${name? " "+name:""}, pour **${product}** ~${budget} DH à **${city}**:\n- ${opts.join("\n- ")}`;
  }

  const nextMem = { ...mem, name, city, budgetDH: budget };
  await saveMem(sid, nextMem);
  await logTurn(user, assistant);
  return assistant;
}
