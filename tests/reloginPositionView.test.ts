import { describe, it, expect } from 'vitest'
import {
  reloginSourceText, reloginPositionText, reloginHintText,
  reloginDistanceText, reloginPositionRows,
} from '../shared/domain/player/reloginPositionView'
import type { SafePosition } from '../shared/domain/player/reloginPosition'

const good: SafePosition = { x: 100.6, y: 200.4, source: 'candidate' }
const spawn = { x: 4800, y: 4800 }

describe('reloginPositionView 重登落点文案', () => {
  it('来源文案两态可读，未知来源与原型键不泄漏', () => {
    expect(reloginSourceText('candidate')).toContain('原位')
    expect(reloginSourceText('spawn')).toContain('出生点')
    for (const bad of ['nope', 'toString', '', null, undefined]) {
      expect(reloginSourceText(bad as any)).toBe('')
    }
  })

  it('落点文案四舍五入坐标，坏读数不产出 NaN / Infinity', () => {
    const text = reloginPositionText(good)
    expect(text).toContain('101')
    expect(text).toContain('200')
    expect(text).toContain('原位')
    expect(text).not.toContain('NaN')
    expect(reloginPositionText(good)).toBe(text)
    for (const bad of [null, undefined, {}, { x: NaN, y: 1, source: 'candidate' }]) {
      expect(reloginPositionText(bad as any)).toBe('')
    }
    expect(reloginPositionText({ x: 1e308, y: 1e308, source: 'candidate' })).not.toContain('NaN')
  })

  it('提示与距离文案确定且拒绝坏输入与溢出', () => {
    expect(reloginHintText(good)).toContain('101')
    expect(reloginHintText(good)).toBe(reloginHintText(good))
    expect(reloginHintText(null as any)).toBe('')
    expect(reloginDistanceText(good, spawn)).toContain('6576')
    expect(reloginDistanceText(good, spawn)).toBe(reloginDistanceText(good, spawn))
    expect(reloginDistanceText({ ...good, x: 1e308, y: 1e308 }, spawn)).toBe('')
    for (const bad of [null, undefined, { x: 1, y: NaN }]) {
      expect(reloginDistanceText(good, bad as any)).toBe('')
    }
  })

  it('逐条视图坏条目留空文案但保留下标，确定且不改输入', () => {
    const rows = reloginPositionRows([good, null, { x: 3, y: 4, source: 'spawn' }] as any)
    expect(rows).toHaveLength(3)
    expect(rows.map((r) => r.index)).toEqual([0, 1, 2])
    expect(rows[0].text).toContain('原位')
    expect(rows[1].text).toBe('')
    expect(rows[2].text).toContain('出生点')
    expect(reloginPositionRows([good, null] as any).map((r) => r.text)).toEqual(rows.slice(0, 2).map((r) => r.text))
    expect(good).toEqual({ x: 100.6, y: 200.4, source: 'candidate' })
  })
})
