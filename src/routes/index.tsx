import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useGameStore, Workout } from "../lib/store";
import { Header, BottomNav } from "../components/Navigation";
import { Calendar, Play, CheckCircle2, Sparkles, MessageSquare } from "lucide-react";
import { useState, useEffect } from "react";
import { supabase } from "../integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/")({
  component: Index,
});

const DEFAULT_WORKOUT: Workout = {
  id: "treino-a",
  name: "Treino A: Superiores",
  exercises: [
    { id: "1", name: "Supino Reto", sets: 4, reps: "10-12", weight: "20", completedSets: 0, gifUrl: "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJidW56ZzR6Z3Z6Z3Z6Z3Z6Z3Z6Z3Z6Z3Z6Z3Z6Z3Z6JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/3o7TKMGpxx8DGsY6hG/giphy.gif" },
    { id: "2", name: "Remada Curvada", sets: 4, reps: "10-12", weight: "15", completedSets: 0, gifUrl: "https://image.tuasaude.com/media/article/lk/ut/treino-costas_73932.gif?width=468&height=312" },
    { id: "3", name: "Desenvolvimento Halteres", sets: 3, reps: "12", weight: "12", completedSets: 0, gifUrl: "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJidW56ZzR6Z3Z6Z3Z6Z3Z6Z3Z6Z3Z6Z3Z6Z3Z6JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/3o7TKVUn7iM8FMEU24/giphy.gif" },
    { id: "4", name: "Rosca Direta", sets: 3, reps: "12", weight: "10", completedSets: 0, gifUrl: "https://media.giphy.com/media/v1.Y2lkPTc5MGI3NjExNHJidW56ZzR6Z3Z6Z3Z6Z3Z6Z3Z6Z3Z6Z3Z6Z3Z6JmVwPXYxX2ludGVybmFsX2dpZl9ieV9pZCZjdD1n/3o7TKVUn7iM8FMEU24/giphy.gif" },
  ]
};

