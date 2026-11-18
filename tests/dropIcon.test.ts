import { describe, it, expect } from 'vitest'
import {
  ICON_COVERAGE, ICON_KINDS, ICON_OF, drawDropIcon, isRareDrop, tintOf,
} from '../client/render/dropIcon'
import { ITEMS } from '../shared/items'
import { MOBS } from '../shared/mobs'
import type { ItemId } from '../shared/types'

describe('ICON_OF', () => {
  it('覆盖 ITEMS 的每一项 —— 漏一项那件东西就画成默认的丹丸', () => {
    for (const id of Object.keys(ITEMS) as ItemId[]) {
      expect(ICON_OF[id], id).toBeDefined()
    }
    expect(Object.keys(ICON_OF)).toHaveLength(ICON_COVERAGE)
  })

  it('不含 ITEMS 里没有的键 —— 删过的物品要跟着删', () => {
    for (const id of Object.keys(ICON_OF)) {
      expect(ITEMS[id as ItemId], id).toBeDefined()
    }
  })

  it('五铢是钱串 —— 它是唯一的货币，形状必须独一无二', () => {
    expect(ICON_OF.wuzhu).toBe('coin')
    const others = (Object.keys(ICON_OF) as ItemId[])
      .filter((k) => k !== 'wuzhu')
      .map((k) => ICON_OF[k])
    expect(others).not.toContain('coin')
  })

  it('六本秘籍都是卷轴，而且只有秘籍是卷轴', () => {
    for (const id of Object.keys(ITEMS) as ItemId[]) {
      expect(ICON_OF[id] === 'scroll').toBe(id.startsWith('mj_'))
    }
  })

  it('每一种形都真的有物品在用 —— 少用一种就是白定义。'
    + '**数量从 DRAW 现算，不写死**：加一种形的时候这条不该跟着改一次', () => {
    expect(new Set(Object.values(ICON_OF)).size).toBe(ICON_KINDS.length)
  })

  it('同一只怪掉的每一件都能分辨 —— 形状相同的必须颜色不同', () => {
    // 掉落表里**故意**有成对的同类物：竹叶青掉小毒囊 + 青蛇胆（都是丹丸），
    // 红貂掉动物皮 + 貂皮（都是皮），每只怪掉两本秘籍（都是卷轴）。
    // 所以判据不是「形状两两不同」，而是「(形状, 色号) 两两不同」
    for (const [type, cfg] of Object.entries(MOBS)) {
      const keys = cfg.drops.map((d) => {
        const id = d.itemId as ItemId
        return `${ICON_OF[id]}:${tintOf(id, -1)}`
      })
      expect(new Set(keys).size, `${type} 的掉落表`).toBe(keys.length)
    }
  })

  it('同形的物品各有自己的色号，没有一对撞色', () => {
    const byKind = new Map<string, number[]>()
    for (const id of Object.keys(ICON_OF) as ItemId[]) {
      const k = ICON_OF[id]
      const list = byKind.get(k) ?? []
      list.push(tintOf(id, -1))
      byKind.set(k, list)
    }
    for (const [k, tints] of byKind) {
      if (tints.length < 2) continue
      // 同形且有多件时，每件都必须有自己的色号（不能有 -1，也不能重复）
      expect(tints, `形 ${k}`).not.toContain(-1)
      expect(new Set(tints).size, `形 ${k}`).toBe(tints.length)
    }
  })
})

describe('原型链上的名字不算数', () => {
  it('tintOf 不把 Object.prototype 当成色号', () => {
    expect(tintOf('__proto__' as never, 123)).toBe(123)
    expect(tintOf('toString' as never, 456)).toBe(456)
  })

  it('isRareDrop 不把原型链键当成稀有物品', () => {
    expect(isRareDrop('__proto__' as never)).toBe(false)
    expect(isRareDrop('toString' as never)).toBe(false)
  })
})

describe('isRareDrop', () => {
  it('秘籍与回城符发光 —— 不可堆叠 / 少见，值得一眼看见', () => {
    expect(isRareDrop('mj_bawangfu')).toBe(true)
    expect(isRareDrop('huichengfu')).toBe(true)
  })

  it('钱和药不发光 —— 天天见的东西不需要光，不然满地都在闪', () => {
    expect(isRareDrop('wuzhu')).toBe(false)
    expect(isRareDrop('jinchuangyao')).toBe(false)
  })

  it('装备不发光 —— 发光这一档的名额被六本秘籍占满了，'
    + '而刀 / 甲 / 玉的形本来就和别的物件截然不同，不靠光也认得出', () => {
    for (const id of ['tiejian', 'bujia', 'yupei'] as const) {
      expect(isRareDrop(id)).toBe(false)
    }
  })

  it('发光的是少数 —— 过半发光就等于都不发光', () => {
    const ids = Object.keys(ITEMS) as ItemId[]
    const rare = ids.filter(isRareDrop).length
    expect(rare).toBeGreaterThan(0)
    expect(rare / ids.length).toBeLessThan(0.6)
  })
})

describe('drawDropIcon 原型链 itemId', () => {
  it('toString/constructor/__proto__ 不当成形状键，回落到丹丸而不是抛错', () => {
    const pad: any = new Proxy({}, { get: () => (..._a: any[]) => pad })
    for (const bad of ['toString', 'constructor', '__proto__'] as unknown as ItemId[]) {
      expect(() => drawDropIcon(pad, bad, 10, 20)).not.toThrow()
    }
  })
})
