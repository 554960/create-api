# create-api

Scaffold production-ready REST APIs in seconds. Express, Fastify, or Hono — your choice.

```bash
npx create-api my-api
```

<p align="center">
  <img src="https://raw.githubusercontent.com/sharey1332/create-api/main/demo.gif" alt="demo" width="600">
</p>

---

## Features

- ⚡ **Multiple frameworks** — Express, Fastify, Hono
- 📦 **TypeScript ready** — Full type support out of the box
- 🔐 **Auth included** — JWT authentication setup
- 🗄️ **Database options** — Prisma, Drizzle, or none
- 🧪 **Testing setup** — Vitest configured
- 📝 **API docs** — Swagger/OpenAPI ready
- 🐳 **Docker** — Dockerfile & docker-compose included
- 🚀 **Production ready** — ESLint, Prettier, Husky

---

## Usage

### Interactive mode

```bash
npx create-api
```

### With project name

```bash
npx create-api my-api
```

### With flags (skip prompts)

```bash
npx create-api my-api --framework express --typescript --auth --db prisma
```

---

## Options

| Flag | Description | Choices |
|------|-------------|---------|
| `--framework` | Backend framework | `express`, `fastify`, `hono` |
| `--typescript` | Use TypeScript | — |
| `--auth` | Include JWT auth | — |
| `--db` | Database ORM | `prisma`, `drizzle`, `none` |
| `--docker` | Include Docker files | — |
| `--git` | Initialize git repo | — |
| `--install` | Install dependencies | — |

---

## Generated Structure

```
my-api/
├── src/
│   ├── routes/
│   │   ├── index.ts
│   │   └── auth.ts
│   ├── middleware/
│   │   └── auth.ts
│   ├── utils/
│   │   └── response.ts
│   └── index.ts
├── prisma/
│   └── schema.prisma
├── tests/
│   └── api.test.ts
├── .env.example
├── .gitignore
├── Dockerfile
├── docker-compose.yml
├── package.json
├── tsconfig.json
└── README.md
```

---

## Templates

### Express + TypeScript + Prisma

```bash
npx create-api my-api -f express -t -d prisma
```

### Fastify + Drizzle

```bash
npx create-api my-api -f fastify -t -d drizzle
```

### Hono (minimal)

```bash
npx create-api my-api -f hono -t
```

---

## After scaffolding

```bash
cd my-api
npm run dev     # Start development server
npm run build   # Build for production
npm run test    # Run tests
```

---

## License

MIT

---

<div align="center">
<sub>built by <a href="https://github.com/sharey1332">@sharey1332</a></sub>
</div>
