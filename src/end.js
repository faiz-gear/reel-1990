import Ending from './components/Ending.vue'
import Library from './components/Library.vue'
import Film from './components/Film.vue'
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
                slotPicker((slot, overwrite) => {
                  const result = reel.application.dispatch({
                    type: 'replay',
                    index: i,
                    slot,
                    overwrite,
                    library: arr === reel.meta.forks,
                  })
                  if (!result.applied) return reel.toast(result.reason)
                  reel.sceneKey = ''
                  reel.paint()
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
    const data = reel.application.backup()
    reel.modal(
      '要存在哪一卷？',
      [1, 2, 3]
        .map((i) => {
          let z = data?.slots[i - 1]
          return reel.item(
            '第 ' + i + ' 卷',
            z ? z.g.name + ' · ' + z.g.a + ' 岁' : '空白',
            reel.B(
              '存入',
              () =>
                reel.protectedAction(() =>
                  z
                    ? reel.confirmIt('覆盖旧进度？', '会替换此卷上原有的故事。', () => fn(i, true))
                    : fn(i, false),
                ),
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
    const { meta } = reel.application.progress()
    const playing = reel.screenMode === 'game'
    reel.componentDialog(
      '人生片库',
      Library,
      {
        runs: meta.runs,
        xp: meta.xp,
        forks: !!meta.forks.length,
        playing,
        onCollections: reel.collections,
        onForks: () => chooseFork(reel.meta.forks),
        onFilm: (i) => film(meta.runs[i]),
        onBack: () => (playing ? reel.closePanel() : reel.casting()),
      },
      'film',
    )
  }
  function models(v) {
    return v.log.map((x) => reel.modelId({ f: v.f, offset: x.a - (reel.g?.a ?? 0) }))
  }
  function film(v) {
    reel.componentDialog(
      v.name + ' 的一生',
      Film,
      {
        film: v,
        models: models(v),
        peak: reel.yuan(v.summary.peak),
        net: reel.yuan(v.net),
        cast: v.cast.map((p) => reel.modelId({ ...p, offset: 24 - (reel.g?.a ?? 0) })),
        onCast(i) {
          const p = v.cast[i]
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
          })
        },
      },
      'film',
      '',
      library,
    )
  }
  function ending() {
    const { g, meta, forks } = reel.application.progress()
    reel.frame('', 'cinema', 'ending')
    reel.mount('main', Ending, {
      film: g.ending,
      models: models(g.ending),
      count: meta.runs.length,
      forks: !!forks.length,
      adults: !!reel.adults().length,
      canPlay: () => !reel.page,
      onFilm: () => film(g.ending),
      onForks: () => chooseFork(reel.forks),
      onFamily: reel.familyDesk,
      onParallel: () => reel.casting({ name: g.name, o: g.o, f: g.f, gift: g.gift, mode: 1 }),
      onCast: () => reel.casting(),
      onTitle: () => reel.protectedAction(reel.main),
      onSaves: reel.saves,
    })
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
  })
}
