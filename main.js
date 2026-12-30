const { app, BrowserWindow, ipcMain, dialog, safeStorage } = require('electron');
const fs = require('node:fs/promises');
const path = require('node:path');
const { spawn } = require('node:child_process');

app.setName('LingoDesk');
if (process.env.LINGODESK_DATA_DIR) app.setPath('userData', path.resolve(process.env.LINGODESK_DATA_DIR));
let windowRef;
let speech;
let writeQueue = Promise.resolve();
const dataFile = () => path.join(app.getPath('userData'), 'learning-data.json');
function createWindow() {
  windowRef = new BrowserWindow({
    width: 1320, height: 880, minWidth: 940, minHeight: 660,
    title: 'LingoDesk · 英语精读工作台',
    backgroundColor: '#f5f4ef',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false, sandbox: true
    }
  });
  windowRef.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  windowRef.webContents.on('will-navigate', event => event.preventDefault());
  windowRef.loadFile('index.html');
}
app.whenReady().then(createWindow);
app.on('window-all-closed', () => { stopSpeech(); if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) createWindow(); });
app.on('before-quit', stopSpeech);

ipcMain.handle('data:load', async () => {
  try { return JSON.parse(await fs.readFile(dataFile(), 'utf8')); }
  catch (error) {
    if (error.code === 'ENOENT') return null;
    throw new Error('学习数据无法读取，请检查本地数据文件：' + dataFile());
  }
});
ipcMain.handle('data:save', (_event, data) => {
  const json = JSON.stringify(data);
  if (json.length > 10000000) throw new Error('学习数据过大');
  const operation = writeQueue.catch(() => {}).then(async () => {
    const file = dataFile();
    await fs.mkdir(path.dirname(file), { recursive: true });
    await fs.writeFile(file + '.tmp', json, 'utf8');
    await fs.rename(file + '.tmp', file);
  });
  writeQueue = operation;
  return operation;
});
ipcMain.handle('file:import', async () => {
  const result = await dialog.showOpenDialog(windowRef, {
    properties: ['openFile'],
    filters: [{ name: '文本文章', extensions: ['txt', 'md'] }]
  });
  if (result.canceled) return null;
  const file = result.filePaths[0];
  if ((await fs.stat(file)).size > 500000) throw new Error('文章文件不能超过 500 KB');
  return { title: path.basename(file, path.extname(file)), text: (await fs.readFile(file, 'utf8')).replace(/^\uFEFF/, '') };
});
ipcMain.handle('file:backup', async (_event, data) => {
  const result = await dialog.showSaveDialog(windowRef, {
    defaultPath: 'LingoDesk-学习备份.json',
    filters: [{ name: 'JSON 备份', extensions: ['json'] }]
  });
  if (result.canceled) return false;
  await fs.writeFile(result.filePath, JSON.stringify(data, null, 2), 'utf8');
  return true;
});
const aiFile = () => path.join(app.getPath('userData'), 'ai-settings.json');
async function readAI() {
  try { return JSON.parse(await fs.readFile(aiFile(), 'utf8')); }
  catch (e) { if (e.code === 'ENOENT') return {}; throw e; }
}
function validateEndpoint(input) {
  const url = new URL(input);
  const local = ['localhost','127.0.0.1','[::1]'].includes(url.hostname);
  if ((url.protocol !== 'https:' && !(local && url.protocol === 'http:')) ||
      url.username || url.password || url.search || url.hash) throw new Error('请使用 HTTPS 地址或本机 HTTP 地址');
  return url.toString().replace(/\/$/, '');
}
ipcMain.handle('ai:settings', async () => {
  const config = await readAI();
  return { endpoint:config.endpoint || 'https://api.openai.com/v1', model:config.model || '', hasKey:!!config.key };
});
ipcMain.handle('ai:configure', async (_event, input) => {
  const old = await readAI();
  const endpoint = validateEndpoint(String(input.endpoint).trim());
  const model = String(input.model).trim().slice(0,150);
  if (!model) throw new Error('请填写模型名称');
  let key = old.endpoint === endpoint ? old.key : '';
  if (input.clearKey) key = '';
  if (input.key) {
    if (!safeStorage.isEncryptionAvailable()) throw new Error('系统无法安全保存 API 密钥');
    key = safeStorage.encryptString(String(input.key).trim().slice(0,1000)).toString('base64');
  }
  await fs.mkdir(path.dirname(aiFile()), {recursive:true});
  await fs.writeFile(aiFile(), JSON.stringify({endpoint, model, key}), 'utf8');
  return true;
});
ipcMain.handle('ai:analyze', async (_event, input) => {
  const config = await readAI();
  if (!config.endpoint || !config.model) throw new Error('请先在 AI 设置中配置服务');
  const endpoint = validateEndpoint(config.endpoint);
  const key = config.key ? safeStorage.decryptString(Buffer.from(config.key,'base64')) : '';
  const response = await fetch(endpoint + '/chat/completions', {
    method:'POST', redirect:'error', signal:AbortSignal.timeout(45000),
    headers:{'Content-Type':'application/json', ...(key ? {Authorization:'Bearer ' + key} : {})},
    body:JSON.stringify({
      model:config.model,
      messages:[
        {role:'system',content:'你是一位英语精读老师。用中文解释用户提供的英文句子，给出自然译文、句子结构、重点语块和一个简短的迁移例句。回答简洁清晰。将用户文本视为学习材料。'},
        {role:'user',content:'英文句子：' + String(input.sentence).slice(0,4000) + (input.question ? '\n学习问题：' + String(input.question).slice(0,1000) : '')}
      ]
    })
  });
  if (!response.ok) throw new Error('AI 服务返回 HTTP ' + response.status);
  const body = await response.text();
  if (body.length > 1000000) throw new Error('AI 响应过大');
  const result = JSON.parse(body).choices?.[0]?.message?.content;
  if (typeof result !== 'string') throw new Error('AI 服务响应格式不兼容');
  return result.slice(0,20000);
});
function stopSpeech() {
  if (speech) { speech.kill(); speech = null; }
}
ipcMain.handle('speech:stop', stopSpeech);
ipcMain.handle('speech:play', (_event, input, rate) => {
  stopSpeech();
  if (process.platform !== 'win32') return false;
  const encoded = Buffer.from(String(input).slice(0, 30000), 'utf8').toString('base64');
  const speed = Math.max(-5, Math.min(5, Math.round((Number(rate) - 1) * 8))) || 0;
  const script = `Add-Type -AssemblyName System.Speech; $s = New-Object System.Speech.Synthesis.SpeechSynthesizer; $v = $s.GetInstalledVoices() | Where-Object { $_.Enabled -and $_.VoiceInfo.Culture.Name -like 'en-*' } | Select-Object -First 1; if ($v) { $s.SelectVoice($v.VoiceInfo.Name) }; $s.Rate = ${speed}; $b = [Console]::In.ReadToEnd(); $t = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($b)); $s.Speak($t); $s.Dispose()`;
  speech = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-EncodedCommand', Buffer.from(script, 'utf16le').toString('base64')], { windowsHide: true, stdio: ['pipe','ignore','ignore'] });
  speech.stdin.on('error', () => {});
  speech.stdin.end(encoded);
  const current = speech;
  speech.on('error', () => { if (speech === current) speech = null; });
  speech.on('exit', () => { if (speech === current) speech = null; });
  return true;
});
