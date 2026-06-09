import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi, heroApi, type HeroData } from '../services/api';

export type HeroClass = 'Warrior' | 'Rogue' | 'Mage';

export interface HeroStats {
  name: string;
  class: HeroClass;
  difficulty: string;
  level: number;
  xp: number;
  maxXp: number;
  hp: number;
  maxHp: number;
  strength: number;
  agility: number;
  intelligence: number;
}

export interface WorkoutLog {
  id: string;
  date: string;
  type: string;
  reps: number;
  duration: number;
  intensity: 'EASY' | 'MEDIUM' | 'HARD';
  xpEarned: number;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  type: 'DAILY' | 'WEEKLY';
  isCompleted: boolean;
  currentProgress: number;
  targetProgress: number;
  unit: string;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string; // Karakter unicode pixel art atau emoji
  unlocked: boolean;
  unlockDate?: string;
}

export interface GameSettings {
  soundEnabled: boolean;
  volume: number; // Nilai rentang 0 sampai 1
  scanlinesActive: boolean;
  crtCurveActive: boolean;
}

interface GameState {
  registered: boolean;
  hero: HeroStats | null;
  workouts: WorkoutLog[];
  quests: Quest[];
  badges: Badge[];
  settings: GameSettings;
  screenShake: boolean;
  isLoading: boolean;
  authError: string;
  triggerScreenShake: () => void;
  registerHero: (email: string, password: string, name: string, heroClass: HeroClass, difficulty: string) => Promise<void>;
  loginHero: (email: string, password: string) => Promise<void>;
  logoutHero: () => void;
  logWorkout: (type: string, reps: number, duration: number, intensity: 'EASY' | 'MEDIUM' | 'HARD') => void;
  completeQuest: (id: string) => void;
  updateQuests: (quests: Quest[]) => void;
  updateSettings: (settings: Partial<GameSettings>) => void;
  resetGame: () => void;
}

const defaultQuests: Quest[] = [
  { id: 'q1', title: 'Push-up Skirmish', description: 'Log 30 push-ups total.', xpReward: 40, type: 'DAILY', isCompleted: false, currentProgress: 0, targetProgress: 30, unit: 'reps' },
  { id: 'q2', title: 'Squat Dungeon', description: 'Complete 40 squats total.', xpReward: 50, type: 'DAILY', isCompleted: false, currentProgress: 0, targetProgress: 40, unit: 'reps' },
  { id: 'q3', title: 'Brave Cardio Quest', description: 'Log 20 minutes of active cardio.', xpReward: 30, type: 'DAILY', isCompleted: false, currentProgress: 0, targetProgress: 20, unit: 'mins' },
  { id: 'q4', title: 'The Weekly Trial', description: 'Log 5 workouts total.', xpReward: 150, type: 'WEEKLY', isCompleted: false, currentProgress: 0, targetProgress: 5, unit: 'workouts' },
  { id: 'q5', title: 'Marathon Crusade', description: 'Perform 60 minutes of cardio.', xpReward: 120, type: 'WEEKLY', isCompleted: false, currentProgress: 0, targetProgress: 60, unit: 'mins' },
  { id: 'q6', title: 'Rep Dominator', description: 'Amass 150 reps of any exercises.', xpReward: 200, type: 'WEEKLY', isCompleted: false, currentProgress: 0, targetProgress: 150, unit: 'reps' }
];

const defaultBadges: Badge[] = [
  { id: 'b1', title: 'First Slay', description: 'Log your first exercise in the RPG gym.', icon: '⚔️', unlocked: false },
  { id: 'b2', title: 'Lvl Up!', description: 'Level up your hero profile for the first time.', icon: '⭐', unlocked: false },
  { id: 'b3', title: 'Stamina Lord', description: 'Log a hard intensity workout.', icon: '❤️', unlocked: false },
  { id: 'b4', title: 'Gladiator', description: 'Reach Level 5.', icon: '👑', unlocked: false },
  { id: 'b5', title: 'Quest Hunter', description: 'Complete 3 daily/weekly quests.', icon: '📜', unlocked: false }
];

