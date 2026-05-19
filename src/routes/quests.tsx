import { createFileRoute } from "@tanstack/react-router";
import { Header, BottomNav } from "../components/Navigation";
import { ScrollText, CheckCircle2, Circle, Camera, Loader2, Upload } from "lucide-react";
import { useGameStore } from "../lib/store";
import { useState, useEffect } from "react";
import { supabase } from "../integrations/supabase/client";
import { toast } from "sonner";

export const Route = createFileRoute("/quests")({
  component: QuestsScreen,
});

function QuestsScreen() {
  const { quests, updateQuestProgress, syncProfile } = useGameStore();
  const [uploading, setUploading] = useState<number | null>(null);

  const initialQuests = [
    { id: 1, title: "Foto do Hidratante Sagrado (2L Água)", xp: 20, progress: 0, goal: 1, type: "Daily", needsProof: true, description: "Envie uma foto da sua garrafa de água para provar sua hidratação." },
    { id: 2, title: "Complete o Treino do dia", xp: 50, progress: 0, goal: 1, type: "Daily" },
    { id: 3, title: "Gere 5.000kg de volume total", xp: 200, progress: 1200, goal: 5000, type: "Weekly" },
    { id: 4, title: "Treine Pernas antes de Quinta", xp: 150, progress: 0, goal: 1, type: "Weekly" },
    { id: 5, title: "Mestre do Agachamento", xp: 500, progress: 45, goal: 100, type: "Epic", description: "Complete 100 sets acumulados" },
  ];

  useEffect(() => {
    if (quests.length === 0) {
      useGameStore.setState({ quests: initialQuests });
    }
  }, [quests]);

  const handleImageUpload = async (questId: number, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploading(questId);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Não autenticado");

      const fileExt = file.name.split('.').pop();
      const filePath = `${session.user.id}/${questId}-${Math.random()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('quest-proofs')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from('quest-proofs')
        .getPublicUrl(filePath);

      if (!publicUrlData?.publicUrl) throw new Error("Erro ao gerar URL da imagem");

      await updateQuestProgress(questId, 1, publicUrlData.publicUrl);
      toast.success("Missão concluída! Prova enviada.");
    } catch (error: any) {
      toast.error("Erro ao enviar imagem: " + error.message);
    } finally {
      setUploading(null);
    }
  };

  return (
    <div className="min-h-screen pt-32 pb-24 px-4 bg-background">
      <Header />
      <main className="max-w-md mx-auto">
        <h2 className="game-font text-xs text-primary mb-6 uppercase">Mural de Missões</h2>
        
        <div className="flex flex-col gap-4">
          {['Daily', 'Weekly', 'Epic'].map((type) => (
            <div key={type} className="flex flex-col gap-2">
              <h3 className="text-[10px] font-bold text-muted-foreground uppercase ml-1">{type === 'Epic' ? 'Missões Épicas' : type === 'Daily' ? 'Diárias' : 'Semanais'}</h3>
              {quests.filter(q => q.type === type).map((quest) => (
                <div key={quest.id} className="bg-card/50 neon-border p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex gap-3">
                      <div className="mt-1">
                        {quest.progress >= quest.goal ? 
                          <CheckCircle2 className="text-xp-bar" size={18} /> : 
                          <Circle className="text-muted-foreground" size={18} />
                        }
                      </div>
                      <div>
                        <p className="text-xs font-bold uppercase">{quest.title}</p>
                        {quest.description && <p className="text-[10px] text-muted-foreground mt-1">{quest.description}</p>}
                      </div>
                    </div>
                    <span className="text-[10px] text-gold font-bold">+{quest.xp} XP</span>
                  </div>
                  
                  <div className="mt-3">
                    <div className="flex justify-between items-center text-[8px] uppercase font-bold mb-1">
                      <span>Progresso</span>
                      <div className="flex items-center gap-2">
                        {quest.needsProof && quest.progress < quest.goal && (
                          <label className="flex items-center gap-1 text-primary cursor-pointer hover:opacity-80">
                            {uploading === quest.id ? (
                              <Loader2 size={10} className="animate-spin" />
                            ) : (
                              <Camera size={10} />
                            )}
                            <span>Enviar Prova</span>
                            <input 
                              type="file" 
                              className="hidden" 
                              accept="image/*" 
                              onChange={(e) => handleImageUpload(quest.id, e)}
                              disabled={!!uploading}
                            />
                          </label>
                        )}
                        <span>{quest.progress} / {quest.goal}</span>
                      </div>
                    </div>
                    <div className="w-full h-1.5 bg-black/40">
                      <div 
                        className="h-full bg-energy" 
                        style={{ width: `${Math.min(100, (quest.progress / quest.goal) * 100)}%` }} 
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
