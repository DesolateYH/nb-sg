import { describe, it, expect } from 'vitest'
import { withPetPassive, petPassiveAttrsOf } from '../shared/pet'
import type { Attrs } from '../shared/attrs'

const ZERO: Attrs = { wuli: 0, zhili: 0, tizhi: 0, minjie: 0 }

/** 被动加成的元素映射与成长节奏全 demo 自创；产物复用既有 Attrs 通道 */
describe('灵兽被动加成', () => {
  it('未知 id 与 1 级 1 阶段都没有加成', () => {
    expect(petPassiveAttrsOf('no-such-pet', 10, 3)).toEqual(ZERO)
    expect(petPassiveAttrsOf('kun', 1, 1)).toEqual(ZERO)
  })

  it('加成按元素落在不同属性上', () => {
    expect(petPassiveAttrsOf('juzhong', 11, 1).wuli).toBeGreaterThan(0)
    expect(petPassiveAttrsOf('xuangui', 11, 1).tizhi).toBeGreaterThan(0)
    expect(petPassiveAttrsOf('kun', 11, 1).zhili).toBeGreaterThan(0)
    expect(petPassiveAttrsOf('lingdie', 11, 1).minjie).toBeGreaterThan(0)
    expect(petPassiveAttrsOf('juzhong', 11, 1).zhili).toBe(0)
  })

  it('每 10 级与每个进化阶段各加一档', () => {
    expect(petPassiveAttrsOf('kun', 21, 1).zhili).toBe(petPassiveAttrsOf('kun', 11, 1).zhili + 2)
    expect(petPassiveAttrsOf('kun', 11, 2).zhili).toBe(petPassiveAttrsOf('kun', 11, 1).zhili + 2)
    expect(petPassiveAttrsOf('kun', 11, 9).zhili).toBe(petPassiveAttrsOf('kun', 11, 3).zhili)
  })

  it('等级与阶段被夹取，非有限输入不会产出 NaN', () => {
    for (const lv of [-10, 0, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(petPassiveAttrsOf('kun', lv, 2)).toEqual(petPassiveAttrsOf('kun', 1, 2))
    }
    for (const st of [-5, 0, Number.NaN, 99]) {
      const a = petPassiveAttrsOf('kun', 11, st)
      for (const v of Object.values(a)) expect(Number.isFinite(v)).toBe(true)
    }
  })

  it('withPetPassive 把增量加到人物属性上，且不改动原对象', () => {
    const owner: Attrs = { wuli: 12, zhili: 0, tizhi: 16, minjie: 8 }
    const snapshot = { ...owner }
    expect(withPetPassive(owner, null)).toEqual(owner)
    const combo = withPetPassive(owner, petPassiveAttrsOf('juzhong', 11, 1))
    expect(combo.wuli).toBeGreaterThan(owner.wuli)
    expect(owner).toEqual(snapshot)
    expect(combo).not.toBe(owner)
  })
})
