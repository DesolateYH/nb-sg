import { describe, expect, it } from 'vitest'
import { petFieldCard } from '../shared/petFieldCard'

describe('petFieldCard 变异硬化：null 宠物不抛错', () => {
  it('null 宠物返回 null，而不是读取 null 的字段', () => {
    expect(petFieldCard(null)).toBeNull()
  })
})
