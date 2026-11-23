import { describe, it, expect, vi, afterEach } from 'vitest'
import { legendItems, NODE_COLOR } from '../client/ui/worldMap'
import { ITEMS } from '../shared/items'
import type { ItemId } from '../shared/types'

afterEach(() => vi.restoreAllMocks())

describe('legendItems 静态预计算', () => {
  it('不再每帧 Object.keys 静态表', () => {
    const spy = vi.spyOn(Object, 'keys')
    const items = legendItems()
    expect(spy).not.toHaveBeenCalled()
    const ids = Object.keys(NODE_COLOR) as ItemId[]
    expect(items).toEqual(ids.map((id) => ({ color: NODE_COLOR[id]!, text: ITEMS[id].name })))
  })

  it('返回副本：调用方改一项不污染下一次', () => {
    const first = legendItems()
    first[0]!.text = '改坏'
    expect(legendItems()[0]!.text).not.toBe('改坏')
  })
})
