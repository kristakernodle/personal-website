import './style.css'

// Mobile menu: one toggle button, aria state, Escape + backdrop to close.
const menu = document.querySelector('[data-menu]')
const openBtn = document.querySelector('[data-menu-open]')
if (menu && openBtn) {
  const closers = menu.querySelectorAll('[data-menu-close]')
  const setOpen = (open) => {
    menu.hidden = !open
    openBtn.setAttribute('aria-expanded', String(open))
    document.body.classList.toggle('overflow-hidden', open)
    if (open) menu.querySelector('button[data-menu-close]')?.focus()
    else openBtn.focus()
  }
  openBtn.addEventListener('click', () => setOpen(true))
  closers.forEach((el) => el.addEventListener('click', () => setOpen(false)))
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !menu.hidden) setOpen(false)
  })
}
document.querySelectorAll('[data-year]').forEach((el) => (el.textContent = new Date().getFullYear()))

// Featured carousel (mobile): Previous/Next buttons and arrow keys scroll one card.
document.querySelectorAll('[data-carousel]').forEach((track) => {
  const root = track.parentElement
  const step = (dir) => {
    const card = track.firstElementChild
    track.scrollBy({ left: dir * (card.getBoundingClientRect().width + 16), behavior: 'smooth' })
  }
  root.querySelector('[data-carousel-prev]')?.addEventListener('click', () => step(-1))
  root.querySelector('[data-carousel-next]')?.addEventListener('click', () => step(1))
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); step(1) }
    if (e.key === 'ArrowLeft') { e.preventDefault(); step(-1) }
  })
})

// Photo strip (mobile): advance to the next photo on a timer; pause while touched or hovered.
document.querySelectorAll('[data-autoscroll]').forEach((track) => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
  const delay = Number(track.dataset.autoscroll) || 3000
  let timer = null
  const next = () => {
    if (getComputedStyle(track).display === 'grid') return // desktop: static row
    const w = track.firstElementChild.getBoundingClientRect().width + 12
    const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4
    track.scrollTo({ left: atEnd ? 0 : track.scrollLeft + w, behavior: 'smooth' })
  }
  const start = () => { if (!timer && !reduce.matches) timer = setInterval(next, delay) }
  const stop = () => { clearInterval(timer); timer = null }
  track.addEventListener('pointerdown', stop)
  track.addEventListener('pointerup', () => setTimeout(start, delay))
  track.addEventListener('mouseenter', stop)
  track.addEventListener('mouseleave', start)
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()))
  start()
})
