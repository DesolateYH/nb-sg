import { describe, it, expect } from 'vitest'
import { CODEX_ENTRIES, codexEntryOf } from '../shared/codexIndex'
import {
  CODEX_SERIES, codexSeriesOf, seriesProgress, allSeriesProgress, completedSeriesIds,
} from '../shared/codexSeries'

describe('图鉴系列', () => {
  it('七个系列覆盖全部图鉴条目，且每条只归一个系列', () => {
    expect(CODEX_SERIES.length).toBe(7)
    const all = CODEX_SERIES.flatMap((s) => s.members)
    expect(all.length).toBe(CODEX_ENTRIES.length)
    expect(new Set(all).size).toBe(all.length)
    for (const id of all) expect(codexEntryOf(id)).not.toBeNull()
  })

  it('按 id 查系列，非法 id 给 null', () => {
    expect(codexSeriesOf('bajun')?.name).toBe('巴郡四害')
    expect(codexSeriesOf('__proto__')).toBeNull()
    expect(codexSeriesOf(['bajun'] as unknown as string)).toBeNull()
  })

  it('系列进度按点亮的成员数算，集齐才 complete', () => {
    const s = codexSeriesOf('bajun')!
    expect(seriesProgress(s, ['mob:zhuyeqing', 'mob:xiaomihou'])).toEqual({
      lit: 2, total: 4, percent: 50, complete: false,
    })
    const full = ['mob:zhuyeqing', 'mob:xiaomihou', 'mob:hongdiao', 'mob:xiaohongzhu']
    expect(seriesProgress(s, full).complete).toBe(true)
    expect(seriesProgress(s, full).lit).toBe(4)
  })

  it('坏点亮集合不制造假进度：null / 非字符串 / 重复 / 未知 id', () => {
    const s = codexSeriesOf('shouguan')!
    expect(seriesProgress(s, null as never).lit).toBe(0)
    expect(seriesProgress(s, ['mob:elite', 'mob:elite', 42 as never, 'nope']).lit).toBe(1)
    expect(seriesProgress(s, null as never).complete).toBe(false)
    expect(seriesProgress(null as never, []).total).toBe(0)
  })

  it('全系列统计各系列求和等于点亮条数，已完成系列按序返回', () => {
    const lit = CODEX_ENTRIES.map((e) => e.id)
    const rows = allSeriesProgress(lit)
    expect(rows.length).toBe(CODEX_SERIES.length)
    expect(rows.reduce((n, r) => n + r.lit, 0)).toBe(lit.length)
    expect(rows.every((r) => r.complete)).toBe(true)
    expect(completedSeriesIds(lit).length).toBe(CODEX_SERIES.length)
    expect(completedSeriesIds([])).toEqual([])
    expect(completedSeriesIds(null as never)).toEqual([])
  })
})
