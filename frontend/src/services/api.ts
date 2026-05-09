import { generateBrowserFingerprint } from 'src/utils/browserFingerprint';

const API_BASE_URL = process.env.NEXT_PUBLIC_APP_API_URL || 'http://localhost:3001';

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    return response.json();
  }

  // User API
  async createOrGetUserByIP() {
    const browserFingerprint = generateBrowserFingerprint();
    return this.request('/users/by-ip', {
      method: 'POST',
      body: JSON.stringify({ browserFingerprint }),
    });
  }

  async updateUserScore(userId: string, score: number) {
    return this.request(`/users/${userId}/score`, {
      method: 'PUT',
      body: JSON.stringify({ score }),
    });
  }

  // Lesson API
  async getLessons() {
    return this.request('/lessons');
  }

  async getLesson(lessonId: string) {
    return this.request(`/lessons/${lessonId}`);
  }

  // Drawing API
  async processStroke(userId: string, lessonId: string, stroke: any) {
    return this.request('/drawing/stroke', {
      method: 'POST',
      body: JSON.stringify({ ...stroke, userId, lessonId }),
    });
  }

  async getStrokesForLesson(userId: string, lessonId: string) {
    return this.request(`/drawing/strokes/${userId}/${lessonId}`);
  }

  async getStrokesForRoom(roomId: string) {
    return this.request(`/drawing/strokes/room/${roomId}`);
  }

  async clearStrokesForLesson(userId: string, lessonId: string) {
    return this.request(`/drawing/strokes/clear/${userId}/${lessonId}`, {
      method: 'POST',
    });
  }

  async getUser(username: string) {
    return this.request(`/users/${username}`);
  }

  async createUser(username: string) {
    return this.request('/users', {
      method: 'POST',
      body: JSON.stringify({ username }),
    });
  }

  // Lesson Progress API
  async getUserProgress(userId: string, lessonId: string) {
    return this.request(`/users/${userId}/progress/${lessonId}`);
  }

  async completeLessonStep(lessonId: string, userId: string, stepIndex: number) {
    return this.request(`/lessons/${lessonId}/complete-step`, {
      method: 'POST',
      body: JSON.stringify({ userId, stepIndex }),
    });
  }

  async resetLessonProgress(lessonId: string, userId: string) {
    return this.request(`/lessons/${lessonId}/reset-progress`, {
      method: 'POST',
      body: JSON.stringify({ userId }),
    });
  }

  // Multiplayer API
  async getActiveRooms(lessonId: string) {
    return this.request(`/multiplayer/rooms?lessonId=${lessonId}`);
  }

  async createRoom(lessonId: string, roomName: string) {
    return this.request('/multiplayer/rooms', {
      method: 'POST',
      body: JSON.stringify({ lessonId, roomName }),
    });
  }
}

export const apiClient = new ApiClient(API_BASE_URL);
