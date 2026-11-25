/**
 * 幽墟子系统（shared/world/underworld.ts）的行为测试。
 *
 * 纯数据模块：九层层级、封印门、腐蚀区与归返规则都不进协议、不进存档。
 * 这里钉的是「门只连相邻两层」「腐蚀区里比区外更腐蚀」这类契约。
 */
import { describe, it, expect } from 'vitest'
import {
  UNDERWORLD_DOMAIN, LAYERS, layerOf,
  SEAL_GATES, gateOf, gateFromTo, canPassGate,
  CORRUPTION_ZONES, corruptionAt,
  planReturn, sealRelic, corruptionAtLandmark, returnAnchorFor,
  layerSign, gateNotice, underworldLegend, underworldAtlasRows,
  auditUnderworldData, auditUnderworld,
  type ExplorerState, type UnderworldLayer, type SealGate, type CorruptionZone,
} from '../shared/world/underworld'
import { LANDMARKS, landmarkPos } from '../shared/world/landmarks'
import { REGIONS } from '../shared/world/regions'
import { WAYSTATIONS } from '../shared/waystation'
import { ringAt } from '../shared/map'

const explorer = (over: Partial<ExplorerState> = {}): ExplorerState => ({
  layer: 0, resistance: 1, keys: [], corruption: 0, ...over,
})

describe('underworld —— 九层层级', () => {
  it('恰好九层，id 唯一，深度与腐蚀基数逐层递增', () => {
    expect(LAYERS).toHaveLength(9)
    expect(new Set(LAYERS.map((l) => l.id)).size).toBe(9)
    expect(new Set(LAYERS.map((l) => l.name)).size).toBe(9)
    for (let i = 1; i < LAYERS.length; i++) {
      expect(LAYERS[i].index).toBe(i)
      expect(LAYERS[i].depth).toBeGreaterThan(LAYERS[i - 1].depth)
      expect(LAYERS[i].corruptionBase).toBeGreaterThan(LAYERS[i - 1].corruptionBase)
      expect(LAYERS[i].returnCost).toBeGreaterThan(LAYERS[i - 1].returnCost)
    }
    expect(layerOf(0)).toBe(LAYERS[0])
    expect(layerOf(8)).toBe(LAYERS[8])
  })

  it('全域坐标域与大世界同尺寸', () => {
    expect(UNDERWORLD_DOMAIN.width).toBe(28800)
    expect(UNDERWORLD_DOMAIN.height).toBe(28800)
  })
})

describe('underworld —— 封印门', () => {
  it('八道门只连相邻层，门的信物来自上一层，阻力逐层抬高', () => {
    expect(SEAL_GATES).toHaveLength(8)
    for (let i = 0; i < SEAL_GATES.length; i++) {
      const g = SEAL_GATES[i]
      expect(g.from).toBe(i)
      expect(g.to).toBe(i + 1)
      expect(g.id).toBe(`seal-${i}-${i + 1}`)
      expect(g.key).toBe(LAYERS[i].sealKey)
      expect(g.minResistance).toBeGreaterThan(0)
      expect(g.minResistance).toBeLessThan(1)
      expect(g.toll).toBeGreaterThan(0)
    }
    for (let i = 1; i < SEAL_GATES.length; i++) {
      expect(SEAL_GATES[i].minResistance).toBeGreaterThan(SEAL_GATES[i - 1].minResistance)
    }
  })

  it('查门：按 id、按相邻层都能取回同一条，跨层/逆行取不到', () => {
    const g = SEAL_GATES[2]
    expect(gateOf(g.id)).toBe(g)
    expect(gateFromTo(2, 3)).toBe(g)
    expect(gateFromTo(3, 2)).toBeNull()
    expect(gateFromTo(0, 8)).toBeNull()
  })

  it('放行需要信物 + 足够抗性 + 腐蚀未过载，缺一不可', () => {
    const g = SEAL_GATES[0]
    expect(canPassGate(g, explorer({ keys: [g.key], resistance: g.minResistance }))).toBe(true)
    expect(canPassGate(g, explorer({ resistance: 1 }))).toBe(false)
    expect(canPassGate(g, explorer({ keys: [g.key], resistance: g.minResistance - 0.01 }))).toBe(false)
    expect(canPassGate(g, explorer({ keys: [g.key], resistance: 1, corruption: 0.9 }))).toBe(false)
  })
})

