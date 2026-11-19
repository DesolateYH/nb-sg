import { describe, expect, it } from 'vitest'
import { iconRow } from '../client/render/statusIcons'
import type { StatusNet } from '../shared/protocol'

/**
 * 头顶状态图标。iconRow 直接 list.filter：坏快照里 statuses 不是数组时
 * 会抛，把整帧渲染打断。和 statusInfo / statusAura 一样退化成空图标。
 */

const st = (id: string): StatusNet => (
  { id: id as StatusNet['id'], remain: 3, mag: 2, stacks: 1, acc: 0 } as StatusNet
)

describe('iconRow 坏输入守门', () => {
  it('已知状态照常出图标', () => {
    expect(iconRow([st('zhongdu')])).toHaveLength(1)
  })

  it('非数组 / null / 坏元素不抛，退化成空或跳过', () => {
    expect(iconRow(null as never)).toEqual([])
    expect(iconRow('x' as never)).toEqual([])
    expect(iconRow([null as never, st('unknown')])).toEqual([])
  })
})
