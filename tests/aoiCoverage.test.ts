import { describe, it, expect } from 'vitest'
import { AOI_RADIUS } from '../shared/constants'
import { VIEW_H, VIEW_W } from '../shared/constants'
import { Y_SCALE } from '../client/render/project'

describe('AOI 覆盖视口', () => {
  it('AOI 半径覆盖至少半个视口对角，避免视野角落实体被裁掉', () => {
    const halfDiag = Math.hypot(VIEW_W / 2, (VIEW_H / Y_SCALE) / 2)
    expect(AOI_RADIUS).toBeGreaterThanOrEqual(halfDiag)
  })
})
