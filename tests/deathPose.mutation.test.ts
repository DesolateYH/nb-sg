import { describe, expect, it } from 'vitest'
import { DEATH_MS, deathPose } from '../client/render/deathPose'

describe('deathPose 变异硬化：时长守门', () => {
  it('时长为 0 退化为默认时长，不产出 NaN 姿态', () => {
    expect(Number.isFinite(deathPose(0, 0).squashY)).toBe(true)
    expect(deathPose(0, 0)).toEqual(deathPose(0))
    expect(deathPose(190, 0)).toEqual(deathPose(190))
  })

  it('负时长退化为默认时长', () => {
    expect(deathPose(190, -100)).toEqual(deathPose(190))
  })

  it('无限时长退化为默认时长，不会停在未塌陷的姿态', () => {
    expect(deathPose(DEATH_MS, Infinity)).toEqual(deathPose(DEATH_MS))
    expect(deathPose(DEATH_MS, Infinity).alpha).toBe(0)
  })
})
