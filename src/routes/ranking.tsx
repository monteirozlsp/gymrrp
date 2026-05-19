import { createFileRoute } from "@tanstack/react-router";
import { Header, BottomNav } from "../components/Navigation";
import { Trophy, Medal, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "../integrations/supabase/client";

export const Route = createFileRoute("/ranking")({
  component: RankingScreen,
});

function RankingScreen() {
  const [players, setPlayers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRanking = async () => {
      try {
        console.log("Iniciando busca do ranking...");
        const { data, error } = await supabase
          .from('profiles')
          .select('id, hero_name, xp, level')
          .order('xp', { ascending: false })
          .limit(20);
        
        if (error) {
          console.error("Erro ao buscar ranking:", error);
          throw error;
        }

        console.log("Dados recebidos do ranking:", data);
        
        if (data) {
          const { data: { user } } = await supabase.auth.getUser();
          setPlayers(data.map((p, i) => ({
            name: p.hero_name || 'Guerreiro Desconhecido',
            xp: p.xp || 0,
            level: p.level || 1,
            rank: i + 1,
            isUser: user?.id === p.id
          })));
        }
      } catch (err) {
        console.error("Erro fatal no fetchRanking:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchRanking();
  }, []);

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-background"><p className="game-font text-xs animate-pulse">CARREGANDO RANKING...</p></div>;

  return (
    <div className="min-h-screen pt-32 pb-24 px-4 bg-background">
      <Header />
      <main className="max-w-md mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="game-font text-xs text-primary uppercase">Liga de Bronze</h2>
          <div className="flex items-center gap-1 text-gold">
            <Medal size={16} />
            <span className="text-[10px] font-bold">TOP 5 PROMOVE</span>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          {players.map((player) => (
            <div 
              key={player.name}
              className={`flex items-center gap-4 p-4 ${player.isUser ? 'bg-primary/20 border-2 border-primary' : 'bg-black/20'}`}
            >
              <div className="w-8 game-font text-xs text-muted-foreground">{player.rank}º</div>
              <div className="w-10 h-10 bg-secondary flex items-center justify-center">
                <Star size={20} className={player.rank <= 3 ? 'text-gold' : 'text-muted-foreground'} />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="font-bold">{player.name}</span>
                  <span className="text-[10px] text-muted-foreground">LV {player.level}</span>
                </div>
                <div className="w-full bg-black/40 h-1.5 mt-2">
                  <div className="bg-xp-bar h-full" style={{ width: `${(player.xp / 6000) * 100}%` }} />
                </div>
              </div>
              <div className="text-right">
                <div className="text-[10px] font-bold">{player.xp}</div>
                <div className="text-[8px] text-muted-foreground uppercase">XP TOTAL</div>
              </div>
            </div>
          ))}
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
