import { describe, expect, it } from 'vitest'
import { explorationCompass } from '../shared/explorationCompass'

describe('explorationCompass 变异硬化', () => {
  it('能算出方位时写出具体方向，不把它替换成「未知方向」', () => {
    const s = explorationCompass(0, 0, [])
    expect(s).toMatch(/^下一驿：/)
    expect(s).not.toContain('未知方向')
  })
})
