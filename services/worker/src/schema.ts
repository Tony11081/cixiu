import { pgTable, text, timestamp, integer, jsonb, uuid, varchar } from 'drizzle-orm/pg-core';

export const embroideryProjects = pgTable('embroidery_projects', {
  id: integer('id').primaryKey(),
  uuid: varchar('uuid', { length: 255 }).notNull().unique(),
  userId: varchar('user_id', { length: 255 }).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  imageUrl: varchar('image_url', { length: 500 }),
  settings: jsonb('settings'),
  status: varchar('status', { length: 50 }).notNull().default('pending'),
  currentStage: varchar('current_stage', { length: 100 }),
  analysisResults: jsonb('analysis_results'),
  results: jsonb('results'),
  errorMessage: text('error_message'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
  processingStartedAt: timestamp('processing_started_at'),
  processingCompletedAt: timestamp('processing_completed_at'),
});

export const processingLogs = pgTable('processing_logs', {
  id: integer('id').primaryKey(),
  projectUuid: varchar('project_uuid', { length: 255 }).notNull(),
  stage: varchar('stage', { length: 100 }).notNull(),
  status: varchar('status', { length: 50 }).notNull(),
  processingTime: integer('processing_time').default(0),
  memoryUsage: integer('memory_usage').default(0),
  details: jsonb('details'),
  timestamp: timestamp('timestamp').defaultNow(),
});

export const fabricPresets = pgTable('fabric_presets', {
  id: integer('id').primaryKey(),
  name: varchar('name', { length: 100 }).notNull(),
  type: varchar('type', { length: 50 }).notNull(),
  density: integer('density').notNull(),
  underlayDensity: integer('underlay_density').notNull(),
  pullCompensation: integer('pull_compensation').notNull(),
  stabilizerRequired: text('stabilizer_required').notNull(),
  maxStitchLength: integer('max_stitch_length').notNull(),
  minStitchLength: integer('min_stitch_length').notNull(),
  threadTension: integer('thread_tension').notNull(),
  recommendedThreads: jsonb('recommended_threads'),
  createdAt: timestamp('created_at').defaultNow(),
});