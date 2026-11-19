import { describe, it, expect } from 'vitest'
import { iconRow } from '../client/render/statusIcons'
import type { StatusNet } from '../shared/protocol'

const good = { id: 'zhuihun', remain: 3, stacks: 1, acc: 0 } as unknown as StatusNet

describe('iconRow 的空元素', () => {
  it('null 元素不抛错，当作不存在', () => {
    expect(() => iconRow([null as never])).not.toThrow()
    expect(iconRow([null as never])).toEqual([])
  })

  it('混在合法状态里时只丢坏项，合法图标照常出', () => {
    const row = iconRow([null as never, good, 42 as never])
    expect(row).toHaveLength(1)
    expect(row[0].glyph).toBeTruthy()
  })

  it('全合法时顺序与数量不变', () => {
    expect(iconRow([good])).toHaveLength(1)
  })
})
