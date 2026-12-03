const kes = new Intl.NumberFormat('en-KE', { maximumFractionDigits: 0 })

/** 12000 → "KES 12,000" */
export const formatKES = (amount) => `KES ${kes.format(amount ?? 0)}`

/** 12000 → "12,000" */
export const formatNumber = (value) => kes.format(value ?? 0)

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** "2026-10-30" → "30 Oct 2026" */
export const formatDate = (value) => {
  if (!value) return '—'
  const date = new Date(value)
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`
}

/** "Faith Otieno" → "FO" */
export const initials = (name = '') =>
  name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join('')