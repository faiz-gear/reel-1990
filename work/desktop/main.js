const { app, BrowserWindow, Menu, protocol, session, screen, dialog } = require('electron')
const path = require('node:path'),
  fs = require('node:fs')
const game = '人生重映：1990',
  url = 'reel://theatre/play'
let win
app.setName(game)
if (!app.commandLine.hasSwitch('user-data-dir'))
  app.setPath('userData', path.join(app.getPath('appData'), 'Reel1990'))
app.setAppUserModelId('com.reel1990.theatre')
protocol.registerSchemesAsPrivileged([
  { scheme: 'reel', privileges: { standard: true, secure: true, supportFetchAPI: true } },
])
if (!app.requestSingleInstanceLock()) app.quit()
else {
  app.on('second-instance', () => {
    if (win?.isMinimized()) win.restore()
    win?.focus()
  })
  app.on('window-all-closed', () => app.quit())
  app.whenReady().then(() => {
    const ses = session.defaultSession
    ses.setPermissionRequestHandler((wc, p, cb) => cb(p === 'fullscreen' && wc.getURL() === url))
    ses.setPermissionCheckHandler((wc, p) => p === 'fullscreen')
    ses.webRequest.onBeforeRequest(
      { urls: ['http://*/*', 'https://*/*', 'ws://*/*', 'wss://*/*'] },
      (details, cb) => cb({ cancel: true }),
    )
    protocol.handle('reel', (req) => {
      if (req.url !== url) return new Response('', { status: 404 })
      return new Response(fs.readFileSync(path.join(__dirname, 'game.html')), {
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Content-Security-Policy':
            "default-src 'none'; img-src blob: data:; script-src 'unsafe-inline' 'unsafe-eval'; style-src 'unsafe-inline'; font-src data:; worker-src blob:; connect-src blob: data:; object-src 'none'; base-uri 'none'; frame-src 'none'",
        },
      })
    })
    const area = screen.getPrimaryDisplay().workAreaSize
    const w = Math.floor(Math.min(1728, area.width * 0.935, (area.height - 36) * 1.6))
    win = new BrowserWindow({
      width: w,
      height: Math.floor(w / 1.6),
      useContentSize: true,
      minWidth: 960,
      minHeight: 570,
      show: false,
      title: game,
      icon: path.join(__dirname, 'icon.png'),
      backgroundColor: '#241a11',
      autoHideMenuBar: true,
      webPreferences: {
        sandbox: true,
        contextIsolation: true,
        nodeIntegration: false,
        devTools: false,
        webSecurity: true,
        webviewTag: false,
      },
    })
    const wc = win.webContents
    wc.setWindowOpenHandler(() => ({ action: 'deny' }))
    wc.on('will-navigate', (e) => e.preventDefault())
    wc.on('will-attach-webview', (e) => e.preventDefault())
    wc.on('before-input-event', (ev, k) => {
      if (k.type !== 'keyDown' || k.isAutoRepeat) return
      if (k.key === 'F11' || (k.alt && k.key === 'Enter')) {
        ev.preventDefault()
        win.setFullScreen(!win.isFullScreen())
      }
    })
    wc.on('render-process-gone', (_, d) => {
      if (d.reason === 'clean-exit') return
      const answer = dialog.showMessageBoxSync({
        buttons: ['重新启动', '退出游戏'],
        message: '放映中断，可从最近的自动存档继续。',
      })
      if (!answer) app.relaunch()
      app.quit()
    })
    ses.on('will-download', (_, item) =>
      item.setSaveDialogOptions({
        title: '导出人生存档',
        defaultPath: path.join(app.getPath('downloads'), item.getFilename()),
        filters: [{ name: 'JSON', extensions: ['json'] }],
      }),
    )
    if (process.platform === 'darwin')
      Menu.setApplicationMenu(
        Menu.buildFromTemplate([
          {
            label: game,
            submenu: [
              { role: 'about', label: '关于人生重映' },
              { role: 'hide', label: '隐藏' },
              { role: 'quit', label: '退出游戏' },
            ],
          },
          {
            label: '编辑',
            submenu: [
              { role: 'copy', label: '复制' },
              { role: 'paste', label: '粘贴' },
              { role: 'selectAll', label: '全选' },
            ],
          },
          {
            label: '窗口',
            submenu: [
              { role: 'minimize', label: '最小化' },
              { role: 'togglefullscreen', label: '全屏' },
            ],
          },
        ]),
      )
    else Menu.setApplicationMenu(null)
    win.once('ready-to-show', () => win.show())
    win.loadURL(url)
  })
}
