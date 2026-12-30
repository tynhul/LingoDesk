# LingoDesk · 英语精读工作台

一个独立的 Windows 桌面英语学习应用。参考精读学习流程，内置三篇原创短文和配套练习。全部学习数据保存在本机。

## 运行

便携版位于 `release/LingoDesk-win-x64/LingoDesk.exe`（目录名随系统架构变化）。保留整个目录即可运行，无需安装 Node.js。

开发运行需要 Node.js 22.12 或更新版本。在本目录执行：

```powershell
npm.cmd ci
node node_modules/electron/install.js
npm.cmd start
```

制作 Windows 便携版：

```powershell
npm.cmd run package
```

如果输出目录已存在，请先移走旧版。运行测试使用 `npm.cmd test`。

## 学习流程

1. 在今日精读中进入听力预习，播放全文并完成预习。
2. 精读原文，点击单词查看本地词库释义，或手动输入释义后收藏。可显示示例文章译文。
3. 查看语块例句，完成理解题，再逐句跟读和隐藏原句复述。
4. 完成四项任务后自动记录打卡。生词本支持按日期复习，学习记录可导出 JSON 备份。
5. 在课程书架导入 UTF-8 TXT / Markdown 或粘贴文章。导入文章提供朗读和逐句练习，译文、语块和理解题需要自行处理。
6. 点击句子右侧的星形按钮进入逐句解析。先在「AI 设置」填写兼容 Chat Completions 的服务地址、模型和所需密钥。点击请求后才会发送句子与问题，服务可能收费。

## 数据与朗读

数据保存在 Electron 的用户数据目录下的 `learning-data.json`。Windows 通常位于 `%APPDATA%\lingodesk`，实际目录由 Electron 决定。导出备份可保留学习记录。

朗读使用 Windows 系统语音，优先选择已安装的英语语音。请在 Windows 语音设置中安装英语语音以获得合适的发音。词库为内置小型离线词表，未收录词语可手动填写释义。AI 为可选功能，密钥通过 Electron 的系统加密功能保存。未配置时不会发送学习内容。

## 内容

示例文章、译文和题目为本项目原创。导入时请使用你有权使用的材料。
