import { describe, expect, it } from 'vitest'
import { scaledMobHp, unlockDifficulty } from '../shared/dungeonDifficulty'

describe('dungeonDifficulty 变异硬化', () => {
  it('基数恰为 1 时按难度放大，困难血量 1×1.5 四舍五入为 2，普通仍为 1', () => {
    expect(scaledMobHp(1, 'hard')).toBe(2)
    expect(scaledMobHp(1, 'normal')).toBe(1)
  })

  it('等级为无穷是坏值，只放行普通，不能把困难与噩梦也开给它', () => {
    expect(unlockDifficulty(Number.POSITIVE_INFINITY, 1)).toEqual(['normal'])
  })

  it('普通永远开，即使等级远低于入口等级', () => {
    expect(unlockDifficulty(1, 10)).toEqual(['normal'])
  })
})
