import { describe, it, expect } from 'vitest'
import { eliteLore, eliteAlbum, eliteLoreHint, ELITE_IDS } from '../shared/world/eliteLore'
import { MOB_SPAWNS } from '../shared/mobs'

describe('eliteLore — 六只守关精英小传', () => {
  it('六只精英各有一段来历，id 与刷怪表一致', () => {
    const real = MOB_SPAWNS.filter((s) => s.elite).map((s) => s.id)
    expect(ELITE_IDS.slice().sort()).toEqual(real.sort())
    for (const id of ELITE_IDS) {
      const l = eliteLore(id)
      expect(l).not.toBeNull()
      expect(l!.text.length).toBeGreaterThan(0)
    }
  })

  it('未知 id / 原型键返回 null，非精英 id 查不到', () => {
    expect(eliteLore('m1')).toBeNull()
    expect(eliteLore('toString')).toBeNull()
    expect(eliteLore(1)).toBeNull()
  })

  it('小传册只收已击杀的精英，重复不重复', () => {
    const album = eliteAlbum(['e1', 'e1', 'm1', 'e4'])
    expect(album.length).toBe(2)
    expect(album.map((a) => a.id).sort()).toEqual(['e1', 'e4'])
  })

  it('下一只提示指向未击杀精英，全清返回空串', () => {
    expect(eliteLoreHint([]).length).toBeGreaterThan(0)
    expect(eliteLoreHint(ELITE_IDS)).toBe('')
    expect(eliteLoreHint(['e1'])).not.toBe(eliteLoreHint([]))
  })
})
