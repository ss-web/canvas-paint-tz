import React from 'react';
import { useLessonProgress } from 'src/hooks/useLessonProgress';

interface LessonProgressProps {
  lessonId: string;
  userId?: string;
  onStepComplete?: (stepIndex: number) => void;
  accuracy?: number;
}

export const LessonProgress: React.FC<LessonProgressProps> = ({ 
  lessonId, 
  userId, 
  onStepComplete,
  accuracy = 0
}) => {
  const { 
    progress, 
    completeStep, 
    isStepCompleted, 
    isStepUnlocked 
  } = useLessonProgress(lessonId, userId);

  const steps = [
    {
      id: 'step-1',
      title: 'Step 1: Draw the Face',
      description: 'Draw a large circle for the face',
      icon: '⭕',
    },
    {
      id: 'step-2', 
      title: 'Step 2: Add the Eyes',
      description: 'Draw two small circles for the eyes',
      icon: '👀',
    },
    {
      id: 'step-3',
      title: 'Step 3: Draw the Smile', 
      description: 'Draw a curved line for the smile',
      icon: '😊',
    },
  ];

  const handleStepClick = async (stepIndex: number) => {
    if (isStepUnlocked(stepIndex) && !isStepCompleted(stepIndex)) {
      await completeStep(stepIndex);
      onStepComplete?.(stepIndex);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 ml-auto">
      <h3 className="text-lg font-semibold mb-4 flex items-center">
        <span className="mr-2">📚</span>
        Lesson Progress
      </h3>
      
      <div className="space-y-3">
        {steps.map((step, index) => {
          const isCompleted = isStepCompleted(index);
          const isUnlocked = isStepUnlocked(index);
          const isActive = index === progress.currentStep;

          return (
            <div
              key={step.id}
              className={`p-3 rounded-lg border-2 transition-all ${
                isCompleted
                  ? 'bg-green-50 border-green-300 text-green-800'
                  : isActive
                  ? 'bg-blue-50 border-blue-300 text-blue-800'
                  : isUnlocked
                  ? 'bg-gray-50 border-gray-200 text-gray-700'
                  : 'bg-gray-100 border-gray-200 text-gray-400'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <span className="text-2xl mr-3">
                    {isCompleted ? '✅' : isActive ? '🎯' : step.icon}
                  </span>
                  <div>
                    <div className="font-medium">{step.title}</div>
                    <div className="text-sm opacity-75">{step.description}</div>
                  </div>
                </div>
                {isCompleted && (
                  <span className="text-green-600 font-bold">✓</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4 pt-4 border-t space-y-3">
        {/* Step Progress */}
        <div className="flex justify-between items-center text-sm text-gray-600">
          <span>Steps: {progress.completedSteps.length}/{progress.totalSteps}</span>
          <span className="font-medium">
            {progress.isCompleted ? '🎉 Completed!' : `${Math.round((progress.completedSteps.length / progress.totalSteps) * 100)}%`}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${(progress.completedSteps.length / progress.totalSteps) * 100}%` }}
          />
        </div>

        {/* Drawing Accuracy */}
        <div className="flex justify-between items-center text-sm text-gray-600">
          <span>Drawing Accuracy</span>
          <span className="font-medium">
            {Math.round(accuracy * 100)}%
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className={`h-2 rounded-full transition-all duration-300 ${
              accuracy >= 0.8 ? 'bg-green-500' : 
              accuracy >= 0.6 ? 'bg-yellow-500' : 
              'bg-red-500'
            }`}
            style={{ width: `${Math.min(accuracy * 100, 100)}%` }}
          />
        </div>
        
        {/* Overall Score */}
        <div className="flex justify-between items-center text-sm text-gray-600">
          <span>Overall Score</span>
          <span className="font-medium">
            {Math.round(((progress.completedSteps.length / progress.totalSteps) * 0.7 + accuracy * 0.3) * 100)}%
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div 
            className="bg-gradient-to-r from-blue-500 to-purple-600 h-3 rounded-full transition-all duration-500"
            style={{ 
              width: `${Math.min(((progress.completedSteps.length / progress.totalSteps) * 0.7 + accuracy * 0.3) * 100, 100)}%` 
            }}
          />
        </div>
      </div>
    </div>
  );
};
