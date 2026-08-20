import {
  GRAVITY, JUMP_VELOCITY, MAX_FALL_SPEED,
  KNOCKBACK_FRICTION, MOB_W, MOB_H, PLAYER_W, PLAYER_H, SLOW_FACTOR,
} from './constants'
import type { MapDef, Platform } from './map'
import { MOBS } from './mobs'
import type { Input, MobState, PlayerState, ProjectileState, SimAction } from './types'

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
 * 轴分离的 AABB 碰撞解算。先解 X 再解 Y。
 * 实心平台四面都挡；`oneWay` 平台只有从上方落下时才接住（侧面与背面完全放行）。
 * 返回是否站在地面上。
 *
 * 客户端预测与服务端权威共用这一份实现，任何改动两边自动一致。
 */
function moveAndCollide(
  ent: { x: number; y: number; vx: number; vy: number },
  w: number, h: number, dt: number, map: MapDef,
): boolean {
  const prevX = ent.x
  const prevBottom = ent.y + h
  ent.x += ent.vx * dt
  for (const pl of map.platforms) {
    // 单向平台没有侧面：否则从下方穿越到一半时横移，会被平台侧边推出去。
    if (pl.oneWay) continue
    if (!overlaps(ent.x, ent.y, w, h, pl)) continue
    // 只解算「因本次水平移动而新产生」的重叠。
    // 若移动前就已重叠（例如竖直嵌进地面），说明这不是撞墙，交给下面的 Y 轴解算处理——
    // 否则 vx===0 会走进 else 分支，把实体弹到平台最右端（主地面宽 4200，等于瞬移出图）。
    if (overlaps(prevX, ent.y, w, h, pl)) continue
    ent.x = ent.vx > 0 ? pl.x - w : pl.x + pl.w
    ent.vx = 0
  }

  if (ent.x < 0) { ent.x = 0; ent.vx = 0 }
  if (ent.x + w > map.width) { ent.x = map.width - w; ent.vx = 0 }

  let onGround = false
  ent.y += ent.vy * dt
  for (const pl of map.platforms) {
    if (pl.oneWay) {
      // 扫掠判定：上一步脚底还在台面之上（或正好贴着），这一步落到了台面之下，才接住。
      // 不依赖 AABB 重叠，所以即使一步的位移超过平台厚度（20px）也不会穿台。
      if (ent.vy <= 0) continue
      if (prevBottom > pl.y || ent.y + h < pl.y) continue
      if (ent.x + w <= pl.x || ent.x >= pl.x + pl.w) continue
      ent.y = pl.y - h
      ent.vy = 0
      onGround = true
      continue
    }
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
    if (p.respawn === 0) {
      // 复活：回出生点满血。不掉经验、不掉五铢、不掉背包（spec 第 8 节）
      p.dead = false
      p.hp = p.maxHp
      p.x = map.spawnX
      p.y = map.spawnY
      p.onGround = false
      p.anim = 'idle'
    } else {
      p.anim = 'dead'
    }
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

export type MobAction = { type: 'attack' }

/**
 * 怪物一个模拟子步。极简 AI：
 * 巡逻区间内来回走 → 玩家进 senseRange 就追 → 进 attackRange 就按 CD 出手。
 * 与 stepPlayer 一样是纯函数，不碰随机与时钟。
 */
export function stepMob(
  m: MobState,
  dt: number,
  map: MapDef,
  target: { x: number; y: number } | null,
): MobAction[] {
  const actions: MobAction[] = []
  const cfg = MOBS[m.type]

  m.attackCd = tickDown(m.attackCd, dt)
  m.stun = tickDown(m.stun, dt)
  m.slow = tickDown(m.slow, dt)

  if (m.dead) {
    m.respawn = tickDown(m.respawn, dt)
    m.vx = 0
    m.vy = 0
    m.anim = 'dead'
    if (m.respawn === 0) {
      m.dead = false
      m.hp = m.maxHp
      m.x = m.spawnX
      m.y = m.spawnY
      m.facing = 1
      m.lastHitBy = null
      m.anim = 'idle'
    }
    return actions
  }

  if (m.stun > 0) {
    // 硬直期间不把 vx 清零，而是让它衰减——击退是靠 vx 推的，
    // 清零会让 applySelfAoe 刚设上的击退速度在同一子步就消失。
    m.vx *= KNOCKBACK_FRICTION
    if (Math.abs(m.vx) < 5) m.vx = 0
    m.vy = Math.min(m.vy + GRAVITY * dt, MAX_FALL_SPEED)
    m.onGround = moveAndCollide(m, MOB_W, MOB_H, dt, map)
    return actions
  }

  const speed = cfg.speed * (m.slow > 0 ? SLOW_FACTOR : 1)
  const dx = target ? target.x - m.x : 0
  const chasing = target !== null && Math.abs(dx) <= cfg.senseRange

  if (chasing) {
    if (Math.abs(dx) <= cfg.attackRange) {
      m.vx = 0
      m.anim = 'idle'
      if (m.attackCd === 0) {
        m.attackCd = cfg.attackCd
        m.anim = 'attack'
        actions.push({ type: 'attack' })
      }
    } else {
      const dir = dx > 0 ? 1 : -1
      m.vx = dir * speed
      m.facing = dir
      m.anim = 'run'
    }
  } else {
    if (m.x <= m.patrolMin) m.facing = 1
    else if (m.x >= m.patrolMax) m.facing = -1
    m.vx = m.facing * speed * 0.6
    m.anim = 'run'
  }

  m.vy = Math.min(m.vy + GRAVITY * dt, MAX_FALL_SPEED)
  m.onGround = moveAndCollide(m, MOB_W, MOB_H, dt, map)

  if (!chasing) {
    if (m.x < m.patrolMin) { m.x = m.patrolMin; m.facing = 1 }
    if (m.x > m.patrolMax) { m.x = m.patrolMax; m.facing = -1 }
  }

  return actions
}

/**
 * 弹丸一个子步。返回 false 表示应销毁（超程或出界）。
 * 命中判定不在这里做——那需要读房间里的怪，属于服务端职责。
 */
export function stepProjectile(pr: ProjectileState, dt: number, map: MapDef): boolean {
  pr.x += pr.vx * dt
  pr.y += pr.vy * dt
  pr.traveled += Math.abs(pr.vx * dt) + Math.abs(pr.vy * dt)
  if (pr.traveled >= pr.maxRange) return false
  if (pr.x < 0 || pr.x > map.width || pr.y < -200 || pr.y > map.height + 200) return false
  for (const pl of map.platforms) {
    if (pr.x > pl.x && pr.x < pl.x + pl.w && pr.y > pl.y && pr.y < pl.y + pl.h) return false
  }
  return true
}
