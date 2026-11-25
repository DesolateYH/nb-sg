import { describe, it, expect } from 'vitest'
import { TICK_RATE } from '../shared/constants'
import { PROVINCES } from '../shared/world/provinces'
import {
  TICKS_PER_BOSS_CYCLE,
  BOSS_WINDOW_TICKS,
  bossConfigOf,
  activeProvinceAt,
  provinceBossAt,
  bossWindowAt,
  bossRewardFor,
  provinceBossAtWorldPos,
  bossStatusText,
  bossCountdownText,
  bossLegendRows,
  worldBossAudit,
} from '../shared/world/worldBosses'
import { bossBaseReward, bossRewardShare } from '../shared/worldBossReward'
import { MOBS } from '../shared/mobs'
import { worldPosOf } from '../shared/world/provinces'

describe('worldBosses R1 域 BOSS 地基', () => {
  it('周期与窗口常数与 tick 一致', () => {
    expect(TICKS_PER_BOSS_CYCLE).toBe(TICK_RATE * 300)
    expect(BOSS_WINDOW_TICKS).toBe(TICK_RATE * 90)
  })

  it('九域各有 BOSS 配置，mobType 来自既有 MobType，名字非空', () => {
    for (const p of PROVINCES) {
      const b = bossConfigOf(p.id)
      expect(b).not.toBeNull()
      expect(['zhuyeqing', 'xiaomihou', 'hongdiao', 'xiaohongzhu']).toContain(b!.mobType)
      expect(b!.name.length).toBeGreaterThan(0)
      expect(b!.provinceId).toBe(p.id)
    }
    expect(bossConfigOf('bogus')).toBeNull()
    expect(bossConfigOf('constructor')).toBeNull()
  })

  it('窗口内只有一域的 BOSS，窗口外与坏 tick 都为 null', () => {
    const tick = TICKS_PER_BOSS_CYCLE * 2 + 10
    const active = activeProvinceAt(tick)
    expect(active).not.toBeNull()
    const b = provinceBossAt(tick, active!)
    expect(b).not.toBeNull()
    expect(b!.id).toContain(active!)
    expect(b!.provinceId).toBe(active)
    expect(b!.hpMul).toBeGreaterThan(0)
    const other = PROVINCES.find((p) => p.id !== active)!.id
    expect(provinceBossAt(tick, other)).toBeNull()
    // 隔轮才开：轮次 1 是关闭轮
    expect(activeProvinceAt(TICKS_PER_BOSS_CYCLE + 10)).toBeNull()
    expect(provinceBossAt(TICKS_PER_BOSS_CYCLE + 10, 'zhongzhou')).toBeNull()
    // 窗口之外
    expect(provinceBossAt(BOSS_WINDOW_TICKS + 10, 'zhongzhou')).toBeNull()
    expect(activeProvinceAt(NaN)).toBeNull()
  })
})

describe('worldBosses R2 边界/极值/守门', () => {
  it('坏 tick 与超安全整数 tick 退成第 0 轮关闭态', () => {
    const closed = { cycle: 0, open: false, into: 0, remain: 0 }
    for (const bad of [NaN, Infinity, -Infinity,
      Number.MAX_SAFE_INTEGER + 1, 1e308, '100', null]) {
      expect(bossWindowAt(bad as number)).toEqual(closed)
    }
  })

  it('provinceBossAt 坏 id / 原型键不冒充有效域', () => {
    const tick = 10
    expect(provinceBossAt(tick, 'constructor')).toBeNull()
    expect(provinceBossAt(tick, 123 as unknown as string)).toBeNull()
    expect(provinceBossAt(tick, '')).toBeNull()
  })

  it('窗口端点：窗口内最后一 tick 开，等于窗口长度时关；隔轮整轮关', () => {
    expect(bossWindowAt(BOSS_WINDOW_TICKS - 1).open).toBe(true)
    expect(bossWindowAt(BOSS_WINDOW_TICKS).open).toBe(false)
    expect(bossWindowAt(TICKS_PER_BOSS_CYCLE + 1).open).toBe(false)
    expect(bossWindowAt(TICKS_PER_BOSS_CYCLE * 2 - 1).open).toBe(false)
    expect(bossWindowAt(TICKS_PER_BOSS_CYCLE * 2).open).toBe(true)
  })

  it('窗口读数有界，remain 只在窗口内为正', () => {
    for (const tick of [0, 1, 100, BOSS_WINDOW_TICKS - 1, BOSS_WINDOW_TICKS,
      TICKS_PER_BOSS_CYCLE + 1, TICKS_PER_BOSS_CYCLE * 2 + 1]) {
      const w = bossWindowAt(tick)
      expect(w.into).toBeGreaterThanOrEqual(0)
      expect(w.into).toBeLessThan(TICKS_PER_BOSS_CYCLE)
      expect(w.remain).toBeGreaterThanOrEqual(0)
      expect(w.remain).toBeLessThanOrEqual(BOSS_WINDOW_TICKS)
      if (!w.open) expect(w.remain).toBe(0)
    }
  })
})

