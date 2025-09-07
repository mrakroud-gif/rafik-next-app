type Msg = { role:"system"|"user"|"assistant"; content:string };

export async function chatLLM(messages:Msg[]){
  const openaiKey = process.env.OPENAI_API_KEY;
  const ollamaHost = process.env.OLLAMA_HOST || "http://127.0.0.1:11434";
  const ollamaModel = process.env.OLLAMA_MODEL || "qwen2.5:7b-instruct";

  if (openaiKey){
    const r = await fetch("https://api.openai.com/v1/chat/completions",{
      method:"POST",
      headers:{ "Authorization":`Bearer ${openaiKey}`,"Content-Type":"application/json" },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        temperature: 0.2,
        messages
      })
    });
    if(!r.ok){ throw new Error("OpenAI error "+r.status); }
    const j = await r.json();
    return j?.choices?.[0]?.message?.content || "(pas de réponse)";
  }

  const r = await fetch(`${ollamaHost}/api/chat`,{
    method:"POST",
    headers:{ "Content-Type":"application/json" },
    body: JSON.stringify({ model: ollamaModel, messages, stream:false })
  });
  if(!r.ok){ throw new Error("Ollama error "+r.status); }
  const j = await r.json();
  return j?.message?.content || "(pas de réponse)";
}
