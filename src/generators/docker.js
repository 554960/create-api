export function generateDocker(config) {
  const { typescript, db } = config

  const dockerfile = `
FROM node:22-alpine AS base

WORKDIR /app

COPY package*.json ./

FROM base AS deps
RUN npm ci

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
${typescript ? 'RUN npm run build' : ''}
${db === 'prisma' ? 'RUN npx prisma generate' : ''}

FROM base AS runner
ENV NODE_ENV=production

COPY --from=deps /app/node_modules ./node_modules
${typescript ? 'COPY --from=builder /app/dist ./dist' : 'COPY --from=builder /app/src ./src'}
COPY --from=builder /app/package.json ./
${db === 'prisma' ? 'COPY --from=builder /app/prisma ./prisma' : ''}

EXPOSE 3000

CMD ["npm", "start"]
`.trim()

  const compose = `
services:
  api:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - PORT=3000
${db !== 'none' ? `      - DATABASE_URL=\${DATABASE_URL}` : ''}
${db !== 'none' ? `    depends_on:
      - db` : ''}

${db === 'prisma' || db === 'drizzle' ? `  db:
    image: postgres:16-alpine
    environment:
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=postgres
      - POSTGRES_DB=api
    volumes:
      - db_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

volumes:
  db_data:` : ''}
`.trim()

  return { dockerfile, compose }
}