describe('worldBosses R3 与既有数据集成', () => {
  it('bossRewardFor 复用既有 bossBaseReward / bossRewardShare', () => {
    const tick = 10
    const id = activeProvinceAt(tick)!
    const boss = provinceBossAt(tick, id)!
    const base = bossBaseReward({ ...boss, spawnId: '', x: 0, y: 0 }, 12)
    const share = bossRewardShare(base, 30, 100)
    expect(bossRewardFor(tick, id, 12, 30, 100)).toEqual(share)
    expect(bossRewardFor(tick, id, 12, 30, 100).exp).toBeGreaterThan(0)
    expect(bossRewardFor(NaN, id, 12, 30, 100)).toEqual({ exp: 0, wuzhu: 0, dropRolls: 0 })
    expect(bossRewardFor(tick, id, 12, 0, 0)).toEqual({ exp: 0, wuzhu: 0, dropRolls: 0 })
  })

  it('BOSS 名字/类型与既有 MOBS 表一致，不另抄一份', () => {
    const tick = 10
    const b = provinceBossAt(tick, activeProvinceAt(tick)!)!
    const p = PROVINCES.find((x) => x.id === b.provinceId)!
    expect(b.name).toBe(`${p.name}守关·${MOBS[b.mobType].name}`)
  })

  it('provinceBossAtWorldPos 按全域坐标落域再取该域 BOSS', () => {
    const tick = TICKS_PER_BOSS_CYCLE * 2 + 10
    const p = PROVINCES[1]
    const pos = worldPosOf(p.id, 100, 100)!
    const b = provinceBossAtWorldPos(tick, pos.x, pos.y)
    expect(b?.provinceId).toBe(p.id)
    expect(provinceBossAtWorldPos(NaN, pos.x, pos.y)).toBeNull()
  })
})

describe('worldBosses R4 派生/呈现', () => {
  it('bossStatusText 窗口内有名字与剩余秒，窗口外/坏域给可读文案', () => {
    const tick = 10
    const active = activeProvinceAt(tick)!
    expect(bossStatusText(tick, active)).toContain('守关')
    expect(bossStatusText(tick, active)).toContain('剩余')
    expect(bossStatusText(tick, 'bogus')).toContain('无')
    expect(bossStatusText(NaN, active)).toContain('无')
  })

  it('bossCountdownText 关闭轮报距开启秒数，开启轮报剩余', () => {
    expect(bossCountdownText(10, activeProvinceAt(10)!)).toContain('剩余')
    expect(bossCountdownText(TICKS_PER_BOSS_CYCLE + 10, 'beimo')).toContain('距开启')
  })

  it('bossLegendRows 九域一行，域名/首领名/类型齐全且确定性', () => {
    const rows = bossLegendRows()
    expect(rows).toHaveLength(9)
    expect(rows[0].provinceId).toBe('beimo')
    expect(rows[0].bossName).toContain('守关')
    expect(rows.every((r) => r.mobType.length > 0)).toBe(true)
    expect(bossLegendRows()).toEqual(rows)
  })
})

describe('worldBosses R5 不变量审计', () => {
  it('默认确定性抽查通过全部 BOSS 不变量', () => {
    const a = worldBossAudit()
    expect(a.ok).toBe(true)
    expect(a.mismatch).toEqual([])
    expect(a.samples).toBeGreaterThan(0)
  })

  it('samples 参数守门：0 / 负数 / 非整数 / 超大数 / 非数字', () => {
    expect(worldBossAudit(0).samples).toBe(0)
    expect(worldBossAudit(-3).samples).toBe(0)
    expect(worldBossAudit(2.5).samples).toBe(0)
    expect(worldBossAudit(1e9).samples).toBe(1000)
    expect(worldBossAudit('10' as unknown as number).samples).toBe(0)
    expect(worldBossAudit(NaN).samples).toBe(0)
  })

  it('确定性：两次默认审计逐字段相同', () => {
    expect(worldBossAudit()).toEqual(worldBossAudit())
  })

  it('每次从同一随机种子起步，不被上一次调用带偏', () => {
    const a = worldBossAudit(40)
    worldBossAudit(200)
    const b = worldBossAudit(40)
    expect(a).toEqual(b)
  })
})
