const clock = new Intl.DateTimeFormat('en-IN', {
  hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata'
})
function localTime() {
  document.getElementById('local-time').textContent = clock.format(new Date()) + ' IST'
}
localTime()
setInterval(localTime, 30000)
document.getElementById('year').textContent = new Date().getFullYear()

// Preserve the existing deep links and take keyboard users to the relevant row.
for (const link of document.querySelectorAll('.callout')) {
  link.addEventListener('click', () => document.querySelector(link.hash)?.focus({ preventScroll:true }))
}

const viewButtons = document.querySelectorAll('[data-view]')
document.querySelector('.view').hidden = false
for (const control of viewButtons) {
  control.addEventListener('click', () => {
    document.querySelector('.projects').classList.toggle('list', control.dataset.view === 'list')
    for (const button of viewButtons) button.setAttribute('aria-pressed', String(button === control))
  })
}

const inquiry = document.querySelector('#inquiry')
const composer = document.querySelector('#composer')
const manual = document.querySelector('#manual')
const notice = composer.querySelector('.notice')
const planner = document.querySelector('#planner')

function showPanel(panel) {
  panel.showModal()
  panel.scrollTop = 0
}

for (const dialog of document.querySelectorAll('dialog')) {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close())
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close()
  })
}

if (typeof inquiry.showModal === 'function') {
  for (const trigger of document.querySelectorAll('[data-open]')) {
    trigger.hidden = false
    trigger.setAttribute('aria-haspopup', 'dialog')
    trigger.addEventListener('click', event => {
      event.preventDefault()
      showPanel(document.getElementById(trigger.dataset.open))
    })
  }
  for (const trigger of document.querySelectorAll('[data-contact]')) {
    trigger.setAttribute('aria-haspopup', 'dialog')
    trigger.addEventListener('click', event => {
      event.preventDefault()
      if (trigger.dataset.contact) composer.elements.service.value = trigger.dataset.contact
      clearNotice()
      showPanel(inquiry)
    })
  }
}

function draft() {
  const { sender, service, brief } = composer.elements
  const subject = 'Project enquiry — ' + service.value
  const lines = ['Hi Azim,', '', 'I’d like to discuss a project (' + service.value + ').']
  if (brief.value.trim()) lines.push('', ...brief.value.trim().split(/\r?\n/))
  lines.push('', 'Could we arrange a time to talk?', '', 'Thanks' + (sender.value.trim() ? ',' : '!'))
  if (sender.value.trim()) lines.push(sender.value.trim())
  const body = lines.join('\r\n')
  const url = composer.action + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body)
  const text = 'To: ' + composer.action.slice(7) + '\nSubject: ' + subject + '\n\n' + body
  return { url, text }
}

function clearNotice() {
  notice.textContent = ''
  manual.hidden = true
}
function manualCopy(text) {
  manual.hidden = false
  const field = manual.querySelector('textarea')
  field.value = text
  field.select()
  field.scrollIntoView({ block: 'nearest' })
}
composer.addEventListener('input', clearNotice)
composer.addEventListener('submit', event => {
  event.preventDefault()
  clearNotice()
  const { url, text } = draft()
  if (url.length > 2000) {
    notice.textContent = 'This draft may be too long for an email link. Copy it to keep the full message.'
    manualCopy(text)
    return
  }
  notice.textContent = 'If your email app doesn’t open, use Copy draft and paste it into your email.'
  window.location.href = url
})
document.querySelector('#copy').addEventListener('click', async () => {
  clearNotice()
  const { text } = draft()
  try {
    await navigator.clipboard.writeText(text)
    notice.textContent = 'Draft copied. Paste it into your email app to review and send.'
  } catch {
    manualCopy(text)
  }
})

function updatePlanner() {
  const { room, van, reply } = planner.elements
  const attending = reply.value === 'Attending'
  const conflicts = []
  const reserved = document.querySelector('#reserved')
  const result = planner.querySelector('.result')
  reserved.textContent = attending ? 'Room 207 · Van B' : 'No reservation'
  const bookings = { '204': 'Mira', '205': 'Ari' }
  if (attending) bookings['207'] = 'Theo'
  if (bookings[room.value]) conflicts.push('Room ' + room.value + ' is assigned to ' + bookings[room.value] + '.')
  if (van.value === 'Van A') conflicts.push('Van A is full.')
  result.classList.toggle('clear', !conflicts.length)
  const summary = (attending ? 4 : 3) + ' attending' + (reply.value === 'Pending' ? ' · 1 RSVP pending' : '')
  result.textContent = summary + ' · ' + (conflicts.length ? conflicts.join(' ') : 'All attending guests have a room and a ride.')
}
planner.addEventListener('change', updatePlanner)
planner.addEventListener('reset', () => setTimeout(updatePlanner, 0))
updatePlanner()

function showPrivacy() {
  if (location.hash === '#privacy') document.querySelector('.privacy-note details').open = true
}
showPrivacy()
window.addEventListener('hashchange',showPrivacy)
