import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import {
  npcReadoutLine, npcReadoutSummary, preloadNpcReadout,
} from '../client/ui/npcReadoutBridge'

describe('NPC 读数懒加载桥', () => {
  it('未加载时给空串，坏输入不抛错', () => {
    expect(npcReadoutLine('huolang', 0)).toBe('')
    expect(npcReadoutLine('toString', NaN)).toBe('')
    expect(npcReadoutSummary(0)).toBe('')
  })

  it('加载后能读到三位 NPC 的读数', async () => {
    await preloadNpcReadout()
    expect(npcReadoutLine('huolang', 0)).toContain('聪慧度')
    expect(npcReadoutLine('nope', 0)).toBe('')
    const s = npcReadoutSummary(0)
    expect(s).toContain('聪慧度')
    expect(s.split('　')).toHaveLength(3)
  }, 60000)

  it('人物页确实接了这条读数', () => {
    const src = readFileSync(new URL('../client/ui/Menu.ts', import.meta.url), 'utf8')
    expect(src).toContain("import { npcReadoutSummary, preloadNpcReadout } from './npcReadoutBridge'")
    expect(src).toContain('npcReadoutSummary(Date.now())')
  })
})
