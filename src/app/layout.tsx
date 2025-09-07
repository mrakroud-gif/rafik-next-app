import "./globals.css";
import Header from "@/components/Header";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Rafik",
  description: "Assistant shopping marocain",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <Header/>
        <main className="mx-auto max-w-5xl container-page py-4">
          {children}
        </main>
      </body>
    </html>
  );
}
