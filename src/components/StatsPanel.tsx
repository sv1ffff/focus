import { useMemo } from 'react'
import type { Lang, Session } from '../store'
import { fmtDuration, fmtInt, weekdayLetter, type T } from '../i18n'

type Props = { sessions: Session[]; lang: Lang; t: T }

type Day = { start: number; end: number; letter: string; secs: number; count: number; isToday: boolean }

function lastSeven(sessions: Session[], lang: Lang): Day[] {
  const out: Day[] = []
  const now = new Date()
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i)
    const start = d.getTime()
    const end = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime()
    const focus = sessions.filter((s) => s.mode === 'focus' && s.endedAt >= start && s.endedAt < end)
    out.push({
      start,
      end,
      letter: weekdayLetter(lang, d),
      secs: focus.reduce((a, s) => a + s.seconds, 0),
      count: focus.length,
      isToday: i === 0
    })
  }
  return out
}

function streakOf(sessions: Session[]) {
  const key = (ts: number) => {
    const d = new Date(ts)
    return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()
  }
  const days = new Set(sessions.filter((s) => s.mode === 'focus').map((s) => key(s.endedAt)))
  const today = key(Date.now())
  let cursor = days.has(today) ? today : today - 86400000
  let streak = 0
  while (days.has(cursor)) {
    streak++
    cursor -= 86400000
  }
  return streak
}

export default function StatsPanel({ sessions, lang, t }: Props) {
  const days = useMemo(() => lastSeven(sessions, lang), [sessions, lang])
  const weekSecs = days.reduce((a, d) => a + d.secs, 0)
  const today = days[6]
  const totalSecs = sessions.filter((s) => s.mode === 'focus').reduce((a, s) => a + s.seconds, 0)
  const streak = useMemo(() => streakOf(sessions), [sessions])
  const max = Math.max(...days.map((d) => d.secs), 60)

  return (
    <section aria-label={t('last7')} className="rise" style={{ animationDelay: '140ms' }}>
      <div className="flex items-baseline justify-between">
        <h2 className="text-[10px] uppercase tracking-[0.18em] text-[var(--muted)]">{t('last7')}</h2>
        <span className="text-[10px] uppercase tracking-[0.16em] text-[var(--muted)]">{t('this_week')}</span>
      </div>

      <p className="display mt-3 text-[32px] leading-none">{fmtDuration(lang, weekSecs, t)}</p>

      <div className="mt-6 flex h-[62px] items-end gap-[6px]">
        {days.map((d) => (
          <div key={d.start} className="flex h-full flex-1 flex-col justify-end">
            <div
              className="w-full"
              style={{
                height: `${Math.max(d.secs > 0 ? 7 : 2, (d.secs / max) * 100)}%`,
                background: d.secs > 0 ? (d.isToday ? 'var(--accent)' : 'var(--ink)') : 'var(--line)',
                opacity: d.secs > 0 && !d.isToday ? 0.42 : 1,
                transition: 'height 0.5s ease'
              }}
              title={`${d.letter} · ${fmtDuration(lang, d.secs, t)}`}
            />
          </div>
        ))}
      </div>

      <div className="mt-2 flex gap-[6px]">
        {days.map((d) => (
          <span
            key={d.start}
            className="flex-1 text-center text-[10px] uppercase"
            style={{ color: d.isToday ? 'var(--ink)' : 'var(--muted)' }}
          >
            {d.letter}
          </span>
        ))}
      </div>

      <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-[var(--line)] pt-4">
        <div>
          <dt className="text-[9.5px] uppercase tracking-[0.14em] text-[var(--muted)]">{t('sessions')}</dt>
          <dd className="mt-1 text-[15px] tabular-nums">{fmtInt(lang, today.count)}</dd>
        </div>
        <div>
          <dt className="text-[9.5px] uppercase tracking-[0.14em] text-[var(--muted)]">{t('total')}</dt>
          <dd className="mt-1 text-[15px] tabular-nums">{fmtDuration(lang, totalSecs, t)}</dd>
        </div>
        <div>
          <dt className="text-[9.5px] uppercase tracking-[0.14em] text-[var(--muted)]">{t('streak')}</dt>
          <dd className="mt-1 text-[15px] tabular-nums">
            {fmtInt(lang, streak)} <span className="text-[11px] text-[var(--muted)]">{t('days')}</span>
          </dd>
        </div>
      </dl>
    </section>
  )
}
