import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../../domain/auth/user.types';
import { authService } from '../../application/auth/auth.service';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (email: string, password: string, name: string, role: User['role']) => Promise<void>;
  isLoading: boolean;
  checkLimits: (type: 'tokens' | 'userStories', amount?: number) => boolean;
  updateUsage: (type: 'tokens' | 'userStories', amount: number) => Promise<void>;
  updateUser: (user: User) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const loggedInUser = await authService.checkAuthStatus();
        setUser(loggedInUser);
      } catch (error) {
        console.error('Failed to check auth status:', error);
      } finally {
        setIsLoading(false);
      }
    };

    checkStatus();
  }, []);

  const login = async (email: string, password: string) => {
    const loggedInUser = await authService.login(email, password);
    setUser(loggedInUser);
  };

  const register = async (email: string, password: string, name: string, role: User['role']) => {
    const newUser = await authService.register(email, password, name, role);
    setUser(newUser);
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
  };

  const checkLimits = (type: 'tokens' | 'userStories', amount = 1): boolean => {
    if (!user) return false;
    return authService.checkLimits(user, type, amount);
  };

  const updateUsage = async (type: 'tokens' | 'userStories', amount: number) => {
    if (!user) return;
    const updatedUser = await authService.updateUsage(user, type, amount);
    setUser(updatedUser);
  };

  const updateUser = async (updatedUser: User) => {
    const newUserState = await authService.updateUser(updatedUser);
    setUser(newUserState);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        register,
        isLoading,
        checkLimits,
        updateUsage,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
