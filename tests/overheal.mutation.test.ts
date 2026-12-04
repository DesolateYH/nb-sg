import { describe, expect, it } from 'vitest'
import { overhealResult } from '../shared/overheal'

describe('overheal 变异硬化：血量下界、最大血量守卫与整数化方向', () => {
  it('血量恰为 0 的合法治疗照常补血，不被当作脏输入', () => {
    expect(overhealResult(10, 0, 100)).toEqual({ healed: 10, shield: 0 })
  })

  it('最大血量为 0 时不转盾（否则溢出的治疗会凭空变成护盾）', () => {
    expect(overhealResult(10, 0, 0)).toEqual({ healed: 0, shield: 0 })
  })

  it('血量为无穷时整次治疗按脏输入处理，不转盾', () => {
    expect(overhealResult(10, Number.POSITIVE_INFINITY, 100)).toEqual({ healed: 0, shield: 0 })
  })

  it('补血量向下取整（10.5 只补 10 点）', () => {
    expect(overhealResult(10.5, 0, 100).healed).toBe(10)
  })
})
