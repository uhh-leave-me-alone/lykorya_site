const tabs = [...document.querySelectorAll('#tabs a')]
const panels = new Map(tabs.map(tab => [tab.hash.slice(1), document.querySelector(tab.hash)]))
const menuButton = document.querySelector('.nav-toggle')
const navigation = document.querySelector('.header-inner nav')
const compact = matchMedia('(max-width: 780px)')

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
    ? 'LYKORYA — локальный security-воркспейс'
    : panel.querySelector('h1').textContent + ' — LYKORYA'
  if (focusPanel) panel.focus({ preventScroll: true })
  window.scrollTo(0, 0)
}

function fromLocation() {
  const id = location.hash.slice(1)
  activate(panels.has(id) ? id : 'home')
}

document.documentElement.classList.add('has-tabs')
document.querySelector('#tabs').setAttribute('role', 'tablist')
document.querySelector('#tabs').setAttribute('aria-label', 'Разделы LYKORYA')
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

sceneTrigger.addEventListener('click', () => {
  panorama.showModal()
})
document.querySelector('#close-scene').addEventListener('click', () => panorama.close())
panorama.addEventListener('click', event => {
  if (event.target !== panorama) return
  const rect = panorama.getBoundingClientRect()
  if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
    panorama.close()
  }
})
