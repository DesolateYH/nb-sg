import { describe, it, expect } from 'vitest'
import { NPC_PROFILES } from '../shared/npc/npcIdentity'
import { MOUNTS, mountOf, mountSpeed, mountLine, hasMount, mountIds } from '../shared/npc/npcMount'

describe('NPC 坐骑', () => {
  it('坐骑表覆盖全部 NPC（可为空）', () => {
    for (const p of NPC_PROFILES) {
      expect(Object.prototype.hasOwnProperty.call(MOUNTS, p.id)).toBe(true)
    }
  })

  it('mountOf 返回副本或 null，未知给 null', () => {
    for (const bad of ['nope', 'toString', 42, null] as any[]) {
      expect(mountOf(bad)).toBeNull()
      expect(mountSpeed(bad)).toBe(0)
      expect(mountLine(bad)).toBe('')
      expect(hasMount(bad)).toBe(false)
    }
    const m = mountOf('huolang')
    if (m) {
      m.name = '污染'
      expect(mountOf('huolang')!.name).not.toBe('污染')
    }
  })

  it('mountSpeed 与坐骑一致', () => {
    for (const p of NPC_PROFILES) {
      const m = mountOf(p.id)
      expect(mountSpeed(p.id)).toBe(m ? m.speed : 0)
    }
  })

  it('hasMount 与 mountOf 一致', () => {
    for (const p of NPC_PROFILES) expect(hasMount(p.id)).toBe(mountOf(p.id) !== null)
  })

  it('mountIds 列有坐骑者，mountLine 含坐骑名', () => {
    for (const id of mountIds()) expect(mountOf(id)).not.toBeNull()
    const id = mountIds()[0]
    expect(mountLine(id)).toContain(mountOf(id)!.name)
  })
})
