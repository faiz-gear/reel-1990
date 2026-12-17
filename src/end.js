export default function installEnd(reel) {
  let listType = 0
  function people() {
    let all = reel.g.people.filter((p) => p.at <= reel.g.a),
      shown = all.filter((p) =>
        listType === 0
          ? p.id < 10 || p.mem.length || p.kid || p.relative || p.id === reel.g.spouse || p.star
          : listType === 1
            ? p.id < 2 || p.id === reel.g.spouse || p.kid || p.relative
            : listType === 2
              ? p.id > 1 && p.id < 30
              : !p.gone,
      )
    reel.modal(
      '身边的人',
      '<div class="row spread familyTop">' +
        reel.chip('家庭与传承', reel.familyDesk, true) +
        reel.chip('近况与来信 ' + (reel.mailCount() || ''), reel.readMailbox) +
        '</div><div class="tabs">' +
        ['常联系', '家人', '朋友与同行', '全部相识']
          .map((s, i) =>
            reel.B(
              s,
              () => {
                listType = i
                people()
                reel.$('.sheet article').scrollTop = 0
              },
              listType === i ? 'on' : '',
            ),
          )
          .join('') +
        '</div><div class="row spread contacts"><b>通讯录　<span class="matches"></span></b><div class="row"><input type="search" aria-label="查找亲友" id="addressFind" placeholder="姓名、关系、城市或职业"></div></div><div class="noneYet" hidden>这里还没有符合条件的人。</div><div class="grid2 address">' +
        shown
          .map((p) =>
            reel.B(
              reel.avatar(p, 57) +
                '<div class="fill"><b>' +
                reel.esc(p.name) +
                '　' +
                p.role +
                '</b><small>' +
                p.town +
                ' · ' +
                p.career +
                '</small>' +
                reel.bar(reel.close(p)) +
                '</div>' +
                reel.L(reel.bond(p)),
              () => profile(p.id),
              'option',
            ),
          )
          .join('') +
        '</div>',
      'users',
      'big',
    )
    reel.contactFilter()
  }
  function profile(i) {
    let p = reel.g.people[i],
      age = reel.g.a + p.offset,
      d = p.dream,
      q = reel.g.lover === i,
      mar = reel.g.spouse === i,
      like = reel.close(p),
      dated = p.mem.length > 1,
      hasKid = reel.g.people.some((x) => x.kid),
      romance =
        i >= 2 &&
        !p.kid &&
        (mar || !p.relative) &&
        p.role !== '远亲' &&
        p.role !== '师傅' &&
        reel.g.a >= 18 &&
        age >= 18 &&
        !p.gone
    const talk = (title, e, t, c = 20) =>
      reel.B(
        title,
        () => reel.act(title, { who: i, ...e }, t, c, () => profile(i)),
        'soft',
        reel.g.energy < c || e.cash < -reel.g.cash,
      )
    const set = (t, fn, cost = 20) =>
      reel.B(
        t,
        () => {
          if (reel.g.energy < cost) return
          reel.g.energy -= cost
          let a = fn()
          reel.log(t, a, reel.place(), true)
          reel.application.settle()
          profile(i)
          reel.toast(a)
        },
        'primary',
        reel.g.energy < cost,
      )
    let s =
      '<div class="personal"><div class="portrait">' +
      reel.avatar(p, 90) +
      '</div>' +
      '<div class="fill"><h3>' +
      p.name +
      ' · ' +
      p.role +
      '</h3><small>' +
      p.town +
      '　' +
      p.career +
      '　' +
      (p.gone ? '享年 ' + p.end : age + ' 岁') +
      '　' +
      p.person +
      '</small></div>' +
      reel.L(reel.bond(p)) +
      '</div>' +
      reel.bondLines(p) +
      reel.personalExtra(p) +
      '<div class="note"><b>' +
      (p.gone ? '生前的心愿' : '心里一直想') +
      ' · ' +
      d +
      '</b><p>' +
      (p.echo
        ? '在上一场人生里，我们也有过交集。'
        : p.kid
          ? '很喜欢' +
            reel.industry(p.trade) +
            '，' +
            (p.guided ? '记得你当年的鼓励。' : '有自己想试的方向。')
          : p.gone
            ? '翻开旧时的记忆。'
            : p.mem.length
              ? '“你还记得吗？那年，' + reel.memoryLine(p.mem.at(-1)[1]) + '。”'
              : '“有空就坐下来，陪我说说话吧。”') +
      '</p></div>'
    if (!p.gone) {
      s +=
        '<h3>一起做点什么　·　剩余精力 ' +
        reel.g.energy +
        '</h3><div class="wrap">' +
        talk('聊聊近况 · 15', { n: 9, eq: 1, joy: 2 }, '聊起了' + p.career + '的日子', 15) +
        talk('一起散步 · 20', { n: 11, fit: 2, stress: -5 }, '把心事说给了彼此')
      if (reel.g.a >= 10)
        s += talk(
          '请教' + reel.industry(p.trade) + ' · 25',
          { learn: [p.trade, 4], n: 6 },
          '熟练度提高了',
          25,
        )
      if (reel.g.a >= 18 && !p.fulfilled)
        s += set(
          '陪伴圆梦 · 35',
          () => {
            p.fulfilled = true
            reel.remember(p, '陪' + p.name + d, 24)
            reel.add('happy', 10)
            return p.name + '把心愿从清单上划掉了。'
          },
          35,
        )
      if (p.kid && age >= 6 && age < 18)
        s += set('支持孩子的志向 · 20', () => {
          p.guided = true
          reel.remember(p, '支持了孩子的选择')
          return '孩子决定继续学' + reel.industry(p.trade)
        })
      if (romance) {
        if (!q && !mar && reel.g.lover < 0 && reel.g.spouse < 0 && p.single)
          s += set('表达心意 · 20', () => {
            if (like >= 63 && dated && p.match + reel.g.eq / 3 + like > 137) {
              reel.g.lover = i
              reel.remember(p, '决定一起走下去', 16)
              return '彼此喜欢，恋爱开始了。'
            }
            reel.remember(p, '认真表白过', 2)
            return '“谢谢你告诉我，我想我们更适合做朋友。”'
          })
        if (q && like >= 76)
          s += set('商量结婚 · 20', () => {
            reel.engage(p)
            reel.remember(p, '领证那天一起吃了碗面', 15)
            return '有了共同的家。'
          })
        if (mar) s += reel.chip('共同抚育与传承', reel.familyDesk)
        if (q || mar)
          s += reel.B(
            mar ? '商量离婚' : '好好告别',
            () =>
              reel.confirmIt(
                '确定结束关系？',
                '共同回忆仍会保留，孩子会继续成长。' +
                  (mar && reel.g.flags.shared
                    ? '按共同预算，将分给对方 ' +
                      reel.yuan(reel.R(Math.max(0, reel.g.cash - (reel.g.premarital || 0)) * 0.5)) +
                      '。'
                    : ''),
                () => {
                  reel.separate(p)
                  reel.g.flags.remarried = true
                  reel.g.spouse = -1
                  reel.g.lover = -1
                  reel.remember(p, '告别', -30)
                  reel.add('joy', -12)
                  reel.log('生活的岔路', '和' + p.name + '告别')
                  reel.update('从今天开始各自生活')
                },
                () => profile(i),
              ),
            'link',
          )
      }
      s +=
        '</div><small>数字为精力消耗。' +
        (romance
          ? p.single || q || mar
            ? '感情需要共同回忆、信任和彼此合拍。'
            : '对方已有伴侣。'
          : '') +
        '</small>'
    }
    s += reel.hr + '<h3>共同记忆</h3>' + reel.memories(p)
    reel.modal('人物小传', s, 'book-heart', 'small', people)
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
              .map((v, i) =>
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
