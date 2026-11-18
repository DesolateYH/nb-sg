import { describe, it, expect } from 'vitest'
import { stepMob } from '../shared/sim'
import { BAJUN_EAST } from '../shared/map'
import { SIM_DT } from '../shared/constants'
import { MOB_SPAWNS } from '../shared/mobs'
import { newMob } from '../server/spawner'
import type { MobType } from '../shared/types'

/**
 * 坏存档 / 脏数据里的怪可能带着一个 MOBS 里没有的 type（例如原型链键
 * 'toString' 这种真值）。resolveMobAttack 早就有「没配置就跳过」的守门，
 * 但 stepMob 直接读 cfg.senseRange / cfg.speed，读到 undefined 后会把 NaN
 * 写进坐标，settle 之后怪瞬移到地图边缘。
 */
function badMob() {
  const m = newMob(MOB_SPAWNS[0])
  m.type = 'toString' as MobType
  return m
}

describe('stepMob —— 未知怪种的脏数据', () => {
  it('有目标时不追击、不抛错、位置不变', () => {
    const m = badMob()
    const x0 = m.x
    const y0 = m.y
    const acts = stepMob(m, SIM_DT, BAJUN_EAST, { x: m.x + 10, y: m.y })
    expect(acts).toEqual([])
    expect(m.x).toBe(x0)
    expect(m.y).toBe(y0)
  })

  it('没目标时不巡逻、不抛错、位置不变', () => {
    const m = badMob()
    const x0 = m.x
    const y0 = m.y
    const acts = stepMob(m, SIM_DT, BAJUN_EAST, null)
    expect(acts).toEqual([])
    expect(m.x).toBe(x0)
    expect(m.y).toBe(y0)
  })
})
