import { describe, it, expect } from 'vitest'
import { waitUntil } from '../scripts/lib/waitUntil.mjs'

describe('waitUntil（可注入的轮询等待）', () => {
  it('谓词命中时立刻返回当前值，不再多睡', async () => {
    const sleeps: number[] = []
    const values = [1, 2, 3]
    let i = 0
    const v = await waitUntil(async () => values[i++], (x) => x === 2, 4000, async (ms) => { sleeps.push(ms) })
    expect(v).toBe(2)
    expect(i).toBe(2)
    expect(sleeps).toEqual([200])
  })

  it('超时返回最后一次探针值，而不是 null', async () => {
    let i = 0
    const v = await waitUntil(async () => ({ n: i++ }), () => false, 600, async () => {}, 200)
    expect(v).toEqual({ n: 2 })
  })

  it('ms=0 不探针，返回 null', async () => {
    let called = 0
    expect(await waitUntil(async () => { called++; return 1 }, () => true, 0, async () => {})).toBeNull()
    expect(called).toBe(0)
  })

  it('每次失败探针之间等待 intervalMs', async () => {
    const sleeps: number[] = []
    await waitUntil(async () => 0, () => false, 400, async (ms) => { sleeps.push(ms) }, 100)
    expect(sleeps).toEqual([100, 100, 100, 100])
  })

  it('探针抛异常向上传播，不被吞掉', async () => {
    await expect(waitUntil(async () => { throw new Error('probe boom') }, () => true, 400, async () => {}))
      .rejects.toThrow('probe boom')
  })
})
