import { AppDataSource } from './data-source';
import { Lesson } from '../lesson/entities/lesson.entity';
import { initialLessons } from '../lesson/lesson.seed';

async function seed() {
  try {
    console.log('Initializing database connection...');
    await AppDataSource.initialize();
    console.log('Database connected successfully');

    const lessonRepository = AppDataSource.getRepository(Lesson);

    console.log('Starting seed process...');

    for (const lessonData of initialLessons) {
      const existingLesson = await lessonRepository.findOne({
        where: { id: lessonData.id },
      });

      if (!existingLesson) {
        const lesson = lessonRepository.create(lessonData);
        await lessonRepository.save(lesson);
        console.log(`✅ Seeded lesson: ${lessonData.title}`);
      } else {
        console.log(`⏭️  Lesson already exists: ${lessonData.title}`);
      }
    }

    console.log('🎉 Seed process completed successfully!');
  } catch (error) {
    console.error('❌ Error during seed process:', error);
    process.exit(1);
  } finally {
    await AppDataSource.destroy();
    console.log('Database connection closed');
  }
}

seed();


