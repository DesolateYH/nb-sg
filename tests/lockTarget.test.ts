import { describe, it, expect } from 'vitest'
import { lockRangeOf, nearestLockable, type Lockable } from '../shared/combat'
import { CLASSES, CLASS_IDS, type AttackSpec } from '../shared/classes'
import { MOB_R, PLAYER_R } from '../shared/constants'

/** 造一个候选。默认活着、按怪的半径算 */
function cand(id: string, x: number, y: number, over: Partial<Lockable> = {}): Lockable {
  return { id, x, y, dead: false, r: MOB_R, ...over }
}

/** 六职业所有招式的判定原型，按 kind 收成一张表：每种 kind 取第一条遇到的 */
const SAMPLE: Partial<Record<AttackSpec['kind'], AttackSpec>> = {}
for (const cls of CLASS_IDS) {
  for (const m of CLASSES[cls].moves) {
    if (!SAMPLE[m.spec.kind]) SAMPLE[m.spec.kind] = m.spec
  }
}

describe('lockRangeOf', () => {
  it('targeted 给 range', () => {
    const spec = SAMPLE.targeted
    expect(spec).toBeDefined()
    if (spec?.kind !== 'targeted') throw new Error('unreachable')
    expect(lockRangeOf(spec)).toBe(spec.range)
  })

  it('projectile 给 maxRange —— 不是 radius，radius 是弹丸自己的粗细', () => {
    const spec = SAMPLE.projectile
    expect(spec).toBeDefined()
    if (spec?.kind !== 'projectile') throw new Error('unreachable')
    expect(lockRangeOf(spec)).toBe(spec.maxRange)
  })

  it('其余原型一律 null —— 它们不读 p.targetId，不该被闸门拦', () => {
    for (const [kind, spec] of Object.entries(SAMPLE)) {
      if (kind === 'targeted' || kind === 'projectile') continue
      expect(lockRangeOf(spec as AttackSpec), kind).toBeNull()
    }
  })

  it('六职业每一招都有说法（没有漏 kind 的分支）', () => {
    for (const cls of CLASS_IDS) {
      for (const m of CLASSES[cls].moves) {
        const r = lockRangeOf(m.spec)
        if (m.spec.kind === 'targeted' || m.spec.kind === 'projectile') {
          expect(r, `${cls}/${m.name}`).toBeGreaterThan(0)
        } else {
          expect(r, `${cls}/${m.name}`).toBeNull()
        }
      }
    }
  })
})

describe('nearestLockable', () => {
  it('射程内取最近的那个', () => {
    const id = nearestLockable(
      [cand('far', 200, 0), cand('near', 60, 0)], 0, 0, PLAYER_R, 300,
    )
    expect(id).toBe('near')
  })

  it('候选为空返回 null', () => {
    expect(nearestLockable([], 0, 0, PLAYER_R, 300)).toBeNull()
  })

  it('坏候选与非有限坐标不抛错、不挑中', () => {
    expect(nearestLockable([null as any], 0, 0, PLAYER_R, 300)).toBeNull()
    expect(nearestLockable([cand('a', 50, 0)], NaN, 0, PLAYER_R, 300)).toBeNull()
    expect(nearestLockable([cand('a', 50, 0)], 0, 0, NaN, 300)).toBeNull()
  })

  it('全在射程外返回 null', () => {
    expect(nearestLockable([cand('a', 1000, 0)], 0, 0, PLAYER_R, 100)).toBeNull()
  })

  it('射程边界与 inRange 同一把尺子：半径算进射程，恰好外切不算', () => {
    // 圆心距 = 100 + PLAYER_R + MOB_R 时恰好外切 → 不算
    const edge = 100 + PLAYER_R + MOB_R
    expect(nearestLockable([cand('a', edge, 0)], 0, 0, PLAYER_R, 100)).toBeNull()
    expect(nearestLockable([cand('a', edge - 0.1, 0)], 0, 0, PLAYER_R, 100)).toBe('a')
  })

  it('跳过死的候选 —— 锁一具尸体等于没锁', () => {
    const id = nearestLockable(
      [cand('dead', 10, 0, { dead: true }), cand('alive', 80, 0)], 0, 0, PLAYER_R, 300,
    )
    expect(id).toBe('alive')
  })

  it('等距时取先出现的那个（结果与候选顺序一致，不随 Map 迭代抖动）', () => {
    expect(nearestLockable([cand('a', 50, 0), cand('b', -50, 0)], 0, 0, PLAYER_R, 300))
      .toBe('a')
    expect(nearestLockable([cand('b', -50, 0), cand('a', 50, 0)], 0, 0, PLAYER_R, 300))
      .toBe('b')
  })

  it('非法候选（无限/负半径）与非法输入（负射程）一律跳过', () => {
    // 无限半径的候选旧代码会把它当成「够得着」并选中——半径根本不是合法实体。
    expect(nearestLockable([cand('inf', 100, 0, { r: Infinity })], 0, 0, PLAYER_R, 300)).toBeNull()
    // 负半径的候选旧代码平方后仍为正，可能被选中。
    expect(nearestLockable([cand('neg', 10, 0, { r: -5 })], 0, 0, PLAYER_R, 300)).toBeNull()
    // 非有限坐标 / 半径
    expect(nearestLockable([cand('bad', NaN, 0)], 0, 0, PLAYER_R, 300)).toBeNull()
    expect(nearestLockable([cand('bad', 0, 0, { r: NaN })], 0, 0, PLAYER_R, 300)).toBeNull()
    // 观察者 / 射程非有限或为负：没有合法的「最近」可言
    expect(nearestLockable([cand('a', 10, 0)], NaN, 0, PLAYER_R, 300)).toBeNull()
    expect(nearestLockable([cand('a', 10, 0)], 0, 0, PLAYER_R, NaN)).toBeNull()
    expect(nearestLockable([cand('a', 10, 0)], 0, 0, PLAYER_R, -1)).toBeNull()
    expect(nearestLockable([cand('a', 10, 0)], 0, 0, -1, 300)).toBeNull()
  })

  it('候选自己的半径参与判定：切磋对手（PLAYER_R）与怪（MOB_R）不同', () => {
    // 距离刚好卡在两种半径之间：按 MOB_R 够不着、按 PLAYER_R 够得着
    const d = 100 + PLAYER_R + Math.max(MOB_R, PLAYER_R) - 0.1
    const bigger = MOB_R > PLAYER_R ? MOB_R : PLAYER_R
    const smaller = MOB_R > PLAYER_R ? PLAYER_R : MOB_R
    expect(nearestLockable([cand('big', d, 0, { r: bigger })], 0, 0, PLAYER_R, 100)).toBe('big')
    if (bigger !== smaller) {
      expect(nearestLockable([cand('small', d, 0, { r: smaller })], 0, 0, PLAYER_R, 100))
        .toBeNull()
    }
  })
})
