import { describe, expect, it } from 'vitest'
import { outranks } from '../shared/guildRoles'

describe('guildRoles 变异硬化', () => {
  it('堂主（权力 1）压过帮众（权力 0）：最低档也作为被压过的一方被计入', () => {
    expect(outranks('chief', 'member')).toBe(true)
    expect(outranks('member', 'chief')).toBe(false)
  })
})
