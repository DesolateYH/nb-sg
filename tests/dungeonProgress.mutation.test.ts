import { describe, expect, it } from 'vitest'
import { advanceWave, defeatBoss, failRun, newRun, type DungeonRun } from '../shared/dungeonProgress'

describe('dungeonProgress 变异硬化', () => {
  it('新进度从第 1 层第 1 波开始，击杀与阵亡都从 0 计', () => {
    expect(newRun('zhulin_miyuan', 'normal')).toEqual({
      id: 'zhulin_miyuan',
      difficulty: 'normal',
      phase: 'running',
      layer: 1,
      wave: 1,
      kills: 0,
      deaths: 0,
    })
  })

  it('波次小数向下取整：1.5 波按第 1 波算，推进到第 2 波仍在 running', () => {
    const run = { ...(newRun('zhulin_miyuan', 'normal') as DungeonRun), wave: 1.5 }
    expect(advanceWave(run)).toMatchObject({ phase: 'running', layer: 1, wave: 2 })
  })

  it('空进度原样返回 null，不抛错（推进、打 boss、失败都是）', () => {
    expect(advanceWave(null as unknown as DungeonRun)).toBeNull()
    expect(defeatBoss(null as unknown as DungeonRun)).toBeNull()
    expect(failRun(null as unknown as DungeonRun)).toBeNull()
  })
})
