import { useGameStore } from "../lib/store";
import { Zap, Trophy, Coins, MapPin, Sword, ScrollText, LogOut, Edit2, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { supabase } from "../integrations/supabase/client";
import { toast } from "sonner";

export function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-secondary border-t-2 border-primary flex justify-around items-center p-2 pb-6 z-50">
      <Link to="/" className="flex flex-col items-center gap-1 text-muted-foreground [&.active]:text-primary transition-colors">
        <Sword size={24} />
        <span className="text-[10px] uppercase font-bold">Guilda</span>
      </Link>
      <Link to="/map" className="flex flex-col items-center gap-1 text-muted-foreground [&.active]:text-primary transition-colors">
        <MapPin size={24} />
        <span className="text-[10px] uppercase font-bold">Mapa</span>
      </Link>
      <Link to="/quests" className="flex flex-col items-center gap-1 text-muted-foreground [&.active]:text-primary transition-colors">
        <ScrollText size={24} />
        <span className="text-[10px] uppercase font-bold">Missões</span>
      </Link>
      <Link to="/ranking" className="flex flex-col items-center gap-1 text-muted-foreground [&.active]:text-primary transition-colors">
        <Trophy size={24} />
        <span className="text-[10px] uppercase font-bold">Ranking</span>
      </Link>
      <Link to="/shop" className="flex flex-col items-center gap-1 text-muted-foreground [&.active]:text-primary transition-colors">
        <Coins size={24} />
        <span className="text-[10px] uppercase font-bold">Loja</span>
      </Link>
    </nav>
  );
}

export function Header() {
  const { level, xp, maxXp, fitCoins, streak, heroName, avatarUrl, updateHeroName, isAdmin } = useGameStore();
  const xpPercentage = (xp / maxXp) * 100;
  const navigate = useNavigate();
  const [isEditingName, setIsEditingName] = useState(false);
  const [tempName, setTempName] = useState(heroName);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.info("Até a próxima, herói!");
    navigate({ to: "/login" });
  };

  const handleSaveName = async () => {
    if (tempName.trim()) {
      setIsEditingName(false);
      await updateHeroName(tempName.trim());
      toast.success("Nome de herói atualizado!");
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 bg-background/80 backdrop-blur-md p-4 z-50 border-b border-primary/20">
      <div className="flex justify-between items-center mb-2">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-secondary neon-border flex items-center justify-center relative overflow-hidden group">
            {avatarUrl ? (
              <img 
                src={avatarUrl} 
                alt="Avatar" 
                className="w-full h-full object-cover transition-transform group-hover:scale-110" 
              />
            ) : (
              <span className="game-font text-xs">LV</span>
            )}
            <span className="absolute -bottom-1 -right-1 bg-primary text-[9px] px-1 font-bold z-10 border border-secondary">{level}</span>
          </div>
          <div className="flex flex-col gap-0.5">
            {isEditingName ? (
              <div className="flex items-center gap-1">
                <input 
                  type="text" 
                  value={tempName}
                  onChange={(e) => setTempName(e.target.value)}
                  className="bg-black/40 border border-primary/40 text-[10px] px-1 py-0.5 uppercase font-bold w-24 outline-none"
                  autoFocus
                />
                <button onClick={handleSaveName} className="text-xp-bar text-[10px] font-bold">OK</button>
              </div>
            ) : (
              <span 
                className="text-xs uppercase font-bold tracking-wider cursor-pointer hover:text-primary transition-colors flex items-center gap-1"
                onClick={() => {
                  setTempName(heroName);
                  setIsEditingName(true);
                }}
              >
                {heroName}
              </span>
            )}
            <div className="flex items-center gap-2">
              <Zap size={14} className="text-energy animate-pulse" />
              <span className="text-[10px] font-bold">STREAK: {streak}d</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex flex-col items-end gap-1">
            <div className="flex items-center gap-1 text-gold">
              <Coins size={16} />
              <span className="game-font text-xs">{fitCoins}</span>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="p-2 text-muted-foreground hover:text-destructive transition-colors"
            title="Sair"
          >
            <LogOut size={20} />
          </button>
          {isAdmin && (
            <button 
              onClick={() => navigate({ to: "/admin" })}
              className="p-2 text-primary hover:text-primary/80 transition-colors"
              title="Admin"
            >
              <ShieldAlert size={20} />
            </button>
          )}
        </div>
      </div>
      <div className="xp-progress">
        <div 
          className="xp-progress-fill" 
          style={{ width: `${xpPercentage}%` }}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-[9px] font-bold drop-shadow-md">{xp} / {maxXp} XP</span>
        </div>
      </div>
    </header>
  );
}

