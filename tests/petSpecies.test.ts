import { describe, it, expect } from 'vitest'
import {
  PET_IDS, PET_SPECIES, UNKNOWN_PET, isPetId, petOf,
} from '../shared/pet'

/**
 * 宠物系统的第一块地基：一张只读的「灵兽图鉴」。
 * 名字与意象取自官方召唤物（鲲 / 蝶 / 雪铃 / 巨钟 / 鸾 / 龟），
 * 但**所有数值都是 demo 自创**——官方资料只核实了召唤物存在，
 * 血量/成长一律查不到（reference 第 3.4 节「召唤物与阵法机制」）。
 */
describe('灵兽图鉴', () => {
  it('收录六只灵兽，每只都有属性向量与成长向量', () => {
    expect(PET_IDS).toHaveLength(6)
    for (const id of PET_IDS) {
      const s = petOf(id)
      expect(s).not.toBeNull()
      expect(s!.id).toBe(id)
      expect(s!.name.length).toBeGreaterThan(0)
      expect(s!.element).toMatch(/^(shui|mu|bing|jin|huo|tu)$/)
      expect(s!.rarity).toBeGreaterThanOrEqual(1)
      expect(s!.rarity).toBeLessThanOrEqual(5)
      for (const k of ['wuli', 'zhili', 'tizhi', 'minjie'] as const) {
        expect(Number.isFinite(s!.base[k])).toBe(true)
        expect(Number.isFinite(s!.growth[k])).toBe(true)
        expect(s!.base[k]).toBeGreaterThanOrEqual(0)
        expect(s!.growth[k]).toBeGreaterThanOrEqual(0)
      }
    }
  })

  it('petOf 命中返回表内同一个对象，未知名返回 null', () => {
    expect(petOf('kun')).toBe(PET_SPECIES.kun)
    expect(petOf('no-such-pet')).toBeNull()
    expect(petOf(null)).toBeNull()
  })

  it('isPetId 只认表内的 id', () => {
    expect(isPetId('lingdie')).toBe(true)
    expect(isPetId('KUN')).toBe(false)
    expect(isPetId(undefined)).toBe(false)
  })

  it('图鉴与条目都冻结，调用方改不动模板', () => {
    expect(Object.isFrozen(PET_SPECIES)).toBe(true)
    for (const id of PET_IDS) expect(Object.isFrozen(PET_SPECIES[id])).toBe(true)
    expect(() => {
      // @ts-expect-error 故意尝试写入只读表
      PET_SPECIES.kun.rarity = 5
    }).toThrow()
  })

  it('兜底灵兽是全零属性且只读，绝不成为第七只可召唤宠物', () => {
    expect(UNKNOWN_PET.base).toEqual({ wuli: 0, zhili: 0, tizhi: 0, minjie: 0 })
    expect(UNKNOWN_PET.growth).toEqual({ wuli: 0, zhili: 0, tizhi: 0, minjie: 0 })
    expect(PET_IDS).not.toContain(UNKNOWN_PET.id)
    expect(isPetId(UNKNOWN_PET.id)).toBe(false)
    expect(Object.isFrozen(UNKNOWN_PET)).toBe(true)
  })
})
