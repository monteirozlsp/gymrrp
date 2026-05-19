import { createFileRoute, Link } from "@tanstack/react-router";
import { Sword, Zap, Trophy, Shield, ArrowRight, Play, CheckCircle, ScrollText } from "lucide-react";

export const Route = createFileRoute("/landing")({
  component: LandingPage,
});

function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {/* Hero Section */}
      <header className="relative py-20 px-6 flex flex-col items-center justify-center text-center overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary rounded-full blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-destructive rounded-full blur-[120px]" />
        </div>

        <div className="z-10 animate-in fade-in slide-in-from-bottom-8 duration-1000">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-[10px] uppercase font-bold tracking-widest mb-6">
            <Zap size={12} className="animate-pulse" />
            O Futuro do Fitness chegou
          </div>
          <h1 className="game-font text-4xl md:text-6xl text-primary mb-6 leading-tight">
            TRANSFORME SEU TREINO EM UMA <span className="text-white underline decoration-primary decoration-4">EPIC QUEST</span>
          </h1>
          <p className="text-muted-foreground text-sm md:text-base max-w-xl mx-auto mb-10 uppercase tracking-wide leading-relaxed">
            Ganhe XP, suba de nível e conquiste territórios. O GymRPG utiliza gamificação e IA para garantir que você nunca mais perca a consistência.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/login" className="game-button bg-primary px-8 py-4 text-sm flex items-center justify-center gap-2 group">
              INICIAR JORNADA <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <a href="#features" className="bg-secondary/50 backdrop-blur-sm border border-primary/20 hover:border-primary/50 transition-colors px-8 py-4 text-xs uppercase font-bold flex items-center justify-center">
              CONHECER O SISTEMA
            </a>
          </div>
        </div>

        {/* Mockup Preview */}
        <div className="mt-20 relative z-10 max-w-4xl mx-auto w-full px-4 animate-in fade-in zoom-in-95 duration-1000 delay-300">
          <div className="neon-border bg-card/40 aspect-[16/9] md:aspect-[21/9] flex items-center justify-center overflow-hidden">
             <div className="flex flex-col items-center gap-4 text-primary/40">
                <Sword size={64} className="animate-bounce" />
                <span className="game-font text-xs uppercase">Preview da Arena de Batalha</span>
             </div>
          </div>
          <div className="absolute -bottom-6 -left-6 hidden md:block bg-secondary p-4 neon-border animate-bounce duration-[3000ms]">
            <div className="flex items-center gap-3">
              <Trophy className="text-gold" />
              <div>
                <p className="text-[10px] text-muted-foreground uppercase font-bold">Última Conquista</p>
                <p className="text-xs font-bold uppercase">Mestre do Supino</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Features Grid */}
      <section id="features" className="py-24 px-6 bg-secondary/20">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="game-font text-2xl text-primary mb-4">SISTEMA DE JOGO</h2>
            <p className="text-xs text-muted-foreground uppercase tracking-widest">Recursos projetados para sua evolução</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <FeatureCard 
              icon={<Shield className="text-primary" size={32} />}
              title="Arena com IA"
              description="Treinos gerados dinamicamente pelo nosso Oráculo de IA, adaptados ao seu peso, altura e evolução constante."
            />
            <FeatureCard 
              icon={<Trophy className="text-gold" size={32} />}
              title="Ranking da Guilda"
              description="Compita com outros guerreiros. Suba no ranking global e mostre quem é o herói mais consistente da região."
            />
            <FeatureCard 
              icon={<ScrollText className="text-energy" size={32} />}
              title="Missões Diárias"
              description="Provas reais. Envie fotos de suas missões (como beber água ou treinar) e seja recompensado com XP e FitCoins."
            />
          </div>
        </div>
      </section>

      {/* Social Proof / Stats */}
      <section className="py-20 px-6 border-y border-primary/10">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <Stat value="10k+" label="Guerreiros Ativos" />
          <Stat value="500k+" label="Kgs Levantados" />
          <Stat value="98%" label="Taxa de Retenção" />
          <Stat value="LVL 100" label="Nível Máximo" />
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-6 text-center">
        <div className="max-w-2xl mx-auto neon-border bg-card/50 p-12 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5">
             <Sword size={200} />
          </div>
          <h2 className="game-font text-3xl mb-6">PRONTO PARA O PRÓXIMO NÍVEL?</h2>
          <p className="text-sm text-muted-foreground mb-10 uppercase">
            A consistência é a arma mais poderosa de um herói. Comece sua jornada hoje gratuitamente.
          </p>
          <Link to="/login" className="game-button bg-primary px-12 py-5 text-sm inline-flex items-center gap-2">
            CRIAR MEU PERSONAGEM <Play size={16} fill="currentColor" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-primary/10 text-center">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Sword className="text-primary" size={20} />
          <span className="game-font text-sm">GYMRPG</span>
        </div>
        <p className="text-[10px] text-muted-foreground uppercase tracking-widest">
          &copy; 2026 GYMRPG - Desenvolvido para os Fortes
        </p>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) {
  return (
    <div className="bg-card/40 p-8 border border-primary/10 hover:border-primary/40 transition-all hover:-translate-y-1 group">
      <div className="mb-6 group-hover:scale-110 transition-transform">{icon}</div>
      <h3 className="game-font text-sm text-white mb-4">{title}</h3>
      <p className="text-xs text-muted-foreground leading-relaxed uppercase tracking-wide">
        {description}
      </p>
    </div>
  );
}

function Stat({ value, label }: { value: string, label: string }) {
  return (
    <div>
      <p className="game-font text-2xl text-primary mb-1">{value}</p>
      <p className="text-[10px] text-muted-foreground uppercase font-bold tracking-tighter">{label}</p>
    </div>
  );
}
