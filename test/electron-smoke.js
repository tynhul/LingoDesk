// Run the packaged Windows app with an isolated test profile.
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const testDir = path.join(root,'.test-data');
fs.mkdirSync(testDir,{recursive:true});
const profile = fs.mkdtempSync(path.join(testDir,'electron-profile-'));
const http = require('node:http');
let received;
const server = http.createServer((req,res) => {
  let body = '';
  req.on('data', chunk => { body += chunk; });
  req.on('end', () => {
    received = JSON.parse(body);
    res.writeHead(200, {'Content-Type':'application/json'});
    res.end(JSON.stringify({choices:[{message:{content:'测试解析结果'}}]}));
  });
});
const exe = path.join(root,'release','LingoDesk-win-' + process.arch,'LingoDesk.exe');
const child = spawn(exe,[...(process.env.LINGODESK_TEST_NO_SANDBOX ? ['--no-sandbox'] : []),'--disable-gpu','--enable-logging=stderr','--remote-debugging-port=19338'],{
  windowsHide:true, env:{...process.env,LINGODESK_DATA_DIR:profile}, stdio:['ignore','ignore','pipe']
});
let errors = '', ws;
child.stderr.on('data', chunk => { errors = (errors + chunk).slice(-5000); });
const sleep = ms => new Promise(r => setTimeout(r,ms));
async function run() {
  let pages;
  for (let i=0;i<80;i++) {
    if (child.exitCode !== null) break;
    try { pages = await (await fetch('http://127.0.0.1:19338/json/list')).json(); if (pages.some(p=>p.type==='page')) break; }
    catch {}
    await sleep(250);
  }
  const page = pages?.find(p=>p.type==='page');
  if (!page) throw new Error('Electron 未启动，退出码 ' + child.exitCode + '\n' + errors);
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject;});
  let id=0; const pending=new Map();
  ws.onmessage=e=>{const m=JSON.parse(e.data); if(pending.has(m.id)){const p=pending.get(m.id);pending.delete(m.id);m.error?p.reject(new Error(m.error.message)):p.resolve(m.result);}};
  const cmd=(method,params)=>new Promise((resolve,reject)=>{const n=++id;pending.set(n,{resolve,reject});ws.send(JSON.stringify({id:n,method,params}));});
  const evaluate=async expression=>{
    const r=await cmd('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});
    if(r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || '界面执行失败');
    return r.result.value;
  };
  for(let i=0;i<40;i++){if(await evaluate('!!document.querySelector(".hero")'))break;await sleep(100);}
  assert.equal(await evaluate('document.querySelector(".hero h1").textContent'),'The Quiet Power of a Morning Walk');
  await evaluate('document.querySelector(\'[data-word="attention"]\').click(); document.querySelector(\'[data-action="save-word"]\').click()');
  await sleep(500);
  const data=JSON.parse(fs.readFileSync(path.join(profile,'learning-data.json'),'utf8'));
  assert.ok(data.cards.some(c=>c.word==='attention'));
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  const endpoint = 'http://127.0.0.1:' + server.address().port + '/v1';
  await evaluate('document.querySelector(\'[data-nav="settings"]\').click()');
  await sleep(300);
  await evaluate('document.querySelector("[name=endpoint]").value=' + JSON.stringify(endpoint) +
    '; document.querySelector("[name=model]").value="test-model"; document.querySelector("#ai-form").requestSubmit()');
  await sleep(500);
  await evaluate('document.querySelector(\'[data-nav="today"]\').click(); document.querySelector(\'[data-analyze="0"]\').click(); document.querySelector("#analyze-form").requestSubmit()');
  for(let i=0;i<30;i++){if(await evaluate('document.querySelector("#analysis-result")?.textContent === "测试解析结果"'))break;await sleep(100);}
  assert.equal(await evaluate('document.querySelector("#analysis-result").textContent'),'测试解析结果');
  assert.equal(received.model,'test-model');
  console.log('桌面启动、本地保存和 AI 接口测试通过');
}
run().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{if(ws)ws.close();child.kill();server.close();});
