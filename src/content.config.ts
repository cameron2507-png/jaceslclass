import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const games = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/games' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1']),
    type: z.enum([
      'Hangman',
      'Jeopardy',
      'Blockbusters',
      'Taboo',
      'Codenames',
      'Typhoon',
      'Gap-fills',
      'Quizzes',
      'Speaking games',
      'Battleships',
      'Pronunciation',
      'Translation',
      'Card games',
      'Stories',
      'Word puzzles',
    ]),
    topic: z.string(),
    duration: z.number(), // minutes
    ageGroup: z.enum(['Young learners', 'Teens', 'Adults', 'All ages']).default('All ages'),
    gameFile: z.string(), // file under public/play/ (served at /play/), e.g. "hotel-vocabulary-hangman.html"
    featured: z.boolean().default(false),
    publishDate: z.date(),
    instructions: z.string().optional(),
    // Optional search overrides: used for <title> and meta description when present.
    seoTitle: z.string().max(60).optional(),
    seoDescription: z.string().min(140).max(155).optional(),
  }),
});

const blog = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/blog' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    publishDate: z.coerce.date(),
    updateDate: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    featured: z.boolean().default(false),
  }),
});

const listening = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/listening' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1']),
    activityType: z.enum([
      'Gap-fill',
      'Comprehension',
      'True/False',
      'Dictation',
      'Ordering',
    ]),
    topic: z.string(),
    duration: z.number(),
    ageGroup: z
      .enum(['Young learners', 'Teens', 'Adults', 'All ages'])
      .default('All ages'),
    audioFile: z.string(),
    exerciseFile: z.string(),
    transcript: z.string().optional(),
    featured: z.boolean().default(false),
    publishDate: z.coerce.date(),
    instructions: z.string().optional(),
  }),
});

const lessonPlans = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/lesson-plans' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    profession: z.string(), // a specific role, plural, e.g. "Structural engineers"
    level: z.enum(['A1/A2', 'B1/B2', 'C1/C2']),
    duration: z.number(), // minutes
    skills: z.array(z.string()),
    // PDF and first-page picture (.webp) share this name in public/lesson-plans/
    file: z.string(),
    // open: anyone can download it. signup: it goes to people on the free PDF list.
    access: z.enum(['open', 'signup']).default('signup'),
    publishDate: z.coerce.date(),
    seoTitle: z.string().max(60).optional(),
  }),
});

export const collections = { games, blog, listening, 'lesson-plans': lessonPlans };
