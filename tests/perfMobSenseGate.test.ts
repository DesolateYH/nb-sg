import { describe, it, expect, vi, afterEach } from 'vitest'
import { MOB_SPAWNS } from '../shared/mobs'
import { stepMob } from '../shared/sim'
import { BAJUN_EAST } from '../shared/map'
import { SIM_DT } from '../shared/constants'
import { newMob } from '../server/spawner'
import type { MobState } from '../shared/types'

/**
 * 性能：stepMob 每个子步都先对目标算一次 Math.hypot 来判断是否进入感知范围。
 * 目标在某一轴上已经超出感知半径时，欧氏距离必然更大，这一次开方可以省掉。
 * 计数断言：目标远在感知范围之外时，本子步的 Math.hypot 只剩巡逻那一次。
 */
afterEach(() => vi.restoreAllMocks())

function mk(): MobState {
  const sp = MOB_SPAWNS.find((s) => s.type === 'zhuyeqing')!
  return { ...newMob(sp) }
}

describe('stepMob 感知判定不为轴向已超距的目标开方', () => {
  it('目标远在感知范围外时，本子步只剩巡逻的那一次 Math.hypot', () => {
    const m = mk()
    m.x = 1000
    m.y = 1000
    const orig = Math.hypot
    let calls = 0
    vi.spyOn(Math, 'hypot').mockImplementation((...args: number[]) => {
      calls++
      return orig(...args)
    })
    stepMob(m, SIM_DT, BAJUN_EAST, { x: 1900, y: 1000 })
    const count = calls
    expect(count).toBe(1) // 旧代码：感知距离 1 次 + 巡逻 1 次 = 2
  })
})

describe('轴向超距必然意味着欧氏距离超距（判据引理）', () => {
  let seed = 777
  const rnd = (): number => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff
    return seed / 0x7fffffff
  }
  const scale = [1e-300, 1e-12, 0.5, 1, 200, 3e3, 1e8, 1e150, 1e300]

  it('|dx| > r 或 |dy| > r 时 hypot(dx,dy) 一定 > r', () => {
    for (let i = 0; i < 20000; i++) {
      const s = scale[Math.floor(rnd() * scale.length)]
      const dx = (rnd() * 2 - 1) * s
      const dy = (rnd() * 2 - 1) * s
      const r = rnd() * s
      if (Math.abs(dx) > r || Math.abs(dy) > r) {
        expect(Math.hypot(dx, dy) > r).toBe(true)
      }
    }
  })
})
