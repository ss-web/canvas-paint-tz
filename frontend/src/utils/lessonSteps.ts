import { Lesson } from 'src/types';

export interface LessonStep {
  id: string;
  title: string;
  description: string;
  isCompleted: boolean;
  isActive: boolean;
}

export const getLessonSteps = (lessonId: string): LessonStep[] => {
  switch (lessonId) {
    case 'lesson-1':
      return [
        {
          id: 'step-1',
          title: 'Step 1: Draw the Circle',
          description: 'Draw a large circle for the face',
          isCompleted: false,
          isActive: true,
        },
        {
          id: 'step-2',
          title: 'Step 2: Add the eyes',
          description: 'Draw two small circles for the eyes',
          isCompleted: false,
          isActive: false,
        },
        {
          id: 'step-3',
          title: 'Step 3: Draw the smile',
          description: 'Draw a curved line for the smile',
          isCompleted: false,
          isActive: false,
        },
      ];
    default:
      return [];
  }
};

export const isLessonLocked = (lessonId: string): boolean => {
  const lockedLessons = ['lesson-2', 'lesson-3'];
  return lockedLessons.includes(lessonId);
};

export const getLessonStatus = (lessonId: string): 'available' | 'locked' | 'completed' => {
  if (isLessonLocked(lessonId)) {
    return 'locked';
  }
  // TODO: Add logic to check if lesson is completed
  return 'available';
};

