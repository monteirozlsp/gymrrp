import { create, StateCreator } from 'zustand';
import { persist } from 'zustand/middleware';
import { supabase } from '../integrations/supabase/client';

export interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: string;
  weight: string;
  completedSets: number;
  gifUrl?: string;
}

export interface Workout {
  id: string;
  name: string;
  exercises: Exercise[];
}

export interface GameState {
  level: number;
  xp: number;
  maxXp: number;
  fitCoins: number;
  streak: number;
  lastCheckIn: string | null;
  heroName: string;
  avatarUrl: string | null;
  setupCompleted: boolean;
  userStats: {
    weight?: number;
    height?: number;
    goal?: string;
    currentLoadData?: Record<string, string>;
  };
  isAdmin: boolean;
  currentWorkout: Workout | null;
  history: any[];
  quests: any[];
  totalWorkouts: number;
  lastWorkoutDate: string | null;
  
  checkIn: () => Promise<void>;
  addXp: (amount: number) => Promise<void>;
  completeSet: (exerciseId: string, weight: string, reps: string) => Promise<void>;
  finishWorkout: () => Promise<void>;
  startWorkout: (workout: Workout) => Promise<void>;
  setProfile: (profile: any) => void;
  updateHeroName: (name: string) => Promise<void>;
  completeSetup: (stats: any) => Promise<void>;
  syncProfile: () => Promise<void>;
  updateQuestProgress: (questId: number, progress: number, proofUrl?: string) => Promise<void>;
}

