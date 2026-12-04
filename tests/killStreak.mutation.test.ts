import { describe, expect, it } from 'vitest'
import { killStreakText } from '../client/ui/killStreak'

// 变异硬化：连杀计数非整数时按向下取整查表，不能被改成向上取整。
describe('killStreak 变异硬化', () => {
  it('非整数连杀数向下取整后查表（2.5 仍是双杀，不跳到三连杀）', () => {
    expect(killStreakText(2.5)).toBe('双杀')
    expect(killStreakText(4.9)).toBe('四连杀')
  })
})
