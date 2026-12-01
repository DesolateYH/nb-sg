/**
 * NPC 江湖读数总目录 —— 由 .self-iteration/gen-readout-catalog.mjs 从
 * r8-defs.tsv 生成，请勿手改。
 *
 * 这批读数原本只是相互独立的纯数据模块，没有任何生产消费者。本文件把
 * 它们全部静态汇聚成一张表，供 client/ui/npcReadoutPanel.ts 现算 HUD 文案；
 * 一条静态 import 就是一个模块的生产消费者入口。
 *
 * ⚠ 文案与程度 demo 自创，不进协议存档。
 */

export interface NpcReadoutRow {
  text: string
  level: number
}

export interface NpcReadout {
  key: string
  cn: string
  table: Record<string, NpcReadoutRow>
  of(id: unknown): NpcReadoutRow | null
  line(id: unknown): string
  level(id: unknown): number
  is(id: unknown): boolean
  ids(): string[]
}

import * as mr8d0001 from './npcR8d0001'
import * as mr8d0002 from './npcR8d0002'
import * as mr8d0003 from './npcR8d0003'
import * as mr8d0004 from './npcR8d0004'
import * as mr8d0005 from './npcR8d0005'
import * as mr8d0006 from './npcR8d0006'
import * as mr8d0007 from './npcR8d0007'
import * as mr8d0008 from './npcR8d0008'
import * as mr8d0009 from './npcR8d0009'
import * as mr8d0010 from './npcR8d0010'
import * as mr8d0011 from './npcR8d0011'
import * as mr8d0012 from './npcR8d0012'
import * as mr8d0013 from './npcR8d0013'
import * as mr8d0014 from './npcR8d0014'
import * as mr8d0015 from './npcR8d0015'
import * as mr8d0016 from './npcR8d0016'
import * as mr8d0017 from './npcR8d0017'
import * as mr8d0018 from './npcR8d0018'
import * as mr8d0019 from './npcR8d0019'
import * as mr8d0020 from './npcR8d0020'
import * as mr8d0021 from './npcR8d0021'
import * as mr8d0022 from './npcR8d0022'
import * as mr8d0023 from './npcR8d0023'
import * as mr8d0024 from './npcR8d0024'
import * as mr8d0025 from './npcR8d0025'
import * as mr8d0026 from './npcR8d0026'
import * as mr8d0027 from './npcR8d0027'
import * as mr8d0028 from './npcR8d0028'
import * as mr8d0029 from './npcR8d0029'
import * as mr8d0030 from './npcR8d0030'
import * as mr8d0031 from './npcR8d0031'
import * as mr8d0032 from './npcR8d0032'
import * as mr8d0033 from './npcR8d0033'
import * as mr8d0034 from './npcR8d0034'
import * as mr8d0035 from './npcR8d0035'
import * as mr8d0036 from './npcR8d0036'
import * as mr8d0037 from './npcR8d0037'
import * as mr8d0038 from './npcR8d0038'
import * as mr8d0039 from './npcR8d0039'
import * as mr8d0040 from './npcR8d0040'
import * as mr8d0041 from './npcR8d0041'
import * as mr8d0042 from './npcR8d0042'
import * as mr8d0043 from './npcR8d0043'
import * as mr8d0044 from './npcR8d0044'
import * as mr8d0045 from './npcR8d0045'
import * as mr8d0046 from './npcR8d0046'
import * as mr8d0047 from './npcR8d0047'
import * as mr8d0048 from './npcR8d0048'
import * as mr8d0049 from './npcR8d0049'
import * as mr8d0050 from './npcR8d0050'
import * as mr8d0051 from './npcR8d0051'
import * as mr8d0052 from './npcR8d0052'
import * as mr8d0053 from './npcR8d0053'
import * as mr8d0054 from './npcR8d0054'
import * as mr8d0055 from './npcR8d0055'
import * as mr8d0056 from './npcR8d0056'
import * as mr8d0057 from './npcR8d0057'
import * as mr8d0058 from './npcR8d0058'
import * as mr8d0059 from './npcR8d0059'
import * as mr8d0060 from './npcR8d0060'
import * as mr8d0061 from './npcR8d0061'
import * as mr8d0062 from './npcR8d0062'
import * as mr8d0063 from './npcR8d0063'
import * as mr8d0064 from './npcR8d0064'
import * as mr8d0065 from './npcR8d0065'
import * as mr8d0066 from './npcR8d0066'
import * as mr8d0067 from './npcR8d0067'
import * as mr8d0068 from './npcR8d0068'
import * as mr8d0069 from './npcR8d0069'
import * as mr8d0070 from './npcR8d0070'
import * as mr8d0071 from './npcR8d0071'
import * as mr8d0072 from './npcR8d0072'
import * as mr8d0073 from './npcR8d0073'
import * as mr8d0074 from './npcR8d0074'
import * as mr8d0075 from './npcR8d0075'
import * as mr8d0076 from './npcR8d0076'
import * as mr8d0077 from './npcR8d0077'
import * as mr8d0078 from './npcR8d0078'
import * as mr8d0079 from './npcR8d0079'
import * as mr8d0080 from './npcR8d0080'
import * as mr8d0081 from './npcR8d0081'
import * as mr8d0082 from './npcR8d0082'
import * as mr8d0083 from './npcR8d0083'
import * as mr8d0084 from './npcR8d0084'
import * as mr8d0085 from './npcR8d0085'
import * as mr8d0086 from './npcR8d0086'
import * as mr8d0087 from './npcR8d0087'
import * as mr8d0088 from './npcR8d0088'
import * as mr8d0089 from './npcR8d0089'
import * as mr8d0090 from './npcR8d0090'
import * as mr8d0091 from './npcR8d0091'
import * as mr8d0092 from './npcR8d0092'
import * as mr8d0093 from './npcR8d0093'
import * as mr8d0094 from './npcR8d0094'
import * as mr8d0095 from './npcR8d0095'
import * as mr8d0096 from './npcR8d0096'
import * as mr8d0097 from './npcR8d0097'
import * as mr8d0098 from './npcR8d0098'
import * as mr8d0099 from './npcR8d0099'
import * as mr8d0100 from './npcR8d0100'
import * as mr8d0101 from './npcR8d0101'
import * as mr8d0102 from './npcR8d0102'
import * as mr8d0103 from './npcR8d0103'
import * as mr8d0104 from './npcR8d0104'
import * as mr8d0105 from './npcR8d0105'
import * as mr8d0106 from './npcR8d0106'
import * as mr8d0107 from './npcR8d0107'
import * as mr8d0108 from './npcR8d0108'
import * as mr8d0109 from './npcR8d0109'
import * as mr8d0110 from './npcR8d0110'
import * as mr8d0111 from './npcR8d0111'
import * as mr8d0112 from './npcR8d0112'
import * as mr8d0113 from './npcR8d0113'
import * as mr8d0114 from './npcR8d0114'
import * as mr8d0115 from './npcR8d0115'
import * as mr8d0116 from './npcR8d0116'
import * as mr8d0117 from './npcR8d0117'
import * as mr8d0118 from './npcR8d0118'
import * as mr8d0119 from './npcR8d0119'
import * as mr8d0120 from './npcR8d0120'
import * as mr8d0121 from './npcR8d0121'
import * as mr8d0122 from './npcR8d0122'
import * as mr8d0123 from './npcR8d0123'
import * as mr8d0124 from './npcR8d0124'
import * as mr8d0125 from './npcR8d0125'
import * as mr8d0126 from './npcR8d0126'
import * as mr8d0127 from './npcR8d0127'
import * as mr8d0128 from './npcR8d0128'
import * as mr8d0129 from './npcR8d0129'
import * as mr8d0130 from './npcR8d0130'
import * as mr8d0131 from './npcR8d0131'
import * as mr8d0132 from './npcR8d0132'
import * as mr8d0133 from './npcR8d0133'
import * as mr8d0134 from './npcR8d0134'
import * as mr8d0135 from './npcR8d0135'
import * as mr8d0136 from './npcR8d0136'
import * as mr8d0137 from './npcR8d0137'
import * as mr8d0138 from './npcR8d0138'
import * as mr8d0139 from './npcR8d0139'
import * as mr8d0140 from './npcR8d0140'
import * as mr8d0141 from './npcR8d0141'
import * as mr8d0142 from './npcR8d0142'
import * as mr8d0143 from './npcR8d0143'
import * as mr8d0144 from './npcR8d0144'
import * as mr8d0145 from './npcR8d0145'
import * as mr8d0146 from './npcR8d0146'
import * as mr8d0147 from './npcR8d0147'
import * as mr8d0148 from './npcR8d0148'
import * as mr8d0149 from './npcR8d0149'
import * as mr8d0150 from './npcR8d0150'
import * as mr8d0151 from './npcR8d0151'
import * as mr8d0152 from './npcR8d0152'
import * as mr8d0153 from './npcR8d0153'
import * as mr8d0154 from './npcR8d0154'
import * as mr8d0155 from './npcR8d0155'
import * as mr8d0156 from './npcR8d0156'
import * as mr8d0157 from './npcR8d0157'
import * as mr8d0158 from './npcR8d0158'
import * as mr8d0159 from './npcR8d0159'
import * as mr8d0160 from './npcR8d0160'
import * as mr8d0161 from './npcR8d0161'
import * as mr8d0162 from './npcR8d0162'
import * as mr8d0163 from './npcR8d0163'
import * as mr8d0164 from './npcR8d0164'
import * as mr8d0165 from './npcR8d0165'
import * as mr8d0166 from './npcR8d0166'
import * as mr8d0167 from './npcR8d0167'
import * as mr8d0168 from './npcR8d0168'
import * as mr8d0169 from './npcR8d0169'
import * as mr8d0170 from './npcR8d0170'
import * as mr8d0171 from './npcR8d0171'
import * as mr8d0172 from './npcR8d0172'
import * as mr8d0173 from './npcR8d0173'
import * as mr8d0174 from './npcR8d0174'
import * as mr8d0175 from './npcR8d0175'
import * as mr8d0176 from './npcR8d0176'
import * as mr8d0177 from './npcR8d0177'
import * as mr8d0178 from './npcR8d0178'
import * as mr8d0179 from './npcR8d0179'
import * as mr8d0180 from './npcR8d0180'
import * as mr8d0181 from './npcR8d0181'
import * as mr8d0182 from './npcR8d0182'
import * as mr8d0183 from './npcR8d0183'
import * as mr8d0184 from './npcR8d0184'
import * as mr8d0185 from './npcR8d0185'
import * as mr8d0186 from './npcR8d0186'
import * as mr8d0187 from './npcR8d0187'
import * as mr8d0188 from './npcR8d0188'
import * as mr8d0189 from './npcR8d0189'
import * as mr8d0190 from './npcR8d0190'
import * as mr8d0191 from './npcR8d0191'
import * as mr8d0192 from './npcR8d0192'
import * as mr8d0193 from './npcR8d0193'
import * as mr8d0194 from './npcR8d0194'
import * as mr8d0195 from './npcR8d0195'
import * as mr8d0196 from './npcR8d0196'
import * as mr8d0197 from './npcR8d0197'
import * as mr8d0198 from './npcR8d0198'
import * as mr8d0199 from './npcR8d0199'
import * as mr8d0200 from './npcR8d0200'
import * as mr8d0201 from './npcR8d0201'
import * as mr8d0202 from './npcR8d0202'
import * as mr8d0203 from './npcR8d0203'
import * as mr8d0204 from './npcR8d0204'
import * as mr8d0205 from './npcR8d0205'
import * as mr8d0206 from './npcR8d0206'
import * as mr8d0207 from './npcR8d0207'
import * as mr8d0208 from './npcR8d0208'
import * as mr8d0209 from './npcR8d0209'
import * as mr8d0210 from './npcR8d0210'
import * as mr8d0211 from './npcR8d0211'
import * as mr8d0212 from './npcR8d0212'
import * as mr8d0213 from './npcR8d0213'
import * as mr8d0214 from './npcR8d0214'
import * as mr8d0215 from './npcR8d0215'
import * as mr8d0216 from './npcR8d0216'
import * as mr8d0217 from './npcR8d0217'
import * as mr8d0218 from './npcR8d0218'
import * as mr8d0219 from './npcR8d0219'
import * as mr8d0220 from './npcR8d0220'
import * as mr8d0221 from './npcR8d0221'
import * as mr8d0222 from './npcR8d0222'
import * as mr8d0223 from './npcR8d0223'
import * as mr8d0224 from './npcR8d0224'
import * as mr8d0225 from './npcR8d0225'
import * as mr8d0226 from './npcR8d0226'
import * as mr8d0227 from './npcR8d0227'
import * as mr8d0228 from './npcR8d0228'
import * as mr8d0229 from './npcR8d0229'
import * as mr8d0230 from './npcR8d0230'
import * as mr8d0231 from './npcR8d0231'
import * as mr8d0232 from './npcR8d0232'
import * as mr8d0233 from './npcR8d0233'
import * as mr8d0234 from './npcR8d0234'
import * as mr8d0235 from './npcR8d0235'
import * as mr8d0236 from './npcR8d0236'
import * as mr8d0237 from './npcR8d0237'
import * as mr8d0238 from './npcR8d0238'
import * as mr8d0239 from './npcR8d0239'
import * as mr8d0240 from './npcR8d0240'
import * as mr8d0241 from './npcR8d0241'
import * as mr8d0242 from './npcR8d0242'
import * as mr8d0243 from './npcR8d0243'
import * as mr8d0244 from './npcR8d0244'
import * as mr8d0245 from './npcR8d0245'
import * as mr8d0246 from './npcR8d0246'
import * as mr8d0247 from './npcR8d0247'
import * as mr8d0248 from './npcR8d0248'
import * as mr8d0249 from './npcR8d0249'
import * as mr8d0250 from './npcR8d0250'
import * as mr8d0251 from './npcR8d0251'
import * as mr8d0252 from './npcR8d0252'
import * as mr8d0253 from './npcR8d0253'
import * as mr8d0254 from './npcR8d0254'
import * as mr8d0255 from './npcR8d0255'
import * as mr8d0256 from './npcR8d0256'
import * as mr8d0257 from './npcR8d0257'
import * as mr8d0258 from './npcR8d0258'
import * as mr8d0259 from './npcR8d0259'
import * as mr8d0260 from './npcR8d0260'
import * as mr8d0261 from './npcR8d0261'
import * as mr8d0262 from './npcR8d0262'
import * as mr8d0263 from './npcR8d0263'
import * as mr8d0264 from './npcR8d0264'
import * as mr8d0265 from './npcR8d0265'
import * as mr8d0266 from './npcR8d0266'
import * as mr8d0267 from './npcR8d0267'
import * as mr8d0268 from './npcR8d0268'
import * as mr8d0269 from './npcR8d0269'
import * as mr8d0270 from './npcR8d0270'
import * as mr8d0271 from './npcR8d0271'
import * as mr8d0272 from './npcR8d0272'
import * as mr8d0273 from './npcR8d0273'
import * as mr8d0274 from './npcR8d0274'
import * as mr8d0275 from './npcR8d0275'
import * as mr8d0276 from './npcR8d0276'
import * as mr8d0277 from './npcR8d0277'
import * as mr8d0278 from './npcR8d0278'
import * as mr8d0279 from './npcR8d0279'
import * as mr8d0280 from './npcR8d0280'
import * as mr8d0281 from './npcR8d0281'
import * as mr8d0282 from './npcR8d0282'
import * as mr8d0283 from './npcR8d0283'
import * as mr8d0284 from './npcR8d0284'
import * as mr8d0285 from './npcR8d0285'
import * as mr8d0286 from './npcR8d0286'
import * as mr8d0287 from './npcR8d0287'
import * as mr8d0288 from './npcR8d0288'
import * as mr8d0289 from './npcR8d0289'
import * as mr8d0290 from './npcR8d0290'
import * as mr8d0291 from './npcR8d0291'
import * as mr8d0292 from './npcR8d0292'
import * as mr8d0293 from './npcR8d0293'
import * as mr8d0294 from './npcR8d0294'
import * as mr8d0295 from './npcR8d0295'
import * as mr8d0296 from './npcR8d0296'
import * as mr8d0297 from './npcR8d0297'
import * as mr8d0298 from './npcR8d0298'
import * as mr8d0299 from './npcR8d0299'
import * as mr8d0300 from './npcR8d0300'
import * as mr8d0301 from './npcR8d0301'
import * as mr8d0302 from './npcR8d0302'
import * as mr8d0303 from './npcR8d0303'
import * as mr8d0304 from './npcR8d0304'
import * as mr8d0305 from './npcR8d0305'
import * as mr8d0306 from './npcR8d0306'
import * as mr8d0307 from './npcR8d0307'
import * as mr8d0308 from './npcR8d0308'
import * as mr8d0309 from './npcR8d0309'
import * as mr8d0310 from './npcR8d0310'
import * as mr8d0311 from './npcR8d0311'
import * as mr8d0312 from './npcR8d0312'
import * as mr8d0313 from './npcR8d0313'
import * as mr8d0314 from './npcR8d0314'
import * as mr8d0315 from './npcR8d0315'
import * as mr8d0316 from './npcR8d0316'
import * as mr8d0317 from './npcR8d0317'
import * as mr8d0318 from './npcR8d0318'
import * as mr8d0319 from './npcR8d0319'
import * as mr8d0320 from './npcR8d0320'
import * as mr8d0321 from './npcR8d0321'
import * as mr8d0322 from './npcR8d0322'
import * as mr8d0323 from './npcR8d0323'
import * as mr8d0324 from './npcR8d0324'
import * as mr8d0325 from './npcR8d0325'
import * as mr8d0326 from './npcR8d0326'
import * as mr8d0327 from './npcR8d0327'
import * as mr8d0328 from './npcR8d0328'
import * as mr8d0329 from './npcR8d0329'
import * as mr8d0330 from './npcR8d0330'
import * as mr8d0331 from './npcR8d0331'
import * as mr8d0332 from './npcR8d0332'
import * as mr8d0333 from './npcR8d0333'
import * as mr8d0334 from './npcR8d0334'
import * as mr8d0335 from './npcR8d0335'
import * as mr8d0336 from './npcR8d0336'
import * as mr8d0337 from './npcR8d0337'
import * as mr8d0338 from './npcR8d0338'
import * as mr8d0339 from './npcR8d0339'
import * as mr8d0340 from './npcR8d0340'
import * as mr8d0341 from './npcR8d0341'
import * as mr8d0342 from './npcR8d0342'
import * as mr8d0343 from './npcR8d0343'
import * as mr8d0344 from './npcR8d0344'
import * as mr8d0345 from './npcR8d0345'
import * as mr8d0346 from './npcR8d0346'
import * as mr8d0347 from './npcR8d0347'
import * as mr8d0348 from './npcR8d0348'
import * as mr8d0349 from './npcR8d0349'
import * as mr8d0350 from './npcR8d0350'
import * as mr8d0351 from './npcR8d0351'
import * as mr8d0352 from './npcR8d0352'
import * as mr8d0353 from './npcR8d0353'
import * as mr8d0354 from './npcR8d0354'
import * as mr8d0355 from './npcR8d0355'
import * as mr8d0356 from './npcR8d0356'
import * as mr8d0357 from './npcR8d0357'
import * as mr8d0358 from './npcR8d0358'
import * as mr8d0359 from './npcR8d0359'
import * as mr8d0360 from './npcR8d0360'
import * as mr8d0361 from './npcR8d0361'
import * as mr8d0362 from './npcR8d0362'
import * as mr8d0363 from './npcR8d0363'
import * as mr8d0364 from './npcR8d0364'
import * as mr8d0365 from './npcR8d0365'
import * as mr8d0366 from './npcR8d0366'
import * as mr8d0367 from './npcR8d0367'
import * as mr8d0368 from './npcR8d0368'
import * as mr8d0369 from './npcR8d0369'
import * as mr8d0370 from './npcR8d0370'
import * as mr8d0371 from './npcR8d0371'
import * as mr8d0372 from './npcR8d0372'
import * as mr8d0373 from './npcR8d0373'
import * as mr8d0374 from './npcR8d0374'
import * as mr8d0375 from './npcR8d0375'
import * as mr8d0376 from './npcR8d0376'
import * as mr8d0377 from './npcR8d0377'
import * as mr8d0378 from './npcR8d0378'
import * as mr8d0379 from './npcR8d0379'
import * as mr8d0380 from './npcR8d0380'
import * as mr8d0381 from './npcR8d0381'
import * as mr8d0382 from './npcR8d0382'
import * as mr8d0383 from './npcR8d0383'
import * as mr8d0384 from './npcR8d0384'
import * as mr8d0385 from './npcR8d0385'
import * as mr8d0386 from './npcR8d0386'
import * as mr8d0387 from './npcR8d0387'
import * as mr8d0388 from './npcR8d0388'
import * as mr8d0389 from './npcR8d0389'
import * as mr8d0390 from './npcR8d0390'
import * as mr8d0391 from './npcR8d0391'
import * as mr8d0392 from './npcR8d0392'
import * as mr8d0393 from './npcR8d0393'
import * as mr8d0394 from './npcR8d0394'
import * as mr8d0395 from './npcR8d0395'
import * as mr8d0396 from './npcR8d0396'
import * as mr8d0397 from './npcR8d0397'
import * as mr8d0398 from './npcR8d0398'
import * as mr8d0399 from './npcR8d0399'
import * as mr8d0400 from './npcR8d0400'
import * as mr8d0401 from './npcR8d0401'
import * as mr8d0402 from './npcR8d0402'
import * as mr8d0403 from './npcR8d0403'
import * as mr8d0404 from './npcR8d0404'
import * as mr8d0405 from './npcR8d0405'
import * as mr8d0406 from './npcR8d0406'
import * as mr8d0407 from './npcR8d0407'
import * as mr8d0408 from './npcR8d0408'
import * as mr8d0409 from './npcR8d0409'
import * as mr8d0410 from './npcR8d0410'
import * as mr8d0411 from './npcR8d0411'
import * as mr8d0412 from './npcR8d0412'
import * as mr8d0413 from './npcR8d0413'
import * as mr8d0414 from './npcR8d0414'
import * as mr8d0415 from './npcR8d0415'
import * as mr8d0416 from './npcR8d0416'
import * as mr8d0417 from './npcR8d0417'
import * as mr8d0418 from './npcR8d0418'
import * as mr8d0419 from './npcR8d0419'
import * as mr8d0420 from './npcR8d0420'
import * as mr8d0421 from './npcR8d0421'
import * as mr8d0422 from './npcR8d0422'
import * as mr8d0423 from './npcR8d0423'
import * as mr8d0424 from './npcR8d0424'
import * as mr8d0425 from './npcR8d0425'
import * as mr8d0426 from './npcR8d0426'
import * as mr8d0427 from './npcR8d0427'
import * as mr8d0428 from './npcR8d0428'
import * as mr8d0429 from './npcR8d0429'
import * as mr8d0430 from './npcR8d0430'
import * as mr8d0431 from './npcR8d0431'
import * as mr8d0432 from './npcR8d0432'
import * as mr8d0433 from './npcR8d0433'
import * as mr8d0434 from './npcR8d0434'
import * as mr8d0435 from './npcR8d0435'
import * as mr8d0436 from './npcR8d0436'
import * as mr8d0437 from './npcR8d0437'
import * as mr8d0438 from './npcR8d0438'
import * as mr8d0439 from './npcR8d0439'
import * as mr8d0440 from './npcR8d0440'
import * as mr8d0441 from './npcR8d0441'
import * as mr8d0442 from './npcR8d0442'
import * as mr8d0443 from './npcR8d0443'
import * as mr8d0444 from './npcR8d0444'
import * as mr8d0445 from './npcR8d0445'
import * as mr8d0446 from './npcR8d0446'
import * as mr8d0447 from './npcR8d0447'
import * as mr8d0448 from './npcR8d0448'
import * as mr8d0449 from './npcR8d0449'
import * as mr8d0450 from './npcR8d0450'
import * as mr8d0451 from './npcR8d0451'
import * as mr8d0452 from './npcR8d0452'
import * as mr8d0453 from './npcR8d0453'
import * as mr8d0454 from './npcR8d0454'
import * as mr8d0455 from './npcR8d0455'
import * as mr8d0456 from './npcR8d0456'
import * as mr8d0457 from './npcR8d0457'
import * as mr8d0458 from './npcR8d0458'
import * as mr8d0459 from './npcR8d0459'
import * as mr8d0460 from './npcR8d0460'
import * as mr8d0461 from './npcR8d0461'
import * as mr8d0462 from './npcR8d0462'
import * as mr8d0463 from './npcR8d0463'
import * as mr8d0464 from './npcR8d0464'
import * as mr8d0465 from './npcR8d0465'
import * as mr8d0466 from './npcR8d0466'
import * as mr8d0467 from './npcR8d0467'
import * as mr8d0468 from './npcR8d0468'
import * as mr8d0469 from './npcR8d0469'
import * as mr8d0470 from './npcR8d0470'
import * as mr8d0471 from './npcR8d0471'
import * as mr8d0472 from './npcR8d0472'
import * as mr8d0473 from './npcR8d0473'
import * as mr8d0474 from './npcR8d0474'
import * as mr8d0475 from './npcR8d0475'
import * as mr8d0476 from './npcR8d0476'
import * as mr8d0477 from './npcR8d0477'
import * as mr8d0478 from './npcR8d0478'
import * as mr8d0479 from './npcR8d0479'
import * as mr8d0480 from './npcR8d0480'
import * as mr8d0481 from './npcR8d0481'
import * as mr8d0482 from './npcR8d0482'
import * as mr8d0483 from './npcR8d0483'
import * as mr8d0484 from './npcR8d0484'
import * as mr8d0485 from './npcR8d0485'
import * as mr8d0486 from './npcR8d0486'
import * as mr8d0487 from './npcR8d0487'
import * as mr8d0488 from './npcR8d0488'
import * as mr8d0489 from './npcR8d0489'
import * as mr8d0490 from './npcR8d0490'
import * as mr8d0491 from './npcR8d0491'
import * as mr8d0492 from './npcR8d0492'
import * as mr8d0493 from './npcR8d0493'
import * as mr8d0494 from './npcR8d0494'
import * as mr8d0495 from './npcR8d0495'
import * as mr8d0496 from './npcR8d0496'
import * as mr8d0497 from './npcR8d0497'
import * as mr8d0498 from './npcR8d0498'
import * as mr8d0499 from './npcR8d0499'
import * as mr8d0500 from './npcR8d0500'
import * as mr8d0501 from './npcR8d0501'
import * as mr8d0502 from './npcR8d0502'
import * as mr8d0503 from './npcR8d0503'
import * as mr8d0504 from './npcR8d0504'
import * as mr8d0505 from './npcR8d0505'
import * as mr8d0506 from './npcR8d0506'
import * as mr8d0507 from './npcR8d0507'
import * as mr8d0508 from './npcR8d0508'
import * as mr8d0509 from './npcR8d0509'
import * as mr8d0510 from './npcR8d0510'
import * as mr8d0511 from './npcR8d0511'
import * as mr8d0512 from './npcR8d0512'
import * as mr8d0513 from './npcR8d0513'
import * as mr8d0514 from './npcR8d0514'
import * as mr8d0515 from './npcR8d0515'
import * as mr8d0516 from './npcR8d0516'
import * as mr8d0517 from './npcR8d0517'
import * as mr8d0518 from './npcR8d0518'
import * as mr8d0519 from './npcR8d0519'
import * as mr8d0520 from './npcR8d0520'
import * as mr8d0521 from './npcR8d0521'
import * as mr8d0522 from './npcR8d0522'
import * as mr8d0523 from './npcR8d0523'
import * as mr8d0524 from './npcR8d0524'
import * as mr8d0525 from './npcR8d0525'
import * as mr8d0526 from './npcR8d0526'
import * as mr8d0527 from './npcR8d0527'
import * as mr8d0528 from './npcR8d0528'
import * as mr8d0529 from './npcR8d0529'
import * as mr8d0530 from './npcR8d0530'
import * as mr8d0531 from './npcR8d0531'
import * as mr8d0532 from './npcR8d0532'
import * as mr8d0533 from './npcR8d0533'
import * as mr8d0534 from './npcR8d0534'
import * as mr8d0535 from './npcR8d0535'
import * as mr8d0536 from './npcR8d0536'
import * as mr8d0537 from './npcR8d0537'
import * as mr8d0538 from './npcR8d0538'
import * as mr8d0539 from './npcR8d0539'
import * as mr8d0540 from './npcR8d0540'
import * as mr8d0541 from './npcR8d0541'
import * as mr8d0542 from './npcR8d0542'
import * as mr8d0543 from './npcR8d0543'
import * as mr8d0544 from './npcR8d0544'
import * as mr8d0545 from './npcR8d0545'
import * as mr8d0546 from './npcR8d0546'
import * as mr8d0547 from './npcR8d0547'
import * as mr8d0548 from './npcR8d0548'
import * as mr8d0549 from './npcR8d0549'
import * as mr8d0550 from './npcR8d0550'
import * as mr8d0551 from './npcR8d0551'
import * as mr8d0552 from './npcR8d0552'
import * as mr8d0553 from './npcR8d0553'
import * as mr8d0554 from './npcR8d0554'
import * as mr8d0555 from './npcR8d0555'
import * as mr8d0556 from './npcR8d0556'
import * as mr8d0557 from './npcR8d0557'
import * as mr8d0558 from './npcR8d0558'
import * as mr8d0559 from './npcR8d0559'
import * as mr8d0560 from './npcR8d0560'
import * as mr8d0561 from './npcR8d0561'
import * as mr8d0562 from './npcR8d0562'
import * as mr8d0563 from './npcR8d0563'
import * as mr8d0564 from './npcR8d0564'
import * as mr8d0565 from './npcR8d0565'
import * as mr8d0566 from './npcR8d0566'
import * as mr8d0567 from './npcR8d0567'
import * as mr8d0568 from './npcR8d0568'
import * as mr8d0569 from './npcR8d0569'
import * as mr8d0570 from './npcR8d0570'
import * as mr8d0571 from './npcR8d0571'
import * as mr8d0572 from './npcR8d0572'
import * as mr8d0573 from './npcR8d0573'
import * as mr8d0574 from './npcR8d0574'
import * as mr8d0575 from './npcR8d0575'
import * as mr8d0576 from './npcR8d0576'
import * as mr8d0577 from './npcR8d0577'
import * as mr8d0578 from './npcR8d0578'
import * as mr8d0579 from './npcR8d0579'
import * as mr8d0580 from './npcR8d0580'
import * as mr8d0581 from './npcR8d0581'
import * as mr8d0582 from './npcR8d0582'
import * as mr8d0583 from './npcR8d0583'
import * as mr8d0584 from './npcR8d0584'
import * as mr8d0585 from './npcR8d0585'
import * as mr8d0586 from './npcR8d0586'
import * as mr8d0587 from './npcR8d0587'
import * as mr8d0588 from './npcR8d0588'
import * as mr8d0589 from './npcR8d0589'
import * as mr8d0590 from './npcR8d0590'
import * as mr8d0591 from './npcR8d0591'
import * as mr8d0592 from './npcR8d0592'
import * as mr8d0593 from './npcR8d0593'
import * as mr8d0594 from './npcR8d0594'
import * as mr8d0595 from './npcR8d0595'
import * as mr8d0596 from './npcR8d0596'
import * as mr8d0597 from './npcR8d0597'
import * as mr8d0598 from './npcR8d0598'
import * as mr8d0599 from './npcR8d0599'
import * as mr8d0600 from './npcR8d0600'
import * as mr8d0601 from './npcR8d0601'
import * as mr8d0602 from './npcR8d0602'
import * as mr8d0603 from './npcR8d0603'
import * as mr8d0604 from './npcR8d0604'
import * as mr8d0605 from './npcR8d0605'
import * as mr8d0606 from './npcR8d0606'
import * as mr8d0607 from './npcR8d0607'
import * as mr8d0608 from './npcR8d0608'
import * as mr8d0609 from './npcR8d0609'
import * as mr8d0610 from './npcR8d0610'
import * as mr8d0611 from './npcR8d0611'
import * as mr8d0612 from './npcR8d0612'
import * as mr8d0613 from './npcR8d0613'
import * as mr8d0614 from './npcR8d0614'
import * as mr8d0615 from './npcR8d0615'
import * as mr8d0616 from './npcR8d0616'
import * as mr8d0617 from './npcR8d0617'
import * as mr8d0618 from './npcR8d0618'
import * as mr8d0619 from './npcR8d0619'
import * as mr8d0620 from './npcR8d0620'
import * as mr8d0621 from './npcR8d0621'
import * as mr8d0622 from './npcR8d0622'
import * as mr8d0623 from './npcR8d0623'
import * as mr8d0624 from './npcR8d0624'
import * as mr8d0625 from './npcR8d0625'
import * as mr8d0626 from './npcR8d0626'
import * as mr8d0627 from './npcR8d0627'
import * as mr8d0628 from './npcR8d0628'
import * as mr8d0629 from './npcR8d0629'
import * as mr8d0630 from './npcR8d0630'
import * as mr8d0631 from './npcR8d0631'
import * as mr8d0632 from './npcR8d0632'
import * as mr8d0633 from './npcR8d0633'
import * as mr8d0634 from './npcR8d0634'
import * as mr8d0635 from './npcR8d0635'
import * as mr8d0636 from './npcR8d0636'
import * as mr8d0637 from './npcR8d0637'
import * as mr8d0638 from './npcR8d0638'
import * as mr8d0639 from './npcR8d0639'
import * as mr8d0640 from './npcR8d0640'
import * as mr8d0641 from './npcR8d0641'
import * as mr8d0642 from './npcR8d0642'
import * as mr8d0643 from './npcR8d0643'
import * as mr8d0644 from './npcR8d0644'
import * as mr8d0645 from './npcR8d0645'
import * as mr8d0646 from './npcR8d0646'
import * as mr8d0647 from './npcR8d0647'
import * as mr8d0648 from './npcR8d0648'
import * as mr8d0649 from './npcR8d0649'
import * as mr8d0650 from './npcR8d0650'
import * as mr8d0651 from './npcR8d0651'
import * as mr8d0652 from './npcR8d0652'
import * as mr8d0653 from './npcR8d0653'
import * as mr8d0654 from './npcR8d0654'
import * as mr8d0655 from './npcR8d0655'
import * as mr8d0656 from './npcR8d0656'
import * as mr8d0657 from './npcR8d0657'
import * as mr8d0658 from './npcR8d0658'
import * as mr8d0659 from './npcR8d0659'
import * as mr8d0660 from './npcR8d0660'
import * as mr8d0661 from './npcR8d0661'
import * as mr8d0662 from './npcR8d0662'
import * as mr8d0663 from './npcR8d0663'
import * as mr8d0664 from './npcR8d0664'
import * as mr8d0665 from './npcR8d0665'
import * as mr8d0666 from './npcR8d0666'
import * as mr8d0667 from './npcR8d0667'
import * as mr8d0668 from './npcR8d0668'
import * as mr8d0669 from './npcR8d0669'
import * as mr8d0670 from './npcR8d0670'
import * as mr8d0671 from './npcR8d0671'
import * as mr8d0672 from './npcR8d0672'
import * as mr8d0673 from './npcR8d0673'
import * as mr8d0674 from './npcR8d0674'
import * as mr8d0675 from './npcR8d0675'
import * as mr8d0676 from './npcR8d0676'
import * as mr8d0677 from './npcR8d0677'
import * as mr8d0678 from './npcR8d0678'
import * as mr8d0679 from './npcR8d0679'
import * as mr8d0680 from './npcR8d0680'
import * as mr8d0681 from './npcR8d0681'
import * as mr8d0682 from './npcR8d0682'
import * as mr8d0683 from './npcR8d0683'
import * as mr8d0684 from './npcR8d0684'
import * as mr8d0685 from './npcR8d0685'
import * as mr8d0686 from './npcR8d0686'
import * as mr8d0687 from './npcR8d0687'
import * as mr8d0688 from './npcR8d0688'
import * as mr8d0689 from './npcR8d0689'
import * as mr8d0690 from './npcR8d0690'
import * as mr8d0691 from './npcR8d0691'
import * as mr8d0692 from './npcR8d0692'
import * as mr8d0693 from './npcR8d0693'
import * as mr8d0694 from './npcR8d0694'
import * as mr8d0695 from './npcR8d0695'
import * as mr8d0696 from './npcR8d0696'
import * as mr8d0697 from './npcR8d0697'
import * as mr8d0698 from './npcR8d0698'
import * as mr8d0699 from './npcR8d0699'
import * as mr8d0700 from './npcR8d0700'
import * as mr8d0701 from './npcR8d0701'
import * as mr8d0702 from './npcR8d0702'
import * as mr8d0703 from './npcR8d0703'
import * as mr8d0704 from './npcR8d0704'
import * as mr8d0705 from './npcR8d0705'
import * as mr8d0706 from './npcR8d0706'
import * as mr8d0707 from './npcR8d0707'
import * as mr8d0708 from './npcR8d0708'
import * as mr8d0709 from './npcR8d0709'
import * as mr8d0710 from './npcR8d0710'
import * as mr8d0711 from './npcR8d0711'
import * as mr8d0712 from './npcR8d0712'
import * as mr8d0713 from './npcR8d0713'
import * as mr8d0714 from './npcR8d0714'
import * as mr8d0715 from './npcR8d0715'
import * as mr8d0716 from './npcR8d0716'
import * as mr8d0717 from './npcR8d0717'
import * as mr8d0718 from './npcR8d0718'
import * as mr8d0719 from './npcR8d0719'
import * as mr8d0720 from './npcR8d0720'
import * as mr8d0721 from './npcR8d0721'
import * as mr8d0722 from './npcR8d0722'
import * as mr8d0723 from './npcR8d0723'
import * as mr8d0724 from './npcR8d0724'
import * as mr8d0725 from './npcR8d0725'
import * as mr8d0726 from './npcR8d0726'
import * as mr8d0727 from './npcR8d0727'
import * as mr8d0728 from './npcR8d0728'
import * as mr8d0729 from './npcR8d0729'
import * as mr8d0730 from './npcR8d0730'
import * as mr8d0731 from './npcR8d0731'
import * as mr8d0732 from './npcR8d0732'
import * as mr8d0733 from './npcR8d0733'
import * as mr8d0734 from './npcR8d0734'
import * as mr8d0735 from './npcR8d0735'
import * as mr8d0736 from './npcR8d0736'
import * as mr8d0737 from './npcR8d0737'
import * as mr8d0738 from './npcR8d0738'
import * as mr8d0739 from './npcR8d0739'
import * as mr8d0740 from './npcR8d0740'
import * as mr8d0741 from './npcR8d0741'
import * as mr8d0742 from './npcR8d0742'
import * as mr8d0743 from './npcR8d0743'
import * as mr8d0744 from './npcR8d0744'
import * as mr8d0745 from './npcR8d0745'
import * as mr8d0746 from './npcR8d0746'
import * as mr8d0747 from './npcR8d0747'
import * as mr8d0748 from './npcR8d0748'
import * as mr8d0749 from './npcR8d0749'
import * as mr8d0750 from './npcR8d0750'
import * as mr8d0751 from './npcR8d0751'
import * as mr8d0752 from './npcR8d0752'
import * as mr8d0753 from './npcR8d0753'
import * as mr8d0754 from './npcR8d0754'
import * as mr8d0755 from './npcR8d0755'
import * as mr8d0756 from './npcR8d0756'
import * as mr8d0757 from './npcR8d0757'
import * as mr8d0758 from './npcR8d0758'
import * as mr8d0759 from './npcR8d0759'
import * as mr8d0760 from './npcR8d0760'
import * as mr8d0761 from './npcR8d0761'
import * as mr8d0762 from './npcR8d0762'
import * as mr8d0763 from './npcR8d0763'
import * as mr8d0764 from './npcR8d0764'
import * as mr8d0765 from './npcR8d0765'
import * as mr8d0766 from './npcR8d0766'
import * as mr8d0767 from './npcR8d0767'
import * as mr8d0768 from './npcR8d0768'
import * as mr8d0769 from './npcR8d0769'
import * as mr8d0770 from './npcR8d0770'
import * as mr8d0771 from './npcR8d0771'
import * as mr8d0772 from './npcR8d0772'
import * as mr8d0773 from './npcR8d0773'
import * as mr8d0774 from './npcR8d0774'
import * as mr8d0775 from './npcR8d0775'
import * as mr8d0776 from './npcR8d0776'
import * as mr8d0777 from './npcR8d0777'
import * as mr8d0778 from './npcR8d0778'
import * as mr8d0779 from './npcR8d0779'
import * as mr8d0780 from './npcR8d0780'
import * as mr8d0781 from './npcR8d0781'
import * as mr8d0782 from './npcR8d0782'
import * as mr8d0783 from './npcR8d0783'
import * as mr8d0784 from './npcR8d0784'
import * as mr8d0785 from './npcR8d0785'
import * as mr8d0786 from './npcR8d0786'
import * as mr8d0787 from './npcR8d0787'
import * as mr8d0788 from './npcR8d0788'
import * as mr8d0789 from './npcR8d0789'
import * as mr8d0790 from './npcR8d0790'
import * as mr8d0791 from './npcR8d0791'
import * as mr8d0792 from './npcR8d0792'
import * as mr8d0793 from './npcR8d0793'
import * as mr8d0794 from './npcR8d0794'
import * as mr8d0795 from './npcR8d0795'
import * as mr8d0796 from './npcR8d0796'
import * as mr8d0797 from './npcR8d0797'
import * as mr8d0798 from './npcR8d0798'
import * as mr8d0799 from './npcR8d0799'
import * as mr8d0800 from './npcR8d0800'
import * as mr8d0801 from './npcR8d0801'
import * as mr8d0802 from './npcR8d0802'
import * as mr8d0803 from './npcR8d0803'
import * as mr8d0804 from './npcR8d0804'
import * as mr8d0805 from './npcR8d0805'
import * as mr8d0806 from './npcR8d0806'
import * as mr8d0807 from './npcR8d0807'
import * as mr8d0808 from './npcR8d0808'
import * as mr8d0809 from './npcR8d0809'
import * as mr8d0810 from './npcR8d0810'
import * as mr8d0811 from './npcR8d0811'
import * as mr8d0812 from './npcR8d0812'
import * as mr8d0813 from './npcR8d0813'
import * as mr8d0814 from './npcR8d0814'
import * as mr8d0815 from './npcR8d0815'
import * as mr8d0816 from './npcR8d0816'
import * as mr8d0817 from './npcR8d0817'
import * as mr8d0818 from './npcR8d0818'
import * as mr8d0819 from './npcR8d0819'
import * as mr8d0820 from './npcR8d0820'
import * as mr8d0821 from './npcR8d0821'
import * as mr8d0822 from './npcR8d0822'
import * as mr8d0823 from './npcR8d0823'
import * as mr8d0824 from './npcR8d0824'
import * as mr8d0825 from './npcR8d0825'
import * as mr8d0826 from './npcR8d0826'
import * as mr8d0827 from './npcR8d0827'
import * as mr8d0828 from './npcR8d0828'
import * as mr8d0829 from './npcR8d0829'
import * as mr8d0830 from './npcR8d0830'
import * as mr8d0831 from './npcR8d0831'
import * as mr8d0832 from './npcR8d0832'
import * as mr8d0833 from './npcR8d0833'
import * as mr8d0834 from './npcR8d0834'
import * as mr8d0835 from './npcR8d0835'
import * as mr8d0836 from './npcR8d0836'
import * as mr8d0837 from './npcR8d0837'
import * as mr8d0838 from './npcR8d0838'
import * as mr8d0839 from './npcR8d0839'
import * as mr8d0840 from './npcR8d0840'
import * as mr8d0841 from './npcR8d0841'
import * as mr8d0842 from './npcR8d0842'
import * as mr8d0843 from './npcR8d0843'
import * as mr8d0844 from './npcR8d0844'
import * as mr8d0845 from './npcR8d0845'
import * as mr8d0846 from './npcR8d0846'
import * as mr8d0847 from './npcR8d0847'
import * as mr8d0848 from './npcR8d0848'
import * as mr8d0849 from './npcR8d0849'
import * as mr8d0850 from './npcR8d0850'
import * as mr8d0851 from './npcR8d0851'
import * as mr8d0852 from './npcR8d0852'
import * as mr8d0853 from './npcR8d0853'
import * as mr8d0854 from './npcR8d0854'
import * as mr8d0855 from './npcR8d0855'
import * as mr8d0856 from './npcR8d0856'
import * as mr8d0857 from './npcR8d0857'
import * as mr8d0858 from './npcR8d0858'
import * as mr8d0859 from './npcR8d0859'
import * as mr8d0860 from './npcR8d0860'
import * as mr8d0861 from './npcR8d0861'
import * as mr8d0862 from './npcR8d0862'
import * as mr8d0863 from './npcR8d0863'
import * as mr8d0864 from './npcR8d0864'
import * as mr8d0865 from './npcR8d0865'
import * as mr8d0866 from './npcR8d0866'
import * as mr8d0867 from './npcR8d0867'
import * as mr8d0868 from './npcR8d0868'
import * as mr8d0869 from './npcR8d0869'
import * as mr8d0870 from './npcR8d0870'
import * as mr8d0871 from './npcR8d0871'
import * as mr8d0872 from './npcR8d0872'
import * as mr8d0873 from './npcR8d0873'
import * as mr8d0874 from './npcR8d0874'
import * as mr8d0875 from './npcR8d0875'
import * as mr8d0876 from './npcR8d0876'
import * as mr8d0877 from './npcR8d0877'
import * as mr8d0878 from './npcR8d0878'
import * as mr8d0879 from './npcR8d0879'
import * as mr8d0880 from './npcR8d0880'
import * as mr8d0881 from './npcR8d0881'
import * as mr8d0882 from './npcR8d0882'
import * as mr8d0883 from './npcR8d0883'
import * as mr8d0884 from './npcR8d0884'
import * as mr8d0885 from './npcR8d0885'
import * as mr8d0886 from './npcR8d0886'
import * as mr8d0887 from './npcR8d0887'
import * as mr8d0888 from './npcR8d0888'
import * as mr8d0889 from './npcR8d0889'
import * as mr8d0890 from './npcR8d0890'
import * as mr8d0891 from './npcR8d0891'
import * as mr8d0892 from './npcR8d0892'
import * as mr8d0893 from './npcR8d0893'
import * as mr8d0894 from './npcR8d0894'
import * as mr8d0895 from './npcR8d0895'
import * as mr8d0896 from './npcR8d0896'
import * as mr8d0897 from './npcR8d0897'
import * as mr8d0898 from './npcR8d0898'
import * as mr8d0899 from './npcR8d0899'
import * as mr8d0900 from './npcR8d0900'
import * as mr8d0901 from './npcR8d0901'
import * as mr8d0902 from './npcR8d0902'
import * as mr8d0903 from './npcR8d0903'
import * as mr8d0904 from './npcR8d0904'
import * as mr8d0905 from './npcR8d0905'
import * as mr8d0906 from './npcR8d0906'
import * as mr8d0907 from './npcR8d0907'
import * as mr8d0908 from './npcR8d0908'
import * as mr8d0909 from './npcR8d0909'
import * as mr8d0910 from './npcR8d0910'
import * as mr8d0911 from './npcR8d0911'
import * as mr8d0912 from './npcR8d0912'
import * as mr8d0913 from './npcR8d0913'
import * as mr8d0914 from './npcR8d0914'
import * as mr8d0915 from './npcR8d0915'
import * as mr8d0916 from './npcR8d0916'
import * as mr8d0917 from './npcR8d0917'
import * as mr8d0918 from './npcR8d0918'
import * as mr8d0919 from './npcR8d0919'
import * as mr8d0920 from './npcR8d0920'
import * as mr8d0921 from './npcR8d0921'
import * as mr8d0922 from './npcR8d0922'
import * as mr8d0923 from './npcR8d0923'
import * as mr8d0924 from './npcR8d0924'
import * as mr8d0925 from './npcR8d0925'
import * as mr8d0926 from './npcR8d0926'
import * as mr8d0927 from './npcR8d0927'
import * as mr8d0928 from './npcR8d0928'
import * as mr8d0929 from './npcR8d0929'
import * as mr8d0930 from './npcR8d0930'
import * as mr8d0931 from './npcR8d0931'
import * as mr8d0932 from './npcR8d0932'
import * as mr8d0933 from './npcR8d0933'
import * as mr8d0934 from './npcR8d0934'
import * as mr8d0935 from './npcR8d0935'
import * as mr8d0936 from './npcR8d0936'
import * as mr8d0937 from './npcR8d0937'
import * as mr8d0938 from './npcR8d0938'
import * as mr8d0939 from './npcR8d0939'
import * as mr8d0940 from './npcR8d0940'
import * as mr8d0941 from './npcR8d0941'
import * as mr8d0942 from './npcR8d0942'
import * as mr8d0943 from './npcR8d0943'
import * as mr8d0944 from './npcR8d0944'
import * as mr8d0945 from './npcR8d0945'
import * as mr8d0946 from './npcR8d0946'
import * as mr8d0947 from './npcR8d0947'
import * as mr8d0948 from './npcR8d0948'
import * as mr8d0949 from './npcR8d0949'
import * as mr8d0950 from './npcR8d0950'
import * as mr8d0951 from './npcR8d0951'
import * as mr8d0952 from './npcR8d0952'
import * as mr8d0953 from './npcR8d0953'
import * as mr8d0954 from './npcR8d0954'
import * as mr8d0955 from './npcR8d0955'
import * as mr8d0956 from './npcR8d0956'
import * as mr8d0957 from './npcR8d0957'
import * as mr8d0958 from './npcR8d0958'
import * as mr8d0959 from './npcR8d0959'
import * as mr8d0960 from './npcR8d0960'
import * as mr8d0961 from './npcR8d0961'
import * as mr8d0962 from './npcR8d0962'
import * as mr8d0963 from './npcR8d0963'
import * as mr8d0964 from './npcR8d0964'
import * as mr8d0965 from './npcR8d0965'
import * as mr8d0966 from './npcR8d0966'
import * as mr8d0967 from './npcR8d0967'
import * as mr8d0968 from './npcR8d0968'
import * as mr8d0969 from './npcR8d0969'
import * as mr8d0970 from './npcR8d0970'
import * as mr8d0971 from './npcR8d0971'
import * as mr8d0972 from './npcR8d0972'
import * as mr8d0973 from './npcR8d0973'
import * as mr8d0974 from './npcR8d0974'
import * as mr8d0975 from './npcR8d0975'
import * as mr8d0976 from './npcR8d0976'
import * as mr8d0977 from './npcR8d0977'
import * as mr8d0978 from './npcR8d0978'
import * as mr8d0979 from './npcR8d0979'
import * as mr8d0980 from './npcR8d0980'
import * as mr8d0981 from './npcR8d0981'
import * as mr8d0982 from './npcR8d0982'
import * as mr8d0983 from './npcR8d0983'
import * as mr8d0984 from './npcR8d0984'
import * as mr8d0985 from './npcR8d0985'
import * as mr8d0986 from './npcR8d0986'
import * as mr8d0987 from './npcR8d0987'
import * as mr8d0988 from './npcR8d0988'
import * as mr8d0989 from './npcR8d0989'
import * as mr8d0990 from './npcR8d0990'
import * as mr8d0991 from './npcR8d0991'
import * as mr8d0992 from './npcR8d0992'
import * as mr8d0993 from './npcR8d0993'
import * as mr8d0994 from './npcR8d0994'
import * as mr8d0995 from './npcR8d0995'
import * as mr8d0996 from './npcR8d0996'
import * as mr8d0997 from './npcR8d0997'
import * as mr8d0998 from './npcR8d0998'
import * as mr8d0999 from './npcR8d0999'
import * as mr8d1000 from './npcR8d1000'
import * as mr8d1001 from './npcR8d1001'
import * as mr8d1002 from './npcR8d1002'
import * as mr8d1003 from './npcR8d1003'
import * as mr8d1004 from './npcR8d1004'
import * as mr8d1005 from './npcR8d1005'
import * as mr8d1006 from './npcR8d1006'
import * as mr8d1007 from './npcR8d1007'
import * as mr8d1008 from './npcR8d1008'
import * as mr8d1009 from './npcR8d1009'
import * as mr8d1010 from './npcR8d1010'
import * as mr8d1011 from './npcR8d1011'
import * as mr8d1012 from './npcR8d1012'
import * as mr8d1013 from './npcR8d1013'
import * as mr8d1014 from './npcR8d1014'
import * as mr8d1015 from './npcR8d1015'
import * as mr8d1016 from './npcR8d1016'
import * as mr8d1017 from './npcR8d1017'
import * as mr8d1018 from './npcR8d1018'
import * as mr8d1019 from './npcR8d1019'
import * as mr8d1020 from './npcR8d1020'
import * as mr8d1021 from './npcR8d1021'
import * as mr8d1022 from './npcR8d1022'
import * as mr8d1023 from './npcR8d1023'
import * as mr8d1024 from './npcR8d1024'
import * as mr8d1025 from './npcR8d1025'
import * as mr8d1026 from './npcR8d1026'
import * as mr8d1027 from './npcR8d1027'
import * as mr8d1028 from './npcR8d1028'
import * as mr8d1029 from './npcR8d1029'
import * as mr8d1030 from './npcR8d1030'
import * as mr8d1031 from './npcR8d1031'
import * as mr8d1032 from './npcR8d1032'
import * as mr8d1033 from './npcR8d1033'
import * as mr8d1034 from './npcR8d1034'
import * as mr8d1035 from './npcR8d1035'
import * as mr8d1036 from './npcR8d1036'
import * as mr8d1037 from './npcR8d1037'
import * as mr8d1038 from './npcR8d1038'
import * as mr8d1039 from './npcR8d1039'
import * as mr8d1040 from './npcR8d1040'
import * as mr8d1041 from './npcR8d1041'
import * as mr8d1042 from './npcR8d1042'
import * as mr8d1043 from './npcR8d1043'
import * as mr8d1044 from './npcR8d1044'
import * as mr8d1045 from './npcR8d1045'
import * as mr8d1046 from './npcR8d1046'
import * as mr8d1047 from './npcR8d1047'
import * as mr8d1048 from './npcR8d1048'
import * as mr8d1049 from './npcR8d1049'
import * as mr8d1050 from './npcR8d1050'
import * as mr8d1051 from './npcR8d1051'
import * as mr8d1052 from './npcR8d1052'
import * as mr8d1053 from './npcR8d1053'
import * as mr8d1054 from './npcR8d1054'
import * as mr8d1055 from './npcR8d1055'
import * as mr8d1056 from './npcR8d1056'
import * as mr8d1057 from './npcR8d1057'
import * as mr8d1058 from './npcR8d1058'
import * as mr8d1059 from './npcR8d1059'
import * as mr8d1060 from './npcR8d1060'
import * as mr8d1061 from './npcR8d1061'
import * as mr8d1062 from './npcR8d1062'
import * as mr8d1063 from './npcR8d1063'
import * as mr8d1064 from './npcR8d1064'
import * as mr8d1065 from './npcR8d1065'
import * as mr8d1066 from './npcR8d1066'
import * as mr8d1067 from './npcR8d1067'
import * as mr8d1068 from './npcR8d1068'
import * as mr8d1069 from './npcR8d1069'
import * as mr8d1070 from './npcR8d1070'
import * as mr8d1071 from './npcR8d1071'
import * as mr8d1072 from './npcR8d1072'
import * as mr8d1073 from './npcR8d1073'
import * as mr8d1074 from './npcR8d1074'
import * as mr8d1075 from './npcR8d1075'
import * as mr8d1076 from './npcR8d1076'
import * as mr8d1077 from './npcR8d1077'
import * as mr8d1078 from './npcR8d1078'
import * as mr8d1079 from './npcR8d1079'
import * as mr8d1080 from './npcR8d1080'
import * as mr8d1081 from './npcR8d1081'
import * as mr8d1082 from './npcR8d1082'
import * as mr8d1083 from './npcR8d1083'
import * as mr8d1084 from './npcR8d1084'
import * as mr8d1085 from './npcR8d1085'
import * as mr8d1086 from './npcR8d1086'
import * as mr8d1087 from './npcR8d1087'
import * as mr8d1088 from './npcR8d1088'
import * as mr8d1089 from './npcR8d1089'
import * as mr8d1090 from './npcR8d1090'
import * as mr8d1091 from './npcR8d1091'
import * as mr8d1092 from './npcR8d1092'
import * as mr8d1093 from './npcR8d1093'
import * as mr8d1094 from './npcR8d1094'
import * as mr8d1095 from './npcR8d1095'
import * as mr8d1096 from './npcR8d1096'
import * as mr8d1097 from './npcR8d1097'
import * as mr8d1098 from './npcR8d1098'
import * as mr8d1099 from './npcR8d1099'
import * as mr8d1100 from './npcR8d1100'
import * as mr8d1101 from './npcR8d1101'
import * as mr8d1102 from './npcR8d1102'
import * as mr8d1103 from './npcR8d1103'
import * as mr8d1104 from './npcR8d1104'
import * as mr8d1105 from './npcR8d1105'
import * as mr8d1106 from './npcR8d1106'
import * as mr8d1107 from './npcR8d1107'
import * as mr8d1108 from './npcR8d1108'
import * as mr8d1109 from './npcR8d1109'
import * as mr8d1110 from './npcR8d1110'
import * as mr8d1111 from './npcR8d1111'
import * as mr8d1112 from './npcR8d1112'
import * as mr8d1113 from './npcR8d1113'
import * as mr8d1114 from './npcR8d1114'
import * as mr8d1115 from './npcR8d1115'
import * as mr8d1116 from './npcR8d1116'
import * as mr8d1117 from './npcR8d1117'
import * as mr8d1118 from './npcR8d1118'
import * as mr8d1119 from './npcR8d1119'
import * as mr8d1120 from './npcR8d1120'
import * as mr8d1121 from './npcR8d1121'
import * as mr8d1122 from './npcR8d1122'
import * as mr8d1123 from './npcR8d1123'
import * as mr8d1124 from './npcR8d1124'
import * as mr8d1125 from './npcR8d1125'
import * as mr8d1126 from './npcR8d1126'
import * as mr8d1127 from './npcR8d1127'
import * as mr8d1128 from './npcR8d1128'
import * as mr8d1129 from './npcR8d1129'
import * as mr8d1130 from './npcR8d1130'
import * as mr8d1131 from './npcR8d1131'
import * as mr8d1132 from './npcR8d1132'
import * as mr8d1133 from './npcR8d1133'
import * as mr8d1134 from './npcR8d1134'
import * as mr8d1135 from './npcR8d1135'
import * as mr8d1136 from './npcR8d1136'
import * as mr8d1137 from './npcR8d1137'
import * as mr8d1138 from './npcR8d1138'
import * as mr8d1139 from './npcR8d1139'
import * as mr8d1140 from './npcR8d1140'
import * as mr8d1141 from './npcR8d1141'
import * as mr8d1142 from './npcR8d1142'
import * as mr8d1143 from './npcR8d1143'
import * as mr8d1144 from './npcR8d1144'
import * as mr8d1145 from './npcR8d1145'
import * as mr8d1146 from './npcR8d1146'
import * as mr8d1147 from './npcR8d1147'
import * as mr8d1148 from './npcR8d1148'
import * as mr8d1149 from './npcR8d1149'
import * as mr8d1150 from './npcR8d1150'
import * as mr8d1151 from './npcR8d1151'
import * as mr8d1152 from './npcR8d1152'
import * as mr8d1153 from './npcR8d1153'
import * as mr8d1154 from './npcR8d1154'
import * as mr8d1155 from './npcR8d1155'
import * as mr8d1156 from './npcR8d1156'
import * as mr8d1157 from './npcR8d1157'
import * as mr8d1158 from './npcR8d1158'
import * as mr8d1159 from './npcR8d1159'
import * as mr8d1160 from './npcR8d1160'
import * as mr8d1161 from './npcR8d1161'
import * as mr8d1162 from './npcR8d1162'
import * as mr8d1163 from './npcR8d1163'
import * as mr8d1164 from './npcR8d1164'
import * as mr8d1165 from './npcR8d1165'
import * as mr8d1166 from './npcR8d1166'
import * as mr8d1167 from './npcR8d1167'
import * as mr8d1168 from './npcR8d1168'
import * as mr8d1169 from './npcR8d1169'
import * as mr8d1170 from './npcR8d1170'
import * as mr8d1171 from './npcR8d1171'
import * as mr8d1172 from './npcR8d1172'
import * as mr8d1173 from './npcR8d1173'
import * as mr8d1174 from './npcR8d1174'
import * as mr8d1175 from './npcR8d1175'
import * as mr8d1176 from './npcR8d1176'
import * as mr8d1177 from './npcR8d1177'
import * as mr8d1178 from './npcR8d1178'
import * as mr8d1179 from './npcR8d1179'
import * as mr8d1180 from './npcR8d1180'
import * as mr8d1181 from './npcR8d1181'
import * as mr8d1182 from './npcR8d1182'
import * as mr8d1183 from './npcR8d1183'
import * as mr8d1184 from './npcR8d1184'
import * as mr8d1185 from './npcR8d1185'
import * as mr8d1186 from './npcR8d1186'
import * as mr8d1187 from './npcR8d1187'
import * as mr8d1188 from './npcR8d1188'
import * as mr8d1189 from './npcR8d1189'
import * as mr8d1190 from './npcR8d1190'
import * as mr8d1191 from './npcR8d1191'
import * as mr8d1192 from './npcR8d1192'
import * as mr8d1193 from './npcR8d1193'
import * as mr8d1194 from './npcR8d1194'
import * as mr8d1195 from './npcR8d1195'
import * as mr8d1196 from './npcR8d1196'
import * as mr8d1197 from './npcR8d1197'
import * as mr8d1198 from './npcR8d1198'
import * as mr8d1199 from './npcR8d1199'
import * as mr8d1200 from './npcR8d1200'
import * as mr8d1201 from './npcR8d1201'
import * as mr8d1202 from './npcR8d1202'
import * as mr8d1203 from './npcR8d1203'
import * as mr8d1204 from './npcR8d1204'
import * as mr8d1205 from './npcR8d1205'
import * as mr8d1206 from './npcR8d1206'
import * as mr8d1207 from './npcR8d1207'
import * as mr8d1208 from './npcR8d1208'
import * as mr8d1209 from './npcR8d1209'
import * as mr8d1210 from './npcR8d1210'
import * as mr8d1211 from './npcR8d1211'
import * as mr8d1212 from './npcR8d1212'
import * as mr8d1213 from './npcR8d1213'
import * as mr8d1214 from './npcR8d1214'
import * as mr8d1215 from './npcR8d1215'
import * as mr8d1216 from './npcR8d1216'
import * as mr8d1217 from './npcR8d1217'
import * as mr8d1218 from './npcR8d1218'
import * as mr8d1219 from './npcR8d1219'
import * as mr8d1220 from './npcR8d1220'
import * as mr8d1221 from './npcR8d1221'
import * as mr8d1222 from './npcR8d1222'
import * as mr8d1223 from './npcR8d1223'
import * as mr8d1224 from './npcR8d1224'
import * as mr8d1225 from './npcR8d1225'
import * as mr8d1226 from './npcR8d1226'
import * as mr8d1227 from './npcR8d1227'
import * as mr8d1228 from './npcR8d1228'
import * as mr8d1229 from './npcR8d1229'
import * as mr8d1230 from './npcR8d1230'
import * as mr8d1231 from './npcR8d1231'
import * as mr8d1232 from './npcR8d1232'
import * as mr8d1233 from './npcR8d1233'
import * as mr8d1234 from './npcR8d1234'
import * as mr8d1235 from './npcR8d1235'
import * as mr8d1236 from './npcR8d1236'
import * as mr8d1237 from './npcR8d1237'
import * as mr8d1238 from './npcR8d1238'
import * as mr8d1239 from './npcR8d1239'
import * as mr8d1240 from './npcR8d1240'
import * as mr8d1241 from './npcR8d1241'
import * as mr8d1242 from './npcR8d1242'
import * as mr8d1243 from './npcR8d1243'
import * as mr8d1244 from './npcR8d1244'
import * as mr8d1245 from './npcR8d1245'
import * as mr8d1246 from './npcR8d1246'
import * as mr8d1247 from './npcR8d1247'
import * as mr8d1248 from './npcR8d1248'
import * as mr8d1249 from './npcR8d1249'
import * as mr8d1250 from './npcR8d1250'
import * as mr8d1251 from './npcR8d1251'
import * as mr8d1252 from './npcR8d1252'
import * as mr8d1253 from './npcR8d1253'
import * as mr8d1254 from './npcR8d1254'
import * as mr8d1255 from './npcR8d1255'
import * as mr8d1256 from './npcR8d1256'
import * as mr8d1257 from './npcR8d1257'
import * as mr8d1258 from './npcR8d1258'
import * as mr8d1259 from './npcR8d1259'
import * as mr8d1260 from './npcR8d1260'
import * as mr8d1261 from './npcR8d1261'
import * as mr8d1262 from './npcR8d1262'
import * as mr8d1263 from './npcR8d1263'
import * as mr8d1264 from './npcR8d1264'
import * as mr8d1265 from './npcR8d1265'
import * as mr8d1266 from './npcR8d1266'
import * as mr8d1267 from './npcR8d1267'
import * as mr8d1268 from './npcR8d1268'
import * as mr8d1269 from './npcR8d1269'
import * as mr8d1270 from './npcR8d1270'
import * as mr8d1271 from './npcR8d1271'
import * as mr8d1272 from './npcR8d1272'
import * as mr8d1273 from './npcR8d1273'
import * as mr8d1274 from './npcR8d1274'
import * as mr8d1275 from './npcR8d1275'
import * as mr8d1276 from './npcR8d1276'
import * as mr8d1277 from './npcR8d1277'
import * as mr8d1278 from './npcR8d1278'
import * as mr8d1279 from './npcR8d1279'
import * as mr8d1280 from './npcR8d1280'
import * as mr8d1281 from './npcR8d1281'
import * as mr8d1282 from './npcR8d1282'
import * as mr8d1283 from './npcR8d1283'
import * as mr8d1284 from './npcR8d1284'
import * as mr8d1285 from './npcR8d1285'
import * as mr8d1286 from './npcR8d1286'
import * as mr8d1287 from './npcR8d1287'
import * as mr8d1288 from './npcR8d1288'
import * as mr8d1289 from './npcR8d1289'
import * as mr8d1290 from './npcR8d1290'
import * as mr8d1291 from './npcR8d1291'
import * as mr8d1292 from './npcR8d1292'
import * as mr8d1293 from './npcR8d1293'
import * as mr8d1294 from './npcR8d1294'
import * as mr8d1295 from './npcR8d1295'
import * as mr8d1296 from './npcR8d1296'
import * as mr8d1297 from './npcR8d1297'
import * as mr8d1298 from './npcR8d1298'
import * as mr8d1299 from './npcR8d1299'
import * as mr8d1300 from './npcR8d1300'
import * as mr8d1301 from './npcR8d1301'
import * as mr8d1302 from './npcR8d1302'
import * as mr8d1303 from './npcR8d1303'
import * as mr8d1304 from './npcR8d1304'
import * as mr8d1305 from './npcR8d1305'
import * as mr8d1306 from './npcR8d1306'
import * as mr8d1307 from './npcR8d1307'
import * as mr8d1308 from './npcR8d1308'
import * as mr8d1309 from './npcR8d1309'
import * as mr8d1310 from './npcR8d1310'
import * as mr8d1311 from './npcR8d1311'
import * as mr8d1312 from './npcR8d1312'
import * as mr8d1313 from './npcR8d1313'
import * as mr8d1314 from './npcR8d1314'
import * as mr8d1315 from './npcR8d1315'
import * as mr8d1316 from './npcR8d1316'
import * as mr8d1317 from './npcR8d1317'
import * as mr8d1318 from './npcR8d1318'
import * as mr8d1319 from './npcR8d1319'
import * as mr8d1320 from './npcR8d1320'
import * as mr8d1321 from './npcR8d1321'
import * as mr8d1322 from './npcR8d1322'
import * as mr8d1323 from './npcR8d1323'
import * as mr8d1324 from './npcR8d1324'
import * as mr8d1325 from './npcR8d1325'
import * as mr8d1326 from './npcR8d1326'
import * as mr8d1327 from './npcR8d1327'
import * as mr8d1328 from './npcR8d1328'
import * as mr8d1329 from './npcR8d1329'
import * as mr8d1330 from './npcR8d1330'
import * as mr8d1331 from './npcR8d1331'
import * as mr8d1332 from './npcR8d1332'
import * as mr8d1333 from './npcR8d1333'
import * as mr8d1334 from './npcR8d1334'
import * as mr8d1335 from './npcR8d1335'
import * as mr8d1336 from './npcR8d1336'
import * as mr8d1337 from './npcR8d1337'
import * as mr8d1338 from './npcR8d1338'
import * as mr8d1339 from './npcR8d1339'
import * as mr8d1340 from './npcR8d1340'
import * as mr8d1341 from './npcR8d1341'
import * as mr8d1342 from './npcR8d1342'
import * as mr8d1343 from './npcR8d1343'
import * as mr8d1344 from './npcR8d1344'
import * as mr8d1345 from './npcR8d1345'
import * as mr8d1346 from './npcR8d1346'
import * as mr8d1347 from './npcR8d1347'
import * as mr8d1348 from './npcR8d1348'
import * as mr8d1349 from './npcR8d1349'
import * as mr8d1350 from './npcR8d1350'
import * as mr8d1351 from './npcR8d1351'
import * as mr8d1352 from './npcR8d1352'
import * as mr8d1353 from './npcR8d1353'
import * as mr8d1354 from './npcR8d1354'
import * as mr8d1355 from './npcR8d1355'
import * as mr8d1356 from './npcR8d1356'
import * as mr8d1357 from './npcR8d1357'
import * as mr8d1358 from './npcR8d1358'
import * as mr8d1359 from './npcR8d1359'
import * as mr8d1360 from './npcR8d1360'
import * as mr8d1361 from './npcR8d1361'
import * as mr8d1362 from './npcR8d1362'
import * as mr8d1363 from './npcR8d1363'
import * as mr8d1364 from './npcR8d1364'
import * as mr8d1365 from './npcR8d1365'
import * as mr8d1366 from './npcR8d1366'
import * as mr8d1367 from './npcR8d1367'
import * as mr8d1368 from './npcR8d1368'
import * as mr8d1369 from './npcR8d1369'
import * as mr8d1370 from './npcR8d1370'
import * as mr8d1371 from './npcR8d1371'
import * as mr8d1372 from './npcR8d1372'
import * as mr8d1373 from './npcR8d1373'
import * as mr8d1374 from './npcR8d1374'
import * as mr8d1375 from './npcR8d1375'
import * as mr8d1376 from './npcR8d1376'
import * as mr8d1377 from './npcR8d1377'
import * as mr8d1378 from './npcR8d1378'
import * as mr8d1379 from './npcR8d1379'
import * as mr8d1380 from './npcR8d1380'
import * as mr8d1381 from './npcR8d1381'
import * as mr8d1382 from './npcR8d1382'
import * as mr8d1383 from './npcR8d1383'
import * as mr8d1384 from './npcR8d1384'
import * as mr8d1385 from './npcR8d1385'
import * as mr8d1386 from './npcR8d1386'
import * as mr8d1387 from './npcR8d1387'
import * as mr8d1388 from './npcR8d1388'
import * as mr8d1389 from './npcR8d1389'
import * as mr8d1390 from './npcR8d1390'
import * as mr8d1391 from './npcR8d1391'
import * as mr8d1392 from './npcR8d1392'
import * as mr8d1393 from './npcR8d1393'
import * as mr8d1394 from './npcR8d1394'
import * as mr8d1395 from './npcR8d1395'
import * as mr8d1396 from './npcR8d1396'
import * as mr8d1397 from './npcR8d1397'
import * as mr8d1398 from './npcR8d1398'
import * as mr8d1399 from './npcR8d1399'
import * as mr8d1400 from './npcR8d1400'
import * as mr8d1401 from './npcR8d1401'
import * as mr8d1402 from './npcR8d1402'
import * as mr8d1403 from './npcR8d1403'
import * as mr8d1404 from './npcR8d1404'
import * as mr8d1405 from './npcR8d1405'
import * as mr8d1406 from './npcR8d1406'
import * as mr8d1407 from './npcR8d1407'
import * as mr8d1408 from './npcR8d1408'
import * as mr8d1409 from './npcR8d1409'
import * as mr8d1410 from './npcR8d1410'
import * as mr8d1411 from './npcR8d1411'
import * as mr8d1412 from './npcR8d1412'
import * as mr8d1413 from './npcR8d1413'
import * as mr8d1414 from './npcR8d1414'
import * as mr8d1415 from './npcR8d1415'
import * as mr8d1416 from './npcR8d1416'
import * as mr8d1417 from './npcR8d1417'
import * as mr8d1418 from './npcR8d1418'
import * as mr8d1419 from './npcR8d1419'
import * as mr8d1420 from './npcR8d1420'
import * as mr8d1421 from './npcR8d1421'
import * as mr8d1422 from './npcR8d1422'
import * as mr8d1423 from './npcR8d1423'
import * as mr8d1424 from './npcR8d1424'
import * as mr8d1425 from './npcR8d1425'
import * as mr8d1426 from './npcR8d1426'
import * as mr8d1427 from './npcR8d1427'
import * as mr8d1428 from './npcR8d1428'
import * as mr8d1429 from './npcR8d1429'
import * as mr8d1430 from './npcR8d1430'
import * as mr8d1431 from './npcR8d1431'
import * as mr8d1432 from './npcR8d1432'
import * as mr8d1433 from './npcR8d1433'
import * as mr8d1434 from './npcR8d1434'
import * as mr8d1435 from './npcR8d1435'
import * as mr8d1436 from './npcR8d1436'
import * as mr8d1437 from './npcR8d1437'
import * as mr8d1438 from './npcR8d1438'
import * as mr8d1439 from './npcR8d1439'
import * as mr8d1440 from './npcR8d1440'
import * as mr8d1441 from './npcR8d1441'
import * as mr8d1442 from './npcR8d1442'
import * as mr8d1443 from './npcR8d1443'
import * as mr8d1444 from './npcR8d1444'
import * as mr8d1445 from './npcR8d1445'
import * as mr8d1446 from './npcR8d1446'
import * as mr8d1447 from './npcR8d1447'
import * as mr8d1448 from './npcR8d1448'
import * as mr8d1449 from './npcR8d1449'
import * as mr8d1450 from './npcR8d1450'
import * as mr8d1451 from './npcR8d1451'
import * as mr8d1452 from './npcR8d1452'
import * as mr8d1453 from './npcR8d1453'
import * as mr8d1454 from './npcR8d1454'
import * as mr8d1455 from './npcR8d1455'
import * as mr8d1456 from './npcR8d1456'
import * as mr8d1457 from './npcR8d1457'
import * as mr8d1458 from './npcR8d1458'
import * as mr8d1459 from './npcR8d1459'
import * as mr8d1460 from './npcR8d1460'
import * as mr8d1461 from './npcR8d1461'
import * as mr8d1462 from './npcR8d1462'
import * as mr8d1463 from './npcR8d1463'
import * as mr8d1464 from './npcR8d1464'
import * as mr8d1465 from './npcR8d1465'
import * as mr8d1466 from './npcR8d1466'
import * as mr8d1467 from './npcR8d1467'
import * as mr8d1468 from './npcR8d1468'
import * as mr8d1469 from './npcR8d1469'
import * as mr8d1470 from './npcR8d1470'
import * as mr8d1471 from './npcR8d1471'
import * as mr8d1472 from './npcR8d1472'
import * as mr8d1473 from './npcR8d1473'
import * as mr8d1474 from './npcR8d1474'
import * as mr8d1475 from './npcR8d1475'
import * as mr8d1476 from './npcR8d1476'
import * as mr8d1477 from './npcR8d1477'
import * as mr8d1478 from './npcR8d1478'
import * as mr8d1479 from './npcR8d1479'
import * as mr8d1480 from './npcR8d1480'
import * as mr8d1481 from './npcR8d1481'
import * as mr8d1482 from './npcR8d1482'
import * as mr8d1483 from './npcR8d1483'
import * as mr8d1484 from './npcR8d1484'
import * as mr8d1485 from './npcR8d1485'
import * as mr8d1486 from './npcR8d1486'
import * as mr8d1487 from './npcR8d1487'
import * as mr8d1488 from './npcR8d1488'
import * as mr8d1489 from './npcR8d1489'
import * as mr8d1490 from './npcR8d1490'
import * as mr8d1491 from './npcR8d1491'
import * as mr8d1492 from './npcR8d1492'
import * as mr8d1493 from './npcR8d1493'
import * as mr8d1494 from './npcR8d1494'
import * as mr8d1495 from './npcR8d1495'
import * as mr8d1496 from './npcR8d1496'
import * as mr8d1497 from './npcR8d1497'
import * as mr8d1498 from './npcR8d1498'
import * as mr8d1499 from './npcR8d1499'
import * as mr8d1500 from './npcR8d1500'
import * as mr8d1501 from './npcR8d1501'
import * as mr8d1502 from './npcR8d1502'
import * as mr8d1503 from './npcR8d1503'
import * as mr8d1504 from './npcR8d1504'
import * as mr8d1505 from './npcR8d1505'
import * as mr8d1506 from './npcR8d1506'
import * as mr8d1507 from './npcR8d1507'
import * as mr8d1508 from './npcR8d1508'
import * as mr8d1509 from './npcR8d1509'
import * as mr8d1510 from './npcR8d1510'
import * as mr8d1511 from './npcR8d1511'
import * as mr8d1512 from './npcR8d1512'
import * as mr8d1513 from './npcR8d1513'
import * as mr8d1514 from './npcR8d1514'
import * as mr8d1515 from './npcR8d1515'
import * as mr8d1516 from './npcR8d1516'
import * as mr8d1517 from './npcR8d1517'
import * as mr8d1518 from './npcR8d1518'
import * as mr8d1519 from './npcR8d1519'
import * as mr8d1520 from './npcR8d1520'
import * as mr8d1521 from './npcR8d1521'
import * as mr8d1522 from './npcR8d1522'
import * as mr8d1523 from './npcR8d1523'
import * as mr8d1524 from './npcR8d1524'
import * as mr8d1525 from './npcR8d1525'
import * as mr8d1526 from './npcR8d1526'
import * as mr8d1527 from './npcR8d1527'
import * as mr8d1528 from './npcR8d1528'
import * as mr8d1529 from './npcR8d1529'
import * as mr8d1530 from './npcR8d1530'
import * as mr8d1531 from './npcR8d1531'
import * as mr8d1532 from './npcR8d1532'
import * as mr8d1533 from './npcR8d1533'
import * as mr8d1534 from './npcR8d1534'
import * as mr8d1535 from './npcR8d1535'
import * as mr8d1536 from './npcR8d1536'
import * as mr8d1537 from './npcR8d1537'
import * as mr8d1538 from './npcR8d1538'
import * as mr8d1539 from './npcR8d1539'
import * as mr8d1540 from './npcR8d1540'
import * as mr8d1541 from './npcR8d1541'
import * as mr8d1542 from './npcR8d1542'
import * as mr8d1543 from './npcR8d1543'
import * as mr8d1544 from './npcR8d1544'
import * as mr8d1545 from './npcR8d1545'
import * as mr8d1546 from './npcR8d1546'
import * as mr8d1547 from './npcR8d1547'
import * as mr8d1548 from './npcR8d1548'
import * as mr8d1549 from './npcR8d1549'
import * as mr8d1550 from './npcR8d1550'
import * as mr8d1551 from './npcR8d1551'
import * as mr8d1552 from './npcR8d1552'
import * as mr8d1553 from './npcR8d1553'
import * as mr8d1554 from './npcR8d1554'
import * as mr8d1555 from './npcR8d1555'
import * as mr8d1556 from './npcR8d1556'
import * as mr8d1557 from './npcR8d1557'
import * as mr8d1558 from './npcR8d1558'
import * as mr8d1559 from './npcR8d1559'
import * as mr8d1560 from './npcR8d1560'
import * as mr8d1561 from './npcR8d1561'
import * as mr8d1562 from './npcR8d1562'
import * as mr8d1563 from './npcR8d1563'
import * as mr8d1564 from './npcR8d1564'
import * as mr8d1565 from './npcR8d1565'
import * as mr8d1566 from './npcR8d1566'
import * as mr8d1567 from './npcR8d1567'
import * as mr8d1568 from './npcR8d1568'
import * as mr8d1569 from './npcR8d1569'
import * as mr8d1570 from './npcR8d1570'
import * as mr8d1571 from './npcR8d1571'
import * as mr8d1572 from './npcR8d1572'
import * as mr8d1573 from './npcR8d1573'
import * as mr8d1574 from './npcR8d1574'
import * as mr8d1575 from './npcR8d1575'
import * as mr8d1576 from './npcR8d1576'
import * as mr8d1577 from './npcR8d1577'
import * as mr8d1578 from './npcR8d1578'
import * as mr8d1579 from './npcR8d1579'
import * as mr8d1580 from './npcR8d1580'
import * as mr8d1581 from './npcR8d1581'
import * as mr8d1582 from './npcR8d1582'
import * as mr8d1583 from './npcR8d1583'
import * as mr8d1584 from './npcR8d1584'
import * as mr8d1585 from './npcR8d1585'
import * as mr8d1586 from './npcR8d1586'
import * as mr8d1587 from './npcR8d1587'
import * as mr8d1588 from './npcR8d1588'
import * as mr8d1589 from './npcR8d1589'
import * as mr8d1590 from './npcR8d1590'
import * as mr8d1591 from './npcR8d1591'
import * as mr8d1592 from './npcR8d1592'
import * as mr8d1593 from './npcR8d1593'
import * as mr8d1594 from './npcR8d1594'
import * as mr8d1595 from './npcR8d1595'
import * as mr8d1596 from './npcR8d1596'
import * as mr8d1597 from './npcR8d1597'
import * as mr8d1598 from './npcR8d1598'
import * as mr8d1599 from './npcR8d1599'
import * as mr8d1600 from './npcR8d1600'
import * as mr8d1601 from './npcR8d1601'
import * as mr8d1602 from './npcR8d1602'
import * as mr8d1603 from './npcR8d1603'
import * as mr8d1604 from './npcR8d1604'
import * as mr8d1605 from './npcR8d1605'
import * as mr8d1606 from './npcR8d1606'
import * as mr8d1607 from './npcR8d1607'
import * as mr8d1608 from './npcR8d1608'
import * as mr8d1609 from './npcR8d1609'
import * as mr8d1610 from './npcR8d1610'
import * as mr8d1611 from './npcR8d1611'
import * as mr8d1612 from './npcR8d1612'
import * as mr8d1613 from './npcR8d1613'
import * as mr8d1614 from './npcR8d1614'
import * as mr8d1615 from './npcR8d1615'
import * as mr8d1616 from './npcR8d1616'
import * as mr8d1617 from './npcR8d1617'
import * as mr8d1618 from './npcR8d1618'
import * as mr8d1619 from './npcR8d1619'
import * as mr8d1620 from './npcR8d1620'
import * as mr8d1621 from './npcR8d1621'
import * as mr8d1622 from './npcR8d1622'
import * as mr8d1623 from './npcR8d1623'
import * as mr8d1624 from './npcR8d1624'
import * as mr8d1625 from './npcR8d1625'
import * as mr8d1626 from './npcR8d1626'
import * as mr8d1627 from './npcR8d1627'
import * as mr8d1628 from './npcR8d1628'
import * as mr8d1629 from './npcR8d1629'
import * as mr8d1630 from './npcR8d1630'
import * as mr8d1631 from './npcR8d1631'
import * as mr8d1632 from './npcR8d1632'
import * as mr8d1633 from './npcR8d1633'
import * as mr8d1634 from './npcR8d1634'
import * as mr8d1635 from './npcR8d1635'
import * as mr8d1636 from './npcR8d1636'
import * as mr8d1637 from './npcR8d1637'
import * as mr8d1638 from './npcR8d1638'
import * as mr8d1639 from './npcR8d1639'
import * as mr8d1640 from './npcR8d1640'
import * as mr8d1641 from './npcR8d1641'
import * as mr8d1642 from './npcR8d1642'
import * as mr8d1643 from './npcR8d1643'
import * as mr8d1644 from './npcR8d1644'
import * as mr8d1645 from './npcR8d1645'
import * as mr8d1646 from './npcR8d1646'
import * as mr8d1647 from './npcR8d1647'
import * as mr8d1648 from './npcR8d1648'
import * as mr8d1649 from './npcR8d1649'
import * as mr8d1650 from './npcR8d1650'
import * as mr8d1651 from './npcR8d1651'
import * as mr8d1652 from './npcR8d1652'
import * as mr8d1653 from './npcR8d1653'
import * as mr8d1654 from './npcR8d1654'
import * as mr8d1655 from './npcR8d1655'
import * as mr8d1656 from './npcR8d1656'
import * as mr8d1657 from './npcR8d1657'
import * as mr8d1658 from './npcR8d1658'
import * as mr8d1659 from './npcR8d1659'
import * as mr8d1660 from './npcR8d1660'
import * as mr8d1661 from './npcR8d1661'
import * as mr8d1662 from './npcR8d1662'
import * as mr8d1663 from './npcR8d1663'
import * as mr8d1664 from './npcR8d1664'
import * as mr8d1665 from './npcR8d1665'
import * as mr8d1666 from './npcR8d1666'
import * as mr8d1667 from './npcR8d1667'
import * as mr8d1668 from './npcR8d1668'
import * as mr8d1669 from './npcR8d1669'
import * as mr8d1670 from './npcR8d1670'
import * as mr8d1671 from './npcR8d1671'
import * as mr8d1672 from './npcR8d1672'
import * as mr8d1673 from './npcR8d1673'
import * as mr8d1674 from './npcR8d1674'
import * as mr8d1675 from './npcR8d1675'
import * as mr8d1676 from './npcR8d1676'
import * as mr8d1677 from './npcR8d1677'
import * as mr8d1678 from './npcR8d1678'
import * as mr8d1679 from './npcR8d1679'
import * as mr8d1680 from './npcR8d1680'
import * as mr8d1681 from './npcR8d1681'
import * as mr8d1682 from './npcR8d1682'
import * as mr8d1683 from './npcR8d1683'
import * as mr8d1684 from './npcR8d1684'
import * as mr8d1685 from './npcR8d1685'
import * as mr8d1686 from './npcR8d1686'
import * as mr8d1687 from './npcR8d1687'
import * as mr8d1688 from './npcR8d1688'
import * as mr8d1689 from './npcR8d1689'
import * as mr8d1690 from './npcR8d1690'
import * as mr8d1691 from './npcR8d1691'
import * as mr8d1692 from './npcR8d1692'
import * as mr8d1693 from './npcR8d1693'
import * as mr8d1694 from './npcR8d1694'
import * as mr8d1695 from './npcR8d1695'
import * as mr8d1696 from './npcR8d1696'
import * as mr8d1697 from './npcR8d1697'
import * as mr8d1698 from './npcR8d1698'
import * as mr8d1699 from './npcR8d1699'
import * as mr8d1700 from './npcR8d1700'
import * as mr8d1701 from './npcR8d1701'
import * as mr8d1702 from './npcR8d1702'
import * as mr8d1703 from './npcR8d1703'
import * as mr8d1704 from './npcR8d1704'
import * as mr8d1705 from './npcR8d1705'
import * as mr8d1706 from './npcR8d1706'
import * as mr8d1707 from './npcR8d1707'
import * as mr8d1708 from './npcR8d1708'
import * as mr8d1709 from './npcR8d1709'
import * as mr8d1710 from './npcR8d1710'
import * as mr8d1711 from './npcR8d1711'
import * as mr8d1712 from './npcR8d1712'
import * as mr8d1713 from './npcR8d1713'
import * as mr8d1714 from './npcR8d1714'
import * as mr8d1715 from './npcR8d1715'
import * as mr8d1716 from './npcR8d1716'
import * as mr8d1717 from './npcR8d1717'
import * as mr8d1718 from './npcR8d1718'
import * as mr8d1719 from './npcR8d1719'
import * as mr8d1720 from './npcR8d1720'
import * as mr8d1721 from './npcR8d1721'
import * as mr8d1722 from './npcR8d1722'
import * as mr8d1723 from './npcR8d1723'
import * as mr8d1724 from './npcR8d1724'
import * as mr8d1725 from './npcR8d1725'
import * as mr8d1726 from './npcR8d1726'
import * as mr8d1727 from './npcR8d1727'
import * as mr8d1728 from './npcR8d1728'
import * as mr8d1729 from './npcR8d1729'
import * as mr8d1730 from './npcR8d1730'
import * as mr8d1731 from './npcR8d1731'
import * as mr8d1732 from './npcR8d1732'
import * as mr8d1733 from './npcR8d1733'
import * as mr8d1734 from './npcR8d1734'
import * as mr8d1735 from './npcR8d1735'
import * as mr8d1736 from './npcR8d1736'
import * as mr8d1737 from './npcR8d1737'
import * as mr8d1738 from './npcR8d1738'
import * as mr8d1739 from './npcR8d1739'
import * as mr8d1740 from './npcR8d1740'
import * as mr8d1741 from './npcR8d1741'
import * as mr8d1742 from './npcR8d1742'
import * as mr8d1743 from './npcR8d1743'
import * as mr8d1744 from './npcR8d1744'
import * as mr8d1745 from './npcR8d1745'
import * as mr8d1746 from './npcR8d1746'
import * as mr8d1747 from './npcR8d1747'
import * as mr8d1748 from './npcR8d1748'
import * as mr8d1749 from './npcR8d1749'
import * as mr8d1750 from './npcR8d1750'
import * as mr8d1751 from './npcR8d1751'
import * as mr8d1752 from './npcR8d1752'
import * as mr8d1753 from './npcR8d1753'
import * as mr8d1754 from './npcR8d1754'
import * as mr8d1755 from './npcR8d1755'
import * as mr8d1756 from './npcR8d1756'
import * as mr8d1757 from './npcR8d1757'
import * as mr8d1758 from './npcR8d1758'
import * as mr8d1759 from './npcR8d1759'
import * as mr8d1760 from './npcR8d1760'
import * as mr8d1761 from './npcR8d1761'
import * as mr8d1762 from './npcR8d1762'
import * as mr8d1763 from './npcR8d1763'
import * as mr8d1764 from './npcR8d1764'
import * as mr8d1765 from './npcR8d1765'
import * as mr8d1766 from './npcR8d1766'
import * as mr8d1767 from './npcR8d1767'
import * as mr8d1768 from './npcR8d1768'
import * as mr8d1769 from './npcR8d1769'
import * as mr8d1770 from './npcR8d1770'
import * as mr8d1771 from './npcR8d1771'
import * as mr8d1772 from './npcR8d1772'
import * as mr8d1773 from './npcR8d1773'
import * as mr8d1774 from './npcR8d1774'
import * as mr8d1775 from './npcR8d1775'
import * as mr8d1776 from './npcR8d1776'
import * as mr8d1777 from './npcR8d1777'
import * as mr8d1778 from './npcR8d1778'
import * as mr8d1779 from './npcR8d1779'
import * as mr8d1780 from './npcR8d1780'
import * as mr8d1781 from './npcR8d1781'
import * as mr8d1782 from './npcR8d1782'
import * as mr8d1783 from './npcR8d1783'
import * as mr8d1784 from './npcR8d1784'
import * as mr8d1785 from './npcR8d1785'
import * as mr8d1786 from './npcR8d1786'
import * as mr8d1787 from './npcR8d1787'
import * as mr8d1788 from './npcR8d1788'
import * as mr8d1789 from './npcR8d1789'
import * as mr8d1790 from './npcR8d1790'
import * as mr8d1791 from './npcR8d1791'
import * as mr8d1792 from './npcR8d1792'
import * as mr8d1793 from './npcR8d1793'
import * as mr8d1794 from './npcR8d1794'
import * as mr8d1795 from './npcR8d1795'
import * as mr8d1796 from './npcR8d1796'
import * as mr8d1797 from './npcR8d1797'
import * as mr8d1798 from './npcR8d1798'
import * as mr8d1799 from './npcR8d1799'
import * as mr8d1800 from './npcR8d1800'
import * as mr8d1801 from './npcR8d1801'
import * as mr8d1802 from './npcR8d1802'
import * as mr8d1803 from './npcR8d1803'
import * as mr8d1804 from './npcR8d1804'
import * as mr8d1805 from './npcR8d1805'
import * as mr8d1806 from './npcR8d1806'
import * as mr8d1807 from './npcR8d1807'
import * as mr8d1808 from './npcR8d1808'
import * as mr8d1809 from './npcR8d1809'
import * as mr8d1810 from './npcR8d1810'
import * as mr8d1811 from './npcR8d1811'
import * as mr8d1812 from './npcR8d1812'
import * as mr8d1813 from './npcR8d1813'
import * as mr8d1814 from './npcR8d1814'
import * as mr8d1815 from './npcR8d1815'
import * as mr8d1816 from './npcR8d1816'
import * as mr8d1817 from './npcR8d1817'
import * as mr8d1818 from './npcR8d1818'
import * as mr8d1819 from './npcR8d1819'
import * as mr8d1820 from './npcR8d1820'
import * as mr8d1821 from './npcR8d1821'
import * as mr8d1822 from './npcR8d1822'
import * as mr8d1823 from './npcR8d1823'
import * as mr8d1824 from './npcR8d1824'
import * as mr8d1825 from './npcR8d1825'
import * as mr8d1826 from './npcR8d1826'
import * as mr8d1827 from './npcR8d1827'
import * as mr8d1828 from './npcR8d1828'
import * as mr8d1829 from './npcR8d1829'
import * as mr8d1830 from './npcR8d1830'
import * as mr8d1831 from './npcR8d1831'
import * as mr8d1832 from './npcR8d1832'
import * as mr8d1833 from './npcR8d1833'
import * as mr8d1834 from './npcR8d1834'
import * as mr8d1835 from './npcR8d1835'
import * as mr8d1836 from './npcR8d1836'
import * as mr8d1837 from './npcR8d1837'
import * as mr8d1838 from './npcR8d1838'
import * as mr8d1839 from './npcR8d1839'
import * as mr8d1840 from './npcR8d1840'
import * as mr8d1841 from './npcR8d1841'
import * as mr8d1842 from './npcR8d1842'
import * as mr8d1843 from './npcR8d1843'
import * as mr8d1844 from './npcR8d1844'
import * as mr8d1845 from './npcR8d1845'
import * as mr8d1846 from './npcR8d1846'
import * as mr8d1847 from './npcR8d1847'
import * as mr8d1848 from './npcR8d1848'
import * as mr8d1849 from './npcR8d1849'
import * as mr8d1850 from './npcR8d1850'
import * as mr8d1851 from './npcR8d1851'
import * as mr8d1852 from './npcR8d1852'
import * as mr8d1853 from './npcR8d1853'
import * as mr8d1854 from './npcR8d1854'
import * as mr8d1855 from './npcR8d1855'
import * as mr8d1856 from './npcR8d1856'
import * as mr8d1857 from './npcR8d1857'
import * as mr8d1858 from './npcR8d1858'
import * as mr8d1859 from './npcR8d1859'
import * as mr8d1860 from './npcR8d1860'
import * as mr8d1861 from './npcR8d1861'
import * as mr8d1862 from './npcR8d1862'
import * as mr8d1863 from './npcR8d1863'
import * as mr8d1864 from './npcR8d1864'
import * as mr8d1865 from './npcR8d1865'
import * as mr8d1866 from './npcR8d1866'
import * as mr8d1867 from './npcR8d1867'
import * as mr8d1868 from './npcR8d1868'
import * as mr8d1869 from './npcR8d1869'
import * as mr8d1870 from './npcR8d1870'
import * as mr8d1871 from './npcR8d1871'
import * as mr8d1872 from './npcR8d1872'
import * as mr8d1873 from './npcR8d1873'
import * as mr8d1874 from './npcR8d1874'
import * as mr8d1875 from './npcR8d1875'
import * as mr8d1876 from './npcR8d1876'
import * as mr8d1877 from './npcR8d1877'
import * as mr8d1878 from './npcR8d1878'
import * as mr8d1879 from './npcR8d1879'
import * as mr8d1880 from './npcR8d1880'
import * as mr8d1881 from './npcR8d1881'
import * as mr8d1882 from './npcR8d1882'
import * as mr8d1883 from './npcR8d1883'
import * as mr8d1884 from './npcR8d1884'
import * as mr8d1885 from './npcR8d1885'
import * as mr8d1886 from './npcR8d1886'
import * as mr8d1887 from './npcR8d1887'
import * as mr8d1888 from './npcR8d1888'
import * as mr8d1889 from './npcR8d1889'
import * as mr8d1890 from './npcR8d1890'
import * as mr8d1891 from './npcR8d1891'
import * as mr8d1892 from './npcR8d1892'
import * as mr8d1893 from './npcR8d1893'
import * as mr8d1894 from './npcR8d1894'
import * as mr8d1895 from './npcR8d1895'
import * as mr8d1896 from './npcR8d1896'
import * as mr8d1897 from './npcR8d1897'
import * as mr8d1898 from './npcR8d1898'
import * as mr8d1899 from './npcR8d1899'
import * as mr8d1900 from './npcR8d1900'
import * as mr8d1901 from './npcR8d1901'
import * as mr8d1902 from './npcR8d1902'
import * as mr8d1903 from './npcR8d1903'
import * as mr8d1904 from './npcR8d1904'
import * as mr8d1905 from './npcR8d1905'
import * as mr8d1906 from './npcR8d1906'
import * as mr8d1907 from './npcR8d1907'
import * as mr8d1908 from './npcR8d1908'
import * as mr8d1909 from './npcR8d1909'
import * as mr8d1910 from './npcR8d1910'
import * as mr8d1911 from './npcR8d1911'
import * as mr8d1912 from './npcR8d1912'
import * as mr8d1913 from './npcR8d1913'
import * as mr8d1914 from './npcR8d1914'
import * as mr8d1915 from './npcR8d1915'
import * as mr8d1916 from './npcR8d1916'
import * as mr8d1917 from './npcR8d1917'
import * as mr8d1918 from './npcR8d1918'
import * as mr8d1919 from './npcR8d1919'
import * as mr8d1920 from './npcR8d1920'
import * as mr8d1921 from './npcR8d1921'
import * as mr8d1922 from './npcR8d1922'
import * as mr8d1923 from './npcR8d1923'
import * as mr8d1924 from './npcR8d1924'
import * as mr8d1925 from './npcR8d1925'
import * as mr8d1926 from './npcR8d1926'
import * as mr8d1927 from './npcR8d1927'
import * as mr8d1928 from './npcR8d1928'
import * as mr8d1929 from './npcR8d1929'
import * as mr8d1930 from './npcR8d1930'
import * as mr8d1931 from './npcR8d1931'
import * as mr8d1932 from './npcR8d1932'
import * as mr8d1933 from './npcR8d1933'
import * as mr8d1934 from './npcR8d1934'
import * as mr8d1935 from './npcR8d1935'
import * as mr8d1936 from './npcR8d1936'
import * as mr8d1937 from './npcR8d1937'
import * as mr8d1938 from './npcR8d1938'
import * as mr8d1939 from './npcR8d1939'
import * as mr8d1940 from './npcR8d1940'
import * as mr8d1941 from './npcR8d1941'
import * as mr8d1942 from './npcR8d1942'
import * as mr8d1943 from './npcR8d1943'
import * as mr8d1944 from './npcR8d1944'
import * as mr8d1945 from './npcR8d1945'
import * as mr8d1946 from './npcR8d1946'
import * as mr8d1947 from './npcR8d1947'
import * as mr8d1948 from './npcR8d1948'
import * as mr8d1949 from './npcR8d1949'
import * as mr8d1950 from './npcR8d1950'
import * as mr8d1951 from './npcR8d1951'
import * as mr8d1952 from './npcR8d1952'
import * as mr8d1953 from './npcR8d1953'
import * as mr8d1954 from './npcR8d1954'
import * as mr8d1955 from './npcR8d1955'
import * as mr8d1956 from './npcR8d1956'
import * as mr8d1957 from './npcR8d1957'
import * as mr8d1958 from './npcR8d1958'
import * as mr8d1959 from './npcR8d1959'
import * as mr8d1960 from './npcR8d1960'
import * as mr8d1961 from './npcR8d1961'
import * as mr8d1962 from './npcR8d1962'
import * as mr8d1963 from './npcR8d1963'
import * as mr8d1964 from './npcR8d1964'
import * as mr8d1965 from './npcR8d1965'
import * as mr8d1966 from './npcR8d1966'
import * as mr8d1967 from './npcR8d1967'
import * as mr8d1968 from './npcR8d1968'
import * as mr8d1969 from './npcR8d1969'
import * as mr8d1970 from './npcR8d1970'
import * as mr8d1971 from './npcR8d1971'
import * as mr8d1972 from './npcR8d1972'
import * as mr8d1973 from './npcR8d1973'
import * as mr8d1974 from './npcR8d1974'
import * as mr8d1975 from './npcR8d1975'
import * as mr8d1976 from './npcR8d1976'
import * as mr8d1977 from './npcR8d1977'
import * as mr8d1978 from './npcR8d1978'
import * as mr8d1979 from './npcR8d1979'
import * as mr8d1980 from './npcR8d1980'
import * as mr8d1981 from './npcR8d1981'
import * as mr8d1982 from './npcR8d1982'
import * as mr8d1983 from './npcR8d1983'
import * as mr8d1984 from './npcR8d1984'
import * as mr8d1985 from './npcR8d1985'
import * as mr8d1986 from './npcR8d1986'
import * as mr8d1987 from './npcR8d1987'
import * as mr8d1988 from './npcR8d1988'
import * as mr8d1989 from './npcR8d1989'
import * as mr8d1990 from './npcR8d1990'
import * as mr8d1991 from './npcR8d1991'
import * as mr8d1992 from './npcR8d1992'
import * as mr8d1993 from './npcR8d1993'
import * as mr8d1994 from './npcR8d1994'
import * as mr8d1995 from './npcR8d1995'
import * as mr8d1996 from './npcR8d1996'
import * as mr8d1997 from './npcR8d1997'
import * as mr8d1998 from './npcR8d1998'
import * as mr8d1999 from './npcR8d1999'
import * as mr8d2000 from './npcR8d2000'
import * as mr8d2001 from './npcR8d2001'
import * as mr8d2002 from './npcR8d2002'
import * as mr8d2003 from './npcR8d2003'
import * as mr8d2004 from './npcR8d2004'
import * as mr8d2005 from './npcR8d2005'
import * as mr8d2006 from './npcR8d2006'
import * as mr8d2007 from './npcR8d2007'
import * as mr8d2008 from './npcR8d2008'
import * as mr8d2009 from './npcR8d2009'
import * as mr8d2010 from './npcR8d2010'
import * as mr8d2011 from './npcR8d2011'
import * as mr8d2012 from './npcR8d2012'
import * as mr8d2013 from './npcR8d2013'
import * as mr8d2014 from './npcR8d2014'
import * as mr8d2015 from './npcR8d2015'
import * as mr8d2016 from './npcR8d2016'
import * as mr8d2017 from './npcR8d2017'
import * as mr8d2018 from './npcR8d2018'
import * as mr8d2019 from './npcR8d2019'
import * as mr8d2020 from './npcR8d2020'
import * as mr8d2021 from './npcR8d2021'
import * as mr8d2022 from './npcR8d2022'
import * as mr8d2023 from './npcR8d2023'
import * as mr8d2024 from './npcR8d2024'
import * as mr8d2025 from './npcR8d2025'
import * as mr8d2026 from './npcR8d2026'
import * as mr8d2027 from './npcR8d2027'
import * as mr8d2028 from './npcR8d2028'
import * as mr8d2029 from './npcR8d2029'
import * as mr8d2030 from './npcR8d2030'
import * as mr8d2031 from './npcR8d2031'
import * as mr8d2032 from './npcR8d2032'
import * as mr8d2033 from './npcR8d2033'
import * as mr8d2034 from './npcR8d2034'
import * as mr8d2035 from './npcR8d2035'
import * as mr8d2036 from './npcR8d2036'
import * as mr8d2037 from './npcR8d2037'
import * as mr8d2038 from './npcR8d2038'
import * as mr8d2039 from './npcR8d2039'
import * as mr8d2040 from './npcR8d2040'
import * as mr8d2041 from './npcR8d2041'
import * as mr8d2042 from './npcR8d2042'
import * as mr8d2043 from './npcR8d2043'
import * as mr8d2044 from './npcR8d2044'
import * as mr8d2045 from './npcR8d2045'
import * as mr8d2046 from './npcR8d2046'
import * as mr8d2047 from './npcR8d2047'
import * as mr8d2048 from './npcR8d2048'
import * as mr8d2049 from './npcR8d2049'
import * as mr8d2050 from './npcR8d2050'
import * as mr8d2051 from './npcR8d2051'
import * as mr8d2052 from './npcR8d2052'
import * as mr8d2053 from './npcR8d2053'
import * as mr8d2054 from './npcR8d2054'
import * as mr8d2055 from './npcR8d2055'
import * as mr8d2056 from './npcR8d2056'
import * as mr8d2057 from './npcR8d2057'
import * as mr8d2058 from './npcR8d2058'
import * as mr8d2059 from './npcR8d2059'
import * as mr8d2060 from './npcR8d2060'
import * as mr8d2061 from './npcR8d2061'
import * as mr8d2062 from './npcR8d2062'
import * as mr8d2063 from './npcR8d2063'
import * as mr8d2064 from './npcR8d2064'
import * as mr8d2065 from './npcR8d2065'
import * as mr8d2066 from './npcR8d2066'
import * as mr8d2067 from './npcR8d2067'
import * as mr8d2068 from './npcR8d2068'
import * as mr8d2069 from './npcR8d2069'
import * as mr8d2070 from './npcR8d2070'
import * as mr8d2071 from './npcR8d2071'
import * as mr8d2072 from './npcR8d2072'
import * as mr8d2073 from './npcR8d2073'
import * as mr8d2074 from './npcR8d2074'
import * as mr8d2075 from './npcR8d2075'
import * as mr8d2076 from './npcR8d2076'
import * as mr8d2077 from './npcR8d2077'
import * as mr8d2078 from './npcR8d2078'
import * as mr8d2079 from './npcR8d2079'
import * as mr8d2080 from './npcR8d2080'
import * as mr8d2081 from './npcR8d2081'
import * as mr8d2082 from './npcR8d2082'
import * as mr8d2083 from './npcR8d2083'
import * as mr8d2084 from './npcR8d2084'
import * as mr8d2085 from './npcR8d2085'
import * as mr8d2086 from './npcR8d2086'
import * as mr8d2087 from './npcR8d2087'
import * as mr8d2088 from './npcR8d2088'
import * as mr8d2089 from './npcR8d2089'
import * as mr8d2090 from './npcR8d2090'
import * as mr8d2091 from './npcR8d2091'
import * as mr8d2092 from './npcR8d2092'
import * as mr8d2093 from './npcR8d2093'
import * as mr8d2094 from './npcR8d2094'
import * as mr8d2095 from './npcR8d2095'
import * as mr8d2096 from './npcR8d2096'
import * as mr8d2097 from './npcR8d2097'
import * as mr8d2098 from './npcR8d2098'
import * as mr8d2099 from './npcR8d2099'
import * as mr8d2100 from './npcR8d2100'
import * as mr8d2101 from './npcR8d2101'
import * as mr8d2102 from './npcR8d2102'
import * as mr8d2103 from './npcR8d2103'
import * as mr8d2104 from './npcR8d2104'
import * as mr8d2105 from './npcR8d2105'
import * as mr8d2106 from './npcR8d2106'
import * as mr8d2107 from './npcR8d2107'
import * as mr8d2108 from './npcR8d2108'
import * as mr8d2109 from './npcR8d2109'
import * as mr8d2110 from './npcR8d2110'
import * as mr8d2111 from './npcR8d2111'
import * as mr8d2112 from './npcR8d2112'
import * as mr8d2113 from './npcR8d2113'
import * as mr8d2114 from './npcR8d2114'
import * as mr8d2115 from './npcR8d2115'
import * as mr8d2116 from './npcR8d2116'
import * as mr8d2117 from './npcR8d2117'
import * as mr8d2118 from './npcR8d2118'
import * as mr8d2119 from './npcR8d2119'
import * as mr8d2120 from './npcR8d2120'
import * as mr8d2121 from './npcR8d2121'
import * as mr8d2122 from './npcR8d2122'
import * as mr8d2123 from './npcR8d2123'
import * as mr8d2124 from './npcR8d2124'
import * as mr8d2125 from './npcR8d2125'
import * as mr8d2126 from './npcR8d2126'
import * as mr8d2127 from './npcR8d2127'
import * as mr8d2128 from './npcR8d2128'
import * as mr8d2129 from './npcR8d2129'
import * as mr8d2130 from './npcR8d2130'
import * as mr8d2131 from './npcR8d2131'
import * as mr8d2132 from './npcR8d2132'
import * as mr8d2133 from './npcR8d2133'
import * as mr8d2134 from './npcR8d2134'
import * as mr8d2135 from './npcR8d2135'
import * as mr8d2136 from './npcR8d2136'
import * as mr8d2137 from './npcR8d2137'
import * as mr8d2138 from './npcR8d2138'
import * as mr8d2139 from './npcR8d2139'
import * as mr8d2140 from './npcR8d2140'
import * as mr8d2141 from './npcR8d2141'
import * as mr8d2142 from './npcR8d2142'
import * as mr8d2143 from './npcR8d2143'
import * as mr8d2144 from './npcR8d2144'
import * as mr8d2145 from './npcR8d2145'
import * as mr8d2146 from './npcR8d2146'
import * as mr8d2147 from './npcR8d2147'
import * as mr8d2148 from './npcR8d2148'
import * as mr8d2149 from './npcR8d2149'
import * as mr8d2150 from './npcR8d2150'
import * as mr8d2151 from './npcR8d2151'
import * as mr8d2152 from './npcR8d2152'
import * as mr8d2153 from './npcR8d2153'
import * as mr8d2154 from './npcR8d2154'
import * as mr8d2155 from './npcR8d2155'
import * as mr8d2156 from './npcR8d2156'
import * as mr8d2157 from './npcR8d2157'
import * as mr8d2158 from './npcR8d2158'
import * as mr8d2159 from './npcR8d2159'
import * as mr8d2160 from './npcR8d2160'
import * as mr8d2161 from './npcR8d2161'
import * as mr8d2162 from './npcR8d2162'
import * as mr8d2163 from './npcR8d2163'
import * as mr8d2164 from './npcR8d2164'
import * as mr8d2165 from './npcR8d2165'
import * as mr8d2166 from './npcR8d2166'
import * as mr8d2167 from './npcR8d2167'
import * as mr8d2168 from './npcR8d2168'
import * as mr8d2169 from './npcR8d2169'
import * as mr8d2170 from './npcR8d2170'
import * as mr8d2171 from './npcR8d2171'
import * as mr8d2172 from './npcR8d2172'
import * as mr8d2173 from './npcR8d2173'
import * as mr8d2174 from './npcR8d2174'
import * as mr8d2175 from './npcR8d2175'
import * as mr8d2176 from './npcR8d2176'
import * as mr8d2177 from './npcR8d2177'
import * as mr8d2178 from './npcR8d2178'
import * as mr8d2179 from './npcR8d2179'
import * as mr8d2180 from './npcR8d2180'
import * as mr8d2181 from './npcR8d2181'
import * as mr8d2182 from './npcR8d2182'
import * as mr8d2183 from './npcR8d2183'
import * as mr8d2184 from './npcR8d2184'
import * as mr8d2185 from './npcR8d2185'
import * as mr8d2186 from './npcR8d2186'
import * as mr8d2187 from './npcR8d2187'
import * as mr8d2188 from './npcR8d2188'
import * as mr8d2189 from './npcR8d2189'
import * as mr8d2190 from './npcR8d2190'
import * as mr8d2191 from './npcR8d2191'
import * as mr8d2192 from './npcR8d2192'
import * as mr8d2193 from './npcR8d2193'
import * as mr8d2194 from './npcR8d2194'
import * as mr8d2195 from './npcR8d2195'
import * as mr8d2196 from './npcR8d2196'
import * as mr8d2197 from './npcR8d2197'
import * as mr8d2198 from './npcR8d2198'
import * as mr8d2199 from './npcR8d2199'
import * as mr8d2200 from './npcR8d2200'
import * as mr8d2201 from './npcR8d2201'
import * as mr8d2202 from './npcR8d2202'
import * as mr8d2203 from './npcR8d2203'
import * as mr8d2204 from './npcR8d2204'
import * as mr8d2205 from './npcR8d2205'
import * as mr8d2206 from './npcR8d2206'
import * as mr8d2207 from './npcR8d2207'
import * as mr8d2208 from './npcR8d2208'
import * as mr8d2209 from './npcR8d2209'
import * as mr8d2210 from './npcR8d2210'
import * as mr8d2211 from './npcR8d2211'
import * as mr8d2212 from './npcR8d2212'
import * as mr8d2213 from './npcR8d2213'
import * as mr8d2214 from './npcR8d2214'
import * as mr8d2215 from './npcR8d2215'
import * as mr8d2216 from './npcR8d2216'
import * as mr8d2217 from './npcR8d2217'
import * as mr8d2218 from './npcR8d2218'
import * as mr8d2219 from './npcR8d2219'
import * as mr8d2220 from './npcR8d2220'
import * as mr8d2221 from './npcR8d2221'
import * as mr8d2222 from './npcR8d2222'
import * as mr8d2223 from './npcR8d2223'
import * as mr8d2224 from './npcR8d2224'
import * as mr8d2225 from './npcR8d2225'
import * as mr8d2226 from './npcR8d2226'
import * as mr8d2227 from './npcR8d2227'
import * as mr8d2228 from './npcR8d2228'
import * as mr8d2229 from './npcR8d2229'
import * as mr8d2230 from './npcR8d2230'
import * as mr8d2231 from './npcR8d2231'
import * as mr8d2232 from './npcR8d2232'
import * as mr8d2233 from './npcR8d2233'
import * as mr8d2234 from './npcR8d2234'
import * as mr8d2235 from './npcR8d2235'
import * as mr8d2236 from './npcR8d2236'
import * as mr8d2237 from './npcR8d2237'
import * as mr8d2238 from './npcR8d2238'
import * as mr8d2239 from './npcR8d2239'
import * as mr8d2240 from './npcR8d2240'
import * as mr8d2241 from './npcR8d2241'
import * as mr8d2242 from './npcR8d2242'
import * as mr8d2243 from './npcR8d2243'
import * as mr8d2244 from './npcR8d2244'
import * as mr8d2245 from './npcR8d2245'
import * as mr8d2246 from './npcR8d2246'
import * as mr8d2247 from './npcR8d2247'
import * as mr8d2248 from './npcR8d2248'
import * as mr8d2249 from './npcR8d2249'
import * as mr8d2250 from './npcR8d2250'
import * as mr8d2251 from './npcR8d2251'
import * as mr8d2252 from './npcR8d2252'
import * as mr8d2253 from './npcR8d2253'
import * as mr8d2254 from './npcR8d2254'
import * as mr8d2255 from './npcR8d2255'
import * as mr8d2256 from './npcR8d2256'
import * as mr8d2257 from './npcR8d2257'
import * as mr8d2258 from './npcR8d2258'
import * as mr8d2259 from './npcR8d2259'
import * as mr8d2260 from './npcR8d2260'
import * as mr8d2261 from './npcR8d2261'
import * as mr8d2262 from './npcR8d2262'
import * as mr8d2263 from './npcR8d2263'
import * as mr8d2264 from './npcR8d2264'
import * as mr8d2265 from './npcR8d2265'
import * as mr8d2266 from './npcR8d2266'
import * as mr8d2267 from './npcR8d2267'
import * as mr8d2268 from './npcR8d2268'
import * as mr8d2269 from './npcR8d2269'
import * as mr8d2270 from './npcR8d2270'
import * as mr8d2271 from './npcR8d2271'
import * as mr8d2272 from './npcR8d2272'
import * as mr8d2273 from './npcR8d2273'
import * as mr8d2274 from './npcR8d2274'
import * as mr8d2275 from './npcR8d2275'
import * as mr8d2276 from './npcR8d2276'
import * as mr8d2277 from './npcR8d2277'
import * as mr8d2278 from './npcR8d2278'
import * as mr8d2279 from './npcR8d2279'
import * as mr8d2280 from './npcR8d2280'
import * as mr8d2281 from './npcR8d2281'
import * as mr8d2282 from './npcR8d2282'
import * as mr8d2283 from './npcR8d2283'
import * as mr8d2284 from './npcR8d2284'
import * as mr8d2285 from './npcR8d2285'
import * as mr8d2286 from './npcR8d2286'
import * as mr8d2287 from './npcR8d2287'
import * as mr8d2288 from './npcR8d2288'
import * as mr8d2289 from './npcR8d2289'
import * as mr8d2290 from './npcR8d2290'
import * as mr8d2291 from './npcR8d2291'
import * as mr8d2292 from './npcR8d2292'
import * as mr8d2293 from './npcR8d2293'
import * as mr8d2294 from './npcR8d2294'
import * as mr8d2295 from './npcR8d2295'
import * as mr8d2296 from './npcR8d2296'
import * as mr8d2297 from './npcR8d2297'
import * as mr8d2298 from './npcR8d2298'
import * as mr8d2299 from './npcR8d2299'
import * as mr8d2300 from './npcR8d2300'
import * as mr8d2301 from './npcR8d2301'
import * as mr8d2302 from './npcR8d2302'
import * as mr8d2303 from './npcR8d2303'
import * as mr8d2304 from './npcR8d2304'
import * as mr8d2305 from './npcR8d2305'
import * as mr8d2306 from './npcR8d2306'
import * as mr8d2307 from './npcR8d2307'
import * as mr8d2308 from './npcR8d2308'
import * as mr8d2309 from './npcR8d2309'
import * as mr8d2310 from './npcR8d2310'
import * as mr8d2311 from './npcR8d2311'
import * as mr8d2312 from './npcR8d2312'
import * as mr8d2313 from './npcR8d2313'
import * as mr8d2314 from './npcR8d2314'
import * as mr8d2315 from './npcR8d2315'
import * as mr8d2316 from './npcR8d2316'
import * as mr8d2317 from './npcR8d2317'
import * as mr8d2318 from './npcR8d2318'
import * as mr8d2319 from './npcR8d2319'
import * as mr8d2320 from './npcR8d2320'
import * as mr8d2321 from './npcR8d2321'
import * as mr8d2322 from './npcR8d2322'
import * as mr8d2323 from './npcR8d2323'
import * as mr8d2324 from './npcR8d2324'
import * as mr8d2325 from './npcR8d2325'
import * as mr8d2326 from './npcR8d2326'
import * as mr8d2327 from './npcR8d2327'
import * as mr8d2328 from './npcR8d2328'
import * as mr8d2329 from './npcR8d2329'
import * as mr8d2330 from './npcR8d2330'
import * as mr8d2331 from './npcR8d2331'
import * as mr8d2332 from './npcR8d2332'
import * as mr8d2333 from './npcR8d2333'
import * as mr8d2334 from './npcR8d2334'
import * as mr8d2335 from './npcR8d2335'
import * as mr8d2336 from './npcR8d2336'
import * as mr8d2337 from './npcR8d2337'
import * as mr8d2338 from './npcR8d2338'
import * as mr8d2339 from './npcR8d2339'
import * as mr8d2340 from './npcR8d2340'
import * as mr8d2341 from './npcR8d2341'
import * as mr8d2342 from './npcR8d2342'
import * as mr8d2343 from './npcR8d2343'
import * as mr8d2344 from './npcR8d2344'
import * as mr8d2345 from './npcR8d2345'
import * as mr8d2346 from './npcR8d2346'
import * as mr8d2347 from './npcR8d2347'
import * as mr8d2348 from './npcR8d2348'
import * as mr8d2349 from './npcR8d2349'
import * as mr8d2350 from './npcR8d2350'
import * as mr8d2351 from './npcR8d2351'
import * as mr8d2352 from './npcR8d2352'
import * as mr8d2353 from './npcR8d2353'
import * as mr8d2354 from './npcR8d2354'
import * as mr8d2355 from './npcR8d2355'
import * as mr8d2356 from './npcR8d2356'
import * as mr8d2357 from './npcR8d2357'
import * as mr8d2358 from './npcR8d2358'
import * as mr8d2359 from './npcR8d2359'
import * as mr8d2360 from './npcR8d2360'
import * as mr8d2361 from './npcR8d2361'
import * as mr8d2362 from './npcR8d2362'
import * as mr8d2363 from './npcR8d2363'
import * as mr8d2364 from './npcR8d2364'
import * as mr8d2365 from './npcR8d2365'
import * as mr8d2366 from './npcR8d2366'
import * as mr8d2367 from './npcR8d2367'
import * as mr8d2368 from './npcR8d2368'
import * as mr8d2369 from './npcR8d2369'
import * as mr8d2370 from './npcR8d2370'
import * as mr8d2371 from './npcR8d2371'
import * as mr8d2372 from './npcR8d2372'
import * as mr8d2373 from './npcR8d2373'
import * as mr8d2374 from './npcR8d2374'
import * as mr8d2375 from './npcR8d2375'
import * as mr8d2376 from './npcR8d2376'
import * as mr8d2377 from './npcR8d2377'
import * as mr8d2378 from './npcR8d2378'
import * as mr8d2379 from './npcR8d2379'
import * as mr8d2380 from './npcR8d2380'
import * as mr8d2381 from './npcR8d2381'
import * as mr8d2382 from './npcR8d2382'
import * as mr8d2383 from './npcR8d2383'
import * as mr8d2384 from './npcR8d2384'
import * as mr8d2385 from './npcR8d2385'
import * as mr8d2386 from './npcR8d2386'
import * as mr8d2387 from './npcR8d2387'
import * as mr8d2388 from './npcR8d2388'
import * as mr8d2389 from './npcR8d2389'
import * as mr8d2390 from './npcR8d2390'
import * as mr8d2391 from './npcR8d2391'
import * as mr8d2392 from './npcR8d2392'
import * as mr8d2393 from './npcR8d2393'
import * as mr8d2394 from './npcR8d2394'
import * as mr8d2395 from './npcR8d2395'
import * as mr8d2396 from './npcR8d2396'
import * as mr8d2397 from './npcR8d2397'
import * as mr8d2398 from './npcR8d2398'
import * as mr8d2399 from './npcR8d2399'
import * as mr8d2400 from './npcR8d2400'
import * as mr8d2401 from './npcR8d2401'
import * as mr8d2402 from './npcR8d2402'
import * as mr8d2403 from './npcR8d2403'
import * as mr8d2404 from './npcR8d2404'
import * as mr8d2405 from './npcR8d2405'
import * as mr8d2406 from './npcR8d2406'
import * as mr8d2407 from './npcR8d2407'
import * as mr8d2408 from './npcR8d2408'
import * as mr8d2409 from './npcR8d2409'
import * as mr8d2410 from './npcR8d2410'
import * as mr8d2411 from './npcR8d2411'
import * as mr8d2412 from './npcR8d2412'
import * as mr8d2413 from './npcR8d2413'
import * as mr8d2414 from './npcR8d2414'
import * as mr8d2415 from './npcR8d2415'
import * as mr8d2416 from './npcR8d2416'
import * as mr8d2417 from './npcR8d2417'
import * as mr8d2418 from './npcR8d2418'
import * as mr8d2419 from './npcR8d2419'
import * as mr8d2420 from './npcR8d2420'
import * as mr8d2421 from './npcR8d2421'
import * as mr8d2422 from './npcR8d2422'
import * as mr8d2423 from './npcR8d2423'
import * as mr8d2424 from './npcR8d2424'
import * as mr8d2425 from './npcR8d2425'
import * as mr8d2426 from './npcR8d2426'
import * as mr8d2427 from './npcR8d2427'
import * as mr8d2428 from './npcR8d2428'
import * as mr8d2429 from './npcR8d2429'
import * as mr8d2430 from './npcR8d2430'
import * as mr8d2431 from './npcR8d2431'
import * as mr8d2432 from './npcR8d2432'
import * as mr8d2433 from './npcR8d2433'
import * as mr8d2434 from './npcR8d2434'
import * as mr8d2435 from './npcR8d2435'
import * as mr8d2436 from './npcR8d2436'
import * as mr8d2437 from './npcR8d2437'
import * as mr8d2438 from './npcR8d2438'
import * as mr8d2439 from './npcR8d2439'
import * as mr8d2440 from './npcR8d2440'
import * as mr8d2441 from './npcR8d2441'
import * as mr8d2442 from './npcR8d2442'
import * as mr8d2443 from './npcR8d2443'
import * as mr8d2444 from './npcR8d2444'
import * as mr8d2445 from './npcR8d2445'
import * as mr8d2446 from './npcR8d2446'
import * as mr8d2447 from './npcR8d2447'
import * as mr8d2448 from './npcR8d2448'
import * as mr8d2449 from './npcR8d2449'
import * as mr8d2450 from './npcR8d2450'
import * as mr8d2451 from './npcR8d2451'
import * as mr8d2452 from './npcR8d2452'
import * as mr8d2453 from './npcR8d2453'
import * as mr8d2454 from './npcR8d2454'
import * as mr8d2455 from './npcR8d2455'
import * as mr8d2456 from './npcR8d2456'
import * as mr8d2457 from './npcR8d2457'
import * as mr8d2458 from './npcR8d2458'
import * as mr8d2459 from './npcR8d2459'
import * as mr8d2460 from './npcR8d2460'
import * as mr8d2461 from './npcR8d2461'
import * as mr8d2462 from './npcR8d2462'
import * as mr8d2463 from './npcR8d2463'
import * as mr8d2464 from './npcR8d2464'
import * as mr8d2465 from './npcR8d2465'
import * as mr8d2466 from './npcR8d2466'
import * as mr8d2467 from './npcR8d2467'
import * as mr8d2468 from './npcR8d2468'
import * as mr8d2469 from './npcR8d2469'
import * as mr8d2470 from './npcR8d2470'
import * as mr8d2471 from './npcR8d2471'
import * as mr8d2472 from './npcR8d2472'
import * as mr8d2473 from './npcR8d2473'
import * as mr8d2474 from './npcR8d2474'
import * as mr8d2475 from './npcR8d2475'
import * as mr8d2476 from './npcR8d2476'
import * as mr8d2477 from './npcR8d2477'
import * as mr8d2478 from './npcR8d2478'
import * as mr8d2479 from './npcR8d2479'
import * as mr8d2480 from './npcR8d2480'
import * as mr8d2481 from './npcR8d2481'
import * as mr8d2482 from './npcR8d2482'
import * as mr8d2483 from './npcR8d2483'
import * as mr8d2484 from './npcR8d2484'
import * as mr8d2485 from './npcR8d2485'
import * as mr8d2486 from './npcR8d2486'
import * as mr8d2487 from './npcR8d2487'
import * as mr8d2488 from './npcR8d2488'
import * as mr8d2489 from './npcR8d2489'
import * as mr8d2490 from './npcR8d2490'
import * as mr8d2491 from './npcR8d2491'
import * as mr8d2492 from './npcR8d2492'
import * as mr8d2493 from './npcR8d2493'
import * as mr8d2494 from './npcR8d2494'
import * as mr8d2495 from './npcR8d2495'
import * as mr8d2496 from './npcR8d2496'
import * as mr8d2497 from './npcR8d2497'
import * as mr8d2498 from './npcR8d2498'
import * as mr8d2499 from './npcR8d2499'
import * as mr8d2500 from './npcR8d2500'
import * as mr8d2501 from './npcR8d2501'
import * as mr8d2502 from './npcR8d2502'
import * as mr8d2503 from './npcR8d2503'
import * as mr8d2504 from './npcR8d2504'
import * as mr8d2505 from './npcR8d2505'
import * as mr8d2506 from './npcR8d2506'
import * as mr8d2507 from './npcR8d2507'
import * as mr8d2508 from './npcR8d2508'
import * as mr8d2509 from './npcR8d2509'
import * as mr8d2510 from './npcR8d2510'
import * as mr8d2511 from './npcR8d2511'
import * as mr8d2512 from './npcR8d2512'
import * as mr8d2513 from './npcR8d2513'
import * as mr8d2514 from './npcR8d2514'
import * as mr8d2515 from './npcR8d2515'
import * as mr8d2516 from './npcR8d2516'
import * as mr8d2517 from './npcR8d2517'
import * as mr8d2518 from './npcR8d2518'
import * as mr8d2519 from './npcR8d2519'
import * as mr8d2520 from './npcR8d2520'
import * as mr8d2521 from './npcR8d2521'
import * as mr8d2522 from './npcR8d2522'
import * as mr8d2523 from './npcR8d2523'
import * as mr8d2524 from './npcR8d2524'
import * as mr8d2525 from './npcR8d2525'
import * as mr8d2526 from './npcR8d2526'
import * as mr8d2527 from './npcR8d2527'
import * as mr8d2528 from './npcR8d2528'
import * as mr8d2529 from './npcR8d2529'
import * as mr8d2530 from './npcR8d2530'
import * as mr8d2531 from './npcR8d2531'
import * as mr8d2532 from './npcR8d2532'
import * as mr8d2533 from './npcR8d2533'
import * as mr8d2534 from './npcR8d2534'
import * as mr8d2535 from './npcR8d2535'
import * as mr8d2536 from './npcR8d2536'
import * as mr8d2537 from './npcR8d2537'
import * as mr8d2538 from './npcR8d2538'
import * as mr8d2539 from './npcR8d2539'
import * as mr8d2540 from './npcR8d2540'
import * as mr8d2541 from './npcR8d2541'
import * as mr8d2542 from './npcR8d2542'
import * as mr8d2543 from './npcR8d2543'
import * as mr8d2544 from './npcR8d2544'
import * as mr8d2545 from './npcR8d2545'
import * as mr8d2546 from './npcR8d2546'
import * as mr8d2547 from './npcR8d2547'
import * as mr8d2548 from './npcR8d2548'
import * as mr8d2549 from './npcR8d2549'
import * as mr8d2550 from './npcR8d2550'
import * as mr8d2551 from './npcR8d2551'
import * as mr8d2552 from './npcR8d2552'
import * as mr8d2553 from './npcR8d2553'
import * as mr8d2554 from './npcR8d2554'
import * as mr8d2555 from './npcR8d2555'
import * as mr8d2556 from './npcR8d2556'
import * as mr8d2557 from './npcR8d2557'
import * as mr8d2558 from './npcR8d2558'
import * as mr8d2559 from './npcR8d2559'
import * as mr8d2560 from './npcR8d2560'
import * as mr8d2561 from './npcR8d2561'
import * as mr8d2562 from './npcR8d2562'
import * as mr8d2563 from './npcR8d2563'
import * as mr8d2564 from './npcR8d2564'
import * as mr8d2565 from './npcR8d2565'
import * as mr8d2566 from './npcR8d2566'
import * as mr8d2567 from './npcR8d2567'
import * as mr8d2568 from './npcR8d2568'
import * as mr8d2569 from './npcR8d2569'
import * as mr8d2570 from './npcR8d2570'
import * as mr8d2571 from './npcR8d2571'
import * as mr8d2572 from './npcR8d2572'
import * as mr8d2573 from './npcR8d2573'
import * as mr8d2574 from './npcR8d2574'
import * as mr8d2575 from './npcR8d2575'
import * as mr8d2576 from './npcR8d2576'
import * as mr8d2577 from './npcR8d2577'
import * as mr8d2578 from './npcR8d2578'
import * as mr8d2579 from './npcR8d2579'
import * as mr8d2580 from './npcR8d2580'
import * as mr8d2581 from './npcR8d2581'
import * as mr8d2582 from './npcR8d2582'
import * as mr8d2583 from './npcR8d2583'
import * as mr8d2584 from './npcR8d2584'
import * as mr8d2585 from './npcR8d2585'
import * as mr8d2586 from './npcR8d2586'
import * as mr8d2587 from './npcR8d2587'
import * as mr8d2588 from './npcR8d2588'
import * as mr8d2589 from './npcR8d2589'
import * as mr8d2590 from './npcR8d2590'
import * as mr8d2591 from './npcR8d2591'
import * as mr8d2592 from './npcR8d2592'
import * as mr8d2593 from './npcR8d2593'
import * as mr8d2594 from './npcR8d2594'
import * as mr8d2595 from './npcR8d2595'
import * as mr8d2596 from './npcR8d2596'
import * as mr8d2597 from './npcR8d2597'
import * as mr8d2598 from './npcR8d2598'
import * as mr8d2599 from './npcR8d2599'
import * as mr8d2600 from './npcR8d2600'
import * as mr8d2601 from './npcR8d2601'
import * as mr8d2602 from './npcR8d2602'
import * as mr8d2603 from './npcR8d2603'
import * as mr8d2604 from './npcR8d2604'
import * as mr8d2605 from './npcR8d2605'
import * as mr8d2606 from './npcR8d2606'
import * as mr8d2607 from './npcR8d2607'
import * as mr8d2608 from './npcR8d2608'
import * as mr8d2609 from './npcR8d2609'
import * as mr8d2610 from './npcR8d2610'
import * as mr8d2611 from './npcR8d2611'
import * as mr8d2612 from './npcR8d2612'
import * as mr8d2613 from './npcR8d2613'
import * as mr8d2614 from './npcR8d2614'
import * as mr8d2615 from './npcR8d2615'
import * as mr8d2616 from './npcR8d2616'
import * as mr8d2617 from './npcR8d2617'
import * as mr8d2618 from './npcR8d2618'
import * as mr8d2619 from './npcR8d2619'
import * as mr8d2620 from './npcR8d2620'
import * as mr8d2621 from './npcR8d2621'
import * as mr8d2622 from './npcR8d2622'
import * as mr8d2623 from './npcR8d2623'
import * as mr8d2624 from './npcR8d2624'
import * as mr8d2625 from './npcR8d2625'
import * as mr8d2626 from './npcR8d2626'
import * as mr8d2627 from './npcR8d2627'
import * as mr8d2628 from './npcR8d2628'
import * as mr8d2629 from './npcR8d2629'
import * as mr8d2630 from './npcR8d2630'
import * as mr8d2631 from './npcR8d2631'
import * as mr8d2632 from './npcR8d2632'
import * as mr8d2633 from './npcR8d2633'
import * as mr8d2634 from './npcR8d2634'
import * as mr8d2635 from './npcR8d2635'
import * as mr8d2636 from './npcR8d2636'
import * as mr8d2637 from './npcR8d2637'
import * as mr8d2638 from './npcR8d2638'
import * as mr8d2639 from './npcR8d2639'
import * as mr8d2640 from './npcR8d2640'
import * as mr8d2641 from './npcR8d2641'
import * as mr8d2642 from './npcR8d2642'
import * as mr8d2643 from './npcR8d2643'
import * as mr8d2644 from './npcR8d2644'
import * as mr8d2645 from './npcR8d2645'
import * as mr8d2646 from './npcR8d2646'
import * as mr8d2647 from './npcR8d2647'
import * as mr8d2648 from './npcR8d2648'
import * as mr8d2649 from './npcR8d2649'
import * as mr8d2650 from './npcR8d2650'
import * as mr8d2651 from './npcR8d2651'
import * as mr8d2652 from './npcR8d2652'
import * as mr8d2653 from './npcR8d2653'
import * as mr8d2654 from './npcR8d2654'
import * as mr8d2655 from './npcR8d2655'
import * as mr8d2656 from './npcR8d2656'
import * as mr8d2657 from './npcR8d2657'
import * as mr8d2658 from './npcR8d2658'
import * as mr8d2659 from './npcR8d2659'
import * as mr8d2660 from './npcR8d2660'
import * as mr8d2661 from './npcR8d2661'
import * as mr8d2662 from './npcR8d2662'
import * as mr8d2663 from './npcR8d2663'
import * as mr8d2664 from './npcR8d2664'
import * as mr8d2665 from './npcR8d2665'
import * as mr8d2666 from './npcR8d2666'
import * as mr8d2667 from './npcR8d2667'
import * as mr8d2668 from './npcR8d2668'
import * as mr8d2669 from './npcR8d2669'
import * as mr8d2670 from './npcR8d2670'
import * as mr8d2671 from './npcR8d2671'
import * as mr8d2672 from './npcR8d2672'
import * as mr8d2673 from './npcR8d2673'
import * as mr8d2674 from './npcR8d2674'
import * as mr8d2675 from './npcR8d2675'
import * as mr8d2676 from './npcR8d2676'
import * as mr8d2677 from './npcR8d2677'
import * as mr8d2678 from './npcR8d2678'
import * as mr8d2679 from './npcR8d2679'
import * as mr8d2680 from './npcR8d2680'
import * as mr8d2681 from './npcR8d2681'
import * as mr8d2682 from './npcR8d2682'
import * as mr8d2683 from './npcR8d2683'
import * as mr8d2684 from './npcR8d2684'
import * as mr8d2685 from './npcR8d2685'
import * as mr8d2686 from './npcR8d2686'
import * as mr8d2687 from './npcR8d2687'
import * as mr8d2688 from './npcR8d2688'
import * as mr8d2689 from './npcR8d2689'
import * as mr8d2690 from './npcR8d2690'
import * as mr8d2691 from './npcR8d2691'
import * as mr8d2692 from './npcR8d2692'
import * as mr8d2693 from './npcR8d2693'
import * as mr8d2694 from './npcR8d2694'
import * as mr8d2695 from './npcR8d2695'
import * as mr8d2696 from './npcR8d2696'
import * as mr8d2697 from './npcR8d2697'
import * as mr8d2698 from './npcR8d2698'
import * as mr8d2699 from './npcR8d2699'
import * as mr8d2700 from './npcR8d2700'
import * as mr8d2701 from './npcR8d2701'
import * as mr8d2702 from './npcR8d2702'
import * as mr8d2703 from './npcR8d2703'
import * as mr8d2704 from './npcR8d2704'
import * as mr8d2705 from './npcR8d2705'
import * as mr8d2706 from './npcR8d2706'
import * as mr8d2707 from './npcR8d2707'
import * as mr8d2708 from './npcR8d2708'
import * as mr8d2709 from './npcR8d2709'
import * as mr8d2710 from './npcR8d2710'
import * as mr8d2711 from './npcR8d2711'
import * as mr8d2712 from './npcR8d2712'
import * as mr8d2713 from './npcR8d2713'
import * as mr8d2714 from './npcR8d2714'
import * as mr8d2715 from './npcR8d2715'
import * as mr8d2716 from './npcR8d2716'
import * as mr8d2717 from './npcR8d2717'
import * as mr8d2718 from './npcR8d2718'
import * as mr8d2719 from './npcR8d2719'
import * as mr8d2720 from './npcR8d2720'
import * as mr8d2721 from './npcR8d2721'
import * as mr8d2722 from './npcR8d2722'
import * as mr8d2723 from './npcR8d2723'
import * as mr8d2724 from './npcR8d2724'
import * as mr8d2725 from './npcR8d2725'
import * as mr8d2726 from './npcR8d2726'
import * as mr8d2727 from './npcR8d2727'
import * as mr8d2728 from './npcR8d2728'
import * as mr8d2729 from './npcR8d2729'
import * as mr8d2730 from './npcR8d2730'
import * as mr8d2731 from './npcR8d2731'
import * as mr8d2732 from './npcR8d2732'
import * as mr8d2733 from './npcR8d2733'
import * as mr8d2734 from './npcR8d2734'
import * as mr8d2735 from './npcR8d2735'
import * as mr8d2736 from './npcR8d2736'
import * as mr8d2737 from './npcR8d2737'
import * as mr8d2738 from './npcR8d2738'
import * as mr8d2739 from './npcR8d2739'
import * as mr8d2740 from './npcR8d2740'
import * as mr8d2741 from './npcR8d2741'
import * as mr8d2742 from './npcR8d2742'
import * as mr8d2743 from './npcR8d2743'
import * as mr8d2744 from './npcR8d2744'
import * as mr8d2745 from './npcR8d2745'
import * as mr8d2746 from './npcR8d2746'
import * as mr8d2747 from './npcR8d2747'
import * as mr8d2748 from './npcR8d2748'
import * as mr8d2749 from './npcR8d2749'
import * as mr8d2750 from './npcR8d2750'
import * as mr8d2751 from './npcR8d2751'
import * as mr8d2752 from './npcR8d2752'
import * as mr8d2753 from './npcR8d2753'
import * as mr8d2754 from './npcR8d2754'
import * as mr8d2755 from './npcR8d2755'
import * as mr8d2756 from './npcR8d2756'
import * as mr8d2757 from './npcR8d2757'
import * as mr8d2758 from './npcR8d2758'
import * as mr8d2759 from './npcR8d2759'
import * as mr8d2760 from './npcR8d2760'
import * as mr8d2761 from './npcR8d2761'
import * as mr8d2762 from './npcR8d2762'
import * as mr8d2763 from './npcR8d2763'
import * as mr8d2764 from './npcR8d2764'
import * as mr8d2765 from './npcR8d2765'
import * as mr8d2766 from './npcR8d2766'
import * as mr8d2767 from './npcR8d2767'
import * as mr8d2768 from './npcR8d2768'
import * as mr8d2769 from './npcR8d2769'
import * as mr8d2770 from './npcR8d2770'
import * as mr8d2771 from './npcR8d2771'
import * as mr8d2772 from './npcR8d2772'
import * as mr8d2773 from './npcR8d2773'
import * as mr8d2774 from './npcR8d2774'
import * as mr8d2775 from './npcR8d2775'
import * as mr8d2776 from './npcR8d2776'
import * as mr8d2777 from './npcR8d2777'
import * as mr8d2778 from './npcR8d2778'
import * as mr8d2779 from './npcR8d2779'
import * as mr8d2780 from './npcR8d2780'
import * as mr8d2781 from './npcR8d2781'
import * as mr8d2782 from './npcR8d2782'
import * as mr8d2783 from './npcR8d2783'
import * as mr8d2784 from './npcR8d2784'
import * as mr8d2785 from './npcR8d2785'
import * as mr8d2786 from './npcR8d2786'
import * as mr8d2787 from './npcR8d2787'
import * as mr8d2788 from './npcR8d2788'
import * as mr8d2789 from './npcR8d2789'
import * as mr8d2790 from './npcR8d2790'
import * as mr8d2791 from './npcR8d2791'
import * as mr8d2792 from './npcR8d2792'
import * as mr8d2793 from './npcR8d2793'
import * as mr8d2794 from './npcR8d2794'
import * as mr8d2795 from './npcR8d2795'
import * as mr8d2796 from './npcR8d2796'
import * as mr8d2797 from './npcR8d2797'
import * as mr8d2798 from './npcR8d2798'
import * as mr8d2799 from './npcR8d2799'
import * as mr8d2800 from './npcR8d2800'
import * as mr8d2801 from './npcR8d2801'
import * as mr8d2802 from './npcR8d2802'
import * as mr8d2803 from './npcR8d2803'
import * as mr8d2804 from './npcR8d2804'
import * as mr8d2805 from './npcR8d2805'
import * as mr8d2806 from './npcR8d2806'
import * as mr8d2807 from './npcR8d2807'
import * as mr8d2808 from './npcR8d2808'
import * as mr8d2809 from './npcR8d2809'
import * as mr8d2810 from './npcR8d2810'
import * as mr8d2811 from './npcR8d2811'
import * as mr8d2812 from './npcR8d2812'
import * as mr8d2813 from './npcR8d2813'
import * as mr8d2814 from './npcR8d2814'
import * as mr8d2815 from './npcR8d2815'
import * as mr8d2816 from './npcR8d2816'
import * as mr8d2817 from './npcR8d2817'
import * as mr8d2818 from './npcR8d2818'
import * as mr8d2819 from './npcR8d2819'
import * as mr8d2820 from './npcR8d2820'
import * as mr8d2821 from './npcR8d2821'
import * as mr8d2822 from './npcR8d2822'
import * as mr8d2823 from './npcR8d2823'
import * as mr8d2824 from './npcR8d2824'
import * as mr8d2825 from './npcR8d2825'
import * as mr8d2826 from './npcR8d2826'
import * as mr8d2827 from './npcR8d2827'
import * as mr8d2828 from './npcR8d2828'
import * as mr8d2829 from './npcR8d2829'
import * as mr8d2830 from './npcR8d2830'
import * as mr8d2831 from './npcR8d2831'
import * as mr8d2832 from './npcR8d2832'
import * as mr8d2833 from './npcR8d2833'
import * as mr8d2834 from './npcR8d2834'
import * as mr8d2835 from './npcR8d2835'
import * as mr8d2836 from './npcR8d2836'
import * as mr8d2837 from './npcR8d2837'
import * as mr8d2838 from './npcR8d2838'
import * as mr8d2839 from './npcR8d2839'
import * as mr8d2840 from './npcR8d2840'
import * as mr8d2841 from './npcR8d2841'
import * as mr8d2842 from './npcR8d2842'
import * as mr8d2843 from './npcR8d2843'
import * as mr8d2844 from './npcR8d2844'
import * as mr8d2845 from './npcR8d2845'
import * as mr8d2846 from './npcR8d2846'
import * as mr8d2847 from './npcR8d2847'
import * as mr8d2848 from './npcR8d2848'
import * as mr8d2849 from './npcR8d2849'
import * as mr8d2850 from './npcR8d2850'
import * as mr8d2851 from './npcR8d2851'
import * as mr8d2852 from './npcR8d2852'
import * as mr8d2853 from './npcR8d2853'
import * as mr8d2854 from './npcR8d2854'
import * as mr8d2855 from './npcR8d2855'
import * as mr8d2856 from './npcR8d2856'
import * as mr8d2857 from './npcR8d2857'
import * as mr8d2858 from './npcR8d2858'
import * as mr8d2859 from './npcR8d2859'
import * as mr8d2860 from './npcR8d2860'
import * as mr8d2861 from './npcR8d2861'
import * as mr8d2862 from './npcR8d2862'
import * as mr8d2863 from './npcR8d2863'
import * as mr8d2864 from './npcR8d2864'
import * as mr8d2865 from './npcR8d2865'
import * as mr8d2866 from './npcR8d2866'
import * as mr8d2867 from './npcR8d2867'
import * as mr8d2868 from './npcR8d2868'
import * as mr8d2869 from './npcR8d2869'
import * as mr8d2870 from './npcR8d2870'
import * as mr8d2871 from './npcR8d2871'
import * as mr8d2872 from './npcR8d2872'
import * as mr8d2873 from './npcR8d2873'
import * as mr8d2874 from './npcR8d2874'
import * as mr8d2875 from './npcR8d2875'
import * as mr8d2876 from './npcR8d2876'
import * as mr8d2877 from './npcR8d2877'
import * as mr8d2878 from './npcR8d2878'
import * as mr8d2879 from './npcR8d2879'
import * as mr8d2880 from './npcR8d2880'
import * as mr8d2881 from './npcR8d2881'
import * as mr8d2882 from './npcR8d2882'
import * as mr8d2883 from './npcR8d2883'
import * as mr8d2884 from './npcR8d2884'
import * as mr8d2885 from './npcR8d2885'
import * as mr8d2886 from './npcR8d2886'
import * as mr8d2887 from './npcR8d2887'
import * as mr8d2888 from './npcR8d2888'
import * as mr8d2889 from './npcR8d2889'
import * as mr8d2890 from './npcR8d2890'
import * as mr8d2891 from './npcR8d2891'
import * as mr8d2892 from './npcR8d2892'
import * as mr8d2893 from './npcR8d2893'
import * as mr8d2894 from './npcR8d2894'
import * as mr8d2895 from './npcR8d2895'
import * as mr8d2896 from './npcR8d2896'
import * as mr8d2897 from './npcR8d2897'
import * as mr8d2898 from './npcR8d2898'
import * as mr8d2899 from './npcR8d2899'
import * as mr8d2900 from './npcR8d2900'
import * as mr8d2901 from './npcR8d2901'
import * as mr8d2902 from './npcR8d2902'
import * as mr8d2903 from './npcR8d2903'
import * as mr8d2904 from './npcR8d2904'
import * as mr8d2905 from './npcR8d2905'
import * as mr8d2906 from './npcR8d2906'
import * as mr8d2907 from './npcR8d2907'
import * as mr8d2908 from './npcR8d2908'
import * as mr8d2909 from './npcR8d2909'
import * as mr8d2910 from './npcR8d2910'
import * as mr8d2911 from './npcR8d2911'
import * as mr8d2912 from './npcR8d2912'
import * as mr8d2913 from './npcR8d2913'
import * as mr8d2914 from './npcR8d2914'
import * as mr8d2915 from './npcR8d2915'
import * as mr8d2916 from './npcR8d2916'
import * as mr8d2917 from './npcR8d2917'
import * as mr8d2918 from './npcR8d2918'
import * as mr8d2919 from './npcR8d2919'
import * as mr8d2920 from './npcR8d2920'
import * as mr8d2921 from './npcR8d2921'
import * as mr8d2922 from './npcR8d2922'
import * as mr8d2923 from './npcR8d2923'
import * as mr8d2924 from './npcR8d2924'
import * as mr8d2925 from './npcR8d2925'
import * as mr8d2926 from './npcR8d2926'
import * as mr8d2927 from './npcR8d2927'
import * as mr8d2928 from './npcR8d2928'
import * as mr8d2929 from './npcR8d2929'
import * as mr8d2930 from './npcR8d2930'
import * as mr8d2931 from './npcR8d2931'
import * as mr8d2932 from './npcR8d2932'
import * as mr8d2933 from './npcR8d2933'
import * as mr8d2934 from './npcR8d2934'
import * as mr8d2935 from './npcR8d2935'
import * as mr8d2936 from './npcR8d2936'
import * as mr8d2937 from './npcR8d2937'
import * as mr8d2938 from './npcR8d2938'
import * as mr8d2939 from './npcR8d2939'
import * as mr8d2940 from './npcR8d2940'
import * as mr8d2941 from './npcR8d2941'
import * as mr8d2942 from './npcR8d2942'
import * as mr8d2943 from './npcR8d2943'
import * as mr8d2944 from './npcR8d2944'
import * as mr8d2945 from './npcR8d2945'
import * as mr8d2946 from './npcR8d2946'
import * as mr8d2947 from './npcR8d2947'
import * as mr8d2948 from './npcR8d2948'
import * as mr8d2949 from './npcR8d2949'
import * as mr8d2950 from './npcR8d2950'
import * as mr8d2951 from './npcR8d2951'
import * as mr8d2952 from './npcR8d2952'
import * as mr8d2953 from './npcR8d2953'
import * as mr8d2954 from './npcR8d2954'
import * as mr8d2955 from './npcR8d2955'
import * as mr8d2956 from './npcR8d2956'
import * as mr8d2957 from './npcR8d2957'
import * as mr8d2958 from './npcR8d2958'
import * as mr8d2959 from './npcR8d2959'
import * as mr8d2960 from './npcR8d2960'
import * as mr8d2961 from './npcR8d2961'
import * as mr8d2962 from './npcR8d2962'
import * as mr8d2963 from './npcR8d2963'
import * as mr8d2964 from './npcR8d2964'
import * as mr8d2965 from './npcR8d2965'
import * as mr8d2966 from './npcR8d2966'
import * as mr8d2967 from './npcR8d2967'
import * as mr8d2968 from './npcR8d2968'
import * as mr8d2969 from './npcR8d2969'
import * as mr8d2970 from './npcR8d2970'
import * as mr8d2971 from './npcR8d2971'
import * as mr8d2972 from './npcR8d2972'
import * as mr8d2973 from './npcR8d2973'
import * as mr8d2974 from './npcR8d2974'
import * as mr8d2975 from './npcR8d2975'
import * as mr8d2976 from './npcR8d2976'
import * as mr8d2977 from './npcR8d2977'
import * as mr8d2978 from './npcR8d2978'
import * as mr8d2979 from './npcR8d2979'
import * as mr8d2980 from './npcR8d2980'
import * as mr8d2981 from './npcR8d2981'
import * as mr8d2982 from './npcR8d2982'
import * as mr8d2983 from './npcR8d2983'
import * as mr8d2984 from './npcR8d2984'
import * as mr8d2985 from './npcR8d2985'
import * as mr8d2986 from './npcR8d2986'
import * as mr8d2987 from './npcR8d2987'
import * as mr8d2988 from './npcR8d2988'
import * as mr8d2989 from './npcR8d2989'
import * as mr8d2990 from './npcR8d2990'
import * as mr8d2991 from './npcR8d2991'
import * as mr8d2992 from './npcR8d2992'
import * as mr8d2993 from './npcR8d2993'
import * as mr8d2994 from './npcR8d2994'
import * as mr8d2995 from './npcR8d2995'
import * as mr8d2996 from './npcR8d2996'
import * as mr8d2997 from './npcR8d2997'
import * as mr8d2998 from './npcR8d2998'
import * as mr8d2999 from './npcR8d2999'
import * as mr8d3000 from './npcR8d3000'

/** 按菜谱顺序排列，索引即轮次号 - 1 */
export const NPC_READOUTS: readonly NpcReadout[] = [
  { key: 'r8d0001', cn: '聪慧度', table: mr8d0001.R8D0001, of: mr8d0001.r8d0001Of, line: mr8d0001.r8d0001Line, level: mr8d0001.r8d0001Level, is: mr8d0001.isR8D0001, ids: mr8d0001.r8d0001Ids },
  { key: 'r8d0002', cn: '睿智度', table: mr8d0002.R8D0002, of: mr8d0002.r8d0002Of, line: mr8d0002.r8d0002Line, level: mr8d0002.r8d0002Level, is: mr8d0002.isR8D0002, ids: mr8d0002.r8d0002Ids },
  { key: 'r8d0003', cn: '机敏度', table: mr8d0003.R8D0003, of: mr8d0003.r8d0003Of, line: mr8d0003.r8d0003Line, level: mr8d0003.r8d0003Level, is: mr8d0003.isR8D0003, ids: mr8d0003.r8d0003Ids },
  { key: 'r8d0004', cn: '伶俐度', table: mr8d0004.R8D0004, of: mr8d0004.r8d0004Of, line: mr8d0004.r8d0004Line, level: mr8d0004.r8d0004Level, is: mr8d0004.isR8D0004, ids: mr8d0004.r8d0004Ids },
  { key: 'r8d0005', cn: '敏锐度', table: mr8d0005.R8D0005, of: mr8d0005.r8d0005Of, line: mr8d0005.r8d0005Line, level: mr8d0005.r8d0005Level, is: mr8d0005.isR8D0005, ids: mr8d0005.r8d0005Ids },
  { key: 'r8d0006', cn: '果敢度', table: mr8d0006.R8D0006, of: mr8d0006.r8d0006Of, line: mr8d0006.r8d0006Line, level: mr8d0006.r8d0006Level, is: mr8d0006.isR8D0006, ids: mr8d0006.r8d0006Ids },
  { key: 'r8d0007', cn: '坚毅度', table: mr8d0007.R8D0007, of: mr8d0007.r8d0007Of, line: mr8d0007.r8d0007Line, level: mr8d0007.r8d0007Level, is: mr8d0007.isR8D0007, ids: mr8d0007.r8d0007Ids },
  { key: 'r8d0008', cn: '沉稳度', table: mr8d0008.R8D0008, of: mr8d0008.r8d0008Of, line: mr8d0008.r8d0008Line, level: mr8d0008.r8d0008Level, is: mr8d0008.isR8D0008, ids: mr8d0008.r8d0008Ids },
  { key: 'r8d0009', cn: '沉着度', table: mr8d0009.R8D0009, of: mr8d0009.r8d0009Of, line: mr8d0009.r8d0009Line, level: mr8d0009.r8d0009Level, is: mr8d0009.isR8D0009, ids: mr8d0009.r8d0009Ids },
  { key: 'r8d0010', cn: '冷静度', table: mr8d0010.R8D0010, of: mr8d0010.r8d0010Of, line: mr8d0010.r8d0010Line, level: mr8d0010.r8d0010Level, is: mr8d0010.isR8D0010, ids: mr8d0010.r8d0010Ids },
  { key: 'r8d0011', cn: '从容度', table: mr8d0011.R8D0011, of: mr8d0011.r8d0011Of, line: mr8d0011.r8d0011Line, level: mr8d0011.r8d0011Level, is: mr8d0011.isR8D0011, ids: mr8d0011.r8d0011Ids },
  { key: 'r8d0012', cn: '镇定度', table: mr8d0012.R8D0012, of: mr8d0012.r8d0012Of, line: mr8d0012.r8d0012Line, level: mr8d0012.r8d0012Level, is: mr8d0012.isR8D0012, ids: mr8d0012.r8d0012Ids },
  { key: 'r8d0013', cn: '果断度', table: mr8d0013.R8D0013, of: mr8d0013.r8d0013Of, line: mr8d0013.r8d0013Line, level: mr8d0013.r8d0013Level, is: mr8d0013.isR8D0013, ids: mr8d0013.r8d0013Ids },
  { key: 'r8d0014', cn: '决绝度', table: mr8d0014.R8D0014, of: mr8d0014.r8d0014Of, line: mr8d0014.r8d0014Line, level: mr8d0014.r8d0014Level, is: mr8d0014.isR8D0014, ids: mr8d0014.r8d0014Ids },
  { key: 'r8d0015', cn: '刚强度', table: mr8d0015.R8D0015, of: mr8d0015.r8d0015Of, line: mr8d0015.r8d0015Line, level: mr8d0015.r8d0015Level, is: mr8d0015.isR8D0015, ids: mr8d0015.r8d0015Ids },
  { key: 'r8d0016', cn: '倔强度', table: mr8d0016.R8D0016, of: mr8d0016.r8d0016Of, line: mr8d0016.r8d0016Line, level: mr8d0016.r8d0016Level, is: mr8d0016.isR8D0016, ids: mr8d0016.r8d0016Ids },
  { key: 'r8d0017', cn: '执着度', table: mr8d0017.R8D0017, of: mr8d0017.r8d0017Of, line: mr8d0017.r8d0017Line, level: mr8d0017.r8d0017Level, is: mr8d0017.isR8D0017, ids: mr8d0017.r8d0017Ids },
  { key: 'r8d0018', cn: '勤勉度', table: mr8d0018.R8D0018, of: mr8d0018.r8d0018Of, line: mr8d0018.r8d0018Line, level: mr8d0018.r8d0018Level, is: mr8d0018.isR8D0018, ids: mr8d0018.r8d0018Ids },
  { key: 'r8d0019', cn: '勤快度', table: mr8d0019.R8D0019, of: mr8d0019.r8d0019Of, line: mr8d0019.r8d0019Line, level: mr8d0019.r8d0019Level, is: mr8d0019.isR8D0019, ids: mr8d0019.r8d0019Ids },
  { key: 'r8d0020', cn: '刻苦度', table: mr8d0020.R8D0020, of: mr8d0020.r8d0020Of, line: mr8d0020.r8d0020Line, level: mr8d0020.r8d0020Level, is: mr8d0020.isR8D0020, ids: mr8d0020.r8d0020Ids },
  { key: 'r8d0021', cn: '认真度', table: mr8d0021.R8D0021, of: mr8d0021.r8d0021Of, line: mr8d0021.r8d0021Line, level: mr8d0021.r8d0021Level, is: mr8d0021.isR8D0021, ids: mr8d0021.r8d0021Ids },
  { key: 'r8d0022', cn: '严谨度', table: mr8d0022.R8D0022, of: mr8d0022.r8d0022Of, line: mr8d0022.r8d0022Line, level: mr8d0022.r8d0022Level, is: mr8d0022.isR8D0022, ids: mr8d0022.r8d0022Ids },
  { key: 'r8d0023', cn: '细致度', table: mr8d0023.R8D0023, of: mr8d0023.r8d0023Of, line: mr8d0023.r8d0023Line, level: mr8d0023.r8d0023Level, is: mr8d0023.isR8D0023, ids: mr8d0023.r8d0023Ids },
  { key: 'r8d0024', cn: '细心度', table: mr8d0024.R8D0024, of: mr8d0024.r8d0024Of, line: mr8d0024.r8d0024Line, level: mr8d0024.r8d0024Level, is: mr8d0024.isR8D0024, ids: mr8d0024.r8d0024Ids },
  { key: 'r8d0025', cn: '耐心度', table: mr8d0025.R8D0025, of: mr8d0025.r8d0025Of, line: mr8d0025.r8d0025Line, level: mr8d0025.r8d0025Level, is: mr8d0025.isR8D0025, ids: mr8d0025.r8d0025Ids },
  { key: 'r8d0026', cn: '踏实度', table: mr8d0026.R8D0026, of: mr8d0026.r8d0026Of, line: mr8d0026.r8d0026Line, level: mr8d0026.r8d0026Level, is: mr8d0026.isR8D0026, ids: mr8d0026.r8d0026Ids },
  { key: 'r8d0027', cn: '稳重度', table: mr8d0027.R8D0027, of: mr8d0027.r8d0027Of, line: mr8d0027.r8d0027Line, level: mr8d0027.r8d0027Level, is: mr8d0027.isR8D0027, ids: mr8d0027.r8d0027Ids },
  { key: 'r8d0028', cn: '老实度', table: mr8d0028.R8D0028, of: mr8d0028.r8d0028Of, line: mr8d0028.r8d0028Line, level: mr8d0028.r8d0028Level, is: mr8d0028.isR8D0028, ids: mr8d0028.r8d0028Ids },
  { key: 'r8d0029', cn: '忠厚度', table: mr8d0029.R8D0029, of: mr8d0029.r8d0029Of, line: mr8d0029.r8d0029Line, level: mr8d0029.r8d0029Level, is: mr8d0029.isR8D0029, ids: mr8d0029.r8d0029Ids },
  { key: 'r8d0030', cn: '诚恳度', table: mr8d0030.R8D0030, of: mr8d0030.r8d0030Of, line: mr8d0030.r8d0030Line, level: mr8d0030.r8d0030Level, is: mr8d0030.isR8D0030, ids: mr8d0030.r8d0030Ids },
  { key: 'r8d0031', cn: '热忱度', table: mr8d0031.R8D0031, of: mr8d0031.r8d0031Of, line: mr8d0031.r8d0031Line, level: mr8d0031.r8d0031Level, is: mr8d0031.isR8D0031, ids: mr8d0031.r8d0031Ids },
  { key: 'r8d0032', cn: '热情度', table: mr8d0032.R8D0032, of: mr8d0032.r8d0032Of, line: mr8d0032.r8d0032Line, level: mr8d0032.r8d0032Level, is: mr8d0032.isR8D0032, ids: mr8d0032.r8d0032Ids },
  { key: 'r8d0033', cn: '开朗度', table: mr8d0033.R8D0033, of: mr8d0033.r8d0033Of, line: mr8d0033.r8d0033Line, level: mr8d0033.r8d0033Level, is: mr8d0033.isR8D0033, ids: mr8d0033.r8d0033Ids },
  { key: 'r8d0034', cn: '乐观度', table: mr8d0034.R8D0034, of: mr8d0034.r8d0034Of, line: mr8d0034.r8d0034Line, level: mr8d0034.r8d0034Level, is: mr8d0034.isR8D0034, ids: mr8d0034.r8d0034Ids },
  { key: 'r8d0035', cn: '豁达度', table: mr8d0035.R8D0035, of: mr8d0035.r8d0035Of, line: mr8d0035.r8d0035Line, level: mr8d0035.r8d0035Level, is: mr8d0035.isR8D0035, ids: mr8d0035.r8d0035Ids },
  { key: 'r8d0036', cn: '大度度', table: mr8d0036.R8D0036, of: mr8d0036.r8d0036Of, line: mr8d0036.r8d0036Line, level: mr8d0036.r8d0036Level, is: mr8d0036.isR8D0036, ids: mr8d0036.r8d0036Ids },
  { key: 'r8d0037', cn: '宽容度', table: mr8d0037.R8D0037, of: mr8d0037.r8d0037Of, line: mr8d0037.r8d0037Line, level: mr8d0037.r8d0037Level, is: mr8d0037.isR8D0037, ids: mr8d0037.r8d0037Ids },
  { key: 'r8d0038', cn: '和善度', table: mr8d0038.R8D0038, of: mr8d0038.r8d0038Of, line: mr8d0038.r8d0038Line, level: mr8d0038.r8d0038Level, is: mr8d0038.isR8D0038, ids: mr8d0038.r8d0038Ids },
  { key: 'r8d0039', cn: '温和度', table: mr8d0039.R8D0039, of: mr8d0039.r8d0039Of, line: mr8d0039.r8d0039Line, level: mr8d0039.r8d0039Level, is: mr8d0039.isR8D0039, ids: mr8d0039.r8d0039Ids },
  { key: 'r8d0040', cn: '亲切度', table: mr8d0040.R8D0040, of: mr8d0040.r8d0040Of, line: mr8d0040.r8d0040Line, level: mr8d0040.r8d0040Level, is: mr8d0040.isR8D0040, ids: mr8d0040.r8d0040Ids },
  { key: 'r8d0041', cn: '谦逊度', table: mr8d0041.R8D0041, of: mr8d0041.r8d0041Of, line: mr8d0041.r8d0041Line, level: mr8d0041.r8d0041Level, is: mr8d0041.isR8D0041, ids: mr8d0041.r8d0041Ids },
  { key: 'r8d0042', cn: '虚心度', table: mr8d0042.R8D0042, of: mr8d0042.r8d0042Of, line: mr8d0042.r8d0042Line, level: mr8d0042.r8d0042Level, is: mr8d0042.isR8D0042, ids: mr8d0042.r8d0042Ids },
  { key: 'r8d0043', cn: '谨慎度', table: mr8d0043.R8D0043, of: mr8d0043.r8d0043Of, line: mr8d0043.r8d0043Line, level: mr8d0043.r8d0043Level, is: mr8d0043.isR8D0043, ids: mr8d0043.r8d0043Ids },
  { key: 'r8d0044', cn: '小心度', table: mr8d0044.R8D0044, of: mr8d0044.r8d0044Of, line: mr8d0044.r8d0044Line, level: mr8d0044.r8d0044Level, is: mr8d0044.isR8D0044, ids: mr8d0044.r8d0044Ids },
  { key: 'r8d0045', cn: '警觉度', table: mr8d0045.R8D0045, of: mr8d0045.r8d0045Of, line: mr8d0045.r8d0045Line, level: mr8d0045.r8d0045Level, is: mr8d0045.isR8D0045, ids: mr8d0045.r8d0045Ids },
  { key: 'r8d0046', cn: '机警度', table: mr8d0046.R8D0046, of: mr8d0046.r8d0046Of, line: mr8d0046.r8d0046Line, level: mr8d0046.r8d0046Level, is: mr8d0046.isR8D0046, ids: mr8d0046.r8d0046Ids },
  { key: 'r8d0047', cn: '精明度', table: mr8d0047.R8D0047, of: mr8d0047.r8d0047Of, line: mr8d0047.r8d0047Line, level: mr8d0047.r8d0047Level, is: mr8d0047.isR8D0047, ids: mr8d0047.r8d0047Ids },
  { key: 'r8d0048', cn: '老练度', table: mr8d0048.R8D0048, of: mr8d0048.r8d0048Of, line: mr8d0048.r8d0048Line, level: mr8d0048.r8d0048Level, is: mr8d0048.isR8D0048, ids: mr8d0048.r8d0048Ids },
  { key: 'r8d0049', cn: '圆滑度', table: mr8d0049.R8D0049, of: mr8d0049.r8d0049Of, line: mr8d0049.r8d0049Line, level: mr8d0049.r8d0049Level, is: mr8d0049.isR8D0049, ids: mr8d0049.r8d0049Ids },
  { key: 'r8d0050', cn: '世故度', table: mr8d0050.R8D0050, of: mr8d0050.r8d0050Of, line: mr8d0050.r8d0050Line, level: mr8d0050.r8d0050Level, is: mr8d0050.isR8D0050, ids: mr8d0050.r8d0050Ids },
  { key: 'r8d0051', cn: '正直度', table: mr8d0051.R8D0051, of: mr8d0051.r8d0051Of, line: mr8d0051.r8d0051Line, level: mr8d0051.r8d0051Level, is: mr8d0051.isR8D0051, ids: mr8d0051.r8d0051Ids },
  { key: 'r8d0052', cn: '耿直度', table: mr8d0052.R8D0052, of: mr8d0052.r8d0052Of, line: mr8d0052.r8d0052Line, level: mr8d0052.r8d0052Level, is: mr8d0052.isR8D0052, ids: mr8d0052.r8d0052Ids },
  { key: 'r8d0053', cn: '刚直度', table: mr8d0053.R8D0053, of: mr8d0053.r8d0053Of, line: mr8d0053.r8d0053Line, level: mr8d0053.r8d0053Level, is: mr8d0053.isR8D0053, ids: mr8d0053.r8d0053Ids },
  { key: 'r8d0054', cn: '仗义度', table: mr8d0054.R8D0054, of: mr8d0054.r8d0054Of, line: mr8d0054.r8d0054Line, level: mr8d0054.r8d0054Level, is: mr8d0054.isR8D0054, ids: mr8d0054.r8d0054Ids },
  { key: 'r8d0055', cn: '侠义度', table: mr8d0055.R8D0055, of: mr8d0055.r8d0055Of, line: mr8d0055.r8d0055Line, level: mr8d0055.r8d0055Level, is: mr8d0055.isR8D0055, ids: mr8d0055.r8d0055Ids },
  { key: 'r8d0056', cn: '仁厚度', table: mr8d0056.R8D0056, of: mr8d0056.r8d0056Of, line: mr8d0056.r8d0056Line, level: mr8d0056.r8d0056Level, is: mr8d0056.isR8D0056, ids: mr8d0056.r8d0056Ids },
  { key: 'r8d0057', cn: '慈悲度', table: mr8d0057.R8D0057, of: mr8d0057.r8d0057Of, line: mr8d0057.r8d0057Line, level: mr8d0057.r8d0057Level, is: mr8d0057.isR8D0057, ids: mr8d0057.r8d0057Ids },
  { key: 'r8d0058', cn: '善良度', table: mr8d0058.R8D0058, of: mr8d0058.r8d0058Of, line: mr8d0058.r8d0058Line, level: mr8d0058.r8d0058Level, is: mr8d0058.isR8D0058, ids: mr8d0058.r8d0058Ids },
  { key: 'r8d0059', cn: '纯真度', table: mr8d0059.R8D0059, of: mr8d0059.r8d0059Of, line: mr8d0059.r8d0059Line, level: mr8d0059.r8d0059Level, is: mr8d0059.isR8D0059, ids: mr8d0059.r8d0059Ids },
  { key: 'r8d0060', cn: '朴实度', table: mr8d0060.R8D0060, of: mr8d0060.r8d0060Of, line: mr8d0060.r8d0060Line, level: mr8d0060.r8d0060Level, is: mr8d0060.isR8D0060, ids: mr8d0060.r8d0060Ids },
  { key: 'r8d0061', cn: '幽默度', table: mr8d0061.R8D0061, of: mr8d0061.r8d0061Of, line: mr8d0061.r8d0061Line, level: mr8d0061.r8d0061Level, is: mr8d0061.isR8D0061, ids: mr8d0061.r8d0061Ids },
  { key: 'r8d0062', cn: '诙谐度', table: mr8d0062.R8D0062, of: mr8d0062.r8d0062Of, line: mr8d0062.r8d0062Line, level: mr8d0062.r8d0062Level, is: mr8d0062.isR8D0062, ids: mr8d0062.r8d0062Ids },
  { key: 'r8d0063', cn: '风趣度', table: mr8d0063.R8D0063, of: mr8d0063.r8d0063Of, line: mr8d0063.r8d0063Line, level: mr8d0063.r8d0063Level, is: mr8d0063.isR8D0063, ids: mr8d0063.r8d0063Ids },
  { key: 'r8d0064', cn: '滑稽度', table: mr8d0064.R8D0064, of: mr8d0064.r8d0064Of, line: mr8d0064.r8d0064Line, level: mr8d0064.r8d0064Level, is: mr8d0064.isR8D0064, ids: mr8d0064.r8d0064Ids },
  { key: 'r8d0065', cn: '自信度', table: mr8d0065.R8D0065, of: mr8d0065.r8d0065Of, line: mr8d0065.r8d0065Line, level: mr8d0065.r8d0065Level, is: mr8d0065.isR8D0065, ids: mr8d0065.r8d0065Ids },
  { key: 'r8d0066', cn: '自强度', table: mr8d0066.R8D0066, of: mr8d0066.r8d0066Of, line: mr8d0066.r8d0066Line, level: mr8d0066.r8d0066Level, is: mr8d0066.isR8D0066, ids: mr8d0066.r8d0066Ids },
  { key: 'r8d0067', cn: '自立度', table: mr8d0067.R8D0067, of: mr8d0067.r8d0067Of, line: mr8d0067.r8d0067Line, level: mr8d0067.r8d0067Level, is: mr8d0067.isR8D0067, ids: mr8d0067.r8d0067Ids },
  { key: 'r8d0068', cn: '勇猛度', table: mr8d0068.R8D0068, of: mr8d0068.r8d0068Of, line: mr8d0068.r8d0068Line, level: mr8d0068.r8d0068Level, is: mr8d0068.isR8D0068, ids: mr8d0068.r8d0068Ids },
  { key: 'r8d0069', cn: '英勇度', table: mr8d0069.R8D0069, of: mr8d0069.r8d0069Of, line: mr8d0069.r8d0069Line, level: mr8d0069.r8d0069Level, is: mr8d0069.isR8D0069, ids: mr8d0069.r8d0069Ids },
  { key: 'r8d0070', cn: '无畏度', table: mr8d0070.R8D0070, of: mr8d0070.r8d0070Of, line: mr8d0070.r8d0070Line, level: mr8d0070.r8d0070Level, is: mr8d0070.isR8D0070, ids: mr8d0070.r8d0070Ids },
  { key: 'r8d0071', cn: '大胆度', table: mr8d0071.R8D0071, of: mr8d0071.r8d0071Of, line: mr8d0071.r8d0071Line, level: mr8d0071.r8d0071Level, is: mr8d0071.isR8D0071, ids: mr8d0071.r8d0071Ids },
  { key: 'r8d0072', cn: '豪爽度', table: mr8d0072.R8D0072, of: mr8d0072.r8d0072Of, line: mr8d0072.r8d0072Line, level: mr8d0072.r8d0072Level, is: mr8d0072.isR8D0072, ids: mr8d0072.r8d0072Ids },
  { key: 'r8d0073', cn: '豪迈度', table: mr8d0073.R8D0073, of: mr8d0073.r8d0073Of, line: mr8d0073.r8d0073Line, level: mr8d0073.r8d0073Level, is: mr8d0073.isR8D0073, ids: mr8d0073.r8d0073Ids },
  { key: 'r8d0074', cn: '粗犷度', table: mr8d0074.R8D0074, of: mr8d0074.r8d0074Of, line: mr8d0074.r8d0074Line, level: mr8d0074.r8d0074Level, is: mr8d0074.isR8D0074, ids: mr8d0074.r8d0074Ids },
  { key: 'r8d0075', cn: '豪放度', table: mr8d0075.R8D0075, of: mr8d0075.r8d0075Of, line: mr8d0075.r8d0075Line, level: mr8d0075.r8d0075Level, is: mr8d0075.isR8D0075, ids: mr8d0075.r8d0075Ids },
  { key: 'r8d0076', cn: '直率度', table: mr8d0076.R8D0076, of: mr8d0076.r8d0076Of, line: mr8d0076.r8d0076Line, level: mr8d0076.r8d0076Level, is: mr8d0076.isR8D0076, ids: mr8d0076.r8d0076Ids },
  { key: 'r8d0077', cn: '坦率度', table: mr8d0077.R8D0077, of: mr8d0077.r8d0077Of, line: mr8d0077.r8d0077Line, level: mr8d0077.r8d0077Level, is: mr8d0077.isR8D0077, ids: mr8d0077.r8d0077Ids },
  { key: 'r8d0078', cn: '真诚度', table: mr8d0078.R8D0078, of: mr8d0078.r8d0078Of, line: mr8d0078.r8d0078Line, level: mr8d0078.r8d0078Level, is: mr8d0078.isR8D0078, ids: mr8d0078.r8d0078Ids },
  { key: 'r8d0079', cn: '细腻度', table: mr8d0079.R8D0079, of: mr8d0079.r8d0079Of, line: mr8d0079.r8d0079Line, level: mr8d0079.r8d0079Level, is: mr8d0079.isR8D0079, ids: mr8d0079.r8d0079Ids },
  { key: 'r8d0080', cn: '温柔度', table: mr8d0080.R8D0080, of: mr8d0080.r8d0080Of, line: mr8d0080.r8d0080Line, level: mr8d0080.r8d0080Level, is: mr8d0080.isR8D0080, ids: mr8d0080.r8d0080Ids },
  { key: 'r8d0081', cn: '体贴度', table: mr8d0081.R8D0081, of: mr8d0081.r8d0081Of, line: mr8d0081.r8d0081Line, level: mr8d0081.r8d0081Level, is: mr8d0081.isR8D0081, ids: mr8d0081.r8d0081Ids },
  { key: 'r8d0082', cn: '周到度', table: mr8d0082.R8D0082, of: mr8d0082.r8d0082Of, line: mr8d0082.r8d0082Line, level: mr8d0082.r8d0082Level, is: mr8d0082.isR8D0082, ids: mr8d0082.r8d0082Ids },
  { key: 'r8d0083', cn: '勤俭度', table: mr8d0083.R8D0083, of: mr8d0083.r8d0083Of, line: mr8d0083.r8d0083Line, level: mr8d0083.r8d0083Level, is: mr8d0083.isR8D0083, ids: mr8d0083.r8d0083Ids },
  { key: 'r8d0084', cn: '朴素度', table: mr8d0084.R8D0084, of: mr8d0084.r8d0084Of, line: mr8d0084.r8d0084Line, level: mr8d0084.r8d0084Level, is: mr8d0084.isR8D0084, ids: mr8d0084.r8d0084Ids },
  { key: 'r8d0085', cn: '节俭度', table: mr8d0085.R8D0085, of: mr8d0085.r8d0085Of, line: mr8d0085.r8d0085Line, level: mr8d0085.r8d0085Level, is: mr8d0085.isR8D0085, ids: mr8d0085.r8d0085Ids },
  { key: 'r8d0086', cn: '节约度', table: mr8d0086.R8D0086, of: mr8d0086.r8d0086Of, line: mr8d0086.r8d0086Line, level: mr8d0086.r8d0086Level, is: mr8d0086.isR8D0086, ids: mr8d0086.r8d0086Ids },
  { key: 'r8d0087', cn: '廉洁度', table: mr8d0087.R8D0087, of: mr8d0087.r8d0087Of, line: mr8d0087.r8d0087Line, level: mr8d0087.r8d0087Level, is: mr8d0087.isR8D0087, ids: mr8d0087.r8d0087Ids },
  { key: 'r8d0088', cn: '清白度', table: mr8d0088.R8D0088, of: mr8d0088.r8d0088Of, line: mr8d0088.r8d0088Line, level: mr8d0088.r8d0088Level, is: mr8d0088.isR8D0088, ids: mr8d0088.r8d0088Ids },
  { key: 'r8d0089', cn: '守信度', table: mr8d0089.R8D0089, of: mr8d0089.r8d0089Of, line: mr8d0089.r8d0089Line, level: mr8d0089.r8d0089Level, is: mr8d0089.isR8D0089, ids: mr8d0089.r8d0089Ids },
  { key: 'r8d0090', cn: '守时度', table: mr8d0090.R8D0090, of: mr8d0090.r8d0090Of, line: mr8d0090.r8d0090Line, level: mr8d0090.r8d0090Level, is: mr8d0090.isR8D0090, ids: mr8d0090.r8d0090Ids },
  { key: 'r8d0091', cn: '负责度', table: mr8d0091.R8D0091, of: mr8d0091.r8d0091Of, line: mr8d0091.r8d0091Line, level: mr8d0091.r8d0091Level, is: mr8d0091.isR8D0091, ids: mr8d0091.r8d0091Ids },
  { key: 'r8d0092', cn: '担当度', table: mr8d0092.R8D0092, of: mr8d0092.r8d0092Of, line: mr8d0092.r8d0092Line, level: mr8d0092.r8d0092Level, is: mr8d0092.isR8D0092, ids: mr8d0092.r8d0092Ids },
  { key: 'r8d0093', cn: '无私度', table: mr8d0093.R8D0093, of: mr8d0093.r8d0093Of, line: mr8d0093.r8d0093Line, level: mr8d0093.r8d0093Level, is: mr8d0093.isR8D0093, ids: mr8d0093.r8d0093Ids },
  { key: 'r8d0094', cn: '慷慨度', table: mr8d0094.R8D0094, of: mr8d0094.r8d0094Of, line: mr8d0094.r8d0094Line, level: mr8d0094.r8d0094Level, is: mr8d0094.isR8D0094, ids: mr8d0094.r8d0094Ids },
  { key: 'r8d0095', cn: '大方度', table: mr8d0095.R8D0095, of: mr8d0095.r8d0095Of, line: mr8d0095.r8d0095Line, level: mr8d0095.r8d0095Level, is: mr8d0095.isR8D0095, ids: mr8d0095.r8d0095Ids },
  { key: 'r8d0096', cn: '专心度', table: mr8d0096.R8D0096, of: mr8d0096.r8d0096Of, line: mr8d0096.r8d0096Line, level: mr8d0096.r8d0096Level, is: mr8d0096.isR8D0096, ids: mr8d0096.r8d0096Ids },
  { key: 'r8d0097', cn: '恒心度', table: mr8d0097.R8D0097, of: mr8d0097.r8d0097Of, line: mr8d0097.r8d0097Line, level: mr8d0097.r8d0097Level, is: mr8d0097.isR8D0097, ids: mr8d0097.r8d0097Ids },
  { key: 'r8d0098', cn: '毅力度', table: mr8d0098.R8D0098, of: mr8d0098.r8d0098Of, line: mr8d0098.r8d0098Line, level: mr8d0098.r8d0098Level, is: mr8d0098.isR8D0098, ids: mr8d0098.r8d0098Ids },
  { key: 'r8d0099', cn: '机智度', table: mr8d0099.R8D0099, of: mr8d0099.r8d0099Of, line: mr8d0099.r8d0099Line, level: mr8d0099.r8d0099Level, is: mr8d0099.isR8D0099, ids: mr8d0099.r8d0099Ids },
  { key: 'r8d0100', cn: '灵巧度', table: mr8d0100.R8D0100, of: mr8d0100.r8d0100Of, line: mr8d0100.r8d0100Line, level: mr8d0100.r8d0100Level, is: mr8d0100.isR8D0100, ids: mr8d0100.r8d0100Ids },
  { key: 'r8d0101', cn: '聪慧感', table: mr8d0101.R8D0101, of: mr8d0101.r8d0101Of, line: mr8d0101.r8d0101Line, level: mr8d0101.r8d0101Level, is: mr8d0101.isR8D0101, ids: mr8d0101.r8d0101Ids },
  { key: 'r8d0102', cn: '睿智感', table: mr8d0102.R8D0102, of: mr8d0102.r8d0102Of, line: mr8d0102.r8d0102Line, level: mr8d0102.r8d0102Level, is: mr8d0102.isR8D0102, ids: mr8d0102.r8d0102Ids },
  { key: 'r8d0103', cn: '机敏感', table: mr8d0103.R8D0103, of: mr8d0103.r8d0103Of, line: mr8d0103.r8d0103Line, level: mr8d0103.r8d0103Level, is: mr8d0103.isR8D0103, ids: mr8d0103.r8d0103Ids },
  { key: 'r8d0104', cn: '伶俐感', table: mr8d0104.R8D0104, of: mr8d0104.r8d0104Of, line: mr8d0104.r8d0104Line, level: mr8d0104.r8d0104Level, is: mr8d0104.isR8D0104, ids: mr8d0104.r8d0104Ids },
  { key: 'r8d0105', cn: '敏锐感', table: mr8d0105.R8D0105, of: mr8d0105.r8d0105Of, line: mr8d0105.r8d0105Line, level: mr8d0105.r8d0105Level, is: mr8d0105.isR8D0105, ids: mr8d0105.r8d0105Ids },
  { key: 'r8d0106', cn: '果敢感', table: mr8d0106.R8D0106, of: mr8d0106.r8d0106Of, line: mr8d0106.r8d0106Line, level: mr8d0106.r8d0106Level, is: mr8d0106.isR8D0106, ids: mr8d0106.r8d0106Ids },
  { key: 'r8d0107', cn: '坚毅感', table: mr8d0107.R8D0107, of: mr8d0107.r8d0107Of, line: mr8d0107.r8d0107Line, level: mr8d0107.r8d0107Level, is: mr8d0107.isR8D0107, ids: mr8d0107.r8d0107Ids },
  { key: 'r8d0108', cn: '沉稳感', table: mr8d0108.R8D0108, of: mr8d0108.r8d0108Of, line: mr8d0108.r8d0108Line, level: mr8d0108.r8d0108Level, is: mr8d0108.isR8D0108, ids: mr8d0108.r8d0108Ids },
  { key: 'r8d0109', cn: '沉着感', table: mr8d0109.R8D0109, of: mr8d0109.r8d0109Of, line: mr8d0109.r8d0109Line, level: mr8d0109.r8d0109Level, is: mr8d0109.isR8D0109, ids: mr8d0109.r8d0109Ids },
  { key: 'r8d0110', cn: '冷静感', table: mr8d0110.R8D0110, of: mr8d0110.r8d0110Of, line: mr8d0110.r8d0110Line, level: mr8d0110.r8d0110Level, is: mr8d0110.isR8D0110, ids: mr8d0110.r8d0110Ids },
  { key: 'r8d0111', cn: '从容感', table: mr8d0111.R8D0111, of: mr8d0111.r8d0111Of, line: mr8d0111.r8d0111Line, level: mr8d0111.r8d0111Level, is: mr8d0111.isR8D0111, ids: mr8d0111.r8d0111Ids },
  { key: 'r8d0112', cn: '镇定感', table: mr8d0112.R8D0112, of: mr8d0112.r8d0112Of, line: mr8d0112.r8d0112Line, level: mr8d0112.r8d0112Level, is: mr8d0112.isR8D0112, ids: mr8d0112.r8d0112Ids },
  { key: 'r8d0113', cn: '果断感', table: mr8d0113.R8D0113, of: mr8d0113.r8d0113Of, line: mr8d0113.r8d0113Line, level: mr8d0113.r8d0113Level, is: mr8d0113.isR8D0113, ids: mr8d0113.r8d0113Ids },
  { key: 'r8d0114', cn: '决绝感', table: mr8d0114.R8D0114, of: mr8d0114.r8d0114Of, line: mr8d0114.r8d0114Line, level: mr8d0114.r8d0114Level, is: mr8d0114.isR8D0114, ids: mr8d0114.r8d0114Ids },
  { key: 'r8d0115', cn: '刚强感', table: mr8d0115.R8D0115, of: mr8d0115.r8d0115Of, line: mr8d0115.r8d0115Line, level: mr8d0115.r8d0115Level, is: mr8d0115.isR8D0115, ids: mr8d0115.r8d0115Ids },
  { key: 'r8d0116', cn: '倔强感', table: mr8d0116.R8D0116, of: mr8d0116.r8d0116Of, line: mr8d0116.r8d0116Line, level: mr8d0116.r8d0116Level, is: mr8d0116.isR8D0116, ids: mr8d0116.r8d0116Ids },
  { key: 'r8d0117', cn: '执着感', table: mr8d0117.R8D0117, of: mr8d0117.r8d0117Of, line: mr8d0117.r8d0117Line, level: mr8d0117.r8d0117Level, is: mr8d0117.isR8D0117, ids: mr8d0117.r8d0117Ids },
  { key: 'r8d0118', cn: '勤勉感', table: mr8d0118.R8D0118, of: mr8d0118.r8d0118Of, line: mr8d0118.r8d0118Line, level: mr8d0118.r8d0118Level, is: mr8d0118.isR8D0118, ids: mr8d0118.r8d0118Ids },
  { key: 'r8d0119', cn: '勤快感', table: mr8d0119.R8D0119, of: mr8d0119.r8d0119Of, line: mr8d0119.r8d0119Line, level: mr8d0119.r8d0119Level, is: mr8d0119.isR8D0119, ids: mr8d0119.r8d0119Ids },
  { key: 'r8d0120', cn: '刻苦感', table: mr8d0120.R8D0120, of: mr8d0120.r8d0120Of, line: mr8d0120.r8d0120Line, level: mr8d0120.r8d0120Level, is: mr8d0120.isR8D0120, ids: mr8d0120.r8d0120Ids },
  { key: 'r8d0121', cn: '认真感', table: mr8d0121.R8D0121, of: mr8d0121.r8d0121Of, line: mr8d0121.r8d0121Line, level: mr8d0121.r8d0121Level, is: mr8d0121.isR8D0121, ids: mr8d0121.r8d0121Ids },
  { key: 'r8d0122', cn: '严谨感', table: mr8d0122.R8D0122, of: mr8d0122.r8d0122Of, line: mr8d0122.r8d0122Line, level: mr8d0122.r8d0122Level, is: mr8d0122.isR8D0122, ids: mr8d0122.r8d0122Ids },
  { key: 'r8d0123', cn: '细致感', table: mr8d0123.R8D0123, of: mr8d0123.r8d0123Of, line: mr8d0123.r8d0123Line, level: mr8d0123.r8d0123Level, is: mr8d0123.isR8D0123, ids: mr8d0123.r8d0123Ids },
  { key: 'r8d0124', cn: '细心感', table: mr8d0124.R8D0124, of: mr8d0124.r8d0124Of, line: mr8d0124.r8d0124Line, level: mr8d0124.r8d0124Level, is: mr8d0124.isR8D0124, ids: mr8d0124.r8d0124Ids },
  { key: 'r8d0125', cn: '耐心感', table: mr8d0125.R8D0125, of: mr8d0125.r8d0125Of, line: mr8d0125.r8d0125Line, level: mr8d0125.r8d0125Level, is: mr8d0125.isR8D0125, ids: mr8d0125.r8d0125Ids },
  { key: 'r8d0126', cn: '踏实感', table: mr8d0126.R8D0126, of: mr8d0126.r8d0126Of, line: mr8d0126.r8d0126Line, level: mr8d0126.r8d0126Level, is: mr8d0126.isR8D0126, ids: mr8d0126.r8d0126Ids },
  { key: 'r8d0127', cn: '稳重感', table: mr8d0127.R8D0127, of: mr8d0127.r8d0127Of, line: mr8d0127.r8d0127Line, level: mr8d0127.r8d0127Level, is: mr8d0127.isR8D0127, ids: mr8d0127.r8d0127Ids },
  { key: 'r8d0128', cn: '老实感', table: mr8d0128.R8D0128, of: mr8d0128.r8d0128Of, line: mr8d0128.r8d0128Line, level: mr8d0128.r8d0128Level, is: mr8d0128.isR8D0128, ids: mr8d0128.r8d0128Ids },
  { key: 'r8d0129', cn: '忠厚感', table: mr8d0129.R8D0129, of: mr8d0129.r8d0129Of, line: mr8d0129.r8d0129Line, level: mr8d0129.r8d0129Level, is: mr8d0129.isR8D0129, ids: mr8d0129.r8d0129Ids },
  { key: 'r8d0130', cn: '诚恳感', table: mr8d0130.R8D0130, of: mr8d0130.r8d0130Of, line: mr8d0130.r8d0130Line, level: mr8d0130.r8d0130Level, is: mr8d0130.isR8D0130, ids: mr8d0130.r8d0130Ids },
  { key: 'r8d0131', cn: '热忱感', table: mr8d0131.R8D0131, of: mr8d0131.r8d0131Of, line: mr8d0131.r8d0131Line, level: mr8d0131.r8d0131Level, is: mr8d0131.isR8D0131, ids: mr8d0131.r8d0131Ids },
  { key: 'r8d0132', cn: '热情感', table: mr8d0132.R8D0132, of: mr8d0132.r8d0132Of, line: mr8d0132.r8d0132Line, level: mr8d0132.r8d0132Level, is: mr8d0132.isR8D0132, ids: mr8d0132.r8d0132Ids },
  { key: 'r8d0133', cn: '开朗感', table: mr8d0133.R8D0133, of: mr8d0133.r8d0133Of, line: mr8d0133.r8d0133Line, level: mr8d0133.r8d0133Level, is: mr8d0133.isR8D0133, ids: mr8d0133.r8d0133Ids },
  { key: 'r8d0134', cn: '乐观感', table: mr8d0134.R8D0134, of: mr8d0134.r8d0134Of, line: mr8d0134.r8d0134Line, level: mr8d0134.r8d0134Level, is: mr8d0134.isR8D0134, ids: mr8d0134.r8d0134Ids },
  { key: 'r8d0135', cn: '豁达感', table: mr8d0135.R8D0135, of: mr8d0135.r8d0135Of, line: mr8d0135.r8d0135Line, level: mr8d0135.r8d0135Level, is: mr8d0135.isR8D0135, ids: mr8d0135.r8d0135Ids },
  { key: 'r8d0136', cn: '大度感', table: mr8d0136.R8D0136, of: mr8d0136.r8d0136Of, line: mr8d0136.r8d0136Line, level: mr8d0136.r8d0136Level, is: mr8d0136.isR8D0136, ids: mr8d0136.r8d0136Ids },
  { key: 'r8d0137', cn: '宽容感', table: mr8d0137.R8D0137, of: mr8d0137.r8d0137Of, line: mr8d0137.r8d0137Line, level: mr8d0137.r8d0137Level, is: mr8d0137.isR8D0137, ids: mr8d0137.r8d0137Ids },
  { key: 'r8d0138', cn: '和善感', table: mr8d0138.R8D0138, of: mr8d0138.r8d0138Of, line: mr8d0138.r8d0138Line, level: mr8d0138.r8d0138Level, is: mr8d0138.isR8D0138, ids: mr8d0138.r8d0138Ids },
  { key: 'r8d0139', cn: '温和感', table: mr8d0139.R8D0139, of: mr8d0139.r8d0139Of, line: mr8d0139.r8d0139Line, level: mr8d0139.r8d0139Level, is: mr8d0139.isR8D0139, ids: mr8d0139.r8d0139Ids },
  { key: 'r8d0140', cn: '亲切感', table: mr8d0140.R8D0140, of: mr8d0140.r8d0140Of, line: mr8d0140.r8d0140Line, level: mr8d0140.r8d0140Level, is: mr8d0140.isR8D0140, ids: mr8d0140.r8d0140Ids },
  { key: 'r8d0141', cn: '谦逊感', table: mr8d0141.R8D0141, of: mr8d0141.r8d0141Of, line: mr8d0141.r8d0141Line, level: mr8d0141.r8d0141Level, is: mr8d0141.isR8D0141, ids: mr8d0141.r8d0141Ids },
  { key: 'r8d0142', cn: '虚心感', table: mr8d0142.R8D0142, of: mr8d0142.r8d0142Of, line: mr8d0142.r8d0142Line, level: mr8d0142.r8d0142Level, is: mr8d0142.isR8D0142, ids: mr8d0142.r8d0142Ids },
  { key: 'r8d0143', cn: '谨慎感', table: mr8d0143.R8D0143, of: mr8d0143.r8d0143Of, line: mr8d0143.r8d0143Line, level: mr8d0143.r8d0143Level, is: mr8d0143.isR8D0143, ids: mr8d0143.r8d0143Ids },
  { key: 'r8d0144', cn: '小心感', table: mr8d0144.R8D0144, of: mr8d0144.r8d0144Of, line: mr8d0144.r8d0144Line, level: mr8d0144.r8d0144Level, is: mr8d0144.isR8D0144, ids: mr8d0144.r8d0144Ids },
  { key: 'r8d0145', cn: '警觉感', table: mr8d0145.R8D0145, of: mr8d0145.r8d0145Of, line: mr8d0145.r8d0145Line, level: mr8d0145.r8d0145Level, is: mr8d0145.isR8D0145, ids: mr8d0145.r8d0145Ids },
  { key: 'r8d0146', cn: '机警感', table: mr8d0146.R8D0146, of: mr8d0146.r8d0146Of, line: mr8d0146.r8d0146Line, level: mr8d0146.r8d0146Level, is: mr8d0146.isR8D0146, ids: mr8d0146.r8d0146Ids },
  { key: 'r8d0147', cn: '精明感', table: mr8d0147.R8D0147, of: mr8d0147.r8d0147Of, line: mr8d0147.r8d0147Line, level: mr8d0147.r8d0147Level, is: mr8d0147.isR8D0147, ids: mr8d0147.r8d0147Ids },
  { key: 'r8d0148', cn: '老练感', table: mr8d0148.R8D0148, of: mr8d0148.r8d0148Of, line: mr8d0148.r8d0148Line, level: mr8d0148.r8d0148Level, is: mr8d0148.isR8D0148, ids: mr8d0148.r8d0148Ids },
  { key: 'r8d0149', cn: '圆滑感', table: mr8d0149.R8D0149, of: mr8d0149.r8d0149Of, line: mr8d0149.r8d0149Line, level: mr8d0149.r8d0149Level, is: mr8d0149.isR8D0149, ids: mr8d0149.r8d0149Ids },
  { key: 'r8d0150', cn: '世故感', table: mr8d0150.R8D0150, of: mr8d0150.r8d0150Of, line: mr8d0150.r8d0150Line, level: mr8d0150.r8d0150Level, is: mr8d0150.isR8D0150, ids: mr8d0150.r8d0150Ids },
  { key: 'r8d0151', cn: '正直感', table: mr8d0151.R8D0151, of: mr8d0151.r8d0151Of, line: mr8d0151.r8d0151Line, level: mr8d0151.r8d0151Level, is: mr8d0151.isR8D0151, ids: mr8d0151.r8d0151Ids },
  { key: 'r8d0152', cn: '耿直感', table: mr8d0152.R8D0152, of: mr8d0152.r8d0152Of, line: mr8d0152.r8d0152Line, level: mr8d0152.r8d0152Level, is: mr8d0152.isR8D0152, ids: mr8d0152.r8d0152Ids },
  { key: 'r8d0153', cn: '刚直感', table: mr8d0153.R8D0153, of: mr8d0153.r8d0153Of, line: mr8d0153.r8d0153Line, level: mr8d0153.r8d0153Level, is: mr8d0153.isR8D0153, ids: mr8d0153.r8d0153Ids },
  { key: 'r8d0154', cn: '仗义感', table: mr8d0154.R8D0154, of: mr8d0154.r8d0154Of, line: mr8d0154.r8d0154Line, level: mr8d0154.r8d0154Level, is: mr8d0154.isR8D0154, ids: mr8d0154.r8d0154Ids },
  { key: 'r8d0155', cn: '侠义感', table: mr8d0155.R8D0155, of: mr8d0155.r8d0155Of, line: mr8d0155.r8d0155Line, level: mr8d0155.r8d0155Level, is: mr8d0155.isR8D0155, ids: mr8d0155.r8d0155Ids },
  { key: 'r8d0156', cn: '仁厚感', table: mr8d0156.R8D0156, of: mr8d0156.r8d0156Of, line: mr8d0156.r8d0156Line, level: mr8d0156.r8d0156Level, is: mr8d0156.isR8D0156, ids: mr8d0156.r8d0156Ids },
  { key: 'r8d0157', cn: '慈悲感', table: mr8d0157.R8D0157, of: mr8d0157.r8d0157Of, line: mr8d0157.r8d0157Line, level: mr8d0157.r8d0157Level, is: mr8d0157.isR8D0157, ids: mr8d0157.r8d0157Ids },
  { key: 'r8d0158', cn: '善良感', table: mr8d0158.R8D0158, of: mr8d0158.r8d0158Of, line: mr8d0158.r8d0158Line, level: mr8d0158.r8d0158Level, is: mr8d0158.isR8D0158, ids: mr8d0158.r8d0158Ids },
  { key: 'r8d0159', cn: '纯真感', table: mr8d0159.R8D0159, of: mr8d0159.r8d0159Of, line: mr8d0159.r8d0159Line, level: mr8d0159.r8d0159Level, is: mr8d0159.isR8D0159, ids: mr8d0159.r8d0159Ids },
  { key: 'r8d0160', cn: '朴实感', table: mr8d0160.R8D0160, of: mr8d0160.r8d0160Of, line: mr8d0160.r8d0160Line, level: mr8d0160.r8d0160Level, is: mr8d0160.isR8D0160, ids: mr8d0160.r8d0160Ids },
  { key: 'r8d0161', cn: '幽默感', table: mr8d0161.R8D0161, of: mr8d0161.r8d0161Of, line: mr8d0161.r8d0161Line, level: mr8d0161.r8d0161Level, is: mr8d0161.isR8D0161, ids: mr8d0161.r8d0161Ids },
  { key: 'r8d0162', cn: '诙谐感', table: mr8d0162.R8D0162, of: mr8d0162.r8d0162Of, line: mr8d0162.r8d0162Line, level: mr8d0162.r8d0162Level, is: mr8d0162.isR8D0162, ids: mr8d0162.r8d0162Ids },
  { key: 'r8d0163', cn: '风趣感', table: mr8d0163.R8D0163, of: mr8d0163.r8d0163Of, line: mr8d0163.r8d0163Line, level: mr8d0163.r8d0163Level, is: mr8d0163.isR8D0163, ids: mr8d0163.r8d0163Ids },
  { key: 'r8d0164', cn: '滑稽感', table: mr8d0164.R8D0164, of: mr8d0164.r8d0164Of, line: mr8d0164.r8d0164Line, level: mr8d0164.r8d0164Level, is: mr8d0164.isR8D0164, ids: mr8d0164.r8d0164Ids },
  { key: 'r8d0165', cn: '自信感', table: mr8d0165.R8D0165, of: mr8d0165.r8d0165Of, line: mr8d0165.r8d0165Line, level: mr8d0165.r8d0165Level, is: mr8d0165.isR8D0165, ids: mr8d0165.r8d0165Ids },
  { key: 'r8d0166', cn: '自强感', table: mr8d0166.R8D0166, of: mr8d0166.r8d0166Of, line: mr8d0166.r8d0166Line, level: mr8d0166.r8d0166Level, is: mr8d0166.isR8D0166, ids: mr8d0166.r8d0166Ids },
  { key: 'r8d0167', cn: '自立感', table: mr8d0167.R8D0167, of: mr8d0167.r8d0167Of, line: mr8d0167.r8d0167Line, level: mr8d0167.r8d0167Level, is: mr8d0167.isR8D0167, ids: mr8d0167.r8d0167Ids },
  { key: 'r8d0168', cn: '勇猛感', table: mr8d0168.R8D0168, of: mr8d0168.r8d0168Of, line: mr8d0168.r8d0168Line, level: mr8d0168.r8d0168Level, is: mr8d0168.isR8D0168, ids: mr8d0168.r8d0168Ids },
  { key: 'r8d0169', cn: '英勇感', table: mr8d0169.R8D0169, of: mr8d0169.r8d0169Of, line: mr8d0169.r8d0169Line, level: mr8d0169.r8d0169Level, is: mr8d0169.isR8D0169, ids: mr8d0169.r8d0169Ids },
  { key: 'r8d0170', cn: '无畏感', table: mr8d0170.R8D0170, of: mr8d0170.r8d0170Of, line: mr8d0170.r8d0170Line, level: mr8d0170.r8d0170Level, is: mr8d0170.isR8D0170, ids: mr8d0170.r8d0170Ids },
  { key: 'r8d0171', cn: '大胆感', table: mr8d0171.R8D0171, of: mr8d0171.r8d0171Of, line: mr8d0171.r8d0171Line, level: mr8d0171.r8d0171Level, is: mr8d0171.isR8D0171, ids: mr8d0171.r8d0171Ids },
  { key: 'r8d0172', cn: '豪爽感', table: mr8d0172.R8D0172, of: mr8d0172.r8d0172Of, line: mr8d0172.r8d0172Line, level: mr8d0172.r8d0172Level, is: mr8d0172.isR8D0172, ids: mr8d0172.r8d0172Ids },
  { key: 'r8d0173', cn: '豪迈感', table: mr8d0173.R8D0173, of: mr8d0173.r8d0173Of, line: mr8d0173.r8d0173Line, level: mr8d0173.r8d0173Level, is: mr8d0173.isR8D0173, ids: mr8d0173.r8d0173Ids },
  { key: 'r8d0174', cn: '粗犷感', table: mr8d0174.R8D0174, of: mr8d0174.r8d0174Of, line: mr8d0174.r8d0174Line, level: mr8d0174.r8d0174Level, is: mr8d0174.isR8D0174, ids: mr8d0174.r8d0174Ids },
  { key: 'r8d0175', cn: '豪放感', table: mr8d0175.R8D0175, of: mr8d0175.r8d0175Of, line: mr8d0175.r8d0175Line, level: mr8d0175.r8d0175Level, is: mr8d0175.isR8D0175, ids: mr8d0175.r8d0175Ids },
  { key: 'r8d0176', cn: '直率感', table: mr8d0176.R8D0176, of: mr8d0176.r8d0176Of, line: mr8d0176.r8d0176Line, level: mr8d0176.r8d0176Level, is: mr8d0176.isR8D0176, ids: mr8d0176.r8d0176Ids },
  { key: 'r8d0177', cn: '坦率感', table: mr8d0177.R8D0177, of: mr8d0177.r8d0177Of, line: mr8d0177.r8d0177Line, level: mr8d0177.r8d0177Level, is: mr8d0177.isR8D0177, ids: mr8d0177.r8d0177Ids },
  { key: 'r8d0178', cn: '真诚感', table: mr8d0178.R8D0178, of: mr8d0178.r8d0178Of, line: mr8d0178.r8d0178Line, level: mr8d0178.r8d0178Level, is: mr8d0178.isR8D0178, ids: mr8d0178.r8d0178Ids },
  { key: 'r8d0179', cn: '细腻感', table: mr8d0179.R8D0179, of: mr8d0179.r8d0179Of, line: mr8d0179.r8d0179Line, level: mr8d0179.r8d0179Level, is: mr8d0179.isR8D0179, ids: mr8d0179.r8d0179Ids },
  { key: 'r8d0180', cn: '温柔感', table: mr8d0180.R8D0180, of: mr8d0180.r8d0180Of, line: mr8d0180.r8d0180Line, level: mr8d0180.r8d0180Level, is: mr8d0180.isR8D0180, ids: mr8d0180.r8d0180Ids },
  { key: 'r8d0181', cn: '体贴感', table: mr8d0181.R8D0181, of: mr8d0181.r8d0181Of, line: mr8d0181.r8d0181Line, level: mr8d0181.r8d0181Level, is: mr8d0181.isR8D0181, ids: mr8d0181.r8d0181Ids },
  { key: 'r8d0182', cn: '周到感', table: mr8d0182.R8D0182, of: mr8d0182.r8d0182Of, line: mr8d0182.r8d0182Line, level: mr8d0182.r8d0182Level, is: mr8d0182.isR8D0182, ids: mr8d0182.r8d0182Ids },
  { key: 'r8d0183', cn: '勤俭感', table: mr8d0183.R8D0183, of: mr8d0183.r8d0183Of, line: mr8d0183.r8d0183Line, level: mr8d0183.r8d0183Level, is: mr8d0183.isR8D0183, ids: mr8d0183.r8d0183Ids },
  { key: 'r8d0184', cn: '朴素感', table: mr8d0184.R8D0184, of: mr8d0184.r8d0184Of, line: mr8d0184.r8d0184Line, level: mr8d0184.r8d0184Level, is: mr8d0184.isR8D0184, ids: mr8d0184.r8d0184Ids },
  { key: 'r8d0185', cn: '节俭感', table: mr8d0185.R8D0185, of: mr8d0185.r8d0185Of, line: mr8d0185.r8d0185Line, level: mr8d0185.r8d0185Level, is: mr8d0185.isR8D0185, ids: mr8d0185.r8d0185Ids },
  { key: 'r8d0186', cn: '节约感', table: mr8d0186.R8D0186, of: mr8d0186.r8d0186Of, line: mr8d0186.r8d0186Line, level: mr8d0186.r8d0186Level, is: mr8d0186.isR8D0186, ids: mr8d0186.r8d0186Ids },
  { key: 'r8d0187', cn: '廉洁感', table: mr8d0187.R8D0187, of: mr8d0187.r8d0187Of, line: mr8d0187.r8d0187Line, level: mr8d0187.r8d0187Level, is: mr8d0187.isR8D0187, ids: mr8d0187.r8d0187Ids },
  { key: 'r8d0188', cn: '清白感', table: mr8d0188.R8D0188, of: mr8d0188.r8d0188Of, line: mr8d0188.r8d0188Line, level: mr8d0188.r8d0188Level, is: mr8d0188.isR8D0188, ids: mr8d0188.r8d0188Ids },
  { key: 'r8d0189', cn: '守信感', table: mr8d0189.R8D0189, of: mr8d0189.r8d0189Of, line: mr8d0189.r8d0189Line, level: mr8d0189.r8d0189Level, is: mr8d0189.isR8D0189, ids: mr8d0189.r8d0189Ids },
  { key: 'r8d0190', cn: '守时感', table: mr8d0190.R8D0190, of: mr8d0190.r8d0190Of, line: mr8d0190.r8d0190Line, level: mr8d0190.r8d0190Level, is: mr8d0190.isR8D0190, ids: mr8d0190.r8d0190Ids },
  { key: 'r8d0191', cn: '负责感', table: mr8d0191.R8D0191, of: mr8d0191.r8d0191Of, line: mr8d0191.r8d0191Line, level: mr8d0191.r8d0191Level, is: mr8d0191.isR8D0191, ids: mr8d0191.r8d0191Ids },
  { key: 'r8d0192', cn: '担当感', table: mr8d0192.R8D0192, of: mr8d0192.r8d0192Of, line: mr8d0192.r8d0192Line, level: mr8d0192.r8d0192Level, is: mr8d0192.isR8D0192, ids: mr8d0192.r8d0192Ids },
  { key: 'r8d0193', cn: '无私感', table: mr8d0193.R8D0193, of: mr8d0193.r8d0193Of, line: mr8d0193.r8d0193Line, level: mr8d0193.r8d0193Level, is: mr8d0193.isR8D0193, ids: mr8d0193.r8d0193Ids },
  { key: 'r8d0194', cn: '慷慨感', table: mr8d0194.R8D0194, of: mr8d0194.r8d0194Of, line: mr8d0194.r8d0194Line, level: mr8d0194.r8d0194Level, is: mr8d0194.isR8D0194, ids: mr8d0194.r8d0194Ids },
  { key: 'r8d0195', cn: '大方感', table: mr8d0195.R8D0195, of: mr8d0195.r8d0195Of, line: mr8d0195.r8d0195Line, level: mr8d0195.r8d0195Level, is: mr8d0195.isR8D0195, ids: mr8d0195.r8d0195Ids },
  { key: 'r8d0196', cn: '专心感', table: mr8d0196.R8D0196, of: mr8d0196.r8d0196Of, line: mr8d0196.r8d0196Line, level: mr8d0196.r8d0196Level, is: mr8d0196.isR8D0196, ids: mr8d0196.r8d0196Ids },
  { key: 'r8d0197', cn: '恒心感', table: mr8d0197.R8D0197, of: mr8d0197.r8d0197Of, line: mr8d0197.r8d0197Line, level: mr8d0197.r8d0197Level, is: mr8d0197.isR8D0197, ids: mr8d0197.r8d0197Ids },
  { key: 'r8d0198', cn: '毅力感', table: mr8d0198.R8D0198, of: mr8d0198.r8d0198Of, line: mr8d0198.r8d0198Line, level: mr8d0198.r8d0198Level, is: mr8d0198.isR8D0198, ids: mr8d0198.r8d0198Ids },
  { key: 'r8d0199', cn: '机智感', table: mr8d0199.R8D0199, of: mr8d0199.r8d0199Of, line: mr8d0199.r8d0199Line, level: mr8d0199.r8d0199Level, is: mr8d0199.isR8D0199, ids: mr8d0199.r8d0199Ids },
  { key: 'r8d0200', cn: '灵巧感', table: mr8d0200.R8D0200, of: mr8d0200.r8d0200Of, line: mr8d0200.r8d0200Line, level: mr8d0200.r8d0200Level, is: mr8d0200.isR8D0200, ids: mr8d0200.r8d0200Ids },
  { key: 'r8d0201', cn: '聪慧性', table: mr8d0201.R8D0201, of: mr8d0201.r8d0201Of, line: mr8d0201.r8d0201Line, level: mr8d0201.r8d0201Level, is: mr8d0201.isR8D0201, ids: mr8d0201.r8d0201Ids },
  { key: 'r8d0202', cn: '睿智性', table: mr8d0202.R8D0202, of: mr8d0202.r8d0202Of, line: mr8d0202.r8d0202Line, level: mr8d0202.r8d0202Level, is: mr8d0202.isR8D0202, ids: mr8d0202.r8d0202Ids },
  { key: 'r8d0203', cn: '机敏性', table: mr8d0203.R8D0203, of: mr8d0203.r8d0203Of, line: mr8d0203.r8d0203Line, level: mr8d0203.r8d0203Level, is: mr8d0203.isR8D0203, ids: mr8d0203.r8d0203Ids },
  { key: 'r8d0204', cn: '伶俐性', table: mr8d0204.R8D0204, of: mr8d0204.r8d0204Of, line: mr8d0204.r8d0204Line, level: mr8d0204.r8d0204Level, is: mr8d0204.isR8D0204, ids: mr8d0204.r8d0204Ids },
  { key: 'r8d0205', cn: '敏锐性', table: mr8d0205.R8D0205, of: mr8d0205.r8d0205Of, line: mr8d0205.r8d0205Line, level: mr8d0205.r8d0205Level, is: mr8d0205.isR8D0205, ids: mr8d0205.r8d0205Ids },
  { key: 'r8d0206', cn: '果敢性', table: mr8d0206.R8D0206, of: mr8d0206.r8d0206Of, line: mr8d0206.r8d0206Line, level: mr8d0206.r8d0206Level, is: mr8d0206.isR8D0206, ids: mr8d0206.r8d0206Ids },
  { key: 'r8d0207', cn: '坚毅性', table: mr8d0207.R8D0207, of: mr8d0207.r8d0207Of, line: mr8d0207.r8d0207Line, level: mr8d0207.r8d0207Level, is: mr8d0207.isR8D0207, ids: mr8d0207.r8d0207Ids },
  { key: 'r8d0208', cn: '沉稳性', table: mr8d0208.R8D0208, of: mr8d0208.r8d0208Of, line: mr8d0208.r8d0208Line, level: mr8d0208.r8d0208Level, is: mr8d0208.isR8D0208, ids: mr8d0208.r8d0208Ids },
  { key: 'r8d0209', cn: '沉着性', table: mr8d0209.R8D0209, of: mr8d0209.r8d0209Of, line: mr8d0209.r8d0209Line, level: mr8d0209.r8d0209Level, is: mr8d0209.isR8D0209, ids: mr8d0209.r8d0209Ids },
  { key: 'r8d0210', cn: '冷静性', table: mr8d0210.R8D0210, of: mr8d0210.r8d0210Of, line: mr8d0210.r8d0210Line, level: mr8d0210.r8d0210Level, is: mr8d0210.isR8D0210, ids: mr8d0210.r8d0210Ids },
  { key: 'r8d0211', cn: '从容性', table: mr8d0211.R8D0211, of: mr8d0211.r8d0211Of, line: mr8d0211.r8d0211Line, level: mr8d0211.r8d0211Level, is: mr8d0211.isR8D0211, ids: mr8d0211.r8d0211Ids },
  { key: 'r8d0212', cn: '镇定性', table: mr8d0212.R8D0212, of: mr8d0212.r8d0212Of, line: mr8d0212.r8d0212Line, level: mr8d0212.r8d0212Level, is: mr8d0212.isR8D0212, ids: mr8d0212.r8d0212Ids },
  { key: 'r8d0213', cn: '果断性', table: mr8d0213.R8D0213, of: mr8d0213.r8d0213Of, line: mr8d0213.r8d0213Line, level: mr8d0213.r8d0213Level, is: mr8d0213.isR8D0213, ids: mr8d0213.r8d0213Ids },
  { key: 'r8d0214', cn: '决绝性', table: mr8d0214.R8D0214, of: mr8d0214.r8d0214Of, line: mr8d0214.r8d0214Line, level: mr8d0214.r8d0214Level, is: mr8d0214.isR8D0214, ids: mr8d0214.r8d0214Ids },
  { key: 'r8d0215', cn: '刚强性', table: mr8d0215.R8D0215, of: mr8d0215.r8d0215Of, line: mr8d0215.r8d0215Line, level: mr8d0215.r8d0215Level, is: mr8d0215.isR8D0215, ids: mr8d0215.r8d0215Ids },
  { key: 'r8d0216', cn: '倔强性', table: mr8d0216.R8D0216, of: mr8d0216.r8d0216Of, line: mr8d0216.r8d0216Line, level: mr8d0216.r8d0216Level, is: mr8d0216.isR8D0216, ids: mr8d0216.r8d0216Ids },
  { key: 'r8d0217', cn: '执着性', table: mr8d0217.R8D0217, of: mr8d0217.r8d0217Of, line: mr8d0217.r8d0217Line, level: mr8d0217.r8d0217Level, is: mr8d0217.isR8D0217, ids: mr8d0217.r8d0217Ids },
  { key: 'r8d0218', cn: '勤勉性', table: mr8d0218.R8D0218, of: mr8d0218.r8d0218Of, line: mr8d0218.r8d0218Line, level: mr8d0218.r8d0218Level, is: mr8d0218.isR8D0218, ids: mr8d0218.r8d0218Ids },
  { key: 'r8d0219', cn: '勤快性', table: mr8d0219.R8D0219, of: mr8d0219.r8d0219Of, line: mr8d0219.r8d0219Line, level: mr8d0219.r8d0219Level, is: mr8d0219.isR8D0219, ids: mr8d0219.r8d0219Ids },
  { key: 'r8d0220', cn: '刻苦性', table: mr8d0220.R8D0220, of: mr8d0220.r8d0220Of, line: mr8d0220.r8d0220Line, level: mr8d0220.r8d0220Level, is: mr8d0220.isR8D0220, ids: mr8d0220.r8d0220Ids },
  { key: 'r8d0221', cn: '认真性', table: mr8d0221.R8D0221, of: mr8d0221.r8d0221Of, line: mr8d0221.r8d0221Line, level: mr8d0221.r8d0221Level, is: mr8d0221.isR8D0221, ids: mr8d0221.r8d0221Ids },
  { key: 'r8d0222', cn: '严谨性', table: mr8d0222.R8D0222, of: mr8d0222.r8d0222Of, line: mr8d0222.r8d0222Line, level: mr8d0222.r8d0222Level, is: mr8d0222.isR8D0222, ids: mr8d0222.r8d0222Ids },
  { key: 'r8d0223', cn: '细致性', table: mr8d0223.R8D0223, of: mr8d0223.r8d0223Of, line: mr8d0223.r8d0223Line, level: mr8d0223.r8d0223Level, is: mr8d0223.isR8D0223, ids: mr8d0223.r8d0223Ids },
  { key: 'r8d0224', cn: '细心性', table: mr8d0224.R8D0224, of: mr8d0224.r8d0224Of, line: mr8d0224.r8d0224Line, level: mr8d0224.r8d0224Level, is: mr8d0224.isR8D0224, ids: mr8d0224.r8d0224Ids },
  { key: 'r8d0225', cn: '耐心性', table: mr8d0225.R8D0225, of: mr8d0225.r8d0225Of, line: mr8d0225.r8d0225Line, level: mr8d0225.r8d0225Level, is: mr8d0225.isR8D0225, ids: mr8d0225.r8d0225Ids },
  { key: 'r8d0226', cn: '踏实性', table: mr8d0226.R8D0226, of: mr8d0226.r8d0226Of, line: mr8d0226.r8d0226Line, level: mr8d0226.r8d0226Level, is: mr8d0226.isR8D0226, ids: mr8d0226.r8d0226Ids },
  { key: 'r8d0227', cn: '稳重性', table: mr8d0227.R8D0227, of: mr8d0227.r8d0227Of, line: mr8d0227.r8d0227Line, level: mr8d0227.r8d0227Level, is: mr8d0227.isR8D0227, ids: mr8d0227.r8d0227Ids },
  { key: 'r8d0228', cn: '老实性', table: mr8d0228.R8D0228, of: mr8d0228.r8d0228Of, line: mr8d0228.r8d0228Line, level: mr8d0228.r8d0228Level, is: mr8d0228.isR8D0228, ids: mr8d0228.r8d0228Ids },
  { key: 'r8d0229', cn: '忠厚性', table: mr8d0229.R8D0229, of: mr8d0229.r8d0229Of, line: mr8d0229.r8d0229Line, level: mr8d0229.r8d0229Level, is: mr8d0229.isR8D0229, ids: mr8d0229.r8d0229Ids },
  { key: 'r8d0230', cn: '诚恳性', table: mr8d0230.R8D0230, of: mr8d0230.r8d0230Of, line: mr8d0230.r8d0230Line, level: mr8d0230.r8d0230Level, is: mr8d0230.isR8D0230, ids: mr8d0230.r8d0230Ids },
  { key: 'r8d0231', cn: '热忱性', table: mr8d0231.R8D0231, of: mr8d0231.r8d0231Of, line: mr8d0231.r8d0231Line, level: mr8d0231.r8d0231Level, is: mr8d0231.isR8D0231, ids: mr8d0231.r8d0231Ids },
  { key: 'r8d0232', cn: '热情性', table: mr8d0232.R8D0232, of: mr8d0232.r8d0232Of, line: mr8d0232.r8d0232Line, level: mr8d0232.r8d0232Level, is: mr8d0232.isR8D0232, ids: mr8d0232.r8d0232Ids },
  { key: 'r8d0233', cn: '开朗性', table: mr8d0233.R8D0233, of: mr8d0233.r8d0233Of, line: mr8d0233.r8d0233Line, level: mr8d0233.r8d0233Level, is: mr8d0233.isR8D0233, ids: mr8d0233.r8d0233Ids },
  { key: 'r8d0234', cn: '乐观性', table: mr8d0234.R8D0234, of: mr8d0234.r8d0234Of, line: mr8d0234.r8d0234Line, level: mr8d0234.r8d0234Level, is: mr8d0234.isR8D0234, ids: mr8d0234.r8d0234Ids },
  { key: 'r8d0235', cn: '豁达性', table: mr8d0235.R8D0235, of: mr8d0235.r8d0235Of, line: mr8d0235.r8d0235Line, level: mr8d0235.r8d0235Level, is: mr8d0235.isR8D0235, ids: mr8d0235.r8d0235Ids },
  { key: 'r8d0236', cn: '大度性', table: mr8d0236.R8D0236, of: mr8d0236.r8d0236Of, line: mr8d0236.r8d0236Line, level: mr8d0236.r8d0236Level, is: mr8d0236.isR8D0236, ids: mr8d0236.r8d0236Ids },
  { key: 'r8d0237', cn: '宽容性', table: mr8d0237.R8D0237, of: mr8d0237.r8d0237Of, line: mr8d0237.r8d0237Line, level: mr8d0237.r8d0237Level, is: mr8d0237.isR8D0237, ids: mr8d0237.r8d0237Ids },
  { key: 'r8d0238', cn: '和善性', table: mr8d0238.R8D0238, of: mr8d0238.r8d0238Of, line: mr8d0238.r8d0238Line, level: mr8d0238.r8d0238Level, is: mr8d0238.isR8D0238, ids: mr8d0238.r8d0238Ids },
  { key: 'r8d0239', cn: '温和性', table: mr8d0239.R8D0239, of: mr8d0239.r8d0239Of, line: mr8d0239.r8d0239Line, level: mr8d0239.r8d0239Level, is: mr8d0239.isR8D0239, ids: mr8d0239.r8d0239Ids },
  { key: 'r8d0240', cn: '亲切性', table: mr8d0240.R8D0240, of: mr8d0240.r8d0240Of, line: mr8d0240.r8d0240Line, level: mr8d0240.r8d0240Level, is: mr8d0240.isR8D0240, ids: mr8d0240.r8d0240Ids },
  { key: 'r8d0241', cn: '谦逊性', table: mr8d0241.R8D0241, of: mr8d0241.r8d0241Of, line: mr8d0241.r8d0241Line, level: mr8d0241.r8d0241Level, is: mr8d0241.isR8D0241, ids: mr8d0241.r8d0241Ids },
  { key: 'r8d0242', cn: '虚心性', table: mr8d0242.R8D0242, of: mr8d0242.r8d0242Of, line: mr8d0242.r8d0242Line, level: mr8d0242.r8d0242Level, is: mr8d0242.isR8D0242, ids: mr8d0242.r8d0242Ids },
  { key: 'r8d0243', cn: '谨慎性', table: mr8d0243.R8D0243, of: mr8d0243.r8d0243Of, line: mr8d0243.r8d0243Line, level: mr8d0243.r8d0243Level, is: mr8d0243.isR8D0243, ids: mr8d0243.r8d0243Ids },
  { key: 'r8d0244', cn: '小心性', table: mr8d0244.R8D0244, of: mr8d0244.r8d0244Of, line: mr8d0244.r8d0244Line, level: mr8d0244.r8d0244Level, is: mr8d0244.isR8D0244, ids: mr8d0244.r8d0244Ids },
  { key: 'r8d0245', cn: '警觉性', table: mr8d0245.R8D0245, of: mr8d0245.r8d0245Of, line: mr8d0245.r8d0245Line, level: mr8d0245.r8d0245Level, is: mr8d0245.isR8D0245, ids: mr8d0245.r8d0245Ids },
  { key: 'r8d0246', cn: '机警性', table: mr8d0246.R8D0246, of: mr8d0246.r8d0246Of, line: mr8d0246.r8d0246Line, level: mr8d0246.r8d0246Level, is: mr8d0246.isR8D0246, ids: mr8d0246.r8d0246Ids },
  { key: 'r8d0247', cn: '精明性', table: mr8d0247.R8D0247, of: mr8d0247.r8d0247Of, line: mr8d0247.r8d0247Line, level: mr8d0247.r8d0247Level, is: mr8d0247.isR8D0247, ids: mr8d0247.r8d0247Ids },
  { key: 'r8d0248', cn: '老练性', table: mr8d0248.R8D0248, of: mr8d0248.r8d0248Of, line: mr8d0248.r8d0248Line, level: mr8d0248.r8d0248Level, is: mr8d0248.isR8D0248, ids: mr8d0248.r8d0248Ids },
  { key: 'r8d0249', cn: '圆滑性', table: mr8d0249.R8D0249, of: mr8d0249.r8d0249Of, line: mr8d0249.r8d0249Line, level: mr8d0249.r8d0249Level, is: mr8d0249.isR8D0249, ids: mr8d0249.r8d0249Ids },
  { key: 'r8d0250', cn: '世故性', table: mr8d0250.R8D0250, of: mr8d0250.r8d0250Of, line: mr8d0250.r8d0250Line, level: mr8d0250.r8d0250Level, is: mr8d0250.isR8D0250, ids: mr8d0250.r8d0250Ids },
  { key: 'r8d0251', cn: '正直性', table: mr8d0251.R8D0251, of: mr8d0251.r8d0251Of, line: mr8d0251.r8d0251Line, level: mr8d0251.r8d0251Level, is: mr8d0251.isR8D0251, ids: mr8d0251.r8d0251Ids },
  { key: 'r8d0252', cn: '耿直性', table: mr8d0252.R8D0252, of: mr8d0252.r8d0252Of, line: mr8d0252.r8d0252Line, level: mr8d0252.r8d0252Level, is: mr8d0252.isR8D0252, ids: mr8d0252.r8d0252Ids },
  { key: 'r8d0253', cn: '刚直性', table: mr8d0253.R8D0253, of: mr8d0253.r8d0253Of, line: mr8d0253.r8d0253Line, level: mr8d0253.r8d0253Level, is: mr8d0253.isR8D0253, ids: mr8d0253.r8d0253Ids },
  { key: 'r8d0254', cn: '仗义性', table: mr8d0254.R8D0254, of: mr8d0254.r8d0254Of, line: mr8d0254.r8d0254Line, level: mr8d0254.r8d0254Level, is: mr8d0254.isR8D0254, ids: mr8d0254.r8d0254Ids },
  { key: 'r8d0255', cn: '侠义性', table: mr8d0255.R8D0255, of: mr8d0255.r8d0255Of, line: mr8d0255.r8d0255Line, level: mr8d0255.r8d0255Level, is: mr8d0255.isR8D0255, ids: mr8d0255.r8d0255Ids },
  { key: 'r8d0256', cn: '仁厚性', table: mr8d0256.R8D0256, of: mr8d0256.r8d0256Of, line: mr8d0256.r8d0256Line, level: mr8d0256.r8d0256Level, is: mr8d0256.isR8D0256, ids: mr8d0256.r8d0256Ids },
  { key: 'r8d0257', cn: '慈悲性', table: mr8d0257.R8D0257, of: mr8d0257.r8d0257Of, line: mr8d0257.r8d0257Line, level: mr8d0257.r8d0257Level, is: mr8d0257.isR8D0257, ids: mr8d0257.r8d0257Ids },
  { key: 'r8d0258', cn: '善良性', table: mr8d0258.R8D0258, of: mr8d0258.r8d0258Of, line: mr8d0258.r8d0258Line, level: mr8d0258.r8d0258Level, is: mr8d0258.isR8D0258, ids: mr8d0258.r8d0258Ids },
  { key: 'r8d0259', cn: '纯真性', table: mr8d0259.R8D0259, of: mr8d0259.r8d0259Of, line: mr8d0259.r8d0259Line, level: mr8d0259.r8d0259Level, is: mr8d0259.isR8D0259, ids: mr8d0259.r8d0259Ids },
  { key: 'r8d0260', cn: '朴实性', table: mr8d0260.R8D0260, of: mr8d0260.r8d0260Of, line: mr8d0260.r8d0260Line, level: mr8d0260.r8d0260Level, is: mr8d0260.isR8D0260, ids: mr8d0260.r8d0260Ids },
  { key: 'r8d0261', cn: '幽默性', table: mr8d0261.R8D0261, of: mr8d0261.r8d0261Of, line: mr8d0261.r8d0261Line, level: mr8d0261.r8d0261Level, is: mr8d0261.isR8D0261, ids: mr8d0261.r8d0261Ids },
  { key: 'r8d0262', cn: '诙谐性', table: mr8d0262.R8D0262, of: mr8d0262.r8d0262Of, line: mr8d0262.r8d0262Line, level: mr8d0262.r8d0262Level, is: mr8d0262.isR8D0262, ids: mr8d0262.r8d0262Ids },
  { key: 'r8d0263', cn: '风趣性', table: mr8d0263.R8D0263, of: mr8d0263.r8d0263Of, line: mr8d0263.r8d0263Line, level: mr8d0263.r8d0263Level, is: mr8d0263.isR8D0263, ids: mr8d0263.r8d0263Ids },
  { key: 'r8d0264', cn: '滑稽性', table: mr8d0264.R8D0264, of: mr8d0264.r8d0264Of, line: mr8d0264.r8d0264Line, level: mr8d0264.r8d0264Level, is: mr8d0264.isR8D0264, ids: mr8d0264.r8d0264Ids },
  { key: 'r8d0265', cn: '自信性', table: mr8d0265.R8D0265, of: mr8d0265.r8d0265Of, line: mr8d0265.r8d0265Line, level: mr8d0265.r8d0265Level, is: mr8d0265.isR8D0265, ids: mr8d0265.r8d0265Ids },
  { key: 'r8d0266', cn: '自强性', table: mr8d0266.R8D0266, of: mr8d0266.r8d0266Of, line: mr8d0266.r8d0266Line, level: mr8d0266.r8d0266Level, is: mr8d0266.isR8D0266, ids: mr8d0266.r8d0266Ids },
  { key: 'r8d0267', cn: '自立性', table: mr8d0267.R8D0267, of: mr8d0267.r8d0267Of, line: mr8d0267.r8d0267Line, level: mr8d0267.r8d0267Level, is: mr8d0267.isR8D0267, ids: mr8d0267.r8d0267Ids },
  { key: 'r8d0268', cn: '勇猛性', table: mr8d0268.R8D0268, of: mr8d0268.r8d0268Of, line: mr8d0268.r8d0268Line, level: mr8d0268.r8d0268Level, is: mr8d0268.isR8D0268, ids: mr8d0268.r8d0268Ids },
  { key: 'r8d0269', cn: '英勇性', table: mr8d0269.R8D0269, of: mr8d0269.r8d0269Of, line: mr8d0269.r8d0269Line, level: mr8d0269.r8d0269Level, is: mr8d0269.isR8D0269, ids: mr8d0269.r8d0269Ids },
  { key: 'r8d0270', cn: '无畏性', table: mr8d0270.R8D0270, of: mr8d0270.r8d0270Of, line: mr8d0270.r8d0270Line, level: mr8d0270.r8d0270Level, is: mr8d0270.isR8D0270, ids: mr8d0270.r8d0270Ids },
  { key: 'r8d0271', cn: '大胆性', table: mr8d0271.R8D0271, of: mr8d0271.r8d0271Of, line: mr8d0271.r8d0271Line, level: mr8d0271.r8d0271Level, is: mr8d0271.isR8D0271, ids: mr8d0271.r8d0271Ids },
  { key: 'r8d0272', cn: '豪爽性', table: mr8d0272.R8D0272, of: mr8d0272.r8d0272Of, line: mr8d0272.r8d0272Line, level: mr8d0272.r8d0272Level, is: mr8d0272.isR8D0272, ids: mr8d0272.r8d0272Ids },
  { key: 'r8d0273', cn: '豪迈性', table: mr8d0273.R8D0273, of: mr8d0273.r8d0273Of, line: mr8d0273.r8d0273Line, level: mr8d0273.r8d0273Level, is: mr8d0273.isR8D0273, ids: mr8d0273.r8d0273Ids },
  { key: 'r8d0274', cn: '粗犷性', table: mr8d0274.R8D0274, of: mr8d0274.r8d0274Of, line: mr8d0274.r8d0274Line, level: mr8d0274.r8d0274Level, is: mr8d0274.isR8D0274, ids: mr8d0274.r8d0274Ids },
  { key: 'r8d0275', cn: '豪放性', table: mr8d0275.R8D0275, of: mr8d0275.r8d0275Of, line: mr8d0275.r8d0275Line, level: mr8d0275.r8d0275Level, is: mr8d0275.isR8D0275, ids: mr8d0275.r8d0275Ids },
  { key: 'r8d0276', cn: '直率性', table: mr8d0276.R8D0276, of: mr8d0276.r8d0276Of, line: mr8d0276.r8d0276Line, level: mr8d0276.r8d0276Level, is: mr8d0276.isR8D0276, ids: mr8d0276.r8d0276Ids },
  { key: 'r8d0277', cn: '坦率性', table: mr8d0277.R8D0277, of: mr8d0277.r8d0277Of, line: mr8d0277.r8d0277Line, level: mr8d0277.r8d0277Level, is: mr8d0277.isR8D0277, ids: mr8d0277.r8d0277Ids },
  { key: 'r8d0278', cn: '真诚性', table: mr8d0278.R8D0278, of: mr8d0278.r8d0278Of, line: mr8d0278.r8d0278Line, level: mr8d0278.r8d0278Level, is: mr8d0278.isR8D0278, ids: mr8d0278.r8d0278Ids },
  { key: 'r8d0279', cn: '细腻性', table: mr8d0279.R8D0279, of: mr8d0279.r8d0279Of, line: mr8d0279.r8d0279Line, level: mr8d0279.r8d0279Level, is: mr8d0279.isR8D0279, ids: mr8d0279.r8d0279Ids },
  { key: 'r8d0280', cn: '温柔性', table: mr8d0280.R8D0280, of: mr8d0280.r8d0280Of, line: mr8d0280.r8d0280Line, level: mr8d0280.r8d0280Level, is: mr8d0280.isR8D0280, ids: mr8d0280.r8d0280Ids },
  { key: 'r8d0281', cn: '体贴性', table: mr8d0281.R8D0281, of: mr8d0281.r8d0281Of, line: mr8d0281.r8d0281Line, level: mr8d0281.r8d0281Level, is: mr8d0281.isR8D0281, ids: mr8d0281.r8d0281Ids },
  { key: 'r8d0282', cn: '周到性', table: mr8d0282.R8D0282, of: mr8d0282.r8d0282Of, line: mr8d0282.r8d0282Line, level: mr8d0282.r8d0282Level, is: mr8d0282.isR8D0282, ids: mr8d0282.r8d0282Ids },
  { key: 'r8d0283', cn: '勤俭性', table: mr8d0283.R8D0283, of: mr8d0283.r8d0283Of, line: mr8d0283.r8d0283Line, level: mr8d0283.r8d0283Level, is: mr8d0283.isR8D0283, ids: mr8d0283.r8d0283Ids },
  { key: 'r8d0284', cn: '朴素性', table: mr8d0284.R8D0284, of: mr8d0284.r8d0284Of, line: mr8d0284.r8d0284Line, level: mr8d0284.r8d0284Level, is: mr8d0284.isR8D0284, ids: mr8d0284.r8d0284Ids },
  { key: 'r8d0285', cn: '节俭性', table: mr8d0285.R8D0285, of: mr8d0285.r8d0285Of, line: mr8d0285.r8d0285Line, level: mr8d0285.r8d0285Level, is: mr8d0285.isR8D0285, ids: mr8d0285.r8d0285Ids },
  { key: 'r8d0286', cn: '节约性', table: mr8d0286.R8D0286, of: mr8d0286.r8d0286Of, line: mr8d0286.r8d0286Line, level: mr8d0286.r8d0286Level, is: mr8d0286.isR8D0286, ids: mr8d0286.r8d0286Ids },
  { key: 'r8d0287', cn: '廉洁性', table: mr8d0287.R8D0287, of: mr8d0287.r8d0287Of, line: mr8d0287.r8d0287Line, level: mr8d0287.r8d0287Level, is: mr8d0287.isR8D0287, ids: mr8d0287.r8d0287Ids },
  { key: 'r8d0288', cn: '清白性', table: mr8d0288.R8D0288, of: mr8d0288.r8d0288Of, line: mr8d0288.r8d0288Line, level: mr8d0288.r8d0288Level, is: mr8d0288.isR8D0288, ids: mr8d0288.r8d0288Ids },
  { key: 'r8d0289', cn: '守信性', table: mr8d0289.R8D0289, of: mr8d0289.r8d0289Of, line: mr8d0289.r8d0289Line, level: mr8d0289.r8d0289Level, is: mr8d0289.isR8D0289, ids: mr8d0289.r8d0289Ids },
  { key: 'r8d0290', cn: '守时性', table: mr8d0290.R8D0290, of: mr8d0290.r8d0290Of, line: mr8d0290.r8d0290Line, level: mr8d0290.r8d0290Level, is: mr8d0290.isR8D0290, ids: mr8d0290.r8d0290Ids },
  { key: 'r8d0291', cn: '负责性', table: mr8d0291.R8D0291, of: mr8d0291.r8d0291Of, line: mr8d0291.r8d0291Line, level: mr8d0291.r8d0291Level, is: mr8d0291.isR8D0291, ids: mr8d0291.r8d0291Ids },
  { key: 'r8d0292', cn: '担当性', table: mr8d0292.R8D0292, of: mr8d0292.r8d0292Of, line: mr8d0292.r8d0292Line, level: mr8d0292.r8d0292Level, is: mr8d0292.isR8D0292, ids: mr8d0292.r8d0292Ids },
  { key: 'r8d0293', cn: '无私性', table: mr8d0293.R8D0293, of: mr8d0293.r8d0293Of, line: mr8d0293.r8d0293Line, level: mr8d0293.r8d0293Level, is: mr8d0293.isR8D0293, ids: mr8d0293.r8d0293Ids },
  { key: 'r8d0294', cn: '慷慨性', table: mr8d0294.R8D0294, of: mr8d0294.r8d0294Of, line: mr8d0294.r8d0294Line, level: mr8d0294.r8d0294Level, is: mr8d0294.isR8D0294, ids: mr8d0294.r8d0294Ids },
  { key: 'r8d0295', cn: '大方性', table: mr8d0295.R8D0295, of: mr8d0295.r8d0295Of, line: mr8d0295.r8d0295Line, level: mr8d0295.r8d0295Level, is: mr8d0295.isR8D0295, ids: mr8d0295.r8d0295Ids },
  { key: 'r8d0296', cn: '专心性', table: mr8d0296.R8D0296, of: mr8d0296.r8d0296Of, line: mr8d0296.r8d0296Line, level: mr8d0296.r8d0296Level, is: mr8d0296.isR8D0296, ids: mr8d0296.r8d0296Ids },
  { key: 'r8d0297', cn: '恒心性', table: mr8d0297.R8D0297, of: mr8d0297.r8d0297Of, line: mr8d0297.r8d0297Line, level: mr8d0297.r8d0297Level, is: mr8d0297.isR8D0297, ids: mr8d0297.r8d0297Ids },
  { key: 'r8d0298', cn: '毅力性', table: mr8d0298.R8D0298, of: mr8d0298.r8d0298Of, line: mr8d0298.r8d0298Line, level: mr8d0298.r8d0298Level, is: mr8d0298.isR8D0298, ids: mr8d0298.r8d0298Ids },
  { key: 'r8d0299', cn: '机智性', table: mr8d0299.R8D0299, of: mr8d0299.r8d0299Of, line: mr8d0299.r8d0299Line, level: mr8d0299.r8d0299Level, is: mr8d0299.isR8D0299, ids: mr8d0299.r8d0299Ids },
  { key: 'r8d0300', cn: '灵巧性', table: mr8d0300.R8D0300, of: mr8d0300.r8d0300Of, line: mr8d0300.r8d0300Line, level: mr8d0300.r8d0300Level, is: mr8d0300.isR8D0300, ids: mr8d0300.r8d0300Ids },
  { key: 'r8d0301', cn: '聪慧心', table: mr8d0301.R8D0301, of: mr8d0301.r8d0301Of, line: mr8d0301.r8d0301Line, level: mr8d0301.r8d0301Level, is: mr8d0301.isR8D0301, ids: mr8d0301.r8d0301Ids },
  { key: 'r8d0302', cn: '睿智心', table: mr8d0302.R8D0302, of: mr8d0302.r8d0302Of, line: mr8d0302.r8d0302Line, level: mr8d0302.r8d0302Level, is: mr8d0302.isR8D0302, ids: mr8d0302.r8d0302Ids },
  { key: 'r8d0303', cn: '机敏心', table: mr8d0303.R8D0303, of: mr8d0303.r8d0303Of, line: mr8d0303.r8d0303Line, level: mr8d0303.r8d0303Level, is: mr8d0303.isR8D0303, ids: mr8d0303.r8d0303Ids },
  { key: 'r8d0304', cn: '伶俐心', table: mr8d0304.R8D0304, of: mr8d0304.r8d0304Of, line: mr8d0304.r8d0304Line, level: mr8d0304.r8d0304Level, is: mr8d0304.isR8D0304, ids: mr8d0304.r8d0304Ids },
  { key: 'r8d0305', cn: '敏锐心', table: mr8d0305.R8D0305, of: mr8d0305.r8d0305Of, line: mr8d0305.r8d0305Line, level: mr8d0305.r8d0305Level, is: mr8d0305.isR8D0305, ids: mr8d0305.r8d0305Ids },
  { key: 'r8d0306', cn: '果敢心', table: mr8d0306.R8D0306, of: mr8d0306.r8d0306Of, line: mr8d0306.r8d0306Line, level: mr8d0306.r8d0306Level, is: mr8d0306.isR8D0306, ids: mr8d0306.r8d0306Ids },
  { key: 'r8d0307', cn: '坚毅心', table: mr8d0307.R8D0307, of: mr8d0307.r8d0307Of, line: mr8d0307.r8d0307Line, level: mr8d0307.r8d0307Level, is: mr8d0307.isR8D0307, ids: mr8d0307.r8d0307Ids },
  { key: 'r8d0308', cn: '沉稳心', table: mr8d0308.R8D0308, of: mr8d0308.r8d0308Of, line: mr8d0308.r8d0308Line, level: mr8d0308.r8d0308Level, is: mr8d0308.isR8D0308, ids: mr8d0308.r8d0308Ids },
  { key: 'r8d0309', cn: '沉着心', table: mr8d0309.R8D0309, of: mr8d0309.r8d0309Of, line: mr8d0309.r8d0309Line, level: mr8d0309.r8d0309Level, is: mr8d0309.isR8D0309, ids: mr8d0309.r8d0309Ids },
  { key: 'r8d0310', cn: '冷静心', table: mr8d0310.R8D0310, of: mr8d0310.r8d0310Of, line: mr8d0310.r8d0310Line, level: mr8d0310.r8d0310Level, is: mr8d0310.isR8D0310, ids: mr8d0310.r8d0310Ids },
  { key: 'r8d0311', cn: '从容心', table: mr8d0311.R8D0311, of: mr8d0311.r8d0311Of, line: mr8d0311.r8d0311Line, level: mr8d0311.r8d0311Level, is: mr8d0311.isR8D0311, ids: mr8d0311.r8d0311Ids },
  { key: 'r8d0312', cn: '镇定心', table: mr8d0312.R8D0312, of: mr8d0312.r8d0312Of, line: mr8d0312.r8d0312Line, level: mr8d0312.r8d0312Level, is: mr8d0312.isR8D0312, ids: mr8d0312.r8d0312Ids },
  { key: 'r8d0313', cn: '果断心', table: mr8d0313.R8D0313, of: mr8d0313.r8d0313Of, line: mr8d0313.r8d0313Line, level: mr8d0313.r8d0313Level, is: mr8d0313.isR8D0313, ids: mr8d0313.r8d0313Ids },
  { key: 'r8d0314', cn: '决绝心', table: mr8d0314.R8D0314, of: mr8d0314.r8d0314Of, line: mr8d0314.r8d0314Line, level: mr8d0314.r8d0314Level, is: mr8d0314.isR8D0314, ids: mr8d0314.r8d0314Ids },
  { key: 'r8d0315', cn: '刚强心', table: mr8d0315.R8D0315, of: mr8d0315.r8d0315Of, line: mr8d0315.r8d0315Line, level: mr8d0315.r8d0315Level, is: mr8d0315.isR8D0315, ids: mr8d0315.r8d0315Ids },
  { key: 'r8d0316', cn: '倔强心', table: mr8d0316.R8D0316, of: mr8d0316.r8d0316Of, line: mr8d0316.r8d0316Line, level: mr8d0316.r8d0316Level, is: mr8d0316.isR8D0316, ids: mr8d0316.r8d0316Ids },
  { key: 'r8d0317', cn: '执着心', table: mr8d0317.R8D0317, of: mr8d0317.r8d0317Of, line: mr8d0317.r8d0317Line, level: mr8d0317.r8d0317Level, is: mr8d0317.isR8D0317, ids: mr8d0317.r8d0317Ids },
  { key: 'r8d0318', cn: '勤勉心', table: mr8d0318.R8D0318, of: mr8d0318.r8d0318Of, line: mr8d0318.r8d0318Line, level: mr8d0318.r8d0318Level, is: mr8d0318.isR8D0318, ids: mr8d0318.r8d0318Ids },
  { key: 'r8d0319', cn: '勤快心', table: mr8d0319.R8D0319, of: mr8d0319.r8d0319Of, line: mr8d0319.r8d0319Line, level: mr8d0319.r8d0319Level, is: mr8d0319.isR8D0319, ids: mr8d0319.r8d0319Ids },
  { key: 'r8d0320', cn: '刻苦心', table: mr8d0320.R8D0320, of: mr8d0320.r8d0320Of, line: mr8d0320.r8d0320Line, level: mr8d0320.r8d0320Level, is: mr8d0320.isR8D0320, ids: mr8d0320.r8d0320Ids },
  { key: 'r8d0321', cn: '认真心', table: mr8d0321.R8D0321, of: mr8d0321.r8d0321Of, line: mr8d0321.r8d0321Line, level: mr8d0321.r8d0321Level, is: mr8d0321.isR8D0321, ids: mr8d0321.r8d0321Ids },
  { key: 'r8d0322', cn: '严谨心', table: mr8d0322.R8D0322, of: mr8d0322.r8d0322Of, line: mr8d0322.r8d0322Line, level: mr8d0322.r8d0322Level, is: mr8d0322.isR8D0322, ids: mr8d0322.r8d0322Ids },
  { key: 'r8d0323', cn: '细致心', table: mr8d0323.R8D0323, of: mr8d0323.r8d0323Of, line: mr8d0323.r8d0323Line, level: mr8d0323.r8d0323Level, is: mr8d0323.isR8D0323, ids: mr8d0323.r8d0323Ids },
  { key: 'r8d0324', cn: '细心心', table: mr8d0324.R8D0324, of: mr8d0324.r8d0324Of, line: mr8d0324.r8d0324Line, level: mr8d0324.r8d0324Level, is: mr8d0324.isR8D0324, ids: mr8d0324.r8d0324Ids },
  { key: 'r8d0325', cn: '耐心心', table: mr8d0325.R8D0325, of: mr8d0325.r8d0325Of, line: mr8d0325.r8d0325Line, level: mr8d0325.r8d0325Level, is: mr8d0325.isR8D0325, ids: mr8d0325.r8d0325Ids },
  { key: 'r8d0326', cn: '踏实心', table: mr8d0326.R8D0326, of: mr8d0326.r8d0326Of, line: mr8d0326.r8d0326Line, level: mr8d0326.r8d0326Level, is: mr8d0326.isR8D0326, ids: mr8d0326.r8d0326Ids },
  { key: 'r8d0327', cn: '稳重心', table: mr8d0327.R8D0327, of: mr8d0327.r8d0327Of, line: mr8d0327.r8d0327Line, level: mr8d0327.r8d0327Level, is: mr8d0327.isR8D0327, ids: mr8d0327.r8d0327Ids },
  { key: 'r8d0328', cn: '老实心', table: mr8d0328.R8D0328, of: mr8d0328.r8d0328Of, line: mr8d0328.r8d0328Line, level: mr8d0328.r8d0328Level, is: mr8d0328.isR8D0328, ids: mr8d0328.r8d0328Ids },
  { key: 'r8d0329', cn: '忠厚心', table: mr8d0329.R8D0329, of: mr8d0329.r8d0329Of, line: mr8d0329.r8d0329Line, level: mr8d0329.r8d0329Level, is: mr8d0329.isR8D0329, ids: mr8d0329.r8d0329Ids },
  { key: 'r8d0330', cn: '诚恳心', table: mr8d0330.R8D0330, of: mr8d0330.r8d0330Of, line: mr8d0330.r8d0330Line, level: mr8d0330.r8d0330Level, is: mr8d0330.isR8D0330, ids: mr8d0330.r8d0330Ids },
  { key: 'r8d0331', cn: '热忱心', table: mr8d0331.R8D0331, of: mr8d0331.r8d0331Of, line: mr8d0331.r8d0331Line, level: mr8d0331.r8d0331Level, is: mr8d0331.isR8D0331, ids: mr8d0331.r8d0331Ids },
  { key: 'r8d0332', cn: '热情心', table: mr8d0332.R8D0332, of: mr8d0332.r8d0332Of, line: mr8d0332.r8d0332Line, level: mr8d0332.r8d0332Level, is: mr8d0332.isR8D0332, ids: mr8d0332.r8d0332Ids },
  { key: 'r8d0333', cn: '开朗心', table: mr8d0333.R8D0333, of: mr8d0333.r8d0333Of, line: mr8d0333.r8d0333Line, level: mr8d0333.r8d0333Level, is: mr8d0333.isR8D0333, ids: mr8d0333.r8d0333Ids },
  { key: 'r8d0334', cn: '乐观心', table: mr8d0334.R8D0334, of: mr8d0334.r8d0334Of, line: mr8d0334.r8d0334Line, level: mr8d0334.r8d0334Level, is: mr8d0334.isR8D0334, ids: mr8d0334.r8d0334Ids },
  { key: 'r8d0335', cn: '豁达心', table: mr8d0335.R8D0335, of: mr8d0335.r8d0335Of, line: mr8d0335.r8d0335Line, level: mr8d0335.r8d0335Level, is: mr8d0335.isR8D0335, ids: mr8d0335.r8d0335Ids },
  { key: 'r8d0336', cn: '大度心', table: mr8d0336.R8D0336, of: mr8d0336.r8d0336Of, line: mr8d0336.r8d0336Line, level: mr8d0336.r8d0336Level, is: mr8d0336.isR8D0336, ids: mr8d0336.r8d0336Ids },
  { key: 'r8d0337', cn: '宽容心', table: mr8d0337.R8D0337, of: mr8d0337.r8d0337Of, line: mr8d0337.r8d0337Line, level: mr8d0337.r8d0337Level, is: mr8d0337.isR8D0337, ids: mr8d0337.r8d0337Ids },
  { key: 'r8d0338', cn: '和善心', table: mr8d0338.R8D0338, of: mr8d0338.r8d0338Of, line: mr8d0338.r8d0338Line, level: mr8d0338.r8d0338Level, is: mr8d0338.isR8D0338, ids: mr8d0338.r8d0338Ids },
  { key: 'r8d0339', cn: '温和心', table: mr8d0339.R8D0339, of: mr8d0339.r8d0339Of, line: mr8d0339.r8d0339Line, level: mr8d0339.r8d0339Level, is: mr8d0339.isR8D0339, ids: mr8d0339.r8d0339Ids },
  { key: 'r8d0340', cn: '亲切心', table: mr8d0340.R8D0340, of: mr8d0340.r8d0340Of, line: mr8d0340.r8d0340Line, level: mr8d0340.r8d0340Level, is: mr8d0340.isR8D0340, ids: mr8d0340.r8d0340Ids },
  { key: 'r8d0341', cn: '谦逊心', table: mr8d0341.R8D0341, of: mr8d0341.r8d0341Of, line: mr8d0341.r8d0341Line, level: mr8d0341.r8d0341Level, is: mr8d0341.isR8D0341, ids: mr8d0341.r8d0341Ids },
  { key: 'r8d0342', cn: '虚心心', table: mr8d0342.R8D0342, of: mr8d0342.r8d0342Of, line: mr8d0342.r8d0342Line, level: mr8d0342.r8d0342Level, is: mr8d0342.isR8D0342, ids: mr8d0342.r8d0342Ids },
  { key: 'r8d0343', cn: '谨慎心', table: mr8d0343.R8D0343, of: mr8d0343.r8d0343Of, line: mr8d0343.r8d0343Line, level: mr8d0343.r8d0343Level, is: mr8d0343.isR8D0343, ids: mr8d0343.r8d0343Ids },
  { key: 'r8d0344', cn: '小心心', table: mr8d0344.R8D0344, of: mr8d0344.r8d0344Of, line: mr8d0344.r8d0344Line, level: mr8d0344.r8d0344Level, is: mr8d0344.isR8D0344, ids: mr8d0344.r8d0344Ids },
  { key: 'r8d0345', cn: '警觉心', table: mr8d0345.R8D0345, of: mr8d0345.r8d0345Of, line: mr8d0345.r8d0345Line, level: mr8d0345.r8d0345Level, is: mr8d0345.isR8D0345, ids: mr8d0345.r8d0345Ids },
  { key: 'r8d0346', cn: '机警心', table: mr8d0346.R8D0346, of: mr8d0346.r8d0346Of, line: mr8d0346.r8d0346Line, level: mr8d0346.r8d0346Level, is: mr8d0346.isR8D0346, ids: mr8d0346.r8d0346Ids },
  { key: 'r8d0347', cn: '精明心', table: mr8d0347.R8D0347, of: mr8d0347.r8d0347Of, line: mr8d0347.r8d0347Line, level: mr8d0347.r8d0347Level, is: mr8d0347.isR8D0347, ids: mr8d0347.r8d0347Ids },
  { key: 'r8d0348', cn: '老练心', table: mr8d0348.R8D0348, of: mr8d0348.r8d0348Of, line: mr8d0348.r8d0348Line, level: mr8d0348.r8d0348Level, is: mr8d0348.isR8D0348, ids: mr8d0348.r8d0348Ids },
  { key: 'r8d0349', cn: '圆滑心', table: mr8d0349.R8D0349, of: mr8d0349.r8d0349Of, line: mr8d0349.r8d0349Line, level: mr8d0349.r8d0349Level, is: mr8d0349.isR8D0349, ids: mr8d0349.r8d0349Ids },
  { key: 'r8d0350', cn: '世故心', table: mr8d0350.R8D0350, of: mr8d0350.r8d0350Of, line: mr8d0350.r8d0350Line, level: mr8d0350.r8d0350Level, is: mr8d0350.isR8D0350, ids: mr8d0350.r8d0350Ids },
  { key: 'r8d0351', cn: '正直心', table: mr8d0351.R8D0351, of: mr8d0351.r8d0351Of, line: mr8d0351.r8d0351Line, level: mr8d0351.r8d0351Level, is: mr8d0351.isR8D0351, ids: mr8d0351.r8d0351Ids },
  { key: 'r8d0352', cn: '耿直心', table: mr8d0352.R8D0352, of: mr8d0352.r8d0352Of, line: mr8d0352.r8d0352Line, level: mr8d0352.r8d0352Level, is: mr8d0352.isR8D0352, ids: mr8d0352.r8d0352Ids },
  { key: 'r8d0353', cn: '刚直心', table: mr8d0353.R8D0353, of: mr8d0353.r8d0353Of, line: mr8d0353.r8d0353Line, level: mr8d0353.r8d0353Level, is: mr8d0353.isR8D0353, ids: mr8d0353.r8d0353Ids },
  { key: 'r8d0354', cn: '仗义心', table: mr8d0354.R8D0354, of: mr8d0354.r8d0354Of, line: mr8d0354.r8d0354Line, level: mr8d0354.r8d0354Level, is: mr8d0354.isR8D0354, ids: mr8d0354.r8d0354Ids },
  { key: 'r8d0355', cn: '侠义心', table: mr8d0355.R8D0355, of: mr8d0355.r8d0355Of, line: mr8d0355.r8d0355Line, level: mr8d0355.r8d0355Level, is: mr8d0355.isR8D0355, ids: mr8d0355.r8d0355Ids },
  { key: 'r8d0356', cn: '仁厚心', table: mr8d0356.R8D0356, of: mr8d0356.r8d0356Of, line: mr8d0356.r8d0356Line, level: mr8d0356.r8d0356Level, is: mr8d0356.isR8D0356, ids: mr8d0356.r8d0356Ids },
  { key: 'r8d0357', cn: '慈悲心', table: mr8d0357.R8D0357, of: mr8d0357.r8d0357Of, line: mr8d0357.r8d0357Line, level: mr8d0357.r8d0357Level, is: mr8d0357.isR8D0357, ids: mr8d0357.r8d0357Ids },
  { key: 'r8d0358', cn: '善良心', table: mr8d0358.R8D0358, of: mr8d0358.r8d0358Of, line: mr8d0358.r8d0358Line, level: mr8d0358.r8d0358Level, is: mr8d0358.isR8D0358, ids: mr8d0358.r8d0358Ids },
  { key: 'r8d0359', cn: '纯真心', table: mr8d0359.R8D0359, of: mr8d0359.r8d0359Of, line: mr8d0359.r8d0359Line, level: mr8d0359.r8d0359Level, is: mr8d0359.isR8D0359, ids: mr8d0359.r8d0359Ids },
  { key: 'r8d0360', cn: '朴实心', table: mr8d0360.R8D0360, of: mr8d0360.r8d0360Of, line: mr8d0360.r8d0360Line, level: mr8d0360.r8d0360Level, is: mr8d0360.isR8D0360, ids: mr8d0360.r8d0360Ids },
  { key: 'r8d0361', cn: '幽默心', table: mr8d0361.R8D0361, of: mr8d0361.r8d0361Of, line: mr8d0361.r8d0361Line, level: mr8d0361.r8d0361Level, is: mr8d0361.isR8D0361, ids: mr8d0361.r8d0361Ids },
  { key: 'r8d0362', cn: '诙谐心', table: mr8d0362.R8D0362, of: mr8d0362.r8d0362Of, line: mr8d0362.r8d0362Line, level: mr8d0362.r8d0362Level, is: mr8d0362.isR8D0362, ids: mr8d0362.r8d0362Ids },
  { key: 'r8d0363', cn: '风趣心', table: mr8d0363.R8D0363, of: mr8d0363.r8d0363Of, line: mr8d0363.r8d0363Line, level: mr8d0363.r8d0363Level, is: mr8d0363.isR8D0363, ids: mr8d0363.r8d0363Ids },
  { key: 'r8d0364', cn: '滑稽心', table: mr8d0364.R8D0364, of: mr8d0364.r8d0364Of, line: mr8d0364.r8d0364Line, level: mr8d0364.r8d0364Level, is: mr8d0364.isR8D0364, ids: mr8d0364.r8d0364Ids },
  { key: 'r8d0365', cn: '自信心', table: mr8d0365.R8D0365, of: mr8d0365.r8d0365Of, line: mr8d0365.r8d0365Line, level: mr8d0365.r8d0365Level, is: mr8d0365.isR8D0365, ids: mr8d0365.r8d0365Ids },
  { key: 'r8d0366', cn: '自强心', table: mr8d0366.R8D0366, of: mr8d0366.r8d0366Of, line: mr8d0366.r8d0366Line, level: mr8d0366.r8d0366Level, is: mr8d0366.isR8D0366, ids: mr8d0366.r8d0366Ids },
  { key: 'r8d0367', cn: '自立心', table: mr8d0367.R8D0367, of: mr8d0367.r8d0367Of, line: mr8d0367.r8d0367Line, level: mr8d0367.r8d0367Level, is: mr8d0367.isR8D0367, ids: mr8d0367.r8d0367Ids },
  { key: 'r8d0368', cn: '勇猛心', table: mr8d0368.R8D0368, of: mr8d0368.r8d0368Of, line: mr8d0368.r8d0368Line, level: mr8d0368.r8d0368Level, is: mr8d0368.isR8D0368, ids: mr8d0368.r8d0368Ids },
  { key: 'r8d0369', cn: '英勇心', table: mr8d0369.R8D0369, of: mr8d0369.r8d0369Of, line: mr8d0369.r8d0369Line, level: mr8d0369.r8d0369Level, is: mr8d0369.isR8D0369, ids: mr8d0369.r8d0369Ids },
  { key: 'r8d0370', cn: '无畏心', table: mr8d0370.R8D0370, of: mr8d0370.r8d0370Of, line: mr8d0370.r8d0370Line, level: mr8d0370.r8d0370Level, is: mr8d0370.isR8D0370, ids: mr8d0370.r8d0370Ids },
  { key: 'r8d0371', cn: '大胆心', table: mr8d0371.R8D0371, of: mr8d0371.r8d0371Of, line: mr8d0371.r8d0371Line, level: mr8d0371.r8d0371Level, is: mr8d0371.isR8D0371, ids: mr8d0371.r8d0371Ids },
  { key: 'r8d0372', cn: '豪爽心', table: mr8d0372.R8D0372, of: mr8d0372.r8d0372Of, line: mr8d0372.r8d0372Line, level: mr8d0372.r8d0372Level, is: mr8d0372.isR8D0372, ids: mr8d0372.r8d0372Ids },
  { key: 'r8d0373', cn: '豪迈心', table: mr8d0373.R8D0373, of: mr8d0373.r8d0373Of, line: mr8d0373.r8d0373Line, level: mr8d0373.r8d0373Level, is: mr8d0373.isR8D0373, ids: mr8d0373.r8d0373Ids },
  { key: 'r8d0374', cn: '粗犷心', table: mr8d0374.R8D0374, of: mr8d0374.r8d0374Of, line: mr8d0374.r8d0374Line, level: mr8d0374.r8d0374Level, is: mr8d0374.isR8D0374, ids: mr8d0374.r8d0374Ids },
  { key: 'r8d0375', cn: '豪放心', table: mr8d0375.R8D0375, of: mr8d0375.r8d0375Of, line: mr8d0375.r8d0375Line, level: mr8d0375.r8d0375Level, is: mr8d0375.isR8D0375, ids: mr8d0375.r8d0375Ids },
  { key: 'r8d0376', cn: '直率心', table: mr8d0376.R8D0376, of: mr8d0376.r8d0376Of, line: mr8d0376.r8d0376Line, level: mr8d0376.r8d0376Level, is: mr8d0376.isR8D0376, ids: mr8d0376.r8d0376Ids },
  { key: 'r8d0377', cn: '坦率心', table: mr8d0377.R8D0377, of: mr8d0377.r8d0377Of, line: mr8d0377.r8d0377Line, level: mr8d0377.r8d0377Level, is: mr8d0377.isR8D0377, ids: mr8d0377.r8d0377Ids },
  { key: 'r8d0378', cn: '真诚心', table: mr8d0378.R8D0378, of: mr8d0378.r8d0378Of, line: mr8d0378.r8d0378Line, level: mr8d0378.r8d0378Level, is: mr8d0378.isR8D0378, ids: mr8d0378.r8d0378Ids },
  { key: 'r8d0379', cn: '细腻心', table: mr8d0379.R8D0379, of: mr8d0379.r8d0379Of, line: mr8d0379.r8d0379Line, level: mr8d0379.r8d0379Level, is: mr8d0379.isR8D0379, ids: mr8d0379.r8d0379Ids },
  { key: 'r8d0380', cn: '温柔心', table: mr8d0380.R8D0380, of: mr8d0380.r8d0380Of, line: mr8d0380.r8d0380Line, level: mr8d0380.r8d0380Level, is: mr8d0380.isR8D0380, ids: mr8d0380.r8d0380Ids },
  { key: 'r8d0381', cn: '体贴心', table: mr8d0381.R8D0381, of: mr8d0381.r8d0381Of, line: mr8d0381.r8d0381Line, level: mr8d0381.r8d0381Level, is: mr8d0381.isR8D0381, ids: mr8d0381.r8d0381Ids },
  { key: 'r8d0382', cn: '周到心', table: mr8d0382.R8D0382, of: mr8d0382.r8d0382Of, line: mr8d0382.r8d0382Line, level: mr8d0382.r8d0382Level, is: mr8d0382.isR8D0382, ids: mr8d0382.r8d0382Ids },
  { key: 'r8d0383', cn: '勤俭心', table: mr8d0383.R8D0383, of: mr8d0383.r8d0383Of, line: mr8d0383.r8d0383Line, level: mr8d0383.r8d0383Level, is: mr8d0383.isR8D0383, ids: mr8d0383.r8d0383Ids },
  { key: 'r8d0384', cn: '朴素心', table: mr8d0384.R8D0384, of: mr8d0384.r8d0384Of, line: mr8d0384.r8d0384Line, level: mr8d0384.r8d0384Level, is: mr8d0384.isR8D0384, ids: mr8d0384.r8d0384Ids },
  { key: 'r8d0385', cn: '节俭心', table: mr8d0385.R8D0385, of: mr8d0385.r8d0385Of, line: mr8d0385.r8d0385Line, level: mr8d0385.r8d0385Level, is: mr8d0385.isR8D0385, ids: mr8d0385.r8d0385Ids },
  { key: 'r8d0386', cn: '节约心', table: mr8d0386.R8D0386, of: mr8d0386.r8d0386Of, line: mr8d0386.r8d0386Line, level: mr8d0386.r8d0386Level, is: mr8d0386.isR8D0386, ids: mr8d0386.r8d0386Ids },
  { key: 'r8d0387', cn: '廉洁心', table: mr8d0387.R8D0387, of: mr8d0387.r8d0387Of, line: mr8d0387.r8d0387Line, level: mr8d0387.r8d0387Level, is: mr8d0387.isR8D0387, ids: mr8d0387.r8d0387Ids },
  { key: 'r8d0388', cn: '清白心', table: mr8d0388.R8D0388, of: mr8d0388.r8d0388Of, line: mr8d0388.r8d0388Line, level: mr8d0388.r8d0388Level, is: mr8d0388.isR8D0388, ids: mr8d0388.r8d0388Ids },
  { key: 'r8d0389', cn: '守信心', table: mr8d0389.R8D0389, of: mr8d0389.r8d0389Of, line: mr8d0389.r8d0389Line, level: mr8d0389.r8d0389Level, is: mr8d0389.isR8D0389, ids: mr8d0389.r8d0389Ids },
  { key: 'r8d0390', cn: '守时心', table: mr8d0390.R8D0390, of: mr8d0390.r8d0390Of, line: mr8d0390.r8d0390Line, level: mr8d0390.r8d0390Level, is: mr8d0390.isR8D0390, ids: mr8d0390.r8d0390Ids },
  { key: 'r8d0391', cn: '负责心', table: mr8d0391.R8D0391, of: mr8d0391.r8d0391Of, line: mr8d0391.r8d0391Line, level: mr8d0391.r8d0391Level, is: mr8d0391.isR8D0391, ids: mr8d0391.r8d0391Ids },
  { key: 'r8d0392', cn: '担当心', table: mr8d0392.R8D0392, of: mr8d0392.r8d0392Of, line: mr8d0392.r8d0392Line, level: mr8d0392.r8d0392Level, is: mr8d0392.isR8D0392, ids: mr8d0392.r8d0392Ids },
  { key: 'r8d0393', cn: '无私心', table: mr8d0393.R8D0393, of: mr8d0393.r8d0393Of, line: mr8d0393.r8d0393Line, level: mr8d0393.r8d0393Level, is: mr8d0393.isR8D0393, ids: mr8d0393.r8d0393Ids },
  { key: 'r8d0394', cn: '慷慨心', table: mr8d0394.R8D0394, of: mr8d0394.r8d0394Of, line: mr8d0394.r8d0394Line, level: mr8d0394.r8d0394Level, is: mr8d0394.isR8D0394, ids: mr8d0394.r8d0394Ids },
  { key: 'r8d0395', cn: '大方心', table: mr8d0395.R8D0395, of: mr8d0395.r8d0395Of, line: mr8d0395.r8d0395Line, level: mr8d0395.r8d0395Level, is: mr8d0395.isR8D0395, ids: mr8d0395.r8d0395Ids },
  { key: 'r8d0396', cn: '专心心', table: mr8d0396.R8D0396, of: mr8d0396.r8d0396Of, line: mr8d0396.r8d0396Line, level: mr8d0396.r8d0396Level, is: mr8d0396.isR8D0396, ids: mr8d0396.r8d0396Ids },
  { key: 'r8d0397', cn: '恒心心', table: mr8d0397.R8D0397, of: mr8d0397.r8d0397Of, line: mr8d0397.r8d0397Line, level: mr8d0397.r8d0397Level, is: mr8d0397.isR8D0397, ids: mr8d0397.r8d0397Ids },
  { key: 'r8d0398', cn: '毅力心', table: mr8d0398.R8D0398, of: mr8d0398.r8d0398Of, line: mr8d0398.r8d0398Line, level: mr8d0398.r8d0398Level, is: mr8d0398.isR8D0398, ids: mr8d0398.r8d0398Ids },
  { key: 'r8d0399', cn: '机智心', table: mr8d0399.R8D0399, of: mr8d0399.r8d0399Of, line: mr8d0399.r8d0399Line, level: mr8d0399.r8d0399Level, is: mr8d0399.isR8D0399, ids: mr8d0399.r8d0399Ids },
  { key: 'r8d0400', cn: '灵巧心', table: mr8d0400.R8D0400, of: mr8d0400.r8d0400Of, line: mr8d0400.r8d0400Line, level: mr8d0400.r8d0400Level, is: mr8d0400.isR8D0400, ids: mr8d0400.r8d0400Ids },
  { key: 'r8d0401', cn: '聪慧气', table: mr8d0401.R8D0401, of: mr8d0401.r8d0401Of, line: mr8d0401.r8d0401Line, level: mr8d0401.r8d0401Level, is: mr8d0401.isR8D0401, ids: mr8d0401.r8d0401Ids },
  { key: 'r8d0402', cn: '睿智气', table: mr8d0402.R8D0402, of: mr8d0402.r8d0402Of, line: mr8d0402.r8d0402Line, level: mr8d0402.r8d0402Level, is: mr8d0402.isR8D0402, ids: mr8d0402.r8d0402Ids },
  { key: 'r8d0403', cn: '机敏气', table: mr8d0403.R8D0403, of: mr8d0403.r8d0403Of, line: mr8d0403.r8d0403Line, level: mr8d0403.r8d0403Level, is: mr8d0403.isR8D0403, ids: mr8d0403.r8d0403Ids },
  { key: 'r8d0404', cn: '伶俐气', table: mr8d0404.R8D0404, of: mr8d0404.r8d0404Of, line: mr8d0404.r8d0404Line, level: mr8d0404.r8d0404Level, is: mr8d0404.isR8D0404, ids: mr8d0404.r8d0404Ids },
  { key: 'r8d0405', cn: '敏锐气', table: mr8d0405.R8D0405, of: mr8d0405.r8d0405Of, line: mr8d0405.r8d0405Line, level: mr8d0405.r8d0405Level, is: mr8d0405.isR8D0405, ids: mr8d0405.r8d0405Ids },
  { key: 'r8d0406', cn: '果敢气', table: mr8d0406.R8D0406, of: mr8d0406.r8d0406Of, line: mr8d0406.r8d0406Line, level: mr8d0406.r8d0406Level, is: mr8d0406.isR8D0406, ids: mr8d0406.r8d0406Ids },
  { key: 'r8d0407', cn: '坚毅气', table: mr8d0407.R8D0407, of: mr8d0407.r8d0407Of, line: mr8d0407.r8d0407Line, level: mr8d0407.r8d0407Level, is: mr8d0407.isR8D0407, ids: mr8d0407.r8d0407Ids },
  { key: 'r8d0408', cn: '沉稳气', table: mr8d0408.R8D0408, of: mr8d0408.r8d0408Of, line: mr8d0408.r8d0408Line, level: mr8d0408.r8d0408Level, is: mr8d0408.isR8D0408, ids: mr8d0408.r8d0408Ids },
  { key: 'r8d0409', cn: '沉着气', table: mr8d0409.R8D0409, of: mr8d0409.r8d0409Of, line: mr8d0409.r8d0409Line, level: mr8d0409.r8d0409Level, is: mr8d0409.isR8D0409, ids: mr8d0409.r8d0409Ids },
  { key: 'r8d0410', cn: '冷静气', table: mr8d0410.R8D0410, of: mr8d0410.r8d0410Of, line: mr8d0410.r8d0410Line, level: mr8d0410.r8d0410Level, is: mr8d0410.isR8D0410, ids: mr8d0410.r8d0410Ids },
  { key: 'r8d0411', cn: '从容气', table: mr8d0411.R8D0411, of: mr8d0411.r8d0411Of, line: mr8d0411.r8d0411Line, level: mr8d0411.r8d0411Level, is: mr8d0411.isR8D0411, ids: mr8d0411.r8d0411Ids },
  { key: 'r8d0412', cn: '镇定气', table: mr8d0412.R8D0412, of: mr8d0412.r8d0412Of, line: mr8d0412.r8d0412Line, level: mr8d0412.r8d0412Level, is: mr8d0412.isR8D0412, ids: mr8d0412.r8d0412Ids },
  { key: 'r8d0413', cn: '果断气', table: mr8d0413.R8D0413, of: mr8d0413.r8d0413Of, line: mr8d0413.r8d0413Line, level: mr8d0413.r8d0413Level, is: mr8d0413.isR8D0413, ids: mr8d0413.r8d0413Ids },
  { key: 'r8d0414', cn: '决绝气', table: mr8d0414.R8D0414, of: mr8d0414.r8d0414Of, line: mr8d0414.r8d0414Line, level: mr8d0414.r8d0414Level, is: mr8d0414.isR8D0414, ids: mr8d0414.r8d0414Ids },
  { key: 'r8d0415', cn: '刚强气', table: mr8d0415.R8D0415, of: mr8d0415.r8d0415Of, line: mr8d0415.r8d0415Line, level: mr8d0415.r8d0415Level, is: mr8d0415.isR8D0415, ids: mr8d0415.r8d0415Ids },
  { key: 'r8d0416', cn: '倔强气', table: mr8d0416.R8D0416, of: mr8d0416.r8d0416Of, line: mr8d0416.r8d0416Line, level: mr8d0416.r8d0416Level, is: mr8d0416.isR8D0416, ids: mr8d0416.r8d0416Ids },
  { key: 'r8d0417', cn: '执着气', table: mr8d0417.R8D0417, of: mr8d0417.r8d0417Of, line: mr8d0417.r8d0417Line, level: mr8d0417.r8d0417Level, is: mr8d0417.isR8D0417, ids: mr8d0417.r8d0417Ids },
  { key: 'r8d0418', cn: '勤勉气', table: mr8d0418.R8D0418, of: mr8d0418.r8d0418Of, line: mr8d0418.r8d0418Line, level: mr8d0418.r8d0418Level, is: mr8d0418.isR8D0418, ids: mr8d0418.r8d0418Ids },
  { key: 'r8d0419', cn: '勤快气', table: mr8d0419.R8D0419, of: mr8d0419.r8d0419Of, line: mr8d0419.r8d0419Line, level: mr8d0419.r8d0419Level, is: mr8d0419.isR8D0419, ids: mr8d0419.r8d0419Ids },
  { key: 'r8d0420', cn: '刻苦气', table: mr8d0420.R8D0420, of: mr8d0420.r8d0420Of, line: mr8d0420.r8d0420Line, level: mr8d0420.r8d0420Level, is: mr8d0420.isR8D0420, ids: mr8d0420.r8d0420Ids },
  { key: 'r8d0421', cn: '认真气', table: mr8d0421.R8D0421, of: mr8d0421.r8d0421Of, line: mr8d0421.r8d0421Line, level: mr8d0421.r8d0421Level, is: mr8d0421.isR8D0421, ids: mr8d0421.r8d0421Ids },
  { key: 'r8d0422', cn: '严谨气', table: mr8d0422.R8D0422, of: mr8d0422.r8d0422Of, line: mr8d0422.r8d0422Line, level: mr8d0422.r8d0422Level, is: mr8d0422.isR8D0422, ids: mr8d0422.r8d0422Ids },
  { key: 'r8d0423', cn: '细致气', table: mr8d0423.R8D0423, of: mr8d0423.r8d0423Of, line: mr8d0423.r8d0423Line, level: mr8d0423.r8d0423Level, is: mr8d0423.isR8D0423, ids: mr8d0423.r8d0423Ids },
  { key: 'r8d0424', cn: '细心气', table: mr8d0424.R8D0424, of: mr8d0424.r8d0424Of, line: mr8d0424.r8d0424Line, level: mr8d0424.r8d0424Level, is: mr8d0424.isR8D0424, ids: mr8d0424.r8d0424Ids },
  { key: 'r8d0425', cn: '耐心气', table: mr8d0425.R8D0425, of: mr8d0425.r8d0425Of, line: mr8d0425.r8d0425Line, level: mr8d0425.r8d0425Level, is: mr8d0425.isR8D0425, ids: mr8d0425.r8d0425Ids },
  { key: 'r8d0426', cn: '踏实气', table: mr8d0426.R8D0426, of: mr8d0426.r8d0426Of, line: mr8d0426.r8d0426Line, level: mr8d0426.r8d0426Level, is: mr8d0426.isR8D0426, ids: mr8d0426.r8d0426Ids },
  { key: 'r8d0427', cn: '稳重气', table: mr8d0427.R8D0427, of: mr8d0427.r8d0427Of, line: mr8d0427.r8d0427Line, level: mr8d0427.r8d0427Level, is: mr8d0427.isR8D0427, ids: mr8d0427.r8d0427Ids },
  { key: 'r8d0428', cn: '老实气', table: mr8d0428.R8D0428, of: mr8d0428.r8d0428Of, line: mr8d0428.r8d0428Line, level: mr8d0428.r8d0428Level, is: mr8d0428.isR8D0428, ids: mr8d0428.r8d0428Ids },
  { key: 'r8d0429', cn: '忠厚气', table: mr8d0429.R8D0429, of: mr8d0429.r8d0429Of, line: mr8d0429.r8d0429Line, level: mr8d0429.r8d0429Level, is: mr8d0429.isR8D0429, ids: mr8d0429.r8d0429Ids },
  { key: 'r8d0430', cn: '诚恳气', table: mr8d0430.R8D0430, of: mr8d0430.r8d0430Of, line: mr8d0430.r8d0430Line, level: mr8d0430.r8d0430Level, is: mr8d0430.isR8D0430, ids: mr8d0430.r8d0430Ids },
  { key: 'r8d0431', cn: '热忱气', table: mr8d0431.R8D0431, of: mr8d0431.r8d0431Of, line: mr8d0431.r8d0431Line, level: mr8d0431.r8d0431Level, is: mr8d0431.isR8D0431, ids: mr8d0431.r8d0431Ids },
  { key: 'r8d0432', cn: '热情气', table: mr8d0432.R8D0432, of: mr8d0432.r8d0432Of, line: mr8d0432.r8d0432Line, level: mr8d0432.r8d0432Level, is: mr8d0432.isR8D0432, ids: mr8d0432.r8d0432Ids },
  { key: 'r8d0433', cn: '开朗气', table: mr8d0433.R8D0433, of: mr8d0433.r8d0433Of, line: mr8d0433.r8d0433Line, level: mr8d0433.r8d0433Level, is: mr8d0433.isR8D0433, ids: mr8d0433.r8d0433Ids },
  { key: 'r8d0434', cn: '乐观气', table: mr8d0434.R8D0434, of: mr8d0434.r8d0434Of, line: mr8d0434.r8d0434Line, level: mr8d0434.r8d0434Level, is: mr8d0434.isR8D0434, ids: mr8d0434.r8d0434Ids },
  { key: 'r8d0435', cn: '豁达气', table: mr8d0435.R8D0435, of: mr8d0435.r8d0435Of, line: mr8d0435.r8d0435Line, level: mr8d0435.r8d0435Level, is: mr8d0435.isR8D0435, ids: mr8d0435.r8d0435Ids },
  { key: 'r8d0436', cn: '大度气', table: mr8d0436.R8D0436, of: mr8d0436.r8d0436Of, line: mr8d0436.r8d0436Line, level: mr8d0436.r8d0436Level, is: mr8d0436.isR8D0436, ids: mr8d0436.r8d0436Ids },
  { key: 'r8d0437', cn: '宽容气', table: mr8d0437.R8D0437, of: mr8d0437.r8d0437Of, line: mr8d0437.r8d0437Line, level: mr8d0437.r8d0437Level, is: mr8d0437.isR8D0437, ids: mr8d0437.r8d0437Ids },
  { key: 'r8d0438', cn: '和善气', table: mr8d0438.R8D0438, of: mr8d0438.r8d0438Of, line: mr8d0438.r8d0438Line, level: mr8d0438.r8d0438Level, is: mr8d0438.isR8D0438, ids: mr8d0438.r8d0438Ids },
  { key: 'r8d0439', cn: '温和气', table: mr8d0439.R8D0439, of: mr8d0439.r8d0439Of, line: mr8d0439.r8d0439Line, level: mr8d0439.r8d0439Level, is: mr8d0439.isR8D0439, ids: mr8d0439.r8d0439Ids },
  { key: 'r8d0440', cn: '亲切气', table: mr8d0440.R8D0440, of: mr8d0440.r8d0440Of, line: mr8d0440.r8d0440Line, level: mr8d0440.r8d0440Level, is: mr8d0440.isR8D0440, ids: mr8d0440.r8d0440Ids },
  { key: 'r8d0441', cn: '谦逊气', table: mr8d0441.R8D0441, of: mr8d0441.r8d0441Of, line: mr8d0441.r8d0441Line, level: mr8d0441.r8d0441Level, is: mr8d0441.isR8D0441, ids: mr8d0441.r8d0441Ids },
  { key: 'r8d0442', cn: '虚心气', table: mr8d0442.R8D0442, of: mr8d0442.r8d0442Of, line: mr8d0442.r8d0442Line, level: mr8d0442.r8d0442Level, is: mr8d0442.isR8D0442, ids: mr8d0442.r8d0442Ids },
  { key: 'r8d0443', cn: '谨慎气', table: mr8d0443.R8D0443, of: mr8d0443.r8d0443Of, line: mr8d0443.r8d0443Line, level: mr8d0443.r8d0443Level, is: mr8d0443.isR8D0443, ids: mr8d0443.r8d0443Ids },
  { key: 'r8d0444', cn: '小心气', table: mr8d0444.R8D0444, of: mr8d0444.r8d0444Of, line: mr8d0444.r8d0444Line, level: mr8d0444.r8d0444Level, is: mr8d0444.isR8D0444, ids: mr8d0444.r8d0444Ids },
  { key: 'r8d0445', cn: '警觉气', table: mr8d0445.R8D0445, of: mr8d0445.r8d0445Of, line: mr8d0445.r8d0445Line, level: mr8d0445.r8d0445Level, is: mr8d0445.isR8D0445, ids: mr8d0445.r8d0445Ids },
  { key: 'r8d0446', cn: '机警气', table: mr8d0446.R8D0446, of: mr8d0446.r8d0446Of, line: mr8d0446.r8d0446Line, level: mr8d0446.r8d0446Level, is: mr8d0446.isR8D0446, ids: mr8d0446.r8d0446Ids },
  { key: 'r8d0447', cn: '精明气', table: mr8d0447.R8D0447, of: mr8d0447.r8d0447Of, line: mr8d0447.r8d0447Line, level: mr8d0447.r8d0447Level, is: mr8d0447.isR8D0447, ids: mr8d0447.r8d0447Ids },
  { key: 'r8d0448', cn: '老练气', table: mr8d0448.R8D0448, of: mr8d0448.r8d0448Of, line: mr8d0448.r8d0448Line, level: mr8d0448.r8d0448Level, is: mr8d0448.isR8D0448, ids: mr8d0448.r8d0448Ids },
  { key: 'r8d0449', cn: '圆滑气', table: mr8d0449.R8D0449, of: mr8d0449.r8d0449Of, line: mr8d0449.r8d0449Line, level: mr8d0449.r8d0449Level, is: mr8d0449.isR8D0449, ids: mr8d0449.r8d0449Ids },
  { key: 'r8d0450', cn: '世故气', table: mr8d0450.R8D0450, of: mr8d0450.r8d0450Of, line: mr8d0450.r8d0450Line, level: mr8d0450.r8d0450Level, is: mr8d0450.isR8D0450, ids: mr8d0450.r8d0450Ids },
  { key: 'r8d0451', cn: '正直气', table: mr8d0451.R8D0451, of: mr8d0451.r8d0451Of, line: mr8d0451.r8d0451Line, level: mr8d0451.r8d0451Level, is: mr8d0451.isR8D0451, ids: mr8d0451.r8d0451Ids },
  { key: 'r8d0452', cn: '耿直气', table: mr8d0452.R8D0452, of: mr8d0452.r8d0452Of, line: mr8d0452.r8d0452Line, level: mr8d0452.r8d0452Level, is: mr8d0452.isR8D0452, ids: mr8d0452.r8d0452Ids },
  { key: 'r8d0453', cn: '刚直气', table: mr8d0453.R8D0453, of: mr8d0453.r8d0453Of, line: mr8d0453.r8d0453Line, level: mr8d0453.r8d0453Level, is: mr8d0453.isR8D0453, ids: mr8d0453.r8d0453Ids },
  { key: 'r8d0454', cn: '仗义气', table: mr8d0454.R8D0454, of: mr8d0454.r8d0454Of, line: mr8d0454.r8d0454Line, level: mr8d0454.r8d0454Level, is: mr8d0454.isR8D0454, ids: mr8d0454.r8d0454Ids },
  { key: 'r8d0455', cn: '侠义气', table: mr8d0455.R8D0455, of: mr8d0455.r8d0455Of, line: mr8d0455.r8d0455Line, level: mr8d0455.r8d0455Level, is: mr8d0455.isR8D0455, ids: mr8d0455.r8d0455Ids },
  { key: 'r8d0456', cn: '仁厚气', table: mr8d0456.R8D0456, of: mr8d0456.r8d0456Of, line: mr8d0456.r8d0456Line, level: mr8d0456.r8d0456Level, is: mr8d0456.isR8D0456, ids: mr8d0456.r8d0456Ids },
  { key: 'r8d0457', cn: '慈悲气', table: mr8d0457.R8D0457, of: mr8d0457.r8d0457Of, line: mr8d0457.r8d0457Line, level: mr8d0457.r8d0457Level, is: mr8d0457.isR8D0457, ids: mr8d0457.r8d0457Ids },
  { key: 'r8d0458', cn: '善良气', table: mr8d0458.R8D0458, of: mr8d0458.r8d0458Of, line: mr8d0458.r8d0458Line, level: mr8d0458.r8d0458Level, is: mr8d0458.isR8D0458, ids: mr8d0458.r8d0458Ids },
  { key: 'r8d0459', cn: '纯真气', table: mr8d0459.R8D0459, of: mr8d0459.r8d0459Of, line: mr8d0459.r8d0459Line, level: mr8d0459.r8d0459Level, is: mr8d0459.isR8D0459, ids: mr8d0459.r8d0459Ids },
  { key: 'r8d0460', cn: '朴实气', table: mr8d0460.R8D0460, of: mr8d0460.r8d0460Of, line: mr8d0460.r8d0460Line, level: mr8d0460.r8d0460Level, is: mr8d0460.isR8D0460, ids: mr8d0460.r8d0460Ids },
  { key: 'r8d0461', cn: '幽默气', table: mr8d0461.R8D0461, of: mr8d0461.r8d0461Of, line: mr8d0461.r8d0461Line, level: mr8d0461.r8d0461Level, is: mr8d0461.isR8D0461, ids: mr8d0461.r8d0461Ids },
  { key: 'r8d0462', cn: '诙谐气', table: mr8d0462.R8D0462, of: mr8d0462.r8d0462Of, line: mr8d0462.r8d0462Line, level: mr8d0462.r8d0462Level, is: mr8d0462.isR8D0462, ids: mr8d0462.r8d0462Ids },
  { key: 'r8d0463', cn: '风趣气', table: mr8d0463.R8D0463, of: mr8d0463.r8d0463Of, line: mr8d0463.r8d0463Line, level: mr8d0463.r8d0463Level, is: mr8d0463.isR8D0463, ids: mr8d0463.r8d0463Ids },
  { key: 'r8d0464', cn: '滑稽气', table: mr8d0464.R8D0464, of: mr8d0464.r8d0464Of, line: mr8d0464.r8d0464Line, level: mr8d0464.r8d0464Level, is: mr8d0464.isR8D0464, ids: mr8d0464.r8d0464Ids },
  { key: 'r8d0465', cn: '自信气', table: mr8d0465.R8D0465, of: mr8d0465.r8d0465Of, line: mr8d0465.r8d0465Line, level: mr8d0465.r8d0465Level, is: mr8d0465.isR8D0465, ids: mr8d0465.r8d0465Ids },
  { key: 'r8d0466', cn: '自强气', table: mr8d0466.R8D0466, of: mr8d0466.r8d0466Of, line: mr8d0466.r8d0466Line, level: mr8d0466.r8d0466Level, is: mr8d0466.isR8D0466, ids: mr8d0466.r8d0466Ids },
  { key: 'r8d0467', cn: '自立气', table: mr8d0467.R8D0467, of: mr8d0467.r8d0467Of, line: mr8d0467.r8d0467Line, level: mr8d0467.r8d0467Level, is: mr8d0467.isR8D0467, ids: mr8d0467.r8d0467Ids },
  { key: 'r8d0468', cn: '勇猛气', table: mr8d0468.R8D0468, of: mr8d0468.r8d0468Of, line: mr8d0468.r8d0468Line, level: mr8d0468.r8d0468Level, is: mr8d0468.isR8D0468, ids: mr8d0468.r8d0468Ids },
  { key: 'r8d0469', cn: '英勇气', table: mr8d0469.R8D0469, of: mr8d0469.r8d0469Of, line: mr8d0469.r8d0469Line, level: mr8d0469.r8d0469Level, is: mr8d0469.isR8D0469, ids: mr8d0469.r8d0469Ids },
  { key: 'r8d0470', cn: '无畏气', table: mr8d0470.R8D0470, of: mr8d0470.r8d0470Of, line: mr8d0470.r8d0470Line, level: mr8d0470.r8d0470Level, is: mr8d0470.isR8D0470, ids: mr8d0470.r8d0470Ids },
  { key: 'r8d0471', cn: '大胆气', table: mr8d0471.R8D0471, of: mr8d0471.r8d0471Of, line: mr8d0471.r8d0471Line, level: mr8d0471.r8d0471Level, is: mr8d0471.isR8D0471, ids: mr8d0471.r8d0471Ids },
  { key: 'r8d0472', cn: '豪爽气', table: mr8d0472.R8D0472, of: mr8d0472.r8d0472Of, line: mr8d0472.r8d0472Line, level: mr8d0472.r8d0472Level, is: mr8d0472.isR8D0472, ids: mr8d0472.r8d0472Ids },
  { key: 'r8d0473', cn: '豪迈气', table: mr8d0473.R8D0473, of: mr8d0473.r8d0473Of, line: mr8d0473.r8d0473Line, level: mr8d0473.r8d0473Level, is: mr8d0473.isR8D0473, ids: mr8d0473.r8d0473Ids },
  { key: 'r8d0474', cn: '粗犷气', table: mr8d0474.R8D0474, of: mr8d0474.r8d0474Of, line: mr8d0474.r8d0474Line, level: mr8d0474.r8d0474Level, is: mr8d0474.isR8D0474, ids: mr8d0474.r8d0474Ids },
  { key: 'r8d0475', cn: '豪放气', table: mr8d0475.R8D0475, of: mr8d0475.r8d0475Of, line: mr8d0475.r8d0475Line, level: mr8d0475.r8d0475Level, is: mr8d0475.isR8D0475, ids: mr8d0475.r8d0475Ids },
  { key: 'r8d0476', cn: '直率气', table: mr8d0476.R8D0476, of: mr8d0476.r8d0476Of, line: mr8d0476.r8d0476Line, level: mr8d0476.r8d0476Level, is: mr8d0476.isR8D0476, ids: mr8d0476.r8d0476Ids },
  { key: 'r8d0477', cn: '坦率气', table: mr8d0477.R8D0477, of: mr8d0477.r8d0477Of, line: mr8d0477.r8d0477Line, level: mr8d0477.r8d0477Level, is: mr8d0477.isR8D0477, ids: mr8d0477.r8d0477Ids },
  { key: 'r8d0478', cn: '真诚气', table: mr8d0478.R8D0478, of: mr8d0478.r8d0478Of, line: mr8d0478.r8d0478Line, level: mr8d0478.r8d0478Level, is: mr8d0478.isR8D0478, ids: mr8d0478.r8d0478Ids },
  { key: 'r8d0479', cn: '细腻气', table: mr8d0479.R8D0479, of: mr8d0479.r8d0479Of, line: mr8d0479.r8d0479Line, level: mr8d0479.r8d0479Level, is: mr8d0479.isR8D0479, ids: mr8d0479.r8d0479Ids },
  { key: 'r8d0480', cn: '温柔气', table: mr8d0480.R8D0480, of: mr8d0480.r8d0480Of, line: mr8d0480.r8d0480Line, level: mr8d0480.r8d0480Level, is: mr8d0480.isR8D0480, ids: mr8d0480.r8d0480Ids },
  { key: 'r8d0481', cn: '体贴气', table: mr8d0481.R8D0481, of: mr8d0481.r8d0481Of, line: mr8d0481.r8d0481Line, level: mr8d0481.r8d0481Level, is: mr8d0481.isR8D0481, ids: mr8d0481.r8d0481Ids },
  { key: 'r8d0482', cn: '周到气', table: mr8d0482.R8D0482, of: mr8d0482.r8d0482Of, line: mr8d0482.r8d0482Line, level: mr8d0482.r8d0482Level, is: mr8d0482.isR8D0482, ids: mr8d0482.r8d0482Ids },
  { key: 'r8d0483', cn: '勤俭气', table: mr8d0483.R8D0483, of: mr8d0483.r8d0483Of, line: mr8d0483.r8d0483Line, level: mr8d0483.r8d0483Level, is: mr8d0483.isR8D0483, ids: mr8d0483.r8d0483Ids },
  { key: 'r8d0484', cn: '朴素气', table: mr8d0484.R8D0484, of: mr8d0484.r8d0484Of, line: mr8d0484.r8d0484Line, level: mr8d0484.r8d0484Level, is: mr8d0484.isR8D0484, ids: mr8d0484.r8d0484Ids },
  { key: 'r8d0485', cn: '节俭气', table: mr8d0485.R8D0485, of: mr8d0485.r8d0485Of, line: mr8d0485.r8d0485Line, level: mr8d0485.r8d0485Level, is: mr8d0485.isR8D0485, ids: mr8d0485.r8d0485Ids },
  { key: 'r8d0486', cn: '节约气', table: mr8d0486.R8D0486, of: mr8d0486.r8d0486Of, line: mr8d0486.r8d0486Line, level: mr8d0486.r8d0486Level, is: mr8d0486.isR8D0486, ids: mr8d0486.r8d0486Ids },
  { key: 'r8d0487', cn: '廉洁气', table: mr8d0487.R8D0487, of: mr8d0487.r8d0487Of, line: mr8d0487.r8d0487Line, level: mr8d0487.r8d0487Level, is: mr8d0487.isR8D0487, ids: mr8d0487.r8d0487Ids },
  { key: 'r8d0488', cn: '清白气', table: mr8d0488.R8D0488, of: mr8d0488.r8d0488Of, line: mr8d0488.r8d0488Line, level: mr8d0488.r8d0488Level, is: mr8d0488.isR8D0488, ids: mr8d0488.r8d0488Ids },
  { key: 'r8d0489', cn: '守信气', table: mr8d0489.R8D0489, of: mr8d0489.r8d0489Of, line: mr8d0489.r8d0489Line, level: mr8d0489.r8d0489Level, is: mr8d0489.isR8D0489, ids: mr8d0489.r8d0489Ids },
  { key: 'r8d0490', cn: '守时气', table: mr8d0490.R8D0490, of: mr8d0490.r8d0490Of, line: mr8d0490.r8d0490Line, level: mr8d0490.r8d0490Level, is: mr8d0490.isR8D0490, ids: mr8d0490.r8d0490Ids },
  { key: 'r8d0491', cn: '负责气', table: mr8d0491.R8D0491, of: mr8d0491.r8d0491Of, line: mr8d0491.r8d0491Line, level: mr8d0491.r8d0491Level, is: mr8d0491.isR8D0491, ids: mr8d0491.r8d0491Ids },
  { key: 'r8d0492', cn: '担当气', table: mr8d0492.R8D0492, of: mr8d0492.r8d0492Of, line: mr8d0492.r8d0492Line, level: mr8d0492.r8d0492Level, is: mr8d0492.isR8D0492, ids: mr8d0492.r8d0492Ids },
  { key: 'r8d0493', cn: '无私气', table: mr8d0493.R8D0493, of: mr8d0493.r8d0493Of, line: mr8d0493.r8d0493Line, level: mr8d0493.r8d0493Level, is: mr8d0493.isR8D0493, ids: mr8d0493.r8d0493Ids },
  { key: 'r8d0494', cn: '慷慨气', table: mr8d0494.R8D0494, of: mr8d0494.r8d0494Of, line: mr8d0494.r8d0494Line, level: mr8d0494.r8d0494Level, is: mr8d0494.isR8D0494, ids: mr8d0494.r8d0494Ids },
  { key: 'r8d0495', cn: '大方气', table: mr8d0495.R8D0495, of: mr8d0495.r8d0495Of, line: mr8d0495.r8d0495Line, level: mr8d0495.r8d0495Level, is: mr8d0495.isR8D0495, ids: mr8d0495.r8d0495Ids },
  { key: 'r8d0496', cn: '专心气', table: mr8d0496.R8D0496, of: mr8d0496.r8d0496Of, line: mr8d0496.r8d0496Line, level: mr8d0496.r8d0496Level, is: mr8d0496.isR8D0496, ids: mr8d0496.r8d0496Ids },
  { key: 'r8d0497', cn: '恒心气', table: mr8d0497.R8D0497, of: mr8d0497.r8d0497Of, line: mr8d0497.r8d0497Line, level: mr8d0497.r8d0497Level, is: mr8d0497.isR8D0497, ids: mr8d0497.r8d0497Ids },
  { key: 'r8d0498', cn: '毅力气', table: mr8d0498.R8D0498, of: mr8d0498.r8d0498Of, line: mr8d0498.r8d0498Line, level: mr8d0498.r8d0498Level, is: mr8d0498.isR8D0498, ids: mr8d0498.r8d0498Ids },
  { key: 'r8d0499', cn: '机智气', table: mr8d0499.R8D0499, of: mr8d0499.r8d0499Of, line: mr8d0499.r8d0499Line, level: mr8d0499.r8d0499Level, is: mr8d0499.isR8D0499, ids: mr8d0499.r8d0499Ids },
  { key: 'r8d0500', cn: '灵巧气', table: mr8d0500.R8D0500, of: mr8d0500.r8d0500Of, line: mr8d0500.r8d0500Line, level: mr8d0500.r8d0500Level, is: mr8d0500.isR8D0500, ids: mr8d0500.r8d0500Ids },
  { key: 'r8d0501', cn: '聪慧神', table: mr8d0501.R8D0501, of: mr8d0501.r8d0501Of, line: mr8d0501.r8d0501Line, level: mr8d0501.r8d0501Level, is: mr8d0501.isR8D0501, ids: mr8d0501.r8d0501Ids },
  { key: 'r8d0502', cn: '睿智神', table: mr8d0502.R8D0502, of: mr8d0502.r8d0502Of, line: mr8d0502.r8d0502Line, level: mr8d0502.r8d0502Level, is: mr8d0502.isR8D0502, ids: mr8d0502.r8d0502Ids },
  { key: 'r8d0503', cn: '机敏神', table: mr8d0503.R8D0503, of: mr8d0503.r8d0503Of, line: mr8d0503.r8d0503Line, level: mr8d0503.r8d0503Level, is: mr8d0503.isR8D0503, ids: mr8d0503.r8d0503Ids },
  { key: 'r8d0504', cn: '伶俐神', table: mr8d0504.R8D0504, of: mr8d0504.r8d0504Of, line: mr8d0504.r8d0504Line, level: mr8d0504.r8d0504Level, is: mr8d0504.isR8D0504, ids: mr8d0504.r8d0504Ids },
  { key: 'r8d0505', cn: '敏锐神', table: mr8d0505.R8D0505, of: mr8d0505.r8d0505Of, line: mr8d0505.r8d0505Line, level: mr8d0505.r8d0505Level, is: mr8d0505.isR8D0505, ids: mr8d0505.r8d0505Ids },
  { key: 'r8d0506', cn: '果敢神', table: mr8d0506.R8D0506, of: mr8d0506.r8d0506Of, line: mr8d0506.r8d0506Line, level: mr8d0506.r8d0506Level, is: mr8d0506.isR8D0506, ids: mr8d0506.r8d0506Ids },
  { key: 'r8d0507', cn: '坚毅神', table: mr8d0507.R8D0507, of: mr8d0507.r8d0507Of, line: mr8d0507.r8d0507Line, level: mr8d0507.r8d0507Level, is: mr8d0507.isR8D0507, ids: mr8d0507.r8d0507Ids },
  { key: 'r8d0508', cn: '沉稳神', table: mr8d0508.R8D0508, of: mr8d0508.r8d0508Of, line: mr8d0508.r8d0508Line, level: mr8d0508.r8d0508Level, is: mr8d0508.isR8D0508, ids: mr8d0508.r8d0508Ids },
  { key: 'r8d0509', cn: '沉着神', table: mr8d0509.R8D0509, of: mr8d0509.r8d0509Of, line: mr8d0509.r8d0509Line, level: mr8d0509.r8d0509Level, is: mr8d0509.isR8D0509, ids: mr8d0509.r8d0509Ids },
  { key: 'r8d0510', cn: '冷静神', table: mr8d0510.R8D0510, of: mr8d0510.r8d0510Of, line: mr8d0510.r8d0510Line, level: mr8d0510.r8d0510Level, is: mr8d0510.isR8D0510, ids: mr8d0510.r8d0510Ids },
  { key: 'r8d0511', cn: '从容神', table: mr8d0511.R8D0511, of: mr8d0511.r8d0511Of, line: mr8d0511.r8d0511Line, level: mr8d0511.r8d0511Level, is: mr8d0511.isR8D0511, ids: mr8d0511.r8d0511Ids },
  { key: 'r8d0512', cn: '镇定神', table: mr8d0512.R8D0512, of: mr8d0512.r8d0512Of, line: mr8d0512.r8d0512Line, level: mr8d0512.r8d0512Level, is: mr8d0512.isR8D0512, ids: mr8d0512.r8d0512Ids },
  { key: 'r8d0513', cn: '果断神', table: mr8d0513.R8D0513, of: mr8d0513.r8d0513Of, line: mr8d0513.r8d0513Line, level: mr8d0513.r8d0513Level, is: mr8d0513.isR8D0513, ids: mr8d0513.r8d0513Ids },
  { key: 'r8d0514', cn: '决绝神', table: mr8d0514.R8D0514, of: mr8d0514.r8d0514Of, line: mr8d0514.r8d0514Line, level: mr8d0514.r8d0514Level, is: mr8d0514.isR8D0514, ids: mr8d0514.r8d0514Ids },
  { key: 'r8d0515', cn: '刚强神', table: mr8d0515.R8D0515, of: mr8d0515.r8d0515Of, line: mr8d0515.r8d0515Line, level: mr8d0515.r8d0515Level, is: mr8d0515.isR8D0515, ids: mr8d0515.r8d0515Ids },
  { key: 'r8d0516', cn: '倔强神', table: mr8d0516.R8D0516, of: mr8d0516.r8d0516Of, line: mr8d0516.r8d0516Line, level: mr8d0516.r8d0516Level, is: mr8d0516.isR8D0516, ids: mr8d0516.r8d0516Ids },
  { key: 'r8d0517', cn: '执着神', table: mr8d0517.R8D0517, of: mr8d0517.r8d0517Of, line: mr8d0517.r8d0517Line, level: mr8d0517.r8d0517Level, is: mr8d0517.isR8D0517, ids: mr8d0517.r8d0517Ids },
  { key: 'r8d0518', cn: '勤勉神', table: mr8d0518.R8D0518, of: mr8d0518.r8d0518Of, line: mr8d0518.r8d0518Line, level: mr8d0518.r8d0518Level, is: mr8d0518.isR8D0518, ids: mr8d0518.r8d0518Ids },
  { key: 'r8d0519', cn: '勤快神', table: mr8d0519.R8D0519, of: mr8d0519.r8d0519Of, line: mr8d0519.r8d0519Line, level: mr8d0519.r8d0519Level, is: mr8d0519.isR8D0519, ids: mr8d0519.r8d0519Ids },
  { key: 'r8d0520', cn: '刻苦神', table: mr8d0520.R8D0520, of: mr8d0520.r8d0520Of, line: mr8d0520.r8d0520Line, level: mr8d0520.r8d0520Level, is: mr8d0520.isR8D0520, ids: mr8d0520.r8d0520Ids },
  { key: 'r8d0521', cn: '认真神', table: mr8d0521.R8D0521, of: mr8d0521.r8d0521Of, line: mr8d0521.r8d0521Line, level: mr8d0521.r8d0521Level, is: mr8d0521.isR8D0521, ids: mr8d0521.r8d0521Ids },
  { key: 'r8d0522', cn: '严谨神', table: mr8d0522.R8D0522, of: mr8d0522.r8d0522Of, line: mr8d0522.r8d0522Line, level: mr8d0522.r8d0522Level, is: mr8d0522.isR8D0522, ids: mr8d0522.r8d0522Ids },
  { key: 'r8d0523', cn: '细致神', table: mr8d0523.R8D0523, of: mr8d0523.r8d0523Of, line: mr8d0523.r8d0523Line, level: mr8d0523.r8d0523Level, is: mr8d0523.isR8D0523, ids: mr8d0523.r8d0523Ids },
  { key: 'r8d0524', cn: '细心神', table: mr8d0524.R8D0524, of: mr8d0524.r8d0524Of, line: mr8d0524.r8d0524Line, level: mr8d0524.r8d0524Level, is: mr8d0524.isR8D0524, ids: mr8d0524.r8d0524Ids },
  { key: 'r8d0525', cn: '耐心神', table: mr8d0525.R8D0525, of: mr8d0525.r8d0525Of, line: mr8d0525.r8d0525Line, level: mr8d0525.r8d0525Level, is: mr8d0525.isR8D0525, ids: mr8d0525.r8d0525Ids },
  { key: 'r8d0526', cn: '踏实神', table: mr8d0526.R8D0526, of: mr8d0526.r8d0526Of, line: mr8d0526.r8d0526Line, level: mr8d0526.r8d0526Level, is: mr8d0526.isR8D0526, ids: mr8d0526.r8d0526Ids },
  { key: 'r8d0527', cn: '稳重神', table: mr8d0527.R8D0527, of: mr8d0527.r8d0527Of, line: mr8d0527.r8d0527Line, level: mr8d0527.r8d0527Level, is: mr8d0527.isR8D0527, ids: mr8d0527.r8d0527Ids },
  { key: 'r8d0528', cn: '老实神', table: mr8d0528.R8D0528, of: mr8d0528.r8d0528Of, line: mr8d0528.r8d0528Line, level: mr8d0528.r8d0528Level, is: mr8d0528.isR8D0528, ids: mr8d0528.r8d0528Ids },
  { key: 'r8d0529', cn: '忠厚神', table: mr8d0529.R8D0529, of: mr8d0529.r8d0529Of, line: mr8d0529.r8d0529Line, level: mr8d0529.r8d0529Level, is: mr8d0529.isR8D0529, ids: mr8d0529.r8d0529Ids },
  { key: 'r8d0530', cn: '诚恳神', table: mr8d0530.R8D0530, of: mr8d0530.r8d0530Of, line: mr8d0530.r8d0530Line, level: mr8d0530.r8d0530Level, is: mr8d0530.isR8D0530, ids: mr8d0530.r8d0530Ids },
  { key: 'r8d0531', cn: '热忱神', table: mr8d0531.R8D0531, of: mr8d0531.r8d0531Of, line: mr8d0531.r8d0531Line, level: mr8d0531.r8d0531Level, is: mr8d0531.isR8D0531, ids: mr8d0531.r8d0531Ids },
  { key: 'r8d0532', cn: '热情神', table: mr8d0532.R8D0532, of: mr8d0532.r8d0532Of, line: mr8d0532.r8d0532Line, level: mr8d0532.r8d0532Level, is: mr8d0532.isR8D0532, ids: mr8d0532.r8d0532Ids },
  { key: 'r8d0533', cn: '开朗神', table: mr8d0533.R8D0533, of: mr8d0533.r8d0533Of, line: mr8d0533.r8d0533Line, level: mr8d0533.r8d0533Level, is: mr8d0533.isR8D0533, ids: mr8d0533.r8d0533Ids },
  { key: 'r8d0534', cn: '乐观神', table: mr8d0534.R8D0534, of: mr8d0534.r8d0534Of, line: mr8d0534.r8d0534Line, level: mr8d0534.r8d0534Level, is: mr8d0534.isR8D0534, ids: mr8d0534.r8d0534Ids },
  { key: 'r8d0535', cn: '豁达神', table: mr8d0535.R8D0535, of: mr8d0535.r8d0535Of, line: mr8d0535.r8d0535Line, level: mr8d0535.r8d0535Level, is: mr8d0535.isR8D0535, ids: mr8d0535.r8d0535Ids },
  { key: 'r8d0536', cn: '大度神', table: mr8d0536.R8D0536, of: mr8d0536.r8d0536Of, line: mr8d0536.r8d0536Line, level: mr8d0536.r8d0536Level, is: mr8d0536.isR8D0536, ids: mr8d0536.r8d0536Ids },
  { key: 'r8d0537', cn: '宽容神', table: mr8d0537.R8D0537, of: mr8d0537.r8d0537Of, line: mr8d0537.r8d0537Line, level: mr8d0537.r8d0537Level, is: mr8d0537.isR8D0537, ids: mr8d0537.r8d0537Ids },
  { key: 'r8d0538', cn: '和善神', table: mr8d0538.R8D0538, of: mr8d0538.r8d0538Of, line: mr8d0538.r8d0538Line, level: mr8d0538.r8d0538Level, is: mr8d0538.isR8D0538, ids: mr8d0538.r8d0538Ids },
  { key: 'r8d0539', cn: '温和神', table: mr8d0539.R8D0539, of: mr8d0539.r8d0539Of, line: mr8d0539.r8d0539Line, level: mr8d0539.r8d0539Level, is: mr8d0539.isR8D0539, ids: mr8d0539.r8d0539Ids },
  { key: 'r8d0540', cn: '亲切神', table: mr8d0540.R8D0540, of: mr8d0540.r8d0540Of, line: mr8d0540.r8d0540Line, level: mr8d0540.r8d0540Level, is: mr8d0540.isR8D0540, ids: mr8d0540.r8d0540Ids },
  { key: 'r8d0541', cn: '谦逊神', table: mr8d0541.R8D0541, of: mr8d0541.r8d0541Of, line: mr8d0541.r8d0541Line, level: mr8d0541.r8d0541Level, is: mr8d0541.isR8D0541, ids: mr8d0541.r8d0541Ids },
  { key: 'r8d0542', cn: '虚心神', table: mr8d0542.R8D0542, of: mr8d0542.r8d0542Of, line: mr8d0542.r8d0542Line, level: mr8d0542.r8d0542Level, is: mr8d0542.isR8D0542, ids: mr8d0542.r8d0542Ids },
  { key: 'r8d0543', cn: '谨慎神', table: mr8d0543.R8D0543, of: mr8d0543.r8d0543Of, line: mr8d0543.r8d0543Line, level: mr8d0543.r8d0543Level, is: mr8d0543.isR8D0543, ids: mr8d0543.r8d0543Ids },
  { key: 'r8d0544', cn: '小心神', table: mr8d0544.R8D0544, of: mr8d0544.r8d0544Of, line: mr8d0544.r8d0544Line, level: mr8d0544.r8d0544Level, is: mr8d0544.isR8D0544, ids: mr8d0544.r8d0544Ids },
  { key: 'r8d0545', cn: '警觉神', table: mr8d0545.R8D0545, of: mr8d0545.r8d0545Of, line: mr8d0545.r8d0545Line, level: mr8d0545.r8d0545Level, is: mr8d0545.isR8D0545, ids: mr8d0545.r8d0545Ids },
  { key: 'r8d0546', cn: '机警神', table: mr8d0546.R8D0546, of: mr8d0546.r8d0546Of, line: mr8d0546.r8d0546Line, level: mr8d0546.r8d0546Level, is: mr8d0546.isR8D0546, ids: mr8d0546.r8d0546Ids },
  { key: 'r8d0547', cn: '精明神', table: mr8d0547.R8D0547, of: mr8d0547.r8d0547Of, line: mr8d0547.r8d0547Line, level: mr8d0547.r8d0547Level, is: mr8d0547.isR8D0547, ids: mr8d0547.r8d0547Ids },
  { key: 'r8d0548', cn: '老练神', table: mr8d0548.R8D0548, of: mr8d0548.r8d0548Of, line: mr8d0548.r8d0548Line, level: mr8d0548.r8d0548Level, is: mr8d0548.isR8D0548, ids: mr8d0548.r8d0548Ids },
  { key: 'r8d0549', cn: '圆滑神', table: mr8d0549.R8D0549, of: mr8d0549.r8d0549Of, line: mr8d0549.r8d0549Line, level: mr8d0549.r8d0549Level, is: mr8d0549.isR8D0549, ids: mr8d0549.r8d0549Ids },
  { key: 'r8d0550', cn: '世故神', table: mr8d0550.R8D0550, of: mr8d0550.r8d0550Of, line: mr8d0550.r8d0550Line, level: mr8d0550.r8d0550Level, is: mr8d0550.isR8D0550, ids: mr8d0550.r8d0550Ids },
  { key: 'r8d0551', cn: '正直神', table: mr8d0551.R8D0551, of: mr8d0551.r8d0551Of, line: mr8d0551.r8d0551Line, level: mr8d0551.r8d0551Level, is: mr8d0551.isR8D0551, ids: mr8d0551.r8d0551Ids },
  { key: 'r8d0552', cn: '耿直神', table: mr8d0552.R8D0552, of: mr8d0552.r8d0552Of, line: mr8d0552.r8d0552Line, level: mr8d0552.r8d0552Level, is: mr8d0552.isR8D0552, ids: mr8d0552.r8d0552Ids },
  { key: 'r8d0553', cn: '刚直神', table: mr8d0553.R8D0553, of: mr8d0553.r8d0553Of, line: mr8d0553.r8d0553Line, level: mr8d0553.r8d0553Level, is: mr8d0553.isR8D0553, ids: mr8d0553.r8d0553Ids },
  { key: 'r8d0554', cn: '仗义神', table: mr8d0554.R8D0554, of: mr8d0554.r8d0554Of, line: mr8d0554.r8d0554Line, level: mr8d0554.r8d0554Level, is: mr8d0554.isR8D0554, ids: mr8d0554.r8d0554Ids },
  { key: 'r8d0555', cn: '侠义神', table: mr8d0555.R8D0555, of: mr8d0555.r8d0555Of, line: mr8d0555.r8d0555Line, level: mr8d0555.r8d0555Level, is: mr8d0555.isR8D0555, ids: mr8d0555.r8d0555Ids },
  { key: 'r8d0556', cn: '仁厚神', table: mr8d0556.R8D0556, of: mr8d0556.r8d0556Of, line: mr8d0556.r8d0556Line, level: mr8d0556.r8d0556Level, is: mr8d0556.isR8D0556, ids: mr8d0556.r8d0556Ids },
  { key: 'r8d0557', cn: '慈悲神', table: mr8d0557.R8D0557, of: mr8d0557.r8d0557Of, line: mr8d0557.r8d0557Line, level: mr8d0557.r8d0557Level, is: mr8d0557.isR8D0557, ids: mr8d0557.r8d0557Ids },
  { key: 'r8d0558', cn: '善良神', table: mr8d0558.R8D0558, of: mr8d0558.r8d0558Of, line: mr8d0558.r8d0558Line, level: mr8d0558.r8d0558Level, is: mr8d0558.isR8D0558, ids: mr8d0558.r8d0558Ids },
  { key: 'r8d0559', cn: '纯真神', table: mr8d0559.R8D0559, of: mr8d0559.r8d0559Of, line: mr8d0559.r8d0559Line, level: mr8d0559.r8d0559Level, is: mr8d0559.isR8D0559, ids: mr8d0559.r8d0559Ids },
  { key: 'r8d0560', cn: '朴实神', table: mr8d0560.R8D0560, of: mr8d0560.r8d0560Of, line: mr8d0560.r8d0560Line, level: mr8d0560.r8d0560Level, is: mr8d0560.isR8D0560, ids: mr8d0560.r8d0560Ids },
  { key: 'r8d0561', cn: '幽默神', table: mr8d0561.R8D0561, of: mr8d0561.r8d0561Of, line: mr8d0561.r8d0561Line, level: mr8d0561.r8d0561Level, is: mr8d0561.isR8D0561, ids: mr8d0561.r8d0561Ids },
  { key: 'r8d0562', cn: '诙谐神', table: mr8d0562.R8D0562, of: mr8d0562.r8d0562Of, line: mr8d0562.r8d0562Line, level: mr8d0562.r8d0562Level, is: mr8d0562.isR8D0562, ids: mr8d0562.r8d0562Ids },
  { key: 'r8d0563', cn: '风趣神', table: mr8d0563.R8D0563, of: mr8d0563.r8d0563Of, line: mr8d0563.r8d0563Line, level: mr8d0563.r8d0563Level, is: mr8d0563.isR8D0563, ids: mr8d0563.r8d0563Ids },
  { key: 'r8d0564', cn: '滑稽神', table: mr8d0564.R8D0564, of: mr8d0564.r8d0564Of, line: mr8d0564.r8d0564Line, level: mr8d0564.r8d0564Level, is: mr8d0564.isR8D0564, ids: mr8d0564.r8d0564Ids },
  { key: 'r8d0565', cn: '自信神', table: mr8d0565.R8D0565, of: mr8d0565.r8d0565Of, line: mr8d0565.r8d0565Line, level: mr8d0565.r8d0565Level, is: mr8d0565.isR8D0565, ids: mr8d0565.r8d0565Ids },
  { key: 'r8d0566', cn: '自强神', table: mr8d0566.R8D0566, of: mr8d0566.r8d0566Of, line: mr8d0566.r8d0566Line, level: mr8d0566.r8d0566Level, is: mr8d0566.isR8D0566, ids: mr8d0566.r8d0566Ids },
  { key: 'r8d0567', cn: '自立神', table: mr8d0567.R8D0567, of: mr8d0567.r8d0567Of, line: mr8d0567.r8d0567Line, level: mr8d0567.r8d0567Level, is: mr8d0567.isR8D0567, ids: mr8d0567.r8d0567Ids },
  { key: 'r8d0568', cn: '勇猛神', table: mr8d0568.R8D0568, of: mr8d0568.r8d0568Of, line: mr8d0568.r8d0568Line, level: mr8d0568.r8d0568Level, is: mr8d0568.isR8D0568, ids: mr8d0568.r8d0568Ids },
  { key: 'r8d0569', cn: '英勇神', table: mr8d0569.R8D0569, of: mr8d0569.r8d0569Of, line: mr8d0569.r8d0569Line, level: mr8d0569.r8d0569Level, is: mr8d0569.isR8D0569, ids: mr8d0569.r8d0569Ids },
  { key: 'r8d0570', cn: '无畏神', table: mr8d0570.R8D0570, of: mr8d0570.r8d0570Of, line: mr8d0570.r8d0570Line, level: mr8d0570.r8d0570Level, is: mr8d0570.isR8D0570, ids: mr8d0570.r8d0570Ids },
  { key: 'r8d0571', cn: '大胆神', table: mr8d0571.R8D0571, of: mr8d0571.r8d0571Of, line: mr8d0571.r8d0571Line, level: mr8d0571.r8d0571Level, is: mr8d0571.isR8D0571, ids: mr8d0571.r8d0571Ids },
  { key: 'r8d0572', cn: '豪爽神', table: mr8d0572.R8D0572, of: mr8d0572.r8d0572Of, line: mr8d0572.r8d0572Line, level: mr8d0572.r8d0572Level, is: mr8d0572.isR8D0572, ids: mr8d0572.r8d0572Ids },
  { key: 'r8d0573', cn: '豪迈神', table: mr8d0573.R8D0573, of: mr8d0573.r8d0573Of, line: mr8d0573.r8d0573Line, level: mr8d0573.r8d0573Level, is: mr8d0573.isR8D0573, ids: mr8d0573.r8d0573Ids },
  { key: 'r8d0574', cn: '粗犷神', table: mr8d0574.R8D0574, of: mr8d0574.r8d0574Of, line: mr8d0574.r8d0574Line, level: mr8d0574.r8d0574Level, is: mr8d0574.isR8D0574, ids: mr8d0574.r8d0574Ids },
  { key: 'r8d0575', cn: '豪放神', table: mr8d0575.R8D0575, of: mr8d0575.r8d0575Of, line: mr8d0575.r8d0575Line, level: mr8d0575.r8d0575Level, is: mr8d0575.isR8D0575, ids: mr8d0575.r8d0575Ids },
  { key: 'r8d0576', cn: '直率神', table: mr8d0576.R8D0576, of: mr8d0576.r8d0576Of, line: mr8d0576.r8d0576Line, level: mr8d0576.r8d0576Level, is: mr8d0576.isR8D0576, ids: mr8d0576.r8d0576Ids },
  { key: 'r8d0577', cn: '坦率神', table: mr8d0577.R8D0577, of: mr8d0577.r8d0577Of, line: mr8d0577.r8d0577Line, level: mr8d0577.r8d0577Level, is: mr8d0577.isR8D0577, ids: mr8d0577.r8d0577Ids },
  { key: 'r8d0578', cn: '真诚神', table: mr8d0578.R8D0578, of: mr8d0578.r8d0578Of, line: mr8d0578.r8d0578Line, level: mr8d0578.r8d0578Level, is: mr8d0578.isR8D0578, ids: mr8d0578.r8d0578Ids },
  { key: 'r8d0579', cn: '细腻神', table: mr8d0579.R8D0579, of: mr8d0579.r8d0579Of, line: mr8d0579.r8d0579Line, level: mr8d0579.r8d0579Level, is: mr8d0579.isR8D0579, ids: mr8d0579.r8d0579Ids },
  { key: 'r8d0580', cn: '温柔神', table: mr8d0580.R8D0580, of: mr8d0580.r8d0580Of, line: mr8d0580.r8d0580Line, level: mr8d0580.r8d0580Level, is: mr8d0580.isR8D0580, ids: mr8d0580.r8d0580Ids },
  { key: 'r8d0581', cn: '体贴神', table: mr8d0581.R8D0581, of: mr8d0581.r8d0581Of, line: mr8d0581.r8d0581Line, level: mr8d0581.r8d0581Level, is: mr8d0581.isR8D0581, ids: mr8d0581.r8d0581Ids },
  { key: 'r8d0582', cn: '周到神', table: mr8d0582.R8D0582, of: mr8d0582.r8d0582Of, line: mr8d0582.r8d0582Line, level: mr8d0582.r8d0582Level, is: mr8d0582.isR8D0582, ids: mr8d0582.r8d0582Ids },
  { key: 'r8d0583', cn: '勤俭神', table: mr8d0583.R8D0583, of: mr8d0583.r8d0583Of, line: mr8d0583.r8d0583Line, level: mr8d0583.r8d0583Level, is: mr8d0583.isR8D0583, ids: mr8d0583.r8d0583Ids },
  { key: 'r8d0584', cn: '朴素神', table: mr8d0584.R8D0584, of: mr8d0584.r8d0584Of, line: mr8d0584.r8d0584Line, level: mr8d0584.r8d0584Level, is: mr8d0584.isR8D0584, ids: mr8d0584.r8d0584Ids },
  { key: 'r8d0585', cn: '节俭神', table: mr8d0585.R8D0585, of: mr8d0585.r8d0585Of, line: mr8d0585.r8d0585Line, level: mr8d0585.r8d0585Level, is: mr8d0585.isR8D0585, ids: mr8d0585.r8d0585Ids },
  { key: 'r8d0586', cn: '节约神', table: mr8d0586.R8D0586, of: mr8d0586.r8d0586Of, line: mr8d0586.r8d0586Line, level: mr8d0586.r8d0586Level, is: mr8d0586.isR8D0586, ids: mr8d0586.r8d0586Ids },
  { key: 'r8d0587', cn: '廉洁神', table: mr8d0587.R8D0587, of: mr8d0587.r8d0587Of, line: mr8d0587.r8d0587Line, level: mr8d0587.r8d0587Level, is: mr8d0587.isR8D0587, ids: mr8d0587.r8d0587Ids },
  { key: 'r8d0588', cn: '清白神', table: mr8d0588.R8D0588, of: mr8d0588.r8d0588Of, line: mr8d0588.r8d0588Line, level: mr8d0588.r8d0588Level, is: mr8d0588.isR8D0588, ids: mr8d0588.r8d0588Ids },
  { key: 'r8d0589', cn: '守信神', table: mr8d0589.R8D0589, of: mr8d0589.r8d0589Of, line: mr8d0589.r8d0589Line, level: mr8d0589.r8d0589Level, is: mr8d0589.isR8D0589, ids: mr8d0589.r8d0589Ids },
  { key: 'r8d0590', cn: '守时神', table: mr8d0590.R8D0590, of: mr8d0590.r8d0590Of, line: mr8d0590.r8d0590Line, level: mr8d0590.r8d0590Level, is: mr8d0590.isR8D0590, ids: mr8d0590.r8d0590Ids },
  { key: 'r8d0591', cn: '负责神', table: mr8d0591.R8D0591, of: mr8d0591.r8d0591Of, line: mr8d0591.r8d0591Line, level: mr8d0591.r8d0591Level, is: mr8d0591.isR8D0591, ids: mr8d0591.r8d0591Ids },
  { key: 'r8d0592', cn: '担当神', table: mr8d0592.R8D0592, of: mr8d0592.r8d0592Of, line: mr8d0592.r8d0592Line, level: mr8d0592.r8d0592Level, is: mr8d0592.isR8D0592, ids: mr8d0592.r8d0592Ids },
  { key: 'r8d0593', cn: '无私神', table: mr8d0593.R8D0593, of: mr8d0593.r8d0593Of, line: mr8d0593.r8d0593Line, level: mr8d0593.r8d0593Level, is: mr8d0593.isR8D0593, ids: mr8d0593.r8d0593Ids },
  { key: 'r8d0594', cn: '慷慨神', table: mr8d0594.R8D0594, of: mr8d0594.r8d0594Of, line: mr8d0594.r8d0594Line, level: mr8d0594.r8d0594Level, is: mr8d0594.isR8D0594, ids: mr8d0594.r8d0594Ids },
  { key: 'r8d0595', cn: '大方神', table: mr8d0595.R8D0595, of: mr8d0595.r8d0595Of, line: mr8d0595.r8d0595Line, level: mr8d0595.r8d0595Level, is: mr8d0595.isR8D0595, ids: mr8d0595.r8d0595Ids },
  { key: 'r8d0596', cn: '专心神', table: mr8d0596.R8D0596, of: mr8d0596.r8d0596Of, line: mr8d0596.r8d0596Line, level: mr8d0596.r8d0596Level, is: mr8d0596.isR8D0596, ids: mr8d0596.r8d0596Ids },
  { key: 'r8d0597', cn: '恒心神', table: mr8d0597.R8D0597, of: mr8d0597.r8d0597Of, line: mr8d0597.r8d0597Line, level: mr8d0597.r8d0597Level, is: mr8d0597.isR8D0597, ids: mr8d0597.r8d0597Ids },
  { key: 'r8d0598', cn: '毅力神', table: mr8d0598.R8D0598, of: mr8d0598.r8d0598Of, line: mr8d0598.r8d0598Line, level: mr8d0598.r8d0598Level, is: mr8d0598.isR8D0598, ids: mr8d0598.r8d0598Ids },
  { key: 'r8d0599', cn: '机智神', table: mr8d0599.R8D0599, of: mr8d0599.r8d0599Of, line: mr8d0599.r8d0599Line, level: mr8d0599.r8d0599Level, is: mr8d0599.isR8D0599, ids: mr8d0599.r8d0599Ids },
  { key: 'r8d0600', cn: '灵巧神', table: mr8d0600.R8D0600, of: mr8d0600.r8d0600Of, line: mr8d0600.r8d0600Line, level: mr8d0600.r8d0600Level, is: mr8d0600.isR8D0600, ids: mr8d0600.r8d0600Ids },
  { key: 'r8d0601', cn: '聪慧韵', table: mr8d0601.R8D0601, of: mr8d0601.r8d0601Of, line: mr8d0601.r8d0601Line, level: mr8d0601.r8d0601Level, is: mr8d0601.isR8D0601, ids: mr8d0601.r8d0601Ids },
  { key: 'r8d0602', cn: '睿智韵', table: mr8d0602.R8D0602, of: mr8d0602.r8d0602Of, line: mr8d0602.r8d0602Line, level: mr8d0602.r8d0602Level, is: mr8d0602.isR8D0602, ids: mr8d0602.r8d0602Ids },
  { key: 'r8d0603', cn: '机敏韵', table: mr8d0603.R8D0603, of: mr8d0603.r8d0603Of, line: mr8d0603.r8d0603Line, level: mr8d0603.r8d0603Level, is: mr8d0603.isR8D0603, ids: mr8d0603.r8d0603Ids },
  { key: 'r8d0604', cn: '伶俐韵', table: mr8d0604.R8D0604, of: mr8d0604.r8d0604Of, line: mr8d0604.r8d0604Line, level: mr8d0604.r8d0604Level, is: mr8d0604.isR8D0604, ids: mr8d0604.r8d0604Ids },
  { key: 'r8d0605', cn: '敏锐韵', table: mr8d0605.R8D0605, of: mr8d0605.r8d0605Of, line: mr8d0605.r8d0605Line, level: mr8d0605.r8d0605Level, is: mr8d0605.isR8D0605, ids: mr8d0605.r8d0605Ids },
  { key: 'r8d0606', cn: '果敢韵', table: mr8d0606.R8D0606, of: mr8d0606.r8d0606Of, line: mr8d0606.r8d0606Line, level: mr8d0606.r8d0606Level, is: mr8d0606.isR8D0606, ids: mr8d0606.r8d0606Ids },
  { key: 'r8d0607', cn: '坚毅韵', table: mr8d0607.R8D0607, of: mr8d0607.r8d0607Of, line: mr8d0607.r8d0607Line, level: mr8d0607.r8d0607Level, is: mr8d0607.isR8D0607, ids: mr8d0607.r8d0607Ids },
  { key: 'r8d0608', cn: '沉稳韵', table: mr8d0608.R8D0608, of: mr8d0608.r8d0608Of, line: mr8d0608.r8d0608Line, level: mr8d0608.r8d0608Level, is: mr8d0608.isR8D0608, ids: mr8d0608.r8d0608Ids },
  { key: 'r8d0609', cn: '沉着韵', table: mr8d0609.R8D0609, of: mr8d0609.r8d0609Of, line: mr8d0609.r8d0609Line, level: mr8d0609.r8d0609Level, is: mr8d0609.isR8D0609, ids: mr8d0609.r8d0609Ids },
  { key: 'r8d0610', cn: '冷静韵', table: mr8d0610.R8D0610, of: mr8d0610.r8d0610Of, line: mr8d0610.r8d0610Line, level: mr8d0610.r8d0610Level, is: mr8d0610.isR8D0610, ids: mr8d0610.r8d0610Ids },
  { key: 'r8d0611', cn: '从容韵', table: mr8d0611.R8D0611, of: mr8d0611.r8d0611Of, line: mr8d0611.r8d0611Line, level: mr8d0611.r8d0611Level, is: mr8d0611.isR8D0611, ids: mr8d0611.r8d0611Ids },
  { key: 'r8d0612', cn: '镇定韵', table: mr8d0612.R8D0612, of: mr8d0612.r8d0612Of, line: mr8d0612.r8d0612Line, level: mr8d0612.r8d0612Level, is: mr8d0612.isR8D0612, ids: mr8d0612.r8d0612Ids },
  { key: 'r8d0613', cn: '果断韵', table: mr8d0613.R8D0613, of: mr8d0613.r8d0613Of, line: mr8d0613.r8d0613Line, level: mr8d0613.r8d0613Level, is: mr8d0613.isR8D0613, ids: mr8d0613.r8d0613Ids },
  { key: 'r8d0614', cn: '决绝韵', table: mr8d0614.R8D0614, of: mr8d0614.r8d0614Of, line: mr8d0614.r8d0614Line, level: mr8d0614.r8d0614Level, is: mr8d0614.isR8D0614, ids: mr8d0614.r8d0614Ids },
  { key: 'r8d0615', cn: '刚强韵', table: mr8d0615.R8D0615, of: mr8d0615.r8d0615Of, line: mr8d0615.r8d0615Line, level: mr8d0615.r8d0615Level, is: mr8d0615.isR8D0615, ids: mr8d0615.r8d0615Ids },
  { key: 'r8d0616', cn: '倔强韵', table: mr8d0616.R8D0616, of: mr8d0616.r8d0616Of, line: mr8d0616.r8d0616Line, level: mr8d0616.r8d0616Level, is: mr8d0616.isR8D0616, ids: mr8d0616.r8d0616Ids },
  { key: 'r8d0617', cn: '执着韵', table: mr8d0617.R8D0617, of: mr8d0617.r8d0617Of, line: mr8d0617.r8d0617Line, level: mr8d0617.r8d0617Level, is: mr8d0617.isR8D0617, ids: mr8d0617.r8d0617Ids },
  { key: 'r8d0618', cn: '勤勉韵', table: mr8d0618.R8D0618, of: mr8d0618.r8d0618Of, line: mr8d0618.r8d0618Line, level: mr8d0618.r8d0618Level, is: mr8d0618.isR8D0618, ids: mr8d0618.r8d0618Ids },
  { key: 'r8d0619', cn: '勤快韵', table: mr8d0619.R8D0619, of: mr8d0619.r8d0619Of, line: mr8d0619.r8d0619Line, level: mr8d0619.r8d0619Level, is: mr8d0619.isR8D0619, ids: mr8d0619.r8d0619Ids },
  { key: 'r8d0620', cn: '刻苦韵', table: mr8d0620.R8D0620, of: mr8d0620.r8d0620Of, line: mr8d0620.r8d0620Line, level: mr8d0620.r8d0620Level, is: mr8d0620.isR8D0620, ids: mr8d0620.r8d0620Ids },
  { key: 'r8d0621', cn: '认真韵', table: mr8d0621.R8D0621, of: mr8d0621.r8d0621Of, line: mr8d0621.r8d0621Line, level: mr8d0621.r8d0621Level, is: mr8d0621.isR8D0621, ids: mr8d0621.r8d0621Ids },
  { key: 'r8d0622', cn: '严谨韵', table: mr8d0622.R8D0622, of: mr8d0622.r8d0622Of, line: mr8d0622.r8d0622Line, level: mr8d0622.r8d0622Level, is: mr8d0622.isR8D0622, ids: mr8d0622.r8d0622Ids },
  { key: 'r8d0623', cn: '细致韵', table: mr8d0623.R8D0623, of: mr8d0623.r8d0623Of, line: mr8d0623.r8d0623Line, level: mr8d0623.r8d0623Level, is: mr8d0623.isR8D0623, ids: mr8d0623.r8d0623Ids },
  { key: 'r8d0624', cn: '细心韵', table: mr8d0624.R8D0624, of: mr8d0624.r8d0624Of, line: mr8d0624.r8d0624Line, level: mr8d0624.r8d0624Level, is: mr8d0624.isR8D0624, ids: mr8d0624.r8d0624Ids },
  { key: 'r8d0625', cn: '耐心韵', table: mr8d0625.R8D0625, of: mr8d0625.r8d0625Of, line: mr8d0625.r8d0625Line, level: mr8d0625.r8d0625Level, is: mr8d0625.isR8D0625, ids: mr8d0625.r8d0625Ids },
  { key: 'r8d0626', cn: '踏实韵', table: mr8d0626.R8D0626, of: mr8d0626.r8d0626Of, line: mr8d0626.r8d0626Line, level: mr8d0626.r8d0626Level, is: mr8d0626.isR8D0626, ids: mr8d0626.r8d0626Ids },
  { key: 'r8d0627', cn: '稳重韵', table: mr8d0627.R8D0627, of: mr8d0627.r8d0627Of, line: mr8d0627.r8d0627Line, level: mr8d0627.r8d0627Level, is: mr8d0627.isR8D0627, ids: mr8d0627.r8d0627Ids },
  { key: 'r8d0628', cn: '老实韵', table: mr8d0628.R8D0628, of: mr8d0628.r8d0628Of, line: mr8d0628.r8d0628Line, level: mr8d0628.r8d0628Level, is: mr8d0628.isR8D0628, ids: mr8d0628.r8d0628Ids },
  { key: 'r8d0629', cn: '忠厚韵', table: mr8d0629.R8D0629, of: mr8d0629.r8d0629Of, line: mr8d0629.r8d0629Line, level: mr8d0629.r8d0629Level, is: mr8d0629.isR8D0629, ids: mr8d0629.r8d0629Ids },
  { key: 'r8d0630', cn: '诚恳韵', table: mr8d0630.R8D0630, of: mr8d0630.r8d0630Of, line: mr8d0630.r8d0630Line, level: mr8d0630.r8d0630Level, is: mr8d0630.isR8D0630, ids: mr8d0630.r8d0630Ids },
  { key: 'r8d0631', cn: '热忱韵', table: mr8d0631.R8D0631, of: mr8d0631.r8d0631Of, line: mr8d0631.r8d0631Line, level: mr8d0631.r8d0631Level, is: mr8d0631.isR8D0631, ids: mr8d0631.r8d0631Ids },
  { key: 'r8d0632', cn: '热情韵', table: mr8d0632.R8D0632, of: mr8d0632.r8d0632Of, line: mr8d0632.r8d0632Line, level: mr8d0632.r8d0632Level, is: mr8d0632.isR8D0632, ids: mr8d0632.r8d0632Ids },
  { key: 'r8d0633', cn: '开朗韵', table: mr8d0633.R8D0633, of: mr8d0633.r8d0633Of, line: mr8d0633.r8d0633Line, level: mr8d0633.r8d0633Level, is: mr8d0633.isR8D0633, ids: mr8d0633.r8d0633Ids },
  { key: 'r8d0634', cn: '乐观韵', table: mr8d0634.R8D0634, of: mr8d0634.r8d0634Of, line: mr8d0634.r8d0634Line, level: mr8d0634.r8d0634Level, is: mr8d0634.isR8D0634, ids: mr8d0634.r8d0634Ids },
  { key: 'r8d0635', cn: '豁达韵', table: mr8d0635.R8D0635, of: mr8d0635.r8d0635Of, line: mr8d0635.r8d0635Line, level: mr8d0635.r8d0635Level, is: mr8d0635.isR8D0635, ids: mr8d0635.r8d0635Ids },
  { key: 'r8d0636', cn: '大度韵', table: mr8d0636.R8D0636, of: mr8d0636.r8d0636Of, line: mr8d0636.r8d0636Line, level: mr8d0636.r8d0636Level, is: mr8d0636.isR8D0636, ids: mr8d0636.r8d0636Ids },
  { key: 'r8d0637', cn: '宽容韵', table: mr8d0637.R8D0637, of: mr8d0637.r8d0637Of, line: mr8d0637.r8d0637Line, level: mr8d0637.r8d0637Level, is: mr8d0637.isR8D0637, ids: mr8d0637.r8d0637Ids },
  { key: 'r8d0638', cn: '和善韵', table: mr8d0638.R8D0638, of: mr8d0638.r8d0638Of, line: mr8d0638.r8d0638Line, level: mr8d0638.r8d0638Level, is: mr8d0638.isR8D0638, ids: mr8d0638.r8d0638Ids },
  { key: 'r8d0639', cn: '温和韵', table: mr8d0639.R8D0639, of: mr8d0639.r8d0639Of, line: mr8d0639.r8d0639Line, level: mr8d0639.r8d0639Level, is: mr8d0639.isR8D0639, ids: mr8d0639.r8d0639Ids },
  { key: 'r8d0640', cn: '亲切韵', table: mr8d0640.R8D0640, of: mr8d0640.r8d0640Of, line: mr8d0640.r8d0640Line, level: mr8d0640.r8d0640Level, is: mr8d0640.isR8D0640, ids: mr8d0640.r8d0640Ids },
  { key: 'r8d0641', cn: '谦逊韵', table: mr8d0641.R8D0641, of: mr8d0641.r8d0641Of, line: mr8d0641.r8d0641Line, level: mr8d0641.r8d0641Level, is: mr8d0641.isR8D0641, ids: mr8d0641.r8d0641Ids },
  { key: 'r8d0642', cn: '虚心韵', table: mr8d0642.R8D0642, of: mr8d0642.r8d0642Of, line: mr8d0642.r8d0642Line, level: mr8d0642.r8d0642Level, is: mr8d0642.isR8D0642, ids: mr8d0642.r8d0642Ids },
  { key: 'r8d0643', cn: '谨慎韵', table: mr8d0643.R8D0643, of: mr8d0643.r8d0643Of, line: mr8d0643.r8d0643Line, level: mr8d0643.r8d0643Level, is: mr8d0643.isR8D0643, ids: mr8d0643.r8d0643Ids },
  { key: 'r8d0644', cn: '小心韵', table: mr8d0644.R8D0644, of: mr8d0644.r8d0644Of, line: mr8d0644.r8d0644Line, level: mr8d0644.r8d0644Level, is: mr8d0644.isR8D0644, ids: mr8d0644.r8d0644Ids },
  { key: 'r8d0645', cn: '警觉韵', table: mr8d0645.R8D0645, of: mr8d0645.r8d0645Of, line: mr8d0645.r8d0645Line, level: mr8d0645.r8d0645Level, is: mr8d0645.isR8D0645, ids: mr8d0645.r8d0645Ids },
  { key: 'r8d0646', cn: '机警韵', table: mr8d0646.R8D0646, of: mr8d0646.r8d0646Of, line: mr8d0646.r8d0646Line, level: mr8d0646.r8d0646Level, is: mr8d0646.isR8D0646, ids: mr8d0646.r8d0646Ids },
  { key: 'r8d0647', cn: '精明韵', table: mr8d0647.R8D0647, of: mr8d0647.r8d0647Of, line: mr8d0647.r8d0647Line, level: mr8d0647.r8d0647Level, is: mr8d0647.isR8D0647, ids: mr8d0647.r8d0647Ids },
  { key: 'r8d0648', cn: '老练韵', table: mr8d0648.R8D0648, of: mr8d0648.r8d0648Of, line: mr8d0648.r8d0648Line, level: mr8d0648.r8d0648Level, is: mr8d0648.isR8D0648, ids: mr8d0648.r8d0648Ids },
  { key: 'r8d0649', cn: '圆滑韵', table: mr8d0649.R8D0649, of: mr8d0649.r8d0649Of, line: mr8d0649.r8d0649Line, level: mr8d0649.r8d0649Level, is: mr8d0649.isR8D0649, ids: mr8d0649.r8d0649Ids },
  { key: 'r8d0650', cn: '世故韵', table: mr8d0650.R8D0650, of: mr8d0650.r8d0650Of, line: mr8d0650.r8d0650Line, level: mr8d0650.r8d0650Level, is: mr8d0650.isR8D0650, ids: mr8d0650.r8d0650Ids },
  { key: 'r8d0651', cn: '正直韵', table: mr8d0651.R8D0651, of: mr8d0651.r8d0651Of, line: mr8d0651.r8d0651Line, level: mr8d0651.r8d0651Level, is: mr8d0651.isR8D0651, ids: mr8d0651.r8d0651Ids },
  { key: 'r8d0652', cn: '耿直韵', table: mr8d0652.R8D0652, of: mr8d0652.r8d0652Of, line: mr8d0652.r8d0652Line, level: mr8d0652.r8d0652Level, is: mr8d0652.isR8D0652, ids: mr8d0652.r8d0652Ids },
  { key: 'r8d0653', cn: '刚直韵', table: mr8d0653.R8D0653, of: mr8d0653.r8d0653Of, line: mr8d0653.r8d0653Line, level: mr8d0653.r8d0653Level, is: mr8d0653.isR8D0653, ids: mr8d0653.r8d0653Ids },
  { key: 'r8d0654', cn: '仗义韵', table: mr8d0654.R8D0654, of: mr8d0654.r8d0654Of, line: mr8d0654.r8d0654Line, level: mr8d0654.r8d0654Level, is: mr8d0654.isR8D0654, ids: mr8d0654.r8d0654Ids },
  { key: 'r8d0655', cn: '侠义韵', table: mr8d0655.R8D0655, of: mr8d0655.r8d0655Of, line: mr8d0655.r8d0655Line, level: mr8d0655.r8d0655Level, is: mr8d0655.isR8D0655, ids: mr8d0655.r8d0655Ids },
  { key: 'r8d0656', cn: '仁厚韵', table: mr8d0656.R8D0656, of: mr8d0656.r8d0656Of, line: mr8d0656.r8d0656Line, level: mr8d0656.r8d0656Level, is: mr8d0656.isR8D0656, ids: mr8d0656.r8d0656Ids },
  { key: 'r8d0657', cn: '慈悲韵', table: mr8d0657.R8D0657, of: mr8d0657.r8d0657Of, line: mr8d0657.r8d0657Line, level: mr8d0657.r8d0657Level, is: mr8d0657.isR8D0657, ids: mr8d0657.r8d0657Ids },
  { key: 'r8d0658', cn: '善良韵', table: mr8d0658.R8D0658, of: mr8d0658.r8d0658Of, line: mr8d0658.r8d0658Line, level: mr8d0658.r8d0658Level, is: mr8d0658.isR8D0658, ids: mr8d0658.r8d0658Ids },
  { key: 'r8d0659', cn: '纯真韵', table: mr8d0659.R8D0659, of: mr8d0659.r8d0659Of, line: mr8d0659.r8d0659Line, level: mr8d0659.r8d0659Level, is: mr8d0659.isR8D0659, ids: mr8d0659.r8d0659Ids },
  { key: 'r8d0660', cn: '朴实韵', table: mr8d0660.R8D0660, of: mr8d0660.r8d0660Of, line: mr8d0660.r8d0660Line, level: mr8d0660.r8d0660Level, is: mr8d0660.isR8D0660, ids: mr8d0660.r8d0660Ids },
  { key: 'r8d0661', cn: '幽默韵', table: mr8d0661.R8D0661, of: mr8d0661.r8d0661Of, line: mr8d0661.r8d0661Line, level: mr8d0661.r8d0661Level, is: mr8d0661.isR8D0661, ids: mr8d0661.r8d0661Ids },
  { key: 'r8d0662', cn: '诙谐韵', table: mr8d0662.R8D0662, of: mr8d0662.r8d0662Of, line: mr8d0662.r8d0662Line, level: mr8d0662.r8d0662Level, is: mr8d0662.isR8D0662, ids: mr8d0662.r8d0662Ids },
  { key: 'r8d0663', cn: '风趣韵', table: mr8d0663.R8D0663, of: mr8d0663.r8d0663Of, line: mr8d0663.r8d0663Line, level: mr8d0663.r8d0663Level, is: mr8d0663.isR8D0663, ids: mr8d0663.r8d0663Ids },
  { key: 'r8d0664', cn: '滑稽韵', table: mr8d0664.R8D0664, of: mr8d0664.r8d0664Of, line: mr8d0664.r8d0664Line, level: mr8d0664.r8d0664Level, is: mr8d0664.isR8D0664, ids: mr8d0664.r8d0664Ids },
  { key: 'r8d0665', cn: '自信韵', table: mr8d0665.R8D0665, of: mr8d0665.r8d0665Of, line: mr8d0665.r8d0665Line, level: mr8d0665.r8d0665Level, is: mr8d0665.isR8D0665, ids: mr8d0665.r8d0665Ids },
  { key: 'r8d0666', cn: '自强韵', table: mr8d0666.R8D0666, of: mr8d0666.r8d0666Of, line: mr8d0666.r8d0666Line, level: mr8d0666.r8d0666Level, is: mr8d0666.isR8D0666, ids: mr8d0666.r8d0666Ids },
  { key: 'r8d0667', cn: '自立韵', table: mr8d0667.R8D0667, of: mr8d0667.r8d0667Of, line: mr8d0667.r8d0667Line, level: mr8d0667.r8d0667Level, is: mr8d0667.isR8D0667, ids: mr8d0667.r8d0667Ids },
  { key: 'r8d0668', cn: '勇猛韵', table: mr8d0668.R8D0668, of: mr8d0668.r8d0668Of, line: mr8d0668.r8d0668Line, level: mr8d0668.r8d0668Level, is: mr8d0668.isR8D0668, ids: mr8d0668.r8d0668Ids },
  { key: 'r8d0669', cn: '英勇韵', table: mr8d0669.R8D0669, of: mr8d0669.r8d0669Of, line: mr8d0669.r8d0669Line, level: mr8d0669.r8d0669Level, is: mr8d0669.isR8D0669, ids: mr8d0669.r8d0669Ids },
  { key: 'r8d0670', cn: '无畏韵', table: mr8d0670.R8D0670, of: mr8d0670.r8d0670Of, line: mr8d0670.r8d0670Line, level: mr8d0670.r8d0670Level, is: mr8d0670.isR8D0670, ids: mr8d0670.r8d0670Ids },
  { key: 'r8d0671', cn: '大胆韵', table: mr8d0671.R8D0671, of: mr8d0671.r8d0671Of, line: mr8d0671.r8d0671Line, level: mr8d0671.r8d0671Level, is: mr8d0671.isR8D0671, ids: mr8d0671.r8d0671Ids },
  { key: 'r8d0672', cn: '豪爽韵', table: mr8d0672.R8D0672, of: mr8d0672.r8d0672Of, line: mr8d0672.r8d0672Line, level: mr8d0672.r8d0672Level, is: mr8d0672.isR8D0672, ids: mr8d0672.r8d0672Ids },
  { key: 'r8d0673', cn: '豪迈韵', table: mr8d0673.R8D0673, of: mr8d0673.r8d0673Of, line: mr8d0673.r8d0673Line, level: mr8d0673.r8d0673Level, is: mr8d0673.isR8D0673, ids: mr8d0673.r8d0673Ids },
  { key: 'r8d0674', cn: '粗犷韵', table: mr8d0674.R8D0674, of: mr8d0674.r8d0674Of, line: mr8d0674.r8d0674Line, level: mr8d0674.r8d0674Level, is: mr8d0674.isR8D0674, ids: mr8d0674.r8d0674Ids },
  { key: 'r8d0675', cn: '豪放韵', table: mr8d0675.R8D0675, of: mr8d0675.r8d0675Of, line: mr8d0675.r8d0675Line, level: mr8d0675.r8d0675Level, is: mr8d0675.isR8D0675, ids: mr8d0675.r8d0675Ids },
  { key: 'r8d0676', cn: '直率韵', table: mr8d0676.R8D0676, of: mr8d0676.r8d0676Of, line: mr8d0676.r8d0676Line, level: mr8d0676.r8d0676Level, is: mr8d0676.isR8D0676, ids: mr8d0676.r8d0676Ids },
  { key: 'r8d0677', cn: '坦率韵', table: mr8d0677.R8D0677, of: mr8d0677.r8d0677Of, line: mr8d0677.r8d0677Line, level: mr8d0677.r8d0677Level, is: mr8d0677.isR8D0677, ids: mr8d0677.r8d0677Ids },
  { key: 'r8d0678', cn: '真诚韵', table: mr8d0678.R8D0678, of: mr8d0678.r8d0678Of, line: mr8d0678.r8d0678Line, level: mr8d0678.r8d0678Level, is: mr8d0678.isR8D0678, ids: mr8d0678.r8d0678Ids },
  { key: 'r8d0679', cn: '细腻韵', table: mr8d0679.R8D0679, of: mr8d0679.r8d0679Of, line: mr8d0679.r8d0679Line, level: mr8d0679.r8d0679Level, is: mr8d0679.isR8D0679, ids: mr8d0679.r8d0679Ids },
  { key: 'r8d0680', cn: '温柔韵', table: mr8d0680.R8D0680, of: mr8d0680.r8d0680Of, line: mr8d0680.r8d0680Line, level: mr8d0680.r8d0680Level, is: mr8d0680.isR8D0680, ids: mr8d0680.r8d0680Ids },
  { key: 'r8d0681', cn: '体贴韵', table: mr8d0681.R8D0681, of: mr8d0681.r8d0681Of, line: mr8d0681.r8d0681Line, level: mr8d0681.r8d0681Level, is: mr8d0681.isR8D0681, ids: mr8d0681.r8d0681Ids },
  { key: 'r8d0682', cn: '周到韵', table: mr8d0682.R8D0682, of: mr8d0682.r8d0682Of, line: mr8d0682.r8d0682Line, level: mr8d0682.r8d0682Level, is: mr8d0682.isR8D0682, ids: mr8d0682.r8d0682Ids },
  { key: 'r8d0683', cn: '勤俭韵', table: mr8d0683.R8D0683, of: mr8d0683.r8d0683Of, line: mr8d0683.r8d0683Line, level: mr8d0683.r8d0683Level, is: mr8d0683.isR8D0683, ids: mr8d0683.r8d0683Ids },
  { key: 'r8d0684', cn: '朴素韵', table: mr8d0684.R8D0684, of: mr8d0684.r8d0684Of, line: mr8d0684.r8d0684Line, level: mr8d0684.r8d0684Level, is: mr8d0684.isR8D0684, ids: mr8d0684.r8d0684Ids },
  { key: 'r8d0685', cn: '节俭韵', table: mr8d0685.R8D0685, of: mr8d0685.r8d0685Of, line: mr8d0685.r8d0685Line, level: mr8d0685.r8d0685Level, is: mr8d0685.isR8D0685, ids: mr8d0685.r8d0685Ids },
  { key: 'r8d0686', cn: '节约韵', table: mr8d0686.R8D0686, of: mr8d0686.r8d0686Of, line: mr8d0686.r8d0686Line, level: mr8d0686.r8d0686Level, is: mr8d0686.isR8D0686, ids: mr8d0686.r8d0686Ids },
  { key: 'r8d0687', cn: '廉洁韵', table: mr8d0687.R8D0687, of: mr8d0687.r8d0687Of, line: mr8d0687.r8d0687Line, level: mr8d0687.r8d0687Level, is: mr8d0687.isR8D0687, ids: mr8d0687.r8d0687Ids },
  { key: 'r8d0688', cn: '清白韵', table: mr8d0688.R8D0688, of: mr8d0688.r8d0688Of, line: mr8d0688.r8d0688Line, level: mr8d0688.r8d0688Level, is: mr8d0688.isR8D0688, ids: mr8d0688.r8d0688Ids },
  { key: 'r8d0689', cn: '守信韵', table: mr8d0689.R8D0689, of: mr8d0689.r8d0689Of, line: mr8d0689.r8d0689Line, level: mr8d0689.r8d0689Level, is: mr8d0689.isR8D0689, ids: mr8d0689.r8d0689Ids },
  { key: 'r8d0690', cn: '守时韵', table: mr8d0690.R8D0690, of: mr8d0690.r8d0690Of, line: mr8d0690.r8d0690Line, level: mr8d0690.r8d0690Level, is: mr8d0690.isR8D0690, ids: mr8d0690.r8d0690Ids },
  { key: 'r8d0691', cn: '负责韵', table: mr8d0691.R8D0691, of: mr8d0691.r8d0691Of, line: mr8d0691.r8d0691Line, level: mr8d0691.r8d0691Level, is: mr8d0691.isR8D0691, ids: mr8d0691.r8d0691Ids },
  { key: 'r8d0692', cn: '担当韵', table: mr8d0692.R8D0692, of: mr8d0692.r8d0692Of, line: mr8d0692.r8d0692Line, level: mr8d0692.r8d0692Level, is: mr8d0692.isR8D0692, ids: mr8d0692.r8d0692Ids },
  { key: 'r8d0693', cn: '无私韵', table: mr8d0693.R8D0693, of: mr8d0693.r8d0693Of, line: mr8d0693.r8d0693Line, level: mr8d0693.r8d0693Level, is: mr8d0693.isR8D0693, ids: mr8d0693.r8d0693Ids },
  { key: 'r8d0694', cn: '慷慨韵', table: mr8d0694.R8D0694, of: mr8d0694.r8d0694Of, line: mr8d0694.r8d0694Line, level: mr8d0694.r8d0694Level, is: mr8d0694.isR8D0694, ids: mr8d0694.r8d0694Ids },
  { key: 'r8d0695', cn: '大方韵', table: mr8d0695.R8D0695, of: mr8d0695.r8d0695Of, line: mr8d0695.r8d0695Line, level: mr8d0695.r8d0695Level, is: mr8d0695.isR8D0695, ids: mr8d0695.r8d0695Ids },
  { key: 'r8d0696', cn: '专心韵', table: mr8d0696.R8D0696, of: mr8d0696.r8d0696Of, line: mr8d0696.r8d0696Line, level: mr8d0696.r8d0696Level, is: mr8d0696.isR8D0696, ids: mr8d0696.r8d0696Ids },
  { key: 'r8d0697', cn: '恒心韵', table: mr8d0697.R8D0697, of: mr8d0697.r8d0697Of, line: mr8d0697.r8d0697Line, level: mr8d0697.r8d0697Level, is: mr8d0697.isR8D0697, ids: mr8d0697.r8d0697Ids },
  { key: 'r8d0698', cn: '毅力韵', table: mr8d0698.R8D0698, of: mr8d0698.r8d0698Of, line: mr8d0698.r8d0698Line, level: mr8d0698.r8d0698Level, is: mr8d0698.isR8D0698, ids: mr8d0698.r8d0698Ids },
  { key: 'r8d0699', cn: '机智韵', table: mr8d0699.R8D0699, of: mr8d0699.r8d0699Of, line: mr8d0699.r8d0699Line, level: mr8d0699.r8d0699Level, is: mr8d0699.isR8D0699, ids: mr8d0699.r8d0699Ids },
  { key: 'r8d0700', cn: '灵巧韵', table: mr8d0700.R8D0700, of: mr8d0700.r8d0700Of, line: mr8d0700.r8d0700Line, level: mr8d0700.r8d0700Level, is: mr8d0700.isR8D0700, ids: mr8d0700.r8d0700Ids },
  { key: 'r8d0701', cn: '聪慧骨', table: mr8d0701.R8D0701, of: mr8d0701.r8d0701Of, line: mr8d0701.r8d0701Line, level: mr8d0701.r8d0701Level, is: mr8d0701.isR8D0701, ids: mr8d0701.r8d0701Ids },
  { key: 'r8d0702', cn: '睿智骨', table: mr8d0702.R8D0702, of: mr8d0702.r8d0702Of, line: mr8d0702.r8d0702Line, level: mr8d0702.r8d0702Level, is: mr8d0702.isR8D0702, ids: mr8d0702.r8d0702Ids },
  { key: 'r8d0703', cn: '机敏骨', table: mr8d0703.R8D0703, of: mr8d0703.r8d0703Of, line: mr8d0703.r8d0703Line, level: mr8d0703.r8d0703Level, is: mr8d0703.isR8D0703, ids: mr8d0703.r8d0703Ids },
  { key: 'r8d0704', cn: '伶俐骨', table: mr8d0704.R8D0704, of: mr8d0704.r8d0704Of, line: mr8d0704.r8d0704Line, level: mr8d0704.r8d0704Level, is: mr8d0704.isR8D0704, ids: mr8d0704.r8d0704Ids },
  { key: 'r8d0705', cn: '敏锐骨', table: mr8d0705.R8D0705, of: mr8d0705.r8d0705Of, line: mr8d0705.r8d0705Line, level: mr8d0705.r8d0705Level, is: mr8d0705.isR8D0705, ids: mr8d0705.r8d0705Ids },
  { key: 'r8d0706', cn: '果敢骨', table: mr8d0706.R8D0706, of: mr8d0706.r8d0706Of, line: mr8d0706.r8d0706Line, level: mr8d0706.r8d0706Level, is: mr8d0706.isR8D0706, ids: mr8d0706.r8d0706Ids },
  { key: 'r8d0707', cn: '坚毅骨', table: mr8d0707.R8D0707, of: mr8d0707.r8d0707Of, line: mr8d0707.r8d0707Line, level: mr8d0707.r8d0707Level, is: mr8d0707.isR8D0707, ids: mr8d0707.r8d0707Ids },
  { key: 'r8d0708', cn: '沉稳骨', table: mr8d0708.R8D0708, of: mr8d0708.r8d0708Of, line: mr8d0708.r8d0708Line, level: mr8d0708.r8d0708Level, is: mr8d0708.isR8D0708, ids: mr8d0708.r8d0708Ids },
  { key: 'r8d0709', cn: '沉着骨', table: mr8d0709.R8D0709, of: mr8d0709.r8d0709Of, line: mr8d0709.r8d0709Line, level: mr8d0709.r8d0709Level, is: mr8d0709.isR8D0709, ids: mr8d0709.r8d0709Ids },
  { key: 'r8d0710', cn: '冷静骨', table: mr8d0710.R8D0710, of: mr8d0710.r8d0710Of, line: mr8d0710.r8d0710Line, level: mr8d0710.r8d0710Level, is: mr8d0710.isR8D0710, ids: mr8d0710.r8d0710Ids },
  { key: 'r8d0711', cn: '从容骨', table: mr8d0711.R8D0711, of: mr8d0711.r8d0711Of, line: mr8d0711.r8d0711Line, level: mr8d0711.r8d0711Level, is: mr8d0711.isR8D0711, ids: mr8d0711.r8d0711Ids },
  { key: 'r8d0712', cn: '镇定骨', table: mr8d0712.R8D0712, of: mr8d0712.r8d0712Of, line: mr8d0712.r8d0712Line, level: mr8d0712.r8d0712Level, is: mr8d0712.isR8D0712, ids: mr8d0712.r8d0712Ids },
  { key: 'r8d0713', cn: '果断骨', table: mr8d0713.R8D0713, of: mr8d0713.r8d0713Of, line: mr8d0713.r8d0713Line, level: mr8d0713.r8d0713Level, is: mr8d0713.isR8D0713, ids: mr8d0713.r8d0713Ids },
  { key: 'r8d0714', cn: '决绝骨', table: mr8d0714.R8D0714, of: mr8d0714.r8d0714Of, line: mr8d0714.r8d0714Line, level: mr8d0714.r8d0714Level, is: mr8d0714.isR8D0714, ids: mr8d0714.r8d0714Ids },
  { key: 'r8d0715', cn: '刚强骨', table: mr8d0715.R8D0715, of: mr8d0715.r8d0715Of, line: mr8d0715.r8d0715Line, level: mr8d0715.r8d0715Level, is: mr8d0715.isR8D0715, ids: mr8d0715.r8d0715Ids },
  { key: 'r8d0716', cn: '倔强骨', table: mr8d0716.R8D0716, of: mr8d0716.r8d0716Of, line: mr8d0716.r8d0716Line, level: mr8d0716.r8d0716Level, is: mr8d0716.isR8D0716, ids: mr8d0716.r8d0716Ids },
  { key: 'r8d0717', cn: '执着骨', table: mr8d0717.R8D0717, of: mr8d0717.r8d0717Of, line: mr8d0717.r8d0717Line, level: mr8d0717.r8d0717Level, is: mr8d0717.isR8D0717, ids: mr8d0717.r8d0717Ids },
  { key: 'r8d0718', cn: '勤勉骨', table: mr8d0718.R8D0718, of: mr8d0718.r8d0718Of, line: mr8d0718.r8d0718Line, level: mr8d0718.r8d0718Level, is: mr8d0718.isR8D0718, ids: mr8d0718.r8d0718Ids },
  { key: 'r8d0719', cn: '勤快骨', table: mr8d0719.R8D0719, of: mr8d0719.r8d0719Of, line: mr8d0719.r8d0719Line, level: mr8d0719.r8d0719Level, is: mr8d0719.isR8D0719, ids: mr8d0719.r8d0719Ids },
  { key: 'r8d0720', cn: '刻苦骨', table: mr8d0720.R8D0720, of: mr8d0720.r8d0720Of, line: mr8d0720.r8d0720Line, level: mr8d0720.r8d0720Level, is: mr8d0720.isR8D0720, ids: mr8d0720.r8d0720Ids },
  { key: 'r8d0721', cn: '认真骨', table: mr8d0721.R8D0721, of: mr8d0721.r8d0721Of, line: mr8d0721.r8d0721Line, level: mr8d0721.r8d0721Level, is: mr8d0721.isR8D0721, ids: mr8d0721.r8d0721Ids },
  { key: 'r8d0722', cn: '严谨骨', table: mr8d0722.R8D0722, of: mr8d0722.r8d0722Of, line: mr8d0722.r8d0722Line, level: mr8d0722.r8d0722Level, is: mr8d0722.isR8D0722, ids: mr8d0722.r8d0722Ids },
  { key: 'r8d0723', cn: '细致骨', table: mr8d0723.R8D0723, of: mr8d0723.r8d0723Of, line: mr8d0723.r8d0723Line, level: mr8d0723.r8d0723Level, is: mr8d0723.isR8D0723, ids: mr8d0723.r8d0723Ids },
  { key: 'r8d0724', cn: '细心骨', table: mr8d0724.R8D0724, of: mr8d0724.r8d0724Of, line: mr8d0724.r8d0724Line, level: mr8d0724.r8d0724Level, is: mr8d0724.isR8D0724, ids: mr8d0724.r8d0724Ids },
  { key: 'r8d0725', cn: '耐心骨', table: mr8d0725.R8D0725, of: mr8d0725.r8d0725Of, line: mr8d0725.r8d0725Line, level: mr8d0725.r8d0725Level, is: mr8d0725.isR8D0725, ids: mr8d0725.r8d0725Ids },
  { key: 'r8d0726', cn: '踏实骨', table: mr8d0726.R8D0726, of: mr8d0726.r8d0726Of, line: mr8d0726.r8d0726Line, level: mr8d0726.r8d0726Level, is: mr8d0726.isR8D0726, ids: mr8d0726.r8d0726Ids },
  { key: 'r8d0727', cn: '稳重骨', table: mr8d0727.R8D0727, of: mr8d0727.r8d0727Of, line: mr8d0727.r8d0727Line, level: mr8d0727.r8d0727Level, is: mr8d0727.isR8D0727, ids: mr8d0727.r8d0727Ids },
  { key: 'r8d0728', cn: '老实骨', table: mr8d0728.R8D0728, of: mr8d0728.r8d0728Of, line: mr8d0728.r8d0728Line, level: mr8d0728.r8d0728Level, is: mr8d0728.isR8D0728, ids: mr8d0728.r8d0728Ids },
  { key: 'r8d0729', cn: '忠厚骨', table: mr8d0729.R8D0729, of: mr8d0729.r8d0729Of, line: mr8d0729.r8d0729Line, level: mr8d0729.r8d0729Level, is: mr8d0729.isR8D0729, ids: mr8d0729.r8d0729Ids },
  { key: 'r8d0730', cn: '诚恳骨', table: mr8d0730.R8D0730, of: mr8d0730.r8d0730Of, line: mr8d0730.r8d0730Line, level: mr8d0730.r8d0730Level, is: mr8d0730.isR8D0730, ids: mr8d0730.r8d0730Ids },
  { key: 'r8d0731', cn: '热忱骨', table: mr8d0731.R8D0731, of: mr8d0731.r8d0731Of, line: mr8d0731.r8d0731Line, level: mr8d0731.r8d0731Level, is: mr8d0731.isR8D0731, ids: mr8d0731.r8d0731Ids },
  { key: 'r8d0732', cn: '热情骨', table: mr8d0732.R8D0732, of: mr8d0732.r8d0732Of, line: mr8d0732.r8d0732Line, level: mr8d0732.r8d0732Level, is: mr8d0732.isR8D0732, ids: mr8d0732.r8d0732Ids },
  { key: 'r8d0733', cn: '开朗骨', table: mr8d0733.R8D0733, of: mr8d0733.r8d0733Of, line: mr8d0733.r8d0733Line, level: mr8d0733.r8d0733Level, is: mr8d0733.isR8D0733, ids: mr8d0733.r8d0733Ids },
  { key: 'r8d0734', cn: '乐观骨', table: mr8d0734.R8D0734, of: mr8d0734.r8d0734Of, line: mr8d0734.r8d0734Line, level: mr8d0734.r8d0734Level, is: mr8d0734.isR8D0734, ids: mr8d0734.r8d0734Ids },
  { key: 'r8d0735', cn: '豁达骨', table: mr8d0735.R8D0735, of: mr8d0735.r8d0735Of, line: mr8d0735.r8d0735Line, level: mr8d0735.r8d0735Level, is: mr8d0735.isR8D0735, ids: mr8d0735.r8d0735Ids },
  { key: 'r8d0736', cn: '大度骨', table: mr8d0736.R8D0736, of: mr8d0736.r8d0736Of, line: mr8d0736.r8d0736Line, level: mr8d0736.r8d0736Level, is: mr8d0736.isR8D0736, ids: mr8d0736.r8d0736Ids },
  { key: 'r8d0737', cn: '宽容骨', table: mr8d0737.R8D0737, of: mr8d0737.r8d0737Of, line: mr8d0737.r8d0737Line, level: mr8d0737.r8d0737Level, is: mr8d0737.isR8D0737, ids: mr8d0737.r8d0737Ids },
  { key: 'r8d0738', cn: '和善骨', table: mr8d0738.R8D0738, of: mr8d0738.r8d0738Of, line: mr8d0738.r8d0738Line, level: mr8d0738.r8d0738Level, is: mr8d0738.isR8D0738, ids: mr8d0738.r8d0738Ids },
  { key: 'r8d0739', cn: '温和骨', table: mr8d0739.R8D0739, of: mr8d0739.r8d0739Of, line: mr8d0739.r8d0739Line, level: mr8d0739.r8d0739Level, is: mr8d0739.isR8D0739, ids: mr8d0739.r8d0739Ids },
  { key: 'r8d0740', cn: '亲切骨', table: mr8d0740.R8D0740, of: mr8d0740.r8d0740Of, line: mr8d0740.r8d0740Line, level: mr8d0740.r8d0740Level, is: mr8d0740.isR8D0740, ids: mr8d0740.r8d0740Ids },
  { key: 'r8d0741', cn: '谦逊骨', table: mr8d0741.R8D0741, of: mr8d0741.r8d0741Of, line: mr8d0741.r8d0741Line, level: mr8d0741.r8d0741Level, is: mr8d0741.isR8D0741, ids: mr8d0741.r8d0741Ids },
  { key: 'r8d0742', cn: '虚心骨', table: mr8d0742.R8D0742, of: mr8d0742.r8d0742Of, line: mr8d0742.r8d0742Line, level: mr8d0742.r8d0742Level, is: mr8d0742.isR8D0742, ids: mr8d0742.r8d0742Ids },
  { key: 'r8d0743', cn: '谨慎骨', table: mr8d0743.R8D0743, of: mr8d0743.r8d0743Of, line: mr8d0743.r8d0743Line, level: mr8d0743.r8d0743Level, is: mr8d0743.isR8D0743, ids: mr8d0743.r8d0743Ids },
  { key: 'r8d0744', cn: '小心骨', table: mr8d0744.R8D0744, of: mr8d0744.r8d0744Of, line: mr8d0744.r8d0744Line, level: mr8d0744.r8d0744Level, is: mr8d0744.isR8D0744, ids: mr8d0744.r8d0744Ids },
  { key: 'r8d0745', cn: '警觉骨', table: mr8d0745.R8D0745, of: mr8d0745.r8d0745Of, line: mr8d0745.r8d0745Line, level: mr8d0745.r8d0745Level, is: mr8d0745.isR8D0745, ids: mr8d0745.r8d0745Ids },
  { key: 'r8d0746', cn: '机警骨', table: mr8d0746.R8D0746, of: mr8d0746.r8d0746Of, line: mr8d0746.r8d0746Line, level: mr8d0746.r8d0746Level, is: mr8d0746.isR8D0746, ids: mr8d0746.r8d0746Ids },
  { key: 'r8d0747', cn: '精明骨', table: mr8d0747.R8D0747, of: mr8d0747.r8d0747Of, line: mr8d0747.r8d0747Line, level: mr8d0747.r8d0747Level, is: mr8d0747.isR8D0747, ids: mr8d0747.r8d0747Ids },
  { key: 'r8d0748', cn: '老练骨', table: mr8d0748.R8D0748, of: mr8d0748.r8d0748Of, line: mr8d0748.r8d0748Line, level: mr8d0748.r8d0748Level, is: mr8d0748.isR8D0748, ids: mr8d0748.r8d0748Ids },
  { key: 'r8d0749', cn: '圆滑骨', table: mr8d0749.R8D0749, of: mr8d0749.r8d0749Of, line: mr8d0749.r8d0749Line, level: mr8d0749.r8d0749Level, is: mr8d0749.isR8D0749, ids: mr8d0749.r8d0749Ids },
  { key: 'r8d0750', cn: '世故骨', table: mr8d0750.R8D0750, of: mr8d0750.r8d0750Of, line: mr8d0750.r8d0750Line, level: mr8d0750.r8d0750Level, is: mr8d0750.isR8D0750, ids: mr8d0750.r8d0750Ids },
  { key: 'r8d0751', cn: '正直骨', table: mr8d0751.R8D0751, of: mr8d0751.r8d0751Of, line: mr8d0751.r8d0751Line, level: mr8d0751.r8d0751Level, is: mr8d0751.isR8D0751, ids: mr8d0751.r8d0751Ids },
  { key: 'r8d0752', cn: '耿直骨', table: mr8d0752.R8D0752, of: mr8d0752.r8d0752Of, line: mr8d0752.r8d0752Line, level: mr8d0752.r8d0752Level, is: mr8d0752.isR8D0752, ids: mr8d0752.r8d0752Ids },
  { key: 'r8d0753', cn: '刚直骨', table: mr8d0753.R8D0753, of: mr8d0753.r8d0753Of, line: mr8d0753.r8d0753Line, level: mr8d0753.r8d0753Level, is: mr8d0753.isR8D0753, ids: mr8d0753.r8d0753Ids },
  { key: 'r8d0754', cn: '仗义骨', table: mr8d0754.R8D0754, of: mr8d0754.r8d0754Of, line: mr8d0754.r8d0754Line, level: mr8d0754.r8d0754Level, is: mr8d0754.isR8D0754, ids: mr8d0754.r8d0754Ids },
  { key: 'r8d0755', cn: '侠义骨', table: mr8d0755.R8D0755, of: mr8d0755.r8d0755Of, line: mr8d0755.r8d0755Line, level: mr8d0755.r8d0755Level, is: mr8d0755.isR8D0755, ids: mr8d0755.r8d0755Ids },
  { key: 'r8d0756', cn: '仁厚骨', table: mr8d0756.R8D0756, of: mr8d0756.r8d0756Of, line: mr8d0756.r8d0756Line, level: mr8d0756.r8d0756Level, is: mr8d0756.isR8D0756, ids: mr8d0756.r8d0756Ids },
  { key: 'r8d0757', cn: '慈悲骨', table: mr8d0757.R8D0757, of: mr8d0757.r8d0757Of, line: mr8d0757.r8d0757Line, level: mr8d0757.r8d0757Level, is: mr8d0757.isR8D0757, ids: mr8d0757.r8d0757Ids },
  { key: 'r8d0758', cn: '善良骨', table: mr8d0758.R8D0758, of: mr8d0758.r8d0758Of, line: mr8d0758.r8d0758Line, level: mr8d0758.r8d0758Level, is: mr8d0758.isR8D0758, ids: mr8d0758.r8d0758Ids },
  { key: 'r8d0759', cn: '纯真骨', table: mr8d0759.R8D0759, of: mr8d0759.r8d0759Of, line: mr8d0759.r8d0759Line, level: mr8d0759.r8d0759Level, is: mr8d0759.isR8D0759, ids: mr8d0759.r8d0759Ids },
  { key: 'r8d0760', cn: '朴实骨', table: mr8d0760.R8D0760, of: mr8d0760.r8d0760Of, line: mr8d0760.r8d0760Line, level: mr8d0760.r8d0760Level, is: mr8d0760.isR8D0760, ids: mr8d0760.r8d0760Ids },
  { key: 'r8d0761', cn: '幽默骨', table: mr8d0761.R8D0761, of: mr8d0761.r8d0761Of, line: mr8d0761.r8d0761Line, level: mr8d0761.r8d0761Level, is: mr8d0761.isR8D0761, ids: mr8d0761.r8d0761Ids },
  { key: 'r8d0762', cn: '诙谐骨', table: mr8d0762.R8D0762, of: mr8d0762.r8d0762Of, line: mr8d0762.r8d0762Line, level: mr8d0762.r8d0762Level, is: mr8d0762.isR8D0762, ids: mr8d0762.r8d0762Ids },
  { key: 'r8d0763', cn: '风趣骨', table: mr8d0763.R8D0763, of: mr8d0763.r8d0763Of, line: mr8d0763.r8d0763Line, level: mr8d0763.r8d0763Level, is: mr8d0763.isR8D0763, ids: mr8d0763.r8d0763Ids },
  { key: 'r8d0764', cn: '滑稽骨', table: mr8d0764.R8D0764, of: mr8d0764.r8d0764Of, line: mr8d0764.r8d0764Line, level: mr8d0764.r8d0764Level, is: mr8d0764.isR8D0764, ids: mr8d0764.r8d0764Ids },
  { key: 'r8d0765', cn: '自信骨', table: mr8d0765.R8D0765, of: mr8d0765.r8d0765Of, line: mr8d0765.r8d0765Line, level: mr8d0765.r8d0765Level, is: mr8d0765.isR8D0765, ids: mr8d0765.r8d0765Ids },
  { key: 'r8d0766', cn: '自强骨', table: mr8d0766.R8D0766, of: mr8d0766.r8d0766Of, line: mr8d0766.r8d0766Line, level: mr8d0766.r8d0766Level, is: mr8d0766.isR8D0766, ids: mr8d0766.r8d0766Ids },
  { key: 'r8d0767', cn: '自立骨', table: mr8d0767.R8D0767, of: mr8d0767.r8d0767Of, line: mr8d0767.r8d0767Line, level: mr8d0767.r8d0767Level, is: mr8d0767.isR8D0767, ids: mr8d0767.r8d0767Ids },
  { key: 'r8d0768', cn: '勇猛骨', table: mr8d0768.R8D0768, of: mr8d0768.r8d0768Of, line: mr8d0768.r8d0768Line, level: mr8d0768.r8d0768Level, is: mr8d0768.isR8D0768, ids: mr8d0768.r8d0768Ids },
  { key: 'r8d0769', cn: '英勇骨', table: mr8d0769.R8D0769, of: mr8d0769.r8d0769Of, line: mr8d0769.r8d0769Line, level: mr8d0769.r8d0769Level, is: mr8d0769.isR8D0769, ids: mr8d0769.r8d0769Ids },
  { key: 'r8d0770', cn: '无畏骨', table: mr8d0770.R8D0770, of: mr8d0770.r8d0770Of, line: mr8d0770.r8d0770Line, level: mr8d0770.r8d0770Level, is: mr8d0770.isR8D0770, ids: mr8d0770.r8d0770Ids },
  { key: 'r8d0771', cn: '大胆骨', table: mr8d0771.R8D0771, of: mr8d0771.r8d0771Of, line: mr8d0771.r8d0771Line, level: mr8d0771.r8d0771Level, is: mr8d0771.isR8D0771, ids: mr8d0771.r8d0771Ids },
  { key: 'r8d0772', cn: '豪爽骨', table: mr8d0772.R8D0772, of: mr8d0772.r8d0772Of, line: mr8d0772.r8d0772Line, level: mr8d0772.r8d0772Level, is: mr8d0772.isR8D0772, ids: mr8d0772.r8d0772Ids },
  { key: 'r8d0773', cn: '豪迈骨', table: mr8d0773.R8D0773, of: mr8d0773.r8d0773Of, line: mr8d0773.r8d0773Line, level: mr8d0773.r8d0773Level, is: mr8d0773.isR8D0773, ids: mr8d0773.r8d0773Ids },
  { key: 'r8d0774', cn: '粗犷骨', table: mr8d0774.R8D0774, of: mr8d0774.r8d0774Of, line: mr8d0774.r8d0774Line, level: mr8d0774.r8d0774Level, is: mr8d0774.isR8D0774, ids: mr8d0774.r8d0774Ids },
  { key: 'r8d0775', cn: '豪放骨', table: mr8d0775.R8D0775, of: mr8d0775.r8d0775Of, line: mr8d0775.r8d0775Line, level: mr8d0775.r8d0775Level, is: mr8d0775.isR8D0775, ids: mr8d0775.r8d0775Ids },
  { key: 'r8d0776', cn: '直率骨', table: mr8d0776.R8D0776, of: mr8d0776.r8d0776Of, line: mr8d0776.r8d0776Line, level: mr8d0776.r8d0776Level, is: mr8d0776.isR8D0776, ids: mr8d0776.r8d0776Ids },
  { key: 'r8d0777', cn: '坦率骨', table: mr8d0777.R8D0777, of: mr8d0777.r8d0777Of, line: mr8d0777.r8d0777Line, level: mr8d0777.r8d0777Level, is: mr8d0777.isR8D0777, ids: mr8d0777.r8d0777Ids },
  { key: 'r8d0778', cn: '真诚骨', table: mr8d0778.R8D0778, of: mr8d0778.r8d0778Of, line: mr8d0778.r8d0778Line, level: mr8d0778.r8d0778Level, is: mr8d0778.isR8D0778, ids: mr8d0778.r8d0778Ids },
  { key: 'r8d0779', cn: '细腻骨', table: mr8d0779.R8D0779, of: mr8d0779.r8d0779Of, line: mr8d0779.r8d0779Line, level: mr8d0779.r8d0779Level, is: mr8d0779.isR8D0779, ids: mr8d0779.r8d0779Ids },
  { key: 'r8d0780', cn: '温柔骨', table: mr8d0780.R8D0780, of: mr8d0780.r8d0780Of, line: mr8d0780.r8d0780Line, level: mr8d0780.r8d0780Level, is: mr8d0780.isR8D0780, ids: mr8d0780.r8d0780Ids },
  { key: 'r8d0781', cn: '体贴骨', table: mr8d0781.R8D0781, of: mr8d0781.r8d0781Of, line: mr8d0781.r8d0781Line, level: mr8d0781.r8d0781Level, is: mr8d0781.isR8D0781, ids: mr8d0781.r8d0781Ids },
  { key: 'r8d0782', cn: '周到骨', table: mr8d0782.R8D0782, of: mr8d0782.r8d0782Of, line: mr8d0782.r8d0782Line, level: mr8d0782.r8d0782Level, is: mr8d0782.isR8D0782, ids: mr8d0782.r8d0782Ids },
  { key: 'r8d0783', cn: '勤俭骨', table: mr8d0783.R8D0783, of: mr8d0783.r8d0783Of, line: mr8d0783.r8d0783Line, level: mr8d0783.r8d0783Level, is: mr8d0783.isR8D0783, ids: mr8d0783.r8d0783Ids },
  { key: 'r8d0784', cn: '朴素骨', table: mr8d0784.R8D0784, of: mr8d0784.r8d0784Of, line: mr8d0784.r8d0784Line, level: mr8d0784.r8d0784Level, is: mr8d0784.isR8D0784, ids: mr8d0784.r8d0784Ids },
  { key: 'r8d0785', cn: '节俭骨', table: mr8d0785.R8D0785, of: mr8d0785.r8d0785Of, line: mr8d0785.r8d0785Line, level: mr8d0785.r8d0785Level, is: mr8d0785.isR8D0785, ids: mr8d0785.r8d0785Ids },
  { key: 'r8d0786', cn: '节约骨', table: mr8d0786.R8D0786, of: mr8d0786.r8d0786Of, line: mr8d0786.r8d0786Line, level: mr8d0786.r8d0786Level, is: mr8d0786.isR8D0786, ids: mr8d0786.r8d0786Ids },
  { key: 'r8d0787', cn: '廉洁骨', table: mr8d0787.R8D0787, of: mr8d0787.r8d0787Of, line: mr8d0787.r8d0787Line, level: mr8d0787.r8d0787Level, is: mr8d0787.isR8D0787, ids: mr8d0787.r8d0787Ids },
  { key: 'r8d0788', cn: '清白骨', table: mr8d0788.R8D0788, of: mr8d0788.r8d0788Of, line: mr8d0788.r8d0788Line, level: mr8d0788.r8d0788Level, is: mr8d0788.isR8D0788, ids: mr8d0788.r8d0788Ids },
  { key: 'r8d0789', cn: '守信骨', table: mr8d0789.R8D0789, of: mr8d0789.r8d0789Of, line: mr8d0789.r8d0789Line, level: mr8d0789.r8d0789Level, is: mr8d0789.isR8D0789, ids: mr8d0789.r8d0789Ids },
  { key: 'r8d0790', cn: '守时骨', table: mr8d0790.R8D0790, of: mr8d0790.r8d0790Of, line: mr8d0790.r8d0790Line, level: mr8d0790.r8d0790Level, is: mr8d0790.isR8D0790, ids: mr8d0790.r8d0790Ids },
  { key: 'r8d0791', cn: '负责骨', table: mr8d0791.R8D0791, of: mr8d0791.r8d0791Of, line: mr8d0791.r8d0791Line, level: mr8d0791.r8d0791Level, is: mr8d0791.isR8D0791, ids: mr8d0791.r8d0791Ids },
  { key: 'r8d0792', cn: '担当骨', table: mr8d0792.R8D0792, of: mr8d0792.r8d0792Of, line: mr8d0792.r8d0792Line, level: mr8d0792.r8d0792Level, is: mr8d0792.isR8D0792, ids: mr8d0792.r8d0792Ids },
  { key: 'r8d0793', cn: '无私骨', table: mr8d0793.R8D0793, of: mr8d0793.r8d0793Of, line: mr8d0793.r8d0793Line, level: mr8d0793.r8d0793Level, is: mr8d0793.isR8D0793, ids: mr8d0793.r8d0793Ids },
  { key: 'r8d0794', cn: '慷慨骨', table: mr8d0794.R8D0794, of: mr8d0794.r8d0794Of, line: mr8d0794.r8d0794Line, level: mr8d0794.r8d0794Level, is: mr8d0794.isR8D0794, ids: mr8d0794.r8d0794Ids },
  { key: 'r8d0795', cn: '大方骨', table: mr8d0795.R8D0795, of: mr8d0795.r8d0795Of, line: mr8d0795.r8d0795Line, level: mr8d0795.r8d0795Level, is: mr8d0795.isR8D0795, ids: mr8d0795.r8d0795Ids },
  { key: 'r8d0796', cn: '专心骨', table: mr8d0796.R8D0796, of: mr8d0796.r8d0796Of, line: mr8d0796.r8d0796Line, level: mr8d0796.r8d0796Level, is: mr8d0796.isR8D0796, ids: mr8d0796.r8d0796Ids },
  { key: 'r8d0797', cn: '恒心骨', table: mr8d0797.R8D0797, of: mr8d0797.r8d0797Of, line: mr8d0797.r8d0797Line, level: mr8d0797.r8d0797Level, is: mr8d0797.isR8D0797, ids: mr8d0797.r8d0797Ids },
  { key: 'r8d0798', cn: '毅力骨', table: mr8d0798.R8D0798, of: mr8d0798.r8d0798Of, line: mr8d0798.r8d0798Line, level: mr8d0798.r8d0798Level, is: mr8d0798.isR8D0798, ids: mr8d0798.r8d0798Ids },
  { key: 'r8d0799', cn: '机智骨', table: mr8d0799.R8D0799, of: mr8d0799.r8d0799Of, line: mr8d0799.r8d0799Line, level: mr8d0799.r8d0799Level, is: mr8d0799.isR8D0799, ids: mr8d0799.r8d0799Ids },
  { key: 'r8d0800', cn: '灵巧骨', table: mr8d0800.R8D0800, of: mr8d0800.r8d0800Of, line: mr8d0800.r8d0800Line, level: mr8d0800.r8d0800Level, is: mr8d0800.isR8D0800, ids: mr8d0800.r8d0800Ids },
  { key: 'r8d0801', cn: '聪慧胆', table: mr8d0801.R8D0801, of: mr8d0801.r8d0801Of, line: mr8d0801.r8d0801Line, level: mr8d0801.r8d0801Level, is: mr8d0801.isR8D0801, ids: mr8d0801.r8d0801Ids },
  { key: 'r8d0802', cn: '睿智胆', table: mr8d0802.R8D0802, of: mr8d0802.r8d0802Of, line: mr8d0802.r8d0802Line, level: mr8d0802.r8d0802Level, is: mr8d0802.isR8D0802, ids: mr8d0802.r8d0802Ids },
  { key: 'r8d0803', cn: '机敏胆', table: mr8d0803.R8D0803, of: mr8d0803.r8d0803Of, line: mr8d0803.r8d0803Line, level: mr8d0803.r8d0803Level, is: mr8d0803.isR8D0803, ids: mr8d0803.r8d0803Ids },
  { key: 'r8d0804', cn: '伶俐胆', table: mr8d0804.R8D0804, of: mr8d0804.r8d0804Of, line: mr8d0804.r8d0804Line, level: mr8d0804.r8d0804Level, is: mr8d0804.isR8D0804, ids: mr8d0804.r8d0804Ids },
  { key: 'r8d0805', cn: '敏锐胆', table: mr8d0805.R8D0805, of: mr8d0805.r8d0805Of, line: mr8d0805.r8d0805Line, level: mr8d0805.r8d0805Level, is: mr8d0805.isR8D0805, ids: mr8d0805.r8d0805Ids },
  { key: 'r8d0806', cn: '果敢胆', table: mr8d0806.R8D0806, of: mr8d0806.r8d0806Of, line: mr8d0806.r8d0806Line, level: mr8d0806.r8d0806Level, is: mr8d0806.isR8D0806, ids: mr8d0806.r8d0806Ids },
  { key: 'r8d0807', cn: '坚毅胆', table: mr8d0807.R8D0807, of: mr8d0807.r8d0807Of, line: mr8d0807.r8d0807Line, level: mr8d0807.r8d0807Level, is: mr8d0807.isR8D0807, ids: mr8d0807.r8d0807Ids },
  { key: 'r8d0808', cn: '沉稳胆', table: mr8d0808.R8D0808, of: mr8d0808.r8d0808Of, line: mr8d0808.r8d0808Line, level: mr8d0808.r8d0808Level, is: mr8d0808.isR8D0808, ids: mr8d0808.r8d0808Ids },
  { key: 'r8d0809', cn: '沉着胆', table: mr8d0809.R8D0809, of: mr8d0809.r8d0809Of, line: mr8d0809.r8d0809Line, level: mr8d0809.r8d0809Level, is: mr8d0809.isR8D0809, ids: mr8d0809.r8d0809Ids },
  { key: 'r8d0810', cn: '冷静胆', table: mr8d0810.R8D0810, of: mr8d0810.r8d0810Of, line: mr8d0810.r8d0810Line, level: mr8d0810.r8d0810Level, is: mr8d0810.isR8D0810, ids: mr8d0810.r8d0810Ids },
  { key: 'r8d0811', cn: '从容胆', table: mr8d0811.R8D0811, of: mr8d0811.r8d0811Of, line: mr8d0811.r8d0811Line, level: mr8d0811.r8d0811Level, is: mr8d0811.isR8D0811, ids: mr8d0811.r8d0811Ids },
  { key: 'r8d0812', cn: '镇定胆', table: mr8d0812.R8D0812, of: mr8d0812.r8d0812Of, line: mr8d0812.r8d0812Line, level: mr8d0812.r8d0812Level, is: mr8d0812.isR8D0812, ids: mr8d0812.r8d0812Ids },
  { key: 'r8d0813', cn: '果断胆', table: mr8d0813.R8D0813, of: mr8d0813.r8d0813Of, line: mr8d0813.r8d0813Line, level: mr8d0813.r8d0813Level, is: mr8d0813.isR8D0813, ids: mr8d0813.r8d0813Ids },
  { key: 'r8d0814', cn: '决绝胆', table: mr8d0814.R8D0814, of: mr8d0814.r8d0814Of, line: mr8d0814.r8d0814Line, level: mr8d0814.r8d0814Level, is: mr8d0814.isR8D0814, ids: mr8d0814.r8d0814Ids },
  { key: 'r8d0815', cn: '刚强胆', table: mr8d0815.R8D0815, of: mr8d0815.r8d0815Of, line: mr8d0815.r8d0815Line, level: mr8d0815.r8d0815Level, is: mr8d0815.isR8D0815, ids: mr8d0815.r8d0815Ids },
  { key: 'r8d0816', cn: '倔强胆', table: mr8d0816.R8D0816, of: mr8d0816.r8d0816Of, line: mr8d0816.r8d0816Line, level: mr8d0816.r8d0816Level, is: mr8d0816.isR8D0816, ids: mr8d0816.r8d0816Ids },
  { key: 'r8d0817', cn: '执着胆', table: mr8d0817.R8D0817, of: mr8d0817.r8d0817Of, line: mr8d0817.r8d0817Line, level: mr8d0817.r8d0817Level, is: mr8d0817.isR8D0817, ids: mr8d0817.r8d0817Ids },
  { key: 'r8d0818', cn: '勤勉胆', table: mr8d0818.R8D0818, of: mr8d0818.r8d0818Of, line: mr8d0818.r8d0818Line, level: mr8d0818.r8d0818Level, is: mr8d0818.isR8D0818, ids: mr8d0818.r8d0818Ids },
  { key: 'r8d0819', cn: '勤快胆', table: mr8d0819.R8D0819, of: mr8d0819.r8d0819Of, line: mr8d0819.r8d0819Line, level: mr8d0819.r8d0819Level, is: mr8d0819.isR8D0819, ids: mr8d0819.r8d0819Ids },
  { key: 'r8d0820', cn: '刻苦胆', table: mr8d0820.R8D0820, of: mr8d0820.r8d0820Of, line: mr8d0820.r8d0820Line, level: mr8d0820.r8d0820Level, is: mr8d0820.isR8D0820, ids: mr8d0820.r8d0820Ids },
  { key: 'r8d0821', cn: '认真胆', table: mr8d0821.R8D0821, of: mr8d0821.r8d0821Of, line: mr8d0821.r8d0821Line, level: mr8d0821.r8d0821Level, is: mr8d0821.isR8D0821, ids: mr8d0821.r8d0821Ids },
  { key: 'r8d0822', cn: '严谨胆', table: mr8d0822.R8D0822, of: mr8d0822.r8d0822Of, line: mr8d0822.r8d0822Line, level: mr8d0822.r8d0822Level, is: mr8d0822.isR8D0822, ids: mr8d0822.r8d0822Ids },
  { key: 'r8d0823', cn: '细致胆', table: mr8d0823.R8D0823, of: mr8d0823.r8d0823Of, line: mr8d0823.r8d0823Line, level: mr8d0823.r8d0823Level, is: mr8d0823.isR8D0823, ids: mr8d0823.r8d0823Ids },
  { key: 'r8d0824', cn: '细心胆', table: mr8d0824.R8D0824, of: mr8d0824.r8d0824Of, line: mr8d0824.r8d0824Line, level: mr8d0824.r8d0824Level, is: mr8d0824.isR8D0824, ids: mr8d0824.r8d0824Ids },
  { key: 'r8d0825', cn: '耐心胆', table: mr8d0825.R8D0825, of: mr8d0825.r8d0825Of, line: mr8d0825.r8d0825Line, level: mr8d0825.r8d0825Level, is: mr8d0825.isR8D0825, ids: mr8d0825.r8d0825Ids },
  { key: 'r8d0826', cn: '踏实胆', table: mr8d0826.R8D0826, of: mr8d0826.r8d0826Of, line: mr8d0826.r8d0826Line, level: mr8d0826.r8d0826Level, is: mr8d0826.isR8D0826, ids: mr8d0826.r8d0826Ids },
  { key: 'r8d0827', cn: '稳重胆', table: mr8d0827.R8D0827, of: mr8d0827.r8d0827Of, line: mr8d0827.r8d0827Line, level: mr8d0827.r8d0827Level, is: mr8d0827.isR8D0827, ids: mr8d0827.r8d0827Ids },
  { key: 'r8d0828', cn: '老实胆', table: mr8d0828.R8D0828, of: mr8d0828.r8d0828Of, line: mr8d0828.r8d0828Line, level: mr8d0828.r8d0828Level, is: mr8d0828.isR8D0828, ids: mr8d0828.r8d0828Ids },
  { key: 'r8d0829', cn: '忠厚胆', table: mr8d0829.R8D0829, of: mr8d0829.r8d0829Of, line: mr8d0829.r8d0829Line, level: mr8d0829.r8d0829Level, is: mr8d0829.isR8D0829, ids: mr8d0829.r8d0829Ids },
  { key: 'r8d0830', cn: '诚恳胆', table: mr8d0830.R8D0830, of: mr8d0830.r8d0830Of, line: mr8d0830.r8d0830Line, level: mr8d0830.r8d0830Level, is: mr8d0830.isR8D0830, ids: mr8d0830.r8d0830Ids },
  { key: 'r8d0831', cn: '热忱胆', table: mr8d0831.R8D0831, of: mr8d0831.r8d0831Of, line: mr8d0831.r8d0831Line, level: mr8d0831.r8d0831Level, is: mr8d0831.isR8D0831, ids: mr8d0831.r8d0831Ids },
  { key: 'r8d0832', cn: '热情胆', table: mr8d0832.R8D0832, of: mr8d0832.r8d0832Of, line: mr8d0832.r8d0832Line, level: mr8d0832.r8d0832Level, is: mr8d0832.isR8D0832, ids: mr8d0832.r8d0832Ids },
  { key: 'r8d0833', cn: '开朗胆', table: mr8d0833.R8D0833, of: mr8d0833.r8d0833Of, line: mr8d0833.r8d0833Line, level: mr8d0833.r8d0833Level, is: mr8d0833.isR8D0833, ids: mr8d0833.r8d0833Ids },
  { key: 'r8d0834', cn: '乐观胆', table: mr8d0834.R8D0834, of: mr8d0834.r8d0834Of, line: mr8d0834.r8d0834Line, level: mr8d0834.r8d0834Level, is: mr8d0834.isR8D0834, ids: mr8d0834.r8d0834Ids },
  { key: 'r8d0835', cn: '豁达胆', table: mr8d0835.R8D0835, of: mr8d0835.r8d0835Of, line: mr8d0835.r8d0835Line, level: mr8d0835.r8d0835Level, is: mr8d0835.isR8D0835, ids: mr8d0835.r8d0835Ids },
  { key: 'r8d0836', cn: '大度胆', table: mr8d0836.R8D0836, of: mr8d0836.r8d0836Of, line: mr8d0836.r8d0836Line, level: mr8d0836.r8d0836Level, is: mr8d0836.isR8D0836, ids: mr8d0836.r8d0836Ids },
  { key: 'r8d0837', cn: '宽容胆', table: mr8d0837.R8D0837, of: mr8d0837.r8d0837Of, line: mr8d0837.r8d0837Line, level: mr8d0837.r8d0837Level, is: mr8d0837.isR8D0837, ids: mr8d0837.r8d0837Ids },
  { key: 'r8d0838', cn: '和善胆', table: mr8d0838.R8D0838, of: mr8d0838.r8d0838Of, line: mr8d0838.r8d0838Line, level: mr8d0838.r8d0838Level, is: mr8d0838.isR8D0838, ids: mr8d0838.r8d0838Ids },
  { key: 'r8d0839', cn: '温和胆', table: mr8d0839.R8D0839, of: mr8d0839.r8d0839Of, line: mr8d0839.r8d0839Line, level: mr8d0839.r8d0839Level, is: mr8d0839.isR8D0839, ids: mr8d0839.r8d0839Ids },
  { key: 'r8d0840', cn: '亲切胆', table: mr8d0840.R8D0840, of: mr8d0840.r8d0840Of, line: mr8d0840.r8d0840Line, level: mr8d0840.r8d0840Level, is: mr8d0840.isR8D0840, ids: mr8d0840.r8d0840Ids },
  { key: 'r8d0841', cn: '谦逊胆', table: mr8d0841.R8D0841, of: mr8d0841.r8d0841Of, line: mr8d0841.r8d0841Line, level: mr8d0841.r8d0841Level, is: mr8d0841.isR8D0841, ids: mr8d0841.r8d0841Ids },
  { key: 'r8d0842', cn: '虚心胆', table: mr8d0842.R8D0842, of: mr8d0842.r8d0842Of, line: mr8d0842.r8d0842Line, level: mr8d0842.r8d0842Level, is: mr8d0842.isR8D0842, ids: mr8d0842.r8d0842Ids },
  { key: 'r8d0843', cn: '谨慎胆', table: mr8d0843.R8D0843, of: mr8d0843.r8d0843Of, line: mr8d0843.r8d0843Line, level: mr8d0843.r8d0843Level, is: mr8d0843.isR8D0843, ids: mr8d0843.r8d0843Ids },
  { key: 'r8d0844', cn: '小心胆', table: mr8d0844.R8D0844, of: mr8d0844.r8d0844Of, line: mr8d0844.r8d0844Line, level: mr8d0844.r8d0844Level, is: mr8d0844.isR8D0844, ids: mr8d0844.r8d0844Ids },
  { key: 'r8d0845', cn: '警觉胆', table: mr8d0845.R8D0845, of: mr8d0845.r8d0845Of, line: mr8d0845.r8d0845Line, level: mr8d0845.r8d0845Level, is: mr8d0845.isR8D0845, ids: mr8d0845.r8d0845Ids },
  { key: 'r8d0846', cn: '机警胆', table: mr8d0846.R8D0846, of: mr8d0846.r8d0846Of, line: mr8d0846.r8d0846Line, level: mr8d0846.r8d0846Level, is: mr8d0846.isR8D0846, ids: mr8d0846.r8d0846Ids },
  { key: 'r8d0847', cn: '精明胆', table: mr8d0847.R8D0847, of: mr8d0847.r8d0847Of, line: mr8d0847.r8d0847Line, level: mr8d0847.r8d0847Level, is: mr8d0847.isR8D0847, ids: mr8d0847.r8d0847Ids },
  { key: 'r8d0848', cn: '老练胆', table: mr8d0848.R8D0848, of: mr8d0848.r8d0848Of, line: mr8d0848.r8d0848Line, level: mr8d0848.r8d0848Level, is: mr8d0848.isR8D0848, ids: mr8d0848.r8d0848Ids },
  { key: 'r8d0849', cn: '圆滑胆', table: mr8d0849.R8D0849, of: mr8d0849.r8d0849Of, line: mr8d0849.r8d0849Line, level: mr8d0849.r8d0849Level, is: mr8d0849.isR8D0849, ids: mr8d0849.r8d0849Ids },
  { key: 'r8d0850', cn: '世故胆', table: mr8d0850.R8D0850, of: mr8d0850.r8d0850Of, line: mr8d0850.r8d0850Line, level: mr8d0850.r8d0850Level, is: mr8d0850.isR8D0850, ids: mr8d0850.r8d0850Ids },
  { key: 'r8d0851', cn: '正直胆', table: mr8d0851.R8D0851, of: mr8d0851.r8d0851Of, line: mr8d0851.r8d0851Line, level: mr8d0851.r8d0851Level, is: mr8d0851.isR8D0851, ids: mr8d0851.r8d0851Ids },
  { key: 'r8d0852', cn: '耿直胆', table: mr8d0852.R8D0852, of: mr8d0852.r8d0852Of, line: mr8d0852.r8d0852Line, level: mr8d0852.r8d0852Level, is: mr8d0852.isR8D0852, ids: mr8d0852.r8d0852Ids },
  { key: 'r8d0853', cn: '刚直胆', table: mr8d0853.R8D0853, of: mr8d0853.r8d0853Of, line: mr8d0853.r8d0853Line, level: mr8d0853.r8d0853Level, is: mr8d0853.isR8D0853, ids: mr8d0853.r8d0853Ids },
  { key: 'r8d0854', cn: '仗义胆', table: mr8d0854.R8D0854, of: mr8d0854.r8d0854Of, line: mr8d0854.r8d0854Line, level: mr8d0854.r8d0854Level, is: mr8d0854.isR8D0854, ids: mr8d0854.r8d0854Ids },
  { key: 'r8d0855', cn: '侠义胆', table: mr8d0855.R8D0855, of: mr8d0855.r8d0855Of, line: mr8d0855.r8d0855Line, level: mr8d0855.r8d0855Level, is: mr8d0855.isR8D0855, ids: mr8d0855.r8d0855Ids },
  { key: 'r8d0856', cn: '仁厚胆', table: mr8d0856.R8D0856, of: mr8d0856.r8d0856Of, line: mr8d0856.r8d0856Line, level: mr8d0856.r8d0856Level, is: mr8d0856.isR8D0856, ids: mr8d0856.r8d0856Ids },
  { key: 'r8d0857', cn: '慈悲胆', table: mr8d0857.R8D0857, of: mr8d0857.r8d0857Of, line: mr8d0857.r8d0857Line, level: mr8d0857.r8d0857Level, is: mr8d0857.isR8D0857, ids: mr8d0857.r8d0857Ids },
  { key: 'r8d0858', cn: '善良胆', table: mr8d0858.R8D0858, of: mr8d0858.r8d0858Of, line: mr8d0858.r8d0858Line, level: mr8d0858.r8d0858Level, is: mr8d0858.isR8D0858, ids: mr8d0858.r8d0858Ids },
  { key: 'r8d0859', cn: '纯真胆', table: mr8d0859.R8D0859, of: mr8d0859.r8d0859Of, line: mr8d0859.r8d0859Line, level: mr8d0859.r8d0859Level, is: mr8d0859.isR8D0859, ids: mr8d0859.r8d0859Ids },
  { key: 'r8d0860', cn: '朴实胆', table: mr8d0860.R8D0860, of: mr8d0860.r8d0860Of, line: mr8d0860.r8d0860Line, level: mr8d0860.r8d0860Level, is: mr8d0860.isR8D0860, ids: mr8d0860.r8d0860Ids },
  { key: 'r8d0861', cn: '幽默胆', table: mr8d0861.R8D0861, of: mr8d0861.r8d0861Of, line: mr8d0861.r8d0861Line, level: mr8d0861.r8d0861Level, is: mr8d0861.isR8D0861, ids: mr8d0861.r8d0861Ids },
  { key: 'r8d0862', cn: '诙谐胆', table: mr8d0862.R8D0862, of: mr8d0862.r8d0862Of, line: mr8d0862.r8d0862Line, level: mr8d0862.r8d0862Level, is: mr8d0862.isR8D0862, ids: mr8d0862.r8d0862Ids },
  { key: 'r8d0863', cn: '风趣胆', table: mr8d0863.R8D0863, of: mr8d0863.r8d0863Of, line: mr8d0863.r8d0863Line, level: mr8d0863.r8d0863Level, is: mr8d0863.isR8D0863, ids: mr8d0863.r8d0863Ids },
  { key: 'r8d0864', cn: '滑稽胆', table: mr8d0864.R8D0864, of: mr8d0864.r8d0864Of, line: mr8d0864.r8d0864Line, level: mr8d0864.r8d0864Level, is: mr8d0864.isR8D0864, ids: mr8d0864.r8d0864Ids },
  { key: 'r8d0865', cn: '自信胆', table: mr8d0865.R8D0865, of: mr8d0865.r8d0865Of, line: mr8d0865.r8d0865Line, level: mr8d0865.r8d0865Level, is: mr8d0865.isR8D0865, ids: mr8d0865.r8d0865Ids },
  { key: 'r8d0866', cn: '自强胆', table: mr8d0866.R8D0866, of: mr8d0866.r8d0866Of, line: mr8d0866.r8d0866Line, level: mr8d0866.r8d0866Level, is: mr8d0866.isR8D0866, ids: mr8d0866.r8d0866Ids },
  { key: 'r8d0867', cn: '自立胆', table: mr8d0867.R8D0867, of: mr8d0867.r8d0867Of, line: mr8d0867.r8d0867Line, level: mr8d0867.r8d0867Level, is: mr8d0867.isR8D0867, ids: mr8d0867.r8d0867Ids },
  { key: 'r8d0868', cn: '勇猛胆', table: mr8d0868.R8D0868, of: mr8d0868.r8d0868Of, line: mr8d0868.r8d0868Line, level: mr8d0868.r8d0868Level, is: mr8d0868.isR8D0868, ids: mr8d0868.r8d0868Ids },
  { key: 'r8d0869', cn: '英勇胆', table: mr8d0869.R8D0869, of: mr8d0869.r8d0869Of, line: mr8d0869.r8d0869Line, level: mr8d0869.r8d0869Level, is: mr8d0869.isR8D0869, ids: mr8d0869.r8d0869Ids },
  { key: 'r8d0870', cn: '无畏胆', table: mr8d0870.R8D0870, of: mr8d0870.r8d0870Of, line: mr8d0870.r8d0870Line, level: mr8d0870.r8d0870Level, is: mr8d0870.isR8D0870, ids: mr8d0870.r8d0870Ids },
  { key: 'r8d0871', cn: '大胆胆', table: mr8d0871.R8D0871, of: mr8d0871.r8d0871Of, line: mr8d0871.r8d0871Line, level: mr8d0871.r8d0871Level, is: mr8d0871.isR8D0871, ids: mr8d0871.r8d0871Ids },
  { key: 'r8d0872', cn: '豪爽胆', table: mr8d0872.R8D0872, of: mr8d0872.r8d0872Of, line: mr8d0872.r8d0872Line, level: mr8d0872.r8d0872Level, is: mr8d0872.isR8D0872, ids: mr8d0872.r8d0872Ids },
  { key: 'r8d0873', cn: '豪迈胆', table: mr8d0873.R8D0873, of: mr8d0873.r8d0873Of, line: mr8d0873.r8d0873Line, level: mr8d0873.r8d0873Level, is: mr8d0873.isR8D0873, ids: mr8d0873.r8d0873Ids },
  { key: 'r8d0874', cn: '粗犷胆', table: mr8d0874.R8D0874, of: mr8d0874.r8d0874Of, line: mr8d0874.r8d0874Line, level: mr8d0874.r8d0874Level, is: mr8d0874.isR8D0874, ids: mr8d0874.r8d0874Ids },
  { key: 'r8d0875', cn: '豪放胆', table: mr8d0875.R8D0875, of: mr8d0875.r8d0875Of, line: mr8d0875.r8d0875Line, level: mr8d0875.r8d0875Level, is: mr8d0875.isR8D0875, ids: mr8d0875.r8d0875Ids },
  { key: 'r8d0876', cn: '直率胆', table: mr8d0876.R8D0876, of: mr8d0876.r8d0876Of, line: mr8d0876.r8d0876Line, level: mr8d0876.r8d0876Level, is: mr8d0876.isR8D0876, ids: mr8d0876.r8d0876Ids },
  { key: 'r8d0877', cn: '坦率胆', table: mr8d0877.R8D0877, of: mr8d0877.r8d0877Of, line: mr8d0877.r8d0877Line, level: mr8d0877.r8d0877Level, is: mr8d0877.isR8D0877, ids: mr8d0877.r8d0877Ids },
  { key: 'r8d0878', cn: '真诚胆', table: mr8d0878.R8D0878, of: mr8d0878.r8d0878Of, line: mr8d0878.r8d0878Line, level: mr8d0878.r8d0878Level, is: mr8d0878.isR8D0878, ids: mr8d0878.r8d0878Ids },
  { key: 'r8d0879', cn: '细腻胆', table: mr8d0879.R8D0879, of: mr8d0879.r8d0879Of, line: mr8d0879.r8d0879Line, level: mr8d0879.r8d0879Level, is: mr8d0879.isR8D0879, ids: mr8d0879.r8d0879Ids },
  { key: 'r8d0880', cn: '温柔胆', table: mr8d0880.R8D0880, of: mr8d0880.r8d0880Of, line: mr8d0880.r8d0880Line, level: mr8d0880.r8d0880Level, is: mr8d0880.isR8D0880, ids: mr8d0880.r8d0880Ids },
  { key: 'r8d0881', cn: '体贴胆', table: mr8d0881.R8D0881, of: mr8d0881.r8d0881Of, line: mr8d0881.r8d0881Line, level: mr8d0881.r8d0881Level, is: mr8d0881.isR8D0881, ids: mr8d0881.r8d0881Ids },
  { key: 'r8d0882', cn: '周到胆', table: mr8d0882.R8D0882, of: mr8d0882.r8d0882Of, line: mr8d0882.r8d0882Line, level: mr8d0882.r8d0882Level, is: mr8d0882.isR8D0882, ids: mr8d0882.r8d0882Ids },
  { key: 'r8d0883', cn: '勤俭胆', table: mr8d0883.R8D0883, of: mr8d0883.r8d0883Of, line: mr8d0883.r8d0883Line, level: mr8d0883.r8d0883Level, is: mr8d0883.isR8D0883, ids: mr8d0883.r8d0883Ids },
  { key: 'r8d0884', cn: '朴素胆', table: mr8d0884.R8D0884, of: mr8d0884.r8d0884Of, line: mr8d0884.r8d0884Line, level: mr8d0884.r8d0884Level, is: mr8d0884.isR8D0884, ids: mr8d0884.r8d0884Ids },
  { key: 'r8d0885', cn: '节俭胆', table: mr8d0885.R8D0885, of: mr8d0885.r8d0885Of, line: mr8d0885.r8d0885Line, level: mr8d0885.r8d0885Level, is: mr8d0885.isR8D0885, ids: mr8d0885.r8d0885Ids },
  { key: 'r8d0886', cn: '节约胆', table: mr8d0886.R8D0886, of: mr8d0886.r8d0886Of, line: mr8d0886.r8d0886Line, level: mr8d0886.r8d0886Level, is: mr8d0886.isR8D0886, ids: mr8d0886.r8d0886Ids },
  { key: 'r8d0887', cn: '廉洁胆', table: mr8d0887.R8D0887, of: mr8d0887.r8d0887Of, line: mr8d0887.r8d0887Line, level: mr8d0887.r8d0887Level, is: mr8d0887.isR8D0887, ids: mr8d0887.r8d0887Ids },
  { key: 'r8d0888', cn: '清白胆', table: mr8d0888.R8D0888, of: mr8d0888.r8d0888Of, line: mr8d0888.r8d0888Line, level: mr8d0888.r8d0888Level, is: mr8d0888.isR8D0888, ids: mr8d0888.r8d0888Ids },
  { key: 'r8d0889', cn: '守信胆', table: mr8d0889.R8D0889, of: mr8d0889.r8d0889Of, line: mr8d0889.r8d0889Line, level: mr8d0889.r8d0889Level, is: mr8d0889.isR8D0889, ids: mr8d0889.r8d0889Ids },
  { key: 'r8d0890', cn: '守时胆', table: mr8d0890.R8D0890, of: mr8d0890.r8d0890Of, line: mr8d0890.r8d0890Line, level: mr8d0890.r8d0890Level, is: mr8d0890.isR8D0890, ids: mr8d0890.r8d0890Ids },
  { key: 'r8d0891', cn: '负责胆', table: mr8d0891.R8D0891, of: mr8d0891.r8d0891Of, line: mr8d0891.r8d0891Line, level: mr8d0891.r8d0891Level, is: mr8d0891.isR8D0891, ids: mr8d0891.r8d0891Ids },
  { key: 'r8d0892', cn: '担当胆', table: mr8d0892.R8D0892, of: mr8d0892.r8d0892Of, line: mr8d0892.r8d0892Line, level: mr8d0892.r8d0892Level, is: mr8d0892.isR8D0892, ids: mr8d0892.r8d0892Ids },
  { key: 'r8d0893', cn: '无私胆', table: mr8d0893.R8D0893, of: mr8d0893.r8d0893Of, line: mr8d0893.r8d0893Line, level: mr8d0893.r8d0893Level, is: mr8d0893.isR8D0893, ids: mr8d0893.r8d0893Ids },
  { key: 'r8d0894', cn: '慷慨胆', table: mr8d0894.R8D0894, of: mr8d0894.r8d0894Of, line: mr8d0894.r8d0894Line, level: mr8d0894.r8d0894Level, is: mr8d0894.isR8D0894, ids: mr8d0894.r8d0894Ids },
  { key: 'r8d0895', cn: '大方胆', table: mr8d0895.R8D0895, of: mr8d0895.r8d0895Of, line: mr8d0895.r8d0895Line, level: mr8d0895.r8d0895Level, is: mr8d0895.isR8D0895, ids: mr8d0895.r8d0895Ids },
  { key: 'r8d0896', cn: '专心胆', table: mr8d0896.R8D0896, of: mr8d0896.r8d0896Of, line: mr8d0896.r8d0896Line, level: mr8d0896.r8d0896Level, is: mr8d0896.isR8D0896, ids: mr8d0896.r8d0896Ids },
  { key: 'r8d0897', cn: '恒心胆', table: mr8d0897.R8D0897, of: mr8d0897.r8d0897Of, line: mr8d0897.r8d0897Line, level: mr8d0897.r8d0897Level, is: mr8d0897.isR8D0897, ids: mr8d0897.r8d0897Ids },
  { key: 'r8d0898', cn: '毅力胆', table: mr8d0898.R8D0898, of: mr8d0898.r8d0898Of, line: mr8d0898.r8d0898Line, level: mr8d0898.r8d0898Level, is: mr8d0898.isR8D0898, ids: mr8d0898.r8d0898Ids },
  { key: 'r8d0899', cn: '机智胆', table: mr8d0899.R8D0899, of: mr8d0899.r8d0899Of, line: mr8d0899.r8d0899Line, level: mr8d0899.r8d0899Level, is: mr8d0899.isR8D0899, ids: mr8d0899.r8d0899Ids },
  { key: 'r8d0900', cn: '灵巧胆', table: mr8d0900.R8D0900, of: mr8d0900.r8d0900Of, line: mr8d0900.r8d0900Line, level: mr8d0900.r8d0900Level, is: mr8d0900.isR8D0900, ids: mr8d0900.r8d0900Ids },
  { key: 'r8d0901', cn: '聪慧锋', table: mr8d0901.R8D0901, of: mr8d0901.r8d0901Of, line: mr8d0901.r8d0901Line, level: mr8d0901.r8d0901Level, is: mr8d0901.isR8D0901, ids: mr8d0901.r8d0901Ids },
  { key: 'r8d0902', cn: '睿智锋', table: mr8d0902.R8D0902, of: mr8d0902.r8d0902Of, line: mr8d0902.r8d0902Line, level: mr8d0902.r8d0902Level, is: mr8d0902.isR8D0902, ids: mr8d0902.r8d0902Ids },
  { key: 'r8d0903', cn: '机敏锋', table: mr8d0903.R8D0903, of: mr8d0903.r8d0903Of, line: mr8d0903.r8d0903Line, level: mr8d0903.r8d0903Level, is: mr8d0903.isR8D0903, ids: mr8d0903.r8d0903Ids },
  { key: 'r8d0904', cn: '伶俐锋', table: mr8d0904.R8D0904, of: mr8d0904.r8d0904Of, line: mr8d0904.r8d0904Line, level: mr8d0904.r8d0904Level, is: mr8d0904.isR8D0904, ids: mr8d0904.r8d0904Ids },
  { key: 'r8d0905', cn: '敏锐锋', table: mr8d0905.R8D0905, of: mr8d0905.r8d0905Of, line: mr8d0905.r8d0905Line, level: mr8d0905.r8d0905Level, is: mr8d0905.isR8D0905, ids: mr8d0905.r8d0905Ids },
  { key: 'r8d0906', cn: '果敢锋', table: mr8d0906.R8D0906, of: mr8d0906.r8d0906Of, line: mr8d0906.r8d0906Line, level: mr8d0906.r8d0906Level, is: mr8d0906.isR8D0906, ids: mr8d0906.r8d0906Ids },
  { key: 'r8d0907', cn: '坚毅锋', table: mr8d0907.R8D0907, of: mr8d0907.r8d0907Of, line: mr8d0907.r8d0907Line, level: mr8d0907.r8d0907Level, is: mr8d0907.isR8D0907, ids: mr8d0907.r8d0907Ids },
  { key: 'r8d0908', cn: '沉稳锋', table: mr8d0908.R8D0908, of: mr8d0908.r8d0908Of, line: mr8d0908.r8d0908Line, level: mr8d0908.r8d0908Level, is: mr8d0908.isR8D0908, ids: mr8d0908.r8d0908Ids },
  { key: 'r8d0909', cn: '沉着锋', table: mr8d0909.R8D0909, of: mr8d0909.r8d0909Of, line: mr8d0909.r8d0909Line, level: mr8d0909.r8d0909Level, is: mr8d0909.isR8D0909, ids: mr8d0909.r8d0909Ids },
  { key: 'r8d0910', cn: '冷静锋', table: mr8d0910.R8D0910, of: mr8d0910.r8d0910Of, line: mr8d0910.r8d0910Line, level: mr8d0910.r8d0910Level, is: mr8d0910.isR8D0910, ids: mr8d0910.r8d0910Ids },
  { key: 'r8d0911', cn: '从容锋', table: mr8d0911.R8D0911, of: mr8d0911.r8d0911Of, line: mr8d0911.r8d0911Line, level: mr8d0911.r8d0911Level, is: mr8d0911.isR8D0911, ids: mr8d0911.r8d0911Ids },
  { key: 'r8d0912', cn: '镇定锋', table: mr8d0912.R8D0912, of: mr8d0912.r8d0912Of, line: mr8d0912.r8d0912Line, level: mr8d0912.r8d0912Level, is: mr8d0912.isR8D0912, ids: mr8d0912.r8d0912Ids },
  { key: 'r8d0913', cn: '果断锋', table: mr8d0913.R8D0913, of: mr8d0913.r8d0913Of, line: mr8d0913.r8d0913Line, level: mr8d0913.r8d0913Level, is: mr8d0913.isR8D0913, ids: mr8d0913.r8d0913Ids },
  { key: 'r8d0914', cn: '决绝锋', table: mr8d0914.R8D0914, of: mr8d0914.r8d0914Of, line: mr8d0914.r8d0914Line, level: mr8d0914.r8d0914Level, is: mr8d0914.isR8D0914, ids: mr8d0914.r8d0914Ids },
  { key: 'r8d0915', cn: '刚强锋', table: mr8d0915.R8D0915, of: mr8d0915.r8d0915Of, line: mr8d0915.r8d0915Line, level: mr8d0915.r8d0915Level, is: mr8d0915.isR8D0915, ids: mr8d0915.r8d0915Ids },
  { key: 'r8d0916', cn: '倔强锋', table: mr8d0916.R8D0916, of: mr8d0916.r8d0916Of, line: mr8d0916.r8d0916Line, level: mr8d0916.r8d0916Level, is: mr8d0916.isR8D0916, ids: mr8d0916.r8d0916Ids },
  { key: 'r8d0917', cn: '执着锋', table: mr8d0917.R8D0917, of: mr8d0917.r8d0917Of, line: mr8d0917.r8d0917Line, level: mr8d0917.r8d0917Level, is: mr8d0917.isR8D0917, ids: mr8d0917.r8d0917Ids },
  { key: 'r8d0918', cn: '勤勉锋', table: mr8d0918.R8D0918, of: mr8d0918.r8d0918Of, line: mr8d0918.r8d0918Line, level: mr8d0918.r8d0918Level, is: mr8d0918.isR8D0918, ids: mr8d0918.r8d0918Ids },
  { key: 'r8d0919', cn: '勤快锋', table: mr8d0919.R8D0919, of: mr8d0919.r8d0919Of, line: mr8d0919.r8d0919Line, level: mr8d0919.r8d0919Level, is: mr8d0919.isR8D0919, ids: mr8d0919.r8d0919Ids },
  { key: 'r8d0920', cn: '刻苦锋', table: mr8d0920.R8D0920, of: mr8d0920.r8d0920Of, line: mr8d0920.r8d0920Line, level: mr8d0920.r8d0920Level, is: mr8d0920.isR8D0920, ids: mr8d0920.r8d0920Ids },
  { key: 'r8d0921', cn: '认真锋', table: mr8d0921.R8D0921, of: mr8d0921.r8d0921Of, line: mr8d0921.r8d0921Line, level: mr8d0921.r8d0921Level, is: mr8d0921.isR8D0921, ids: mr8d0921.r8d0921Ids },
  { key: 'r8d0922', cn: '严谨锋', table: mr8d0922.R8D0922, of: mr8d0922.r8d0922Of, line: mr8d0922.r8d0922Line, level: mr8d0922.r8d0922Level, is: mr8d0922.isR8D0922, ids: mr8d0922.r8d0922Ids },
  { key: 'r8d0923', cn: '细致锋', table: mr8d0923.R8D0923, of: mr8d0923.r8d0923Of, line: mr8d0923.r8d0923Line, level: mr8d0923.r8d0923Level, is: mr8d0923.isR8D0923, ids: mr8d0923.r8d0923Ids },
  { key: 'r8d0924', cn: '细心锋', table: mr8d0924.R8D0924, of: mr8d0924.r8d0924Of, line: mr8d0924.r8d0924Line, level: mr8d0924.r8d0924Level, is: mr8d0924.isR8D0924, ids: mr8d0924.r8d0924Ids },
  { key: 'r8d0925', cn: '耐心锋', table: mr8d0925.R8D0925, of: mr8d0925.r8d0925Of, line: mr8d0925.r8d0925Line, level: mr8d0925.r8d0925Level, is: mr8d0925.isR8D0925, ids: mr8d0925.r8d0925Ids },
  { key: 'r8d0926', cn: '踏实锋', table: mr8d0926.R8D0926, of: mr8d0926.r8d0926Of, line: mr8d0926.r8d0926Line, level: mr8d0926.r8d0926Level, is: mr8d0926.isR8D0926, ids: mr8d0926.r8d0926Ids },
  { key: 'r8d0927', cn: '稳重锋', table: mr8d0927.R8D0927, of: mr8d0927.r8d0927Of, line: mr8d0927.r8d0927Line, level: mr8d0927.r8d0927Level, is: mr8d0927.isR8D0927, ids: mr8d0927.r8d0927Ids },
  { key: 'r8d0928', cn: '老实锋', table: mr8d0928.R8D0928, of: mr8d0928.r8d0928Of, line: mr8d0928.r8d0928Line, level: mr8d0928.r8d0928Level, is: mr8d0928.isR8D0928, ids: mr8d0928.r8d0928Ids },
  { key: 'r8d0929', cn: '忠厚锋', table: mr8d0929.R8D0929, of: mr8d0929.r8d0929Of, line: mr8d0929.r8d0929Line, level: mr8d0929.r8d0929Level, is: mr8d0929.isR8D0929, ids: mr8d0929.r8d0929Ids },
  { key: 'r8d0930', cn: '诚恳锋', table: mr8d0930.R8D0930, of: mr8d0930.r8d0930Of, line: mr8d0930.r8d0930Line, level: mr8d0930.r8d0930Level, is: mr8d0930.isR8D0930, ids: mr8d0930.r8d0930Ids },
  { key: 'r8d0931', cn: '热忱锋', table: mr8d0931.R8D0931, of: mr8d0931.r8d0931Of, line: mr8d0931.r8d0931Line, level: mr8d0931.r8d0931Level, is: mr8d0931.isR8D0931, ids: mr8d0931.r8d0931Ids },
  { key: 'r8d0932', cn: '热情锋', table: mr8d0932.R8D0932, of: mr8d0932.r8d0932Of, line: mr8d0932.r8d0932Line, level: mr8d0932.r8d0932Level, is: mr8d0932.isR8D0932, ids: mr8d0932.r8d0932Ids },
  { key: 'r8d0933', cn: '开朗锋', table: mr8d0933.R8D0933, of: mr8d0933.r8d0933Of, line: mr8d0933.r8d0933Line, level: mr8d0933.r8d0933Level, is: mr8d0933.isR8D0933, ids: mr8d0933.r8d0933Ids },
  { key: 'r8d0934', cn: '乐观锋', table: mr8d0934.R8D0934, of: mr8d0934.r8d0934Of, line: mr8d0934.r8d0934Line, level: mr8d0934.r8d0934Level, is: mr8d0934.isR8D0934, ids: mr8d0934.r8d0934Ids },
  { key: 'r8d0935', cn: '豁达锋', table: mr8d0935.R8D0935, of: mr8d0935.r8d0935Of, line: mr8d0935.r8d0935Line, level: mr8d0935.r8d0935Level, is: mr8d0935.isR8D0935, ids: mr8d0935.r8d0935Ids },
  { key: 'r8d0936', cn: '大度锋', table: mr8d0936.R8D0936, of: mr8d0936.r8d0936Of, line: mr8d0936.r8d0936Line, level: mr8d0936.r8d0936Level, is: mr8d0936.isR8D0936, ids: mr8d0936.r8d0936Ids },
  { key: 'r8d0937', cn: '宽容锋', table: mr8d0937.R8D0937, of: mr8d0937.r8d0937Of, line: mr8d0937.r8d0937Line, level: mr8d0937.r8d0937Level, is: mr8d0937.isR8D0937, ids: mr8d0937.r8d0937Ids },
  { key: 'r8d0938', cn: '和善锋', table: mr8d0938.R8D0938, of: mr8d0938.r8d0938Of, line: mr8d0938.r8d0938Line, level: mr8d0938.r8d0938Level, is: mr8d0938.isR8D0938, ids: mr8d0938.r8d0938Ids },
  { key: 'r8d0939', cn: '温和锋', table: mr8d0939.R8D0939, of: mr8d0939.r8d0939Of, line: mr8d0939.r8d0939Line, level: mr8d0939.r8d0939Level, is: mr8d0939.isR8D0939, ids: mr8d0939.r8d0939Ids },
  { key: 'r8d0940', cn: '亲切锋', table: mr8d0940.R8D0940, of: mr8d0940.r8d0940Of, line: mr8d0940.r8d0940Line, level: mr8d0940.r8d0940Level, is: mr8d0940.isR8D0940, ids: mr8d0940.r8d0940Ids },
  { key: 'r8d0941', cn: '谦逊锋', table: mr8d0941.R8D0941, of: mr8d0941.r8d0941Of, line: mr8d0941.r8d0941Line, level: mr8d0941.r8d0941Level, is: mr8d0941.isR8D0941, ids: mr8d0941.r8d0941Ids },
  { key: 'r8d0942', cn: '虚心锋', table: mr8d0942.R8D0942, of: mr8d0942.r8d0942Of, line: mr8d0942.r8d0942Line, level: mr8d0942.r8d0942Level, is: mr8d0942.isR8D0942, ids: mr8d0942.r8d0942Ids },
  { key: 'r8d0943', cn: '谨慎锋', table: mr8d0943.R8D0943, of: mr8d0943.r8d0943Of, line: mr8d0943.r8d0943Line, level: mr8d0943.r8d0943Level, is: mr8d0943.isR8D0943, ids: mr8d0943.r8d0943Ids },
  { key: 'r8d0944', cn: '小心锋', table: mr8d0944.R8D0944, of: mr8d0944.r8d0944Of, line: mr8d0944.r8d0944Line, level: mr8d0944.r8d0944Level, is: mr8d0944.isR8D0944, ids: mr8d0944.r8d0944Ids },
  { key: 'r8d0945', cn: '警觉锋', table: mr8d0945.R8D0945, of: mr8d0945.r8d0945Of, line: mr8d0945.r8d0945Line, level: mr8d0945.r8d0945Level, is: mr8d0945.isR8D0945, ids: mr8d0945.r8d0945Ids },
  { key: 'r8d0946', cn: '机警锋', table: mr8d0946.R8D0946, of: mr8d0946.r8d0946Of, line: mr8d0946.r8d0946Line, level: mr8d0946.r8d0946Level, is: mr8d0946.isR8D0946, ids: mr8d0946.r8d0946Ids },
  { key: 'r8d0947', cn: '精明锋', table: mr8d0947.R8D0947, of: mr8d0947.r8d0947Of, line: mr8d0947.r8d0947Line, level: mr8d0947.r8d0947Level, is: mr8d0947.isR8D0947, ids: mr8d0947.r8d0947Ids },
  { key: 'r8d0948', cn: '老练锋', table: mr8d0948.R8D0948, of: mr8d0948.r8d0948Of, line: mr8d0948.r8d0948Line, level: mr8d0948.r8d0948Level, is: mr8d0948.isR8D0948, ids: mr8d0948.r8d0948Ids },
  { key: 'r8d0949', cn: '圆滑锋', table: mr8d0949.R8D0949, of: mr8d0949.r8d0949Of, line: mr8d0949.r8d0949Line, level: mr8d0949.r8d0949Level, is: mr8d0949.isR8D0949, ids: mr8d0949.r8d0949Ids },
  { key: 'r8d0950', cn: '世故锋', table: mr8d0950.R8D0950, of: mr8d0950.r8d0950Of, line: mr8d0950.r8d0950Line, level: mr8d0950.r8d0950Level, is: mr8d0950.isR8D0950, ids: mr8d0950.r8d0950Ids },
  { key: 'r8d0951', cn: '正直锋', table: mr8d0951.R8D0951, of: mr8d0951.r8d0951Of, line: mr8d0951.r8d0951Line, level: mr8d0951.r8d0951Level, is: mr8d0951.isR8D0951, ids: mr8d0951.r8d0951Ids },
  { key: 'r8d0952', cn: '耿直锋', table: mr8d0952.R8D0952, of: mr8d0952.r8d0952Of, line: mr8d0952.r8d0952Line, level: mr8d0952.r8d0952Level, is: mr8d0952.isR8D0952, ids: mr8d0952.r8d0952Ids },
  { key: 'r8d0953', cn: '刚直锋', table: mr8d0953.R8D0953, of: mr8d0953.r8d0953Of, line: mr8d0953.r8d0953Line, level: mr8d0953.r8d0953Level, is: mr8d0953.isR8D0953, ids: mr8d0953.r8d0953Ids },
  { key: 'r8d0954', cn: '仗义锋', table: mr8d0954.R8D0954, of: mr8d0954.r8d0954Of, line: mr8d0954.r8d0954Line, level: mr8d0954.r8d0954Level, is: mr8d0954.isR8D0954, ids: mr8d0954.r8d0954Ids },
  { key: 'r8d0955', cn: '侠义锋', table: mr8d0955.R8D0955, of: mr8d0955.r8d0955Of, line: mr8d0955.r8d0955Line, level: mr8d0955.r8d0955Level, is: mr8d0955.isR8D0955, ids: mr8d0955.r8d0955Ids },
  { key: 'r8d0956', cn: '仁厚锋', table: mr8d0956.R8D0956, of: mr8d0956.r8d0956Of, line: mr8d0956.r8d0956Line, level: mr8d0956.r8d0956Level, is: mr8d0956.isR8D0956, ids: mr8d0956.r8d0956Ids },
  { key: 'r8d0957', cn: '慈悲锋', table: mr8d0957.R8D0957, of: mr8d0957.r8d0957Of, line: mr8d0957.r8d0957Line, level: mr8d0957.r8d0957Level, is: mr8d0957.isR8D0957, ids: mr8d0957.r8d0957Ids },
  { key: 'r8d0958', cn: '善良锋', table: mr8d0958.R8D0958, of: mr8d0958.r8d0958Of, line: mr8d0958.r8d0958Line, level: mr8d0958.r8d0958Level, is: mr8d0958.isR8D0958, ids: mr8d0958.r8d0958Ids },
  { key: 'r8d0959', cn: '纯真锋', table: mr8d0959.R8D0959, of: mr8d0959.r8d0959Of, line: mr8d0959.r8d0959Line, level: mr8d0959.r8d0959Level, is: mr8d0959.isR8D0959, ids: mr8d0959.r8d0959Ids },
  { key: 'r8d0960', cn: '朴实锋', table: mr8d0960.R8D0960, of: mr8d0960.r8d0960Of, line: mr8d0960.r8d0960Line, level: mr8d0960.r8d0960Level, is: mr8d0960.isR8D0960, ids: mr8d0960.r8d0960Ids },
  { key: 'r8d0961', cn: '幽默锋', table: mr8d0961.R8D0961, of: mr8d0961.r8d0961Of, line: mr8d0961.r8d0961Line, level: mr8d0961.r8d0961Level, is: mr8d0961.isR8D0961, ids: mr8d0961.r8d0961Ids },
  { key: 'r8d0962', cn: '诙谐锋', table: mr8d0962.R8D0962, of: mr8d0962.r8d0962Of, line: mr8d0962.r8d0962Line, level: mr8d0962.r8d0962Level, is: mr8d0962.isR8D0962, ids: mr8d0962.r8d0962Ids },
  { key: 'r8d0963', cn: '风趣锋', table: mr8d0963.R8D0963, of: mr8d0963.r8d0963Of, line: mr8d0963.r8d0963Line, level: mr8d0963.r8d0963Level, is: mr8d0963.isR8D0963, ids: mr8d0963.r8d0963Ids },
  { key: 'r8d0964', cn: '滑稽锋', table: mr8d0964.R8D0964, of: mr8d0964.r8d0964Of, line: mr8d0964.r8d0964Line, level: mr8d0964.r8d0964Level, is: mr8d0964.isR8D0964, ids: mr8d0964.r8d0964Ids },
  { key: 'r8d0965', cn: '自信锋', table: mr8d0965.R8D0965, of: mr8d0965.r8d0965Of, line: mr8d0965.r8d0965Line, level: mr8d0965.r8d0965Level, is: mr8d0965.isR8D0965, ids: mr8d0965.r8d0965Ids },
  { key: 'r8d0966', cn: '自强锋', table: mr8d0966.R8D0966, of: mr8d0966.r8d0966Of, line: mr8d0966.r8d0966Line, level: mr8d0966.r8d0966Level, is: mr8d0966.isR8D0966, ids: mr8d0966.r8d0966Ids },
  { key: 'r8d0967', cn: '自立锋', table: mr8d0967.R8D0967, of: mr8d0967.r8d0967Of, line: mr8d0967.r8d0967Line, level: mr8d0967.r8d0967Level, is: mr8d0967.isR8D0967, ids: mr8d0967.r8d0967Ids },
  { key: 'r8d0968', cn: '勇猛锋', table: mr8d0968.R8D0968, of: mr8d0968.r8d0968Of, line: mr8d0968.r8d0968Line, level: mr8d0968.r8d0968Level, is: mr8d0968.isR8D0968, ids: mr8d0968.r8d0968Ids },
  { key: 'r8d0969', cn: '英勇锋', table: mr8d0969.R8D0969, of: mr8d0969.r8d0969Of, line: mr8d0969.r8d0969Line, level: mr8d0969.r8d0969Level, is: mr8d0969.isR8D0969, ids: mr8d0969.r8d0969Ids },
  { key: 'r8d0970', cn: '无畏锋', table: mr8d0970.R8D0970, of: mr8d0970.r8d0970Of, line: mr8d0970.r8d0970Line, level: mr8d0970.r8d0970Level, is: mr8d0970.isR8D0970, ids: mr8d0970.r8d0970Ids },
  { key: 'r8d0971', cn: '大胆锋', table: mr8d0971.R8D0971, of: mr8d0971.r8d0971Of, line: mr8d0971.r8d0971Line, level: mr8d0971.r8d0971Level, is: mr8d0971.isR8D0971, ids: mr8d0971.r8d0971Ids },
  { key: 'r8d0972', cn: '豪爽锋', table: mr8d0972.R8D0972, of: mr8d0972.r8d0972Of, line: mr8d0972.r8d0972Line, level: mr8d0972.r8d0972Level, is: mr8d0972.isR8D0972, ids: mr8d0972.r8d0972Ids },
  { key: 'r8d0973', cn: '豪迈锋', table: mr8d0973.R8D0973, of: mr8d0973.r8d0973Of, line: mr8d0973.r8d0973Line, level: mr8d0973.r8d0973Level, is: mr8d0973.isR8D0973, ids: mr8d0973.r8d0973Ids },
  { key: 'r8d0974', cn: '粗犷锋', table: mr8d0974.R8D0974, of: mr8d0974.r8d0974Of, line: mr8d0974.r8d0974Line, level: mr8d0974.r8d0974Level, is: mr8d0974.isR8D0974, ids: mr8d0974.r8d0974Ids },
  { key: 'r8d0975', cn: '豪放锋', table: mr8d0975.R8D0975, of: mr8d0975.r8d0975Of, line: mr8d0975.r8d0975Line, level: mr8d0975.r8d0975Level, is: mr8d0975.isR8D0975, ids: mr8d0975.r8d0975Ids },
  { key: 'r8d0976', cn: '直率锋', table: mr8d0976.R8D0976, of: mr8d0976.r8d0976Of, line: mr8d0976.r8d0976Line, level: mr8d0976.r8d0976Level, is: mr8d0976.isR8D0976, ids: mr8d0976.r8d0976Ids },
  { key: 'r8d0977', cn: '坦率锋', table: mr8d0977.R8D0977, of: mr8d0977.r8d0977Of, line: mr8d0977.r8d0977Line, level: mr8d0977.r8d0977Level, is: mr8d0977.isR8D0977, ids: mr8d0977.r8d0977Ids },
  { key: 'r8d0978', cn: '真诚锋', table: mr8d0978.R8D0978, of: mr8d0978.r8d0978Of, line: mr8d0978.r8d0978Line, level: mr8d0978.r8d0978Level, is: mr8d0978.isR8D0978, ids: mr8d0978.r8d0978Ids },
  { key: 'r8d0979', cn: '细腻锋', table: mr8d0979.R8D0979, of: mr8d0979.r8d0979Of, line: mr8d0979.r8d0979Line, level: mr8d0979.r8d0979Level, is: mr8d0979.isR8D0979, ids: mr8d0979.r8d0979Ids },
  { key: 'r8d0980', cn: '温柔锋', table: mr8d0980.R8D0980, of: mr8d0980.r8d0980Of, line: mr8d0980.r8d0980Line, level: mr8d0980.r8d0980Level, is: mr8d0980.isR8D0980, ids: mr8d0980.r8d0980Ids },
  { key: 'r8d0981', cn: '体贴锋', table: mr8d0981.R8D0981, of: mr8d0981.r8d0981Of, line: mr8d0981.r8d0981Line, level: mr8d0981.r8d0981Level, is: mr8d0981.isR8D0981, ids: mr8d0981.r8d0981Ids },
  { key: 'r8d0982', cn: '周到锋', table: mr8d0982.R8D0982, of: mr8d0982.r8d0982Of, line: mr8d0982.r8d0982Line, level: mr8d0982.r8d0982Level, is: mr8d0982.isR8D0982, ids: mr8d0982.r8d0982Ids },
  { key: 'r8d0983', cn: '勤俭锋', table: mr8d0983.R8D0983, of: mr8d0983.r8d0983Of, line: mr8d0983.r8d0983Line, level: mr8d0983.r8d0983Level, is: mr8d0983.isR8D0983, ids: mr8d0983.r8d0983Ids },
  { key: 'r8d0984', cn: '朴素锋', table: mr8d0984.R8D0984, of: mr8d0984.r8d0984Of, line: mr8d0984.r8d0984Line, level: mr8d0984.r8d0984Level, is: mr8d0984.isR8D0984, ids: mr8d0984.r8d0984Ids },
  { key: 'r8d0985', cn: '节俭锋', table: mr8d0985.R8D0985, of: mr8d0985.r8d0985Of, line: mr8d0985.r8d0985Line, level: mr8d0985.r8d0985Level, is: mr8d0985.isR8D0985, ids: mr8d0985.r8d0985Ids },
  { key: 'r8d0986', cn: '节约锋', table: mr8d0986.R8D0986, of: mr8d0986.r8d0986Of, line: mr8d0986.r8d0986Line, level: mr8d0986.r8d0986Level, is: mr8d0986.isR8D0986, ids: mr8d0986.r8d0986Ids },
  { key: 'r8d0987', cn: '廉洁锋', table: mr8d0987.R8D0987, of: mr8d0987.r8d0987Of, line: mr8d0987.r8d0987Line, level: mr8d0987.r8d0987Level, is: mr8d0987.isR8D0987, ids: mr8d0987.r8d0987Ids },
  { key: 'r8d0988', cn: '清白锋', table: mr8d0988.R8D0988, of: mr8d0988.r8d0988Of, line: mr8d0988.r8d0988Line, level: mr8d0988.r8d0988Level, is: mr8d0988.isR8D0988, ids: mr8d0988.r8d0988Ids },
  { key: 'r8d0989', cn: '守信锋', table: mr8d0989.R8D0989, of: mr8d0989.r8d0989Of, line: mr8d0989.r8d0989Line, level: mr8d0989.r8d0989Level, is: mr8d0989.isR8D0989, ids: mr8d0989.r8d0989Ids },
  { key: 'r8d0990', cn: '守时锋', table: mr8d0990.R8D0990, of: mr8d0990.r8d0990Of, line: mr8d0990.r8d0990Line, level: mr8d0990.r8d0990Level, is: mr8d0990.isR8D0990, ids: mr8d0990.r8d0990Ids },
  { key: 'r8d0991', cn: '负责锋', table: mr8d0991.R8D0991, of: mr8d0991.r8d0991Of, line: mr8d0991.r8d0991Line, level: mr8d0991.r8d0991Level, is: mr8d0991.isR8D0991, ids: mr8d0991.r8d0991Ids },
  { key: 'r8d0992', cn: '担当锋', table: mr8d0992.R8D0992, of: mr8d0992.r8d0992Of, line: mr8d0992.r8d0992Line, level: mr8d0992.r8d0992Level, is: mr8d0992.isR8D0992, ids: mr8d0992.r8d0992Ids },
  { key: 'r8d0993', cn: '无私锋', table: mr8d0993.R8D0993, of: mr8d0993.r8d0993Of, line: mr8d0993.r8d0993Line, level: mr8d0993.r8d0993Level, is: mr8d0993.isR8D0993, ids: mr8d0993.r8d0993Ids },
  { key: 'r8d0994', cn: '慷慨锋', table: mr8d0994.R8D0994, of: mr8d0994.r8d0994Of, line: mr8d0994.r8d0994Line, level: mr8d0994.r8d0994Level, is: mr8d0994.isR8D0994, ids: mr8d0994.r8d0994Ids },
  { key: 'r8d0995', cn: '大方锋', table: mr8d0995.R8D0995, of: mr8d0995.r8d0995Of, line: mr8d0995.r8d0995Line, level: mr8d0995.r8d0995Level, is: mr8d0995.isR8D0995, ids: mr8d0995.r8d0995Ids },
  { key: 'r8d0996', cn: '专心锋', table: mr8d0996.R8D0996, of: mr8d0996.r8d0996Of, line: mr8d0996.r8d0996Line, level: mr8d0996.r8d0996Level, is: mr8d0996.isR8D0996, ids: mr8d0996.r8d0996Ids },
  { key: 'r8d0997', cn: '恒心锋', table: mr8d0997.R8D0997, of: mr8d0997.r8d0997Of, line: mr8d0997.r8d0997Line, level: mr8d0997.r8d0997Level, is: mr8d0997.isR8D0997, ids: mr8d0997.r8d0997Ids },
  { key: 'r8d0998', cn: '毅力锋', table: mr8d0998.R8D0998, of: mr8d0998.r8d0998Of, line: mr8d0998.r8d0998Line, level: mr8d0998.r8d0998Level, is: mr8d0998.isR8D0998, ids: mr8d0998.r8d0998Ids },
  { key: 'r8d0999', cn: '机智锋', table: mr8d0999.R8D0999, of: mr8d0999.r8d0999Of, line: mr8d0999.r8d0999Line, level: mr8d0999.r8d0999Level, is: mr8d0999.isR8D0999, ids: mr8d0999.r8d0999Ids },
  { key: 'r8d1000', cn: '灵巧锋', table: mr8d1000.R8D1000, of: mr8d1000.r8d1000Of, line: mr8d1000.r8d1000Line, level: mr8d1000.r8d1000Level, is: mr8d1000.isR8D1000, ids: mr8d1000.r8d1000Ids },
  { key: 'r8d1001', cn: '聪慧志', table: mr8d1001.R8D1001, of: mr8d1001.r8d1001Of, line: mr8d1001.r8d1001Line, level: mr8d1001.r8d1001Level, is: mr8d1001.isR8D1001, ids: mr8d1001.r8d1001Ids },
  { key: 'r8d1002', cn: '睿智志', table: mr8d1002.R8D1002, of: mr8d1002.r8d1002Of, line: mr8d1002.r8d1002Line, level: mr8d1002.r8d1002Level, is: mr8d1002.isR8D1002, ids: mr8d1002.r8d1002Ids },
  { key: 'r8d1003', cn: '机敏志', table: mr8d1003.R8D1003, of: mr8d1003.r8d1003Of, line: mr8d1003.r8d1003Line, level: mr8d1003.r8d1003Level, is: mr8d1003.isR8D1003, ids: mr8d1003.r8d1003Ids },
  { key: 'r8d1004', cn: '伶俐志', table: mr8d1004.R8D1004, of: mr8d1004.r8d1004Of, line: mr8d1004.r8d1004Line, level: mr8d1004.r8d1004Level, is: mr8d1004.isR8D1004, ids: mr8d1004.r8d1004Ids },
  { key: 'r8d1005', cn: '敏锐志', table: mr8d1005.R8D1005, of: mr8d1005.r8d1005Of, line: mr8d1005.r8d1005Line, level: mr8d1005.r8d1005Level, is: mr8d1005.isR8D1005, ids: mr8d1005.r8d1005Ids },
  { key: 'r8d1006', cn: '果敢志', table: mr8d1006.R8D1006, of: mr8d1006.r8d1006Of, line: mr8d1006.r8d1006Line, level: mr8d1006.r8d1006Level, is: mr8d1006.isR8D1006, ids: mr8d1006.r8d1006Ids },
  { key: 'r8d1007', cn: '坚毅志', table: mr8d1007.R8D1007, of: mr8d1007.r8d1007Of, line: mr8d1007.r8d1007Line, level: mr8d1007.r8d1007Level, is: mr8d1007.isR8D1007, ids: mr8d1007.r8d1007Ids },
  { key: 'r8d1008', cn: '沉稳志', table: mr8d1008.R8D1008, of: mr8d1008.r8d1008Of, line: mr8d1008.r8d1008Line, level: mr8d1008.r8d1008Level, is: mr8d1008.isR8D1008, ids: mr8d1008.r8d1008Ids },
  { key: 'r8d1009', cn: '沉着志', table: mr8d1009.R8D1009, of: mr8d1009.r8d1009Of, line: mr8d1009.r8d1009Line, level: mr8d1009.r8d1009Level, is: mr8d1009.isR8D1009, ids: mr8d1009.r8d1009Ids },
  { key: 'r8d1010', cn: '冷静志', table: mr8d1010.R8D1010, of: mr8d1010.r8d1010Of, line: mr8d1010.r8d1010Line, level: mr8d1010.r8d1010Level, is: mr8d1010.isR8D1010, ids: mr8d1010.r8d1010Ids },
  { key: 'r8d1011', cn: '从容志', table: mr8d1011.R8D1011, of: mr8d1011.r8d1011Of, line: mr8d1011.r8d1011Line, level: mr8d1011.r8d1011Level, is: mr8d1011.isR8D1011, ids: mr8d1011.r8d1011Ids },
  { key: 'r8d1012', cn: '镇定志', table: mr8d1012.R8D1012, of: mr8d1012.r8d1012Of, line: mr8d1012.r8d1012Line, level: mr8d1012.r8d1012Level, is: mr8d1012.isR8D1012, ids: mr8d1012.r8d1012Ids },
  { key: 'r8d1013', cn: '果断志', table: mr8d1013.R8D1013, of: mr8d1013.r8d1013Of, line: mr8d1013.r8d1013Line, level: mr8d1013.r8d1013Level, is: mr8d1013.isR8D1013, ids: mr8d1013.r8d1013Ids },
  { key: 'r8d1014', cn: '决绝志', table: mr8d1014.R8D1014, of: mr8d1014.r8d1014Of, line: mr8d1014.r8d1014Line, level: mr8d1014.r8d1014Level, is: mr8d1014.isR8D1014, ids: mr8d1014.r8d1014Ids },
  { key: 'r8d1015', cn: '刚强志', table: mr8d1015.R8D1015, of: mr8d1015.r8d1015Of, line: mr8d1015.r8d1015Line, level: mr8d1015.r8d1015Level, is: mr8d1015.isR8D1015, ids: mr8d1015.r8d1015Ids },
  { key: 'r8d1016', cn: '倔强志', table: mr8d1016.R8D1016, of: mr8d1016.r8d1016Of, line: mr8d1016.r8d1016Line, level: mr8d1016.r8d1016Level, is: mr8d1016.isR8D1016, ids: mr8d1016.r8d1016Ids },
  { key: 'r8d1017', cn: '执着志', table: mr8d1017.R8D1017, of: mr8d1017.r8d1017Of, line: mr8d1017.r8d1017Line, level: mr8d1017.r8d1017Level, is: mr8d1017.isR8D1017, ids: mr8d1017.r8d1017Ids },
  { key: 'r8d1018', cn: '勤勉志', table: mr8d1018.R8D1018, of: mr8d1018.r8d1018Of, line: mr8d1018.r8d1018Line, level: mr8d1018.r8d1018Level, is: mr8d1018.isR8D1018, ids: mr8d1018.r8d1018Ids },
  { key: 'r8d1019', cn: '勤快志', table: mr8d1019.R8D1019, of: mr8d1019.r8d1019Of, line: mr8d1019.r8d1019Line, level: mr8d1019.r8d1019Level, is: mr8d1019.isR8D1019, ids: mr8d1019.r8d1019Ids },
  { key: 'r8d1020', cn: '刻苦志', table: mr8d1020.R8D1020, of: mr8d1020.r8d1020Of, line: mr8d1020.r8d1020Line, level: mr8d1020.r8d1020Level, is: mr8d1020.isR8D1020, ids: mr8d1020.r8d1020Ids },
  { key: 'r8d1021', cn: '认真志', table: mr8d1021.R8D1021, of: mr8d1021.r8d1021Of, line: mr8d1021.r8d1021Line, level: mr8d1021.r8d1021Level, is: mr8d1021.isR8D1021, ids: mr8d1021.r8d1021Ids },
  { key: 'r8d1022', cn: '严谨志', table: mr8d1022.R8D1022, of: mr8d1022.r8d1022Of, line: mr8d1022.r8d1022Line, level: mr8d1022.r8d1022Level, is: mr8d1022.isR8D1022, ids: mr8d1022.r8d1022Ids },
  { key: 'r8d1023', cn: '细致志', table: mr8d1023.R8D1023, of: mr8d1023.r8d1023Of, line: mr8d1023.r8d1023Line, level: mr8d1023.r8d1023Level, is: mr8d1023.isR8D1023, ids: mr8d1023.r8d1023Ids },
  { key: 'r8d1024', cn: '细心志', table: mr8d1024.R8D1024, of: mr8d1024.r8d1024Of, line: mr8d1024.r8d1024Line, level: mr8d1024.r8d1024Level, is: mr8d1024.isR8D1024, ids: mr8d1024.r8d1024Ids },
  { key: 'r8d1025', cn: '耐心志', table: mr8d1025.R8D1025, of: mr8d1025.r8d1025Of, line: mr8d1025.r8d1025Line, level: mr8d1025.r8d1025Level, is: mr8d1025.isR8D1025, ids: mr8d1025.r8d1025Ids },
  { key: 'r8d1026', cn: '踏实志', table: mr8d1026.R8D1026, of: mr8d1026.r8d1026Of, line: mr8d1026.r8d1026Line, level: mr8d1026.r8d1026Level, is: mr8d1026.isR8D1026, ids: mr8d1026.r8d1026Ids },
  { key: 'r8d1027', cn: '稳重志', table: mr8d1027.R8D1027, of: mr8d1027.r8d1027Of, line: mr8d1027.r8d1027Line, level: mr8d1027.r8d1027Level, is: mr8d1027.isR8D1027, ids: mr8d1027.r8d1027Ids },
  { key: 'r8d1028', cn: '老实志', table: mr8d1028.R8D1028, of: mr8d1028.r8d1028Of, line: mr8d1028.r8d1028Line, level: mr8d1028.r8d1028Level, is: mr8d1028.isR8D1028, ids: mr8d1028.r8d1028Ids },
  { key: 'r8d1029', cn: '忠厚志', table: mr8d1029.R8D1029, of: mr8d1029.r8d1029Of, line: mr8d1029.r8d1029Line, level: mr8d1029.r8d1029Level, is: mr8d1029.isR8D1029, ids: mr8d1029.r8d1029Ids },
  { key: 'r8d1030', cn: '诚恳志', table: mr8d1030.R8D1030, of: mr8d1030.r8d1030Of, line: mr8d1030.r8d1030Line, level: mr8d1030.r8d1030Level, is: mr8d1030.isR8D1030, ids: mr8d1030.r8d1030Ids },
  { key: 'r8d1031', cn: '热忱志', table: mr8d1031.R8D1031, of: mr8d1031.r8d1031Of, line: mr8d1031.r8d1031Line, level: mr8d1031.r8d1031Level, is: mr8d1031.isR8D1031, ids: mr8d1031.r8d1031Ids },
  { key: 'r8d1032', cn: '热情志', table: mr8d1032.R8D1032, of: mr8d1032.r8d1032Of, line: mr8d1032.r8d1032Line, level: mr8d1032.r8d1032Level, is: mr8d1032.isR8D1032, ids: mr8d1032.r8d1032Ids },
  { key: 'r8d1033', cn: '开朗志', table: mr8d1033.R8D1033, of: mr8d1033.r8d1033Of, line: mr8d1033.r8d1033Line, level: mr8d1033.r8d1033Level, is: mr8d1033.isR8D1033, ids: mr8d1033.r8d1033Ids },
  { key: 'r8d1034', cn: '乐观志', table: mr8d1034.R8D1034, of: mr8d1034.r8d1034Of, line: mr8d1034.r8d1034Line, level: mr8d1034.r8d1034Level, is: mr8d1034.isR8D1034, ids: mr8d1034.r8d1034Ids },
  { key: 'r8d1035', cn: '豁达志', table: mr8d1035.R8D1035, of: mr8d1035.r8d1035Of, line: mr8d1035.r8d1035Line, level: mr8d1035.r8d1035Level, is: mr8d1035.isR8D1035, ids: mr8d1035.r8d1035Ids },
  { key: 'r8d1036', cn: '大度志', table: mr8d1036.R8D1036, of: mr8d1036.r8d1036Of, line: mr8d1036.r8d1036Line, level: mr8d1036.r8d1036Level, is: mr8d1036.isR8D1036, ids: mr8d1036.r8d1036Ids },
  { key: 'r8d1037', cn: '宽容志', table: mr8d1037.R8D1037, of: mr8d1037.r8d1037Of, line: mr8d1037.r8d1037Line, level: mr8d1037.r8d1037Level, is: mr8d1037.isR8D1037, ids: mr8d1037.r8d1037Ids },
  { key: 'r8d1038', cn: '和善志', table: mr8d1038.R8D1038, of: mr8d1038.r8d1038Of, line: mr8d1038.r8d1038Line, level: mr8d1038.r8d1038Level, is: mr8d1038.isR8D1038, ids: mr8d1038.r8d1038Ids },
  { key: 'r8d1039', cn: '温和志', table: mr8d1039.R8D1039, of: mr8d1039.r8d1039Of, line: mr8d1039.r8d1039Line, level: mr8d1039.r8d1039Level, is: mr8d1039.isR8D1039, ids: mr8d1039.r8d1039Ids },
  { key: 'r8d1040', cn: '亲切志', table: mr8d1040.R8D1040, of: mr8d1040.r8d1040Of, line: mr8d1040.r8d1040Line, level: mr8d1040.r8d1040Level, is: mr8d1040.isR8D1040, ids: mr8d1040.r8d1040Ids },
  { key: 'r8d1041', cn: '谦逊志', table: mr8d1041.R8D1041, of: mr8d1041.r8d1041Of, line: mr8d1041.r8d1041Line, level: mr8d1041.r8d1041Level, is: mr8d1041.isR8D1041, ids: mr8d1041.r8d1041Ids },
  { key: 'r8d1042', cn: '虚心志', table: mr8d1042.R8D1042, of: mr8d1042.r8d1042Of, line: mr8d1042.r8d1042Line, level: mr8d1042.r8d1042Level, is: mr8d1042.isR8D1042, ids: mr8d1042.r8d1042Ids },
  { key: 'r8d1043', cn: '谨慎志', table: mr8d1043.R8D1043, of: mr8d1043.r8d1043Of, line: mr8d1043.r8d1043Line, level: mr8d1043.r8d1043Level, is: mr8d1043.isR8D1043, ids: mr8d1043.r8d1043Ids },
  { key: 'r8d1044', cn: '小心志', table: mr8d1044.R8D1044, of: mr8d1044.r8d1044Of, line: mr8d1044.r8d1044Line, level: mr8d1044.r8d1044Level, is: mr8d1044.isR8D1044, ids: mr8d1044.r8d1044Ids },
  { key: 'r8d1045', cn: '警觉志', table: mr8d1045.R8D1045, of: mr8d1045.r8d1045Of, line: mr8d1045.r8d1045Line, level: mr8d1045.r8d1045Level, is: mr8d1045.isR8D1045, ids: mr8d1045.r8d1045Ids },
  { key: 'r8d1046', cn: '机警志', table: mr8d1046.R8D1046, of: mr8d1046.r8d1046Of, line: mr8d1046.r8d1046Line, level: mr8d1046.r8d1046Level, is: mr8d1046.isR8D1046, ids: mr8d1046.r8d1046Ids },
  { key: 'r8d1047', cn: '精明志', table: mr8d1047.R8D1047, of: mr8d1047.r8d1047Of, line: mr8d1047.r8d1047Line, level: mr8d1047.r8d1047Level, is: mr8d1047.isR8D1047, ids: mr8d1047.r8d1047Ids },
  { key: 'r8d1048', cn: '老练志', table: mr8d1048.R8D1048, of: mr8d1048.r8d1048Of, line: mr8d1048.r8d1048Line, level: mr8d1048.r8d1048Level, is: mr8d1048.isR8D1048, ids: mr8d1048.r8d1048Ids },
  { key: 'r8d1049', cn: '圆滑志', table: mr8d1049.R8D1049, of: mr8d1049.r8d1049Of, line: mr8d1049.r8d1049Line, level: mr8d1049.r8d1049Level, is: mr8d1049.isR8D1049, ids: mr8d1049.r8d1049Ids },
  { key: 'r8d1050', cn: '世故志', table: mr8d1050.R8D1050, of: mr8d1050.r8d1050Of, line: mr8d1050.r8d1050Line, level: mr8d1050.r8d1050Level, is: mr8d1050.isR8D1050, ids: mr8d1050.r8d1050Ids },
  { key: 'r8d1051', cn: '正直志', table: mr8d1051.R8D1051, of: mr8d1051.r8d1051Of, line: mr8d1051.r8d1051Line, level: mr8d1051.r8d1051Level, is: mr8d1051.isR8D1051, ids: mr8d1051.r8d1051Ids },
  { key: 'r8d1052', cn: '耿直志', table: mr8d1052.R8D1052, of: mr8d1052.r8d1052Of, line: mr8d1052.r8d1052Line, level: mr8d1052.r8d1052Level, is: mr8d1052.isR8D1052, ids: mr8d1052.r8d1052Ids },
  { key: 'r8d1053', cn: '刚直志', table: mr8d1053.R8D1053, of: mr8d1053.r8d1053Of, line: mr8d1053.r8d1053Line, level: mr8d1053.r8d1053Level, is: mr8d1053.isR8D1053, ids: mr8d1053.r8d1053Ids },
  { key: 'r8d1054', cn: '仗义志', table: mr8d1054.R8D1054, of: mr8d1054.r8d1054Of, line: mr8d1054.r8d1054Line, level: mr8d1054.r8d1054Level, is: mr8d1054.isR8D1054, ids: mr8d1054.r8d1054Ids },
  { key: 'r8d1055', cn: '侠义志', table: mr8d1055.R8D1055, of: mr8d1055.r8d1055Of, line: mr8d1055.r8d1055Line, level: mr8d1055.r8d1055Level, is: mr8d1055.isR8D1055, ids: mr8d1055.r8d1055Ids },
  { key: 'r8d1056', cn: '仁厚志', table: mr8d1056.R8D1056, of: mr8d1056.r8d1056Of, line: mr8d1056.r8d1056Line, level: mr8d1056.r8d1056Level, is: mr8d1056.isR8D1056, ids: mr8d1056.r8d1056Ids },
  { key: 'r8d1057', cn: '慈悲志', table: mr8d1057.R8D1057, of: mr8d1057.r8d1057Of, line: mr8d1057.r8d1057Line, level: mr8d1057.r8d1057Level, is: mr8d1057.isR8D1057, ids: mr8d1057.r8d1057Ids },
  { key: 'r8d1058', cn: '善良志', table: mr8d1058.R8D1058, of: mr8d1058.r8d1058Of, line: mr8d1058.r8d1058Line, level: mr8d1058.r8d1058Level, is: mr8d1058.isR8D1058, ids: mr8d1058.r8d1058Ids },
  { key: 'r8d1059', cn: '纯真志', table: mr8d1059.R8D1059, of: mr8d1059.r8d1059Of, line: mr8d1059.r8d1059Line, level: mr8d1059.r8d1059Level, is: mr8d1059.isR8D1059, ids: mr8d1059.r8d1059Ids },
  { key: 'r8d1060', cn: '朴实志', table: mr8d1060.R8D1060, of: mr8d1060.r8d1060Of, line: mr8d1060.r8d1060Line, level: mr8d1060.r8d1060Level, is: mr8d1060.isR8D1060, ids: mr8d1060.r8d1060Ids },
  { key: 'r8d1061', cn: '幽默志', table: mr8d1061.R8D1061, of: mr8d1061.r8d1061Of, line: mr8d1061.r8d1061Line, level: mr8d1061.r8d1061Level, is: mr8d1061.isR8D1061, ids: mr8d1061.r8d1061Ids },
  { key: 'r8d1062', cn: '诙谐志', table: mr8d1062.R8D1062, of: mr8d1062.r8d1062Of, line: mr8d1062.r8d1062Line, level: mr8d1062.r8d1062Level, is: mr8d1062.isR8D1062, ids: mr8d1062.r8d1062Ids },
  { key: 'r8d1063', cn: '风趣志', table: mr8d1063.R8D1063, of: mr8d1063.r8d1063Of, line: mr8d1063.r8d1063Line, level: mr8d1063.r8d1063Level, is: mr8d1063.isR8D1063, ids: mr8d1063.r8d1063Ids },
  { key: 'r8d1064', cn: '滑稽志', table: mr8d1064.R8D1064, of: mr8d1064.r8d1064Of, line: mr8d1064.r8d1064Line, level: mr8d1064.r8d1064Level, is: mr8d1064.isR8D1064, ids: mr8d1064.r8d1064Ids },
  { key: 'r8d1065', cn: '自信志', table: mr8d1065.R8D1065, of: mr8d1065.r8d1065Of, line: mr8d1065.r8d1065Line, level: mr8d1065.r8d1065Level, is: mr8d1065.isR8D1065, ids: mr8d1065.r8d1065Ids },
  { key: 'r8d1066', cn: '自强志', table: mr8d1066.R8D1066, of: mr8d1066.r8d1066Of, line: mr8d1066.r8d1066Line, level: mr8d1066.r8d1066Level, is: mr8d1066.isR8D1066, ids: mr8d1066.r8d1066Ids },
  { key: 'r8d1067', cn: '自立志', table: mr8d1067.R8D1067, of: mr8d1067.r8d1067Of, line: mr8d1067.r8d1067Line, level: mr8d1067.r8d1067Level, is: mr8d1067.isR8D1067, ids: mr8d1067.r8d1067Ids },
  { key: 'r8d1068', cn: '勇猛志', table: mr8d1068.R8D1068, of: mr8d1068.r8d1068Of, line: mr8d1068.r8d1068Line, level: mr8d1068.r8d1068Level, is: mr8d1068.isR8D1068, ids: mr8d1068.r8d1068Ids },
  { key: 'r8d1069', cn: '英勇志', table: mr8d1069.R8D1069, of: mr8d1069.r8d1069Of, line: mr8d1069.r8d1069Line, level: mr8d1069.r8d1069Level, is: mr8d1069.isR8D1069, ids: mr8d1069.r8d1069Ids },
  { key: 'r8d1070', cn: '无畏志', table: mr8d1070.R8D1070, of: mr8d1070.r8d1070Of, line: mr8d1070.r8d1070Line, level: mr8d1070.r8d1070Level, is: mr8d1070.isR8D1070, ids: mr8d1070.r8d1070Ids },
  { key: 'r8d1071', cn: '大胆志', table: mr8d1071.R8D1071, of: mr8d1071.r8d1071Of, line: mr8d1071.r8d1071Line, level: mr8d1071.r8d1071Level, is: mr8d1071.isR8D1071, ids: mr8d1071.r8d1071Ids },
  { key: 'r8d1072', cn: '豪爽志', table: mr8d1072.R8D1072, of: mr8d1072.r8d1072Of, line: mr8d1072.r8d1072Line, level: mr8d1072.r8d1072Level, is: mr8d1072.isR8D1072, ids: mr8d1072.r8d1072Ids },
  { key: 'r8d1073', cn: '豪迈志', table: mr8d1073.R8D1073, of: mr8d1073.r8d1073Of, line: mr8d1073.r8d1073Line, level: mr8d1073.r8d1073Level, is: mr8d1073.isR8D1073, ids: mr8d1073.r8d1073Ids },
  { key: 'r8d1074', cn: '粗犷志', table: mr8d1074.R8D1074, of: mr8d1074.r8d1074Of, line: mr8d1074.r8d1074Line, level: mr8d1074.r8d1074Level, is: mr8d1074.isR8D1074, ids: mr8d1074.r8d1074Ids },
  { key: 'r8d1075', cn: '豪放志', table: mr8d1075.R8D1075, of: mr8d1075.r8d1075Of, line: mr8d1075.r8d1075Line, level: mr8d1075.r8d1075Level, is: mr8d1075.isR8D1075, ids: mr8d1075.r8d1075Ids },
  { key: 'r8d1076', cn: '直率志', table: mr8d1076.R8D1076, of: mr8d1076.r8d1076Of, line: mr8d1076.r8d1076Line, level: mr8d1076.r8d1076Level, is: mr8d1076.isR8D1076, ids: mr8d1076.r8d1076Ids },
  { key: 'r8d1077', cn: '坦率志', table: mr8d1077.R8D1077, of: mr8d1077.r8d1077Of, line: mr8d1077.r8d1077Line, level: mr8d1077.r8d1077Level, is: mr8d1077.isR8D1077, ids: mr8d1077.r8d1077Ids },
  { key: 'r8d1078', cn: '真诚志', table: mr8d1078.R8D1078, of: mr8d1078.r8d1078Of, line: mr8d1078.r8d1078Line, level: mr8d1078.r8d1078Level, is: mr8d1078.isR8D1078, ids: mr8d1078.r8d1078Ids },
  { key: 'r8d1079', cn: '细腻志', table: mr8d1079.R8D1079, of: mr8d1079.r8d1079Of, line: mr8d1079.r8d1079Line, level: mr8d1079.r8d1079Level, is: mr8d1079.isR8D1079, ids: mr8d1079.r8d1079Ids },
  { key: 'r8d1080', cn: '温柔志', table: mr8d1080.R8D1080, of: mr8d1080.r8d1080Of, line: mr8d1080.r8d1080Line, level: mr8d1080.r8d1080Level, is: mr8d1080.isR8D1080, ids: mr8d1080.r8d1080Ids },
  { key: 'r8d1081', cn: '体贴志', table: mr8d1081.R8D1081, of: mr8d1081.r8d1081Of, line: mr8d1081.r8d1081Line, level: mr8d1081.r8d1081Level, is: mr8d1081.isR8D1081, ids: mr8d1081.r8d1081Ids },
  { key: 'r8d1082', cn: '周到志', table: mr8d1082.R8D1082, of: mr8d1082.r8d1082Of, line: mr8d1082.r8d1082Line, level: mr8d1082.r8d1082Level, is: mr8d1082.isR8D1082, ids: mr8d1082.r8d1082Ids },
  { key: 'r8d1083', cn: '勤俭志', table: mr8d1083.R8D1083, of: mr8d1083.r8d1083Of, line: mr8d1083.r8d1083Line, level: mr8d1083.r8d1083Level, is: mr8d1083.isR8D1083, ids: mr8d1083.r8d1083Ids },
  { key: 'r8d1084', cn: '朴素志', table: mr8d1084.R8D1084, of: mr8d1084.r8d1084Of, line: mr8d1084.r8d1084Line, level: mr8d1084.r8d1084Level, is: mr8d1084.isR8D1084, ids: mr8d1084.r8d1084Ids },
  { key: 'r8d1085', cn: '节俭志', table: mr8d1085.R8D1085, of: mr8d1085.r8d1085Of, line: mr8d1085.r8d1085Line, level: mr8d1085.r8d1085Level, is: mr8d1085.isR8D1085, ids: mr8d1085.r8d1085Ids },
  { key: 'r8d1086', cn: '节约志', table: mr8d1086.R8D1086, of: mr8d1086.r8d1086Of, line: mr8d1086.r8d1086Line, level: mr8d1086.r8d1086Level, is: mr8d1086.isR8D1086, ids: mr8d1086.r8d1086Ids },
  { key: 'r8d1087', cn: '廉洁志', table: mr8d1087.R8D1087, of: mr8d1087.r8d1087Of, line: mr8d1087.r8d1087Line, level: mr8d1087.r8d1087Level, is: mr8d1087.isR8D1087, ids: mr8d1087.r8d1087Ids },
  { key: 'r8d1088', cn: '清白志', table: mr8d1088.R8D1088, of: mr8d1088.r8d1088Of, line: mr8d1088.r8d1088Line, level: mr8d1088.r8d1088Level, is: mr8d1088.isR8D1088, ids: mr8d1088.r8d1088Ids },
  { key: 'r8d1089', cn: '守信志', table: mr8d1089.R8D1089, of: mr8d1089.r8d1089Of, line: mr8d1089.r8d1089Line, level: mr8d1089.r8d1089Level, is: mr8d1089.isR8D1089, ids: mr8d1089.r8d1089Ids },
  { key: 'r8d1090', cn: '守时志', table: mr8d1090.R8D1090, of: mr8d1090.r8d1090Of, line: mr8d1090.r8d1090Line, level: mr8d1090.r8d1090Level, is: mr8d1090.isR8D1090, ids: mr8d1090.r8d1090Ids },
  { key: 'r8d1091', cn: '负责志', table: mr8d1091.R8D1091, of: mr8d1091.r8d1091Of, line: mr8d1091.r8d1091Line, level: mr8d1091.r8d1091Level, is: mr8d1091.isR8D1091, ids: mr8d1091.r8d1091Ids },
  { key: 'r8d1092', cn: '担当志', table: mr8d1092.R8D1092, of: mr8d1092.r8d1092Of, line: mr8d1092.r8d1092Line, level: mr8d1092.r8d1092Level, is: mr8d1092.isR8D1092, ids: mr8d1092.r8d1092Ids },
  { key: 'r8d1093', cn: '无私志', table: mr8d1093.R8D1093, of: mr8d1093.r8d1093Of, line: mr8d1093.r8d1093Line, level: mr8d1093.r8d1093Level, is: mr8d1093.isR8D1093, ids: mr8d1093.r8d1093Ids },
  { key: 'r8d1094', cn: '慷慨志', table: mr8d1094.R8D1094, of: mr8d1094.r8d1094Of, line: mr8d1094.r8d1094Line, level: mr8d1094.r8d1094Level, is: mr8d1094.isR8D1094, ids: mr8d1094.r8d1094Ids },
  { key: 'r8d1095', cn: '大方志', table: mr8d1095.R8D1095, of: mr8d1095.r8d1095Of, line: mr8d1095.r8d1095Line, level: mr8d1095.r8d1095Level, is: mr8d1095.isR8D1095, ids: mr8d1095.r8d1095Ids },
  { key: 'r8d1096', cn: '专心志', table: mr8d1096.R8D1096, of: mr8d1096.r8d1096Of, line: mr8d1096.r8d1096Line, level: mr8d1096.r8d1096Level, is: mr8d1096.isR8D1096, ids: mr8d1096.r8d1096Ids },
  { key: 'r8d1097', cn: '恒心志', table: mr8d1097.R8D1097, of: mr8d1097.r8d1097Of, line: mr8d1097.r8d1097Line, level: mr8d1097.r8d1097Level, is: mr8d1097.isR8D1097, ids: mr8d1097.r8d1097Ids },
  { key: 'r8d1098', cn: '毅力志', table: mr8d1098.R8D1098, of: mr8d1098.r8d1098Of, line: mr8d1098.r8d1098Line, level: mr8d1098.r8d1098Level, is: mr8d1098.isR8D1098, ids: mr8d1098.r8d1098Ids },
  { key: 'r8d1099', cn: '机智志', table: mr8d1099.R8D1099, of: mr8d1099.r8d1099Of, line: mr8d1099.r8d1099Line, level: mr8d1099.r8d1099Level, is: mr8d1099.isR8D1099, ids: mr8d1099.r8d1099Ids },
  { key: 'r8d1100', cn: '灵巧志', table: mr8d1100.R8D1100, of: mr8d1100.r8d1100Of, line: mr8d1100.r8d1100Line, level: mr8d1100.r8d1100Level, is: mr8d1100.isR8D1100, ids: mr8d1100.r8d1100Ids },
  { key: 'r8d1101', cn: '聪慧情', table: mr8d1101.R8D1101, of: mr8d1101.r8d1101Of, line: mr8d1101.r8d1101Line, level: mr8d1101.r8d1101Level, is: mr8d1101.isR8D1101, ids: mr8d1101.r8d1101Ids },
  { key: 'r8d1102', cn: '睿智情', table: mr8d1102.R8D1102, of: mr8d1102.r8d1102Of, line: mr8d1102.r8d1102Line, level: mr8d1102.r8d1102Level, is: mr8d1102.isR8D1102, ids: mr8d1102.r8d1102Ids },
  { key: 'r8d1103', cn: '机敏情', table: mr8d1103.R8D1103, of: mr8d1103.r8d1103Of, line: mr8d1103.r8d1103Line, level: mr8d1103.r8d1103Level, is: mr8d1103.isR8D1103, ids: mr8d1103.r8d1103Ids },
  { key: 'r8d1104', cn: '伶俐情', table: mr8d1104.R8D1104, of: mr8d1104.r8d1104Of, line: mr8d1104.r8d1104Line, level: mr8d1104.r8d1104Level, is: mr8d1104.isR8D1104, ids: mr8d1104.r8d1104Ids },
  { key: 'r8d1105', cn: '敏锐情', table: mr8d1105.R8D1105, of: mr8d1105.r8d1105Of, line: mr8d1105.r8d1105Line, level: mr8d1105.r8d1105Level, is: mr8d1105.isR8D1105, ids: mr8d1105.r8d1105Ids },
  { key: 'r8d1106', cn: '果敢情', table: mr8d1106.R8D1106, of: mr8d1106.r8d1106Of, line: mr8d1106.r8d1106Line, level: mr8d1106.r8d1106Level, is: mr8d1106.isR8D1106, ids: mr8d1106.r8d1106Ids },
  { key: 'r8d1107', cn: '坚毅情', table: mr8d1107.R8D1107, of: mr8d1107.r8d1107Of, line: mr8d1107.r8d1107Line, level: mr8d1107.r8d1107Level, is: mr8d1107.isR8D1107, ids: mr8d1107.r8d1107Ids },
  { key: 'r8d1108', cn: '沉稳情', table: mr8d1108.R8D1108, of: mr8d1108.r8d1108Of, line: mr8d1108.r8d1108Line, level: mr8d1108.r8d1108Level, is: mr8d1108.isR8D1108, ids: mr8d1108.r8d1108Ids },
  { key: 'r8d1109', cn: '沉着情', table: mr8d1109.R8D1109, of: mr8d1109.r8d1109Of, line: mr8d1109.r8d1109Line, level: mr8d1109.r8d1109Level, is: mr8d1109.isR8D1109, ids: mr8d1109.r8d1109Ids },
  { key: 'r8d1110', cn: '冷静情', table: mr8d1110.R8D1110, of: mr8d1110.r8d1110Of, line: mr8d1110.r8d1110Line, level: mr8d1110.r8d1110Level, is: mr8d1110.isR8D1110, ids: mr8d1110.r8d1110Ids },
  { key: 'r8d1111', cn: '从容情', table: mr8d1111.R8D1111, of: mr8d1111.r8d1111Of, line: mr8d1111.r8d1111Line, level: mr8d1111.r8d1111Level, is: mr8d1111.isR8D1111, ids: mr8d1111.r8d1111Ids },
  { key: 'r8d1112', cn: '镇定情', table: mr8d1112.R8D1112, of: mr8d1112.r8d1112Of, line: mr8d1112.r8d1112Line, level: mr8d1112.r8d1112Level, is: mr8d1112.isR8D1112, ids: mr8d1112.r8d1112Ids },
  { key: 'r8d1113', cn: '果断情', table: mr8d1113.R8D1113, of: mr8d1113.r8d1113Of, line: mr8d1113.r8d1113Line, level: mr8d1113.r8d1113Level, is: mr8d1113.isR8D1113, ids: mr8d1113.r8d1113Ids },
  { key: 'r8d1114', cn: '决绝情', table: mr8d1114.R8D1114, of: mr8d1114.r8d1114Of, line: mr8d1114.r8d1114Line, level: mr8d1114.r8d1114Level, is: mr8d1114.isR8D1114, ids: mr8d1114.r8d1114Ids },
  { key: 'r8d1115', cn: '刚强情', table: mr8d1115.R8D1115, of: mr8d1115.r8d1115Of, line: mr8d1115.r8d1115Line, level: mr8d1115.r8d1115Level, is: mr8d1115.isR8D1115, ids: mr8d1115.r8d1115Ids },
  { key: 'r8d1116', cn: '倔强情', table: mr8d1116.R8D1116, of: mr8d1116.r8d1116Of, line: mr8d1116.r8d1116Line, level: mr8d1116.r8d1116Level, is: mr8d1116.isR8D1116, ids: mr8d1116.r8d1116Ids },
  { key: 'r8d1117', cn: '执着情', table: mr8d1117.R8D1117, of: mr8d1117.r8d1117Of, line: mr8d1117.r8d1117Line, level: mr8d1117.r8d1117Level, is: mr8d1117.isR8D1117, ids: mr8d1117.r8d1117Ids },
  { key: 'r8d1118', cn: '勤勉情', table: mr8d1118.R8D1118, of: mr8d1118.r8d1118Of, line: mr8d1118.r8d1118Line, level: mr8d1118.r8d1118Level, is: mr8d1118.isR8D1118, ids: mr8d1118.r8d1118Ids },
  { key: 'r8d1119', cn: '勤快情', table: mr8d1119.R8D1119, of: mr8d1119.r8d1119Of, line: mr8d1119.r8d1119Line, level: mr8d1119.r8d1119Level, is: mr8d1119.isR8D1119, ids: mr8d1119.r8d1119Ids },
  { key: 'r8d1120', cn: '刻苦情', table: mr8d1120.R8D1120, of: mr8d1120.r8d1120Of, line: mr8d1120.r8d1120Line, level: mr8d1120.r8d1120Level, is: mr8d1120.isR8D1120, ids: mr8d1120.r8d1120Ids },
  { key: 'r8d1121', cn: '认真情', table: mr8d1121.R8D1121, of: mr8d1121.r8d1121Of, line: mr8d1121.r8d1121Line, level: mr8d1121.r8d1121Level, is: mr8d1121.isR8D1121, ids: mr8d1121.r8d1121Ids },
  { key: 'r8d1122', cn: '严谨情', table: mr8d1122.R8D1122, of: mr8d1122.r8d1122Of, line: mr8d1122.r8d1122Line, level: mr8d1122.r8d1122Level, is: mr8d1122.isR8D1122, ids: mr8d1122.r8d1122Ids },
  { key: 'r8d1123', cn: '细致情', table: mr8d1123.R8D1123, of: mr8d1123.r8d1123Of, line: mr8d1123.r8d1123Line, level: mr8d1123.r8d1123Level, is: mr8d1123.isR8D1123, ids: mr8d1123.r8d1123Ids },
  { key: 'r8d1124', cn: '细心情', table: mr8d1124.R8D1124, of: mr8d1124.r8d1124Of, line: mr8d1124.r8d1124Line, level: mr8d1124.r8d1124Level, is: mr8d1124.isR8D1124, ids: mr8d1124.r8d1124Ids },
  { key: 'r8d1125', cn: '耐心情', table: mr8d1125.R8D1125, of: mr8d1125.r8d1125Of, line: mr8d1125.r8d1125Line, level: mr8d1125.r8d1125Level, is: mr8d1125.isR8D1125, ids: mr8d1125.r8d1125Ids },
  { key: 'r8d1126', cn: '踏实情', table: mr8d1126.R8D1126, of: mr8d1126.r8d1126Of, line: mr8d1126.r8d1126Line, level: mr8d1126.r8d1126Level, is: mr8d1126.isR8D1126, ids: mr8d1126.r8d1126Ids },
  { key: 'r8d1127', cn: '稳重情', table: mr8d1127.R8D1127, of: mr8d1127.r8d1127Of, line: mr8d1127.r8d1127Line, level: mr8d1127.r8d1127Level, is: mr8d1127.isR8D1127, ids: mr8d1127.r8d1127Ids },
  { key: 'r8d1128', cn: '老实情', table: mr8d1128.R8D1128, of: mr8d1128.r8d1128Of, line: mr8d1128.r8d1128Line, level: mr8d1128.r8d1128Level, is: mr8d1128.isR8D1128, ids: mr8d1128.r8d1128Ids },
  { key: 'r8d1129', cn: '忠厚情', table: mr8d1129.R8D1129, of: mr8d1129.r8d1129Of, line: mr8d1129.r8d1129Line, level: mr8d1129.r8d1129Level, is: mr8d1129.isR8D1129, ids: mr8d1129.r8d1129Ids },
  { key: 'r8d1130', cn: '诚恳情', table: mr8d1130.R8D1130, of: mr8d1130.r8d1130Of, line: mr8d1130.r8d1130Line, level: mr8d1130.r8d1130Level, is: mr8d1130.isR8D1130, ids: mr8d1130.r8d1130Ids },
  { key: 'r8d1131', cn: '热忱情', table: mr8d1131.R8D1131, of: mr8d1131.r8d1131Of, line: mr8d1131.r8d1131Line, level: mr8d1131.r8d1131Level, is: mr8d1131.isR8D1131, ids: mr8d1131.r8d1131Ids },
  { key: 'r8d1132', cn: '热情情', table: mr8d1132.R8D1132, of: mr8d1132.r8d1132Of, line: mr8d1132.r8d1132Line, level: mr8d1132.r8d1132Level, is: mr8d1132.isR8D1132, ids: mr8d1132.r8d1132Ids },
  { key: 'r8d1133', cn: '开朗情', table: mr8d1133.R8D1133, of: mr8d1133.r8d1133Of, line: mr8d1133.r8d1133Line, level: mr8d1133.r8d1133Level, is: mr8d1133.isR8D1133, ids: mr8d1133.r8d1133Ids },
  { key: 'r8d1134', cn: '乐观情', table: mr8d1134.R8D1134, of: mr8d1134.r8d1134Of, line: mr8d1134.r8d1134Line, level: mr8d1134.r8d1134Level, is: mr8d1134.isR8D1134, ids: mr8d1134.r8d1134Ids },
  { key: 'r8d1135', cn: '豁达情', table: mr8d1135.R8D1135, of: mr8d1135.r8d1135Of, line: mr8d1135.r8d1135Line, level: mr8d1135.r8d1135Level, is: mr8d1135.isR8D1135, ids: mr8d1135.r8d1135Ids },
  { key: 'r8d1136', cn: '大度情', table: mr8d1136.R8D1136, of: mr8d1136.r8d1136Of, line: mr8d1136.r8d1136Line, level: mr8d1136.r8d1136Level, is: mr8d1136.isR8D1136, ids: mr8d1136.r8d1136Ids },
  { key: 'r8d1137', cn: '宽容情', table: mr8d1137.R8D1137, of: mr8d1137.r8d1137Of, line: mr8d1137.r8d1137Line, level: mr8d1137.r8d1137Level, is: mr8d1137.isR8D1137, ids: mr8d1137.r8d1137Ids },
  { key: 'r8d1138', cn: '和善情', table: mr8d1138.R8D1138, of: mr8d1138.r8d1138Of, line: mr8d1138.r8d1138Line, level: mr8d1138.r8d1138Level, is: mr8d1138.isR8D1138, ids: mr8d1138.r8d1138Ids },
  { key: 'r8d1139', cn: '温和情', table: mr8d1139.R8D1139, of: mr8d1139.r8d1139Of, line: mr8d1139.r8d1139Line, level: mr8d1139.r8d1139Level, is: mr8d1139.isR8D1139, ids: mr8d1139.r8d1139Ids },
  { key: 'r8d1140', cn: '亲切情', table: mr8d1140.R8D1140, of: mr8d1140.r8d1140Of, line: mr8d1140.r8d1140Line, level: mr8d1140.r8d1140Level, is: mr8d1140.isR8D1140, ids: mr8d1140.r8d1140Ids },
  { key: 'r8d1141', cn: '谦逊情', table: mr8d1141.R8D1141, of: mr8d1141.r8d1141Of, line: mr8d1141.r8d1141Line, level: mr8d1141.r8d1141Level, is: mr8d1141.isR8D1141, ids: mr8d1141.r8d1141Ids },
  { key: 'r8d1142', cn: '虚心情', table: mr8d1142.R8D1142, of: mr8d1142.r8d1142Of, line: mr8d1142.r8d1142Line, level: mr8d1142.r8d1142Level, is: mr8d1142.isR8D1142, ids: mr8d1142.r8d1142Ids },
  { key: 'r8d1143', cn: '谨慎情', table: mr8d1143.R8D1143, of: mr8d1143.r8d1143Of, line: mr8d1143.r8d1143Line, level: mr8d1143.r8d1143Level, is: mr8d1143.isR8D1143, ids: mr8d1143.r8d1143Ids },
  { key: 'r8d1144', cn: '小心情', table: mr8d1144.R8D1144, of: mr8d1144.r8d1144Of, line: mr8d1144.r8d1144Line, level: mr8d1144.r8d1144Level, is: mr8d1144.isR8D1144, ids: mr8d1144.r8d1144Ids },
  { key: 'r8d1145', cn: '警觉情', table: mr8d1145.R8D1145, of: mr8d1145.r8d1145Of, line: mr8d1145.r8d1145Line, level: mr8d1145.r8d1145Level, is: mr8d1145.isR8D1145, ids: mr8d1145.r8d1145Ids },
  { key: 'r8d1146', cn: '机警情', table: mr8d1146.R8D1146, of: mr8d1146.r8d1146Of, line: mr8d1146.r8d1146Line, level: mr8d1146.r8d1146Level, is: mr8d1146.isR8D1146, ids: mr8d1146.r8d1146Ids },
  { key: 'r8d1147', cn: '精明情', table: mr8d1147.R8D1147, of: mr8d1147.r8d1147Of, line: mr8d1147.r8d1147Line, level: mr8d1147.r8d1147Level, is: mr8d1147.isR8D1147, ids: mr8d1147.r8d1147Ids },
  { key: 'r8d1148', cn: '老练情', table: mr8d1148.R8D1148, of: mr8d1148.r8d1148Of, line: mr8d1148.r8d1148Line, level: mr8d1148.r8d1148Level, is: mr8d1148.isR8D1148, ids: mr8d1148.r8d1148Ids },
  { key: 'r8d1149', cn: '圆滑情', table: mr8d1149.R8D1149, of: mr8d1149.r8d1149Of, line: mr8d1149.r8d1149Line, level: mr8d1149.r8d1149Level, is: mr8d1149.isR8D1149, ids: mr8d1149.r8d1149Ids },
  { key: 'r8d1150', cn: '世故情', table: mr8d1150.R8D1150, of: mr8d1150.r8d1150Of, line: mr8d1150.r8d1150Line, level: mr8d1150.r8d1150Level, is: mr8d1150.isR8D1150, ids: mr8d1150.r8d1150Ids },
  { key: 'r8d1151', cn: '正直情', table: mr8d1151.R8D1151, of: mr8d1151.r8d1151Of, line: mr8d1151.r8d1151Line, level: mr8d1151.r8d1151Level, is: mr8d1151.isR8D1151, ids: mr8d1151.r8d1151Ids },
  { key: 'r8d1152', cn: '耿直情', table: mr8d1152.R8D1152, of: mr8d1152.r8d1152Of, line: mr8d1152.r8d1152Line, level: mr8d1152.r8d1152Level, is: mr8d1152.isR8D1152, ids: mr8d1152.r8d1152Ids },
  { key: 'r8d1153', cn: '刚直情', table: mr8d1153.R8D1153, of: mr8d1153.r8d1153Of, line: mr8d1153.r8d1153Line, level: mr8d1153.r8d1153Level, is: mr8d1153.isR8D1153, ids: mr8d1153.r8d1153Ids },
  { key: 'r8d1154', cn: '仗义情', table: mr8d1154.R8D1154, of: mr8d1154.r8d1154Of, line: mr8d1154.r8d1154Line, level: mr8d1154.r8d1154Level, is: mr8d1154.isR8D1154, ids: mr8d1154.r8d1154Ids },
  { key: 'r8d1155', cn: '侠义情', table: mr8d1155.R8D1155, of: mr8d1155.r8d1155Of, line: mr8d1155.r8d1155Line, level: mr8d1155.r8d1155Level, is: mr8d1155.isR8D1155, ids: mr8d1155.r8d1155Ids },
  { key: 'r8d1156', cn: '仁厚情', table: mr8d1156.R8D1156, of: mr8d1156.r8d1156Of, line: mr8d1156.r8d1156Line, level: mr8d1156.r8d1156Level, is: mr8d1156.isR8D1156, ids: mr8d1156.r8d1156Ids },
  { key: 'r8d1157', cn: '慈悲情', table: mr8d1157.R8D1157, of: mr8d1157.r8d1157Of, line: mr8d1157.r8d1157Line, level: mr8d1157.r8d1157Level, is: mr8d1157.isR8D1157, ids: mr8d1157.r8d1157Ids },
  { key: 'r8d1158', cn: '善良情', table: mr8d1158.R8D1158, of: mr8d1158.r8d1158Of, line: mr8d1158.r8d1158Line, level: mr8d1158.r8d1158Level, is: mr8d1158.isR8D1158, ids: mr8d1158.r8d1158Ids },
  { key: 'r8d1159', cn: '纯真情', table: mr8d1159.R8D1159, of: mr8d1159.r8d1159Of, line: mr8d1159.r8d1159Line, level: mr8d1159.r8d1159Level, is: mr8d1159.isR8D1159, ids: mr8d1159.r8d1159Ids },
  { key: 'r8d1160', cn: '朴实情', table: mr8d1160.R8D1160, of: mr8d1160.r8d1160Of, line: mr8d1160.r8d1160Line, level: mr8d1160.r8d1160Level, is: mr8d1160.isR8D1160, ids: mr8d1160.r8d1160Ids },
  { key: 'r8d1161', cn: '幽默情', table: mr8d1161.R8D1161, of: mr8d1161.r8d1161Of, line: mr8d1161.r8d1161Line, level: mr8d1161.r8d1161Level, is: mr8d1161.isR8D1161, ids: mr8d1161.r8d1161Ids },
  { key: 'r8d1162', cn: '诙谐情', table: mr8d1162.R8D1162, of: mr8d1162.r8d1162Of, line: mr8d1162.r8d1162Line, level: mr8d1162.r8d1162Level, is: mr8d1162.isR8D1162, ids: mr8d1162.r8d1162Ids },
  { key: 'r8d1163', cn: '风趣情', table: mr8d1163.R8D1163, of: mr8d1163.r8d1163Of, line: mr8d1163.r8d1163Line, level: mr8d1163.r8d1163Level, is: mr8d1163.isR8D1163, ids: mr8d1163.r8d1163Ids },
  { key: 'r8d1164', cn: '滑稽情', table: mr8d1164.R8D1164, of: mr8d1164.r8d1164Of, line: mr8d1164.r8d1164Line, level: mr8d1164.r8d1164Level, is: mr8d1164.isR8D1164, ids: mr8d1164.r8d1164Ids },
  { key: 'r8d1165', cn: '自信情', table: mr8d1165.R8D1165, of: mr8d1165.r8d1165Of, line: mr8d1165.r8d1165Line, level: mr8d1165.r8d1165Level, is: mr8d1165.isR8D1165, ids: mr8d1165.r8d1165Ids },
  { key: 'r8d1166', cn: '自强情', table: mr8d1166.R8D1166, of: mr8d1166.r8d1166Of, line: mr8d1166.r8d1166Line, level: mr8d1166.r8d1166Level, is: mr8d1166.isR8D1166, ids: mr8d1166.r8d1166Ids },
  { key: 'r8d1167', cn: '自立情', table: mr8d1167.R8D1167, of: mr8d1167.r8d1167Of, line: mr8d1167.r8d1167Line, level: mr8d1167.r8d1167Level, is: mr8d1167.isR8D1167, ids: mr8d1167.r8d1167Ids },
  { key: 'r8d1168', cn: '勇猛情', table: mr8d1168.R8D1168, of: mr8d1168.r8d1168Of, line: mr8d1168.r8d1168Line, level: mr8d1168.r8d1168Level, is: mr8d1168.isR8D1168, ids: mr8d1168.r8d1168Ids },
  { key: 'r8d1169', cn: '英勇情', table: mr8d1169.R8D1169, of: mr8d1169.r8d1169Of, line: mr8d1169.r8d1169Line, level: mr8d1169.r8d1169Level, is: mr8d1169.isR8D1169, ids: mr8d1169.r8d1169Ids },
  { key: 'r8d1170', cn: '无畏情', table: mr8d1170.R8D1170, of: mr8d1170.r8d1170Of, line: mr8d1170.r8d1170Line, level: mr8d1170.r8d1170Level, is: mr8d1170.isR8D1170, ids: mr8d1170.r8d1170Ids },
  { key: 'r8d1171', cn: '大胆情', table: mr8d1171.R8D1171, of: mr8d1171.r8d1171Of, line: mr8d1171.r8d1171Line, level: mr8d1171.r8d1171Level, is: mr8d1171.isR8D1171, ids: mr8d1171.r8d1171Ids },
  { key: 'r8d1172', cn: '豪爽情', table: mr8d1172.R8D1172, of: mr8d1172.r8d1172Of, line: mr8d1172.r8d1172Line, level: mr8d1172.r8d1172Level, is: mr8d1172.isR8D1172, ids: mr8d1172.r8d1172Ids },
  { key: 'r8d1173', cn: '豪迈情', table: mr8d1173.R8D1173, of: mr8d1173.r8d1173Of, line: mr8d1173.r8d1173Line, level: mr8d1173.r8d1173Level, is: mr8d1173.isR8D1173, ids: mr8d1173.r8d1173Ids },
  { key: 'r8d1174', cn: '粗犷情', table: mr8d1174.R8D1174, of: mr8d1174.r8d1174Of, line: mr8d1174.r8d1174Line, level: mr8d1174.r8d1174Level, is: mr8d1174.isR8D1174, ids: mr8d1174.r8d1174Ids },
  { key: 'r8d1175', cn: '豪放情', table: mr8d1175.R8D1175, of: mr8d1175.r8d1175Of, line: mr8d1175.r8d1175Line, level: mr8d1175.r8d1175Level, is: mr8d1175.isR8D1175, ids: mr8d1175.r8d1175Ids },
  { key: 'r8d1176', cn: '直率情', table: mr8d1176.R8D1176, of: mr8d1176.r8d1176Of, line: mr8d1176.r8d1176Line, level: mr8d1176.r8d1176Level, is: mr8d1176.isR8D1176, ids: mr8d1176.r8d1176Ids },
  { key: 'r8d1177', cn: '坦率情', table: mr8d1177.R8D1177, of: mr8d1177.r8d1177Of, line: mr8d1177.r8d1177Line, level: mr8d1177.r8d1177Level, is: mr8d1177.isR8D1177, ids: mr8d1177.r8d1177Ids },
  { key: 'r8d1178', cn: '真诚情', table: mr8d1178.R8D1178, of: mr8d1178.r8d1178Of, line: mr8d1178.r8d1178Line, level: mr8d1178.r8d1178Level, is: mr8d1178.isR8D1178, ids: mr8d1178.r8d1178Ids },
  { key: 'r8d1179', cn: '细腻情', table: mr8d1179.R8D1179, of: mr8d1179.r8d1179Of, line: mr8d1179.r8d1179Line, level: mr8d1179.r8d1179Level, is: mr8d1179.isR8D1179, ids: mr8d1179.r8d1179Ids },
  { key: 'r8d1180', cn: '温柔情', table: mr8d1180.R8D1180, of: mr8d1180.r8d1180Of, line: mr8d1180.r8d1180Line, level: mr8d1180.r8d1180Level, is: mr8d1180.isR8D1180, ids: mr8d1180.r8d1180Ids },
  { key: 'r8d1181', cn: '体贴情', table: mr8d1181.R8D1181, of: mr8d1181.r8d1181Of, line: mr8d1181.r8d1181Line, level: mr8d1181.r8d1181Level, is: mr8d1181.isR8D1181, ids: mr8d1181.r8d1181Ids },
  { key: 'r8d1182', cn: '周到情', table: mr8d1182.R8D1182, of: mr8d1182.r8d1182Of, line: mr8d1182.r8d1182Line, level: mr8d1182.r8d1182Level, is: mr8d1182.isR8D1182, ids: mr8d1182.r8d1182Ids },
  { key: 'r8d1183', cn: '勤俭情', table: mr8d1183.R8D1183, of: mr8d1183.r8d1183Of, line: mr8d1183.r8d1183Line, level: mr8d1183.r8d1183Level, is: mr8d1183.isR8D1183, ids: mr8d1183.r8d1183Ids },
  { key: 'r8d1184', cn: '朴素情', table: mr8d1184.R8D1184, of: mr8d1184.r8d1184Of, line: mr8d1184.r8d1184Line, level: mr8d1184.r8d1184Level, is: mr8d1184.isR8D1184, ids: mr8d1184.r8d1184Ids },
  { key: 'r8d1185', cn: '节俭情', table: mr8d1185.R8D1185, of: mr8d1185.r8d1185Of, line: mr8d1185.r8d1185Line, level: mr8d1185.r8d1185Level, is: mr8d1185.isR8D1185, ids: mr8d1185.r8d1185Ids },
  { key: 'r8d1186', cn: '节约情', table: mr8d1186.R8D1186, of: mr8d1186.r8d1186Of, line: mr8d1186.r8d1186Line, level: mr8d1186.r8d1186Level, is: mr8d1186.isR8D1186, ids: mr8d1186.r8d1186Ids },
  { key: 'r8d1187', cn: '廉洁情', table: mr8d1187.R8D1187, of: mr8d1187.r8d1187Of, line: mr8d1187.r8d1187Line, level: mr8d1187.r8d1187Level, is: mr8d1187.isR8D1187, ids: mr8d1187.r8d1187Ids },
  { key: 'r8d1188', cn: '清白情', table: mr8d1188.R8D1188, of: mr8d1188.r8d1188Of, line: mr8d1188.r8d1188Line, level: mr8d1188.r8d1188Level, is: mr8d1188.isR8D1188, ids: mr8d1188.r8d1188Ids },
  { key: 'r8d1189', cn: '守信情', table: mr8d1189.R8D1189, of: mr8d1189.r8d1189Of, line: mr8d1189.r8d1189Line, level: mr8d1189.r8d1189Level, is: mr8d1189.isR8D1189, ids: mr8d1189.r8d1189Ids },
  { key: 'r8d1190', cn: '守时情', table: mr8d1190.R8D1190, of: mr8d1190.r8d1190Of, line: mr8d1190.r8d1190Line, level: mr8d1190.r8d1190Level, is: mr8d1190.isR8D1190, ids: mr8d1190.r8d1190Ids },
  { key: 'r8d1191', cn: '负责情', table: mr8d1191.R8D1191, of: mr8d1191.r8d1191Of, line: mr8d1191.r8d1191Line, level: mr8d1191.r8d1191Level, is: mr8d1191.isR8D1191, ids: mr8d1191.r8d1191Ids },
  { key: 'r8d1192', cn: '担当情', table: mr8d1192.R8D1192, of: mr8d1192.r8d1192Of, line: mr8d1192.r8d1192Line, level: mr8d1192.r8d1192Level, is: mr8d1192.isR8D1192, ids: mr8d1192.r8d1192Ids },
  { key: 'r8d1193', cn: '无私情', table: mr8d1193.R8D1193, of: mr8d1193.r8d1193Of, line: mr8d1193.r8d1193Line, level: mr8d1193.r8d1193Level, is: mr8d1193.isR8D1193, ids: mr8d1193.r8d1193Ids },
  { key: 'r8d1194', cn: '慷慨情', table: mr8d1194.R8D1194, of: mr8d1194.r8d1194Of, line: mr8d1194.r8d1194Line, level: mr8d1194.r8d1194Level, is: mr8d1194.isR8D1194, ids: mr8d1194.r8d1194Ids },
  { key: 'r8d1195', cn: '大方情', table: mr8d1195.R8D1195, of: mr8d1195.r8d1195Of, line: mr8d1195.r8d1195Line, level: mr8d1195.r8d1195Level, is: mr8d1195.isR8D1195, ids: mr8d1195.r8d1195Ids },
  { key: 'r8d1196', cn: '专心情', table: mr8d1196.R8D1196, of: mr8d1196.r8d1196Of, line: mr8d1196.r8d1196Line, level: mr8d1196.r8d1196Level, is: mr8d1196.isR8D1196, ids: mr8d1196.r8d1196Ids },
  { key: 'r8d1197', cn: '恒心情', table: mr8d1197.R8D1197, of: mr8d1197.r8d1197Of, line: mr8d1197.r8d1197Line, level: mr8d1197.r8d1197Level, is: mr8d1197.isR8D1197, ids: mr8d1197.r8d1197Ids },
  { key: 'r8d1198', cn: '毅力情', table: mr8d1198.R8D1198, of: mr8d1198.r8d1198Of, line: mr8d1198.r8d1198Line, level: mr8d1198.r8d1198Level, is: mr8d1198.isR8D1198, ids: mr8d1198.r8d1198Ids },
  { key: 'r8d1199', cn: '机智情', table: mr8d1199.R8D1199, of: mr8d1199.r8d1199Of, line: mr8d1199.r8d1199Line, level: mr8d1199.r8d1199Level, is: mr8d1199.isR8D1199, ids: mr8d1199.r8d1199Ids },
  { key: 'r8d1200', cn: '灵巧情', table: mr8d1200.R8D1200, of: mr8d1200.r8d1200Of, line: mr8d1200.r8d1200Line, level: mr8d1200.r8d1200Level, is: mr8d1200.isR8D1200, ids: mr8d1200.r8d1200Ids },
  { key: 'r8d1201', cn: '聪慧意', table: mr8d1201.R8D1201, of: mr8d1201.r8d1201Of, line: mr8d1201.r8d1201Line, level: mr8d1201.r8d1201Level, is: mr8d1201.isR8D1201, ids: mr8d1201.r8d1201Ids },
  { key: 'r8d1202', cn: '睿智意', table: mr8d1202.R8D1202, of: mr8d1202.r8d1202Of, line: mr8d1202.r8d1202Line, level: mr8d1202.r8d1202Level, is: mr8d1202.isR8D1202, ids: mr8d1202.r8d1202Ids },
  { key: 'r8d1203', cn: '机敏意', table: mr8d1203.R8D1203, of: mr8d1203.r8d1203Of, line: mr8d1203.r8d1203Line, level: mr8d1203.r8d1203Level, is: mr8d1203.isR8D1203, ids: mr8d1203.r8d1203Ids },
  { key: 'r8d1204', cn: '伶俐意', table: mr8d1204.R8D1204, of: mr8d1204.r8d1204Of, line: mr8d1204.r8d1204Line, level: mr8d1204.r8d1204Level, is: mr8d1204.isR8D1204, ids: mr8d1204.r8d1204Ids },
  { key: 'r8d1205', cn: '敏锐意', table: mr8d1205.R8D1205, of: mr8d1205.r8d1205Of, line: mr8d1205.r8d1205Line, level: mr8d1205.r8d1205Level, is: mr8d1205.isR8D1205, ids: mr8d1205.r8d1205Ids },
  { key: 'r8d1206', cn: '果敢意', table: mr8d1206.R8D1206, of: mr8d1206.r8d1206Of, line: mr8d1206.r8d1206Line, level: mr8d1206.r8d1206Level, is: mr8d1206.isR8D1206, ids: mr8d1206.r8d1206Ids },
  { key: 'r8d1207', cn: '坚毅意', table: mr8d1207.R8D1207, of: mr8d1207.r8d1207Of, line: mr8d1207.r8d1207Line, level: mr8d1207.r8d1207Level, is: mr8d1207.isR8D1207, ids: mr8d1207.r8d1207Ids },
  { key: 'r8d1208', cn: '沉稳意', table: mr8d1208.R8D1208, of: mr8d1208.r8d1208Of, line: mr8d1208.r8d1208Line, level: mr8d1208.r8d1208Level, is: mr8d1208.isR8D1208, ids: mr8d1208.r8d1208Ids },
  { key: 'r8d1209', cn: '沉着意', table: mr8d1209.R8D1209, of: mr8d1209.r8d1209Of, line: mr8d1209.r8d1209Line, level: mr8d1209.r8d1209Level, is: mr8d1209.isR8D1209, ids: mr8d1209.r8d1209Ids },
  { key: 'r8d1210', cn: '冷静意', table: mr8d1210.R8D1210, of: mr8d1210.r8d1210Of, line: mr8d1210.r8d1210Line, level: mr8d1210.r8d1210Level, is: mr8d1210.isR8D1210, ids: mr8d1210.r8d1210Ids },
  { key: 'r8d1211', cn: '从容意', table: mr8d1211.R8D1211, of: mr8d1211.r8d1211Of, line: mr8d1211.r8d1211Line, level: mr8d1211.r8d1211Level, is: mr8d1211.isR8D1211, ids: mr8d1211.r8d1211Ids },
  { key: 'r8d1212', cn: '镇定意', table: mr8d1212.R8D1212, of: mr8d1212.r8d1212Of, line: mr8d1212.r8d1212Line, level: mr8d1212.r8d1212Level, is: mr8d1212.isR8D1212, ids: mr8d1212.r8d1212Ids },
  { key: 'r8d1213', cn: '果断意', table: mr8d1213.R8D1213, of: mr8d1213.r8d1213Of, line: mr8d1213.r8d1213Line, level: mr8d1213.r8d1213Level, is: mr8d1213.isR8D1213, ids: mr8d1213.r8d1213Ids },
  { key: 'r8d1214', cn: '决绝意', table: mr8d1214.R8D1214, of: mr8d1214.r8d1214Of, line: mr8d1214.r8d1214Line, level: mr8d1214.r8d1214Level, is: mr8d1214.isR8D1214, ids: mr8d1214.r8d1214Ids },
  { key: 'r8d1215', cn: '刚强意', table: mr8d1215.R8D1215, of: mr8d1215.r8d1215Of, line: mr8d1215.r8d1215Line, level: mr8d1215.r8d1215Level, is: mr8d1215.isR8D1215, ids: mr8d1215.r8d1215Ids },
  { key: 'r8d1216', cn: '倔强意', table: mr8d1216.R8D1216, of: mr8d1216.r8d1216Of, line: mr8d1216.r8d1216Line, level: mr8d1216.r8d1216Level, is: mr8d1216.isR8D1216, ids: mr8d1216.r8d1216Ids },
  { key: 'r8d1217', cn: '执着意', table: mr8d1217.R8D1217, of: mr8d1217.r8d1217Of, line: mr8d1217.r8d1217Line, level: mr8d1217.r8d1217Level, is: mr8d1217.isR8D1217, ids: mr8d1217.r8d1217Ids },
  { key: 'r8d1218', cn: '勤勉意', table: mr8d1218.R8D1218, of: mr8d1218.r8d1218Of, line: mr8d1218.r8d1218Line, level: mr8d1218.r8d1218Level, is: mr8d1218.isR8D1218, ids: mr8d1218.r8d1218Ids },
  { key: 'r8d1219', cn: '勤快意', table: mr8d1219.R8D1219, of: mr8d1219.r8d1219Of, line: mr8d1219.r8d1219Line, level: mr8d1219.r8d1219Level, is: mr8d1219.isR8D1219, ids: mr8d1219.r8d1219Ids },
  { key: 'r8d1220', cn: '刻苦意', table: mr8d1220.R8D1220, of: mr8d1220.r8d1220Of, line: mr8d1220.r8d1220Line, level: mr8d1220.r8d1220Level, is: mr8d1220.isR8D1220, ids: mr8d1220.r8d1220Ids },
  { key: 'r8d1221', cn: '认真意', table: mr8d1221.R8D1221, of: mr8d1221.r8d1221Of, line: mr8d1221.r8d1221Line, level: mr8d1221.r8d1221Level, is: mr8d1221.isR8D1221, ids: mr8d1221.r8d1221Ids },
  { key: 'r8d1222', cn: '严谨意', table: mr8d1222.R8D1222, of: mr8d1222.r8d1222Of, line: mr8d1222.r8d1222Line, level: mr8d1222.r8d1222Level, is: mr8d1222.isR8D1222, ids: mr8d1222.r8d1222Ids },
  { key: 'r8d1223', cn: '细致意', table: mr8d1223.R8D1223, of: mr8d1223.r8d1223Of, line: mr8d1223.r8d1223Line, level: mr8d1223.r8d1223Level, is: mr8d1223.isR8D1223, ids: mr8d1223.r8d1223Ids },
  { key: 'r8d1224', cn: '细心意', table: mr8d1224.R8D1224, of: mr8d1224.r8d1224Of, line: mr8d1224.r8d1224Line, level: mr8d1224.r8d1224Level, is: mr8d1224.isR8D1224, ids: mr8d1224.r8d1224Ids },
  { key: 'r8d1225', cn: '耐心意', table: mr8d1225.R8D1225, of: mr8d1225.r8d1225Of, line: mr8d1225.r8d1225Line, level: mr8d1225.r8d1225Level, is: mr8d1225.isR8D1225, ids: mr8d1225.r8d1225Ids },
  { key: 'r8d1226', cn: '踏实意', table: mr8d1226.R8D1226, of: mr8d1226.r8d1226Of, line: mr8d1226.r8d1226Line, level: mr8d1226.r8d1226Level, is: mr8d1226.isR8D1226, ids: mr8d1226.r8d1226Ids },
  { key: 'r8d1227', cn: '稳重意', table: mr8d1227.R8D1227, of: mr8d1227.r8d1227Of, line: mr8d1227.r8d1227Line, level: mr8d1227.r8d1227Level, is: mr8d1227.isR8D1227, ids: mr8d1227.r8d1227Ids },
  { key: 'r8d1228', cn: '老实意', table: mr8d1228.R8D1228, of: mr8d1228.r8d1228Of, line: mr8d1228.r8d1228Line, level: mr8d1228.r8d1228Level, is: mr8d1228.isR8D1228, ids: mr8d1228.r8d1228Ids },
  { key: 'r8d1229', cn: '忠厚意', table: mr8d1229.R8D1229, of: mr8d1229.r8d1229Of, line: mr8d1229.r8d1229Line, level: mr8d1229.r8d1229Level, is: mr8d1229.isR8D1229, ids: mr8d1229.r8d1229Ids },
  { key: 'r8d1230', cn: '诚恳意', table: mr8d1230.R8D1230, of: mr8d1230.r8d1230Of, line: mr8d1230.r8d1230Line, level: mr8d1230.r8d1230Level, is: mr8d1230.isR8D1230, ids: mr8d1230.r8d1230Ids },
  { key: 'r8d1231', cn: '热忱意', table: mr8d1231.R8D1231, of: mr8d1231.r8d1231Of, line: mr8d1231.r8d1231Line, level: mr8d1231.r8d1231Level, is: mr8d1231.isR8D1231, ids: mr8d1231.r8d1231Ids },
  { key: 'r8d1232', cn: '热情意', table: mr8d1232.R8D1232, of: mr8d1232.r8d1232Of, line: mr8d1232.r8d1232Line, level: mr8d1232.r8d1232Level, is: mr8d1232.isR8D1232, ids: mr8d1232.r8d1232Ids },
  { key: 'r8d1233', cn: '开朗意', table: mr8d1233.R8D1233, of: mr8d1233.r8d1233Of, line: mr8d1233.r8d1233Line, level: mr8d1233.r8d1233Level, is: mr8d1233.isR8D1233, ids: mr8d1233.r8d1233Ids },
  { key: 'r8d1234', cn: '乐观意', table: mr8d1234.R8D1234, of: mr8d1234.r8d1234Of, line: mr8d1234.r8d1234Line, level: mr8d1234.r8d1234Level, is: mr8d1234.isR8D1234, ids: mr8d1234.r8d1234Ids },
  { key: 'r8d1235', cn: '豁达意', table: mr8d1235.R8D1235, of: mr8d1235.r8d1235Of, line: mr8d1235.r8d1235Line, level: mr8d1235.r8d1235Level, is: mr8d1235.isR8D1235, ids: mr8d1235.r8d1235Ids },
  { key: 'r8d1236', cn: '大度意', table: mr8d1236.R8D1236, of: mr8d1236.r8d1236Of, line: mr8d1236.r8d1236Line, level: mr8d1236.r8d1236Level, is: mr8d1236.isR8D1236, ids: mr8d1236.r8d1236Ids },
  { key: 'r8d1237', cn: '宽容意', table: mr8d1237.R8D1237, of: mr8d1237.r8d1237Of, line: mr8d1237.r8d1237Line, level: mr8d1237.r8d1237Level, is: mr8d1237.isR8D1237, ids: mr8d1237.r8d1237Ids },
  { key: 'r8d1238', cn: '和善意', table: mr8d1238.R8D1238, of: mr8d1238.r8d1238Of, line: mr8d1238.r8d1238Line, level: mr8d1238.r8d1238Level, is: mr8d1238.isR8D1238, ids: mr8d1238.r8d1238Ids },
  { key: 'r8d1239', cn: '温和意', table: mr8d1239.R8D1239, of: mr8d1239.r8d1239Of, line: mr8d1239.r8d1239Line, level: mr8d1239.r8d1239Level, is: mr8d1239.isR8D1239, ids: mr8d1239.r8d1239Ids },
  { key: 'r8d1240', cn: '亲切意', table: mr8d1240.R8D1240, of: mr8d1240.r8d1240Of, line: mr8d1240.r8d1240Line, level: mr8d1240.r8d1240Level, is: mr8d1240.isR8D1240, ids: mr8d1240.r8d1240Ids },
  { key: 'r8d1241', cn: '谦逊意', table: mr8d1241.R8D1241, of: mr8d1241.r8d1241Of, line: mr8d1241.r8d1241Line, level: mr8d1241.r8d1241Level, is: mr8d1241.isR8D1241, ids: mr8d1241.r8d1241Ids },
  { key: 'r8d1242', cn: '虚心意', table: mr8d1242.R8D1242, of: mr8d1242.r8d1242Of, line: mr8d1242.r8d1242Line, level: mr8d1242.r8d1242Level, is: mr8d1242.isR8D1242, ids: mr8d1242.r8d1242Ids },
  { key: 'r8d1243', cn: '谨慎意', table: mr8d1243.R8D1243, of: mr8d1243.r8d1243Of, line: mr8d1243.r8d1243Line, level: mr8d1243.r8d1243Level, is: mr8d1243.isR8D1243, ids: mr8d1243.r8d1243Ids },
  { key: 'r8d1244', cn: '小心意', table: mr8d1244.R8D1244, of: mr8d1244.r8d1244Of, line: mr8d1244.r8d1244Line, level: mr8d1244.r8d1244Level, is: mr8d1244.isR8D1244, ids: mr8d1244.r8d1244Ids },
  { key: 'r8d1245', cn: '警觉意', table: mr8d1245.R8D1245, of: mr8d1245.r8d1245Of, line: mr8d1245.r8d1245Line, level: mr8d1245.r8d1245Level, is: mr8d1245.isR8D1245, ids: mr8d1245.r8d1245Ids },
  { key: 'r8d1246', cn: '机警意', table: mr8d1246.R8D1246, of: mr8d1246.r8d1246Of, line: mr8d1246.r8d1246Line, level: mr8d1246.r8d1246Level, is: mr8d1246.isR8D1246, ids: mr8d1246.r8d1246Ids },
  { key: 'r8d1247', cn: '精明意', table: mr8d1247.R8D1247, of: mr8d1247.r8d1247Of, line: mr8d1247.r8d1247Line, level: mr8d1247.r8d1247Level, is: mr8d1247.isR8D1247, ids: mr8d1247.r8d1247Ids },
  { key: 'r8d1248', cn: '老练意', table: mr8d1248.R8D1248, of: mr8d1248.r8d1248Of, line: mr8d1248.r8d1248Line, level: mr8d1248.r8d1248Level, is: mr8d1248.isR8D1248, ids: mr8d1248.r8d1248Ids },
  { key: 'r8d1249', cn: '圆滑意', table: mr8d1249.R8D1249, of: mr8d1249.r8d1249Of, line: mr8d1249.r8d1249Line, level: mr8d1249.r8d1249Level, is: mr8d1249.isR8D1249, ids: mr8d1249.r8d1249Ids },
  { key: 'r8d1250', cn: '世故意', table: mr8d1250.R8D1250, of: mr8d1250.r8d1250Of, line: mr8d1250.r8d1250Line, level: mr8d1250.r8d1250Level, is: mr8d1250.isR8D1250, ids: mr8d1250.r8d1250Ids },
  { key: 'r8d1251', cn: '正直意', table: mr8d1251.R8D1251, of: mr8d1251.r8d1251Of, line: mr8d1251.r8d1251Line, level: mr8d1251.r8d1251Level, is: mr8d1251.isR8D1251, ids: mr8d1251.r8d1251Ids },
  { key: 'r8d1252', cn: '耿直意', table: mr8d1252.R8D1252, of: mr8d1252.r8d1252Of, line: mr8d1252.r8d1252Line, level: mr8d1252.r8d1252Level, is: mr8d1252.isR8D1252, ids: mr8d1252.r8d1252Ids },
  { key: 'r8d1253', cn: '刚直意', table: mr8d1253.R8D1253, of: mr8d1253.r8d1253Of, line: mr8d1253.r8d1253Line, level: mr8d1253.r8d1253Level, is: mr8d1253.isR8D1253, ids: mr8d1253.r8d1253Ids },
  { key: 'r8d1254', cn: '仗义意', table: mr8d1254.R8D1254, of: mr8d1254.r8d1254Of, line: mr8d1254.r8d1254Line, level: mr8d1254.r8d1254Level, is: mr8d1254.isR8D1254, ids: mr8d1254.r8d1254Ids },
  { key: 'r8d1255', cn: '侠义意', table: mr8d1255.R8D1255, of: mr8d1255.r8d1255Of, line: mr8d1255.r8d1255Line, level: mr8d1255.r8d1255Level, is: mr8d1255.isR8D1255, ids: mr8d1255.r8d1255Ids },
  { key: 'r8d1256', cn: '仁厚意', table: mr8d1256.R8D1256, of: mr8d1256.r8d1256Of, line: mr8d1256.r8d1256Line, level: mr8d1256.r8d1256Level, is: mr8d1256.isR8D1256, ids: mr8d1256.r8d1256Ids },
  { key: 'r8d1257', cn: '慈悲意', table: mr8d1257.R8D1257, of: mr8d1257.r8d1257Of, line: mr8d1257.r8d1257Line, level: mr8d1257.r8d1257Level, is: mr8d1257.isR8D1257, ids: mr8d1257.r8d1257Ids },
  { key: 'r8d1258', cn: '善良意', table: mr8d1258.R8D1258, of: mr8d1258.r8d1258Of, line: mr8d1258.r8d1258Line, level: mr8d1258.r8d1258Level, is: mr8d1258.isR8D1258, ids: mr8d1258.r8d1258Ids },
  { key: 'r8d1259', cn: '纯真意', table: mr8d1259.R8D1259, of: mr8d1259.r8d1259Of, line: mr8d1259.r8d1259Line, level: mr8d1259.r8d1259Level, is: mr8d1259.isR8D1259, ids: mr8d1259.r8d1259Ids },
  { key: 'r8d1260', cn: '朴实意', table: mr8d1260.R8D1260, of: mr8d1260.r8d1260Of, line: mr8d1260.r8d1260Line, level: mr8d1260.r8d1260Level, is: mr8d1260.isR8D1260, ids: mr8d1260.r8d1260Ids },
  { key: 'r8d1261', cn: '幽默意', table: mr8d1261.R8D1261, of: mr8d1261.r8d1261Of, line: mr8d1261.r8d1261Line, level: mr8d1261.r8d1261Level, is: mr8d1261.isR8D1261, ids: mr8d1261.r8d1261Ids },
  { key: 'r8d1262', cn: '诙谐意', table: mr8d1262.R8D1262, of: mr8d1262.r8d1262Of, line: mr8d1262.r8d1262Line, level: mr8d1262.r8d1262Level, is: mr8d1262.isR8D1262, ids: mr8d1262.r8d1262Ids },
  { key: 'r8d1263', cn: '风趣意', table: mr8d1263.R8D1263, of: mr8d1263.r8d1263Of, line: mr8d1263.r8d1263Line, level: mr8d1263.r8d1263Level, is: mr8d1263.isR8D1263, ids: mr8d1263.r8d1263Ids },
  { key: 'r8d1264', cn: '滑稽意', table: mr8d1264.R8D1264, of: mr8d1264.r8d1264Of, line: mr8d1264.r8d1264Line, level: mr8d1264.r8d1264Level, is: mr8d1264.isR8D1264, ids: mr8d1264.r8d1264Ids },
  { key: 'r8d1265', cn: '自信意', table: mr8d1265.R8D1265, of: mr8d1265.r8d1265Of, line: mr8d1265.r8d1265Line, level: mr8d1265.r8d1265Level, is: mr8d1265.isR8D1265, ids: mr8d1265.r8d1265Ids },
  { key: 'r8d1266', cn: '自强意', table: mr8d1266.R8D1266, of: mr8d1266.r8d1266Of, line: mr8d1266.r8d1266Line, level: mr8d1266.r8d1266Level, is: mr8d1266.isR8D1266, ids: mr8d1266.r8d1266Ids },
  { key: 'r8d1267', cn: '自立意', table: mr8d1267.R8D1267, of: mr8d1267.r8d1267Of, line: mr8d1267.r8d1267Line, level: mr8d1267.r8d1267Level, is: mr8d1267.isR8D1267, ids: mr8d1267.r8d1267Ids },
  { key: 'r8d1268', cn: '勇猛意', table: mr8d1268.R8D1268, of: mr8d1268.r8d1268Of, line: mr8d1268.r8d1268Line, level: mr8d1268.r8d1268Level, is: mr8d1268.isR8D1268, ids: mr8d1268.r8d1268Ids },
  { key: 'r8d1269', cn: '英勇意', table: mr8d1269.R8D1269, of: mr8d1269.r8d1269Of, line: mr8d1269.r8d1269Line, level: mr8d1269.r8d1269Level, is: mr8d1269.isR8D1269, ids: mr8d1269.r8d1269Ids },
  { key: 'r8d1270', cn: '无畏意', table: mr8d1270.R8D1270, of: mr8d1270.r8d1270Of, line: mr8d1270.r8d1270Line, level: mr8d1270.r8d1270Level, is: mr8d1270.isR8D1270, ids: mr8d1270.r8d1270Ids },
  { key: 'r8d1271', cn: '大胆意', table: mr8d1271.R8D1271, of: mr8d1271.r8d1271Of, line: mr8d1271.r8d1271Line, level: mr8d1271.r8d1271Level, is: mr8d1271.isR8D1271, ids: mr8d1271.r8d1271Ids },
  { key: 'r8d1272', cn: '豪爽意', table: mr8d1272.R8D1272, of: mr8d1272.r8d1272Of, line: mr8d1272.r8d1272Line, level: mr8d1272.r8d1272Level, is: mr8d1272.isR8D1272, ids: mr8d1272.r8d1272Ids },
  { key: 'r8d1273', cn: '豪迈意', table: mr8d1273.R8D1273, of: mr8d1273.r8d1273Of, line: mr8d1273.r8d1273Line, level: mr8d1273.r8d1273Level, is: mr8d1273.isR8D1273, ids: mr8d1273.r8d1273Ids },
  { key: 'r8d1274', cn: '粗犷意', table: mr8d1274.R8D1274, of: mr8d1274.r8d1274Of, line: mr8d1274.r8d1274Line, level: mr8d1274.r8d1274Level, is: mr8d1274.isR8D1274, ids: mr8d1274.r8d1274Ids },
  { key: 'r8d1275', cn: '豪放意', table: mr8d1275.R8D1275, of: mr8d1275.r8d1275Of, line: mr8d1275.r8d1275Line, level: mr8d1275.r8d1275Level, is: mr8d1275.isR8D1275, ids: mr8d1275.r8d1275Ids },
  { key: 'r8d1276', cn: '直率意', table: mr8d1276.R8D1276, of: mr8d1276.r8d1276Of, line: mr8d1276.r8d1276Line, level: mr8d1276.r8d1276Level, is: mr8d1276.isR8D1276, ids: mr8d1276.r8d1276Ids },
  { key: 'r8d1277', cn: '坦率意', table: mr8d1277.R8D1277, of: mr8d1277.r8d1277Of, line: mr8d1277.r8d1277Line, level: mr8d1277.r8d1277Level, is: mr8d1277.isR8D1277, ids: mr8d1277.r8d1277Ids },
  { key: 'r8d1278', cn: '真诚意', table: mr8d1278.R8D1278, of: mr8d1278.r8d1278Of, line: mr8d1278.r8d1278Line, level: mr8d1278.r8d1278Level, is: mr8d1278.isR8D1278, ids: mr8d1278.r8d1278Ids },
  { key: 'r8d1279', cn: '细腻意', table: mr8d1279.R8D1279, of: mr8d1279.r8d1279Of, line: mr8d1279.r8d1279Line, level: mr8d1279.r8d1279Level, is: mr8d1279.isR8D1279, ids: mr8d1279.r8d1279Ids },
  { key: 'r8d1280', cn: '温柔意', table: mr8d1280.R8D1280, of: mr8d1280.r8d1280Of, line: mr8d1280.r8d1280Line, level: mr8d1280.r8d1280Level, is: mr8d1280.isR8D1280, ids: mr8d1280.r8d1280Ids },
  { key: 'r8d1281', cn: '体贴意', table: mr8d1281.R8D1281, of: mr8d1281.r8d1281Of, line: mr8d1281.r8d1281Line, level: mr8d1281.r8d1281Level, is: mr8d1281.isR8D1281, ids: mr8d1281.r8d1281Ids },
  { key: 'r8d1282', cn: '周到意', table: mr8d1282.R8D1282, of: mr8d1282.r8d1282Of, line: mr8d1282.r8d1282Line, level: mr8d1282.r8d1282Level, is: mr8d1282.isR8D1282, ids: mr8d1282.r8d1282Ids },
  { key: 'r8d1283', cn: '勤俭意', table: mr8d1283.R8D1283, of: mr8d1283.r8d1283Of, line: mr8d1283.r8d1283Line, level: mr8d1283.r8d1283Level, is: mr8d1283.isR8D1283, ids: mr8d1283.r8d1283Ids },
  { key: 'r8d1284', cn: '朴素意', table: mr8d1284.R8D1284, of: mr8d1284.r8d1284Of, line: mr8d1284.r8d1284Line, level: mr8d1284.r8d1284Level, is: mr8d1284.isR8D1284, ids: mr8d1284.r8d1284Ids },
  { key: 'r8d1285', cn: '节俭意', table: mr8d1285.R8D1285, of: mr8d1285.r8d1285Of, line: mr8d1285.r8d1285Line, level: mr8d1285.r8d1285Level, is: mr8d1285.isR8D1285, ids: mr8d1285.r8d1285Ids },
  { key: 'r8d1286', cn: '节约意', table: mr8d1286.R8D1286, of: mr8d1286.r8d1286Of, line: mr8d1286.r8d1286Line, level: mr8d1286.r8d1286Level, is: mr8d1286.isR8D1286, ids: mr8d1286.r8d1286Ids },
  { key: 'r8d1287', cn: '廉洁意', table: mr8d1287.R8D1287, of: mr8d1287.r8d1287Of, line: mr8d1287.r8d1287Line, level: mr8d1287.r8d1287Level, is: mr8d1287.isR8D1287, ids: mr8d1287.r8d1287Ids },
  { key: 'r8d1288', cn: '清白意', table: mr8d1288.R8D1288, of: mr8d1288.r8d1288Of, line: mr8d1288.r8d1288Line, level: mr8d1288.r8d1288Level, is: mr8d1288.isR8D1288, ids: mr8d1288.r8d1288Ids },
  { key: 'r8d1289', cn: '守信意', table: mr8d1289.R8D1289, of: mr8d1289.r8d1289Of, line: mr8d1289.r8d1289Line, level: mr8d1289.r8d1289Level, is: mr8d1289.isR8D1289, ids: mr8d1289.r8d1289Ids },
  { key: 'r8d1290', cn: '守时意', table: mr8d1290.R8D1290, of: mr8d1290.r8d1290Of, line: mr8d1290.r8d1290Line, level: mr8d1290.r8d1290Level, is: mr8d1290.isR8D1290, ids: mr8d1290.r8d1290Ids },
  { key: 'r8d1291', cn: '负责意', table: mr8d1291.R8D1291, of: mr8d1291.r8d1291Of, line: mr8d1291.r8d1291Line, level: mr8d1291.r8d1291Level, is: mr8d1291.isR8D1291, ids: mr8d1291.r8d1291Ids },
  { key: 'r8d1292', cn: '担当意', table: mr8d1292.R8D1292, of: mr8d1292.r8d1292Of, line: mr8d1292.r8d1292Line, level: mr8d1292.r8d1292Level, is: mr8d1292.isR8D1292, ids: mr8d1292.r8d1292Ids },
  { key: 'r8d1293', cn: '无私意', table: mr8d1293.R8D1293, of: mr8d1293.r8d1293Of, line: mr8d1293.r8d1293Line, level: mr8d1293.r8d1293Level, is: mr8d1293.isR8D1293, ids: mr8d1293.r8d1293Ids },
  { key: 'r8d1294', cn: '慷慨意', table: mr8d1294.R8D1294, of: mr8d1294.r8d1294Of, line: mr8d1294.r8d1294Line, level: mr8d1294.r8d1294Level, is: mr8d1294.isR8D1294, ids: mr8d1294.r8d1294Ids },
  { key: 'r8d1295', cn: '大方意', table: mr8d1295.R8D1295, of: mr8d1295.r8d1295Of, line: mr8d1295.r8d1295Line, level: mr8d1295.r8d1295Level, is: mr8d1295.isR8D1295, ids: mr8d1295.r8d1295Ids },
  { key: 'r8d1296', cn: '专心意', table: mr8d1296.R8D1296, of: mr8d1296.r8d1296Of, line: mr8d1296.r8d1296Line, level: mr8d1296.r8d1296Level, is: mr8d1296.isR8D1296, ids: mr8d1296.r8d1296Ids },
  { key: 'r8d1297', cn: '恒心意', table: mr8d1297.R8D1297, of: mr8d1297.r8d1297Of, line: mr8d1297.r8d1297Line, level: mr8d1297.r8d1297Level, is: mr8d1297.isR8D1297, ids: mr8d1297.r8d1297Ids },
  { key: 'r8d1298', cn: '毅力意', table: mr8d1298.R8D1298, of: mr8d1298.r8d1298Of, line: mr8d1298.r8d1298Line, level: mr8d1298.r8d1298Level, is: mr8d1298.isR8D1298, ids: mr8d1298.r8d1298Ids },
  { key: 'r8d1299', cn: '机智意', table: mr8d1299.R8D1299, of: mr8d1299.r8d1299Of, line: mr8d1299.r8d1299Line, level: mr8d1299.r8d1299Level, is: mr8d1299.isR8D1299, ids: mr8d1299.r8d1299Ids },
  { key: 'r8d1300', cn: '灵巧意', table: mr8d1300.R8D1300, of: mr8d1300.r8d1300Of, line: mr8d1300.r8d1300Line, level: mr8d1300.r8d1300Level, is: mr8d1300.isR8D1300, ids: mr8d1300.r8d1300Ids },
  { key: 'r8d1301', cn: '聪慧念', table: mr8d1301.R8D1301, of: mr8d1301.r8d1301Of, line: mr8d1301.r8d1301Line, level: mr8d1301.r8d1301Level, is: mr8d1301.isR8D1301, ids: mr8d1301.r8d1301Ids },
  { key: 'r8d1302', cn: '睿智念', table: mr8d1302.R8D1302, of: mr8d1302.r8d1302Of, line: mr8d1302.r8d1302Line, level: mr8d1302.r8d1302Level, is: mr8d1302.isR8D1302, ids: mr8d1302.r8d1302Ids },
  { key: 'r8d1303', cn: '机敏念', table: mr8d1303.R8D1303, of: mr8d1303.r8d1303Of, line: mr8d1303.r8d1303Line, level: mr8d1303.r8d1303Level, is: mr8d1303.isR8D1303, ids: mr8d1303.r8d1303Ids },
  { key: 'r8d1304', cn: '伶俐念', table: mr8d1304.R8D1304, of: mr8d1304.r8d1304Of, line: mr8d1304.r8d1304Line, level: mr8d1304.r8d1304Level, is: mr8d1304.isR8D1304, ids: mr8d1304.r8d1304Ids },
  { key: 'r8d1305', cn: '敏锐念', table: mr8d1305.R8D1305, of: mr8d1305.r8d1305Of, line: mr8d1305.r8d1305Line, level: mr8d1305.r8d1305Level, is: mr8d1305.isR8D1305, ids: mr8d1305.r8d1305Ids },
  { key: 'r8d1306', cn: '果敢念', table: mr8d1306.R8D1306, of: mr8d1306.r8d1306Of, line: mr8d1306.r8d1306Line, level: mr8d1306.r8d1306Level, is: mr8d1306.isR8D1306, ids: mr8d1306.r8d1306Ids },
  { key: 'r8d1307', cn: '坚毅念', table: mr8d1307.R8D1307, of: mr8d1307.r8d1307Of, line: mr8d1307.r8d1307Line, level: mr8d1307.r8d1307Level, is: mr8d1307.isR8D1307, ids: mr8d1307.r8d1307Ids },
  { key: 'r8d1308', cn: '沉稳念', table: mr8d1308.R8D1308, of: mr8d1308.r8d1308Of, line: mr8d1308.r8d1308Line, level: mr8d1308.r8d1308Level, is: mr8d1308.isR8D1308, ids: mr8d1308.r8d1308Ids },
  { key: 'r8d1309', cn: '沉着念', table: mr8d1309.R8D1309, of: mr8d1309.r8d1309Of, line: mr8d1309.r8d1309Line, level: mr8d1309.r8d1309Level, is: mr8d1309.isR8D1309, ids: mr8d1309.r8d1309Ids },
  { key: 'r8d1310', cn: '冷静念', table: mr8d1310.R8D1310, of: mr8d1310.r8d1310Of, line: mr8d1310.r8d1310Line, level: mr8d1310.r8d1310Level, is: mr8d1310.isR8D1310, ids: mr8d1310.r8d1310Ids },
  { key: 'r8d1311', cn: '从容念', table: mr8d1311.R8D1311, of: mr8d1311.r8d1311Of, line: mr8d1311.r8d1311Line, level: mr8d1311.r8d1311Level, is: mr8d1311.isR8D1311, ids: mr8d1311.r8d1311Ids },
  { key: 'r8d1312', cn: '镇定念', table: mr8d1312.R8D1312, of: mr8d1312.r8d1312Of, line: mr8d1312.r8d1312Line, level: mr8d1312.r8d1312Level, is: mr8d1312.isR8D1312, ids: mr8d1312.r8d1312Ids },
  { key: 'r8d1313', cn: '果断念', table: mr8d1313.R8D1313, of: mr8d1313.r8d1313Of, line: mr8d1313.r8d1313Line, level: mr8d1313.r8d1313Level, is: mr8d1313.isR8D1313, ids: mr8d1313.r8d1313Ids },
  { key: 'r8d1314', cn: '决绝念', table: mr8d1314.R8D1314, of: mr8d1314.r8d1314Of, line: mr8d1314.r8d1314Line, level: mr8d1314.r8d1314Level, is: mr8d1314.isR8D1314, ids: mr8d1314.r8d1314Ids },
  { key: 'r8d1315', cn: '刚强念', table: mr8d1315.R8D1315, of: mr8d1315.r8d1315Of, line: mr8d1315.r8d1315Line, level: mr8d1315.r8d1315Level, is: mr8d1315.isR8D1315, ids: mr8d1315.r8d1315Ids },
  { key: 'r8d1316', cn: '倔强念', table: mr8d1316.R8D1316, of: mr8d1316.r8d1316Of, line: mr8d1316.r8d1316Line, level: mr8d1316.r8d1316Level, is: mr8d1316.isR8D1316, ids: mr8d1316.r8d1316Ids },
  { key: 'r8d1317', cn: '执着念', table: mr8d1317.R8D1317, of: mr8d1317.r8d1317Of, line: mr8d1317.r8d1317Line, level: mr8d1317.r8d1317Level, is: mr8d1317.isR8D1317, ids: mr8d1317.r8d1317Ids },
  { key: 'r8d1318', cn: '勤勉念', table: mr8d1318.R8D1318, of: mr8d1318.r8d1318Of, line: mr8d1318.r8d1318Line, level: mr8d1318.r8d1318Level, is: mr8d1318.isR8D1318, ids: mr8d1318.r8d1318Ids },
  { key: 'r8d1319', cn: '勤快念', table: mr8d1319.R8D1319, of: mr8d1319.r8d1319Of, line: mr8d1319.r8d1319Line, level: mr8d1319.r8d1319Level, is: mr8d1319.isR8D1319, ids: mr8d1319.r8d1319Ids },
  { key: 'r8d1320', cn: '刻苦念', table: mr8d1320.R8D1320, of: mr8d1320.r8d1320Of, line: mr8d1320.r8d1320Line, level: mr8d1320.r8d1320Level, is: mr8d1320.isR8D1320, ids: mr8d1320.r8d1320Ids },
  { key: 'r8d1321', cn: '认真念', table: mr8d1321.R8D1321, of: mr8d1321.r8d1321Of, line: mr8d1321.r8d1321Line, level: mr8d1321.r8d1321Level, is: mr8d1321.isR8D1321, ids: mr8d1321.r8d1321Ids },
  { key: 'r8d1322', cn: '严谨念', table: mr8d1322.R8D1322, of: mr8d1322.r8d1322Of, line: mr8d1322.r8d1322Line, level: mr8d1322.r8d1322Level, is: mr8d1322.isR8D1322, ids: mr8d1322.r8d1322Ids },
  { key: 'r8d1323', cn: '细致念', table: mr8d1323.R8D1323, of: mr8d1323.r8d1323Of, line: mr8d1323.r8d1323Line, level: mr8d1323.r8d1323Level, is: mr8d1323.isR8D1323, ids: mr8d1323.r8d1323Ids },
  { key: 'r8d1324', cn: '细心念', table: mr8d1324.R8D1324, of: mr8d1324.r8d1324Of, line: mr8d1324.r8d1324Line, level: mr8d1324.r8d1324Level, is: mr8d1324.isR8D1324, ids: mr8d1324.r8d1324Ids },
  { key: 'r8d1325', cn: '耐心念', table: mr8d1325.R8D1325, of: mr8d1325.r8d1325Of, line: mr8d1325.r8d1325Line, level: mr8d1325.r8d1325Level, is: mr8d1325.isR8D1325, ids: mr8d1325.r8d1325Ids },
  { key: 'r8d1326', cn: '踏实念', table: mr8d1326.R8D1326, of: mr8d1326.r8d1326Of, line: mr8d1326.r8d1326Line, level: mr8d1326.r8d1326Level, is: mr8d1326.isR8D1326, ids: mr8d1326.r8d1326Ids },
  { key: 'r8d1327', cn: '稳重念', table: mr8d1327.R8D1327, of: mr8d1327.r8d1327Of, line: mr8d1327.r8d1327Line, level: mr8d1327.r8d1327Level, is: mr8d1327.isR8D1327, ids: mr8d1327.r8d1327Ids },
  { key: 'r8d1328', cn: '老实念', table: mr8d1328.R8D1328, of: mr8d1328.r8d1328Of, line: mr8d1328.r8d1328Line, level: mr8d1328.r8d1328Level, is: mr8d1328.isR8D1328, ids: mr8d1328.r8d1328Ids },
  { key: 'r8d1329', cn: '忠厚念', table: mr8d1329.R8D1329, of: mr8d1329.r8d1329Of, line: mr8d1329.r8d1329Line, level: mr8d1329.r8d1329Level, is: mr8d1329.isR8D1329, ids: mr8d1329.r8d1329Ids },
  { key: 'r8d1330', cn: '诚恳念', table: mr8d1330.R8D1330, of: mr8d1330.r8d1330Of, line: mr8d1330.r8d1330Line, level: mr8d1330.r8d1330Level, is: mr8d1330.isR8D1330, ids: mr8d1330.r8d1330Ids },
  { key: 'r8d1331', cn: '热忱念', table: mr8d1331.R8D1331, of: mr8d1331.r8d1331Of, line: mr8d1331.r8d1331Line, level: mr8d1331.r8d1331Level, is: mr8d1331.isR8D1331, ids: mr8d1331.r8d1331Ids },
  { key: 'r8d1332', cn: '热情念', table: mr8d1332.R8D1332, of: mr8d1332.r8d1332Of, line: mr8d1332.r8d1332Line, level: mr8d1332.r8d1332Level, is: mr8d1332.isR8D1332, ids: mr8d1332.r8d1332Ids },
  { key: 'r8d1333', cn: '开朗念', table: mr8d1333.R8D1333, of: mr8d1333.r8d1333Of, line: mr8d1333.r8d1333Line, level: mr8d1333.r8d1333Level, is: mr8d1333.isR8D1333, ids: mr8d1333.r8d1333Ids },
  { key: 'r8d1334', cn: '乐观念', table: mr8d1334.R8D1334, of: mr8d1334.r8d1334Of, line: mr8d1334.r8d1334Line, level: mr8d1334.r8d1334Level, is: mr8d1334.isR8D1334, ids: mr8d1334.r8d1334Ids },
  { key: 'r8d1335', cn: '豁达念', table: mr8d1335.R8D1335, of: mr8d1335.r8d1335Of, line: mr8d1335.r8d1335Line, level: mr8d1335.r8d1335Level, is: mr8d1335.isR8D1335, ids: mr8d1335.r8d1335Ids },
  { key: 'r8d1336', cn: '大度念', table: mr8d1336.R8D1336, of: mr8d1336.r8d1336Of, line: mr8d1336.r8d1336Line, level: mr8d1336.r8d1336Level, is: mr8d1336.isR8D1336, ids: mr8d1336.r8d1336Ids },
  { key: 'r8d1337', cn: '宽容念', table: mr8d1337.R8D1337, of: mr8d1337.r8d1337Of, line: mr8d1337.r8d1337Line, level: mr8d1337.r8d1337Level, is: mr8d1337.isR8D1337, ids: mr8d1337.r8d1337Ids },
  { key: 'r8d1338', cn: '和善念', table: mr8d1338.R8D1338, of: mr8d1338.r8d1338Of, line: mr8d1338.r8d1338Line, level: mr8d1338.r8d1338Level, is: mr8d1338.isR8D1338, ids: mr8d1338.r8d1338Ids },
  { key: 'r8d1339', cn: '温和念', table: mr8d1339.R8D1339, of: mr8d1339.r8d1339Of, line: mr8d1339.r8d1339Line, level: mr8d1339.r8d1339Level, is: mr8d1339.isR8D1339, ids: mr8d1339.r8d1339Ids },
  { key: 'r8d1340', cn: '亲切念', table: mr8d1340.R8D1340, of: mr8d1340.r8d1340Of, line: mr8d1340.r8d1340Line, level: mr8d1340.r8d1340Level, is: mr8d1340.isR8D1340, ids: mr8d1340.r8d1340Ids },
  { key: 'r8d1341', cn: '谦逊念', table: mr8d1341.R8D1341, of: mr8d1341.r8d1341Of, line: mr8d1341.r8d1341Line, level: mr8d1341.r8d1341Level, is: mr8d1341.isR8D1341, ids: mr8d1341.r8d1341Ids },
  { key: 'r8d1342', cn: '虚心念', table: mr8d1342.R8D1342, of: mr8d1342.r8d1342Of, line: mr8d1342.r8d1342Line, level: mr8d1342.r8d1342Level, is: mr8d1342.isR8D1342, ids: mr8d1342.r8d1342Ids },
  { key: 'r8d1343', cn: '谨慎念', table: mr8d1343.R8D1343, of: mr8d1343.r8d1343Of, line: mr8d1343.r8d1343Line, level: mr8d1343.r8d1343Level, is: mr8d1343.isR8D1343, ids: mr8d1343.r8d1343Ids },
  { key: 'r8d1344', cn: '小心念', table: mr8d1344.R8D1344, of: mr8d1344.r8d1344Of, line: mr8d1344.r8d1344Line, level: mr8d1344.r8d1344Level, is: mr8d1344.isR8D1344, ids: mr8d1344.r8d1344Ids },
  { key: 'r8d1345', cn: '警觉念', table: mr8d1345.R8D1345, of: mr8d1345.r8d1345Of, line: mr8d1345.r8d1345Line, level: mr8d1345.r8d1345Level, is: mr8d1345.isR8D1345, ids: mr8d1345.r8d1345Ids },
  { key: 'r8d1346', cn: '机警念', table: mr8d1346.R8D1346, of: mr8d1346.r8d1346Of, line: mr8d1346.r8d1346Line, level: mr8d1346.r8d1346Level, is: mr8d1346.isR8D1346, ids: mr8d1346.r8d1346Ids },
  { key: 'r8d1347', cn: '精明念', table: mr8d1347.R8D1347, of: mr8d1347.r8d1347Of, line: mr8d1347.r8d1347Line, level: mr8d1347.r8d1347Level, is: mr8d1347.isR8D1347, ids: mr8d1347.r8d1347Ids },
  { key: 'r8d1348', cn: '老练念', table: mr8d1348.R8D1348, of: mr8d1348.r8d1348Of, line: mr8d1348.r8d1348Line, level: mr8d1348.r8d1348Level, is: mr8d1348.isR8D1348, ids: mr8d1348.r8d1348Ids },
  { key: 'r8d1349', cn: '圆滑念', table: mr8d1349.R8D1349, of: mr8d1349.r8d1349Of, line: mr8d1349.r8d1349Line, level: mr8d1349.r8d1349Level, is: mr8d1349.isR8D1349, ids: mr8d1349.r8d1349Ids },
  { key: 'r8d1350', cn: '世故念', table: mr8d1350.R8D1350, of: mr8d1350.r8d1350Of, line: mr8d1350.r8d1350Line, level: mr8d1350.r8d1350Level, is: mr8d1350.isR8D1350, ids: mr8d1350.r8d1350Ids },
  { key: 'r8d1351', cn: '正直念', table: mr8d1351.R8D1351, of: mr8d1351.r8d1351Of, line: mr8d1351.r8d1351Line, level: mr8d1351.r8d1351Level, is: mr8d1351.isR8D1351, ids: mr8d1351.r8d1351Ids },
  { key: 'r8d1352', cn: '耿直念', table: mr8d1352.R8D1352, of: mr8d1352.r8d1352Of, line: mr8d1352.r8d1352Line, level: mr8d1352.r8d1352Level, is: mr8d1352.isR8D1352, ids: mr8d1352.r8d1352Ids },
  { key: 'r8d1353', cn: '刚直念', table: mr8d1353.R8D1353, of: mr8d1353.r8d1353Of, line: mr8d1353.r8d1353Line, level: mr8d1353.r8d1353Level, is: mr8d1353.isR8D1353, ids: mr8d1353.r8d1353Ids },
  { key: 'r8d1354', cn: '仗义念', table: mr8d1354.R8D1354, of: mr8d1354.r8d1354Of, line: mr8d1354.r8d1354Line, level: mr8d1354.r8d1354Level, is: mr8d1354.isR8D1354, ids: mr8d1354.r8d1354Ids },
  { key: 'r8d1355', cn: '侠义念', table: mr8d1355.R8D1355, of: mr8d1355.r8d1355Of, line: mr8d1355.r8d1355Line, level: mr8d1355.r8d1355Level, is: mr8d1355.isR8D1355, ids: mr8d1355.r8d1355Ids },
  { key: 'r8d1356', cn: '仁厚念', table: mr8d1356.R8D1356, of: mr8d1356.r8d1356Of, line: mr8d1356.r8d1356Line, level: mr8d1356.r8d1356Level, is: mr8d1356.isR8D1356, ids: mr8d1356.r8d1356Ids },
  { key: 'r8d1357', cn: '慈悲念', table: mr8d1357.R8D1357, of: mr8d1357.r8d1357Of, line: mr8d1357.r8d1357Line, level: mr8d1357.r8d1357Level, is: mr8d1357.isR8D1357, ids: mr8d1357.r8d1357Ids },
  { key: 'r8d1358', cn: '善良念', table: mr8d1358.R8D1358, of: mr8d1358.r8d1358Of, line: mr8d1358.r8d1358Line, level: mr8d1358.r8d1358Level, is: mr8d1358.isR8D1358, ids: mr8d1358.r8d1358Ids },
  { key: 'r8d1359', cn: '纯真念', table: mr8d1359.R8D1359, of: mr8d1359.r8d1359Of, line: mr8d1359.r8d1359Line, level: mr8d1359.r8d1359Level, is: mr8d1359.isR8D1359, ids: mr8d1359.r8d1359Ids },
  { key: 'r8d1360', cn: '朴实念', table: mr8d1360.R8D1360, of: mr8d1360.r8d1360Of, line: mr8d1360.r8d1360Line, level: mr8d1360.r8d1360Level, is: mr8d1360.isR8D1360, ids: mr8d1360.r8d1360Ids },
  { key: 'r8d1361', cn: '幽默念', table: mr8d1361.R8D1361, of: mr8d1361.r8d1361Of, line: mr8d1361.r8d1361Line, level: mr8d1361.r8d1361Level, is: mr8d1361.isR8D1361, ids: mr8d1361.r8d1361Ids },
  { key: 'r8d1362', cn: '诙谐念', table: mr8d1362.R8D1362, of: mr8d1362.r8d1362Of, line: mr8d1362.r8d1362Line, level: mr8d1362.r8d1362Level, is: mr8d1362.isR8D1362, ids: mr8d1362.r8d1362Ids },
  { key: 'r8d1363', cn: '风趣念', table: mr8d1363.R8D1363, of: mr8d1363.r8d1363Of, line: mr8d1363.r8d1363Line, level: mr8d1363.r8d1363Level, is: mr8d1363.isR8D1363, ids: mr8d1363.r8d1363Ids },
  { key: 'r8d1364', cn: '滑稽念', table: mr8d1364.R8D1364, of: mr8d1364.r8d1364Of, line: mr8d1364.r8d1364Line, level: mr8d1364.r8d1364Level, is: mr8d1364.isR8D1364, ids: mr8d1364.r8d1364Ids },
  { key: 'r8d1365', cn: '自信念', table: mr8d1365.R8D1365, of: mr8d1365.r8d1365Of, line: mr8d1365.r8d1365Line, level: mr8d1365.r8d1365Level, is: mr8d1365.isR8D1365, ids: mr8d1365.r8d1365Ids },
  { key: 'r8d1366', cn: '自强念', table: mr8d1366.R8D1366, of: mr8d1366.r8d1366Of, line: mr8d1366.r8d1366Line, level: mr8d1366.r8d1366Level, is: mr8d1366.isR8D1366, ids: mr8d1366.r8d1366Ids },
  { key: 'r8d1367', cn: '自立念', table: mr8d1367.R8D1367, of: mr8d1367.r8d1367Of, line: mr8d1367.r8d1367Line, level: mr8d1367.r8d1367Level, is: mr8d1367.isR8D1367, ids: mr8d1367.r8d1367Ids },
  { key: 'r8d1368', cn: '勇猛念', table: mr8d1368.R8D1368, of: mr8d1368.r8d1368Of, line: mr8d1368.r8d1368Line, level: mr8d1368.r8d1368Level, is: mr8d1368.isR8D1368, ids: mr8d1368.r8d1368Ids },
  { key: 'r8d1369', cn: '英勇念', table: mr8d1369.R8D1369, of: mr8d1369.r8d1369Of, line: mr8d1369.r8d1369Line, level: mr8d1369.r8d1369Level, is: mr8d1369.isR8D1369, ids: mr8d1369.r8d1369Ids },
  { key: 'r8d1370', cn: '无畏念', table: mr8d1370.R8D1370, of: mr8d1370.r8d1370Of, line: mr8d1370.r8d1370Line, level: mr8d1370.r8d1370Level, is: mr8d1370.isR8D1370, ids: mr8d1370.r8d1370Ids },
  { key: 'r8d1371', cn: '大胆念', table: mr8d1371.R8D1371, of: mr8d1371.r8d1371Of, line: mr8d1371.r8d1371Line, level: mr8d1371.r8d1371Level, is: mr8d1371.isR8D1371, ids: mr8d1371.r8d1371Ids },
  { key: 'r8d1372', cn: '豪爽念', table: mr8d1372.R8D1372, of: mr8d1372.r8d1372Of, line: mr8d1372.r8d1372Line, level: mr8d1372.r8d1372Level, is: mr8d1372.isR8D1372, ids: mr8d1372.r8d1372Ids },
  { key: 'r8d1373', cn: '豪迈念', table: mr8d1373.R8D1373, of: mr8d1373.r8d1373Of, line: mr8d1373.r8d1373Line, level: mr8d1373.r8d1373Level, is: mr8d1373.isR8D1373, ids: mr8d1373.r8d1373Ids },
  { key: 'r8d1374', cn: '粗犷念', table: mr8d1374.R8D1374, of: mr8d1374.r8d1374Of, line: mr8d1374.r8d1374Line, level: mr8d1374.r8d1374Level, is: mr8d1374.isR8D1374, ids: mr8d1374.r8d1374Ids },
  { key: 'r8d1375', cn: '豪放念', table: mr8d1375.R8D1375, of: mr8d1375.r8d1375Of, line: mr8d1375.r8d1375Line, level: mr8d1375.r8d1375Level, is: mr8d1375.isR8D1375, ids: mr8d1375.r8d1375Ids },
  { key: 'r8d1376', cn: '直率念', table: mr8d1376.R8D1376, of: mr8d1376.r8d1376Of, line: mr8d1376.r8d1376Line, level: mr8d1376.r8d1376Level, is: mr8d1376.isR8D1376, ids: mr8d1376.r8d1376Ids },
  { key: 'r8d1377', cn: '坦率念', table: mr8d1377.R8D1377, of: mr8d1377.r8d1377Of, line: mr8d1377.r8d1377Line, level: mr8d1377.r8d1377Level, is: mr8d1377.isR8D1377, ids: mr8d1377.r8d1377Ids },
  { key: 'r8d1378', cn: '真诚念', table: mr8d1378.R8D1378, of: mr8d1378.r8d1378Of, line: mr8d1378.r8d1378Line, level: mr8d1378.r8d1378Level, is: mr8d1378.isR8D1378, ids: mr8d1378.r8d1378Ids },
  { key: 'r8d1379', cn: '细腻念', table: mr8d1379.R8D1379, of: mr8d1379.r8d1379Of, line: mr8d1379.r8d1379Line, level: mr8d1379.r8d1379Level, is: mr8d1379.isR8D1379, ids: mr8d1379.r8d1379Ids },
  { key: 'r8d1380', cn: '温柔念', table: mr8d1380.R8D1380, of: mr8d1380.r8d1380Of, line: mr8d1380.r8d1380Line, level: mr8d1380.r8d1380Level, is: mr8d1380.isR8D1380, ids: mr8d1380.r8d1380Ids },
  { key: 'r8d1381', cn: '体贴念', table: mr8d1381.R8D1381, of: mr8d1381.r8d1381Of, line: mr8d1381.r8d1381Line, level: mr8d1381.r8d1381Level, is: mr8d1381.isR8D1381, ids: mr8d1381.r8d1381Ids },
  { key: 'r8d1382', cn: '周到念', table: mr8d1382.R8D1382, of: mr8d1382.r8d1382Of, line: mr8d1382.r8d1382Line, level: mr8d1382.r8d1382Level, is: mr8d1382.isR8D1382, ids: mr8d1382.r8d1382Ids },
  { key: 'r8d1383', cn: '勤俭念', table: mr8d1383.R8D1383, of: mr8d1383.r8d1383Of, line: mr8d1383.r8d1383Line, level: mr8d1383.r8d1383Level, is: mr8d1383.isR8D1383, ids: mr8d1383.r8d1383Ids },
  { key: 'r8d1384', cn: '朴素念', table: mr8d1384.R8D1384, of: mr8d1384.r8d1384Of, line: mr8d1384.r8d1384Line, level: mr8d1384.r8d1384Level, is: mr8d1384.isR8D1384, ids: mr8d1384.r8d1384Ids },
  { key: 'r8d1385', cn: '节俭念', table: mr8d1385.R8D1385, of: mr8d1385.r8d1385Of, line: mr8d1385.r8d1385Line, level: mr8d1385.r8d1385Level, is: mr8d1385.isR8D1385, ids: mr8d1385.r8d1385Ids },
  { key: 'r8d1386', cn: '节约念', table: mr8d1386.R8D1386, of: mr8d1386.r8d1386Of, line: mr8d1386.r8d1386Line, level: mr8d1386.r8d1386Level, is: mr8d1386.isR8D1386, ids: mr8d1386.r8d1386Ids },
  { key: 'r8d1387', cn: '廉洁念', table: mr8d1387.R8D1387, of: mr8d1387.r8d1387Of, line: mr8d1387.r8d1387Line, level: mr8d1387.r8d1387Level, is: mr8d1387.isR8D1387, ids: mr8d1387.r8d1387Ids },
  { key: 'r8d1388', cn: '清白念', table: mr8d1388.R8D1388, of: mr8d1388.r8d1388Of, line: mr8d1388.r8d1388Line, level: mr8d1388.r8d1388Level, is: mr8d1388.isR8D1388, ids: mr8d1388.r8d1388Ids },
  { key: 'r8d1389', cn: '守信念', table: mr8d1389.R8D1389, of: mr8d1389.r8d1389Of, line: mr8d1389.r8d1389Line, level: mr8d1389.r8d1389Level, is: mr8d1389.isR8D1389, ids: mr8d1389.r8d1389Ids },
  { key: 'r8d1390', cn: '守时念', table: mr8d1390.R8D1390, of: mr8d1390.r8d1390Of, line: mr8d1390.r8d1390Line, level: mr8d1390.r8d1390Level, is: mr8d1390.isR8D1390, ids: mr8d1390.r8d1390Ids },
  { key: 'r8d1391', cn: '负责念', table: mr8d1391.R8D1391, of: mr8d1391.r8d1391Of, line: mr8d1391.r8d1391Line, level: mr8d1391.r8d1391Level, is: mr8d1391.isR8D1391, ids: mr8d1391.r8d1391Ids },
  { key: 'r8d1392', cn: '担当念', table: mr8d1392.R8D1392, of: mr8d1392.r8d1392Of, line: mr8d1392.r8d1392Line, level: mr8d1392.r8d1392Level, is: mr8d1392.isR8D1392, ids: mr8d1392.r8d1392Ids },
  { key: 'r8d1393', cn: '无私念', table: mr8d1393.R8D1393, of: mr8d1393.r8d1393Of, line: mr8d1393.r8d1393Line, level: mr8d1393.r8d1393Level, is: mr8d1393.isR8D1393, ids: mr8d1393.r8d1393Ids },
  { key: 'r8d1394', cn: '慷慨念', table: mr8d1394.R8D1394, of: mr8d1394.r8d1394Of, line: mr8d1394.r8d1394Line, level: mr8d1394.r8d1394Level, is: mr8d1394.isR8D1394, ids: mr8d1394.r8d1394Ids },
  { key: 'r8d1395', cn: '大方念', table: mr8d1395.R8D1395, of: mr8d1395.r8d1395Of, line: mr8d1395.r8d1395Line, level: mr8d1395.r8d1395Level, is: mr8d1395.isR8D1395, ids: mr8d1395.r8d1395Ids },
  { key: 'r8d1396', cn: '专心念', table: mr8d1396.R8D1396, of: mr8d1396.r8d1396Of, line: mr8d1396.r8d1396Line, level: mr8d1396.r8d1396Level, is: mr8d1396.isR8D1396, ids: mr8d1396.r8d1396Ids },
  { key: 'r8d1397', cn: '恒心念', table: mr8d1397.R8D1397, of: mr8d1397.r8d1397Of, line: mr8d1397.r8d1397Line, level: mr8d1397.r8d1397Level, is: mr8d1397.isR8D1397, ids: mr8d1397.r8d1397Ids },
  { key: 'r8d1398', cn: '毅力念', table: mr8d1398.R8D1398, of: mr8d1398.r8d1398Of, line: mr8d1398.r8d1398Line, level: mr8d1398.r8d1398Level, is: mr8d1398.isR8D1398, ids: mr8d1398.r8d1398Ids },
  { key: 'r8d1399', cn: '机智念', table: mr8d1399.R8D1399, of: mr8d1399.r8d1399Of, line: mr8d1399.r8d1399Line, level: mr8d1399.r8d1399Level, is: mr8d1399.isR8D1399, ids: mr8d1399.r8d1399Ids },
  { key: 'r8d1400', cn: '灵巧念', table: mr8d1400.R8D1400, of: mr8d1400.r8d1400Of, line: mr8d1400.r8d1400Line, level: mr8d1400.r8d1400Level, is: mr8d1400.isR8D1400, ids: mr8d1400.r8d1400Ids },
  { key: 'r8d1401', cn: '聪慧思', table: mr8d1401.R8D1401, of: mr8d1401.r8d1401Of, line: mr8d1401.r8d1401Line, level: mr8d1401.r8d1401Level, is: mr8d1401.isR8D1401, ids: mr8d1401.r8d1401Ids },
  { key: 'r8d1402', cn: '睿智思', table: mr8d1402.R8D1402, of: mr8d1402.r8d1402Of, line: mr8d1402.r8d1402Line, level: mr8d1402.r8d1402Level, is: mr8d1402.isR8D1402, ids: mr8d1402.r8d1402Ids },
  { key: 'r8d1403', cn: '机敏思', table: mr8d1403.R8D1403, of: mr8d1403.r8d1403Of, line: mr8d1403.r8d1403Line, level: mr8d1403.r8d1403Level, is: mr8d1403.isR8D1403, ids: mr8d1403.r8d1403Ids },
  { key: 'r8d1404', cn: '伶俐思', table: mr8d1404.R8D1404, of: mr8d1404.r8d1404Of, line: mr8d1404.r8d1404Line, level: mr8d1404.r8d1404Level, is: mr8d1404.isR8D1404, ids: mr8d1404.r8d1404Ids },
  { key: 'r8d1405', cn: '敏锐思', table: mr8d1405.R8D1405, of: mr8d1405.r8d1405Of, line: mr8d1405.r8d1405Line, level: mr8d1405.r8d1405Level, is: mr8d1405.isR8D1405, ids: mr8d1405.r8d1405Ids },
  { key: 'r8d1406', cn: '果敢思', table: mr8d1406.R8D1406, of: mr8d1406.r8d1406Of, line: mr8d1406.r8d1406Line, level: mr8d1406.r8d1406Level, is: mr8d1406.isR8D1406, ids: mr8d1406.r8d1406Ids },
  { key: 'r8d1407', cn: '坚毅思', table: mr8d1407.R8D1407, of: mr8d1407.r8d1407Of, line: mr8d1407.r8d1407Line, level: mr8d1407.r8d1407Level, is: mr8d1407.isR8D1407, ids: mr8d1407.r8d1407Ids },
  { key: 'r8d1408', cn: '沉稳思', table: mr8d1408.R8D1408, of: mr8d1408.r8d1408Of, line: mr8d1408.r8d1408Line, level: mr8d1408.r8d1408Level, is: mr8d1408.isR8D1408, ids: mr8d1408.r8d1408Ids },
  { key: 'r8d1409', cn: '沉着思', table: mr8d1409.R8D1409, of: mr8d1409.r8d1409Of, line: mr8d1409.r8d1409Line, level: mr8d1409.r8d1409Level, is: mr8d1409.isR8D1409, ids: mr8d1409.r8d1409Ids },
  { key: 'r8d1410', cn: '冷静思', table: mr8d1410.R8D1410, of: mr8d1410.r8d1410Of, line: mr8d1410.r8d1410Line, level: mr8d1410.r8d1410Level, is: mr8d1410.isR8D1410, ids: mr8d1410.r8d1410Ids },
  { key: 'r8d1411', cn: '从容思', table: mr8d1411.R8D1411, of: mr8d1411.r8d1411Of, line: mr8d1411.r8d1411Line, level: mr8d1411.r8d1411Level, is: mr8d1411.isR8D1411, ids: mr8d1411.r8d1411Ids },
  { key: 'r8d1412', cn: '镇定思', table: mr8d1412.R8D1412, of: mr8d1412.r8d1412Of, line: mr8d1412.r8d1412Line, level: mr8d1412.r8d1412Level, is: mr8d1412.isR8D1412, ids: mr8d1412.r8d1412Ids },
  { key: 'r8d1413', cn: '果断思', table: mr8d1413.R8D1413, of: mr8d1413.r8d1413Of, line: mr8d1413.r8d1413Line, level: mr8d1413.r8d1413Level, is: mr8d1413.isR8D1413, ids: mr8d1413.r8d1413Ids },
  { key: 'r8d1414', cn: '决绝思', table: mr8d1414.R8D1414, of: mr8d1414.r8d1414Of, line: mr8d1414.r8d1414Line, level: mr8d1414.r8d1414Level, is: mr8d1414.isR8D1414, ids: mr8d1414.r8d1414Ids },
  { key: 'r8d1415', cn: '刚强思', table: mr8d1415.R8D1415, of: mr8d1415.r8d1415Of, line: mr8d1415.r8d1415Line, level: mr8d1415.r8d1415Level, is: mr8d1415.isR8D1415, ids: mr8d1415.r8d1415Ids },
  { key: 'r8d1416', cn: '倔强思', table: mr8d1416.R8D1416, of: mr8d1416.r8d1416Of, line: mr8d1416.r8d1416Line, level: mr8d1416.r8d1416Level, is: mr8d1416.isR8D1416, ids: mr8d1416.r8d1416Ids },
  { key: 'r8d1417', cn: '执着思', table: mr8d1417.R8D1417, of: mr8d1417.r8d1417Of, line: mr8d1417.r8d1417Line, level: mr8d1417.r8d1417Level, is: mr8d1417.isR8D1417, ids: mr8d1417.r8d1417Ids },
  { key: 'r8d1418', cn: '勤勉思', table: mr8d1418.R8D1418, of: mr8d1418.r8d1418Of, line: mr8d1418.r8d1418Line, level: mr8d1418.r8d1418Level, is: mr8d1418.isR8D1418, ids: mr8d1418.r8d1418Ids },
  { key: 'r8d1419', cn: '勤快思', table: mr8d1419.R8D1419, of: mr8d1419.r8d1419Of, line: mr8d1419.r8d1419Line, level: mr8d1419.r8d1419Level, is: mr8d1419.isR8D1419, ids: mr8d1419.r8d1419Ids },
  { key: 'r8d1420', cn: '刻苦思', table: mr8d1420.R8D1420, of: mr8d1420.r8d1420Of, line: mr8d1420.r8d1420Line, level: mr8d1420.r8d1420Level, is: mr8d1420.isR8D1420, ids: mr8d1420.r8d1420Ids },
  { key: 'r8d1421', cn: '认真思', table: mr8d1421.R8D1421, of: mr8d1421.r8d1421Of, line: mr8d1421.r8d1421Line, level: mr8d1421.r8d1421Level, is: mr8d1421.isR8D1421, ids: mr8d1421.r8d1421Ids },
  { key: 'r8d1422', cn: '严谨思', table: mr8d1422.R8D1422, of: mr8d1422.r8d1422Of, line: mr8d1422.r8d1422Line, level: mr8d1422.r8d1422Level, is: mr8d1422.isR8D1422, ids: mr8d1422.r8d1422Ids },
  { key: 'r8d1423', cn: '细致思', table: mr8d1423.R8D1423, of: mr8d1423.r8d1423Of, line: mr8d1423.r8d1423Line, level: mr8d1423.r8d1423Level, is: mr8d1423.isR8D1423, ids: mr8d1423.r8d1423Ids },
  { key: 'r8d1424', cn: '细心思', table: mr8d1424.R8D1424, of: mr8d1424.r8d1424Of, line: mr8d1424.r8d1424Line, level: mr8d1424.r8d1424Level, is: mr8d1424.isR8D1424, ids: mr8d1424.r8d1424Ids },
  { key: 'r8d1425', cn: '耐心思', table: mr8d1425.R8D1425, of: mr8d1425.r8d1425Of, line: mr8d1425.r8d1425Line, level: mr8d1425.r8d1425Level, is: mr8d1425.isR8D1425, ids: mr8d1425.r8d1425Ids },
  { key: 'r8d1426', cn: '踏实思', table: mr8d1426.R8D1426, of: mr8d1426.r8d1426Of, line: mr8d1426.r8d1426Line, level: mr8d1426.r8d1426Level, is: mr8d1426.isR8D1426, ids: mr8d1426.r8d1426Ids },
  { key: 'r8d1427', cn: '稳重思', table: mr8d1427.R8D1427, of: mr8d1427.r8d1427Of, line: mr8d1427.r8d1427Line, level: mr8d1427.r8d1427Level, is: mr8d1427.isR8D1427, ids: mr8d1427.r8d1427Ids },
  { key: 'r8d1428', cn: '老实思', table: mr8d1428.R8D1428, of: mr8d1428.r8d1428Of, line: mr8d1428.r8d1428Line, level: mr8d1428.r8d1428Level, is: mr8d1428.isR8D1428, ids: mr8d1428.r8d1428Ids },
  { key: 'r8d1429', cn: '忠厚思', table: mr8d1429.R8D1429, of: mr8d1429.r8d1429Of, line: mr8d1429.r8d1429Line, level: mr8d1429.r8d1429Level, is: mr8d1429.isR8D1429, ids: mr8d1429.r8d1429Ids },
  { key: 'r8d1430', cn: '诚恳思', table: mr8d1430.R8D1430, of: mr8d1430.r8d1430Of, line: mr8d1430.r8d1430Line, level: mr8d1430.r8d1430Level, is: mr8d1430.isR8D1430, ids: mr8d1430.r8d1430Ids },
  { key: 'r8d1431', cn: '热忱思', table: mr8d1431.R8D1431, of: mr8d1431.r8d1431Of, line: mr8d1431.r8d1431Line, level: mr8d1431.r8d1431Level, is: mr8d1431.isR8D1431, ids: mr8d1431.r8d1431Ids },
  { key: 'r8d1432', cn: '热情思', table: mr8d1432.R8D1432, of: mr8d1432.r8d1432Of, line: mr8d1432.r8d1432Line, level: mr8d1432.r8d1432Level, is: mr8d1432.isR8D1432, ids: mr8d1432.r8d1432Ids },
  { key: 'r8d1433', cn: '开朗思', table: mr8d1433.R8D1433, of: mr8d1433.r8d1433Of, line: mr8d1433.r8d1433Line, level: mr8d1433.r8d1433Level, is: mr8d1433.isR8D1433, ids: mr8d1433.r8d1433Ids },
  { key: 'r8d1434', cn: '乐观思', table: mr8d1434.R8D1434, of: mr8d1434.r8d1434Of, line: mr8d1434.r8d1434Line, level: mr8d1434.r8d1434Level, is: mr8d1434.isR8D1434, ids: mr8d1434.r8d1434Ids },
  { key: 'r8d1435', cn: '豁达思', table: mr8d1435.R8D1435, of: mr8d1435.r8d1435Of, line: mr8d1435.r8d1435Line, level: mr8d1435.r8d1435Level, is: mr8d1435.isR8D1435, ids: mr8d1435.r8d1435Ids },
  { key: 'r8d1436', cn: '大度思', table: mr8d1436.R8D1436, of: mr8d1436.r8d1436Of, line: mr8d1436.r8d1436Line, level: mr8d1436.r8d1436Level, is: mr8d1436.isR8D1436, ids: mr8d1436.r8d1436Ids },
  { key: 'r8d1437', cn: '宽容思', table: mr8d1437.R8D1437, of: mr8d1437.r8d1437Of, line: mr8d1437.r8d1437Line, level: mr8d1437.r8d1437Level, is: mr8d1437.isR8D1437, ids: mr8d1437.r8d1437Ids },
  { key: 'r8d1438', cn: '和善思', table: mr8d1438.R8D1438, of: mr8d1438.r8d1438Of, line: mr8d1438.r8d1438Line, level: mr8d1438.r8d1438Level, is: mr8d1438.isR8D1438, ids: mr8d1438.r8d1438Ids },
  { key: 'r8d1439', cn: '温和思', table: mr8d1439.R8D1439, of: mr8d1439.r8d1439Of, line: mr8d1439.r8d1439Line, level: mr8d1439.r8d1439Level, is: mr8d1439.isR8D1439, ids: mr8d1439.r8d1439Ids },
  { key: 'r8d1440', cn: '亲切思', table: mr8d1440.R8D1440, of: mr8d1440.r8d1440Of, line: mr8d1440.r8d1440Line, level: mr8d1440.r8d1440Level, is: mr8d1440.isR8D1440, ids: mr8d1440.r8d1440Ids },
  { key: 'r8d1441', cn: '谦逊思', table: mr8d1441.R8D1441, of: mr8d1441.r8d1441Of, line: mr8d1441.r8d1441Line, level: mr8d1441.r8d1441Level, is: mr8d1441.isR8D1441, ids: mr8d1441.r8d1441Ids },
  { key: 'r8d1442', cn: '虚心思', table: mr8d1442.R8D1442, of: mr8d1442.r8d1442Of, line: mr8d1442.r8d1442Line, level: mr8d1442.r8d1442Level, is: mr8d1442.isR8D1442, ids: mr8d1442.r8d1442Ids },
  { key: 'r8d1443', cn: '谨慎思', table: mr8d1443.R8D1443, of: mr8d1443.r8d1443Of, line: mr8d1443.r8d1443Line, level: mr8d1443.r8d1443Level, is: mr8d1443.isR8D1443, ids: mr8d1443.r8d1443Ids },
  { key: 'r8d1444', cn: '小心思', table: mr8d1444.R8D1444, of: mr8d1444.r8d1444Of, line: mr8d1444.r8d1444Line, level: mr8d1444.r8d1444Level, is: mr8d1444.isR8D1444, ids: mr8d1444.r8d1444Ids },
  { key: 'r8d1445', cn: '警觉思', table: mr8d1445.R8D1445, of: mr8d1445.r8d1445Of, line: mr8d1445.r8d1445Line, level: mr8d1445.r8d1445Level, is: mr8d1445.isR8D1445, ids: mr8d1445.r8d1445Ids },
  { key: 'r8d1446', cn: '机警思', table: mr8d1446.R8D1446, of: mr8d1446.r8d1446Of, line: mr8d1446.r8d1446Line, level: mr8d1446.r8d1446Level, is: mr8d1446.isR8D1446, ids: mr8d1446.r8d1446Ids },
  { key: 'r8d1447', cn: '精明思', table: mr8d1447.R8D1447, of: mr8d1447.r8d1447Of, line: mr8d1447.r8d1447Line, level: mr8d1447.r8d1447Level, is: mr8d1447.isR8D1447, ids: mr8d1447.r8d1447Ids },
  { key: 'r8d1448', cn: '老练思', table: mr8d1448.R8D1448, of: mr8d1448.r8d1448Of, line: mr8d1448.r8d1448Line, level: mr8d1448.r8d1448Level, is: mr8d1448.isR8D1448, ids: mr8d1448.r8d1448Ids },
  { key: 'r8d1449', cn: '圆滑思', table: mr8d1449.R8D1449, of: mr8d1449.r8d1449Of, line: mr8d1449.r8d1449Line, level: mr8d1449.r8d1449Level, is: mr8d1449.isR8D1449, ids: mr8d1449.r8d1449Ids },
  { key: 'r8d1450', cn: '世故思', table: mr8d1450.R8D1450, of: mr8d1450.r8d1450Of, line: mr8d1450.r8d1450Line, level: mr8d1450.r8d1450Level, is: mr8d1450.isR8D1450, ids: mr8d1450.r8d1450Ids },
  { key: 'r8d1451', cn: '正直思', table: mr8d1451.R8D1451, of: mr8d1451.r8d1451Of, line: mr8d1451.r8d1451Line, level: mr8d1451.r8d1451Level, is: mr8d1451.isR8D1451, ids: mr8d1451.r8d1451Ids },
  { key: 'r8d1452', cn: '耿直思', table: mr8d1452.R8D1452, of: mr8d1452.r8d1452Of, line: mr8d1452.r8d1452Line, level: mr8d1452.r8d1452Level, is: mr8d1452.isR8D1452, ids: mr8d1452.r8d1452Ids },
  { key: 'r8d1453', cn: '刚直思', table: mr8d1453.R8D1453, of: mr8d1453.r8d1453Of, line: mr8d1453.r8d1453Line, level: mr8d1453.r8d1453Level, is: mr8d1453.isR8D1453, ids: mr8d1453.r8d1453Ids },
  { key: 'r8d1454', cn: '仗义思', table: mr8d1454.R8D1454, of: mr8d1454.r8d1454Of, line: mr8d1454.r8d1454Line, level: mr8d1454.r8d1454Level, is: mr8d1454.isR8D1454, ids: mr8d1454.r8d1454Ids },
  { key: 'r8d1455', cn: '侠义思', table: mr8d1455.R8D1455, of: mr8d1455.r8d1455Of, line: mr8d1455.r8d1455Line, level: mr8d1455.r8d1455Level, is: mr8d1455.isR8D1455, ids: mr8d1455.r8d1455Ids },
  { key: 'r8d1456', cn: '仁厚思', table: mr8d1456.R8D1456, of: mr8d1456.r8d1456Of, line: mr8d1456.r8d1456Line, level: mr8d1456.r8d1456Level, is: mr8d1456.isR8D1456, ids: mr8d1456.r8d1456Ids },
  { key: 'r8d1457', cn: '慈悲思', table: mr8d1457.R8D1457, of: mr8d1457.r8d1457Of, line: mr8d1457.r8d1457Line, level: mr8d1457.r8d1457Level, is: mr8d1457.isR8D1457, ids: mr8d1457.r8d1457Ids },
  { key: 'r8d1458', cn: '善良思', table: mr8d1458.R8D1458, of: mr8d1458.r8d1458Of, line: mr8d1458.r8d1458Line, level: mr8d1458.r8d1458Level, is: mr8d1458.isR8D1458, ids: mr8d1458.r8d1458Ids },
  { key: 'r8d1459', cn: '纯真思', table: mr8d1459.R8D1459, of: mr8d1459.r8d1459Of, line: mr8d1459.r8d1459Line, level: mr8d1459.r8d1459Level, is: mr8d1459.isR8D1459, ids: mr8d1459.r8d1459Ids },
  { key: 'r8d1460', cn: '朴实思', table: mr8d1460.R8D1460, of: mr8d1460.r8d1460Of, line: mr8d1460.r8d1460Line, level: mr8d1460.r8d1460Level, is: mr8d1460.isR8D1460, ids: mr8d1460.r8d1460Ids },
  { key: 'r8d1461', cn: '幽默思', table: mr8d1461.R8D1461, of: mr8d1461.r8d1461Of, line: mr8d1461.r8d1461Line, level: mr8d1461.r8d1461Level, is: mr8d1461.isR8D1461, ids: mr8d1461.r8d1461Ids },
  { key: 'r8d1462', cn: '诙谐思', table: mr8d1462.R8D1462, of: mr8d1462.r8d1462Of, line: mr8d1462.r8d1462Line, level: mr8d1462.r8d1462Level, is: mr8d1462.isR8D1462, ids: mr8d1462.r8d1462Ids },
  { key: 'r8d1463', cn: '风趣思', table: mr8d1463.R8D1463, of: mr8d1463.r8d1463Of, line: mr8d1463.r8d1463Line, level: mr8d1463.r8d1463Level, is: mr8d1463.isR8D1463, ids: mr8d1463.r8d1463Ids },
  { key: 'r8d1464', cn: '滑稽思', table: mr8d1464.R8D1464, of: mr8d1464.r8d1464Of, line: mr8d1464.r8d1464Line, level: mr8d1464.r8d1464Level, is: mr8d1464.isR8D1464, ids: mr8d1464.r8d1464Ids },
  { key: 'r8d1465', cn: '自信思', table: mr8d1465.R8D1465, of: mr8d1465.r8d1465Of, line: mr8d1465.r8d1465Line, level: mr8d1465.r8d1465Level, is: mr8d1465.isR8D1465, ids: mr8d1465.r8d1465Ids },
  { key: 'r8d1466', cn: '自强思', table: mr8d1466.R8D1466, of: mr8d1466.r8d1466Of, line: mr8d1466.r8d1466Line, level: mr8d1466.r8d1466Level, is: mr8d1466.isR8D1466, ids: mr8d1466.r8d1466Ids },
  { key: 'r8d1467', cn: '自立思', table: mr8d1467.R8D1467, of: mr8d1467.r8d1467Of, line: mr8d1467.r8d1467Line, level: mr8d1467.r8d1467Level, is: mr8d1467.isR8D1467, ids: mr8d1467.r8d1467Ids },
  { key: 'r8d1468', cn: '勇猛思', table: mr8d1468.R8D1468, of: mr8d1468.r8d1468Of, line: mr8d1468.r8d1468Line, level: mr8d1468.r8d1468Level, is: mr8d1468.isR8D1468, ids: mr8d1468.r8d1468Ids },
  { key: 'r8d1469', cn: '英勇思', table: mr8d1469.R8D1469, of: mr8d1469.r8d1469Of, line: mr8d1469.r8d1469Line, level: mr8d1469.r8d1469Level, is: mr8d1469.isR8D1469, ids: mr8d1469.r8d1469Ids },
  { key: 'r8d1470', cn: '无畏思', table: mr8d1470.R8D1470, of: mr8d1470.r8d1470Of, line: mr8d1470.r8d1470Line, level: mr8d1470.r8d1470Level, is: mr8d1470.isR8D1470, ids: mr8d1470.r8d1470Ids },
  { key: 'r8d1471', cn: '大胆思', table: mr8d1471.R8D1471, of: mr8d1471.r8d1471Of, line: mr8d1471.r8d1471Line, level: mr8d1471.r8d1471Level, is: mr8d1471.isR8D1471, ids: mr8d1471.r8d1471Ids },
  { key: 'r8d1472', cn: '豪爽思', table: mr8d1472.R8D1472, of: mr8d1472.r8d1472Of, line: mr8d1472.r8d1472Line, level: mr8d1472.r8d1472Level, is: mr8d1472.isR8D1472, ids: mr8d1472.r8d1472Ids },
  { key: 'r8d1473', cn: '豪迈思', table: mr8d1473.R8D1473, of: mr8d1473.r8d1473Of, line: mr8d1473.r8d1473Line, level: mr8d1473.r8d1473Level, is: mr8d1473.isR8D1473, ids: mr8d1473.r8d1473Ids },
  { key: 'r8d1474', cn: '粗犷思', table: mr8d1474.R8D1474, of: mr8d1474.r8d1474Of, line: mr8d1474.r8d1474Line, level: mr8d1474.r8d1474Level, is: mr8d1474.isR8D1474, ids: mr8d1474.r8d1474Ids },
  { key: 'r8d1475', cn: '豪放思', table: mr8d1475.R8D1475, of: mr8d1475.r8d1475Of, line: mr8d1475.r8d1475Line, level: mr8d1475.r8d1475Level, is: mr8d1475.isR8D1475, ids: mr8d1475.r8d1475Ids },
  { key: 'r8d1476', cn: '直率思', table: mr8d1476.R8D1476, of: mr8d1476.r8d1476Of, line: mr8d1476.r8d1476Line, level: mr8d1476.r8d1476Level, is: mr8d1476.isR8D1476, ids: mr8d1476.r8d1476Ids },
  { key: 'r8d1477', cn: '坦率思', table: mr8d1477.R8D1477, of: mr8d1477.r8d1477Of, line: mr8d1477.r8d1477Line, level: mr8d1477.r8d1477Level, is: mr8d1477.isR8D1477, ids: mr8d1477.r8d1477Ids },
  { key: 'r8d1478', cn: '真诚思', table: mr8d1478.R8D1478, of: mr8d1478.r8d1478Of, line: mr8d1478.r8d1478Line, level: mr8d1478.r8d1478Level, is: mr8d1478.isR8D1478, ids: mr8d1478.r8d1478Ids },
  { key: 'r8d1479', cn: '细腻思', table: mr8d1479.R8D1479, of: mr8d1479.r8d1479Of, line: mr8d1479.r8d1479Line, level: mr8d1479.r8d1479Level, is: mr8d1479.isR8D1479, ids: mr8d1479.r8d1479Ids },
  { key: 'r8d1480', cn: '温柔思', table: mr8d1480.R8D1480, of: mr8d1480.r8d1480Of, line: mr8d1480.r8d1480Line, level: mr8d1480.r8d1480Level, is: mr8d1480.isR8D1480, ids: mr8d1480.r8d1480Ids },
  { key: 'r8d1481', cn: '体贴思', table: mr8d1481.R8D1481, of: mr8d1481.r8d1481Of, line: mr8d1481.r8d1481Line, level: mr8d1481.r8d1481Level, is: mr8d1481.isR8D1481, ids: mr8d1481.r8d1481Ids },
  { key: 'r8d1482', cn: '周到思', table: mr8d1482.R8D1482, of: mr8d1482.r8d1482Of, line: mr8d1482.r8d1482Line, level: mr8d1482.r8d1482Level, is: mr8d1482.isR8D1482, ids: mr8d1482.r8d1482Ids },
  { key: 'r8d1483', cn: '勤俭思', table: mr8d1483.R8D1483, of: mr8d1483.r8d1483Of, line: mr8d1483.r8d1483Line, level: mr8d1483.r8d1483Level, is: mr8d1483.isR8D1483, ids: mr8d1483.r8d1483Ids },
  { key: 'r8d1484', cn: '朴素思', table: mr8d1484.R8D1484, of: mr8d1484.r8d1484Of, line: mr8d1484.r8d1484Line, level: mr8d1484.r8d1484Level, is: mr8d1484.isR8D1484, ids: mr8d1484.r8d1484Ids },
  { key: 'r8d1485', cn: '节俭思', table: mr8d1485.R8D1485, of: mr8d1485.r8d1485Of, line: mr8d1485.r8d1485Line, level: mr8d1485.r8d1485Level, is: mr8d1485.isR8D1485, ids: mr8d1485.r8d1485Ids },
  { key: 'r8d1486', cn: '节约思', table: mr8d1486.R8D1486, of: mr8d1486.r8d1486Of, line: mr8d1486.r8d1486Line, level: mr8d1486.r8d1486Level, is: mr8d1486.isR8D1486, ids: mr8d1486.r8d1486Ids },
  { key: 'r8d1487', cn: '廉洁思', table: mr8d1487.R8D1487, of: mr8d1487.r8d1487Of, line: mr8d1487.r8d1487Line, level: mr8d1487.r8d1487Level, is: mr8d1487.isR8D1487, ids: mr8d1487.r8d1487Ids },
  { key: 'r8d1488', cn: '清白思', table: mr8d1488.R8D1488, of: mr8d1488.r8d1488Of, line: mr8d1488.r8d1488Line, level: mr8d1488.r8d1488Level, is: mr8d1488.isR8D1488, ids: mr8d1488.r8d1488Ids },
  { key: 'r8d1489', cn: '守信思', table: mr8d1489.R8D1489, of: mr8d1489.r8d1489Of, line: mr8d1489.r8d1489Line, level: mr8d1489.r8d1489Level, is: mr8d1489.isR8D1489, ids: mr8d1489.r8d1489Ids },
  { key: 'r8d1490', cn: '守时思', table: mr8d1490.R8D1490, of: mr8d1490.r8d1490Of, line: mr8d1490.r8d1490Line, level: mr8d1490.r8d1490Level, is: mr8d1490.isR8D1490, ids: mr8d1490.r8d1490Ids },
  { key: 'r8d1491', cn: '负责思', table: mr8d1491.R8D1491, of: mr8d1491.r8d1491Of, line: mr8d1491.r8d1491Line, level: mr8d1491.r8d1491Level, is: mr8d1491.isR8D1491, ids: mr8d1491.r8d1491Ids },
  { key: 'r8d1492', cn: '担当思', table: mr8d1492.R8D1492, of: mr8d1492.r8d1492Of, line: mr8d1492.r8d1492Line, level: mr8d1492.r8d1492Level, is: mr8d1492.isR8D1492, ids: mr8d1492.r8d1492Ids },
  { key: 'r8d1493', cn: '无私思', table: mr8d1493.R8D1493, of: mr8d1493.r8d1493Of, line: mr8d1493.r8d1493Line, level: mr8d1493.r8d1493Level, is: mr8d1493.isR8D1493, ids: mr8d1493.r8d1493Ids },
  { key: 'r8d1494', cn: '慷慨思', table: mr8d1494.R8D1494, of: mr8d1494.r8d1494Of, line: mr8d1494.r8d1494Line, level: mr8d1494.r8d1494Level, is: mr8d1494.isR8D1494, ids: mr8d1494.r8d1494Ids },
  { key: 'r8d1495', cn: '大方思', table: mr8d1495.R8D1495, of: mr8d1495.r8d1495Of, line: mr8d1495.r8d1495Line, level: mr8d1495.r8d1495Level, is: mr8d1495.isR8D1495, ids: mr8d1495.r8d1495Ids },
  { key: 'r8d1496', cn: '专心思', table: mr8d1496.R8D1496, of: mr8d1496.r8d1496Of, line: mr8d1496.r8d1496Line, level: mr8d1496.r8d1496Level, is: mr8d1496.isR8D1496, ids: mr8d1496.r8d1496Ids },
  { key: 'r8d1497', cn: '恒心思', table: mr8d1497.R8D1497, of: mr8d1497.r8d1497Of, line: mr8d1497.r8d1497Line, level: mr8d1497.r8d1497Level, is: mr8d1497.isR8D1497, ids: mr8d1497.r8d1497Ids },
  { key: 'r8d1498', cn: '毅力思', table: mr8d1498.R8D1498, of: mr8d1498.r8d1498Of, line: mr8d1498.r8d1498Line, level: mr8d1498.r8d1498Level, is: mr8d1498.isR8D1498, ids: mr8d1498.r8d1498Ids },
  { key: 'r8d1499', cn: '机智思', table: mr8d1499.R8D1499, of: mr8d1499.r8d1499Of, line: mr8d1499.r8d1499Line, level: mr8d1499.r8d1499Level, is: mr8d1499.isR8D1499, ids: mr8d1499.r8d1499Ids },
  { key: 'r8d1500', cn: '灵巧思', table: mr8d1500.R8D1500, of: mr8d1500.r8d1500Of, line: mr8d1500.r8d1500Line, level: mr8d1500.r8d1500Level, is: mr8d1500.isR8D1500, ids: mr8d1500.r8d1500Ids },
  { key: 'r8d1501', cn: '聪慧见', table: mr8d1501.R8D1501, of: mr8d1501.r8d1501Of, line: mr8d1501.r8d1501Line, level: mr8d1501.r8d1501Level, is: mr8d1501.isR8D1501, ids: mr8d1501.r8d1501Ids },
  { key: 'r8d1502', cn: '睿智见', table: mr8d1502.R8D1502, of: mr8d1502.r8d1502Of, line: mr8d1502.r8d1502Line, level: mr8d1502.r8d1502Level, is: mr8d1502.isR8D1502, ids: mr8d1502.r8d1502Ids },
  { key: 'r8d1503', cn: '机敏见', table: mr8d1503.R8D1503, of: mr8d1503.r8d1503Of, line: mr8d1503.r8d1503Line, level: mr8d1503.r8d1503Level, is: mr8d1503.isR8D1503, ids: mr8d1503.r8d1503Ids },
  { key: 'r8d1504', cn: '伶俐见', table: mr8d1504.R8D1504, of: mr8d1504.r8d1504Of, line: mr8d1504.r8d1504Line, level: mr8d1504.r8d1504Level, is: mr8d1504.isR8D1504, ids: mr8d1504.r8d1504Ids },
  { key: 'r8d1505', cn: '敏锐见', table: mr8d1505.R8D1505, of: mr8d1505.r8d1505Of, line: mr8d1505.r8d1505Line, level: mr8d1505.r8d1505Level, is: mr8d1505.isR8D1505, ids: mr8d1505.r8d1505Ids },
  { key: 'r8d1506', cn: '果敢见', table: mr8d1506.R8D1506, of: mr8d1506.r8d1506Of, line: mr8d1506.r8d1506Line, level: mr8d1506.r8d1506Level, is: mr8d1506.isR8D1506, ids: mr8d1506.r8d1506Ids },
  { key: 'r8d1507', cn: '坚毅见', table: mr8d1507.R8D1507, of: mr8d1507.r8d1507Of, line: mr8d1507.r8d1507Line, level: mr8d1507.r8d1507Level, is: mr8d1507.isR8D1507, ids: mr8d1507.r8d1507Ids },
  { key: 'r8d1508', cn: '沉稳见', table: mr8d1508.R8D1508, of: mr8d1508.r8d1508Of, line: mr8d1508.r8d1508Line, level: mr8d1508.r8d1508Level, is: mr8d1508.isR8D1508, ids: mr8d1508.r8d1508Ids },
  { key: 'r8d1509', cn: '沉着见', table: mr8d1509.R8D1509, of: mr8d1509.r8d1509Of, line: mr8d1509.r8d1509Line, level: mr8d1509.r8d1509Level, is: mr8d1509.isR8D1509, ids: mr8d1509.r8d1509Ids },
  { key: 'r8d1510', cn: '冷静见', table: mr8d1510.R8D1510, of: mr8d1510.r8d1510Of, line: mr8d1510.r8d1510Line, level: mr8d1510.r8d1510Level, is: mr8d1510.isR8D1510, ids: mr8d1510.r8d1510Ids },
  { key: 'r8d1511', cn: '从容见', table: mr8d1511.R8D1511, of: mr8d1511.r8d1511Of, line: mr8d1511.r8d1511Line, level: mr8d1511.r8d1511Level, is: mr8d1511.isR8D1511, ids: mr8d1511.r8d1511Ids },
  { key: 'r8d1512', cn: '镇定见', table: mr8d1512.R8D1512, of: mr8d1512.r8d1512Of, line: mr8d1512.r8d1512Line, level: mr8d1512.r8d1512Level, is: mr8d1512.isR8D1512, ids: mr8d1512.r8d1512Ids },
  { key: 'r8d1513', cn: '果断见', table: mr8d1513.R8D1513, of: mr8d1513.r8d1513Of, line: mr8d1513.r8d1513Line, level: mr8d1513.r8d1513Level, is: mr8d1513.isR8D1513, ids: mr8d1513.r8d1513Ids },
  { key: 'r8d1514', cn: '决绝见', table: mr8d1514.R8D1514, of: mr8d1514.r8d1514Of, line: mr8d1514.r8d1514Line, level: mr8d1514.r8d1514Level, is: mr8d1514.isR8D1514, ids: mr8d1514.r8d1514Ids },
  { key: 'r8d1515', cn: '刚强见', table: mr8d1515.R8D1515, of: mr8d1515.r8d1515Of, line: mr8d1515.r8d1515Line, level: mr8d1515.r8d1515Level, is: mr8d1515.isR8D1515, ids: mr8d1515.r8d1515Ids },
  { key: 'r8d1516', cn: '倔强见', table: mr8d1516.R8D1516, of: mr8d1516.r8d1516Of, line: mr8d1516.r8d1516Line, level: mr8d1516.r8d1516Level, is: mr8d1516.isR8D1516, ids: mr8d1516.r8d1516Ids },
  { key: 'r8d1517', cn: '执着见', table: mr8d1517.R8D1517, of: mr8d1517.r8d1517Of, line: mr8d1517.r8d1517Line, level: mr8d1517.r8d1517Level, is: mr8d1517.isR8D1517, ids: mr8d1517.r8d1517Ids },
  { key: 'r8d1518', cn: '勤勉见', table: mr8d1518.R8D1518, of: mr8d1518.r8d1518Of, line: mr8d1518.r8d1518Line, level: mr8d1518.r8d1518Level, is: mr8d1518.isR8D1518, ids: mr8d1518.r8d1518Ids },
  { key: 'r8d1519', cn: '勤快见', table: mr8d1519.R8D1519, of: mr8d1519.r8d1519Of, line: mr8d1519.r8d1519Line, level: mr8d1519.r8d1519Level, is: mr8d1519.isR8D1519, ids: mr8d1519.r8d1519Ids },
  { key: 'r8d1520', cn: '刻苦见', table: mr8d1520.R8D1520, of: mr8d1520.r8d1520Of, line: mr8d1520.r8d1520Line, level: mr8d1520.r8d1520Level, is: mr8d1520.isR8D1520, ids: mr8d1520.r8d1520Ids },
  { key: 'r8d1521', cn: '认真见', table: mr8d1521.R8D1521, of: mr8d1521.r8d1521Of, line: mr8d1521.r8d1521Line, level: mr8d1521.r8d1521Level, is: mr8d1521.isR8D1521, ids: mr8d1521.r8d1521Ids },
  { key: 'r8d1522', cn: '严谨见', table: mr8d1522.R8D1522, of: mr8d1522.r8d1522Of, line: mr8d1522.r8d1522Line, level: mr8d1522.r8d1522Level, is: mr8d1522.isR8D1522, ids: mr8d1522.r8d1522Ids },
  { key: 'r8d1523', cn: '细致见', table: mr8d1523.R8D1523, of: mr8d1523.r8d1523Of, line: mr8d1523.r8d1523Line, level: mr8d1523.r8d1523Level, is: mr8d1523.isR8D1523, ids: mr8d1523.r8d1523Ids },
  { key: 'r8d1524', cn: '细心见', table: mr8d1524.R8D1524, of: mr8d1524.r8d1524Of, line: mr8d1524.r8d1524Line, level: mr8d1524.r8d1524Level, is: mr8d1524.isR8D1524, ids: mr8d1524.r8d1524Ids },
  { key: 'r8d1525', cn: '耐心见', table: mr8d1525.R8D1525, of: mr8d1525.r8d1525Of, line: mr8d1525.r8d1525Line, level: mr8d1525.r8d1525Level, is: mr8d1525.isR8D1525, ids: mr8d1525.r8d1525Ids },
  { key: 'r8d1526', cn: '踏实见', table: mr8d1526.R8D1526, of: mr8d1526.r8d1526Of, line: mr8d1526.r8d1526Line, level: mr8d1526.r8d1526Level, is: mr8d1526.isR8D1526, ids: mr8d1526.r8d1526Ids },
  { key: 'r8d1527', cn: '稳重见', table: mr8d1527.R8D1527, of: mr8d1527.r8d1527Of, line: mr8d1527.r8d1527Line, level: mr8d1527.r8d1527Level, is: mr8d1527.isR8D1527, ids: mr8d1527.r8d1527Ids },
  { key: 'r8d1528', cn: '老实见', table: mr8d1528.R8D1528, of: mr8d1528.r8d1528Of, line: mr8d1528.r8d1528Line, level: mr8d1528.r8d1528Level, is: mr8d1528.isR8D1528, ids: mr8d1528.r8d1528Ids },
  { key: 'r8d1529', cn: '忠厚见', table: mr8d1529.R8D1529, of: mr8d1529.r8d1529Of, line: mr8d1529.r8d1529Line, level: mr8d1529.r8d1529Level, is: mr8d1529.isR8D1529, ids: mr8d1529.r8d1529Ids },
  { key: 'r8d1530', cn: '诚恳见', table: mr8d1530.R8D1530, of: mr8d1530.r8d1530Of, line: mr8d1530.r8d1530Line, level: mr8d1530.r8d1530Level, is: mr8d1530.isR8D1530, ids: mr8d1530.r8d1530Ids },
  { key: 'r8d1531', cn: '热忱见', table: mr8d1531.R8D1531, of: mr8d1531.r8d1531Of, line: mr8d1531.r8d1531Line, level: mr8d1531.r8d1531Level, is: mr8d1531.isR8D1531, ids: mr8d1531.r8d1531Ids },
  { key: 'r8d1532', cn: '热情见', table: mr8d1532.R8D1532, of: mr8d1532.r8d1532Of, line: mr8d1532.r8d1532Line, level: mr8d1532.r8d1532Level, is: mr8d1532.isR8D1532, ids: mr8d1532.r8d1532Ids },
  { key: 'r8d1533', cn: '开朗见', table: mr8d1533.R8D1533, of: mr8d1533.r8d1533Of, line: mr8d1533.r8d1533Line, level: mr8d1533.r8d1533Level, is: mr8d1533.isR8D1533, ids: mr8d1533.r8d1533Ids },
  { key: 'r8d1534', cn: '乐观见', table: mr8d1534.R8D1534, of: mr8d1534.r8d1534Of, line: mr8d1534.r8d1534Line, level: mr8d1534.r8d1534Level, is: mr8d1534.isR8D1534, ids: mr8d1534.r8d1534Ids },
  { key: 'r8d1535', cn: '豁达见', table: mr8d1535.R8D1535, of: mr8d1535.r8d1535Of, line: mr8d1535.r8d1535Line, level: mr8d1535.r8d1535Level, is: mr8d1535.isR8D1535, ids: mr8d1535.r8d1535Ids },
  { key: 'r8d1536', cn: '大度见', table: mr8d1536.R8D1536, of: mr8d1536.r8d1536Of, line: mr8d1536.r8d1536Line, level: mr8d1536.r8d1536Level, is: mr8d1536.isR8D1536, ids: mr8d1536.r8d1536Ids },
  { key: 'r8d1537', cn: '宽容见', table: mr8d1537.R8D1537, of: mr8d1537.r8d1537Of, line: mr8d1537.r8d1537Line, level: mr8d1537.r8d1537Level, is: mr8d1537.isR8D1537, ids: mr8d1537.r8d1537Ids },
  { key: 'r8d1538', cn: '和善见', table: mr8d1538.R8D1538, of: mr8d1538.r8d1538Of, line: mr8d1538.r8d1538Line, level: mr8d1538.r8d1538Level, is: mr8d1538.isR8D1538, ids: mr8d1538.r8d1538Ids },
  { key: 'r8d1539', cn: '温和见', table: mr8d1539.R8D1539, of: mr8d1539.r8d1539Of, line: mr8d1539.r8d1539Line, level: mr8d1539.r8d1539Level, is: mr8d1539.isR8D1539, ids: mr8d1539.r8d1539Ids },
  { key: 'r8d1540', cn: '亲切见', table: mr8d1540.R8D1540, of: mr8d1540.r8d1540Of, line: mr8d1540.r8d1540Line, level: mr8d1540.r8d1540Level, is: mr8d1540.isR8D1540, ids: mr8d1540.r8d1540Ids },
  { key: 'r8d1541', cn: '谦逊见', table: mr8d1541.R8D1541, of: mr8d1541.r8d1541Of, line: mr8d1541.r8d1541Line, level: mr8d1541.r8d1541Level, is: mr8d1541.isR8D1541, ids: mr8d1541.r8d1541Ids },
  { key: 'r8d1542', cn: '虚心见', table: mr8d1542.R8D1542, of: mr8d1542.r8d1542Of, line: mr8d1542.r8d1542Line, level: mr8d1542.r8d1542Level, is: mr8d1542.isR8D1542, ids: mr8d1542.r8d1542Ids },
  { key: 'r8d1543', cn: '谨慎见', table: mr8d1543.R8D1543, of: mr8d1543.r8d1543Of, line: mr8d1543.r8d1543Line, level: mr8d1543.r8d1543Level, is: mr8d1543.isR8D1543, ids: mr8d1543.r8d1543Ids },
  { key: 'r8d1544', cn: '小心见', table: mr8d1544.R8D1544, of: mr8d1544.r8d1544Of, line: mr8d1544.r8d1544Line, level: mr8d1544.r8d1544Level, is: mr8d1544.isR8D1544, ids: mr8d1544.r8d1544Ids },
  { key: 'r8d1545', cn: '警觉见', table: mr8d1545.R8D1545, of: mr8d1545.r8d1545Of, line: mr8d1545.r8d1545Line, level: mr8d1545.r8d1545Level, is: mr8d1545.isR8D1545, ids: mr8d1545.r8d1545Ids },
  { key: 'r8d1546', cn: '机警见', table: mr8d1546.R8D1546, of: mr8d1546.r8d1546Of, line: mr8d1546.r8d1546Line, level: mr8d1546.r8d1546Level, is: mr8d1546.isR8D1546, ids: mr8d1546.r8d1546Ids },
  { key: 'r8d1547', cn: '精明见', table: mr8d1547.R8D1547, of: mr8d1547.r8d1547Of, line: mr8d1547.r8d1547Line, level: mr8d1547.r8d1547Level, is: mr8d1547.isR8D1547, ids: mr8d1547.r8d1547Ids },
  { key: 'r8d1548', cn: '老练见', table: mr8d1548.R8D1548, of: mr8d1548.r8d1548Of, line: mr8d1548.r8d1548Line, level: mr8d1548.r8d1548Level, is: mr8d1548.isR8D1548, ids: mr8d1548.r8d1548Ids },
  { key: 'r8d1549', cn: '圆滑见', table: mr8d1549.R8D1549, of: mr8d1549.r8d1549Of, line: mr8d1549.r8d1549Line, level: mr8d1549.r8d1549Level, is: mr8d1549.isR8D1549, ids: mr8d1549.r8d1549Ids },
  { key: 'r8d1550', cn: '世故见', table: mr8d1550.R8D1550, of: mr8d1550.r8d1550Of, line: mr8d1550.r8d1550Line, level: mr8d1550.r8d1550Level, is: mr8d1550.isR8D1550, ids: mr8d1550.r8d1550Ids },
  { key: 'r8d1551', cn: '正直见', table: mr8d1551.R8D1551, of: mr8d1551.r8d1551Of, line: mr8d1551.r8d1551Line, level: mr8d1551.r8d1551Level, is: mr8d1551.isR8D1551, ids: mr8d1551.r8d1551Ids },
  { key: 'r8d1552', cn: '耿直见', table: mr8d1552.R8D1552, of: mr8d1552.r8d1552Of, line: mr8d1552.r8d1552Line, level: mr8d1552.r8d1552Level, is: mr8d1552.isR8D1552, ids: mr8d1552.r8d1552Ids },
  { key: 'r8d1553', cn: '刚直见', table: mr8d1553.R8D1553, of: mr8d1553.r8d1553Of, line: mr8d1553.r8d1553Line, level: mr8d1553.r8d1553Level, is: mr8d1553.isR8D1553, ids: mr8d1553.r8d1553Ids },
  { key: 'r8d1554', cn: '仗义见', table: mr8d1554.R8D1554, of: mr8d1554.r8d1554Of, line: mr8d1554.r8d1554Line, level: mr8d1554.r8d1554Level, is: mr8d1554.isR8D1554, ids: mr8d1554.r8d1554Ids },
  { key: 'r8d1555', cn: '侠义见', table: mr8d1555.R8D1555, of: mr8d1555.r8d1555Of, line: mr8d1555.r8d1555Line, level: mr8d1555.r8d1555Level, is: mr8d1555.isR8D1555, ids: mr8d1555.r8d1555Ids },
  { key: 'r8d1556', cn: '仁厚见', table: mr8d1556.R8D1556, of: mr8d1556.r8d1556Of, line: mr8d1556.r8d1556Line, level: mr8d1556.r8d1556Level, is: mr8d1556.isR8D1556, ids: mr8d1556.r8d1556Ids },
  { key: 'r8d1557', cn: '慈悲见', table: mr8d1557.R8D1557, of: mr8d1557.r8d1557Of, line: mr8d1557.r8d1557Line, level: mr8d1557.r8d1557Level, is: mr8d1557.isR8D1557, ids: mr8d1557.r8d1557Ids },
  { key: 'r8d1558', cn: '善良见', table: mr8d1558.R8D1558, of: mr8d1558.r8d1558Of, line: mr8d1558.r8d1558Line, level: mr8d1558.r8d1558Level, is: mr8d1558.isR8D1558, ids: mr8d1558.r8d1558Ids },
  { key: 'r8d1559', cn: '纯真见', table: mr8d1559.R8D1559, of: mr8d1559.r8d1559Of, line: mr8d1559.r8d1559Line, level: mr8d1559.r8d1559Level, is: mr8d1559.isR8D1559, ids: mr8d1559.r8d1559Ids },
  { key: 'r8d1560', cn: '朴实见', table: mr8d1560.R8D1560, of: mr8d1560.r8d1560Of, line: mr8d1560.r8d1560Line, level: mr8d1560.r8d1560Level, is: mr8d1560.isR8D1560, ids: mr8d1560.r8d1560Ids },
  { key: 'r8d1561', cn: '幽默见', table: mr8d1561.R8D1561, of: mr8d1561.r8d1561Of, line: mr8d1561.r8d1561Line, level: mr8d1561.r8d1561Level, is: mr8d1561.isR8D1561, ids: mr8d1561.r8d1561Ids },
  { key: 'r8d1562', cn: '诙谐见', table: mr8d1562.R8D1562, of: mr8d1562.r8d1562Of, line: mr8d1562.r8d1562Line, level: mr8d1562.r8d1562Level, is: mr8d1562.isR8D1562, ids: mr8d1562.r8d1562Ids },
  { key: 'r8d1563', cn: '风趣见', table: mr8d1563.R8D1563, of: mr8d1563.r8d1563Of, line: mr8d1563.r8d1563Line, level: mr8d1563.r8d1563Level, is: mr8d1563.isR8D1563, ids: mr8d1563.r8d1563Ids },
  { key: 'r8d1564', cn: '滑稽见', table: mr8d1564.R8D1564, of: mr8d1564.r8d1564Of, line: mr8d1564.r8d1564Line, level: mr8d1564.r8d1564Level, is: mr8d1564.isR8D1564, ids: mr8d1564.r8d1564Ids },
  { key: 'r8d1565', cn: '自信见', table: mr8d1565.R8D1565, of: mr8d1565.r8d1565Of, line: mr8d1565.r8d1565Line, level: mr8d1565.r8d1565Level, is: mr8d1565.isR8D1565, ids: mr8d1565.r8d1565Ids },
  { key: 'r8d1566', cn: '自强见', table: mr8d1566.R8D1566, of: mr8d1566.r8d1566Of, line: mr8d1566.r8d1566Line, level: mr8d1566.r8d1566Level, is: mr8d1566.isR8D1566, ids: mr8d1566.r8d1566Ids },
  { key: 'r8d1567', cn: '自立见', table: mr8d1567.R8D1567, of: mr8d1567.r8d1567Of, line: mr8d1567.r8d1567Line, level: mr8d1567.r8d1567Level, is: mr8d1567.isR8D1567, ids: mr8d1567.r8d1567Ids },
  { key: 'r8d1568', cn: '勇猛见', table: mr8d1568.R8D1568, of: mr8d1568.r8d1568Of, line: mr8d1568.r8d1568Line, level: mr8d1568.r8d1568Level, is: mr8d1568.isR8D1568, ids: mr8d1568.r8d1568Ids },
  { key: 'r8d1569', cn: '英勇见', table: mr8d1569.R8D1569, of: mr8d1569.r8d1569Of, line: mr8d1569.r8d1569Line, level: mr8d1569.r8d1569Level, is: mr8d1569.isR8D1569, ids: mr8d1569.r8d1569Ids },
  { key: 'r8d1570', cn: '无畏见', table: mr8d1570.R8D1570, of: mr8d1570.r8d1570Of, line: mr8d1570.r8d1570Line, level: mr8d1570.r8d1570Level, is: mr8d1570.isR8D1570, ids: mr8d1570.r8d1570Ids },
  { key: 'r8d1571', cn: '大胆见', table: mr8d1571.R8D1571, of: mr8d1571.r8d1571Of, line: mr8d1571.r8d1571Line, level: mr8d1571.r8d1571Level, is: mr8d1571.isR8D1571, ids: mr8d1571.r8d1571Ids },
  { key: 'r8d1572', cn: '豪爽见', table: mr8d1572.R8D1572, of: mr8d1572.r8d1572Of, line: mr8d1572.r8d1572Line, level: mr8d1572.r8d1572Level, is: mr8d1572.isR8D1572, ids: mr8d1572.r8d1572Ids },
  { key: 'r8d1573', cn: '豪迈见', table: mr8d1573.R8D1573, of: mr8d1573.r8d1573Of, line: mr8d1573.r8d1573Line, level: mr8d1573.r8d1573Level, is: mr8d1573.isR8D1573, ids: mr8d1573.r8d1573Ids },
  { key: 'r8d1574', cn: '粗犷见', table: mr8d1574.R8D1574, of: mr8d1574.r8d1574Of, line: mr8d1574.r8d1574Line, level: mr8d1574.r8d1574Level, is: mr8d1574.isR8D1574, ids: mr8d1574.r8d1574Ids },
  { key: 'r8d1575', cn: '豪放见', table: mr8d1575.R8D1575, of: mr8d1575.r8d1575Of, line: mr8d1575.r8d1575Line, level: mr8d1575.r8d1575Level, is: mr8d1575.isR8D1575, ids: mr8d1575.r8d1575Ids },
  { key: 'r8d1576', cn: '直率见', table: mr8d1576.R8D1576, of: mr8d1576.r8d1576Of, line: mr8d1576.r8d1576Line, level: mr8d1576.r8d1576Level, is: mr8d1576.isR8D1576, ids: mr8d1576.r8d1576Ids },
  { key: 'r8d1577', cn: '坦率见', table: mr8d1577.R8D1577, of: mr8d1577.r8d1577Of, line: mr8d1577.r8d1577Line, level: mr8d1577.r8d1577Level, is: mr8d1577.isR8D1577, ids: mr8d1577.r8d1577Ids },
  { key: 'r8d1578', cn: '真诚见', table: mr8d1578.R8D1578, of: mr8d1578.r8d1578Of, line: mr8d1578.r8d1578Line, level: mr8d1578.r8d1578Level, is: mr8d1578.isR8D1578, ids: mr8d1578.r8d1578Ids },
  { key: 'r8d1579', cn: '细腻见', table: mr8d1579.R8D1579, of: mr8d1579.r8d1579Of, line: mr8d1579.r8d1579Line, level: mr8d1579.r8d1579Level, is: mr8d1579.isR8D1579, ids: mr8d1579.r8d1579Ids },
  { key: 'r8d1580', cn: '温柔见', table: mr8d1580.R8D1580, of: mr8d1580.r8d1580Of, line: mr8d1580.r8d1580Line, level: mr8d1580.r8d1580Level, is: mr8d1580.isR8D1580, ids: mr8d1580.r8d1580Ids },
  { key: 'r8d1581', cn: '体贴见', table: mr8d1581.R8D1581, of: mr8d1581.r8d1581Of, line: mr8d1581.r8d1581Line, level: mr8d1581.r8d1581Level, is: mr8d1581.isR8D1581, ids: mr8d1581.r8d1581Ids },
  { key: 'r8d1582', cn: '周到见', table: mr8d1582.R8D1582, of: mr8d1582.r8d1582Of, line: mr8d1582.r8d1582Line, level: mr8d1582.r8d1582Level, is: mr8d1582.isR8D1582, ids: mr8d1582.r8d1582Ids },
  { key: 'r8d1583', cn: '勤俭见', table: mr8d1583.R8D1583, of: mr8d1583.r8d1583Of, line: mr8d1583.r8d1583Line, level: mr8d1583.r8d1583Level, is: mr8d1583.isR8D1583, ids: mr8d1583.r8d1583Ids },
  { key: 'r8d1584', cn: '朴素见', table: mr8d1584.R8D1584, of: mr8d1584.r8d1584Of, line: mr8d1584.r8d1584Line, level: mr8d1584.r8d1584Level, is: mr8d1584.isR8D1584, ids: mr8d1584.r8d1584Ids },
  { key: 'r8d1585', cn: '节俭见', table: mr8d1585.R8D1585, of: mr8d1585.r8d1585Of, line: mr8d1585.r8d1585Line, level: mr8d1585.r8d1585Level, is: mr8d1585.isR8D1585, ids: mr8d1585.r8d1585Ids },
  { key: 'r8d1586', cn: '节约见', table: mr8d1586.R8D1586, of: mr8d1586.r8d1586Of, line: mr8d1586.r8d1586Line, level: mr8d1586.r8d1586Level, is: mr8d1586.isR8D1586, ids: mr8d1586.r8d1586Ids },
  { key: 'r8d1587', cn: '廉洁见', table: mr8d1587.R8D1587, of: mr8d1587.r8d1587Of, line: mr8d1587.r8d1587Line, level: mr8d1587.r8d1587Level, is: mr8d1587.isR8D1587, ids: mr8d1587.r8d1587Ids },
  { key: 'r8d1588', cn: '清白见', table: mr8d1588.R8D1588, of: mr8d1588.r8d1588Of, line: mr8d1588.r8d1588Line, level: mr8d1588.r8d1588Level, is: mr8d1588.isR8D1588, ids: mr8d1588.r8d1588Ids },
  { key: 'r8d1589', cn: '守信见', table: mr8d1589.R8D1589, of: mr8d1589.r8d1589Of, line: mr8d1589.r8d1589Line, level: mr8d1589.r8d1589Level, is: mr8d1589.isR8D1589, ids: mr8d1589.r8d1589Ids },
  { key: 'r8d1590', cn: '守时见', table: mr8d1590.R8D1590, of: mr8d1590.r8d1590Of, line: mr8d1590.r8d1590Line, level: mr8d1590.r8d1590Level, is: mr8d1590.isR8D1590, ids: mr8d1590.r8d1590Ids },
  { key: 'r8d1591', cn: '负责见', table: mr8d1591.R8D1591, of: mr8d1591.r8d1591Of, line: mr8d1591.r8d1591Line, level: mr8d1591.r8d1591Level, is: mr8d1591.isR8D1591, ids: mr8d1591.r8d1591Ids },
  { key: 'r8d1592', cn: '担当见', table: mr8d1592.R8D1592, of: mr8d1592.r8d1592Of, line: mr8d1592.r8d1592Line, level: mr8d1592.r8d1592Level, is: mr8d1592.isR8D1592, ids: mr8d1592.r8d1592Ids },
  { key: 'r8d1593', cn: '无私见', table: mr8d1593.R8D1593, of: mr8d1593.r8d1593Of, line: mr8d1593.r8d1593Line, level: mr8d1593.r8d1593Level, is: mr8d1593.isR8D1593, ids: mr8d1593.r8d1593Ids },
  { key: 'r8d1594', cn: '慷慨见', table: mr8d1594.R8D1594, of: mr8d1594.r8d1594Of, line: mr8d1594.r8d1594Line, level: mr8d1594.r8d1594Level, is: mr8d1594.isR8D1594, ids: mr8d1594.r8d1594Ids },
  { key: 'r8d1595', cn: '大方见', table: mr8d1595.R8D1595, of: mr8d1595.r8d1595Of, line: mr8d1595.r8d1595Line, level: mr8d1595.r8d1595Level, is: mr8d1595.isR8D1595, ids: mr8d1595.r8d1595Ids },
  { key: 'r8d1596', cn: '专心见', table: mr8d1596.R8D1596, of: mr8d1596.r8d1596Of, line: mr8d1596.r8d1596Line, level: mr8d1596.r8d1596Level, is: mr8d1596.isR8D1596, ids: mr8d1596.r8d1596Ids },
  { key: 'r8d1597', cn: '恒心见', table: mr8d1597.R8D1597, of: mr8d1597.r8d1597Of, line: mr8d1597.r8d1597Line, level: mr8d1597.r8d1597Level, is: mr8d1597.isR8D1597, ids: mr8d1597.r8d1597Ids },
  { key: 'r8d1598', cn: '毅力见', table: mr8d1598.R8D1598, of: mr8d1598.r8d1598Of, line: mr8d1598.r8d1598Line, level: mr8d1598.r8d1598Level, is: mr8d1598.isR8D1598, ids: mr8d1598.r8d1598Ids },
  { key: 'r8d1599', cn: '机智见', table: mr8d1599.R8D1599, of: mr8d1599.r8d1599Of, line: mr8d1599.r8d1599Line, level: mr8d1599.r8d1599Level, is: mr8d1599.isR8D1599, ids: mr8d1599.r8d1599Ids },
  { key: 'r8d1600', cn: '灵巧见', table: mr8d1600.R8D1600, of: mr8d1600.r8d1600Of, line: mr8d1600.r8d1600Line, level: mr8d1600.r8d1600Level, is: mr8d1600.isR8D1600, ids: mr8d1600.r8d1600Ids },
  { key: 'r8d1601', cn: '聪慧识', table: mr8d1601.R8D1601, of: mr8d1601.r8d1601Of, line: mr8d1601.r8d1601Line, level: mr8d1601.r8d1601Level, is: mr8d1601.isR8D1601, ids: mr8d1601.r8d1601Ids },
  { key: 'r8d1602', cn: '睿智识', table: mr8d1602.R8D1602, of: mr8d1602.r8d1602Of, line: mr8d1602.r8d1602Line, level: mr8d1602.r8d1602Level, is: mr8d1602.isR8D1602, ids: mr8d1602.r8d1602Ids },
  { key: 'r8d1603', cn: '机敏识', table: mr8d1603.R8D1603, of: mr8d1603.r8d1603Of, line: mr8d1603.r8d1603Line, level: mr8d1603.r8d1603Level, is: mr8d1603.isR8D1603, ids: mr8d1603.r8d1603Ids },
  { key: 'r8d1604', cn: '伶俐识', table: mr8d1604.R8D1604, of: mr8d1604.r8d1604Of, line: mr8d1604.r8d1604Line, level: mr8d1604.r8d1604Level, is: mr8d1604.isR8D1604, ids: mr8d1604.r8d1604Ids },
  { key: 'r8d1605', cn: '敏锐识', table: mr8d1605.R8D1605, of: mr8d1605.r8d1605Of, line: mr8d1605.r8d1605Line, level: mr8d1605.r8d1605Level, is: mr8d1605.isR8D1605, ids: mr8d1605.r8d1605Ids },
  { key: 'r8d1606', cn: '果敢识', table: mr8d1606.R8D1606, of: mr8d1606.r8d1606Of, line: mr8d1606.r8d1606Line, level: mr8d1606.r8d1606Level, is: mr8d1606.isR8D1606, ids: mr8d1606.r8d1606Ids },
  { key: 'r8d1607', cn: '坚毅识', table: mr8d1607.R8D1607, of: mr8d1607.r8d1607Of, line: mr8d1607.r8d1607Line, level: mr8d1607.r8d1607Level, is: mr8d1607.isR8D1607, ids: mr8d1607.r8d1607Ids },
  { key: 'r8d1608', cn: '沉稳识', table: mr8d1608.R8D1608, of: mr8d1608.r8d1608Of, line: mr8d1608.r8d1608Line, level: mr8d1608.r8d1608Level, is: mr8d1608.isR8D1608, ids: mr8d1608.r8d1608Ids },
  { key: 'r8d1609', cn: '沉着识', table: mr8d1609.R8D1609, of: mr8d1609.r8d1609Of, line: mr8d1609.r8d1609Line, level: mr8d1609.r8d1609Level, is: mr8d1609.isR8D1609, ids: mr8d1609.r8d1609Ids },
  { key: 'r8d1610', cn: '冷静识', table: mr8d1610.R8D1610, of: mr8d1610.r8d1610Of, line: mr8d1610.r8d1610Line, level: mr8d1610.r8d1610Level, is: mr8d1610.isR8D1610, ids: mr8d1610.r8d1610Ids },
  { key: 'r8d1611', cn: '从容识', table: mr8d1611.R8D1611, of: mr8d1611.r8d1611Of, line: mr8d1611.r8d1611Line, level: mr8d1611.r8d1611Level, is: mr8d1611.isR8D1611, ids: mr8d1611.r8d1611Ids },
  { key: 'r8d1612', cn: '镇定识', table: mr8d1612.R8D1612, of: mr8d1612.r8d1612Of, line: mr8d1612.r8d1612Line, level: mr8d1612.r8d1612Level, is: mr8d1612.isR8D1612, ids: mr8d1612.r8d1612Ids },
  { key: 'r8d1613', cn: '果断识', table: mr8d1613.R8D1613, of: mr8d1613.r8d1613Of, line: mr8d1613.r8d1613Line, level: mr8d1613.r8d1613Level, is: mr8d1613.isR8D1613, ids: mr8d1613.r8d1613Ids },
  { key: 'r8d1614', cn: '决绝识', table: mr8d1614.R8D1614, of: mr8d1614.r8d1614Of, line: mr8d1614.r8d1614Line, level: mr8d1614.r8d1614Level, is: mr8d1614.isR8D1614, ids: mr8d1614.r8d1614Ids },
  { key: 'r8d1615', cn: '刚强识', table: mr8d1615.R8D1615, of: mr8d1615.r8d1615Of, line: mr8d1615.r8d1615Line, level: mr8d1615.r8d1615Level, is: mr8d1615.isR8D1615, ids: mr8d1615.r8d1615Ids },
  { key: 'r8d1616', cn: '倔强识', table: mr8d1616.R8D1616, of: mr8d1616.r8d1616Of, line: mr8d1616.r8d1616Line, level: mr8d1616.r8d1616Level, is: mr8d1616.isR8D1616, ids: mr8d1616.r8d1616Ids },
  { key: 'r8d1617', cn: '执着识', table: mr8d1617.R8D1617, of: mr8d1617.r8d1617Of, line: mr8d1617.r8d1617Line, level: mr8d1617.r8d1617Level, is: mr8d1617.isR8D1617, ids: mr8d1617.r8d1617Ids },
  { key: 'r8d1618', cn: '勤勉识', table: mr8d1618.R8D1618, of: mr8d1618.r8d1618Of, line: mr8d1618.r8d1618Line, level: mr8d1618.r8d1618Level, is: mr8d1618.isR8D1618, ids: mr8d1618.r8d1618Ids },
  { key: 'r8d1619', cn: '勤快识', table: mr8d1619.R8D1619, of: mr8d1619.r8d1619Of, line: mr8d1619.r8d1619Line, level: mr8d1619.r8d1619Level, is: mr8d1619.isR8D1619, ids: mr8d1619.r8d1619Ids },
  { key: 'r8d1620', cn: '刻苦识', table: mr8d1620.R8D1620, of: mr8d1620.r8d1620Of, line: mr8d1620.r8d1620Line, level: mr8d1620.r8d1620Level, is: mr8d1620.isR8D1620, ids: mr8d1620.r8d1620Ids },
  { key: 'r8d1621', cn: '认真识', table: mr8d1621.R8D1621, of: mr8d1621.r8d1621Of, line: mr8d1621.r8d1621Line, level: mr8d1621.r8d1621Level, is: mr8d1621.isR8D1621, ids: mr8d1621.r8d1621Ids },
  { key: 'r8d1622', cn: '严谨识', table: mr8d1622.R8D1622, of: mr8d1622.r8d1622Of, line: mr8d1622.r8d1622Line, level: mr8d1622.r8d1622Level, is: mr8d1622.isR8D1622, ids: mr8d1622.r8d1622Ids },
  { key: 'r8d1623', cn: '细致识', table: mr8d1623.R8D1623, of: mr8d1623.r8d1623Of, line: mr8d1623.r8d1623Line, level: mr8d1623.r8d1623Level, is: mr8d1623.isR8D1623, ids: mr8d1623.r8d1623Ids },
  { key: 'r8d1624', cn: '细心识', table: mr8d1624.R8D1624, of: mr8d1624.r8d1624Of, line: mr8d1624.r8d1624Line, level: mr8d1624.r8d1624Level, is: mr8d1624.isR8D1624, ids: mr8d1624.r8d1624Ids },
  { key: 'r8d1625', cn: '耐心识', table: mr8d1625.R8D1625, of: mr8d1625.r8d1625Of, line: mr8d1625.r8d1625Line, level: mr8d1625.r8d1625Level, is: mr8d1625.isR8D1625, ids: mr8d1625.r8d1625Ids },
  { key: 'r8d1626', cn: '踏实识', table: mr8d1626.R8D1626, of: mr8d1626.r8d1626Of, line: mr8d1626.r8d1626Line, level: mr8d1626.r8d1626Level, is: mr8d1626.isR8D1626, ids: mr8d1626.r8d1626Ids },
  { key: 'r8d1627', cn: '稳重识', table: mr8d1627.R8D1627, of: mr8d1627.r8d1627Of, line: mr8d1627.r8d1627Line, level: mr8d1627.r8d1627Level, is: mr8d1627.isR8D1627, ids: mr8d1627.r8d1627Ids },
  { key: 'r8d1628', cn: '老实识', table: mr8d1628.R8D1628, of: mr8d1628.r8d1628Of, line: mr8d1628.r8d1628Line, level: mr8d1628.r8d1628Level, is: mr8d1628.isR8D1628, ids: mr8d1628.r8d1628Ids },
  { key: 'r8d1629', cn: '忠厚识', table: mr8d1629.R8D1629, of: mr8d1629.r8d1629Of, line: mr8d1629.r8d1629Line, level: mr8d1629.r8d1629Level, is: mr8d1629.isR8D1629, ids: mr8d1629.r8d1629Ids },
  { key: 'r8d1630', cn: '诚恳识', table: mr8d1630.R8D1630, of: mr8d1630.r8d1630Of, line: mr8d1630.r8d1630Line, level: mr8d1630.r8d1630Level, is: mr8d1630.isR8D1630, ids: mr8d1630.r8d1630Ids },
  { key: 'r8d1631', cn: '热忱识', table: mr8d1631.R8D1631, of: mr8d1631.r8d1631Of, line: mr8d1631.r8d1631Line, level: mr8d1631.r8d1631Level, is: mr8d1631.isR8D1631, ids: mr8d1631.r8d1631Ids },
  { key: 'r8d1632', cn: '热情识', table: mr8d1632.R8D1632, of: mr8d1632.r8d1632Of, line: mr8d1632.r8d1632Line, level: mr8d1632.r8d1632Level, is: mr8d1632.isR8D1632, ids: mr8d1632.r8d1632Ids },
  { key: 'r8d1633', cn: '开朗识', table: mr8d1633.R8D1633, of: mr8d1633.r8d1633Of, line: mr8d1633.r8d1633Line, level: mr8d1633.r8d1633Level, is: mr8d1633.isR8D1633, ids: mr8d1633.r8d1633Ids },
  { key: 'r8d1634', cn: '乐观识', table: mr8d1634.R8D1634, of: mr8d1634.r8d1634Of, line: mr8d1634.r8d1634Line, level: mr8d1634.r8d1634Level, is: mr8d1634.isR8D1634, ids: mr8d1634.r8d1634Ids },
  { key: 'r8d1635', cn: '豁达识', table: mr8d1635.R8D1635, of: mr8d1635.r8d1635Of, line: mr8d1635.r8d1635Line, level: mr8d1635.r8d1635Level, is: mr8d1635.isR8D1635, ids: mr8d1635.r8d1635Ids },
  { key: 'r8d1636', cn: '大度识', table: mr8d1636.R8D1636, of: mr8d1636.r8d1636Of, line: mr8d1636.r8d1636Line, level: mr8d1636.r8d1636Level, is: mr8d1636.isR8D1636, ids: mr8d1636.r8d1636Ids },
  { key: 'r8d1637', cn: '宽容识', table: mr8d1637.R8D1637, of: mr8d1637.r8d1637Of, line: mr8d1637.r8d1637Line, level: mr8d1637.r8d1637Level, is: mr8d1637.isR8D1637, ids: mr8d1637.r8d1637Ids },
  { key: 'r8d1638', cn: '和善识', table: mr8d1638.R8D1638, of: mr8d1638.r8d1638Of, line: mr8d1638.r8d1638Line, level: mr8d1638.r8d1638Level, is: mr8d1638.isR8D1638, ids: mr8d1638.r8d1638Ids },
  { key: 'r8d1639', cn: '温和识', table: mr8d1639.R8D1639, of: mr8d1639.r8d1639Of, line: mr8d1639.r8d1639Line, level: mr8d1639.r8d1639Level, is: mr8d1639.isR8D1639, ids: mr8d1639.r8d1639Ids },
  { key: 'r8d1640', cn: '亲切识', table: mr8d1640.R8D1640, of: mr8d1640.r8d1640Of, line: mr8d1640.r8d1640Line, level: mr8d1640.r8d1640Level, is: mr8d1640.isR8D1640, ids: mr8d1640.r8d1640Ids },
  { key: 'r8d1641', cn: '谦逊识', table: mr8d1641.R8D1641, of: mr8d1641.r8d1641Of, line: mr8d1641.r8d1641Line, level: mr8d1641.r8d1641Level, is: mr8d1641.isR8D1641, ids: mr8d1641.r8d1641Ids },
  { key: 'r8d1642', cn: '虚心识', table: mr8d1642.R8D1642, of: mr8d1642.r8d1642Of, line: mr8d1642.r8d1642Line, level: mr8d1642.r8d1642Level, is: mr8d1642.isR8D1642, ids: mr8d1642.r8d1642Ids },
  { key: 'r8d1643', cn: '谨慎识', table: mr8d1643.R8D1643, of: mr8d1643.r8d1643Of, line: mr8d1643.r8d1643Line, level: mr8d1643.r8d1643Level, is: mr8d1643.isR8D1643, ids: mr8d1643.r8d1643Ids },
  { key: 'r8d1644', cn: '小心识', table: mr8d1644.R8D1644, of: mr8d1644.r8d1644Of, line: mr8d1644.r8d1644Line, level: mr8d1644.r8d1644Level, is: mr8d1644.isR8D1644, ids: mr8d1644.r8d1644Ids },
  { key: 'r8d1645', cn: '警觉识', table: mr8d1645.R8D1645, of: mr8d1645.r8d1645Of, line: mr8d1645.r8d1645Line, level: mr8d1645.r8d1645Level, is: mr8d1645.isR8D1645, ids: mr8d1645.r8d1645Ids },
  { key: 'r8d1646', cn: '机警识', table: mr8d1646.R8D1646, of: mr8d1646.r8d1646Of, line: mr8d1646.r8d1646Line, level: mr8d1646.r8d1646Level, is: mr8d1646.isR8D1646, ids: mr8d1646.r8d1646Ids },
  { key: 'r8d1647', cn: '精明识', table: mr8d1647.R8D1647, of: mr8d1647.r8d1647Of, line: mr8d1647.r8d1647Line, level: mr8d1647.r8d1647Level, is: mr8d1647.isR8D1647, ids: mr8d1647.r8d1647Ids },
  { key: 'r8d1648', cn: '老练识', table: mr8d1648.R8D1648, of: mr8d1648.r8d1648Of, line: mr8d1648.r8d1648Line, level: mr8d1648.r8d1648Level, is: mr8d1648.isR8D1648, ids: mr8d1648.r8d1648Ids },
  { key: 'r8d1649', cn: '圆滑识', table: mr8d1649.R8D1649, of: mr8d1649.r8d1649Of, line: mr8d1649.r8d1649Line, level: mr8d1649.r8d1649Level, is: mr8d1649.isR8D1649, ids: mr8d1649.r8d1649Ids },
  { key: 'r8d1650', cn: '世故识', table: mr8d1650.R8D1650, of: mr8d1650.r8d1650Of, line: mr8d1650.r8d1650Line, level: mr8d1650.r8d1650Level, is: mr8d1650.isR8D1650, ids: mr8d1650.r8d1650Ids },
  { key: 'r8d1651', cn: '正直识', table: mr8d1651.R8D1651, of: mr8d1651.r8d1651Of, line: mr8d1651.r8d1651Line, level: mr8d1651.r8d1651Level, is: mr8d1651.isR8D1651, ids: mr8d1651.r8d1651Ids },
  { key: 'r8d1652', cn: '耿直识', table: mr8d1652.R8D1652, of: mr8d1652.r8d1652Of, line: mr8d1652.r8d1652Line, level: mr8d1652.r8d1652Level, is: mr8d1652.isR8D1652, ids: mr8d1652.r8d1652Ids },
  { key: 'r8d1653', cn: '刚直识', table: mr8d1653.R8D1653, of: mr8d1653.r8d1653Of, line: mr8d1653.r8d1653Line, level: mr8d1653.r8d1653Level, is: mr8d1653.isR8D1653, ids: mr8d1653.r8d1653Ids },
  { key: 'r8d1654', cn: '仗义识', table: mr8d1654.R8D1654, of: mr8d1654.r8d1654Of, line: mr8d1654.r8d1654Line, level: mr8d1654.r8d1654Level, is: mr8d1654.isR8D1654, ids: mr8d1654.r8d1654Ids },
  { key: 'r8d1655', cn: '侠义识', table: mr8d1655.R8D1655, of: mr8d1655.r8d1655Of, line: mr8d1655.r8d1655Line, level: mr8d1655.r8d1655Level, is: mr8d1655.isR8D1655, ids: mr8d1655.r8d1655Ids },
  { key: 'r8d1656', cn: '仁厚识', table: mr8d1656.R8D1656, of: mr8d1656.r8d1656Of, line: mr8d1656.r8d1656Line, level: mr8d1656.r8d1656Level, is: mr8d1656.isR8D1656, ids: mr8d1656.r8d1656Ids },
  { key: 'r8d1657', cn: '慈悲识', table: mr8d1657.R8D1657, of: mr8d1657.r8d1657Of, line: mr8d1657.r8d1657Line, level: mr8d1657.r8d1657Level, is: mr8d1657.isR8D1657, ids: mr8d1657.r8d1657Ids },
  { key: 'r8d1658', cn: '善良识', table: mr8d1658.R8D1658, of: mr8d1658.r8d1658Of, line: mr8d1658.r8d1658Line, level: mr8d1658.r8d1658Level, is: mr8d1658.isR8D1658, ids: mr8d1658.r8d1658Ids },
  { key: 'r8d1659', cn: '纯真识', table: mr8d1659.R8D1659, of: mr8d1659.r8d1659Of, line: mr8d1659.r8d1659Line, level: mr8d1659.r8d1659Level, is: mr8d1659.isR8D1659, ids: mr8d1659.r8d1659Ids },
  { key: 'r8d1660', cn: '朴实识', table: mr8d1660.R8D1660, of: mr8d1660.r8d1660Of, line: mr8d1660.r8d1660Line, level: mr8d1660.r8d1660Level, is: mr8d1660.isR8D1660, ids: mr8d1660.r8d1660Ids },
  { key: 'r8d1661', cn: '幽默识', table: mr8d1661.R8D1661, of: mr8d1661.r8d1661Of, line: mr8d1661.r8d1661Line, level: mr8d1661.r8d1661Level, is: mr8d1661.isR8D1661, ids: mr8d1661.r8d1661Ids },
  { key: 'r8d1662', cn: '诙谐识', table: mr8d1662.R8D1662, of: mr8d1662.r8d1662Of, line: mr8d1662.r8d1662Line, level: mr8d1662.r8d1662Level, is: mr8d1662.isR8D1662, ids: mr8d1662.r8d1662Ids },
  { key: 'r8d1663', cn: '风趣识', table: mr8d1663.R8D1663, of: mr8d1663.r8d1663Of, line: mr8d1663.r8d1663Line, level: mr8d1663.r8d1663Level, is: mr8d1663.isR8D1663, ids: mr8d1663.r8d1663Ids },
  { key: 'r8d1664', cn: '滑稽识', table: mr8d1664.R8D1664, of: mr8d1664.r8d1664Of, line: mr8d1664.r8d1664Line, level: mr8d1664.r8d1664Level, is: mr8d1664.isR8D1664, ids: mr8d1664.r8d1664Ids },
  { key: 'r8d1665', cn: '自信识', table: mr8d1665.R8D1665, of: mr8d1665.r8d1665Of, line: mr8d1665.r8d1665Line, level: mr8d1665.r8d1665Level, is: mr8d1665.isR8D1665, ids: mr8d1665.r8d1665Ids },
  { key: 'r8d1666', cn: '自强识', table: mr8d1666.R8D1666, of: mr8d1666.r8d1666Of, line: mr8d1666.r8d1666Line, level: mr8d1666.r8d1666Level, is: mr8d1666.isR8D1666, ids: mr8d1666.r8d1666Ids },
  { key: 'r8d1667', cn: '自立识', table: mr8d1667.R8D1667, of: mr8d1667.r8d1667Of, line: mr8d1667.r8d1667Line, level: mr8d1667.r8d1667Level, is: mr8d1667.isR8D1667, ids: mr8d1667.r8d1667Ids },
  { key: 'r8d1668', cn: '勇猛识', table: mr8d1668.R8D1668, of: mr8d1668.r8d1668Of, line: mr8d1668.r8d1668Line, level: mr8d1668.r8d1668Level, is: mr8d1668.isR8D1668, ids: mr8d1668.r8d1668Ids },
  { key: 'r8d1669', cn: '英勇识', table: mr8d1669.R8D1669, of: mr8d1669.r8d1669Of, line: mr8d1669.r8d1669Line, level: mr8d1669.r8d1669Level, is: mr8d1669.isR8D1669, ids: mr8d1669.r8d1669Ids },
  { key: 'r8d1670', cn: '无畏识', table: mr8d1670.R8D1670, of: mr8d1670.r8d1670Of, line: mr8d1670.r8d1670Line, level: mr8d1670.r8d1670Level, is: mr8d1670.isR8D1670, ids: mr8d1670.r8d1670Ids },
  { key: 'r8d1671', cn: '大胆识', table: mr8d1671.R8D1671, of: mr8d1671.r8d1671Of, line: mr8d1671.r8d1671Line, level: mr8d1671.r8d1671Level, is: mr8d1671.isR8D1671, ids: mr8d1671.r8d1671Ids },
  { key: 'r8d1672', cn: '豪爽识', table: mr8d1672.R8D1672, of: mr8d1672.r8d1672Of, line: mr8d1672.r8d1672Line, level: mr8d1672.r8d1672Level, is: mr8d1672.isR8D1672, ids: mr8d1672.r8d1672Ids },
  { key: 'r8d1673', cn: '豪迈识', table: mr8d1673.R8D1673, of: mr8d1673.r8d1673Of, line: mr8d1673.r8d1673Line, level: mr8d1673.r8d1673Level, is: mr8d1673.isR8D1673, ids: mr8d1673.r8d1673Ids },
  { key: 'r8d1674', cn: '粗犷识', table: mr8d1674.R8D1674, of: mr8d1674.r8d1674Of, line: mr8d1674.r8d1674Line, level: mr8d1674.r8d1674Level, is: mr8d1674.isR8D1674, ids: mr8d1674.r8d1674Ids },
  { key: 'r8d1675', cn: '豪放识', table: mr8d1675.R8D1675, of: mr8d1675.r8d1675Of, line: mr8d1675.r8d1675Line, level: mr8d1675.r8d1675Level, is: mr8d1675.isR8D1675, ids: mr8d1675.r8d1675Ids },
  { key: 'r8d1676', cn: '直率识', table: mr8d1676.R8D1676, of: mr8d1676.r8d1676Of, line: mr8d1676.r8d1676Line, level: mr8d1676.r8d1676Level, is: mr8d1676.isR8D1676, ids: mr8d1676.r8d1676Ids },
  { key: 'r8d1677', cn: '坦率识', table: mr8d1677.R8D1677, of: mr8d1677.r8d1677Of, line: mr8d1677.r8d1677Line, level: mr8d1677.r8d1677Level, is: mr8d1677.isR8D1677, ids: mr8d1677.r8d1677Ids },
  { key: 'r8d1678', cn: '真诚识', table: mr8d1678.R8D1678, of: mr8d1678.r8d1678Of, line: mr8d1678.r8d1678Line, level: mr8d1678.r8d1678Level, is: mr8d1678.isR8D1678, ids: mr8d1678.r8d1678Ids },
  { key: 'r8d1679', cn: '细腻识', table: mr8d1679.R8D1679, of: mr8d1679.r8d1679Of, line: mr8d1679.r8d1679Line, level: mr8d1679.r8d1679Level, is: mr8d1679.isR8D1679, ids: mr8d1679.r8d1679Ids },
  { key: 'r8d1680', cn: '温柔识', table: mr8d1680.R8D1680, of: mr8d1680.r8d1680Of, line: mr8d1680.r8d1680Line, level: mr8d1680.r8d1680Level, is: mr8d1680.isR8D1680, ids: mr8d1680.r8d1680Ids },
  { key: 'r8d1681', cn: '体贴识', table: mr8d1681.R8D1681, of: mr8d1681.r8d1681Of, line: mr8d1681.r8d1681Line, level: mr8d1681.r8d1681Level, is: mr8d1681.isR8D1681, ids: mr8d1681.r8d1681Ids },
  { key: 'r8d1682', cn: '周到识', table: mr8d1682.R8D1682, of: mr8d1682.r8d1682Of, line: mr8d1682.r8d1682Line, level: mr8d1682.r8d1682Level, is: mr8d1682.isR8D1682, ids: mr8d1682.r8d1682Ids },
  { key: 'r8d1683', cn: '勤俭识', table: mr8d1683.R8D1683, of: mr8d1683.r8d1683Of, line: mr8d1683.r8d1683Line, level: mr8d1683.r8d1683Level, is: mr8d1683.isR8D1683, ids: mr8d1683.r8d1683Ids },
  { key: 'r8d1684', cn: '朴素识', table: mr8d1684.R8D1684, of: mr8d1684.r8d1684Of, line: mr8d1684.r8d1684Line, level: mr8d1684.r8d1684Level, is: mr8d1684.isR8D1684, ids: mr8d1684.r8d1684Ids },
  { key: 'r8d1685', cn: '节俭识', table: mr8d1685.R8D1685, of: mr8d1685.r8d1685Of, line: mr8d1685.r8d1685Line, level: mr8d1685.r8d1685Level, is: mr8d1685.isR8D1685, ids: mr8d1685.r8d1685Ids },
  { key: 'r8d1686', cn: '节约识', table: mr8d1686.R8D1686, of: mr8d1686.r8d1686Of, line: mr8d1686.r8d1686Line, level: mr8d1686.r8d1686Level, is: mr8d1686.isR8D1686, ids: mr8d1686.r8d1686Ids },
  { key: 'r8d1687', cn: '廉洁识', table: mr8d1687.R8D1687, of: mr8d1687.r8d1687Of, line: mr8d1687.r8d1687Line, level: mr8d1687.r8d1687Level, is: mr8d1687.isR8D1687, ids: mr8d1687.r8d1687Ids },
  { key: 'r8d1688', cn: '清白识', table: mr8d1688.R8D1688, of: mr8d1688.r8d1688Of, line: mr8d1688.r8d1688Line, level: mr8d1688.r8d1688Level, is: mr8d1688.isR8D1688, ids: mr8d1688.r8d1688Ids },
  { key: 'r8d1689', cn: '守信识', table: mr8d1689.R8D1689, of: mr8d1689.r8d1689Of, line: mr8d1689.r8d1689Line, level: mr8d1689.r8d1689Level, is: mr8d1689.isR8D1689, ids: mr8d1689.r8d1689Ids },
  { key: 'r8d1690', cn: '守时识', table: mr8d1690.R8D1690, of: mr8d1690.r8d1690Of, line: mr8d1690.r8d1690Line, level: mr8d1690.r8d1690Level, is: mr8d1690.isR8D1690, ids: mr8d1690.r8d1690Ids },
  { key: 'r8d1691', cn: '负责识', table: mr8d1691.R8D1691, of: mr8d1691.r8d1691Of, line: mr8d1691.r8d1691Line, level: mr8d1691.r8d1691Level, is: mr8d1691.isR8D1691, ids: mr8d1691.r8d1691Ids },
  { key: 'r8d1692', cn: '担当识', table: mr8d1692.R8D1692, of: mr8d1692.r8d1692Of, line: mr8d1692.r8d1692Line, level: mr8d1692.r8d1692Level, is: mr8d1692.isR8D1692, ids: mr8d1692.r8d1692Ids },
  { key: 'r8d1693', cn: '无私识', table: mr8d1693.R8D1693, of: mr8d1693.r8d1693Of, line: mr8d1693.r8d1693Line, level: mr8d1693.r8d1693Level, is: mr8d1693.isR8D1693, ids: mr8d1693.r8d1693Ids },
  { key: 'r8d1694', cn: '慷慨识', table: mr8d1694.R8D1694, of: mr8d1694.r8d1694Of, line: mr8d1694.r8d1694Line, level: mr8d1694.r8d1694Level, is: mr8d1694.isR8D1694, ids: mr8d1694.r8d1694Ids },
  { key: 'r8d1695', cn: '大方识', table: mr8d1695.R8D1695, of: mr8d1695.r8d1695Of, line: mr8d1695.r8d1695Line, level: mr8d1695.r8d1695Level, is: mr8d1695.isR8D1695, ids: mr8d1695.r8d1695Ids },
  { key: 'r8d1696', cn: '专心识', table: mr8d1696.R8D1696, of: mr8d1696.r8d1696Of, line: mr8d1696.r8d1696Line, level: mr8d1696.r8d1696Level, is: mr8d1696.isR8D1696, ids: mr8d1696.r8d1696Ids },
  { key: 'r8d1697', cn: '恒心识', table: mr8d1697.R8D1697, of: mr8d1697.r8d1697Of, line: mr8d1697.r8d1697Line, level: mr8d1697.r8d1697Level, is: mr8d1697.isR8D1697, ids: mr8d1697.r8d1697Ids },
  { key: 'r8d1698', cn: '毅力识', table: mr8d1698.R8D1698, of: mr8d1698.r8d1698Of, line: mr8d1698.r8d1698Line, level: mr8d1698.r8d1698Level, is: mr8d1698.isR8D1698, ids: mr8d1698.r8d1698Ids },
  { key: 'r8d1699', cn: '机智识', table: mr8d1699.R8D1699, of: mr8d1699.r8d1699Of, line: mr8d1699.r8d1699Line, level: mr8d1699.r8d1699Level, is: mr8d1699.isR8D1699, ids: mr8d1699.r8d1699Ids },
  { key: 'r8d1700', cn: '灵巧识', table: mr8d1700.R8D1700, of: mr8d1700.r8d1700Of, line: mr8d1700.r8d1700Line, level: mr8d1700.r8d1700Level, is: mr8d1700.isR8D1700, ids: mr8d1700.r8d1700Ids },
  { key: 'r8d1701', cn: '聪慧品', table: mr8d1701.R8D1701, of: mr8d1701.r8d1701Of, line: mr8d1701.r8d1701Line, level: mr8d1701.r8d1701Level, is: mr8d1701.isR8D1701, ids: mr8d1701.r8d1701Ids },
  { key: 'r8d1702', cn: '睿智品', table: mr8d1702.R8D1702, of: mr8d1702.r8d1702Of, line: mr8d1702.r8d1702Line, level: mr8d1702.r8d1702Level, is: mr8d1702.isR8D1702, ids: mr8d1702.r8d1702Ids },
  { key: 'r8d1703', cn: '机敏品', table: mr8d1703.R8D1703, of: mr8d1703.r8d1703Of, line: mr8d1703.r8d1703Line, level: mr8d1703.r8d1703Level, is: mr8d1703.isR8D1703, ids: mr8d1703.r8d1703Ids },
  { key: 'r8d1704', cn: '伶俐品', table: mr8d1704.R8D1704, of: mr8d1704.r8d1704Of, line: mr8d1704.r8d1704Line, level: mr8d1704.r8d1704Level, is: mr8d1704.isR8D1704, ids: mr8d1704.r8d1704Ids },
  { key: 'r8d1705', cn: '敏锐品', table: mr8d1705.R8D1705, of: mr8d1705.r8d1705Of, line: mr8d1705.r8d1705Line, level: mr8d1705.r8d1705Level, is: mr8d1705.isR8D1705, ids: mr8d1705.r8d1705Ids },
  { key: 'r8d1706', cn: '果敢品', table: mr8d1706.R8D1706, of: mr8d1706.r8d1706Of, line: mr8d1706.r8d1706Line, level: mr8d1706.r8d1706Level, is: mr8d1706.isR8D1706, ids: mr8d1706.r8d1706Ids },
  { key: 'r8d1707', cn: '坚毅品', table: mr8d1707.R8D1707, of: mr8d1707.r8d1707Of, line: mr8d1707.r8d1707Line, level: mr8d1707.r8d1707Level, is: mr8d1707.isR8D1707, ids: mr8d1707.r8d1707Ids },
  { key: 'r8d1708', cn: '沉稳品', table: mr8d1708.R8D1708, of: mr8d1708.r8d1708Of, line: mr8d1708.r8d1708Line, level: mr8d1708.r8d1708Level, is: mr8d1708.isR8D1708, ids: mr8d1708.r8d1708Ids },
  { key: 'r8d1709', cn: '沉着品', table: mr8d1709.R8D1709, of: mr8d1709.r8d1709Of, line: mr8d1709.r8d1709Line, level: mr8d1709.r8d1709Level, is: mr8d1709.isR8D1709, ids: mr8d1709.r8d1709Ids },
  { key: 'r8d1710', cn: '冷静品', table: mr8d1710.R8D1710, of: mr8d1710.r8d1710Of, line: mr8d1710.r8d1710Line, level: mr8d1710.r8d1710Level, is: mr8d1710.isR8D1710, ids: mr8d1710.r8d1710Ids },
  { key: 'r8d1711', cn: '从容品', table: mr8d1711.R8D1711, of: mr8d1711.r8d1711Of, line: mr8d1711.r8d1711Line, level: mr8d1711.r8d1711Level, is: mr8d1711.isR8D1711, ids: mr8d1711.r8d1711Ids },
  { key: 'r8d1712', cn: '镇定品', table: mr8d1712.R8D1712, of: mr8d1712.r8d1712Of, line: mr8d1712.r8d1712Line, level: mr8d1712.r8d1712Level, is: mr8d1712.isR8D1712, ids: mr8d1712.r8d1712Ids },
  { key: 'r8d1713', cn: '果断品', table: mr8d1713.R8D1713, of: mr8d1713.r8d1713Of, line: mr8d1713.r8d1713Line, level: mr8d1713.r8d1713Level, is: mr8d1713.isR8D1713, ids: mr8d1713.r8d1713Ids },
  { key: 'r8d1714', cn: '决绝品', table: mr8d1714.R8D1714, of: mr8d1714.r8d1714Of, line: mr8d1714.r8d1714Line, level: mr8d1714.r8d1714Level, is: mr8d1714.isR8D1714, ids: mr8d1714.r8d1714Ids },
  { key: 'r8d1715', cn: '刚强品', table: mr8d1715.R8D1715, of: mr8d1715.r8d1715Of, line: mr8d1715.r8d1715Line, level: mr8d1715.r8d1715Level, is: mr8d1715.isR8D1715, ids: mr8d1715.r8d1715Ids },
  { key: 'r8d1716', cn: '倔强品', table: mr8d1716.R8D1716, of: mr8d1716.r8d1716Of, line: mr8d1716.r8d1716Line, level: mr8d1716.r8d1716Level, is: mr8d1716.isR8D1716, ids: mr8d1716.r8d1716Ids },
  { key: 'r8d1717', cn: '执着品', table: mr8d1717.R8D1717, of: mr8d1717.r8d1717Of, line: mr8d1717.r8d1717Line, level: mr8d1717.r8d1717Level, is: mr8d1717.isR8D1717, ids: mr8d1717.r8d1717Ids },
  { key: 'r8d1718', cn: '勤勉品', table: mr8d1718.R8D1718, of: mr8d1718.r8d1718Of, line: mr8d1718.r8d1718Line, level: mr8d1718.r8d1718Level, is: mr8d1718.isR8D1718, ids: mr8d1718.r8d1718Ids },
  { key: 'r8d1719', cn: '勤快品', table: mr8d1719.R8D1719, of: mr8d1719.r8d1719Of, line: mr8d1719.r8d1719Line, level: mr8d1719.r8d1719Level, is: mr8d1719.isR8D1719, ids: mr8d1719.r8d1719Ids },
  { key: 'r8d1720', cn: '刻苦品', table: mr8d1720.R8D1720, of: mr8d1720.r8d1720Of, line: mr8d1720.r8d1720Line, level: mr8d1720.r8d1720Level, is: mr8d1720.isR8D1720, ids: mr8d1720.r8d1720Ids },
  { key: 'r8d1721', cn: '认真品', table: mr8d1721.R8D1721, of: mr8d1721.r8d1721Of, line: mr8d1721.r8d1721Line, level: mr8d1721.r8d1721Level, is: mr8d1721.isR8D1721, ids: mr8d1721.r8d1721Ids },
  { key: 'r8d1722', cn: '严谨品', table: mr8d1722.R8D1722, of: mr8d1722.r8d1722Of, line: mr8d1722.r8d1722Line, level: mr8d1722.r8d1722Level, is: mr8d1722.isR8D1722, ids: mr8d1722.r8d1722Ids },
  { key: 'r8d1723', cn: '细致品', table: mr8d1723.R8D1723, of: mr8d1723.r8d1723Of, line: mr8d1723.r8d1723Line, level: mr8d1723.r8d1723Level, is: mr8d1723.isR8D1723, ids: mr8d1723.r8d1723Ids },
  { key: 'r8d1724', cn: '细心品', table: mr8d1724.R8D1724, of: mr8d1724.r8d1724Of, line: mr8d1724.r8d1724Line, level: mr8d1724.r8d1724Level, is: mr8d1724.isR8D1724, ids: mr8d1724.r8d1724Ids },
  { key: 'r8d1725', cn: '耐心品', table: mr8d1725.R8D1725, of: mr8d1725.r8d1725Of, line: mr8d1725.r8d1725Line, level: mr8d1725.r8d1725Level, is: mr8d1725.isR8D1725, ids: mr8d1725.r8d1725Ids },
  { key: 'r8d1726', cn: '踏实品', table: mr8d1726.R8D1726, of: mr8d1726.r8d1726Of, line: mr8d1726.r8d1726Line, level: mr8d1726.r8d1726Level, is: mr8d1726.isR8D1726, ids: mr8d1726.r8d1726Ids },
  { key: 'r8d1727', cn: '稳重品', table: mr8d1727.R8D1727, of: mr8d1727.r8d1727Of, line: mr8d1727.r8d1727Line, level: mr8d1727.r8d1727Level, is: mr8d1727.isR8D1727, ids: mr8d1727.r8d1727Ids },
  { key: 'r8d1728', cn: '老实品', table: mr8d1728.R8D1728, of: mr8d1728.r8d1728Of, line: mr8d1728.r8d1728Line, level: mr8d1728.r8d1728Level, is: mr8d1728.isR8D1728, ids: mr8d1728.r8d1728Ids },
  { key: 'r8d1729', cn: '忠厚品', table: mr8d1729.R8D1729, of: mr8d1729.r8d1729Of, line: mr8d1729.r8d1729Line, level: mr8d1729.r8d1729Level, is: mr8d1729.isR8D1729, ids: mr8d1729.r8d1729Ids },
  { key: 'r8d1730', cn: '诚恳品', table: mr8d1730.R8D1730, of: mr8d1730.r8d1730Of, line: mr8d1730.r8d1730Line, level: mr8d1730.r8d1730Level, is: mr8d1730.isR8D1730, ids: mr8d1730.r8d1730Ids },
  { key: 'r8d1731', cn: '热忱品', table: mr8d1731.R8D1731, of: mr8d1731.r8d1731Of, line: mr8d1731.r8d1731Line, level: mr8d1731.r8d1731Level, is: mr8d1731.isR8D1731, ids: mr8d1731.r8d1731Ids },
  { key: 'r8d1732', cn: '热情品', table: mr8d1732.R8D1732, of: mr8d1732.r8d1732Of, line: mr8d1732.r8d1732Line, level: mr8d1732.r8d1732Level, is: mr8d1732.isR8D1732, ids: mr8d1732.r8d1732Ids },
  { key: 'r8d1733', cn: '开朗品', table: mr8d1733.R8D1733, of: mr8d1733.r8d1733Of, line: mr8d1733.r8d1733Line, level: mr8d1733.r8d1733Level, is: mr8d1733.isR8D1733, ids: mr8d1733.r8d1733Ids },
  { key: 'r8d1734', cn: '乐观品', table: mr8d1734.R8D1734, of: mr8d1734.r8d1734Of, line: mr8d1734.r8d1734Line, level: mr8d1734.r8d1734Level, is: mr8d1734.isR8D1734, ids: mr8d1734.r8d1734Ids },
  { key: 'r8d1735', cn: '豁达品', table: mr8d1735.R8D1735, of: mr8d1735.r8d1735Of, line: mr8d1735.r8d1735Line, level: mr8d1735.r8d1735Level, is: mr8d1735.isR8D1735, ids: mr8d1735.r8d1735Ids },
  { key: 'r8d1736', cn: '大度品', table: mr8d1736.R8D1736, of: mr8d1736.r8d1736Of, line: mr8d1736.r8d1736Line, level: mr8d1736.r8d1736Level, is: mr8d1736.isR8D1736, ids: mr8d1736.r8d1736Ids },
  { key: 'r8d1737', cn: '宽容品', table: mr8d1737.R8D1737, of: mr8d1737.r8d1737Of, line: mr8d1737.r8d1737Line, level: mr8d1737.r8d1737Level, is: mr8d1737.isR8D1737, ids: mr8d1737.r8d1737Ids },
  { key: 'r8d1738', cn: '和善品', table: mr8d1738.R8D1738, of: mr8d1738.r8d1738Of, line: mr8d1738.r8d1738Line, level: mr8d1738.r8d1738Level, is: mr8d1738.isR8D1738, ids: mr8d1738.r8d1738Ids },
  { key: 'r8d1739', cn: '温和品', table: mr8d1739.R8D1739, of: mr8d1739.r8d1739Of, line: mr8d1739.r8d1739Line, level: mr8d1739.r8d1739Level, is: mr8d1739.isR8D1739, ids: mr8d1739.r8d1739Ids },
  { key: 'r8d1740', cn: '亲切品', table: mr8d1740.R8D1740, of: mr8d1740.r8d1740Of, line: mr8d1740.r8d1740Line, level: mr8d1740.r8d1740Level, is: mr8d1740.isR8D1740, ids: mr8d1740.r8d1740Ids },
  { key: 'r8d1741', cn: '谦逊品', table: mr8d1741.R8D1741, of: mr8d1741.r8d1741Of, line: mr8d1741.r8d1741Line, level: mr8d1741.r8d1741Level, is: mr8d1741.isR8D1741, ids: mr8d1741.r8d1741Ids },
  { key: 'r8d1742', cn: '虚心品', table: mr8d1742.R8D1742, of: mr8d1742.r8d1742Of, line: mr8d1742.r8d1742Line, level: mr8d1742.r8d1742Level, is: mr8d1742.isR8D1742, ids: mr8d1742.r8d1742Ids },
  { key: 'r8d1743', cn: '谨慎品', table: mr8d1743.R8D1743, of: mr8d1743.r8d1743Of, line: mr8d1743.r8d1743Line, level: mr8d1743.r8d1743Level, is: mr8d1743.isR8D1743, ids: mr8d1743.r8d1743Ids },
  { key: 'r8d1744', cn: '小心品', table: mr8d1744.R8D1744, of: mr8d1744.r8d1744Of, line: mr8d1744.r8d1744Line, level: mr8d1744.r8d1744Level, is: mr8d1744.isR8D1744, ids: mr8d1744.r8d1744Ids },
  { key: 'r8d1745', cn: '警觉品', table: mr8d1745.R8D1745, of: mr8d1745.r8d1745Of, line: mr8d1745.r8d1745Line, level: mr8d1745.r8d1745Level, is: mr8d1745.isR8D1745, ids: mr8d1745.r8d1745Ids },
  { key: 'r8d1746', cn: '机警品', table: mr8d1746.R8D1746, of: mr8d1746.r8d1746Of, line: mr8d1746.r8d1746Line, level: mr8d1746.r8d1746Level, is: mr8d1746.isR8D1746, ids: mr8d1746.r8d1746Ids },
  { key: 'r8d1747', cn: '精明品', table: mr8d1747.R8D1747, of: mr8d1747.r8d1747Of, line: mr8d1747.r8d1747Line, level: mr8d1747.r8d1747Level, is: mr8d1747.isR8D1747, ids: mr8d1747.r8d1747Ids },
  { key: 'r8d1748', cn: '老练品', table: mr8d1748.R8D1748, of: mr8d1748.r8d1748Of, line: mr8d1748.r8d1748Line, level: mr8d1748.r8d1748Level, is: mr8d1748.isR8D1748, ids: mr8d1748.r8d1748Ids },
  { key: 'r8d1749', cn: '圆滑品', table: mr8d1749.R8D1749, of: mr8d1749.r8d1749Of, line: mr8d1749.r8d1749Line, level: mr8d1749.r8d1749Level, is: mr8d1749.isR8D1749, ids: mr8d1749.r8d1749Ids },
  { key: 'r8d1750', cn: '世故品', table: mr8d1750.R8D1750, of: mr8d1750.r8d1750Of, line: mr8d1750.r8d1750Line, level: mr8d1750.r8d1750Level, is: mr8d1750.isR8D1750, ids: mr8d1750.r8d1750Ids },
  { key: 'r8d1751', cn: '正直品', table: mr8d1751.R8D1751, of: mr8d1751.r8d1751Of, line: mr8d1751.r8d1751Line, level: mr8d1751.r8d1751Level, is: mr8d1751.isR8D1751, ids: mr8d1751.r8d1751Ids },
  { key: 'r8d1752', cn: '耿直品', table: mr8d1752.R8D1752, of: mr8d1752.r8d1752Of, line: mr8d1752.r8d1752Line, level: mr8d1752.r8d1752Level, is: mr8d1752.isR8D1752, ids: mr8d1752.r8d1752Ids },
  { key: 'r8d1753', cn: '刚直品', table: mr8d1753.R8D1753, of: mr8d1753.r8d1753Of, line: mr8d1753.r8d1753Line, level: mr8d1753.r8d1753Level, is: mr8d1753.isR8D1753, ids: mr8d1753.r8d1753Ids },
  { key: 'r8d1754', cn: '仗义品', table: mr8d1754.R8D1754, of: mr8d1754.r8d1754Of, line: mr8d1754.r8d1754Line, level: mr8d1754.r8d1754Level, is: mr8d1754.isR8D1754, ids: mr8d1754.r8d1754Ids },
  { key: 'r8d1755', cn: '侠义品', table: mr8d1755.R8D1755, of: mr8d1755.r8d1755Of, line: mr8d1755.r8d1755Line, level: mr8d1755.r8d1755Level, is: mr8d1755.isR8D1755, ids: mr8d1755.r8d1755Ids },
  { key: 'r8d1756', cn: '仁厚品', table: mr8d1756.R8D1756, of: mr8d1756.r8d1756Of, line: mr8d1756.r8d1756Line, level: mr8d1756.r8d1756Level, is: mr8d1756.isR8D1756, ids: mr8d1756.r8d1756Ids },
  { key: 'r8d1757', cn: '慈悲品', table: mr8d1757.R8D1757, of: mr8d1757.r8d1757Of, line: mr8d1757.r8d1757Line, level: mr8d1757.r8d1757Level, is: mr8d1757.isR8D1757, ids: mr8d1757.r8d1757Ids },
  { key: 'r8d1758', cn: '善良品', table: mr8d1758.R8D1758, of: mr8d1758.r8d1758Of, line: mr8d1758.r8d1758Line, level: mr8d1758.r8d1758Level, is: mr8d1758.isR8D1758, ids: mr8d1758.r8d1758Ids },
  { key: 'r8d1759', cn: '纯真品', table: mr8d1759.R8D1759, of: mr8d1759.r8d1759Of, line: mr8d1759.r8d1759Line, level: mr8d1759.r8d1759Level, is: mr8d1759.isR8D1759, ids: mr8d1759.r8d1759Ids },
  { key: 'r8d1760', cn: '朴实品', table: mr8d1760.R8D1760, of: mr8d1760.r8d1760Of, line: mr8d1760.r8d1760Line, level: mr8d1760.r8d1760Level, is: mr8d1760.isR8D1760, ids: mr8d1760.r8d1760Ids },
  { key: 'r8d1761', cn: '幽默品', table: mr8d1761.R8D1761, of: mr8d1761.r8d1761Of, line: mr8d1761.r8d1761Line, level: mr8d1761.r8d1761Level, is: mr8d1761.isR8D1761, ids: mr8d1761.r8d1761Ids },
  { key: 'r8d1762', cn: '诙谐品', table: mr8d1762.R8D1762, of: mr8d1762.r8d1762Of, line: mr8d1762.r8d1762Line, level: mr8d1762.r8d1762Level, is: mr8d1762.isR8D1762, ids: mr8d1762.r8d1762Ids },
  { key: 'r8d1763', cn: '风趣品', table: mr8d1763.R8D1763, of: mr8d1763.r8d1763Of, line: mr8d1763.r8d1763Line, level: mr8d1763.r8d1763Level, is: mr8d1763.isR8D1763, ids: mr8d1763.r8d1763Ids },
  { key: 'r8d1764', cn: '滑稽品', table: mr8d1764.R8D1764, of: mr8d1764.r8d1764Of, line: mr8d1764.r8d1764Line, level: mr8d1764.r8d1764Level, is: mr8d1764.isR8D1764, ids: mr8d1764.r8d1764Ids },
  { key: 'r8d1765', cn: '自信品', table: mr8d1765.R8D1765, of: mr8d1765.r8d1765Of, line: mr8d1765.r8d1765Line, level: mr8d1765.r8d1765Level, is: mr8d1765.isR8D1765, ids: mr8d1765.r8d1765Ids },
  { key: 'r8d1766', cn: '自强品', table: mr8d1766.R8D1766, of: mr8d1766.r8d1766Of, line: mr8d1766.r8d1766Line, level: mr8d1766.r8d1766Level, is: mr8d1766.isR8D1766, ids: mr8d1766.r8d1766Ids },
  { key: 'r8d1767', cn: '自立品', table: mr8d1767.R8D1767, of: mr8d1767.r8d1767Of, line: mr8d1767.r8d1767Line, level: mr8d1767.r8d1767Level, is: mr8d1767.isR8D1767, ids: mr8d1767.r8d1767Ids },
  { key: 'r8d1768', cn: '勇猛品', table: mr8d1768.R8D1768, of: mr8d1768.r8d1768Of, line: mr8d1768.r8d1768Line, level: mr8d1768.r8d1768Level, is: mr8d1768.isR8D1768, ids: mr8d1768.r8d1768Ids },
  { key: 'r8d1769', cn: '英勇品', table: mr8d1769.R8D1769, of: mr8d1769.r8d1769Of, line: mr8d1769.r8d1769Line, level: mr8d1769.r8d1769Level, is: mr8d1769.isR8D1769, ids: mr8d1769.r8d1769Ids },
  { key: 'r8d1770', cn: '无畏品', table: mr8d1770.R8D1770, of: mr8d1770.r8d1770Of, line: mr8d1770.r8d1770Line, level: mr8d1770.r8d1770Level, is: mr8d1770.isR8D1770, ids: mr8d1770.r8d1770Ids },
  { key: 'r8d1771', cn: '大胆品', table: mr8d1771.R8D1771, of: mr8d1771.r8d1771Of, line: mr8d1771.r8d1771Line, level: mr8d1771.r8d1771Level, is: mr8d1771.isR8D1771, ids: mr8d1771.r8d1771Ids },
  { key: 'r8d1772', cn: '豪爽品', table: mr8d1772.R8D1772, of: mr8d1772.r8d1772Of, line: mr8d1772.r8d1772Line, level: mr8d1772.r8d1772Level, is: mr8d1772.isR8D1772, ids: mr8d1772.r8d1772Ids },
  { key: 'r8d1773', cn: '豪迈品', table: mr8d1773.R8D1773, of: mr8d1773.r8d1773Of, line: mr8d1773.r8d1773Line, level: mr8d1773.r8d1773Level, is: mr8d1773.isR8D1773, ids: mr8d1773.r8d1773Ids },
  { key: 'r8d1774', cn: '粗犷品', table: mr8d1774.R8D1774, of: mr8d1774.r8d1774Of, line: mr8d1774.r8d1774Line, level: mr8d1774.r8d1774Level, is: mr8d1774.isR8D1774, ids: mr8d1774.r8d1774Ids },
  { key: 'r8d1775', cn: '豪放品', table: mr8d1775.R8D1775, of: mr8d1775.r8d1775Of, line: mr8d1775.r8d1775Line, level: mr8d1775.r8d1775Level, is: mr8d1775.isR8D1775, ids: mr8d1775.r8d1775Ids },
  { key: 'r8d1776', cn: '直率品', table: mr8d1776.R8D1776, of: mr8d1776.r8d1776Of, line: mr8d1776.r8d1776Line, level: mr8d1776.r8d1776Level, is: mr8d1776.isR8D1776, ids: mr8d1776.r8d1776Ids },
  { key: 'r8d1777', cn: '坦率品', table: mr8d1777.R8D1777, of: mr8d1777.r8d1777Of, line: mr8d1777.r8d1777Line, level: mr8d1777.r8d1777Level, is: mr8d1777.isR8D1777, ids: mr8d1777.r8d1777Ids },
  { key: 'r8d1778', cn: '真诚品', table: mr8d1778.R8D1778, of: mr8d1778.r8d1778Of, line: mr8d1778.r8d1778Line, level: mr8d1778.r8d1778Level, is: mr8d1778.isR8D1778, ids: mr8d1778.r8d1778Ids },
  { key: 'r8d1779', cn: '细腻品', table: mr8d1779.R8D1779, of: mr8d1779.r8d1779Of, line: mr8d1779.r8d1779Line, level: mr8d1779.r8d1779Level, is: mr8d1779.isR8D1779, ids: mr8d1779.r8d1779Ids },
  { key: 'r8d1780', cn: '温柔品', table: mr8d1780.R8D1780, of: mr8d1780.r8d1780Of, line: mr8d1780.r8d1780Line, level: mr8d1780.r8d1780Level, is: mr8d1780.isR8D1780, ids: mr8d1780.r8d1780Ids },
  { key: 'r8d1781', cn: '体贴品', table: mr8d1781.R8D1781, of: mr8d1781.r8d1781Of, line: mr8d1781.r8d1781Line, level: mr8d1781.r8d1781Level, is: mr8d1781.isR8D1781, ids: mr8d1781.r8d1781Ids },
  { key: 'r8d1782', cn: '周到品', table: mr8d1782.R8D1782, of: mr8d1782.r8d1782Of, line: mr8d1782.r8d1782Line, level: mr8d1782.r8d1782Level, is: mr8d1782.isR8D1782, ids: mr8d1782.r8d1782Ids },
  { key: 'r8d1783', cn: '勤俭品', table: mr8d1783.R8D1783, of: mr8d1783.r8d1783Of, line: mr8d1783.r8d1783Line, level: mr8d1783.r8d1783Level, is: mr8d1783.isR8D1783, ids: mr8d1783.r8d1783Ids },
  { key: 'r8d1784', cn: '朴素品', table: mr8d1784.R8D1784, of: mr8d1784.r8d1784Of, line: mr8d1784.r8d1784Line, level: mr8d1784.r8d1784Level, is: mr8d1784.isR8D1784, ids: mr8d1784.r8d1784Ids },
  { key: 'r8d1785', cn: '节俭品', table: mr8d1785.R8D1785, of: mr8d1785.r8d1785Of, line: mr8d1785.r8d1785Line, level: mr8d1785.r8d1785Level, is: mr8d1785.isR8D1785, ids: mr8d1785.r8d1785Ids },
  { key: 'r8d1786', cn: '节约品', table: mr8d1786.R8D1786, of: mr8d1786.r8d1786Of, line: mr8d1786.r8d1786Line, level: mr8d1786.r8d1786Level, is: mr8d1786.isR8D1786, ids: mr8d1786.r8d1786Ids },
  { key: 'r8d1787', cn: '廉洁品', table: mr8d1787.R8D1787, of: mr8d1787.r8d1787Of, line: mr8d1787.r8d1787Line, level: mr8d1787.r8d1787Level, is: mr8d1787.isR8D1787, ids: mr8d1787.r8d1787Ids },
  { key: 'r8d1788', cn: '清白品', table: mr8d1788.R8D1788, of: mr8d1788.r8d1788Of, line: mr8d1788.r8d1788Line, level: mr8d1788.r8d1788Level, is: mr8d1788.isR8D1788, ids: mr8d1788.r8d1788Ids },
  { key: 'r8d1789', cn: '守信品', table: mr8d1789.R8D1789, of: mr8d1789.r8d1789Of, line: mr8d1789.r8d1789Line, level: mr8d1789.r8d1789Level, is: mr8d1789.isR8D1789, ids: mr8d1789.r8d1789Ids },
  { key: 'r8d1790', cn: '守时品', table: mr8d1790.R8D1790, of: mr8d1790.r8d1790Of, line: mr8d1790.r8d1790Line, level: mr8d1790.r8d1790Level, is: mr8d1790.isR8D1790, ids: mr8d1790.r8d1790Ids },
  { key: 'r8d1791', cn: '负责品', table: mr8d1791.R8D1791, of: mr8d1791.r8d1791Of, line: mr8d1791.r8d1791Line, level: mr8d1791.r8d1791Level, is: mr8d1791.isR8D1791, ids: mr8d1791.r8d1791Ids },
  { key: 'r8d1792', cn: '担当品', table: mr8d1792.R8D1792, of: mr8d1792.r8d1792Of, line: mr8d1792.r8d1792Line, level: mr8d1792.r8d1792Level, is: mr8d1792.isR8D1792, ids: mr8d1792.r8d1792Ids },
  { key: 'r8d1793', cn: '无私品', table: mr8d1793.R8D1793, of: mr8d1793.r8d1793Of, line: mr8d1793.r8d1793Line, level: mr8d1793.r8d1793Level, is: mr8d1793.isR8D1793, ids: mr8d1793.r8d1793Ids },
  { key: 'r8d1794', cn: '慷慨品', table: mr8d1794.R8D1794, of: mr8d1794.r8d1794Of, line: mr8d1794.r8d1794Line, level: mr8d1794.r8d1794Level, is: mr8d1794.isR8D1794, ids: mr8d1794.r8d1794Ids },
  { key: 'r8d1795', cn: '大方品', table: mr8d1795.R8D1795, of: mr8d1795.r8d1795Of, line: mr8d1795.r8d1795Line, level: mr8d1795.r8d1795Level, is: mr8d1795.isR8D1795, ids: mr8d1795.r8d1795Ids },
  { key: 'r8d1796', cn: '专心品', table: mr8d1796.R8D1796, of: mr8d1796.r8d1796Of, line: mr8d1796.r8d1796Line, level: mr8d1796.r8d1796Level, is: mr8d1796.isR8D1796, ids: mr8d1796.r8d1796Ids },
  { key: 'r8d1797', cn: '恒心品', table: mr8d1797.R8D1797, of: mr8d1797.r8d1797Of, line: mr8d1797.r8d1797Line, level: mr8d1797.r8d1797Level, is: mr8d1797.isR8D1797, ids: mr8d1797.r8d1797Ids },
  { key: 'r8d1798', cn: '毅力品', table: mr8d1798.R8D1798, of: mr8d1798.r8d1798Of, line: mr8d1798.r8d1798Line, level: mr8d1798.r8d1798Level, is: mr8d1798.isR8D1798, ids: mr8d1798.r8d1798Ids },
  { key: 'r8d1799', cn: '机智品', table: mr8d1799.R8D1799, of: mr8d1799.r8d1799Of, line: mr8d1799.r8d1799Line, level: mr8d1799.r8d1799Level, is: mr8d1799.isR8D1799, ids: mr8d1799.r8d1799Ids },
  { key: 'r8d1800', cn: '灵巧品', table: mr8d1800.R8D1800, of: mr8d1800.r8d1800Of, line: mr8d1800.r8d1800Line, level: mr8d1800.r8d1800Level, is: mr8d1800.isR8D1800, ids: mr8d1800.r8d1800Ids },
  { key: 'r8d1801', cn: '聪慧格', table: mr8d1801.R8D1801, of: mr8d1801.r8d1801Of, line: mr8d1801.r8d1801Line, level: mr8d1801.r8d1801Level, is: mr8d1801.isR8D1801, ids: mr8d1801.r8d1801Ids },
  { key: 'r8d1802', cn: '睿智格', table: mr8d1802.R8D1802, of: mr8d1802.r8d1802Of, line: mr8d1802.r8d1802Line, level: mr8d1802.r8d1802Level, is: mr8d1802.isR8D1802, ids: mr8d1802.r8d1802Ids },
  { key: 'r8d1803', cn: '机敏格', table: mr8d1803.R8D1803, of: mr8d1803.r8d1803Of, line: mr8d1803.r8d1803Line, level: mr8d1803.r8d1803Level, is: mr8d1803.isR8D1803, ids: mr8d1803.r8d1803Ids },
  { key: 'r8d1804', cn: '伶俐格', table: mr8d1804.R8D1804, of: mr8d1804.r8d1804Of, line: mr8d1804.r8d1804Line, level: mr8d1804.r8d1804Level, is: mr8d1804.isR8D1804, ids: mr8d1804.r8d1804Ids },
  { key: 'r8d1805', cn: '敏锐格', table: mr8d1805.R8D1805, of: mr8d1805.r8d1805Of, line: mr8d1805.r8d1805Line, level: mr8d1805.r8d1805Level, is: mr8d1805.isR8D1805, ids: mr8d1805.r8d1805Ids },
  { key: 'r8d1806', cn: '果敢格', table: mr8d1806.R8D1806, of: mr8d1806.r8d1806Of, line: mr8d1806.r8d1806Line, level: mr8d1806.r8d1806Level, is: mr8d1806.isR8D1806, ids: mr8d1806.r8d1806Ids },
  { key: 'r8d1807', cn: '坚毅格', table: mr8d1807.R8D1807, of: mr8d1807.r8d1807Of, line: mr8d1807.r8d1807Line, level: mr8d1807.r8d1807Level, is: mr8d1807.isR8D1807, ids: mr8d1807.r8d1807Ids },
  { key: 'r8d1808', cn: '沉稳格', table: mr8d1808.R8D1808, of: mr8d1808.r8d1808Of, line: mr8d1808.r8d1808Line, level: mr8d1808.r8d1808Level, is: mr8d1808.isR8D1808, ids: mr8d1808.r8d1808Ids },
  { key: 'r8d1809', cn: '沉着格', table: mr8d1809.R8D1809, of: mr8d1809.r8d1809Of, line: mr8d1809.r8d1809Line, level: mr8d1809.r8d1809Level, is: mr8d1809.isR8D1809, ids: mr8d1809.r8d1809Ids },
  { key: 'r8d1810', cn: '冷静格', table: mr8d1810.R8D1810, of: mr8d1810.r8d1810Of, line: mr8d1810.r8d1810Line, level: mr8d1810.r8d1810Level, is: mr8d1810.isR8D1810, ids: mr8d1810.r8d1810Ids },
  { key: 'r8d1811', cn: '从容格', table: mr8d1811.R8D1811, of: mr8d1811.r8d1811Of, line: mr8d1811.r8d1811Line, level: mr8d1811.r8d1811Level, is: mr8d1811.isR8D1811, ids: mr8d1811.r8d1811Ids },
  { key: 'r8d1812', cn: '镇定格', table: mr8d1812.R8D1812, of: mr8d1812.r8d1812Of, line: mr8d1812.r8d1812Line, level: mr8d1812.r8d1812Level, is: mr8d1812.isR8D1812, ids: mr8d1812.r8d1812Ids },
  { key: 'r8d1813', cn: '果断格', table: mr8d1813.R8D1813, of: mr8d1813.r8d1813Of, line: mr8d1813.r8d1813Line, level: mr8d1813.r8d1813Level, is: mr8d1813.isR8D1813, ids: mr8d1813.r8d1813Ids },
  { key: 'r8d1814', cn: '决绝格', table: mr8d1814.R8D1814, of: mr8d1814.r8d1814Of, line: mr8d1814.r8d1814Line, level: mr8d1814.r8d1814Level, is: mr8d1814.isR8D1814, ids: mr8d1814.r8d1814Ids },
  { key: 'r8d1815', cn: '刚强格', table: mr8d1815.R8D1815, of: mr8d1815.r8d1815Of, line: mr8d1815.r8d1815Line, level: mr8d1815.r8d1815Level, is: mr8d1815.isR8D1815, ids: mr8d1815.r8d1815Ids },
  { key: 'r8d1816', cn: '倔强格', table: mr8d1816.R8D1816, of: mr8d1816.r8d1816Of, line: mr8d1816.r8d1816Line, level: mr8d1816.r8d1816Level, is: mr8d1816.isR8D1816, ids: mr8d1816.r8d1816Ids },
  { key: 'r8d1817', cn: '执着格', table: mr8d1817.R8D1817, of: mr8d1817.r8d1817Of, line: mr8d1817.r8d1817Line, level: mr8d1817.r8d1817Level, is: mr8d1817.isR8D1817, ids: mr8d1817.r8d1817Ids },
  { key: 'r8d1818', cn: '勤勉格', table: mr8d1818.R8D1818, of: mr8d1818.r8d1818Of, line: mr8d1818.r8d1818Line, level: mr8d1818.r8d1818Level, is: mr8d1818.isR8D1818, ids: mr8d1818.r8d1818Ids },
  { key: 'r8d1819', cn: '勤快格', table: mr8d1819.R8D1819, of: mr8d1819.r8d1819Of, line: mr8d1819.r8d1819Line, level: mr8d1819.r8d1819Level, is: mr8d1819.isR8D1819, ids: mr8d1819.r8d1819Ids },
  { key: 'r8d1820', cn: '刻苦格', table: mr8d1820.R8D1820, of: mr8d1820.r8d1820Of, line: mr8d1820.r8d1820Line, level: mr8d1820.r8d1820Level, is: mr8d1820.isR8D1820, ids: mr8d1820.r8d1820Ids },
  { key: 'r8d1821', cn: '认真格', table: mr8d1821.R8D1821, of: mr8d1821.r8d1821Of, line: mr8d1821.r8d1821Line, level: mr8d1821.r8d1821Level, is: mr8d1821.isR8D1821, ids: mr8d1821.r8d1821Ids },
  { key: 'r8d1822', cn: '严谨格', table: mr8d1822.R8D1822, of: mr8d1822.r8d1822Of, line: mr8d1822.r8d1822Line, level: mr8d1822.r8d1822Level, is: mr8d1822.isR8D1822, ids: mr8d1822.r8d1822Ids },
  { key: 'r8d1823', cn: '细致格', table: mr8d1823.R8D1823, of: mr8d1823.r8d1823Of, line: mr8d1823.r8d1823Line, level: mr8d1823.r8d1823Level, is: mr8d1823.isR8D1823, ids: mr8d1823.r8d1823Ids },
  { key: 'r8d1824', cn: '细心格', table: mr8d1824.R8D1824, of: mr8d1824.r8d1824Of, line: mr8d1824.r8d1824Line, level: mr8d1824.r8d1824Level, is: mr8d1824.isR8D1824, ids: mr8d1824.r8d1824Ids },
  { key: 'r8d1825', cn: '耐心格', table: mr8d1825.R8D1825, of: mr8d1825.r8d1825Of, line: mr8d1825.r8d1825Line, level: mr8d1825.r8d1825Level, is: mr8d1825.isR8D1825, ids: mr8d1825.r8d1825Ids },
  { key: 'r8d1826', cn: '踏实格', table: mr8d1826.R8D1826, of: mr8d1826.r8d1826Of, line: mr8d1826.r8d1826Line, level: mr8d1826.r8d1826Level, is: mr8d1826.isR8D1826, ids: mr8d1826.r8d1826Ids },
  { key: 'r8d1827', cn: '稳重格', table: mr8d1827.R8D1827, of: mr8d1827.r8d1827Of, line: mr8d1827.r8d1827Line, level: mr8d1827.r8d1827Level, is: mr8d1827.isR8D1827, ids: mr8d1827.r8d1827Ids },
  { key: 'r8d1828', cn: '老实格', table: mr8d1828.R8D1828, of: mr8d1828.r8d1828Of, line: mr8d1828.r8d1828Line, level: mr8d1828.r8d1828Level, is: mr8d1828.isR8D1828, ids: mr8d1828.r8d1828Ids },
  { key: 'r8d1829', cn: '忠厚格', table: mr8d1829.R8D1829, of: mr8d1829.r8d1829Of, line: mr8d1829.r8d1829Line, level: mr8d1829.r8d1829Level, is: mr8d1829.isR8D1829, ids: mr8d1829.r8d1829Ids },
  { key: 'r8d1830', cn: '诚恳格', table: mr8d1830.R8D1830, of: mr8d1830.r8d1830Of, line: mr8d1830.r8d1830Line, level: mr8d1830.r8d1830Level, is: mr8d1830.isR8D1830, ids: mr8d1830.r8d1830Ids },
  { key: 'r8d1831', cn: '热忱格', table: mr8d1831.R8D1831, of: mr8d1831.r8d1831Of, line: mr8d1831.r8d1831Line, level: mr8d1831.r8d1831Level, is: mr8d1831.isR8D1831, ids: mr8d1831.r8d1831Ids },
  { key: 'r8d1832', cn: '热情格', table: mr8d1832.R8D1832, of: mr8d1832.r8d1832Of, line: mr8d1832.r8d1832Line, level: mr8d1832.r8d1832Level, is: mr8d1832.isR8D1832, ids: mr8d1832.r8d1832Ids },
  { key: 'r8d1833', cn: '开朗格', table: mr8d1833.R8D1833, of: mr8d1833.r8d1833Of, line: mr8d1833.r8d1833Line, level: mr8d1833.r8d1833Level, is: mr8d1833.isR8D1833, ids: mr8d1833.r8d1833Ids },
  { key: 'r8d1834', cn: '乐观格', table: mr8d1834.R8D1834, of: mr8d1834.r8d1834Of, line: mr8d1834.r8d1834Line, level: mr8d1834.r8d1834Level, is: mr8d1834.isR8D1834, ids: mr8d1834.r8d1834Ids },
  { key: 'r8d1835', cn: '豁达格', table: mr8d1835.R8D1835, of: mr8d1835.r8d1835Of, line: mr8d1835.r8d1835Line, level: mr8d1835.r8d1835Level, is: mr8d1835.isR8D1835, ids: mr8d1835.r8d1835Ids },
  { key: 'r8d1836', cn: '大度格', table: mr8d1836.R8D1836, of: mr8d1836.r8d1836Of, line: mr8d1836.r8d1836Line, level: mr8d1836.r8d1836Level, is: mr8d1836.isR8D1836, ids: mr8d1836.r8d1836Ids },
  { key: 'r8d1837', cn: '宽容格', table: mr8d1837.R8D1837, of: mr8d1837.r8d1837Of, line: mr8d1837.r8d1837Line, level: mr8d1837.r8d1837Level, is: mr8d1837.isR8D1837, ids: mr8d1837.r8d1837Ids },
  { key: 'r8d1838', cn: '和善格', table: mr8d1838.R8D1838, of: mr8d1838.r8d1838Of, line: mr8d1838.r8d1838Line, level: mr8d1838.r8d1838Level, is: mr8d1838.isR8D1838, ids: mr8d1838.r8d1838Ids },
  { key: 'r8d1839', cn: '温和格', table: mr8d1839.R8D1839, of: mr8d1839.r8d1839Of, line: mr8d1839.r8d1839Line, level: mr8d1839.r8d1839Level, is: mr8d1839.isR8D1839, ids: mr8d1839.r8d1839Ids },
  { key: 'r8d1840', cn: '亲切格', table: mr8d1840.R8D1840, of: mr8d1840.r8d1840Of, line: mr8d1840.r8d1840Line, level: mr8d1840.r8d1840Level, is: mr8d1840.isR8D1840, ids: mr8d1840.r8d1840Ids },
  { key: 'r8d1841', cn: '谦逊格', table: mr8d1841.R8D1841, of: mr8d1841.r8d1841Of, line: mr8d1841.r8d1841Line, level: mr8d1841.r8d1841Level, is: mr8d1841.isR8D1841, ids: mr8d1841.r8d1841Ids },
  { key: 'r8d1842', cn: '虚心格', table: mr8d1842.R8D1842, of: mr8d1842.r8d1842Of, line: mr8d1842.r8d1842Line, level: mr8d1842.r8d1842Level, is: mr8d1842.isR8D1842, ids: mr8d1842.r8d1842Ids },
  { key: 'r8d1843', cn: '谨慎格', table: mr8d1843.R8D1843, of: mr8d1843.r8d1843Of, line: mr8d1843.r8d1843Line, level: mr8d1843.r8d1843Level, is: mr8d1843.isR8D1843, ids: mr8d1843.r8d1843Ids },
  { key: 'r8d1844', cn: '小心格', table: mr8d1844.R8D1844, of: mr8d1844.r8d1844Of, line: mr8d1844.r8d1844Line, level: mr8d1844.r8d1844Level, is: mr8d1844.isR8D1844, ids: mr8d1844.r8d1844Ids },
  { key: 'r8d1845', cn: '警觉格', table: mr8d1845.R8D1845, of: mr8d1845.r8d1845Of, line: mr8d1845.r8d1845Line, level: mr8d1845.r8d1845Level, is: mr8d1845.isR8D1845, ids: mr8d1845.r8d1845Ids },
  { key: 'r8d1846', cn: '机警格', table: mr8d1846.R8D1846, of: mr8d1846.r8d1846Of, line: mr8d1846.r8d1846Line, level: mr8d1846.r8d1846Level, is: mr8d1846.isR8D1846, ids: mr8d1846.r8d1846Ids },
  { key: 'r8d1847', cn: '精明格', table: mr8d1847.R8D1847, of: mr8d1847.r8d1847Of, line: mr8d1847.r8d1847Line, level: mr8d1847.r8d1847Level, is: mr8d1847.isR8D1847, ids: mr8d1847.r8d1847Ids },
  { key: 'r8d1848', cn: '老练格', table: mr8d1848.R8D1848, of: mr8d1848.r8d1848Of, line: mr8d1848.r8d1848Line, level: mr8d1848.r8d1848Level, is: mr8d1848.isR8D1848, ids: mr8d1848.r8d1848Ids },
  { key: 'r8d1849', cn: '圆滑格', table: mr8d1849.R8D1849, of: mr8d1849.r8d1849Of, line: mr8d1849.r8d1849Line, level: mr8d1849.r8d1849Level, is: mr8d1849.isR8D1849, ids: mr8d1849.r8d1849Ids },
  { key: 'r8d1850', cn: '世故格', table: mr8d1850.R8D1850, of: mr8d1850.r8d1850Of, line: mr8d1850.r8d1850Line, level: mr8d1850.r8d1850Level, is: mr8d1850.isR8D1850, ids: mr8d1850.r8d1850Ids },
  { key: 'r8d1851', cn: '正直格', table: mr8d1851.R8D1851, of: mr8d1851.r8d1851Of, line: mr8d1851.r8d1851Line, level: mr8d1851.r8d1851Level, is: mr8d1851.isR8D1851, ids: mr8d1851.r8d1851Ids },
  { key: 'r8d1852', cn: '耿直格', table: mr8d1852.R8D1852, of: mr8d1852.r8d1852Of, line: mr8d1852.r8d1852Line, level: mr8d1852.r8d1852Level, is: mr8d1852.isR8D1852, ids: mr8d1852.r8d1852Ids },
  { key: 'r8d1853', cn: '刚直格', table: mr8d1853.R8D1853, of: mr8d1853.r8d1853Of, line: mr8d1853.r8d1853Line, level: mr8d1853.r8d1853Level, is: mr8d1853.isR8D1853, ids: mr8d1853.r8d1853Ids },
  { key: 'r8d1854', cn: '仗义格', table: mr8d1854.R8D1854, of: mr8d1854.r8d1854Of, line: mr8d1854.r8d1854Line, level: mr8d1854.r8d1854Level, is: mr8d1854.isR8D1854, ids: mr8d1854.r8d1854Ids },
  { key: 'r8d1855', cn: '侠义格', table: mr8d1855.R8D1855, of: mr8d1855.r8d1855Of, line: mr8d1855.r8d1855Line, level: mr8d1855.r8d1855Level, is: mr8d1855.isR8D1855, ids: mr8d1855.r8d1855Ids },
  { key: 'r8d1856', cn: '仁厚格', table: mr8d1856.R8D1856, of: mr8d1856.r8d1856Of, line: mr8d1856.r8d1856Line, level: mr8d1856.r8d1856Level, is: mr8d1856.isR8D1856, ids: mr8d1856.r8d1856Ids },
  { key: 'r8d1857', cn: '慈悲格', table: mr8d1857.R8D1857, of: mr8d1857.r8d1857Of, line: mr8d1857.r8d1857Line, level: mr8d1857.r8d1857Level, is: mr8d1857.isR8D1857, ids: mr8d1857.r8d1857Ids },
  { key: 'r8d1858', cn: '善良格', table: mr8d1858.R8D1858, of: mr8d1858.r8d1858Of, line: mr8d1858.r8d1858Line, level: mr8d1858.r8d1858Level, is: mr8d1858.isR8D1858, ids: mr8d1858.r8d1858Ids },
  { key: 'r8d1859', cn: '纯真格', table: mr8d1859.R8D1859, of: mr8d1859.r8d1859Of, line: mr8d1859.r8d1859Line, level: mr8d1859.r8d1859Level, is: mr8d1859.isR8D1859, ids: mr8d1859.r8d1859Ids },
  { key: 'r8d1860', cn: '朴实格', table: mr8d1860.R8D1860, of: mr8d1860.r8d1860Of, line: mr8d1860.r8d1860Line, level: mr8d1860.r8d1860Level, is: mr8d1860.isR8D1860, ids: mr8d1860.r8d1860Ids },
  { key: 'r8d1861', cn: '幽默格', table: mr8d1861.R8D1861, of: mr8d1861.r8d1861Of, line: mr8d1861.r8d1861Line, level: mr8d1861.r8d1861Level, is: mr8d1861.isR8D1861, ids: mr8d1861.r8d1861Ids },
  { key: 'r8d1862', cn: '诙谐格', table: mr8d1862.R8D1862, of: mr8d1862.r8d1862Of, line: mr8d1862.r8d1862Line, level: mr8d1862.r8d1862Level, is: mr8d1862.isR8D1862, ids: mr8d1862.r8d1862Ids },
  { key: 'r8d1863', cn: '风趣格', table: mr8d1863.R8D1863, of: mr8d1863.r8d1863Of, line: mr8d1863.r8d1863Line, level: mr8d1863.r8d1863Level, is: mr8d1863.isR8D1863, ids: mr8d1863.r8d1863Ids },
  { key: 'r8d1864', cn: '滑稽格', table: mr8d1864.R8D1864, of: mr8d1864.r8d1864Of, line: mr8d1864.r8d1864Line, level: mr8d1864.r8d1864Level, is: mr8d1864.isR8D1864, ids: mr8d1864.r8d1864Ids },
  { key: 'r8d1865', cn: '自信格', table: mr8d1865.R8D1865, of: mr8d1865.r8d1865Of, line: mr8d1865.r8d1865Line, level: mr8d1865.r8d1865Level, is: mr8d1865.isR8D1865, ids: mr8d1865.r8d1865Ids },
  { key: 'r8d1866', cn: '自强格', table: mr8d1866.R8D1866, of: mr8d1866.r8d1866Of, line: mr8d1866.r8d1866Line, level: mr8d1866.r8d1866Level, is: mr8d1866.isR8D1866, ids: mr8d1866.r8d1866Ids },
  { key: 'r8d1867', cn: '自立格', table: mr8d1867.R8D1867, of: mr8d1867.r8d1867Of, line: mr8d1867.r8d1867Line, level: mr8d1867.r8d1867Level, is: mr8d1867.isR8D1867, ids: mr8d1867.r8d1867Ids },
  { key: 'r8d1868', cn: '勇猛格', table: mr8d1868.R8D1868, of: mr8d1868.r8d1868Of, line: mr8d1868.r8d1868Line, level: mr8d1868.r8d1868Level, is: mr8d1868.isR8D1868, ids: mr8d1868.r8d1868Ids },
  { key: 'r8d1869', cn: '英勇格', table: mr8d1869.R8D1869, of: mr8d1869.r8d1869Of, line: mr8d1869.r8d1869Line, level: mr8d1869.r8d1869Level, is: mr8d1869.isR8D1869, ids: mr8d1869.r8d1869Ids },
  { key: 'r8d1870', cn: '无畏格', table: mr8d1870.R8D1870, of: mr8d1870.r8d1870Of, line: mr8d1870.r8d1870Line, level: mr8d1870.r8d1870Level, is: mr8d1870.isR8D1870, ids: mr8d1870.r8d1870Ids },
  { key: 'r8d1871', cn: '大胆格', table: mr8d1871.R8D1871, of: mr8d1871.r8d1871Of, line: mr8d1871.r8d1871Line, level: mr8d1871.r8d1871Level, is: mr8d1871.isR8D1871, ids: mr8d1871.r8d1871Ids },
  { key: 'r8d1872', cn: '豪爽格', table: mr8d1872.R8D1872, of: mr8d1872.r8d1872Of, line: mr8d1872.r8d1872Line, level: mr8d1872.r8d1872Level, is: mr8d1872.isR8D1872, ids: mr8d1872.r8d1872Ids },
  { key: 'r8d1873', cn: '豪迈格', table: mr8d1873.R8D1873, of: mr8d1873.r8d1873Of, line: mr8d1873.r8d1873Line, level: mr8d1873.r8d1873Level, is: mr8d1873.isR8D1873, ids: mr8d1873.r8d1873Ids },
  { key: 'r8d1874', cn: '粗犷格', table: mr8d1874.R8D1874, of: mr8d1874.r8d1874Of, line: mr8d1874.r8d1874Line, level: mr8d1874.r8d1874Level, is: mr8d1874.isR8D1874, ids: mr8d1874.r8d1874Ids },
  { key: 'r8d1875', cn: '豪放格', table: mr8d1875.R8D1875, of: mr8d1875.r8d1875Of, line: mr8d1875.r8d1875Line, level: mr8d1875.r8d1875Level, is: mr8d1875.isR8D1875, ids: mr8d1875.r8d1875Ids },
  { key: 'r8d1876', cn: '直率格', table: mr8d1876.R8D1876, of: mr8d1876.r8d1876Of, line: mr8d1876.r8d1876Line, level: mr8d1876.r8d1876Level, is: mr8d1876.isR8D1876, ids: mr8d1876.r8d1876Ids },
  { key: 'r8d1877', cn: '坦率格', table: mr8d1877.R8D1877, of: mr8d1877.r8d1877Of, line: mr8d1877.r8d1877Line, level: mr8d1877.r8d1877Level, is: mr8d1877.isR8D1877, ids: mr8d1877.r8d1877Ids },
  { key: 'r8d1878', cn: '真诚格', table: mr8d1878.R8D1878, of: mr8d1878.r8d1878Of, line: mr8d1878.r8d1878Line, level: mr8d1878.r8d1878Level, is: mr8d1878.isR8D1878, ids: mr8d1878.r8d1878Ids },
  { key: 'r8d1879', cn: '细腻格', table: mr8d1879.R8D1879, of: mr8d1879.r8d1879Of, line: mr8d1879.r8d1879Line, level: mr8d1879.r8d1879Level, is: mr8d1879.isR8D1879, ids: mr8d1879.r8d1879Ids },
  { key: 'r8d1880', cn: '温柔格', table: mr8d1880.R8D1880, of: mr8d1880.r8d1880Of, line: mr8d1880.r8d1880Line, level: mr8d1880.r8d1880Level, is: mr8d1880.isR8D1880, ids: mr8d1880.r8d1880Ids },
  { key: 'r8d1881', cn: '体贴格', table: mr8d1881.R8D1881, of: mr8d1881.r8d1881Of, line: mr8d1881.r8d1881Line, level: mr8d1881.r8d1881Level, is: mr8d1881.isR8D1881, ids: mr8d1881.r8d1881Ids },
  { key: 'r8d1882', cn: '周到格', table: mr8d1882.R8D1882, of: mr8d1882.r8d1882Of, line: mr8d1882.r8d1882Line, level: mr8d1882.r8d1882Level, is: mr8d1882.isR8D1882, ids: mr8d1882.r8d1882Ids },
  { key: 'r8d1883', cn: '勤俭格', table: mr8d1883.R8D1883, of: mr8d1883.r8d1883Of, line: mr8d1883.r8d1883Line, level: mr8d1883.r8d1883Level, is: mr8d1883.isR8D1883, ids: mr8d1883.r8d1883Ids },
  { key: 'r8d1884', cn: '朴素格', table: mr8d1884.R8D1884, of: mr8d1884.r8d1884Of, line: mr8d1884.r8d1884Line, level: mr8d1884.r8d1884Level, is: mr8d1884.isR8D1884, ids: mr8d1884.r8d1884Ids },
  { key: 'r8d1885', cn: '节俭格', table: mr8d1885.R8D1885, of: mr8d1885.r8d1885Of, line: mr8d1885.r8d1885Line, level: mr8d1885.r8d1885Level, is: mr8d1885.isR8D1885, ids: mr8d1885.r8d1885Ids },
  { key: 'r8d1886', cn: '节约格', table: mr8d1886.R8D1886, of: mr8d1886.r8d1886Of, line: mr8d1886.r8d1886Line, level: mr8d1886.r8d1886Level, is: mr8d1886.isR8D1886, ids: mr8d1886.r8d1886Ids },
  { key: 'r8d1887', cn: '廉洁格', table: mr8d1887.R8D1887, of: mr8d1887.r8d1887Of, line: mr8d1887.r8d1887Line, level: mr8d1887.r8d1887Level, is: mr8d1887.isR8D1887, ids: mr8d1887.r8d1887Ids },
  { key: 'r8d1888', cn: '清白格', table: mr8d1888.R8D1888, of: mr8d1888.r8d1888Of, line: mr8d1888.r8d1888Line, level: mr8d1888.r8d1888Level, is: mr8d1888.isR8D1888, ids: mr8d1888.r8d1888Ids },
  { key: 'r8d1889', cn: '守信格', table: mr8d1889.R8D1889, of: mr8d1889.r8d1889Of, line: mr8d1889.r8d1889Line, level: mr8d1889.r8d1889Level, is: mr8d1889.isR8D1889, ids: mr8d1889.r8d1889Ids },
  { key: 'r8d1890', cn: '守时格', table: mr8d1890.R8D1890, of: mr8d1890.r8d1890Of, line: mr8d1890.r8d1890Line, level: mr8d1890.r8d1890Level, is: mr8d1890.isR8D1890, ids: mr8d1890.r8d1890Ids },
  { key: 'r8d1891', cn: '负责格', table: mr8d1891.R8D1891, of: mr8d1891.r8d1891Of, line: mr8d1891.r8d1891Line, level: mr8d1891.r8d1891Level, is: mr8d1891.isR8D1891, ids: mr8d1891.r8d1891Ids },
  { key: 'r8d1892', cn: '担当格', table: mr8d1892.R8D1892, of: mr8d1892.r8d1892Of, line: mr8d1892.r8d1892Line, level: mr8d1892.r8d1892Level, is: mr8d1892.isR8D1892, ids: mr8d1892.r8d1892Ids },
  { key: 'r8d1893', cn: '无私格', table: mr8d1893.R8D1893, of: mr8d1893.r8d1893Of, line: mr8d1893.r8d1893Line, level: mr8d1893.r8d1893Level, is: mr8d1893.isR8D1893, ids: mr8d1893.r8d1893Ids },
  { key: 'r8d1894', cn: '慷慨格', table: mr8d1894.R8D1894, of: mr8d1894.r8d1894Of, line: mr8d1894.r8d1894Line, level: mr8d1894.r8d1894Level, is: mr8d1894.isR8D1894, ids: mr8d1894.r8d1894Ids },
  { key: 'r8d1895', cn: '大方格', table: mr8d1895.R8D1895, of: mr8d1895.r8d1895Of, line: mr8d1895.r8d1895Line, level: mr8d1895.r8d1895Level, is: mr8d1895.isR8D1895, ids: mr8d1895.r8d1895Ids },
  { key: 'r8d1896', cn: '专心格', table: mr8d1896.R8D1896, of: mr8d1896.r8d1896Of, line: mr8d1896.r8d1896Line, level: mr8d1896.r8d1896Level, is: mr8d1896.isR8D1896, ids: mr8d1896.r8d1896Ids },
  { key: 'r8d1897', cn: '恒心格', table: mr8d1897.R8D1897, of: mr8d1897.r8d1897Of, line: mr8d1897.r8d1897Line, level: mr8d1897.r8d1897Level, is: mr8d1897.isR8D1897, ids: mr8d1897.r8d1897Ids },
  { key: 'r8d1898', cn: '毅力格', table: mr8d1898.R8D1898, of: mr8d1898.r8d1898Of, line: mr8d1898.r8d1898Line, level: mr8d1898.r8d1898Level, is: mr8d1898.isR8D1898, ids: mr8d1898.r8d1898Ids },
  { key: 'r8d1899', cn: '机智格', table: mr8d1899.R8D1899, of: mr8d1899.r8d1899Of, line: mr8d1899.r8d1899Line, level: mr8d1899.r8d1899Level, is: mr8d1899.isR8D1899, ids: mr8d1899.r8d1899Ids },
  { key: 'r8d1900', cn: '灵巧格', table: mr8d1900.R8D1900, of: mr8d1900.r8d1900Of, line: mr8d1900.r8d1900Line, level: mr8d1900.r8d1900Level, is: mr8d1900.isR8D1900, ids: mr8d1900.r8d1900Ids },
  { key: 'r8d1901', cn: '聪慧怀', table: mr8d1901.R8D1901, of: mr8d1901.r8d1901Of, line: mr8d1901.r8d1901Line, level: mr8d1901.r8d1901Level, is: mr8d1901.isR8D1901, ids: mr8d1901.r8d1901Ids },
  { key: 'r8d1902', cn: '睿智怀', table: mr8d1902.R8D1902, of: mr8d1902.r8d1902Of, line: mr8d1902.r8d1902Line, level: mr8d1902.r8d1902Level, is: mr8d1902.isR8D1902, ids: mr8d1902.r8d1902Ids },
  { key: 'r8d1903', cn: '机敏怀', table: mr8d1903.R8D1903, of: mr8d1903.r8d1903Of, line: mr8d1903.r8d1903Line, level: mr8d1903.r8d1903Level, is: mr8d1903.isR8D1903, ids: mr8d1903.r8d1903Ids },
  { key: 'r8d1904', cn: '伶俐怀', table: mr8d1904.R8D1904, of: mr8d1904.r8d1904Of, line: mr8d1904.r8d1904Line, level: mr8d1904.r8d1904Level, is: mr8d1904.isR8D1904, ids: mr8d1904.r8d1904Ids },
  { key: 'r8d1905', cn: '敏锐怀', table: mr8d1905.R8D1905, of: mr8d1905.r8d1905Of, line: mr8d1905.r8d1905Line, level: mr8d1905.r8d1905Level, is: mr8d1905.isR8D1905, ids: mr8d1905.r8d1905Ids },
  { key: 'r8d1906', cn: '果敢怀', table: mr8d1906.R8D1906, of: mr8d1906.r8d1906Of, line: mr8d1906.r8d1906Line, level: mr8d1906.r8d1906Level, is: mr8d1906.isR8D1906, ids: mr8d1906.r8d1906Ids },
  { key: 'r8d1907', cn: '坚毅怀', table: mr8d1907.R8D1907, of: mr8d1907.r8d1907Of, line: mr8d1907.r8d1907Line, level: mr8d1907.r8d1907Level, is: mr8d1907.isR8D1907, ids: mr8d1907.r8d1907Ids },
  { key: 'r8d1908', cn: '沉稳怀', table: mr8d1908.R8D1908, of: mr8d1908.r8d1908Of, line: mr8d1908.r8d1908Line, level: mr8d1908.r8d1908Level, is: mr8d1908.isR8D1908, ids: mr8d1908.r8d1908Ids },
  { key: 'r8d1909', cn: '沉着怀', table: mr8d1909.R8D1909, of: mr8d1909.r8d1909Of, line: mr8d1909.r8d1909Line, level: mr8d1909.r8d1909Level, is: mr8d1909.isR8D1909, ids: mr8d1909.r8d1909Ids },
  { key: 'r8d1910', cn: '冷静怀', table: mr8d1910.R8D1910, of: mr8d1910.r8d1910Of, line: mr8d1910.r8d1910Line, level: mr8d1910.r8d1910Level, is: mr8d1910.isR8D1910, ids: mr8d1910.r8d1910Ids },
  { key: 'r8d1911', cn: '从容怀', table: mr8d1911.R8D1911, of: mr8d1911.r8d1911Of, line: mr8d1911.r8d1911Line, level: mr8d1911.r8d1911Level, is: mr8d1911.isR8D1911, ids: mr8d1911.r8d1911Ids },
  { key: 'r8d1912', cn: '镇定怀', table: mr8d1912.R8D1912, of: mr8d1912.r8d1912Of, line: mr8d1912.r8d1912Line, level: mr8d1912.r8d1912Level, is: mr8d1912.isR8D1912, ids: mr8d1912.r8d1912Ids },
  { key: 'r8d1913', cn: '果断怀', table: mr8d1913.R8D1913, of: mr8d1913.r8d1913Of, line: mr8d1913.r8d1913Line, level: mr8d1913.r8d1913Level, is: mr8d1913.isR8D1913, ids: mr8d1913.r8d1913Ids },
  { key: 'r8d1914', cn: '决绝怀', table: mr8d1914.R8D1914, of: mr8d1914.r8d1914Of, line: mr8d1914.r8d1914Line, level: mr8d1914.r8d1914Level, is: mr8d1914.isR8D1914, ids: mr8d1914.r8d1914Ids },
  { key: 'r8d1915', cn: '刚强怀', table: mr8d1915.R8D1915, of: mr8d1915.r8d1915Of, line: mr8d1915.r8d1915Line, level: mr8d1915.r8d1915Level, is: mr8d1915.isR8D1915, ids: mr8d1915.r8d1915Ids },
  { key: 'r8d1916', cn: '倔强怀', table: mr8d1916.R8D1916, of: mr8d1916.r8d1916Of, line: mr8d1916.r8d1916Line, level: mr8d1916.r8d1916Level, is: mr8d1916.isR8D1916, ids: mr8d1916.r8d1916Ids },
  { key: 'r8d1917', cn: '执着怀', table: mr8d1917.R8D1917, of: mr8d1917.r8d1917Of, line: mr8d1917.r8d1917Line, level: mr8d1917.r8d1917Level, is: mr8d1917.isR8D1917, ids: mr8d1917.r8d1917Ids },
  { key: 'r8d1918', cn: '勤勉怀', table: mr8d1918.R8D1918, of: mr8d1918.r8d1918Of, line: mr8d1918.r8d1918Line, level: mr8d1918.r8d1918Level, is: mr8d1918.isR8D1918, ids: mr8d1918.r8d1918Ids },
  { key: 'r8d1919', cn: '勤快怀', table: mr8d1919.R8D1919, of: mr8d1919.r8d1919Of, line: mr8d1919.r8d1919Line, level: mr8d1919.r8d1919Level, is: mr8d1919.isR8D1919, ids: mr8d1919.r8d1919Ids },
  { key: 'r8d1920', cn: '刻苦怀', table: mr8d1920.R8D1920, of: mr8d1920.r8d1920Of, line: mr8d1920.r8d1920Line, level: mr8d1920.r8d1920Level, is: mr8d1920.isR8D1920, ids: mr8d1920.r8d1920Ids },
  { key: 'r8d1921', cn: '认真怀', table: mr8d1921.R8D1921, of: mr8d1921.r8d1921Of, line: mr8d1921.r8d1921Line, level: mr8d1921.r8d1921Level, is: mr8d1921.isR8D1921, ids: mr8d1921.r8d1921Ids },
  { key: 'r8d1922', cn: '严谨怀', table: mr8d1922.R8D1922, of: mr8d1922.r8d1922Of, line: mr8d1922.r8d1922Line, level: mr8d1922.r8d1922Level, is: mr8d1922.isR8D1922, ids: mr8d1922.r8d1922Ids },
  { key: 'r8d1923', cn: '细致怀', table: mr8d1923.R8D1923, of: mr8d1923.r8d1923Of, line: mr8d1923.r8d1923Line, level: mr8d1923.r8d1923Level, is: mr8d1923.isR8D1923, ids: mr8d1923.r8d1923Ids },
  { key: 'r8d1924', cn: '细心怀', table: mr8d1924.R8D1924, of: mr8d1924.r8d1924Of, line: mr8d1924.r8d1924Line, level: mr8d1924.r8d1924Level, is: mr8d1924.isR8D1924, ids: mr8d1924.r8d1924Ids },
  { key: 'r8d1925', cn: '耐心怀', table: mr8d1925.R8D1925, of: mr8d1925.r8d1925Of, line: mr8d1925.r8d1925Line, level: mr8d1925.r8d1925Level, is: mr8d1925.isR8D1925, ids: mr8d1925.r8d1925Ids },
  { key: 'r8d1926', cn: '踏实怀', table: mr8d1926.R8D1926, of: mr8d1926.r8d1926Of, line: mr8d1926.r8d1926Line, level: mr8d1926.r8d1926Level, is: mr8d1926.isR8D1926, ids: mr8d1926.r8d1926Ids },
  { key: 'r8d1927', cn: '稳重怀', table: mr8d1927.R8D1927, of: mr8d1927.r8d1927Of, line: mr8d1927.r8d1927Line, level: mr8d1927.r8d1927Level, is: mr8d1927.isR8D1927, ids: mr8d1927.r8d1927Ids },
  { key: 'r8d1928', cn: '老实怀', table: mr8d1928.R8D1928, of: mr8d1928.r8d1928Of, line: mr8d1928.r8d1928Line, level: mr8d1928.r8d1928Level, is: mr8d1928.isR8D1928, ids: mr8d1928.r8d1928Ids },
  { key: 'r8d1929', cn: '忠厚怀', table: mr8d1929.R8D1929, of: mr8d1929.r8d1929Of, line: mr8d1929.r8d1929Line, level: mr8d1929.r8d1929Level, is: mr8d1929.isR8D1929, ids: mr8d1929.r8d1929Ids },
  { key: 'r8d1930', cn: '诚恳怀', table: mr8d1930.R8D1930, of: mr8d1930.r8d1930Of, line: mr8d1930.r8d1930Line, level: mr8d1930.r8d1930Level, is: mr8d1930.isR8D1930, ids: mr8d1930.r8d1930Ids },
  { key: 'r8d1931', cn: '热忱怀', table: mr8d1931.R8D1931, of: mr8d1931.r8d1931Of, line: mr8d1931.r8d1931Line, level: mr8d1931.r8d1931Level, is: mr8d1931.isR8D1931, ids: mr8d1931.r8d1931Ids },
  { key: 'r8d1932', cn: '热情怀', table: mr8d1932.R8D1932, of: mr8d1932.r8d1932Of, line: mr8d1932.r8d1932Line, level: mr8d1932.r8d1932Level, is: mr8d1932.isR8D1932, ids: mr8d1932.r8d1932Ids },
  { key: 'r8d1933', cn: '开朗怀', table: mr8d1933.R8D1933, of: mr8d1933.r8d1933Of, line: mr8d1933.r8d1933Line, level: mr8d1933.r8d1933Level, is: mr8d1933.isR8D1933, ids: mr8d1933.r8d1933Ids },
  { key: 'r8d1934', cn: '乐观怀', table: mr8d1934.R8D1934, of: mr8d1934.r8d1934Of, line: mr8d1934.r8d1934Line, level: mr8d1934.r8d1934Level, is: mr8d1934.isR8D1934, ids: mr8d1934.r8d1934Ids },
  { key: 'r8d1935', cn: '豁达怀', table: mr8d1935.R8D1935, of: mr8d1935.r8d1935Of, line: mr8d1935.r8d1935Line, level: mr8d1935.r8d1935Level, is: mr8d1935.isR8D1935, ids: mr8d1935.r8d1935Ids },
  { key: 'r8d1936', cn: '大度怀', table: mr8d1936.R8D1936, of: mr8d1936.r8d1936Of, line: mr8d1936.r8d1936Line, level: mr8d1936.r8d1936Level, is: mr8d1936.isR8D1936, ids: mr8d1936.r8d1936Ids },
  { key: 'r8d1937', cn: '宽容怀', table: mr8d1937.R8D1937, of: mr8d1937.r8d1937Of, line: mr8d1937.r8d1937Line, level: mr8d1937.r8d1937Level, is: mr8d1937.isR8D1937, ids: mr8d1937.r8d1937Ids },
  { key: 'r8d1938', cn: '和善怀', table: mr8d1938.R8D1938, of: mr8d1938.r8d1938Of, line: mr8d1938.r8d1938Line, level: mr8d1938.r8d1938Level, is: mr8d1938.isR8D1938, ids: mr8d1938.r8d1938Ids },
  { key: 'r8d1939', cn: '温和怀', table: mr8d1939.R8D1939, of: mr8d1939.r8d1939Of, line: mr8d1939.r8d1939Line, level: mr8d1939.r8d1939Level, is: mr8d1939.isR8D1939, ids: mr8d1939.r8d1939Ids },
  { key: 'r8d1940', cn: '亲切怀', table: mr8d1940.R8D1940, of: mr8d1940.r8d1940Of, line: mr8d1940.r8d1940Line, level: mr8d1940.r8d1940Level, is: mr8d1940.isR8D1940, ids: mr8d1940.r8d1940Ids },
  { key: 'r8d1941', cn: '谦逊怀', table: mr8d1941.R8D1941, of: mr8d1941.r8d1941Of, line: mr8d1941.r8d1941Line, level: mr8d1941.r8d1941Level, is: mr8d1941.isR8D1941, ids: mr8d1941.r8d1941Ids },
  { key: 'r8d1942', cn: '虚心怀', table: mr8d1942.R8D1942, of: mr8d1942.r8d1942Of, line: mr8d1942.r8d1942Line, level: mr8d1942.r8d1942Level, is: mr8d1942.isR8D1942, ids: mr8d1942.r8d1942Ids },
  { key: 'r8d1943', cn: '谨慎怀', table: mr8d1943.R8D1943, of: mr8d1943.r8d1943Of, line: mr8d1943.r8d1943Line, level: mr8d1943.r8d1943Level, is: mr8d1943.isR8D1943, ids: mr8d1943.r8d1943Ids },
  { key: 'r8d1944', cn: '小心怀', table: mr8d1944.R8D1944, of: mr8d1944.r8d1944Of, line: mr8d1944.r8d1944Line, level: mr8d1944.r8d1944Level, is: mr8d1944.isR8D1944, ids: mr8d1944.r8d1944Ids },
  { key: 'r8d1945', cn: '警觉怀', table: mr8d1945.R8D1945, of: mr8d1945.r8d1945Of, line: mr8d1945.r8d1945Line, level: mr8d1945.r8d1945Level, is: mr8d1945.isR8D1945, ids: mr8d1945.r8d1945Ids },
  { key: 'r8d1946', cn: '机警怀', table: mr8d1946.R8D1946, of: mr8d1946.r8d1946Of, line: mr8d1946.r8d1946Line, level: mr8d1946.r8d1946Level, is: mr8d1946.isR8D1946, ids: mr8d1946.r8d1946Ids },
  { key: 'r8d1947', cn: '精明怀', table: mr8d1947.R8D1947, of: mr8d1947.r8d1947Of, line: mr8d1947.r8d1947Line, level: mr8d1947.r8d1947Level, is: mr8d1947.isR8D1947, ids: mr8d1947.r8d1947Ids },
  { key: 'r8d1948', cn: '老练怀', table: mr8d1948.R8D1948, of: mr8d1948.r8d1948Of, line: mr8d1948.r8d1948Line, level: mr8d1948.r8d1948Level, is: mr8d1948.isR8D1948, ids: mr8d1948.r8d1948Ids },
  { key: 'r8d1949', cn: '圆滑怀', table: mr8d1949.R8D1949, of: mr8d1949.r8d1949Of, line: mr8d1949.r8d1949Line, level: mr8d1949.r8d1949Level, is: mr8d1949.isR8D1949, ids: mr8d1949.r8d1949Ids },
  { key: 'r8d1950', cn: '世故怀', table: mr8d1950.R8D1950, of: mr8d1950.r8d1950Of, line: mr8d1950.r8d1950Line, level: mr8d1950.r8d1950Level, is: mr8d1950.isR8D1950, ids: mr8d1950.r8d1950Ids },
  { key: 'r8d1951', cn: '正直怀', table: mr8d1951.R8D1951, of: mr8d1951.r8d1951Of, line: mr8d1951.r8d1951Line, level: mr8d1951.r8d1951Level, is: mr8d1951.isR8D1951, ids: mr8d1951.r8d1951Ids },
  { key: 'r8d1952', cn: '耿直怀', table: mr8d1952.R8D1952, of: mr8d1952.r8d1952Of, line: mr8d1952.r8d1952Line, level: mr8d1952.r8d1952Level, is: mr8d1952.isR8D1952, ids: mr8d1952.r8d1952Ids },
  { key: 'r8d1953', cn: '刚直怀', table: mr8d1953.R8D1953, of: mr8d1953.r8d1953Of, line: mr8d1953.r8d1953Line, level: mr8d1953.r8d1953Level, is: mr8d1953.isR8D1953, ids: mr8d1953.r8d1953Ids },
  { key: 'r8d1954', cn: '仗义怀', table: mr8d1954.R8D1954, of: mr8d1954.r8d1954Of, line: mr8d1954.r8d1954Line, level: mr8d1954.r8d1954Level, is: mr8d1954.isR8D1954, ids: mr8d1954.r8d1954Ids },
  { key: 'r8d1955', cn: '侠义怀', table: mr8d1955.R8D1955, of: mr8d1955.r8d1955Of, line: mr8d1955.r8d1955Line, level: mr8d1955.r8d1955Level, is: mr8d1955.isR8D1955, ids: mr8d1955.r8d1955Ids },
  { key: 'r8d1956', cn: '仁厚怀', table: mr8d1956.R8D1956, of: mr8d1956.r8d1956Of, line: mr8d1956.r8d1956Line, level: mr8d1956.r8d1956Level, is: mr8d1956.isR8D1956, ids: mr8d1956.r8d1956Ids },
  { key: 'r8d1957', cn: '慈悲怀', table: mr8d1957.R8D1957, of: mr8d1957.r8d1957Of, line: mr8d1957.r8d1957Line, level: mr8d1957.r8d1957Level, is: mr8d1957.isR8D1957, ids: mr8d1957.r8d1957Ids },
  { key: 'r8d1958', cn: '善良怀', table: mr8d1958.R8D1958, of: mr8d1958.r8d1958Of, line: mr8d1958.r8d1958Line, level: mr8d1958.r8d1958Level, is: mr8d1958.isR8D1958, ids: mr8d1958.r8d1958Ids },
  { key: 'r8d1959', cn: '纯真怀', table: mr8d1959.R8D1959, of: mr8d1959.r8d1959Of, line: mr8d1959.r8d1959Line, level: mr8d1959.r8d1959Level, is: mr8d1959.isR8D1959, ids: mr8d1959.r8d1959Ids },
  { key: 'r8d1960', cn: '朴实怀', table: mr8d1960.R8D1960, of: mr8d1960.r8d1960Of, line: mr8d1960.r8d1960Line, level: mr8d1960.r8d1960Level, is: mr8d1960.isR8D1960, ids: mr8d1960.r8d1960Ids },
  { key: 'r8d1961', cn: '幽默怀', table: mr8d1961.R8D1961, of: mr8d1961.r8d1961Of, line: mr8d1961.r8d1961Line, level: mr8d1961.r8d1961Level, is: mr8d1961.isR8D1961, ids: mr8d1961.r8d1961Ids },
  { key: 'r8d1962', cn: '诙谐怀', table: mr8d1962.R8D1962, of: mr8d1962.r8d1962Of, line: mr8d1962.r8d1962Line, level: mr8d1962.r8d1962Level, is: mr8d1962.isR8D1962, ids: mr8d1962.r8d1962Ids },
  { key: 'r8d1963', cn: '风趣怀', table: mr8d1963.R8D1963, of: mr8d1963.r8d1963Of, line: mr8d1963.r8d1963Line, level: mr8d1963.r8d1963Level, is: mr8d1963.isR8D1963, ids: mr8d1963.r8d1963Ids },
  { key: 'r8d1964', cn: '滑稽怀', table: mr8d1964.R8D1964, of: mr8d1964.r8d1964Of, line: mr8d1964.r8d1964Line, level: mr8d1964.r8d1964Level, is: mr8d1964.isR8D1964, ids: mr8d1964.r8d1964Ids },
  { key: 'r8d1965', cn: '自信怀', table: mr8d1965.R8D1965, of: mr8d1965.r8d1965Of, line: mr8d1965.r8d1965Line, level: mr8d1965.r8d1965Level, is: mr8d1965.isR8D1965, ids: mr8d1965.r8d1965Ids },
  { key: 'r8d1966', cn: '自强怀', table: mr8d1966.R8D1966, of: mr8d1966.r8d1966Of, line: mr8d1966.r8d1966Line, level: mr8d1966.r8d1966Level, is: mr8d1966.isR8D1966, ids: mr8d1966.r8d1966Ids },
  { key: 'r8d1967', cn: '自立怀', table: mr8d1967.R8D1967, of: mr8d1967.r8d1967Of, line: mr8d1967.r8d1967Line, level: mr8d1967.r8d1967Level, is: mr8d1967.isR8D1967, ids: mr8d1967.r8d1967Ids },
  { key: 'r8d1968', cn: '勇猛怀', table: mr8d1968.R8D1968, of: mr8d1968.r8d1968Of, line: mr8d1968.r8d1968Line, level: mr8d1968.r8d1968Level, is: mr8d1968.isR8D1968, ids: mr8d1968.r8d1968Ids },
  { key: 'r8d1969', cn: '英勇怀', table: mr8d1969.R8D1969, of: mr8d1969.r8d1969Of, line: mr8d1969.r8d1969Line, level: mr8d1969.r8d1969Level, is: mr8d1969.isR8D1969, ids: mr8d1969.r8d1969Ids },
  { key: 'r8d1970', cn: '无畏怀', table: mr8d1970.R8D1970, of: mr8d1970.r8d1970Of, line: mr8d1970.r8d1970Line, level: mr8d1970.r8d1970Level, is: mr8d1970.isR8D1970, ids: mr8d1970.r8d1970Ids },
  { key: 'r8d1971', cn: '大胆怀', table: mr8d1971.R8D1971, of: mr8d1971.r8d1971Of, line: mr8d1971.r8d1971Line, level: mr8d1971.r8d1971Level, is: mr8d1971.isR8D1971, ids: mr8d1971.r8d1971Ids },
  { key: 'r8d1972', cn: '豪爽怀', table: mr8d1972.R8D1972, of: mr8d1972.r8d1972Of, line: mr8d1972.r8d1972Line, level: mr8d1972.r8d1972Level, is: mr8d1972.isR8D1972, ids: mr8d1972.r8d1972Ids },
  { key: 'r8d1973', cn: '豪迈怀', table: mr8d1973.R8D1973, of: mr8d1973.r8d1973Of, line: mr8d1973.r8d1973Line, level: mr8d1973.r8d1973Level, is: mr8d1973.isR8D1973, ids: mr8d1973.r8d1973Ids },
  { key: 'r8d1974', cn: '粗犷怀', table: mr8d1974.R8D1974, of: mr8d1974.r8d1974Of, line: mr8d1974.r8d1974Line, level: mr8d1974.r8d1974Level, is: mr8d1974.isR8D1974, ids: mr8d1974.r8d1974Ids },
  { key: 'r8d1975', cn: '豪放怀', table: mr8d1975.R8D1975, of: mr8d1975.r8d1975Of, line: mr8d1975.r8d1975Line, level: mr8d1975.r8d1975Level, is: mr8d1975.isR8D1975, ids: mr8d1975.r8d1975Ids },
  { key: 'r8d1976', cn: '直率怀', table: mr8d1976.R8D1976, of: mr8d1976.r8d1976Of, line: mr8d1976.r8d1976Line, level: mr8d1976.r8d1976Level, is: mr8d1976.isR8D1976, ids: mr8d1976.r8d1976Ids },
  { key: 'r8d1977', cn: '坦率怀', table: mr8d1977.R8D1977, of: mr8d1977.r8d1977Of, line: mr8d1977.r8d1977Line, level: mr8d1977.r8d1977Level, is: mr8d1977.isR8D1977, ids: mr8d1977.r8d1977Ids },
  { key: 'r8d1978', cn: '真诚怀', table: mr8d1978.R8D1978, of: mr8d1978.r8d1978Of, line: mr8d1978.r8d1978Line, level: mr8d1978.r8d1978Level, is: mr8d1978.isR8D1978, ids: mr8d1978.r8d1978Ids },
  { key: 'r8d1979', cn: '细腻怀', table: mr8d1979.R8D1979, of: mr8d1979.r8d1979Of, line: mr8d1979.r8d1979Line, level: mr8d1979.r8d1979Level, is: mr8d1979.isR8D1979, ids: mr8d1979.r8d1979Ids },
  { key: 'r8d1980', cn: '温柔怀', table: mr8d1980.R8D1980, of: mr8d1980.r8d1980Of, line: mr8d1980.r8d1980Line, level: mr8d1980.r8d1980Level, is: mr8d1980.isR8D1980, ids: mr8d1980.r8d1980Ids },
  { key: 'r8d1981', cn: '体贴怀', table: mr8d1981.R8D1981, of: mr8d1981.r8d1981Of, line: mr8d1981.r8d1981Line, level: mr8d1981.r8d1981Level, is: mr8d1981.isR8D1981, ids: mr8d1981.r8d1981Ids },
  { key: 'r8d1982', cn: '周到怀', table: mr8d1982.R8D1982, of: mr8d1982.r8d1982Of, line: mr8d1982.r8d1982Line, level: mr8d1982.r8d1982Level, is: mr8d1982.isR8D1982, ids: mr8d1982.r8d1982Ids },
  { key: 'r8d1983', cn: '勤俭怀', table: mr8d1983.R8D1983, of: mr8d1983.r8d1983Of, line: mr8d1983.r8d1983Line, level: mr8d1983.r8d1983Level, is: mr8d1983.isR8D1983, ids: mr8d1983.r8d1983Ids },
  { key: 'r8d1984', cn: '朴素怀', table: mr8d1984.R8D1984, of: mr8d1984.r8d1984Of, line: mr8d1984.r8d1984Line, level: mr8d1984.r8d1984Level, is: mr8d1984.isR8D1984, ids: mr8d1984.r8d1984Ids },
  { key: 'r8d1985', cn: '节俭怀', table: mr8d1985.R8D1985, of: mr8d1985.r8d1985Of, line: mr8d1985.r8d1985Line, level: mr8d1985.r8d1985Level, is: mr8d1985.isR8D1985, ids: mr8d1985.r8d1985Ids },
  { key: 'r8d1986', cn: '节约怀', table: mr8d1986.R8D1986, of: mr8d1986.r8d1986Of, line: mr8d1986.r8d1986Line, level: mr8d1986.r8d1986Level, is: mr8d1986.isR8D1986, ids: mr8d1986.r8d1986Ids },
  { key: 'r8d1987', cn: '廉洁怀', table: mr8d1987.R8D1987, of: mr8d1987.r8d1987Of, line: mr8d1987.r8d1987Line, level: mr8d1987.r8d1987Level, is: mr8d1987.isR8D1987, ids: mr8d1987.r8d1987Ids },
  { key: 'r8d1988', cn: '清白怀', table: mr8d1988.R8D1988, of: mr8d1988.r8d1988Of, line: mr8d1988.r8d1988Line, level: mr8d1988.r8d1988Level, is: mr8d1988.isR8D1988, ids: mr8d1988.r8d1988Ids },
  { key: 'r8d1989', cn: '守信怀', table: mr8d1989.R8D1989, of: mr8d1989.r8d1989Of, line: mr8d1989.r8d1989Line, level: mr8d1989.r8d1989Level, is: mr8d1989.isR8D1989, ids: mr8d1989.r8d1989Ids },
  { key: 'r8d1990', cn: '守时怀', table: mr8d1990.R8D1990, of: mr8d1990.r8d1990Of, line: mr8d1990.r8d1990Line, level: mr8d1990.r8d1990Level, is: mr8d1990.isR8D1990, ids: mr8d1990.r8d1990Ids },
  { key: 'r8d1991', cn: '负责怀', table: mr8d1991.R8D1991, of: mr8d1991.r8d1991Of, line: mr8d1991.r8d1991Line, level: mr8d1991.r8d1991Level, is: mr8d1991.isR8D1991, ids: mr8d1991.r8d1991Ids },
  { key: 'r8d1992', cn: '担当怀', table: mr8d1992.R8D1992, of: mr8d1992.r8d1992Of, line: mr8d1992.r8d1992Line, level: mr8d1992.r8d1992Level, is: mr8d1992.isR8D1992, ids: mr8d1992.r8d1992Ids },
  { key: 'r8d1993', cn: '无私怀', table: mr8d1993.R8D1993, of: mr8d1993.r8d1993Of, line: mr8d1993.r8d1993Line, level: mr8d1993.r8d1993Level, is: mr8d1993.isR8D1993, ids: mr8d1993.r8d1993Ids },
  { key: 'r8d1994', cn: '慷慨怀', table: mr8d1994.R8D1994, of: mr8d1994.r8d1994Of, line: mr8d1994.r8d1994Line, level: mr8d1994.r8d1994Level, is: mr8d1994.isR8D1994, ids: mr8d1994.r8d1994Ids },
  { key: 'r8d1995', cn: '大方怀', table: mr8d1995.R8D1995, of: mr8d1995.r8d1995Of, line: mr8d1995.r8d1995Line, level: mr8d1995.r8d1995Level, is: mr8d1995.isR8D1995, ids: mr8d1995.r8d1995Ids },
  { key: 'r8d1996', cn: '专心怀', table: mr8d1996.R8D1996, of: mr8d1996.r8d1996Of, line: mr8d1996.r8d1996Line, level: mr8d1996.r8d1996Level, is: mr8d1996.isR8D1996, ids: mr8d1996.r8d1996Ids },
  { key: 'r8d1997', cn: '恒心怀', table: mr8d1997.R8D1997, of: mr8d1997.r8d1997Of, line: mr8d1997.r8d1997Line, level: mr8d1997.r8d1997Level, is: mr8d1997.isR8D1997, ids: mr8d1997.r8d1997Ids },
  { key: 'r8d1998', cn: '毅力怀', table: mr8d1998.R8D1998, of: mr8d1998.r8d1998Of, line: mr8d1998.r8d1998Line, level: mr8d1998.r8d1998Level, is: mr8d1998.isR8D1998, ids: mr8d1998.r8d1998Ids },
  { key: 'r8d1999', cn: '机智怀', table: mr8d1999.R8D1999, of: mr8d1999.r8d1999Of, line: mr8d1999.r8d1999Line, level: mr8d1999.r8d1999Level, is: mr8d1999.isR8D1999, ids: mr8d1999.r8d1999Ids },
  { key: 'r8d2000', cn: '灵巧怀', table: mr8d2000.R8D2000, of: mr8d2000.r8d2000Of, line: mr8d2000.r8d2000Line, level: mr8d2000.r8d2000Level, is: mr8d2000.isR8D2000, ids: mr8d2000.r8d2000Ids },
  { key: 'r8d2001', cn: '聪慧风', table: mr8d2001.R8D2001, of: mr8d2001.r8d2001Of, line: mr8d2001.r8d2001Line, level: mr8d2001.r8d2001Level, is: mr8d2001.isR8D2001, ids: mr8d2001.r8d2001Ids },
  { key: 'r8d2002', cn: '睿智风', table: mr8d2002.R8D2002, of: mr8d2002.r8d2002Of, line: mr8d2002.r8d2002Line, level: mr8d2002.r8d2002Level, is: mr8d2002.isR8D2002, ids: mr8d2002.r8d2002Ids },
  { key: 'r8d2003', cn: '机敏风', table: mr8d2003.R8D2003, of: mr8d2003.r8d2003Of, line: mr8d2003.r8d2003Line, level: mr8d2003.r8d2003Level, is: mr8d2003.isR8D2003, ids: mr8d2003.r8d2003Ids },
  { key: 'r8d2004', cn: '伶俐风', table: mr8d2004.R8D2004, of: mr8d2004.r8d2004Of, line: mr8d2004.r8d2004Line, level: mr8d2004.r8d2004Level, is: mr8d2004.isR8D2004, ids: mr8d2004.r8d2004Ids },
  { key: 'r8d2005', cn: '敏锐风', table: mr8d2005.R8D2005, of: mr8d2005.r8d2005Of, line: mr8d2005.r8d2005Line, level: mr8d2005.r8d2005Level, is: mr8d2005.isR8D2005, ids: mr8d2005.r8d2005Ids },
  { key: 'r8d2006', cn: '果敢风', table: mr8d2006.R8D2006, of: mr8d2006.r8d2006Of, line: mr8d2006.r8d2006Line, level: mr8d2006.r8d2006Level, is: mr8d2006.isR8D2006, ids: mr8d2006.r8d2006Ids },
  { key: 'r8d2007', cn: '坚毅风', table: mr8d2007.R8D2007, of: mr8d2007.r8d2007Of, line: mr8d2007.r8d2007Line, level: mr8d2007.r8d2007Level, is: mr8d2007.isR8D2007, ids: mr8d2007.r8d2007Ids },
  { key: 'r8d2008', cn: '沉稳风', table: mr8d2008.R8D2008, of: mr8d2008.r8d2008Of, line: mr8d2008.r8d2008Line, level: mr8d2008.r8d2008Level, is: mr8d2008.isR8D2008, ids: mr8d2008.r8d2008Ids },
  { key: 'r8d2009', cn: '沉着风', table: mr8d2009.R8D2009, of: mr8d2009.r8d2009Of, line: mr8d2009.r8d2009Line, level: mr8d2009.r8d2009Level, is: mr8d2009.isR8D2009, ids: mr8d2009.r8d2009Ids },
  { key: 'r8d2010', cn: '冷静风', table: mr8d2010.R8D2010, of: mr8d2010.r8d2010Of, line: mr8d2010.r8d2010Line, level: mr8d2010.r8d2010Level, is: mr8d2010.isR8D2010, ids: mr8d2010.r8d2010Ids },
  { key: 'r8d2011', cn: '从容风', table: mr8d2011.R8D2011, of: mr8d2011.r8d2011Of, line: mr8d2011.r8d2011Line, level: mr8d2011.r8d2011Level, is: mr8d2011.isR8D2011, ids: mr8d2011.r8d2011Ids },
  { key: 'r8d2012', cn: '镇定风', table: mr8d2012.R8D2012, of: mr8d2012.r8d2012Of, line: mr8d2012.r8d2012Line, level: mr8d2012.r8d2012Level, is: mr8d2012.isR8D2012, ids: mr8d2012.r8d2012Ids },
  { key: 'r8d2013', cn: '果断风', table: mr8d2013.R8D2013, of: mr8d2013.r8d2013Of, line: mr8d2013.r8d2013Line, level: mr8d2013.r8d2013Level, is: mr8d2013.isR8D2013, ids: mr8d2013.r8d2013Ids },
  { key: 'r8d2014', cn: '决绝风', table: mr8d2014.R8D2014, of: mr8d2014.r8d2014Of, line: mr8d2014.r8d2014Line, level: mr8d2014.r8d2014Level, is: mr8d2014.isR8D2014, ids: mr8d2014.r8d2014Ids },
  { key: 'r8d2015', cn: '刚强风', table: mr8d2015.R8D2015, of: mr8d2015.r8d2015Of, line: mr8d2015.r8d2015Line, level: mr8d2015.r8d2015Level, is: mr8d2015.isR8D2015, ids: mr8d2015.r8d2015Ids },
  { key: 'r8d2016', cn: '倔强风', table: mr8d2016.R8D2016, of: mr8d2016.r8d2016Of, line: mr8d2016.r8d2016Line, level: mr8d2016.r8d2016Level, is: mr8d2016.isR8D2016, ids: mr8d2016.r8d2016Ids },
  { key: 'r8d2017', cn: '执着风', table: mr8d2017.R8D2017, of: mr8d2017.r8d2017Of, line: mr8d2017.r8d2017Line, level: mr8d2017.r8d2017Level, is: mr8d2017.isR8D2017, ids: mr8d2017.r8d2017Ids },
  { key: 'r8d2018', cn: '勤勉风', table: mr8d2018.R8D2018, of: mr8d2018.r8d2018Of, line: mr8d2018.r8d2018Line, level: mr8d2018.r8d2018Level, is: mr8d2018.isR8D2018, ids: mr8d2018.r8d2018Ids },
  { key: 'r8d2019', cn: '勤快风', table: mr8d2019.R8D2019, of: mr8d2019.r8d2019Of, line: mr8d2019.r8d2019Line, level: mr8d2019.r8d2019Level, is: mr8d2019.isR8D2019, ids: mr8d2019.r8d2019Ids },
  { key: 'r8d2020', cn: '刻苦风', table: mr8d2020.R8D2020, of: mr8d2020.r8d2020Of, line: mr8d2020.r8d2020Line, level: mr8d2020.r8d2020Level, is: mr8d2020.isR8D2020, ids: mr8d2020.r8d2020Ids },
  { key: 'r8d2021', cn: '认真风', table: mr8d2021.R8D2021, of: mr8d2021.r8d2021Of, line: mr8d2021.r8d2021Line, level: mr8d2021.r8d2021Level, is: mr8d2021.isR8D2021, ids: mr8d2021.r8d2021Ids },
  { key: 'r8d2022', cn: '严谨风', table: mr8d2022.R8D2022, of: mr8d2022.r8d2022Of, line: mr8d2022.r8d2022Line, level: mr8d2022.r8d2022Level, is: mr8d2022.isR8D2022, ids: mr8d2022.r8d2022Ids },
  { key: 'r8d2023', cn: '细致风', table: mr8d2023.R8D2023, of: mr8d2023.r8d2023Of, line: mr8d2023.r8d2023Line, level: mr8d2023.r8d2023Level, is: mr8d2023.isR8D2023, ids: mr8d2023.r8d2023Ids },
  { key: 'r8d2024', cn: '细心风', table: mr8d2024.R8D2024, of: mr8d2024.r8d2024Of, line: mr8d2024.r8d2024Line, level: mr8d2024.r8d2024Level, is: mr8d2024.isR8D2024, ids: mr8d2024.r8d2024Ids },
  { key: 'r8d2025', cn: '耐心风', table: mr8d2025.R8D2025, of: mr8d2025.r8d2025Of, line: mr8d2025.r8d2025Line, level: mr8d2025.r8d2025Level, is: mr8d2025.isR8D2025, ids: mr8d2025.r8d2025Ids },
  { key: 'r8d2026', cn: '踏实风', table: mr8d2026.R8D2026, of: mr8d2026.r8d2026Of, line: mr8d2026.r8d2026Line, level: mr8d2026.r8d2026Level, is: mr8d2026.isR8D2026, ids: mr8d2026.r8d2026Ids },
  { key: 'r8d2027', cn: '稳重风', table: mr8d2027.R8D2027, of: mr8d2027.r8d2027Of, line: mr8d2027.r8d2027Line, level: mr8d2027.r8d2027Level, is: mr8d2027.isR8D2027, ids: mr8d2027.r8d2027Ids },
  { key: 'r8d2028', cn: '老实风', table: mr8d2028.R8D2028, of: mr8d2028.r8d2028Of, line: mr8d2028.r8d2028Line, level: mr8d2028.r8d2028Level, is: mr8d2028.isR8D2028, ids: mr8d2028.r8d2028Ids },
  { key: 'r8d2029', cn: '忠厚风', table: mr8d2029.R8D2029, of: mr8d2029.r8d2029Of, line: mr8d2029.r8d2029Line, level: mr8d2029.r8d2029Level, is: mr8d2029.isR8D2029, ids: mr8d2029.r8d2029Ids },
  { key: 'r8d2030', cn: '诚恳风', table: mr8d2030.R8D2030, of: mr8d2030.r8d2030Of, line: mr8d2030.r8d2030Line, level: mr8d2030.r8d2030Level, is: mr8d2030.isR8D2030, ids: mr8d2030.r8d2030Ids },
  { key: 'r8d2031', cn: '热忱风', table: mr8d2031.R8D2031, of: mr8d2031.r8d2031Of, line: mr8d2031.r8d2031Line, level: mr8d2031.r8d2031Level, is: mr8d2031.isR8D2031, ids: mr8d2031.r8d2031Ids },
  { key: 'r8d2032', cn: '热情风', table: mr8d2032.R8D2032, of: mr8d2032.r8d2032Of, line: mr8d2032.r8d2032Line, level: mr8d2032.r8d2032Level, is: mr8d2032.isR8D2032, ids: mr8d2032.r8d2032Ids },
  { key: 'r8d2033', cn: '开朗风', table: mr8d2033.R8D2033, of: mr8d2033.r8d2033Of, line: mr8d2033.r8d2033Line, level: mr8d2033.r8d2033Level, is: mr8d2033.isR8D2033, ids: mr8d2033.r8d2033Ids },
  { key: 'r8d2034', cn: '乐观风', table: mr8d2034.R8D2034, of: mr8d2034.r8d2034Of, line: mr8d2034.r8d2034Line, level: mr8d2034.r8d2034Level, is: mr8d2034.isR8D2034, ids: mr8d2034.r8d2034Ids },
  { key: 'r8d2035', cn: '豁达风', table: mr8d2035.R8D2035, of: mr8d2035.r8d2035Of, line: mr8d2035.r8d2035Line, level: mr8d2035.r8d2035Level, is: mr8d2035.isR8D2035, ids: mr8d2035.r8d2035Ids },
  { key: 'r8d2036', cn: '大度风', table: mr8d2036.R8D2036, of: mr8d2036.r8d2036Of, line: mr8d2036.r8d2036Line, level: mr8d2036.r8d2036Level, is: mr8d2036.isR8D2036, ids: mr8d2036.r8d2036Ids },
  { key: 'r8d2037', cn: '宽容风', table: mr8d2037.R8D2037, of: mr8d2037.r8d2037Of, line: mr8d2037.r8d2037Line, level: mr8d2037.r8d2037Level, is: mr8d2037.isR8D2037, ids: mr8d2037.r8d2037Ids },
  { key: 'r8d2038', cn: '和善风', table: mr8d2038.R8D2038, of: mr8d2038.r8d2038Of, line: mr8d2038.r8d2038Line, level: mr8d2038.r8d2038Level, is: mr8d2038.isR8D2038, ids: mr8d2038.r8d2038Ids },
  { key: 'r8d2039', cn: '温和风', table: mr8d2039.R8D2039, of: mr8d2039.r8d2039Of, line: mr8d2039.r8d2039Line, level: mr8d2039.r8d2039Level, is: mr8d2039.isR8D2039, ids: mr8d2039.r8d2039Ids },
  { key: 'r8d2040', cn: '亲切风', table: mr8d2040.R8D2040, of: mr8d2040.r8d2040Of, line: mr8d2040.r8d2040Line, level: mr8d2040.r8d2040Level, is: mr8d2040.isR8D2040, ids: mr8d2040.r8d2040Ids },
  { key: 'r8d2041', cn: '谦逊风', table: mr8d2041.R8D2041, of: mr8d2041.r8d2041Of, line: mr8d2041.r8d2041Line, level: mr8d2041.r8d2041Level, is: mr8d2041.isR8D2041, ids: mr8d2041.r8d2041Ids },
  { key: 'r8d2042', cn: '虚心风', table: mr8d2042.R8D2042, of: mr8d2042.r8d2042Of, line: mr8d2042.r8d2042Line, level: mr8d2042.r8d2042Level, is: mr8d2042.isR8D2042, ids: mr8d2042.r8d2042Ids },
  { key: 'r8d2043', cn: '谨慎风', table: mr8d2043.R8D2043, of: mr8d2043.r8d2043Of, line: mr8d2043.r8d2043Line, level: mr8d2043.r8d2043Level, is: mr8d2043.isR8D2043, ids: mr8d2043.r8d2043Ids },
  { key: 'r8d2044', cn: '小心风', table: mr8d2044.R8D2044, of: mr8d2044.r8d2044Of, line: mr8d2044.r8d2044Line, level: mr8d2044.r8d2044Level, is: mr8d2044.isR8D2044, ids: mr8d2044.r8d2044Ids },
  { key: 'r8d2045', cn: '警觉风', table: mr8d2045.R8D2045, of: mr8d2045.r8d2045Of, line: mr8d2045.r8d2045Line, level: mr8d2045.r8d2045Level, is: mr8d2045.isR8D2045, ids: mr8d2045.r8d2045Ids },
  { key: 'r8d2046', cn: '机警风', table: mr8d2046.R8D2046, of: mr8d2046.r8d2046Of, line: mr8d2046.r8d2046Line, level: mr8d2046.r8d2046Level, is: mr8d2046.isR8D2046, ids: mr8d2046.r8d2046Ids },
  { key: 'r8d2047', cn: '精明风', table: mr8d2047.R8D2047, of: mr8d2047.r8d2047Of, line: mr8d2047.r8d2047Line, level: mr8d2047.r8d2047Level, is: mr8d2047.isR8D2047, ids: mr8d2047.r8d2047Ids },
  { key: 'r8d2048', cn: '老练风', table: mr8d2048.R8D2048, of: mr8d2048.r8d2048Of, line: mr8d2048.r8d2048Line, level: mr8d2048.r8d2048Level, is: mr8d2048.isR8D2048, ids: mr8d2048.r8d2048Ids },
  { key: 'r8d2049', cn: '圆滑风', table: mr8d2049.R8D2049, of: mr8d2049.r8d2049Of, line: mr8d2049.r8d2049Line, level: mr8d2049.r8d2049Level, is: mr8d2049.isR8D2049, ids: mr8d2049.r8d2049Ids },
  { key: 'r8d2050', cn: '世故风', table: mr8d2050.R8D2050, of: mr8d2050.r8d2050Of, line: mr8d2050.r8d2050Line, level: mr8d2050.r8d2050Level, is: mr8d2050.isR8D2050, ids: mr8d2050.r8d2050Ids },
  { key: 'r8d2051', cn: '正直风', table: mr8d2051.R8D2051, of: mr8d2051.r8d2051Of, line: mr8d2051.r8d2051Line, level: mr8d2051.r8d2051Level, is: mr8d2051.isR8D2051, ids: mr8d2051.r8d2051Ids },
  { key: 'r8d2052', cn: '耿直风', table: mr8d2052.R8D2052, of: mr8d2052.r8d2052Of, line: mr8d2052.r8d2052Line, level: mr8d2052.r8d2052Level, is: mr8d2052.isR8D2052, ids: mr8d2052.r8d2052Ids },
  { key: 'r8d2053', cn: '刚直风', table: mr8d2053.R8D2053, of: mr8d2053.r8d2053Of, line: mr8d2053.r8d2053Line, level: mr8d2053.r8d2053Level, is: mr8d2053.isR8D2053, ids: mr8d2053.r8d2053Ids },
  { key: 'r8d2054', cn: '仗义风', table: mr8d2054.R8D2054, of: mr8d2054.r8d2054Of, line: mr8d2054.r8d2054Line, level: mr8d2054.r8d2054Level, is: mr8d2054.isR8D2054, ids: mr8d2054.r8d2054Ids },
  { key: 'r8d2055', cn: '侠义风', table: mr8d2055.R8D2055, of: mr8d2055.r8d2055Of, line: mr8d2055.r8d2055Line, level: mr8d2055.r8d2055Level, is: mr8d2055.isR8D2055, ids: mr8d2055.r8d2055Ids },
  { key: 'r8d2056', cn: '仁厚风', table: mr8d2056.R8D2056, of: mr8d2056.r8d2056Of, line: mr8d2056.r8d2056Line, level: mr8d2056.r8d2056Level, is: mr8d2056.isR8D2056, ids: mr8d2056.r8d2056Ids },
  { key: 'r8d2057', cn: '慈悲风', table: mr8d2057.R8D2057, of: mr8d2057.r8d2057Of, line: mr8d2057.r8d2057Line, level: mr8d2057.r8d2057Level, is: mr8d2057.isR8D2057, ids: mr8d2057.r8d2057Ids },
  { key: 'r8d2058', cn: '善良风', table: mr8d2058.R8D2058, of: mr8d2058.r8d2058Of, line: mr8d2058.r8d2058Line, level: mr8d2058.r8d2058Level, is: mr8d2058.isR8D2058, ids: mr8d2058.r8d2058Ids },
  { key: 'r8d2059', cn: '纯真风', table: mr8d2059.R8D2059, of: mr8d2059.r8d2059Of, line: mr8d2059.r8d2059Line, level: mr8d2059.r8d2059Level, is: mr8d2059.isR8D2059, ids: mr8d2059.r8d2059Ids },
  { key: 'r8d2060', cn: '朴实风', table: mr8d2060.R8D2060, of: mr8d2060.r8d2060Of, line: mr8d2060.r8d2060Line, level: mr8d2060.r8d2060Level, is: mr8d2060.isR8D2060, ids: mr8d2060.r8d2060Ids },
  { key: 'r8d2061', cn: '幽默风', table: mr8d2061.R8D2061, of: mr8d2061.r8d2061Of, line: mr8d2061.r8d2061Line, level: mr8d2061.r8d2061Level, is: mr8d2061.isR8D2061, ids: mr8d2061.r8d2061Ids },
  { key: 'r8d2062', cn: '诙谐风', table: mr8d2062.R8D2062, of: mr8d2062.r8d2062Of, line: mr8d2062.r8d2062Line, level: mr8d2062.r8d2062Level, is: mr8d2062.isR8D2062, ids: mr8d2062.r8d2062Ids },
  { key: 'r8d2063', cn: '风趣风', table: mr8d2063.R8D2063, of: mr8d2063.r8d2063Of, line: mr8d2063.r8d2063Line, level: mr8d2063.r8d2063Level, is: mr8d2063.isR8D2063, ids: mr8d2063.r8d2063Ids },
  { key: 'r8d2064', cn: '滑稽风', table: mr8d2064.R8D2064, of: mr8d2064.r8d2064Of, line: mr8d2064.r8d2064Line, level: mr8d2064.r8d2064Level, is: mr8d2064.isR8D2064, ids: mr8d2064.r8d2064Ids },
  { key: 'r8d2065', cn: '自信风', table: mr8d2065.R8D2065, of: mr8d2065.r8d2065Of, line: mr8d2065.r8d2065Line, level: mr8d2065.r8d2065Level, is: mr8d2065.isR8D2065, ids: mr8d2065.r8d2065Ids },
  { key: 'r8d2066', cn: '自强风', table: mr8d2066.R8D2066, of: mr8d2066.r8d2066Of, line: mr8d2066.r8d2066Line, level: mr8d2066.r8d2066Level, is: mr8d2066.isR8D2066, ids: mr8d2066.r8d2066Ids },
  { key: 'r8d2067', cn: '自立风', table: mr8d2067.R8D2067, of: mr8d2067.r8d2067Of, line: mr8d2067.r8d2067Line, level: mr8d2067.r8d2067Level, is: mr8d2067.isR8D2067, ids: mr8d2067.r8d2067Ids },
  { key: 'r8d2068', cn: '勇猛风', table: mr8d2068.R8D2068, of: mr8d2068.r8d2068Of, line: mr8d2068.r8d2068Line, level: mr8d2068.r8d2068Level, is: mr8d2068.isR8D2068, ids: mr8d2068.r8d2068Ids },
  { key: 'r8d2069', cn: '英勇风', table: mr8d2069.R8D2069, of: mr8d2069.r8d2069Of, line: mr8d2069.r8d2069Line, level: mr8d2069.r8d2069Level, is: mr8d2069.isR8D2069, ids: mr8d2069.r8d2069Ids },
  { key: 'r8d2070', cn: '无畏风', table: mr8d2070.R8D2070, of: mr8d2070.r8d2070Of, line: mr8d2070.r8d2070Line, level: mr8d2070.r8d2070Level, is: mr8d2070.isR8D2070, ids: mr8d2070.r8d2070Ids },
  { key: 'r8d2071', cn: '大胆风', table: mr8d2071.R8D2071, of: mr8d2071.r8d2071Of, line: mr8d2071.r8d2071Line, level: mr8d2071.r8d2071Level, is: mr8d2071.isR8D2071, ids: mr8d2071.r8d2071Ids },
  { key: 'r8d2072', cn: '豪爽风', table: mr8d2072.R8D2072, of: mr8d2072.r8d2072Of, line: mr8d2072.r8d2072Line, level: mr8d2072.r8d2072Level, is: mr8d2072.isR8D2072, ids: mr8d2072.r8d2072Ids },
  { key: 'r8d2073', cn: '豪迈风', table: mr8d2073.R8D2073, of: mr8d2073.r8d2073Of, line: mr8d2073.r8d2073Line, level: mr8d2073.r8d2073Level, is: mr8d2073.isR8D2073, ids: mr8d2073.r8d2073Ids },
  { key: 'r8d2074', cn: '粗犷风', table: mr8d2074.R8D2074, of: mr8d2074.r8d2074Of, line: mr8d2074.r8d2074Line, level: mr8d2074.r8d2074Level, is: mr8d2074.isR8D2074, ids: mr8d2074.r8d2074Ids },
  { key: 'r8d2075', cn: '豪放风', table: mr8d2075.R8D2075, of: mr8d2075.r8d2075Of, line: mr8d2075.r8d2075Line, level: mr8d2075.r8d2075Level, is: mr8d2075.isR8D2075, ids: mr8d2075.r8d2075Ids },
  { key: 'r8d2076', cn: '直率风', table: mr8d2076.R8D2076, of: mr8d2076.r8d2076Of, line: mr8d2076.r8d2076Line, level: mr8d2076.r8d2076Level, is: mr8d2076.isR8D2076, ids: mr8d2076.r8d2076Ids },
  { key: 'r8d2077', cn: '坦率风', table: mr8d2077.R8D2077, of: mr8d2077.r8d2077Of, line: mr8d2077.r8d2077Line, level: mr8d2077.r8d2077Level, is: mr8d2077.isR8D2077, ids: mr8d2077.r8d2077Ids },
  { key: 'r8d2078', cn: '真诚风', table: mr8d2078.R8D2078, of: mr8d2078.r8d2078Of, line: mr8d2078.r8d2078Line, level: mr8d2078.r8d2078Level, is: mr8d2078.isR8D2078, ids: mr8d2078.r8d2078Ids },
  { key: 'r8d2079', cn: '细腻风', table: mr8d2079.R8D2079, of: mr8d2079.r8d2079Of, line: mr8d2079.r8d2079Line, level: mr8d2079.r8d2079Level, is: mr8d2079.isR8D2079, ids: mr8d2079.r8d2079Ids },
  { key: 'r8d2080', cn: '温柔风', table: mr8d2080.R8D2080, of: mr8d2080.r8d2080Of, line: mr8d2080.r8d2080Line, level: mr8d2080.r8d2080Level, is: mr8d2080.isR8D2080, ids: mr8d2080.r8d2080Ids },
  { key: 'r8d2081', cn: '体贴风', table: mr8d2081.R8D2081, of: mr8d2081.r8d2081Of, line: mr8d2081.r8d2081Line, level: mr8d2081.r8d2081Level, is: mr8d2081.isR8D2081, ids: mr8d2081.r8d2081Ids },
  { key: 'r8d2082', cn: '周到风', table: mr8d2082.R8D2082, of: mr8d2082.r8d2082Of, line: mr8d2082.r8d2082Line, level: mr8d2082.r8d2082Level, is: mr8d2082.isR8D2082, ids: mr8d2082.r8d2082Ids },
  { key: 'r8d2083', cn: '勤俭风', table: mr8d2083.R8D2083, of: mr8d2083.r8d2083Of, line: mr8d2083.r8d2083Line, level: mr8d2083.r8d2083Level, is: mr8d2083.isR8D2083, ids: mr8d2083.r8d2083Ids },
  { key: 'r8d2084', cn: '朴素风', table: mr8d2084.R8D2084, of: mr8d2084.r8d2084Of, line: mr8d2084.r8d2084Line, level: mr8d2084.r8d2084Level, is: mr8d2084.isR8D2084, ids: mr8d2084.r8d2084Ids },
  { key: 'r8d2085', cn: '节俭风', table: mr8d2085.R8D2085, of: mr8d2085.r8d2085Of, line: mr8d2085.r8d2085Line, level: mr8d2085.r8d2085Level, is: mr8d2085.isR8D2085, ids: mr8d2085.r8d2085Ids },
  { key: 'r8d2086', cn: '节约风', table: mr8d2086.R8D2086, of: mr8d2086.r8d2086Of, line: mr8d2086.r8d2086Line, level: mr8d2086.r8d2086Level, is: mr8d2086.isR8D2086, ids: mr8d2086.r8d2086Ids },
  { key: 'r8d2087', cn: '廉洁风', table: mr8d2087.R8D2087, of: mr8d2087.r8d2087Of, line: mr8d2087.r8d2087Line, level: mr8d2087.r8d2087Level, is: mr8d2087.isR8D2087, ids: mr8d2087.r8d2087Ids },
  { key: 'r8d2088', cn: '清白风', table: mr8d2088.R8D2088, of: mr8d2088.r8d2088Of, line: mr8d2088.r8d2088Line, level: mr8d2088.r8d2088Level, is: mr8d2088.isR8D2088, ids: mr8d2088.r8d2088Ids },
  { key: 'r8d2089', cn: '守信风', table: mr8d2089.R8D2089, of: mr8d2089.r8d2089Of, line: mr8d2089.r8d2089Line, level: mr8d2089.r8d2089Level, is: mr8d2089.isR8D2089, ids: mr8d2089.r8d2089Ids },
  { key: 'r8d2090', cn: '守时风', table: mr8d2090.R8D2090, of: mr8d2090.r8d2090Of, line: mr8d2090.r8d2090Line, level: mr8d2090.r8d2090Level, is: mr8d2090.isR8D2090, ids: mr8d2090.r8d2090Ids },
  { key: 'r8d2091', cn: '负责风', table: mr8d2091.R8D2091, of: mr8d2091.r8d2091Of, line: mr8d2091.r8d2091Line, level: mr8d2091.r8d2091Level, is: mr8d2091.isR8D2091, ids: mr8d2091.r8d2091Ids },
  { key: 'r8d2092', cn: '担当风', table: mr8d2092.R8D2092, of: mr8d2092.r8d2092Of, line: mr8d2092.r8d2092Line, level: mr8d2092.r8d2092Level, is: mr8d2092.isR8D2092, ids: mr8d2092.r8d2092Ids },
  { key: 'r8d2093', cn: '无私风', table: mr8d2093.R8D2093, of: mr8d2093.r8d2093Of, line: mr8d2093.r8d2093Line, level: mr8d2093.r8d2093Level, is: mr8d2093.isR8D2093, ids: mr8d2093.r8d2093Ids },
  { key: 'r8d2094', cn: '慷慨风', table: mr8d2094.R8D2094, of: mr8d2094.r8d2094Of, line: mr8d2094.r8d2094Line, level: mr8d2094.r8d2094Level, is: mr8d2094.isR8D2094, ids: mr8d2094.r8d2094Ids },
  { key: 'r8d2095', cn: '大方风', table: mr8d2095.R8D2095, of: mr8d2095.r8d2095Of, line: mr8d2095.r8d2095Line, level: mr8d2095.r8d2095Level, is: mr8d2095.isR8D2095, ids: mr8d2095.r8d2095Ids },
  { key: 'r8d2096', cn: '专心风', table: mr8d2096.R8D2096, of: mr8d2096.r8d2096Of, line: mr8d2096.r8d2096Line, level: mr8d2096.r8d2096Level, is: mr8d2096.isR8D2096, ids: mr8d2096.r8d2096Ids },
  { key: 'r8d2097', cn: '恒心风', table: mr8d2097.R8D2097, of: mr8d2097.r8d2097Of, line: mr8d2097.r8d2097Line, level: mr8d2097.r8d2097Level, is: mr8d2097.isR8D2097, ids: mr8d2097.r8d2097Ids },
  { key: 'r8d2098', cn: '毅力风', table: mr8d2098.R8D2098, of: mr8d2098.r8d2098Of, line: mr8d2098.r8d2098Line, level: mr8d2098.r8d2098Level, is: mr8d2098.isR8D2098, ids: mr8d2098.r8d2098Ids },
  { key: 'r8d2099', cn: '机智风', table: mr8d2099.R8D2099, of: mr8d2099.r8d2099Of, line: mr8d2099.r8d2099Line, level: mr8d2099.r8d2099Level, is: mr8d2099.isR8D2099, ids: mr8d2099.r8d2099Ids },
  { key: 'r8d2100', cn: '灵巧风', table: mr8d2100.R8D2100, of: mr8d2100.r8d2100Of, line: mr8d2100.r8d2100Line, level: mr8d2100.r8d2100Level, is: mr8d2100.isR8D2100, ids: mr8d2100.r8d2100Ids },
  { key: 'r8d2101', cn: '聪慧姿', table: mr8d2101.R8D2101, of: mr8d2101.r8d2101Of, line: mr8d2101.r8d2101Line, level: mr8d2101.r8d2101Level, is: mr8d2101.isR8D2101, ids: mr8d2101.r8d2101Ids },
  { key: 'r8d2102', cn: '睿智姿', table: mr8d2102.R8D2102, of: mr8d2102.r8d2102Of, line: mr8d2102.r8d2102Line, level: mr8d2102.r8d2102Level, is: mr8d2102.isR8D2102, ids: mr8d2102.r8d2102Ids },
  { key: 'r8d2103', cn: '机敏姿', table: mr8d2103.R8D2103, of: mr8d2103.r8d2103Of, line: mr8d2103.r8d2103Line, level: mr8d2103.r8d2103Level, is: mr8d2103.isR8D2103, ids: mr8d2103.r8d2103Ids },
  { key: 'r8d2104', cn: '伶俐姿', table: mr8d2104.R8D2104, of: mr8d2104.r8d2104Of, line: mr8d2104.r8d2104Line, level: mr8d2104.r8d2104Level, is: mr8d2104.isR8D2104, ids: mr8d2104.r8d2104Ids },
  { key: 'r8d2105', cn: '敏锐姿', table: mr8d2105.R8D2105, of: mr8d2105.r8d2105Of, line: mr8d2105.r8d2105Line, level: mr8d2105.r8d2105Level, is: mr8d2105.isR8D2105, ids: mr8d2105.r8d2105Ids },
  { key: 'r8d2106', cn: '果敢姿', table: mr8d2106.R8D2106, of: mr8d2106.r8d2106Of, line: mr8d2106.r8d2106Line, level: mr8d2106.r8d2106Level, is: mr8d2106.isR8D2106, ids: mr8d2106.r8d2106Ids },
  { key: 'r8d2107', cn: '坚毅姿', table: mr8d2107.R8D2107, of: mr8d2107.r8d2107Of, line: mr8d2107.r8d2107Line, level: mr8d2107.r8d2107Level, is: mr8d2107.isR8D2107, ids: mr8d2107.r8d2107Ids },
  { key: 'r8d2108', cn: '沉稳姿', table: mr8d2108.R8D2108, of: mr8d2108.r8d2108Of, line: mr8d2108.r8d2108Line, level: mr8d2108.r8d2108Level, is: mr8d2108.isR8D2108, ids: mr8d2108.r8d2108Ids },
  { key: 'r8d2109', cn: '沉着姿', table: mr8d2109.R8D2109, of: mr8d2109.r8d2109Of, line: mr8d2109.r8d2109Line, level: mr8d2109.r8d2109Level, is: mr8d2109.isR8D2109, ids: mr8d2109.r8d2109Ids },
  { key: 'r8d2110', cn: '冷静姿', table: mr8d2110.R8D2110, of: mr8d2110.r8d2110Of, line: mr8d2110.r8d2110Line, level: mr8d2110.r8d2110Level, is: mr8d2110.isR8D2110, ids: mr8d2110.r8d2110Ids },
  { key: 'r8d2111', cn: '从容姿', table: mr8d2111.R8D2111, of: mr8d2111.r8d2111Of, line: mr8d2111.r8d2111Line, level: mr8d2111.r8d2111Level, is: mr8d2111.isR8D2111, ids: mr8d2111.r8d2111Ids },
  { key: 'r8d2112', cn: '镇定姿', table: mr8d2112.R8D2112, of: mr8d2112.r8d2112Of, line: mr8d2112.r8d2112Line, level: mr8d2112.r8d2112Level, is: mr8d2112.isR8D2112, ids: mr8d2112.r8d2112Ids },
  { key: 'r8d2113', cn: '果断姿', table: mr8d2113.R8D2113, of: mr8d2113.r8d2113Of, line: mr8d2113.r8d2113Line, level: mr8d2113.r8d2113Level, is: mr8d2113.isR8D2113, ids: mr8d2113.r8d2113Ids },
  { key: 'r8d2114', cn: '决绝姿', table: mr8d2114.R8D2114, of: mr8d2114.r8d2114Of, line: mr8d2114.r8d2114Line, level: mr8d2114.r8d2114Level, is: mr8d2114.isR8D2114, ids: mr8d2114.r8d2114Ids },
  { key: 'r8d2115', cn: '刚强姿', table: mr8d2115.R8D2115, of: mr8d2115.r8d2115Of, line: mr8d2115.r8d2115Line, level: mr8d2115.r8d2115Level, is: mr8d2115.isR8D2115, ids: mr8d2115.r8d2115Ids },
  { key: 'r8d2116', cn: '倔强姿', table: mr8d2116.R8D2116, of: mr8d2116.r8d2116Of, line: mr8d2116.r8d2116Line, level: mr8d2116.r8d2116Level, is: mr8d2116.isR8D2116, ids: mr8d2116.r8d2116Ids },
  { key: 'r8d2117', cn: '执着姿', table: mr8d2117.R8D2117, of: mr8d2117.r8d2117Of, line: mr8d2117.r8d2117Line, level: mr8d2117.r8d2117Level, is: mr8d2117.isR8D2117, ids: mr8d2117.r8d2117Ids },
  { key: 'r8d2118', cn: '勤勉姿', table: mr8d2118.R8D2118, of: mr8d2118.r8d2118Of, line: mr8d2118.r8d2118Line, level: mr8d2118.r8d2118Level, is: mr8d2118.isR8D2118, ids: mr8d2118.r8d2118Ids },
  { key: 'r8d2119', cn: '勤快姿', table: mr8d2119.R8D2119, of: mr8d2119.r8d2119Of, line: mr8d2119.r8d2119Line, level: mr8d2119.r8d2119Level, is: mr8d2119.isR8D2119, ids: mr8d2119.r8d2119Ids },
  { key: 'r8d2120', cn: '刻苦姿', table: mr8d2120.R8D2120, of: mr8d2120.r8d2120Of, line: mr8d2120.r8d2120Line, level: mr8d2120.r8d2120Level, is: mr8d2120.isR8D2120, ids: mr8d2120.r8d2120Ids },
  { key: 'r8d2121', cn: '认真姿', table: mr8d2121.R8D2121, of: mr8d2121.r8d2121Of, line: mr8d2121.r8d2121Line, level: mr8d2121.r8d2121Level, is: mr8d2121.isR8D2121, ids: mr8d2121.r8d2121Ids },
  { key: 'r8d2122', cn: '严谨姿', table: mr8d2122.R8D2122, of: mr8d2122.r8d2122Of, line: mr8d2122.r8d2122Line, level: mr8d2122.r8d2122Level, is: mr8d2122.isR8D2122, ids: mr8d2122.r8d2122Ids },
  { key: 'r8d2123', cn: '细致姿', table: mr8d2123.R8D2123, of: mr8d2123.r8d2123Of, line: mr8d2123.r8d2123Line, level: mr8d2123.r8d2123Level, is: mr8d2123.isR8D2123, ids: mr8d2123.r8d2123Ids },
  { key: 'r8d2124', cn: '细心姿', table: mr8d2124.R8D2124, of: mr8d2124.r8d2124Of, line: mr8d2124.r8d2124Line, level: mr8d2124.r8d2124Level, is: mr8d2124.isR8D2124, ids: mr8d2124.r8d2124Ids },
  { key: 'r8d2125', cn: '耐心姿', table: mr8d2125.R8D2125, of: mr8d2125.r8d2125Of, line: mr8d2125.r8d2125Line, level: mr8d2125.r8d2125Level, is: mr8d2125.isR8D2125, ids: mr8d2125.r8d2125Ids },
  { key: 'r8d2126', cn: '踏实姿', table: mr8d2126.R8D2126, of: mr8d2126.r8d2126Of, line: mr8d2126.r8d2126Line, level: mr8d2126.r8d2126Level, is: mr8d2126.isR8D2126, ids: mr8d2126.r8d2126Ids },
  { key: 'r8d2127', cn: '稳重姿', table: mr8d2127.R8D2127, of: mr8d2127.r8d2127Of, line: mr8d2127.r8d2127Line, level: mr8d2127.r8d2127Level, is: mr8d2127.isR8D2127, ids: mr8d2127.r8d2127Ids },
  { key: 'r8d2128', cn: '老实姿', table: mr8d2128.R8D2128, of: mr8d2128.r8d2128Of, line: mr8d2128.r8d2128Line, level: mr8d2128.r8d2128Level, is: mr8d2128.isR8D2128, ids: mr8d2128.r8d2128Ids },
  { key: 'r8d2129', cn: '忠厚姿', table: mr8d2129.R8D2129, of: mr8d2129.r8d2129Of, line: mr8d2129.r8d2129Line, level: mr8d2129.r8d2129Level, is: mr8d2129.isR8D2129, ids: mr8d2129.r8d2129Ids },
  { key: 'r8d2130', cn: '诚恳姿', table: mr8d2130.R8D2130, of: mr8d2130.r8d2130Of, line: mr8d2130.r8d2130Line, level: mr8d2130.r8d2130Level, is: mr8d2130.isR8D2130, ids: mr8d2130.r8d2130Ids },
  { key: 'r8d2131', cn: '热忱姿', table: mr8d2131.R8D2131, of: mr8d2131.r8d2131Of, line: mr8d2131.r8d2131Line, level: mr8d2131.r8d2131Level, is: mr8d2131.isR8D2131, ids: mr8d2131.r8d2131Ids },
  { key: 'r8d2132', cn: '热情姿', table: mr8d2132.R8D2132, of: mr8d2132.r8d2132Of, line: mr8d2132.r8d2132Line, level: mr8d2132.r8d2132Level, is: mr8d2132.isR8D2132, ids: mr8d2132.r8d2132Ids },
  { key: 'r8d2133', cn: '开朗姿', table: mr8d2133.R8D2133, of: mr8d2133.r8d2133Of, line: mr8d2133.r8d2133Line, level: mr8d2133.r8d2133Level, is: mr8d2133.isR8D2133, ids: mr8d2133.r8d2133Ids },
  { key: 'r8d2134', cn: '乐观姿', table: mr8d2134.R8D2134, of: mr8d2134.r8d2134Of, line: mr8d2134.r8d2134Line, level: mr8d2134.r8d2134Level, is: mr8d2134.isR8D2134, ids: mr8d2134.r8d2134Ids },
  { key: 'r8d2135', cn: '豁达姿', table: mr8d2135.R8D2135, of: mr8d2135.r8d2135Of, line: mr8d2135.r8d2135Line, level: mr8d2135.r8d2135Level, is: mr8d2135.isR8D2135, ids: mr8d2135.r8d2135Ids },
  { key: 'r8d2136', cn: '大度姿', table: mr8d2136.R8D2136, of: mr8d2136.r8d2136Of, line: mr8d2136.r8d2136Line, level: mr8d2136.r8d2136Level, is: mr8d2136.isR8D2136, ids: mr8d2136.r8d2136Ids },
  { key: 'r8d2137', cn: '宽容姿', table: mr8d2137.R8D2137, of: mr8d2137.r8d2137Of, line: mr8d2137.r8d2137Line, level: mr8d2137.r8d2137Level, is: mr8d2137.isR8D2137, ids: mr8d2137.r8d2137Ids },
  { key: 'r8d2138', cn: '和善姿', table: mr8d2138.R8D2138, of: mr8d2138.r8d2138Of, line: mr8d2138.r8d2138Line, level: mr8d2138.r8d2138Level, is: mr8d2138.isR8D2138, ids: mr8d2138.r8d2138Ids },
  { key: 'r8d2139', cn: '温和姿', table: mr8d2139.R8D2139, of: mr8d2139.r8d2139Of, line: mr8d2139.r8d2139Line, level: mr8d2139.r8d2139Level, is: mr8d2139.isR8D2139, ids: mr8d2139.r8d2139Ids },
  { key: 'r8d2140', cn: '亲切姿', table: mr8d2140.R8D2140, of: mr8d2140.r8d2140Of, line: mr8d2140.r8d2140Line, level: mr8d2140.r8d2140Level, is: mr8d2140.isR8D2140, ids: mr8d2140.r8d2140Ids },
  { key: 'r8d2141', cn: '谦逊姿', table: mr8d2141.R8D2141, of: mr8d2141.r8d2141Of, line: mr8d2141.r8d2141Line, level: mr8d2141.r8d2141Level, is: mr8d2141.isR8D2141, ids: mr8d2141.r8d2141Ids },
  { key: 'r8d2142', cn: '虚心姿', table: mr8d2142.R8D2142, of: mr8d2142.r8d2142Of, line: mr8d2142.r8d2142Line, level: mr8d2142.r8d2142Level, is: mr8d2142.isR8D2142, ids: mr8d2142.r8d2142Ids },
  { key: 'r8d2143', cn: '谨慎姿', table: mr8d2143.R8D2143, of: mr8d2143.r8d2143Of, line: mr8d2143.r8d2143Line, level: mr8d2143.r8d2143Level, is: mr8d2143.isR8D2143, ids: mr8d2143.r8d2143Ids },
  { key: 'r8d2144', cn: '小心姿', table: mr8d2144.R8D2144, of: mr8d2144.r8d2144Of, line: mr8d2144.r8d2144Line, level: mr8d2144.r8d2144Level, is: mr8d2144.isR8D2144, ids: mr8d2144.r8d2144Ids },
  { key: 'r8d2145', cn: '警觉姿', table: mr8d2145.R8D2145, of: mr8d2145.r8d2145Of, line: mr8d2145.r8d2145Line, level: mr8d2145.r8d2145Level, is: mr8d2145.isR8D2145, ids: mr8d2145.r8d2145Ids },
  { key: 'r8d2146', cn: '机警姿', table: mr8d2146.R8D2146, of: mr8d2146.r8d2146Of, line: mr8d2146.r8d2146Line, level: mr8d2146.r8d2146Level, is: mr8d2146.isR8D2146, ids: mr8d2146.r8d2146Ids },
  { key: 'r8d2147', cn: '精明姿', table: mr8d2147.R8D2147, of: mr8d2147.r8d2147Of, line: mr8d2147.r8d2147Line, level: mr8d2147.r8d2147Level, is: mr8d2147.isR8D2147, ids: mr8d2147.r8d2147Ids },
  { key: 'r8d2148', cn: '老练姿', table: mr8d2148.R8D2148, of: mr8d2148.r8d2148Of, line: mr8d2148.r8d2148Line, level: mr8d2148.r8d2148Level, is: mr8d2148.isR8D2148, ids: mr8d2148.r8d2148Ids },
  { key: 'r8d2149', cn: '圆滑姿', table: mr8d2149.R8D2149, of: mr8d2149.r8d2149Of, line: mr8d2149.r8d2149Line, level: mr8d2149.r8d2149Level, is: mr8d2149.isR8D2149, ids: mr8d2149.r8d2149Ids },
  { key: 'r8d2150', cn: '世故姿', table: mr8d2150.R8D2150, of: mr8d2150.r8d2150Of, line: mr8d2150.r8d2150Line, level: mr8d2150.r8d2150Level, is: mr8d2150.isR8D2150, ids: mr8d2150.r8d2150Ids },
  { key: 'r8d2151', cn: '正直姿', table: mr8d2151.R8D2151, of: mr8d2151.r8d2151Of, line: mr8d2151.r8d2151Line, level: mr8d2151.r8d2151Level, is: mr8d2151.isR8D2151, ids: mr8d2151.r8d2151Ids },
  { key: 'r8d2152', cn: '耿直姿', table: mr8d2152.R8D2152, of: mr8d2152.r8d2152Of, line: mr8d2152.r8d2152Line, level: mr8d2152.r8d2152Level, is: mr8d2152.isR8D2152, ids: mr8d2152.r8d2152Ids },
  { key: 'r8d2153', cn: '刚直姿', table: mr8d2153.R8D2153, of: mr8d2153.r8d2153Of, line: mr8d2153.r8d2153Line, level: mr8d2153.r8d2153Level, is: mr8d2153.isR8D2153, ids: mr8d2153.r8d2153Ids },
  { key: 'r8d2154', cn: '仗义姿', table: mr8d2154.R8D2154, of: mr8d2154.r8d2154Of, line: mr8d2154.r8d2154Line, level: mr8d2154.r8d2154Level, is: mr8d2154.isR8D2154, ids: mr8d2154.r8d2154Ids },
  { key: 'r8d2155', cn: '侠义姿', table: mr8d2155.R8D2155, of: mr8d2155.r8d2155Of, line: mr8d2155.r8d2155Line, level: mr8d2155.r8d2155Level, is: mr8d2155.isR8D2155, ids: mr8d2155.r8d2155Ids },
  { key: 'r8d2156', cn: '仁厚姿', table: mr8d2156.R8D2156, of: mr8d2156.r8d2156Of, line: mr8d2156.r8d2156Line, level: mr8d2156.r8d2156Level, is: mr8d2156.isR8D2156, ids: mr8d2156.r8d2156Ids },
  { key: 'r8d2157', cn: '慈悲姿', table: mr8d2157.R8D2157, of: mr8d2157.r8d2157Of, line: mr8d2157.r8d2157Line, level: mr8d2157.r8d2157Level, is: mr8d2157.isR8D2157, ids: mr8d2157.r8d2157Ids },
  { key: 'r8d2158', cn: '善良姿', table: mr8d2158.R8D2158, of: mr8d2158.r8d2158Of, line: mr8d2158.r8d2158Line, level: mr8d2158.r8d2158Level, is: mr8d2158.isR8D2158, ids: mr8d2158.r8d2158Ids },
  { key: 'r8d2159', cn: '纯真姿', table: mr8d2159.R8D2159, of: mr8d2159.r8d2159Of, line: mr8d2159.r8d2159Line, level: mr8d2159.r8d2159Level, is: mr8d2159.isR8D2159, ids: mr8d2159.r8d2159Ids },
  { key: 'r8d2160', cn: '朴实姿', table: mr8d2160.R8D2160, of: mr8d2160.r8d2160Of, line: mr8d2160.r8d2160Line, level: mr8d2160.r8d2160Level, is: mr8d2160.isR8D2160, ids: mr8d2160.r8d2160Ids },
  { key: 'r8d2161', cn: '幽默姿', table: mr8d2161.R8D2161, of: mr8d2161.r8d2161Of, line: mr8d2161.r8d2161Line, level: mr8d2161.r8d2161Level, is: mr8d2161.isR8D2161, ids: mr8d2161.r8d2161Ids },
  { key: 'r8d2162', cn: '诙谐姿', table: mr8d2162.R8D2162, of: mr8d2162.r8d2162Of, line: mr8d2162.r8d2162Line, level: mr8d2162.r8d2162Level, is: mr8d2162.isR8D2162, ids: mr8d2162.r8d2162Ids },
  { key: 'r8d2163', cn: '风趣姿', table: mr8d2163.R8D2163, of: mr8d2163.r8d2163Of, line: mr8d2163.r8d2163Line, level: mr8d2163.r8d2163Level, is: mr8d2163.isR8D2163, ids: mr8d2163.r8d2163Ids },
  { key: 'r8d2164', cn: '滑稽姿', table: mr8d2164.R8D2164, of: mr8d2164.r8d2164Of, line: mr8d2164.r8d2164Line, level: mr8d2164.r8d2164Level, is: mr8d2164.isR8D2164, ids: mr8d2164.r8d2164Ids },
  { key: 'r8d2165', cn: '自信姿', table: mr8d2165.R8D2165, of: mr8d2165.r8d2165Of, line: mr8d2165.r8d2165Line, level: mr8d2165.r8d2165Level, is: mr8d2165.isR8D2165, ids: mr8d2165.r8d2165Ids },
  { key: 'r8d2166', cn: '自强姿', table: mr8d2166.R8D2166, of: mr8d2166.r8d2166Of, line: mr8d2166.r8d2166Line, level: mr8d2166.r8d2166Level, is: mr8d2166.isR8D2166, ids: mr8d2166.r8d2166Ids },
  { key: 'r8d2167', cn: '自立姿', table: mr8d2167.R8D2167, of: mr8d2167.r8d2167Of, line: mr8d2167.r8d2167Line, level: mr8d2167.r8d2167Level, is: mr8d2167.isR8D2167, ids: mr8d2167.r8d2167Ids },
  { key: 'r8d2168', cn: '勇猛姿', table: mr8d2168.R8D2168, of: mr8d2168.r8d2168Of, line: mr8d2168.r8d2168Line, level: mr8d2168.r8d2168Level, is: mr8d2168.isR8D2168, ids: mr8d2168.r8d2168Ids },
  { key: 'r8d2169', cn: '英勇姿', table: mr8d2169.R8D2169, of: mr8d2169.r8d2169Of, line: mr8d2169.r8d2169Line, level: mr8d2169.r8d2169Level, is: mr8d2169.isR8D2169, ids: mr8d2169.r8d2169Ids },
  { key: 'r8d2170', cn: '无畏姿', table: mr8d2170.R8D2170, of: mr8d2170.r8d2170Of, line: mr8d2170.r8d2170Line, level: mr8d2170.r8d2170Level, is: mr8d2170.isR8D2170, ids: mr8d2170.r8d2170Ids },
  { key: 'r8d2171', cn: '大胆姿', table: mr8d2171.R8D2171, of: mr8d2171.r8d2171Of, line: mr8d2171.r8d2171Line, level: mr8d2171.r8d2171Level, is: mr8d2171.isR8D2171, ids: mr8d2171.r8d2171Ids },
  { key: 'r8d2172', cn: '豪爽姿', table: mr8d2172.R8D2172, of: mr8d2172.r8d2172Of, line: mr8d2172.r8d2172Line, level: mr8d2172.r8d2172Level, is: mr8d2172.isR8D2172, ids: mr8d2172.r8d2172Ids },
  { key: 'r8d2173', cn: '豪迈姿', table: mr8d2173.R8D2173, of: mr8d2173.r8d2173Of, line: mr8d2173.r8d2173Line, level: mr8d2173.r8d2173Level, is: mr8d2173.isR8D2173, ids: mr8d2173.r8d2173Ids },
  { key: 'r8d2174', cn: '粗犷姿', table: mr8d2174.R8D2174, of: mr8d2174.r8d2174Of, line: mr8d2174.r8d2174Line, level: mr8d2174.r8d2174Level, is: mr8d2174.isR8D2174, ids: mr8d2174.r8d2174Ids },
  { key: 'r8d2175', cn: '豪放姿', table: mr8d2175.R8D2175, of: mr8d2175.r8d2175Of, line: mr8d2175.r8d2175Line, level: mr8d2175.r8d2175Level, is: mr8d2175.isR8D2175, ids: mr8d2175.r8d2175Ids },
  { key: 'r8d2176', cn: '直率姿', table: mr8d2176.R8D2176, of: mr8d2176.r8d2176Of, line: mr8d2176.r8d2176Line, level: mr8d2176.r8d2176Level, is: mr8d2176.isR8D2176, ids: mr8d2176.r8d2176Ids },
  { key: 'r8d2177', cn: '坦率姿', table: mr8d2177.R8D2177, of: mr8d2177.r8d2177Of, line: mr8d2177.r8d2177Line, level: mr8d2177.r8d2177Level, is: mr8d2177.isR8D2177, ids: mr8d2177.r8d2177Ids },
  { key: 'r8d2178', cn: '真诚姿', table: mr8d2178.R8D2178, of: mr8d2178.r8d2178Of, line: mr8d2178.r8d2178Line, level: mr8d2178.r8d2178Level, is: mr8d2178.isR8D2178, ids: mr8d2178.r8d2178Ids },
  { key: 'r8d2179', cn: '细腻姿', table: mr8d2179.R8D2179, of: mr8d2179.r8d2179Of, line: mr8d2179.r8d2179Line, level: mr8d2179.r8d2179Level, is: mr8d2179.isR8D2179, ids: mr8d2179.r8d2179Ids },
  { key: 'r8d2180', cn: '温柔姿', table: mr8d2180.R8D2180, of: mr8d2180.r8d2180Of, line: mr8d2180.r8d2180Line, level: mr8d2180.r8d2180Level, is: mr8d2180.isR8D2180, ids: mr8d2180.r8d2180Ids },
  { key: 'r8d2181', cn: '体贴姿', table: mr8d2181.R8D2181, of: mr8d2181.r8d2181Of, line: mr8d2181.r8d2181Line, level: mr8d2181.r8d2181Level, is: mr8d2181.isR8D2181, ids: mr8d2181.r8d2181Ids },
  { key: 'r8d2182', cn: '周到姿', table: mr8d2182.R8D2182, of: mr8d2182.r8d2182Of, line: mr8d2182.r8d2182Line, level: mr8d2182.r8d2182Level, is: mr8d2182.isR8D2182, ids: mr8d2182.r8d2182Ids },
  { key: 'r8d2183', cn: '勤俭姿', table: mr8d2183.R8D2183, of: mr8d2183.r8d2183Of, line: mr8d2183.r8d2183Line, level: mr8d2183.r8d2183Level, is: mr8d2183.isR8D2183, ids: mr8d2183.r8d2183Ids },
  { key: 'r8d2184', cn: '朴素姿', table: mr8d2184.R8D2184, of: mr8d2184.r8d2184Of, line: mr8d2184.r8d2184Line, level: mr8d2184.r8d2184Level, is: mr8d2184.isR8D2184, ids: mr8d2184.r8d2184Ids },
  { key: 'r8d2185', cn: '节俭姿', table: mr8d2185.R8D2185, of: mr8d2185.r8d2185Of, line: mr8d2185.r8d2185Line, level: mr8d2185.r8d2185Level, is: mr8d2185.isR8D2185, ids: mr8d2185.r8d2185Ids },
  { key: 'r8d2186', cn: '节约姿', table: mr8d2186.R8D2186, of: mr8d2186.r8d2186Of, line: mr8d2186.r8d2186Line, level: mr8d2186.r8d2186Level, is: mr8d2186.isR8D2186, ids: mr8d2186.r8d2186Ids },
  { key: 'r8d2187', cn: '廉洁姿', table: mr8d2187.R8D2187, of: mr8d2187.r8d2187Of, line: mr8d2187.r8d2187Line, level: mr8d2187.r8d2187Level, is: mr8d2187.isR8D2187, ids: mr8d2187.r8d2187Ids },
  { key: 'r8d2188', cn: '清白姿', table: mr8d2188.R8D2188, of: mr8d2188.r8d2188Of, line: mr8d2188.r8d2188Line, level: mr8d2188.r8d2188Level, is: mr8d2188.isR8D2188, ids: mr8d2188.r8d2188Ids },
  { key: 'r8d2189', cn: '守信姿', table: mr8d2189.R8D2189, of: mr8d2189.r8d2189Of, line: mr8d2189.r8d2189Line, level: mr8d2189.r8d2189Level, is: mr8d2189.isR8D2189, ids: mr8d2189.r8d2189Ids },
  { key: 'r8d2190', cn: '守时姿', table: mr8d2190.R8D2190, of: mr8d2190.r8d2190Of, line: mr8d2190.r8d2190Line, level: mr8d2190.r8d2190Level, is: mr8d2190.isR8D2190, ids: mr8d2190.r8d2190Ids },
  { key: 'r8d2191', cn: '负责姿', table: mr8d2191.R8D2191, of: mr8d2191.r8d2191Of, line: mr8d2191.r8d2191Line, level: mr8d2191.r8d2191Level, is: mr8d2191.isR8D2191, ids: mr8d2191.r8d2191Ids },
  { key: 'r8d2192', cn: '担当姿', table: mr8d2192.R8D2192, of: mr8d2192.r8d2192Of, line: mr8d2192.r8d2192Line, level: mr8d2192.r8d2192Level, is: mr8d2192.isR8D2192, ids: mr8d2192.r8d2192Ids },
  { key: 'r8d2193', cn: '无私姿', table: mr8d2193.R8D2193, of: mr8d2193.r8d2193Of, line: mr8d2193.r8d2193Line, level: mr8d2193.r8d2193Level, is: mr8d2193.isR8D2193, ids: mr8d2193.r8d2193Ids },
  { key: 'r8d2194', cn: '慷慨姿', table: mr8d2194.R8D2194, of: mr8d2194.r8d2194Of, line: mr8d2194.r8d2194Line, level: mr8d2194.r8d2194Level, is: mr8d2194.isR8D2194, ids: mr8d2194.r8d2194Ids },
  { key: 'r8d2195', cn: '大方姿', table: mr8d2195.R8D2195, of: mr8d2195.r8d2195Of, line: mr8d2195.r8d2195Line, level: mr8d2195.r8d2195Level, is: mr8d2195.isR8D2195, ids: mr8d2195.r8d2195Ids },
  { key: 'r8d2196', cn: '专心姿', table: mr8d2196.R8D2196, of: mr8d2196.r8d2196Of, line: mr8d2196.r8d2196Line, level: mr8d2196.r8d2196Level, is: mr8d2196.isR8D2196, ids: mr8d2196.r8d2196Ids },
  { key: 'r8d2197', cn: '恒心姿', table: mr8d2197.R8D2197, of: mr8d2197.r8d2197Of, line: mr8d2197.r8d2197Line, level: mr8d2197.r8d2197Level, is: mr8d2197.isR8D2197, ids: mr8d2197.r8d2197Ids },
  { key: 'r8d2198', cn: '毅力姿', table: mr8d2198.R8D2198, of: mr8d2198.r8d2198Of, line: mr8d2198.r8d2198Line, level: mr8d2198.r8d2198Level, is: mr8d2198.isR8D2198, ids: mr8d2198.r8d2198Ids },
  { key: 'r8d2199', cn: '机智姿', table: mr8d2199.R8D2199, of: mr8d2199.r8d2199Of, line: mr8d2199.r8d2199Line, level: mr8d2199.r8d2199Level, is: mr8d2199.isR8D2199, ids: mr8d2199.r8d2199Ids },
  { key: 'r8d2200', cn: '灵巧姿', table: mr8d2200.R8D2200, of: mr8d2200.r8d2200Of, line: mr8d2200.r8d2200Line, level: mr8d2200.r8d2200Level, is: mr8d2200.isR8D2200, ids: mr8d2200.r8d2200Ids },
  { key: 'r8d2201', cn: '聪慧态', table: mr8d2201.R8D2201, of: mr8d2201.r8d2201Of, line: mr8d2201.r8d2201Line, level: mr8d2201.r8d2201Level, is: mr8d2201.isR8D2201, ids: mr8d2201.r8d2201Ids },
  { key: 'r8d2202', cn: '睿智态', table: mr8d2202.R8D2202, of: mr8d2202.r8d2202Of, line: mr8d2202.r8d2202Line, level: mr8d2202.r8d2202Level, is: mr8d2202.isR8D2202, ids: mr8d2202.r8d2202Ids },
  { key: 'r8d2203', cn: '机敏态', table: mr8d2203.R8D2203, of: mr8d2203.r8d2203Of, line: mr8d2203.r8d2203Line, level: mr8d2203.r8d2203Level, is: mr8d2203.isR8D2203, ids: mr8d2203.r8d2203Ids },
  { key: 'r8d2204', cn: '伶俐态', table: mr8d2204.R8D2204, of: mr8d2204.r8d2204Of, line: mr8d2204.r8d2204Line, level: mr8d2204.r8d2204Level, is: mr8d2204.isR8D2204, ids: mr8d2204.r8d2204Ids },
  { key: 'r8d2205', cn: '敏锐态', table: mr8d2205.R8D2205, of: mr8d2205.r8d2205Of, line: mr8d2205.r8d2205Line, level: mr8d2205.r8d2205Level, is: mr8d2205.isR8D2205, ids: mr8d2205.r8d2205Ids },
  { key: 'r8d2206', cn: '果敢态', table: mr8d2206.R8D2206, of: mr8d2206.r8d2206Of, line: mr8d2206.r8d2206Line, level: mr8d2206.r8d2206Level, is: mr8d2206.isR8D2206, ids: mr8d2206.r8d2206Ids },
  { key: 'r8d2207', cn: '坚毅态', table: mr8d2207.R8D2207, of: mr8d2207.r8d2207Of, line: mr8d2207.r8d2207Line, level: mr8d2207.r8d2207Level, is: mr8d2207.isR8D2207, ids: mr8d2207.r8d2207Ids },
  { key: 'r8d2208', cn: '沉稳态', table: mr8d2208.R8D2208, of: mr8d2208.r8d2208Of, line: mr8d2208.r8d2208Line, level: mr8d2208.r8d2208Level, is: mr8d2208.isR8D2208, ids: mr8d2208.r8d2208Ids },
  { key: 'r8d2209', cn: '沉着态', table: mr8d2209.R8D2209, of: mr8d2209.r8d2209Of, line: mr8d2209.r8d2209Line, level: mr8d2209.r8d2209Level, is: mr8d2209.isR8D2209, ids: mr8d2209.r8d2209Ids },
  { key: 'r8d2210', cn: '冷静态', table: mr8d2210.R8D2210, of: mr8d2210.r8d2210Of, line: mr8d2210.r8d2210Line, level: mr8d2210.r8d2210Level, is: mr8d2210.isR8D2210, ids: mr8d2210.r8d2210Ids },
  { key: 'r8d2211', cn: '从容态', table: mr8d2211.R8D2211, of: mr8d2211.r8d2211Of, line: mr8d2211.r8d2211Line, level: mr8d2211.r8d2211Level, is: mr8d2211.isR8D2211, ids: mr8d2211.r8d2211Ids },
  { key: 'r8d2212', cn: '镇定态', table: mr8d2212.R8D2212, of: mr8d2212.r8d2212Of, line: mr8d2212.r8d2212Line, level: mr8d2212.r8d2212Level, is: mr8d2212.isR8D2212, ids: mr8d2212.r8d2212Ids },
  { key: 'r8d2213', cn: '果断态', table: mr8d2213.R8D2213, of: mr8d2213.r8d2213Of, line: mr8d2213.r8d2213Line, level: mr8d2213.r8d2213Level, is: mr8d2213.isR8D2213, ids: mr8d2213.r8d2213Ids },
  { key: 'r8d2214', cn: '决绝态', table: mr8d2214.R8D2214, of: mr8d2214.r8d2214Of, line: mr8d2214.r8d2214Line, level: mr8d2214.r8d2214Level, is: mr8d2214.isR8D2214, ids: mr8d2214.r8d2214Ids },
  { key: 'r8d2215', cn: '刚强态', table: mr8d2215.R8D2215, of: mr8d2215.r8d2215Of, line: mr8d2215.r8d2215Line, level: mr8d2215.r8d2215Level, is: mr8d2215.isR8D2215, ids: mr8d2215.r8d2215Ids },
  { key: 'r8d2216', cn: '倔强态', table: mr8d2216.R8D2216, of: mr8d2216.r8d2216Of, line: mr8d2216.r8d2216Line, level: mr8d2216.r8d2216Level, is: mr8d2216.isR8D2216, ids: mr8d2216.r8d2216Ids },
  { key: 'r8d2217', cn: '执着态', table: mr8d2217.R8D2217, of: mr8d2217.r8d2217Of, line: mr8d2217.r8d2217Line, level: mr8d2217.r8d2217Level, is: mr8d2217.isR8D2217, ids: mr8d2217.r8d2217Ids },
  { key: 'r8d2218', cn: '勤勉态', table: mr8d2218.R8D2218, of: mr8d2218.r8d2218Of, line: mr8d2218.r8d2218Line, level: mr8d2218.r8d2218Level, is: mr8d2218.isR8D2218, ids: mr8d2218.r8d2218Ids },
  { key: 'r8d2219', cn: '勤快态', table: mr8d2219.R8D2219, of: mr8d2219.r8d2219Of, line: mr8d2219.r8d2219Line, level: mr8d2219.r8d2219Level, is: mr8d2219.isR8D2219, ids: mr8d2219.r8d2219Ids },
  { key: 'r8d2220', cn: '刻苦态', table: mr8d2220.R8D2220, of: mr8d2220.r8d2220Of, line: mr8d2220.r8d2220Line, level: mr8d2220.r8d2220Level, is: mr8d2220.isR8D2220, ids: mr8d2220.r8d2220Ids },
  { key: 'r8d2221', cn: '认真态', table: mr8d2221.R8D2221, of: mr8d2221.r8d2221Of, line: mr8d2221.r8d2221Line, level: mr8d2221.r8d2221Level, is: mr8d2221.isR8D2221, ids: mr8d2221.r8d2221Ids },
  { key: 'r8d2222', cn: '严谨态', table: mr8d2222.R8D2222, of: mr8d2222.r8d2222Of, line: mr8d2222.r8d2222Line, level: mr8d2222.r8d2222Level, is: mr8d2222.isR8D2222, ids: mr8d2222.r8d2222Ids },
  { key: 'r8d2223', cn: '细致态', table: mr8d2223.R8D2223, of: mr8d2223.r8d2223Of, line: mr8d2223.r8d2223Line, level: mr8d2223.r8d2223Level, is: mr8d2223.isR8D2223, ids: mr8d2223.r8d2223Ids },
  { key: 'r8d2224', cn: '细心态', table: mr8d2224.R8D2224, of: mr8d2224.r8d2224Of, line: mr8d2224.r8d2224Line, level: mr8d2224.r8d2224Level, is: mr8d2224.isR8D2224, ids: mr8d2224.r8d2224Ids },
  { key: 'r8d2225', cn: '耐心态', table: mr8d2225.R8D2225, of: mr8d2225.r8d2225Of, line: mr8d2225.r8d2225Line, level: mr8d2225.r8d2225Level, is: mr8d2225.isR8D2225, ids: mr8d2225.r8d2225Ids },
  { key: 'r8d2226', cn: '踏实态', table: mr8d2226.R8D2226, of: mr8d2226.r8d2226Of, line: mr8d2226.r8d2226Line, level: mr8d2226.r8d2226Level, is: mr8d2226.isR8D2226, ids: mr8d2226.r8d2226Ids },
  { key: 'r8d2227', cn: '稳重态', table: mr8d2227.R8D2227, of: mr8d2227.r8d2227Of, line: mr8d2227.r8d2227Line, level: mr8d2227.r8d2227Level, is: mr8d2227.isR8D2227, ids: mr8d2227.r8d2227Ids },
  { key: 'r8d2228', cn: '老实态', table: mr8d2228.R8D2228, of: mr8d2228.r8d2228Of, line: mr8d2228.r8d2228Line, level: mr8d2228.r8d2228Level, is: mr8d2228.isR8D2228, ids: mr8d2228.r8d2228Ids },
  { key: 'r8d2229', cn: '忠厚态', table: mr8d2229.R8D2229, of: mr8d2229.r8d2229Of, line: mr8d2229.r8d2229Line, level: mr8d2229.r8d2229Level, is: mr8d2229.isR8D2229, ids: mr8d2229.r8d2229Ids },
  { key: 'r8d2230', cn: '诚恳态', table: mr8d2230.R8D2230, of: mr8d2230.r8d2230Of, line: mr8d2230.r8d2230Line, level: mr8d2230.r8d2230Level, is: mr8d2230.isR8D2230, ids: mr8d2230.r8d2230Ids },
  { key: 'r8d2231', cn: '热忱态', table: mr8d2231.R8D2231, of: mr8d2231.r8d2231Of, line: mr8d2231.r8d2231Line, level: mr8d2231.r8d2231Level, is: mr8d2231.isR8D2231, ids: mr8d2231.r8d2231Ids },
  { key: 'r8d2232', cn: '热情态', table: mr8d2232.R8D2232, of: mr8d2232.r8d2232Of, line: mr8d2232.r8d2232Line, level: mr8d2232.r8d2232Level, is: mr8d2232.isR8D2232, ids: mr8d2232.r8d2232Ids },
  { key: 'r8d2233', cn: '开朗态', table: mr8d2233.R8D2233, of: mr8d2233.r8d2233Of, line: mr8d2233.r8d2233Line, level: mr8d2233.r8d2233Level, is: mr8d2233.isR8D2233, ids: mr8d2233.r8d2233Ids },
  { key: 'r8d2234', cn: '乐观态', table: mr8d2234.R8D2234, of: mr8d2234.r8d2234Of, line: mr8d2234.r8d2234Line, level: mr8d2234.r8d2234Level, is: mr8d2234.isR8D2234, ids: mr8d2234.r8d2234Ids },
  { key: 'r8d2235', cn: '豁达态', table: mr8d2235.R8D2235, of: mr8d2235.r8d2235Of, line: mr8d2235.r8d2235Line, level: mr8d2235.r8d2235Level, is: mr8d2235.isR8D2235, ids: mr8d2235.r8d2235Ids },
  { key: 'r8d2236', cn: '大度态', table: mr8d2236.R8D2236, of: mr8d2236.r8d2236Of, line: mr8d2236.r8d2236Line, level: mr8d2236.r8d2236Level, is: mr8d2236.isR8D2236, ids: mr8d2236.r8d2236Ids },
  { key: 'r8d2237', cn: '宽容态', table: mr8d2237.R8D2237, of: mr8d2237.r8d2237Of, line: mr8d2237.r8d2237Line, level: mr8d2237.r8d2237Level, is: mr8d2237.isR8D2237, ids: mr8d2237.r8d2237Ids },
  { key: 'r8d2238', cn: '和善态', table: mr8d2238.R8D2238, of: mr8d2238.r8d2238Of, line: mr8d2238.r8d2238Line, level: mr8d2238.r8d2238Level, is: mr8d2238.isR8D2238, ids: mr8d2238.r8d2238Ids },
  { key: 'r8d2239', cn: '温和态', table: mr8d2239.R8D2239, of: mr8d2239.r8d2239Of, line: mr8d2239.r8d2239Line, level: mr8d2239.r8d2239Level, is: mr8d2239.isR8D2239, ids: mr8d2239.r8d2239Ids },
  { key: 'r8d2240', cn: '亲切态', table: mr8d2240.R8D2240, of: mr8d2240.r8d2240Of, line: mr8d2240.r8d2240Line, level: mr8d2240.r8d2240Level, is: mr8d2240.isR8D2240, ids: mr8d2240.r8d2240Ids },
  { key: 'r8d2241', cn: '谦逊态', table: mr8d2241.R8D2241, of: mr8d2241.r8d2241Of, line: mr8d2241.r8d2241Line, level: mr8d2241.r8d2241Level, is: mr8d2241.isR8D2241, ids: mr8d2241.r8d2241Ids },
  { key: 'r8d2242', cn: '虚心态', table: mr8d2242.R8D2242, of: mr8d2242.r8d2242Of, line: mr8d2242.r8d2242Line, level: mr8d2242.r8d2242Level, is: mr8d2242.isR8D2242, ids: mr8d2242.r8d2242Ids },
  { key: 'r8d2243', cn: '谨慎态', table: mr8d2243.R8D2243, of: mr8d2243.r8d2243Of, line: mr8d2243.r8d2243Line, level: mr8d2243.r8d2243Level, is: mr8d2243.isR8D2243, ids: mr8d2243.r8d2243Ids },
  { key: 'r8d2244', cn: '小心态', table: mr8d2244.R8D2244, of: mr8d2244.r8d2244Of, line: mr8d2244.r8d2244Line, level: mr8d2244.r8d2244Level, is: mr8d2244.isR8D2244, ids: mr8d2244.r8d2244Ids },
  { key: 'r8d2245', cn: '警觉态', table: mr8d2245.R8D2245, of: mr8d2245.r8d2245Of, line: mr8d2245.r8d2245Line, level: mr8d2245.r8d2245Level, is: mr8d2245.isR8D2245, ids: mr8d2245.r8d2245Ids },
  { key: 'r8d2246', cn: '机警态', table: mr8d2246.R8D2246, of: mr8d2246.r8d2246Of, line: mr8d2246.r8d2246Line, level: mr8d2246.r8d2246Level, is: mr8d2246.isR8D2246, ids: mr8d2246.r8d2246Ids },
  { key: 'r8d2247', cn: '精明态', table: mr8d2247.R8D2247, of: mr8d2247.r8d2247Of, line: mr8d2247.r8d2247Line, level: mr8d2247.r8d2247Level, is: mr8d2247.isR8D2247, ids: mr8d2247.r8d2247Ids },
  { key: 'r8d2248', cn: '老练态', table: mr8d2248.R8D2248, of: mr8d2248.r8d2248Of, line: mr8d2248.r8d2248Line, level: mr8d2248.r8d2248Level, is: mr8d2248.isR8D2248, ids: mr8d2248.r8d2248Ids },
  { key: 'r8d2249', cn: '圆滑态', table: mr8d2249.R8D2249, of: mr8d2249.r8d2249Of, line: mr8d2249.r8d2249Line, level: mr8d2249.r8d2249Level, is: mr8d2249.isR8D2249, ids: mr8d2249.r8d2249Ids },
  { key: 'r8d2250', cn: '世故态', table: mr8d2250.R8D2250, of: mr8d2250.r8d2250Of, line: mr8d2250.r8d2250Line, level: mr8d2250.r8d2250Level, is: mr8d2250.isR8D2250, ids: mr8d2250.r8d2250Ids },
  { key: 'r8d2251', cn: '正直态', table: mr8d2251.R8D2251, of: mr8d2251.r8d2251Of, line: mr8d2251.r8d2251Line, level: mr8d2251.r8d2251Level, is: mr8d2251.isR8D2251, ids: mr8d2251.r8d2251Ids },
  { key: 'r8d2252', cn: '耿直态', table: mr8d2252.R8D2252, of: mr8d2252.r8d2252Of, line: mr8d2252.r8d2252Line, level: mr8d2252.r8d2252Level, is: mr8d2252.isR8D2252, ids: mr8d2252.r8d2252Ids },
  { key: 'r8d2253', cn: '刚直态', table: mr8d2253.R8D2253, of: mr8d2253.r8d2253Of, line: mr8d2253.r8d2253Line, level: mr8d2253.r8d2253Level, is: mr8d2253.isR8D2253, ids: mr8d2253.r8d2253Ids },
  { key: 'r8d2254', cn: '仗义态', table: mr8d2254.R8D2254, of: mr8d2254.r8d2254Of, line: mr8d2254.r8d2254Line, level: mr8d2254.r8d2254Level, is: mr8d2254.isR8D2254, ids: mr8d2254.r8d2254Ids },
  { key: 'r8d2255', cn: '侠义态', table: mr8d2255.R8D2255, of: mr8d2255.r8d2255Of, line: mr8d2255.r8d2255Line, level: mr8d2255.r8d2255Level, is: mr8d2255.isR8D2255, ids: mr8d2255.r8d2255Ids },
  { key: 'r8d2256', cn: '仁厚态', table: mr8d2256.R8D2256, of: mr8d2256.r8d2256Of, line: mr8d2256.r8d2256Line, level: mr8d2256.r8d2256Level, is: mr8d2256.isR8D2256, ids: mr8d2256.r8d2256Ids },
  { key: 'r8d2257', cn: '慈悲态', table: mr8d2257.R8D2257, of: mr8d2257.r8d2257Of, line: mr8d2257.r8d2257Line, level: mr8d2257.r8d2257Level, is: mr8d2257.isR8D2257, ids: mr8d2257.r8d2257Ids },
  { key: 'r8d2258', cn: '善良态', table: mr8d2258.R8D2258, of: mr8d2258.r8d2258Of, line: mr8d2258.r8d2258Line, level: mr8d2258.r8d2258Level, is: mr8d2258.isR8D2258, ids: mr8d2258.r8d2258Ids },
  { key: 'r8d2259', cn: '纯真态', table: mr8d2259.R8D2259, of: mr8d2259.r8d2259Of, line: mr8d2259.r8d2259Line, level: mr8d2259.r8d2259Level, is: mr8d2259.isR8D2259, ids: mr8d2259.r8d2259Ids },
  { key: 'r8d2260', cn: '朴实态', table: mr8d2260.R8D2260, of: mr8d2260.r8d2260Of, line: mr8d2260.r8d2260Line, level: mr8d2260.r8d2260Level, is: mr8d2260.isR8D2260, ids: mr8d2260.r8d2260Ids },
  { key: 'r8d2261', cn: '幽默态', table: mr8d2261.R8D2261, of: mr8d2261.r8d2261Of, line: mr8d2261.r8d2261Line, level: mr8d2261.r8d2261Level, is: mr8d2261.isR8D2261, ids: mr8d2261.r8d2261Ids },
  { key: 'r8d2262', cn: '诙谐态', table: mr8d2262.R8D2262, of: mr8d2262.r8d2262Of, line: mr8d2262.r8d2262Line, level: mr8d2262.r8d2262Level, is: mr8d2262.isR8D2262, ids: mr8d2262.r8d2262Ids },
  { key: 'r8d2263', cn: '风趣态', table: mr8d2263.R8D2263, of: mr8d2263.r8d2263Of, line: mr8d2263.r8d2263Line, level: mr8d2263.r8d2263Level, is: mr8d2263.isR8D2263, ids: mr8d2263.r8d2263Ids },
  { key: 'r8d2264', cn: '滑稽态', table: mr8d2264.R8D2264, of: mr8d2264.r8d2264Of, line: mr8d2264.r8d2264Line, level: mr8d2264.r8d2264Level, is: mr8d2264.isR8D2264, ids: mr8d2264.r8d2264Ids },
  { key: 'r8d2265', cn: '自信态', table: mr8d2265.R8D2265, of: mr8d2265.r8d2265Of, line: mr8d2265.r8d2265Line, level: mr8d2265.r8d2265Level, is: mr8d2265.isR8D2265, ids: mr8d2265.r8d2265Ids },
  { key: 'r8d2266', cn: '自强态', table: mr8d2266.R8D2266, of: mr8d2266.r8d2266Of, line: mr8d2266.r8d2266Line, level: mr8d2266.r8d2266Level, is: mr8d2266.isR8D2266, ids: mr8d2266.r8d2266Ids },
  { key: 'r8d2267', cn: '自立态', table: mr8d2267.R8D2267, of: mr8d2267.r8d2267Of, line: mr8d2267.r8d2267Line, level: mr8d2267.r8d2267Level, is: mr8d2267.isR8D2267, ids: mr8d2267.r8d2267Ids },
  { key: 'r8d2268', cn: '勇猛态', table: mr8d2268.R8D2268, of: mr8d2268.r8d2268Of, line: mr8d2268.r8d2268Line, level: mr8d2268.r8d2268Level, is: mr8d2268.isR8D2268, ids: mr8d2268.r8d2268Ids },
  { key: 'r8d2269', cn: '英勇态', table: mr8d2269.R8D2269, of: mr8d2269.r8d2269Of, line: mr8d2269.r8d2269Line, level: mr8d2269.r8d2269Level, is: mr8d2269.isR8D2269, ids: mr8d2269.r8d2269Ids },
  { key: 'r8d2270', cn: '无畏态', table: mr8d2270.R8D2270, of: mr8d2270.r8d2270Of, line: mr8d2270.r8d2270Line, level: mr8d2270.r8d2270Level, is: mr8d2270.isR8D2270, ids: mr8d2270.r8d2270Ids },
  { key: 'r8d2271', cn: '大胆态', table: mr8d2271.R8D2271, of: mr8d2271.r8d2271Of, line: mr8d2271.r8d2271Line, level: mr8d2271.r8d2271Level, is: mr8d2271.isR8D2271, ids: mr8d2271.r8d2271Ids },
  { key: 'r8d2272', cn: '豪爽态', table: mr8d2272.R8D2272, of: mr8d2272.r8d2272Of, line: mr8d2272.r8d2272Line, level: mr8d2272.r8d2272Level, is: mr8d2272.isR8D2272, ids: mr8d2272.r8d2272Ids },
  { key: 'r8d2273', cn: '豪迈态', table: mr8d2273.R8D2273, of: mr8d2273.r8d2273Of, line: mr8d2273.r8d2273Line, level: mr8d2273.r8d2273Level, is: mr8d2273.isR8D2273, ids: mr8d2273.r8d2273Ids },
  { key: 'r8d2274', cn: '粗犷态', table: mr8d2274.R8D2274, of: mr8d2274.r8d2274Of, line: mr8d2274.r8d2274Line, level: mr8d2274.r8d2274Level, is: mr8d2274.isR8D2274, ids: mr8d2274.r8d2274Ids },
  { key: 'r8d2275', cn: '豪放态', table: mr8d2275.R8D2275, of: mr8d2275.r8d2275Of, line: mr8d2275.r8d2275Line, level: mr8d2275.r8d2275Level, is: mr8d2275.isR8D2275, ids: mr8d2275.r8d2275Ids },
  { key: 'r8d2276', cn: '直率态', table: mr8d2276.R8D2276, of: mr8d2276.r8d2276Of, line: mr8d2276.r8d2276Line, level: mr8d2276.r8d2276Level, is: mr8d2276.isR8D2276, ids: mr8d2276.r8d2276Ids },
  { key: 'r8d2277', cn: '坦率态', table: mr8d2277.R8D2277, of: mr8d2277.r8d2277Of, line: mr8d2277.r8d2277Line, level: mr8d2277.r8d2277Level, is: mr8d2277.isR8D2277, ids: mr8d2277.r8d2277Ids },
  { key: 'r8d2278', cn: '真诚态', table: mr8d2278.R8D2278, of: mr8d2278.r8d2278Of, line: mr8d2278.r8d2278Line, level: mr8d2278.r8d2278Level, is: mr8d2278.isR8D2278, ids: mr8d2278.r8d2278Ids },
  { key: 'r8d2279', cn: '细腻态', table: mr8d2279.R8D2279, of: mr8d2279.r8d2279Of, line: mr8d2279.r8d2279Line, level: mr8d2279.r8d2279Level, is: mr8d2279.isR8D2279, ids: mr8d2279.r8d2279Ids },
  { key: 'r8d2280', cn: '温柔态', table: mr8d2280.R8D2280, of: mr8d2280.r8d2280Of, line: mr8d2280.r8d2280Line, level: mr8d2280.r8d2280Level, is: mr8d2280.isR8D2280, ids: mr8d2280.r8d2280Ids },
  { key: 'r8d2281', cn: '体贴态', table: mr8d2281.R8D2281, of: mr8d2281.r8d2281Of, line: mr8d2281.r8d2281Line, level: mr8d2281.r8d2281Level, is: mr8d2281.isR8D2281, ids: mr8d2281.r8d2281Ids },
  { key: 'r8d2282', cn: '周到态', table: mr8d2282.R8D2282, of: mr8d2282.r8d2282Of, line: mr8d2282.r8d2282Line, level: mr8d2282.r8d2282Level, is: mr8d2282.isR8D2282, ids: mr8d2282.r8d2282Ids },
  { key: 'r8d2283', cn: '勤俭态', table: mr8d2283.R8D2283, of: mr8d2283.r8d2283Of, line: mr8d2283.r8d2283Line, level: mr8d2283.r8d2283Level, is: mr8d2283.isR8D2283, ids: mr8d2283.r8d2283Ids },
  { key: 'r8d2284', cn: '朴素态', table: mr8d2284.R8D2284, of: mr8d2284.r8d2284Of, line: mr8d2284.r8d2284Line, level: mr8d2284.r8d2284Level, is: mr8d2284.isR8D2284, ids: mr8d2284.r8d2284Ids },
  { key: 'r8d2285', cn: '节俭态', table: mr8d2285.R8D2285, of: mr8d2285.r8d2285Of, line: mr8d2285.r8d2285Line, level: mr8d2285.r8d2285Level, is: mr8d2285.isR8D2285, ids: mr8d2285.r8d2285Ids },
  { key: 'r8d2286', cn: '节约态', table: mr8d2286.R8D2286, of: mr8d2286.r8d2286Of, line: mr8d2286.r8d2286Line, level: mr8d2286.r8d2286Level, is: mr8d2286.isR8D2286, ids: mr8d2286.r8d2286Ids },
  { key: 'r8d2287', cn: '廉洁态', table: mr8d2287.R8D2287, of: mr8d2287.r8d2287Of, line: mr8d2287.r8d2287Line, level: mr8d2287.r8d2287Level, is: mr8d2287.isR8D2287, ids: mr8d2287.r8d2287Ids },
  { key: 'r8d2288', cn: '清白态', table: mr8d2288.R8D2288, of: mr8d2288.r8d2288Of, line: mr8d2288.r8d2288Line, level: mr8d2288.r8d2288Level, is: mr8d2288.isR8D2288, ids: mr8d2288.r8d2288Ids },
  { key: 'r8d2289', cn: '守信态', table: mr8d2289.R8D2289, of: mr8d2289.r8d2289Of, line: mr8d2289.r8d2289Line, level: mr8d2289.r8d2289Level, is: mr8d2289.isR8D2289, ids: mr8d2289.r8d2289Ids },
  { key: 'r8d2290', cn: '守时态', table: mr8d2290.R8D2290, of: mr8d2290.r8d2290Of, line: mr8d2290.r8d2290Line, level: mr8d2290.r8d2290Level, is: mr8d2290.isR8D2290, ids: mr8d2290.r8d2290Ids },
  { key: 'r8d2291', cn: '负责态', table: mr8d2291.R8D2291, of: mr8d2291.r8d2291Of, line: mr8d2291.r8d2291Line, level: mr8d2291.r8d2291Level, is: mr8d2291.isR8D2291, ids: mr8d2291.r8d2291Ids },
  { key: 'r8d2292', cn: '担当态', table: mr8d2292.R8D2292, of: mr8d2292.r8d2292Of, line: mr8d2292.r8d2292Line, level: mr8d2292.r8d2292Level, is: mr8d2292.isR8D2292, ids: mr8d2292.r8d2292Ids },
  { key: 'r8d2293', cn: '无私态', table: mr8d2293.R8D2293, of: mr8d2293.r8d2293Of, line: mr8d2293.r8d2293Line, level: mr8d2293.r8d2293Level, is: mr8d2293.isR8D2293, ids: mr8d2293.r8d2293Ids },
  { key: 'r8d2294', cn: '慷慨态', table: mr8d2294.R8D2294, of: mr8d2294.r8d2294Of, line: mr8d2294.r8d2294Line, level: mr8d2294.r8d2294Level, is: mr8d2294.isR8D2294, ids: mr8d2294.r8d2294Ids },
  { key: 'r8d2295', cn: '大方态', table: mr8d2295.R8D2295, of: mr8d2295.r8d2295Of, line: mr8d2295.r8d2295Line, level: mr8d2295.r8d2295Level, is: mr8d2295.isR8D2295, ids: mr8d2295.r8d2295Ids },
  { key: 'r8d2296', cn: '专心态', table: mr8d2296.R8D2296, of: mr8d2296.r8d2296Of, line: mr8d2296.r8d2296Line, level: mr8d2296.r8d2296Level, is: mr8d2296.isR8D2296, ids: mr8d2296.r8d2296Ids },
  { key: 'r8d2297', cn: '恒心态', table: mr8d2297.R8D2297, of: mr8d2297.r8d2297Of, line: mr8d2297.r8d2297Line, level: mr8d2297.r8d2297Level, is: mr8d2297.isR8D2297, ids: mr8d2297.r8d2297Ids },
  { key: 'r8d2298', cn: '毅力态', table: mr8d2298.R8D2298, of: mr8d2298.r8d2298Of, line: mr8d2298.r8d2298Line, level: mr8d2298.r8d2298Level, is: mr8d2298.isR8D2298, ids: mr8d2298.r8d2298Ids },
  { key: 'r8d2299', cn: '机智态', table: mr8d2299.R8D2299, of: mr8d2299.r8d2299Of, line: mr8d2299.r8d2299Line, level: mr8d2299.r8d2299Level, is: mr8d2299.isR8D2299, ids: mr8d2299.r8d2299Ids },
  { key: 'r8d2300', cn: '灵巧态', table: mr8d2300.R8D2300, of: mr8d2300.r8d2300Of, line: mr8d2300.r8d2300Line, level: mr8d2300.r8d2300Level, is: mr8d2300.isR8D2300, ids: mr8d2300.r8d2300Ids },
  { key: 'r8d2301', cn: '聪慧魂', table: mr8d2301.R8D2301, of: mr8d2301.r8d2301Of, line: mr8d2301.r8d2301Line, level: mr8d2301.r8d2301Level, is: mr8d2301.isR8D2301, ids: mr8d2301.r8d2301Ids },
  { key: 'r8d2302', cn: '睿智魂', table: mr8d2302.R8D2302, of: mr8d2302.r8d2302Of, line: mr8d2302.r8d2302Line, level: mr8d2302.r8d2302Level, is: mr8d2302.isR8D2302, ids: mr8d2302.r8d2302Ids },
  { key: 'r8d2303', cn: '机敏魂', table: mr8d2303.R8D2303, of: mr8d2303.r8d2303Of, line: mr8d2303.r8d2303Line, level: mr8d2303.r8d2303Level, is: mr8d2303.isR8D2303, ids: mr8d2303.r8d2303Ids },
  { key: 'r8d2304', cn: '伶俐魂', table: mr8d2304.R8D2304, of: mr8d2304.r8d2304Of, line: mr8d2304.r8d2304Line, level: mr8d2304.r8d2304Level, is: mr8d2304.isR8D2304, ids: mr8d2304.r8d2304Ids },
  { key: 'r8d2305', cn: '敏锐魂', table: mr8d2305.R8D2305, of: mr8d2305.r8d2305Of, line: mr8d2305.r8d2305Line, level: mr8d2305.r8d2305Level, is: mr8d2305.isR8D2305, ids: mr8d2305.r8d2305Ids },
  { key: 'r8d2306', cn: '果敢魂', table: mr8d2306.R8D2306, of: mr8d2306.r8d2306Of, line: mr8d2306.r8d2306Line, level: mr8d2306.r8d2306Level, is: mr8d2306.isR8D2306, ids: mr8d2306.r8d2306Ids },
  { key: 'r8d2307', cn: '坚毅魂', table: mr8d2307.R8D2307, of: mr8d2307.r8d2307Of, line: mr8d2307.r8d2307Line, level: mr8d2307.r8d2307Level, is: mr8d2307.isR8D2307, ids: mr8d2307.r8d2307Ids },
  { key: 'r8d2308', cn: '沉稳魂', table: mr8d2308.R8D2308, of: mr8d2308.r8d2308Of, line: mr8d2308.r8d2308Line, level: mr8d2308.r8d2308Level, is: mr8d2308.isR8D2308, ids: mr8d2308.r8d2308Ids },
  { key: 'r8d2309', cn: '沉着魂', table: mr8d2309.R8D2309, of: mr8d2309.r8d2309Of, line: mr8d2309.r8d2309Line, level: mr8d2309.r8d2309Level, is: mr8d2309.isR8D2309, ids: mr8d2309.r8d2309Ids },
  { key: 'r8d2310', cn: '冷静魂', table: mr8d2310.R8D2310, of: mr8d2310.r8d2310Of, line: mr8d2310.r8d2310Line, level: mr8d2310.r8d2310Level, is: mr8d2310.isR8D2310, ids: mr8d2310.r8d2310Ids },
  { key: 'r8d2311', cn: '从容魂', table: mr8d2311.R8D2311, of: mr8d2311.r8d2311Of, line: mr8d2311.r8d2311Line, level: mr8d2311.r8d2311Level, is: mr8d2311.isR8D2311, ids: mr8d2311.r8d2311Ids },
  { key: 'r8d2312', cn: '镇定魂', table: mr8d2312.R8D2312, of: mr8d2312.r8d2312Of, line: mr8d2312.r8d2312Line, level: mr8d2312.r8d2312Level, is: mr8d2312.isR8D2312, ids: mr8d2312.r8d2312Ids },
  { key: 'r8d2313', cn: '果断魂', table: mr8d2313.R8D2313, of: mr8d2313.r8d2313Of, line: mr8d2313.r8d2313Line, level: mr8d2313.r8d2313Level, is: mr8d2313.isR8D2313, ids: mr8d2313.r8d2313Ids },
  { key: 'r8d2314', cn: '决绝魂', table: mr8d2314.R8D2314, of: mr8d2314.r8d2314Of, line: mr8d2314.r8d2314Line, level: mr8d2314.r8d2314Level, is: mr8d2314.isR8D2314, ids: mr8d2314.r8d2314Ids },
  { key: 'r8d2315', cn: '刚强魂', table: mr8d2315.R8D2315, of: mr8d2315.r8d2315Of, line: mr8d2315.r8d2315Line, level: mr8d2315.r8d2315Level, is: mr8d2315.isR8D2315, ids: mr8d2315.r8d2315Ids },
  { key: 'r8d2316', cn: '倔强魂', table: mr8d2316.R8D2316, of: mr8d2316.r8d2316Of, line: mr8d2316.r8d2316Line, level: mr8d2316.r8d2316Level, is: mr8d2316.isR8D2316, ids: mr8d2316.r8d2316Ids },
  { key: 'r8d2317', cn: '执着魂', table: mr8d2317.R8D2317, of: mr8d2317.r8d2317Of, line: mr8d2317.r8d2317Line, level: mr8d2317.r8d2317Level, is: mr8d2317.isR8D2317, ids: mr8d2317.r8d2317Ids },
  { key: 'r8d2318', cn: '勤勉魂', table: mr8d2318.R8D2318, of: mr8d2318.r8d2318Of, line: mr8d2318.r8d2318Line, level: mr8d2318.r8d2318Level, is: mr8d2318.isR8D2318, ids: mr8d2318.r8d2318Ids },
  { key: 'r8d2319', cn: '勤快魂', table: mr8d2319.R8D2319, of: mr8d2319.r8d2319Of, line: mr8d2319.r8d2319Line, level: mr8d2319.r8d2319Level, is: mr8d2319.isR8D2319, ids: mr8d2319.r8d2319Ids },
  { key: 'r8d2320', cn: '刻苦魂', table: mr8d2320.R8D2320, of: mr8d2320.r8d2320Of, line: mr8d2320.r8d2320Line, level: mr8d2320.r8d2320Level, is: mr8d2320.isR8D2320, ids: mr8d2320.r8d2320Ids },
  { key: 'r8d2321', cn: '认真魂', table: mr8d2321.R8D2321, of: mr8d2321.r8d2321Of, line: mr8d2321.r8d2321Line, level: mr8d2321.r8d2321Level, is: mr8d2321.isR8D2321, ids: mr8d2321.r8d2321Ids },
  { key: 'r8d2322', cn: '严谨魂', table: mr8d2322.R8D2322, of: mr8d2322.r8d2322Of, line: mr8d2322.r8d2322Line, level: mr8d2322.r8d2322Level, is: mr8d2322.isR8D2322, ids: mr8d2322.r8d2322Ids },
  { key: 'r8d2323', cn: '细致魂', table: mr8d2323.R8D2323, of: mr8d2323.r8d2323Of, line: mr8d2323.r8d2323Line, level: mr8d2323.r8d2323Level, is: mr8d2323.isR8D2323, ids: mr8d2323.r8d2323Ids },
  { key: 'r8d2324', cn: '细心魂', table: mr8d2324.R8D2324, of: mr8d2324.r8d2324Of, line: mr8d2324.r8d2324Line, level: mr8d2324.r8d2324Level, is: mr8d2324.isR8D2324, ids: mr8d2324.r8d2324Ids },
  { key: 'r8d2325', cn: '耐心魂', table: mr8d2325.R8D2325, of: mr8d2325.r8d2325Of, line: mr8d2325.r8d2325Line, level: mr8d2325.r8d2325Level, is: mr8d2325.isR8D2325, ids: mr8d2325.r8d2325Ids },
  { key: 'r8d2326', cn: '踏实魂', table: mr8d2326.R8D2326, of: mr8d2326.r8d2326Of, line: mr8d2326.r8d2326Line, level: mr8d2326.r8d2326Level, is: mr8d2326.isR8D2326, ids: mr8d2326.r8d2326Ids },
  { key: 'r8d2327', cn: '稳重魂', table: mr8d2327.R8D2327, of: mr8d2327.r8d2327Of, line: mr8d2327.r8d2327Line, level: mr8d2327.r8d2327Level, is: mr8d2327.isR8D2327, ids: mr8d2327.r8d2327Ids },
  { key: 'r8d2328', cn: '老实魂', table: mr8d2328.R8D2328, of: mr8d2328.r8d2328Of, line: mr8d2328.r8d2328Line, level: mr8d2328.r8d2328Level, is: mr8d2328.isR8D2328, ids: mr8d2328.r8d2328Ids },
  { key: 'r8d2329', cn: '忠厚魂', table: mr8d2329.R8D2329, of: mr8d2329.r8d2329Of, line: mr8d2329.r8d2329Line, level: mr8d2329.r8d2329Level, is: mr8d2329.isR8D2329, ids: mr8d2329.r8d2329Ids },
  { key: 'r8d2330', cn: '诚恳魂', table: mr8d2330.R8D2330, of: mr8d2330.r8d2330Of, line: mr8d2330.r8d2330Line, level: mr8d2330.r8d2330Level, is: mr8d2330.isR8D2330, ids: mr8d2330.r8d2330Ids },
  { key: 'r8d2331', cn: '热忱魂', table: mr8d2331.R8D2331, of: mr8d2331.r8d2331Of, line: mr8d2331.r8d2331Line, level: mr8d2331.r8d2331Level, is: mr8d2331.isR8D2331, ids: mr8d2331.r8d2331Ids },
  { key: 'r8d2332', cn: '热情魂', table: mr8d2332.R8D2332, of: mr8d2332.r8d2332Of, line: mr8d2332.r8d2332Line, level: mr8d2332.r8d2332Level, is: mr8d2332.isR8D2332, ids: mr8d2332.r8d2332Ids },
  { key: 'r8d2333', cn: '开朗魂', table: mr8d2333.R8D2333, of: mr8d2333.r8d2333Of, line: mr8d2333.r8d2333Line, level: mr8d2333.r8d2333Level, is: mr8d2333.isR8D2333, ids: mr8d2333.r8d2333Ids },
  { key: 'r8d2334', cn: '乐观魂', table: mr8d2334.R8D2334, of: mr8d2334.r8d2334Of, line: mr8d2334.r8d2334Line, level: mr8d2334.r8d2334Level, is: mr8d2334.isR8D2334, ids: mr8d2334.r8d2334Ids },
  { key: 'r8d2335', cn: '豁达魂', table: mr8d2335.R8D2335, of: mr8d2335.r8d2335Of, line: mr8d2335.r8d2335Line, level: mr8d2335.r8d2335Level, is: mr8d2335.isR8D2335, ids: mr8d2335.r8d2335Ids },
  { key: 'r8d2336', cn: '大度魂', table: mr8d2336.R8D2336, of: mr8d2336.r8d2336Of, line: mr8d2336.r8d2336Line, level: mr8d2336.r8d2336Level, is: mr8d2336.isR8D2336, ids: mr8d2336.r8d2336Ids },
  { key: 'r8d2337', cn: '宽容魂', table: mr8d2337.R8D2337, of: mr8d2337.r8d2337Of, line: mr8d2337.r8d2337Line, level: mr8d2337.r8d2337Level, is: mr8d2337.isR8D2337, ids: mr8d2337.r8d2337Ids },
  { key: 'r8d2338', cn: '和善魂', table: mr8d2338.R8D2338, of: mr8d2338.r8d2338Of, line: mr8d2338.r8d2338Line, level: mr8d2338.r8d2338Level, is: mr8d2338.isR8D2338, ids: mr8d2338.r8d2338Ids },
  { key: 'r8d2339', cn: '温和魂', table: mr8d2339.R8D2339, of: mr8d2339.r8d2339Of, line: mr8d2339.r8d2339Line, level: mr8d2339.r8d2339Level, is: mr8d2339.isR8D2339, ids: mr8d2339.r8d2339Ids },
  { key: 'r8d2340', cn: '亲切魂', table: mr8d2340.R8D2340, of: mr8d2340.r8d2340Of, line: mr8d2340.r8d2340Line, level: mr8d2340.r8d2340Level, is: mr8d2340.isR8D2340, ids: mr8d2340.r8d2340Ids },
  { key: 'r8d2341', cn: '谦逊魂', table: mr8d2341.R8D2341, of: mr8d2341.r8d2341Of, line: mr8d2341.r8d2341Line, level: mr8d2341.r8d2341Level, is: mr8d2341.isR8D2341, ids: mr8d2341.r8d2341Ids },
  { key: 'r8d2342', cn: '虚心魂', table: mr8d2342.R8D2342, of: mr8d2342.r8d2342Of, line: mr8d2342.r8d2342Line, level: mr8d2342.r8d2342Level, is: mr8d2342.isR8D2342, ids: mr8d2342.r8d2342Ids },
  { key: 'r8d2343', cn: '谨慎魂', table: mr8d2343.R8D2343, of: mr8d2343.r8d2343Of, line: mr8d2343.r8d2343Line, level: mr8d2343.r8d2343Level, is: mr8d2343.isR8D2343, ids: mr8d2343.r8d2343Ids },
  { key: 'r8d2344', cn: '小心魂', table: mr8d2344.R8D2344, of: mr8d2344.r8d2344Of, line: mr8d2344.r8d2344Line, level: mr8d2344.r8d2344Level, is: mr8d2344.isR8D2344, ids: mr8d2344.r8d2344Ids },
  { key: 'r8d2345', cn: '警觉魂', table: mr8d2345.R8D2345, of: mr8d2345.r8d2345Of, line: mr8d2345.r8d2345Line, level: mr8d2345.r8d2345Level, is: mr8d2345.isR8D2345, ids: mr8d2345.r8d2345Ids },
  { key: 'r8d2346', cn: '机警魂', table: mr8d2346.R8D2346, of: mr8d2346.r8d2346Of, line: mr8d2346.r8d2346Line, level: mr8d2346.r8d2346Level, is: mr8d2346.isR8D2346, ids: mr8d2346.r8d2346Ids },
  { key: 'r8d2347', cn: '精明魂', table: mr8d2347.R8D2347, of: mr8d2347.r8d2347Of, line: mr8d2347.r8d2347Line, level: mr8d2347.r8d2347Level, is: mr8d2347.isR8D2347, ids: mr8d2347.r8d2347Ids },
  { key: 'r8d2348', cn: '老练魂', table: mr8d2348.R8D2348, of: mr8d2348.r8d2348Of, line: mr8d2348.r8d2348Line, level: mr8d2348.r8d2348Level, is: mr8d2348.isR8D2348, ids: mr8d2348.r8d2348Ids },
  { key: 'r8d2349', cn: '圆滑魂', table: mr8d2349.R8D2349, of: mr8d2349.r8d2349Of, line: mr8d2349.r8d2349Line, level: mr8d2349.r8d2349Level, is: mr8d2349.isR8D2349, ids: mr8d2349.r8d2349Ids },
  { key: 'r8d2350', cn: '世故魂', table: mr8d2350.R8D2350, of: mr8d2350.r8d2350Of, line: mr8d2350.r8d2350Line, level: mr8d2350.r8d2350Level, is: mr8d2350.isR8D2350, ids: mr8d2350.r8d2350Ids },
  { key: 'r8d2351', cn: '正直魂', table: mr8d2351.R8D2351, of: mr8d2351.r8d2351Of, line: mr8d2351.r8d2351Line, level: mr8d2351.r8d2351Level, is: mr8d2351.isR8D2351, ids: mr8d2351.r8d2351Ids },
  { key: 'r8d2352', cn: '耿直魂', table: mr8d2352.R8D2352, of: mr8d2352.r8d2352Of, line: mr8d2352.r8d2352Line, level: mr8d2352.r8d2352Level, is: mr8d2352.isR8D2352, ids: mr8d2352.r8d2352Ids },
  { key: 'r8d2353', cn: '刚直魂', table: mr8d2353.R8D2353, of: mr8d2353.r8d2353Of, line: mr8d2353.r8d2353Line, level: mr8d2353.r8d2353Level, is: mr8d2353.isR8D2353, ids: mr8d2353.r8d2353Ids },
  { key: 'r8d2354', cn: '仗义魂', table: mr8d2354.R8D2354, of: mr8d2354.r8d2354Of, line: mr8d2354.r8d2354Line, level: mr8d2354.r8d2354Level, is: mr8d2354.isR8D2354, ids: mr8d2354.r8d2354Ids },
  { key: 'r8d2355', cn: '侠义魂', table: mr8d2355.R8D2355, of: mr8d2355.r8d2355Of, line: mr8d2355.r8d2355Line, level: mr8d2355.r8d2355Level, is: mr8d2355.isR8D2355, ids: mr8d2355.r8d2355Ids },
  { key: 'r8d2356', cn: '仁厚魂', table: mr8d2356.R8D2356, of: mr8d2356.r8d2356Of, line: mr8d2356.r8d2356Line, level: mr8d2356.r8d2356Level, is: mr8d2356.isR8D2356, ids: mr8d2356.r8d2356Ids },
  { key: 'r8d2357', cn: '慈悲魂', table: mr8d2357.R8D2357, of: mr8d2357.r8d2357Of, line: mr8d2357.r8d2357Line, level: mr8d2357.r8d2357Level, is: mr8d2357.isR8D2357, ids: mr8d2357.r8d2357Ids },
  { key: 'r8d2358', cn: '善良魂', table: mr8d2358.R8D2358, of: mr8d2358.r8d2358Of, line: mr8d2358.r8d2358Line, level: mr8d2358.r8d2358Level, is: mr8d2358.isR8D2358, ids: mr8d2358.r8d2358Ids },
  { key: 'r8d2359', cn: '纯真魂', table: mr8d2359.R8D2359, of: mr8d2359.r8d2359Of, line: mr8d2359.r8d2359Line, level: mr8d2359.r8d2359Level, is: mr8d2359.isR8D2359, ids: mr8d2359.r8d2359Ids },
  { key: 'r8d2360', cn: '朴实魂', table: mr8d2360.R8D2360, of: mr8d2360.r8d2360Of, line: mr8d2360.r8d2360Line, level: mr8d2360.r8d2360Level, is: mr8d2360.isR8D2360, ids: mr8d2360.r8d2360Ids },
  { key: 'r8d2361', cn: '幽默魂', table: mr8d2361.R8D2361, of: mr8d2361.r8d2361Of, line: mr8d2361.r8d2361Line, level: mr8d2361.r8d2361Level, is: mr8d2361.isR8D2361, ids: mr8d2361.r8d2361Ids },
  { key: 'r8d2362', cn: '诙谐魂', table: mr8d2362.R8D2362, of: mr8d2362.r8d2362Of, line: mr8d2362.r8d2362Line, level: mr8d2362.r8d2362Level, is: mr8d2362.isR8D2362, ids: mr8d2362.r8d2362Ids },
  { key: 'r8d2363', cn: '风趣魂', table: mr8d2363.R8D2363, of: mr8d2363.r8d2363Of, line: mr8d2363.r8d2363Line, level: mr8d2363.r8d2363Level, is: mr8d2363.isR8D2363, ids: mr8d2363.r8d2363Ids },
  { key: 'r8d2364', cn: '滑稽魂', table: mr8d2364.R8D2364, of: mr8d2364.r8d2364Of, line: mr8d2364.r8d2364Line, level: mr8d2364.r8d2364Level, is: mr8d2364.isR8D2364, ids: mr8d2364.r8d2364Ids },
  { key: 'r8d2365', cn: '自信魂', table: mr8d2365.R8D2365, of: mr8d2365.r8d2365Of, line: mr8d2365.r8d2365Line, level: mr8d2365.r8d2365Level, is: mr8d2365.isR8D2365, ids: mr8d2365.r8d2365Ids },
  { key: 'r8d2366', cn: '自强魂', table: mr8d2366.R8D2366, of: mr8d2366.r8d2366Of, line: mr8d2366.r8d2366Line, level: mr8d2366.r8d2366Level, is: mr8d2366.isR8D2366, ids: mr8d2366.r8d2366Ids },
  { key: 'r8d2367', cn: '自立魂', table: mr8d2367.R8D2367, of: mr8d2367.r8d2367Of, line: mr8d2367.r8d2367Line, level: mr8d2367.r8d2367Level, is: mr8d2367.isR8D2367, ids: mr8d2367.r8d2367Ids },
  { key: 'r8d2368', cn: '勇猛魂', table: mr8d2368.R8D2368, of: mr8d2368.r8d2368Of, line: mr8d2368.r8d2368Line, level: mr8d2368.r8d2368Level, is: mr8d2368.isR8D2368, ids: mr8d2368.r8d2368Ids },
  { key: 'r8d2369', cn: '英勇魂', table: mr8d2369.R8D2369, of: mr8d2369.r8d2369Of, line: mr8d2369.r8d2369Line, level: mr8d2369.r8d2369Level, is: mr8d2369.isR8D2369, ids: mr8d2369.r8d2369Ids },
  { key: 'r8d2370', cn: '无畏魂', table: mr8d2370.R8D2370, of: mr8d2370.r8d2370Of, line: mr8d2370.r8d2370Line, level: mr8d2370.r8d2370Level, is: mr8d2370.isR8D2370, ids: mr8d2370.r8d2370Ids },
  { key: 'r8d2371', cn: '大胆魂', table: mr8d2371.R8D2371, of: mr8d2371.r8d2371Of, line: mr8d2371.r8d2371Line, level: mr8d2371.r8d2371Level, is: mr8d2371.isR8D2371, ids: mr8d2371.r8d2371Ids },
  { key: 'r8d2372', cn: '豪爽魂', table: mr8d2372.R8D2372, of: mr8d2372.r8d2372Of, line: mr8d2372.r8d2372Line, level: mr8d2372.r8d2372Level, is: mr8d2372.isR8D2372, ids: mr8d2372.r8d2372Ids },
  { key: 'r8d2373', cn: '豪迈魂', table: mr8d2373.R8D2373, of: mr8d2373.r8d2373Of, line: mr8d2373.r8d2373Line, level: mr8d2373.r8d2373Level, is: mr8d2373.isR8D2373, ids: mr8d2373.r8d2373Ids },
  { key: 'r8d2374', cn: '粗犷魂', table: mr8d2374.R8D2374, of: mr8d2374.r8d2374Of, line: mr8d2374.r8d2374Line, level: mr8d2374.r8d2374Level, is: mr8d2374.isR8D2374, ids: mr8d2374.r8d2374Ids },
  { key: 'r8d2375', cn: '豪放魂', table: mr8d2375.R8D2375, of: mr8d2375.r8d2375Of, line: mr8d2375.r8d2375Line, level: mr8d2375.r8d2375Level, is: mr8d2375.isR8D2375, ids: mr8d2375.r8d2375Ids },
  { key: 'r8d2376', cn: '直率魂', table: mr8d2376.R8D2376, of: mr8d2376.r8d2376Of, line: mr8d2376.r8d2376Line, level: mr8d2376.r8d2376Level, is: mr8d2376.isR8D2376, ids: mr8d2376.r8d2376Ids },
  { key: 'r8d2377', cn: '坦率魂', table: mr8d2377.R8D2377, of: mr8d2377.r8d2377Of, line: mr8d2377.r8d2377Line, level: mr8d2377.r8d2377Level, is: mr8d2377.isR8D2377, ids: mr8d2377.r8d2377Ids },
  { key: 'r8d2378', cn: '真诚魂', table: mr8d2378.R8D2378, of: mr8d2378.r8d2378Of, line: mr8d2378.r8d2378Line, level: mr8d2378.r8d2378Level, is: mr8d2378.isR8D2378, ids: mr8d2378.r8d2378Ids },
  { key: 'r8d2379', cn: '细腻魂', table: mr8d2379.R8D2379, of: mr8d2379.r8d2379Of, line: mr8d2379.r8d2379Line, level: mr8d2379.r8d2379Level, is: mr8d2379.isR8D2379, ids: mr8d2379.r8d2379Ids },
  { key: 'r8d2380', cn: '温柔魂', table: mr8d2380.R8D2380, of: mr8d2380.r8d2380Of, line: mr8d2380.r8d2380Line, level: mr8d2380.r8d2380Level, is: mr8d2380.isR8D2380, ids: mr8d2380.r8d2380Ids },
  { key: 'r8d2381', cn: '体贴魂', table: mr8d2381.R8D2381, of: mr8d2381.r8d2381Of, line: mr8d2381.r8d2381Line, level: mr8d2381.r8d2381Level, is: mr8d2381.isR8D2381, ids: mr8d2381.r8d2381Ids },
  { key: 'r8d2382', cn: '周到魂', table: mr8d2382.R8D2382, of: mr8d2382.r8d2382Of, line: mr8d2382.r8d2382Line, level: mr8d2382.r8d2382Level, is: mr8d2382.isR8D2382, ids: mr8d2382.r8d2382Ids },
  { key: 'r8d2383', cn: '勤俭魂', table: mr8d2383.R8D2383, of: mr8d2383.r8d2383Of, line: mr8d2383.r8d2383Line, level: mr8d2383.r8d2383Level, is: mr8d2383.isR8D2383, ids: mr8d2383.r8d2383Ids },
  { key: 'r8d2384', cn: '朴素魂', table: mr8d2384.R8D2384, of: mr8d2384.r8d2384Of, line: mr8d2384.r8d2384Line, level: mr8d2384.r8d2384Level, is: mr8d2384.isR8D2384, ids: mr8d2384.r8d2384Ids },
  { key: 'r8d2385', cn: '节俭魂', table: mr8d2385.R8D2385, of: mr8d2385.r8d2385Of, line: mr8d2385.r8d2385Line, level: mr8d2385.r8d2385Level, is: mr8d2385.isR8D2385, ids: mr8d2385.r8d2385Ids },
  { key: 'r8d2386', cn: '节约魂', table: mr8d2386.R8D2386, of: mr8d2386.r8d2386Of, line: mr8d2386.r8d2386Line, level: mr8d2386.r8d2386Level, is: mr8d2386.isR8D2386, ids: mr8d2386.r8d2386Ids },
  { key: 'r8d2387', cn: '廉洁魂', table: mr8d2387.R8D2387, of: mr8d2387.r8d2387Of, line: mr8d2387.r8d2387Line, level: mr8d2387.r8d2387Level, is: mr8d2387.isR8D2387, ids: mr8d2387.r8d2387Ids },
  { key: 'r8d2388', cn: '清白魂', table: mr8d2388.R8D2388, of: mr8d2388.r8d2388Of, line: mr8d2388.r8d2388Line, level: mr8d2388.r8d2388Level, is: mr8d2388.isR8D2388, ids: mr8d2388.r8d2388Ids },
  { key: 'r8d2389', cn: '守信魂', table: mr8d2389.R8D2389, of: mr8d2389.r8d2389Of, line: mr8d2389.r8d2389Line, level: mr8d2389.r8d2389Level, is: mr8d2389.isR8D2389, ids: mr8d2389.r8d2389Ids },
  { key: 'r8d2390', cn: '守时魂', table: mr8d2390.R8D2390, of: mr8d2390.r8d2390Of, line: mr8d2390.r8d2390Line, level: mr8d2390.r8d2390Level, is: mr8d2390.isR8D2390, ids: mr8d2390.r8d2390Ids },
  { key: 'r8d2391', cn: '负责魂', table: mr8d2391.R8D2391, of: mr8d2391.r8d2391Of, line: mr8d2391.r8d2391Line, level: mr8d2391.r8d2391Level, is: mr8d2391.isR8D2391, ids: mr8d2391.r8d2391Ids },
  { key: 'r8d2392', cn: '担当魂', table: mr8d2392.R8D2392, of: mr8d2392.r8d2392Of, line: mr8d2392.r8d2392Line, level: mr8d2392.r8d2392Level, is: mr8d2392.isR8D2392, ids: mr8d2392.r8d2392Ids },
  { key: 'r8d2393', cn: '无私魂', table: mr8d2393.R8D2393, of: mr8d2393.r8d2393Of, line: mr8d2393.r8d2393Line, level: mr8d2393.r8d2393Level, is: mr8d2393.isR8D2393, ids: mr8d2393.r8d2393Ids },
  { key: 'r8d2394', cn: '慷慨魂', table: mr8d2394.R8D2394, of: mr8d2394.r8d2394Of, line: mr8d2394.r8d2394Line, level: mr8d2394.r8d2394Level, is: mr8d2394.isR8D2394, ids: mr8d2394.r8d2394Ids },
  { key: 'r8d2395', cn: '大方魂', table: mr8d2395.R8D2395, of: mr8d2395.r8d2395Of, line: mr8d2395.r8d2395Line, level: mr8d2395.r8d2395Level, is: mr8d2395.isR8D2395, ids: mr8d2395.r8d2395Ids },
  { key: 'r8d2396', cn: '专心魂', table: mr8d2396.R8D2396, of: mr8d2396.r8d2396Of, line: mr8d2396.r8d2396Line, level: mr8d2396.r8d2396Level, is: mr8d2396.isR8D2396, ids: mr8d2396.r8d2396Ids },
  { key: 'r8d2397', cn: '恒心魂', table: mr8d2397.R8D2397, of: mr8d2397.r8d2397Of, line: mr8d2397.r8d2397Line, level: mr8d2397.r8d2397Level, is: mr8d2397.isR8D2397, ids: mr8d2397.r8d2397Ids },
  { key: 'r8d2398', cn: '毅力魂', table: mr8d2398.R8D2398, of: mr8d2398.r8d2398Of, line: mr8d2398.r8d2398Line, level: mr8d2398.r8d2398Level, is: mr8d2398.isR8D2398, ids: mr8d2398.r8d2398Ids },
  { key: 'r8d2399', cn: '机智魂', table: mr8d2399.R8D2399, of: mr8d2399.r8d2399Of, line: mr8d2399.r8d2399Line, level: mr8d2399.r8d2399Level, is: mr8d2399.isR8D2399, ids: mr8d2399.r8d2399Ids },
  { key: 'r8d2400', cn: '灵巧魂', table: mr8d2400.R8D2400, of: mr8d2400.r8d2400Of, line: mr8d2400.r8d2400Line, level: mr8d2400.r8d2400Level, is: mr8d2400.isR8D2400, ids: mr8d2400.r8d2400Ids },
  { key: 'r8d2401', cn: '聪慧魄', table: mr8d2401.R8D2401, of: mr8d2401.r8d2401Of, line: mr8d2401.r8d2401Line, level: mr8d2401.r8d2401Level, is: mr8d2401.isR8D2401, ids: mr8d2401.r8d2401Ids },
  { key: 'r8d2402', cn: '睿智魄', table: mr8d2402.R8D2402, of: mr8d2402.r8d2402Of, line: mr8d2402.r8d2402Line, level: mr8d2402.r8d2402Level, is: mr8d2402.isR8D2402, ids: mr8d2402.r8d2402Ids },
  { key: 'r8d2403', cn: '机敏魄', table: mr8d2403.R8D2403, of: mr8d2403.r8d2403Of, line: mr8d2403.r8d2403Line, level: mr8d2403.r8d2403Level, is: mr8d2403.isR8D2403, ids: mr8d2403.r8d2403Ids },
  { key: 'r8d2404', cn: '伶俐魄', table: mr8d2404.R8D2404, of: mr8d2404.r8d2404Of, line: mr8d2404.r8d2404Line, level: mr8d2404.r8d2404Level, is: mr8d2404.isR8D2404, ids: mr8d2404.r8d2404Ids },
  { key: 'r8d2405', cn: '敏锐魄', table: mr8d2405.R8D2405, of: mr8d2405.r8d2405Of, line: mr8d2405.r8d2405Line, level: mr8d2405.r8d2405Level, is: mr8d2405.isR8D2405, ids: mr8d2405.r8d2405Ids },
  { key: 'r8d2406', cn: '果敢魄', table: mr8d2406.R8D2406, of: mr8d2406.r8d2406Of, line: mr8d2406.r8d2406Line, level: mr8d2406.r8d2406Level, is: mr8d2406.isR8D2406, ids: mr8d2406.r8d2406Ids },
  { key: 'r8d2407', cn: '坚毅魄', table: mr8d2407.R8D2407, of: mr8d2407.r8d2407Of, line: mr8d2407.r8d2407Line, level: mr8d2407.r8d2407Level, is: mr8d2407.isR8D2407, ids: mr8d2407.r8d2407Ids },
  { key: 'r8d2408', cn: '沉稳魄', table: mr8d2408.R8D2408, of: mr8d2408.r8d2408Of, line: mr8d2408.r8d2408Line, level: mr8d2408.r8d2408Level, is: mr8d2408.isR8D2408, ids: mr8d2408.r8d2408Ids },
  { key: 'r8d2409', cn: '沉着魄', table: mr8d2409.R8D2409, of: mr8d2409.r8d2409Of, line: mr8d2409.r8d2409Line, level: mr8d2409.r8d2409Level, is: mr8d2409.isR8D2409, ids: mr8d2409.r8d2409Ids },
  { key: 'r8d2410', cn: '冷静魄', table: mr8d2410.R8D2410, of: mr8d2410.r8d2410Of, line: mr8d2410.r8d2410Line, level: mr8d2410.r8d2410Level, is: mr8d2410.isR8D2410, ids: mr8d2410.r8d2410Ids },
  { key: 'r8d2411', cn: '从容魄', table: mr8d2411.R8D2411, of: mr8d2411.r8d2411Of, line: mr8d2411.r8d2411Line, level: mr8d2411.r8d2411Level, is: mr8d2411.isR8D2411, ids: mr8d2411.r8d2411Ids },
  { key: 'r8d2412', cn: '镇定魄', table: mr8d2412.R8D2412, of: mr8d2412.r8d2412Of, line: mr8d2412.r8d2412Line, level: mr8d2412.r8d2412Level, is: mr8d2412.isR8D2412, ids: mr8d2412.r8d2412Ids },
  { key: 'r8d2413', cn: '果断魄', table: mr8d2413.R8D2413, of: mr8d2413.r8d2413Of, line: mr8d2413.r8d2413Line, level: mr8d2413.r8d2413Level, is: mr8d2413.isR8D2413, ids: mr8d2413.r8d2413Ids },
  { key: 'r8d2414', cn: '决绝魄', table: mr8d2414.R8D2414, of: mr8d2414.r8d2414Of, line: mr8d2414.r8d2414Line, level: mr8d2414.r8d2414Level, is: mr8d2414.isR8D2414, ids: mr8d2414.r8d2414Ids },
  { key: 'r8d2415', cn: '刚强魄', table: mr8d2415.R8D2415, of: mr8d2415.r8d2415Of, line: mr8d2415.r8d2415Line, level: mr8d2415.r8d2415Level, is: mr8d2415.isR8D2415, ids: mr8d2415.r8d2415Ids },
  { key: 'r8d2416', cn: '倔强魄', table: mr8d2416.R8D2416, of: mr8d2416.r8d2416Of, line: mr8d2416.r8d2416Line, level: mr8d2416.r8d2416Level, is: mr8d2416.isR8D2416, ids: mr8d2416.r8d2416Ids },
  { key: 'r8d2417', cn: '执着魄', table: mr8d2417.R8D2417, of: mr8d2417.r8d2417Of, line: mr8d2417.r8d2417Line, level: mr8d2417.r8d2417Level, is: mr8d2417.isR8D2417, ids: mr8d2417.r8d2417Ids },
  { key: 'r8d2418', cn: '勤勉魄', table: mr8d2418.R8D2418, of: mr8d2418.r8d2418Of, line: mr8d2418.r8d2418Line, level: mr8d2418.r8d2418Level, is: mr8d2418.isR8D2418, ids: mr8d2418.r8d2418Ids },
  { key: 'r8d2419', cn: '勤快魄', table: mr8d2419.R8D2419, of: mr8d2419.r8d2419Of, line: mr8d2419.r8d2419Line, level: mr8d2419.r8d2419Level, is: mr8d2419.isR8D2419, ids: mr8d2419.r8d2419Ids },
  { key: 'r8d2420', cn: '刻苦魄', table: mr8d2420.R8D2420, of: mr8d2420.r8d2420Of, line: mr8d2420.r8d2420Line, level: mr8d2420.r8d2420Level, is: mr8d2420.isR8D2420, ids: mr8d2420.r8d2420Ids },
  { key: 'r8d2421', cn: '认真魄', table: mr8d2421.R8D2421, of: mr8d2421.r8d2421Of, line: mr8d2421.r8d2421Line, level: mr8d2421.r8d2421Level, is: mr8d2421.isR8D2421, ids: mr8d2421.r8d2421Ids },
  { key: 'r8d2422', cn: '严谨魄', table: mr8d2422.R8D2422, of: mr8d2422.r8d2422Of, line: mr8d2422.r8d2422Line, level: mr8d2422.r8d2422Level, is: mr8d2422.isR8D2422, ids: mr8d2422.r8d2422Ids },
  { key: 'r8d2423', cn: '细致魄', table: mr8d2423.R8D2423, of: mr8d2423.r8d2423Of, line: mr8d2423.r8d2423Line, level: mr8d2423.r8d2423Level, is: mr8d2423.isR8D2423, ids: mr8d2423.r8d2423Ids },
  { key: 'r8d2424', cn: '细心魄', table: mr8d2424.R8D2424, of: mr8d2424.r8d2424Of, line: mr8d2424.r8d2424Line, level: mr8d2424.r8d2424Level, is: mr8d2424.isR8D2424, ids: mr8d2424.r8d2424Ids },
  { key: 'r8d2425', cn: '耐心魄', table: mr8d2425.R8D2425, of: mr8d2425.r8d2425Of, line: mr8d2425.r8d2425Line, level: mr8d2425.r8d2425Level, is: mr8d2425.isR8D2425, ids: mr8d2425.r8d2425Ids },
  { key: 'r8d2426', cn: '踏实魄', table: mr8d2426.R8D2426, of: mr8d2426.r8d2426Of, line: mr8d2426.r8d2426Line, level: mr8d2426.r8d2426Level, is: mr8d2426.isR8D2426, ids: mr8d2426.r8d2426Ids },
  { key: 'r8d2427', cn: '稳重魄', table: mr8d2427.R8D2427, of: mr8d2427.r8d2427Of, line: mr8d2427.r8d2427Line, level: mr8d2427.r8d2427Level, is: mr8d2427.isR8D2427, ids: mr8d2427.r8d2427Ids },
  { key: 'r8d2428', cn: '老实魄', table: mr8d2428.R8D2428, of: mr8d2428.r8d2428Of, line: mr8d2428.r8d2428Line, level: mr8d2428.r8d2428Level, is: mr8d2428.isR8D2428, ids: mr8d2428.r8d2428Ids },
  { key: 'r8d2429', cn: '忠厚魄', table: mr8d2429.R8D2429, of: mr8d2429.r8d2429Of, line: mr8d2429.r8d2429Line, level: mr8d2429.r8d2429Level, is: mr8d2429.isR8D2429, ids: mr8d2429.r8d2429Ids },
  { key: 'r8d2430', cn: '诚恳魄', table: mr8d2430.R8D2430, of: mr8d2430.r8d2430Of, line: mr8d2430.r8d2430Line, level: mr8d2430.r8d2430Level, is: mr8d2430.isR8D2430, ids: mr8d2430.r8d2430Ids },
  { key: 'r8d2431', cn: '热忱魄', table: mr8d2431.R8D2431, of: mr8d2431.r8d2431Of, line: mr8d2431.r8d2431Line, level: mr8d2431.r8d2431Level, is: mr8d2431.isR8D2431, ids: mr8d2431.r8d2431Ids },
  { key: 'r8d2432', cn: '热情魄', table: mr8d2432.R8D2432, of: mr8d2432.r8d2432Of, line: mr8d2432.r8d2432Line, level: mr8d2432.r8d2432Level, is: mr8d2432.isR8D2432, ids: mr8d2432.r8d2432Ids },
  { key: 'r8d2433', cn: '开朗魄', table: mr8d2433.R8D2433, of: mr8d2433.r8d2433Of, line: mr8d2433.r8d2433Line, level: mr8d2433.r8d2433Level, is: mr8d2433.isR8D2433, ids: mr8d2433.r8d2433Ids },
  { key: 'r8d2434', cn: '乐观魄', table: mr8d2434.R8D2434, of: mr8d2434.r8d2434Of, line: mr8d2434.r8d2434Line, level: mr8d2434.r8d2434Level, is: mr8d2434.isR8D2434, ids: mr8d2434.r8d2434Ids },
  { key: 'r8d2435', cn: '豁达魄', table: mr8d2435.R8D2435, of: mr8d2435.r8d2435Of, line: mr8d2435.r8d2435Line, level: mr8d2435.r8d2435Level, is: mr8d2435.isR8D2435, ids: mr8d2435.r8d2435Ids },
  { key: 'r8d2436', cn: '大度魄', table: mr8d2436.R8D2436, of: mr8d2436.r8d2436Of, line: mr8d2436.r8d2436Line, level: mr8d2436.r8d2436Level, is: mr8d2436.isR8D2436, ids: mr8d2436.r8d2436Ids },
  { key: 'r8d2437', cn: '宽容魄', table: mr8d2437.R8D2437, of: mr8d2437.r8d2437Of, line: mr8d2437.r8d2437Line, level: mr8d2437.r8d2437Level, is: mr8d2437.isR8D2437, ids: mr8d2437.r8d2437Ids },
  { key: 'r8d2438', cn: '和善魄', table: mr8d2438.R8D2438, of: mr8d2438.r8d2438Of, line: mr8d2438.r8d2438Line, level: mr8d2438.r8d2438Level, is: mr8d2438.isR8D2438, ids: mr8d2438.r8d2438Ids },
  { key: 'r8d2439', cn: '温和魄', table: mr8d2439.R8D2439, of: mr8d2439.r8d2439Of, line: mr8d2439.r8d2439Line, level: mr8d2439.r8d2439Level, is: mr8d2439.isR8D2439, ids: mr8d2439.r8d2439Ids },
  { key: 'r8d2440', cn: '亲切魄', table: mr8d2440.R8D2440, of: mr8d2440.r8d2440Of, line: mr8d2440.r8d2440Line, level: mr8d2440.r8d2440Level, is: mr8d2440.isR8D2440, ids: mr8d2440.r8d2440Ids },
  { key: 'r8d2441', cn: '谦逊魄', table: mr8d2441.R8D2441, of: mr8d2441.r8d2441Of, line: mr8d2441.r8d2441Line, level: mr8d2441.r8d2441Level, is: mr8d2441.isR8D2441, ids: mr8d2441.r8d2441Ids },
  { key: 'r8d2442', cn: '虚心魄', table: mr8d2442.R8D2442, of: mr8d2442.r8d2442Of, line: mr8d2442.r8d2442Line, level: mr8d2442.r8d2442Level, is: mr8d2442.isR8D2442, ids: mr8d2442.r8d2442Ids },
  { key: 'r8d2443', cn: '谨慎魄', table: mr8d2443.R8D2443, of: mr8d2443.r8d2443Of, line: mr8d2443.r8d2443Line, level: mr8d2443.r8d2443Level, is: mr8d2443.isR8D2443, ids: mr8d2443.r8d2443Ids },
  { key: 'r8d2444', cn: '小心魄', table: mr8d2444.R8D2444, of: mr8d2444.r8d2444Of, line: mr8d2444.r8d2444Line, level: mr8d2444.r8d2444Level, is: mr8d2444.isR8D2444, ids: mr8d2444.r8d2444Ids },
  { key: 'r8d2445', cn: '警觉魄', table: mr8d2445.R8D2445, of: mr8d2445.r8d2445Of, line: mr8d2445.r8d2445Line, level: mr8d2445.r8d2445Level, is: mr8d2445.isR8D2445, ids: mr8d2445.r8d2445Ids },
  { key: 'r8d2446', cn: '机警魄', table: mr8d2446.R8D2446, of: mr8d2446.r8d2446Of, line: mr8d2446.r8d2446Line, level: mr8d2446.r8d2446Level, is: mr8d2446.isR8D2446, ids: mr8d2446.r8d2446Ids },
  { key: 'r8d2447', cn: '精明魄', table: mr8d2447.R8D2447, of: mr8d2447.r8d2447Of, line: mr8d2447.r8d2447Line, level: mr8d2447.r8d2447Level, is: mr8d2447.isR8D2447, ids: mr8d2447.r8d2447Ids },
  { key: 'r8d2448', cn: '老练魄', table: mr8d2448.R8D2448, of: mr8d2448.r8d2448Of, line: mr8d2448.r8d2448Line, level: mr8d2448.r8d2448Level, is: mr8d2448.isR8D2448, ids: mr8d2448.r8d2448Ids },
  { key: 'r8d2449', cn: '圆滑魄', table: mr8d2449.R8D2449, of: mr8d2449.r8d2449Of, line: mr8d2449.r8d2449Line, level: mr8d2449.r8d2449Level, is: mr8d2449.isR8D2449, ids: mr8d2449.r8d2449Ids },
  { key: 'r8d2450', cn: '世故魄', table: mr8d2450.R8D2450, of: mr8d2450.r8d2450Of, line: mr8d2450.r8d2450Line, level: mr8d2450.r8d2450Level, is: mr8d2450.isR8D2450, ids: mr8d2450.r8d2450Ids },
  { key: 'r8d2451', cn: '正直魄', table: mr8d2451.R8D2451, of: mr8d2451.r8d2451Of, line: mr8d2451.r8d2451Line, level: mr8d2451.r8d2451Level, is: mr8d2451.isR8D2451, ids: mr8d2451.r8d2451Ids },
  { key: 'r8d2452', cn: '耿直魄', table: mr8d2452.R8D2452, of: mr8d2452.r8d2452Of, line: mr8d2452.r8d2452Line, level: mr8d2452.r8d2452Level, is: mr8d2452.isR8D2452, ids: mr8d2452.r8d2452Ids },
  { key: 'r8d2453', cn: '刚直魄', table: mr8d2453.R8D2453, of: mr8d2453.r8d2453Of, line: mr8d2453.r8d2453Line, level: mr8d2453.r8d2453Level, is: mr8d2453.isR8D2453, ids: mr8d2453.r8d2453Ids },
  { key: 'r8d2454', cn: '仗义魄', table: mr8d2454.R8D2454, of: mr8d2454.r8d2454Of, line: mr8d2454.r8d2454Line, level: mr8d2454.r8d2454Level, is: mr8d2454.isR8D2454, ids: mr8d2454.r8d2454Ids },
  { key: 'r8d2455', cn: '侠义魄', table: mr8d2455.R8D2455, of: mr8d2455.r8d2455Of, line: mr8d2455.r8d2455Line, level: mr8d2455.r8d2455Level, is: mr8d2455.isR8D2455, ids: mr8d2455.r8d2455Ids },
  { key: 'r8d2456', cn: '仁厚魄', table: mr8d2456.R8D2456, of: mr8d2456.r8d2456Of, line: mr8d2456.r8d2456Line, level: mr8d2456.r8d2456Level, is: mr8d2456.isR8D2456, ids: mr8d2456.r8d2456Ids },
  { key: 'r8d2457', cn: '慈悲魄', table: mr8d2457.R8D2457, of: mr8d2457.r8d2457Of, line: mr8d2457.r8d2457Line, level: mr8d2457.r8d2457Level, is: mr8d2457.isR8D2457, ids: mr8d2457.r8d2457Ids },
  { key: 'r8d2458', cn: '善良魄', table: mr8d2458.R8D2458, of: mr8d2458.r8d2458Of, line: mr8d2458.r8d2458Line, level: mr8d2458.r8d2458Level, is: mr8d2458.isR8D2458, ids: mr8d2458.r8d2458Ids },
  { key: 'r8d2459', cn: '纯真魄', table: mr8d2459.R8D2459, of: mr8d2459.r8d2459Of, line: mr8d2459.r8d2459Line, level: mr8d2459.r8d2459Level, is: mr8d2459.isR8D2459, ids: mr8d2459.r8d2459Ids },
  { key: 'r8d2460', cn: '朴实魄', table: mr8d2460.R8D2460, of: mr8d2460.r8d2460Of, line: mr8d2460.r8d2460Line, level: mr8d2460.r8d2460Level, is: mr8d2460.isR8D2460, ids: mr8d2460.r8d2460Ids },
  { key: 'r8d2461', cn: '幽默魄', table: mr8d2461.R8D2461, of: mr8d2461.r8d2461Of, line: mr8d2461.r8d2461Line, level: mr8d2461.r8d2461Level, is: mr8d2461.isR8D2461, ids: mr8d2461.r8d2461Ids },
  { key: 'r8d2462', cn: '诙谐魄', table: mr8d2462.R8D2462, of: mr8d2462.r8d2462Of, line: mr8d2462.r8d2462Line, level: mr8d2462.r8d2462Level, is: mr8d2462.isR8D2462, ids: mr8d2462.r8d2462Ids },
  { key: 'r8d2463', cn: '风趣魄', table: mr8d2463.R8D2463, of: mr8d2463.r8d2463Of, line: mr8d2463.r8d2463Line, level: mr8d2463.r8d2463Level, is: mr8d2463.isR8D2463, ids: mr8d2463.r8d2463Ids },
  { key: 'r8d2464', cn: '滑稽魄', table: mr8d2464.R8D2464, of: mr8d2464.r8d2464Of, line: mr8d2464.r8d2464Line, level: mr8d2464.r8d2464Level, is: mr8d2464.isR8D2464, ids: mr8d2464.r8d2464Ids },
  { key: 'r8d2465', cn: '自信魄', table: mr8d2465.R8D2465, of: mr8d2465.r8d2465Of, line: mr8d2465.r8d2465Line, level: mr8d2465.r8d2465Level, is: mr8d2465.isR8D2465, ids: mr8d2465.r8d2465Ids },
  { key: 'r8d2466', cn: '自强魄', table: mr8d2466.R8D2466, of: mr8d2466.r8d2466Of, line: mr8d2466.r8d2466Line, level: mr8d2466.r8d2466Level, is: mr8d2466.isR8D2466, ids: mr8d2466.r8d2466Ids },
  { key: 'r8d2467', cn: '自立魄', table: mr8d2467.R8D2467, of: mr8d2467.r8d2467Of, line: mr8d2467.r8d2467Line, level: mr8d2467.r8d2467Level, is: mr8d2467.isR8D2467, ids: mr8d2467.r8d2467Ids },
  { key: 'r8d2468', cn: '勇猛魄', table: mr8d2468.R8D2468, of: mr8d2468.r8d2468Of, line: mr8d2468.r8d2468Line, level: mr8d2468.r8d2468Level, is: mr8d2468.isR8D2468, ids: mr8d2468.r8d2468Ids },
  { key: 'r8d2469', cn: '英勇魄', table: mr8d2469.R8D2469, of: mr8d2469.r8d2469Of, line: mr8d2469.r8d2469Line, level: mr8d2469.r8d2469Level, is: mr8d2469.isR8D2469, ids: mr8d2469.r8d2469Ids },
  { key: 'r8d2470', cn: '无畏魄', table: mr8d2470.R8D2470, of: mr8d2470.r8d2470Of, line: mr8d2470.r8d2470Line, level: mr8d2470.r8d2470Level, is: mr8d2470.isR8D2470, ids: mr8d2470.r8d2470Ids },
  { key: 'r8d2471', cn: '大胆魄', table: mr8d2471.R8D2471, of: mr8d2471.r8d2471Of, line: mr8d2471.r8d2471Line, level: mr8d2471.r8d2471Level, is: mr8d2471.isR8D2471, ids: mr8d2471.r8d2471Ids },
  { key: 'r8d2472', cn: '豪爽魄', table: mr8d2472.R8D2472, of: mr8d2472.r8d2472Of, line: mr8d2472.r8d2472Line, level: mr8d2472.r8d2472Level, is: mr8d2472.isR8D2472, ids: mr8d2472.r8d2472Ids },
  { key: 'r8d2473', cn: '豪迈魄', table: mr8d2473.R8D2473, of: mr8d2473.r8d2473Of, line: mr8d2473.r8d2473Line, level: mr8d2473.r8d2473Level, is: mr8d2473.isR8D2473, ids: mr8d2473.r8d2473Ids },
  { key: 'r8d2474', cn: '粗犷魄', table: mr8d2474.R8D2474, of: mr8d2474.r8d2474Of, line: mr8d2474.r8d2474Line, level: mr8d2474.r8d2474Level, is: mr8d2474.isR8D2474, ids: mr8d2474.r8d2474Ids },
  { key: 'r8d2475', cn: '豪放魄', table: mr8d2475.R8D2475, of: mr8d2475.r8d2475Of, line: mr8d2475.r8d2475Line, level: mr8d2475.r8d2475Level, is: mr8d2475.isR8D2475, ids: mr8d2475.r8d2475Ids },
  { key: 'r8d2476', cn: '直率魄', table: mr8d2476.R8D2476, of: mr8d2476.r8d2476Of, line: mr8d2476.r8d2476Line, level: mr8d2476.r8d2476Level, is: mr8d2476.isR8D2476, ids: mr8d2476.r8d2476Ids },
  { key: 'r8d2477', cn: '坦率魄', table: mr8d2477.R8D2477, of: mr8d2477.r8d2477Of, line: mr8d2477.r8d2477Line, level: mr8d2477.r8d2477Level, is: mr8d2477.isR8D2477, ids: mr8d2477.r8d2477Ids },
  { key: 'r8d2478', cn: '真诚魄', table: mr8d2478.R8D2478, of: mr8d2478.r8d2478Of, line: mr8d2478.r8d2478Line, level: mr8d2478.r8d2478Level, is: mr8d2478.isR8D2478, ids: mr8d2478.r8d2478Ids },
  { key: 'r8d2479', cn: '细腻魄', table: mr8d2479.R8D2479, of: mr8d2479.r8d2479Of, line: mr8d2479.r8d2479Line, level: mr8d2479.r8d2479Level, is: mr8d2479.isR8D2479, ids: mr8d2479.r8d2479Ids },
  { key: 'r8d2480', cn: '温柔魄', table: mr8d2480.R8D2480, of: mr8d2480.r8d2480Of, line: mr8d2480.r8d2480Line, level: mr8d2480.r8d2480Level, is: mr8d2480.isR8D2480, ids: mr8d2480.r8d2480Ids },
  { key: 'r8d2481', cn: '体贴魄', table: mr8d2481.R8D2481, of: mr8d2481.r8d2481Of, line: mr8d2481.r8d2481Line, level: mr8d2481.r8d2481Level, is: mr8d2481.isR8D2481, ids: mr8d2481.r8d2481Ids },
  { key: 'r8d2482', cn: '周到魄', table: mr8d2482.R8D2482, of: mr8d2482.r8d2482Of, line: mr8d2482.r8d2482Line, level: mr8d2482.r8d2482Level, is: mr8d2482.isR8D2482, ids: mr8d2482.r8d2482Ids },
  { key: 'r8d2483', cn: '勤俭魄', table: mr8d2483.R8D2483, of: mr8d2483.r8d2483Of, line: mr8d2483.r8d2483Line, level: mr8d2483.r8d2483Level, is: mr8d2483.isR8D2483, ids: mr8d2483.r8d2483Ids },
  { key: 'r8d2484', cn: '朴素魄', table: mr8d2484.R8D2484, of: mr8d2484.r8d2484Of, line: mr8d2484.r8d2484Line, level: mr8d2484.r8d2484Level, is: mr8d2484.isR8D2484, ids: mr8d2484.r8d2484Ids },
  { key: 'r8d2485', cn: '节俭魄', table: mr8d2485.R8D2485, of: mr8d2485.r8d2485Of, line: mr8d2485.r8d2485Line, level: mr8d2485.r8d2485Level, is: mr8d2485.isR8D2485, ids: mr8d2485.r8d2485Ids },
  { key: 'r8d2486', cn: '节约魄', table: mr8d2486.R8D2486, of: mr8d2486.r8d2486Of, line: mr8d2486.r8d2486Line, level: mr8d2486.r8d2486Level, is: mr8d2486.isR8D2486, ids: mr8d2486.r8d2486Ids },
  { key: 'r8d2487', cn: '廉洁魄', table: mr8d2487.R8D2487, of: mr8d2487.r8d2487Of, line: mr8d2487.r8d2487Line, level: mr8d2487.r8d2487Level, is: mr8d2487.isR8D2487, ids: mr8d2487.r8d2487Ids },
  { key: 'r8d2488', cn: '清白魄', table: mr8d2488.R8D2488, of: mr8d2488.r8d2488Of, line: mr8d2488.r8d2488Line, level: mr8d2488.r8d2488Level, is: mr8d2488.isR8D2488, ids: mr8d2488.r8d2488Ids },
  { key: 'r8d2489', cn: '守信魄', table: mr8d2489.R8D2489, of: mr8d2489.r8d2489Of, line: mr8d2489.r8d2489Line, level: mr8d2489.r8d2489Level, is: mr8d2489.isR8D2489, ids: mr8d2489.r8d2489Ids },
  { key: 'r8d2490', cn: '守时魄', table: mr8d2490.R8D2490, of: mr8d2490.r8d2490Of, line: mr8d2490.r8d2490Line, level: mr8d2490.r8d2490Level, is: mr8d2490.isR8D2490, ids: mr8d2490.r8d2490Ids },
  { key: 'r8d2491', cn: '负责魄', table: mr8d2491.R8D2491, of: mr8d2491.r8d2491Of, line: mr8d2491.r8d2491Line, level: mr8d2491.r8d2491Level, is: mr8d2491.isR8D2491, ids: mr8d2491.r8d2491Ids },
  { key: 'r8d2492', cn: '担当魄', table: mr8d2492.R8D2492, of: mr8d2492.r8d2492Of, line: mr8d2492.r8d2492Line, level: mr8d2492.r8d2492Level, is: mr8d2492.isR8D2492, ids: mr8d2492.r8d2492Ids },
  { key: 'r8d2493', cn: '无私魄', table: mr8d2493.R8D2493, of: mr8d2493.r8d2493Of, line: mr8d2493.r8d2493Line, level: mr8d2493.r8d2493Level, is: mr8d2493.isR8D2493, ids: mr8d2493.r8d2493Ids },
  { key: 'r8d2494', cn: '慷慨魄', table: mr8d2494.R8D2494, of: mr8d2494.r8d2494Of, line: mr8d2494.r8d2494Line, level: mr8d2494.r8d2494Level, is: mr8d2494.isR8D2494, ids: mr8d2494.r8d2494Ids },
  { key: 'r8d2495', cn: '大方魄', table: mr8d2495.R8D2495, of: mr8d2495.r8d2495Of, line: mr8d2495.r8d2495Line, level: mr8d2495.r8d2495Level, is: mr8d2495.isR8D2495, ids: mr8d2495.r8d2495Ids },
  { key: 'r8d2496', cn: '专心魄', table: mr8d2496.R8D2496, of: mr8d2496.r8d2496Of, line: mr8d2496.r8d2496Line, level: mr8d2496.r8d2496Level, is: mr8d2496.isR8D2496, ids: mr8d2496.r8d2496Ids },
  { key: 'r8d2497', cn: '恒心魄', table: mr8d2497.R8D2497, of: mr8d2497.r8d2497Of, line: mr8d2497.r8d2497Line, level: mr8d2497.r8d2497Level, is: mr8d2497.isR8D2497, ids: mr8d2497.r8d2497Ids },
  { key: 'r8d2498', cn: '毅力魄', table: mr8d2498.R8D2498, of: mr8d2498.r8d2498Of, line: mr8d2498.r8d2498Line, level: mr8d2498.r8d2498Level, is: mr8d2498.isR8D2498, ids: mr8d2498.r8d2498Ids },
  { key: 'r8d2499', cn: '机智魄', table: mr8d2499.R8D2499, of: mr8d2499.r8d2499Of, line: mr8d2499.r8d2499Line, level: mr8d2499.r8d2499Level, is: mr8d2499.isR8D2499, ids: mr8d2499.r8d2499Ids },
  { key: 'r8d2500', cn: '灵巧魄', table: mr8d2500.R8D2500, of: mr8d2500.r8d2500Of, line: mr8d2500.r8d2500Line, level: mr8d2500.r8d2500Level, is: mr8d2500.isR8D2500, ids: mr8d2500.r8d2500Ids },
  { key: 'r8d2501', cn: '聪慧锐', table: mr8d2501.R8D2501, of: mr8d2501.r8d2501Of, line: mr8d2501.r8d2501Line, level: mr8d2501.r8d2501Level, is: mr8d2501.isR8D2501, ids: mr8d2501.r8d2501Ids },
  { key: 'r8d2502', cn: '睿智锐', table: mr8d2502.R8D2502, of: mr8d2502.r8d2502Of, line: mr8d2502.r8d2502Line, level: mr8d2502.r8d2502Level, is: mr8d2502.isR8D2502, ids: mr8d2502.r8d2502Ids },
  { key: 'r8d2503', cn: '机敏锐', table: mr8d2503.R8D2503, of: mr8d2503.r8d2503Of, line: mr8d2503.r8d2503Line, level: mr8d2503.r8d2503Level, is: mr8d2503.isR8D2503, ids: mr8d2503.r8d2503Ids },
  { key: 'r8d2504', cn: '伶俐锐', table: mr8d2504.R8D2504, of: mr8d2504.r8d2504Of, line: mr8d2504.r8d2504Line, level: mr8d2504.r8d2504Level, is: mr8d2504.isR8D2504, ids: mr8d2504.r8d2504Ids },
  { key: 'r8d2505', cn: '敏锐锐', table: mr8d2505.R8D2505, of: mr8d2505.r8d2505Of, line: mr8d2505.r8d2505Line, level: mr8d2505.r8d2505Level, is: mr8d2505.isR8D2505, ids: mr8d2505.r8d2505Ids },
  { key: 'r8d2506', cn: '果敢锐', table: mr8d2506.R8D2506, of: mr8d2506.r8d2506Of, line: mr8d2506.r8d2506Line, level: mr8d2506.r8d2506Level, is: mr8d2506.isR8D2506, ids: mr8d2506.r8d2506Ids },
  { key: 'r8d2507', cn: '坚毅锐', table: mr8d2507.R8D2507, of: mr8d2507.r8d2507Of, line: mr8d2507.r8d2507Line, level: mr8d2507.r8d2507Level, is: mr8d2507.isR8D2507, ids: mr8d2507.r8d2507Ids },
  { key: 'r8d2508', cn: '沉稳锐', table: mr8d2508.R8D2508, of: mr8d2508.r8d2508Of, line: mr8d2508.r8d2508Line, level: mr8d2508.r8d2508Level, is: mr8d2508.isR8D2508, ids: mr8d2508.r8d2508Ids },
  { key: 'r8d2509', cn: '沉着锐', table: mr8d2509.R8D2509, of: mr8d2509.r8d2509Of, line: mr8d2509.r8d2509Line, level: mr8d2509.r8d2509Level, is: mr8d2509.isR8D2509, ids: mr8d2509.r8d2509Ids },
  { key: 'r8d2510', cn: '冷静锐', table: mr8d2510.R8D2510, of: mr8d2510.r8d2510Of, line: mr8d2510.r8d2510Line, level: mr8d2510.r8d2510Level, is: mr8d2510.isR8D2510, ids: mr8d2510.r8d2510Ids },
  { key: 'r8d2511', cn: '从容锐', table: mr8d2511.R8D2511, of: mr8d2511.r8d2511Of, line: mr8d2511.r8d2511Line, level: mr8d2511.r8d2511Level, is: mr8d2511.isR8D2511, ids: mr8d2511.r8d2511Ids },
  { key: 'r8d2512', cn: '镇定锐', table: mr8d2512.R8D2512, of: mr8d2512.r8d2512Of, line: mr8d2512.r8d2512Line, level: mr8d2512.r8d2512Level, is: mr8d2512.isR8D2512, ids: mr8d2512.r8d2512Ids },
  { key: 'r8d2513', cn: '果断锐', table: mr8d2513.R8D2513, of: mr8d2513.r8d2513Of, line: mr8d2513.r8d2513Line, level: mr8d2513.r8d2513Level, is: mr8d2513.isR8D2513, ids: mr8d2513.r8d2513Ids },
  { key: 'r8d2514', cn: '决绝锐', table: mr8d2514.R8D2514, of: mr8d2514.r8d2514Of, line: mr8d2514.r8d2514Line, level: mr8d2514.r8d2514Level, is: mr8d2514.isR8D2514, ids: mr8d2514.r8d2514Ids },
  { key: 'r8d2515', cn: '刚强锐', table: mr8d2515.R8D2515, of: mr8d2515.r8d2515Of, line: mr8d2515.r8d2515Line, level: mr8d2515.r8d2515Level, is: mr8d2515.isR8D2515, ids: mr8d2515.r8d2515Ids },
  { key: 'r8d2516', cn: '倔强锐', table: mr8d2516.R8D2516, of: mr8d2516.r8d2516Of, line: mr8d2516.r8d2516Line, level: mr8d2516.r8d2516Level, is: mr8d2516.isR8D2516, ids: mr8d2516.r8d2516Ids },
  { key: 'r8d2517', cn: '执着锐', table: mr8d2517.R8D2517, of: mr8d2517.r8d2517Of, line: mr8d2517.r8d2517Line, level: mr8d2517.r8d2517Level, is: mr8d2517.isR8D2517, ids: mr8d2517.r8d2517Ids },
  { key: 'r8d2518', cn: '勤勉锐', table: mr8d2518.R8D2518, of: mr8d2518.r8d2518Of, line: mr8d2518.r8d2518Line, level: mr8d2518.r8d2518Level, is: mr8d2518.isR8D2518, ids: mr8d2518.r8d2518Ids },
  { key: 'r8d2519', cn: '勤快锐', table: mr8d2519.R8D2519, of: mr8d2519.r8d2519Of, line: mr8d2519.r8d2519Line, level: mr8d2519.r8d2519Level, is: mr8d2519.isR8D2519, ids: mr8d2519.r8d2519Ids },
  { key: 'r8d2520', cn: '刻苦锐', table: mr8d2520.R8D2520, of: mr8d2520.r8d2520Of, line: mr8d2520.r8d2520Line, level: mr8d2520.r8d2520Level, is: mr8d2520.isR8D2520, ids: mr8d2520.r8d2520Ids },
  { key: 'r8d2521', cn: '认真锐', table: mr8d2521.R8D2521, of: mr8d2521.r8d2521Of, line: mr8d2521.r8d2521Line, level: mr8d2521.r8d2521Level, is: mr8d2521.isR8D2521, ids: mr8d2521.r8d2521Ids },
  { key: 'r8d2522', cn: '严谨锐', table: mr8d2522.R8D2522, of: mr8d2522.r8d2522Of, line: mr8d2522.r8d2522Line, level: mr8d2522.r8d2522Level, is: mr8d2522.isR8D2522, ids: mr8d2522.r8d2522Ids },
  { key: 'r8d2523', cn: '细致锐', table: mr8d2523.R8D2523, of: mr8d2523.r8d2523Of, line: mr8d2523.r8d2523Line, level: mr8d2523.r8d2523Level, is: mr8d2523.isR8D2523, ids: mr8d2523.r8d2523Ids },
  { key: 'r8d2524', cn: '细心锐', table: mr8d2524.R8D2524, of: mr8d2524.r8d2524Of, line: mr8d2524.r8d2524Line, level: mr8d2524.r8d2524Level, is: mr8d2524.isR8D2524, ids: mr8d2524.r8d2524Ids },
  { key: 'r8d2525', cn: '耐心锐', table: mr8d2525.R8D2525, of: mr8d2525.r8d2525Of, line: mr8d2525.r8d2525Line, level: mr8d2525.r8d2525Level, is: mr8d2525.isR8D2525, ids: mr8d2525.r8d2525Ids },
  { key: 'r8d2526', cn: '踏实锐', table: mr8d2526.R8D2526, of: mr8d2526.r8d2526Of, line: mr8d2526.r8d2526Line, level: mr8d2526.r8d2526Level, is: mr8d2526.isR8D2526, ids: mr8d2526.r8d2526Ids },
  { key: 'r8d2527', cn: '稳重锐', table: mr8d2527.R8D2527, of: mr8d2527.r8d2527Of, line: mr8d2527.r8d2527Line, level: mr8d2527.r8d2527Level, is: mr8d2527.isR8D2527, ids: mr8d2527.r8d2527Ids },
  { key: 'r8d2528', cn: '老实锐', table: mr8d2528.R8D2528, of: mr8d2528.r8d2528Of, line: mr8d2528.r8d2528Line, level: mr8d2528.r8d2528Level, is: mr8d2528.isR8D2528, ids: mr8d2528.r8d2528Ids },
  { key: 'r8d2529', cn: '忠厚锐', table: mr8d2529.R8D2529, of: mr8d2529.r8d2529Of, line: mr8d2529.r8d2529Line, level: mr8d2529.r8d2529Level, is: mr8d2529.isR8D2529, ids: mr8d2529.r8d2529Ids },
  { key: 'r8d2530', cn: '诚恳锐', table: mr8d2530.R8D2530, of: mr8d2530.r8d2530Of, line: mr8d2530.r8d2530Line, level: mr8d2530.r8d2530Level, is: mr8d2530.isR8D2530, ids: mr8d2530.r8d2530Ids },
  { key: 'r8d2531', cn: '热忱锐', table: mr8d2531.R8D2531, of: mr8d2531.r8d2531Of, line: mr8d2531.r8d2531Line, level: mr8d2531.r8d2531Level, is: mr8d2531.isR8D2531, ids: mr8d2531.r8d2531Ids },
  { key: 'r8d2532', cn: '热情锐', table: mr8d2532.R8D2532, of: mr8d2532.r8d2532Of, line: mr8d2532.r8d2532Line, level: mr8d2532.r8d2532Level, is: mr8d2532.isR8D2532, ids: mr8d2532.r8d2532Ids },
  { key: 'r8d2533', cn: '开朗锐', table: mr8d2533.R8D2533, of: mr8d2533.r8d2533Of, line: mr8d2533.r8d2533Line, level: mr8d2533.r8d2533Level, is: mr8d2533.isR8D2533, ids: mr8d2533.r8d2533Ids },
  { key: 'r8d2534', cn: '乐观锐', table: mr8d2534.R8D2534, of: mr8d2534.r8d2534Of, line: mr8d2534.r8d2534Line, level: mr8d2534.r8d2534Level, is: mr8d2534.isR8D2534, ids: mr8d2534.r8d2534Ids },
  { key: 'r8d2535', cn: '豁达锐', table: mr8d2535.R8D2535, of: mr8d2535.r8d2535Of, line: mr8d2535.r8d2535Line, level: mr8d2535.r8d2535Level, is: mr8d2535.isR8D2535, ids: mr8d2535.r8d2535Ids },
  { key: 'r8d2536', cn: '大度锐', table: mr8d2536.R8D2536, of: mr8d2536.r8d2536Of, line: mr8d2536.r8d2536Line, level: mr8d2536.r8d2536Level, is: mr8d2536.isR8D2536, ids: mr8d2536.r8d2536Ids },
  { key: 'r8d2537', cn: '宽容锐', table: mr8d2537.R8D2537, of: mr8d2537.r8d2537Of, line: mr8d2537.r8d2537Line, level: mr8d2537.r8d2537Level, is: mr8d2537.isR8D2537, ids: mr8d2537.r8d2537Ids },
  { key: 'r8d2538', cn: '和善锐', table: mr8d2538.R8D2538, of: mr8d2538.r8d2538Of, line: mr8d2538.r8d2538Line, level: mr8d2538.r8d2538Level, is: mr8d2538.isR8D2538, ids: mr8d2538.r8d2538Ids },
  { key: 'r8d2539', cn: '温和锐', table: mr8d2539.R8D2539, of: mr8d2539.r8d2539Of, line: mr8d2539.r8d2539Line, level: mr8d2539.r8d2539Level, is: mr8d2539.isR8D2539, ids: mr8d2539.r8d2539Ids },
  { key: 'r8d2540', cn: '亲切锐', table: mr8d2540.R8D2540, of: mr8d2540.r8d2540Of, line: mr8d2540.r8d2540Line, level: mr8d2540.r8d2540Level, is: mr8d2540.isR8D2540, ids: mr8d2540.r8d2540Ids },
  { key: 'r8d2541', cn: '谦逊锐', table: mr8d2541.R8D2541, of: mr8d2541.r8d2541Of, line: mr8d2541.r8d2541Line, level: mr8d2541.r8d2541Level, is: mr8d2541.isR8D2541, ids: mr8d2541.r8d2541Ids },
  { key: 'r8d2542', cn: '虚心锐', table: mr8d2542.R8D2542, of: mr8d2542.r8d2542Of, line: mr8d2542.r8d2542Line, level: mr8d2542.r8d2542Level, is: mr8d2542.isR8D2542, ids: mr8d2542.r8d2542Ids },
  { key: 'r8d2543', cn: '谨慎锐', table: mr8d2543.R8D2543, of: mr8d2543.r8d2543Of, line: mr8d2543.r8d2543Line, level: mr8d2543.r8d2543Level, is: mr8d2543.isR8D2543, ids: mr8d2543.r8d2543Ids },
  { key: 'r8d2544', cn: '小心锐', table: mr8d2544.R8D2544, of: mr8d2544.r8d2544Of, line: mr8d2544.r8d2544Line, level: mr8d2544.r8d2544Level, is: mr8d2544.isR8D2544, ids: mr8d2544.r8d2544Ids },
  { key: 'r8d2545', cn: '警觉锐', table: mr8d2545.R8D2545, of: mr8d2545.r8d2545Of, line: mr8d2545.r8d2545Line, level: mr8d2545.r8d2545Level, is: mr8d2545.isR8D2545, ids: mr8d2545.r8d2545Ids },
  { key: 'r8d2546', cn: '机警锐', table: mr8d2546.R8D2546, of: mr8d2546.r8d2546Of, line: mr8d2546.r8d2546Line, level: mr8d2546.r8d2546Level, is: mr8d2546.isR8D2546, ids: mr8d2546.r8d2546Ids },
  { key: 'r8d2547', cn: '精明锐', table: mr8d2547.R8D2547, of: mr8d2547.r8d2547Of, line: mr8d2547.r8d2547Line, level: mr8d2547.r8d2547Level, is: mr8d2547.isR8D2547, ids: mr8d2547.r8d2547Ids },
  { key: 'r8d2548', cn: '老练锐', table: mr8d2548.R8D2548, of: mr8d2548.r8d2548Of, line: mr8d2548.r8d2548Line, level: mr8d2548.r8d2548Level, is: mr8d2548.isR8D2548, ids: mr8d2548.r8d2548Ids },
  { key: 'r8d2549', cn: '圆滑锐', table: mr8d2549.R8D2549, of: mr8d2549.r8d2549Of, line: mr8d2549.r8d2549Line, level: mr8d2549.r8d2549Level, is: mr8d2549.isR8D2549, ids: mr8d2549.r8d2549Ids },
  { key: 'r8d2550', cn: '世故锐', table: mr8d2550.R8D2550, of: mr8d2550.r8d2550Of, line: mr8d2550.r8d2550Line, level: mr8d2550.r8d2550Level, is: mr8d2550.isR8D2550, ids: mr8d2550.r8d2550Ids },
  { key: 'r8d2551', cn: '正直锐', table: mr8d2551.R8D2551, of: mr8d2551.r8d2551Of, line: mr8d2551.r8d2551Line, level: mr8d2551.r8d2551Level, is: mr8d2551.isR8D2551, ids: mr8d2551.r8d2551Ids },
  { key: 'r8d2552', cn: '耿直锐', table: mr8d2552.R8D2552, of: mr8d2552.r8d2552Of, line: mr8d2552.r8d2552Line, level: mr8d2552.r8d2552Level, is: mr8d2552.isR8D2552, ids: mr8d2552.r8d2552Ids },
  { key: 'r8d2553', cn: '刚直锐', table: mr8d2553.R8D2553, of: mr8d2553.r8d2553Of, line: mr8d2553.r8d2553Line, level: mr8d2553.r8d2553Level, is: mr8d2553.isR8D2553, ids: mr8d2553.r8d2553Ids },
  { key: 'r8d2554', cn: '仗义锐', table: mr8d2554.R8D2554, of: mr8d2554.r8d2554Of, line: mr8d2554.r8d2554Line, level: mr8d2554.r8d2554Level, is: mr8d2554.isR8D2554, ids: mr8d2554.r8d2554Ids },
  { key: 'r8d2555', cn: '侠义锐', table: mr8d2555.R8D2555, of: mr8d2555.r8d2555Of, line: mr8d2555.r8d2555Line, level: mr8d2555.r8d2555Level, is: mr8d2555.isR8D2555, ids: mr8d2555.r8d2555Ids },
  { key: 'r8d2556', cn: '仁厚锐', table: mr8d2556.R8D2556, of: mr8d2556.r8d2556Of, line: mr8d2556.r8d2556Line, level: mr8d2556.r8d2556Level, is: mr8d2556.isR8D2556, ids: mr8d2556.r8d2556Ids },
  { key: 'r8d2557', cn: '慈悲锐', table: mr8d2557.R8D2557, of: mr8d2557.r8d2557Of, line: mr8d2557.r8d2557Line, level: mr8d2557.r8d2557Level, is: mr8d2557.isR8D2557, ids: mr8d2557.r8d2557Ids },
  { key: 'r8d2558', cn: '善良锐', table: mr8d2558.R8D2558, of: mr8d2558.r8d2558Of, line: mr8d2558.r8d2558Line, level: mr8d2558.r8d2558Level, is: mr8d2558.isR8D2558, ids: mr8d2558.r8d2558Ids },
  { key: 'r8d2559', cn: '纯真锐', table: mr8d2559.R8D2559, of: mr8d2559.r8d2559Of, line: mr8d2559.r8d2559Line, level: mr8d2559.r8d2559Level, is: mr8d2559.isR8D2559, ids: mr8d2559.r8d2559Ids },
  { key: 'r8d2560', cn: '朴实锐', table: mr8d2560.R8D2560, of: mr8d2560.r8d2560Of, line: mr8d2560.r8d2560Line, level: mr8d2560.r8d2560Level, is: mr8d2560.isR8D2560, ids: mr8d2560.r8d2560Ids },
  { key: 'r8d2561', cn: '幽默锐', table: mr8d2561.R8D2561, of: mr8d2561.r8d2561Of, line: mr8d2561.r8d2561Line, level: mr8d2561.r8d2561Level, is: mr8d2561.isR8D2561, ids: mr8d2561.r8d2561Ids },
  { key: 'r8d2562', cn: '诙谐锐', table: mr8d2562.R8D2562, of: mr8d2562.r8d2562Of, line: mr8d2562.r8d2562Line, level: mr8d2562.r8d2562Level, is: mr8d2562.isR8D2562, ids: mr8d2562.r8d2562Ids },
  { key: 'r8d2563', cn: '风趣锐', table: mr8d2563.R8D2563, of: mr8d2563.r8d2563Of, line: mr8d2563.r8d2563Line, level: mr8d2563.r8d2563Level, is: mr8d2563.isR8D2563, ids: mr8d2563.r8d2563Ids },
  { key: 'r8d2564', cn: '滑稽锐', table: mr8d2564.R8D2564, of: mr8d2564.r8d2564Of, line: mr8d2564.r8d2564Line, level: mr8d2564.r8d2564Level, is: mr8d2564.isR8D2564, ids: mr8d2564.r8d2564Ids },
  { key: 'r8d2565', cn: '自信锐', table: mr8d2565.R8D2565, of: mr8d2565.r8d2565Of, line: mr8d2565.r8d2565Line, level: mr8d2565.r8d2565Level, is: mr8d2565.isR8D2565, ids: mr8d2565.r8d2565Ids },
  { key: 'r8d2566', cn: '自强锐', table: mr8d2566.R8D2566, of: mr8d2566.r8d2566Of, line: mr8d2566.r8d2566Line, level: mr8d2566.r8d2566Level, is: mr8d2566.isR8D2566, ids: mr8d2566.r8d2566Ids },
  { key: 'r8d2567', cn: '自立锐', table: mr8d2567.R8D2567, of: mr8d2567.r8d2567Of, line: mr8d2567.r8d2567Line, level: mr8d2567.r8d2567Level, is: mr8d2567.isR8D2567, ids: mr8d2567.r8d2567Ids },
  { key: 'r8d2568', cn: '勇猛锐', table: mr8d2568.R8D2568, of: mr8d2568.r8d2568Of, line: mr8d2568.r8d2568Line, level: mr8d2568.r8d2568Level, is: mr8d2568.isR8D2568, ids: mr8d2568.r8d2568Ids },
  { key: 'r8d2569', cn: '英勇锐', table: mr8d2569.R8D2569, of: mr8d2569.r8d2569Of, line: mr8d2569.r8d2569Line, level: mr8d2569.r8d2569Level, is: mr8d2569.isR8D2569, ids: mr8d2569.r8d2569Ids },
  { key: 'r8d2570', cn: '无畏锐', table: mr8d2570.R8D2570, of: mr8d2570.r8d2570Of, line: mr8d2570.r8d2570Line, level: mr8d2570.r8d2570Level, is: mr8d2570.isR8D2570, ids: mr8d2570.r8d2570Ids },
  { key: 'r8d2571', cn: '大胆锐', table: mr8d2571.R8D2571, of: mr8d2571.r8d2571Of, line: mr8d2571.r8d2571Line, level: mr8d2571.r8d2571Level, is: mr8d2571.isR8D2571, ids: mr8d2571.r8d2571Ids },
  { key: 'r8d2572', cn: '豪爽锐', table: mr8d2572.R8D2572, of: mr8d2572.r8d2572Of, line: mr8d2572.r8d2572Line, level: mr8d2572.r8d2572Level, is: mr8d2572.isR8D2572, ids: mr8d2572.r8d2572Ids },
  { key: 'r8d2573', cn: '豪迈锐', table: mr8d2573.R8D2573, of: mr8d2573.r8d2573Of, line: mr8d2573.r8d2573Line, level: mr8d2573.r8d2573Level, is: mr8d2573.isR8D2573, ids: mr8d2573.r8d2573Ids },
  { key: 'r8d2574', cn: '粗犷锐', table: mr8d2574.R8D2574, of: mr8d2574.r8d2574Of, line: mr8d2574.r8d2574Line, level: mr8d2574.r8d2574Level, is: mr8d2574.isR8D2574, ids: mr8d2574.r8d2574Ids },
  { key: 'r8d2575', cn: '豪放锐', table: mr8d2575.R8D2575, of: mr8d2575.r8d2575Of, line: mr8d2575.r8d2575Line, level: mr8d2575.r8d2575Level, is: mr8d2575.isR8D2575, ids: mr8d2575.r8d2575Ids },
  { key: 'r8d2576', cn: '直率锐', table: mr8d2576.R8D2576, of: mr8d2576.r8d2576Of, line: mr8d2576.r8d2576Line, level: mr8d2576.r8d2576Level, is: mr8d2576.isR8D2576, ids: mr8d2576.r8d2576Ids },
  { key: 'r8d2577', cn: '坦率锐', table: mr8d2577.R8D2577, of: mr8d2577.r8d2577Of, line: mr8d2577.r8d2577Line, level: mr8d2577.r8d2577Level, is: mr8d2577.isR8D2577, ids: mr8d2577.r8d2577Ids },
  { key: 'r8d2578', cn: '真诚锐', table: mr8d2578.R8D2578, of: mr8d2578.r8d2578Of, line: mr8d2578.r8d2578Line, level: mr8d2578.r8d2578Level, is: mr8d2578.isR8D2578, ids: mr8d2578.r8d2578Ids },
  { key: 'r8d2579', cn: '细腻锐', table: mr8d2579.R8D2579, of: mr8d2579.r8d2579Of, line: mr8d2579.r8d2579Line, level: mr8d2579.r8d2579Level, is: mr8d2579.isR8D2579, ids: mr8d2579.r8d2579Ids },
  { key: 'r8d2580', cn: '温柔锐', table: mr8d2580.R8D2580, of: mr8d2580.r8d2580Of, line: mr8d2580.r8d2580Line, level: mr8d2580.r8d2580Level, is: mr8d2580.isR8D2580, ids: mr8d2580.r8d2580Ids },
  { key: 'r8d2581', cn: '体贴锐', table: mr8d2581.R8D2581, of: mr8d2581.r8d2581Of, line: mr8d2581.r8d2581Line, level: mr8d2581.r8d2581Level, is: mr8d2581.isR8D2581, ids: mr8d2581.r8d2581Ids },
  { key: 'r8d2582', cn: '周到锐', table: mr8d2582.R8D2582, of: mr8d2582.r8d2582Of, line: mr8d2582.r8d2582Line, level: mr8d2582.r8d2582Level, is: mr8d2582.isR8D2582, ids: mr8d2582.r8d2582Ids },
  { key: 'r8d2583', cn: '勤俭锐', table: mr8d2583.R8D2583, of: mr8d2583.r8d2583Of, line: mr8d2583.r8d2583Line, level: mr8d2583.r8d2583Level, is: mr8d2583.isR8D2583, ids: mr8d2583.r8d2583Ids },
  { key: 'r8d2584', cn: '朴素锐', table: mr8d2584.R8D2584, of: mr8d2584.r8d2584Of, line: mr8d2584.r8d2584Line, level: mr8d2584.r8d2584Level, is: mr8d2584.isR8D2584, ids: mr8d2584.r8d2584Ids },
  { key: 'r8d2585', cn: '节俭锐', table: mr8d2585.R8D2585, of: mr8d2585.r8d2585Of, line: mr8d2585.r8d2585Line, level: mr8d2585.r8d2585Level, is: mr8d2585.isR8D2585, ids: mr8d2585.r8d2585Ids },
  { key: 'r8d2586', cn: '节约锐', table: mr8d2586.R8D2586, of: mr8d2586.r8d2586Of, line: mr8d2586.r8d2586Line, level: mr8d2586.r8d2586Level, is: mr8d2586.isR8D2586, ids: mr8d2586.r8d2586Ids },
  { key: 'r8d2587', cn: '廉洁锐', table: mr8d2587.R8D2587, of: mr8d2587.r8d2587Of, line: mr8d2587.r8d2587Line, level: mr8d2587.r8d2587Level, is: mr8d2587.isR8D2587, ids: mr8d2587.r8d2587Ids },
  { key: 'r8d2588', cn: '清白锐', table: mr8d2588.R8D2588, of: mr8d2588.r8d2588Of, line: mr8d2588.r8d2588Line, level: mr8d2588.r8d2588Level, is: mr8d2588.isR8D2588, ids: mr8d2588.r8d2588Ids },
  { key: 'r8d2589', cn: '守信锐', table: mr8d2589.R8D2589, of: mr8d2589.r8d2589Of, line: mr8d2589.r8d2589Line, level: mr8d2589.r8d2589Level, is: mr8d2589.isR8D2589, ids: mr8d2589.r8d2589Ids },
  { key: 'r8d2590', cn: '守时锐', table: mr8d2590.R8D2590, of: mr8d2590.r8d2590Of, line: mr8d2590.r8d2590Line, level: mr8d2590.r8d2590Level, is: mr8d2590.isR8D2590, ids: mr8d2590.r8d2590Ids },
  { key: 'r8d2591', cn: '负责锐', table: mr8d2591.R8D2591, of: mr8d2591.r8d2591Of, line: mr8d2591.r8d2591Line, level: mr8d2591.r8d2591Level, is: mr8d2591.isR8D2591, ids: mr8d2591.r8d2591Ids },
  { key: 'r8d2592', cn: '担当锐', table: mr8d2592.R8D2592, of: mr8d2592.r8d2592Of, line: mr8d2592.r8d2592Line, level: mr8d2592.r8d2592Level, is: mr8d2592.isR8D2592, ids: mr8d2592.r8d2592Ids },
  { key: 'r8d2593', cn: '无私锐', table: mr8d2593.R8D2593, of: mr8d2593.r8d2593Of, line: mr8d2593.r8d2593Line, level: mr8d2593.r8d2593Level, is: mr8d2593.isR8D2593, ids: mr8d2593.r8d2593Ids },
  { key: 'r8d2594', cn: '慷慨锐', table: mr8d2594.R8D2594, of: mr8d2594.r8d2594Of, line: mr8d2594.r8d2594Line, level: mr8d2594.r8d2594Level, is: mr8d2594.isR8D2594, ids: mr8d2594.r8d2594Ids },
  { key: 'r8d2595', cn: '大方锐', table: mr8d2595.R8D2595, of: mr8d2595.r8d2595Of, line: mr8d2595.r8d2595Line, level: mr8d2595.r8d2595Level, is: mr8d2595.isR8D2595, ids: mr8d2595.r8d2595Ids },
  { key: 'r8d2596', cn: '专心锐', table: mr8d2596.R8D2596, of: mr8d2596.r8d2596Of, line: mr8d2596.r8d2596Line, level: mr8d2596.r8d2596Level, is: mr8d2596.isR8D2596, ids: mr8d2596.r8d2596Ids },
  { key: 'r8d2597', cn: '恒心锐', table: mr8d2597.R8D2597, of: mr8d2597.r8d2597Of, line: mr8d2597.r8d2597Line, level: mr8d2597.r8d2597Level, is: mr8d2597.isR8D2597, ids: mr8d2597.r8d2597Ids },
  { key: 'r8d2598', cn: '毅力锐', table: mr8d2598.R8D2598, of: mr8d2598.r8d2598Of, line: mr8d2598.r8d2598Line, level: mr8d2598.r8d2598Level, is: mr8d2598.isR8D2598, ids: mr8d2598.r8d2598Ids },
  { key: 'r8d2599', cn: '机智锐', table: mr8d2599.R8D2599, of: mr8d2599.r8d2599Of, line: mr8d2599.r8d2599Line, level: mr8d2599.r8d2599Level, is: mr8d2599.isR8D2599, ids: mr8d2599.r8d2599Ids },
  { key: 'r8d2600', cn: '灵巧锐', table: mr8d2600.R8D2600, of: mr8d2600.r8d2600Of, line: mr8d2600.r8d2600Line, level: mr8d2600.r8d2600Level, is: mr8d2600.isR8D2600, ids: mr8d2600.r8d2600Ids },
  { key: 'r8d2601', cn: '聪慧韧', table: mr8d2601.R8D2601, of: mr8d2601.r8d2601Of, line: mr8d2601.r8d2601Line, level: mr8d2601.r8d2601Level, is: mr8d2601.isR8D2601, ids: mr8d2601.r8d2601Ids },
  { key: 'r8d2602', cn: '睿智韧', table: mr8d2602.R8D2602, of: mr8d2602.r8d2602Of, line: mr8d2602.r8d2602Line, level: mr8d2602.r8d2602Level, is: mr8d2602.isR8D2602, ids: mr8d2602.r8d2602Ids },
  { key: 'r8d2603', cn: '机敏韧', table: mr8d2603.R8D2603, of: mr8d2603.r8d2603Of, line: mr8d2603.r8d2603Line, level: mr8d2603.r8d2603Level, is: mr8d2603.isR8D2603, ids: mr8d2603.r8d2603Ids },
  { key: 'r8d2604', cn: '伶俐韧', table: mr8d2604.R8D2604, of: mr8d2604.r8d2604Of, line: mr8d2604.r8d2604Line, level: mr8d2604.r8d2604Level, is: mr8d2604.isR8D2604, ids: mr8d2604.r8d2604Ids },
  { key: 'r8d2605', cn: '敏锐韧', table: mr8d2605.R8D2605, of: mr8d2605.r8d2605Of, line: mr8d2605.r8d2605Line, level: mr8d2605.r8d2605Level, is: mr8d2605.isR8D2605, ids: mr8d2605.r8d2605Ids },
  { key: 'r8d2606', cn: '果敢韧', table: mr8d2606.R8D2606, of: mr8d2606.r8d2606Of, line: mr8d2606.r8d2606Line, level: mr8d2606.r8d2606Level, is: mr8d2606.isR8D2606, ids: mr8d2606.r8d2606Ids },
  { key: 'r8d2607', cn: '坚毅韧', table: mr8d2607.R8D2607, of: mr8d2607.r8d2607Of, line: mr8d2607.r8d2607Line, level: mr8d2607.r8d2607Level, is: mr8d2607.isR8D2607, ids: mr8d2607.r8d2607Ids },
  { key: 'r8d2608', cn: '沉稳韧', table: mr8d2608.R8D2608, of: mr8d2608.r8d2608Of, line: mr8d2608.r8d2608Line, level: mr8d2608.r8d2608Level, is: mr8d2608.isR8D2608, ids: mr8d2608.r8d2608Ids },
  { key: 'r8d2609', cn: '沉着韧', table: mr8d2609.R8D2609, of: mr8d2609.r8d2609Of, line: mr8d2609.r8d2609Line, level: mr8d2609.r8d2609Level, is: mr8d2609.isR8D2609, ids: mr8d2609.r8d2609Ids },
  { key: 'r8d2610', cn: '冷静韧', table: mr8d2610.R8D2610, of: mr8d2610.r8d2610Of, line: mr8d2610.r8d2610Line, level: mr8d2610.r8d2610Level, is: mr8d2610.isR8D2610, ids: mr8d2610.r8d2610Ids },
  { key: 'r8d2611', cn: '从容韧', table: mr8d2611.R8D2611, of: mr8d2611.r8d2611Of, line: mr8d2611.r8d2611Line, level: mr8d2611.r8d2611Level, is: mr8d2611.isR8D2611, ids: mr8d2611.r8d2611Ids },
  { key: 'r8d2612', cn: '镇定韧', table: mr8d2612.R8D2612, of: mr8d2612.r8d2612Of, line: mr8d2612.r8d2612Line, level: mr8d2612.r8d2612Level, is: mr8d2612.isR8D2612, ids: mr8d2612.r8d2612Ids },
  { key: 'r8d2613', cn: '果断韧', table: mr8d2613.R8D2613, of: mr8d2613.r8d2613Of, line: mr8d2613.r8d2613Line, level: mr8d2613.r8d2613Level, is: mr8d2613.isR8D2613, ids: mr8d2613.r8d2613Ids },
  { key: 'r8d2614', cn: '决绝韧', table: mr8d2614.R8D2614, of: mr8d2614.r8d2614Of, line: mr8d2614.r8d2614Line, level: mr8d2614.r8d2614Level, is: mr8d2614.isR8D2614, ids: mr8d2614.r8d2614Ids },
  { key: 'r8d2615', cn: '刚强韧', table: mr8d2615.R8D2615, of: mr8d2615.r8d2615Of, line: mr8d2615.r8d2615Line, level: mr8d2615.r8d2615Level, is: mr8d2615.isR8D2615, ids: mr8d2615.r8d2615Ids },
  { key: 'r8d2616', cn: '倔强韧', table: mr8d2616.R8D2616, of: mr8d2616.r8d2616Of, line: mr8d2616.r8d2616Line, level: mr8d2616.r8d2616Level, is: mr8d2616.isR8D2616, ids: mr8d2616.r8d2616Ids },
  { key: 'r8d2617', cn: '执着韧', table: mr8d2617.R8D2617, of: mr8d2617.r8d2617Of, line: mr8d2617.r8d2617Line, level: mr8d2617.r8d2617Level, is: mr8d2617.isR8D2617, ids: mr8d2617.r8d2617Ids },
  { key: 'r8d2618', cn: '勤勉韧', table: mr8d2618.R8D2618, of: mr8d2618.r8d2618Of, line: mr8d2618.r8d2618Line, level: mr8d2618.r8d2618Level, is: mr8d2618.isR8D2618, ids: mr8d2618.r8d2618Ids },
  { key: 'r8d2619', cn: '勤快韧', table: mr8d2619.R8D2619, of: mr8d2619.r8d2619Of, line: mr8d2619.r8d2619Line, level: mr8d2619.r8d2619Level, is: mr8d2619.isR8D2619, ids: mr8d2619.r8d2619Ids },
  { key: 'r8d2620', cn: '刻苦韧', table: mr8d2620.R8D2620, of: mr8d2620.r8d2620Of, line: mr8d2620.r8d2620Line, level: mr8d2620.r8d2620Level, is: mr8d2620.isR8D2620, ids: mr8d2620.r8d2620Ids },
  { key: 'r8d2621', cn: '认真韧', table: mr8d2621.R8D2621, of: mr8d2621.r8d2621Of, line: mr8d2621.r8d2621Line, level: mr8d2621.r8d2621Level, is: mr8d2621.isR8D2621, ids: mr8d2621.r8d2621Ids },
  { key: 'r8d2622', cn: '严谨韧', table: mr8d2622.R8D2622, of: mr8d2622.r8d2622Of, line: mr8d2622.r8d2622Line, level: mr8d2622.r8d2622Level, is: mr8d2622.isR8D2622, ids: mr8d2622.r8d2622Ids },
  { key: 'r8d2623', cn: '细致韧', table: mr8d2623.R8D2623, of: mr8d2623.r8d2623Of, line: mr8d2623.r8d2623Line, level: mr8d2623.r8d2623Level, is: mr8d2623.isR8D2623, ids: mr8d2623.r8d2623Ids },
  { key: 'r8d2624', cn: '细心韧', table: mr8d2624.R8D2624, of: mr8d2624.r8d2624Of, line: mr8d2624.r8d2624Line, level: mr8d2624.r8d2624Level, is: mr8d2624.isR8D2624, ids: mr8d2624.r8d2624Ids },
  { key: 'r8d2625', cn: '耐心韧', table: mr8d2625.R8D2625, of: mr8d2625.r8d2625Of, line: mr8d2625.r8d2625Line, level: mr8d2625.r8d2625Level, is: mr8d2625.isR8D2625, ids: mr8d2625.r8d2625Ids },
  { key: 'r8d2626', cn: '踏实韧', table: mr8d2626.R8D2626, of: mr8d2626.r8d2626Of, line: mr8d2626.r8d2626Line, level: mr8d2626.r8d2626Level, is: mr8d2626.isR8D2626, ids: mr8d2626.r8d2626Ids },
  { key: 'r8d2627', cn: '稳重韧', table: mr8d2627.R8D2627, of: mr8d2627.r8d2627Of, line: mr8d2627.r8d2627Line, level: mr8d2627.r8d2627Level, is: mr8d2627.isR8D2627, ids: mr8d2627.r8d2627Ids },
  { key: 'r8d2628', cn: '老实韧', table: mr8d2628.R8D2628, of: mr8d2628.r8d2628Of, line: mr8d2628.r8d2628Line, level: mr8d2628.r8d2628Level, is: mr8d2628.isR8D2628, ids: mr8d2628.r8d2628Ids },
  { key: 'r8d2629', cn: '忠厚韧', table: mr8d2629.R8D2629, of: mr8d2629.r8d2629Of, line: mr8d2629.r8d2629Line, level: mr8d2629.r8d2629Level, is: mr8d2629.isR8D2629, ids: mr8d2629.r8d2629Ids },
  { key: 'r8d2630', cn: '诚恳韧', table: mr8d2630.R8D2630, of: mr8d2630.r8d2630Of, line: mr8d2630.r8d2630Line, level: mr8d2630.r8d2630Level, is: mr8d2630.isR8D2630, ids: mr8d2630.r8d2630Ids },
  { key: 'r8d2631', cn: '热忱韧', table: mr8d2631.R8D2631, of: mr8d2631.r8d2631Of, line: mr8d2631.r8d2631Line, level: mr8d2631.r8d2631Level, is: mr8d2631.isR8D2631, ids: mr8d2631.r8d2631Ids },
  { key: 'r8d2632', cn: '热情韧', table: mr8d2632.R8D2632, of: mr8d2632.r8d2632Of, line: mr8d2632.r8d2632Line, level: mr8d2632.r8d2632Level, is: mr8d2632.isR8D2632, ids: mr8d2632.r8d2632Ids },
  { key: 'r8d2633', cn: '开朗韧', table: mr8d2633.R8D2633, of: mr8d2633.r8d2633Of, line: mr8d2633.r8d2633Line, level: mr8d2633.r8d2633Level, is: mr8d2633.isR8D2633, ids: mr8d2633.r8d2633Ids },
  { key: 'r8d2634', cn: '乐观韧', table: mr8d2634.R8D2634, of: mr8d2634.r8d2634Of, line: mr8d2634.r8d2634Line, level: mr8d2634.r8d2634Level, is: mr8d2634.isR8D2634, ids: mr8d2634.r8d2634Ids },
  { key: 'r8d2635', cn: '豁达韧', table: mr8d2635.R8D2635, of: mr8d2635.r8d2635Of, line: mr8d2635.r8d2635Line, level: mr8d2635.r8d2635Level, is: mr8d2635.isR8D2635, ids: mr8d2635.r8d2635Ids },
  { key: 'r8d2636', cn: '大度韧', table: mr8d2636.R8D2636, of: mr8d2636.r8d2636Of, line: mr8d2636.r8d2636Line, level: mr8d2636.r8d2636Level, is: mr8d2636.isR8D2636, ids: mr8d2636.r8d2636Ids },
  { key: 'r8d2637', cn: '宽容韧', table: mr8d2637.R8D2637, of: mr8d2637.r8d2637Of, line: mr8d2637.r8d2637Line, level: mr8d2637.r8d2637Level, is: mr8d2637.isR8D2637, ids: mr8d2637.r8d2637Ids },
  { key: 'r8d2638', cn: '和善韧', table: mr8d2638.R8D2638, of: mr8d2638.r8d2638Of, line: mr8d2638.r8d2638Line, level: mr8d2638.r8d2638Level, is: mr8d2638.isR8D2638, ids: mr8d2638.r8d2638Ids },
  { key: 'r8d2639', cn: '温和韧', table: mr8d2639.R8D2639, of: mr8d2639.r8d2639Of, line: mr8d2639.r8d2639Line, level: mr8d2639.r8d2639Level, is: mr8d2639.isR8D2639, ids: mr8d2639.r8d2639Ids },
  { key: 'r8d2640', cn: '亲切韧', table: mr8d2640.R8D2640, of: mr8d2640.r8d2640Of, line: mr8d2640.r8d2640Line, level: mr8d2640.r8d2640Level, is: mr8d2640.isR8D2640, ids: mr8d2640.r8d2640Ids },
  { key: 'r8d2641', cn: '谦逊韧', table: mr8d2641.R8D2641, of: mr8d2641.r8d2641Of, line: mr8d2641.r8d2641Line, level: mr8d2641.r8d2641Level, is: mr8d2641.isR8D2641, ids: mr8d2641.r8d2641Ids },
  { key: 'r8d2642', cn: '虚心韧', table: mr8d2642.R8D2642, of: mr8d2642.r8d2642Of, line: mr8d2642.r8d2642Line, level: mr8d2642.r8d2642Level, is: mr8d2642.isR8D2642, ids: mr8d2642.r8d2642Ids },
  { key: 'r8d2643', cn: '谨慎韧', table: mr8d2643.R8D2643, of: mr8d2643.r8d2643Of, line: mr8d2643.r8d2643Line, level: mr8d2643.r8d2643Level, is: mr8d2643.isR8D2643, ids: mr8d2643.r8d2643Ids },
  { key: 'r8d2644', cn: '小心韧', table: mr8d2644.R8D2644, of: mr8d2644.r8d2644Of, line: mr8d2644.r8d2644Line, level: mr8d2644.r8d2644Level, is: mr8d2644.isR8D2644, ids: mr8d2644.r8d2644Ids },
  { key: 'r8d2645', cn: '警觉韧', table: mr8d2645.R8D2645, of: mr8d2645.r8d2645Of, line: mr8d2645.r8d2645Line, level: mr8d2645.r8d2645Level, is: mr8d2645.isR8D2645, ids: mr8d2645.r8d2645Ids },
  { key: 'r8d2646', cn: '机警韧', table: mr8d2646.R8D2646, of: mr8d2646.r8d2646Of, line: mr8d2646.r8d2646Line, level: mr8d2646.r8d2646Level, is: mr8d2646.isR8D2646, ids: mr8d2646.r8d2646Ids },
  { key: 'r8d2647', cn: '精明韧', table: mr8d2647.R8D2647, of: mr8d2647.r8d2647Of, line: mr8d2647.r8d2647Line, level: mr8d2647.r8d2647Level, is: mr8d2647.isR8D2647, ids: mr8d2647.r8d2647Ids },
  { key: 'r8d2648', cn: '老练韧', table: mr8d2648.R8D2648, of: mr8d2648.r8d2648Of, line: mr8d2648.r8d2648Line, level: mr8d2648.r8d2648Level, is: mr8d2648.isR8D2648, ids: mr8d2648.r8d2648Ids },
  { key: 'r8d2649', cn: '圆滑韧', table: mr8d2649.R8D2649, of: mr8d2649.r8d2649Of, line: mr8d2649.r8d2649Line, level: mr8d2649.r8d2649Level, is: mr8d2649.isR8D2649, ids: mr8d2649.r8d2649Ids },
  { key: 'r8d2650', cn: '世故韧', table: mr8d2650.R8D2650, of: mr8d2650.r8d2650Of, line: mr8d2650.r8d2650Line, level: mr8d2650.r8d2650Level, is: mr8d2650.isR8D2650, ids: mr8d2650.r8d2650Ids },
  { key: 'r8d2651', cn: '正直韧', table: mr8d2651.R8D2651, of: mr8d2651.r8d2651Of, line: mr8d2651.r8d2651Line, level: mr8d2651.r8d2651Level, is: mr8d2651.isR8D2651, ids: mr8d2651.r8d2651Ids },
  { key: 'r8d2652', cn: '耿直韧', table: mr8d2652.R8D2652, of: mr8d2652.r8d2652Of, line: mr8d2652.r8d2652Line, level: mr8d2652.r8d2652Level, is: mr8d2652.isR8D2652, ids: mr8d2652.r8d2652Ids },
  { key: 'r8d2653', cn: '刚直韧', table: mr8d2653.R8D2653, of: mr8d2653.r8d2653Of, line: mr8d2653.r8d2653Line, level: mr8d2653.r8d2653Level, is: mr8d2653.isR8D2653, ids: mr8d2653.r8d2653Ids },
  { key: 'r8d2654', cn: '仗义韧', table: mr8d2654.R8D2654, of: mr8d2654.r8d2654Of, line: mr8d2654.r8d2654Line, level: mr8d2654.r8d2654Level, is: mr8d2654.isR8D2654, ids: mr8d2654.r8d2654Ids },
  { key: 'r8d2655', cn: '侠义韧', table: mr8d2655.R8D2655, of: mr8d2655.r8d2655Of, line: mr8d2655.r8d2655Line, level: mr8d2655.r8d2655Level, is: mr8d2655.isR8D2655, ids: mr8d2655.r8d2655Ids },
  { key: 'r8d2656', cn: '仁厚韧', table: mr8d2656.R8D2656, of: mr8d2656.r8d2656Of, line: mr8d2656.r8d2656Line, level: mr8d2656.r8d2656Level, is: mr8d2656.isR8D2656, ids: mr8d2656.r8d2656Ids },
  { key: 'r8d2657', cn: '慈悲韧', table: mr8d2657.R8D2657, of: mr8d2657.r8d2657Of, line: mr8d2657.r8d2657Line, level: mr8d2657.r8d2657Level, is: mr8d2657.isR8D2657, ids: mr8d2657.r8d2657Ids },
  { key: 'r8d2658', cn: '善良韧', table: mr8d2658.R8D2658, of: mr8d2658.r8d2658Of, line: mr8d2658.r8d2658Line, level: mr8d2658.r8d2658Level, is: mr8d2658.isR8D2658, ids: mr8d2658.r8d2658Ids },
  { key: 'r8d2659', cn: '纯真韧', table: mr8d2659.R8D2659, of: mr8d2659.r8d2659Of, line: mr8d2659.r8d2659Line, level: mr8d2659.r8d2659Level, is: mr8d2659.isR8D2659, ids: mr8d2659.r8d2659Ids },
  { key: 'r8d2660', cn: '朴实韧', table: mr8d2660.R8D2660, of: mr8d2660.r8d2660Of, line: mr8d2660.r8d2660Line, level: mr8d2660.r8d2660Level, is: mr8d2660.isR8D2660, ids: mr8d2660.r8d2660Ids },
  { key: 'r8d2661', cn: '幽默韧', table: mr8d2661.R8D2661, of: mr8d2661.r8d2661Of, line: mr8d2661.r8d2661Line, level: mr8d2661.r8d2661Level, is: mr8d2661.isR8D2661, ids: mr8d2661.r8d2661Ids },
  { key: 'r8d2662', cn: '诙谐韧', table: mr8d2662.R8D2662, of: mr8d2662.r8d2662Of, line: mr8d2662.r8d2662Line, level: mr8d2662.r8d2662Level, is: mr8d2662.isR8D2662, ids: mr8d2662.r8d2662Ids },
  { key: 'r8d2663', cn: '风趣韧', table: mr8d2663.R8D2663, of: mr8d2663.r8d2663Of, line: mr8d2663.r8d2663Line, level: mr8d2663.r8d2663Level, is: mr8d2663.isR8D2663, ids: mr8d2663.r8d2663Ids },
  { key: 'r8d2664', cn: '滑稽韧', table: mr8d2664.R8D2664, of: mr8d2664.r8d2664Of, line: mr8d2664.r8d2664Line, level: mr8d2664.r8d2664Level, is: mr8d2664.isR8D2664, ids: mr8d2664.r8d2664Ids },
  { key: 'r8d2665', cn: '自信韧', table: mr8d2665.R8D2665, of: mr8d2665.r8d2665Of, line: mr8d2665.r8d2665Line, level: mr8d2665.r8d2665Level, is: mr8d2665.isR8D2665, ids: mr8d2665.r8d2665Ids },
  { key: 'r8d2666', cn: '自强韧', table: mr8d2666.R8D2666, of: mr8d2666.r8d2666Of, line: mr8d2666.r8d2666Line, level: mr8d2666.r8d2666Level, is: mr8d2666.isR8D2666, ids: mr8d2666.r8d2666Ids },
  { key: 'r8d2667', cn: '自立韧', table: mr8d2667.R8D2667, of: mr8d2667.r8d2667Of, line: mr8d2667.r8d2667Line, level: mr8d2667.r8d2667Level, is: mr8d2667.isR8D2667, ids: mr8d2667.r8d2667Ids },
  { key: 'r8d2668', cn: '勇猛韧', table: mr8d2668.R8D2668, of: mr8d2668.r8d2668Of, line: mr8d2668.r8d2668Line, level: mr8d2668.r8d2668Level, is: mr8d2668.isR8D2668, ids: mr8d2668.r8d2668Ids },
  { key: 'r8d2669', cn: '英勇韧', table: mr8d2669.R8D2669, of: mr8d2669.r8d2669Of, line: mr8d2669.r8d2669Line, level: mr8d2669.r8d2669Level, is: mr8d2669.isR8D2669, ids: mr8d2669.r8d2669Ids },
  { key: 'r8d2670', cn: '无畏韧', table: mr8d2670.R8D2670, of: mr8d2670.r8d2670Of, line: mr8d2670.r8d2670Line, level: mr8d2670.r8d2670Level, is: mr8d2670.isR8D2670, ids: mr8d2670.r8d2670Ids },
  { key: 'r8d2671', cn: '大胆韧', table: mr8d2671.R8D2671, of: mr8d2671.r8d2671Of, line: mr8d2671.r8d2671Line, level: mr8d2671.r8d2671Level, is: mr8d2671.isR8D2671, ids: mr8d2671.r8d2671Ids },
  { key: 'r8d2672', cn: '豪爽韧', table: mr8d2672.R8D2672, of: mr8d2672.r8d2672Of, line: mr8d2672.r8d2672Line, level: mr8d2672.r8d2672Level, is: mr8d2672.isR8D2672, ids: mr8d2672.r8d2672Ids },
  { key: 'r8d2673', cn: '豪迈韧', table: mr8d2673.R8D2673, of: mr8d2673.r8d2673Of, line: mr8d2673.r8d2673Line, level: mr8d2673.r8d2673Level, is: mr8d2673.isR8D2673, ids: mr8d2673.r8d2673Ids },
  { key: 'r8d2674', cn: '粗犷韧', table: mr8d2674.R8D2674, of: mr8d2674.r8d2674Of, line: mr8d2674.r8d2674Line, level: mr8d2674.r8d2674Level, is: mr8d2674.isR8D2674, ids: mr8d2674.r8d2674Ids },
  { key: 'r8d2675', cn: '豪放韧', table: mr8d2675.R8D2675, of: mr8d2675.r8d2675Of, line: mr8d2675.r8d2675Line, level: mr8d2675.r8d2675Level, is: mr8d2675.isR8D2675, ids: mr8d2675.r8d2675Ids },
  { key: 'r8d2676', cn: '直率韧', table: mr8d2676.R8D2676, of: mr8d2676.r8d2676Of, line: mr8d2676.r8d2676Line, level: mr8d2676.r8d2676Level, is: mr8d2676.isR8D2676, ids: mr8d2676.r8d2676Ids },
  { key: 'r8d2677', cn: '坦率韧', table: mr8d2677.R8D2677, of: mr8d2677.r8d2677Of, line: mr8d2677.r8d2677Line, level: mr8d2677.r8d2677Level, is: mr8d2677.isR8D2677, ids: mr8d2677.r8d2677Ids },
  { key: 'r8d2678', cn: '真诚韧', table: mr8d2678.R8D2678, of: mr8d2678.r8d2678Of, line: mr8d2678.r8d2678Line, level: mr8d2678.r8d2678Level, is: mr8d2678.isR8D2678, ids: mr8d2678.r8d2678Ids },
  { key: 'r8d2679', cn: '细腻韧', table: mr8d2679.R8D2679, of: mr8d2679.r8d2679Of, line: mr8d2679.r8d2679Line, level: mr8d2679.r8d2679Level, is: mr8d2679.isR8D2679, ids: mr8d2679.r8d2679Ids },
  { key: 'r8d2680', cn: '温柔韧', table: mr8d2680.R8D2680, of: mr8d2680.r8d2680Of, line: mr8d2680.r8d2680Line, level: mr8d2680.r8d2680Level, is: mr8d2680.isR8D2680, ids: mr8d2680.r8d2680Ids },
  { key: 'r8d2681', cn: '体贴韧', table: mr8d2681.R8D2681, of: mr8d2681.r8d2681Of, line: mr8d2681.r8d2681Line, level: mr8d2681.r8d2681Level, is: mr8d2681.isR8D2681, ids: mr8d2681.r8d2681Ids },
  { key: 'r8d2682', cn: '周到韧', table: mr8d2682.R8D2682, of: mr8d2682.r8d2682Of, line: mr8d2682.r8d2682Line, level: mr8d2682.r8d2682Level, is: mr8d2682.isR8D2682, ids: mr8d2682.r8d2682Ids },
  { key: 'r8d2683', cn: '勤俭韧', table: mr8d2683.R8D2683, of: mr8d2683.r8d2683Of, line: mr8d2683.r8d2683Line, level: mr8d2683.r8d2683Level, is: mr8d2683.isR8D2683, ids: mr8d2683.r8d2683Ids },
  { key: 'r8d2684', cn: '朴素韧', table: mr8d2684.R8D2684, of: mr8d2684.r8d2684Of, line: mr8d2684.r8d2684Line, level: mr8d2684.r8d2684Level, is: mr8d2684.isR8D2684, ids: mr8d2684.r8d2684Ids },
  { key: 'r8d2685', cn: '节俭韧', table: mr8d2685.R8D2685, of: mr8d2685.r8d2685Of, line: mr8d2685.r8d2685Line, level: mr8d2685.r8d2685Level, is: mr8d2685.isR8D2685, ids: mr8d2685.r8d2685Ids },
  { key: 'r8d2686', cn: '节约韧', table: mr8d2686.R8D2686, of: mr8d2686.r8d2686Of, line: mr8d2686.r8d2686Line, level: mr8d2686.r8d2686Level, is: mr8d2686.isR8D2686, ids: mr8d2686.r8d2686Ids },
  { key: 'r8d2687', cn: '廉洁韧', table: mr8d2687.R8D2687, of: mr8d2687.r8d2687Of, line: mr8d2687.r8d2687Line, level: mr8d2687.r8d2687Level, is: mr8d2687.isR8D2687, ids: mr8d2687.r8d2687Ids },
  { key: 'r8d2688', cn: '清白韧', table: mr8d2688.R8D2688, of: mr8d2688.r8d2688Of, line: mr8d2688.r8d2688Line, level: mr8d2688.r8d2688Level, is: mr8d2688.isR8D2688, ids: mr8d2688.r8d2688Ids },
  { key: 'r8d2689', cn: '守信韧', table: mr8d2689.R8D2689, of: mr8d2689.r8d2689Of, line: mr8d2689.r8d2689Line, level: mr8d2689.r8d2689Level, is: mr8d2689.isR8D2689, ids: mr8d2689.r8d2689Ids },
  { key: 'r8d2690', cn: '守时韧', table: mr8d2690.R8D2690, of: mr8d2690.r8d2690Of, line: mr8d2690.r8d2690Line, level: mr8d2690.r8d2690Level, is: mr8d2690.isR8D2690, ids: mr8d2690.r8d2690Ids },
  { key: 'r8d2691', cn: '负责韧', table: mr8d2691.R8D2691, of: mr8d2691.r8d2691Of, line: mr8d2691.r8d2691Line, level: mr8d2691.r8d2691Level, is: mr8d2691.isR8D2691, ids: mr8d2691.r8d2691Ids },
  { key: 'r8d2692', cn: '担当韧', table: mr8d2692.R8D2692, of: mr8d2692.r8d2692Of, line: mr8d2692.r8d2692Line, level: mr8d2692.r8d2692Level, is: mr8d2692.isR8D2692, ids: mr8d2692.r8d2692Ids },
  { key: 'r8d2693', cn: '无私韧', table: mr8d2693.R8D2693, of: mr8d2693.r8d2693Of, line: mr8d2693.r8d2693Line, level: mr8d2693.r8d2693Level, is: mr8d2693.isR8D2693, ids: mr8d2693.r8d2693Ids },
  { key: 'r8d2694', cn: '慷慨韧', table: mr8d2694.R8D2694, of: mr8d2694.r8d2694Of, line: mr8d2694.r8d2694Line, level: mr8d2694.r8d2694Level, is: mr8d2694.isR8D2694, ids: mr8d2694.r8d2694Ids },
  { key: 'r8d2695', cn: '大方韧', table: mr8d2695.R8D2695, of: mr8d2695.r8d2695Of, line: mr8d2695.r8d2695Line, level: mr8d2695.r8d2695Level, is: mr8d2695.isR8D2695, ids: mr8d2695.r8d2695Ids },
  { key: 'r8d2696', cn: '专心韧', table: mr8d2696.R8D2696, of: mr8d2696.r8d2696Of, line: mr8d2696.r8d2696Line, level: mr8d2696.r8d2696Level, is: mr8d2696.isR8D2696, ids: mr8d2696.r8d2696Ids },
  { key: 'r8d2697', cn: '恒心韧', table: mr8d2697.R8D2697, of: mr8d2697.r8d2697Of, line: mr8d2697.r8d2697Line, level: mr8d2697.r8d2697Level, is: mr8d2697.isR8D2697, ids: mr8d2697.r8d2697Ids },
  { key: 'r8d2698', cn: '毅力韧', table: mr8d2698.R8D2698, of: mr8d2698.r8d2698Of, line: mr8d2698.r8d2698Line, level: mr8d2698.r8d2698Level, is: mr8d2698.isR8D2698, ids: mr8d2698.r8d2698Ids },
  { key: 'r8d2699', cn: '机智韧', table: mr8d2699.R8D2699, of: mr8d2699.r8d2699Of, line: mr8d2699.r8d2699Line, level: mr8d2699.r8d2699Level, is: mr8d2699.isR8D2699, ids: mr8d2699.r8d2699Ids },
  { key: 'r8d2700', cn: '灵巧韧', table: mr8d2700.R8D2700, of: mr8d2700.r8d2700Of, line: mr8d2700.r8d2700Line, level: mr8d2700.r8d2700Level, is: mr8d2700.isR8D2700, ids: mr8d2700.r8d2700Ids },
  { key: 'r8d2701', cn: '聪慧朗', table: mr8d2701.R8D2701, of: mr8d2701.r8d2701Of, line: mr8d2701.r8d2701Line, level: mr8d2701.r8d2701Level, is: mr8d2701.isR8D2701, ids: mr8d2701.r8d2701Ids },
  { key: 'r8d2702', cn: '睿智朗', table: mr8d2702.R8D2702, of: mr8d2702.r8d2702Of, line: mr8d2702.r8d2702Line, level: mr8d2702.r8d2702Level, is: mr8d2702.isR8D2702, ids: mr8d2702.r8d2702Ids },
  { key: 'r8d2703', cn: '机敏朗', table: mr8d2703.R8D2703, of: mr8d2703.r8d2703Of, line: mr8d2703.r8d2703Line, level: mr8d2703.r8d2703Level, is: mr8d2703.isR8D2703, ids: mr8d2703.r8d2703Ids },
  { key: 'r8d2704', cn: '伶俐朗', table: mr8d2704.R8D2704, of: mr8d2704.r8d2704Of, line: mr8d2704.r8d2704Line, level: mr8d2704.r8d2704Level, is: mr8d2704.isR8D2704, ids: mr8d2704.r8d2704Ids },
  { key: 'r8d2705', cn: '敏锐朗', table: mr8d2705.R8D2705, of: mr8d2705.r8d2705Of, line: mr8d2705.r8d2705Line, level: mr8d2705.r8d2705Level, is: mr8d2705.isR8D2705, ids: mr8d2705.r8d2705Ids },
  { key: 'r8d2706', cn: '果敢朗', table: mr8d2706.R8D2706, of: mr8d2706.r8d2706Of, line: mr8d2706.r8d2706Line, level: mr8d2706.r8d2706Level, is: mr8d2706.isR8D2706, ids: mr8d2706.r8d2706Ids },
  { key: 'r8d2707', cn: '坚毅朗', table: mr8d2707.R8D2707, of: mr8d2707.r8d2707Of, line: mr8d2707.r8d2707Line, level: mr8d2707.r8d2707Level, is: mr8d2707.isR8D2707, ids: mr8d2707.r8d2707Ids },
  { key: 'r8d2708', cn: '沉稳朗', table: mr8d2708.R8D2708, of: mr8d2708.r8d2708Of, line: mr8d2708.r8d2708Line, level: mr8d2708.r8d2708Level, is: mr8d2708.isR8D2708, ids: mr8d2708.r8d2708Ids },
  { key: 'r8d2709', cn: '沉着朗', table: mr8d2709.R8D2709, of: mr8d2709.r8d2709Of, line: mr8d2709.r8d2709Line, level: mr8d2709.r8d2709Level, is: mr8d2709.isR8D2709, ids: mr8d2709.r8d2709Ids },
  { key: 'r8d2710', cn: '冷静朗', table: mr8d2710.R8D2710, of: mr8d2710.r8d2710Of, line: mr8d2710.r8d2710Line, level: mr8d2710.r8d2710Level, is: mr8d2710.isR8D2710, ids: mr8d2710.r8d2710Ids },
  { key: 'r8d2711', cn: '从容朗', table: mr8d2711.R8D2711, of: mr8d2711.r8d2711Of, line: mr8d2711.r8d2711Line, level: mr8d2711.r8d2711Level, is: mr8d2711.isR8D2711, ids: mr8d2711.r8d2711Ids },
  { key: 'r8d2712', cn: '镇定朗', table: mr8d2712.R8D2712, of: mr8d2712.r8d2712Of, line: mr8d2712.r8d2712Line, level: mr8d2712.r8d2712Level, is: mr8d2712.isR8D2712, ids: mr8d2712.r8d2712Ids },
  { key: 'r8d2713', cn: '果断朗', table: mr8d2713.R8D2713, of: mr8d2713.r8d2713Of, line: mr8d2713.r8d2713Line, level: mr8d2713.r8d2713Level, is: mr8d2713.isR8D2713, ids: mr8d2713.r8d2713Ids },
  { key: 'r8d2714', cn: '决绝朗', table: mr8d2714.R8D2714, of: mr8d2714.r8d2714Of, line: mr8d2714.r8d2714Line, level: mr8d2714.r8d2714Level, is: mr8d2714.isR8D2714, ids: mr8d2714.r8d2714Ids },
  { key: 'r8d2715', cn: '刚强朗', table: mr8d2715.R8D2715, of: mr8d2715.r8d2715Of, line: mr8d2715.r8d2715Line, level: mr8d2715.r8d2715Level, is: mr8d2715.isR8D2715, ids: mr8d2715.r8d2715Ids },
  { key: 'r8d2716', cn: '倔强朗', table: mr8d2716.R8D2716, of: mr8d2716.r8d2716Of, line: mr8d2716.r8d2716Line, level: mr8d2716.r8d2716Level, is: mr8d2716.isR8D2716, ids: mr8d2716.r8d2716Ids },
  { key: 'r8d2717', cn: '执着朗', table: mr8d2717.R8D2717, of: mr8d2717.r8d2717Of, line: mr8d2717.r8d2717Line, level: mr8d2717.r8d2717Level, is: mr8d2717.isR8D2717, ids: mr8d2717.r8d2717Ids },
  { key: 'r8d2718', cn: '勤勉朗', table: mr8d2718.R8D2718, of: mr8d2718.r8d2718Of, line: mr8d2718.r8d2718Line, level: mr8d2718.r8d2718Level, is: mr8d2718.isR8D2718, ids: mr8d2718.r8d2718Ids },
  { key: 'r8d2719', cn: '勤快朗', table: mr8d2719.R8D2719, of: mr8d2719.r8d2719Of, line: mr8d2719.r8d2719Line, level: mr8d2719.r8d2719Level, is: mr8d2719.isR8D2719, ids: mr8d2719.r8d2719Ids },
  { key: 'r8d2720', cn: '刻苦朗', table: mr8d2720.R8D2720, of: mr8d2720.r8d2720Of, line: mr8d2720.r8d2720Line, level: mr8d2720.r8d2720Level, is: mr8d2720.isR8D2720, ids: mr8d2720.r8d2720Ids },
  { key: 'r8d2721', cn: '认真朗', table: mr8d2721.R8D2721, of: mr8d2721.r8d2721Of, line: mr8d2721.r8d2721Line, level: mr8d2721.r8d2721Level, is: mr8d2721.isR8D2721, ids: mr8d2721.r8d2721Ids },
  { key: 'r8d2722', cn: '严谨朗', table: mr8d2722.R8D2722, of: mr8d2722.r8d2722Of, line: mr8d2722.r8d2722Line, level: mr8d2722.r8d2722Level, is: mr8d2722.isR8D2722, ids: mr8d2722.r8d2722Ids },
  { key: 'r8d2723', cn: '细致朗', table: mr8d2723.R8D2723, of: mr8d2723.r8d2723Of, line: mr8d2723.r8d2723Line, level: mr8d2723.r8d2723Level, is: mr8d2723.isR8D2723, ids: mr8d2723.r8d2723Ids },
  { key: 'r8d2724', cn: '细心朗', table: mr8d2724.R8D2724, of: mr8d2724.r8d2724Of, line: mr8d2724.r8d2724Line, level: mr8d2724.r8d2724Level, is: mr8d2724.isR8D2724, ids: mr8d2724.r8d2724Ids },
  { key: 'r8d2725', cn: '耐心朗', table: mr8d2725.R8D2725, of: mr8d2725.r8d2725Of, line: mr8d2725.r8d2725Line, level: mr8d2725.r8d2725Level, is: mr8d2725.isR8D2725, ids: mr8d2725.r8d2725Ids },
  { key: 'r8d2726', cn: '踏实朗', table: mr8d2726.R8D2726, of: mr8d2726.r8d2726Of, line: mr8d2726.r8d2726Line, level: mr8d2726.r8d2726Level, is: mr8d2726.isR8D2726, ids: mr8d2726.r8d2726Ids },
  { key: 'r8d2727', cn: '稳重朗', table: mr8d2727.R8D2727, of: mr8d2727.r8d2727Of, line: mr8d2727.r8d2727Line, level: mr8d2727.r8d2727Level, is: mr8d2727.isR8D2727, ids: mr8d2727.r8d2727Ids },
  { key: 'r8d2728', cn: '老实朗', table: mr8d2728.R8D2728, of: mr8d2728.r8d2728Of, line: mr8d2728.r8d2728Line, level: mr8d2728.r8d2728Level, is: mr8d2728.isR8D2728, ids: mr8d2728.r8d2728Ids },
  { key: 'r8d2729', cn: '忠厚朗', table: mr8d2729.R8D2729, of: mr8d2729.r8d2729Of, line: mr8d2729.r8d2729Line, level: mr8d2729.r8d2729Level, is: mr8d2729.isR8D2729, ids: mr8d2729.r8d2729Ids },
  { key: 'r8d2730', cn: '诚恳朗', table: mr8d2730.R8D2730, of: mr8d2730.r8d2730Of, line: mr8d2730.r8d2730Line, level: mr8d2730.r8d2730Level, is: mr8d2730.isR8D2730, ids: mr8d2730.r8d2730Ids },
  { key: 'r8d2731', cn: '热忱朗', table: mr8d2731.R8D2731, of: mr8d2731.r8d2731Of, line: mr8d2731.r8d2731Line, level: mr8d2731.r8d2731Level, is: mr8d2731.isR8D2731, ids: mr8d2731.r8d2731Ids },
  { key: 'r8d2732', cn: '热情朗', table: mr8d2732.R8D2732, of: mr8d2732.r8d2732Of, line: mr8d2732.r8d2732Line, level: mr8d2732.r8d2732Level, is: mr8d2732.isR8D2732, ids: mr8d2732.r8d2732Ids },
  { key: 'r8d2733', cn: '开朗朗', table: mr8d2733.R8D2733, of: mr8d2733.r8d2733Of, line: mr8d2733.r8d2733Line, level: mr8d2733.r8d2733Level, is: mr8d2733.isR8D2733, ids: mr8d2733.r8d2733Ids },
  { key: 'r8d2734', cn: '乐观朗', table: mr8d2734.R8D2734, of: mr8d2734.r8d2734Of, line: mr8d2734.r8d2734Line, level: mr8d2734.r8d2734Level, is: mr8d2734.isR8D2734, ids: mr8d2734.r8d2734Ids },
  { key: 'r8d2735', cn: '豁达朗', table: mr8d2735.R8D2735, of: mr8d2735.r8d2735Of, line: mr8d2735.r8d2735Line, level: mr8d2735.r8d2735Level, is: mr8d2735.isR8D2735, ids: mr8d2735.r8d2735Ids },
  { key: 'r8d2736', cn: '大度朗', table: mr8d2736.R8D2736, of: mr8d2736.r8d2736Of, line: mr8d2736.r8d2736Line, level: mr8d2736.r8d2736Level, is: mr8d2736.isR8D2736, ids: mr8d2736.r8d2736Ids },
  { key: 'r8d2737', cn: '宽容朗', table: mr8d2737.R8D2737, of: mr8d2737.r8d2737Of, line: mr8d2737.r8d2737Line, level: mr8d2737.r8d2737Level, is: mr8d2737.isR8D2737, ids: mr8d2737.r8d2737Ids },
  { key: 'r8d2738', cn: '和善朗', table: mr8d2738.R8D2738, of: mr8d2738.r8d2738Of, line: mr8d2738.r8d2738Line, level: mr8d2738.r8d2738Level, is: mr8d2738.isR8D2738, ids: mr8d2738.r8d2738Ids },
  { key: 'r8d2739', cn: '温和朗', table: mr8d2739.R8D2739, of: mr8d2739.r8d2739Of, line: mr8d2739.r8d2739Line, level: mr8d2739.r8d2739Level, is: mr8d2739.isR8D2739, ids: mr8d2739.r8d2739Ids },
  { key: 'r8d2740', cn: '亲切朗', table: mr8d2740.R8D2740, of: mr8d2740.r8d2740Of, line: mr8d2740.r8d2740Line, level: mr8d2740.r8d2740Level, is: mr8d2740.isR8D2740, ids: mr8d2740.r8d2740Ids },
  { key: 'r8d2741', cn: '谦逊朗', table: mr8d2741.R8D2741, of: mr8d2741.r8d2741Of, line: mr8d2741.r8d2741Line, level: mr8d2741.r8d2741Level, is: mr8d2741.isR8D2741, ids: mr8d2741.r8d2741Ids },
  { key: 'r8d2742', cn: '虚心朗', table: mr8d2742.R8D2742, of: mr8d2742.r8d2742Of, line: mr8d2742.r8d2742Line, level: mr8d2742.r8d2742Level, is: mr8d2742.isR8D2742, ids: mr8d2742.r8d2742Ids },
  { key: 'r8d2743', cn: '谨慎朗', table: mr8d2743.R8D2743, of: mr8d2743.r8d2743Of, line: mr8d2743.r8d2743Line, level: mr8d2743.r8d2743Level, is: mr8d2743.isR8D2743, ids: mr8d2743.r8d2743Ids },
  { key: 'r8d2744', cn: '小心朗', table: mr8d2744.R8D2744, of: mr8d2744.r8d2744Of, line: mr8d2744.r8d2744Line, level: mr8d2744.r8d2744Level, is: mr8d2744.isR8D2744, ids: mr8d2744.r8d2744Ids },
  { key: 'r8d2745', cn: '警觉朗', table: mr8d2745.R8D2745, of: mr8d2745.r8d2745Of, line: mr8d2745.r8d2745Line, level: mr8d2745.r8d2745Level, is: mr8d2745.isR8D2745, ids: mr8d2745.r8d2745Ids },
  { key: 'r8d2746', cn: '机警朗', table: mr8d2746.R8D2746, of: mr8d2746.r8d2746Of, line: mr8d2746.r8d2746Line, level: mr8d2746.r8d2746Level, is: mr8d2746.isR8D2746, ids: mr8d2746.r8d2746Ids },
  { key: 'r8d2747', cn: '精明朗', table: mr8d2747.R8D2747, of: mr8d2747.r8d2747Of, line: mr8d2747.r8d2747Line, level: mr8d2747.r8d2747Level, is: mr8d2747.isR8D2747, ids: mr8d2747.r8d2747Ids },
  { key: 'r8d2748', cn: '老练朗', table: mr8d2748.R8D2748, of: mr8d2748.r8d2748Of, line: mr8d2748.r8d2748Line, level: mr8d2748.r8d2748Level, is: mr8d2748.isR8D2748, ids: mr8d2748.r8d2748Ids },
  { key: 'r8d2749', cn: '圆滑朗', table: mr8d2749.R8D2749, of: mr8d2749.r8d2749Of, line: mr8d2749.r8d2749Line, level: mr8d2749.r8d2749Level, is: mr8d2749.isR8D2749, ids: mr8d2749.r8d2749Ids },
  { key: 'r8d2750', cn: '世故朗', table: mr8d2750.R8D2750, of: mr8d2750.r8d2750Of, line: mr8d2750.r8d2750Line, level: mr8d2750.r8d2750Level, is: mr8d2750.isR8D2750, ids: mr8d2750.r8d2750Ids },
  { key: 'r8d2751', cn: '正直朗', table: mr8d2751.R8D2751, of: mr8d2751.r8d2751Of, line: mr8d2751.r8d2751Line, level: mr8d2751.r8d2751Level, is: mr8d2751.isR8D2751, ids: mr8d2751.r8d2751Ids },
  { key: 'r8d2752', cn: '耿直朗', table: mr8d2752.R8D2752, of: mr8d2752.r8d2752Of, line: mr8d2752.r8d2752Line, level: mr8d2752.r8d2752Level, is: mr8d2752.isR8D2752, ids: mr8d2752.r8d2752Ids },
  { key: 'r8d2753', cn: '刚直朗', table: mr8d2753.R8D2753, of: mr8d2753.r8d2753Of, line: mr8d2753.r8d2753Line, level: mr8d2753.r8d2753Level, is: mr8d2753.isR8D2753, ids: mr8d2753.r8d2753Ids },
  { key: 'r8d2754', cn: '仗义朗', table: mr8d2754.R8D2754, of: mr8d2754.r8d2754Of, line: mr8d2754.r8d2754Line, level: mr8d2754.r8d2754Level, is: mr8d2754.isR8D2754, ids: mr8d2754.r8d2754Ids },
  { key: 'r8d2755', cn: '侠义朗', table: mr8d2755.R8D2755, of: mr8d2755.r8d2755Of, line: mr8d2755.r8d2755Line, level: mr8d2755.r8d2755Level, is: mr8d2755.isR8D2755, ids: mr8d2755.r8d2755Ids },
  { key: 'r8d2756', cn: '仁厚朗', table: mr8d2756.R8D2756, of: mr8d2756.r8d2756Of, line: mr8d2756.r8d2756Line, level: mr8d2756.r8d2756Level, is: mr8d2756.isR8D2756, ids: mr8d2756.r8d2756Ids },
  { key: 'r8d2757', cn: '慈悲朗', table: mr8d2757.R8D2757, of: mr8d2757.r8d2757Of, line: mr8d2757.r8d2757Line, level: mr8d2757.r8d2757Level, is: mr8d2757.isR8D2757, ids: mr8d2757.r8d2757Ids },
  { key: 'r8d2758', cn: '善良朗', table: mr8d2758.R8D2758, of: mr8d2758.r8d2758Of, line: mr8d2758.r8d2758Line, level: mr8d2758.r8d2758Level, is: mr8d2758.isR8D2758, ids: mr8d2758.r8d2758Ids },
  { key: 'r8d2759', cn: '纯真朗', table: mr8d2759.R8D2759, of: mr8d2759.r8d2759Of, line: mr8d2759.r8d2759Line, level: mr8d2759.r8d2759Level, is: mr8d2759.isR8D2759, ids: mr8d2759.r8d2759Ids },
  { key: 'r8d2760', cn: '朴实朗', table: mr8d2760.R8D2760, of: mr8d2760.r8d2760Of, line: mr8d2760.r8d2760Line, level: mr8d2760.r8d2760Level, is: mr8d2760.isR8D2760, ids: mr8d2760.r8d2760Ids },
  { key: 'r8d2761', cn: '幽默朗', table: mr8d2761.R8D2761, of: mr8d2761.r8d2761Of, line: mr8d2761.r8d2761Line, level: mr8d2761.r8d2761Level, is: mr8d2761.isR8D2761, ids: mr8d2761.r8d2761Ids },
  { key: 'r8d2762', cn: '诙谐朗', table: mr8d2762.R8D2762, of: mr8d2762.r8d2762Of, line: mr8d2762.r8d2762Line, level: mr8d2762.r8d2762Level, is: mr8d2762.isR8D2762, ids: mr8d2762.r8d2762Ids },
  { key: 'r8d2763', cn: '风趣朗', table: mr8d2763.R8D2763, of: mr8d2763.r8d2763Of, line: mr8d2763.r8d2763Line, level: mr8d2763.r8d2763Level, is: mr8d2763.isR8D2763, ids: mr8d2763.r8d2763Ids },
  { key: 'r8d2764', cn: '滑稽朗', table: mr8d2764.R8D2764, of: mr8d2764.r8d2764Of, line: mr8d2764.r8d2764Line, level: mr8d2764.r8d2764Level, is: mr8d2764.isR8D2764, ids: mr8d2764.r8d2764Ids },
  { key: 'r8d2765', cn: '自信朗', table: mr8d2765.R8D2765, of: mr8d2765.r8d2765Of, line: mr8d2765.r8d2765Line, level: mr8d2765.r8d2765Level, is: mr8d2765.isR8D2765, ids: mr8d2765.r8d2765Ids },
  { key: 'r8d2766', cn: '自强朗', table: mr8d2766.R8D2766, of: mr8d2766.r8d2766Of, line: mr8d2766.r8d2766Line, level: mr8d2766.r8d2766Level, is: mr8d2766.isR8D2766, ids: mr8d2766.r8d2766Ids },
  { key: 'r8d2767', cn: '自立朗', table: mr8d2767.R8D2767, of: mr8d2767.r8d2767Of, line: mr8d2767.r8d2767Line, level: mr8d2767.r8d2767Level, is: mr8d2767.isR8D2767, ids: mr8d2767.r8d2767Ids },
  { key: 'r8d2768', cn: '勇猛朗', table: mr8d2768.R8D2768, of: mr8d2768.r8d2768Of, line: mr8d2768.r8d2768Line, level: mr8d2768.r8d2768Level, is: mr8d2768.isR8D2768, ids: mr8d2768.r8d2768Ids },
  { key: 'r8d2769', cn: '英勇朗', table: mr8d2769.R8D2769, of: mr8d2769.r8d2769Of, line: mr8d2769.r8d2769Line, level: mr8d2769.r8d2769Level, is: mr8d2769.isR8D2769, ids: mr8d2769.r8d2769Ids },
  { key: 'r8d2770', cn: '无畏朗', table: mr8d2770.R8D2770, of: mr8d2770.r8d2770Of, line: mr8d2770.r8d2770Line, level: mr8d2770.r8d2770Level, is: mr8d2770.isR8D2770, ids: mr8d2770.r8d2770Ids },
  { key: 'r8d2771', cn: '大胆朗', table: mr8d2771.R8D2771, of: mr8d2771.r8d2771Of, line: mr8d2771.r8d2771Line, level: mr8d2771.r8d2771Level, is: mr8d2771.isR8D2771, ids: mr8d2771.r8d2771Ids },
  { key: 'r8d2772', cn: '豪爽朗', table: mr8d2772.R8D2772, of: mr8d2772.r8d2772Of, line: mr8d2772.r8d2772Line, level: mr8d2772.r8d2772Level, is: mr8d2772.isR8D2772, ids: mr8d2772.r8d2772Ids },
  { key: 'r8d2773', cn: '豪迈朗', table: mr8d2773.R8D2773, of: mr8d2773.r8d2773Of, line: mr8d2773.r8d2773Line, level: mr8d2773.r8d2773Level, is: mr8d2773.isR8D2773, ids: mr8d2773.r8d2773Ids },
  { key: 'r8d2774', cn: '粗犷朗', table: mr8d2774.R8D2774, of: mr8d2774.r8d2774Of, line: mr8d2774.r8d2774Line, level: mr8d2774.r8d2774Level, is: mr8d2774.isR8D2774, ids: mr8d2774.r8d2774Ids },
  { key: 'r8d2775', cn: '豪放朗', table: mr8d2775.R8D2775, of: mr8d2775.r8d2775Of, line: mr8d2775.r8d2775Line, level: mr8d2775.r8d2775Level, is: mr8d2775.isR8D2775, ids: mr8d2775.r8d2775Ids },
  { key: 'r8d2776', cn: '直率朗', table: mr8d2776.R8D2776, of: mr8d2776.r8d2776Of, line: mr8d2776.r8d2776Line, level: mr8d2776.r8d2776Level, is: mr8d2776.isR8D2776, ids: mr8d2776.r8d2776Ids },
  { key: 'r8d2777', cn: '坦率朗', table: mr8d2777.R8D2777, of: mr8d2777.r8d2777Of, line: mr8d2777.r8d2777Line, level: mr8d2777.r8d2777Level, is: mr8d2777.isR8D2777, ids: mr8d2777.r8d2777Ids },
  { key: 'r8d2778', cn: '真诚朗', table: mr8d2778.R8D2778, of: mr8d2778.r8d2778Of, line: mr8d2778.r8d2778Line, level: mr8d2778.r8d2778Level, is: mr8d2778.isR8D2778, ids: mr8d2778.r8d2778Ids },
  { key: 'r8d2779', cn: '细腻朗', table: mr8d2779.R8D2779, of: mr8d2779.r8d2779Of, line: mr8d2779.r8d2779Line, level: mr8d2779.r8d2779Level, is: mr8d2779.isR8D2779, ids: mr8d2779.r8d2779Ids },
  { key: 'r8d2780', cn: '温柔朗', table: mr8d2780.R8D2780, of: mr8d2780.r8d2780Of, line: mr8d2780.r8d2780Line, level: mr8d2780.r8d2780Level, is: mr8d2780.isR8D2780, ids: mr8d2780.r8d2780Ids },
  { key: 'r8d2781', cn: '体贴朗', table: mr8d2781.R8D2781, of: mr8d2781.r8d2781Of, line: mr8d2781.r8d2781Line, level: mr8d2781.r8d2781Level, is: mr8d2781.isR8D2781, ids: mr8d2781.r8d2781Ids },
  { key: 'r8d2782', cn: '周到朗', table: mr8d2782.R8D2782, of: mr8d2782.r8d2782Of, line: mr8d2782.r8d2782Line, level: mr8d2782.r8d2782Level, is: mr8d2782.isR8D2782, ids: mr8d2782.r8d2782Ids },
  { key: 'r8d2783', cn: '勤俭朗', table: mr8d2783.R8D2783, of: mr8d2783.r8d2783Of, line: mr8d2783.r8d2783Line, level: mr8d2783.r8d2783Level, is: mr8d2783.isR8D2783, ids: mr8d2783.r8d2783Ids },
  { key: 'r8d2784', cn: '朴素朗', table: mr8d2784.R8D2784, of: mr8d2784.r8d2784Of, line: mr8d2784.r8d2784Line, level: mr8d2784.r8d2784Level, is: mr8d2784.isR8D2784, ids: mr8d2784.r8d2784Ids },
  { key: 'r8d2785', cn: '节俭朗', table: mr8d2785.R8D2785, of: mr8d2785.r8d2785Of, line: mr8d2785.r8d2785Line, level: mr8d2785.r8d2785Level, is: mr8d2785.isR8D2785, ids: mr8d2785.r8d2785Ids },
  { key: 'r8d2786', cn: '节约朗', table: mr8d2786.R8D2786, of: mr8d2786.r8d2786Of, line: mr8d2786.r8d2786Line, level: mr8d2786.r8d2786Level, is: mr8d2786.isR8D2786, ids: mr8d2786.r8d2786Ids },
  { key: 'r8d2787', cn: '廉洁朗', table: mr8d2787.R8D2787, of: mr8d2787.r8d2787Of, line: mr8d2787.r8d2787Line, level: mr8d2787.r8d2787Level, is: mr8d2787.isR8D2787, ids: mr8d2787.r8d2787Ids },
  { key: 'r8d2788', cn: '清白朗', table: mr8d2788.R8D2788, of: mr8d2788.r8d2788Of, line: mr8d2788.r8d2788Line, level: mr8d2788.r8d2788Level, is: mr8d2788.isR8D2788, ids: mr8d2788.r8d2788Ids },
  { key: 'r8d2789', cn: '守信朗', table: mr8d2789.R8D2789, of: mr8d2789.r8d2789Of, line: mr8d2789.r8d2789Line, level: mr8d2789.r8d2789Level, is: mr8d2789.isR8D2789, ids: mr8d2789.r8d2789Ids },
  { key: 'r8d2790', cn: '守时朗', table: mr8d2790.R8D2790, of: mr8d2790.r8d2790Of, line: mr8d2790.r8d2790Line, level: mr8d2790.r8d2790Level, is: mr8d2790.isR8D2790, ids: mr8d2790.r8d2790Ids },
  { key: 'r8d2791', cn: '负责朗', table: mr8d2791.R8D2791, of: mr8d2791.r8d2791Of, line: mr8d2791.r8d2791Line, level: mr8d2791.r8d2791Level, is: mr8d2791.isR8D2791, ids: mr8d2791.r8d2791Ids },
  { key: 'r8d2792', cn: '担当朗', table: mr8d2792.R8D2792, of: mr8d2792.r8d2792Of, line: mr8d2792.r8d2792Line, level: mr8d2792.r8d2792Level, is: mr8d2792.isR8D2792, ids: mr8d2792.r8d2792Ids },
  { key: 'r8d2793', cn: '无私朗', table: mr8d2793.R8D2793, of: mr8d2793.r8d2793Of, line: mr8d2793.r8d2793Line, level: mr8d2793.r8d2793Level, is: mr8d2793.isR8D2793, ids: mr8d2793.r8d2793Ids },
  { key: 'r8d2794', cn: '慷慨朗', table: mr8d2794.R8D2794, of: mr8d2794.r8d2794Of, line: mr8d2794.r8d2794Line, level: mr8d2794.r8d2794Level, is: mr8d2794.isR8D2794, ids: mr8d2794.r8d2794Ids },
  { key: 'r8d2795', cn: '大方朗', table: mr8d2795.R8D2795, of: mr8d2795.r8d2795Of, line: mr8d2795.r8d2795Line, level: mr8d2795.r8d2795Level, is: mr8d2795.isR8D2795, ids: mr8d2795.r8d2795Ids },
  { key: 'r8d2796', cn: '专心朗', table: mr8d2796.R8D2796, of: mr8d2796.r8d2796Of, line: mr8d2796.r8d2796Line, level: mr8d2796.r8d2796Level, is: mr8d2796.isR8D2796, ids: mr8d2796.r8d2796Ids },
  { key: 'r8d2797', cn: '恒心朗', table: mr8d2797.R8D2797, of: mr8d2797.r8d2797Of, line: mr8d2797.r8d2797Line, level: mr8d2797.r8d2797Level, is: mr8d2797.isR8D2797, ids: mr8d2797.r8d2797Ids },
  { key: 'r8d2798', cn: '毅力朗', table: mr8d2798.R8D2798, of: mr8d2798.r8d2798Of, line: mr8d2798.r8d2798Line, level: mr8d2798.r8d2798Level, is: mr8d2798.isR8D2798, ids: mr8d2798.r8d2798Ids },
  { key: 'r8d2799', cn: '机智朗', table: mr8d2799.R8D2799, of: mr8d2799.r8d2799Of, line: mr8d2799.r8d2799Line, level: mr8d2799.r8d2799Level, is: mr8d2799.isR8D2799, ids: mr8d2799.r8d2799Ids },
  { key: 'r8d2800', cn: '灵巧朗', table: mr8d2800.R8D2800, of: mr8d2800.r8d2800Of, line: mr8d2800.r8d2800Line, level: mr8d2800.r8d2800Level, is: mr8d2800.isR8D2800, ids: mr8d2800.r8d2800Ids },
  { key: 'r8d2801', cn: '聪慧肃', table: mr8d2801.R8D2801, of: mr8d2801.r8d2801Of, line: mr8d2801.r8d2801Line, level: mr8d2801.r8d2801Level, is: mr8d2801.isR8D2801, ids: mr8d2801.r8d2801Ids },
  { key: 'r8d2802', cn: '睿智肃', table: mr8d2802.R8D2802, of: mr8d2802.r8d2802Of, line: mr8d2802.r8d2802Line, level: mr8d2802.r8d2802Level, is: mr8d2802.isR8D2802, ids: mr8d2802.r8d2802Ids },
  { key: 'r8d2803', cn: '机敏肃', table: mr8d2803.R8D2803, of: mr8d2803.r8d2803Of, line: mr8d2803.r8d2803Line, level: mr8d2803.r8d2803Level, is: mr8d2803.isR8D2803, ids: mr8d2803.r8d2803Ids },
  { key: 'r8d2804', cn: '伶俐肃', table: mr8d2804.R8D2804, of: mr8d2804.r8d2804Of, line: mr8d2804.r8d2804Line, level: mr8d2804.r8d2804Level, is: mr8d2804.isR8D2804, ids: mr8d2804.r8d2804Ids },
  { key: 'r8d2805', cn: '敏锐肃', table: mr8d2805.R8D2805, of: mr8d2805.r8d2805Of, line: mr8d2805.r8d2805Line, level: mr8d2805.r8d2805Level, is: mr8d2805.isR8D2805, ids: mr8d2805.r8d2805Ids },
  { key: 'r8d2806', cn: '果敢肃', table: mr8d2806.R8D2806, of: mr8d2806.r8d2806Of, line: mr8d2806.r8d2806Line, level: mr8d2806.r8d2806Level, is: mr8d2806.isR8D2806, ids: mr8d2806.r8d2806Ids },
  { key: 'r8d2807', cn: '坚毅肃', table: mr8d2807.R8D2807, of: mr8d2807.r8d2807Of, line: mr8d2807.r8d2807Line, level: mr8d2807.r8d2807Level, is: mr8d2807.isR8D2807, ids: mr8d2807.r8d2807Ids },
  { key: 'r8d2808', cn: '沉稳肃', table: mr8d2808.R8D2808, of: mr8d2808.r8d2808Of, line: mr8d2808.r8d2808Line, level: mr8d2808.r8d2808Level, is: mr8d2808.isR8D2808, ids: mr8d2808.r8d2808Ids },
  { key: 'r8d2809', cn: '沉着肃', table: mr8d2809.R8D2809, of: mr8d2809.r8d2809Of, line: mr8d2809.r8d2809Line, level: mr8d2809.r8d2809Level, is: mr8d2809.isR8D2809, ids: mr8d2809.r8d2809Ids },
  { key: 'r8d2810', cn: '冷静肃', table: mr8d2810.R8D2810, of: mr8d2810.r8d2810Of, line: mr8d2810.r8d2810Line, level: mr8d2810.r8d2810Level, is: mr8d2810.isR8D2810, ids: mr8d2810.r8d2810Ids },
  { key: 'r8d2811', cn: '从容肃', table: mr8d2811.R8D2811, of: mr8d2811.r8d2811Of, line: mr8d2811.r8d2811Line, level: mr8d2811.r8d2811Level, is: mr8d2811.isR8D2811, ids: mr8d2811.r8d2811Ids },
  { key: 'r8d2812', cn: '镇定肃', table: mr8d2812.R8D2812, of: mr8d2812.r8d2812Of, line: mr8d2812.r8d2812Line, level: mr8d2812.r8d2812Level, is: mr8d2812.isR8D2812, ids: mr8d2812.r8d2812Ids },
  { key: 'r8d2813', cn: '果断肃', table: mr8d2813.R8D2813, of: mr8d2813.r8d2813Of, line: mr8d2813.r8d2813Line, level: mr8d2813.r8d2813Level, is: mr8d2813.isR8D2813, ids: mr8d2813.r8d2813Ids },
  { key: 'r8d2814', cn: '决绝肃', table: mr8d2814.R8D2814, of: mr8d2814.r8d2814Of, line: mr8d2814.r8d2814Line, level: mr8d2814.r8d2814Level, is: mr8d2814.isR8D2814, ids: mr8d2814.r8d2814Ids },
  { key: 'r8d2815', cn: '刚强肃', table: mr8d2815.R8D2815, of: mr8d2815.r8d2815Of, line: mr8d2815.r8d2815Line, level: mr8d2815.r8d2815Level, is: mr8d2815.isR8D2815, ids: mr8d2815.r8d2815Ids },
  { key: 'r8d2816', cn: '倔强肃', table: mr8d2816.R8D2816, of: mr8d2816.r8d2816Of, line: mr8d2816.r8d2816Line, level: mr8d2816.r8d2816Level, is: mr8d2816.isR8D2816, ids: mr8d2816.r8d2816Ids },
  { key: 'r8d2817', cn: '执着肃', table: mr8d2817.R8D2817, of: mr8d2817.r8d2817Of, line: mr8d2817.r8d2817Line, level: mr8d2817.r8d2817Level, is: mr8d2817.isR8D2817, ids: mr8d2817.r8d2817Ids },
  { key: 'r8d2818', cn: '勤勉肃', table: mr8d2818.R8D2818, of: mr8d2818.r8d2818Of, line: mr8d2818.r8d2818Line, level: mr8d2818.r8d2818Level, is: mr8d2818.isR8D2818, ids: mr8d2818.r8d2818Ids },
  { key: 'r8d2819', cn: '勤快肃', table: mr8d2819.R8D2819, of: mr8d2819.r8d2819Of, line: mr8d2819.r8d2819Line, level: mr8d2819.r8d2819Level, is: mr8d2819.isR8D2819, ids: mr8d2819.r8d2819Ids },
  { key: 'r8d2820', cn: '刻苦肃', table: mr8d2820.R8D2820, of: mr8d2820.r8d2820Of, line: mr8d2820.r8d2820Line, level: mr8d2820.r8d2820Level, is: mr8d2820.isR8D2820, ids: mr8d2820.r8d2820Ids },
  { key: 'r8d2821', cn: '认真肃', table: mr8d2821.R8D2821, of: mr8d2821.r8d2821Of, line: mr8d2821.r8d2821Line, level: mr8d2821.r8d2821Level, is: mr8d2821.isR8D2821, ids: mr8d2821.r8d2821Ids },
  { key: 'r8d2822', cn: '严谨肃', table: mr8d2822.R8D2822, of: mr8d2822.r8d2822Of, line: mr8d2822.r8d2822Line, level: mr8d2822.r8d2822Level, is: mr8d2822.isR8D2822, ids: mr8d2822.r8d2822Ids },
  { key: 'r8d2823', cn: '细致肃', table: mr8d2823.R8D2823, of: mr8d2823.r8d2823Of, line: mr8d2823.r8d2823Line, level: mr8d2823.r8d2823Level, is: mr8d2823.isR8D2823, ids: mr8d2823.r8d2823Ids },
  { key: 'r8d2824', cn: '细心肃', table: mr8d2824.R8D2824, of: mr8d2824.r8d2824Of, line: mr8d2824.r8d2824Line, level: mr8d2824.r8d2824Level, is: mr8d2824.isR8D2824, ids: mr8d2824.r8d2824Ids },
  { key: 'r8d2825', cn: '耐心肃', table: mr8d2825.R8D2825, of: mr8d2825.r8d2825Of, line: mr8d2825.r8d2825Line, level: mr8d2825.r8d2825Level, is: mr8d2825.isR8D2825, ids: mr8d2825.r8d2825Ids },
  { key: 'r8d2826', cn: '踏实肃', table: mr8d2826.R8D2826, of: mr8d2826.r8d2826Of, line: mr8d2826.r8d2826Line, level: mr8d2826.r8d2826Level, is: mr8d2826.isR8D2826, ids: mr8d2826.r8d2826Ids },
  { key: 'r8d2827', cn: '稳重肃', table: mr8d2827.R8D2827, of: mr8d2827.r8d2827Of, line: mr8d2827.r8d2827Line, level: mr8d2827.r8d2827Level, is: mr8d2827.isR8D2827, ids: mr8d2827.r8d2827Ids },
  { key: 'r8d2828', cn: '老实肃', table: mr8d2828.R8D2828, of: mr8d2828.r8d2828Of, line: mr8d2828.r8d2828Line, level: mr8d2828.r8d2828Level, is: mr8d2828.isR8D2828, ids: mr8d2828.r8d2828Ids },
  { key: 'r8d2829', cn: '忠厚肃', table: mr8d2829.R8D2829, of: mr8d2829.r8d2829Of, line: mr8d2829.r8d2829Line, level: mr8d2829.r8d2829Level, is: mr8d2829.isR8D2829, ids: mr8d2829.r8d2829Ids },
  { key: 'r8d2830', cn: '诚恳肃', table: mr8d2830.R8D2830, of: mr8d2830.r8d2830Of, line: mr8d2830.r8d2830Line, level: mr8d2830.r8d2830Level, is: mr8d2830.isR8D2830, ids: mr8d2830.r8d2830Ids },
  { key: 'r8d2831', cn: '热忱肃', table: mr8d2831.R8D2831, of: mr8d2831.r8d2831Of, line: mr8d2831.r8d2831Line, level: mr8d2831.r8d2831Level, is: mr8d2831.isR8D2831, ids: mr8d2831.r8d2831Ids },
  { key: 'r8d2832', cn: '热情肃', table: mr8d2832.R8D2832, of: mr8d2832.r8d2832Of, line: mr8d2832.r8d2832Line, level: mr8d2832.r8d2832Level, is: mr8d2832.isR8D2832, ids: mr8d2832.r8d2832Ids },
  { key: 'r8d2833', cn: '开朗肃', table: mr8d2833.R8D2833, of: mr8d2833.r8d2833Of, line: mr8d2833.r8d2833Line, level: mr8d2833.r8d2833Level, is: mr8d2833.isR8D2833, ids: mr8d2833.r8d2833Ids },
  { key: 'r8d2834', cn: '乐观肃', table: mr8d2834.R8D2834, of: mr8d2834.r8d2834Of, line: mr8d2834.r8d2834Line, level: mr8d2834.r8d2834Level, is: mr8d2834.isR8D2834, ids: mr8d2834.r8d2834Ids },
  { key: 'r8d2835', cn: '豁达肃', table: mr8d2835.R8D2835, of: mr8d2835.r8d2835Of, line: mr8d2835.r8d2835Line, level: mr8d2835.r8d2835Level, is: mr8d2835.isR8D2835, ids: mr8d2835.r8d2835Ids },
  { key: 'r8d2836', cn: '大度肃', table: mr8d2836.R8D2836, of: mr8d2836.r8d2836Of, line: mr8d2836.r8d2836Line, level: mr8d2836.r8d2836Level, is: mr8d2836.isR8D2836, ids: mr8d2836.r8d2836Ids },
  { key: 'r8d2837', cn: '宽容肃', table: mr8d2837.R8D2837, of: mr8d2837.r8d2837Of, line: mr8d2837.r8d2837Line, level: mr8d2837.r8d2837Level, is: mr8d2837.isR8D2837, ids: mr8d2837.r8d2837Ids },
  { key: 'r8d2838', cn: '和善肃', table: mr8d2838.R8D2838, of: mr8d2838.r8d2838Of, line: mr8d2838.r8d2838Line, level: mr8d2838.r8d2838Level, is: mr8d2838.isR8D2838, ids: mr8d2838.r8d2838Ids },
  { key: 'r8d2839', cn: '温和肃', table: mr8d2839.R8D2839, of: mr8d2839.r8d2839Of, line: mr8d2839.r8d2839Line, level: mr8d2839.r8d2839Level, is: mr8d2839.isR8D2839, ids: mr8d2839.r8d2839Ids },
  { key: 'r8d2840', cn: '亲切肃', table: mr8d2840.R8D2840, of: mr8d2840.r8d2840Of, line: mr8d2840.r8d2840Line, level: mr8d2840.r8d2840Level, is: mr8d2840.isR8D2840, ids: mr8d2840.r8d2840Ids },
  { key: 'r8d2841', cn: '谦逊肃', table: mr8d2841.R8D2841, of: mr8d2841.r8d2841Of, line: mr8d2841.r8d2841Line, level: mr8d2841.r8d2841Level, is: mr8d2841.isR8D2841, ids: mr8d2841.r8d2841Ids },
  { key: 'r8d2842', cn: '虚心肃', table: mr8d2842.R8D2842, of: mr8d2842.r8d2842Of, line: mr8d2842.r8d2842Line, level: mr8d2842.r8d2842Level, is: mr8d2842.isR8D2842, ids: mr8d2842.r8d2842Ids },
  { key: 'r8d2843', cn: '谨慎肃', table: mr8d2843.R8D2843, of: mr8d2843.r8d2843Of, line: mr8d2843.r8d2843Line, level: mr8d2843.r8d2843Level, is: mr8d2843.isR8D2843, ids: mr8d2843.r8d2843Ids },
  { key: 'r8d2844', cn: '小心肃', table: mr8d2844.R8D2844, of: mr8d2844.r8d2844Of, line: mr8d2844.r8d2844Line, level: mr8d2844.r8d2844Level, is: mr8d2844.isR8D2844, ids: mr8d2844.r8d2844Ids },
  { key: 'r8d2845', cn: '警觉肃', table: mr8d2845.R8D2845, of: mr8d2845.r8d2845Of, line: mr8d2845.r8d2845Line, level: mr8d2845.r8d2845Level, is: mr8d2845.isR8D2845, ids: mr8d2845.r8d2845Ids },
  { key: 'r8d2846', cn: '机警肃', table: mr8d2846.R8D2846, of: mr8d2846.r8d2846Of, line: mr8d2846.r8d2846Line, level: mr8d2846.r8d2846Level, is: mr8d2846.isR8D2846, ids: mr8d2846.r8d2846Ids },
  { key: 'r8d2847', cn: '精明肃', table: mr8d2847.R8D2847, of: mr8d2847.r8d2847Of, line: mr8d2847.r8d2847Line, level: mr8d2847.r8d2847Level, is: mr8d2847.isR8D2847, ids: mr8d2847.r8d2847Ids },
  { key: 'r8d2848', cn: '老练肃', table: mr8d2848.R8D2848, of: mr8d2848.r8d2848Of, line: mr8d2848.r8d2848Line, level: mr8d2848.r8d2848Level, is: mr8d2848.isR8D2848, ids: mr8d2848.r8d2848Ids },
  { key: 'r8d2849', cn: '圆滑肃', table: mr8d2849.R8D2849, of: mr8d2849.r8d2849Of, line: mr8d2849.r8d2849Line, level: mr8d2849.r8d2849Level, is: mr8d2849.isR8D2849, ids: mr8d2849.r8d2849Ids },
  { key: 'r8d2850', cn: '世故肃', table: mr8d2850.R8D2850, of: mr8d2850.r8d2850Of, line: mr8d2850.r8d2850Line, level: mr8d2850.r8d2850Level, is: mr8d2850.isR8D2850, ids: mr8d2850.r8d2850Ids },
  { key: 'r8d2851', cn: '正直肃', table: mr8d2851.R8D2851, of: mr8d2851.r8d2851Of, line: mr8d2851.r8d2851Line, level: mr8d2851.r8d2851Level, is: mr8d2851.isR8D2851, ids: mr8d2851.r8d2851Ids },
  { key: 'r8d2852', cn: '耿直肃', table: mr8d2852.R8D2852, of: mr8d2852.r8d2852Of, line: mr8d2852.r8d2852Line, level: mr8d2852.r8d2852Level, is: mr8d2852.isR8D2852, ids: mr8d2852.r8d2852Ids },
  { key: 'r8d2853', cn: '刚直肃', table: mr8d2853.R8D2853, of: mr8d2853.r8d2853Of, line: mr8d2853.r8d2853Line, level: mr8d2853.r8d2853Level, is: mr8d2853.isR8D2853, ids: mr8d2853.r8d2853Ids },
  { key: 'r8d2854', cn: '仗义肃', table: mr8d2854.R8D2854, of: mr8d2854.r8d2854Of, line: mr8d2854.r8d2854Line, level: mr8d2854.r8d2854Level, is: mr8d2854.isR8D2854, ids: mr8d2854.r8d2854Ids },
  { key: 'r8d2855', cn: '侠义肃', table: mr8d2855.R8D2855, of: mr8d2855.r8d2855Of, line: mr8d2855.r8d2855Line, level: mr8d2855.r8d2855Level, is: mr8d2855.isR8D2855, ids: mr8d2855.r8d2855Ids },
  { key: 'r8d2856', cn: '仁厚肃', table: mr8d2856.R8D2856, of: mr8d2856.r8d2856Of, line: mr8d2856.r8d2856Line, level: mr8d2856.r8d2856Level, is: mr8d2856.isR8D2856, ids: mr8d2856.r8d2856Ids },
  { key: 'r8d2857', cn: '慈悲肃', table: mr8d2857.R8D2857, of: mr8d2857.r8d2857Of, line: mr8d2857.r8d2857Line, level: mr8d2857.r8d2857Level, is: mr8d2857.isR8D2857, ids: mr8d2857.r8d2857Ids },
  { key: 'r8d2858', cn: '善良肃', table: mr8d2858.R8D2858, of: mr8d2858.r8d2858Of, line: mr8d2858.r8d2858Line, level: mr8d2858.r8d2858Level, is: mr8d2858.isR8D2858, ids: mr8d2858.r8d2858Ids },
  { key: 'r8d2859', cn: '纯真肃', table: mr8d2859.R8D2859, of: mr8d2859.r8d2859Of, line: mr8d2859.r8d2859Line, level: mr8d2859.r8d2859Level, is: mr8d2859.isR8D2859, ids: mr8d2859.r8d2859Ids },
  { key: 'r8d2860', cn: '朴实肃', table: mr8d2860.R8D2860, of: mr8d2860.r8d2860Of, line: mr8d2860.r8d2860Line, level: mr8d2860.r8d2860Level, is: mr8d2860.isR8D2860, ids: mr8d2860.r8d2860Ids },
  { key: 'r8d2861', cn: '幽默肃', table: mr8d2861.R8D2861, of: mr8d2861.r8d2861Of, line: mr8d2861.r8d2861Line, level: mr8d2861.r8d2861Level, is: mr8d2861.isR8D2861, ids: mr8d2861.r8d2861Ids },
  { key: 'r8d2862', cn: '诙谐肃', table: mr8d2862.R8D2862, of: mr8d2862.r8d2862Of, line: mr8d2862.r8d2862Line, level: mr8d2862.r8d2862Level, is: mr8d2862.isR8D2862, ids: mr8d2862.r8d2862Ids },
  { key: 'r8d2863', cn: '风趣肃', table: mr8d2863.R8D2863, of: mr8d2863.r8d2863Of, line: mr8d2863.r8d2863Line, level: mr8d2863.r8d2863Level, is: mr8d2863.isR8D2863, ids: mr8d2863.r8d2863Ids },
  { key: 'r8d2864', cn: '滑稽肃', table: mr8d2864.R8D2864, of: mr8d2864.r8d2864Of, line: mr8d2864.r8d2864Line, level: mr8d2864.r8d2864Level, is: mr8d2864.isR8D2864, ids: mr8d2864.r8d2864Ids },
  { key: 'r8d2865', cn: '自信肃', table: mr8d2865.R8D2865, of: mr8d2865.r8d2865Of, line: mr8d2865.r8d2865Line, level: mr8d2865.r8d2865Level, is: mr8d2865.isR8D2865, ids: mr8d2865.r8d2865Ids },
  { key: 'r8d2866', cn: '自强肃', table: mr8d2866.R8D2866, of: mr8d2866.r8d2866Of, line: mr8d2866.r8d2866Line, level: mr8d2866.r8d2866Level, is: mr8d2866.isR8D2866, ids: mr8d2866.r8d2866Ids },
  { key: 'r8d2867', cn: '自立肃', table: mr8d2867.R8D2867, of: mr8d2867.r8d2867Of, line: mr8d2867.r8d2867Line, level: mr8d2867.r8d2867Level, is: mr8d2867.isR8D2867, ids: mr8d2867.r8d2867Ids },
  { key: 'r8d2868', cn: '勇猛肃', table: mr8d2868.R8D2868, of: mr8d2868.r8d2868Of, line: mr8d2868.r8d2868Line, level: mr8d2868.r8d2868Level, is: mr8d2868.isR8D2868, ids: mr8d2868.r8d2868Ids },
  { key: 'r8d2869', cn: '英勇肃', table: mr8d2869.R8D2869, of: mr8d2869.r8d2869Of, line: mr8d2869.r8d2869Line, level: mr8d2869.r8d2869Level, is: mr8d2869.isR8D2869, ids: mr8d2869.r8d2869Ids },
  { key: 'r8d2870', cn: '无畏肃', table: mr8d2870.R8D2870, of: mr8d2870.r8d2870Of, line: mr8d2870.r8d2870Line, level: mr8d2870.r8d2870Level, is: mr8d2870.isR8D2870, ids: mr8d2870.r8d2870Ids },
  { key: 'r8d2871', cn: '大胆肃', table: mr8d2871.R8D2871, of: mr8d2871.r8d2871Of, line: mr8d2871.r8d2871Line, level: mr8d2871.r8d2871Level, is: mr8d2871.isR8D2871, ids: mr8d2871.r8d2871Ids },
  { key: 'r8d2872', cn: '豪爽肃', table: mr8d2872.R8D2872, of: mr8d2872.r8d2872Of, line: mr8d2872.r8d2872Line, level: mr8d2872.r8d2872Level, is: mr8d2872.isR8D2872, ids: mr8d2872.r8d2872Ids },
  { key: 'r8d2873', cn: '豪迈肃', table: mr8d2873.R8D2873, of: mr8d2873.r8d2873Of, line: mr8d2873.r8d2873Line, level: mr8d2873.r8d2873Level, is: mr8d2873.isR8D2873, ids: mr8d2873.r8d2873Ids },
  { key: 'r8d2874', cn: '粗犷肃', table: mr8d2874.R8D2874, of: mr8d2874.r8d2874Of, line: mr8d2874.r8d2874Line, level: mr8d2874.r8d2874Level, is: mr8d2874.isR8D2874, ids: mr8d2874.r8d2874Ids },
  { key: 'r8d2875', cn: '豪放肃', table: mr8d2875.R8D2875, of: mr8d2875.r8d2875Of, line: mr8d2875.r8d2875Line, level: mr8d2875.r8d2875Level, is: mr8d2875.isR8D2875, ids: mr8d2875.r8d2875Ids },
  { key: 'r8d2876', cn: '直率肃', table: mr8d2876.R8D2876, of: mr8d2876.r8d2876Of, line: mr8d2876.r8d2876Line, level: mr8d2876.r8d2876Level, is: mr8d2876.isR8D2876, ids: mr8d2876.r8d2876Ids },
  { key: 'r8d2877', cn: '坦率肃', table: mr8d2877.R8D2877, of: mr8d2877.r8d2877Of, line: mr8d2877.r8d2877Line, level: mr8d2877.r8d2877Level, is: mr8d2877.isR8D2877, ids: mr8d2877.r8d2877Ids },
  { key: 'r8d2878', cn: '真诚肃', table: mr8d2878.R8D2878, of: mr8d2878.r8d2878Of, line: mr8d2878.r8d2878Line, level: mr8d2878.r8d2878Level, is: mr8d2878.isR8D2878, ids: mr8d2878.r8d2878Ids },
  { key: 'r8d2879', cn: '细腻肃', table: mr8d2879.R8D2879, of: mr8d2879.r8d2879Of, line: mr8d2879.r8d2879Line, level: mr8d2879.r8d2879Level, is: mr8d2879.isR8D2879, ids: mr8d2879.r8d2879Ids },
  { key: 'r8d2880', cn: '温柔肃', table: mr8d2880.R8D2880, of: mr8d2880.r8d2880Of, line: mr8d2880.r8d2880Line, level: mr8d2880.r8d2880Level, is: mr8d2880.isR8D2880, ids: mr8d2880.r8d2880Ids },
  { key: 'r8d2881', cn: '体贴肃', table: mr8d2881.R8D2881, of: mr8d2881.r8d2881Of, line: mr8d2881.r8d2881Line, level: mr8d2881.r8d2881Level, is: mr8d2881.isR8D2881, ids: mr8d2881.r8d2881Ids },
  { key: 'r8d2882', cn: '周到肃', table: mr8d2882.R8D2882, of: mr8d2882.r8d2882Of, line: mr8d2882.r8d2882Line, level: mr8d2882.r8d2882Level, is: mr8d2882.isR8D2882, ids: mr8d2882.r8d2882Ids },
  { key: 'r8d2883', cn: '勤俭肃', table: mr8d2883.R8D2883, of: mr8d2883.r8d2883Of, line: mr8d2883.r8d2883Line, level: mr8d2883.r8d2883Level, is: mr8d2883.isR8D2883, ids: mr8d2883.r8d2883Ids },
  { key: 'r8d2884', cn: '朴素肃', table: mr8d2884.R8D2884, of: mr8d2884.r8d2884Of, line: mr8d2884.r8d2884Line, level: mr8d2884.r8d2884Level, is: mr8d2884.isR8D2884, ids: mr8d2884.r8d2884Ids },
  { key: 'r8d2885', cn: '节俭肃', table: mr8d2885.R8D2885, of: mr8d2885.r8d2885Of, line: mr8d2885.r8d2885Line, level: mr8d2885.r8d2885Level, is: mr8d2885.isR8D2885, ids: mr8d2885.r8d2885Ids },
  { key: 'r8d2886', cn: '节约肃', table: mr8d2886.R8D2886, of: mr8d2886.r8d2886Of, line: mr8d2886.r8d2886Line, level: mr8d2886.r8d2886Level, is: mr8d2886.isR8D2886, ids: mr8d2886.r8d2886Ids },
  { key: 'r8d2887', cn: '廉洁肃', table: mr8d2887.R8D2887, of: mr8d2887.r8d2887Of, line: mr8d2887.r8d2887Line, level: mr8d2887.r8d2887Level, is: mr8d2887.isR8D2887, ids: mr8d2887.r8d2887Ids },
  { key: 'r8d2888', cn: '清白肃', table: mr8d2888.R8D2888, of: mr8d2888.r8d2888Of, line: mr8d2888.r8d2888Line, level: mr8d2888.r8d2888Level, is: mr8d2888.isR8D2888, ids: mr8d2888.r8d2888Ids },
  { key: 'r8d2889', cn: '守信肃', table: mr8d2889.R8D2889, of: mr8d2889.r8d2889Of, line: mr8d2889.r8d2889Line, level: mr8d2889.r8d2889Level, is: mr8d2889.isR8D2889, ids: mr8d2889.r8d2889Ids },
  { key: 'r8d2890', cn: '守时肃', table: mr8d2890.R8D2890, of: mr8d2890.r8d2890Of, line: mr8d2890.r8d2890Line, level: mr8d2890.r8d2890Level, is: mr8d2890.isR8D2890, ids: mr8d2890.r8d2890Ids },
  { key: 'r8d2891', cn: '负责肃', table: mr8d2891.R8D2891, of: mr8d2891.r8d2891Of, line: mr8d2891.r8d2891Line, level: mr8d2891.r8d2891Level, is: mr8d2891.isR8D2891, ids: mr8d2891.r8d2891Ids },
  { key: 'r8d2892', cn: '担当肃', table: mr8d2892.R8D2892, of: mr8d2892.r8d2892Of, line: mr8d2892.r8d2892Line, level: mr8d2892.r8d2892Level, is: mr8d2892.isR8D2892, ids: mr8d2892.r8d2892Ids },
  { key: 'r8d2893', cn: '无私肃', table: mr8d2893.R8D2893, of: mr8d2893.r8d2893Of, line: mr8d2893.r8d2893Line, level: mr8d2893.r8d2893Level, is: mr8d2893.isR8D2893, ids: mr8d2893.r8d2893Ids },
  { key: 'r8d2894', cn: '慷慨肃', table: mr8d2894.R8D2894, of: mr8d2894.r8d2894Of, line: mr8d2894.r8d2894Line, level: mr8d2894.r8d2894Level, is: mr8d2894.isR8D2894, ids: mr8d2894.r8d2894Ids },
  { key: 'r8d2895', cn: '大方肃', table: mr8d2895.R8D2895, of: mr8d2895.r8d2895Of, line: mr8d2895.r8d2895Line, level: mr8d2895.r8d2895Level, is: mr8d2895.isR8D2895, ids: mr8d2895.r8d2895Ids },
  { key: 'r8d2896', cn: '专心肃', table: mr8d2896.R8D2896, of: mr8d2896.r8d2896Of, line: mr8d2896.r8d2896Line, level: mr8d2896.r8d2896Level, is: mr8d2896.isR8D2896, ids: mr8d2896.r8d2896Ids },
  { key: 'r8d2897', cn: '恒心肃', table: mr8d2897.R8D2897, of: mr8d2897.r8d2897Of, line: mr8d2897.r8d2897Line, level: mr8d2897.r8d2897Level, is: mr8d2897.isR8D2897, ids: mr8d2897.r8d2897Ids },
  { key: 'r8d2898', cn: '毅力肃', table: mr8d2898.R8D2898, of: mr8d2898.r8d2898Of, line: mr8d2898.r8d2898Line, level: mr8d2898.r8d2898Level, is: mr8d2898.isR8D2898, ids: mr8d2898.r8d2898Ids },
  { key: 'r8d2899', cn: '机智肃', table: mr8d2899.R8D2899, of: mr8d2899.r8d2899Of, line: mr8d2899.r8d2899Line, level: mr8d2899.r8d2899Level, is: mr8d2899.isR8D2899, ids: mr8d2899.r8d2899Ids },
  { key: 'r8d2900', cn: '灵巧肃', table: mr8d2900.R8D2900, of: mr8d2900.r8d2900Of, line: mr8d2900.r8d2900Line, level: mr8d2900.r8d2900Level, is: mr8d2900.isR8D2900, ids: mr8d2900.r8d2900Ids },
  { key: 'r8d2901', cn: '聪慧穆', table: mr8d2901.R8D2901, of: mr8d2901.r8d2901Of, line: mr8d2901.r8d2901Line, level: mr8d2901.r8d2901Level, is: mr8d2901.isR8D2901, ids: mr8d2901.r8d2901Ids },
  { key: 'r8d2902', cn: '睿智穆', table: mr8d2902.R8D2902, of: mr8d2902.r8d2902Of, line: mr8d2902.r8d2902Line, level: mr8d2902.r8d2902Level, is: mr8d2902.isR8D2902, ids: mr8d2902.r8d2902Ids },
  { key: 'r8d2903', cn: '机敏穆', table: mr8d2903.R8D2903, of: mr8d2903.r8d2903Of, line: mr8d2903.r8d2903Line, level: mr8d2903.r8d2903Level, is: mr8d2903.isR8D2903, ids: mr8d2903.r8d2903Ids },
  { key: 'r8d2904', cn: '伶俐穆', table: mr8d2904.R8D2904, of: mr8d2904.r8d2904Of, line: mr8d2904.r8d2904Line, level: mr8d2904.r8d2904Level, is: mr8d2904.isR8D2904, ids: mr8d2904.r8d2904Ids },
  { key: 'r8d2905', cn: '敏锐穆', table: mr8d2905.R8D2905, of: mr8d2905.r8d2905Of, line: mr8d2905.r8d2905Line, level: mr8d2905.r8d2905Level, is: mr8d2905.isR8D2905, ids: mr8d2905.r8d2905Ids },
  { key: 'r8d2906', cn: '果敢穆', table: mr8d2906.R8D2906, of: mr8d2906.r8d2906Of, line: mr8d2906.r8d2906Line, level: mr8d2906.r8d2906Level, is: mr8d2906.isR8D2906, ids: mr8d2906.r8d2906Ids },
  { key: 'r8d2907', cn: '坚毅穆', table: mr8d2907.R8D2907, of: mr8d2907.r8d2907Of, line: mr8d2907.r8d2907Line, level: mr8d2907.r8d2907Level, is: mr8d2907.isR8D2907, ids: mr8d2907.r8d2907Ids },
  { key: 'r8d2908', cn: '沉稳穆', table: mr8d2908.R8D2908, of: mr8d2908.r8d2908Of, line: mr8d2908.r8d2908Line, level: mr8d2908.r8d2908Level, is: mr8d2908.isR8D2908, ids: mr8d2908.r8d2908Ids },
  { key: 'r8d2909', cn: '沉着穆', table: mr8d2909.R8D2909, of: mr8d2909.r8d2909Of, line: mr8d2909.r8d2909Line, level: mr8d2909.r8d2909Level, is: mr8d2909.isR8D2909, ids: mr8d2909.r8d2909Ids },
  { key: 'r8d2910', cn: '冷静穆', table: mr8d2910.R8D2910, of: mr8d2910.r8d2910Of, line: mr8d2910.r8d2910Line, level: mr8d2910.r8d2910Level, is: mr8d2910.isR8D2910, ids: mr8d2910.r8d2910Ids },
  { key: 'r8d2911', cn: '从容穆', table: mr8d2911.R8D2911, of: mr8d2911.r8d2911Of, line: mr8d2911.r8d2911Line, level: mr8d2911.r8d2911Level, is: mr8d2911.isR8D2911, ids: mr8d2911.r8d2911Ids },
  { key: 'r8d2912', cn: '镇定穆', table: mr8d2912.R8D2912, of: mr8d2912.r8d2912Of, line: mr8d2912.r8d2912Line, level: mr8d2912.r8d2912Level, is: mr8d2912.isR8D2912, ids: mr8d2912.r8d2912Ids },
  { key: 'r8d2913', cn: '果断穆', table: mr8d2913.R8D2913, of: mr8d2913.r8d2913Of, line: mr8d2913.r8d2913Line, level: mr8d2913.r8d2913Level, is: mr8d2913.isR8D2913, ids: mr8d2913.r8d2913Ids },
  { key: 'r8d2914', cn: '决绝穆', table: mr8d2914.R8D2914, of: mr8d2914.r8d2914Of, line: mr8d2914.r8d2914Line, level: mr8d2914.r8d2914Level, is: mr8d2914.isR8D2914, ids: mr8d2914.r8d2914Ids },
  { key: 'r8d2915', cn: '刚强穆', table: mr8d2915.R8D2915, of: mr8d2915.r8d2915Of, line: mr8d2915.r8d2915Line, level: mr8d2915.r8d2915Level, is: mr8d2915.isR8D2915, ids: mr8d2915.r8d2915Ids },
  { key: 'r8d2916', cn: '倔强穆', table: mr8d2916.R8D2916, of: mr8d2916.r8d2916Of, line: mr8d2916.r8d2916Line, level: mr8d2916.r8d2916Level, is: mr8d2916.isR8D2916, ids: mr8d2916.r8d2916Ids },
  { key: 'r8d2917', cn: '执着穆', table: mr8d2917.R8D2917, of: mr8d2917.r8d2917Of, line: mr8d2917.r8d2917Line, level: mr8d2917.r8d2917Level, is: mr8d2917.isR8D2917, ids: mr8d2917.r8d2917Ids },
  { key: 'r8d2918', cn: '勤勉穆', table: mr8d2918.R8D2918, of: mr8d2918.r8d2918Of, line: mr8d2918.r8d2918Line, level: mr8d2918.r8d2918Level, is: mr8d2918.isR8D2918, ids: mr8d2918.r8d2918Ids },
  { key: 'r8d2919', cn: '勤快穆', table: mr8d2919.R8D2919, of: mr8d2919.r8d2919Of, line: mr8d2919.r8d2919Line, level: mr8d2919.r8d2919Level, is: mr8d2919.isR8D2919, ids: mr8d2919.r8d2919Ids },
  { key: 'r8d2920', cn: '刻苦穆', table: mr8d2920.R8D2920, of: mr8d2920.r8d2920Of, line: mr8d2920.r8d2920Line, level: mr8d2920.r8d2920Level, is: mr8d2920.isR8D2920, ids: mr8d2920.r8d2920Ids },
  { key: 'r8d2921', cn: '认真穆', table: mr8d2921.R8D2921, of: mr8d2921.r8d2921Of, line: mr8d2921.r8d2921Line, level: mr8d2921.r8d2921Level, is: mr8d2921.isR8D2921, ids: mr8d2921.r8d2921Ids },
  { key: 'r8d2922', cn: '严谨穆', table: mr8d2922.R8D2922, of: mr8d2922.r8d2922Of, line: mr8d2922.r8d2922Line, level: mr8d2922.r8d2922Level, is: mr8d2922.isR8D2922, ids: mr8d2922.r8d2922Ids },
  { key: 'r8d2923', cn: '细致穆', table: mr8d2923.R8D2923, of: mr8d2923.r8d2923Of, line: mr8d2923.r8d2923Line, level: mr8d2923.r8d2923Level, is: mr8d2923.isR8D2923, ids: mr8d2923.r8d2923Ids },
  { key: 'r8d2924', cn: '细心穆', table: mr8d2924.R8D2924, of: mr8d2924.r8d2924Of, line: mr8d2924.r8d2924Line, level: mr8d2924.r8d2924Level, is: mr8d2924.isR8D2924, ids: mr8d2924.r8d2924Ids },
  { key: 'r8d2925', cn: '耐心穆', table: mr8d2925.R8D2925, of: mr8d2925.r8d2925Of, line: mr8d2925.r8d2925Line, level: mr8d2925.r8d2925Level, is: mr8d2925.isR8D2925, ids: mr8d2925.r8d2925Ids },
  { key: 'r8d2926', cn: '踏实穆', table: mr8d2926.R8D2926, of: mr8d2926.r8d2926Of, line: mr8d2926.r8d2926Line, level: mr8d2926.r8d2926Level, is: mr8d2926.isR8D2926, ids: mr8d2926.r8d2926Ids },
  { key: 'r8d2927', cn: '稳重穆', table: mr8d2927.R8D2927, of: mr8d2927.r8d2927Of, line: mr8d2927.r8d2927Line, level: mr8d2927.r8d2927Level, is: mr8d2927.isR8D2927, ids: mr8d2927.r8d2927Ids },
  { key: 'r8d2928', cn: '老实穆', table: mr8d2928.R8D2928, of: mr8d2928.r8d2928Of, line: mr8d2928.r8d2928Line, level: mr8d2928.r8d2928Level, is: mr8d2928.isR8D2928, ids: mr8d2928.r8d2928Ids },
  { key: 'r8d2929', cn: '忠厚穆', table: mr8d2929.R8D2929, of: mr8d2929.r8d2929Of, line: mr8d2929.r8d2929Line, level: mr8d2929.r8d2929Level, is: mr8d2929.isR8D2929, ids: mr8d2929.r8d2929Ids },
  { key: 'r8d2930', cn: '诚恳穆', table: mr8d2930.R8D2930, of: mr8d2930.r8d2930Of, line: mr8d2930.r8d2930Line, level: mr8d2930.r8d2930Level, is: mr8d2930.isR8D2930, ids: mr8d2930.r8d2930Ids },
  { key: 'r8d2931', cn: '热忱穆', table: mr8d2931.R8D2931, of: mr8d2931.r8d2931Of, line: mr8d2931.r8d2931Line, level: mr8d2931.r8d2931Level, is: mr8d2931.isR8D2931, ids: mr8d2931.r8d2931Ids },
  { key: 'r8d2932', cn: '热情穆', table: mr8d2932.R8D2932, of: mr8d2932.r8d2932Of, line: mr8d2932.r8d2932Line, level: mr8d2932.r8d2932Level, is: mr8d2932.isR8D2932, ids: mr8d2932.r8d2932Ids },
  { key: 'r8d2933', cn: '开朗穆', table: mr8d2933.R8D2933, of: mr8d2933.r8d2933Of, line: mr8d2933.r8d2933Line, level: mr8d2933.r8d2933Level, is: mr8d2933.isR8D2933, ids: mr8d2933.r8d2933Ids },
  { key: 'r8d2934', cn: '乐观穆', table: mr8d2934.R8D2934, of: mr8d2934.r8d2934Of, line: mr8d2934.r8d2934Line, level: mr8d2934.r8d2934Level, is: mr8d2934.isR8D2934, ids: mr8d2934.r8d2934Ids },
  { key: 'r8d2935', cn: '豁达穆', table: mr8d2935.R8D2935, of: mr8d2935.r8d2935Of, line: mr8d2935.r8d2935Line, level: mr8d2935.r8d2935Level, is: mr8d2935.isR8D2935, ids: mr8d2935.r8d2935Ids },
  { key: 'r8d2936', cn: '大度穆', table: mr8d2936.R8D2936, of: mr8d2936.r8d2936Of, line: mr8d2936.r8d2936Line, level: mr8d2936.r8d2936Level, is: mr8d2936.isR8D2936, ids: mr8d2936.r8d2936Ids },
  { key: 'r8d2937', cn: '宽容穆', table: mr8d2937.R8D2937, of: mr8d2937.r8d2937Of, line: mr8d2937.r8d2937Line, level: mr8d2937.r8d2937Level, is: mr8d2937.isR8D2937, ids: mr8d2937.r8d2937Ids },
  { key: 'r8d2938', cn: '和善穆', table: mr8d2938.R8D2938, of: mr8d2938.r8d2938Of, line: mr8d2938.r8d2938Line, level: mr8d2938.r8d2938Level, is: mr8d2938.isR8D2938, ids: mr8d2938.r8d2938Ids },
  { key: 'r8d2939', cn: '温和穆', table: mr8d2939.R8D2939, of: mr8d2939.r8d2939Of, line: mr8d2939.r8d2939Line, level: mr8d2939.r8d2939Level, is: mr8d2939.isR8D2939, ids: mr8d2939.r8d2939Ids },
  { key: 'r8d2940', cn: '亲切穆', table: mr8d2940.R8D2940, of: mr8d2940.r8d2940Of, line: mr8d2940.r8d2940Line, level: mr8d2940.r8d2940Level, is: mr8d2940.isR8D2940, ids: mr8d2940.r8d2940Ids },
  { key: 'r8d2941', cn: '谦逊穆', table: mr8d2941.R8D2941, of: mr8d2941.r8d2941Of, line: mr8d2941.r8d2941Line, level: mr8d2941.r8d2941Level, is: mr8d2941.isR8D2941, ids: mr8d2941.r8d2941Ids },
  { key: 'r8d2942', cn: '虚心穆', table: mr8d2942.R8D2942, of: mr8d2942.r8d2942Of, line: mr8d2942.r8d2942Line, level: mr8d2942.r8d2942Level, is: mr8d2942.isR8D2942, ids: mr8d2942.r8d2942Ids },
  { key: 'r8d2943', cn: '谨慎穆', table: mr8d2943.R8D2943, of: mr8d2943.r8d2943Of, line: mr8d2943.r8d2943Line, level: mr8d2943.r8d2943Level, is: mr8d2943.isR8D2943, ids: mr8d2943.r8d2943Ids },
  { key: 'r8d2944', cn: '小心穆', table: mr8d2944.R8D2944, of: mr8d2944.r8d2944Of, line: mr8d2944.r8d2944Line, level: mr8d2944.r8d2944Level, is: mr8d2944.isR8D2944, ids: mr8d2944.r8d2944Ids },
  { key: 'r8d2945', cn: '警觉穆', table: mr8d2945.R8D2945, of: mr8d2945.r8d2945Of, line: mr8d2945.r8d2945Line, level: mr8d2945.r8d2945Level, is: mr8d2945.isR8D2945, ids: mr8d2945.r8d2945Ids },
  { key: 'r8d2946', cn: '机警穆', table: mr8d2946.R8D2946, of: mr8d2946.r8d2946Of, line: mr8d2946.r8d2946Line, level: mr8d2946.r8d2946Level, is: mr8d2946.isR8D2946, ids: mr8d2946.r8d2946Ids },
  { key: 'r8d2947', cn: '精明穆', table: mr8d2947.R8D2947, of: mr8d2947.r8d2947Of, line: mr8d2947.r8d2947Line, level: mr8d2947.r8d2947Level, is: mr8d2947.isR8D2947, ids: mr8d2947.r8d2947Ids },
  { key: 'r8d2948', cn: '老练穆', table: mr8d2948.R8D2948, of: mr8d2948.r8d2948Of, line: mr8d2948.r8d2948Line, level: mr8d2948.r8d2948Level, is: mr8d2948.isR8D2948, ids: mr8d2948.r8d2948Ids },
  { key: 'r8d2949', cn: '圆滑穆', table: mr8d2949.R8D2949, of: mr8d2949.r8d2949Of, line: mr8d2949.r8d2949Line, level: mr8d2949.r8d2949Level, is: mr8d2949.isR8D2949, ids: mr8d2949.r8d2949Ids },
  { key: 'r8d2950', cn: '世故穆', table: mr8d2950.R8D2950, of: mr8d2950.r8d2950Of, line: mr8d2950.r8d2950Line, level: mr8d2950.r8d2950Level, is: mr8d2950.isR8D2950, ids: mr8d2950.r8d2950Ids },
  { key: 'r8d2951', cn: '正直穆', table: mr8d2951.R8D2951, of: mr8d2951.r8d2951Of, line: mr8d2951.r8d2951Line, level: mr8d2951.r8d2951Level, is: mr8d2951.isR8D2951, ids: mr8d2951.r8d2951Ids },
  { key: 'r8d2952', cn: '耿直穆', table: mr8d2952.R8D2952, of: mr8d2952.r8d2952Of, line: mr8d2952.r8d2952Line, level: mr8d2952.r8d2952Level, is: mr8d2952.isR8D2952, ids: mr8d2952.r8d2952Ids },
  { key: 'r8d2953', cn: '刚直穆', table: mr8d2953.R8D2953, of: mr8d2953.r8d2953Of, line: mr8d2953.r8d2953Line, level: mr8d2953.r8d2953Level, is: mr8d2953.isR8D2953, ids: mr8d2953.r8d2953Ids },
  { key: 'r8d2954', cn: '仗义穆', table: mr8d2954.R8D2954, of: mr8d2954.r8d2954Of, line: mr8d2954.r8d2954Line, level: mr8d2954.r8d2954Level, is: mr8d2954.isR8D2954, ids: mr8d2954.r8d2954Ids },
  { key: 'r8d2955', cn: '侠义穆', table: mr8d2955.R8D2955, of: mr8d2955.r8d2955Of, line: mr8d2955.r8d2955Line, level: mr8d2955.r8d2955Level, is: mr8d2955.isR8D2955, ids: mr8d2955.r8d2955Ids },
  { key: 'r8d2956', cn: '仁厚穆', table: mr8d2956.R8D2956, of: mr8d2956.r8d2956Of, line: mr8d2956.r8d2956Line, level: mr8d2956.r8d2956Level, is: mr8d2956.isR8D2956, ids: mr8d2956.r8d2956Ids },
  { key: 'r8d2957', cn: '慈悲穆', table: mr8d2957.R8D2957, of: mr8d2957.r8d2957Of, line: mr8d2957.r8d2957Line, level: mr8d2957.r8d2957Level, is: mr8d2957.isR8D2957, ids: mr8d2957.r8d2957Ids },
  { key: 'r8d2958', cn: '善良穆', table: mr8d2958.R8D2958, of: mr8d2958.r8d2958Of, line: mr8d2958.r8d2958Line, level: mr8d2958.r8d2958Level, is: mr8d2958.isR8D2958, ids: mr8d2958.r8d2958Ids },
  { key: 'r8d2959', cn: '纯真穆', table: mr8d2959.R8D2959, of: mr8d2959.r8d2959Of, line: mr8d2959.r8d2959Line, level: mr8d2959.r8d2959Level, is: mr8d2959.isR8D2959, ids: mr8d2959.r8d2959Ids },
  { key: 'r8d2960', cn: '朴实穆', table: mr8d2960.R8D2960, of: mr8d2960.r8d2960Of, line: mr8d2960.r8d2960Line, level: mr8d2960.r8d2960Level, is: mr8d2960.isR8D2960, ids: mr8d2960.r8d2960Ids },
  { key: 'r8d2961', cn: '幽默穆', table: mr8d2961.R8D2961, of: mr8d2961.r8d2961Of, line: mr8d2961.r8d2961Line, level: mr8d2961.r8d2961Level, is: mr8d2961.isR8D2961, ids: mr8d2961.r8d2961Ids },
  { key: 'r8d2962', cn: '诙谐穆', table: mr8d2962.R8D2962, of: mr8d2962.r8d2962Of, line: mr8d2962.r8d2962Line, level: mr8d2962.r8d2962Level, is: mr8d2962.isR8D2962, ids: mr8d2962.r8d2962Ids },
  { key: 'r8d2963', cn: '风趣穆', table: mr8d2963.R8D2963, of: mr8d2963.r8d2963Of, line: mr8d2963.r8d2963Line, level: mr8d2963.r8d2963Level, is: mr8d2963.isR8D2963, ids: mr8d2963.r8d2963Ids },
  { key: 'r8d2964', cn: '滑稽穆', table: mr8d2964.R8D2964, of: mr8d2964.r8d2964Of, line: mr8d2964.r8d2964Line, level: mr8d2964.r8d2964Level, is: mr8d2964.isR8D2964, ids: mr8d2964.r8d2964Ids },
  { key: 'r8d2965', cn: '自信穆', table: mr8d2965.R8D2965, of: mr8d2965.r8d2965Of, line: mr8d2965.r8d2965Line, level: mr8d2965.r8d2965Level, is: mr8d2965.isR8D2965, ids: mr8d2965.r8d2965Ids },
  { key: 'r8d2966', cn: '自强穆', table: mr8d2966.R8D2966, of: mr8d2966.r8d2966Of, line: mr8d2966.r8d2966Line, level: mr8d2966.r8d2966Level, is: mr8d2966.isR8D2966, ids: mr8d2966.r8d2966Ids },
  { key: 'r8d2967', cn: '自立穆', table: mr8d2967.R8D2967, of: mr8d2967.r8d2967Of, line: mr8d2967.r8d2967Line, level: mr8d2967.r8d2967Level, is: mr8d2967.isR8D2967, ids: mr8d2967.r8d2967Ids },
  { key: 'r8d2968', cn: '勇猛穆', table: mr8d2968.R8D2968, of: mr8d2968.r8d2968Of, line: mr8d2968.r8d2968Line, level: mr8d2968.r8d2968Level, is: mr8d2968.isR8D2968, ids: mr8d2968.r8d2968Ids },
  { key: 'r8d2969', cn: '英勇穆', table: mr8d2969.R8D2969, of: mr8d2969.r8d2969Of, line: mr8d2969.r8d2969Line, level: mr8d2969.r8d2969Level, is: mr8d2969.isR8D2969, ids: mr8d2969.r8d2969Ids },
  { key: 'r8d2970', cn: '无畏穆', table: mr8d2970.R8D2970, of: mr8d2970.r8d2970Of, line: mr8d2970.r8d2970Line, level: mr8d2970.r8d2970Level, is: mr8d2970.isR8D2970, ids: mr8d2970.r8d2970Ids },
  { key: 'r8d2971', cn: '大胆穆', table: mr8d2971.R8D2971, of: mr8d2971.r8d2971Of, line: mr8d2971.r8d2971Line, level: mr8d2971.r8d2971Level, is: mr8d2971.isR8D2971, ids: mr8d2971.r8d2971Ids },
  { key: 'r8d2972', cn: '豪爽穆', table: mr8d2972.R8D2972, of: mr8d2972.r8d2972Of, line: mr8d2972.r8d2972Line, level: mr8d2972.r8d2972Level, is: mr8d2972.isR8D2972, ids: mr8d2972.r8d2972Ids },
  { key: 'r8d2973', cn: '豪迈穆', table: mr8d2973.R8D2973, of: mr8d2973.r8d2973Of, line: mr8d2973.r8d2973Line, level: mr8d2973.r8d2973Level, is: mr8d2973.isR8D2973, ids: mr8d2973.r8d2973Ids },
  { key: 'r8d2974', cn: '粗犷穆', table: mr8d2974.R8D2974, of: mr8d2974.r8d2974Of, line: mr8d2974.r8d2974Line, level: mr8d2974.r8d2974Level, is: mr8d2974.isR8D2974, ids: mr8d2974.r8d2974Ids },
  { key: 'r8d2975', cn: '豪放穆', table: mr8d2975.R8D2975, of: mr8d2975.r8d2975Of, line: mr8d2975.r8d2975Line, level: mr8d2975.r8d2975Level, is: mr8d2975.isR8D2975, ids: mr8d2975.r8d2975Ids },
  { key: 'r8d2976', cn: '直率穆', table: mr8d2976.R8D2976, of: mr8d2976.r8d2976Of, line: mr8d2976.r8d2976Line, level: mr8d2976.r8d2976Level, is: mr8d2976.isR8D2976, ids: mr8d2976.r8d2976Ids },
  { key: 'r8d2977', cn: '坦率穆', table: mr8d2977.R8D2977, of: mr8d2977.r8d2977Of, line: mr8d2977.r8d2977Line, level: mr8d2977.r8d2977Level, is: mr8d2977.isR8D2977, ids: mr8d2977.r8d2977Ids },
  { key: 'r8d2978', cn: '真诚穆', table: mr8d2978.R8D2978, of: mr8d2978.r8d2978Of, line: mr8d2978.r8d2978Line, level: mr8d2978.r8d2978Level, is: mr8d2978.isR8D2978, ids: mr8d2978.r8d2978Ids },
  { key: 'r8d2979', cn: '细腻穆', table: mr8d2979.R8D2979, of: mr8d2979.r8d2979Of, line: mr8d2979.r8d2979Line, level: mr8d2979.r8d2979Level, is: mr8d2979.isR8D2979, ids: mr8d2979.r8d2979Ids },
  { key: 'r8d2980', cn: '温柔穆', table: mr8d2980.R8D2980, of: mr8d2980.r8d2980Of, line: mr8d2980.r8d2980Line, level: mr8d2980.r8d2980Level, is: mr8d2980.isR8D2980, ids: mr8d2980.r8d2980Ids },
  { key: 'r8d2981', cn: '体贴穆', table: mr8d2981.R8D2981, of: mr8d2981.r8d2981Of, line: mr8d2981.r8d2981Line, level: mr8d2981.r8d2981Level, is: mr8d2981.isR8D2981, ids: mr8d2981.r8d2981Ids },
  { key: 'r8d2982', cn: '周到穆', table: mr8d2982.R8D2982, of: mr8d2982.r8d2982Of, line: mr8d2982.r8d2982Line, level: mr8d2982.r8d2982Level, is: mr8d2982.isR8D2982, ids: mr8d2982.r8d2982Ids },
  { key: 'r8d2983', cn: '勤俭穆', table: mr8d2983.R8D2983, of: mr8d2983.r8d2983Of, line: mr8d2983.r8d2983Line, level: mr8d2983.r8d2983Level, is: mr8d2983.isR8D2983, ids: mr8d2983.r8d2983Ids },
  { key: 'r8d2984', cn: '朴素穆', table: mr8d2984.R8D2984, of: mr8d2984.r8d2984Of, line: mr8d2984.r8d2984Line, level: mr8d2984.r8d2984Level, is: mr8d2984.isR8D2984, ids: mr8d2984.r8d2984Ids },
  { key: 'r8d2985', cn: '节俭穆', table: mr8d2985.R8D2985, of: mr8d2985.r8d2985Of, line: mr8d2985.r8d2985Line, level: mr8d2985.r8d2985Level, is: mr8d2985.isR8D2985, ids: mr8d2985.r8d2985Ids },
  { key: 'r8d2986', cn: '节约穆', table: mr8d2986.R8D2986, of: mr8d2986.r8d2986Of, line: mr8d2986.r8d2986Line, level: mr8d2986.r8d2986Level, is: mr8d2986.isR8D2986, ids: mr8d2986.r8d2986Ids },
  { key: 'r8d2987', cn: '廉洁穆', table: mr8d2987.R8D2987, of: mr8d2987.r8d2987Of, line: mr8d2987.r8d2987Line, level: mr8d2987.r8d2987Level, is: mr8d2987.isR8D2987, ids: mr8d2987.r8d2987Ids },
  { key: 'r8d2988', cn: '清白穆', table: mr8d2988.R8D2988, of: mr8d2988.r8d2988Of, line: mr8d2988.r8d2988Line, level: mr8d2988.r8d2988Level, is: mr8d2988.isR8D2988, ids: mr8d2988.r8d2988Ids },
  { key: 'r8d2989', cn: '守信穆', table: mr8d2989.R8D2989, of: mr8d2989.r8d2989Of, line: mr8d2989.r8d2989Line, level: mr8d2989.r8d2989Level, is: mr8d2989.isR8D2989, ids: mr8d2989.r8d2989Ids },
  { key: 'r8d2990', cn: '守时穆', table: mr8d2990.R8D2990, of: mr8d2990.r8d2990Of, line: mr8d2990.r8d2990Line, level: mr8d2990.r8d2990Level, is: mr8d2990.isR8D2990, ids: mr8d2990.r8d2990Ids },
  { key: 'r8d2991', cn: '负责穆', table: mr8d2991.R8D2991, of: mr8d2991.r8d2991Of, line: mr8d2991.r8d2991Line, level: mr8d2991.r8d2991Level, is: mr8d2991.isR8D2991, ids: mr8d2991.r8d2991Ids },
  { key: 'r8d2992', cn: '担当穆', table: mr8d2992.R8D2992, of: mr8d2992.r8d2992Of, line: mr8d2992.r8d2992Line, level: mr8d2992.r8d2992Level, is: mr8d2992.isR8D2992, ids: mr8d2992.r8d2992Ids },
  { key: 'r8d2993', cn: '无私穆', table: mr8d2993.R8D2993, of: mr8d2993.r8d2993Of, line: mr8d2993.r8d2993Line, level: mr8d2993.r8d2993Level, is: mr8d2993.isR8D2993, ids: mr8d2993.r8d2993Ids },
  { key: 'r8d2994', cn: '慷慨穆', table: mr8d2994.R8D2994, of: mr8d2994.r8d2994Of, line: mr8d2994.r8d2994Line, level: mr8d2994.r8d2994Level, is: mr8d2994.isR8D2994, ids: mr8d2994.r8d2994Ids },
  { key: 'r8d2995', cn: '大方穆', table: mr8d2995.R8D2995, of: mr8d2995.r8d2995Of, line: mr8d2995.r8d2995Line, level: mr8d2995.r8d2995Level, is: mr8d2995.isR8D2995, ids: mr8d2995.r8d2995Ids },
  { key: 'r8d2996', cn: '专心穆', table: mr8d2996.R8D2996, of: mr8d2996.r8d2996Of, line: mr8d2996.r8d2996Line, level: mr8d2996.r8d2996Level, is: mr8d2996.isR8D2996, ids: mr8d2996.r8d2996Ids },
  { key: 'r8d2997', cn: '恒心穆', table: mr8d2997.R8D2997, of: mr8d2997.r8d2997Of, line: mr8d2997.r8d2997Line, level: mr8d2997.r8d2997Level, is: mr8d2997.isR8D2997, ids: mr8d2997.r8d2997Ids },
  { key: 'r8d2998', cn: '毅力穆', table: mr8d2998.R8D2998, of: mr8d2998.r8d2998Of, line: mr8d2998.r8d2998Line, level: mr8d2998.r8d2998Level, is: mr8d2998.isR8D2998, ids: mr8d2998.r8d2998Ids },
  { key: 'r8d2999', cn: '机智穆', table: mr8d2999.R8D2999, of: mr8d2999.r8d2999Of, line: mr8d2999.r8d2999Line, level: mr8d2999.r8d2999Level, is: mr8d2999.isR8D2999, ids: mr8d2999.r8d2999Ids },
  { key: 'r8d3000', cn: '灵巧穆', table: mr8d3000.R8D3000, of: mr8d3000.r8d3000Of, line: mr8d3000.r8d3000Line, level: mr8d3000.r8d3000Level, is: mr8d3000.isR8D3000, ids: mr8d3000.r8d3000Ids },
]

/** 按 key 精确查表（未知给 null） */
export function readoutByKey(key: unknown): NpcReadout | null {
  if (typeof key !== 'string') return null
  const i = Number.parseInt(key.slice(3), 10)
  if (!Number.isSafeInteger(i) || i < 1 || i > NPC_READOUTS.length) return null
  const row = NPC_READOUTS[i - 1]
  return row && row.key === key ? row : null
}
