import { describe, expect, it } from 'vitest'
import { bufferExpired } from '../client/ui/inputBuffer'

// 变异硬化：钉住 bufferExpired 的边界与非有限分支（抓住的变异见提交说明）。
describe('inputBuffer 变异硬化', () => {
  it('最大年龄为 0 时，年龄恰为 0 仍不过期（边界含等于）', () => {
    expect(bufferExpired(0, 0)).toBe(false)
  })

  it('最大年龄为非有限值时一律视为过期', () => {
    expect(bufferExpired(10, NaN)).toBe(true)
    expect(bufferExpired(10, Infinity)).toBe(true)
  })

  it('小于 1 的正最大年龄按真实比较，不被当成 0 或 1 的兜底', () => {
    expect(bufferExpired(0.2, 0.5)).toBe(false)
    expect(bufferExpired(0.6, 0.5)).toBe(true)
  })

  it('负年龄夹到 0 再比较，而不是夹到 1', () => {
    expect(bufferExpired(-1, 0.5)).toBe(false)
  })
})
