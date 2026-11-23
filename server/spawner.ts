import { PATROL_RADIUS } from '../shared/constants'
import {
  ELITE, ELITE_DROPS, MOBS, MOB_SPAWNS, eliteHpOf, type SpawnPoint,
} from '../shared/mobs'
import type { ItemId, MobState, MobType } from '../shared/types'
import type { Room } from './room'

export function newMob(sp: SpawnPoint): MobState {
  const elite = sp.elite === true
  const maxHp = eliteHpOf(sp.type, elite)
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
    hp: maxHp,
    maxHp,
    attackCd: 0,
    statuses: [],
    hitstop: 0,
    windup: 0,
    attackCount: 0,
    respawn: 0,
    dead: false,
    anim: 'idle',
    spawnX: sp.x,
    spawnY: sp.y,
    patrolPhase: 0,
    lastHitBy: null,
    elite,
    combat: 0,
    regenAcc: 0,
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
  elite = false,
): { itemId: ItemId; count: number }[] {
  const out: { itemId: ItemId; count: number }[] = []
  // type 来自怪状态（坏存档能污染到它），表里没有的怪一分不掉，
  // 总比读 undefined.drops 直接抛错中断结算强。
  // 必须用 hasOwnProperty：MOBS['toString'] 这种原型链上的键是真值，
  // 真值检查拦不住，cfg.drops 照样是 undefined
  if (typeof type !== 'string' || !Object.prototype.hasOwnProperty.call(MOBS, type)) return out
  const cfg = MOBS[type as MobType]
  // 精英把整张表滚两遍。只调一遍的话它掉的和普通红貂一模一样——
  // 打四倍血只换来一样的东西，那「往边上走」还是没有理由
  const rounds = elite ? 2 : 1
  for (let r = 0; r < rounds; r++) {
    for (const d of cfg.drops) {
      if (rand() >= d.chance) continue
      const min = d.min ?? 1
      const max = d.max ?? min
      const raw = min + Math.floor(rand() * (max - min + 1))
      // 概率判定已经消费过一次 rand，第二次数量只该在 [min, max] 里：
      // 退化的注入源返回 1 会多一档（max + 1），返回负数会得到 0 甚至负数
      // （负掉落进背包会变成倒扣库存），所以上下界都要夹。
      // [0,1) 的源永远走不到这里，结果不变。
      const base = Math.max(min, Math.min(max, raw))
      // 注入的 rand 一旦返回 NaN，夹逼出来仍是 NaN（Infinity 会被夹到 max，
      // 不必管）；NaN 数量的掉落进背包会把库存直接污染成 NaN。宁可这一件不掉。
      if (!Number.isFinite(base)) continue
      out.push({ itemId: d.itemId, count: d.itemId === 'wuzhu' && elite ? base * ELITE.wuzhu : base })
    }
  }
  // 精英再滚一张装备表。这是**装备唯一的掉落来路**，别处只能找货郎买
  if (elite) {
    for (const d of ELITE_DROPS) {
      if (rand() >= d.chance) continue
      out.push({ itemId: d.itemId, count: 1 })
    }
  }
  return out
}
