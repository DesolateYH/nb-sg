import { describe, it, expect, vi, afterEach } from 'vitest'
import { petCompanionIdle, type PetCompanion } from '../shared/pet'

/**
 * 性能：petCompanionIdle 每随行实体每帧都开方，只为与 PET_FOLLOW_EPS=24 比。
 * 任一轴已经超过 24 时欧氏距离必然超过，直接判「未贴身」，省下开方。
 */
afterEach(() => vi.restoreAllMocks())

function c(x: number, y: number): PetCompanion {
  return { id: 'c', ownerId: 'o', petId: 'kun', x, y, stage: 1, hp: 10 }
}

describe('petCompanionIdle 轴早退', () => {
  it('离主人很远时不开方，直接判未贴身', () => {
    const spy = vi.spyOn(Math, 'hypot')
    expect(petCompanionIdle(c(0, 0), { x: 100, y: 100 })).toBe(false)
    expect(spy).not.toHaveBeenCalled()
  })

  it('贴身时仍开方并判 true', () => {
    const spy = vi.spyOn(Math, 'hypot')
    expect(petCompanionIdle(c(100, 100), { x: 100, y: 100 })).toBe(true)
    expect(spy).toHaveBeenCalledTimes(1)
  })

  it('两轴都在阈值内但斜距超出时仍判 false（早退不能放宽）', () => {
    expect(petCompanionIdle(c(0, 0), { x: 20, y: 20 })).toBe(false)
  })
})
