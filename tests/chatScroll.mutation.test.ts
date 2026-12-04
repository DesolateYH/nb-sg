import { describe, expect, it } from 'vitest'
import { chatScrollStep, chatScrollTarget } from '../client/ui/chatScroll'

describe('chatScrollTarget — 变异硬化（视口高为 0 的守卫）', () => {
  it('视口高为 0 是坏读数，滚动位置给 0，不把整段内容高度当成可滚距离', () => {
    expect(chatScrollTarget(10, 20, 0)).toBe(0)
  })
})

describe('chatScrollStep — 变异硬化（半衰期口径 90ms）', () => {
  it('经过一个半衰期（90ms）恰好走完剩余距离的一半', () => {
    expect(chatScrollStep(0, 100, 90)).toBeCloseTo(50, 10)
  })
})
