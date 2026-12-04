import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'

// 设置页音量说明由 Menu.renderSys 拼出，node 环境无法渲染 DOM，只能检查源码里的玩家文案。
const menuSrc = readFileSync(new URL('../client/ui/Menu.ts', import.meta.url), 'utf8')

describe('设置页音量说明用玩家能懂的词（Menu.renderSys）', () => {
  it('不再出现程序用语「音频链路」', () => {
    expect(menuSrc).not.toContain('音频链路')
  })

  it('音量拉到 0 的说明改为「也不再播放声音」', () => {
    expect(menuSrc).toContain('音量拉到 0 就完全静音，也不再播放声音。')
  })
})
