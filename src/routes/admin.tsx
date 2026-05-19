import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useGameStore } from "@/lib/store";
import { 
  Users, 
  Settings, 
  ShieldAlert, 
  Search, 
  TrendingUp, 
  LayoutDashboard,
  Dumbbell,
  Swords,
  ShoppingBag,
  Trophy,
  Plus,
  ArrowUpRight,
  Filter,
  MoreVertical,
  Activity,
  DollarSign,
  Edit,
  Trash2,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/admin")({
  component: AdminDashboard,
});

function AdminDashboard() {
  const isAdmin = useGameStore((state) => state.isAdmin);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("overview");
  const [users, setUsers] = useState<any[]>([]);
  const [exercises, setExercises] = useState<any[]>([]);
  const [quests, setQuests] = useState<any[]>([]);
  const [shopItems, setShopItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentEdit, setCurrentEdit] = useState<any>(null);

  useEffect(() => {
    if (!isAdmin) {
      navigate({ to: "/" });
      return;
    }
    fetchAllData();
  }, [isAdmin]);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [usersRes, exercisesRes, questsRes, shopRes] = await Promise.all([
        supabase.from("profiles").select("*").order("created_at", { ascending: false }),
        supabase.from("exercises").select("*").order("name"),
        supabase.from("quests").select("*").order("created_at", { ascending: false }),
        supabase.from("shop_items").select("*").order("created_at", { ascending: false })
      ]);

      if (usersRes.data) setUsers(usersRes.data);
      if (exercisesRes.data) setExercises(exercisesRes.data);
      if (questsRes.data) setQuests(questsRes.data);
      if (shopRes.data) setShopItems(shopRes.data);
    } catch (error) {
      toast.error("Erro ao carregar dados do painel");
    }
    setLoading(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const formData = new FormData(e.target as HTMLFormElement);
    
    if (activeTab === 'exercises') {
      const data = {
        name: formData.get("name") as string,
        primary_muscle_group: formData.get("muscle") as string,
        equipment: formData.get("equipment") as string,
      };
      const { error } = currentEdit?.id 
        ? await supabase.from("exercises").update(data).eq("id", currentEdit.id)
        : await supabase.from("exercises").insert([data]);
      if (error) toast.error("Erro ao salvar exercício");
      else toast.success("Sucesso!");
    } else if (activeTab === 'quests') {
      const data = {
        title: formData.get("name") as string,
        description: formData.get("description") as string,
        type: formData.get("type") as any,
        status: formData.get("status") as any,
        xp_reward: parseInt(formData.get("xp") as string),
        fitcoin_reward: parseInt(formData.get("coins") as string),
      };
      const { error } = currentEdit?.id 
        ? await supabase.from("quests").update(data).eq("id", currentEdit.id)
        : await supabase.from("quests").insert([data]);
      if (error) toast.error("Erro ao salvar missão");
      else toast.success("Sucesso!");
    } else if (activeTab === 'shop') {
      const data = {
        name: formData.get("name") as string,
        category: formData.get("category") as any,
        price_fitcoins: parseInt(formData.get("price") as string),
        description: formData.get("description") as string,
      };
      const { error } = currentEdit?.id 
        ? await supabase.from("shop_items").update(data).eq("id", currentEdit.id)
        : await supabase.from("shop_items").insert([data]);
      if (error) toast.error("Erro ao salvar item");
      else toast.success("Sucesso!");
    }

    setIsModalOpen(false);
    fetchAllData();
  };

  const handleDelete = async (table: any, id: string) => {
    if (!confirm("Tem certeza?")) return;
    const { error } = await supabase.from(table).delete().eq("id", id);
    if (error) toast.error("Erro ao deletar");
    else {
      toast.success("Deletado com sucesso");
      fetchAllData();
    }
  };

  if (!isAdmin) return null;

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 flex">
      {/* Sidebar */}
      <aside className="w-64 bg-zinc-950 border-r border-zinc-800 p-6 flex flex-col gap-8">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded flex items-center justify-center">
            <ShieldAlert className="w-5 h-5 text-black" />
          </div>
          <span className="game-font text-[10px] tracking-widest text-primary">GAME MASTER</span>
        </div>

        <nav className="flex flex-col gap-2">
          <NavButton active={activeTab === "overview"} onClick={() => setActiveTab("overview")} icon={<LayoutDashboard size={18} />} label="Visão Geral" />
          <NavButton active={activeTab === "players"} onClick={() => setActiveTab("players")} icon={<Users size={18} />} label="Jogadores" />
          <NavButton active={activeTab === "exercises"} onClick={() => setActiveTab("exercises")} icon={<Dumbbell size={18} />} label="Exercícios" />
          <NavButton active={activeTab === "quests"} onClick={() => setActiveTab("quests")} icon={<Swords size={18} />} label="Missões" />
          <NavButton active={activeTab === "shop"} onClick={() => setActiveTab("shop")} icon={<ShoppingBag size={18} />} label="Loja" />
          <NavButton active={activeTab === "leagues"} onClick={() => setActiveTab("leagues")} icon={<Trophy size={18} />} label="Ligas" />
        </nav>

        <div className="mt-auto">
          <Button variant="outline" className="w-full border-zinc-800 hover:bg-zinc-900" onClick={() => navigate({ to: "/" })}>
            Sair do Painel
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="mb-8 flex justify-between items-end">
          <div>
            <h2 className="text-sm text-zinc-500 uppercase tracking-[0.2em] font-medium">GM Control Room</h2>
            <h1 className="text-3xl font-bold mt-1 capitalize">
              {activeTab === 'overview' ? 'Visão Geral' : 
               activeTab === 'players' ? 'Gestão de Jogadores' :
               activeTab === 'exercises' ? 'Banco de Exercícios' :
               activeTab === 'quests' ? 'Central de Missões' : 
               activeTab === 'shop' ? 'Economia da Loja' : 'Monitor de Ligas'}
            </h1>
          </div>
          <div className="flex gap-3">
            {activeTab !== 'overview' && activeTab !== 'leagues' && activeTab !== 'players' && (
              <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-primary text-black hover:bg-primary/90" onClick={() => setCurrentEdit(null)}>
                    <Plus className="w-4 h-4 mr-2" /> Novo Registro
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-zinc-950 border-zinc-800 text-white">
                  <DialogHeader>
                    <DialogTitle>
                      {currentEdit ? 'Editar' : 'Novo'} {
                        activeTab === 'exercises' ? 'Exercício' : 
                        activeTab === 'quests' ? 'Missão' : 'Item da Loja'
                      }
                    </DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSave} className="space-y-4 pt-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">{activeTab === 'quests' ? 'Título' : 'Nome'}</Label>
                      <Input id="name" name="name" defaultValue={currentEdit?.name || currentEdit?.title} className="bg-zinc-900 border-zinc-800" required />
                    </div>
                    {activeTab === 'exercises' && (
                      <>
                        <div className="space-y-2">
                          <Label htmlFor="muscle">Grupo Muscular</Label>
                          <Input id="muscle" name="muscle" defaultValue={currentEdit?.primary_muscle_group} className="bg-zinc-900 border-zinc-800" required />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="equipment">Equipamento</Label>
                          <Input id="equipment" name="equipment" defaultValue={currentEdit?.equipment} className="bg-zinc-900 border-zinc-800" />
                        </div>
                      </>
                    )}
                    {activeTab === 'quests' && (
                      <>
                        <div className="space-y-2">
                          <Label htmlFor="description">Descrição</Label>
                          <Textarea id="description" name="description" defaultValue={currentEdit?.description} className="bg-zinc-900 border-zinc-800" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="type">Tipo</Label>
                            <Select name="type" defaultValue={currentEdit?.type || "Diária"}>
                              <SelectTrigger className="bg-zinc-900 border-zinc-800">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent className="bg-zinc-900 border-zinc-800 text-white">
                                <SelectItem value="Diária">Diária</SelectItem>
                                <SelectItem value="Semanal">Semanal</SelectItem>
                                <SelectItem value="Épica">Épica</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="status">Status</Label>
                            <Select name="status" defaultValue={currentEdit?.status || "Ativa"}>
                              <SelectTrigger className="bg-zinc-900 border-zinc-800">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent className="bg-zinc-900 border-zinc-800 text-white">
                                <SelectItem value="Ativa">Ativa</SelectItem>
                                <SelectItem value="Rascunho">Rascunho</SelectItem>
                                <SelectItem value="Arquivada">Arquivada</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="xp">Recompensa XP</Label>
                            <Input id="xp" name="xp" type="number" defaultValue={currentEdit?.xp_reward || 0} className="bg-zinc-900 border-zinc-800" required />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="coins">Recompensa Coins</Label>
                            <Input id="coins" name="coins" type="number" defaultValue={currentEdit?.fitcoin_reward || 0} className="bg-zinc-900 border-zinc-800" required />
                          </div>
                        </div>
                      </>
                    )}
                    {activeTab === 'shop' && (
                      <>
                        <div className="space-y-2">
                          <Label htmlFor="description">Descrição</Label>
                          <Textarea id="description" name="description" defaultValue={currentEdit?.description} className="bg-zinc-900 border-zinc-800" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="category">Categoria</Label>
                            <Select name="category" defaultValue={currentEdit?.category || "Tema"}>
                              <SelectTrigger className="bg-zinc-900 border-zinc-800">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent className="bg-zinc-900 border-zinc-800 text-white">
                                <SelectItem value="Tema">Tema</SelectItem>
                                <SelectItem value="Avatar">Avatar</SelectItem>
                                <SelectItem value="Emblema">Emblema</SelectItem>
                                <SelectItem value="Cupom">Cupom</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="price">Preço (FitCoins)</Label>
                            <Input id="price" name="price" type="number" defaultValue={currentEdit?.price_fitcoins || 0} className="bg-zinc-900 border-zinc-800" required />
                          </div>
                        </div>
                      </>
                    )}
                    <DialogFooter>
                      <Button type="submit" className="bg-primary text-black hover:bg-primary/90 w-full">Salvar</Button>
                    </DialogFooter>
                  </form>
                </DialogContent>
              </Dialog>
            )}
          </div>
        </header>

        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <StatsCard title="Jogadores Ativos" value={users.length} subValue="+12% vs mês anterior" icon={<Users className="text-blue-500" />} />
              <StatsCard title="Treinos Hoje" value="142" subValue="Pico às 18:00" icon={<Activity className="text-green-500" />} />
              <StatsCard title="FitCoins em Giro" value="12.4k" subValue="8.2k gastos em itens" icon={<DollarSign className="text-yellow-500" />} />
              <StatsCard title="XP Total Gerado" value="840k" subValue="Média 4.2k por usuário" icon={<TrendingUp className="text-purple-500" />} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-zinc-950 border-zinc-800">
                <CardHeader>
                  <CardTitle className="text-lg">Distribuição de Nível</CardTitle>
                  <CardDescription>Curva de progressão dos heróis</CardDescription>
                </CardHeader>
                <CardContent className="h-[300px] flex items-end gap-2 px-6">
                  {[40, 70, 45, 90, 65, 30, 20].map((h, i) => (
                    <div key={i} className="flex-1 bg-primary/20 hover:bg-primary/40 transition-colors relative group" style={{ height: `${h}%` }}>
                      <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-zinc-800 text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                        {h} users
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="bg-zinc-950 border-zinc-800">
                <CardHeader>
                  <CardTitle className="text-lg">Atividade Recente</CardTitle>
                  <CardDescription>Logs em tempo real do sistema</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { user: "Guerreiro01", action: "completou treino de Peito", time: "2 min ago" },
                      { user: "IronLady", action: "subiu para o Nível 15", time: "15 min ago" },
                      { user: "He-Man", action: "comprou item 'Aura Azul'", time: "1h ago" },
                      { user: "Xena", action: "entrou na Liga de Prata", time: "2h ago" },
                    ].map((log, i) => (
                      <div key={i} className="flex items-center justify-between py-2 border-b border-zinc-900 last:border-0">
                        <div className="flex gap-3 items-center">
                          <div className="w-2 h-2 rounded-full bg-primary" />
                          <span className="text-sm"><span className="font-bold text-primary">{log.user}</span> {log.action}</span>
                        </div>
                        <span className="text-xs text-zinc-500">{log.time}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {activeTab === "players" && (
          <Card className="bg-zinc-950 border-zinc-800">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Jogadores</CardTitle>
                <CardDescription>Gerencie atributos e status dos heróis</CardDescription>
              </div>
              <div className="flex gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                  <Input 
                    placeholder="Buscar herói..." 
                    className="pl-10 bg-zinc-900 border-zinc-800 w-64"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <Button variant="outline" className="border-zinc-800"><Filter className="w-4 h-4 mr-2" /> Filtros</Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader className="bg-zinc-900/50">
                  <TableRow className="border-zinc-800">
                    <TableHead>Herói</TableHead>
                    <TableHead>Nível</TableHead>
                    <TableHead>XP</TableHead>
                    <TableHead>FitCoins</TableHead>
                    <TableHead>Streak</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.filter(u => u.hero_name?.toLowerCase().includes(search.toLowerCase())).map((user) => (
                    <TableRow key={user.id} className="border-zinc-800 hover:bg-zinc-900/30">
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded bg-zinc-800 flex items-center justify-center text-xs">
                            {user.hero_name?.[0] || 'U'}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-primary">{user.hero_name}</p>
                            <p className="text-[10px] text-zinc-500">{user.display_name}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell><Badge variant="outline" className="border-zinc-700 bg-zinc-900">LVL {user.level}</Badge></TableCell>
                      <TableCell className="text-xs text-zinc-400 font-mono">{user.xp}</TableCell>
                      <TableCell className="text-xs text-yellow-500 font-mono">{user.fit_coins}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-xs text-orange-500">
                          <Activity size={12} /> {user.streak}d
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5">
                          <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                          <span className="text-xs">Ativo</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" className="text-zinc-500 hover:text-white"><MoreVertical size={16} /></Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        {activeTab === "exercises" && (
          <Card className="bg-zinc-950 border-zinc-800">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Banco de Exercícios</CardTitle>
                <CardDescription>Catálogo de movimentos e equivalências</CardDescription>
              </div>
              <Button size="sm" className="bg-primary text-black hover:bg-primary/90">
                <Plus className="w-4 h-4 mr-2" /> Adicionar Exercício
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader className="bg-zinc-900/50">
                  <TableRow className="border-zinc-800">
                    <TableHead>Exercício</TableHead>
                    <TableHead>Grupo Principal</TableHead>
                    <TableHead>Equipamento</TableHead>
                    <TableHead>Substitutos</TableHead>
                    <TableHead className="text-right">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {exercises.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="text-center py-10 text-zinc-500">Nenhum exercício cadastrado</TableCell>
                    </TableRow>
                  ) : exercises.map((ex) => (
                    <TableRow key={ex.id} className="border-zinc-800 hover:bg-zinc-900/30">
                      <TableCell className="font-medium text-primary">{ex.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className="text-[10px]">{ex.primary_muscle_group}</Badge>
                      </TableCell>
                      <TableCell className="text-xs text-zinc-400">{ex.equipment || 'N/A'}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {ex.substitution_ids?.length > 0 ? (
                            <Badge className="bg-blue-500/20 text-blue-400 text-[10px] border-blue-500/30">
                              {ex.substitution_ids.length} mapeados
                            </Badge>
                          ) : (
                            <span className="text-[10px] text-zinc-600">Nenhum</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" className="text-zinc-500 hover:text-white"><Settings size={14} /></Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        )}

        {activeTab === "quests" && (
          <Card className="bg-zinc-950 border-zinc-800">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Central de Missões</CardTitle>
                <CardDescription>Gerencie desafios diários e semanais</CardDescription>
              </div>
              <Button size="sm" className="bg-primary text-black hover:bg-primary/90">
                <Plus className="w-4 h-4 mr-2" /> Criar Missão
              </Button>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {quests.length === 0 ? (
                  <div className="col-span-full text-center py-10 text-zinc-500">Nenhuma missão ativa</div>
                ) : quests.map((q) => (
                  <Card key={q.id} className="bg-zinc-900 border-zinc-800 hover:border-zinc-700 transition-all group">
                    <CardHeader className="pb-2">
                      <div className="flex justify-between items-start">
                        <Badge className={`${
                          q.type === 'Épica' ? 'bg-purple-500' : 
                          q.type === 'Semanal' ? 'bg-blue-500' : 'bg-zinc-700'
                        } text-[10px]`}>{q.type}</Badge>
                        <Badge variant="outline" className={q.status === 'Ativa' ? 'text-green-500 border-green-500/30' : 'text-zinc-500'}>
                          {q.status}
                        </Badge>
                      </div>
                      <CardTitle className="text-sm font-bold mt-2 group-hover:text-primary transition-colors">{q.title}</CardTitle>
                      <CardDescription className="text-[10px] line-clamp-2">{q.description}</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex justify-between items-center mt-4">
                        <div className="flex gap-3">
                          <div className="text-center">
                            <p className="text-[8px] text-zinc-500 uppercase">XP</p>
                            <p className="text-xs font-bold text-purple-400">+{q.xp_reward}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-[8px] text-zinc-500 uppercase">Coins</p>
                            <p className="text-xs font-bold text-yellow-500">+{q.fitcoin_reward}</p>
                          </div>
                        </div>
                        <div className="flex gap-1">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-zinc-500 hover:text-white"
                            onClick={() => {
                              setCurrentEdit(q);
                              setIsModalOpen(true);
                            }}
                          >
                            <Edit size={14} />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 text-zinc-500 hover:text-red-500"
                            onClick={() => handleDelete("quests", q.id)}
                          >
                            <Trash2 size={14} />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab === "shop" && (
          <Card className="bg-zinc-950 border-zinc-800">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Economia da Loja</CardTitle>
                <CardDescription>Gestão de itens e cupons de parceiros</CardDescription>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {shopItems.length === 0 ? (
                  <div className="col-span-full text-center py-10 text-zinc-500">Nenhum item cadastrado</div>
                ) : shopItems.map((item) => (
                  <Card key={item.id} className="bg-zinc-900 border-zinc-800 overflow-hidden group">
                    <div className="aspect-square bg-zinc-950 flex items-center justify-center border-b border-zinc-800 relative">
                      {item.image_url ? (
                        <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                      ) : (
                        <ShoppingBag size={32} className="text-zinc-800" />
                      )}
                      <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button 
                          variant="secondary" 
                          size="icon" 
                          className="h-8 w-8 bg-black/60"
                          onClick={() => {
                            setCurrentEdit(item);
                            setIsModalOpen(true);
                          }}
                        >
                          <Edit size={14} />
                        </Button>
                        <Button 
                          variant="destructive" 
                          size="icon" 
                          className="h-8 w-8 bg-red-500/60"
                          onClick={() => handleDelete("shop_items", item.id)}
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </div>
                    <CardContent className="p-3">
                      <div className="flex justify-between items-start mb-1">
                        <p className="text-sm font-bold text-primary">{item.name}</p>
                        <Badge variant="outline" className="text-[8px] px-1 h-4">{item.category}</Badge>
                      </div>
                      <div className="flex justify-between items-center mt-3">
                        <div className="flex items-center gap-1 text-xs text-yellow-500 font-mono">
                          <DollarSign size={10} /> {item.price_fitcoins}
                        </div>
                        <span className="text-[10px] text-zinc-500">Item Digital</span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab === "leagues" && <LeaguesPanel users={users} onRefresh={fetchAllData} />}
      </main>
    </div>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: any, label: string }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm transition-all ${
        active 
          ? "bg-primary/10 text-primary border border-primary/20 font-bold" 
          : "text-zinc-500 hover:text-zinc-100 hover:bg-zinc-900"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function StatsCard({ title, value, subValue, icon }: { title: string, value: any, subValue: string, icon: any }) {
  return (
    <Card className="bg-zinc-950 border-zinc-800">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">{title}</CardTitle>
        <div className="p-2 bg-zinc-900 rounded">{icon}</div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <div className="flex items-center gap-1 mt-1 text-[10px] text-zinc-400">
          <ArrowUpRight size={10} className="text-green-500" />
          <span>{subValue}</span>
        </div>
      </CardContent>
    </Card>
  );
}

const LEAGUE_TIERS = [
  { name: 'Bronze', min: 1, max: 9, color: 'text-amber-700', bg: 'bg-amber-700/10', border: 'border-amber-700/30' },
  { name: 'Prata', min: 10, max: 24, color: 'text-zinc-300', bg: 'bg-zinc-300/10', border: 'border-zinc-300/30' },
  { name: 'Ouro', min: 25, max: 49, color: 'text-yellow-500', bg: 'bg-yellow-500/10', border: 'border-yellow-500/30' },
  { name: 'Imortal', min: 50, max: 9999, color: 'text-purple-500', bg: 'bg-purple-500/10', border: 'border-purple-500/30' },
];

function getLeague(level: number) {
  return LEAGUE_TIERS.find(t => level >= t.min && level <= t.max) || LEAGUE_TIERS[0];
}

function LeaguesPanel({ users, onRefresh }: { users: any[], onRefresh: () => void }) {
  const [selectedLeague, setSelectedLeague] = useState('Bronze');
  
  const playersByLeague = LEAGUE_TIERS.reduce((acc: any, tier) => {
    acc[tier.name] = users
      .filter(u => u.level >= tier.min && u.level <= tier.max)
      .sort((a, b) => b.xp - a.xp);
    return acc;
  }, {});

  const anomalies = users.filter(u => {
    const workouts = u.total_workouts || 0;
    if (workouts === 0 && u.xp > 1000) return true;
    if (workouts > 0 && u.xp / workouts > 500) return true;
    return false;
  });

  const promoteUser = async (userId: string, currentLevel: number) => {
    const tier = getLeague(currentLevel);
    const nextTier = LEAGUE_TIERS[LEAGUE_TIERS.indexOf(tier) + 1];
    if (!nextTier) { toast.error("Já está na liga máxima"); return; }
    const { error } = await supabase.from('profiles').update({ level: nextTier.min }).eq('id', userId);
    if (error) toast.error("Erro ao promover");
    else { toast.success(`Promovido para ${nextTier.name}`); onRefresh(); }
  };

  const demoteUser = async (userId: string, currentLevel: number) => {
    const tier = getLeague(currentLevel);
    const prevTier = LEAGUE_TIERS[LEAGUE_TIERS.indexOf(tier) - 1];
    if (!prevTier) { toast.error("Já está na liga mínima"); return; }
    const { error } = await supabase.from('profiles').update({ level: prevTier.max }).eq('id', userId);
    if (error) toast.error("Erro ao rebaixar");
    else { toast.success(`Rebaixado para ${prevTier.name}`); onRefresh(); }
  };

  const resetXp = async (userId: string) => {
    if (!confirm("Resetar XP deste usuário para zero?")) return;
    const { error } = await supabase.from('profiles').update({ xp: 0 }).eq('id', userId);
    if (error) toast.error("Erro ao resetar");
    else { toast.success("XP resetado"); onRefresh(); }
  };

  const currentPlayers = playersByLeague[selectedLeague] || [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {LEAGUE_TIERS.map((tier) => {
          const count = playersByLeague[tier.name]?.length || 0;
          const isSelected = selectedLeague === tier.name;
          return (
            <Card 
              key={tier.name} 
              className={`bg-zinc-950 border-zinc-800 transition-all cursor-pointer ${isSelected ? `${tier.border} ${tier.bg}` : 'hover:border-zinc-700'}`}
              onClick={() => setSelectedLeague(tier.name)}
            >
              <CardHeader className="p-4 flex flex-row items-center justify-between">
                <div className="flex items-center gap-3">
                  <Trophy className={`w-5 h-5 ${tier.color}`} />
                  <CardTitle className="text-sm">{tier.name}</CardTitle>
                </div>
                <Badge variant="outline" className="text-[10px]">Nv {tier.min}-{tier.max >= 9999 ? '∞' : tier.max}</Badge>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <p className="text-2xl font-bold">{count}</p>
                <p className="text-[10px] text-zinc-500">Jogadores ativos</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card className={`bg-zinc-950 ${anomalies.length > 0 ? 'border-red-500/40' : 'border-zinc-800'}`}>
        <CardHeader>
          <div className="flex items-center gap-2">
            {anomalies.length > 0 ? <AlertCircle className="text-red-500 w-4 h-4" /> : <CheckCircle2 className="text-green-500 w-4 h-4" />}
            <CardTitle className={`text-sm ${anomalies.length > 0 ? 'text-red-500' : 'text-green-500'}`}>
              Anti-Cheat: {anomalies.length} alerta(s)
            </CardTitle>
          </div>
          <CardDescription>Heróis com proporção anômala de XP/treinos (&gt;500 XP por treino)</CardDescription>
        </CardHeader>
        {anomalies.length > 0 && (
          <CardContent>
            <div className="space-y-2">
              {anomalies.map(u => (
                <div key={u.id} className="flex justify-between items-center p-3 bg-red-500/5 border border-red-500/20 rounded">
                  <div>
                    <p className="text-sm font-bold text-red-400">{u.hero_name}</p>
                    <p className="text-[10px] text-zinc-500">{u.xp} XP · {u.total_workouts || 0} treinos</p>
                  </div>
                  <Button size="sm" variant="outline" className="border-red-500/30 text-red-400 hover:bg-red-500/10" onClick={() => resetXp(u.id)}>
                    Resetar XP
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        )}
      </Card>

      <Card className="bg-zinc-950 border-zinc-800">
        <CardHeader>
          <CardTitle>Ranking — Liga {selectedLeague}</CardTitle>
          <CardDescription>{currentPlayers.length} herói(s) competindo · TOP 5 promove</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader className="bg-zinc-900/50">
              <TableRow className="border-zinc-800">
                <TableHead className="w-16">Pos.</TableHead>
                <TableHead>Herói</TableHead>
                <TableHead>Nível</TableHead>
                <TableHead>XP</TableHead>
                <TableHead>Treinos</TableHead>
                <TableHead>Streak</TableHead>
                <TableHead className="text-right">Ações GM</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {currentPlayers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-10 text-zinc-500">Nenhum jogador nesta liga</TableCell>
                </TableRow>
              ) : currentPlayers.map((u: any, i: number) => (
                <TableRow key={u.id} className="border-zinc-800 hover:bg-zinc-900/30">
                  <TableCell>
                    <div className={`flex items-center gap-2 font-bold ${i < 5 ? 'text-green-500' : (i >= currentPlayers.length - 5 && currentPlayers.length > 5) ? 'text-red-500' : 'text-zinc-400'}`}>
                      #{i + 1}
                      {i < 3 && <Trophy size={12} className="text-yellow-500" />}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-zinc-800 flex items-center justify-center text-xs">
                        {u.hero_name?.[0] || 'U'}
                      </div>
                      <p className="text-sm font-bold text-primary">{u.hero_name}</p>
                    </div>
                  </TableCell>
                  <TableCell><Badge variant="outline">LVL {u.level}</Badge></TableCell>
                  <TableCell className="text-xs font-mono text-purple-400">{u.xp}</TableCell>
                  <TableCell className="text-xs text-zinc-400">{u.total_workouts || 0}</TableCell>
                  <TableCell className="text-xs text-orange-500">{u.streak}d</TableCell>
                  <TableCell className="text-right">
                    <div className="flex gap-1 justify-end">
                      <Button size="sm" variant="outline" className="h-7 text-[10px] border-green-500/30 text-green-400 hover:bg-green-500/10" onClick={() => promoteUser(u.id, u.level)}>
                        ↑ Promover
                      </Button>
                      <Button size="sm" variant="outline" className="h-7 text-[10px] border-red-500/30 text-red-400 hover:bg-red-500/10" onClick={() => demoteUser(u.id, u.level)}>
                        ↓ Rebaixar
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

