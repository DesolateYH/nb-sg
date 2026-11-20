import { describe, it, expect } from 'vitest'
import { reachableTowns } from '../shared/world/travel'
import { WAYSTATIONS } from '../shared/waystation'

describe('reachableTowns 可传送目的地', () => {
  it('开局只有中心村：1 个目的地', () => {
    expect(reachableTowns(['cun'])).toHaveLength(1)
    expect(reachableTowns(['cun'])[0].id).toBe('cun')
  })

  it('踏勘过的驿站都成为目的地，未踏勘的不在', () => {
    const visited = ['cun', 'xigu1', 'guji3']
    const ids = reachableTowns(visited).map((t) => t.id)
    expect(ids).toContain('cun')
    expect(ids).toContain('xigu1')
    expect(ids).toContain('guji3')
    expect(ids).not.toContain('xigu2')
    expect(ids).toHaveLength(3)
  })

  it('重复/未知 id 不重复计数', () => {
    const ids = reachableTowns(['cun', 'cun', 'xigu1', 'nope', 'toString'])
    expect(ids.map((t) => t.id).sort()).toEqual(['cun', 'xigu1'])
  })

  it('坏存档 / 非数组按空处理', () => {
    expect(reachableTowns(null as never)).toEqual([])
    expect(reachableTowns('cun' as never)).toEqual([])
    expect(reachableTowns([42, null] as never)).toEqual([])
  })

  it('返回的对象是城镇表里的真对象（同源）', () => {
    const t = reachableTowns(['cun'])[0]
    expect(t.name).toBe('中心村')
    expect(t.tier).toBe('capital')
  })
})
