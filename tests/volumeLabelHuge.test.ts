import { describe, it, expect } from 'vitest'
import { volumeLabel } from '../client/ui/volumeLabel'

describe('volumeLabel 有限超大音量钳到 100%，不输出 Infinity%', () => {
  it('1e308 显示 100%，而不是 Infinity%', () => {
    expect(volumeLabel(1e308)).toBe('100%')
  })

  it('略超 1 的有限值同样钳到 100%', () => {
    expect(volumeLabel(1.5)).toBe('100%')
  })

  it('0 仍显示「静音」（原功能保留）', () => {
    expect(volumeLabel(0)).toBe('静音')
  })
})
