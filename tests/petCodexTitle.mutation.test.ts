import { describe, expect, it } from 'vitest'
import { petCodexTitle } from '../shared/petCodexTitle'

describe('petCodexTitle 变异硬化：图鉴点亮数的取整与非有限守卫', () => {
  it('非有限点亮数（Infinity）按 0 处理，不被当作满图鉴', () => {
    expect(petCodexTitle(Number.POSITIVE_INFINITY)).toEqual(petCodexTitle(0))
  })

  it('小数点亮数向下取整（3.5 仍是 3 只，未达 4 只的门槛）', () => {
    expect(petCodexTitle(3.5)).toEqual(petCodexTitle(3))
    expect(petCodexTitle(3.5).name).not.toBe(petCodexTitle(4).name)
  })
})
