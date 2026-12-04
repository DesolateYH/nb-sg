import { describe, expect, it } from 'vitest'
import { guidePriority } from '../client/ui/guidePriority'

describe('guidePriority — 变异硬化（坏 step 跳过）', () => {
  it('排在最前的坏 step（NaN）被跳过，不能占住位置挡住后面合法的引导', () => {
    expect(guidePriority([
      { id: 'bad', step: Number.NaN, done: false },
      { id: 'walk', step: 2, done: false },
    ])).toBe('walk')
  })
})
