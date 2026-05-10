export default function Home() {
  return (
    <main className='p-8'>
      <h1 className='text-3xl font-bold'>RAFIK — Bienvenue</h1>
      <p className='mt-4'>Page publique. Test IA: /chat — Santé: /api/diag/ollama</p>
      <div className='mt-6 flex flex-wrap gap-6'>
        <a className='underline' href='/login'>Se connecter</a>
        <a className='underline' href='/flow/home'>Espace protégé</a>
        <a className='underline' href='/chat'>Chat public (Ollama)</a>
        <a className='underline' href='/api/diag/ollama' target='_blank'>Santé Ollama (JSON)</a>
      </div>
    </main>
  );
}
