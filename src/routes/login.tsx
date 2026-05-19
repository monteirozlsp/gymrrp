import { createFileRoute, useNavigate, Link, Redirect } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "../integrations/supabase/client";
import { lovable } from "../integrations/lovable/index";
import { Sword, Mail, Lock, User, Github } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  component: LoginScreen,
});

function LoginScreen() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        toast.success("Bem-vindo de volta, guerreiro!");
      } else {
        const { data: signUpData, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              display_name: displayName,
            },
          },
        });
        if (error) throw error;
        
        // Explicitly upsert profile if not created by trigger to avoid race conditions
        if (signUpData.user) {
          await supabase.from('profiles').upsert({
            id: signUpData.user.id,
            hero_name: displayName,
            avatar_url: `https://api.dicebear.com/7.x/avataaars/svg?seed=${displayName}`,
          });
        }

        toast.success("Cadastro realizado! Jornada iniciada.");
      }
      navigate({ to: "/" });
    } catch (error: any) {
      toast.error(error.message || "Erro na autenticação");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    
    if (result.error) {
      toast.error("Erro ao entrar com Google");
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
        <div className="absolute top-10 left-10 w-64 h-64 bg-primary rounded-full blur-[100px]" />
        <div className="absolute bottom-10 right-10 w-64 h-64 bg-destructive rounded-full blur-[100px]" />
      </div>

      <div className="w-full max-w-md bg-card/50 neon-border p-8 relative z-10 backdrop-blur-md">
        <div className="flex flex-col items-center gap-4 mb-8">
          <div className="w-16 h-16 bg-secondary flex items-center justify-center neon-border animate-pulse">
            <Sword size={32} className="text-primary" />
          </div>
          <h1 className="game-font text-xl text-primary text-center">GYMRPG</h1>
          <p className="text-[10px] text-muted-foreground uppercase font-bold">O Jogo da Consistência</p>
        </div>

        <form onSubmit={handleAuth} className="flex flex-col gap-4">
          {!isLogin && (
            <div className="flex flex-col gap-1">
              <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Nome de Herói</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                <input 
                  type="text" 
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Ex: OgresSlayer"
                  required
                  className="w-full bg-black/40 border border-primary/20 p-3 pl-10 focus:border-primary outline-none transition-colors text-sm"
                />
              </div>
            </div>
          )}

          <div className="flex flex-col gap-1">
            <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">E-mail</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                required
                className="w-full bg-black/40 border border-primary/20 p-3 pl-10 focus:border-primary outline-none transition-colors text-sm"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] uppercase font-bold text-muted-foreground ml-1">Senha</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full bg-black/40 border border-primary/20 p-3 pl-10 focus:border-primary outline-none transition-colors text-sm"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="game-button w-full bg-primary mt-4 flex items-center justify-center gap-2"
          >
            {loading ? "CARREGANDO..." : isLogin ? "ENTRAR NA GUILDA" : "CRIAR HERÓI"}
          </button>
        </form>

        <div className="flex items-center gap-4 my-6">
          <div className="flex-1 h-px bg-primary/20" />
          <span className="text-[10px] uppercase text-muted-foreground">Ou</span>
          <div className="flex-1 h-px bg-primary/20" />
        </div>

        <button 
          onClick={handleGoogleLogin}
          className="w-full bg-secondary py-3 flex items-center justify-center gap-2 border border-primary/20 hover:bg-black/40 transition-colors uppercase font-bold text-xs"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
            <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          Entrar com Google
        </button>

        <p className="text-center mt-6 text-xs">
          {isLogin ? "¿Novo por aqui?" : "¿Já possui um herói?"}{" "}
          <button 
            onClick={() => setIsLogin(!isLogin)}
            className="text-primary font-bold hover:underline"
          >
            {isLogin ? "Cadastre-se" : "Entre agora"}
          </button>
        </p>

        <div className="mt-8 pt-6 border-t border-primary/10 text-center">
          <Link to="/landing" className="text-[10px] uppercase font-bold text-muted-foreground hover:text-primary transition-colors">
            Voltar para a Página Inicial
          </Link>
        </div>
      </div>
    </div>
  );
}
