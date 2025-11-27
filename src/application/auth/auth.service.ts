import { User } from '../../domain/auth/user.types';
import { authRepository } from '../../infrastructure/repositories/auth.repository';

export const authService = {
  async login(email: string, password: string): Promise<User> {
    const { user, token } = await authRepository.login(email, password);
    await authRepository.saveSession(token, user);
    return user;
  },

  async register(email: string, password: string, name: string, role: User['role']): Promise<User> {
    const { user, token } = await authRepository.register(email, password, name, role);
    await authRepository.saveSession(token, user);
    return user;
  },

  async logout(): Promise<void> {
    await authRepository.clearSession();
  },

  async checkAuthStatus(): Promise<User | null> {
    const session = await authRepository.getSession();
    return session ? session.user : null;
  },

  checkLimits(user: User, type: 'tokens' | 'userStories', amount = 1): boolean {
    if (user.subscription.plan === 'premium') return true;

    if (type === 'tokens') {
      return user.subscription.tokensUsed + amount <= user.subscription.tokensLimit;
    } else {
      return user.subscription.userStoriesUsed + amount <= user.subscription.userStoriesLimit;
    }
  },

  async updateUsage(user: User, type: 'tokens' | 'userStories', amount: number): Promise<User> {
    const updatedUser = { ...user };

    if (type === 'tokens') {
      updatedUser.subscription.tokensUsed += amount;
    } else {
      updatedUser.subscription.userStoriesUsed += amount;
    }

    await authRepository.updateUser(updatedUser);
    return updatedUser;
  },

  async updateUser(user: User): Promise<User> {
    await authRepository.updateUser(user);
    return user;
  },
};
