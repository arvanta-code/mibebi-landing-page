import './style.css'

const navbar = document.getElementById('navbar')
const menu = document.getElementById('menu')
const toggle = document.getElementById('menuToggle')
const dropdownItems = [...document.querySelectorAll('.has-dd')]

// Navbar putih saat halaman di-scroll
const onScroll = () => navbar.classList.toggle('is-scrolled', window.scrollY > 8)
window.addEventListener('scroll', onScroll, { passive: true })
onScroll()

// Dropdown: buka/tutup lewat klik (HP, tablet, keyboard). Di desktop juga terbuka saat hover (CSS).
const setDropdown = (item, open) => {
  item.classList.toggle('is-open', open)
  item.querySelector('.nav-link').setAttribute('aria-expanded', String(open))
}
const closeAllDropdowns = (except) => dropdownItems.forEach((item) => item !== except && setDropdown(item, false))

dropdownItems.forEach((item) => {
  item.querySelector('.nav-link').addEventListener('click', (e) => {
    e.stopPropagation()
    const open = !item.classList.contains('is-open')
    closeAllDropdowns(item)
    setDropdown(item, open)
  })
})

// Menu mobile
const setMenu = (open) => {
  menu.classList.toggle('is-open', open)
  toggle.setAttribute('aria-expanded', String(open))
  if (!open) closeAllDropdowns()
}
toggle.addEventListener('click', (e) => {
  e.stopPropagation()
  setMenu(!menu.classList.contains('is-open'))
})
menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)))

// Tutup saat klik di luar menu atau tekan Esc
document.addEventListener('click', (e) => {
  if (!navbar.contains(e.target)) setMenu(false)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') setMenu(false)
})

// Angka penjualan di hero: hitung naik, lalu bertambah seperti transaksi live
const total = document.querySelector('.sales-card b[data-count]')
const lastbite = document.querySelector('.sales-card [data-count][data-prefix]')
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

if (total && lastbite && !reduceMotion) {
  const rupiah = (n) => Math.round(n).toLocaleString('id-ID')
  const values = new Map([[total, 0], [lastbite, 0]])
  const render = (el, n) => { el.textContent = (el.dataset.prefix || 'Rp') + rupiah(n) }

  const animateTo = (el, to, ms) => {
    const from = values.get(el)
    const start = performance.now()
    const step = (now) => {
      const t = Math.min(Math.max((now - start) / ms, 0), 1)
      const eased = 1 - Math.pow(1 - t, 3)
      render(el, from + (to - from) * eased)
      if (t < 1) requestAnimationFrame(step)
    }
    values.set(el, to)
    requestAnimationFrame(step)
  }

  animateTo(total, Number(total.dataset.count), 1600)
  animateTo(lastbite, Number(lastbite.dataset.count), 1600)

  // Transaksi baru setiap ~3 detik; sesekali dari LastBite
  const sales = [18000, 22000, 29000, 36000, 47000, 15000]
  setInterval(() => {
    const amount = sales[Math.floor(Math.random() * sales.length)]
    animateTo(total, values.get(total) + amount, 700)
    if (Math.random() < 0.35) animateTo(lastbite, values.get(lastbite) + 11000, 700)
    // Ulang dari awal supaya angka tetap masuk akal
    if (values.get(total) > 3200000) {
      animateTo(total, Number(total.dataset.count), 900)
      animateTo(lastbite, Number(lastbite.dataset.count), 900)
    }
  }, 3000)
}

// Slider hero: pindah hanya lewat panah, titik, atau swipe (tidak otomatis)
const hero = document.querySelector('.hero')
const slides = [...document.querySelectorAll('.hero__slide')]
const dots = [...document.querySelectorAll('.hero__dots button')]

if (hero && slides.length > 1) {
  let current = 0

  const show = (i) => {
    current = (i + slides.length) % slides.length
    slides.forEach((s, n) => {
      const active = n === current
      s.classList.toggle('is-active', active)
      s.setAttribute('aria-hidden', String(!active))
      s.inert = !active
    })
    dots.forEach((d, n) => d.classList.toggle('is-active', n === current))
    const light = slides[current].classList.contains('hero__slide--light')
    hero.classList.toggle('is-light', light)
    hero.classList.toggle('is-dark', slides[current].classList.contains('hero__slide--dark'))
    const peach = slides[current].classList.contains('hero__slide--peach')
    hero.classList.toggle('is-peach', peach)
    navbar.classList.toggle('on-light', light || peach)
  }

  document.querySelectorAll('.hero__arrow').forEach((btn) =>
    btn.addEventListener('click', () => show(current + Number(btn.dataset.dir))))
  dots.forEach((d, n) => d.addEventListener('click', () => show(n)))

  let startX = 0
  hero.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX }, { passive: true })
  hero.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - startX
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1))
  })

  const fromHash = Number((location.hash.match(/^#slide-(\d)$/) || [])[1]) || 1
  show(fromHash - 1)
}

// Marquee logo klien: gandakan daftar agar geser -50% menyambung mulus
const clientsTrack = document.querySelector('.clients__track')
if (clientsTrack) {
  ;[...clientsTrack.children].forEach((li) => {
    const copy = li.cloneNode(true)
    copy.setAttribute('aria-hidden', 'true')
    copy.querySelector('img').alt = ''
    clientsTrack.appendChild(copy)
  })
}

// Testimoni: penghitung 01 / 04 dan panah kiri-kanan
const testiTrack = document.querySelector('.testi__track')
if (testiTrack) {
  const cards = [...testiTrack.children]
  const countEl = document.querySelector('.testi__count b')
  const pad = (n) => String(n).padStart(2, '0')
  document.querySelector('.testi__count span').textContent = pad(cards.length)
  const step = () => (cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : 1)
  const index = () => Math.round(testiTrack.scrollLeft / step())
  const go = (i) => testiTrack.scrollTo({ left: Math.max(0, Math.min(cards.length - 1, i)) * step(), behavior: 'smooth' })
  document.querySelectorAll('.testi__btn').forEach((b) => b.addEventListener('click', () => go(index() + Number(b.dataset.dir))))
  testiTrack.addEventListener('scroll', () => { countEl.textContent = pad(Math.min(cards.length, index() + 1)) }, { passive: true })
}
