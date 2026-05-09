import React, { useRef, useEffect, useCallback } from 'react';
import { Stage, Layer, Line } from 'react-konva';
import { useDrawingStore, useSocketStore } from 'src/stores';
import { createStroke } from 'src/utils/canvas';
import { CANVAS_CONFIG } from 'src/constants';
import { apiClient } from 'src/services/api';
import { debounce } from 'src/utils/debounce';

interface DrawingBoardProps {
  width: number;
  height: number;
  lessonId: string;
  userId?: string;
}

export const DrawingBoard: React.FC<DrawingBoardProps> = ({ width, height, lessonId, userId }) => {
  const stageRef = useRef<any>(null);
  const isDrawing = useRef(false);

  const { strokes, addStroke, updateStroke, saveHistory, history, currentStep } = useDrawingStore();
  const { socket, emitStroke } = useSocketStore();

  const debouncedSendToBackend = useCallback(
    debounce((stroke: any) => {
      if (userId) {
        apiClient.processStroke(userId, lessonId, stroke).catch(console.error);
      }
    }, 300),
    [userId, lessonId]
  );

  const handleMouseDown = (e: any) => {
    isDrawing.current = true;
    const pos = e.target.getStage().getPointerPosition();
    const newStroke = createStroke([pos.x, pos.y]);

    addStroke(newStroke);
    debouncedSendToBackend(newStroke);
    emitStroke(newStroke);
  };

  const handleMouseMove = (e: any) => {
    if (!isDrawing.current) return;

    const pos = e.target.getStage().getPointerPosition();
    const lastStroke = strokes[strokes.length - 1];

    if (lastStroke) {
      const updatedStroke = {
        ...lastStroke,
        points: [...lastStroke.points, pos.x, pos.y],
      };

      updateStroke(lastStroke.id, updatedStroke);
      debouncedSendToBackend(updatedStroke);
      emitStroke(updatedStroke);
    }
  };

  const handleMouseUp = () => {
    isDrawing.current = false;
    saveHistory();
  };

  // Собираем все завершенные мазки из предыдущих шагов
  const completedStrokes = history
    .slice(0, currentStep)
    .flatMap((stepHistory) => stepHistory[stepHistory.length - 1] || []);

  // Текущие активные мазки (для отображения в реальном времени)
  const activeStrokes = strokes;

  // Объединяем завершенные и активные мазки
  const allStrokes = [...completedStrokes, ...activeStrokes];

  return (
    <div className="inline-block border-2 border-gray-300 rounded-lg">
      <Stage
        width={width}
        height={height}
        onMouseDown={handleMouseDown}
        onMousemove={handleMouseMove}
        onMouseup={handleMouseUp}
        ref={stageRef}
      >
        <Layer>
          {allStrokes.map((stroke) => (
            <Line
              key={stroke.id}
              points={stroke.points}
              stroke={stroke.color || CANVAS_CONFIG.STROKE_COLOR}
              strokeWidth={stroke.strokeWidth || CANVAS_CONFIG.STROKE_WIDTH}
              tension={0.5}
              lineCap="round"
              lineJoin="round"
            />
          ))}
        </Layer>
      </Stage>
    </div>
  );
};