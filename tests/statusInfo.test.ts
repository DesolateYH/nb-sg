import { describe, expect, it } from 'vitest'
import { statusRows } from '../client/ui/statusInfo'
import { STATUSES } from '../shared/status'
import type { StatusNet } from '../shared/protocol'

/**
 * 人物页「当前状态」列表。原来在 Menu 里裸读 STATUSES[s.id]：滚动发布时
 * 服务端挂了本地还没有的状态 id，读 STATUSES[id].effect 会抛，把整页打白。
 * 抽成纯函数后按已知 id 过滤，坏读数也不印 NaN。
 */

const st = (id: string, remain: number, mag: number): StatusNet => (
  { id: id as StatusNet['id'], remain, mag, stacks: 1, acc: 0 } as StatusNet
)

describe('statusRows', () => {
  it('已知状态给出名字、剩余秒数与效果说明', () => {
    const rows = statusRows([st('zhongdu', 3.25, 5)])
    expect(rows).toHaveLength(1)
    expect(rows[0]!.name).toBe(STATUSES.zhongdu.name)
    expect(rows[0]!.remain).toBe('3.3s')
    expect(rows[0]!.desc).toContain('每')
    expect(rows[0]!.off).toBe(!STATUSES.zhongdu.harmful)
  })

  it('未知 id 被过滤掉，不抛错也不会把整页打白', () => {
    expect(statusRows([st('not-a-status', 2, 1)])).toEqual([])
    // 混在一堆已知状态里也只丢那一条
    expect(statusRows([st('zhongdu', 2, 3), st('new-status', 2, 3)])).toHaveLength(1)
  })

  it('非有限剩余时间不印 NaN/Infinity', () => {
    expect(statusRows([st('zhongdu', NaN, 3)])[0]!.remain).not.toContain('NaN')
    expect(statusRows([st('zhongdu', Infinity, 3)])[0]!.remain).not.toContain('Infinity')
  })

  it('坏输入（null / 非数组 / 空项）退化成空列表', () => {
    expect(statusRows(null)).toEqual([])
    expect(statusRows('x' as never)).toEqual([])
    expect(statusRows([null as never])).toEqual([])
  })
})
