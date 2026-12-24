import type { Lang, Theme } from '../store'
import type { T } from '../i18n'
import { MoonIcon, SlidersIcon, SunIcon } from './icons'

type Props = {
  lang: Lang
  theme: Theme
  t: T
  onLang: () => void
  onTheme: () => void
  onSettings: () => void
}

const btn =
  'tap grid h-9 w-9 place-items-center rounded-full border border-[var(--line)] text-[var(--ink)] hover:bg-[var(--paper-2)]'

export default function Header({ lang, theme, t, onLang, onTheme, onSettings }: Props) {
  return (
    <header className="flex items-center justify-between">
      <div className="flex items-baseline gap-1.5">
        <span className="display text-[30px] leading-none md:text-[34px]">focus</span>
        <span
          className="mb-[2px] inline-block h-[6px] w-[6px] rounded-full"
          style={{ background: 'var(--accent)' }}
          aria-hidden="true"
        />
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onLang}
          className="tap rounded-full border border-[var(--line)] px-3 py-1.5 text-[11px] font-medium tracking-[0.1em] hover:bg-[var(--paper-2)]"
          aria-label={lang === 'en' ? 'التبديل للعربية' : 'Switch to English'}
          lang={lang === 'en' ? 'ar' : 'en'}
        >
          {lang === 'en' ? 'ع' : 'EN'}
        </button>
        <button onClick={onTheme} className={btn} aria-label={theme === 'dark' ? t('light') : t('dark')}>
          {theme === 'dark' ? <SunIcon className="h-[18px] w-[18px]" /> : <MoonIcon className="h-[18px] w-[18px]" />}
        </button>
        <button onClick={onSettings} className={btn} aria-label={t('settings')}>
          <SlidersIcon className="h-[18px] w-[18px]" />
        </button>
      </div>
    </header>
  )
}
