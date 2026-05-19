import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useGameStore } from "../lib/store";
import { useState, useEffect } from "react";
import { ArrowRight, ArrowLeft, Dumbbell, Target, Ruler, Weight, Edit2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/onboarding")({
  component: Onboarding,
});

function Onboarding() {
  const [step, setStep] = useState(1);
  const { completeSetup, heroName, userStats, setupCompleted } = useGameStore();
  const navigate = useNavigate();

  // If already setup, don't allow re-entry or at least pre-fill
  useEffect(() => {
    if (setupCompleted) {
      navigate({ to: "/" });
    }
  }, [setupCompleted, navigate]);

  const [formData, setFormData] = useState({
    weight: userStats?.weight?.toString() || "",
    height: userStats?.height?.toString() || "",
    goal: userStats?.goal || "",
    currentLoadData: {
      benchPress: userStats?.currentLoadData?.benchPress || "",
      squat: userStats?.currentLoadData?.squat || "",
      deadlift: userStats?.currentLoadData?.deadlift || "",
    }
  });

  const goals = [
    { id: "lose", label: "Emagrecer", icon: "🔥" },
    { id: "gain", label: "Ganhar Massa", icon: "💪" },
    { id: "maintain", label: "Manter Peso", icon: "⚖️" },
  ];

  const handleNext = () => {
    if (step === 1 && (!formData.weight || !formData.height)) {
      toast.error("Preencha seus dados de explorador!");
      return;
    }
    if (step === 2 && !formData.goal) {
      toast.error("Escolha um objetivo para sua jornada!");
      return;
    }
    if (step < 3) setStep(step + 1);
    else finishSetup();
  };

  const finishSetup = async () => {
    await completeSetup({
      weight: parseFloat(formData.weight),
      height: parseFloat(formData.height),
      goal: formData.goal,
      currentLoadData: formData.currentLoadData,
    });
    toast.success("Jornada iniciada, Herói!");
    navigate({ to: "/" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-background p-6">
      <div className="flex-1 flex flex-col justify-center max-w-md mx-auto w-full">
        <header className="mb-8 text-center">
          <h1 className="game-font text-xl text-primary mb-2">Criação de Personagem</h1>
          <p className="text-xs text-muted-foreground uppercase tracking-widest">Passo {step} de 3</p>
          <div className="flex gap-1 mt-4 justify-center">
            {[1, 2, 3].map(i => (
              <div key={i} className={`h-1 w-8 ${step >= i ? 'bg-primary' : 'bg-secondary'}`} />
            ))}
          </div>
        </header>

        <main className="bg-card/50 p-6 neon-border">
          {step === 1 && (
            <div className="space-y-6">
              <h2 className="text-sm uppercase font-bold text-primary flex items-center gap-2">
                <Ruler size={16} /> Dimensões do Herói
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] uppercase text-muted-foreground mb-1 block">Peso (kg)</label>
                  <input 
                    type="number" 
                    value={formData.weight}
                    onChange={e => setFormData({...formData, weight: e.target.value})}
                    placeholder="Ex: 80"
                    className="w-full bg-black/40 border border-primary/30 p-3 outline-none focus:border-primary"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase text-muted-foreground mb-1 block">Altura (cm)</label>
                  <input 
                    type="number" 
                    value={formData.height}
                    onChange={e => setFormData({...formData, height: e.target.value})}
                    placeholder="Ex: 180"
                    className="w-full bg-black/40 border border-primary/30 p-3 outline-none focus:border-primary"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <h2 className="text-sm uppercase font-bold text-primary flex items-center gap-2">
                <Target size={16} /> Qual sua Missão?
              </h2>
              <div className="grid gap-3">
                {goals.map(g => (
                  <button
                    key={g.id}
                    onClick={() => setFormData({...formData, goal: g.id})}
                    className={`p-4 border transition-all flex items-center justify-between ${formData.goal === g.id ? 'border-primary bg-primary/10' : 'border-primary/20 bg-black/20'}`}
                  >
                    <span className="text-sm font-bold uppercase">{g.label}</span>
                    <span className="text-xl">{g.icon}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <h2 className="text-sm uppercase font-bold text-primary flex items-center gap-2">
                <Dumbbell size={16} /> Cargas Atuais (kg)
              </h2>
              <p className="text-[10px] text-muted-foreground italic">Informe o peso que você usa atualmente para os exercícios base (total com barra):</p>
              <div className="space-y-4">
                <div>
                  <label className="text-[10px] uppercase text-muted-foreground mb-1 block">Supino Reto</label>
                  <input 
                    type="number" 
                    value={formData.currentLoadData.benchPress}
                    onChange={e => setFormData({
                      ...formData, 
                      currentLoadData: { ...formData.currentLoadData, benchPress: e.target.value }
                    })}
                    placeholder="Ex: 40"
                    className="w-full bg-black/40 border border-primary/30 p-3 outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase text-muted-foreground mb-1 block">Agachamento</label>
                  <input 
                    type="number" 
                    value={formData.currentLoadData.squat}
                    onChange={e => setFormData({
                      ...formData, 
                      currentLoadData: { ...formData.currentLoadData, squat: e.target.value }
                    })}
                    placeholder="Ex: 60"
                    className="w-full bg-black/40 border border-primary/30 p-3 outline-none"
                  />
                </div>
              </div>
            </div>
          )}
        </main>

        <footer className="mt-8 flex gap-4">
          {step > 1 && (
            <button 
              onClick={() => setStep(step - 1)}
              className="flex-1 bg-secondary p-4 flex items-center justify-center gap-2 font-bold uppercase text-xs"
            >
              <ArrowLeft size={16} /> Voltar
            </button>
          )}
          <button 
            onClick={handleNext}
            className="flex-[2] game-button bg-primary flex items-center justify-center gap-2"
          >
            {step === 3 ? 'FINALIZAR' : 'PRÓXIMO'} <ArrowRight size={16} />
          </button>
        </footer>
      </div>
    </div>
  );
}
