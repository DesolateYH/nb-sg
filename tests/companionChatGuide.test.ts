import { describe, it, expect } from 'vitest'
import { chatGuide } from '../shared/companion/chatGuide'
import { CHAT_MAX_LEN } from '../shared/constants'

describe('chatGuide', () => {
  it('limit and length', () => {
    expect(chatGuide('hi').limit).toBe(CHAT_MAX_LEN)
    expect(chatGuide('hi').ok).toBe(true)
    expect(chatGuide('x'.repeat(500)).ok).toBe(false)
  })
  it('bad input gives zero', () => { expect(chatGuide(null).len).toBe(0) })
})
