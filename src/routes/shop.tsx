import { createFileRoute } from "@tanstack/react-router";
import { Header, BottomNav } from "../components/Navigation";
import { ShoppingBag, Palette, Shield, Star, Coins } from "lucide-react";
import { useGameStore } from "../lib/store";

export const Route = createFileRoute("/shop")({
  component: ShopScreen,
});

function ShopScreen() {
  const { fitCoins } = useGameStore();

  const items = [
    { name: "Armadura de Neon", price: 500, icon: Shield, color: "text-primary" },
    { name: "Tema Cyberpunk", price: 1000, icon: Palette, color: "text-energy" },
    { name: "Badge de Veterano", price: 250, icon: Star, color: "text-gold" },
    { name: "Avatar: Cavaleiro", price: 750, icon: ShoppingBag, color: "text-destructive" },
  ];

  return (
    <div className="min-h-screen pt-32 pb-24 px-4 bg-background">
      <Header />
      <main className="max-w-md mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="game-font text-xs text-primary uppercase">Mercador de Itens</h2>
          <div className="flex items-center gap-2 text-gold">
            <Coins size={18} />
            <span className="game-font text-sm">{fitCoins}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {items.map((item) => (
            <div key={item.name} className="bg-card/50 neon-border p-4 flex flex-col items-center gap-4 group active:scale-95 transition-transform">
              <div className={`w-16 h-16 bg-black/40 flex items-center justify-center rounded-full group-hover:scale-110 transition-transform ${item.color}`}>
                <item.icon size={32} />
              </div>
              <div className="text-center">
                <p className="text-[10px] font-bold uppercase mb-2">{item.name}</p>
                <div className="inline-flex items-center gap-1 bg-black/40 px-2 py-1 rounded text-gold">
                  <Coins size={12} />
                  <span className="game-font text-[10px]">{item.price}</span>
                </div>
              </div>
              <button className="w-full bg-secondary py-2 text-[10px] uppercase font-bold border-b-2 border-black/40 active:border-0">
                Comprar
              </button>
            </div>
          ))}
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
