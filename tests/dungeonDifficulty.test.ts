import { describe, it, expect } from 'vitest'
import {
  DIFFICULTIES, difficultyIds, difficultyOf, isDifficultyId,
  scaledMobDmg, scaledMobHp, unlockDifficulty,
} from '../shared/dungeonDifficulty'
import type { DifficultyId } from '../shared/dungeonDifficulty'

describe('副本难度', () => {
  const ids = difficultyIds()

  it('三档齐全：普通 / 困难 / 噩梦，普通是全 1 的中性基准', () => {
    expect(ids).toEqual(['normal', 'hard', 'nightmare'])
    expect(DIFFICULTIES.normal.mobHpMul).toBe(1)
    expect(DIFFICULTIES.normal.mobDmgMul).toBe(1)
    expect(DIFFICULTIES.normal.rewardMul).toBe(1)
  })

  it('越难怪越硬越疼、奖励越高', () => {
    for (let i = 1; i < ids.length; i++) {
      const prev = DIFFICULTIES[ids[i - 1]]
      const cur = DIFFICULTIES[ids[i]]
      expect(cur.mobHpMul).toBeGreaterThan(prev.mobHpMul)
      expect(cur.mobDmgMul).toBeGreaterThan(prev.mobDmgMul)
      expect(cur.rewardMul).toBeGreaterThan(prev.rewardMul)
    }
  })

  it('difficultyOf 只认自有属性，原型键 / 数组 / 数字查不出', () => {
    expect(difficultyOf('toString' as DifficultyId)).toBeNull()
    expect(difficultyOf('__proto__' as DifficultyId)).toBeNull()
    expect(difficultyOf(['normal'] as unknown as DifficultyId)).toBeNull()
    expect(difficultyOf(0 as unknown as DifficultyId)).toBeNull()
  })

  it('isDifficultyId 与 difficultyOf 同口径', () => {
    for (const id of ids) expect(isDifficultyId(id)).toBe(true)
    for (const bad of ['toString', 'nope', '', 1, null, ['hard']]) {
      expect(isDifficultyId(bad)).toBe(false)
    }
  })

  it('scaledMobHp/Dmg 按倍率放大并取整；坏输入回落到 0', () => {
    expect(scaledMobHp(100, 'normal')).toBe(100)
    expect(scaledMobHp(100, 'hard')).toBe(Math.round(100 * DIFFICULTIES.hard.mobHpMul))
    expect(scaledMobDmg(20, 'nightmare')).toBe(Math.round(20 * DIFFICULTIES.nightmare.mobDmgMul))
    expect(scaledMobHp(NaN, 'hard')).toBe(0)
    expect(scaledMobDmg(-5, 'hard')).toBe(0)
    expect(scaledMobHp(100, 'nope' as DifficultyId)).toBe(0)
  })

  it('unlockDifficulty：普通永远开，困难 / 噩梦随等级解锁', () => {
    expect(unlockDifficulty(1, 1)).toContain('normal')
    expect(unlockDifficulty(1, 1)).not.toContain('hard')
    expect(unlockDifficulty(4, 1)).toContain('hard')
    expect(unlockDifficulty(7, 1)).toContain('nightmare')
    // 坏输入只给普通，不放行高难
    expect(unlockDifficulty(NaN, NaN)).toEqual(['normal'])
  })
})
