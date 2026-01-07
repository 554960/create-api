import { mkdirSync, writeFileSync, existsSync } from 'fs'
import { join } from 'path'
import { execSync } from 'child_process'
import pc from 'picocolors'
import { generatePackageJson } from './generators/package.js'
import { generateIndex } from './generators/index.js'
import { generateRoutes } from './generators/routes.js'
import { generateAuth } from './generators/auth.js'
import { generateMiddleware } from './generators/middleware.js'
import { generateUtils } from './generators/utils.js'
import { generateConfig } from './generators/config.js'
import { generateDocker } from './generators/docker.js'
import { generatePrisma } from './generators/prisma.js'
import { generateDrizzle } from './generators/drizzle.js'
import { generateTests } from './generators/tests.js'
import { generateEnv } from './generators/env.js'
import { generateGitignore } from './generators/gitignore.js'
import { generateReadme } from './generators/readme.js'
import { getExt } from './utils.js'

function log(message) {
  console.log(pc.green('  ✓') + ' ' + message)
}

function createDir(path) {
  if (!existsSync(path)) {
    mkdirSync(path, { recursive: true })
  }
}

function writeFile(path, content) {
  writeFileSync(path, content.trim() + '\n')
}

export async function createProject(config) {
  const { name, typescript } = config
  const ext = getExt(typescript)
  const root = join(process.cwd(), name)

  if (existsSync(root)) {
    throw new Error(`Directory "${name}" already exists`)
  }

  console.log(pc.cyan('  Creating project...'))
  console.log()

  // Create directories
  createDir(root)
  createDir(join(root, 'src'))
  createDir(join(root, 'src', 'routes'))
  createDir(join(root, 'src', 'middleware'))
  createDir(join(root, 'src', 'utils'))

  if (config.db === 'prisma') {
    createDir(join(root, 'prisma'))
  }

  if (config.db === 'drizzle') {
    createDir(join(root, 'src', 'db'))
  }

  if (config.testing) {
    createDir(join(root, 'tests'))
  }

  // Generate files
  writeFile(join(root, 'package.json'), generatePackageJson(config))
  log('package.json')

  writeFile(join(root, `src/index.${ext}`), generateIndex(config))
  log(`src/index.${ext}`)

  writeFile(join(root, `src/routes/index.${ext}`), generateRoutes(config))
  log(`src/routes/index.${ext}`)

  if (config.auth) {
    writeFile(join(root, `src/routes/auth.${ext}`), generateAuth(config))
    log(`src/routes/auth.${ext}`)

    writeFile(join(root, `src/middleware/auth.${ext}`), generateMiddleware(config))
    log(`src/middleware/auth.${ext}`)
  }

  writeFile(join(root, `src/utils/response.${ext}`), generateUtils(config))
  log(`src/utils/response.${ext}`)

  if (typescript) {
    writeFile(join(root, 'tsconfig.json'), generateConfig(config))
    log('tsconfig.json')
  }

  if (config.docker) {
    const docker = generateDocker(config)
    writeFile(join(root, 'Dockerfile'), docker.dockerfile)
    log('Dockerfile')
    writeFile(join(root, 'docker-compose.yml'), docker.compose)
    log('docker-compose.yml')
  }

  if (config.db === 'prisma') {
    writeFile(join(root, 'prisma/schema.prisma'), generatePrisma(config))
    log('prisma/schema.prisma')
  }

  if (config.db === 'drizzle') {
    const drizzle = generateDrizzle(config)
    writeFile(join(root, `src/db/schema.${ext}`), drizzle.schema)
    log(`src/db/schema.${ext}`)
    writeFile(join(root, `src/db/index.${ext}`), drizzle.index)
    log(`src/db/index.${ext}`)
    writeFile(join(root, 'drizzle.config.ts'), drizzle.config)
    log('drizzle.config.ts')
  }

  if (config.testing) {
    writeFile(join(root, `tests/api.test.${ext}`), generateTests(config))
    log(`tests/api.test.${ext}`)
  }

  writeFile(join(root, '.env.example'), generateEnv(config))
  log('.env.example')

  writeFile(join(root, '.env'), generateEnv(config))
  log('.env')

  writeFile(join(root, '.gitignore'), generateGitignore(config))
  log('.gitignore')

  writeFile(join(root, 'README.md'), generateReadme(config))
  log('README.md')

  console.log()

  // Git init
  if (config.git) {
    try {
      execSync('git init', { cwd: root, stdio: 'ignore' })
      log('Initialized git repository')
    } catch {
      console.log(pc.yellow('  ⚠') + ' Could not initialize git')
    }
  }

  // Install dependencies
  if (config.install) {
    console.log()
    console.log(pc.cyan('  Installing dependencies...'))
    try {
      execSync('npm install', { cwd: root, stdio: 'inherit' })
    } catch {
      console.log(pc.yellow('  ⚠') + ' Could not install dependencies')
    }
  }

  // Done
  console.log()
  console.log(pc.green(pc.bold('  Done!')))
  console.log()
  console.log('  Next steps:')
  console.log()
  console.log(pc.cyan(`    cd ${name}`))
  if (!config.install) {
    console.log(pc.cyan('    npm install'))
  }
  console.log(pc.cyan('    npm run dev'))
  console.log()
}
