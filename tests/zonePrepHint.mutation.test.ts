import { describe, expect, it } from 'vitest'
import type { Terrain } from '../shared/map'
import { zonePrepHint, zonePrepHints } from '../shared/zonePrepHint'

describe('地带备战提示变异硬化（zonePrepHint）', () => {
  it('四带提示文案的字面值被钉住', () => {
    expect(zonePrepHint('bamboo')).toBe('竹叶青咬中会上毒，带瓶金创药更稳')
    expect(zonePrepHint('creek')).toBe('小猕猴成群，单挑别一次拉太多')
    expect(zonePrepHint('ruins')).toBe('残墙里红貂最凶，血量低了就回')
    expect(zonePrepHint('scree')).toBe('守关精英会蓄力重击，看见红圈就走开')
  })

  it('原型链键（toString / __proto__）不是地带，返回空串而不是函数', () => {
    expect(zonePrepHint('toString' as Terrain)).toBe('')
    expect(zonePrepHint('__proto__' as Terrain)).toBe('')
  })

  it('非字符串输入返回空串', () => {
    expect(zonePrepHint(7 as unknown as Terrain)).toBe('')
    expect(zonePrepHint(null as unknown as Terrain)).toBe('')
  })

  it('列表按内到外（竹林、溪谷、古迹、乱石岗）返回，每行的提示与 zonePrepHint 一致', () => {
    const rows = zonePrepHints()
    expect(rows.map((r) => r.terrain)).toEqual(['bamboo', 'creek', 'ruins', 'scree'])
    for (const r of rows) expect(r.hint).toBe(zonePrepHint(r.terrain))
  })
})
