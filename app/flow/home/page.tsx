export default function FlowHome() {
  return (
    <main className='p-8'>
      <h1 className='text-2xl font-semibold'>Espace RAFIK (protégé)</h1>
      <div className='mt-6 flex gap-4'>
        <a className='underline' href='/'>← Accueil</a>
        <a className='underline' href='/chat'>Chat (Ollama)</a>
      </div>
    </main>
  );
}
