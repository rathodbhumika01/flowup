import React, { createContext, useCallback, useContext, useState } from 'react';
import { authService } from '../services/authService';
import { AppearanceSettings, UserProfile } from '../types';
import { useToast } from './ToastContext';

interface AuthContextValue {
  user: UserProfile | null;
  appearance: AppearanceSettings;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => void;
  updateAvatar: (avatarId: string) => Promise<void>;
  updateProfileName: (fullName: string, roleTitle?: string) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  updateAppearance: (settings: AppearanceSettings) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const showToast = useToast();
  const [user, setUser] = useState<UserProfile | null>(() =>
    authService.getCurrentSessionUser()
  );
  const [appearance, setAppearance] = useState<AppearanceSettings>(() =>
    authService.getAppearanceSettings()
  );

  const login = useCallback(async (email: string, password: string) => {
    setUser(await authService.login(email, password));
    showToast('Login successful');
  }, [showToast]);

  const register = useCallback(async (fullName: string, email: string, password: string) => {
    setUser(await authService.register(fullName, email, password));
    showToast('Account created successfully');
  }, [showToast]);

  const logout = useCallback(() => {
    authService.logout();
    setUser(null);
    showToast('Logged out successfully');
  }, [showToast]);

  const updateAvatar = useCallback(
    async (avatarId: string) => {
      try {
        setUser(await authService.updateProfile({ avatarId }));
        showToast('Avatar updated');
      } catch (err) {
        showToast(err instanceof Error ? err.message : 'Unable to update avatar.', 'error');
      }
    },
    [showToast]
  );

  const updateProfileName = useCallback(
    async (fullName: string, roleTitle?: string) => {
      setUser(
        await authService.updateProfile({
          fullName: fullName.trim(),
          ...(roleTitle !== undefined ? { roleTitle: roleTitle.trim() } : {}),
        })
      );
      showToast('Profile updated');
    },
    [showToast]
  );

  const changePassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      await authService.changePassword(currentPassword, newPassword);
      showToast('Password updated successfully');
    },
    [showToast]
  );

  const updateAppearance = useCallback((settings: AppearanceSettings) => {
    const saved = authService.saveAppearanceSettings(settings);
    setAppearance(saved);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        appearance,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        updateAvatar,
        updateProfileName,
        changePassword,
        updateAppearance,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
