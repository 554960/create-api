export function generateGitignore(config) {
  const { db } = config

  let content = `
node_modules
dist
.env
*.log
.DS_Store
`.trim()

  if (db === 'drizzle') {
    content += `\nsqlite.db\ndrizzle`
  }

  return content
}
