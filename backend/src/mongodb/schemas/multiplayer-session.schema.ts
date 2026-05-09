import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class MultiplayerSession extends Document {
  @Prop({ required: true })
  roomId: string;

  @Prop({ required: true })
  lessonId: string;

  @Prop({ type: [String], required: true })
  players: string[];

  @Prop({ type: [Object], default: [] })
  strokes: any[];

  @Prop({ default: false })
  isActive: boolean;

  @Prop()
  startedAt?: Date;

  @Prop()
  endedAt?: Date;
}

export const MultiplayerSessionSchema = SchemaFactory.createForClass(MultiplayerSession);