describe('underworld —— 腐蚀区', () => {
  it('每区落在自己那一层，中心腐蚀高于区外，同点结果确定', () => {
    expect(CORRUPTION_ZONES.length).toBeGreaterThanOrEqual(9)
    for (const z of CORRUPTION_ZONES) {
      expect(z.layer).toBeGreaterThanOrEqual(0)
      expect(z.layer).toBeLessThan(9)
      expect(z.radius).toBeGreaterThan(0)
      expect(z.intensity).toBeGreaterThan(0)
      const inside = corruptionAt(z.x, z.y, z.layer)
      const outside = corruptionAt(z.x + z.radius * 4, z.y, z.layer)
      expect(inside).toBeGreaterThan(outside)
      expect(inside).toBeGreaterThan(0)
      expect(corruptionAt(z.x, z.y, z.layer)).toBe(inside)
    }
  })
})

describe('underworld —— 归返规则', () => {
  it('腐蚀低时放归上一层，第一层归返地面且不收代价', () => {
    const ground = planReturn(explorer({ layer: 0, corruption: 0 }))
    expect(ground.allowed).toBe(true)
    expect(ground.toLayer).toBe(-1)
    expect(ground.cost).toBe(0)

    const first = planReturn(explorer({ layer: 1, corruption: 0 }))
    expect(first.allowed).toBe(true)
    expect(first.toLayer).toBe(0)
    expect(first.cost).toBe(LAYERS[1].returnCost)
  })

  it('最浅层腐蚀过载同样要护符；越界层序不抛错而是明确拒绝', () => {
    const shallow = explorer({ layer: 0, corruption: 0.9 })
    const blocked = planReturn(shallow)
    expect(blocked.allowed).toBe(false)
    expect(blocked.reason).toContain('腐蚀')
    const charmed = planReturn({ ...shallow, keys: ['return-talisman'] })
    expect(charmed.allowed).toBe(true)
    expect(charmed.toLayer).toBe(-1)
    expect(charmed.cost).toBe(2 * LAYERS[0].returnCost)

    const outside = planReturn(explorer({ layer: 9 }))
    expect(outside.allowed).toBe(false)
    expect(outside.reason).toContain('越界')
  })

  it('腐蚀过载时无护符不放行，有护符代价翻倍', () => {
    const dirty = explorer({ layer: 3, corruption: 0.9 })
    expect(planReturn(dirty).allowed).toBe(false)
    expect(planReturn(dirty).reason).toContain('腐蚀')

    const charmed = planReturn({ ...dirty, keys: ['return-talisman'] })
    expect(charmed.allowed).toBe(true)
    expect(charmed.cost).toBe(2 * LAYERS[3].returnCost)
    expect(charmed.toLayer).toBe(2)
  })
})

describe('underworld —— 边界与坏值守门', () => {
  it('层序非整数 / 越界取层返回 null 而不是 undefined', () => {
    expect(layerOf(-1)).toBeNull()
    expect(layerOf(9)).toBeNull()
    expect(layerOf(1.5)).toBeNull()
    expect(layerOf(NaN)).toBeNull()
    expect(layerOf(Infinity)).toBeNull()
  })

  it('坏坐标或坏层序的腐蚀按满载处理，不把 NaN 交给判定', () => {
    expect(corruptionAt(NaN, 0, 0)).toBe(1)
    expect(corruptionAt(0, Infinity, 0)).toBe(1)
    expect(corruptionAt(4800, 4800, NaN)).toBe(1)
    expect(corruptionAt(4800, 4800, -1)).toBe(1)
    expect(Number.isFinite(corruptionAt(0, 0, 0))).toBe(true)
  })

  it('坏门或坏 explorer 状态一律不放行，不抛 TypeError', () => {
    const g = SEAL_GATES[0]
    const bad = [
      { ...explorer({ keys: [g.key] }), keys: null },
      { ...explorer({ keys: [g.key] }), resistance: NaN },
      { ...explorer({ keys: [g.key] }), corruption: NaN },
    ] as unknown as ExplorerState[]
    for (const s of bad) expect(canPassGate(g, s)).toBe(false)
    expect(canPassGate(null as never, explorer())).toBe(false)
  })

  it('归返遇到坏腐蚀值与坏信物列表时保守拒绝，不抛错', () => {
    const nanCorruption = planReturn({ layer: 2, resistance: 1, keys: [], corruption: NaN })
    expect(nanCorruption.allowed).toBe(false)
    expect(nanCorruption.reason).toContain('腐蚀')
    const badKeys = planReturn({ layer: 2, resistance: 1, keys: null as never, corruption: 0.1 })
    expect(badKeys.allowed).toBe(false)
    expect(badKeys.reason).toContain('状态')
  })
})

