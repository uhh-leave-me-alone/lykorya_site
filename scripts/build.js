import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises'
import { renderLanguage } from './localize.js'

const root = new URL('../', import.meta.url)
const output = new URL('dist/', root)

// dist is generated. Clear old artwork when rebuilding over an earlier edition.
await rm(output, { recursive: true, force: true })
await mkdir(output)
for (const path of ['index.html', 'src', 'art']) {
  await cp(new URL(path, root), new URL(path, output), { recursive: true })
}
const template = await readFile(new URL('index.html', root), 'utf8')
for (const language of ['ru', 'en', 'zh-CN']) {
  const catalog = language === 'ru' ? null : JSON.parse(await readFile(new URL(`locales/${language}.json`, root), 'utf8'))
  const page = renderLanguage(template, language, catalog)
  await writeFile(new URL(`${language.toLowerCase()}.html`, output), page)
}
console.log('Сайт собран. Откройте dist/index.html в браузере.')
