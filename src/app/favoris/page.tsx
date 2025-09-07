export default function FavorisPage(){
  return (
    <section className="space-y-4">
      <h1 className="text-2xl font-bold">Mes favoris</h1>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="glass p-4 text-[--muted]">Aucun favori pour le moment.</div>
      </div>
    </section>
  );
}
