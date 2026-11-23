import { describe, it, expect } from 'vitest'
import {
  GATHER_TOOLS, isToolId, toolOf, toolTierOf, canGatherTier, canGather,
  canUseTool, gatherYieldOf,
} from '../shared/lifeTools'
import { gatherTierOf } from '../shared/gatherTier'
import type { ItemId } from '../shared/types'

describe('采集工具表', () => {
  it('四把工具，档位/门槛/加成各自递增', () => {
    expect(GATHER_TOOLS).toHaveLength(4)
    expect(GATHER_TOOLS.map((t) => t.tier)).toEqual([1, 2, 3, 4])
    expect(GATHER_TOOLS.map((t) => t.level)).toEqual([1, 4, 8, 12])
    expect(GATHER_TOOLS.map((t) => t.bonus)).toEqual([0, 1, 2, 3])
  })

  it('按 id 查表；原型链键与非字符串一律查不到', () => {
    expect(toolOf('tiegao')?.name).toBe('铁镐')
    for (const bad of ['toString', '__proto__', 'nope', '', null, undefined, 42] as any[]) {
      expect(isToolId(bad)).toBe(false)
      expect(toolOf(bad)).toBe(null)
      expect(toolTierOf(bad)).toBe(0)
    }
  })

  it('工具档位够才采得到：竹镰采不了三档残玉，玄铁镐四档全能采', () => {
    const tier: Record<string, number> = { zhusun: 1, lugen: 2, canyu: 3, chitiekuang: 4 }
    for (const [item, t] of Object.entries(tier)) expect(gatherTierOf(item as ItemId)).toBe(t)
    expect(canGatherTier(toolOf('zhulian'), gatherTierOf('zhusun'))).toBe(true)
    expect(canGatherTier(toolOf('zhulian'), gatherTierOf('canyu'))).toBe(false)
    expect(canGatherTier(toolOf('xuantiegao'), gatherTierOf('chitiekuang'))).toBe(true)
    expect(canGather('zhulian', 'zhusun')).toBe(true)
    expect(canGather('zhulian', 'canyu')).toBe(false)
    expect(canGather('toString', 'zhusun')).toBe(false)
  })

  it('档位必须是 1~4 的整数；空工具/坏档位一律采不到', () => {
    expect(canGatherTier(null, 1)).toBe(false)
    expect(canGatherTier(toolOf('tiegao'), 0)).toBe(false)
    expect(canGatherTier(toolOf('tiegao'), 5)).toBe(false)
    for (const bad of [NaN, 1.5, Infinity, undefined] as any[]) {
      expect(canGatherTier(toolOf('tiegao'), bad)).toBe(false)
    }
  })

  it('等级够才拿得动工具', () => {
    expect(canUseTool(toolOf('tiegao'), 4)).toBe(true)
    expect(canUseTool(toolOf('tiegao'), 3)).toBe(false)
    expect(canUseTool(null, 99)).toBe(false)
    for (const bad of [NaN, -1, 1.5, undefined] as any[]) {
      expect(canUseTool(toolOf('tiegao'), bad)).toBe(false)
    }
  })

  it('一次采集期望件数 = 基础 2 + 工具加成 + 每 5 级 +1', () => {
    expect(gatherYieldOf(toolOf('zhulian'), 1)).toBe(2)
    expect(gatherYieldOf(toolOf('tiegao'), 1)).toBe(3)
    expect(gatherYieldOf(toolOf('tiegao'), 5)).toBe(4)
    expect(gatherYieldOf(toolOf('yuchan'), 10)).toBe(6)
    expect(gatherYieldOf(null, 1)).toBe(2)
    for (const bad of [NaN, -1, 1.5, '5', null, undefined, Infinity] as any[]) {
      expect(gatherYieldOf(toolOf('tiegao'), bad)).toBe(3)
    }
  })

  it('件数随等级单调不降，且只在 5 的整数倍跳一档', () => {
    let prev = 0
    for (let lv = 0; lv <= 30; lv++) {
      const y = gatherYieldOf(toolOf('tiegao'), lv)
      expect(y).toBeGreaterThanOrEqual(prev)
      prev = y
    }
    expect(gatherYieldOf(toolOf('tiegao'), 4)).toBe(3)
    expect(gatherYieldOf(toolOf('tiegao'), 5)).toBe(4)
  })
})
