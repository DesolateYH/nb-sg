import { describe, it, expect } from 'vitest'
import { eventBroadcastAt, eventBroadcastText } from '../shared/eventBroadcast'
import { lightningAt } from '../shared/lightning'
import { worldBossAt } from '../shared/worldBoss'

describe('事件广播文案（纯派生）', () => {
  it('坏 tick 不广播，文案为空', () => {
    for (const t of [NaN, Infinity, -Infinity]) {
      expect(eventBroadcastAt(t)).toEqual([])
      expect(eventBroadcastText(t)).toBe('')
    }
  })

  it('开场那一 tick 报出 BOSS、活动与易主，文案可画', () => {
    const lines = eventBroadcastAt(0)
    expect(lines.length).toBeGreaterThan(0)
    expect(lines.some((s) => s.includes('世界首领'))).toBe(true)
    expect(lines.some((s) => s.includes('修业良机'))).toBe(true)
    expect(eventBroadcastText(0)).toContain('·')
  })

  it('不是每 tick 都报 —— 窗口中部安静，避免刷屏', () => {
    expect(eventBroadcastAt(10)).toEqual([])
    expect(eventBroadcastAt(500)).toEqual([])
  })

  it('每行都是非空、有长度上限、不含换行的字符串', () => {
    for (let t = 0; t < 40000; t += 7) {
      for (const line of eventBroadcastAt(t)) {
        expect(typeof line).toBe('string')
        expect(line.length).toBeGreaterThan(0)
        expect(line.length).toBeLessThanOrEqual(80)
        expect(line).not.toContain('\n')
      }
    }
  })

  it('落雷起手那一 tick 有雷击播报，且带稳定 id', () => {
    let found = false
    for (let t = 1; t < 40000 && !found; t++) {
      const b = lightningAt(t)
      if (!b || lightningAt(t - 1)) continue
      found = true
      const lines = eventBroadcastAt(t)
      expect(lines.some((s) => s.includes('雷'))).toBe(true)
      expect(lines.some((s) => s.includes(b.id))).toBe(true)
    }
    expect(found).toBe(true)
  })

  it('世界 BOSS 播报带上这一轮 BOSS 的名号；同一 tick 恒定', () => {
    const b = worldBossAt(0)!
    expect(eventBroadcastAt(0).some((s) => s.includes(b.name))).toBe(true)
    expect(eventBroadcastAt(0)).toEqual(eventBroadcastAt(0))
  })
})
