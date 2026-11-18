import { describe, it, expect, vi } from 'vitest'
import { stepProjectiles } from '../server/combatResolve'
import { Room } from '../server/room'
import { newMob } from '../server/spawner'
import type { ProjectileState } from '../shared/types'

/**
 * 锁定弹的性能回归：projectileCanHit 已经把命中限制到出膛时那一个目标，
 * 但旧实现每个子步仍遍历整张 mob 表去「找」那一个。目标早就由
 * room.mobs.get(pr.targetId) 拿到了，直接查表即可。
 */
describe('stepProjectiles 锁定弹不扫全表', () => {
  it('有 targetId 时命中结算不调用 mobs.values() —— 目标用 get 直接取', () => {
    const room = new Room()
    const target = newMob({ id: 'locked-target', type: 'hongdiao', x: 8000, y: 8000 })
    target.x = 8000
    target.y = 8000
    room.mobs.set(target.id, target)
    for (let i = 0; i < 40; i++) {
      const m = newMob({ id: `other-${i}`, type: 'hongdiao', x: 200 + i * 40, y: 200 })
      m.x = 200 + i * 40
      m.y = 200
      room.mobs.set(m.id, m)
    }

    const pr: ProjectileState = {
      id: 'pr-locked', kind: 'baiyujian', ownerId: 'p1', targetId: target.id,
      x: 100, y: 100, vx: 10, vy: 0, radius: 6, damage: 1,
      applies: [], traveled: 0, maxRange: 100000,
    }
    room.projectiles.set(pr.id, pr)

    const valuesSpy = vi.spyOn(room.mobs, 'values')
    stepProjectiles(room)

    expect(valuesSpy).not.toHaveBeenCalled()
    valuesSpy.mockRestore()
    expect(room.projectiles.has(pr.id)).toBe(true)
  })
})
