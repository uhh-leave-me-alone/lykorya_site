import { cp, mkdir } from 'node:fs/promises'

const root = new URL('../', import.meta.url)
const output = new URL('dist/', root)
await mkdir(output, { recursive: true })

// Keep paths relative so the same build works on disk and under a hosting subpath.
for (const path of ['index.html', 'src', 'art']) {
  await cp(new URL(path, root), new URL(path, output), { recursive: true })
}
console.log('Сайт собран. Откройте dist/index.html в браузере.')
