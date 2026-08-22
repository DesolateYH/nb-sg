import { describe, it, expect } from 'vitest'
import { ICON_FULL_S, ICON_MAX, iconRow } from '../client/render/statusIcons'
import { STATUSES } from '../shared/status'
import type { StatusNet } from '../shared/protocol'

describe('iconRow', () => {
  it('字形与颜色取自状态目录，不在这儿写第二份', () => {
    const row = iconRow([{ id: 'zhongdu', remain: ICON_FULL_S, mag: 3, stacks: 1 }])
    expect(row).toEqual([{
      glyph: STATUSES.zhongdu.glyph,
      color: STATUSES.zhongdu.color,
      ratio: 1,
    }])
  })

  it('空列表给空数组', () => {
    expect(iconRow([])).toEqual([])
  })

  it('超过上限就截断 —— 头顶糊成一片反而什么都看不出来', () => {
    const many: StatusNet[] = (['zhongdu', 'zhuihun', 'hunmi', 'jiansu', 'zaisheng'] as const)
      .map((id) => ({ id, remain: 3, mag: 1, stacks: 1 }))
    expect(iconRow(many).length).toBe(ICON_MAX)
    expect(iconRow(many, 2).length).toBe(2)
  })

  it('有害的排前面 —— 被挤掉时先保留威胁信息', () => {
    const row = iconRow([
      { id: 'zaisheng', remain: 3, mag: 18, stacks: 1 },
      { id: 'zhongdu', remain: 3, mag: 3, stacks: 1 },
    ])
    expect(row[0].glyph).toBe(STATUSES.zhongdu.glyph)
    expect(row[1].glyph).toBe(STATUSES.zaisheng.glyph)
  })

  it('顺序只由 id 与是否有害决定 —— 否则每帧都在抖', () => {
    const a: StatusNet[] = [
      { id: 'zhuihun', remain: 1, mag: 5, stacks: 1 },
      { id: 'zhongdu', remain: 9, mag: 3, stacks: 1 },
    ]
    expect(iconRow(a).map((i) => i.glyph)).toEqual(iconRow([...a].reverse()).map((i) => i.glyph))
  })

  it('ratio 钳在 0~1，按固定参考时长归一化', () => {
    expect(iconRow([{ id: 'hunmi', remain: ICON_FULL_S / 4, mag: 0, stacks: 1 }])[0].ratio)
      .toBeCloseTo(0.25, 6)
    expect(iconRow([{ id: 'hunmi', remain: 999, mag: 0, stacks: 1 }])[0].ratio).toBe(1)
    expect(iconRow([{ id: 'hunmi', remain: 0, mag: 0, stacks: 1 }])[0].ratio).toBe(0)
  })

  it('不修改传进来的数组 —— 它来自快照，别人还要用', () => {
    const list: StatusNet[] = [
      { id: 'zaisheng', remain: 3, mag: 18, stacks: 1 },
      { id: 'zhongdu', remain: 3, mag: 3, stacks: 1 },
    ]
    const snapshot = list.map((s) => s.id)
    iconRow(list)
    expect(list.map((s) => s.id)).toEqual(snapshot)
  })
})
