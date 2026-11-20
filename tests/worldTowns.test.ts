import { describe, it, expect } from 'vitest'
import { TOWNS, townOf, type Town } from '../shared/world/towns'
import { WAYSTATIONS } from '../shared/waystation'
import { regionAt } from '../shared/world/regions'

describe('城镇表 TOWNS（九座驿站升级为据点）', () => {
  it('与九座驿站一一对应，id 不重不漏', () => {
    expect(TOWNS).toHaveLength(WAYSTATIONS.length)
    expect(TOWNS.map((t) => t.id).sort()).toEqual(WAYSTATIONS.map((w) => w.id).sort())
  })

  it('中心村是主城，溪谷是镇，古迹是哨所', () => {
    expect(townOf('cun')?.tier).toBe('capital')
    for (const w of WAYSTATIONS.filter((w) => w.id.startsWith('xigu'))) {
      expect(townOf(w.id)?.tier).toBe('town')
    }
    for (const w of WAYSTATIONS.filter((w) => w.id.startsWith('guji'))) {
      expect(townOf(w.id)?.tier).toBe('outpost')
    }
  })

  it('每座城镇的坐标与驿站一致，名字去掉了「驿」尾', () => {
    for (const w of WAYSTATIONS) {
      const t = townOf(w.id)!
      expect(t.x).toBe(w.x)
      expect(t.y).toBe(w.y)
      expect(t.name.endsWith('驿')).toBe(false)
      expect(t.name.length).toBeGreaterThan(0)
    }
  })

  it('band 由 regionAt 现算，与地图判定一致（不另造一套）', () => {
    for (const w of WAYSTATIONS) {
      const t = townOf(w.id)!
      expect(t.band).toBe(regionAt(w.x, w.y)?.id)
    }
  })
})

describe('townOf 查表', () => {
  it('真 id 查得到，未知/原型键/非字符串返回 null', () => {
    expect(townOf('cun')?.name).toBe('中心村')
    expect(townOf('nope')).toBeNull()
    expect(townOf('toString')).toBeNull()
    expect(townOf('')).toBeNull()
    expect(townOf(7 as unknown as string)).toBeNull()
  })

  it('返回的城镇对象稳定（同源查表），不每次造新对象', () => {
    expect(townOf('cun')).toBe(townOf('cun'))
  })
})
