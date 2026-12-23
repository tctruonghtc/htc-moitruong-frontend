import fs from 'node:fs'
import path from 'node:path'

const root = 'content/research'
for (const slug of fs.readdirSync(root)) {
  if (!/^[a-z0-9-]+$/.test(slug)) continue
  const source = path.join(root, slug)
  const meta = path.join(source, 'meta.json')
  if (!fs.existsSync(meta)) continue
  const dest = path.join('public/research', slug)
  fs.mkdirSync(dest, {recursive: true})
  for (const {file} of JSON.parse(fs.readFileSync(meta, 'utf8')).figures) {
    if (!/^[\w-]+\.webp$/.test(file)) throw Error('Invalid image: ' + file)
    fs.copyFileSync(path.join(source, 'images', file), path.join(dest, file))
  }
}