const gameStore: StateCreator<GameState, [["zustand/persist", unknown]]> = (set, get) => ({

  level: 1,
  xp: 0,
  maxXp: 100,
  fitCoins: 0,
  streak: 0,
  lastCheckIn: null,
  heroName: 'Guerreiro da Consistência',
  avatarUrl: null,
  setupCompleted: false,
  userStats: {},
  currentWorkout: null,
  history: [],
  quests: [],
  totalWorkouts: 0,
  lastWorkoutDate: null,
  isAdmin: false,

  setProfile: (profile) => {
    if (!profile) return;
    set({
      level: profile.level,
      xp: profile.xp,
      maxXp: profile.max_xp,
      fitCoins: profile.fit_coins,
      streak: profile.streak,
      lastCheckIn: profile.last_check_in,
      heroName: profile.hero_name || 'Guerreiro da Consistência',
      avatarUrl: profile.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.hero_name || 'Guerreiro'}`,
      setupCompleted: profile.setup_completed || false,
      isAdmin: profile.is_admin || false,
      userStats: {
        weight: profile.weight,
        height: profile.height,
        goal: profile.goal,
        currentLoadData: profile.current_load_data || {},
      },
      currentWorkout: profile.current_workout,
      history: profile.workout_history || [],
      quests: profile.quests || [],
      totalWorkouts: profile.total_workouts || 0,
      lastWorkoutDate: profile.last_workout_date,
    });
  },

  completeSetup: async (stats) => {
    set({ 
      userStats: stats,
      setupCompleted: true 
    });
    await get().syncProfile();
  },

  updateHeroName: async (name: string) => {
    set({ 
      heroName: name,
      avatarUrl: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`
    });
    await get().syncProfile();
  },


  checkIn: async () => {
    const now = new Date();
    const { lastCheckIn, streak, xp } = get();
    
    // Check if 24 hours have passed
    if (lastCheckIn) {
      const lastCheckInDate = new Date(lastCheckIn);
      const diffMs = now.getTime() - lastCheckInDate.getTime();
      const diffHrs = diffMs / (1000 * 60 * 60);
      
      if (diffHrs < 24) {
        throw new Error(`Aguarde mais ${Math.ceil(24 - diffHrs)} horas para o próximo check-in.`);
      }
    }

    let newStreak = streak;
    if (lastCheckIn) {
      const lastCheckInDate = new Date(lastCheckIn);
      const diffMs = now.getTime() - lastCheckInDate.getTime();
      const diffHrs = diffMs / (1000 * 60 * 60);
      
      // If checked in within 48 hours, keep streak, else reset
      if (diffHrs <= 48) {
        newStreak += 1;
      } else {
        newStreak = 1;
      }
    } else {
      newStreak = 1;
    }

    const isoDate = now.toISOString();
    set({ lastCheckIn: isoDate, streak: newStreak, xp: xp + 50 });
    await get().syncProfile();
    get().addXp(0); // Trigger level up check
  },

  addXp: async (amount: number) => {
    const state = get();
    let newXp = state.xp + amount;
    let newLevel = state.level;
    let newMaxXp = state.maxXp;

    while (newXp >= newMaxXp) {
      newXp -= newMaxXp;
      newLevel += 1;
      newMaxXp = Math.floor(newMaxXp * 1.2);
    }

    set({ xp: newXp, level: newLevel, maxXp: newMaxXp });
    await get().syncProfile();
  },

  syncProfile: async () => {
    try {
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      if (sessionError) throw sessionError;
      if (!session) return;

      const state = get();
      const { error } = await supabase.from('profiles').update({
        level: state.level,
        xp: state.xp,
        max_xp: state.maxXp,
        fit_coins: state.fitCoins,
        streak: state.streak,
        last_check_in: state.lastCheckIn,
        hero_name: state.heroName,
        avatar_url: state.avatarUrl,
        setup_completed: state.setupCompleted,
        is_admin: state.isAdmin,
        weight: state.userStats.weight,
        height: state.userStats.height,
        goal: state.userStats.goal,
        current_load_data: state.userStats.currentLoadData,
        current_workout: state.currentWorkout as any,
        workout_history: state.history as any,
        quests: state.quests as any,
        total_workouts: state.totalWorkouts,
        last_workout_date: state.lastWorkoutDate,
      }).eq('id', session.user.id);

      if (error) throw error;
    } catch (error: any) {
      console.error('Error syncing profile:', error);
      // We don't toast here to avoid spamming the user on every small update,
      // but we log it for debugging.
    }
  },

  startWorkout: async (workout: Workout) => {
    set({ currentWorkout: workout });
    await get().syncProfile();
  },

  completeSet: async (exerciseId: string, weight: string, reps: string) => {
    const { currentWorkout } = get();
    if (!currentWorkout) return;
    
    const updatedExercises = currentWorkout.exercises.map((ex: Exercise) => {
      if (ex.id === exerciseId) {
        return { ...ex, completedSets: ex.completedSets + 1 };
      }
      return ex;
    });

    set({
      currentWorkout: {
        ...currentWorkout,
        exercises: updatedExercises
      }
    });
    get().addXp(10);
  },

  finishWorkout: async () => {
    const { currentWorkout, streak, history, fitCoins, totalWorkouts, quests } = get();
    if (!currentWorkout) return;

    const bonusXp = 100 * (streak >= 3 ? 1.5 : 1.0);
    const now = new Date();
    const isoDate = now.toISOString();

    // Update "Complete o Treino do dia" quest
    const updatedQuests = quests.map(q => {
      if (q.title === "Complete o Treino do dia") {
        return { ...q, progress: 1 };
      }
      return q;
    });
    
    set({
      currentWorkout: null,
      history: [...history, { ...currentWorkout, date: isoDate }],
      fitCoins: fitCoins + 50,
      totalWorkouts: totalWorkouts + 1,
      lastWorkoutDate: isoDate,
      quests: updatedQuests,
    });
    await get().addXp(bonusXp);
    await get().syncProfile();
  },

  updateQuestProgress: async (questId: number, progress: number, proofUrl?: string) => {
    const { quests } = get();
    const updatedQuests = quests.map(q => {
      if (q.id === questId) {
        const newProgress = Math.min(q.goal, progress);
        if (newProgress >= q.goal && q.progress < q.goal) {
          get().addXp(q.xp);
        }
        return { ...q, progress: newProgress, proofUrl: proofUrl || q.proofUrl };
      }
      return q;
    });
    set({ quests: updatedQuests });
    await get().syncProfile();
  }
});


export const useGameStore = create<GameState>()(
  persist(gameStore, {
    name: 'gymrpg-storage',
  })
);
