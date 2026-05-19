import { createFileRoute } from "@tanstack/react-router";
import { Header, BottomNav } from "../components/Navigation";
import { Map as MapIcon, Flag, Sword, Shield } from "lucide-react";

export const Route = createFileRoute("/map")({
  component: MapScreen,
});

function MapScreen() {
  return (
    <div className="min-h-screen pt-32 pb-24 px-4 bg-background">
      <Header />
      <main className="max-w-md mx-auto">
        <h2 className="game-font text-xs text-primary mb-6 uppercase">Mapa de Treino</h2>
        <div className="relative aspect-square bg-black/40 neon-border overflow-hidden">
          <div className="absolute inset-0 opacity-20 pointer-events-none">
             {/* Grid texture */}
             <div className="w-full h-full" style={{ backgroundImage: 'radial-gradient(circle, #00bfff 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>
          </div>
          
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
             <MapNode active label="HOJE" />
          </div>
          
          <div className="absolute top-1/4 left-1/3">
             <MapNode completed label="SEG" />
          </div>

          <div className="absolute top-3/4 left-2/3">
             <MapNode label="QUA" />
          </div>
        </div>
      </main>
      <BottomNav />
    </div>
  );
}

function MapNode({ active, completed, label }: { active?: boolean, completed?: boolean, label: string }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <div className={`w-10 h-10 flex items-center justify-center neon-border ${active ? 'bg-primary animate-bounce' : completed ? 'bg-xp-bar' : 'bg-secondary'}`}>
        {completed ? <Flag size={20} className="text-black" /> : <Sword size={20} />}
      </div>
      <span className="text-[10px] font-bold uppercase">{label}</span>
    </div>
  );
}
