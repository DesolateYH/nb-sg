import { describe, expect, it } from 'vitest'
import { emptyListCopy } from '../client/ui/emptyCopy'

/** 菜单列表为空时的文案：一句原因 + 一句下一步。查表一律 hasOwnProperty 守门。 */
describe('emptyListCopy', () => {
  it('已登记的空列表返回非空的原因加下一步', () => {
    expect(emptyListCopy('sellNone')).toContain('他要的东西')
    expect(emptyListCopy('sellNone')).toContain('再来')
    expect(emptyListCopy('partyNone')).toContain('邀请')
  })

  it('未登记的 kind 返回空串，不产出 undefined', () => {
    expect(emptyListCopy('noSuchList')).toBe('')
    expect(emptyListCopy('')).toBe('')
  })

  it('原型链上的键不被当成文案（toString / constructor / __proto__）', () => {
    for (const k of ['toString', 'constructor', '__proto__', 'hasOwnProperty']) {
      expect(emptyListCopy(k)).toBe('')
    }
  })
})
