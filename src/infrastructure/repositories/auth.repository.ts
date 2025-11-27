import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '../../domain/auth/user.types';
import { createApiUrl, apiRequestJson, apiRequest } from '../services/api-config';
import { logger } from '../utils/logger';

const AUTH_TOKEN_KEY = 'auth_token';
const USER_DATA_KEY = 'user';

export const authRepository = {
  async login(email: string, password: string): Promise<{ user: User; token: string }> {
    const users = await apiRequestJson<User[]>(createApiUrl(`/users?email=${email}`));

    if (users.length === 0) {
      throw new Error('Usuario no encontrado');
    }

    const foundUser = users[0] as any; // Assuming password comes from mock API

    if (foundUser.password !== password) {
      throw new Error('Contraseña incorrecta');
    }

    const token = btoa(JSON.stringify({ userId: foundUser.id, exp: Date.now() + 86400000 }));
    const { password: _, ...userWithoutPassword } = foundUser;

    return { user: userWithoutPassword, token };
  },

  async register(email: string, password: string, name: string, role: User['role']): Promise<{ user: User; token: string }> {
    const existingUsers = await apiRequestJson<User[]>(createApiUrl(`/users?email=${email}`));

    if (existingUsers.length > 0) {
      throw new Error('El correo ya está registrado');
    }

    const newUser = {
      email,
      password,
      name,
      role,
      avatar: `https://i.pravatar.cc/150?u=${email}`,
      subscription: {
        plan: 'free' as const,
        tokensUsed: 0,
        tokensLimit: 100,
        userStoriesUsed: 0,
        userStoriesLimit: 10,
      },
      createdAt: new Date().toISOString(),
      resume: {
        skills: [],
        experience: '0 years',
        certifications: [],
      },
    };

    const createdUser = await apiRequestJson<User>(createApiUrl('/users'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newUser),
    });

    const token = btoa(JSON.stringify({ userId: createdUser.id, exp: Date.now() + 86400000 }));
    const { password: _, ...userWithoutPassword } = createdUser as any;

    return { user: userWithoutPassword, token };
  },

  async saveSession(token: string, user: User): Promise<void> {
    await AsyncStorage.setItem(AUTH_TOKEN_KEY, token);
    await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(user));
  },

  async clearSession(): Promise<void> {
    await AsyncStorage.removeItem(AUTH_TOKEN_KEY);
    await AsyncStorage.removeItem(USER_DATA_KEY);
  },

  async getSession(): Promise<{ token: string; user: User } | null> {
    const token = await AsyncStorage.getItem(AUTH_TOKEN_KEY);
    const userData = await AsyncStorage.getItem(USER_DATA_KEY);

    if (token && userData) {
      try {
        const user = JSON.parse(userData);
        return { token, user };
      } catch (error) {
        logger.error('Error parsing user data from storage', error);
        await this.clearSession();
        return null;
      }
    }
    return null;
  },

  async updateUser(user: User): Promise<void> {
    await apiRequest(createApiUrl(`/users/${user.id}`), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subscription: user.subscription,
        }),
      });
    await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(user));
  },
};
