import { useState, useEffect } from 'react';
import { apiClient } from 'src/services/api';

// Кеш для хранения пользователя в рамках сессии
let cachedUser: { id: string; fingerprint: string } | null = null;
let userPromise: Promise<{ id: string; fingerprint: string }> | null = null;

export const useUserByIP = () => {
  const [userId, setUserId] = useState<string | null>(cachedUser?.id || null);
  const [isLoading, setIsLoading] = useState(!cachedUser);

  useEffect(() => {
    const createOrGetUser = async () => {
      console.log('useUserByIP: Starting user creation/retrieval');
      
      // Если пользователь уже закеширован, используем его
      if (cachedUser) {
        console.log('useUserByIP: Using cached user:', cachedUser);
        setUserId(cachedUser.id);
        setIsLoading(false);
        return;
      }

      // Если запрос уже выполняется, ждем его
      if (userPromise) {
        console.log('useUserByIP: Waiting for existing promise');
        try {
          const user = await userPromise;
          cachedUser = user;
          setUserId(user.id);
        } catch (error) {
          console.error('Failed to get cached user:', error);
        } finally {
          setIsLoading(false);
        }
        return;
      }

      // Создаем новый запрос
      console.log('useUserByIP: Creating new user request');
      userPromise = apiClient.createOrGetUserByIP() as Promise<{ id: string; fingerprint: string }>;
      
      try {
        const user = await userPromise;
        console.log('User created/retrieved:', user);
        cachedUser = user;
        setUserId(user.id);
      } catch (error) {
        console.error('Failed to create/get user:', error);
      } finally {
        setIsLoading(false);
        userPromise = null;
      }
    };

    createOrGetUser();
  }, []);

  return {
    userId,
    isLoading,
  };
};
