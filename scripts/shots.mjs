import { chromium } from 'playwright'

const day = 86400000
const now = Date.now()
const at = (d, h, m) => {
  const x = new Date(now - d * day)
  x.setHours(h, m, 0, 0)
  return x.getTime()
}

const tasks = [
  { id: 't1', title: 'Redesign the pricing page', done: false, spent: 4500, createdAt: now - 3 * day },
  { id: 't2', title: 'Reply to the client brief', done: false, spent: 1500, createdAt: now - 2 * day },
  { id: 't3', title: 'Write the onboarding copy', done: false, spent: 0, createdAt: now - day },
  { id: 't4', title: 'Review pull requests', done: true, spent: 3000, createdAt: now - 4 * day }
]

const raw = [
  [6, 10, 3], [5, 14, 2], [4, 9, 1], [3, 11, 4], [2, 8, 2], [1, 15, 3], [0, 9, 2], [0, 11, 2]
]
const sessions = []
for (const [d, h, n] of raw) {
  for (let i = 0; i < n; i++) {
    const end = at(d, h, 25 * i + 25)
    sessions.push({
      id: `s${d}${h}${i}`,
      taskId: 't1',
      mode: 'focus',
      startedAt: end - 1500000,
      endedAt: end,
      seconds: 1500
    })
  }
}

const state = {
  settings: {
    focus: 25,
    short: 5,
    long: 15,
    cycle: 4,
    autoStart: false,
    sound: true,
    notify: false,
    lang: 'en',
    theme: 'light'
  },
  tasks,
  sessions,
  timer: { mode: 'focus', remaining: 1122, endsAt: null, running: false, done: 2 },
  activeTaskId: 't1'
}

const variants = [
  { name: 'desktop-en', w: 1440, h: 900, scale: 2, lang: 'en', theme: 'light' },
  { name: 'desktop-ar', w: 1440, h: 900, scale: 2, lang: 'ar', theme: 'dark' },
  { name: 'mobile-en', w: 390, h: 844, scale: 3, lang: 'en', theme: 'dark' },
  { name: 'mobile-ar', w: 390, h: 844, scale: 3, lang: 'ar', theme: 'light' }
]

const url = process.argv[2] ?? 'https://focus.saiff.cyou/'

const browser = await chromium.launch()
for (const v of variants) {
  const ctx = await browser.newContext({
    viewport: { width: v.w, height: v.h },
    deviceScaleFactor: v.scale,
    isMobile: v.w < 500,
    hasTouch: v.w < 500,
    locale: v.lang === 'ar' ? 'ar-EG' : 'en-US'
  })
  const seeded = JSON.parse(JSON.stringify(state))
  seeded.settings.lang = v.lang
  seeded.settings.theme = v.theme
  await ctx.addInitScript(`window.localStorage.setItem('focus.v1', ${JSON.stringify(JSON.stringify(seeded))})`)
  const page = await ctx.newPage()
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.waitForTimeout(1400)
  const path = `/downloads/focus-${v.name}.png`
  await page.screenshot({ path })
  console.log('saved', path)
  await ctx.close()
}
await browser.close()
