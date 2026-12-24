export type Mode = 'focus' | 'short' | 'long'
export type Lang = 'en' | 'ar'
export type Theme = 'light' | 'dark'

export type Settings = {
  focus: number
  short: number
  long: number
  cycle: number
  autoStart: boolean
  sound: boolean
  notify: boolean
  lang: Lang
  theme: Theme
}

export type Task = { id: string; title: string; done: boolean; spent: number; createdAt: number }

export type Session = {
  id: string
  taskId: string | null
  mode: Mode
  startedAt: number
  endedAt: number
  seconds: number
}

export type Timer = {
  mode: Mode
  remaining: number
  endsAt: number | null
  running: boolean
  done: number
}

export type State = {
  settings: Settings
  tasks: Task[]
  sessions: Session[]
  timer: Timer
  activeTaskId: string | null
}

const KEY = 'focus.v1'

const prefersDark = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches

export const defaultSettings = (): Settings => ({
  focus: 25,
  short: 5,
  long: 15,
  cycle: 4,
  autoStart: false,
  sound: true,
  notify: false,
  lang: 'en',
  theme: prefersDark() ? 'dark' : 'light'
})

export const durationOf = (s: Settings, m: Mode) =>
  (m === 'focus' ? s.focus : m === 'short' ? s.short : s.long) * 60

export const uid = () =>
  Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4)

export const initialState = (): State => {
  const settings = defaultSettings()
  return {
    settings,
    tasks: [],
    sessions: [],
    timer: { mode: 'focus', remaining: settings.focus * 60, endsAt: null, running: false, done: 0 },
    activeTaskId: null
  }
}

export function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return initialState()
    const parsed = JSON.parse(raw) as Partial<State>
    const base = initialState()
    const settings: Settings = { ...base.settings, ...(parsed.settings ?? {}) }
    const timer: Timer = { ...base.timer, ...(parsed.timer ?? {}) }

    if (timer.running && timer.endsAt) {
      const rem = Math.max(0, Math.ceil((timer.endsAt - Date.now()) / 1000))
      if (rem === 0) {
        timer.running = false
        timer.endsAt = null
        timer.remaining = durationOf(settings, timer.mode)
      } else {
        timer.remaining = rem
      }
    }

    return {
      settings,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      timer,
      activeTaskId: parsed.activeTaskId ?? null
    }
  } catch {
    return initialState()
  }
}

export function save(state: State) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* storage full or blocked; the app still runs in memory */
  }
}
