export function generatePackageJson(config) {
  const { name, framework, typescript, auth, db, testing } = config

  const pkg = {
    name,
    version: '1.0.0',
    type: 'module',
    scripts: {
      dev: typescript ? 'tsx watch src/index.ts' : 'node --watch src/index.js',
      build: typescript ? 'tsc' : 'echo "No build step"',
      start: typescript ? 'node dist/index.js' : 'node src/index.js',
    },
    dependencies: {},
    devDependencies: {},
  }

  // Framework
  if (framework === 'express') {
    pkg.dependencies['express'] = '^4.21.0'
    pkg.dependencies['cors'] = '^2.8.5'
    pkg.dependencies['helmet'] = '^8.0.0'
    if (typescript) {
      pkg.devDependencies['@types/express'] = '^4.17.21'
      pkg.devDependencies['@types/cors'] = '^2.8.17'
    }
  } else if (framework === 'fastify') {
    pkg.dependencies['fastify'] = '^5.0.0'
    pkg.dependencies['@fastify/cors'] = '^10.0.0'
    pkg.dependencies['@fastify/helmet'] = '^12.0.0'
  } else if (framework === 'hono') {
    pkg.dependencies['hono'] = '^4.6.0'
    pkg.dependencies['@hono/node-server'] = '^1.13.0'
  }

  // Common
  pkg.dependencies['dotenv'] = '^16.4.0'

  // Auth
  if (auth) {
    pkg.dependencies['jsonwebtoken'] = '^9.0.0'
    pkg.dependencies['bcryptjs'] = '^2.4.3'
    if (typescript) {
      pkg.devDependencies['@types/jsonwebtoken'] = '^9.0.7'
      pkg.devDependencies['@types/bcryptjs'] = '^2.4.6'
    }
  }

  // Database
  if (db === 'prisma') {
    pkg.dependencies['@prisma/client'] = '^5.22.0'
    pkg.devDependencies['prisma'] = '^5.22.0'
    pkg.scripts['db:push'] = 'prisma db push'
    pkg.scripts['db:studio'] = 'prisma studio'
    pkg.scripts['db:generate'] = 'prisma generate'
  } else if (db === 'drizzle') {
    pkg.dependencies['drizzle-orm'] = '^0.36.0'
    pkg.dependencies['better-sqlite3'] = '^11.5.0'
    pkg.devDependencies['drizzle-kit'] = '^0.28.0'
    if (typescript) {
      pkg.devDependencies['@types/better-sqlite3'] = '^7.6.11'
    }
    pkg.scripts['db:push'] = 'drizzle-kit push'
    pkg.scripts['db:studio'] = 'drizzle-kit studio'
  }

  // TypeScript
  if (typescript) {
    pkg.devDependencies['typescript'] = '^5.6.0'
    pkg.devDependencies['tsx'] = '^4.19.0'
    pkg.devDependencies['@types/node'] = '^22.0.0'
  }

  // Testing
  if (testing) {
    pkg.devDependencies['vitest'] = '^2.1.0'
    pkg.scripts['test'] = 'vitest run'
    pkg.scripts['test:watch'] = 'vitest'
  }

  return JSON.stringify(pkg, null, 2)
}
