import { describe, it, expect } from 'vitest'
import { volumeLabel } from '../client/ui/volumeLabel'

describe('volumeLabel 负无穷不是静音，仍是占位「—」', () => {
  it('-Infinity 显示占位，而不是被当成 0 显示「静音」', () => {
    expect(volumeLabel(Number.NEGATIVE_INFINITY)).toBe('—')
  })

  it('负的有限值仍按 0 以下处理为「静音」（既有边界不变）', () => {
    expect(volumeLabel(-0.5)).toBe('静音')
  })
})
