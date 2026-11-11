import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const src = readFileSync(
  fileURLToPath(new URL('../client/render/worldMapView.ts', import.meta.url)),
  'utf8',
)

describe('worldMapViewRefs', () => {
  it('源码中不出现旧地图尺寸 4800 字面量', () => {
    expect(src).not.toContain('4800')
  })
  it('标题使用 worldMapTitle 与 MAP_W', () => {
    expect(src).toContain('worldMapTitle')
    expect(src).toContain('MAP_W')
  })
})
