import { describe, it, expect } from 'vitest'
import { safeReloginPosition, spawnOrDefault } from '../shared/domain/player/reloginPosition'

const map = { width: 9600, height: 9600 }
const spawn = { x: 4800, y: 4800 }

function hostile(
  key: string, value: unknown, extra?: Record<string, unknown>,
): Record<string, unknown> {
  const o: Record<string, unknown> = { ...extra }
  Object.defineProperty(o, key, {
    enumerable: true,
    get() { throw new Error(`bad ${key}`) },
  })
  void value
  return o
}

describe('reloginPosition 极值与敌对输入守门', () => {
  it('候选坐标的 getter 抛错时回出生点，不把异常带进入场路径', () => {
    for (const key of ['x', 'y']) {
      const candidate = hostile(key, 1, key === 'x' ? { y: 2 } : { x: 1 })
      expect(() => safeReloginPosition(candidate, spawn, map)).not.toThrow()
      expect(safeReloginPosition(candidate, spawn, map)).toEqual({ x: 4800, y: 4800, source: 'spawn' })
    }
  })

  it('地图尺寸的 getter 抛错时该维退到 0，不抛错', () => {
    for (const key of ['width', 'height']) {
      const badMap = hostile(key, 1, key === 'width' ? { height: 100 } : { width: 100 }) as any
      expect(() => spawnOrDefault(spawn, badMap)).not.toThrow()
      // 抛错的那一维退到 0，另一维仍按有效尺寸取半
      expect(spawnOrDefault(spawn, badMap)).toEqual(
        key === 'width' ? { x: 0, y: 50 } : { x: 50, y: 0 },
      )
      expect(() => safeReloginPosition({ x: 1, y: 1 }, spawn, badMap)).not.toThrow()
    }
  })

  it('注入了函数判据时必须是真布尔 true，非函数判据视为未提供', () => {
    const candidate = { x: 100, y: 100 }
    expect(safeReloginPosition(candidate, spawn, map, () => true).source).toBe('candidate')
    for (const bad of [() => 1, () => 'yes', () => {}, () => { throw new Error('x') }]) {
      expect(safeReloginPosition(candidate, spawn, map, bad as any)).toEqual({
        x: 4800, y: 4800, source: 'spawn',
      })
    }
    expect(safeReloginPosition(candidate, spawn, map, 'yes' as any).source).toBe('candidate')
  })

  it('边界与极值坐标按有限性判定，不被类型混淆绕过', () => {
    expect(safeReloginPosition({ x: 0, y: map.height }, spawn, map).source).toBe('candidate')
    expect(safeReloginPosition({ x: -0, y: 1 }, spawn, map).source).toBe('candidate')
    for (const bad of [1n, Symbol('x'), null, undefined, true]) {
      expect(safeReloginPosition({ x: bad, y: 1 }, spawn, map).source).toBe('spawn')
    }
    const hugeMap = { width: Number.MAX_VALUE, height: Number.MAX_VALUE }
    expect(spawnOrDefault({ x: 1e308, y: 1e308 }, hugeMap)).toEqual({ x: 1e308, y: 1e308 })
    expect(safeReloginPosition({ x: 1e308, y: 1e308 }, spawn, hugeMap).source).toBe('candidate')
  })
})
