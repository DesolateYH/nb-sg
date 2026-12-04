import { describe, expect, it } from 'vitest'
import { emptyListCopy } from '../client/ui/emptyCopy'

/** 人物页「当前状态」为空时的说明：原来只写一个「无」，玩家不知道这块将来会显示什么。 */
describe('emptyListCopy（当前没有状态）', () => {
  it('说明挨打、中毒、得了增益都会列在这里', () => {
    const t = emptyListCopy('statusNone')
    expect(t).toContain('没有状态')
    expect(t).toContain('中毒')
    expect(t).toContain('增益')
  })

  it('不写成空串，也不带数字', () => {
    expect(emptyListCopy('statusNone')).not.toBe('')
    expect(emptyListCopy('statusNone')).not.toMatch(/\d/)
  })
})
