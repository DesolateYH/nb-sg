import { describe, it, expect } from 'vitest'
import { KEY } from '../client/input/Keys'
import { UI_ALLOWED_KEYS, isUiAllowed } from '../client/input/uiAllowedKeys'
import {
  uiAllowedRows, uiAllowedSummary, gateStateText,
  pendingKeyFate, pendingFateText, pendingKeyRows,
  discardedCount, uiGateExplanation,
} from '../client/ui/uiKeyGateReadout'

describe('uiAllowedRows 放行键可读清单', () => {
  it('与 UI_ALLOWED 一一对应：键码/键帽/动作名，顺序一致且冻结', () => {
    const rows = uiAllowedRows()
    expect(rows.map((r) => r.code)).toEqual([...UI_ALLOWED_KEYS])
    expect(rows.map((r) => r.label)).toEqual(['Enter', 'Esc', 'Tab', 'F2', 'E', 'M'])
    expect(rows.map((r) => r.action)).toEqual([
      '打开聊天', '取消 / 关闭', '打开菜单', '打开背包', '与 NPC 交易', '打开世界地图',
    ])
    expect(Object.isFrozen(rows)).toBe(true)
    expect(rows.every(Object.isFrozen)).toBe(true)
  })

  it('返回的清单改不动源集合（放行集合仍是原来的六个）', () => {
    const rows = uiAllowedRows() as unknown as { code: string }[]
    // 行是冻结的，严格模式下改它直接抛；源集合更不会被改脏
    expect(() => { rows[0].code = 'Digit1' }).toThrow()
    expect(isUiAllowed('Digit1')).toBe(false)
    expect(isUiAllowed(KEY.chat)).toBe(true)
    expect(uiAllowedRows()[0].code).toBe(KEY.chat)
  })
})

describe('uiAllowedSummary 放行键摘要', () => {
  it('用键帽拼成一行', () => {
    expect(uiAllowedSummary()).toBe('Enter / Esc / Tab / F2 / E / M')
  })
})

describe('gateStateText 界面状态说明', () => {
  it('打开/关闭各有一句且不同', () => {
    const open = gateStateText(true)
    const closed = gateStateText(false)
    expect(open).toContain('打开')
    expect(closed).toContain('关闭')
    expect(open).not.toBe(closed)
  })

  it('非布尔输入不产误导文案', () => {
    for (const bad of [null, undefined, 1, 0, 'true', 'open', {}, []]) {
      expect(gateStateText(bad)).toBe('')
    }
  })
})

describe('pendingKeyFate 待处理边沿的处置', () => {
  it('界面打开：六个放行键保留，游戏键丢弃', () => {
    for (const code of [KEY.chat, KEY.cancel, KEY.menu, KEY.bag, KEY.shop, KEY.map]) {
      expect(pendingKeyFate(code, true)).toBe('kept')
    }
    for (const code of [KEY.slots[0], KEY.slots[6], KEY.useMedicine, KEY.stop, KEY.pickup, 'Space']) {
      expect(pendingKeyFate(code, true)).toBe('discarded')
    }
  })

  it('界面关闭：所有边沿一律清空（含放行键、游戏键与坏键）', () => {
    for (const code of [KEY.chat, KEY.slots[0], 'toString', null, 42]) {
      expect(pendingKeyFate(code, false)).toBe('cleared')
    }
  })

  it('坏键码在打开时按丢弃处理，绝不放行', () => {
    for (const bad of [null, undefined, 42, NaN, 'enter', 'ENTER', 'toString', '__proto__', '']) {
      expect(pendingKeyFate(bad, true)).toBe('discarded')
    }
  })

  it('非布尔状态退化成关闭（保守，不谎报挡键）', () => {
    expect(pendingKeyFate(KEY.chat, 'yes')).toBe('cleared')
    expect(pendingKeyFate(KEY.slots[0], null)).toBe('cleared')
  })
})

describe('pendingFateText 处置文本', () => {
  it('三种处置各有非空可读文本', () => {
    for (const fate of ['kept', 'discarded', 'cleared'] as const) {
      expect(pendingFateText(fate).length).toBeGreaterThan(0)
    }
    expect(pendingFateText('kept')).not.toBe(pendingFateText('discarded'))
    expect(pendingFateText('discarded')).not.toBe(pendingFateText('cleared'))
  })

  it('坏输入返回空串', () => {
    for (const bad of [null, undefined, 'kept ', 'KEPT', 42, {}, 'toString']) {
      expect(pendingFateText(bad)).toBe('')
    }
  })
})

describe('pendingKeyRows 可读判决行', () => {
  it('键码拼成「键帽：处置」行；坏键码与重复键跳过', () => {
    const rows = pendingKeyRows(
      [KEY.chat, KEY.slots[0], KEY.useMedicine, KEY.chat, null, 42, 'toString'], true,
    )
    expect(rows.map((r) => r.code)).toEqual([KEY.chat, KEY.slots[0], KEY.useMedicine, 'toString'])
    expect(rows.map((r) => r.label)).toEqual(['Enter', '1', 'D', 'toString'])
    expect(rows.map((r) => r.fate)).toEqual(['kept', 'discarded', 'discarded', 'discarded'])
    expect(rows.every((r) => r.text.includes('：'))).toBe(true)
    expect(Object.isFrozen(rows)).toBe(true)
    expect(rows.every(Object.isFrozen)).toBe(true)
  })

  it('关闭时所有行都是清空', () => {
    const rows = pendingKeyRows([KEY.chat, KEY.slots[0]], false)
    expect(rows.map((r) => r.fate)).toEqual(['cleared', 'cleared'])
  })

  it('非数组输入返回空行', () => {
    for (const bad of [null, undefined, 42, {}]) {
      expect(pendingKeyRows(bad as never, true)).toEqual([])
    }
  })
})

describe('discardedCount 丢弃计数', () => {
  it('打开时只数会被丢弃的游戏键，放行键不计', () => {
    expect(discardedCount(
      [KEY.chat, KEY.slots[0], KEY.useMedicine, KEY.menu, KEY.slots[1]], true,
    )).toBe(3)
  })

  it('关闭时没有丢弃（全是清空）', () => {
    expect(discardedCount([KEY.chat, KEY.slots[0]], false)).toBe(0)
  })
})

describe('uiGateExplanation 一句总说明', () => {
  it('打开点出放行键摘要与保留/丢弃，关闭点出清空', () => {
    const open = uiGateExplanation(true)
    expect(open).toContain('Enter')
    expect(open).toContain('保留')
    expect(open).toContain('丢弃')
    const closed = uiGateExplanation(false)
    expect(closed).toContain('清空')
    expect(open).not.toBe(closed)
  })

  it('非布尔输入返回空串', () => {
    expect(uiGateExplanation(null)).toBe('')
  })
})
