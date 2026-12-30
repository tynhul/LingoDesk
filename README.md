# LingoDesk · 英语精读工作台

An English intensive reading desktop app for Windows. Practice listening, reading, vocabulary and shadowing in one local workspace.

面向 Windows 的英语精读桌面应用。通过听力预习、原文精读、语块解析、理解练习和跟读背诵，建立日常学习习惯。

**[下载 Windows x64 便携版 / Download](https://github.com/tynhul/LingoDesk/releases/latest)**

![LingoDesk 精读工作台截图](docs/reading-workspace.png)

## 功能 Features

- **精读 Reading** · 逐句朗读、译文切换、点击查词和学习笔记。
- **听说 Listening & shadowing** · 调整语速、逐句跟读、隐藏原句复述。
- **练习 Practice** · 语块例句、理解题和每日学习打卡。
- **生词 Vocabulary** · 收藏单词，按日期复习，记录学习进度。
- **导入 Import** · 粘贴英文文本，或导入 UTF-8 TXT / Markdown 文件。
- **可选 AI Optional AI** · 配置兼容 Chat Completions 的服务，主动请求句子结构、译文和语块讲解。

内置三篇原创短文及配套练习。学习数据保存在本机，基础功能无需账号。

## 安装与使用 Quick start

1. 从 [Releases](https://github.com/tynhul/LingoDesk/releases/latest) 下载 `LingoDesk-win-x64.zip`。
2. 解压整个文件夹，运行 `LingoDesk.exe`。程序依赖同目录中的文件。
3. 在「今日精读」选择听力预习，随后完成精读、理解练习和跟读。
4. 在「课程书架」选择其他文章或导入自己的材料。

朗读使用 Windows 系统语音。建议在 Windows 设置中安装英语语音。未收录的单词可以手动填写释义。

## 开发 Development

需要 Node.js 22.12 或更新版本。在项目目录运行

```powershell
npm.cmd ci
node node_modules/electron/install.js
npm.cmd start
```

运行测试并制作 Windows 便携版

```powershell
npm.cmd test
npm.cmd run package
```

便携版输出至 `release/LingoDesk-win-x64/`。输出目录已存在时，需先移走旧版。

## 数据与隐私 Privacy

学习数据保存在 Electron 用户数据目录的 `learning-data.json` 中。可在「学习记录」导出 JSON 备份。Windows 通常将数据放在 `%APPDATA%\LingoDesk\`。

AI 功能需要自行配置服务地址、模型和所需密钥。密钥使用系统加密保存。仅在主动请求解析时，句子和问题才会发送到配置的服务，服务可能收费。

导入文章请使用你有权使用的材料。
