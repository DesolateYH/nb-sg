import { describe, it, expect, vi, afterEach } from 'vitest'
import { inLine } from '../shared/combat'

/**
 * 性能：inLine 每次判定都先把八个数装进一个临时数组再 `.every(Number.isFinite)`，
 * 每次近战出招白造一条八元素数组。改成显式的有限性检查，逐位等价、不分配。
 * 计数断言：inLine 期间 Array.prototype.every 的调用次数应为 0（旧代码为 1）。
 */
afterEach(() => vi.restoreAllMocks())

/** 旧实现的逐字拷贝：对拍用，证明显式检查与原来的数组写法给出同样的结果 */
function inLineOld(
  ax: number, ay: number, facing: number,
  range: number, width: number,
  bx: number, by: number, br: number,
): boolean {
  if (![ax, ay, facing, range, width, bx, by, br].every(Number.isFinite)
    || range < 0 || width < 0 || br < 0) return false
  const dx = bx - ax
  const dy = by - ay
  const ux = Math.cos(facing)
  const uy = Math.sin(facing)
  const along = dx * ux + dy * uy
  if (along < -br || along > range + br) return false
  const perp = Math.abs(-dx * uy + dy * ux)
  return perp <= width / 2 + br
}

describe('inLine 不再为有限性检查建临时数组', () => {
  it('一次判定内 Array.prototype.every 不被调用', () => {
    const orig = Array.prototype.every
    let calls = 0
    vi.spyOn(Array.prototype, 'every').mockImplementation(function (this: unknown, ...args: unknown[]) {
      calls++
      return (orig as (...a: unknown[]) => boolean).apply(this, args as never)
    } as typeof Array.prototype.every)
    const hit = inLine(0, 0, 0, 100, 40, 50, 0, 18)
    const count = calls // 先取数，避免 expect 自身的内部实现干扰
    expect(hit).toBe(true)
    expect(count).toBe(0) // 旧代码每次调用 1 次
  })
})

describe('inLine 与旧的数组写法逐位一致', () => {
  // 固定种子的线性同余，保证用例可复现
  let seed = 12345
  const rnd = (): number => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff
    return seed / 0x7fffffff
  }
  const pool = [0, -0, 1, -1, 0.5, 1e-9, 300, -300, 1e6, Infinity, -Infinity, NaN, Math.PI]
  const pick = (): number => (rnd() < 0.2 ? pool[Math.floor(rnd() * pool.length)] : (rnd() * 800 - 400))

  it('随机与边界输入上两种写法结果相同', () => {
    for (let i = 0; i < 20000; i++) {
      const args = [pick(), pick(), pick(), pick(), pick(), pick(), pick(), pick()] as const
      expect(inLine(...args)).toBe(inLineOld(...args))
    }
  })

  it('非数字类型输入直接判不命中，与旧写法相同', () => {
    const weird = ['3', null, undefined, {}, true] as unknown as number[]
    for (const w of weird) {
      const args = [0, 0, 0, 100, 40, 50, 0, 18] as number[]
      args[3] = w as number
      expect(inLine(...(args as [number, number, number, number, number, number, number, number])))
        .toBe(inLineOld(...(args as [number, number, number, number, number, number, number, number])))
    }
  })
})
