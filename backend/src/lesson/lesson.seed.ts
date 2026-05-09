import { Lesson } from './entities/lesson.entity';

export const initialLessons: Partial<Lesson>[] = [
  {
    id: 'lesson-1',
    title: 'Smiley Face',
    description: 'Learn to draw a simple smiley face step by step',
    difficulty: 'beginner',
    steps: [
      {
        id: 'step-1',
        title: 'Draw the face circle',
        description: 'Draw a large circle for the face',
        order: 1,
      },
      {
        id: 'step-2',
        title: 'Add the eyes',
        description: 'Draw two small circles for the eyes',
        order: 2,
      },
      {
        id: 'step-3',
        title: 'Draw the smile',
        description: 'Draw a curved line for the smile',
        order: 3,
      },
    ],
    estimatedTime: 10,
    isActive: true,
    order: 1,
  },
  {
    id: 'lesson-2',
    title: 'Human Face',
    description: 'Master the proportions and features of a human face',
    difficulty: 'intermediate',
    steps: [
      {
        id: 'step-1',
        title: 'Draw the head shape',
        description: 'Draw an oval for the head',
        order: 1,
      },
      {
        id: 'step-2',
        title: 'Add facial guidelines',
        description: 'Draw horizontal and vertical lines for proportions',
        order: 2,
      },
      {
        id: 'step-3',
        title: 'Draw the eyes',
        description: 'Add eyes along the horizontal guideline',
        order: 3,
      },
      {
        id: 'step-4',
        title: 'Add the nose',
        description: 'Draw the nose below the eyes',
        order: 4,
      },
      {
        id: 'step-5',
        title: 'Draw the mouth',
        description: 'Add the mouth below the nose',
        order: 5,
      },
      {
        id: 'step-6',
        title: 'Add the ears',
        description: 'Draw ears on the sides of the head',
        order: 6,
      },
      {
        id: 'step-7',
        title: 'Add hair',
        description: 'Draw hair on top of the head',
        order: 7,
      },
      {
        id: 'step-8',
        title: 'Add details',
        description: 'Add eyebrows, eyelashes, and other details',
        order: 8,
      },
    ],
    estimatedTime: 30,
    isActive: true,
    order: 2,
  },
  {
    id: 'lesson-3',
    title: 'Landscape Drawing',
    description: 'Create beautiful landscapes with perspective and depth',
    difficulty: 'advanced',
    steps: [
      {
        id: 'step-1',
        title: 'Draw the horizon line',
        description: 'Establish the horizon line for perspective',
        order: 1,
      },
      {
        id: 'step-2',
        title: 'Add the sky',
        description: 'Draw clouds and sky elements',
        order: 2,
      },
      {
        id: 'step-3',
        title: 'Draw distant mountains',
        description: 'Add mountains in the background',
        order: 3,
      },
      {
        id: 'step-4',
        title: 'Add middle ground',
        description: 'Draw trees and hills in the middle distance',
        order: 4,
      },
      {
        id: 'step-5',
        title: 'Draw foreground elements',
        description: 'Add rocks, grass, and other foreground details',
        order: 5,
      },
      {
        id: 'step-6',
        title: 'Add water features',
        description: 'Draw rivers, lakes, or streams',
        order: 6,
      },
      {
        id: 'step-7',
        title: 'Add shadows',
        description: 'Add shadows for depth and realism',
        order: 7,
      },
      {
        id: 'step-8',
        title: 'Add texture details',
        description: 'Add texture to rocks, trees, and other elements',
        order: 8,
      },
      {
        id: 'step-9',
        title: 'Add atmospheric perspective',
        description: 'Use lighter colors for distant objects',
        order: 9,
      },
      {
        id: 'step-10',
        title: 'Final touches',
        description: 'Add final details and highlights',
        order: 10,
      },
    ],
    estimatedTime: 45,
    isActive: true,
    order: 3,
  },
];


