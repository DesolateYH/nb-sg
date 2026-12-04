import { describe, it, expect } from 'vitest'
import { bestHealPick } from '../shared/healPick'

// 变异硬化：钉住 valid() 的类型/有限性守卫与精确距离的并列规则。
describe('healPick 变异硬化', () => {
  it('id 不是字符串的候选即使血量最少也要被跳过', () => {
    const bad = { id: 42, hp: 1, score: 1, exact: 1 } as unknown as { id: string; hp: number; score: number; exact: number }
    expect(bestHealPick([
      bad,
      { id: 'ok', hp: 5, score: 5, exact: 5 },
    ])).toBe('ok')
  })

  it('exact 非有限的候选排在最前也要被跳过', () => {
    expect(bestHealPick([
      { id: 'inf', hp: 1, score: 1, exact: Infinity },
      { id: 'ok', hp: 5, score: 5, exact: 5 },
    ])).toBe('ok')
    expect(bestHealPick([
      { id: 'nan', hp: 1, score: 1, exact: NaN },
      { id: 'ok', hp: 5, score: 5, exact: 5 },
    ])).toBe('ok')
  })

  it('score 非有限的候选排在最前也要被跳过', () => {
    expect(bestHealPick([
      { id: 'nan', hp: 1, score: NaN, exact: 1 },
      { id: 'ok', hp: 5, score: 5, exact: 5 },
    ])).toBe('ok')
    expect(bestHealPick([
      { id: 'inf', hp: 1, score: -Infinity, exact: 1 },
      { id: 'ok', hp: 5, score: 5, exact: 5 },
    ])).toBe('ok')
  })

  it('血量、平方距离都并列时，精确距离更小者胜，与候选先后无关', () => {
    const near = { id: 'b', hp: 3, score: 4, exact: 2 }
    const far = { id: 'a', hp: 3, score: 4, exact: 5 }
    expect(bestHealPick([far, near])).toBe('b')
    expect(bestHealPick([near, far])).toBe('b')
  })

  it('精确距离也并列时，id 小者胜（先出现的 id 大不能抢走）', () => {
    const a = { id: 'a', hp: 3, score: 4, exact: 2 }
    const b = { id: 'b', hp: 3, score: 4, exact: 2 }
    expect(bestHealPick([a, b])).toBe('a')
    expect(bestHealPick([b, a])).toBe('a')
  })
})
