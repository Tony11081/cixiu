import {
  pgTable,
  serial,
  varchar,
  text,
  boolean,
  integer,
  timestamp,
  unique,
  uniqueIndex,
} from "drizzle-orm/pg-core";

// Users table
export const users = pgTable(
  "users",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity(),
    uuid: varchar({ length: 255 }).notNull().unique(),
    email: varchar({ length: 255 }).notNull(),
    created_at: timestamp({ withTimezone: true }),
    nickname: varchar({ length: 255 }),
    avatar_url: varchar({ length: 255 }),
    locale: varchar({ length: 50 }),
    signin_type: varchar({ length: 50 }),
    signin_ip: varchar({ length: 255 }),
    signin_provider: varchar({ length: 50 }),
    signin_openid: varchar({ length: 255 }),
    invite_code: varchar({ length: 255 }).notNull().default(""),
    updated_at: timestamp({ withTimezone: true }),
    invited_by: varchar({ length: 255 }).notNull().default(""),
    is_affiliate: boolean().notNull().default(false),
  },
  (table) => [
    uniqueIndex("email_provider_unique_idx").on(
      table.email,
      table.signin_provider
    ),
  ]
);

// Orders table
export const orders = pgTable("orders", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  order_no: varchar({ length: 255 }).notNull().unique(),
  created_at: timestamp({ withTimezone: true }),
  user_uuid: varchar({ length: 255 }).notNull().default(""),
  user_email: varchar({ length: 255 }).notNull().default(""),
  amount: integer().notNull(),
  interval: varchar({ length: 50 }),
  expired_at: timestamp({ withTimezone: true }),
  status: varchar({ length: 50 }).notNull(),
  stripe_session_id: varchar({ length: 255 }),
  credits: integer().notNull(),
  currency: varchar({ length: 50 }),
  sub_id: varchar({ length: 255 }),
  sub_interval_count: integer(),
  sub_cycle_anchor: integer(),
  sub_period_end: integer(),
  sub_period_start: integer(),
  sub_times: integer(),
  product_id: varchar({ length: 255 }),
  product_name: varchar({ length: 255 }),
  valid_months: integer(),
  order_detail: text(),
  paid_at: timestamp({ withTimezone: true }),
  paid_email: varchar({ length: 255 }),
  paid_detail: text(),
});

// API Keys table
export const apikeys = pgTable("apikeys", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  api_key: varchar({ length: 255 }).notNull().unique(),
  title: varchar({ length: 100 }),
  user_uuid: varchar({ length: 255 }).notNull(),
  created_at: timestamp({ withTimezone: true }),
  status: varchar({ length: 50 }),
});

// Credits table
export const credits = pgTable("credits", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  trans_no: varchar({ length: 255 }).notNull().unique(),
  created_at: timestamp({ withTimezone: true }),
  user_uuid: varchar({ length: 255 }).notNull(),
  trans_type: varchar({ length: 50 }).notNull(),
  credits: integer().notNull(),
  order_no: varchar({ length: 255 }),
  expired_at: timestamp({ withTimezone: true }),
});

// Posts table
export const posts = pgTable("posts", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  uuid: varchar({ length: 255 }).notNull().unique(),
  slug: varchar({ length: 255 }),
  title: varchar({ length: 255 }),
  description: text(),
  content: text(),
  created_at: timestamp({ withTimezone: true }),
  updated_at: timestamp({ withTimezone: true }),
  status: varchar({ length: 50 }),
  cover_url: varchar({ length: 255 }),
  author_name: varchar({ length: 255 }),
  author_avatar_url: varchar({ length: 255 }),
  locale: varchar({ length: 50 }),
});

// Affiliates table
export const affiliates = pgTable("affiliates", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  user_uuid: varchar({ length: 255 }).notNull(),
  created_at: timestamp({ withTimezone: true }),
  status: varchar({ length: 50 }).notNull().default(""),
  invited_by: varchar({ length: 255 }).notNull(),
  paid_order_no: varchar({ length: 255 }).notNull().default(""),
  paid_amount: integer().notNull().default(0),
  reward_percent: integer().notNull().default(0),
  reward_amount: integer().notNull().default(0),
});

// Feedbacks table
export const feedbacks = pgTable("feedbacks", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  created_at: timestamp({ withTimezone: true }),
  status: varchar({ length: 50 }),
  user_uuid: varchar({ length: 255 }),
  content: text(),
  rating: integer(),
});

// Embroidery projects table
export const embroideryProjects = pgTable("embroidery_projects", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  uuid: varchar({ length: 255 }).notNull().unique(),
  user_uuid: varchar({ length: 255 }).notNull(),
  project_name: varchar({ length: 255 }).notNull(),
  original_image_url: varchar({ length: 500 }),
  original_filename: varchar({ length: 255 }),
  original_file_size: integer(),
  processed_image_url: varchar({ length: 500 }),
  embroidery_file_url: varchar({ length: 500 }),
  file_format: varchar({ length: 10 }), // DST, PES, EXP, JEF
  processing_status: varchar({ length: 50 }).notNull().default("pending"), // pending, processing, completed, failed
  processing_stage: varchar({ length: 50 }).default("init"), // init, analyzing, optimizing, generating, completed
  processing_progress: integer().default(0),
  parameters: text(), // JSON string of processing parameters
  ai_analysis: text(), // JSON string of AI analysis results
  fabric_preset: varchar({ length: 100 }),
  stitch_count: integer(),
  thread_colors: integer(),
  design_width_mm: integer(),
  design_height_mm: integer(),
  quality_score: integer(),
  processing_time: integer(), // processing time in seconds
  error_message: text(),
  created_at: timestamp({ withTimezone: true }),
  updated_at: timestamp({ withTimezone: true }),
  completed_at: timestamp({ withTimezone: true }),
});

// Fabric presets table
export const fabricPresets = pgTable("fabric_presets", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  preset_name: varchar({ length: 100 }).notNull().unique(),
  fabric_type: varchar({ length: 100 }).notNull(),
  needle_type: varchar({ length: 50 }),
  thread_weight: varchar({ length: 50 }),
  hoop_pressure: varchar({ length: 50 }),
  stabilizer_type: varchar({ length: 100 }),
  max_width_mm: integer(),
  max_height_mm: integer(),
  stitch_density: varchar({ length: 50 }),
  pull_compensation: varchar({ length: 50 }),
  underlay_settings: text(), // JSON string
  parameters: text(), // JSON string of additional parameters
  is_system_preset: boolean().default(true),
  created_at: timestamp({ withTimezone: true }),
});

// Processing logs table
export const processingLogs = pgTable("processing_logs", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  project_uuid: varchar({ length: 255 }).notNull(),
  stage: varchar({ length: 50 }).notNull(),
  status: varchar({ length: 50 }).notNull(), // started, completed, failed
  message: text(),
  processing_data: text(), // JSON string
  started_at: timestamp({ withTimezone: true }),
  completed_at: timestamp({ withTimezone: true }),
  error_details: text(),
});
