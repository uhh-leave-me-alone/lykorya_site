const tabs = [...document.querySelectorAll('#tabs a')]
const panels = new Map(tabs.map(tab => [tab.hash.slice(1), document.querySelector(tab.hash)]))
const menuButton = document.querySelector('.nav-toggle')
const navigation = document.querySelector('.header-inner nav')
const compact = matchMedia('(max-width: 960px)')
const homeTitle = document.title
const languageLinks = [...document.querySelectorAll('.language-switch a[hreflang]')]

function updateLanguageLinks() {
  for (const link of languageLinks) link.hash = location.hash
}

// Explicit language URLs always win. Only the default entry restores a preference.
updateLanguageLinks()
try {
  const preferenceKey = 'lykorya.language'
  if (document.documentElement.hasAttribute('data-language-entry')) {
    const saved = localStorage.getItem(preferenceKey)
    const destination = languageLinks.find(link => link.hreflang === saved)
    const returning = performance.getEntriesByType?.('navigation')[0]?.type === 'back_forward'
    if (destination && saved !== document.documentElement.lang && !returning) {
      location.replace(destination.href)
    }
  } else {
    localStorage.setItem(preferenceKey, document.documentElement.lang)
  }
} catch {
  // Language links also work when browser storage is unavailable.
}

function setMenu(open) {
  navigation.classList.toggle('is-open', open)
  menuButton.setAttribute('aria-expanded', String(open))
}

function activate(id, focusPanel = false) {
  const panel = panels.get(id)
  for (const tab of tabs) {
    const selected = tab.hash === '#' + id
    tab.setAttribute('aria-selected', String(selected))
    tab.tabIndex = selected ? 0 : -1
    panels.get(tab.hash.slice(1)).hidden = !selected
  }
  setMenu(false)
  document.title = id === 'home'
    ? homeTitle
    : panel.querySelector('h1').textContent + ' — LYKORYA'
  if (focusPanel) panel.focus({ preventScroll: true })
  window.scrollTo(0, 0)
}

function fromLocation() {
  updateLanguageLinks()
  const id = location.hash.slice(1)
  for (const dialog of document.querySelectorAll('dialog[open]')) dialog.close()
  activate(panels.has(id) ? id : 'home')
  if (id === 'gallery' || id === 'features') {
    const section = document.getElementById(id)
    section.focus({ preventScroll: true })
    section.scrollIntoView()
  }
}

document.documentElement.classList.add('has-tabs')
document.querySelector('#tabs').setAttribute('role', 'tablist')
document.querySelector('#tabs').setAttribute('aria-label', navigation.getAttribute('aria-label'))
for (const tab of tabs) {
  const id = tab.hash.slice(1)
  tab.setAttribute('role', 'tab')
  tab.setAttribute('aria-controls', id)
  panels.get(id).setAttribute('role', 'tabpanel')
}

menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true'
  setMenu(open)
  if (open) navigation.querySelector('[aria-selected="true"]').focus()
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('is-open')) {
    setMenu(false)
    menuButton.focus()
  }
})
compact.addEventListener('change', () => setMenu(false))

document.addEventListener('click', event => {
  const link = event.target.closest('a')
  if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
  const href = link.getAttribute('href')
  if (href === '#main') {
    event.preventDefault()
    document.querySelector('main').focus({ preventScroll: true })
    window.scrollTo(0, 0)
    return
  }
  if (!href?.startsWith('#') || !panels.has(href.slice(1))) return
  event.preventDefault()
  if (location.hash !== href) location.hash = href
  activate(href.slice(1), !navigation.contains(link) || compact.matches)
})

navigation.addEventListener('keydown', event => {
  const position = tabs.indexOf(event.target)
  if (position === -1) return
  const destinations = {
    ArrowRight: (position + 1) % tabs.length,
    ArrowLeft: (position + tabs.length - 1) % tabs.length,
    Home: 0,
    End: tabs.length - 1
  }
  if (Object.hasOwn(destinations, event.key)) {
    event.preventDefault()
    tabs[destinations[event.key]].focus()
  } else if (event.key === ' ') {
    event.preventDefault()
    event.target.click()
  }
})

window.addEventListener('hashchange', fromLocation)
fromLocation()

const panorama = document.querySelector('#scene-dialog')
const sceneTrigger = document.querySelector('[data-open-scene]')
const frameDialog = document.querySelector('#gallery-dialog')
const frames = [...document.querySelectorAll('.frame-link')]
const frameImage = new Image()
const frameTitle = document.querySelector('#frame-title')
let currentFrame = 0

sceneTrigger.addEventListener('click', () => panorama.showModal())
frameDialog.querySelector('.frame-view').append(frameImage)

function showFrame(index) {
  currentFrame = (index + frames.length) % frames.length
  const frame = frames[currentFrame]
  const thumbnail = frame.querySelector('img')
  frameImage.width = Number(thumbnail.getAttribute('width'))
  frameImage.height = Number(thumbnail.getAttribute('height'))
  frameImage.alt = thumbnail.alt
  frameImage.src = frame.href
  frameTitle.textContent = frame.querySelector('.frame-caption').textContent.trim()
}

for (const [index, frame] of frames.entries()) {
  frame.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !frameDialog.showModal) return
    event.preventDefault()
    showFrame(index)
    frameDialog.showModal()
  })
}
for (const button of frameDialog.querySelectorAll('[data-step]')) {
  button.addEventListener('click', () => showFrame(currentFrame + Number(button.dataset.step)))
}
frameDialog.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault()
    showFrame(currentFrame + (event.key === 'ArrowLeft' ? -1 : 1))
  }
})

for (const dialog of [panorama, frameDialog]) {
  dialog.querySelector('[data-close-dialog]').addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return
    const { left, right, top, bottom } = dialog.getBoundingClientRect()
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.close()
  })
}
