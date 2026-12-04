import { describe, expect, it } from 'vitest'
import { explorationLine } from '../client/ui/explorationLine'

describe('explorationLine — 变异硬化（覆盖带数的分子在前）', () => {
  it('一座驿站也没踏勘时，覆盖读数是 0/总带数，分子不会跑到分母的位置', () => {
    expect(explorationLine([])).toMatch(/覆盖 0\/\d+ 带/)
  })
})
