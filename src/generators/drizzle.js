export function generateDrizzle(config) {
  const { typescript } = config

  const schema = `
import { sqliteTable, text, integer } from 'drizzle-orm/sqlite-core'

export const users = sqliteTable('users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  email: text('email').notNull().unique(),
  password: text('password').notNull(),
  name: text('name'),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()),
})

${typescript ? `export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert` : ''}
`.trim()

  const index = `
import { drizzle } from 'drizzle-orm/better-sqlite3'
import Database from 'better-sqlite3'
import * as schema from './schema${typescript ? '' : '.js'}'

const sqlite = new Database('sqlite.db')
export const db = drizzle(sqlite, { schema })
`.trim()

  const dbConfig = `
import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  schema: './src/db/schema.ts',
  out: './drizzle',
  dialect: 'sqlite',
  dbCredentials: {
    url: 'sqlite.db',
  },
})
`.trim()

  return { schema, index, config: dbConfig }
}
