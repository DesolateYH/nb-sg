import { describe, it, expect } from 'vitest'
import { nextDiscoveryTarget } from '../shared/world/explore'
import { WAYSTATIONS } from '../shared/waystation'
import { townOf } from '../shared/world/towns'

describe('nextDiscoveryTarget 下一处可探索目标', () => {
  it('站在中心村、只踏勘过中心村时，指向某座未踏勘的驿站', () => {
    const home = WAYSTATIONS.find((w) => w.id === 'cun')!
    const t = nextDiscoveryTarget(home.x, home.y, ['cun'])
    expect(t).not.toBeNull()
    expect(t!.id).not.toBe('cun')
    expect(WAYSTATIONS.some((w) => w.id === t!.id)).toBe(true)
  })

  it('返回的目标是城镇表里的真对象，且未踏勘', () => {
    const home = WAYSTATIONS.find((w) => w.id === 'cun')!
    const visited = ['cun', 'xigu1']
    const t = nextDiscoveryTarget(home.x, home.y, visited)!
    expect(t).toBe(townOf(t.id))
    expect(visited).not.toContain(t.id)
  })

  it('全部踏勘完返回 null', () => {
    const home = WAYSTATIONS.find((w) => w.id === 'cun')!
    const all = WAYSTATIONS.map((w) => w.id)
    expect(nextDiscoveryTarget(home.x, home.y, all)).toBeNull()
  })

  it('选的是离当前位置最近的那座未踏勘驿站', () => {
    const xigu1 = WAYSTATIONS.find((w) => w.id === 'xigu1')!
    // 站在 xigu1 上，只踏勘过中心村 -> 最近未踏勘的就是 xigu1
    const t = nextDiscoveryTarget(xigu1.x, xigu1.y, ['cun'])
    expect(t!.id).toBe('xigu1')
  })

  it('非有限坐标 / 坏存档返回 null 或忽略坏 id', () => {
    expect(nextDiscoveryTarget(NaN, 0, ['cun'])).toBeNull()
    expect(nextDiscoveryTarget(0, Infinity, ['cun'])).toBeNull()
  })
})
