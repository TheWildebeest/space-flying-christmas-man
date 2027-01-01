const { app, BrowserWindow, Menu, protocol, shell } = require('electron');
const fs = require('node:fs');
const path = require('node:path');
const { Readable } = require('node:stream');

const APP_SCHEME = 'app';
const APP_HOST = 'game';
const GAME_ROOT = app.getAppPath();

// The game hides its Continue button inside Electron and starts audio immediately.
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.htm': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.pdf': 'application/pdf'
};

// The game fetches its own assets (including HEAD requests and audio/video
// range requests), so serve them from a privileged app:// origin rather than
// file://.
protocol.registerSchemesAsPrivileged([
  {
    scheme: APP_SCHEME,
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
      stream: true
    }
  }
]);

function resolveGameFile(requestUrl) {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(requestUrl).pathname);
  } catch (err) {
    return null;
  }
  if (!pathname || pathname === '/') pathname = '/index.html';
  const relativePath = pathname.replace(/^\/+/, '');
  const filePath = path.resolve(GAME_ROOT, relativePath);
  const rootPrefix = GAME_ROOT.endsWith(path.sep) ? GAME_ROOT : GAME_ROOT + path.sep;
  if (filePath !== GAME_ROOT && !filePath.startsWith(rootPrefix)) return null;
  return filePath;
}

async function handleAppRequest(request) {
  const filePath = resolveGameFile(request.url);
  if (!filePath) return new Response('Forbidden', { status: 403 });

  let stat;
  try {
    stat = await fs.promises.stat(filePath);
  } catch (err) {
    return new Response('Not Found', { status: 404 });
  }
  if (!stat.isFile()) return new Response('Not Found', { status: 404 });

  const contentType = MIME_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
  const headers = {
    'Content-Type': contentType,
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'no-cache'
  };

  if (request.method === 'HEAD') {
    headers['Content-Length'] = String(stat.size);
    return new Response(null, { status: 200, headers });
  }

  const range = request.headers.get('range');
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (match) {
      const hasStart = match[1] !== '';
      const hasEnd = match[2] !== '';
      let start;
      let end;
      if (!hasStart && hasEnd) {
        start = Math.max(0, stat.size - Number(match[2]));
        end = stat.size - 1;
      } else {
        start = hasStart ? Number(match[1]) : 0;
        end = hasEnd ? Math.min(Number(match[2]), stat.size - 1) : stat.size - 1;
      }
      if (Number.isFinite(start) && Number.isFinite(end) && start <= end && start < stat.size) {
        headers['Content-Length'] = String(end - start + 1);
        headers['Content-Range'] = `bytes ${start}-${end}/${stat.size}`;
        const stream = Readable.toWeb(fs.createReadStream(filePath, { start, end }));
        return new Response(stream, { status: 206, headers });
      }
      return new Response(null, {
        status: 416,
        headers: { 'Content-Range': `bytes */${stat.size}` }
      });
    }
  }

  headers['Content-Length'] = String(stat.size);
  const stream = Readable.toWeb(fs.createReadStream(filePath));
  return new Response(stream, { status: 200, headers });
}

function createMenu() {
  const isMac = process.platform === 'darwin';
  const template = [
    ...(isMac ? [{
      label: app.name,
      submenu: [
        { role: 'about' },
        { type: 'separator' },
        { role: 'hide' },
        { role: 'hideOthers' },
        { role: 'unhide' },
        { type: 'separator' },
        { role: 'quit' }
      ]
    }] : []),
    {
      label: 'Game',
      submenu: [
        { role: 'reload' },
        { role: 'togglefullscreen' },
        { type: 'separator' },
        ...(isMac ? [] : [{ role: 'quit' }])
      ]
    },
    {
      label: 'View',
      submenu: [
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { role: 'resetZoom' }
      ]
    },
    {
      label: 'Window',
      submenu: [
        { role: 'minimize' },
        ...(isMac ? [{ role: 'zoom' }, { role: 'front' }] : [])
      ]
    }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 960,
    minHeight: 600,
    backgroundColor: '#0b1220',
    title: 'Jonathan Christmas - A Man Of Mirth',
    show: false,
    fullscreen: true,
    fullscreenable: true,
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.webContents.on('before-input-event', (event, input) => {
    if (input.type === 'keyDown' && !input.isAutoRepeat && input.key === 'F11') {
      event.preventDefault();
      mainWindow.setFullScreen(!mainWindow.isFullScreen());
    }
  });
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  mainWindow.loadURL(`${APP_SCHEME}://${APP_HOST}/index.html`);
  return mainWindow;
}

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const win = BrowserWindow.getAllWindows()[0];
    if (win) {
      if (win.isMinimized()) win.restore();
      win.focus();
    }
  });

  app.whenReady().then(() => {
    protocol.handle(APP_SCHEME, handleAppRequest);
    createMenu();
    createWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
