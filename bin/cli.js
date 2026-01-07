#!/usr/bin/env node

import { program } from 'commander'
import { input, select, confirm, checkbox } from '@inquirer/prompts'
import pc from 'picocolors'
import { createProject } from '../src/create.js'
import { version } from '../src/utils.js'

program
  .name('create-api')
  .description('Scaffold production-ready REST APIs in seconds')
  .version(version)
  .argument('[name]', 'Project name')
  .option('-f, --framework <framework>', 'Backend framework (express, fastify, hono)')
  .option('-t, --typescript', 'Use TypeScript')
  .option('-a, --auth', 'Include JWT authentication')
  .option('-d, --db <orm>', 'Database ORM (prisma, drizzle, none)')
  .option('--docker', 'Include Docker files')
  .option('--git', 'Initialize git repository')
  .option('-i, --install', 'Install dependencies')
  .action(async (name, options) => {
    console.log()
    console.log(pc.bold(pc.cyan('  create-api')) + pc.dim(' — scaffold REST APIs in seconds'))
    console.log()

    const config = {}

    // Project name
    config.name = name || await input({
      message: 'Project name',
      default: 'my-api',
      validate: (v) => /^[a-z0-9-]+$/.test(v) || 'Use lowercase letters, numbers, and hyphens only'
    })

    // Framework
    config.framework = options.framework || await select({
      message: 'Select framework',
      choices: [
        { name: 'Express', value: 'express', description: 'Fast, unopinionated, minimalist' },
        { name: 'Fastify', value: 'fastify', description: 'Fast and low overhead' },
        { name: 'Hono', value: 'hono', description: 'Ultrafast, lightweight, multi-runtime' },
      ],
      default: 'express'
    })

    // TypeScript
    config.typescript = options.typescript ?? await confirm({
      message: 'Use TypeScript?',
      default: true
    })

    // Features
    const features = options.auth !== undefined || options.db !== undefined
      ? []
      : await checkbox({
          message: 'Select features',
          choices: [
            { name: 'JWT Authentication', value: 'auth', checked: true },
            { name: 'Database (Prisma/Drizzle)', value: 'db', checked: true },
            { name: 'Docker setup', value: 'docker', checked: false },
            { name: 'API documentation (Swagger)', value: 'swagger', checked: false },
            { name: 'Testing (Vitest)', value: 'testing', checked: true },
          ]
        })

    config.auth = options.auth ?? features.includes('auth')
    config.docker = options.docker ?? features.includes('docker')
    config.swagger = features.includes('swagger')
    config.testing = features.includes('testing')

    // Database
    if (options.db) {
      config.db = options.db
    } else if (features.includes('db')) {
      config.db = await select({
        message: 'Select database ORM',
        choices: [
          { name: 'Prisma', value: 'prisma', description: 'Type-safe database client' },
          { name: 'Drizzle', value: 'drizzle', description: 'Lightweight TypeScript ORM' },
        ],
        default: 'prisma'
      })
    } else {
      config.db = 'none'
    }

    // Git
    config.git = options.git ?? await confirm({
      message: 'Initialize git repository?',
      default: true
    })

    // Install
    config.install = options.install ?? await confirm({
      message: 'Install dependencies?',
      default: true
    })

    console.log()

    try {
      await createProject(config)
    } catch (error) {
      console.error(pc.red('Error:'), error.message)
      process.exit(1)
    }
  })

program.parse()
