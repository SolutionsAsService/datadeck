import { index, jsonb, pgTable, text, timestamp, uuid, varchar } from 'drizzle-orm/pg-core';

export const records = pgTable('records', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 150 }).notNull(),
  category: varchar('category', { length: 80 }).notNull(),
  description: text('description'),
  metadata: jsonb('metadata').$type<Record<string, unknown>>(),
  /** Clerk user id of the creator; null for records made before sign-in existed or while Clerk is off. */
  ownerId: varchar('owner_id', { length: 64 }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  index('records_created_at_idx').on(t.createdAt),
  index('records_category_idx').on(t.category),
  index('records_name_idx').on(t.name),
  index('records_owner_idx').on(t.ownerId),
]);

export type RecordRow = typeof records.$inferSelect;
export type NewRecord = typeof records.$inferInsert;
