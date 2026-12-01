import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { achieveHint } from '../client/ui/achieveHint'
import { achieveNext } from '../shared/achieveGuide'
import { emptyStats } from '../shared/stats'

/** 审计接线：人物页的「下一成就」一行必须真由 shared/achieveGuide 派生。 */
describe('achieveHint：人物页下一成就的纯数据桥', () => {
  it('文案与进度都来自 achieveNext，比例已夹过', () => {
    const v = { level: 1, stats: emptyStats(), visited: [] }
    const next = achieveNext(v)!
    const h = achieveHint(v)
    expect(h.text).toBe(`成就「${next.name}」还差 ${next.remaining} 就拿到`)
    expect(h.got).toBe(next.got)
    expect(h.need).toBe(next.need)
    expect(h.got).toBeGreaterThanOrEqual(0)
    expect(h.need).toBeGreaterThan(h.got)
  })

  it('坏输入与全达成时不画这一行', () => {
    expect(achieveHint(null)).toEqual({ text: '', got: 0, need: 0 })
    expect(achieveHint({ level: 1, stats: emptyStats(), visited: 'bad' } as never))
      .toEqual({ text: '', got: 0, need: 0 })
  })

  it('Menu 人物页确实调用了这条桥', () => {
    const src = readFileSync(new URL('../client/ui/Menu.ts', import.meta.url), 'utf8')
    expect(src).toContain("from './achieveHint'")
    expect(src).toContain('achieveHint(inp)')
  })
})
