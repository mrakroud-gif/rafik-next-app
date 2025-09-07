"use client";
import Link from "next/link";

export default function Header(){
  return (
    <header className="w-full border-b border-black/10 bg-white/90 backdrop-blur supports-[backdrop-filter]:bg-white/70">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <img src="/logo.png" alt="Rafik" className="h-8 w-auto" />
          <span data-testid="brand-name" className="text-lg font-semibold">Rafik</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/">Accueil</Link>
          <Link href="/chat">Chat</Link>
          <Link href="/profil">Profil</Link>
        </nav>
      </div>
    </header>
  );
}