const GameStateContext = createContext<GameState | undefined>(undefined);

/**
 * GameStateProvider menyuplai seluruh status state (Hero, Log Latihan, Misi, Lencana, Pengaturan)
 * ke seluruh struktur pohon komponen React dan menyinkronkannya dengan localStorage.
 */
export const GameStateProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Membaca status registrasi awal dari localStorage (token-based)
  const [registered, setRegistered] = useState<boolean>(() => {
    return !!localStorage.getItem('rpg_gym_token');
  });

  // Auth state
  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Membaca statistik pahlawan dari localStorage
  const [hero, setHero] = useState<HeroStats | null>(() => {
    const data = localStorage.getItem('rpg_gym_hero');
    return data ? JSON.parse(data) : null;
  });

  // Membaca riwayat latihan dari localStorage
  const [workouts, setWorkouts] = useState<WorkoutLog[]>(() => {
    const data = localStorage.getItem('rpg_gym_workouts');
    return data ? JSON.parse(data) : [];
  });

  // Membaca daftar quest dari localStorage
  const [quests, setQuests] = useState<Quest[]>(() => {
    const data = localStorage.getItem('rpg_gym_quests');
    return data ? JSON.parse(data) : defaultQuests;
  });

  // Membaca lencana pencapaian dari localStorage
  const [badges, setBadges] = useState<Badge[]>(() => {
    const data = localStorage.getItem('rpg_gym_badges');
    return data ? JSON.parse(data) : defaultBadges;
  });

  // Membaca pengaturan audio/visual dari localStorage
  const [settings, setSettings] = useState<GameSettings>(() => {
    const data = localStorage.getItem('rpg_gym_settings');
    return data ? JSON.parse(data) : {
      soundEnabled: true,
      volume: 0.5,
      scanlinesActive: true,
      crtCurveActive: true
    };
  });

  // Status efek guncangan layar
  const [screenShake, setScreenShake] = useState(false);

  // Efek sinkronisasi data ke localStorage
  useEffect(() => {
    // registered di-drive oleh token, tidak perlu disimpan terpisah
  }, [registered]);

  useEffect(() => {
    if (hero) localStorage.setItem('rpg_gym_hero', JSON.stringify(hero));
  }, [hero]);

  useEffect(() => {
    localStorage.setItem('rpg_gym_workouts', JSON.stringify(workouts));
  }, [workouts]);

  useEffect(() => {
    localStorage.setItem('rpg_gym_quests', JSON.stringify(quests));
  }, [quests]);

  useEffect(() => {
    localStorage.setItem('rpg_gym_badges', JSON.stringify(badges));
  }, [badges]);

  useEffect(() => {
    localStorage.setItem('rpg_gym_settings', JSON.stringify(settings));
  }, [settings]);

  /**
   * Memicu efek getaran/guncangan layar (screen shake) selama 400 milidetik.
   */
  const triggerScreenShake = () => {
    setScreenShake(true);
    setTimeout(() => setScreenShake(false), 400);
  };

  /**
   * Memetakan data hero dari API ke format HeroStats yang digunakan di frontend.
   */
  const mapHeroData = (heroData: HeroData): HeroStats => ({
    name: heroData.name,
    class: heroData.class as HeroClass,
    difficulty: heroData.difficulty || 'Normal',
    level: heroData.level,
    xp: heroData.xp,
    maxXp: heroData.maxXp,
    hp: heroData.hp,
    maxHp: heroData.maxHp,
    strength: heroData.strength,
    agility: heroData.agility,
    intelligence: heroData.intelligence,
  });

  /**
   * Mendaftarkan Hero baru via API, lalu simpan JWT dan load state hero.
   *
   * @param email Email akun pengguna.
   * @param password Password akun pengguna.
   * @param name Nama karakter pahlawan.
   * @param heroClass Kelas RPG pahlawan ('Warrior' | 'Rogue' | 'Mage').
   * @param difficulty Tingkat kesulitan pahlawan ('Easy' | 'Normal' | 'Hard').
   */
  const registerHero = async (email: string, password: string, name: string, heroClass: HeroClass, difficulty: string): Promise<void> => {
    setIsLoading(true);
    setAuthError('');
    try {
      const res = await authApi.register({ email, password, heroName: name, heroClass, difficulty });
      localStorage.setItem('rpg_gym_token', res.token);
      if (res.user.hero) {
        setHero(mapHeroData(res.user.hero));
      }
      setRegistered(true);
      triggerScreenShake();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Registrasi gagal.');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Login hero via API.
   *
   * @param email Email akun pengguna.
   * @param password Password akun pengguna.
   */
  const loginHero = async (email: string, password: string): Promise<void> => {
    setIsLoading(true);
    setAuthError('');
    try {
      const res = await authApi.login({ email, password });
      localStorage.setItem('rpg_gym_token', res.token);
      if (res.user.hero) {
        setHero(mapHeroData(res.user.hero));
      }
      setRegistered(true);
      triggerScreenShake();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Login gagal.');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Logout — hapus token dan reset semua state.
   */
  const logoutHero = () => {
    localStorage.removeItem('rpg_gym_token');
    setRegistered(false);
    setHero(null);
    setAuthError('');
  };

  /**
   * Menembakkan event kustom (custom event) ke jendela browser untuk memicu pemutaran audio.
   * 
   * @param type Jenis event audio yang terjadi ('xp' | 'levelUp' | 'badge' | 'quest').
   */
  const playSoundEvent = (type: 'xp' | 'levelUp' | 'badge' | 'quest') => {
    const event = new CustomEvent('rpg-sound-event', { detail: { type } });
    window.dispatchEvent(event);
  };

  /**
   * Menambahkan nilai XP pada statistik Pahlawan saat ini dan memvalidasi jika terjadi naik level.
   * 
   * @param amount Jumlah XP yang ditambahkan.
   * @param currentHero Objek data pahlawan saat ini.
   * @returns Objek data pahlawan baru dengan modifikasi level/XP.
   */
  const addXp = (amount: number, currentHero: HeroStats): HeroStats => {
    let xp = currentHero.xp + amount;
    let level = currentHero.level;
    let maxXp = currentHero.maxXp;
    let strength = currentHero.strength;
    let agility = currentHero.agility;
    let intelligence = currentHero.intelligence;
    let maxHp = currentHero.maxHp;
    let leveledUp = false;

    while (xp >= maxXp) {
      xp -= maxXp;
      level += 1;
      maxXp = level * 100;
      leveledUp = true;

      // Kenaikan statistik per level berdasarkan kelas pahlawan
      if (currentHero.class === 'Warrior') {
        strength += 3;
        agility += 1;
        intelligence += 1;
        maxHp += 15;
      } else if (currentHero.class === 'Rogue') {
        strength += 1;
        agility += 4;
        intelligence += 1;
        maxHp += 10;
      } else if (currentHero.class === 'Mage') {
        strength += 1;
        agility += 1;
        intelligence += 4;
        maxHp += 8;
      }
    }

    if (leveledUp) {
      playSoundEvent('levelUp');
      triggerScreenShake();
      
      // Membuka lencana gladiator jika mencapai level 5
      if (level >= 5) {
        unlockBadge('b4');
      }
      
      // Membuka lencana umum naik level
      unlockBadge('b2');
    } else {
      playSoundEvent('xp');
    }

    return {
      ...currentHero,
      level,
      xp,
      maxXp,
      maxHp,
      hp: maxHp, // Mengembalikan stamina penuh ketika naik level/mendapatkan XP
      strength,
      agility,
      intelligence
    };
  };

  /**
   * Menyimpan statistik hero terkini ke database backend.
   * Fire-and-forget: tidak memblokir UI jika gagal.
   */
  const syncHeroToDB = (updatedHero: HeroStats) => {
    heroApi.updateStats({
      level:        updatedHero.level,
      xp:           updatedHero.xp,
      maxXp:        updatedHero.maxXp,
      hp:           updatedHero.hp,
      maxHp:        updatedHero.maxHp,
      strength:     updatedHero.strength,
      agility:      updatedHero.agility,
      intelligence: updatedHero.intelligence,
    }).catch((err) => {
      console.warn('[syncHeroToDB] Gagal sync ke DB:', err.message);
    });
  };

  /**
   * Membuka lencana pencapaian (badge) tertentu berdasarkan ID lencana.
   * 
   * @param badgeId ID lencana yang akan dibuka.
   */
  const unlockBadge = (badgeId: string) => {
    setBadges(prev => {
      const idx = prev.findIndex(b => b.id === badgeId);
      if (idx !== -1 && !prev[idx].unlocked) {
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          unlocked: true,
          unlockDate: new Date().toLocaleDateString()
        };
        setTimeout(() => playSoundEvent('badge'), 300);
        return updated;
      }
      return prev;
    });
  };

  /**
   * Mencatat data latihan fisik baru ke dalam riwayat pertempuran. 
   * Mengkalkulasi reward XP dan mendistribusikannya ke pahlawan serta memperbarui progres quest.
   * 
   * @param type Jenis latihan (misal: "Push-ups", "Squats", dll).
   * @param reps Jumlah repetisi yang berhasil dikerjakan.
   * @param duration Durasi waktu latihan dalam menit.
   * @param intensity Tingkat kesulitan ('EASY' | 'MEDIUM' | 'HARD').
   */
  const logWorkout = (
    type: string,
    reps: number,
    duration: number,
    intensity: 'EASY' | 'MEDIUM' | 'HARD'
  ) => {
    if (!hero) return;

    // Kalkulasi XP berdasarkan atribut latihan, repetisi, durasi, dan intensitas
    let base = duration * 2 + reps * 0.5;
    if (intensity === 'MEDIUM') base *= 1.25;
    if (intensity === 'HARD') base *= 1.5;

    // Bonus tambahan berdasarkan kecocokan kelas pahlawan
    if (hero.class === 'Warrior' && (type.toLowerCase().includes('push') || type.toLowerCase().includes('squat'))) {
      base *= 1.2; // Bonus Warrior untuk latihan beban
    }
    if (hero.class === 'Rogue' && (type.toLowerCase().includes('cardio') || type.toLowerCase().includes('run'))) {
      base *= 1.2; // Bonus Rogue untuk latihan kardio
    }

    const xpEarned = Math.round(base);

    const newWorkout: WorkoutLog = {
      id: Math.random().toString(36).substr(2, 9),
      date: new Date().toLocaleDateString(),
      type,
      reps,
      duration,
      intensity,
      xpEarned
    };

    setWorkouts(prev => [newWorkout, ...prev]);
    setHero(prev => {
      if (!prev) return null;
      const updated = addXp(xpEarned, prev);
      syncHeroToDB(updated);   // ← sync level/xp ke database
      return updated;
    });
    triggerScreenShake();

    // Membuka lencana pencapaian latihan dasar
    unlockBadge('b1');
    if (intensity === 'HARD') {
      unlockBadge('b3');
    }

    // Memperbarui progres quest yang terpengaruh oleh jenis latihan ini
    setQuests(prevQuests => {
      const updated = prevQuests.map(q => {
        if (q.isCompleted) return q;

        let addedProgress = 0;
        if (q.id === 'q1' && type.toLowerCase().includes('push-up')) {
          addedProgress = reps;
        } else if (q.id === 'q2' && type.toLowerCase().includes('squat')) {
          addedProgress = reps;
        } else if (q.id === 'q3' && (type.toLowerCase().includes('cardio') || type.toLowerCase().includes('run'))) {
          addedProgress = duration;
        } else if (q.id === 'q4') {
          addedProgress = 1; // Menambah 1 catatan latihan
        } else if (q.id === 'q5' && (type.toLowerCase().includes('cardio') || type.toLowerCase().includes('run'))) {
          addedProgress = duration;
        } else if (q.id === 'q6') {
          addedProgress = reps;
        }

        if (addedProgress > 0) {
          const newProg = Math.min(q.currentProgress + addedProgress, q.targetProgress);
          return {
            ...q,
            currentProgress: newProg
          };
        }
        return q;
      });

      return updated;
    });
  };

  /**
   * Menyelesaikan Quest tertentu berdasarkan ID dan mendistribusikan XP hadiahnya.
   * 
   * @param id ID quest yang ingin diselesaikan.
   */
  const completeQuest = (id: string) => {
    if (!hero) return;
    
    setQuests(prev => {
      const quest = prev.find(q => q.id === id);
      if (quest && !quest.isCompleted && quest.currentProgress >= quest.targetProgress) {
        playSoundEvent('quest');
        setHero(currentHero => {
          if (!currentHero) return null;
          const updated = addXp(quest.xpReward, currentHero);
          syncHeroToDB(updated);   // ← sync level/xp ke database
          return updated;
        });
        
        // Memeriksa jumlah quest yang diselesaikan untuk membuka lencana khusus
        const newlyCompletedCount = prev.filter(q => q.isCompleted).length + 1;
        if (newlyCompletedCount >= 3) {
          unlockBadge('b5');
        }

        return prev.map(q => q.id === id ? { ...q, isCompleted: true } : q);
      }
      return prev;
    });
  };

  /**
   * Mengganti daftar quest yang aktif. Digunakan ketika menerima Custom Quests dari AI Program.
   * 
   * @param newQuests Daftar quest baru dari backend.
   */
  const updateQuests = (newQuests: Quest[]) => {
    // Merge status dari quest lama jika ada quest ID yang sama
    setQuests(prev => {
      const merged = newQuests.map(nq => {
        const existing = prev.find(pq => pq.id === nq.id);
        if (existing) {
          return { ...nq, currentProgress: existing.currentProgress, isCompleted: existing.isCompleted };
        }
        return { ...nq, currentProgress: 0, isCompleted: false };
      });
      return merged;
    });
  };

  /**
   * Memperbarui konfigurasi pengaturan audio dan visual.
   * 
   * @param updated Objek berisi partial data konfigurasi pengaturan yang baru.
   */
  const updateSettings = (updated: Partial<GameSettings>) => {
    setSettings(prev => ({ ...prev, ...updated }));
  };

  /**
   * Menghapus seluruh data progres pahlawan, daftar quest, lencana, riwayat latihan,
   * dan mengembalikan status ke halaman pendaftaran awal.
   */
  const resetGame = () => {
    logoutHero();
    setWorkouts([]);
    setQuests(defaultQuests);
    setBadges(defaultBadges);
    localStorage.removeItem('rpg_gym_hero');
    localStorage.removeItem('rpg_gym_workouts');
    localStorage.removeItem('rpg_gym_quests');
    localStorage.removeItem('rpg_gym_badges');
    triggerScreenShake();
  };

  return (
    <GameStateContext.Provider value={{
      registered,
      hero,
      workouts,
      quests,
      badges,
      settings,
      screenShake,
      isLoading,
      authError,
      triggerScreenShake,
      registerHero,
      loginHero,
      logoutHero,
      logWorkout,
      completeQuest,
      updateQuests,
      updateSettings,
      resetGame
    }}>
      {children}
    </GameStateContext.Provider>
  );
};

/**
 * Hook custom untuk mengambil data state konteks permainan global.
 * Memvalidasi apakah hook digunakan di luar struktur GameStateProvider.
 */
export const useGameState = () => {
  const context = useContext(GameStateContext);
  if (context === undefined) {
    throw new Error('useGameState must be used within a GameStateProvider');
  }
  return context;
};
