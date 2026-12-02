/**
 * 江湖志目录（第 1—295 条）—— 由
 * .self-iteration/gen-orphan-catalog.mjs 从 .self-iteration/consumer-orphans.txt 生成，请勿手改。
 *
 * 这批 295 个模块原本各写各的、没有任何生产消费者。本文件把它们
 * 全部静态汇聚成一张表，供 client/ui/socialOrphanPanel.ts 现算玩家可见文案；
 * 一条静态 import 就是一个模块的生产消费者入口。
 *
 * ⚠ 展示文案全部从模块自身的静态表派生或 demo 自创，不进协议、不进存档。
 */
import {
  describeOrphan, orphanByKey, type OrphanEntry,
} from './orphanContentDescribe'
export type { OrphanEntry } from './orphanContentDescribe'

import * as m0001 from './social/npcAbsentminded'
import * as m0002 from './social/npcAct'
import * as m0003 from './social/npcAdmiration'
import * as m0004 from './social/npcAffability'
import * as m0005 from './social/npcAffection'
import * as m0006 from './social/npcAffectionWord'
import * as m0007 from './social/npcAgeTitle'
import * as m0008 from './social/npcAlertness'
import * as m0009 from './social/npcAloofAgain'
import * as m0010 from './social/npcAloofness'
import * as m0011 from './social/npcAmbition'
import * as m0012 from './social/npcAmiable'
import * as m0013 from './social/npcAntipathy'
import * as m0014 from './social/npcApathetic'
import * as m0015 from './social/npcApology'
import * as m0016 from './social/npcArrogant'
import * as m0017 from './social/npcAssertiveness'
import * as m0018 from './social/npcAstute'
import * as m0019 from './social/npcAuthority'
import * as m0020 from './social/npcAwkwardness'
import * as m0021 from './social/npcBenevolence'
import * as m0022 from './social/npcBenevolentMind'
import * as m0023 from './social/npcBlush'
import * as m0024 from './social/npcBoastfulness'
import * as m0025 from './social/npcBoldness'
import * as m0026 from './social/npcBondThreshold'
import * as m0027 from './social/npcBoredom'
import * as m0028 from './social/npcBrave'
import * as m0029 from './social/npcBribe'
import * as m0030 from './social/npcCallous'
import * as m0031 from './social/npcCarefree'
import * as m0032 from './social/npcCarelessness'
import * as m0033 from './social/npcCasual'
import * as m0034 from './social/npcCaution'
import * as m0035 from './social/npcCharm'
import * as m0036 from './social/npcCheerful'
import * as m0037 from './social/npcCheerfulHeart'
import * as m0038 from './social/npcChivalrous'
import * as m0039 from './social/npcCircumspect'
import * as m0040 from './social/npcCleanliness'
import * as m0041 from './social/npcColdhearted'
import * as m0042 from './social/npcCompassion'
import * as m0043 from './social/npcComposed'
import * as m0044 from './social/npcComposedMind'
import * as m0045 from './social/npcConscientious'
import * as m0046 from './social/npcConscientiousAct'
import * as m0047 from './social/npcContempt'
import * as m0048 from './social/npcContentedness'
import * as m0049 from './social/npcContentment'
import * as m0050 from './social/npcCowardly'
import * as m0051 from './social/npcCrooked'
import * as m0052 from './social/npcCruelHeart'
import * as m0053 from './social/npcCruelty'
import * as m0054 from './social/npcCunning'
import * as m0055 from './social/npcCuriosity'
import * as m0056 from './social/npcCynical'
import * as m0057 from './social/npcDaring'
import * as m0058 from './social/npcDauntless'
import * as m0059 from './social/npcDeceitful'
import * as m0060 from './social/npcDelicate'
import * as m0061 from './social/npcDependence'
import * as m0062 from './social/npcDespair'
import * as m0063 from './social/npcDetachment'
import * as m0064 from './social/npcDevotion'
import * as m0065 from './social/npcDialogueCounter'
import * as m0066 from './social/npcDialogueLength'
import * as m0067 from './social/npcDiligence'
import * as m0068 from './social/npcDiligenceStudy'
import * as m0069 from './social/npcDiligentHand'
import * as m0070 from './social/npcDisappointment'
import * as m0071 from './social/npcDisrespectful'
import * as m0072 from './social/npcDissatisfaction'
import * as m0073 from './social/npcDrink'
import * as m0074 from './social/npcDull'
import * as m0075 from './social/npcDullSense'
import * as m0076 from './social/npcDutiful'
import * as m0077 from './social/npcEasygoing'
import * as m0078 from './social/npcEloquent'
import * as m0079 from './social/npcEmotionality'
import * as m0080 from './social/npcEmpathy'
import * as m0081 from './social/npcEnvy'
import * as m0082 from './social/npcEvenTemper'
import * as m0083 from './social/npcExtravagant'
import * as m0084 from './social/npcFainthearted'
import * as m0085 from './social/npcFairness'
import * as m0086 from './social/npcFarsighted'
import * as m0087 from './social/npcFateBond'
import * as m0088 from './social/npcFavorExchangeRate'
import * as m0089 from './social/npcFearResponse'
import * as m0090 from './social/npcFervent'
import * as m0091 from './social/npcFickle'
import * as m0092 from './social/npcFickleMind'
import * as m0093 from './social/npcFlexible'
import * as m0094 from './social/npcFlightiness'
import * as m0095 from './social/npcFlightyMind'
import * as m0096 from './social/npcFlustered'
import * as m0097 from './social/npcFood'
import * as m0098 from './social/npcForbearing'
import * as m0099 from './social/npcForgetfulness'
import * as m0100 from './social/npcForgiveness'
import * as m0101 from './social/npcFormal'
import * as m0102 from './social/npcFortune'
import * as m0103 from './social/npcFragility'
import * as m0104 from './social/npcFrivolous'
import * as m0105 from './social/npcFrugalMind'
import * as m0106 from './social/npcFrugality'
import * as m0107 from './social/npcGenerosity'
import * as m0108 from './social/npcGenerousHand'
import * as m0109 from './social/npcGenerousSpirit'
import * as m0110 from './social/npcGiftChain'
import * as m0111 from './social/npcGiftMemory'
import * as m0112 from './social/npcGiftOccasion'
import * as m0113 from './social/npcGiftRarity'
import * as m0114 from './social/npcGiftRefusal'
import * as m0115 from './social/npcGiftReturn'
import * as m0116 from './social/npcGiftTiming'
import * as m0117 from './social/npcGiftValue'
import * as m0118 from './social/npcGiftWord'
import * as m0119 from './social/npcGloomy'
import * as m0120 from './social/npcGratefulHeart'
import * as m0121 from './social/npcGratitude'
import * as m0122 from './social/npcGravity'
import * as m0123 from './social/npcGuilt'
import * as m0124 from './social/npcHardy'
import * as m0125 from './social/npcHeavyhearted'
import * as m0126 from './social/npcHesitation'
import * as m0127 from './social/npcHonestWord'
import * as m0128 from './social/npcHonesty'
import * as m0129 from './social/npcHopeful'
import * as m0130 from './social/npcHospitable'
import * as m0131 from './social/npcHumbleHeart'
import * as m0132 from './social/npcHumility'
import * as m0133 from './social/npcHumor'
import * as m0134 from './social/npcHypocrisy'
import * as m0135 from './social/npcIdealistic'
import * as m0136 from './social/npcIdle'
import * as m0137 from './social/npcImpatient'
import * as m0138 from './social/npcImpulsiveness'
import * as m0139 from './social/npcIndependence'
import * as m0140 from './social/npcIndifference'
import * as m0141 from './social/npcIndifferent'
import * as m0142 from './social/npcInsecure'
import * as m0143 from './social/npcIntrepid'
import * as m0144 from './social/npcJealousy'
import * as m0145 from './social/npcJocular'
import * as m0146 from './social/npcJovial'
import * as m0147 from './social/npcKind'
import * as m0148 from './social/npcLaziness'
import * as m0149 from './social/npcLighthearted'
import * as m0150 from './social/npcLoneliness'
import * as m0151 from './social/npcLongsuffering'
import * as m0152 from './social/npcLoyal'
import * as m0153 from './social/npcMalevolent'
import * as m0154 from './social/npcMeekness'
import * as m0155 from './social/npcMemorySlots'
import * as m0156 from './social/npcMeticulous'
import * as m0157 from './social/npcMeticulousCare'
import * as m0158 from './social/npcModesty'
import * as m0159 from './social/npcNaive'
import * as m0160 from './social/npcNeatFreak'
import * as m0161 from './social/npcNeglectful'
import * as m0162 from './social/npcNostalgia'
import * as m0163 from './social/npcNovelty'
import * as m0164 from './social/npcObservant'
import * as m0165 from './social/npcOpenness'
import * as m0166 from './social/npcOptimism'
import * as m0167 from './social/npcPanicky'
import * as m0168 from './social/npcPartiality'
import * as m0169 from './social/npcPassionate'
import * as m0170 from './social/npcPassive'
import * as m0171 from './social/npcPatience'
import * as m0172 from './social/npcPatientCalm'
import * as m0173 from './social/npcPensive'
import * as m0174 from './social/npcPerseverance'
import * as m0175 from './social/npcPersistent'
import * as m0176 from './social/npcPessimism'
import * as m0177 from './social/npcPetty'
import * as m0178 from './social/npcPity'
import * as m0179 from './social/npcPlayfulness'
import * as m0180 from './social/npcPoliteness'
import * as m0181 from './social/npcPositive'
import * as m0182 from './social/npcPragmatic'
import * as m0183 from './social/npcPride'
import * as m0184 from './social/npcPrideHurt'
import * as m0185 from './social/npcPridefulness'
import * as m0186 from './social/npcPunctual'
import * as m0187 from './social/npcQuickTempered'
import * as m0188 from './social/npcQuickWit'
import * as m0189 from './social/npcRecklessCare'
import * as m0190 from './social/npcRecklessness'
import * as m0191 from './social/npcRegretFeel'
import * as m0192 from './social/npcRelationRepair'
import * as m0193 from './social/npcRelationshipMiles'
import * as m0194 from './social/npcRelationshipWeb'
import * as m0195 from './social/npcRelaxed'
import * as m0196 from './social/npcReliability'
import * as m0197 from './social/npcRemiss'
import * as m0198 from './social/npcRepGift'
import * as m0199 from './social/npcReputationEffect'
import * as m0200 from './social/npcReputationGain'
import * as m0201 from './social/npcReputationLoss'
import * as m0202 from './social/npcResentment'
import * as m0203 from './social/npcReserved'
import * as m0204 from './social/npcReservedSpeech'
import * as m0205 from './social/npcResolute'
import * as m0206 from './social/npcResourceful'
import * as m0207 from './social/npcResourcefulMind'
import * as m0208 from './social/npcRespect'
import * as m0209 from './social/npcRestrained'
import * as m0210 from './social/npcReverent'
import * as m0211 from './social/npcRighteous'
import * as m0212 from './social/npcRigid'
import * as m0213 from './social/npcRough'
import * as m0214 from './social/npcRudeness'
import * as m0215 from './social/npcScrupulous'
import * as m0216 from './social/npcScrupulousMind'
import * as m0217 from './social/npcSedate'
import * as m0218 from './social/npcSelfAssured'
import * as m0219 from './social/npcSelfDeprecation'
import * as m0220 from './social/npcSelfish'
import * as m0221 from './social/npcSensitivity'
import * as m0222 from './social/npcShortsighted'
import * as m0223 from './social/npcShrewd'
import * as m0224 from './social/npcShyness'
import * as m0225 from './social/npcSimple'
import * as m0226 from './social/npcSimpleMind'
import * as m0227 from './social/npcSincerity'
import * as m0228 from './social/npcSkeptical'
import * as m0229 from './social/npcSloppiness'
import * as m0230 from './social/npcSlowWit'
import * as m0231 from './social/npcSober'
import * as m0232 from './social/npcSociability'
import * as m0233 from './social/npcSocialMood'
import * as m0234 from './social/npcSocialSummary'
import * as m0235 from './social/npcSolemnMood'
import * as m0236 from './social/npcSolemnity'
import * as m0237 from './social/npcSolitude'
import * as m0238 from './social/npcStalwart'
import * as m0239 from './social/npcStanding'
import * as m0240 from './social/npcStaunch'
import * as m0241 from './social/npcSteadfast'
import * as m0242 from './social/npcSteadiness'
import * as m0243 from './social/npcStern'
import * as m0244 from './social/npcStingy'
import * as m0245 from './social/npcStoicism'
import * as m0246 from './social/npcStubborn'
import * as m0247 from './social/npcSuperficial'
import * as m0248 from './social/npcSurly'
import * as m0249 from './social/npcSurprise'
import * as m0250 from './social/npcSympathy'
import * as m0251 from './social/npcSympathyDepth'
import * as m0252 from './social/npcTabooGift'
import * as m0253 from './social/npcTaciturn'
import * as m0254 from './social/npcTalk'
import * as m0255 from './social/npcTalkCooldown'
import * as m0256 from './social/npcTalkInitiative'
import * as m0257 from './social/npcTalkTopicUnlock'
import * as m0258 from './social/npcTalkative'
import * as m0259 from './social/npcTardy'
import * as m0260 from './social/npcTemper'
import * as m0261 from './social/npcTenaciousWill'
import * as m0262 from './social/npcTenacity'
import * as m0263 from './social/npcTender'
import * as m0264 from './social/npcThreat'
import * as m0265 from './social/npcTimid'
import * as m0266 from './social/npcTimorous'
import * as m0267 from './social/npcTitleInheritance'
import * as m0268 from './social/npcToughness'
import * as m0269 from './social/npcTreacherous'
import * as m0270 from './social/npcTrustDecay'
import * as m0271 from './social/npcTrustFeel'
import * as m0272 from './social/npcTrustfulness'
import * as m0273 from './social/npcTrusting'
import * as m0274 from './social/npcTrustingNature'
import * as m0275 from './social/npcUngrateful'
import * as m0276 from './social/npcUnreliable'
import * as m0277 from './social/npcUnrestrained'
import * as m0278 from './social/npcUnscrupulous'
import * as m0279 from './social/npcVacillating'
import * as m0280 from './social/npcVengeance'
import * as m0281 from './social/npcVengefulness'
import * as m0282 from './social/npcVigilance'
import * as m0283 from './social/npcVindictive'
import * as m0284 from './social/npcVivacious'
import * as m0285 from './social/npcWarmhearted'
import * as m0286 from './social/npcWarmth'
import * as m0287 from './social/npcWary'
import * as m0288 from './social/npcWavering'
import * as m0289 from './social/npcWistful'
import * as m0290 from './social/npcWitty'
import * as m0291 from './social/npcYielding'
import * as m0292 from './social/npcZealous'
import * as m0293 from './social/npcZen'
import * as m0294 from './social/npcZodiac'
import * as m0295 from './social/npcZodiacCompat'

