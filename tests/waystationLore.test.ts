import { describe, it, expect } from 'vitest'
import { waystationLore, allWaystationLore, waystationEpitaph } from '../shared/world/waystationLore'
import { WAYSTATIONS } from '../shared/waystation'

describe('waystationLore — 九座驿站的碑文', () => {
  it('九座驿站各有一段来历，名字与驿站表一致', () => {
    const lore = allWaystationLore()
    expect(lore.length).toBe(WAYSTATIONS.length)
    for (const w of WAYSTATIONS) {
      const l = waystationLore(w.id)
      expect(l).not.toBeNull()
      expect(l!.name).toBe(w.name)
      expect(l!.text.length).toBeGreaterThan(0)
    }
  })

  it('每座驿站有一行碑铭', () => {
    for (const w of WAYSTATIONS) expect(waystationEpitaph(w.id).length).toBeGreaterThan(0)
  })

  it('中心村与外驿的来历不同', () => {
    expect(waystationLore('cun')!.text).not.toBe(waystationLore('guji4')!.text)
  })

  it('未知 id / 原型键 / 非字符串返回 null 或空串', () => {
    expect(waystationLore('nope')).toBeNull()
    expect(waystationLore('toString')).toBeNull()
    expect(waystationLore(1)).toBeNull()
    expect(waystationEpitaph('toString')).toBe('')
  })
})
