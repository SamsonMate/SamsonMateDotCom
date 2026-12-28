// Checks that the plain version of the page in index.html lists every project
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { projects } from './utils/projects.ts'

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
for (const { name, link } of projects) {
  assert.ok(html.includes(link ? `<a href="${link}">${name}</a>` : name), `index.html is missing ${name}`)
}
console.log('static page ok')
