import { Stroke } from 'src/types';

interface ValidationResult {
  isValid: boolean;
  accuracy: number;
  feedback: string;
  stepCompleted?: boolean;
}

interface StepValidation {
  stepIndex: number;
  title: string;
  validate: (strokes: Stroke[]) => ValidationResult;
}

// Step 1: Circle validation (face)
const validateCircle = (strokes: Stroke[]): ValidationResult => {
  const circleStrokes = strokes.filter(s => s.type === 'line' && s.points.length >= 4);
  
  if (circleStrokes.length === 0) {
    return {
      isValid: false,
      accuracy: 0,
      feedback: 'Draw a circle for the face',
    };
  }

  // Simple circle detection - check if stroke forms roughly circular shape
  const stroke = circleStrokes[0];
  const points = stroke.points;
  
  if (points.length < 8) {
    return {
      isValid: false,
      accuracy: 0.3,
      feedback: 'Try to draw a more complete circle',
    };
  }

  // Calculate center and radius
  let minX = points[0], maxX = points[0];
  let minY = points[1], maxY = points[1];
  
  for (let i = 0; i < points.length; i += 2) {
    minX = Math.min(minX, points[i]);
    maxX = Math.max(maxX, points[i]);
    minY = Math.min(minY, points[i + 1]);
    maxY = Math.max(maxY, points[i + 1]);
  }
  
  const centerX = (minX + maxX) / 2;
  const centerY = (minY + maxY) / 2;
  const radius = Math.max(maxX - minX, maxY - minY) / 2;
  
  // Check if it's roughly circular (not too elongated)
  const width = maxX - minX;
  const height = maxY - minY;
  const aspectRatio = Math.max(width, height) / Math.min(width, height);
  
  if (aspectRatio > 1.5) {
    return {
      isValid: false,
      accuracy: 0.4,
      feedback: 'Try to make the circle more round',
    };
  }

  // Check if it's large enough
  if (radius < 50) {
    return {
      isValid: false,
      accuracy: 0.5,
      feedback: 'Make the circle larger for the face',
    };
  }

  return {
    isValid: true,
    accuracy: 0.85,
    feedback: 'Great! You drew a nice circle for the face',
    stepCompleted: true,
  };
};

// Step 2: Eyes validation
const validateEyes = (strokes: Stroke[]): ValidationResult => {
  const eyeStrokes = strokes.filter(s => s.type === 'line' && s.points.length >= 4);
  
  if (eyeStrokes.length < 2) {
    return {
      isValid: false,
      accuracy: 0,
      feedback: 'Draw two circles for the eyes',
    };
  }

  // Check if we have at least 2 small circular shapes
  const circles = eyeStrokes.filter(stroke => {
    const points = stroke.points;
    if (points.length < 6) return false;
    
    let minX = points[0], maxX = points[0];
    let minY = points[1], maxY = points[1];
    
    for (let i = 0; i < points.length; i += 2) {
      minX = Math.min(minX, points[i]);
      maxX = Math.max(maxX, points[i]);
      minY = Math.min(minY, points[i + 1]);
      maxY = Math.max(maxY, points[i + 1]);
    }
    
    const width = maxX - minX;
    const height = maxY - minY;
    const size = Math.max(width, height);
    
    // Eyes should be small (20-60 pixels)
    return size >= 15 && size <= 60;
  });

  if (circles.length < 2) {
    return {
      isValid: false,
      accuracy: 0.3,
      feedback: 'Draw two small circles for the eyes',
    };
  }

  return {
    isValid: true,
    accuracy: 0.85,
    feedback: 'Perfect! You added the eyes',
    stepCompleted: true,
  };
};

// Step 3: Smile validation
const validateSmile = (strokes: Stroke[]): ValidationResult => {
  const smileStrokes = strokes.filter(s => s.type === 'line' && s.points.length >= 4);
  
  if (smileStrokes.length === 0) {
    return {
      isValid: false,
      accuracy: 0,
      feedback: 'Draw a curved line for the smile',
    };
  }

  // Check if any stroke has a curved shape (smile)
  const curvedStroke = smileStrokes.find(stroke => {
    const points = stroke.points;
    if (points.length < 6) return false;
    
    // Check if the stroke curves downward (smile shape)
    const startY = points[1];
    const endY = points[points.length - 1];
    const midIndex = Math.floor(points.length / 2);
    const midY = points[midIndex * 2 + 1];
    
    // For a smile, the middle should be lower than start and end
    return midY > startY && midY > endY;
  });

  if (!curvedStroke) {
    return {
      isValid: false,
      accuracy: 0.4,
      feedback: 'Try to draw a curved smile line',
    };
  }

  return {
    isValid: true,
    accuracy: 0.85,
    feedback: 'Excellent! You completed the smiley face!',
    stepCompleted: true,
  };
};

export const stepValidations: StepValidation[] = [
  {
    stepIndex: 0,
    title: 'Draw the Face',
    validate: validateCircle,
  },
  {
    stepIndex: 1,
    title: 'Add the Eyes',
    validate: validateEyes,
  },
  {
    stepIndex: 2,
    title: 'Draw the Smile',
    validate: validateSmile,
  },
];

export const validateStrokesForStep = (strokes: Stroke[], stepIndex: number): ValidationResult => {
  const validation = stepValidations[stepIndex];
  if (!validation) {
    return {
      isValid: false,
      accuracy: 0,
      feedback: 'Unknown step',
    };
  }

  return validation.validate(strokes);
};
