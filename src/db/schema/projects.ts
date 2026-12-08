import { sql } from "drizzle-orm";
import { index, integer, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

export const projects = pgTable("projects", {
    id: uuid().primaryKey().defaultRandom(),
       title: text().notNull(),
       description: text().notNull(),
       features: text().array().notNull().default(sql`'{}'::text[]`),
       type: text().notNull(),
       year: integer().notNull(),
       banner_key: text(),
       sort_order: integer().notNull().default(0),
       created_at: timestamp({ withTimezone: true }).notNull().defaultNow(),
       updated_at: timestamp({ withTimezone: true })
         .notNull()
         .defaultNow()
         .$onUpdate(() => new Date()),
},
    (table) => [index("projects_sort_order_idx").on(table.sort_order)]
)

export type Project = typeof projects.$inferSelect
export type NewProject = typeof projects.$inferInsert
