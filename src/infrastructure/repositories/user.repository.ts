import { User } from '../../domain/auth/user.types';
import { createApiUrl, apiRequestJson } from '../services/api-config';

export const userRepository = {
  async getUsers(): Promise<User[]> {
    return await apiRequestJson<User[]>(createApiUrl('/users'));
  },

  async getUserById(userId: string): Promise<User | null> {
    try {
      return await apiRequestJson<User>(createApiUrl(`/users/${userId}`));
    } catch (error) {
      return null;
    }
  },
};
