// Optional headless Chromium smoke test. Set CHROME_PATH if Chrome is elsewhere.
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const temp = path.join(root, '.test-data');
fs.mkdirSync(temp, { recursive:true });
const chrome = process.env.CHROME_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const child = spawn(chrome, ['--headless=new','--no-sandbox','--disable-gpu','--disable-background-networking',
  '--no-first-run','--no-default-browser-check','--remote-debugging-port=19337',
  '--user-data-dir=' + path.join(temp,'chrome-profile'), 'about:blank'], { windowsHide:true, stdio:'ignore' });
const sleep = ms => new Promise(r => setTimeout(r,ms));
let ws;
async function run() {
  let pages;
  for (let i=0;i<60;i++) {
    try { pages = await (await fetch('http://127.0.0.1:19337/json/list')).json(); break; }
    catch { await sleep(250); }
  }
  if (!pages) throw new Error('无法启动 Chrome 调试端口');
  ws = new WebSocket(pages.find(p => p.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve,reject) => { ws.onopen=resolve; ws.onerror=reject; });
  let id=0;
  const pending = new Map();
  ws.onmessage = e => {
    const msg=JSON.parse(e.data);
    if (msg.id && pending.has(msg.id)) {
      const {resolve,reject}=pending.get(msg.id); pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message)); else resolve(msg.result);
    }
  };
  function cmd(method,params={}) {
    return new Promise((resolve,reject) => {
      const n=++id; pending.set(n,{resolve,reject}); ws.send(JSON.stringify({id:n,method,params}));
    });
  }
  async function evaluate(expression) {
    const r=await cmd('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text);
    return r.result.value;
  }
  await cmd('Page.enable');
  await cmd('Emulation.setDeviceMetricsOverride',{width:1320,height:880,deviceScaleFactor:1,mobile:false});
  await cmd('Page.addScriptToEvaluateOnNewDocument',{source:
    'window.desktop={load:async()=>null,save:async d=>{window.saved=d},speak:async()=>true,stop:async()=>{},importFile:async()=>null,backup:async()=>true,aiSettings:async()=>({endpoint:"https://api.openai.com/v1",model:"",hasKey:false})};'});
  await cmd('Page.navigate',{url:pathToFileURL(path.join(root,'index.html')).href});
  for (let i=0;i<40;i++) { if (await evaluate('!!document.querySelector(".hero")')) break; await sleep(100); }
  assert.equal(await evaluate('document.querySelector(".hero h1").textContent'),'The Quiet Power of a Morning Walk');
  const shot=await cmd('Page.captureScreenshot',{format:'png'});
  fs.writeFileSync(path.join(temp,'workspace.png'),Buffer.from(shot.data,'base64'));
  const click = selector => evaluate('document.querySelector(' + JSON.stringify(selector) + ').click()');
  await click('[data-action="translation"]');
  assert.equal(await evaluate('document.querySelectorAll(".translation").length'),6);
  await click('[data-analyze="0"]');
  assert.ok(await evaluate('!!document.querySelector("#analyze-form")'));
  await click('[data-action="close"]');
  await click('[data-word="attention"]');
  await click('[data-action="save-word"]');
  assert.equal(await evaluate('window.saved.cards[0].word'),'attention');
  await click('[data-nav="review"]');
  await click('[data-action="flip"]');
  await click('[data-rate-card="good"]');
  assert.equal(await evaluate('window.saved.cards[0].stage'),1);
  await click('[data-nav="library"]');
  assert.equal(await evaluate('document.querySelectorAll(".lesson-card").length'),3);
  await click('[data-action="import"]');
  await evaluate('document.querySelector("[name=title]").value="Test lesson"; document.querySelector("[name=text]").value="A short test. Another sentence."; document.querySelector("#import-form").requestSubmit()');
  assert.equal(await evaluate('window.saved.imported.length'),1);
  console.log('界面冒烟测试通过，截图：' + path.join(temp,'workspace.png'));
}
run().catch(e => { console.error(e); process.exitCode=1; }).finally(() => { if(ws) ws.close(); child.kill(); });
