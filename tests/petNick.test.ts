import { describe, it, expect } from 'vitest'
import { cleanPetNick, PET_NICK_MAX } from '../shared/petNick'
import { PET_SPECIES } from '../shared/pet'

describe('cleanPetNick 宠物昵称净化', () => {
  it('合法昵称原样保留', () => {
    expect(cleanPetNick('小白', 'kun')).toBe('小白')
  })

  it('首尾空白去掉，中间连续空白折成一个空格', () => {
    expect(cleanPetNick('  小   白  ', 'kun')).toBe('小 白')
  })

  it('剔除 C0/C1 控制字符与换行', () => {
    expect(cleanPetNick('小\u0000白\n\u007f', 'kun')).toBe('小白')
  })

  it('剔除双向控制符，防止昵称把文字排版翻转', () => {
    expect(cleanPetNick('‮abc⁦', 'kun')).toBe('abc')
  })

  it('超长按码点截断，不会切断代理对', () => {
    const emoji = '😀'
    const out = cleanPetNick(emoji.repeat(PET_NICK_MAX + 5), 'kun')
    expect(Array.from(out).length).toBe(PET_NICK_MAX)
    expect(out).toBe(emoji.repeat(PET_NICK_MAX))
  })

  it('非字符串输入回落为该灵兽的默认名', () => {
    expect(cleanPetNick(undefined, 'kun')).toBe(PET_SPECIES.kun.name)
    expect(cleanPetNick(12, 'kun')).toBe(PET_SPECIES.kun.name)
    expect(cleanPetNick({ toString: () => 'x' }, 'kun')).toBe(PET_SPECIES.kun.name)
  })

  it('清洗后为空串时回落为默认名', () => {
    expect(cleanPetNick('   ', 'lingdie')).toBe(PET_SPECIES.lingdie.name)
    expect(cleanPetNick('​‮', 'lingdie')).toBe(PET_SPECIES.lingdie.name)
  })

  it('未知灵兽 id 且昵称无效时返回空串，不抛错', () => {
    expect(cleanPetNick('', 'nope')).toBe('')
    expect(cleanPetNick(null, 'toString')).toBe('')
  })

  it('未知灵兽 id 但昵称合法时仍保留昵称', () => {
    expect(cleanPetNick('小白', 'nope')).toBe('小白')
  })

  it('幂等：对已净化的结果再净化结果不变', () => {
    const once = cleanPetNick('  a\u0001  b😀😀 ', 'kun')
    expect(cleanPetNick(once, 'kun')).toBe(once)
  })
})
