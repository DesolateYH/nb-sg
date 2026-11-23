import { describe, expect, it } from 'vitest'
import { PRESET_NAMES, presetBonus, presetOf } from '../shared/talentPreset'
import { TALENT_ATTR_CAP } from '../shared/talent'

describe('天赋预设：三套一键切换的分配方案（demo 自创）', () => {
  it('有输出/生存/敏捷三套预设', () => {
    expect(PRESET_NAMES).toEqual(['输出', '生存', '敏捷'])
    for (const n of PRESET_NAMES) expect(presetOf(n)).not.toBeNull()
  })

  it('每套点数不超单属性上限，且 spent 等于已分配点数', () => {
    for (const n of PRESET_NAMES) {
      const s = presetOf(n)!
      expect(s.alloc.wuli).toBeLessThanOrEqual(TALENT_ATTR_CAP)
      expect(s.alloc.zhili).toBeLessThanOrEqual(TALENT_ATTR_CAP)
      expect(s.alloc.tizhi).toBeLessThanOrEqual(TALENT_ATTR_CAP)
      expect(s.alloc.minjie).toBeLessThanOrEqual(TALENT_ATTR_CAP)
      const sum = s.alloc.wuli + s.alloc.zhili + s.alloc.tizhi + s.alloc.minjie
      expect(s.spent).toBe(sum)
    }
  })

  it('presetBonus 与分配的 alloc 逐位一致', () => {
    for (const n of PRESET_NAMES) expect(presetBonus(n)).toEqual(presetOf(n)!.alloc)
  })

  it('未知预设与脏输入返回 null / 全零', () => {
    expect(presetOf('未知')).toBeNull()
    expect(presetOf(undefined as unknown as string)).toBeNull()
    expect(presetBonus('未知')).toEqual({ wuli: 0, zhili: 0, tizhi: 0, minjie: 0 })
  })
})
