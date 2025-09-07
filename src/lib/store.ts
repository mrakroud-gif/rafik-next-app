import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type ChatMsg = { id: string; role: "user"|"assistant"; text: string; ts: string };
export type Offer = any;
type User = { name: string; email: string; city?: string } | null;

type AppState = {
  // profil
  user: User;
  login: (email: string, name: string, city?: string) => void;
  logout: () => void;

  // chat
  chat: ChatMsg[];
  pushMessage: (m: ChatMsg) => void;
  updateMessage: (id: string, updater: (prev: string) => string) => void;
  clearChat: () => void;

  // favoris
  favorites: Offer[];
  addFavorite: (offer: Offer) => void;
  removeFavorite: (predicate: (o: Offer) => boolean) => void;

  // achats
  purchases: Offer[];
  addPurchase: (offer: Offer) => void;

  // accueil déjà montré ?
  welcomed: boolean;
  setWelcomed: (v: boolean) => void;
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // profil
      user: null,
      login: (email, name, city) => set({ user: { email, name, city } }),
      logout: () => set({ user: null }),

      // chat
      chat: [],
      pushMessage: (m) => set({ chat: [...get().chat, m] }),
      updateMessage: (id, updater) =>
        set({ chat: get().chat.map(m => m.id === id ? { ...m, text: updater(m.text||"") } : m) }),
      clearChat: () => set({ chat: [] }),

      // favoris
      favorites: [],
      addFavorite: (offer) => {
        const exists = get().favorites.some((o:any) => o?.id === offer?.id);
        if (exists) return;
        set({ favorites: [...get().favorites, offer] });
      },
      removeFavorite: (predicate) =>
        set({ favorites: get().favorites.filter(o => !predicate(o)) }),

      // achats
      purchases: [],
      addPurchase: (offer) => set({ purchases: [...get().purchases, offer] }),

      // accueil
      welcomed: false,
      setWelcomed: (v) => set({ welcomed: v }),
    }),
    {
      name: "rafik-store",
      storage: createJSONStorage(() => localStorage),
      // ce qu’on garde
      partialize: (s) => ({
        user: s.user,
        chat: s.chat,
        favorites: s.favorites,
        purchases: s.purchases,
        welcomed: s.welcomed,
      }),
    }
  )
);
