const fs = require('fs'),
  assert = require('node:assert/strict')
const code = require('../modules')
  .logic.map((n) => fs.readFileSync('src/' + n + '.js', 'utf8'))
  .join('\n')
const run = (fn) =>
  new Function('assert', 'localStorage', code + '\n;(' + fn.toString() + ')()')(assert, {
    setItem() {},
  })
module.exports = run
