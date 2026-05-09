import { useState, useEffect } from 'react';
import { apiClient } from 'src/services/api';

interface LessonProgress {
  lessonId: string;
  currentStep: number;
  completedSteps: number[];
  totalSteps: number;
  isCompleted: boolean;
}

export const useLessonProgress = (lessonId: string, userId?: string) => {
  const [progress, setProgress] = useState<LessonProgress>({
    lessonId,
    currentStep: 0,
    completedSteps: [],
    totalSteps: 3, // Default for smiley face
    isCompleted: false,
  });
  const [isLoading, setIsLoading] = useState(false);

  // Load progress from backend
  useEffect(() => {
    if (userId) {
      loadProgress();
    }
  }, [lessonId, userId]);

  const loadProgress = async () => {
    if (!userId) return;
    
    setIsLoading(true);
    try {
      // Get user progress from backend
      const data = await apiClient.getUserProgress(userId, lessonId) as any;
      setProgress({
        lessonId,
        currentStep: data?.currentStep || 0,
        completedSteps: data?.completedSteps || [],
        totalSteps: data?.totalSteps || 3,
        isCompleted: data?.isCompleted || false,
      });
    } catch (error) {
      console.error('Failed to load progress:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const completeStep = async (stepIndex: number) => {
    if (!userId || progress.completedSteps.includes(stepIndex)) return;

    try {
      // Send step completion to backend
      await apiClient.completeLessonStep(lessonId, userId, stepIndex);
      
      const newCompletedSteps = [...progress.completedSteps, stepIndex];
      const newCurrentStep = Math.max(progress.currentStep, stepIndex + 1);
      const isCompleted = newCompletedSteps.length >= progress.totalSteps;

      setProgress(prev => ({
        ...prev,
        currentStep: newCurrentStep,
        completedSteps: newCompletedSteps,
        isCompleted,
      }));
    } catch (error) {
      console.error('Failed to complete step:', error);
    }
  };

  const resetProgress = async () => {
    if (!userId) return;

    try {
      await apiClient.resetLessonProgress(lessonId, userId);

      setProgress({
        lessonId,
        currentStep: 0,
        completedSteps: [],
        totalSteps: progress.totalSteps,
        isCompleted: false,
      });
    } catch (error) {
      console.error('Failed to reset progress:', error);
    }
  };

  return {
    progress,
    isLoading,
    completeStep,
    resetProgress,
    isStepCompleted: (stepIndex: number) => progress.completedSteps.includes(stepIndex),
    isStepUnlocked: (stepIndex: number) => stepIndex <= progress.currentStep,
  };
};
