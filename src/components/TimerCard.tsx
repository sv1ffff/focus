import type { Lang, Mode, Settings, Task, Timer } from '../store'
import { durationOf } from '../store'
import { fmtClock, fmtInt, type T } from '../i18n'

type Props = {
  settings: Settings
  timer: Timer
  activeTask: Task | null
  lang: Lang
  t: T
  onStart: () => void
  onPause: () => void
  onReset: () => void
  onSkip: () => void
  onMode: (m: Mode) => void
}

const MODES: Mode[] = ['focus', 'short', 'long']

export default function TimerCard({
  settings,
  timer,
  activeTask,
  lang,
  t,
  onStart,
  onPause,
  onReset,
  onSkip,
  onMode
}: Props) {
  const total = durationOf(settings, timer.mode)
  const pct = total > 0 ? Math.min(100, Math.max(0, ((total - timer.remaining) / total) * 100)) : 0
  const primary = timer.running ? t('pause') : timer.remaining < total ? t('resume') : t('start')
  const clock = fmtClock(lang, timer.remaining)

  return (
    <section aria-label={t('timer')} className="rise">
      <div className="flex items-center gap-6 sm:gap-8">
        {MODES.map((m) => {
          const active = timer.mode === m
          return (
            <button
              key={m}
              onClick={() => onMode(m)}
              aria-pressed={active}
              className="tap relative pb-2 text-[10.5px] uppercase tracking-[0.18em] sm:text-[11px]"
              style={{ color: active ? 'var(--ink)' : 'var(--muted)' }}
            >
              {t(m)}
              <span
                className="absolute inset-x-0 bottom-0 h-px"
                style={{ background: active ? 'var(--accent)' : 'transparent' }}
              />
            </button>
          )
        })}
      </div>

      <div className="mt-9 md:mt-12">
        <div className="numeral" style={{ fontSize: 'clamp(74px, 16.5vw, 152px)' }}>
          {[...clock].map((ch, i) => (
            <span key={i} className={ch === ':' ? 'sep' : 'd'}>
              {ch}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-7 flex items-center gap-2.5 text-[13px]">
        {timer.running && (
          <span
            className="live-dot inline-block h-[6px] w-[6px] shrink-0 rounded-full"
            style={{ background: 'var(--accent)' }}
            aria-hidden="true"
          />
        )}
        <span className="shrink-0 text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">
          {t('working_on')}
        </span>
        <span className="truncate" style={{ color: activeTask ? 'var(--ink)' : 'var(--muted)' }}>
          {activeTask ? activeTask.title : t('no_task')}
        </span>
      </div>

      <div className="relative mt-6 h-px w-full" style={{ background: 'var(--line)' }} aria-hidden="true">
        <div
          className="absolute inset-y-0 start-0"
          style={{ width: `${pct}%`, background: 'var(--accent)', transition: 'width 0.4s linear' }}
        />
        <div
          className="absolute top-1/2 h-[7px] w-[7px]"
          style={{
            insetInlineStart: `${pct}%`,
            background: 'var(--accent)',
            transform: 'translate(-50%, -50%)',
            transition: 'inset-inline-start 0.4s linear'
          }}
        />
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {Array.from({ length: settings.cycle }).map((_, i) => (
            <span
              key={i}
              className="h-[4px] w-[13px]"
              style={{ background: i < timer.done ? 'var(--accent)' : 'var(--line)' }}
            />
          ))}
        </div>
        <span className="text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">
          {t('cycle')} {fmtInt(lang, Math.min(timer.done, settings.cycle))}/{fmtInt(lang, settings.cycle)}
        </span>
      </div>

      <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
        <button
          onClick={timer.running ? onPause : onStart}
          className="tap rounded-full px-9 py-3.5 text-[11.5px] uppercase tracking-[0.18em] hover:-translate-y-[1px]"
          style={{ background: 'var(--ink)', color: 'var(--paper)', minWidth: 150 }}
        >
          {primary}
        </button>
        <button
          onClick={onReset}
          className="tap text-[11.5px] uppercase tracking-[0.18em] text-[var(--muted)] hover:text-[var(--ink)]"
        >
          {t('reset')}
        </button>
        <button
          onClick={onSkip}
          className="tap text-[11.5px] uppercase tracking-[0.18em] text-[var(--muted)] hover:text-[var(--ink)]"
        >
          {t('skip')}
        </button>
      </div>
    </section>
  )
}
