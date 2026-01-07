export function generateReadme(config) {
  const { name, framework, typescript, auth, db, docker } = config

  return `
# ${name}

REST API built with ${framework}${typescript ? ' + TypeScript' : ''}.

## Getting Started

\`\`\`bash
npm install
npm run dev
\`\`\`

## Scripts

| Command | Description |
|---------|-------------|
| \`npm run dev\` | Start development server |
| \`npm run build\` | Build for production |
| \`npm start\` | Start production server |
| \`npm test\` | Run tests |
${db === 'prisma' ? '| `npm run db:push` | Push schema to database |\n| `npm run db:studio` | Open Prisma Studio |' : ''}
${db === 'drizzle' ? '| `npm run db:push` | Push schema to database |\n| `npm run db:studio` | Open Drizzle Studio |' : ''}

## API Endpoints

### Health
- \`GET /health\` — Health check

${auth ? `### Auth
- \`POST /auth/register\` — Register user
- \`POST /auth/login\` — Login user
` : ''}
### Users
- \`GET /api/users\` — List users
- \`GET /api/users/:id\` — Get user
- \`POST /api/users\` — Create user

## Environment Variables

\`\`\`env
PORT=3000
${auth ? 'JWT_SECRET=your-secret-key' : ''}
${db === 'prisma' ? 'DATABASE_URL=postgresql://...' : ''}
\`\`\`

${docker ? `## Docker

\`\`\`bash
docker-compose up -d
\`\`\`
` : ''}

## License

MIT
`.trim()
}
