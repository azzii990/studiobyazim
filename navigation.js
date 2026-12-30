const menu = document.querySelector('.menu')
const header = document.querySelector('.site-header')
const navigation = document.querySelector('nav')
const mobile = matchMedia('(max-width: 760px)')

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation')
}

menu.hidden = false
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true'
  setMenu(open)
  if (open) navigation.querySelector('a').focus({ preventScroll: true })
})
mobile.addEventListener('change', () => setMenu(false))
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false)
    menu.focus()
  }
})
document.addEventListener('click', event => {
  if (!header.contains(event.target) || event.target.closest('a')) setMenu(false)
})
header.addEventListener('focusout', event => {
  if (event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false)
})
