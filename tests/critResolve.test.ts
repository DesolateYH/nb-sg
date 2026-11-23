import { describe, expect, it } from 'vitest'
import { resolveCrit, type CritResult } from '../shared/crit'

describe('暴击结算：确定性判定与倍率缩放', () => {
  it('roll 小于暴击率时暴击，伤害按倍率四舍五入', () => {
    expect(resolveCrit(100, 0.5, 1.5, 0.1)).toEqual({ damage: 150, crit: true } as CritResult)
    expect(resolveCrit(101, 0.5, 1.5, 0.49)).toEqual({ damage: 152, crit: true } as CritResult)
  })

  it('roll 大于等于暴击率时不暴击，伤害逐位不变', () => {
    expect(resolveCrit(100, 0.5, 1.5, 0.5)).toEqual({ damage: 100, crit: false } as CritResult)
    expect(resolveCrit(100, 0, 1.5, 0)).toEqual({ damage: 100, crit: false } as CritResult)
  })

  it('forced 为真时无视 roll 必定暴击（官方110级必定暴击的机制入口）', () => {
    expect(resolveCrit(100, 0, 1.5, 0.99, true)).toEqual({ damage: 150, crit: true } as CritResult)
    expect(resolveCrit(100, 0.5, 2, 0.5, true)).toEqual({ damage: 200, crit: true } as CritResult)
  })

  it('脏输入不产生 NaN / Infinity / 负伤害', () => {
    expect(resolveCrit(Number.NaN, 0.5, 1.5, 0.1)).toEqual({ damage: 0, crit: false } as CritResult)
    expect(resolveCrit(-10, 0.5, 1.5, 0.1)).toEqual({ damage: 0, crit: false } as CritResult)
    expect(resolveCrit(100, Number.NaN, 1.5, 0.1)).toEqual({ damage: 100, crit: false } as CritResult)
    expect(resolveCrit(100, 0.5, Number.NaN, 0.1)).toEqual({ damage: 100, crit: false } as CritResult)
    expect(resolveCrit(100, 0.5, 1.5, Number.NaN)).toEqual({ damage: 100, crit: false } as CritResult)
  })

  it('暴击率与倍率被夹到合法区间，越界输入不放大伤害', () => {
    expect(resolveCrit(100, 2, 1.5, 0.9, true)).toEqual({ damage: 150, crit: true } as CritResult)
    // 倍率非法（0）视作没有加成能力的脏数据：不报一次「暴击但不增伤」的空命中
    expect(resolveCrit(100, 0.5, 0, 0.1, true)).toEqual({ damage: 100, crit: false } as CritResult)
  })
})
