import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, decimal } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const trainers = pgTable("trainers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  hourlyRate: decimal("hourly_rate", { precision: 10, scale: 2 }).notNull(),
  specializations: text("specializations").array().notNull().default(sql`'{}'`),
  isActive: boolean("is_active").notNull().default(true),
});

export const students = pgTable("students", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  age: integer("age").notNull(),
  phone: text("phone").notNull(),
  parentName: text("parent_name"),
  parentPhone: text("parent_phone"),
  membershipType: text("membership_type").notNull(), // "single" | "monthly" | "quarterly" | "annual"
  membershipExpiry: timestamp("membership_expiry"),
  remainingSessions: integer("remaining_sessions").default(0),
  isActive: boolean("is_active").notNull().default(true),
});

export const trainingTypes = pgTable("training_types", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  duration: integer("duration").notNull(), // minutes
  price: decimal("price", { precision: 10, scale: 2 }).notNull(),
  maxStudents: integer("max_students").notNull().default(1),
  color: text("color").notNull().default("#3B82F6"),
});

export const sessions = pgTable("sessions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  trainerId: varchar("trainer_id").references(() => trainers.id).notNull(),
  trainingTypeId: varchar("training_type_id").references(() => trainingTypes.id).notNull(),
  startTime: timestamp("start_time").notNull(),
  endTime: timestamp("end_time").notNull(),
  studentIds: text("student_ids").array().notNull().default(sql`'{}'`),
  status: text("status").notNull().default("scheduled"), // "scheduled" | "completed" | "cancelled"
  revenue: decimal("revenue", { precision: 10, scale: 2 }).default("0"),
  trainerPayment: decimal("trainer_payment", { precision: 10, scale: 2 }).default("0"),
});

export const insertTrainerSchema = createInsertSchema(trainers).omit({
  id: true,
});

export const insertStudentSchema = createInsertSchema(students).omit({
  id: true,
});

export const insertTrainingTypeSchema = createInsertSchema(trainingTypes).omit({
  id: true,
});

export const insertSessionSchema = createInsertSchema(sessions).omit({
  id: true,
});

export type InsertTrainer = z.infer<typeof insertTrainerSchema>;
export type InsertStudent = z.infer<typeof insertStudentSchema>;
export type InsertTrainingType = z.infer<typeof insertTrainingTypeSchema>;
export type InsertSession = z.infer<typeof insertSessionSchema>;

export type Trainer = typeof trainers.$inferSelect;
export type Student = typeof students.$inferSelect;
export type TrainingType = typeof trainingTypes.$inferSelect;
export type Session = typeof sessions.$inferSelect;
