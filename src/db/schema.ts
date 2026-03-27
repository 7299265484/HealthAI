import { pgTable, text, varchar, timestamp, uuid } from "drizzle-orm/pg-core";

export const medicalRecords = pgTable("medical_records", {
  id: uuid("id").defaultRandom().primaryKey(),
  user_id: varchar("user_id", { length: 255 }).notNull(),
  disease: varchar("disease", { length: 255 }).notNull(),
  symptoms: text("symptoms").notNull(),
  treatment: varchar("treatment", { length: 255 }).notNull(),
  doctor_name: varchar("doctor_name", { length: 255 }).notNull(),
  duration: varchar("duration", { length: 255 }).notNull(),
  location: varchar("location", { length: 255 }).notNull().default('Unknown'),
  status: varchar("status", { length: 50 }).notNull().default('Ongoing'),
  date: varchar("date", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
