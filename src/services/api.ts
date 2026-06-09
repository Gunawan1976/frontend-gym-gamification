const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  body?: unknown;
  auth?: boolean;
};

/**
 * Centralized API client. Otomatis attach Bearer token jika `auth: true`.
 */
async function request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, auth = false } = options;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (auth) {
    const token = localStorage.getItem('rpg_gym_token');
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
  }

  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.message || 'Terjadi kesalahan. Coba lagi.');
  }

  return data as T;
}

// ─── Auth Endpoints ──────────────────────────────────────────────────────────

export interface HeroData {
  id: string;
  name: string;
  class: string;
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

export interface AuthResponse {
  success: boolean;
  message: string;
  token: string;
  user: {
    id: string;
    email: string;
    hero: HeroData | null;
  };
}

export interface MeResponse {
  success: boolean;
  user: {
    id: string;
    email: string;
    hero: HeroData | null;
  };
}

export interface RegisterPayload {
  email: string;
  password?: string;
  heroName: string;
  heroClass: string;
  difficulty: string;
}

export const authApi = {
  /**
   * Mendaftarkan hero baru.
   */
  register: (payload: RegisterPayload) => request<AuthResponse>('/api/auth/register', { method: 'POST', body: payload }),

  /**
   * Login dengan email dan password.
   */
  login: (payload: { email: string; password: string }) =>
    request<AuthResponse>('/api/auth/login', { method: 'POST', body: payload }),

  /**
   * Mengambil data user yang sedang login (butuh token).
   */
  getMe: () => request<MeResponse>('/api/auth/me', { auth: true }),
};

// ─── Movement Endpoints ──────────────────────────────────────────────────────

export interface Movement {
  id: string;
  movementId: string;
  name: string;
  primaryMuscle: string;
  secondaryMuscle: string[];
  equipment: string[];
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  classAffinity: string[];
  baseXp: number;
  staminaCost: number;
}

export interface MovementsResponse {
  success: boolean;
  count: number;
  data: Movement[];
}

export interface MovementsByClassResponse {
  success: boolean;
  heroClass: string;
  count: number;
  grouped: Record<string, Movement[]>;
  data: Movement[];
}

export const movementApi = {
  /**
   * Ambil semua gerakan (bisa filter by class, muscle, difficulty).
   */
  getAll: (filters?: { class?: string; muscle?: string; difficulty?: string }) => {
    const params = new URLSearchParams();
    if (filters?.class) params.set('class', filters.class);
    if (filters?.muscle) params.set('muscle', filters.muscle);
    if (filters?.difficulty) params.set('difficulty', filters.difficulty);
    const query = params.toString() ? `?${params.toString()}` : '';
    return request<MovementsResponse>(`/api/movements${query}`);
  },

  /**
   * Ambil semua gerakan untuk class tertentu, dikelompokkan per muscle group.
   */
  getByClass: (heroClass: string) =>
    request<MovementsByClassResponse>(`/api/movements/by-class/${heroClass}`),

  /**
   * Ambil detail satu gerakan berdasarkan movementId.
   */
  getById: (movementId: string) =>
    request<{ success: boolean; data: Movement }>(`/api/movements/${movementId}`),
};

// ─── Leaderboard Endpoints ────────────────────────────────────────────────────

export interface LeaderboardEntry {
  rank: number;
  heroId: string;
  heroName: string;
  heroClass: string;
  level: number;
  xp: number;
  maxXp: number;
  strength: number;
  agility: number;
  intelligence: number;
  userId: string;
  memberSince: string;
}

export interface LeaderboardResponse {
  success: boolean;
  total: number;
  data: LeaderboardEntry[];
}

export interface MyRankResponse {
  success: boolean;
  rank: number;
  total: number;
}

export const leaderboardApi = {
  /**
   * Ambil semua hero yang diranking (publik, tidak butuh token).
   */
  getAll: (limit = 50) =>
    request<LeaderboardResponse>(`/api/leaderboard?limit=${limit}`),

  /**
   * Ambil posisi rank hero yang sedang login (butuh token).
   */
  getMyRank: () =>
    request<MyRankResponse>('/api/leaderboard/me', { auth: true }),
};

// ─── Hero Endpoints ──────────────────────────────────────────────────────────

export interface HeroStatsPayload {
  level?: number;
  xp?: number;
  maxXp?: number;
  hp?: number;
  maxHp?: number;
  strength?: number;
  agility?: number;
  intelligence?: number;
}

export const heroApi = {
  /**
   * Simpan statistik hero terkini ke database.
   * Dipanggil setiap kali hero mendapat XP atau level up.
   */
  updateStats: (payload: HeroStatsPayload) =>
    request<{ success: boolean; message: string; hero: HeroData }>(
      '/api/hero/stats',
      { method: 'PATCH', body: payload, auth: true }
    ),
};

// ─── Program AI Endpoints ────────────────────────────────────────────────────

export interface ProgramExercise {
  name: string;
  sets: number;
  reps: number;
  restSeconds: number;
  tips: string;
}

export interface ProgramDay {
  day: string;
  theme: string;
  exercises: ProgramExercise[];
}

export interface ProgramWeek {
  weekNumber: number;
  weekTheme: string;
  schedule: ProgramDay[];
  restDays: string[];
}

export interface HeroProgramData {
  programName: string;
  description: string;
  totalWeeks: number;
  weeks: ProgramWeek[];
  motivationalQuote: string;
}

export interface CycleInfo {
  cycleNumber: number;
  cycleWeeks: number;
  expiresAt: string | null;
  isExpired: boolean;
}

export interface ProgramResponse {
  success: boolean;
  status: 'GENERATING' | 'READY' | 'FAILED';
  program: HeroProgramData | null;
  error: string | null;
  cycle: CycleInfo;
}

export const programApi = {
  /**
   * Cek status & ambil program AI (siklus 4-minggu).
   */
  getProgram: () =>
    request<ProgramResponse>('/api/hero/program', { auth: true }),

  /**
   * Retry generate program jika sebelumnya FAILED (siklus yang sama).
   */
  retry: () =>
    request<{ success: boolean; message: string; status: string }>(
      '/api/hero/program/retry',
      { method: 'POST', auth: true }
    ),

  /**
   * Naik Level — generate siklus baru setelah 4 minggu berakhir.
   */
  renew: () =>
    request<{ success: boolean; message: string; status: string; cycleNumber: number }>(
      '/api/hero/program/renew',
      { method: 'POST', auth: true }
    ),
};

