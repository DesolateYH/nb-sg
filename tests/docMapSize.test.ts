import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { MAP_H, MAP_W } from '../shared/constants'

/**
 * 文档漂移护栏：地图从 2400 → 4800 → 9600 扩过两轮，注释里还留着旧尺寸的
 * 地方会误导后来人（尤其"HUD 深度只要 2401 就够"这种带结论的）。本文件把
 * "注释里的地图尺寸/派生上界不得落后于当前常量"钉成可执行断言。
 */
function read(rel: string): string {
  return readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8')
}

describe('文档里的地图尺寸不能落后于常量', () => {
  it('hudLayout 的"高于世界"上界不小于当前地图高度', () => {
    const src = read('../client/ui/hudLayout.ts')
    const m = src.match(/高于世界（≤(\d+)）/)
    expect(m, '未找到 DEPTH_UI 的"高于世界"注释').not.toBeNull()
    expect(Number(m![1])).toBeGreaterThanOrEqual(MAP_H)
  })

  it('project.ts inView 注释里的地图尺寸等于当前常量', () => {
    const src = read('../client/render/project.ts')
    const m = src.match(/地图\s*(\d+)[×x](\d+)/)
    expect(m, '未找到 inView 注释里的地图尺寸').not.toBeNull()
    expect(Number(m![1])).toBe(MAP_W)
    expect(Number(m![2])).toBe(MAP_H)
  })

  it('GameScene.visible 注释里的地图尺寸等于当前常量', () => {
    const src = read('../client/scenes/GameScene.ts')
    const m = src.match(/地图\s*(\d+)[×x](\d+)/)
    expect(m, '未找到 visible 注释里的地图尺寸').not.toBeNull()
    expect(Number(m![1])).toBe(MAP_W)
    expect(Number(m![2])).toBe(MAP_H)
  })

  it('README 的深度分层上界不小于当前地图高度', () => {
    const src = read('../README.md')
    const m = src.match(/0\.\.(\d+)\s+角色与有体积的场景元素/)
    expect(m, '未找到 README 深度分层那一行').not.toBeNull()
    expect(Number(m![1])).toBeGreaterThanOrEqual(MAP_H)
  })

  // 这几处都用了现在时（"世界已经是" / "是" / "整张"），不是在讲历史版本
  for (const rel of [
    '../client/ui/worldMap.ts',
    '../shared/domain/targetSpots.ts',
    '../client/render/rim.ts',
  ]) {
    it(`${rel} 不再把当前地图说成 4800×4800`, () => {
      expect(read(rel)).not.toContain('4800×4800')
    })
  }

  it('noise/grain 注释不再把当前地面说成 2400×1440', () => {
    expect(read('../client/render/noise.ts')).not.toContain('2400×1440')
    expect(read('../client/render/grain.ts')).not.toContain('2400×1440')
  })

  it('weather/GameScene 注释不再说地图放大到 4800', () => {
    expect(read('../client/render/weather.ts')).not.toContain('地图放大到 4800')
    expect(read('../client/scenes/GameScene.ts')).not.toContain('4800×4800 要铺满全图')
  })

  it('foliage 的格子数按当前地图边长算', () => {
    const src = read('../client/render/foliage.ts')
    expect(src).not.toContain('4800/96 = 50×50 = 2500')
    // 当前 9600/96 = 100×100 = 10000
    expect(src).toContain('9600/96 = 100×100 = 10000')
  })

  it('GameScene/ground 注释不再用旧的 4800 尺寸与 55 MB 举例', () => {
    expect(read('../client/scenes/GameScene.ts')).not.toContain('4800 × 2880 全烤出来是 55 MB')
    expect(read('../client/render/ground.ts')).not.toContain('图放大到 4800×4800')
  })

  it('tiles 的分块举例按当前地图算（9600×5760）', () => {
    const src = read('../client/render/tiles.ts')
    expect(src).not.toContain('4800×2880 只切出 6 块')
    expect(src).not.toContain('800 切出 24 块')
    expect(src).toContain('9600×5760 只切出 15 块')
    expect(src).toContain('800 切出 96 块')
  })

  it('map/gather 注释不再说"图放大到 4800"', () => {
    expect(read('../shared/map.ts')).not.toContain('图放大到 4800')
    expect(read('../shared/gather.ts')).not.toContain('图放大到 4800')
  })

  it('ground 注释里的派生比例与贴图块数按当前地图算', () => {
    const src = read('../client/render/ground.ts')
    expect(src).not.toContain('占全图 6.7%')
    expect(src).not.toContain('按 24 块贴图各重放一遍')
    // 1280×1200 / 9600² = 1.67%；9600×5760 / 800 → 12×8 = 96 块
    expect(src).toContain('占全图 1.7%')
    expect(src).toContain('按 96 块贴图各重放一遍')
  })
})
