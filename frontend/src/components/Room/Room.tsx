import React, { useEffect, useState } from 'react';
import { useSocketStore, useDrawingStore } from 'src/stores';
import { DrawingBoard } from 'src/components/DrawingBoard';
import { ReferenceImage } from 'src/components/ReferenceImage';
import { LessonProgress } from 'src/components/LessonProgress';
import { getLessonSteps, LessonStep } from 'src/utils/lessonSteps';
import { validateStrokesForStep } from 'src/utils/strokeValidation';
import { useUserByIP } from 'src/hooks/useUserByIP';
import { apiClient } from 'src/services/api';

interface RoomProps {
  roomId: string;
  lessonId: string;
}

export const Room: React.FC<RoomProps> = ({ roomId, lessonId }) => {
  const {
    connect,
    disconnect,
    isConnected,
    players,
    onStrokeReceived,
  } = useSocketStore();

  const { addStroke, clearStrokes, strokes, undo, redo, history, historyPointer, currentStep, setCurrentStep } = useDrawingStore();
  const { userId, isLoading: userLoading } = useUserByIP();
  const [steps, setSteps] = useState<LessonStep[]>(getLessonSteps(lessonId));
  const [validationResult, setValidationResult] = useState<any>(null);
  const [currentAccuracy, setCurrentAccuracy] = useState(0);

  // Отладочная информация
  console.log('Room component - userId:', userId, 'userLoading:', userLoading, 'isConnected:', isConnected);

  useEffect(() => {
    if (window.location.search.includes('mode=multiplayer') && userId) {
      console.log('Connecting to room with userId:', userId);
      connect(roomId, userId, lessonId);

      onStrokeReceived((stroke) => {
        addStroke(stroke);
      });
    }

    return () => {
      if (window.location.search.includes('mode=multiplayer')) {
        disconnect();
      }
    };
  }, [roomId, lessonId, userId, connect, disconnect, onStrokeReceived, addStroke]);

  if (userLoading) {
    return <div>Loading user...</div>;
  }

  if (window.location.search.includes('mode=multiplayer') && userId && !isConnected) {
    return <div>Connecting to room...</div>;
  }

  const handleClearCanvas = async () => {
    // Очищаем холст
    clearStrokes();
    
    // Сбрасываем прогресс урока в бекенде
    if (userId) {
      try {
        await apiClient.resetLessonProgress(lessonId, userId);
      } catch (error) {
        console.error('Failed to reset lesson progress:', error);
      }
    }
    
    // Сбрасываем шаги урока
    setSteps(getLessonSteps(lessonId));
    setValidationResult(null);
    setCurrentAccuracy(0);
  };

  const validateCurrentStep = () => {
    const result = validateStrokesForStep(strokes, currentStep);
    setValidationResult(result);
    setCurrentAccuracy(result.accuracy || 0);

    if (result.stepCompleted || (result.accuracy && result.accuracy >= 0.8)) {
      const nextStep = Math.min(currentStep + 1, steps.length - 1);

      if (nextStep > currentStep) {
        setCurrentStep(nextStep);
        setSteps((prev) =>
          prev.map((step, index) => ({
            ...step,
            isActive: index === nextStep,
          }))
        );
      } else if (nextStep === steps.length - 1 && currentStep === steps.length - 1) {
        alert('🎉 Congratulations! You have completed the lesson!');
      }
    }
  };

  return (
    <div className="py-4">
      <header className="mb-6 flex flex-col md:flex-row md:justify-between md:items-start gap-4">
        <div>
          <h2 className="text-lg md:text-xl font-bold">Комната: {roomId}</h2>
          {window.location.search.includes('mode=multiplayer') && (
            <p className="text-sm md:text-base">Players: {players.join(', ')}</p>
          )}
          <button
            onClick={handleClearCanvas}
            className="mt-2 px-3 md:px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-sm md:text-base"
          >
            Clear canvas
          </button>
        </div>

        <div className="w-full md:min-w-[300px] md:w-auto">
          <div className="flex gap-2 mb-3 justify-between">
            <button
              onClick={undo}
              disabled={historyPointer <= 0}
              className="w-full px-2 md:px-3 py-1 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed text-xs md:text-sm"
            >
              ← Undo
            </button>
            <button
              onClick={redo}
              disabled={historyPointer >= history[currentStep]?.length - 1}
              className="w-full px-2 md:px-3 py-1 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed text-xs md:text-sm"
            >
              Redo →
            </button>
          </div>

          <button
            onClick={validateCurrentStep}
            className="w-full bg-blue-600 text-white py-2 px-3 md:px-4 rounded-lg hover:bg-blue-700 transition-colors text-sm md:text-base"
          >
            Check step
          </button>
        </div>
      </header>

      <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 justify-center">
        <div className="flex-shrink-0 relative justify-center flex items-center flex-col">
          <h3 className="text-base md:text-lg font-semibold mb-2 w-full">Your canvas</h3>
          <div className="w-full max-w-full overflow-hidden">
            <DrawingBoard
              width={800}
              height={600}
              lessonId={lessonId}
              userId={userId || undefined}
            />
          </div>

          <div className="mt-4 absolute pointer-events-none">
            <ReferenceImage lessonId={lessonId} />
          </div>
        </div>

        <div className="w-full lg:w-80 flex-shrink-0">
          {userId && (
            <LessonProgress
              lessonId={lessonId}
              userId={userId}
              accuracy={currentAccuracy}
            />
          )}
        </div>
      </div>
    </div>
  );
};