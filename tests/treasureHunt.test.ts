import { describe, it, expect } from 'vitest'
import { huntStepState, huntProgress, HUNT_STEPS } from '../shared/world/treasureHunt'

describe('treasureHunt — 多步寻宝链', () => {
  it('三步寻宝链，每步有线索与目标', () => {
    expect(HUNT_STEPS.length).toBe(3)
    for (const s of HUNT_STEPS) {
      expect(s.id.length).toBeGreaterThan(0)
      expect(s.clue.length).toBeGreaterThan(0)
      expect(s.targetLandmarkId.length).toBeGreaterThan(0)
    }
  })

  it('第一步默认解锁，后续步骤需前一步完成', () => {
    expect(huntStepState(0, []).unlocked).toBe(true)
    expect(huntStepState(1, []).unlocked).toBe(false)
    const prev = HUNT_STEPS[0].targetLandmarkId
    expect(huntStepState(1, [prev]).unlocked).toBe(true)
    expect(huntStepState(2, [prev]).unlocked).toBe(false)
  })

  it('目标到达后该步标为完成', () => {
    const id = HUNT_STEPS[0].targetLandmarkId
    expect(huntStepState(0, [id]).done).toBe(true)
    expect(huntStepState(0, []).done).toBe(false)
  })

  it('进度给出已完成步数，全部完成有专属文案', () => {
    const all = HUNT_STEPS.map((s) => s.targetLandmarkId)
    expect(huntProgress([]).done).toBe(0)
    expect(huntProgress(all).done).toBe(3)
    expect(huntProgress(all).text).toContain('3')
  })

  it('坏输入：越界步号 / 非数组目标安全处理', () => {
    expect(huntStepState(-1, []).unlocked).toBe(false)
    expect(huntStepState(99, []).unlocked).toBe(false)
    expect(huntStepState(0, null as never).done).toBe(false)
    expect(huntProgress(null as never).done).toBe(0)
  })
})
