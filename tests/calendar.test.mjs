import test from 'node:test'
import assert from 'node:assert/strict'
import { calendar, today } from '../src/calendar.mjs'

test('台北跨年不依主機時區', () => {
  assert.equal(today(new Date('2026-12-31T15:59:59Z')), '2026-12-31')
  assert.equal(today(new Date('2026-12-31T16:00:00Z')), '2027-01-01')
})

test('無效日期不可自動進位', () => {
  for (const date of ['2026-02-29','2026-04-31','2026-13-01','2026-2-01','2026-12-22Z']) {
    assert.throws(() => calendar(date), /無效日期/)
  }
})

test('四至六週、閏年與週日首欄', () => {
  for (const [date,count,weeks,col,row] of [
    ['2026-12-22',31,5,2,4], ['2026-02-01',28,4,0,1],
    ['2026-08-31',31,6,1,6], ['2028-02-29',29,5,2,5]
  ]) {
    const data = calendar(date)
    assert.equal(data.days.length,count)
    assert.equal(data.weeks,weeks)
    const selected = data.days.find(day => day.selected)
    assert.deepEqual([selected.col,selected.row],[col,row])
  }
})

test('全年日期、圈選、季節與欄位', () => {
  const seasons = 'winter winter spring spring spring summer summer summer autumn autumn autumn winter'.split(' ')
  for (let i = 1; i <= 365; i++) {
    const instant = new Date(Date.UTC(2026,0,i))
    const month = instant.getUTCMonth()
    const { season,days } = calendar(instant.toISOString().slice(0,10))
    assert.equal(season,seasons[month])
    assert.deepEqual(days.filter(d => d.selected).map(d => d.value),[instant.getUTCDate()])
    assert.equal(days.length,new Date(Date.UTC(2026,month+1,0)).getUTCDate())
    days.forEach(({ value,col },j) => {
      assert.equal(value,j+1)
      assert.equal(col,new Date(Date.UTC(2026,month,j+1)).getUTCDay())
    })
  }
})
