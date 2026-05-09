import { Test, TestingModule } from '@nestjs/testing';
import { DrawingValidationService } from './drawing-validation.service';
import { StrokeDto, StrokeType } from './dto/stroke.dto';

describe('DrawingValidationService', () => {
  let service: DrawingValidationService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [DrawingValidationService],
    }).compile();

    service = module.get<DrawingValidationService>(DrawingValidationService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('validateStroke', () => {
    it('should validate a simple line stroke', async () => {
      const stroke: StrokeDto = {
        id: 'test-stroke-1',
        points: [0, 0, 10, 10, 20, 20],
        type: StrokeType.LINE,
        stepId: 'step-1',
        userId: 'user-1',
        lessonId: 'lesson-1',
        timestamp: Date.now(),
      };

      const result = await service.validateStroke('lesson-1', stroke);

      expect(result).toHaveProperty('isValid');
      expect(result).toHaveProperty('accuracy');
      expect(result).toHaveProperty('feedback');
      expect(typeof result.isValid).toBe('boolean');
      expect(typeof result.accuracy).toBe('number');
      expect(result.accuracy).toBeGreaterThanOrEqual(0);
      expect(result.accuracy).toBeLessThanOrEqual(1);
    });

    it('should handle empty stroke', async () => {
      const stroke: StrokeDto = {
        id: 'test-stroke-2',
        points: [],
        type: StrokeType.LINE,
        stepId: 'step-1',
        userId: 'user-1',
        lessonId: 'lesson-1',
        timestamp: Date.now(),
      };

      const result = await service.validateStroke('lesson-1', stroke);

      expect(result.isValid).toBe(false);
      expect(result.accuracy).toBe(0);
    });

    it('should validate stroke with single point', async () => {
      const stroke: StrokeDto = {
        id: 'test-stroke-3',
        points: [5, 5],
        type: StrokeType.LINE,
        stepId: 'step-1',
        userId: 'user-1',
        lessonId: 'lesson-1',
        timestamp: Date.now(),
      };

      const result = await service.validateStroke('lesson-1', stroke);

      expect(result).toHaveProperty('isValid');
      expect(result).toHaveProperty('accuracy');
    });

    it('should complete validation within reasonable time', async () => {
      const stroke: StrokeDto = {
        id: 'test-stroke-4',
        points: Array.from({ length: 100 }, (_, i) => i),
        type: StrokeType.LINE,
        stepId: 'step-1',
        userId: 'user-1',
        lessonId: 'lesson-1',
        timestamp: Date.now(),
      };

      const startTime = Date.now();
      const result = await service.validateStroke('lesson-1', stroke);
      const endTime = Date.now();

      expect(endTime - startTime).toBeLessThan(200); // Should complete within 200ms
      expect(result).toHaveProperty('isValid');
    });
  });
});


