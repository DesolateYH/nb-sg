import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

/**
 * GameScene 的帧率小字接线。Phaser 场景在 node 里不能实例化，同 gameSceneDamageGate
 * 一样读源码断言形状：文案走 fpsLabel、读数来自 game.loop.actualFps、对象是屏幕空间、
 * 显隐只看 showFps 开关。
 */
const src = readFileSync(new URL('../client/scenes/GameScene.ts', import.meta.url), 'utf8')

describe('GameScene — 左上角帧率小字', () => {
  it('文案来自 fpsLabel，读数取 Phaser 的 actualFps', () => {
    expect(src).toContain("import { fpsLabel } from '../ui/fpsLabel'")
    expect(src).toContain('this.fpsText?.setText(fpsLabel(this.game.loop.actualFps))')
  })

  it('对象在 create 里建成屏幕空间文字，默认隐藏', () => {
    expect(src).toMatch(/fpsText = this\.add\.text\([\s\S]*?\.setScrollFactor\(0\)[\s\S]*?\.setVisible\(false\)/)
  })

  it('显隐只由 hudPrefVisible(hudPrefs, showFps) 决定', () => {
    expect(src).toContain("const showFps = hudPrefVisible(this.hudPrefs, 'showFps')")
    expect(src).toContain('this.fpsText?.setVisible(showFps)')
  })
})
