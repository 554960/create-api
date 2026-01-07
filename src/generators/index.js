import { getExt } from '../utils.js'

export function generateIndex(config) {
  const { framework, typescript, auth } = config
  const ext = getExt(typescript)

  if (framework === 'express') {
    return generateExpress(config, ext)
  } else if (framework === 'fastify') {
    return generateFastify(config, ext)
  } else if (framework === 'hono') {
    return generateHono(config, ext)
  }
}

function generateExpress(config, ext) {
  const { typescript, auth } = config
  const t = typescript ? ': number' : ''

  return `
import 'dotenv/config'
import express${typescript ? ', { Request, Response }' : ''} from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { router } from './routes/index.${ext}'
${auth ? `import { authRouter } from './routes/auth.${ext}'` : ''}

const app = express()
const PORT${t} = Number(process.env.PORT) || 3000

app.use(helmet())
app.use(cors())
app.use(express.json())

app.get('/health', (req${typescript ? ': Request' : ''}, res${typescript ? ': Response' : ''}) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

${auth ? "app.use('/auth', authRouter)" : ''}
app.use('/api', router)

app.listen(PORT, () => {
  console.log(\`🚀 Server running on http://localhost:\${PORT}\`)
})
`.trim()
}

function generateFastify(config, ext) {
  const { typescript, auth } = config

  return `
import 'dotenv/config'
import Fastify from 'fastify'
import cors from '@fastify/cors'
import helmet from '@fastify/helmet'
import { routes } from './routes/index.${ext}'
${auth ? `import { authRoutes } from './routes/auth.${ext}'` : ''}

const fastify = Fastify({ logger: true })

async function start() {
  await fastify.register(helmet)
  await fastify.register(cors)

  fastify.get('/health', async () => {
    return { status: 'ok', timestamp: new Date().toISOString() }
  })

  ${auth ? "await fastify.register(authRoutes, { prefix: '/auth' })" : ''}
  await fastify.register(routes, { prefix: '/api' })

  const port = Number(process.env.PORT) || 3000
  await fastify.listen({ port, host: '0.0.0.0' })
}

start().catch((err) => {
  fastify.log.error(err)
  process.exit(1)
})
`.trim()
}

function generateHono(config, ext) {
  const { auth } = config

  return `
import 'dotenv/config'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { logger } from 'hono/logger'
import { serve } from '@hono/node-server'
import { routes } from './routes/index.${ext}'
${auth ? `import { authRoutes } from './routes/auth.${ext}'` : ''}

const app = new Hono()

app.use('*', logger())
app.use('*', cors())

app.get('/health', (c) => {
  return c.json({ status: 'ok', timestamp: new Date().toISOString() })
})

${auth ? "app.route('/auth', authRoutes)" : ''}
app.route('/api', routes)

const port = Number(process.env.PORT) || 3000

console.log(\`🚀 Server running on http://localhost:\${port}\`)

serve({ fetch: app.fetch, port })
`.trim()
}
