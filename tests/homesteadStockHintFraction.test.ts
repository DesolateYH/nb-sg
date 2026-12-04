import { describe, it, expect } from 'vitest'
import { stockHint } from '../shared/homestead/stockHint'

describe('stockHint 小数计数视为非法，按 0 处理', () => {
  it('59.5 不会因小数被当成接近满额，仍为 ok', () => {
    expect(stockHint(59.5).level).toBe('ok')
  })

  it('负的小数计数同样按 0 处理', () => {
    expect(stockHint(-3.5).level).toBe('ok')
  })
})
