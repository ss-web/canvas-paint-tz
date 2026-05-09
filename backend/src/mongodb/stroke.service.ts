import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Stroke, StrokeSchema } from './schemas/stroke.schema';

@Injectable()
export class StrokeService {
  constructor(
    @InjectModel(Stroke.name) private strokeModel: Model<Stroke>,
  ) {}

  async create(strokeData: any): Promise<Stroke> {
    const stroke = new this.strokeModel(strokeData);
    return stroke.save();
  }

  async findByUserAndLesson(userId: string, lessonId: string): Promise<Stroke[]> {
    return this.strokeModel.find({ userId, lessonId }).exec();
  }

  async findByRoom(roomId: string): Promise<Stroke[]> {
    return this.strokeModel.find({ roomId }).exec();
  }

  async update(id: string, strokeData: any): Promise<Stroke> {
    return this.strokeModel.findByIdAndUpdate(id, strokeData, { new: true }).exec();
  }

  async delete(id: string): Promise<Stroke> {
    return this.strokeModel.findByIdAndDelete(id).exec();
  }

  async deleteByUserAndLesson(userId: string, lessonId: string): Promise<void> {
    await this.strokeModel.deleteMany({ userId, lessonId }).exec();
  }
}


