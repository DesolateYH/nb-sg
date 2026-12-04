import { describe, expect, it } from 'vitest'
import { petTrainGain } from '../shared/petTraining'

describe('petTraining 变异硬化：宠物等级的非数字与小数取值', () => {
  it('宠物等级为无穷时按 1 级计，不套用满级去过等级门槛', () => {
    expect(petTrainGain('lingqiu', Number.POSITIVE_INFINITY, 0).reason).toBe('level')
  })

  it('宠物小数等级向下取整：4.5 级不够 5 级门槛', () => {
    expect(petTrainGain('lingqiu', 4.5, 0).reason).toBe('level')
    expect(petTrainGain('lingqiu', 5, 0).reason).toBe('ok')
  })
})
