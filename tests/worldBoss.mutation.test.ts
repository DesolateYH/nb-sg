import { describe, expect, it } from 'vitest'
import { TICK_RATE } from '../shared/constants'
import { MOBS, MOB_SPAWNS } from '../shared/mobs'
import { isWorldBossTime, worldBossAt, WORLD_BOSS } from '../shared/worldBoss'

const P = TICK_RATE * WORLD_BOSS.cycleS
const ACTIVE = TICK_RATE * WORLD_BOSS.activeS
const ELITES = MOB_SPAWNS.filter((s) => s.elite)

describe('世界 BOSS 变异硬化（worldBoss）', () => {
  it('常量表被钉住：300 秒一轮、90 秒窗口、每 2 轮一次、3 倍血、5 倍经验、3 次掉落', () => {
    expect({ ...WORLD_BOSS }).toEqual({
      cycleS: 300, activeS: 90, everyNCycles: 2, hpMul: 3, expMul: 5, dropRolls: 3,
    })
  })

  it('每两轮才有一次窗口：奇数轮的窗口内不出 BOSS，偶数轮的窗口内出', () => {
    expect(isWorldBossTime(P)).toBe(false)
    expect(isWorldBossTime(2 * P)).toBe(true)
    expect(worldBossAt(P)).toBeNull()
    expect(worldBossAt(2 * P)).not.toBeNull()
  })

  it('窗口是半开区间：第 89.99 秒仍在窗口内，第 90 秒整已结束', () => {
    expect(isWorldBossTime(2 * P + ACTIVE - 1)).toBe(true)
    expect(isWorldBossTime(2 * P + ACTIVE)).toBe(false)
  })

  it('负的偶数轮同样有窗口（取模回到正确的轮次）', () => {
    expect(isWorldBossTime(-2 * P)).toBe(true)
    expect(worldBossAt(-2 * P)).not.toBeNull()
  })

  it('负 tick 的窗口按周期向下取整，不是向零取整', () => {
    // -2P + 1000：向下取整落在第 -2 轮（偶数，窗口内）；向零取整会误落在奇数轮
    expect(isWorldBossTime(-2 * P + 1000)).toBe(true)
    // -2P + 3000：窗口之外
    expect(isWorldBossTime(-2 * P + 3000)).toBe(false)
  })

  it('窗口外返回 null，即使精英表存在', () => {
    expect(worldBossAt(2 * P + ACTIVE + 1)).toBeNull()
  })

  it('同一轮内的 BOSS 身份：id 为 boss-轮次-刷新点 id，名字带「世界首领·」前缀与怪物名', () => {
    const b = worldBossAt(0)!
    const sp = ELITES[0]
    expect(b.id).toBe(`boss-0-${sp.id}`)
    expect(b.spawnId).toBe(sp.id)
    expect(b.name).toBe(`世界首领·${MOBS[sp.type].name}`)
    expect(b.mobType).toBe(sp.type)
    expect(b.x).toBe(sp.x)
    expect(b.y).toBe(sp.y)
  })

  it('倍率与掉落次数从常量表原样带出', () => {
    const b = worldBossAt(0)!
    expect(b.hpMul).toBe(3)
    expect(b.expMul).toBe(5)
    expect(b.dropRolls).toBe(3)
  })

  it('每两轮换一只精英：第 2 轮是第二只，第 4 轮是第三只，按精英表长度循环', () => {
    const n = ELITES.length
    expect(worldBossAt(2 * P)!.spawnId).toBe(ELITES[1 % n].id)
    expect(worldBossAt(4 * P)!.spawnId).toBe(ELITES[2 % n].id)
    expect(worldBossAt(0)!.spawnId).toBe(ELITES[0].id)
  })
})
