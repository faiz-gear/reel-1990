# 开发验证与证据复用

先在仓库根目录用 Node.js 26 执行 `npm ci`。改动玩法时选相关用例，涉及玩家操作时用 [离线实测技能](../../.agents/skills/verify-reel-1990/SKILL.md) 核对操作记录、截图和备份。需要在合并前后核对同一份结果时，用下面的命令记录一组验证。

```sh
npm run verify -- check
npm run verify -- browser:basic
```

每次只选一组。可选 `check`、`browser:basic`、`browser:saves`、`browser:play`、`browser:desktop` 或 `long`。命令会先构建，再把该组日志和产物保存在独立的 `qa/evidence/run-*/artifacts/` 下。`manifest.json` 记录输入、结果和各文件的 SHA-256。

在同一个工作树或另一个工作树中，使用上次打印的可信目录。下面的路径要换成实际路径。

```sh
npm run verify -- browser:basic --reuse /path/to/qa/evidence/run-abcdef
```

- 每次重新构建并核对 HTML。两次 Git 树、成品 SHA-256、npm 命令和脚本、系统、Node.js、npm、区域与时区须一致。浏览器组还检查 Chrome 路径和版本，长测检查 `COUNT`。仅提交号变化且树相同的合并可沿用原结果。
- 原检查必须通过。若任一次工作区有未提交或未跟踪的改动、输入变化、清单不可读、日志或附件有变动，自动重跑指定组。只用本地可信记录，文件摘要无法证明来源。依赖安装、系统字体或其他未记录的环境有变化时，省略 `--reuse`。
- 向评审者说明哪些组是新跑的，哪些沿用了哪份记录。若 Git 树发生变化，重新执行涉及的各组。用例覆盖的范围见 [开发与测试](../../README.md#开发与测试)。

最终验收清除局数覆盖值后运行 `npm run review`。它和 [GitHub Actions](../../.github/workflows/offline.yml) 都直接执行各项检查，不读取本地验证记录。
