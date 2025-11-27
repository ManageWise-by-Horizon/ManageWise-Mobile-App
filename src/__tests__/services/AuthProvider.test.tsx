import { AuthProvider, useAuth } from '../../presentation/providers/AuthProvider';
import React from 'react';
import { renderHook, act } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage');

// Mock fetch
global.fetch = jest.fn();

describe('AuthProvider', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
    (AsyncStorage.setItem as jest.Mock).mockResolvedValue(undefined);
    (AsyncStorage.removeItem as jest.Mock).mockResolvedValue(undefined);
  });

  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <AuthProvider>{children}</AuthProvider>
  );

  describe('useAuth hook', () => {
    it('provides initial state', () => {
      const { result } = renderHook(() => useAuth(), { wrapper });
      
      expect(result.current.user).toBeNull();
      expect(result.current.token).toBeNull();
      expect(result.current.isLoading).toBe(true);
    });

    it('loads user from storage on mount', async () => {
      const mockUser = { id: '1', email: 'test@test.com', name: 'Test' };
      const mockToken = 'test-token';

      (AsyncStorage.getItem as jest.Mock)
        .mockResolvedValueOnce(JSON.stringify(mockUser))
        .mockResolvedValueOnce(mockToken);

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        await new Promise((resolve) => setTimeout(resolve, 100));
      });

      expect(AsyncStorage.getItem).toHaveBeenCalledWith('user');
      expect(AsyncStorage.getItem).toHaveBeenCalledWith('token');
    });

    it('handles login correctly', async () => {
      const mockResponse = {
        user: { id: '1', email: 'test@test.com', name: 'Test' },
        token: 'new-token',
      };

      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
      });

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        await result.current.login('test@test.com', 'password');
      });

      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        'user',
        JSON.stringify(mockResponse.user)
      );
      expect(AsyncStorage.setItem).toHaveBeenCalledWith('token', mockResponse.token);
    });

    it('handles logout correctly', async () => {
      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        await result.current.logout();
      });

      expect(AsyncStorage.removeItem).toHaveBeenCalledWith('user');
      expect(AsyncStorage.removeItem).toHaveBeenCalledWith('token');
      expect(result.current.user).toBeNull();
      expect(result.current.token).toBeNull();
    });

    it('handles login failure', async () => {
      (global.fetch as jest.Mock).mockResolvedValueOnce({
        ok: false,
        status: 401,
      });

      const { result } = renderHook(() => useAuth(), { wrapper });

      await act(async () => {
        try {
          await result.current.login('wrong@test.com', 'wrongpass');
        } catch (error) {
          expect(error).toBeDefined();
        }
      });

      expect(result.current.user).toBeNull();
    });
  });
});