function Index() {
  const { lastCheckIn, checkIn, startWorkout, currentWorkout, heroName, level, history, setupCompleted, lastWorkoutDate, quests } = useGameStore();
  const [checkingIn, setCheckingIn] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        navigate({ to: "/landing" });
      } else {
        setIsAuthenticated(true);
      }
      setIsAuthChecking(false);
    });
  }, [navigate]);

  useEffect(() => {
    if (isAuthenticated && !setupCompleted) {
      navigate({ to: "/onboarding" });
    }
  }, [setupCompleted, navigate, isAuthenticated]);

  const [timeLeft, setTimeLeft] = useState("");
  const isCheckedIn = !!lastCheckIn && (new Date().getTime() - new Date(lastCheckIn).getTime()) < (24 * 60 * 60 * 1000);
  
  const isWorkoutDoneToday = !!lastWorkoutDate && new Date(lastWorkoutDate).toDateString() === new Date().toDateString();

  useEffect(() => {
    if (lastCheckIn) {
      const updateTimer = () => {
        const last = new Date(lastCheckIn);
        const next = new Date(last.getTime() + 24 * 60 * 60 * 1000);
        const now = new Date();
        const diff = next.getTime() - now.getTime();
        
        if (diff <= 0) {
          setTimeLeft("");
          return;
        }

        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        setTimeLeft(`${hours}h ${minutes}m ${seconds}s`);
      };

      const timer = setInterval(updateTimer, 1000);
      updateTimer();
      return () => clearInterval(timer);
    }
  }, [lastCheckIn]);

  const handleCheckIn = async () => {
    if (isCheckedIn) return;
    setCheckingIn(true);
    try {
      await checkIn();
      toast.success("Check-in realizado! XP concedido.");
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setCheckingIn(false);
    }
  };

  const handleStartWorkout = () => {
    if (!currentWorkout) {
      startWorkout(DEFAULT_WORKOUT);
    }
    navigate({ to: "/battle" });
  };

  const getAiSuggestion = async () => {
    setLoadingAi(true);
    try {
      const { userStats } = useGameStore.getState();
      const lastWorkout = history.length > 0 ? history[history.length - 1].name : null;
      const { data, error } = await supabase.functions.invoke('ai-workout-assistant', {
        body: { heroName, level, lastWorkout, userStats }
      });

      if (error) throw error;
      setAiSuggestion(data.suggestion);
    } catch (error) {
      console.error('Error fetching AI suggestion:', error);
      toast.error("O Oráculo está silente no momento...");
    } finally {
      setLoadingAi(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && !aiSuggestion && !loadingAi) {
      getAiSuggestion();
    }
  }, [isAuthenticated]);

  if (isAuthChecking) return null;
  if (!isAuthenticated) return null;

  return (
    <div className="min-h-screen pt-32 pb-24 px-4 bg-background">
      <Header />
      
      <main className="max-w-md mx-auto flex flex-col gap-6">
        <section className="bg-card/50 p-6 neon-border relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
          
          <div className="flex items-start gap-4 mb-4">
            <div className="p-2 bg-primary/10 rounded-full text-primary animate-pulse">
              <Sparkles size={24} />
            </div>
            <div>
              <h2 className="text-xs uppercase text-primary font-bold mb-1 tracking-widest">Dica do Mestre</h2>
              {loadingAi ? (
                <p className="text-[10px] text-muted-foreground animate-pulse italic">Consultando os pergaminhos antigos...</p>
              ) : (
                <p className="text-xs italic leading-relaxed">"{aiSuggestion || 'Prepare-se para a jornada de hoje, herói!'}"</p>
              )}
            </div>
          </div>
          
          <button 
            onClick={getAiSuggestion}
            disabled={loadingAi}
            className="text-[9px] uppercase font-bold text-primary/60 hover:text-primary transition-colors flex items-center gap-1"
          >
            <MessageSquare size={12} />
            Pedir Nova Dica
          </button>
        </section>

        <section className="bg-card/50 p-6 neon-border relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:opacity-20 transition-opacity">
            <CheckCircle2 size={80} />
          </div>
          
          <h2 className="text-sm mb-4 uppercase text-primary">Guild Hall</h2>
          
          {!isCheckedIn ? (
            <button 
              onClick={handleCheckIn}
              disabled={checkingIn || !!timeLeft}
              className={`game-button w-full flex flex-col items-center justify-center gap-1 ${checkingIn || timeLeft ? 'opacity-50 grayscale' : 'animate-pulse'}`}
            >
              <span className="font-bold">{checkingIn ? 'PROCESSANDO...' : 'FAZER CHECK-IN'}</span>
              {timeLeft && <span className="text-[10px] opacity-70">RECARREGANDO: {timeLeft}</span>}
            </button>
          ) : (
            <div className="flex flex-col items-center gap-2 p-4 bg-black/20">
              <CheckCircle2 className="text-xp-bar" size={32} />
              <p className="game-font text-[10px] text-xp-bar">PRESENÇA CONFIRMADA</p>
            </div>
          )}
        </section>

        <section className={`bg-card/50 p-6 neon-border transition-all ${!isCheckedIn ? 'opacity-40 grayscale pointer-events-none' : ''}`}>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-sm uppercase text-primary">Treino do Dia</h2>
            <Calendar size={18} className="text-muted-foreground" />
          </div>

          <div className="bg-black/30 p-4 border-l-4 border-primary mb-4">
            <h3 className="font-bold text-lg">{DEFAULT_WORKOUT.name}</h3>
            <p className="text-xs text-muted-foreground mt-1">Status: {isCheckedIn ? (isWorkoutDoneToday ? 'Batalha Concluída' : 'Disponível para Batalha') : 'Bloqueado (Faça Check-in)'}</p>
          </div>

          <button 
            onClick={handleStartWorkout}
            disabled={!isCheckedIn || isWorkoutDoneToday}
            className={`game-button w-full flex items-center justify-center gap-2 ${isWorkoutDoneToday ? 'bg-secondary/40 border-secondary/20 cursor-not-allowed grayscale' : 'bg-primary'}`}
          >
            {isWorkoutDoneToday ? (
              <>
                <CheckCircle2 size={18} />
                BATALHA CONCLUÍDA
              </>
            ) : (
              <>
                <Play size={18} fill="currentColor" />
                ENTRAR NA ARENA
              </>
            )}
          </button>
        </section>

        <section className="bg-card/50 p-6 neon-border">
          <h2 className="text-sm mb-4 uppercase text-primary">Quests Diárias</h2>
          <div className="flex flex-col gap-3">
            {quests.filter(q => q.type === 'Daily').map(quest => (
              <QuestItem key={quest.id} title={quest.title} xp={quest.xp} completed={quest.progress >= quest.goal} />
            ))}
          </div>
        </section>
      </main>

      <BottomNav />
    </div>
  );
}

function QuestItem({ title, xp, completed }: { title: string, xp: number, completed: boolean }) {
  return (
    <div className={`flex items-center justify-between p-3 bg-black/20 ${completed ? 'opacity-50' : ''}`}>
      <div className="flex items-center gap-3">
        <div className={`w-4 h-4 border ${completed ? 'bg-xp-bar border-xp-bar' : 'border-muted-foreground'}`} />
        <span className="text-xs">{title}</span>
      </div>
      <span className="text-[10px] text-gold">+{xp} XP</span>
    </div>
  );
}
