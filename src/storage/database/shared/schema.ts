import { pgTable, serial, timestamp, text, varchar, integer, boolean, jsonb, uuid, index, uniqueIndex } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

// System health check table - DO NOT DELETE
export const healthCheck = pgTable("health_check", {
	id: serial().notNull(),
	updatedAt: timestamp("updated_at", { withTimezone: true, mode: 'string' }).defaultNow(),
});

// User profiles - extended info beyond auth.users (Scene D: user private)
export const userProfiles = pgTable(
  "user_profiles",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    user_id: uuid("user_id").notNull().default(sql`auth.uid()`),
    display_name: varchar("display_name", { length: 100 }),
    avatar_url: text("avatar_url"),
    bio: text("bio"),
    target_role: varchar("target_role", { length: 100 }),
    study_start_date: timestamp("study_start_date", { withTimezone: true }),
    total_study_minutes: integer("total_study_minutes").default(0).notNull(),
    current_streak: integer("current_streak").default(0).notNull(),
    longest_streak: integer("longest_streak").default(0).notNull(),
    created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updated_at: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => [
    uniqueIndex("user_profiles_user_id_idx").on(table.user_id),
  ]
);

// Course content - 56 days of content organized by weeks (Scene A: public read, backend writes)
export const courses = pgTable(
  "courses",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    week_number: integer("week_number").notNull(),
    day_number: integer("day_number").notNull(),
    title: varchar("title", { length: 200 }).notNull(),
    theme: varchar("theme", { length: 100 }),
    review_content: text("review_content"),
    lecture_content: text("lecture_content").notNull(),
    practice_guide: text("practice_guide"),
    quiz: jsonb("quiz"),
    quiz_answers: jsonb("quiz_answers"),
    estimated_minutes: integer("estimated_minutes").default(60).notNull(),
    created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("courses_week_number_idx").on(table.week_number),
    index("courses_day_number_idx").on(table.day_number),
    uniqueIndex("courses_week_day_idx").on(table.week_number, table.day_number),
  ]
);

// Daily check-in records (Scene D: user private)
export const checkIns = pgTable(
  "check_ins",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    user_id: uuid("user_id").notNull().default(sql`auth.uid()`),
    day_number: integer("day_number").notNull(),
    week_number: integer("week_number").notNull(),
    study_minutes: integer("study_minutes").default(0).notNull(),
    completed_at: timestamp("completed_at", { withTimezone: true }).defaultNow().notNull(),
    created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("check_ins_user_id_idx").on(table.user_id),
    uniqueIndex("check_ins_user_day_idx").on(table.user_id, table.day_number),
    index("check_ins_completed_at_idx").on(table.completed_at),
  ]
);

// Quiz answer records (Scene D: user private)
export const quizRecords = pgTable(
  "quiz_records",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    user_id: uuid("user_id").notNull().default(sql`auth.uid()`),
    day_number: integer("day_number").notNull(),
    question_index: integer("question_index").notNull(),
    user_answer: text("user_answer").notNull(),
    is_correct: boolean("is_correct").notNull(),
    answered_at: timestamp("answered_at", { withTimezone: true }).defaultNow().notNull(),
    created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("quiz_records_user_id_idx").on(table.user_id),
    index("quiz_records_user_day_idx").on(table.user_id, table.day_number),
  ]
);

// Wrong questions archive (Scene D: user private)
export const wrongQuestions = pgTable(
  "wrong_questions",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    user_id: uuid("user_id").notNull().default(sql`auth.uid()`),
    day_number: integer("day_number").notNull(),
    week_number: integer("week_number").notNull(),
    question_index: integer("question_index").notNull(),
    question_data: jsonb("question_data").notNull(),
    user_answer: text("user_answer").notNull(),
    correct_answer: text("correct_answer").notNull(),
    is_reviewed: boolean("is_reviewed").default(false).notNull(),
    created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("wrong_questions_user_id_idx").on(table.user_id),
    index("wrong_questions_user_week_idx").on(table.user_id, table.week_number),
  ]
);

// User notes per day (Scene D: user private)
export const notes = pgTable(
  "notes",
  {
    id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
    user_id: uuid("user_id").notNull().default(sql`auth.uid()`),
    day_number: integer("day_number").notNull(),
    content: text("content").notNull().default(""),
    updated_at: timestamp("updated_at", { withTimezone: true }),
    created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("notes_user_id_idx").on(table.user_id),
    uniqueIndex("notes_user_day_idx").on(table.user_id, table.day_number),
  ]
);
