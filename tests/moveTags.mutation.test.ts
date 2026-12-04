import { describe, expect, it } from 'vitest'
import { moveTagsOf } from '../shared/moveTags'
import type { MoveDef } from '../shared/classes'

const move = (spec: Record<string, unknown> | null): MoveDef =>
  ({ name: 'x', level: 1, cd: 1, castTime: 0, spec, official: { level: 1, range: null } }) as unknown as MoveDef

describe('moveTags 变异硬化：非法 spec、非法 applies 项与增益形态判定', () => {
  it('null spec 返回空标签，不抛 TypeError', () => {
    expect(moveTagsOf(move(null))).toEqual([])
  })

  it('applies 里的 null 与未知状态 id 被跳过，不影响其它标签', () => {
    expect(moveTagsOf(move({ kind: 'targeted', applies: [null, { id: '__no_such_status__' }] }))).toEqual(['单体'])
  })

  it('增益形态（ally_buff）即使没有任何 applies 也标「增益」', () => {
    expect(moveTagsOf(move({ kind: 'ally_buff', applies: [] }))).toContain('增益')
  })
})
