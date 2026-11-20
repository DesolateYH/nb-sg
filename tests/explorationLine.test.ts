import { describe, it, expect } from 'vitest'
import { WAYSTATIONS } from '../shared/waystation'
import { explorationProgress } from '../shared/explorationProgress'
import { explorationLine } from '../client/ui/explorationLine'

describe('探索概览文本', () => {
  it('一句话报出踏勘几座几带与百分比', () => {
    const v = WAYSTATIONS.map((w) => w.id)
    const line = explorationLine(v)
    const p = explorationProgress(v)
    expect(line).toContain(String(p.stations.got))
    expect(line).toContain(String(p.zones.got))
    expect(line).toContain(`${p.percent}%`)
  })

  it('开局与满配的文本不同', () => {
    expect(explorationLine(['cun'])).not.toBe(explorationLine(WAYSTATIONS.map((w) => w.id)))
  })

  it('非数组/坏输入不抛，给出完整行', () => {
    for (const bad of [null, undefined, 42, 'cun', [null, 42]] as any[]) {
      const line = explorationLine(bad)
      expect(line.length).toBeGreaterThan(0)
      expect(line).not.toMatch(/NaN|undefined/)
    }
  })
})
