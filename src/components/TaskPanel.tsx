import { useState } from 'react'
import type { Lang, Task } from '../store'
import { fmtDuration, fmtInt, type T } from '../i18n'
import { CheckIcon } from './icons'

type Props = {
  tasks: Task[]
  activeTaskId: string | null
  lang: Lang
  t: T
  onAdd: (title: string) => void
  onToggle: (id: string) => void
  onRemove: (id: string) => void
  onSelect: (id: string) => void
}

export default function TaskPanel({ tasks, activeTaskId, lang, t, onAdd, onToggle, onRemove, onSelect }: Props) {
  const [value, setValue] = useState('')
  const doneCount = tasks.filter((x) => x.done).length

  return (
    <section aria-label={t('tasks')} className="rise" style={{ animationDelay: '80ms' }}>
      <div className="flex items-baseline justify-between">
        <h2 className="text-[10px] uppercase tracking-[0.18em] text-[var(--muted)]">{t('tasks')}</h2>
        <span className="text-[11px] tabular-nums text-[var(--muted)]">
          {tasks.length ? `${fmtInt(lang, doneCount)}/${fmtInt(lang, tasks.length)}` : ''}
        </span>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          const v = value.trim()
          if (!v) return
          onAdd(v)
          setValue('')
        }}
        className="mt-3 flex items-center gap-2 border-b border-[var(--line)] transition-colors focus-within:border-[var(--ink)]"
      >
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={t('new_task')}
          aria-label={t('new_task')}
          maxLength={120}
          className="w-full bg-transparent py-2.5 text-[14px] outline-none placeholder:text-[var(--muted)]"
        />
        <button
          type="submit"
          aria-label={t('add')}
          className="tap pb-1 text-[18px] leading-none text-[var(--muted)] hover:text-[var(--ink)]"
        >
          +
        </button>
      </form>

      {tasks.length === 0 ? (
        <p className="mt-4 text-[13px] leading-relaxed text-[var(--muted)]">{t('empty_tasks')}</p>
      ) : (
        <ul className="mt-1">
          {tasks.map((task) => {
            const active = task.id === activeTaskId
            return (
              <li
                key={task.id}
                className="group relative flex items-center gap-3 border-b border-[var(--line)] py-3 ps-3 last:border-0"
              >
                {active && (
                  <span
                    className="absolute inset-y-2 start-0 w-[2px]"
                    style={{ background: 'var(--accent)' }}
                    aria-hidden="true"
                  />
                )}
                <button
                  onClick={() => onToggle(task.id)}
                  aria-label={t('mark_done')}
                  aria-pressed={task.done}
                  className="tap grid h-[15px] w-[15px] shrink-0 place-items-center rounded-full border"
                  style={{
                    borderColor: task.done ? 'var(--accent)' : 'var(--line)',
                    background: task.done ? 'var(--accent)' : 'transparent'
                  }}
                >
                  {task.done && <CheckIcon className="h-[9px] w-[9px]" />}
                </button>

                <button
                  onClick={() => onSelect(task.id)}
                  aria-pressed={active}
                  aria-label={`${t('select_task')}: ${task.title}`}
                  className="flex min-w-0 flex-1 items-baseline gap-2 text-start"
                >
                  <span
                    className="truncate text-[14px]"
                    style={{
                      color: task.done ? 'var(--muted)' : 'var(--ink)',
                      textDecoration: task.done ? 'line-through' : 'none'
                    }}
                  >
                    {task.title}
                  </span>
                  {task.spent > 0 && (
                    <span className="shrink-0 text-[10.5px] text-[var(--muted)]">
                      {fmtDuration(lang, task.spent, t)}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => onRemove(task.id)}
                  aria-label={t('delete_task')}
                  className="tap shrink-0 px-1 text-[15px] leading-none text-[var(--muted)] opacity-0 transition-opacity hover:text-[var(--ink)] focus-visible:opacity-100 group-hover:opacity-100"
                >
                  ×
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
