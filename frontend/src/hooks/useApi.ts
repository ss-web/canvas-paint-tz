import { useState, useEffect } from 'react';
import { apiClient } from 'src/services/api';

export const useApi = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const execute = async <T>(apiCall: () => Promise<T>): Promise<T | null> => {
    try {
      setIsLoading(true);
      setError(null);
      const result = await apiCall();
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      console.error('API Error:', errorMessage);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    execute,
    isLoading,
    error,
    clearError: () => setError(null),
  };
};

export const useLessons = () => {
  const [lessons, setLessons] = useState<any[]>([]);
  const { execute, isLoading, error } = useApi();

  useEffect(() => {
    execute(async () => {
      const result: any = await apiClient.getLessons();
      setLessons(result);
      return result;
    });
  }, []);

  return { lessons, isLoading, error };
};

export const useUser = (username?: string) => {
  const [user, setUser] = useState<any>(null);
  const { execute, isLoading, error } = useApi();

  useEffect(() => {
    if (username) {
      execute(async () => {
        const result = await apiClient.getUser(username);
        setUser(result);
        return result;
      });
    }
  }, [username]);

  const createUser = async (username: string) => {
    return execute(async () => {
      const result = await apiClient.createUser(username);
      setUser(result);
      return result;
    });
  };

  return { user, createUser, isLoading, error };
};


