import { PATROL_RADIUS } from '../shared/constants'
import { MOBS, MOB_SPAWNS, type SpawnPoint } from '../shared/mobs'
import type { ItemId, MobState, MobType } from '../shared/types'
import type { Room } from './room'

export function newMob(sp: SpawnPoint): MobState {
  const cfg = MOBS[sp.type]
  return {
    id: sp.id,
    type: sp.type,
    // sp.x / sp.y 是巡逻圆心。怪出生在相位 0 的位置（圆心正右方），
    // 这样第一个子步不会从圆心瞬移到圆上。
    x: sp.x + PATROL_RADIUS,
    y: sp.y,
    vx: 0,
    vy: 0,
    facing: 0,
    hp: cfg.maxHp,
    maxHp: cfg.maxHp,
    attackCd: 0,
    statuses: [],
    hitstop: 0,
    respawn: 0,
    dead: false,
    anim: 'idle',
    spawnX: sp.x,
    spawnY: sp.y,
    patrolPhase: 0,
    lastHitBy: null,
  }
}

export function spawnAllMobs(room: Room): void {
  for (const sp of MOB_SPAWNS) room.mobs.set(sp.id, newMob(sp))
}

/**
 * 按掉落表 roll 一次。rand 可注入，便于测试；生产环境用 Math.random。
 * 这里用随机是安全的——掉落只在服务端结算，不参与客户端重放。
 */
export function rollDrops(
  type: MobType,
  rand: () => number = Math.random,
): { itemId: ItemId; count: number }[] {
  const out: { itemId: ItemId; count: number }[] = []
  for (const d of MOBS[type].drops) {
    if (rand() >= d.chance) continue
    const min = d.min ?? 1
    const max = d.max ?? min
    const count = min + Math.floor(rand() * (max - min + 1))
    out.push({ itemId: d.itemId, count })
  }
  return out
}
