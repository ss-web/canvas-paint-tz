import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Stroke extends Document {
  @Prop({ required: true })
  id: string;

  @Prop({ type: [Number], required: true })
  points: number[];

  @Prop({ required: true, enum: ['line', 'erase'] })
  type: string;

  @Prop({ required: true })
  stepId: string;

  @Prop({ required: true })
  userId: string;

  @Prop({ required: true })
  lessonId: string;

  @Prop({ required: true })
  timestamp: number;

  @Prop()
  color?: string;

  @Prop()
  strokeWidth?: number;
}

export const StrokeSchema = SchemaFactory.createForClass(Stroke);


