import { describe, expect, it } from 'vitest'
import { emptyListCopy } from '../client/ui/emptyCopy'

/** 背包一格都没有时的空状态：说清东西从哪里来、满了会怎样。 */
describe('emptyListCopy（背包为空）', () => {
  it('背包为空时说明东西从哪里来', () => {
    const t = emptyListCopy('bagNone')
    expect(t).toContain('背包是空的')
    expect(t).toContain('打怪')
    expect(t).toContain('采集')
  })

  it('说明格子满了收不进新的，而不写死具体格数', () => {
    const t = emptyListCopy('bagNone')
    expect(t).toContain('格子满了')
    expect(t).not.toMatch(/\d/)
  })
})
