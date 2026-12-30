const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
if (process.platform !== 'win32') throw new Error('请在 Windows 上制作 Windows 便携版');
const electronDist = path.join(root, 'node_modules', 'electron', 'dist');
if (!fs.existsSync(path.join(electronDist, 'electron.exe'))) {
  throw new Error('请先运行 node node_modules/electron/install.js');
}
const output = path.join(root, 'release', 'LingoDesk-win-' + process.arch);
if (fs.existsSync(output)) throw new Error('输出目录已存在，请先将旧版本移走：' + output);
fs.mkdirSync(path.dirname(output), { recursive:true });
fs.cpSync(electronDist, output, { recursive:true });
fs.renameSync(path.join(output, 'electron.exe'), path.join(output, 'LingoDesk.exe'));
const appDir = path.join(output, 'resources', 'app');
fs.mkdirSync(appDir, { recursive:true });
for (const file of ['main.js','preload.js','index.html','styles.css','core.js','app.js']) {
  fs.copyFileSync(path.join(root,file), path.join(appDir,file));
}
fs.writeFileSync(path.join(appDir,'package.json'), JSON.stringify({name:'lingodesk',version:'1.0.0',main:'main.js'}));
console.log('便携版已生成：' + path.join(output,'LingoDesk.exe'));
