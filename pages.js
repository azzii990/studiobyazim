const copyButton = document.querySelector('.copy-example')
if (copyButton) {
  copyButton.hidden = false
  copyButton.addEventListener('click', async () => {
    const example = document.getElementById('example')
    const status = document.querySelector('.copy-status')
    try {
      await navigator.clipboard.writeText(example.textContent)
      status.textContent = 'Copied. Adapt it in the form.'
    } catch {
      const range = document.createRange()
      range.selectNodeContents(example)
      const selection = window.getSelection()
      selection.removeAllRanges()
      selection.addRange(range)
      status.textContent = 'Example selected. Use Copy on your device.'
    }
  })
}

// Sample states use only fixed, local content.
const sample = document.querySelector('[data-sample]')
if (sample) {
  const find = selector => sample.querySelector(selector)
  const buttons = [...sample.querySelectorAll('[data-choice]')]
  const examples = {
    websites(i) {
      const pictures = [
        ['mount-sm', 'Timber lodge above a mountain valley at dusk'],
        ['lodge0', 'Valley Room at the fictional Avaran House'],
        ['lodge1', 'Cedar Suite at the fictional Avaran House']
      ]
      const [file, description] = pictures[i]
      find('#scene').src = '../../demos/assets/' + file + '.webp'
      find('#scene').alt = description
    },
    ecommerce(i) {
      find('#piece').src = '../../demos/assets/p' + i + '.webp'
      find('#piece').alt = 'The Weekender in ' + buttons[i].textContent.toLowerCase() + ' leather'
      find('#piece-link').href = '../../demos/shop/#piece/weekender/' + i
    },
    chatbot(i) {
      const questions = [
        ['Are you open on Sunday?', 'We’re closed on Sundays. The studio opens Monday to Saturday, 8 am to 8 pm.'],
        ['Can we bring a crew of 21?', 'The stage holds 20 people. A producer can help plan separate arrival times.'],
        ['Can I speak to a producer?', 'Yes. Shall I prepare your brief for a producer? This preview sends nothing.']
      ]
      find('#visitor').textContent = questions[i][0]
      find('#reply').textContent = questions[i][1]
    },
    whatsapp(i) {
      find('.desk-status').textContent = i === 0
        ? 'Sample inbox · An advisor can now take over.'
        : 'Closed · No follow-up or staff handoff.'
    },
    automation(i) {
      const routes = [
        ['Assign to bookings', 'Create one task for the bookings team.'],
        ['Hold for review', 'Ask for the missing date before creating a booking task.'],
        ['Keep the original', 'Flag the repeat for review. Do not create a second task.']
      ]
      find('#decision strong').textContent = routes[i][0]
      find('#decision p').textContent = routes[i][1]
    }
  }
  if (buttons.length) {
    buttons.forEach((button, index) => button.addEventListener('click', () => {
      examples[sample.dataset.sample](index)
      buttons.forEach(item => item.setAttribute('aria-pressed', String(item === button)))
    }))
    find('.switch').hidden = false
  }
  if (sample.dataset.sample === 'apps') {
    const desks = [...sample.querySelectorAll('button.desk')]
    const undo = find('.undo')
    function assign(selected) {
      desks.forEach(desk => {
        desk.setAttribute('aria-pressed', String(desk === selected))
        desk.querySelector('small').textContent = desk === selected ? 'Yours' : 'Open'
      })
      find('#allocation').textContent = selected
        ? selected.dataset.desk + ' assigned · 3 desks open' : '4 desks available'
      undo.disabled = !selected
    }
    desks.forEach(desk => desk.addEventListener('click', () => assign(desk)))
    undo.addEventListener('click', () => {
      const last = find('[aria-pressed="true"]')
      if (last) last.focus({preventScroll:true})
      assign(null)
    })
    find('.fallback').hidden = true
    find('.interactive').hidden = false
  }
}
