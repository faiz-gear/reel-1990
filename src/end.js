import Profile from './components/Profile.vue'
import Contacts from './components/Contacts.vue'
import { relationshipMenu } from './core/relationships.ts'
export default function installEnd(reel) {
  let listType = 0
  function people() {
    const { g } = reel.application.progress()
    reel.componentDialog(
      '身边的人',
      Contacts,
      {
        people: g.people
          .filter((p) => p.at <= g.a)
          .map((p) => ({
            ...p,
            model: reel.modelId(p),
            label: reel.bond(p),
            closeness: reel.close(p),
          })),
        spouse: g.spouse,
        tab: listType,
        count: reel.mailCount(),
        onTab: (index) => (listType = index),
        onFamily: reel.familyDesk,
        onMail: reel.readMailbox,
        onProfile: profile,
      },
      'users',
      'big',
    )
  }
  function profile(id) {
    const { g } = reel.application.progress()
    const p = g.people[id]
    const married = g.spouse === id
    function change(action) {
      const result = reel.application.dispatch({ type: 'relationship', id, action })
      if (!result.applied) return reel.toast(result.reason)
      if (action === 'leave') reel.paint(result.alerts)
      else {
        profile(id)
        if (result.alerts.length) reel.toast(result.alerts.join(' · '))
      }
    }
    reel.componentDialog(
      '人物小传',
      Profile,
      {
        p,
        age: g.a + p.offset,
        born: g.born,
        model: reel.modelId(p),
        label: reel.bond(p),
        specialty: reel.industry(p.trade),
        energy: g.energy,
        shared: !!g.flags.shared,
        married,
        partner: g.lover === id,
        friend: g.people[p.link]?.name,
        actions: relationshipMenu(reel, p),
        money: reel.yuan,
        line: reel.memoryLine,
        onVisit: profile,
        onFamily: reel.familyDesk,
        onAction(action) {
          if (action !== 'leave') return change(action)
          const split =
            married && g.flags.shared
              ? '按共同预算，将分给对方 ' +
                reel.yuan(reel.R(Math.max(0, g.cash - (g.premarital || 0)) * 0.5)) +
                '。'
              : ''
          reel.confirmIt(
            '确定结束关系？',
            '共同回忆仍会保留，孩子会继续成长。' + split,
            () => change(action),
            () => profile(id),
          )
        },
      },
      'book-heart',
      'small',
      people,
    )
  }
  function stillPerson(x, f) {
    let id = reel.modelId({ f, offset: (x.a ?? 0) - (reel.g?.a ?? 0) })
    return (
      '<i class="recollection" style="background-image:url(' + reel.ART['cast' + id] + ')"></i>'
    )
  }
  function snapshot(x, f) {
    return (
      '<div class="logPhoto" style="background-image:url(' +
      reel.ART[x.pic] +
      ')">' +
      stillPerson(x, f) +
      '</div>'
    )
  }
  function listLog(logs, f = reel.g?.f) {
    return logs
      .slice()
      .reverse()
      .map(
        (x) =>
          '<div class="lineLog">' +
          snapshot(x, f) +
          '<div><small>' +
          x.d +
          '</small><b>' +
          x.t +
          '</b><p>' +
          x.b +
          '</p></div></div>',
      )
      .join('')
  }
  function chooseFork(arr) {
    reel.modal(
      '回到岔路',
      '<p>从当时的人物关系、资产和技能重新开始。保存到新的胶卷，或在确认后覆盖一卷。</p><div class="grid2">' +
        arr
          .map((v, i) =>
            reel.B(
              '<div><b>' +
                v.a +
                ' 岁　' +
                (v.story?.t || '这一年的开端') +
                '</b><small>' +
                v.city +
                ' · ' +
                v.name +
                '</small></div>' +
                reel.I('rewind'),
              () => {
                slotPicker((j) => {
                  reel.g = reel.copy(v)
                  reel.g.runid = 'fork' + Date.now()
                  reel.forks = reel.copy(arr.slice(0, i + 1))
                  reel.slot = j
                  reel.paint(reel.application.settle())
                })
              },
              'option',
            ),
          )
          .join('') +
        '</div>',
      'rewind',
      'small',
    )
  }
  function slotPicker(fn) {
    reel.modal(
      '要存在哪一卷？',
      [1, 2, 3]
        .map((i) => {
          let z = reel.read('slot' + i, null)
          return reel.item(
            '第 ' + i + ' 卷',
            z ? z.g.name + ' · ' + z.g.a + ' 岁' : '空白',
            reel.B(
              '存入',
              () =>
                z ? reel.confirmIt('覆盖旧进度？', '会替换此卷上原有的故事。', () => fn(i)) : fn(i),
              'soft',
            ),
          )
        })
        .join(''),
      'save',
      'tiny',
    )
  }
  function library() {
    let e = reel.meta.xp
    reel.modal(
      '人生片库',
      reel.chip('查看命运收藏', reel.collections, true) +
        '<div class="facts">' +
        reel.fact('已收藏', reel.meta.runs.length + ' 卷') +
        reel.fact('人生阅历', e) +
        reel.fact('出身池', Math.min(9, 3 + Math.floor(e / 2)) + ' / 9') +
        reel.fact('天赋', Math.min(10, 6 + Math.floor(e / 2)) + ' / 10') +
        '</div><p>每次完整放映获得 3 至 8 阅历。每 2 点逐步扩展出身、天赋和心愿。首映后，可从指定年龄和熟人的视角开始。</p>' +
        (reel.meta.runs.length
          ? (reel.meta.forks.length
              ? reel.B('重映最近一卷的岔路', () => chooseFork(reel.meta.forks), 'primary')
              : '') +
            reel.meta.runs
              .map((v) =>
                reel.item(
                  v.name + '　·　' + v.results[0],
                  v.job +
                    ' / ' +
                    v.best +
                    '　' +
                    v.results.length +
                    ' 枚印记　·　阅历 +' +
                    v.earned,
                  reel.B('回看', () => film(v), 'soft'),
                  'film',
                ),
              )
              .join('')
          : '<div class="empty">' +
            reel.propPic('library', 113) +
            '<h3>第一卷，留给你的故事</h3><p>在人生片尾，收藏一生的重要片段。</p>' +
            reel.B(
              reel.screenMode === 'game' ? '回到放映' : '开始人生',
              () => (reel.screenMode === 'game' ? reel.closePanel() : reel.casting()),
              'primary',
            ) +
            '</div>'),
      'film',
    )
  }
  function film(v) {
    reel.modal(
      v.name + ' 的一生',
      reel.bio(v) +
        '<div class="wrap">' +
        v.results.map((t) => reel.L(t)).join('') +
        '</div><p>片尾净资产 ' +
        reel.yuan(v.net) +
        ' · ' +
        v.job +
        ' · ' +
        (v.q ? '心愿实现' : '此生还有未竟之事') +
        '</p><h3>从身边人的视角重映</h3><div class="wrap">' +
        v.cast
          .map((p) =>
            reel.B(
              reel.avatar({ ...p, offset: 24 - (reel.g?.a || 0) }, 40) + p.name,
              () =>
                reel.casting({
                  name: p.name,
                  f: p.f,
                  o: (v.o + p.id) % reel.origins.length,
                  from: {
                    name: v.name,
                    f: v.f,
                    seed: v.seed,
                    mem: p.mem,
                    trade: p.trade,
                    mainTrade: v.mainTrade,
                  },
                  gift: p.trade % 6,
                }),
              'soft',
            ),
          )
          .join('') +
        '</div>' +
        reel.hr +
        listLog(v.log, v.f),
      'film',
      '',
      library,
    )
  }
  let cinemaTimer = 0
  function ending() {
    let v = reel.g.ending
    clearInterval(cinemaTimer)
    reel.frame(
      '<div class="endBox"><div class="row center">' +
        reel.L(
          '人生第 ' +
            reel.meta.runs.length +
            ' 卷　·　' +
            reel.g.born +
            ' — ' +
            reel.year() +
            '　' +
            (reel.g.cause || '岁月落幕'),
        ) +
        '</div><div class="movie"><img id="slide"><div><small id="when"></small><h2 id="sceneTitle"></h2><p id="caption"></p></div></div><div class="row reelControls">' +
        reel.ib('chevron-left', () => shift(-1), '上一个片段') +
        reel.B(reel.I('pause', 20), pauseReel, 'icon playToggle', false, '暂停或播放') +
        reel.ib('chevron-right', () => shift(1), '下一个片段') +
        '<input type="range" aria-label="回放进度" min="0" max="' +
        (v.log.length - 1) +
        '" value="0" id="reelPos"><small id="reelNo"></small></div><h2>' +
        reel.esc(reel.g.name) +
        ' · ' +
        v.results[0] +
        '</h2><div class="row center">' +
        reel.L('阅历 +' + v.earned) +
        reel.L('年龄起点已开放') +
        reel.L(v.q ? '心愿实现' : '留下一个未竟的心愿') +
        '</div><div class="row center">' +
        reel.B(reel.I('film') + '回看与换主角', () => film(v), 'soft') +
        reel.B('回到岔路', () => chooseFork(reel.forks), 'soft', !reel.forks.length) +
        (reel.adults().length ? reel.chip('家族传承', reel.familyDesk, true) : '') +
        reel.chip('平行人生', () =>
          reel.casting({ name: reel.g.name, o: reel.g.o, f: reel.g.f, gift: reel.g.gift, mode: 1 }),
        ) +
        reel.B('新的一生', () => reel.casting(), 'primary') +
        reel.B('标题', reel.main, 'soft') +
        '</div></div>',
      'cinema',
      'ending',
    )
    let i = 0,
      playing = reel.prefs.motion
    reel.$('#reelPos').oninput = (e) => {
      i = +e.target.value
      playing = false
      tick()
    }
    function pauseReel() {
      playing = !playing
      tick()
    }
    function shift(n) {
      i = (i + v.log.length + n) % v.log.length
      tick()
    }
    function tick() {
      if (reel.screenMode !== 'ending') return clearInterval(cinemaTimer)
      let x = v.log[i]
      reel.$('.playToggle').innerHTML = reel.I(playing ? 'pause' : 'play', 20)
      reel.$('#reelPos').value = i
      reel.$('#reelNo').textContent = reel.pad(i + 1) + ' / ' + reel.pad(v.log.length)
      reel.$('.movie .recollection')?.remove()
      reel.$('#slide').insertAdjacentHTML('afterend', stillPerson(x, v.f))
      reel.$('#slide').src = reel.ART[x.pic]
      reel.$('#when').textContent = x.d
      reel.$('#sceneTitle').textContent = x.t
      reel.$('#caption').textContent = x.b
    }
    tick()
    cinemaTimer = setInterval(() => {
      if (reel.screenMode !== 'ending') {
        clearInterval(cinemaTimer)
        return
      }
      if (!reel.page && playing && !document.hidden) shift(1)
    }, 4200)
  }
  for (let k in reel.ART) {
    let raw = atob(reel.ART[k].split(',')[1]),
      bytes = new Uint8Array(raw.length)
    for (let j = 0; j < bytes.length; j++) bytes[j] = raw.charCodeAt(j)
    reel.ART[k] = URL.createObjectURL(new Blob([bytes], { type: 'image/webp' }))
  }
  Object.assign(reel, {
    people,
    profile,
    stillPerson,
    snapshot,
    listLog,
    chooseFork,
    slotPicker,
    library,
    film,
    ending,
  })
  Object.defineProperties(reel, {
    listType: {
      get: () => listType,
      set: (value) => {
        listType = value
      },
    },
    cinemaTimer: {
      get: () => cinemaTimer,
      set: (value) => {
        cinemaTimer = value
      },
    },
  })
}
