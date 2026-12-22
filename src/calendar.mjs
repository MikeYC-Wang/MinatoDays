const taipei = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit'
})

export function today(instant = new Date()) {
  const parts = Object.fromEntries(taipei.formatToParts(instant).map(p => [p.type, p.value]))
  return `${parts.year}-${parts.month}-${parts.day}`
}

export function calendar(date = today()) {
  const instant = new Date(`${date}T00:00:00Z`)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date.startsWith('0000') ||
      !Number.isFinite(+instant) || instant.toISOString().slice(0, 10) !== date) {
    throw Error(`無效日期：${date}，請使用 YYYY-MM-DD`)
  }
  const month = instant.getUTCMonth() + 1
  const season = ['winter', 'spring', 'summer', 'autumn'][Math.floor(month % 12 / 3)]
  const title = instant.toLocaleString('en-US', { month: 'long', timeZone: 'UTC' }).toUpperCase()
  const day = instant.getUTCDate()
  instant.setUTCDate(1)
  const offset = instant.getUTCDay()
  instant.setUTCMonth(month, 0)
  const count = instant.getUTCDate()
  const days = Array.from({ length: count }, (_, i) => ({
    value: i + 1, col: (offset + i) % 7, row: 1 + Math.floor((offset + i) / 7),
    selected: day === i + 1
  }))
  return { date, season, title: `${title} ${date.slice(0, 4)}`, days, weeks: Math.ceil((offset + count) / 7) }
}
