import { AppearanceSettings, UserProfile } from '../types';

const API_URL = 'http://localhost:5000/api';
const TOKEN_KEY = 'flowup_token_v1';
const USER_KEY = 'flowup_user_v1';
const APPEARANCE_STORAGE_KEY = 'flowup_appearance_v1';

export async function request<T>(path: string, method: string, body?: object): Promise<T> {
  const token = localStorage.getItem(TOKEN_KEY);
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error('Unable to reach the server. Please check that the backend is running and try again.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || 'Something went wrong.');
  }
  return data as T;
}

function saveSession(data: { token: string; user: UserProfile }): UserProfile {
  localStorage.setItem(TOKEN_KEY, data.token);
  localStorage.setItem(USER_KEY, JSON.stringify(data.user));
  return data.user;
}

function isExpired(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    return payload.exp * 1000 < Date.now();
  } catch {
    return true;
  }
}

export const authService = {
  getCurrentSessionUser(): UserProfile | null {
    const token = localStorage.getItem(TOKEN_KEY);
    const raw = localStorage.getItem(USER_KEY);
    if (!token || !raw || isExpired(token)) return null;
    try {
      return JSON.parse(raw) as UserProfile;
    } catch {
      return null;
    }
  },

  async login(email: string, password: string): Promise<UserProfile> {
    return saveSession(await request('/login', 'POST', { email, password }));
  },

  async register(fullName: string, email: string, password: string): Promise<UserProfile> {
    return saveSession(await request('/register', 'POST', { fullName, email, password }));
  },

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },

  async updateProfile(
    updates: Partial<Pick<UserProfile, 'fullName' | 'avatarId' | 'roleTitle'>>
  ): Promise<UserProfile> {
    const data = await request<{ user: UserProfile }>('/me', 'PATCH', updates);
    localStorage.setItem(USER_KEY, JSON.stringify(data.user));
    return data.user;
  },

  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    await request('/password', 'PUT', { currentPassword, newPassword });
  },

  getAppearanceSettings(): AppearanceSettings {
    try {
      const raw = localStorage.getItem(APPEARANCE_STORAGE_KEY);
      if (!raw) {
        return { chromeFinish: 'studio', compactCards: false, reduceMotion: false };
      }
      const parsed = JSON.parse(raw) as Partial<AppearanceSettings>;
      return {
        chromeFinish: parsed.chromeFinish === 'subtle' ? 'subtle' : 'studio',
        compactCards: Boolean(parsed.compactCards),
        reduceMotion: Boolean(parsed.reduceMotion),
      };
    } catch {
      return { chromeFinish: 'studio', compactCards: false, reduceMotion: false };
    }
  },

  saveAppearanceSettings(settings: AppearanceSettings): AppearanceSettings {
    localStorage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify(settings));
    return settings;
  },
};
