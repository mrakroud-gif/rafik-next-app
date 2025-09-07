"use client";
import { useEffect, useRef, useState } from "react";
type Msg = { role:"user"|"assistant"; content:string };

export default function ChatPage(){
  const [msgs,setMsgs] = useState<Msg[]>([
    { role:"assistant", content:"Salut, je suis Rafik 👋. Dis le **produit**, ton **budget (DH)** et ta **ville** – je te propose 2–4 options concrètes. Tu peux écrire en français ou en darija."}
  ]);
  const [text,setText] = useState(""); const [sending,setSending]=useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(()=>{ endRef.current?.scrollIntoView({behavior:"smooth"}); }, [msgs]);

  async function send(){
    const q=text.trim(); if(!q||sending) return;
    const next=[...msgs,{role:"user",content:q} as Msg]; setMsgs(next); setText(""); setSending(true);
    try{
      const res=await fetch("/api/chat/ai",{ method:"POST", headers:{ "Content-Type":"application/json" }, body:JSON.stringify({ text:q })});
      const txt=await res.text(); setMsgs(m=>[...next,{role:"assistant",content:txt||"[Réponse vide]"}]);
    }catch{ setMsgs(m=>[...next,{role:"assistant",content:"[Erreur réseau]"}]); }
    finally{ setSending(false); }
  }
  return (
    <main className="min-h-[calc(100dvh-4rem)] bg-white text-neutral-900">
      <div className="mx-auto max-w-[900px] px-4 py-6">
        <header className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b border-neutral-200 mb-4">
          <div className="h-14 flex items-center gap-3">
            <img src="/rafik-logo.svg" alt="Rafik" className="h-8 w-auto"/>
            <span data-testid="brand-name" className="font-semibold text-lg">Rafik</span>
          </div>
        </header>

        <section className="space-y-3 max-h-[65dvh] overflow-y-auto pr-1">
          {msgs.map((m,i)=>(
            <div key={i} className={m.role==="user"
              ? "ml-auto max-w-[85%] rounded-2xl px-4 py-3 bg-gradient-to-r from-violet-600 to-cyan-600 text-white shadow"
              : "mr-auto max-w-[85%] rounded-2xl px-4 py-3 bg-neutral-50 border border-neutral-200"}>
              <div className="whitespace-pre-wrap">{m.content}</div>
            </div>
          ))}
          <div ref={endRef}/>
        </section>

        <form className="mt-4 flex items-center gap-2" onSubmit={(e)=>{e.preventDefault(); void send();}}>
          <input data-testid="chat-input" className="flex-1 rounded-xl border border-neutral-300 px-4 py-3 bg-white text-neutral-900 placeholder:text-neutral-400 focus:ring-2 focus:ring-violet-400 outline-none"
                 placeholder="Ex: iPhone 5000 DH Rabat" value={text} onChange={e=>setText(e.target.value)} />
          <button data-testid="send-btn" type="submit" disabled={sending}
                  className="rounded-xl px-4 py-3 bg-violet-600 text-white hover:bg-violet-700 disabled:opacity-60">Envoyer</button>
        </form>
      </div>
    </main>
  );
}
