import { create } from 'zustand';
import { Stroke } from '../types';

interface DrawingState {
  strokes: Stroke[];
  history: Stroke[][][];
  historyPointer: number;
  currentStep: number;
  addStroke: (stroke: Stroke) => void;
  updateStroke: (id: string, updatedStroke: Stroke) => void;
  removeStroke: (id: string) => void;
  clearStrokes: () => void;
  saveHistory: () => void;
  undo: () => void;
  redo: () => void;
  setCurrentStep: (step: number) => void;
}

export const useDrawingStore = create<DrawingState>((set, get) => ({
  strokes: [],
  history: [[[]]],
  historyPointer: 0,
  currentStep: 0,

  addStroke: (stroke) => {
    set((state) => {
      const newStrokes = [...state.strokes, stroke];
      return { strokes: newStrokes };
    });
  },

  updateStroke: (id, updatedStroke) => {
    set((state) => ({
      strokes: state.strokes.map((stroke) =>
        stroke.id === id ? updatedStroke : stroke
      ),
    }));
  },

  removeStroke: (id) => {
    set((state) => ({
      strokes: state.strokes.filter((stroke) => stroke.id !== id),
    }));
  },

  clearStrokes: () => {
    set((state) => ({
      strokes: [],
      history: [[[]]],
      historyPointer: 0,
      currentStep: 0,
    }));
  },

  saveHistory: () => {
    const { strokes, history, historyPointer, currentStep } = get();
    const currentStrokes = [...strokes];
    const newHistory = history.slice(0, currentStep + 1); // Сохраняем историю до текущего шага
    newHistory[currentStep] = (newHistory[currentStep] || []).slice(0, historyPointer + 1);
    newHistory[currentStep].push(currentStrokes);
    set({
      history: newHistory,
      historyPointer: newHistory[currentStep]?.length - 1 || 0,
    });
  },

  undo: () => {
    const { history, historyPointer, currentStep } = get();
    if (historyPointer > 0) {
      const newPointer = historyPointer - 1;
      set({
        strokes: [...history[currentStep][newPointer]],
        historyPointer: newPointer,
      });
    }
  },

  redo: () => {
    const { history, historyPointer, currentStep } = get();
    if (historyPointer < history[currentStep]?.length - 1) {
      const newPointer = historyPointer + 1;
      set({
        strokes: [...history[currentStep][newPointer]],
        historyPointer: newPointer,
      });
    }
  },

  setCurrentStep: (step) => {
    const { history, strokes } = get();
    const newHistory = [...history];
    if (!newHistory[step]) {
      newHistory[step] = [[]];
    }
    set({
      currentStep: step,
      strokes: [...(newHistory[step][0] || [])],
      historyPointer: 0,
    });
  },
}));