import { parse, serialize } from 'parse5'

// Product names, version numbers and illustration IDs are shared across languages.
const shared = new Set(['LYKORYA', 'GitHub', 'MCP', 'SHA-256', 'RU / ENG / CN'])

function translate(value, catalog) {
  const source = value.trim()
  if (!source || shared.has(source) || /^(?:\d{2}|v?\d+\.\d+\.\d+-rc\.\d+)$/.test(source)) return value
  if (!Object.hasOwn(catalog, source) || !catalog[source].trim()) {
    throw new Error('Missing translation for: ' + source)
  }
  return value.replace(source, () => catalog[source])
}

export function renderLanguage(template, language, catalog) {
  const document = parse(template)
  function visit(node) {
    if (node.tagName === 'html') {
      node.attrs.find(attr => attr.name === 'lang').value = language
      node.attrs = node.attrs.filter(attr => attr.name !== 'data-language-entry')
    }
    const linkLanguage = node.tagName === 'a' && node.attrs.find(attr => attr.name === 'hreflang')
    if (linkLanguage) {
      node.attrs = node.attrs.filter(attr => attr.name !== 'aria-current')
      if (linkLanguage.value === language) {
        node.attrs.push({ name: 'aria-current', value: 'page' })
      }
    }
    if (node.attrs?.some(attr => attr.name === 'translate' && attr.value === 'no')) return
    if (catalog) {
      if (node.nodeName === '#text') node.value = translate(node.value, catalog)
      const isDescription = node.tagName === 'meta' && node.attrs.some(attr => attr.name === 'name' && attr.value === 'description')
      for (const attr of node.attrs ?? []) {
        if (attr.name === 'aria-label' || attr.name === 'alt' || (isDescription && attr.name === 'content')) {
          attr.value = translate(attr.value, catalog)
        }
      }
    }
    for (const child of node.childNodes ?? []) visit(child)
  }
  visit(document)
  return serialize(document)
}
