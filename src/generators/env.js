export function generateEnv(config) {
  const { auth, db } = config

  let env = `
PORT=3000
NODE_ENV=development
`.trim()

  if (auth) {
    env += `\n\nJWT_SECRET=your-super-secret-key-change-in-production`
  }

  if (db === 'prisma') {
    env += `\n\nDATABASE_URL="postgresql://postgres:postgres@localhost:5432/api?schema=public"`
  }

  return env
}
