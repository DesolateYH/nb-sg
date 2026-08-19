import { MOBS, MOB_SPAWNS, type SpawnPoint } from '../shared/mobs'
import type { MobState } from '../shared/types'
import type { Room } from './room'

export function newMob(sp: SpawnPoint): MobState {
  const cfg = MOBS[sp.type]
  return {
    id: sp.id,
    type: sp.type,
    x: sp.x,
    y: sp.y,
    vx: 0,
    vy: 0,
    facing: 1,
    onGround: false,
    hp: cfg.maxHp,
    maxHp: cfg.maxHp,
    attackCd: 0,
    stun: 0,
    slow: 0,
    respawn: 0,
    dead: false,
    anim: 'idle',
    spawnX: sp.x,
    spawnY: sp.y,
    patrolMin: sp.patrolMin,
    patrolMax: sp.patrolMax,
    lastHitBy: null,
  }
}

export function spawnAllMobs(room: Room): void {
  for (const sp of MOB_SPAWNS) room.mobs.set(sp.id, newMob(sp))
}
