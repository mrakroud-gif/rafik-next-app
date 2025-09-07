import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <section className="grid md:grid-cols-2 gap-8 items-center">
      <div className="space-y-5">
        <h1 className="text-4xl md:text-5xl font-bold leading-tight">
          Bienvenue dans <span className="neon-text">l’univers Rafik</span>
        </h1>
        <p className="text-[--muted] text-lg">
          Dis-moi le <b>produit</b>, ton <b>budget</b> (DH) et ta <b>ville</b>.
          Je te sors 2–4 options concrètes — sans jamais te demander de carte bancaire.
        </p>
        <div className="flex gap-3">
          <Link href="/chat" className="btn btn-primary">Démarrer le chat</Link>
          <Link href="/favoris" className="btn btn-ghost">Voir mes favoris</Link>
        </div>
      </div>

      <div className="glass p-6 grid place-items-center">
        <Image src="/rafik-logo.png" alt="Rafik" width={280} height={280} className="rounded-xl" />
      </div>
    </section>
  );
}
