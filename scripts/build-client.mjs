// DSH serves a single browser module. Inline only its public locale strings.
import { readFile, mkdir, writeFile } from 'node:fs/promises'

const root = new URL('../', import.meta.url)
let client = await readFile(new URL('client.js', root), 'utf8')
for (const lang of ['en', 'zh-CN']) {
  const file = './locale/' + lang + '.json'
  const { meta, ui } = JSON.parse(await readFile(new URL(file, root), 'utf8'))
  const marker = "require('" + file + "')"
  if (!client.includes(marker)) throw new Error('Missing locale import: ' + file)
  client = client.replace(marker, () => JSON.stringify({ meta, ui }))
}
await mkdir(new URL('lib/', root), { recursive: true })
await writeFile(new URL('lib/client.js', root), '// Generated from client.js and locale/*.json by npm run build.\n' + client)
