import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { Quiz } from '../models/Quiz.js';
import { ensureAchievementsSeeded } from '../services/achievementService.js';
import { SAMPLE_QUIZZES } from './seedData.js';

export async function seedDatabase({ silent = false } = {}) {
  await ensureAchievementsSeeded();

  let addedQuizzes = 0;
  for (const quizData of SAMPLE_QUIZZES) {
    const exists = await Quiz.findOne({
      title: quizData.title,
      source: 'library',
    });
    if (!exists) {
      await Quiz.create(quizData);
      addedQuizzes += 1;
    }
  }

  if (!silent) {
    console.log(`Seed complete: achievements ensured, ${addedQuizzes} library quizzes added.`);
  }
}

// Allow direct CLI execution: npm run seed
const isMain = process.argv[1] && process.argv[1].endsWith('seed.js');
if (isMain) {
  connectDB()
    .then(() => seedDatabase())
    .then(() => mongoose.connection.close())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}
