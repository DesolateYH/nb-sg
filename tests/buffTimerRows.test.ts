import { describe, expect, it } from 'vitest'
import { buffTimerRows } from '../client/ui/buffTimers'
import type { StatusNet } from '../shared/protocol'

const st = (id: StatusNet['id'], remain: number): StatusNet =>
  ({ id, remain, mag: 0, stacks: 1 } as StatusNet)

describe('buffTimerRows — 屏幕上的状态计时行', () => {
  it('只列已知状态，按剩余时间升序（快到的在前）', () => {
    const rows = buffTimerRows([st('zhongdu', 8), st('hunmi', 2), st('zaisheng', 5)])
    expect(rows.map((r) => r.id)).toEqual(['hunmi', 'zaisheng', 'zhongdu'])
  })

  it('从目录取名，剩余秒数格式化，坏读数用 —；有害状态 off=false，有利 off=true', () => {
    const rows = buffTimerRows([st('zhongdu', 3.36), st('zaisheng', NaN)])
    expect(rows[0].name).toBe('中毒')
    expect(rows[0].remain).toBe('3.4s')
    expect(rows[0].off).toBe(false)
    expect(rows[1].name).toBe('再生')
    expect(rows[1].remain).toBe('—')
    expect(rows[1].off).toBe(true)
  })

  it('未知状态 id 跳过，空 / 坏输入返回空', () => {
    expect(buffTimerRows([st('hunmi', 3)])).toHaveLength(1)
    expect(buffTimerRows([])).toEqual([])
    expect(buffTimerRows(null)).toEqual([])
  })

  it('最多 max 行', () => {
    expect(buffTimerRows([st('zhongdu', 8), st('hunmi', 2), st('zaisheng', 5)], 2)).toHaveLength(2)
  })
})
