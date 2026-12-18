import type { Life } from './model.ts'
type Marker = [icon: string, label: string, x: number, y: number, action: string]
export const sites = [
  ['home', '住处', 'house', 0],
  ['street', '街巷', 'map-pin', 3],
  ['school', '校园', 'school', 6],
  ['park', '公园', 'trees', 3],
  ['clinic', '医院', 'heart-pulse', 0],
  ['shop', '小馆', 'utensils', 10],
  ['studio', '创作室', 'music', 12],
  ['office', '单位', 'building-2', 18],
  ['lab', '研究所', 'lightbulb', 16],
  ['mill', '工厂', 'factory', 16],
  ['hall', '礼堂', 'heart', 18],
  ['bank', '银行', 'landmark', 18],
  ['beach', '海岸', 'sun', 18],
  ['farm', '田间', 'sprout', 8],
  ['villa', '山景别墅', 'home', 18],
] as const
const features: Record<string, Marker[]> = {
  yard: [
    ['hammer', '小车间', 21, 44, 'repair'],
    ['bike', '学骑车', 63, 49, 'sport'],
    ['users', '找发小', 79, 38, 'meet'],
    ['gamepad-2', '拍画片', 40, 36, 'game'],
  ],
  farm: [
    ['sprout', '麦田', 77, 25, 'plant'],
    ['utensils', '家里厨房', 26, 36, 'meal'],
    ['bike', '村口转转', 69, 46, 'sport'],
    ['gamepad-2', '拍画片', 49, 40, 'game'],
  ],
  shop: [
    ['utensils', '学道菜', 21, 36, 'meal'],
    ['store', '柜台', 51, 36, 'biz'],
    ['coins', '柜台找零', 82, 42, 'game'],
    ['clipboard-list', '蒸笼拼单', 65, 55, 'orders'],
    ['coins', '帮忙', 33, 51, 'help'],
  ],
  dorm: [
    ['bed', '午睡', 23, 34, 'sleep'],
    ['users', '找室友', 55, 28, 'meet'],
    ['monitor', '练专长', 82, 43, 'study'],
    ['activity', '踢球', 66, 47, 'sport'],
    ['puzzle', '机房接线', 39, 51, 'circuit'],
  ],
  home: [
    ['tv', '看电视', 14, 40, 'tv'],
    ['book-open', '书桌', 51, 31, 'study'],
    ['images', '老相册', 84, 24, 'photo'],
    ['sofa', '歇一歇', 80, 50, 'sleep'],
    ['camera', '相册找对子', 34, 50, 'pairs'],
  ],
  modern: [
    ['coffee', '家常饭', 16, 44, 'meal'],
    ['sofa', '歇一歇', 40, 39, 'sleep'],
    ['tv', '看电视', 66, 30, 'tv'],
    ['monitor', '书桌', 88, 40, 'study'],
    ['camera', '相册找对子', 54, 53, 'pairs'],
  ],
  school: [
    ['book-open', '课桌', 30, 41, 'study'],
    ['library', '图书角', 52, 23, 'library'],
    ['puzzle', '黑板挑战', 74, 32, 'game'],
    ['monitor', '机房接线', 48, 53, 'circuit'],
    ['activity', '去运动', 85, 54, 'sport'],
  ],
  street: [
    ['shopping-bag', '小卖部', 24, 41, 'buy'],
    ['bike', '转一圈', 51, 49, 'sport'],
    ['users', '找朋友', 75, 30, 'meet'],
    ['gamepad-2', '街头挑战', 87, 49, 'game'],
  ],
  city: [
    ['building-2', '办公楼', 19, 27, 'job'],
    ['utensils', '餐馆', 71, 24, 'meal'],
    ['trees', '公园散步', 23, 70, 'sport'],
    ['map-pin', '去外地', 82, 60, 'travel'],
    ['bus', '末班车换乘', 43, 49, 'route'],
  ],
  office: [
    ['monitor', '做项目', 26, 40, 'project'],
    ['briefcase-business', '事业', 48, 35, 'job'],
    ['puzzle', '日程挑战', 75, 33, 'game'],
    ['monitor', '机房接线', 53, 55, 'circuit'],
    ['users', '同事', 85, 50, 'meet'],
  ],
}
for (const [k, l, r, t] of [
  [
    'clinic',
    ['heart-pulse', '门诊', 'clinic'],
    ['coffee', '饮水处', 'sleep'],
    ['users', '看望亲人', 'meet'],
  ],
  [
    'studio',
    ['music', '录音', 'sound'],
    ['camera', '摄影台', 'capture'],
    ['paintbrush', '作画', 'draw'],
  ],
  [
    'villa',
    ['heart', '家宴', 'meal'],
    ['book-open', '书桌', 'study'],
    ['sofa', '午后小憩', 'sleep'],
  ],
  [
    'mill',
    ['hammer', '修设备', 'repair'],
    ['briefcase-business', '经营', 'biz'],
    ['puzzle', '接线', 'circuit'],
  ],
  ['hall', ['users', '亲友席', 'meet'], ['camera', '合影', 'capture'], ['heart', '家庭', 'family']],
  [
    'lab',
    ['puzzle', '实验接线', 'circuit'],
    ['lightbulb', '研究', 'science'],
    ['monitor', '数据', 'study'],
  ],
  [
    'park',
    ['activity', '慢跑', 'sport'],
    ['camera', '赏花', 'capture'],
    ['trees', '长椅', 'sleep'],
  ],
  [
    'bank',
    ['wallet', '收支', 'asset'],
    ['trending-up', '投资', 'invest'],
    ['building-2', '股权', 'group'],
  ],
  [
    'beach',
    ['camera', '灯塔', 'capture'],
    ['sun', '晒太阳', 'sleep'],
    ['footprints', '沙滩', 'sport'],
  ],
] as const) {
  features[k] = [l, r, t].map(([ic, title, key], i) => [
    ic,
    title,
    [23, 47, 71][i],
    [43, 28, 42][i],
    key,
  ])
}
export function markers(life: Life, k: string) {
  const f = features[k]?.slice() ?? []
  if (['home', 'modern', 'villa'].includes(k)) {
    if (life.items.includes(2)) f.push(['monitor', '家用电脑', 60, 22, 'circuit'])
    if (life.items.includes(7)) f.push(['hammer', '工作台', 33, 24, 'repair'])
    if (life.items.includes(3)) f.push(['music', '弹吉他', 70, 38, 'sound'])
    if (life.style.includes('书房')) f.push(['book-open', '书房', 19, 22, 'library'])
  }
  if (['street', 'city', 'yard'].includes(k) && life.items.includes(5))
    f.push(['car', '开车出发', 36, 66, 'city'])

  return f
    .filter((v) => !((v[4] === 'pairs' && life.a < 3) || (v[4] === 'circuit' && life.a < 10)))
    .map((v) => [...v] as Marker)
}
