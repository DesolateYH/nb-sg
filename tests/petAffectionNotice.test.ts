import { describe, it, expect } from 'vitest'
import { petAffectionNotice } from '../shared/petAffectionNotice'
import { affectionDecay, clampAffection } from '../shared/petAffection'

describe('petAffectionNotice 闲置掉亲密度的提示', () => {
  it('闲置天数在宽限期内时没有损失，文案为空', () => {
    const n = petAffectionNotice(300, 1)
    expect(n.lost).toBe(0)
    expect(n.value).toBe(300)
    expect(n.text).toBe('')
  })

  it('超出宽限的闲置会扣减，文案写出天数与扣减量', () => {
    const n = petAffectionNotice(300, 3)
    expect(n.lost).toBe(300 - affectionDecay(300, 3))
    expect(n.lost).toBeGreaterThan(0)
    expect(n.text).toContain('3 天')
    expect(n.text).toContain(String(n.lost))
  })

  it('value 与 affectionDecay 的结果一致，扣减量为两者之差', () => {
    for (const idle of [0, 1, 2, 5, 40]) {
      const n = petAffectionNotice(450, idle)
      expect(n.value).toBe(affectionDecay(450, idle))
      expect(n.lost).toBe(clampAffection(450) - n.value)
    }
  })

  it('亲密度为 0 时无从扣起，即使闲置很久也没有文案', () => {
    const n = petAffectionNotice(0, 30)
    expect(n.lost).toBe(0)
    expect(n.text).toBe('')
  })

  it('非有限或非数字的闲置天数按没有闲置处理', () => {
    expect(petAffectionNotice(300, Number.NaN).lost).toBe(0)
    expect(petAffectionNotice(300, '9').lost).toBe(0)
  })

  it('扣减后不会低于 0', () => {
    const n = petAffectionNotice(10, 999)
    expect(n.value).toBe(0)
    expect(n.lost).toBe(10)
  })
})
