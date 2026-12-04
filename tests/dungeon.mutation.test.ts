import { describe, expect, it } from 'vitest'
import { DUNGEON_DEFS, dungeonLayerCount } from '../shared/dungeon'

describe('dungeon 变异硬化', () => {
  it('非整数或负数的层数报 0，不把 1.5 或 -1 当成层数', () => {
    expect(dungeonLayerCount({ ...DUNGEON_DEFS.zhulin_miyuan, layers: 1.5 })).toBe(0)
    expect(dungeonLayerCount({ ...DUNGEON_DEFS.zhulin_miyuan, layers: -1 })).toBe(0)
  })

  it('层数为 0 报 0，不因坏数据退化成 1 层', () => {
    expect(dungeonLayerCount({ ...DUNGEON_DEFS.zhulin_miyuan, layers: 0 })).toBe(0)
  })

  it('合法层数原样返回', () => {
    expect(dungeonLayerCount(DUNGEON_DEFS.zhulin_miyuan)).toBe(1)
    expect(dungeonLayerCount(DUNGEON_DEFS.luanshi_shenyuan)).toBe(3)
  })
})
