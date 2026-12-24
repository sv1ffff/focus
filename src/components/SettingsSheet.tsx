import { useEffect, useState } from 'react'
import type { Lang, Settings, Theme } from '../store'
import { fmtInt, type T } from '../i18n'
import { CloseIcon } from './icons'

type Props = {
  settings: Settings
  lang: Lang
  t: T
  onUpdate: (patch: Partial<Settings>) => void
  onNotifyToggle: (next: boolean) => void
  onReset: () => void
  onClose: () => void
}

function Stepper({
  label,
  value,
  min,
  max,
  suffix,
  lang,
  onChange
}: {
  label: string
  value: number
  min: number
  max: number
  suffix: string
  lang: Lang
  onChange: (v: number) => void
}) {
  const step = (delta: number) => onChange(Math.min(max, Math.max(min, value + delta)))
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <span className="text-[13px]">{label}</span>
      <div className="flex items-center gap-1">
        <button
          onClick={() => step(-1)}
          aria-label={`${label} −`}
          className="tap grid h-7 w-7 place-items-center rounded-full border border-[var(--line)] text-[var(--muted)] hover:text-[var(--ink)]"
        >
          −
        </button>
        <span className="min-w-[58px] text-center text-[13px] tabular-nums">
          {fmtInt(lang, value)} {suffix}
        </span>
        <button
          onClick={() => step(1)}
          aria-label={`${label} +`}
          className="tap grid h-7 w-7 place-items-center rounded-full border border-[var(--line)] text-[var(--muted)] hover:text-[var(--ink)]"
        >
          +
        </button>
      </div>
    </div>
  )
}

function Toggle({
  label,
  checked,
  onChange
}: {
  label: string
  checked: boolean
  onChange: (v: boolean) => void
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <span className="text-[13px]">{label}</span>
      <button
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className="tap relative h-[22px] w-[38px] shrink-0 rounded-full border"
        style={{
          background: checked ? 'var(--accent)' : 'transparent',
          borderColor: checked ? 'var(--accent)' : 'var(--line)'
        }}
      >
        <span
          className="absolute top-1/2 h-[14px] w-[14px] rounded-full"
          style={{
            insetInlineStart: checked ? 'calc(100% - 17px)' : '4px',
            transform: 'translateY(-50%)',
            background: checked ? 'var(--paper)' : 'var(--muted)',
            transition: 'inset-inline-start 0.2s ease'
          }}
        />
      </button>
    </div>
  )
}

function Segment<T extends string>({
  label,
  options,
  value,
  onChange
}: {
  label: string
  options: { value: T; label: string }[]
  value: T
  onChange: (v: T) => void
}) {
  return (
    <div className="flex items-center justify-between gap-4 py-2">
      <span className="text-[13px]">{label}</span>
      <div className="flex items-center gap-1">
        {options.map((o) => {
          const active = o.value === value
          return (
            <button
              key={o.value}
              onClick={() => onChange(o.value)}
              aria-pressed={active}
              className="tap rounded-full border px-3 py-1 text-[11.5px]"
              style={{
                borderColor: active ? 'var(--ink)' : 'var(--line)',
                background: active ? 'var(--ink)' : 'transparent',
                color: active ? 'var(--paper)' : 'var(--muted)'
              }}
            >
              {o.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export default function SettingsSheet({ settings, lang, t, onUpdate, onNotifyToggle, onReset, onClose }: Props) {
  const [confirming, setConfirming] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={t('settings')}>
      <button
        className="absolute inset-0 cursor-default bg-black/25"
        onClick={onClose}
        aria-label={t('close')}
        tabIndex={-1}
      />
      <div className="absolute inset-y-0 end-0 flex w-full max-w-[400px] flex-col border-s border-[var(--line)] bg-[var(--paper)] px-6 py-6">
        <div className="flex items-center justify-between">
          <h2 className="text-[10px] uppercase tracking-[0.18em] text-[var(--muted)]">{t('settings')}</h2>
          <button onClick={onClose} aria-label={t('close')} className="tap text-[var(--muted)] hover:text-[var(--ink)]">
            <CloseIcon className="h-[16px] w-[16px]" />
          </button>
        </div>

        <div className="mt-6 flex-1 overflow-y-auto">
          <p className="text-[9.5px] uppercase tracking-[0.16em] text-[var(--muted)]">{t('timer')}</p>
          <div className="mt-1 divide-y divide-[var(--line)]">
            <Stepper
              label={t('focus_length')}
              value={settings.focus}
              min={1}
              max={90}
              suffix={t('minutes')}
              lang={lang}
              onChange={(v) => onUpdate({ focus: v })}
            />
            <Stepper
              label={t('short_length')}
              value={settings.short}
              min={1}
              max={30}
              suffix={t('minutes')}
              lang={lang}
              onChange={(v) => onUpdate({ short: v })}
            />
            <Stepper
              label={t('long_length')}
              value={settings.long}
              min={1}
              max={60}
              suffix={t('minutes')}
              lang={lang}
              onChange={(v) => onUpdate({ long: v })}
            />
            <Stepper
              label={t('long_every')}
              value={settings.cycle}
              min={2}
              max={8}
              suffix={t('sessions')}
              lang={lang}
              onChange={(v) => onUpdate({ cycle: v })}
            />
            <Toggle label={t('auto_start')} checked={settings.autoStart} onChange={(v) => onUpdate({ autoStart: v })} />
            <Toggle label={t('sound')} checked={settings.sound} onChange={(v) => onUpdate({ sound: v })} />
            <Toggle label={t('notifications')} checked={settings.notify} onChange={onNotifyToggle} />
          </div>

          <div className="mt-6 divide-y divide-[var(--line)] border-t border-[var(--line)] pt-2">
            <Segment<Theme>
              label={t('theme')}
              value={settings.theme}
              options={[
                { value: 'light', label: t('light') },
                { value: 'dark', label: t('dark') }
              ]}
              onChange={(v) => onUpdate({ theme: v })}
            />
            <Segment<Lang>
              label={t('language')}
              value={lang}
              options={[
                { value: 'en', label: 'English' },
                { value: 'ar', label: 'العربية' }
              ]}
              onChange={(v) => onUpdate({ lang: v })}
            />
          </div>

          <div className="mt-8 border-t border-[var(--line)] pt-5">
            <button
              onClick={() => {
                if (!confirming) {
                  setConfirming(true)
                  return
                }
                onReset()
                setConfirming(false)
              }}
              onBlur={() => setConfirming(false)}
              className="tap text-[11.5px] uppercase tracking-[0.16em]"
              style={{ color: confirming ? 'var(--accent)' : 'var(--muted)' }}
            >
              {confirming ? t('reset_confirm') : t('reset_data')}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
