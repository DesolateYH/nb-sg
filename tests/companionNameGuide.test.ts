import { describe, it, expect } from 'vitest'
import { nameGuide } from '../shared/companion/nameGuide'
import { sanitizeChat } from '../shared/protocol'
import { NICKNAME_MAX } from '../shared/constants'

describe('nameGuide', () => {
  it('sanitizes and truncates', () => {
    expect(nameGuide('  张三  ')).toBe(sanitizeChat('张三'))
    expect(nameGuide('x'.repeat(500)).length).toBeLessThanOrEqual(NICKNAME_MAX)
  })
  it('bad input gives empty', () => { expect(nameGuide(null)).toBe('') })
})
