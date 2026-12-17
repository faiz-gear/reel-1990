export default function installDistrict(reel) {
  const sites = [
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
  ]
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
    [
      'hall',
      ['users', '亲友席', 'meet'],
      ['camera', '合影', 'capture'],
      ['heart', '家庭', 'family'],
    ],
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
  ]) {
    reel.features[k] = [l, r, t].map(([ic, title, key], i) => [
      ic,
      title,
      [23, 47, 71][i],
      [43, 28, 42][i],
      key,
    ])
    reel.blocking[k] = [
      [0.42, 0.76],
      [0.32, 0.68],
      [0.57, 0.7],
      [0.61, 0.81],
    ]
  }
  reel.outdoors.push('beach', 'park')
  function visitScene(k) {
    if (!reel.ART[k] || !reel.features[k]) return
    if (k === 'beach' && !reel.g.flags.sea) {
      if (reel.g.cash < 1200) return reel.toast('首次旅程需 ¥1,200，或通过故事抵达')
      return reel.confirmIt(
        '出发去海边？',
        '首次往返车费 ¥1,200。',
        () => {
          reel.g.cash -= 1200
          reel.g.flags.sea = 1
          reel.application.settle()
          visitScene(k)
        },
        cityMap,
      )
    }
    if (k === 'villa' && !reel.g.flags.villa) return reel.panel('life')
    reel.g.view = k
    reel.folded = true
    reel.paint()
  }
  function featureList(k) {
    const f = reel.features[k].slice()
    if (['home', 'modern', 'villa'].includes(k)) {
      if (reel.g.items.includes(2)) f.push(['monitor', '家用电脑', 60, 22, 'circuit'])
      if (reel.g.items.includes(7)) f.push(['hammer', '工作台', 33, 24, 'repair'])
      if (reel.g.items.includes(3)) f.push(['music', '弹吉他', 70, 38, 'sound'])
      if (reel.g.style.includes('书房')) f.push(['book-open', '书房', 19, 22, 'library'])
    }
    if (['street', 'city', 'yard'].includes(k) && reel.g.items.includes(5))
      f.push(['car', '开车出发', 36, 66, 'city'])
    return f
  }
  function localAct(f) {
    if (['clinic', 'invest', 'asset', 'family', 'city', 'group'].includes(f)) return reel.panel(f)
    let [name, skill] = {
      sound: ['录一段歌', 1],
      capture: ['摄影采风', 9],
      draw: ['绘制海报', 13],
      science: ['研究实验', 3],
    }[f]
    let fee =
      (reel.g.style.includes('录音室') && skill === 1) ||
      (reel.g.style.includes('街角工作室') && skill === 9)
        ? 10
        : 20
    reel.modal(
      name,
      '<div class="note">当前精力 ' +
        reel.g.energy +
        ' · ' +
        reel.industry(skill) +
        ' Lv.' +
        reel.rank(reel.g.skills[skill]) +
        '</div>' +
        reel.item(
          '练一会儿',
          reel.industry(skill) + '与兴趣成长',
          reel.chip(
            fee + ' 精力',
            () => reel.act(name, { learn: [skill, 6], joy: 3 }, name, fee),
            true,
            reel.g.energy < fee,
          ),
        ) +
        (reel.g.a >= 16
          ? reel.item(
              '接受委托',
              '技能越高，酬劳越多。',
              reel.chip(
                '30 精力',
                () =>
                  reel.act(
                    name + '委托',
                    { learn: [skill, 4], cash: reel.R(150 + reel.g.skills[skill] * 11), stress: 5 },
                    '交付作品',
                    30,
                  ),
                false,
                reel.g.energy < 30,
              ),
            )
          : ''),
      'camera',
      'tiny',
    )
  }
  // Orthographic neighbourhood drawn from a seeded plan. Each plot is a real destination.
  function cityMap() {
    let pins = '',
      places = []
    let era = reel.year() < 2000 ? 0 : reel.year() < 2010 ? 1 : reel.year() < 2020 ? 2 : 3
    for (let i = 0; i < sites.length; i++) {
      let [k, name, ic, min] = sites[i],
        x = 114 + (i % 5) * 202 + ([0, 1, 0][Math.floor(i / 5)] ? 48 : 0),
        y = 123 + Math.floor(i / 5) * 156
      places.push([x, y])
      if (reel.g.a >= min)
        pins += reel
          .B(
            reel.I(ic, 17) + name,
            () => visitScene(k),
            'blockPin ' + (reel.g.view === k ? 'on' : ''),
            false,
            name,
          )
          .replace('<button', '<button style="left:' + x / 11 + '%;top:' + y / 5.3 + '%"')
    }
    reel.modal(
      '逛逛' + reel.g.city,
      '<div class="row spread"><b>' +
        reel.idate() +
        ' · ' +
        ['梧桐老街', '新城初建', '地铁沿线', '滨河新区'][era] +
        '</b><small>点击地标进入 · 随年龄解锁</small>' +
        reel.chip('搬去别处', () => reel.panel('city'), false, reel.g.a < 18) +
        '</div><div class="townMap"><canvas id="town" width="2200" height="1060"></canvas>' +
        pins +
        '</div>',
      'map',
      'mapSheet',
    )
    let ctx = reel.$('#town').getContext('2d')
    ctx.scale(2, 2)
    const rect = (x, y, w, h, c) => {
      ctx.fillStyle = c
      ctx.fillRect(x, y, w, h)
    }
    const disk = (x, y, r, c) => {
      ctx.fillStyle = c
      ctx.beginPath()
      ctx.arc(x, y, r, 0, 7)
      ctx.fill()
    }
    const poly = (points, c) => {
      ctx.fillStyle = c
      ctx.beginPath()
      points.forEach((p) => ctx.lineTo(...p))
      ctx.closePath()
      ctx.fill()
    }
    rect(0, 0, 1100, 530, '#b8c98a')
    const tree = (x, y, r) => {
      disk(x + 6, y + 1, r * 0.83, '#67836388')
      rect(x - 1, y - 12, 3, 13, '#79533b')
      disk(x, y - r, r, '#487e58')
      disk(x - 2, y - r * 1.25, r * 0.88, '#80a950')
      disk(x - 4, y - r * 1.54, r * 0.57, '#b8cb60')
    }
    for (let i = 0; i < 580; i++)
      tree(reel.rand(i) * 1100, reel.rand(i + 200) * 530, 6 + reel.rand(i + 7) * 9)
    for (let y of [148, 304, 460]) {
      rect(0, y - 4, 1100, 46, '#ebce9a')
      rect(0, y, 1100, 38, '#9a9688')
      for (let i = 0; i < 1120; i += 32) rect(i, y + 18, 16, 2, '#ece3b7')
      for (let i = 0; i < 7 + era; i++) {
        let x = reel.rand(i + y) * 1080
        rect(x, y + 7, 21, 10, i % 3 === 0 ? '#b7412e' : '#fff1da')
        rect(x + 4, y + 5, 12, 7, '#34585c')
        disk(x + 4, y + 17, 2, '#40352e')
        disk(x + 17, y + 17, 2, '#40352e')
      }
    }
    for (let i = 0; i < 4; i++) {
      rect(213 + i * 202, 0, 24, 530, '#928e82')
      for (let j = 0; j < 530; j += 22) rect(224 + i * 202, j, 2, 10, '#f6e3bb')
    }
    function building(x, y, w, h, roof, kind) {
      let X = x - w / 2,
        Y = y - h,
        depth = 19
      poly(
        [
          [X, y],
          [x + w / 2 + 18, y + 7],
          [x + w / 2 + 45, y - 12],
          [X + 20, y - 22],
        ],
        '#4a523b52',
      )
      rect(X, Y, w, h, kind === 4 ? '#e8f6e8' : '#f4dbaf')
      poly(
        [
          [X + w, Y],
          [X + w + depth, Y - 14],
          [X + w + depth, y - 14],
          [X + w, y],
        ],
        '#a67d5d',
      )
      for (let j = 8; j < h - 8; j += 15)
        for (let i = 6; i < w - 8; i += 13) {
          rect(X + i, Y + j, 8, 9, '#537977')
          rect(X + i, Y + j, 7, 3, '#87b2a8')
          rect(X + i, Y + j + 8, 9, 2, '#ffe5b9')
        }
      rect(x - 7, y - 16, 14, 16, '#81553c')
      const ridge = kind === 7 || kind === 11 ? 1 : 13
      poly(
        [
          [X - 5, Y],
          [X + 11, Y - ridge - 9],
          [X + w + 12, Y - ridge - 9],
          [X + w + 5, Y],
        ],
        roof,
      )
      poly(
        [
          [X + w + 5, Y],
          [X + w + 12, Y - ridge - 9],
          [X + w + 24, Y - 14],
        ],
        '#743f36',
      )
      rect(X - 4, Y, w + 9, 4, '#663e33')
      for (let i = 1; i < w; i += 7) rect(X + i, Y - 4, 2, 4, '#f1b36c88')
      if (kind === 4) {
        rect(x - 3, Y - 16, 6, 19, '#b13d27')
        rect(x - 9, Y - 9, 18, 6, '#b13d27')
      }
    }
    places.forEach(([x, y], i) => {
      let roof = ['#ae4a2d', '#40817a', '#c87738', '#526373'][i % 4]
      const cy = y - 48
      if (i === 12) {
        // Coast, a striped lighthouse, surf, a sailing boat.
        disk(x, cy, 53, '#efcf87')
        for (let j = 0; j < 3; j++)
          disk(x + 12 + j * 3, cy - 4, 47 - j * 3, ['#f9edbf', '#88c6c1', '#4d9ea6'][j])
        for (let j = 0; j < 5; j++) rect(x + (j % 2) * 11, cy - 30 + j * 14, 18, 2, '#cae3d580')
        poly(
          [
            [x - 35, cy + 12],
            [x - 31, cy - 40],
            [x - 17, cy - 40],
            [x - 11, cy + 12],
          ],
          '#fff1d7',
        )
        for (let j = 0; j < 3; j++) rect(x - 33, cy - j * 16, 19, 7, '#ba503c')
        rect(x - 36, cy - 43, 24, 5, '#64443a')
        rect(x - 30, cy - 52, 12, 9, '#ffe49c')
        poly(
          [
            [x - 35, cy - 51],
            [x - 24, cy - 62],
            [x - 13, cy - 51],
          ],
          '#a3442b',
        )
        poly(
          [
            [x + 9, cy - 4],
            [x + 26, cy - 26],
            [x + 26, cy - 4],
          ],
          '#fff4d1',
        )
        poly(
          [
            [x + 6, cy],
            [x + 35, cy],
            [x + 31, cy + 6],
            [x + 12, cy + 6],
          ],
          '#91492b',
        )
      } else if (i === 13) {
        for (let j = 0; j < 7; j++) {
          const xx = x - 62 + 17 * j
          poly(
            [
              [xx + 23, cy - 34],
              [xx + 39, cy - 34],
              [xx + 13, cy + 25],
              [xx - 3, cy + 25],
            ],
            ['#b07b32', '#e3b04b', '#e7d071'][j % 3],
          )
          for (let k = 0; k < 5; k++) disk(xx + 25 - k * 5, cy - 30 + k * 11, 4, '#768d3d')
        }
        building(x - 32, cy, 39, 25, '#a84b2b', 13)
      } else if (i === 3) {
        disk(x, cy, 46, '#4e999b')
        disk(x - 12, cy - 8, 34, '#74bbb3')
        for (let j = -6; j <= 6; j++) {
          let h = j * j * 0.35
          rect(x + j * 7, cy + h - 8, 8, 13, '#f6d5a6')
          rect(x + j * 7, cy + h - 8, 8, 3, '#9c4330')
          if (j % 2 === 0) rect(x + j * 7, cy + h - 13, 3, 15, '#b15a37')
        }
        for (let j = 0; j < 6; j++) {
          disk(x - 35 + j * 13, cy - 22 - (j % 3) * 10, 10, ['#ce7867', '#f8b49d'][j % 2])
        }
      } else {
        if (i === 9) {
          for (let j = 0; j < 2; j++) {
            rect(x + 15 + j * 15, cy - 59, 10, 43, '#9a5341')
            rect(x + 14 + j * 15, cy - 59, 12, 6, '#f4d89c')
          }
        }
        const h = 44 + ([7, 11, 8].includes(i) ? era * 10 : 3)
        building(x - 41, y - 24, 36, 28 + (i % 3 === 0 ? era * 7 : 0), '#567873', i)
        building(x + 12, y - 16, 72, h, roof, i)
        if (i === 5 || i === 1)
          for (let j = 0; j < 8; j++) {
            rect(
              x - 26 + j * 10,
              cy - 3,
              10,
              9,
              j % 2 ? '#fff0ce' : i === 5 ? '#c44b28' : '#247b76',
            )
            disk(x - 21 + j * 10, cy + 6, 5, j % 2 ? '#fff0ce' : i === 5 ? '#c44b28' : '#247b76')
          }
        if (i === 2) {
          disk(x + 11, cy - 20, 12, '#664832')
          disk(x + 11, cy - 20, 10, '#fff1c2')
          rect(x + 10, cy - 27, 2, 8, '#594538')
          rect(x + 10, cy - 21, 6, 2, '#594538')
        }
        if (i === 8) {
          disk(x + 14, cy - h + 30, 23, '#597d8b')
          disk(x + 10, cy - h + 30, 20, '#9ec5bc')
          rect(x - 12, cy - h + 30, 52, 6, '#507070')
          rect(x + 9, cy - h + 8, 4, 22, '#4a747d')
        }
        if (i === 11) {
          for (let j = 0; j < 5; j++) {
            rect(x - 22 + j * 15, cy - 23, 8, 39, '#fff1cc')
            rect(x - 24 + j * 15, cy - 26, 12, 4, '#af835b')
          }
          rect(x - 29, cy - 31, 80, 6, '#d6a568')
          poly(
            [
              [x - 30, cy - 31],
              [x + 12, cy - 53],
              [x + 52, cy - 31],
            ],
            '#ffe5aa',
          )
          disk(x + 12, cy - 39, 5, '#ae7a47')
        }
        if (i === 10) {
          for (let j = 0; j < 5; j++) {
            rect(x - 19 + j * 15, cy - 14, 2, 12, '#9a622e')
            disk(x - 18 + j * 15, cy - 4, 6, '#c83421')
          }
        }
        if (i === 14) building(x - 28, y - 15, 40, 33, '#af4e32', 14)
      }
      for (let k = 0; k < 6; k++)
        tree(x + (k < 3 ? -1 : 1) * (52 + k * 4), y - 13 - (k % 3) * 20, 8 + reel.rand(k + i) * 8)
    })
  }
  Object.assign(reel, { sites, visitScene, featureList, localAct, cityMap })
}
