import { describe, it, expect } from 'vitest'
import { layerGains } from '../client/audio/layers'
import { SFX, type SfxId } from '../client/audio/sfx'

describe('layerGains 按强度缩放分层增益', () => {
  it('层数与音色表一致，满强度时原样返回', () => {
    for (const id of ['hit', 'hurt', 'coin', 'slam', 'levelup'] as SfxId[]) {
      const gains = layerGains(id, 1)
      expect(gains).toHaveLength(SFX[id].length)
      for (let i = 0; i < gains.length; i++) {
        expect(gains[i]).toBeCloseTo(SFX[id][i].gain, 6)
      }
    }
  })

  it('轻击只留接触层，身体层随强度才长出来', () => {
    const soft = layerGains('hit', 0)
    expect(soft[0]).toBeGreaterThan(0)
    expect(soft[1]).toBe(0)
    const full = layerGains('hit', 1)
    expect(full[1]).toBeGreaterThan(soft[1])
  })

  it('每一层都随强度单调不回退，且始终在 0..1', () => {
    for (const id of ['hit', 'slam', 'levelup'] as SfxId[]) {
      const n = SFX[id].length
      const prev = new Array(n).fill(-1)
      for (let t = 0; t <= 1.0001; t += 0.05) {
        const gains = layerGains(id, t)
        for (let i = 0; i < n; i++) {
          expect(gains[i]).toBeGreaterThanOrEqual(0)
          expect(gains[i]).toBeLessThanOrEqual(1)
          expect(Number.isFinite(gains[i])).toBe(true)
          expect(gains[i]).toBeGreaterThanOrEqual(prev[i])
          prev[i] = gains[i]
        }
      }
    }
  })

  it('非有限强度退化为满强度，坏 id 退化为空数组', () => {
    expect(layerGains('hit', Number.NaN)).toEqual(layerGains('hit', 1))
    expect(layerGains('hit', Infinity)).toEqual(layerGains('hit', 1))
    expect(layerGains('toString' as SfxId, 1)).toEqual([])
  })
})
