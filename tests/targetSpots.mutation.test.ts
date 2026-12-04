import { describe, expect, it } from 'vitest'
import { bearingFromVillage } from '../shared/domain/targetSpots'
import { spotsFoot, trackOf } from '../client/ui/targetSpots'

/** 变异硬化：击杀数非有限不计入进度、怪点列表里的 null 不抛错、距离相等时取先出现的那一处。 */
describe('targetSpots 变异硬化', () => {
  it('击杀数为 Infinity 不计入进度，按 0 算', () => {
    expect(trackOf({ id: 'zhuyeqing', killed: Infinity } as never)?.progress).toBe('竹叶青 0 / 5')
  })

  it('刷新点列表里混入 null 时跳过它，不抛错', () => {
    const b = bearingFromVillage(100, 0)
    const s = { kind: 'spawn', targetName: '竹叶青', spots: [null, { x: 100, y: 0 }] }
    expect(() => spotsFoot(s as never, 0, 0)).not.toThrow()
    expect(spotsFoot(s as never, 0, 0).where).toBe(`离你最近的那一处在中心村${b.dir} ${b.dist}`)
  })

  it('两处距离相等（都是 100，轴向差都不足 100）时取列表里先出现的那一处', () => {
    const first = bearingFromVillage(60, 80)
    const s = { kind: 'spawn', targetName: '竹叶青', spots: [{ x: 60, y: 80 }, { x: -80, y: 60 }] }
    expect(spotsFoot(s as never, 0, 0).where).toBe(`离你最近的那一处在中心村${first.dir} ${first.dist}`)
  })
})
