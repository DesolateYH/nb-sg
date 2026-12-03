import { describe, expect, it } from 'vitest'
import { lowHpHint } from '../client/ui/tipLowHp'
import { KEY } from '../client/input/Keys'
import { keyLabel } from '../client/ui/keyHints'

/**
 * 血量偏低时，这一行改印一句「接下来该干嘛」，优先于轮换的小贴士。
 * 阈值与低血量警示（lowHpWarning）同一条：血量不超过 30% 才提示。
 */
describe('lowHpHint', () => {
  it('血量高于 30% 时不提示（返回空串）', () => {
    expect(lowHpHint(100, 100, 3, false)).toBe('')
    expect(lowHpHint(31, 100, 3, false)).toBe('')
  })

  it('血量不超过 30% 且身上有金创药：指向键位', () => {
    expect(lowHpHint(30, 100, 1, false)).toBe(`血量偏低，按 ${keyLabel(KEY.useMedicine)} 用金创药`)
    expect(lowHpHint(5, 100, 2, false)).toContain('用金创药')
  })

  it('没有金创药：说脱战后会慢慢回血（脱战回血见 shared/regen.ts）', () => {
    expect(lowHpHint(10, 100, 0, false)).toBe('血量偏低，脱战后会慢慢回血')
  })

  it('触屏端没有键位，不写按键，只说用金创药', () => {
    expect(lowHpHint(10, 100, 2, true)).toBe('血量偏低，用金创药')
    expect(lowHpHint(10, 100, 0, true)).toBe('血量偏低，脱战后会慢慢回血')
  })

  it('坏读数不提示，不印 NaN', () => {
    expect(lowHpHint(NaN, 100, 1, false)).toBe('')
    expect(lowHpHint(10, 0, 1, false)).toBe('')
    expect(lowHpHint(10, Infinity, 1, false)).toBe('')
  })
})
