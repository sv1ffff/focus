import { useEffect, useMemo, useState } from 'react'
import Header from './components/Header'
import TimerCard from './components/TimerCard'
import TaskPanel from './components/TaskPanel'
import StatsPanel from './components/StatsPanel'
import SettingsSheet from './components/SettingsSheet'
import type { Mode, Settings, State, Task } from './store'
import { durationOf, initialState, load, save, uid } from './store'
import { fmtClock, strings, type T } from './i18n'
import { playEnd, playStart, unlockAudio } from './audio'

function nextMode(mode: Mode, done: number, settings: Settings): Mode {
  if (mode === 'focus') return done % settings.cycle === 0 ? 'long' : 'short'
  return 'focus'
}

export default function App() {
  const [state, setState] = useState<State>(() => load())
  const [sheet, setSheet] = useState(false)
  const { settings, timer } = state
  const lang = settings.lang
  const t: T = (k) => strings[lang][k] ?? k

  useEffect(() => {
    save(state)
  }, [state])

  useEffect(() => {
    const el = document.documentElement
    el.dataset.theme = settings.theme
    el.lang = lang
    el.dir = lang === 'ar' ? 'rtl' : 'ltr'
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', settings.theme === 'dark' ? '#121110' : '#F4F0E8')
  }, [settings.theme, lang])

  useEffect(() => {
    document.title = timer.running ? `${fmtClock(lang, timer.remaining)} · ${t(timer.mode)}` : 'Focus — Pomodoro Timer'
  }, [timer.running, timer.remaining, timer.mode, lang])

  useEffect(() => {
    if (!timer.running) return
    const id = window.setInterval(() => {
      setState((s) => {
        if (!s.timer.running || !s.timer.endsAt) return s
        const rem = Math.max(0, Math.ceil((s.timer.endsAt - Date.now()) / 1000))
        return rem === s.timer.remaining ? s : { ...s, timer: { ...s.timer, remaining: rem } }
      })
    }, 250)
    return () => window.clearInterval(id)
  }, [timer.running])

  function notify(title: string, body: string) {
    try {
      if (!('Notification' in window) || Notification.permission !== 'granted') return
      new Notification(title, { body, icon: '/icons/icon-192.png', tag: 'focus', silent: true })
    } catch {
      /* notifications unavailable */
    }
  }

  function complete() {
    const wasFocus = state.timer.mode === 'focus'
    const wasLong = state.timer.mode === 'long'

    setState((s) => {
      const planned = durationOf(s.settings, s.timer.mode)
      const endedAt = Date.now()
      const sessions = wasFocus
        ? [
            ...s.sessions,
            {
              id: uid(),
              taskId: s.activeTaskId,
              mode: 'focus' as Mode,
              startedAt: endedAt - planned * 1000,
              endedAt,
              seconds: planned
            }
          ]
        : s.sessions
      const tasks =
        wasFocus && s.activeTaskId
          ? s.tasks.map((x) => (x.id === s.activeTaskId ? { ...x, spent: x.spent + planned } : x))
          : s.tasks
      const done = wasFocus ? s.timer.done + 1 : wasLong ? 0 : s.timer.done
      const next = nextMode(s.timer.mode, done, s.settings)
      const nextDur = durationOf(s.settings, next)
      return {
        ...s,
        sessions,
        tasks,
        timer: {
          mode: next,
          remaining: nextDur,
          running: s.settings.autoStart,
          endsAt: s.settings.autoStart ? Date.now() + nextDur * 1000 : null,
          done
        }
      }
    })

    if (state.settings.sound) {
      if (wasFocus) playEnd()
      else playStart()
    }
    if (state.settings.notify) {
      if (wasFocus) notify(t('notif_focus_done'), t('notif_focus_body'))
      else notify(t('notif_break_done'), t('notif_break_body'))
    }
  }

  useEffect(() => {
    if (!timer.running || timer.remaining > 0) return
    complete()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timer.running, timer.remaining])

  const start = () => {
    unlockAudio()
    setState((s) => ({
      ...s,
      timer: { ...s.timer, running: true, endsAt: Date.now() + Math.max(1, s.timer.remaining) * 1000 }
    }))
  }

  const pause = () =>
    setState((s) => {
      const rem = s.timer.endsAt ? Math.max(0, Math.ceil((s.timer.endsAt - Date.now()) / 1000)) : s.timer.remaining
      return { ...s, timer: { ...s.timer, running: false, endsAt: null, remaining: rem } }
    })

  const reset = () =>
    setState((s) => ({
      ...s,
      timer: { ...s.timer, running: false, endsAt: null, remaining: durationOf(s.settings, s.timer.mode) }
    }))

  const skip = () =>
    setState((s) => {
      const done = s.timer.mode === 'long' ? 0 : s.timer.done
      const next = nextMode(s.timer.mode, done, s.settings)
      return {
        ...s,
        timer: { ...s.timer, mode: next, remaining: durationOf(s.settings, next), running: false, endsAt: null, done }
      }
    })

  const chooseMode = (mode: Mode) =>
    setState((s) => ({
      ...s,
      timer: { ...s.timer, mode, remaining: durationOf(s.settings, mode), running: false, endsAt: null }
    }))

  const addTask = (title: string) =>
    setState((s) => {
      const task: Task = { id: uid(), title: title.trim(), done: false, spent: 0, createdAt: Date.now() }
      return { ...s, tasks: [task, ...s.tasks], activeTaskId: s.activeTaskId ?? task.id }
    })

  const toggleTask = (id: string) =>
    setState((s) => ({ ...s, tasks: s.tasks.map((x) => (x.id === id ? { ...x, done: !x.done } : x)) }))

  const removeTask = (id: string) =>
    setState((s) => ({
      ...s,
      tasks: s.tasks.filter((x) => x.id !== id),
      activeTaskId: s.activeTaskId === id ? null : s.activeTaskId
    }))

  const selectTask = (id: string) =>
    setState((s) => ({ ...s, activeTaskId: s.activeTaskId === id ? null : id }))

  const updateSettings = (patch: Partial<Settings>) =>
    setState((s) => {
      const next = { ...s.settings, ...patch }
      const t2 = { ...s.timer }
      const durationChanged = patch.focus !== undefined || patch.short !== undefined || patch.long !== undefined
      if (!t2.running && durationChanged) t2.remaining = durationOf(next, t2.mode)
      return { ...s, settings: next, timer: t2 }
    })

  const onNotifyToggle = async (next: boolean) => {
    if (!next) {
      updateSettings({ notify: false })
      return
    }
    if (!('Notification' in window)) return
    if (Notification.permission === 'granted') {
      updateSettings({ notify: true })
      return
    }
    const permission = await Notification.requestPermission()
    updateSettings({ notify: permission === 'granted' })
  }

  const resetData = () => {
    const fresh = initialState()
    setState((s) => ({ ...fresh, settings: { ...s.settings }, activeTaskId: null }))
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.code === 'Space') {
        e.preventDefault()
        if (timer.running) pause()
        else start()
      } else if (e.key.toLowerCase() === 'r') {
        reset()
      } else if (e.key.toLowerCase() === 's') {
        skip()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const activeTask = useMemo(
    () => state.tasks.find((x) => x.id === state.activeTaskId) ?? null,
    [state.tasks, state.activeTaskId]
  )

  return (
    <div className="relative z-10 flex min-h-full flex-col">
      <div className="mx-auto w-full max-w-[1120px] flex-1 px-6 pb-12 pt-7 md:px-10 md:pt-10">
        <Header
          lang={lang}
          theme={settings.theme}
          t={t}
          onLang={() => updateSettings({ lang: lang === 'en' ? 'ar' : 'en' })}
          onTheme={() => updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })}
          onSettings={() => setSheet(true)}
        />

        <main className="mt-12 grid gap-12 md:mt-16 md:grid-cols-[minmax(0,1fr)_336px] md:gap-14">
          <TimerCard
            settings={settings}
            timer={timer}
            activeTask={activeTask}
            lang={lang}
            t={t}
            onStart={start}
            onPause={pause}
            onReset={reset}
            onSkip={skip}
            onMode={chooseMode}
          />

          <aside className="flex flex-col gap-12 md:border-s md:border-[var(--line)] md:ps-12">
            <TaskPanel
              tasks={state.tasks}
              activeTaskId={state.activeTaskId}
              lang={lang}
              t={t}
              onAdd={addTask}
              onToggle={toggleTask}
              onRemove={removeTask}
              onSelect={selectTask}
            />
            <StatsPanel sessions={state.sessions} lang={lang} t={t} />
          </aside>
        </main>

        <footer className="mt-16 flex items-center justify-between gap-4 border-t border-[var(--line)] pt-5 text-[9.5px] uppercase tracking-[0.16em] text-[var(--muted)]">
          <span>{t('local_note')}</span>
          <span className="hidden sm:block">space · r · s</span>
        
        <div
          dir="ltr"
          className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-[9.5px] uppercase tracking-[0.16em] text-[var(--muted)]"
        >
          <a href="https://saiff.cyou" target="_blank" rel="noopener noreferrer" className="hover:opacity-80">
            Developed by Saif Fikry
          </a>
          <span aria-hidden="true">·</span>
          <a
            href="https://instagram.com/ostrevon"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Powered by Ostrevon"
            className="inline-flex items-center gap-1.5 hover:opacity-80"
          >
            <span>Powered by</span>
            <span
              aria-hidden="true"
              className="inline-block h-[11px] w-[70px]"
              style={{
                backgroundColor: 'currentColor',
                WebkitMaskImage: 'url(/ostrevon-wordmark.svg)',
                maskImage: 'url(/ostrevon-wordmark.svg)',
                WebkitMaskRepeat: 'no-repeat',
                maskRepeat: 'no-repeat',
                WebkitMaskPosition: 'center',
                maskPosition: 'center',
                WebkitMaskSize: 'contain',
                maskSize: 'contain'
              }}
            />
          </a>
        </div>
      </footer>
      </div>

      {sheet && (
        <SettingsSheet
          settings={settings}
          lang={lang}
          t={t}
          onUpdate={updateSettings}
          onNotifyToggle={onNotifyToggle}
          onReset={resetData}
          onClose={() => setSheet(false)}
        />
      )}
    </div>
  )
}
