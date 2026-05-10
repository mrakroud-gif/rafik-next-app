'use client';
import { useState } from 'react';
export default function ChatDemo() {
  const [messages, setMessages] = useState<{role:'user'|'ai',text:string}[]>([]);
  const [text, setText] = useState('Bonjour');
  const [loading,setLoading]=useState(false);
  const [err,setErr]=useState<string|null>(null);

  async function send(){
    if(!text.trim())return;
    const input=text.trim();
    setText(''); setMessages(m=>[...m,{role:'user',text:input}]); setLoading(true); setErr(null);
    try{
      const r=await fetch('/api/ai/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({prompt:input})});
      const j=await r.json();
      if(!j.ok) throw new Error(j.error||'unknown');
      const out=j.data?.response ?? '(no response)';
      setMessages(m=>[...m,{role:'ai',text:out}]);
    }catch(e:any){ setErr(e?.message||String(e)); } finally { setLoading(false); }
  }

  return (
    <main className='p-6 space-y-4 max-w-3xl'>
      <h1 className='text-2xl font-semibold'>Chat RAFIK (Ollama)</h1>
      <div className='border rounded-2xl p-4 space-y-2 min-h-48'>
        {messages.map((m,i)=>(
          <div key={i} className={'p-2 rounded-xl border ' + (m.role==='ai'?'bg-white':'bg-gray-50')}>
            <b>{m.role.toUpperCase()}:</b> {m.text}
          </div>
        ))}
        {loading && <div className='text-sm opacity-70'>… génération en cours</div>}
        {err && <div className='text-sm text-red-600'>Erreur: {err}</div>}
      </div>
      <form onSubmit={(e)=>{e.preventDefault();send();}} className='flex gap-2'>
        <input className='flex-1 border rounded-xl px-3 py-2' placeholder='Écrivez un message…' value={text} onChange={e=>setText(e.target.value)} />
        <button className='px-4 py-2 rounded-xl border' type='submit' disabled={loading}>Envoyer</button>
      </form>
    </main>
  );
}
