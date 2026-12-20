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
