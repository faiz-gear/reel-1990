export default function installChallenges(reel) {
  // All boards keep their state in the active dialog. Only committing a round spends energy.
  function playBoard(kind) {
    if (reel.g.energy < 20) return reel.toast('挑战需要 20 精力，明年恢复')
    const games = { pairs: photoPairs, circuit: connectTiles, route: busTrip, orders: steamOrders }
    games[kind]()
  }
  function board(title, art, rules, render) {
    reel.modal(
      title,
      '<div class="boardIntro">' +
        reel.propPic(art, 70) +
        '<p>' +
        rules +
        '</p></div>' +
        '<div id="puzzleBoard"></div><small>本局结算消耗 20 精力，退出不扣精力。数字键可操作。</small>',
      'puzzle',
      'small puzzlePage',
    )
    const host = reel.$('#puzzleBoard')
    function draw() {
      if (!host.isConnected) return
      const focus = host.contains(document.activeElement)
        ? document.activeElement?.getAttribute('aria-label')
        : null
      host.innerHTML = render(draw)
      if (focus)
        [...host.querySelectorAll('button')]
          .find((b) => !b.disabled && b.getAttribute('aria-label') === focus)
          ?.focus({ preventScroll: true })
      reel.scheduleCleanup()
      reel.sheetMoved()
    }
    draw()
  }
  const boardKey = (index, html, fn, cls = '', disabled = false, title = '') =>
    reel.B(
      '<kbd>' + (index + 1) + '</kbd>' + html,
      fn,
      'gameKey ' + cls,
      disabled,
      title || '第 ' + (index + 1) + ' 格',
    )
  function photoPairs() {
    const faces = reel
      .shuffle(
        ['radio', 'camera', 'book', 'bike', 'sprout', 'guitar', 'tv', 'gift', 'hammer', 'pc'],
        Date.now(),
      )
      .slice(0, 4)
    const cells = reel.shuffle([...Array(8).keys()], Math.random()).map((i) => faces[i % 4])
    const found = new Set()
    let open = [],
      left = reel.g.a < 6 ? 10 : 8
    board(
      '相册找对子',
      'camera',
      '每次翻两张，找齐四对旧物。没配对的照片会在你翻下一张时盖回去。',
      (redraw) => {
        const flip = (i) => {
          if (open.length === 2) open = []
          if (found.has(i) || open.includes(i)) return
          open.push(i)
          if (open.length === 2) {
            left--
            if (cells[open[0]] === cells[open[1]]) {
              open.forEach((n) => found.add(n))
              reel.beep(880, 0.3, 0.03)
              open = []
            }
          }
          if (found.size === 8 || !left)
            return reel.act(
              '相册找对子',
              found.size === 8 ? { learn: [9, 6], joy: 6, eye: 3 } : { eye: 2, joy: 2 },
              found.size === 8
                ? '四对都找齐了！影像 +6，快乐 +6，洞察 +3'
                : '找到了 ' + found.size / 2 + ' 对。洞察 +2，快乐 +2',
            )
          redraw()
        }
        return (
          '<div class="gameStatus"><b>已经配对　' +
          found.size / 2 +
          ' / 4</b>剩余 ' +
          left +
          ' 次</div><div class="photoGrid">' +
          cells
            .map((x, i) => {
              const done = found.has(i),
                face = done || open.includes(i)
              return boardKey(
                i,
                face ? reel.propPic(x, 69) : reel.I('camera', 29),
                () => flip(i),
                done ? 'matched' : face ? 'turned' : 'backPhoto',
                done,
                '照片 ' +
                  (i + 1) +
                  (face
                    ? ' · ' +
                      [
                        '收音机',
                        '相机',
                        '书',
                        '单车',
                        '绿植',
                        '吉他',
                        '电视',
                        '礼物',
                        '锤子',
                        '电脑',
                      ][
                        [
                          'radio',
                          'camera',
                          'book',
                          'bike',
                          'sprout',
                          'guitar',
                          'tv',
                          'gift',
                          'hammer',
                          'pc',
                        ].indexOf(x)
                      ]
                    : ''),
              )
            })
            .join('') +
          '</div>'
        )
      },
    )
  }
  function connectTiles() {
    // Each tile has two ends. A valid path must visit all nine and exit on the right.
    const path = reel.pick(
      [
        [0, 1, 2, 5, 4, 3, 6, 7, 8],
        [0, 3, 6, 7, 4, 1, 2, 5, 8],
        [0, 3, 6, 7, 8, 5, 4, 1, 2],
        [0, 1, 4, 3, 6, 7, 8, 5, 2],
      ],
      Math.random(),
    )
    const turns = [-3, 1, 3, -1],
      cells = []
    let left = 27
    for (let k = 0; k < 9; k++) {
      const i = path[k],
        spin = Math.floor(Math.random() * 4)
      const ends = [
        k ? turns.indexOf(path[k - 1] - i) : 3,
        k < 8 ? turns.indexOf(path[k + 1] - i) : 1,
      ]
      cells[i] = ends.map((d) => (d + spin) % 4)
    }
    const exit = path.at(-1)
    function linked() {
      let lit = new Set(),
        index = 0,
        input = 3
      while (index >= 0 && index < 9 && !lit.has(index) && cells[index].includes(input)) {
        lit.add(index)
        const out = cells[index].find((n) => n !== input)
        if (index === exit && out === 1 && lit.size === 9) return { lit, ok: true }
        if ((out === 1 && index % 3 === 2) || (out === 3 && index % 3 === 0)) break
        index += turns[out]
        input = (out + 2) % 4
      }
      return { lit, ok: false }
    }
    if (linked().ok) cells[0] = cells[0].map((x) => (x + 1) % 4)
    board(
      '机房接线',
      'pc',
      '点线块顺时针转 90°，让信号从左边穿过全部 9 格，接到右边的灯。亮起的线路已经接通。',
      (redraw) => {
        const { lit } = linked()
        const spin = (i) => {
          cells[i] = cells[i].map((d) => (d + 1) % 4)
          left--
          const ok = linked().ok
          if (ok || left === 0)
            return reel.act(
              '机房接线',
              ok ? { learn: [3, 8], iq: 3, will: 2 } : { learn: [3, 2], will: 1 },
              ok ? '指示灯亮了！计算机 +8，智力 +3，意志 +2' : '还差几段线路。计算机 +2，意志 +1',
            )
          redraw()
        }
        return (
          '<div class="gameStatus"><b>已通电　' +
          lit.size +
          ' / 9</b>可旋转 ' +
          left +
          ' 次</div>' +
          '<div class="wireGrid"><span>' +
          reel.I('zap', 30) +
          '</span>' +
          cells
            .map(([a, b], i) => {
              const coords = ['40 0', '80 40', '40 80', '0 40']
              const drawing =
                '<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M' +
                coords[a] +
                ' Q40 40 40 40 L' +
                coords[b] +
                '"/><circle cx="40" cy="40" r="7"/></svg>'
              return boardKey(
                i,
                drawing,
                () => spin(i),
                lit.has(i) ? 'lit' : 'wire',
                false,
                '线块 ' + (i + 1) + ' · ' + '上右下左'[a] + '接' + '上右下左'[b],
              )
            })
            .join('') +
          '<span class="output" style="top:' +
          (exit === 8 ? 83.3 : 16.7) +
          '%">' +
          reel.I('lightbulb', 30) +
          '</span></div>'
        )
      },
    )
  }

  function busTrip() {
    const roads = Array.from({ length: 4 }, () =>
      Array.from({ length: 3 }, () => 2 + Math.floor(Math.random() * 12)),
    )
    const valid = (x, y) => Math.abs(x - y) <= 1
    function shortest(i, last) {
      if (i === roads.length) return 0
      return Math.min(
        ...roads[i].map((v, j) => (valid(j, last) ? v + shortest(i + 1, j) : Infinity)),
      )
    }
    const goal = shortest(0, 1)
    let route = []
    board(
      '末班车换乘',
      'bike',
      '每排选一站，只能直行或斜走一格。格子里的数字是耗时。规划一条最快路线，赶上末班车。',
      (draw) => {
        const time = route.reduce((acc, j, i) => acc + roads[i][j], 0)
        const row = route.length
        function choose(j) {
          if (!valid(j, route.at(-1) ?? 1) || row >= 4) return
          route.push(j)
          draw()
        }
        const submit = () =>
          reel.act(
            '末班车换乘',
            time === goal ? { eye: 5, learn: [10, 6], joy: 5 } : { will: 2 },
            time === goal
              ? '准点赶到！公共服务 +6，洞察 +5，快乐 +5'
              : '晚了 ' + (time - goal) + ' 分钟。意志 +2',
          )
        return (
          '<div class="gameStatus"><b>预计 ' +
          time +
          ' 分钟</b>末班车还有 ' +
          goal +
          ' 分钟</div>' +
          '<div class="busGrid">' +
          roads
            .map(
              (cost, i) =>
                '<b>' +
                ['街口', '路口', '天桥', '车站'][i] +
                '</b>' +
                cost
                  .map((v, j) =>
                    i === row
                      ? boardKey(
                          j,
                          v + ' 分',
                          () => choose(j),
                          'soft',
                          !valid(j, route.at(-1) ?? 1),
                          '第 ' + (j + 1) + ' 站，' + v + ' 分钟',
                        )
                      : '<span class="' + (route[i] === j ? 'on' : '') + '">' + v + ' 分</span>',
                  )
                  .join(''),
            )
            .join('') +
          '</div><div class="row spread">' +
          reel.B(
            reel.I('rewind', 17) + '退一站',
            () => {
              route.pop()
              draw()
            },
            'soft',
            !row,
          ) +
          reel.B('出发　↵', submit, 'primary gameSubmit', row !== 4) +
          '</div>'
        )
      },
    )
  }
  function steamOrders() {
    const sizes = reel.shuffle([2, 3, 4, 5, 6, 7], Math.random()),
      target = reel.pick([9, 10, 11, 12, 13, 14, 15], Math.random())
    const selected = new Set()
    board(
      '蒸笼拼单',
      'gift',
      '一屉刚好放下订单里的包子。挑出三张单子，把蒸笼装满。再按一次可以撤下。',
      (draw) => {
        const qty = [...selected].reduce((n, i) => n + sizes[i], 0)
        const submit = () =>
          reel.act(
            '蒸笼拼单',
            qty === target ? { learn: [5, 6], rep: 3, cash: reel.g.a < 16 ? 10 : 180 } : { iq: 2 },
            qty === target
              ? '刚好一屉！烹饪 +6，口碑 +3，收到工钱'
              : '数量相差 ' + Math.abs(target - qty) + ' 个。智力 +2',
          )
        return (
          '<div class="gameStatus"><b>已选 ' +
          selected.size +
          ' / 3 单</b>包子 ' +
          qty +
          ' / ' +
          target +
          ' 个</div>' +
          '<div class="bunTray">' +
          Array.from(
            { length: target },
            (_, i) => '<i class="' + (i < qty ? 'full' : '') + '"></i>',
          ).join('') +
          '</div>' +
          '<div class="orderGrid">' +
          sizes
            .map((n, i) =>
              boardKey(
                i,
                n + ' 个',
                () => {
                  if (selected.has(i)) selected.delete(i)
                  else if (selected.size < 3) selected.add(i)
                  draw()
                },
                selected.has(i) ? 'primary' : 'soft',
                !selected.has(i) && selected.size === 3,
                '第 ' + (i + 1) + ' 单，' + n + ' 个',
              ),
            )
            .join('') +
          '</div>' +
          reel.B('上笼　↵', submit, 'primary gameSubmit wide', selected.size !== 3)
        )
      },
    )
  }
  Object.assign(reel, {
    playBoard,
    board,
    boardKey,
    photoPairs,
    connectTiles,
    busTrip,
    steamOrders,
  })
}
