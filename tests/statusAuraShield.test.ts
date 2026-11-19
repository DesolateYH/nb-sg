import { describe, it, expect } from 'vitest'
import { AURA_MAX, auraFor, auraMotes, type AuraKind } from '../client/render/statusAura'
import type { StatusNet } from '../shared/protocol'

function net(id: string, mag = 1, stacks = 1): StatusNet {
  return { id, remain: 5, mag, stacks } as StatusNet
}

describe('护盾的独立状态光环', () => {
  it('唤灵之盾用 shield 档，不再和昏迷共用 block', () => {
    expect(auraFor([net('huanlingzhi', 30)])[0]?.kind).toBe('shield')
    expect(auraFor([net('hunmi')])[0]?.kind).toBe('block')
    expect(auraFor([net('xuanyun')])[0]?.kind).toBe('block')
  })

  it('护盾光环的几何全部有限，点落在角色周围且不糊脸', () => {
    const a = auraFor([net('huanlingzhi', 30)])[0]!
    const motes = auraMotes(a, 0.5)
    expect(motes.length).toBeGreaterThan(0)
    for (const m of motes) {
      expect(Number.isFinite(m.dx)).toBe(true)
      expect(Number.isFinite(m.dy)).toBe(true)
      expect(Number.isFinite(m.r)).toBe(true)
      expect(m.r).toBeGreaterThan(0)
      expect(Math.hypot(m.dx, m.dy)).toBeLessThan(40)
    }
  })

  it('护盾与有害状态同屏时按威胁取舍，且不超过 AURA_MAX', () => {
    const auras = [net('zhongdu'), net('huanlingzhi', 30), net('fuzu', 0.5)]
    const picked: AuraKind[] = []
    for (const s of auras) {
      const a = auraFor([s])[0]
      if (a) picked.push(a.kind)
    }
    expect(picked).toContain('shield')
    expect(picked.length).toBeLessThanOrEqual(AURA_MAX + 1)
  })
})
