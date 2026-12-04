import { describe, expect, it } from 'vitest'
import { lowHpHint } from '../client/ui/tipLowHp'

/** 变异硬化：最大血量为 0 时（0/0 得 NaN）不能绕过守门去提示。 */
describe('lowHpHint 变异硬化', () => {
  it('最大血量为 0 时不提示，即便当前血量也是 0', () => {
    expect(lowHpHint(0, 0, 3, false)).toBe('')
    expect(lowHpHint(0, 0, 0, true)).toBe('')
  })
})
