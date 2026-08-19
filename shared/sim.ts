import {
  GRAVITY, JUMP_VELOCITY, MAX_FALL_SPEED,
  PLAYER_W, PLAYER_H, SLOW_FACTOR,
} from './constants'
import type { MapDef, Platform } from './map'
import type { Input, PlayerState, SimAction } from './types'

/** 秒计定时器递减，不会变负 */
function tickDown(v: number, dt: number): number {
  return v > dt ? v - dt : 0
}

function overlaps(
  ax: number, ay: number, aw: number, ah: number, b: Platform,
): boolean {
  return ax < b.x + b.w && ax + aw > b.x && ay < b.y + b.h && ay + ah > b.y
}

/**
 * 轴分离的实心 AABB 碰撞解算。先解 X 再解 Y。
 * 返回是否站在地面上。
 */
function moveAndCollide(
  ent: { x: number; y: number; vx: number; vy: number },
  w: number, h: number, dt: number, map: MapDef,
): boolean {
  ent.x += ent.vx * dt
  for (const pl of map.platforms) {
    if (!overlaps(ent.x, ent.y, w, h, pl)) continue
    ent.x = ent.vx > 0 ? pl.x - w : pl.x + pl.w
    ent.vx = 0
  }

  if (ent.x < 0) { ent.x = 0; ent.vx = 0 }
  if (ent.x + w > map.width) { ent.x = map.width - w; ent.vx = 0 }

  let onGround = false
  ent.y += ent.vy * dt
  for (const pl of map.platforms) {
    if (!overlaps(ent.x, ent.y, w, h, pl)) continue
    if (ent.vy > 0) {
      ent.y = pl.y - h
      onGround = true
    } else {
      ent.y = pl.y + pl.h
    }
    ent.vy = 0
  }

  if (ent.y > map.height + 400) {
    // 掉出地图，拉回出生点
    ent.x = map.spawnX
    ent.y = map.spawnY
    ent.vx = 0
    ent.vy = 0
  }

  return onGround
}

/**
 * 玩家一个模拟子步。服务器与客户端调用同一份实现。
 * 纯函数：只读取参数、只改 p，不碰随机与时钟。
 * 返回本步触发的动作，服务器据此生成命中盒。
 */
export function stepPlayer(
  p: PlayerState,
  input: Input,
  dt: number,
  map: MapDef,
  moveSpeed: number,
  attackCdMax: number,
  skillCdMax: number,
  castTime: number,
): SimAction[] {
  const actions: SimAction[] = []

  p.attackCd = tickDown(p.attackCd, dt)
  p.skillCd = tickDown(p.skillCd, dt)
  p.stun = tickDown(p.stun, dt)
  p.slow = tickDown(p.slow, dt)

  if (p.dead) {
    p.respawn = tickDown(p.respawn, dt)
    p.vx = 0
    p.vy = 0
    p.anim = 'dead'
    return actions
  }

  // 蓄气中：不可移动、不可再出招，走完产生 castDone
  if (p.castRemain > 0) {
    const before = p.castRemain
    p.castRemain = tickDown(p.castRemain, dt)
    p.vx = 0
    p.vy = Math.min(p.vy + GRAVITY * dt, MAX_FALL_SPEED)
    p.onGround = moveAndCollide(p, PLAYER_W, PLAYER_H, dt, map)
    p.anim = 'cast'
    if (before > 0 && p.castRemain === 0) actions.push({ type: 'castDone' })
    return actions
  }

  const canAct = p.stun === 0

  let dir = 0
  if (canAct) {
    if (input.left) dir -= 1
    if (input.right) dir += 1
  }

  const speed = moveSpeed * (p.slow > 0 ? SLOW_FACTOR : 1)
  p.vx = dir * speed
  if (dir !== 0) p.facing = dir > 0 ? 1 : -1

  if (canAct && input.jump && p.onGround) {
    p.vy = JUMP_VELOCITY
    p.onGround = false
  }

  p.vy = Math.min(p.vy + GRAVITY * dt, MAX_FALL_SPEED)
  p.onGround = moveAndCollide(p, PLAYER_W, PLAYER_H, dt, map)

  if (canAct && input.attack && p.attackCd === 0) {
    p.attackCd = attackCdMax
    p.anim = 'attack'
    actions.push({ type: 'attack' })
  } else if (canAct && input.skill && p.skillCd === 0 && p.hasSkill) {
    p.skillCd = skillCdMax
    if (castTime > 0) {
      p.castRemain = castTime
      p.anim = 'cast'
    } else {
      p.anim = 'attack'
      actions.push({ type: 'skill' })
    }
  } else if (!p.onGround) {
    p.anim = 'jump'
  } else if (dir !== 0) {
    p.anim = 'run'
  } else if (p.attackCd === 0) {
    p.anim = 'idle'
  }

  return actions
}

export function clonePlayer(p: PlayerState): PlayerState {
  return { ...p, inventory: p.inventory.map((s) => ({ ...s })) }
}
