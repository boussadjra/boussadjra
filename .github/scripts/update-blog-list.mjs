// Refreshes the blog list in README.md from the portfolio's blog folder.
//
//   node .github/scripts/update-blog-list.mjs <path to content/blog>
//
// Each post lives in <folder>/index.md and needs a `title` in its front
// matter. Posts are sorted by `date`, newest first.

import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const SITE = 'https://boussadjra-brahim.vercel.app'
const MAX_POSTS = 5
const README = 'README.md'
const START = '<!-- BLOG-POST-LIST:START -->'
const END = '<!-- BLOG-POST-LIST:END -->'

function frontMatter(source) {
  const block = source.match(/^---[ \t]*\r?\n([\s\S]*?)\r?\n---/)
  if (!block) return {}
  const field = (name) => {
    const line = block[1].match(new RegExp(`^${name}:[ \\t]*(.+)$`, 'm'))
    return line ? line[1].trim().replace(/^(['"])(.*)\1$/, '$2') : ''
  }
  return { title: field('title'), date: field('date') }
}

async function readPosts(dir) {
  const entries = await readdir(dir, { withFileTypes: true })
  const posts = []
  for (const entry of entries) {
    if (!entry.isDirectory()) continue
    const source = await readFile(join(dir, entry.name, 'index.md'), 'utf8').catch(() => null)
    if (source === null) continue
    const { title, date } = frontMatter(source)
    if (!title) continue
    posts.push({ title, date, url: `${SITE}/blog/${entry.name}` })
  }
  return posts.sort((a, b) => b.date.localeCompare(a.date))
}

const dir = process.argv[2]
if (!dir) throw new Error('Usage: update-blog-list.mjs <path to content/blog>')

const posts = (await readPosts(dir)).slice(0, MAX_POSTS)
if (!posts.length) throw new Error(`No blog posts found in ${dir}`)

const readme = await readFile(README, 'utf8')
const start = readme.indexOf(START)
const end = readme.indexOf(END)
if (start === -1 || end === -1 || start > end) throw new Error(`Blog markers missing in ${README}`)

const escape = (text) => text.replace(/[\\[\]<>]/g, (char) => `\\${char}`)
const list = posts.map((post) => `- [${escape(post.title)}](${post.url})`).join('\n')
const updated = `${readme.slice(0, start)}${START}\n${list}\n${readme.slice(end)}`

if (updated === readme) {
  console.log('Blog list is up to date')
} else {
  await writeFile(README, updated)
  console.log(`Updated blog list:\n${list}`)
}
