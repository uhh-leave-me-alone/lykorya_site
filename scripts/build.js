import { cp, mkdir, rm } from 'node:fs/promises'

const root = new URL('../', import.meta.url)
const output = new URL('dist/', root)

// dist is generated. Clear old artwork when rebuilding over an earlier edition.
await rm(output, { recursive: true, force: true })
await mkdir(output)
for (const path of ['index.html', 'src', 'art']) {
  await cp(new URL(path, root), new URL(path, output), { recursive: true })
}
console.log('Сайт собран. Откройте dist/index.html в браузере.')
