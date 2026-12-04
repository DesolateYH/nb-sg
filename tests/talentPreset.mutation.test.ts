import { describe, expect, it } from 'vitest'
import { PRESET_ATTR_CAP, presetBonus, presetOf, type PresetName } from '../shared/talentPreset'

describe('天赋预设变异硬化（talentPreset）', () => {
  it('三套预设的每一项数值被钉住（输出 8/8/2/2，生存 2/2/16/0，敏捷 4/4/2/10）', () => {
    expect(presetOf('输出')!.alloc).toEqual({ wuli: 8, zhili: 8, tizhi: 2, minjie: 2 })
    expect(presetOf('生存')!.alloc).toEqual({ wuli: 2, zhili: 2, tizhi: 16, minjie: 0 })
    expect(presetOf('敏捷')!.alloc).toEqual({ wuli: 4, zhili: 4, tizhi: 2, minjie: 10 })
  })

  it('spent 包含四项全部点数（输出 = 20，生存 = 20，敏捷 = 20）', () => {
    expect(presetOf('输出')!.spent).toBe(20)
    expect(presetOf('生存')!.spent).toBe(20)
    expect(presetOf('敏捷')!.spent).toBe(20)
  })

  it('返回的分配是副本，改动不污染后续读取', () => {
    const a = presetOf('输出')!
    a.alloc.wuli = 99
    expect(presetOf('输出')!.alloc.wuli).toBe(8)
    expect(presetBonus('输出').wuli).toBe(8)
  })

  it('原型链键不是预设（toString / constructor / __proto__ 返回 null）', () => {
    for (const k of ['toString', 'constructor', '__proto__', 'hasOwnProperty']) {
      expect(presetOf(k)).toBeNull()
      expect(presetBonus(k)).toEqual({ wuli: 0, zhili: 0, tizhi: 0, minjie: 0 })
    }
  })

  it('单属性上限常量被钉在 20', () => {
    expect(PRESET_ATTR_CAP).toBe(20)
  })

  it('非字符串预设名（数字）返回 null', () => {
    expect(presetOf(1 as unknown as PresetName)).toBeNull()
  })
})
