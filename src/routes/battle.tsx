import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useGameStore } from "../lib/store";
import { Header, BottomNav } from "../components/Navigation";
import { Timer, Sword, CheckCircle, RefreshCcw, ChevronRight, Trophy, Edit2 } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/battle")({
  component: BattleScreen,
});

function BattleScreen() {
  const { currentWorkout, completeSet, finishWorkout } = useGameStore();
  const [activeExerciseIndex, setActiveExerciseIndex] = useState(0);
  const [restTimer, setRestTimer] = useState(0);
  const [showFinishModal, setShowFinishModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!currentWorkout) {
      navigate({ to: "/" });
      return;
    }
  }, [currentWorkout, navigate]);

  useEffect(() => {
    let interval: any;
    if (restTimer > 0) {
      interval = setInterval(() => {
        setRestTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [restTimer]);

  if (!currentWorkout) return null;

  const activeExercise = currentWorkout.exercises[activeExerciseIndex];
  const isFinished = currentWorkout.exercises.every(ex => ex.completedSets >= ex.sets);
  const canFinish = currentWorkout.exercises.some(ex => ex.completedSets > 0);

  const handleCompleteSet = () => {
    const nextCompletedSets = activeExercise.completedSets + 1;
    completeSet(activeExercise.id, activeExercise.weight, activeExercise.reps);
    
    // Auto-advance to next exercise if all sets are completed
    if (nextCompletedSets >= activeExercise.sets) {
      const nextIndex = activeExerciseIndex + 1;
      if (nextIndex < currentWorkout.exercises.length) {
        setTimeout(() => {
          setActiveExerciseIndex(nextIndex);
          toast.success(`Próximo exercício: ${currentWorkout.exercises[nextIndex].name}`);
        }, 800);
      } else {
        toast.success("Batalha vencida! Finalize para coletar sua recompensa.");
      }
    }
    
    setRestTimer(60); // 60s rest
  };

  const handleFinish = async () => {
    try {
      await finishWorkout();
      navigate({ to: "/" });
    } catch (error: any) {
      toast.error("Erro ao finalizar batalha: " + (error.message || "Erro desconhecido"));
    }
  };

  return (
    <div className="min-h-screen pt-32 pb-24 px-4 bg-background">
      <Header />
      
      <main className="max-w-md mx-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="game-font text-xs text-primary">ARENA DE BATALHA</h2>
          <div className="flex items-center gap-2 text-energy">
            <Timer size={18} />
            <span className="game-font text-xs">{restTimer > 0 ? `${restTimer}s` : "READY"}</span>
          </div>
        </div>

        <div className="bg-card/50 neon-border p-6 mb-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <span className="text-[10px] text-muted-foreground uppercase">Inimigo Atual</span>
              <h3 className="text-xl font-bold flex items-center gap-2 mt-1">
                <Sword className="text-destructive" size={20} />
                {activeExercise.name}
              </h3>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-muted-foreground uppercase">Séries</span>
              <p className="game-font text-xs text-primary">{activeExercise.completedSets}/{activeExercise.sets}</p>
            </div>
          </div>
          
          {activeExercise.gifUrl && (
            <div className="w-full aspect-video bg-black/60 neon-border border-primary/20 mb-6 overflow-hidden relative group">
              <img 
                src={activeExercise.gifUrl} 
                alt={`Execução do ${activeExercise.name}`}
                className="w-full h-full object-contain opacity-80 group-hover:opacity-100 transition-opacity"
              />
              <div className="absolute top-2 left-2 bg-black/80 text-[8px] px-1.5 py-0.5 border border-primary/40 uppercase font-bold text-primary">
                Modo de Visualização: Técnica
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-black/40 p-3 flex flex-col items-center group relative cursor-pointer" onClick={() => {
              const newWeight = prompt("Evoluir carga (kg):", activeExercise.weight);
              if (newWeight && !isNaN(parseFloat(newWeight))) {
                // We update it locally for the current workout
                const updatedExercises = currentWorkout.exercises.map((ex, idx) => 
                  idx === activeExerciseIndex ? { ...ex, weight: newWeight } : ex
                );
                try {
                  useGameStore.setState({ 
                    currentWorkout: { ...currentWorkout, exercises: updatedExercises } 
                  });
                  toast.success(`Carga de ${activeExercise.name} evoluída para ${newWeight}kg!`);
                } catch (e) {
                  toast.error("Erro ao atualizar carga");
                }
              }
            }}>
              <span className="text-[10px] text-muted-foreground uppercase mb-1">Carga (kg)</span>
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold">{activeExercise.weight}</span>
                <Edit2 size={12} className="text-primary opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <div className="absolute -top-2 bg-primary text-[8px] px-1 font-bold uppercase hidden group-hover:block">Evoluir</div>
            </div>
            <div className="bg-black/40 p-3 flex flex-col items-center">
              <span className="text-[10px] text-muted-foreground uppercase mb-1">Reps</span>
              <span className="text-lg font-bold">{activeExercise.reps}</span>
            </div>
          </div>

          <div className="flex gap-2">
            <button 
              onClick={() => {
                const newName = prompt("Qual o nome do novo exercício?", activeExercise.name);
                if (newName && newName !== activeExercise.name) {
                  // In a real app, this might fetch a new exercise/GIF
                  // Here we just rename it for the session
                  const updatedExercises = currentWorkout.exercises.map((ex, idx) => 
                    idx === activeExerciseIndex ? { ...ex, name: newName, completedSets: 0 } : ex
                  );
                  try {
                    useGameStore.setState({ 
                      currentWorkout: { ...currentWorkout, exercises: updatedExercises } 
                    });
                    toast.info(`${newName} entrou na arena!`);
                  } catch (e) {
                    toast.error("Erro ao substituir exercício");
                  }
                }
              }}
              className="flex-1 bg-secondary p-3 text-[10px] uppercase font-bold flex items-center justify-center gap-2 border border-primary/20"
            >
              <RefreshCcw size={14} /> Substituir
            </button>
            <button 
              onClick={handleCompleteSet}
              disabled={activeExercise.completedSets >= activeExercise.sets}
              className="flex-[2] game-button bg-primary flex items-center justify-center gap-2"
            >
              <CheckCircle size={18} /> CONCLUIR SÉRIE
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          {currentWorkout.exercises.map((ex, idx) => (
            <button 
              key={ex.id}
              onClick={() => setActiveExerciseIndex(idx)}
              className={`flex items-center justify-between p-4 bg-black/20 border-l-4 transition-all ${activeExerciseIndex === idx ? 'border-primary bg-black/40' : 'border-transparent opacity-60'}`}
            >
              <span className="text-xs font-bold uppercase">{ex.name}</span>
              <div className="flex items-center gap-4">
                <span className="text-[10px] text-muted-foreground">{ex.completedSets}/{ex.sets}</span>
                <ChevronRight size={16} />
              </div>
            </button>
          ))}
        </div>

        {canFinish && (
          <div className="mt-8">
            <button 
              onClick={handleFinish}
              className="game-button w-full bg-xp-bar text-black flex items-center justify-center gap-2"
            >
              <Trophy size={20} /> FINALIZAR BATALHA
            </button>
          </div>
        )}
      </main>

      {restTimer > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm">
          <div className="bg-card p-8 neon-border flex flex-col items-center gap-6 animate-in zoom-in-95 duration-200">
            <h3 className="game-font text-xl text-energy">RESTAURAÇÃO...</h3>
            <div className="relative w-32 h-32 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90">
                <circle 
                  cx="64" cy="64" r="60" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="8" 
                  className="text-black/40"
                />
                <circle 
                  cx="64" cy="64" r="60" 
                  fill="none" 
                  stroke="currentColor" 
                  strokeWidth="8" 
                  strokeDasharray={377}
                  strokeDashoffset={377 * (1 - restTimer/60)}
                  className="text-energy transition-all duration-1000 linear"
                />
              </svg>
              <span className="absolute game-font text-2xl">{restTimer}s</span>
            </div>
            <button 
              onClick={() => setRestTimer(0)}
              className="text-xs uppercase font-bold text-muted-foreground hover:text-white"
            >
              Pular Descanso
            </button>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
}