describe('underworld —— 与既有世界数据集成', () => {
  it('每道封印的信物都解析到真地标，坏键/坏门不解析', () => {
    for (const g of SEAL_GATES) {
      const relic = sealRelic(g)
      expect(relic).not.toBeNull()
      expect(relic!.id).toBe(g.key)
      expect(LANDMARKS).toContain(relic)
    }
    expect(sealRelic({ ...SEAL_GATES[0], key: '__proto__' })).toBeNull()
    expect(sealRelic({ ...SEAL_GATES[0], key: 'lm-no-such' })).toBeNull()
    expect(sealRelic(null as never)).toBeNull()
  })

  it('地标坐标处的腐蚀与直接采同点一致，坏 id 按满载拒绝', () => {
    const lm = LANDMARKS[0]
    const p = landmarkPos(lm)
    expect(corruptionAtLandmark(lm.id, 0)).toBe(corruptionAt(p.x, p.y, 0))
    expect(corruptionAtLandmark('__proto__', 0)).toBe(1)
    expect(corruptionAtLandmark('lm-no-such', 0)).toBe(1)
  })

  it('有驿站的那三带给浅层提供归返锚点，乱石岗及深层无锚点', () => {
    for (let i = 0; i < 3; i++) {
      const a = returnAnchorFor(i)
      expect(a).not.toBeNull()
      expect(WAYSTATIONS).toContain(a)
      expect(ringAt(a!.x, a!.y)).toBe(REGIONS[i].id)
    }
    // 乱石岗本来就没有驿站，深层更没有 —— 不能凭空造一个锚点
    expect(returnAnchorFor(3)).toBeNull()
    for (let i = 4; i < 9; i++) expect(returnAnchorFor(i)).toBeNull()
    expect(returnAnchorFor(NaN)).toBeNull()
  })
})

describe('underworld —— 派生数据与呈现', () => {
  it('层牌给出层名、深度与腐蚀，坏层序给空串', () => {
    const s = layerSign(8)
    expect(s).toContain(LAYERS[8].name)
    expect(s).toContain('100%')
    expect(s).toContain(String(LAYERS[8].corruptionBase))
    expect(layerSign(NaN)).toBe('')
    expect(layerSign(9)).toBe('')
  })

  it('封印告示点名信物与过门代价，坏门给空串', () => {
    const g = SEAL_GATES[0]
    const text = gateNotice(g)
    expect(text).toContain(landmarkOfSafe(g.key))
    expect(text).toContain(String(g.toll))
    expect(text).toContain(String(g.minResistance))
    expect(gateNotice(null as never)).toBe('')
  })

  it('图例四类且每次返回新数组，调用方改动不污染常量', () => {
    const a = underworldLegend()
    expect(a.map((x) => x.key)).toEqual(['layer', 'seal', 'corruption', 'anchor'])
    expect(underworldLegend()).not.toBe(a)
    a[0].label = '改过'
    expect(underworldLegend()[0].label).not.toBe('改过')
  })

  it('图志九行逐层给出信物与锚点名，深层没有锚点', () => {
    const rows = underworldAtlasRows()
    expect(rows).toHaveLength(9)
    for (let i = 0; i < 9; i++) {
      expect(rows[i].layer).toBe(i)
      expect(rows[i].name).toBe(LAYERS[i].name)
      expect(typeof rows[i].corruption).toBe('number')
    }
    expect(rows[0].relicName).toBe('望竹台')
    expect(rows[0].anchorName).toBe('中心村驿')
    expect(rows[8].relicName).toBe('')
    expect(rows[8].anchorName).toBe('')
  })
})

