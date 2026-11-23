import { describe, expect, it } from 'vitest'
import { killStreakText } from '../client/ui/killStreak'

describe('killStreakText — 连杀播报文案', () => {
  it('连杀 2~4 给出标准词', () => {
    expect(killStreakText(2)).toBe('双杀')
    expect(killStreakText(3)).toBe('三连杀')
    expect(killStreakText(4)).toBe('四连杀')
  })

  it('低于 2 / 超过 4 不显示连杀词', () => {
    expect(killStreakText(0)).toBe('')
    expect(killStreakText(1)).toBe('')
    expect(killStreakText(5)).toBe('')
  })

  it('坏读数返回空串', () => {
    expect(killStreakText(NaN)).toBe('')
    expect(killStreakText(-1)).toBe('')
  })
})
