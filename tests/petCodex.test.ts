import { describe, it, expect } from 'vitest'
import { petCodexProgress } from '../shared/petCodex'
import { PET_IDS, PET_SPECIES } from '../shared/pet'

describe('petCodexProgress 灵兽图鉴进度', () => {
  it('没有任何灵兽时点亮数为 0，百分比为 0', () => {
    const p = petCodexProgress([])
    expect(p.lit).toBe(0)
    expect(p.total).toBe(PET_IDS.length)
    expect(p.percent).toBe(0)
  })

  it('非数组输入按空图鉴处理，不抛错', () => {
    expect(petCodexProgress(null).lit).toBe(0)
    expect(petCodexProgress('kun').lit).toBe(0)
    expect(petCodexProgress({ kun: true }).lit).toBe(0)
  })

  it('同一只灵兽重复持有只点亮一次', () => {
    const p = petCodexProgress(['kun', 'kun', 'kun'])
    expect(p.lit).toBe(1)
  })

  it('未知 id 与原型链键不计入图鉴', () => {
    const p = petCodexProgress(['nope', 'toString', '__proto__', 'constructor', 42, null])
    expect(p.lit).toBe(0)
  })

  it('全部收集齐时百分比为 100', () => {
    const p = petCodexProgress([...PET_IDS])
    expect(p.lit).toBe(PET_IDS.length)
    expect(p.percent).toBe(100)
  })

  it('百分比向下取整', () => {
    // total 为 6：1 只 → 16%，2 只 → 33%（不是 34%）
    expect(petCodexProgress(['kun']).percent).toBe(Math.floor((100 * 1) / PET_IDS.length))
    expect(petCodexProgress(['kun', 'lingdie']).percent).toBe(Math.floor((100 * 2) / PET_IDS.length))
  })

  it('按五行分行统计，每行总数与图鉴里该五行的种数一致', () => {
    const p = petCodexProgress(['kun'])
    for (const row of p.rows) {
      const expectTotal = PET_IDS.filter((id) => PET_SPECIES[id].element === row.element).length
      expect(row.total).toBe(expectTotal)
    }
    const kunRow = p.rows.find((r) => r.element === PET_SPECIES.kun.element)
    expect(kunRow?.lit).toBe(1)
    const sum = p.rows.reduce((acc, r) => acc + r.lit, 0)
    expect(sum).toBe(p.lit)
  })

  it('text 写出点亮数与总数', () => {
    expect(petCodexProgress(['kun']).text).toContain(`1/${PET_IDS.length}`)
  })
})