/** 从既有表读信物名，测试不自己抄一份常量。 */
function landmarkOfSafe(id: string): string {
  return LANDMARKS.find((l) => l.id === id)!.name
}

describe('underworld —— R5 不变量审计', () => {
  it('真数据零问题，报告计数正确、确定且导出表冻结', () => {
    expect(auditUnderworldData()).toEqual([])
    const report = auditUnderworld()
    expect(report.ok).toBe(true)
    expect(report.problems).toEqual([])
    expect(report.layers).toBe(9)
    expect(report.gates).toBe(8)
    expect(report.zones).toBe(9)
    expect(report.deterministic).toBe(true)
    expect(report.frozen).toBe(true)
    expect(report).toEqual(auditUnderworld())
  })

  it('注入坏层级：层序断档/重名/腐蚀越界/深度不增都被抓出', () => {
    const badLayers: UnderworldLayer[] = [
      { ...LAYERS[0] },
      { ...LAYERS[1], index: 5 },          // 层序断档
      { ...LAYERS[2], id: LAYERS[0].id },  // id 重复
      { ...LAYERS[3], corruptionBase: 2 }, // 腐蚀越界
      { ...LAYERS[4], depth: 0.01 },       // 深度不增
    ]
    const problems = auditUnderworldData({ layers: badLayers })
    expect(problems.some((p) => p.includes('层序'))).toBe(true)
    expect(problems.some((p) => p.includes('重复'))).toBe(true)
    expect(problems.some((p) => p.includes('腐蚀'))).toBe(true)
    expect(problems.some((p) => p.includes('深度'))).toBe(true)
  })

  it('注入坏门：跨层/坏信物/坏阻力/重复门都被抓出', () => {
    const badGates: SealGate[] = [
      { ...SEAL_GATES[0], to: 5 },                 // 跨层
      { ...SEAL_GATES[1], key: 'lm-no-such' },     // 信物无法解析
      { ...SEAL_GATES[2], minResistance: NaN },    // 坏阻力
      { ...SEAL_GATES[0] },                        // 重复 from
    ]
    const problems = auditUnderworldData({ gates: badGates })
    expect(problems.some((p) => p.includes('相邻'))).toBe(true)
    expect(problems.some((p) => p.includes('信物'))).toBe(true)
    expect(problems.some((p) => p.includes('阻力'))).toBe(true)
    expect(problems.some((p) => p.includes('重复'))).toBe(true)
  })

  it('注入坏腐蚀区：非有限坐标/非正半径/重复层都被抓出', () => {
    const badZones: CorruptionZone[] = [
      { ...CORRUPTION_ZONES[0], x: NaN },
      { ...CORRUPTION_ZONES[1], radius: 0 },
      { ...CORRUPTION_ZONES[2], layer: CORRUPTION_ZONES[0].layer },
    ]
    const problems = auditUnderworldData({ zones: badZones })
    expect(problems.some((p) => p.includes('坐标'))).toBe(true)
    expect(problems.some((p) => p.includes('半径'))).toBe(true)
    expect(problems.some((p) => p.includes('重复'))).toBe(true)
  })

  it('冻结后误改导出表会抛错，算路/腐蚀读数不漂移', () => {
    expect(Object.isFrozen(LAYERS)).toBe(true)
    expect(Object.isFrozen(SEAL_GATES)).toBe(true)
    expect(Object.isFrozen(CORRUPTION_ZONES)).toBe(true)
    const l = LAYERS[0] as { returnCost: number }
    let threw = false
    try { l.returnCost = 9999 } catch { threw = true }
    expect(threw).toBe(true)
    expect(LAYERS[0].returnCost).toBe(2)
    expect(corruptionAt(CORRUPTION_ZONES[0].x, CORRUPTION_ZONES[0].y, 0)).toBeGreaterThan(0)
  })
})