/** 按审计清单顺序排列，索引即条目序号 - 1 */
export const SOCIAL_ORPHAN_CATALOG: readonly OrphanEntry[] = Object.freeze([
  describeOrphan('s0001', 'shared/social/npcAbsentminded.ts', m0001),
  describeOrphan('s0002', 'shared/social/npcAct.ts', m0002),
  describeOrphan('s0003', 'shared/social/npcAdmiration.ts', m0003),
  describeOrphan('s0004', 'shared/social/npcAffability.ts', m0004),
  describeOrphan('s0005', 'shared/social/npcAffection.ts', m0005),
  describeOrphan('s0006', 'shared/social/npcAffectionWord.ts', m0006),
  describeOrphan('s0007', 'shared/social/npcAgeTitle.ts', m0007),
  describeOrphan('s0008', 'shared/social/npcAlertness.ts', m0008),
  describeOrphan('s0009', 'shared/social/npcAloofAgain.ts', m0009),
  describeOrphan('s0010', 'shared/social/npcAloofness.ts', m0010),
  describeOrphan('s0011', 'shared/social/npcAmbition.ts', m0011),
  describeOrphan('s0012', 'shared/social/npcAmiable.ts', m0012),
  describeOrphan('s0013', 'shared/social/npcAntipathy.ts', m0013),
  describeOrphan('s0014', 'shared/social/npcApathetic.ts', m0014),
  describeOrphan('s0015', 'shared/social/npcApology.ts', m0015),
  describeOrphan('s0016', 'shared/social/npcArrogant.ts', m0016),
  describeOrphan('s0017', 'shared/social/npcAssertiveness.ts', m0017),
  describeOrphan('s0018', 'shared/social/npcAstute.ts', m0018),
  describeOrphan('s0019', 'shared/social/npcAuthority.ts', m0019),
  describeOrphan('s0020', 'shared/social/npcAwkwardness.ts', m0020),
  describeOrphan('s0021', 'shared/social/npcBenevolence.ts', m0021),
  describeOrphan('s0022', 'shared/social/npcBenevolentMind.ts', m0022),
  describeOrphan('s0023', 'shared/social/npcBlush.ts', m0023),
  describeOrphan('s0024', 'shared/social/npcBoastfulness.ts', m0024),
  describeOrphan('s0025', 'shared/social/npcBoldness.ts', m0025),
  describeOrphan('s0026', 'shared/social/npcBondThreshold.ts', m0026),
  describeOrphan('s0027', 'shared/social/npcBoredom.ts', m0027),
  describeOrphan('s0028', 'shared/social/npcBrave.ts', m0028),
  describeOrphan('s0029', 'shared/social/npcBribe.ts', m0029),
  describeOrphan('s0030', 'shared/social/npcCallous.ts', m0030),
  describeOrphan('s0031', 'shared/social/npcCarefree.ts', m0031),
  describeOrphan('s0032', 'shared/social/npcCarelessness.ts', m0032),
  describeOrphan('s0033', 'shared/social/npcCasual.ts', m0033),
  describeOrphan('s0034', 'shared/social/npcCaution.ts', m0034),
  describeOrphan('s0035', 'shared/social/npcCharm.ts', m0035),
  describeOrphan('s0036', 'shared/social/npcCheerful.ts', m0036),
  describeOrphan('s0037', 'shared/social/npcCheerfulHeart.ts', m0037),
  describeOrphan('s0038', 'shared/social/npcChivalrous.ts', m0038),
  describeOrphan('s0039', 'shared/social/npcCircumspect.ts', m0039),
  describeOrphan('s0040', 'shared/social/npcCleanliness.ts', m0040),
  describeOrphan('s0041', 'shared/social/npcColdhearted.ts', m0041),
  describeOrphan('s0042', 'shared/social/npcCompassion.ts', m0042),
  describeOrphan('s0043', 'shared/social/npcComposed.ts', m0043),
  describeOrphan('s0044', 'shared/social/npcComposedMind.ts', m0044),
  describeOrphan('s0045', 'shared/social/npcConscientious.ts', m0045),
  describeOrphan('s0046', 'shared/social/npcConscientiousAct.ts', m0046),
  describeOrphan('s0047', 'shared/social/npcContempt.ts', m0047),
  describeOrphan('s0048', 'shared/social/npcContentedness.ts', m0048),
  describeOrphan('s0049', 'shared/social/npcContentment.ts', m0049),
  describeOrphan('s0050', 'shared/social/npcCowardly.ts', m0050),
  describeOrphan('s0051', 'shared/social/npcCrooked.ts', m0051),
  describeOrphan('s0052', 'shared/social/npcCruelHeart.ts', m0052),
  describeOrphan('s0053', 'shared/social/npcCruelty.ts', m0053),
  describeOrphan('s0054', 'shared/social/npcCunning.ts', m0054),
  describeOrphan('s0055', 'shared/social/npcCuriosity.ts', m0055),
  describeOrphan('s0056', 'shared/social/npcCynical.ts', m0056),
  describeOrphan('s0057', 'shared/social/npcDaring.ts', m0057),
  describeOrphan('s0058', 'shared/social/npcDauntless.ts', m0058),
  describeOrphan('s0059', 'shared/social/npcDeceitful.ts', m0059),
  describeOrphan('s0060', 'shared/social/npcDelicate.ts', m0060),
  describeOrphan('s0061', 'shared/social/npcDependence.ts', m0061),
  describeOrphan('s0062', 'shared/social/npcDespair.ts', m0062),
  describeOrphan('s0063', 'shared/social/npcDetachment.ts', m0063),
  describeOrphan('s0064', 'shared/social/npcDevotion.ts', m0064),
  describeOrphan('s0065', 'shared/social/npcDialogueCounter.ts', m0065),
  describeOrphan('s0066', 'shared/social/npcDialogueLength.ts', m0066),
  describeOrphan('s0067', 'shared/social/npcDiligence.ts', m0067),
  describeOrphan('s0068', 'shared/social/npcDiligenceStudy.ts', m0068),
  describeOrphan('s0069', 'shared/social/npcDiligentHand.ts', m0069),
  describeOrphan('s0070', 'shared/social/npcDisappointment.ts', m0070),
  describeOrphan('s0071', 'shared/social/npcDisrespectful.ts', m0071),
  describeOrphan('s0072', 'shared/social/npcDissatisfaction.ts', m0072),
  describeOrphan('s0073', 'shared/social/npcDrink.ts', m0073),
  describeOrphan('s0074', 'shared/social/npcDull.ts', m0074),
  describeOrphan('s0075', 'shared/social/npcDullSense.ts', m0075),
  describeOrphan('s0076', 'shared/social/npcDutiful.ts', m0076),
  describeOrphan('s0077', 'shared/social/npcEasygoing.ts', m0077),
  describeOrphan('s0078', 'shared/social/npcEloquent.ts', m0078),
  describeOrphan('s0079', 'shared/social/npcEmotionality.ts', m0079),
  describeOrphan('s0080', 'shared/social/npcEmpathy.ts', m0080),
  describeOrphan('s0081', 'shared/social/npcEnvy.ts', m0081),
  describeOrphan('s0082', 'shared/social/npcEvenTemper.ts', m0082),
  describeOrphan('s0083', 'shared/social/npcExtravagant.ts', m0083),
  describeOrphan('s0084', 'shared/social/npcFainthearted.ts', m0084),
  describeOrphan('s0085', 'shared/social/npcFairness.ts', m0085),
  describeOrphan('s0086', 'shared/social/npcFarsighted.ts', m0086),
  describeOrphan('s0087', 'shared/social/npcFateBond.ts', m0087),
  describeOrphan('s0088', 'shared/social/npcFavorExchangeRate.ts', m0088),
  describeOrphan('s0089', 'shared/social/npcFearResponse.ts', m0089),
  describeOrphan('s0090', 'shared/social/npcFervent.ts', m0090),
  describeOrphan('s0091', 'shared/social/npcFickle.ts', m0091),
  describeOrphan('s0092', 'shared/social/npcFickleMind.ts', m0092),
  describeOrphan('s0093', 'shared/social/npcFlexible.ts', m0093),
  describeOrphan('s0094', 'shared/social/npcFlightiness.ts', m0094),
  describeOrphan('s0095', 'shared/social/npcFlightyMind.ts', m0095),
  describeOrphan('s0096', 'shared/social/npcFlustered.ts', m0096),
  describeOrphan('s0097', 'shared/social/npcFood.ts', m0097),
  describeOrphan('s0098', 'shared/social/npcForbearing.ts', m0098),
  describeOrphan('s0099', 'shared/social/npcForgetfulness.ts', m0099),
  describeOrphan('s0100', 'shared/social/npcForgiveness.ts', m0100),
  describeOrphan('s0101', 'shared/social/npcFormal.ts', m0101),
  describeOrphan('s0102', 'shared/social/npcFortune.ts', m0102),
  describeOrphan('s0103', 'shared/social/npcFragility.ts', m0103),
  describeOrphan('s0104', 'shared/social/npcFrivolous.ts', m0104),
  describeOrphan('s0105', 'shared/social/npcFrugalMind.ts', m0105),
  describeOrphan('s0106', 'shared/social/npcFrugality.ts', m0106),
  describeOrphan('s0107', 'shared/social/npcGenerosity.ts', m0107),
  describeOrphan('s0108', 'shared/social/npcGenerousHand.ts', m0108),
  describeOrphan('s0109', 'shared/social/npcGenerousSpirit.ts', m0109),
  describeOrphan('s0110', 'shared/social/npcGiftChain.ts', m0110),
  describeOrphan('s0111', 'shared/social/npcGiftMemory.ts', m0111),
  describeOrphan('s0112', 'shared/social/npcGiftOccasion.ts', m0112),
  describeOrphan('s0113', 'shared/social/npcGiftRarity.ts', m0113),
  describeOrphan('s0114', 'shared/social/npcGiftRefusal.ts', m0114),
  describeOrphan('s0115', 'shared/social/npcGiftReturn.ts', m0115),
  describeOrphan('s0116', 'shared/social/npcGiftTiming.ts', m0116),
  describeOrphan('s0117', 'shared/social/npcGiftValue.ts', m0117),
  describeOrphan('s0118', 'shared/social/npcGiftWord.ts', m0118),
  describeOrphan('s0119', 'shared/social/npcGloomy.ts', m0119),
  describeOrphan('s0120', 'shared/social/npcGratefulHeart.ts', m0120),
  describeOrphan('s0121', 'shared/social/npcGratitude.ts', m0121),
  describeOrphan('s0122', 'shared/social/npcGravity.ts', m0122),
  describeOrphan('s0123', 'shared/social/npcGuilt.ts', m0123),
  describeOrphan('s0124', 'shared/social/npcHardy.ts', m0124),
  describeOrphan('s0125', 'shared/social/npcHeavyhearted.ts', m0125),
  describeOrphan('s0126', 'shared/social/npcHesitation.ts', m0126),
  describeOrphan('s0127', 'shared/social/npcHonestWord.ts', m0127),
  describeOrphan('s0128', 'shared/social/npcHonesty.ts', m0128),
  describeOrphan('s0129', 'shared/social/npcHopeful.ts', m0129),
  describeOrphan('s0130', 'shared/social/npcHospitable.ts', m0130),
  describeOrphan('s0131', 'shared/social/npcHumbleHeart.ts', m0131),
  describeOrphan('s0132', 'shared/social/npcHumility.ts', m0132),
  describeOrphan('s0133', 'shared/social/npcHumor.ts', m0133),
  describeOrphan('s0134', 'shared/social/npcHypocrisy.ts', m0134),
  describeOrphan('s0135', 'shared/social/npcIdealistic.ts', m0135),
  describeOrphan('s0136', 'shared/social/npcIdle.ts', m0136),
  describeOrphan('s0137', 'shared/social/npcImpatient.ts', m0137),
  describeOrphan('s0138', 'shared/social/npcImpulsiveness.ts', m0138),
  describeOrphan('s0139', 'shared/social/npcIndependence.ts', m0139),
  describeOrphan('s0140', 'shared/social/npcIndifference.ts', m0140),
  describeOrphan('s0141', 'shared/social/npcIndifferent.ts', m0141),
  describeOrphan('s0142', 'shared/social/npcInsecure.ts', m0142),
  describeOrphan('s0143', 'shared/social/npcIntrepid.ts', m0143),
  describeOrphan('s0144', 'shared/social/npcJealousy.ts', m0144),
  describeOrphan('s0145', 'shared/social/npcJocular.ts', m0145),
  describeOrphan('s0146', 'shared/social/npcJovial.ts', m0146),
  describeOrphan('s0147', 'shared/social/npcKind.ts', m0147),
  describeOrphan('s0148', 'shared/social/npcLaziness.ts', m0148),
  describeOrphan('s0149', 'shared/social/npcLighthearted.ts', m0149),
  describeOrphan('s0150', 'shared/social/npcLoneliness.ts', m0150),
  describeOrphan('s0151', 'shared/social/npcLongsuffering.ts', m0151),
  describeOrphan('s0152', 'shared/social/npcLoyal.ts', m0152),
  describeOrphan('s0153', 'shared/social/npcMalevolent.ts', m0153),
  describeOrphan('s0154', 'shared/social/npcMeekness.ts', m0154),
  describeOrphan('s0155', 'shared/social/npcMemorySlots.ts', m0155),
  describeOrphan('s0156', 'shared/social/npcMeticulous.ts', m0156),
  describeOrphan('s0157', 'shared/social/npcMeticulousCare.ts', m0157),
  describeOrphan('s0158', 'shared/social/npcModesty.ts', m0158),
  describeOrphan('s0159', 'shared/social/npcNaive.ts', m0159),
  describeOrphan('s0160', 'shared/social/npcNeatFreak.ts', m0160),
  describeOrphan('s0161', 'shared/social/npcNeglectful.ts', m0161),
  describeOrphan('s0162', 'shared/social/npcNostalgia.ts', m0162),
  describeOrphan('s0163', 'shared/social/npcNovelty.ts', m0163),
  describeOrphan('s0164', 'shared/social/npcObservant.ts', m0164),
  describeOrphan('s0165', 'shared/social/npcOpenness.ts', m0165),
  describeOrphan('s0166', 'shared/social/npcOptimism.ts', m0166),
  describeOrphan('s0167', 'shared/social/npcPanicky.ts', m0167),
  describeOrphan('s0168', 'shared/social/npcPartiality.ts', m0168),
  describeOrphan('s0169', 'shared/social/npcPassionate.ts', m0169),
  describeOrphan('s0170', 'shared/social/npcPassive.ts', m0170),
  describeOrphan('s0171', 'shared/social/npcPatience.ts', m0171),
  describeOrphan('s0172', 'shared/social/npcPatientCalm.ts', m0172),
  describeOrphan('s0173', 'shared/social/npcPensive.ts', m0173),
  describeOrphan('s0174', 'shared/social/npcPerseverance.ts', m0174),
  describeOrphan('s0175', 'shared/social/npcPersistent.ts', m0175),
  describeOrphan('s0176', 'shared/social/npcPessimism.ts', m0176),
  describeOrphan('s0177', 'shared/social/npcPetty.ts', m0177),
  describeOrphan('s0178', 'shared/social/npcPity.ts', m0178),
  describeOrphan('s0179', 'shared/social/npcPlayfulness.ts', m0179),
  describeOrphan('s0180', 'shared/social/npcPoliteness.ts', m0180),
  describeOrphan('s0181', 'shared/social/npcPositive.ts', m0181),
  describeOrphan('s0182', 'shared/social/npcPragmatic.ts', m0182),
  describeOrphan('s0183', 'shared/social/npcPride.ts', m0183),
  describeOrphan('s0184', 'shared/social/npcPrideHurt.ts', m0184),
  describeOrphan('s0185', 'shared/social/npcPridefulness.ts', m0185),
  describeOrphan('s0186', 'shared/social/npcPunctual.ts', m0186),
  describeOrphan('s0187', 'shared/social/npcQuickTempered.ts', m0187),
  describeOrphan('s0188', 'shared/social/npcQuickWit.ts', m0188),
  describeOrphan('s0189', 'shared/social/npcRecklessCare.ts', m0189),
  describeOrphan('s0190', 'shared/social/npcRecklessness.ts', m0190),
  describeOrphan('s0191', 'shared/social/npcRegretFeel.ts', m0191),
  describeOrphan('s0192', 'shared/social/npcRelationRepair.ts', m0192),
  describeOrphan('s0193', 'shared/social/npcRelationshipMiles.ts', m0193),
  describeOrphan('s0194', 'shared/social/npcRelationshipWeb.ts', m0194),
  describeOrphan('s0195', 'shared/social/npcRelaxed.ts', m0195),
  describeOrphan('s0196', 'shared/social/npcReliability.ts', m0196),
  describeOrphan('s0197', 'shared/social/npcRemiss.ts', m0197),
  describeOrphan('s0198', 'shared/social/npcRepGift.ts', m0198),
  describeOrphan('s0199', 'shared/social/npcReputationEffect.ts', m0199),
  describeOrphan('s0200', 'shared/social/npcReputationGain.ts', m0200),
  describeOrphan('s0201', 'shared/social/npcReputationLoss.ts', m0201),
  describeOrphan('s0202', 'shared/social/npcResentment.ts', m0202),
  describeOrphan('s0203', 'shared/social/npcReserved.ts', m0203),
  describeOrphan('s0204', 'shared/social/npcReservedSpeech.ts', m0204),
  describeOrphan('s0205', 'shared/social/npcResolute.ts', m0205),
  describeOrphan('s0206', 'shared/social/npcResourceful.ts', m0206),
  describeOrphan('s0207', 'shared/social/npcResourcefulMind.ts', m0207),
  describeOrphan('s0208', 'shared/social/npcRespect.ts', m0208),
  describeOrphan('s0209', 'shared/social/npcRestrained.ts', m0209),
  describeOrphan('s0210', 'shared/social/npcReverent.ts', m0210),
  describeOrphan('s0211', 'shared/social/npcRighteous.ts', m0211),
  describeOrphan('s0212', 'shared/social/npcRigid.ts', m0212),
  describeOrphan('s0213', 'shared/social/npcRough.ts', m0213),
  describeOrphan('s0214', 'shared/social/npcRudeness.ts', m0214),
  describeOrphan('s0215', 'shared/social/npcScrupulous.ts', m0215),
  describeOrphan('s0216', 'shared/social/npcScrupulousMind.ts', m0216),
  describeOrphan('s0217', 'shared/social/npcSedate.ts', m0217),
  describeOrphan('s0218', 'shared/social/npcSelfAssured.ts', m0218),
  describeOrphan('s0219', 'shared/social/npcSelfDeprecation.ts', m0219),
  describeOrphan('s0220', 'shared/social/npcSelfish.ts', m0220),
  describeOrphan('s0221', 'shared/social/npcSensitivity.ts', m0221),
  describeOrphan('s0222', 'shared/social/npcShortsighted.ts', m0222),
  describeOrphan('s0223', 'shared/social/npcShrewd.ts', m0223),
  describeOrphan('s0224', 'shared/social/npcShyness.ts', m0224),
  describeOrphan('s0225', 'shared/social/npcSimple.ts', m0225),
  describeOrphan('s0226', 'shared/social/npcSimpleMind.ts', m0226),
  describeOrphan('s0227', 'shared/social/npcSincerity.ts', m0227),
  describeOrphan('s0228', 'shared/social/npcSkeptical.ts', m0228),
  describeOrphan('s0229', 'shared/social/npcSloppiness.ts', m0229),
  describeOrphan('s0230', 'shared/social/npcSlowWit.ts', m0230),
  describeOrphan('s0231', 'shared/social/npcSober.ts', m0231),
  describeOrphan('s0232', 'shared/social/npcSociability.ts', m0232),
  describeOrphan('s0233', 'shared/social/npcSocialMood.ts', m0233),
  describeOrphan('s0234', 'shared/social/npcSocialSummary.ts', m0234),
  describeOrphan('s0235', 'shared/social/npcSolemnMood.ts', m0235),
  describeOrphan('s0236', 'shared/social/npcSolemnity.ts', m0236),
  describeOrphan('s0237', 'shared/social/npcSolitude.ts', m0237),
  describeOrphan('s0238', 'shared/social/npcStalwart.ts', m0238),
  describeOrphan('s0239', 'shared/social/npcStanding.ts', m0239),
  describeOrphan('s0240', 'shared/social/npcStaunch.ts', m0240),
  describeOrphan('s0241', 'shared/social/npcSteadfast.ts', m0241),
  describeOrphan('s0242', 'shared/social/npcSteadiness.ts', m0242),
  describeOrphan('s0243', 'shared/social/npcStern.ts', m0243),
  describeOrphan('s0244', 'shared/social/npcStingy.ts', m0244),
  describeOrphan('s0245', 'shared/social/npcStoicism.ts', m0245),
  describeOrphan('s0246', 'shared/social/npcStubborn.ts', m0246),
  describeOrphan('s0247', 'shared/social/npcSuperficial.ts', m0247),
  describeOrphan('s0248', 'shared/social/npcSurly.ts', m0248),
  describeOrphan('s0249', 'shared/social/npcSurprise.ts', m0249),
  describeOrphan('s0250', 'shared/social/npcSympathy.ts', m0250),
  describeOrphan('s0251', 'shared/social/npcSympathyDepth.ts', m0251),
  describeOrphan('s0252', 'shared/social/npcTabooGift.ts', m0252),
  describeOrphan('s0253', 'shared/social/npcTaciturn.ts', m0253),
  describeOrphan('s0254', 'shared/social/npcTalk.ts', m0254),
  describeOrphan('s0255', 'shared/social/npcTalkCooldown.ts', m0255),
  describeOrphan('s0256', 'shared/social/npcTalkInitiative.ts', m0256),
  describeOrphan('s0257', 'shared/social/npcTalkTopicUnlock.ts', m0257),
  describeOrphan('s0258', 'shared/social/npcTalkative.ts', m0258),
  describeOrphan('s0259', 'shared/social/npcTardy.ts', m0259),
  describeOrphan('s0260', 'shared/social/npcTemper.ts', m0260),
  describeOrphan('s0261', 'shared/social/npcTenaciousWill.ts', m0261),
  describeOrphan('s0262', 'shared/social/npcTenacity.ts', m0262),
  describeOrphan('s0263', 'shared/social/npcTender.ts', m0263),
  describeOrphan('s0264', 'shared/social/npcThreat.ts', m0264),
  describeOrphan('s0265', 'shared/social/npcTimid.ts', m0265),
  describeOrphan('s0266', 'shared/social/npcTimorous.ts', m0266),
  describeOrphan('s0267', 'shared/social/npcTitleInheritance.ts', m0267),
  describeOrphan('s0268', 'shared/social/npcToughness.ts', m0268),
  describeOrphan('s0269', 'shared/social/npcTreacherous.ts', m0269),
  describeOrphan('s0270', 'shared/social/npcTrustDecay.ts', m0270),
  describeOrphan('s0271', 'shared/social/npcTrustFeel.ts', m0271),
  describeOrphan('s0272', 'shared/social/npcTrustfulness.ts', m0272),
  describeOrphan('s0273', 'shared/social/npcTrusting.ts', m0273),
  describeOrphan('s0274', 'shared/social/npcTrustingNature.ts', m0274),
  describeOrphan('s0275', 'shared/social/npcUngrateful.ts', m0275),
  describeOrphan('s0276', 'shared/social/npcUnreliable.ts', m0276),
  describeOrphan('s0277', 'shared/social/npcUnrestrained.ts', m0277),
  describeOrphan('s0278', 'shared/social/npcUnscrupulous.ts', m0278),
  describeOrphan('s0279', 'shared/social/npcVacillating.ts', m0279),
  describeOrphan('s0280', 'shared/social/npcVengeance.ts', m0280),
  describeOrphan('s0281', 'shared/social/npcVengefulness.ts', m0281),
  describeOrphan('s0282', 'shared/social/npcVigilance.ts', m0282),
  describeOrphan('s0283', 'shared/social/npcVindictive.ts', m0283),
  describeOrphan('s0284', 'shared/social/npcVivacious.ts', m0284),
  describeOrphan('s0285', 'shared/social/npcWarmhearted.ts', m0285),
  describeOrphan('s0286', 'shared/social/npcWarmth.ts', m0286),
  describeOrphan('s0287', 'shared/social/npcWary.ts', m0287),
  describeOrphan('s0288', 'shared/social/npcWavering.ts', m0288),
  describeOrphan('s0289', 'shared/social/npcWistful.ts', m0289),
  describeOrphan('s0290', 'shared/social/npcWitty.ts', m0290),
  describeOrphan('s0291', 'shared/social/npcYielding.ts', m0291),
  describeOrphan('s0292', 'shared/social/npcZealous.ts', m0292),
  describeOrphan('s0293', 'shared/social/npcZen.ts', m0293),
  describeOrphan('s0294', 'shared/social/npcZodiac.ts', m0294),
  describeOrphan('s0295', 'shared/social/npcZodiacCompat.ts', m0295),
])

/** 目录条数（也就是本批模块数） */
export function socialOrphanCount(): number { return SOCIAL_ORPHAN_CATALOG.length }

/** 全部 key，按目录顺序 */
export function socialOrphanKeys(): string[] { return SOCIAL_ORPHAN_CATALOG.map((r) => r.key) }

/** 按 key 精确查表（未知/原型链键给 null） */
export function socialOrphanByKey(key: unknown): OrphanEntry | null {
  return orphanByKey(SOCIAL_ORPHAN_CATALOG, key, 's')
}
