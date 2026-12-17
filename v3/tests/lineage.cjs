const assert = require('node:assert/strict')
require('./launch.cjs')(async ({ p, run, shot }) => {
  const click = async (name) => p.getByRole('button', { name, exact: true }).first().click()
  await run(`start({name:'李夏',seed:'handover',o:1,f:1,gift:0,begin:0,mode:1,quest:2})
 g.a=28;g.story=null;g.energy=100;welcome(null,'出生')
 const c=g.people.at(-1);c.partner=7;g.people[7].single=false;c.trade=3;c.stage=0;c.savings=68000;c.edu=2
 g.people[7].offset=-28;g.people[7].end=81;g.people[7].at=25
 g.cash=6000000;g.a=60;g.m=4;g.willPlan={heir:c.id,split:'prefer',charity:10};g.cause='测试人生';endLife();paint()`)
  await click('家族传承')
  await click('接班')
  await click('确定')
  await p.getByRole('button', { name: '存入', exact: true }).nth(1).click()
  assert.deepEqual(
    await run(
      '[g.generation,year(),g.a,g.m,g.cash,g.job,slot,g.ancestors.length,g.people[g.spouse].role]',
    ),
    [2, 2050, 32, 4, 5468000, 3, 2, 1, '伴侣'],
  )
  await shot('heir')
  assert.equal(await run("read('slot1').g.done"), true)
  await p.reload()
  await p.locator('.menu .ticket').click()
  assert.equal(await run('g.generation'), 2)
  await run('profile(g.spouse)')
  await click('商量离婚')
  await click('确定')
  assert.equal(await run('g.spouse'), -1)
  await p.keyboard.press('1')
  assert(await run('validCurrentState(g)&&validState(g)&&forks.every(validCurrentState)'))
  console.log(
    'Successor in slot 2, same calendar month and estate, original slot intact, reload and new household decisions OK',
  )
}, true)
