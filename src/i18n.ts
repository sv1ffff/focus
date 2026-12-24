import type { Lang } from './store'

type Dict = Record<string, string>

const en: Dict = {
  focus: 'Focus',
  short: 'Short break',
  long: 'Long break',
  start: 'Start',
  pause: 'Pause',
  resume: 'Resume',
  reset: 'Reset',
  skip: 'Skip',
  working_on: 'Working on',
  no_task: 'No task selected',
  sessions_today: 'sessions today',
  tasks: 'Tasks',
  new_task: 'What needs doing?',
  add: 'Add task',
  empty_tasks: 'Nothing on the list yet.',
  last7: 'Last 7 days',
  focus_time: 'Focus time',
  sessions: 'Sessions',
  streak: 'Streak',
  days: 'days',
  this_week: 'this week',
  settings: 'Settings',
  timer: 'Timer',
  focus_length: 'Focus',
  short_length: 'Short break',
  long_length: 'Long break',
  long_every: 'Long break every',
  auto_start: 'Auto-start next session',
  sound: 'Session sounds',
  notifications: 'Browser notifications',
  language: 'Language',
  theme: 'Theme',
  light: 'Light',
  dark: 'Dark',
  close: 'Close',
  minutes: 'min',
  reset_data: 'Erase all data',
  reset_confirm: 'Tap again to erase',
  erase: 'Erase',
  delete_task: 'Delete task',
  mark_done: 'Mark done',
  select_task: 'Work on this',
  notif_focus_done: 'Focus session complete',
  notif_focus_body: 'Nice work. Take a break.',
  notif_break_done: 'Break over',
  notif_break_body: 'Ready for the next session?',
  notif_blocked: 'Notifications are blocked in this browser.',
  h: 'h',
  m: 'm',
  local_note: 'Everything stays on this device',
  cycle: 'Cycle',
  total: 'Total',
  hours: 'Hours'
}

const ar: Dict = {
  focus: 'تركيز',
  short: 'راحة قصيرة',
  long: 'راحة طويلة',
  start: 'ابدأ',
  pause: 'إيقاف',
  resume: 'كمل',
  reset: 'تصفير',
  skip: 'تخطي',
  working_on: 'شغال على',
  no_task: 'مفيش مهمة مختارة',
  sessions_today: 'جلسات النهارده',
  tasks: 'المهام',
  new_task: 'محتاج تخلص إيه؟',
  add: 'ضيف مهمة',
  empty_tasks: 'مفيش حاجة في القائمة لسه.',
  last7: 'آخر ٧ أيام',
  focus_time: 'وقت التركيز',
  sessions: 'الجلسات',
  streak: 'أيام ورا بعض',
  days: 'أيام',
  this_week: 'الأسبوع ده',
  settings: 'الإعدادات',
  timer: 'المؤقت',
  focus_length: 'التركيز',
  short_length: 'راحة قصيرة',
  long_length: 'راحة طويلة',
  long_every: 'راحة طويلة كل',
  auto_start: 'ابدأ الجلسة اللي بعدها لوحده',
  sound: 'أصوات الجلسات',
  notifications: 'إشعارات المتصفح',
  language: 'اللغة',
  theme: 'الوضع',
  light: 'فاتح',
  dark: 'غامق',
  close: 'قفل',
  minutes: 'دقيقة',
  reset_data: 'امسح كل البيانات',
  reset_confirm: 'دوس تاني عشان تمسح',
  erase: 'امسح',
  delete_task: 'امسح المهمة',
  mark_done: 'خلصتها',
  select_task: 'اشتغل على دي',
  notif_focus_done: 'خلصت جلسة التركيز',
  notif_focus_body: 'شغل حلو. خد راحة.',
  notif_break_done: 'خلصت الراحة',
  notif_break_body: 'جاهز للجلسة اللي بعدها؟',
  notif_blocked: 'الإشعارات متقفلة في المتصفح ده.',
  h: 'س',
  m: 'د',
  local_note: 'كل حاجة محفوظة على الجهاز ده',
  cycle: 'الدورة',
  total: 'الإجمالي',
  hours: 'ساعات'
}

export const strings: Record<Lang, Dict> = { en, ar }

export type T = (key: string) => string

export const localeOf = (lang: Lang) => (lang === 'ar' ? 'ar-EG' : 'en-US')

// Numbers stay in Latin digits in every language: easier to read at a glance.
const NUM = 'en-US'

export const fmtInt = (_lang: Lang, n: number) => new Intl.NumberFormat(NUM).format(n)

export const fmtPad = (_lang: Lang, n: number) =>
  new Intl.NumberFormat(NUM, {
    minimumIntegerDigits: 2,
    useGrouping: false
  }).format(n)

export const fmtClock = (lang: Lang, secs: number) => {
  const total = Math.max(0, Math.round(secs))
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${fmtPad(lang, m)}:${fmtPad(lang, s)}`
}

export const fmtDuration = (lang: Lang, secs: number, t: T) => {
  const total = Math.max(0, Math.round(secs / 60))
  const h = Math.floor(total / 60)
  const m = total % 60
  if (h === 0) return `${fmtInt(lang, m)} ${t('m')}`
  if (m === 0) return `${fmtInt(lang, h)} ${t('h')}`
  return `${fmtInt(lang, h)} ${t('h')} ${fmtInt(lang, m)} ${t('m')}`
}

export const weekdayLetter = (lang: Lang, d: Date) =>
  new Intl.DateTimeFormat(localeOf(lang), { weekday: 'narrow' }).format(d)
