const C = LingoCore;
const icons = {
  book: '<path d="M3 5.5c4-1.5 7-1 9 1v13c-2-2-5-2.5-9-1zM21 5.5c-4-1.5-7-1-9 1v13c2-2 5-2.5 9-1z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2"/>',
  shelf: '<rect x="3" y="4" width="5" height="16" rx="1"/><path d="M11 4h4v16h-4zM17 6l3-1 3 14-3 1z"/>',
  card: '<rect x="5" y="6" width="16" height="13" rx="2"/><path d="M3 15V5a2 2 0 0 1 2-2h12M9 11h8m-8 4h5"/>',
  chart: '<path d="M4 20V4m0 16h17M8 16v-4m5 4V8m5 8V5"/>',
  volume: '<path d="M3 9h4l5-4v14l-5-4H3zM16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  headphones: '<path d="M4 13v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="12" width="5" height="8" rx="2"/><rect x="16" y="12" width="5" height="8" rx="2"/>',
  spark: '<path d="m12 2 2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  pen: '<path d="m4 20 4-1 12-12-3-3L5 16zM14 7l3 3"/>',
  repeat: '<path d="M4 9a8 8 0 0 1 14-3l2 3m0-5v5h-5M20 15a8 8 0 0 1-14 3l-2-3m0 5v-5h5"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  search: '<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>'
};
icons.settings = '<path d="M4 7h16M4 17h16"/><circle cx="9" cy="7" r="3"/><circle cx="15" cy="17" r="3"/>';
function icon(name, size = 20) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || ''}</svg>`;
}
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const art = `<svg class="hero-art" viewBox="0 0 330 180" fill="none" aria-hidden="true">
  <defs><linearGradient id="paper" x1="0" x2="1" y1="0" y2="1"><stop stop-color="#fff9de"/><stop offset="1" stop-color="#e9d69c"/></linearGradient></defs>
  <circle cx="231" cy="54" r="32" fill="#efba67"/><circle cx="231" cy="54" r="42" stroke="#efba67" stroke-opacity=".45" stroke-dasharray="2 5"/>
  <path d="M31 130c42-16 79-20 117-10s80 13 150-4" stroke="#8ec6b1" stroke-opacity=".6"/>
  <path d="M50 145c55-21 98-14 135-5s69 4 120-8" stroke="#8ec6b1" stroke-opacity=".35"/>
  <path d="M65 87c29-10 59-8 92 8 28-22 65-29 101-25l-13 66c-36-2-66 5-89 23-29-14-59-18-94-12z" fill="#183f3a" opacity=".5"/>
  <path d="M69 76c31-7 59-3 87 15 28-25 62-33 99-31l-13 68c-34-1-63 8-86 25-27-16-58-22-91-16z" fill="#c5904f"/>
  <path d="M71 70c32-7 62 0 85 19 25-24 60-34 96-33l-14 66c-32 0-60 9-82 27-26-17-55-23-88-18z" fill="url(#paper)"/>
  <path d="M156 89v60M80 83c24-4 47 1 65 13M78 94c26-4 48 2 67 14M77 105c25-3 48 2 67 14M171 96c19-17 43-25 68-27m-69 39c20-17 43-25 67-27m-68 39c20-16 43-24 65-26" stroke="#b9a573" stroke-width="2" stroke-linecap="round"/>
  <path d="M189 79l-3 27 7-6 5 2 5-30" fill="#d47f55"/>
  <path d="M50 50v10m-5-5h10m98-22v8m-4-4h8m133 47v10m-5-5h10" stroke="#eac98a" stroke-width="1.5" stroke-linecap="round"/>
</svg>`;
let state, view = 'today', tab = 'read', translation = false, selectedWord = 'attention';
let rate = 1, lineIndex = 0, revealed = false, reviewId = null, lastReviewed = null, modal = '', toastTimer;
let aiConfig = {endpoint:'https://api.openai.com/v1', model:'', hasKey:false}, analysisIndex = 0;
let saving = Promise.resolve();
const allLessons = () => [...C.lessons, ...state.imported];
const lesson = () => allLessons().find(x => x.id === state.current) || C.lessons[0];
const progress = () => state.progress[lesson().id] || {};
const steps = [['listen','听力预习'],['read','语块精读'],['quiz','理解练习'],['shadow','跟读背诵']];
const doneCount = () => steps.filter(([key]) => progress()[key]).length;
function toast(message) {
  const el = document.getElementById('toast');
  el.textContent = message; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}
function save() {
  const snapshot = JSON.parse(JSON.stringify(state));
  saving = saving.catch(() => {}).then(() => window.desktop.save(snapshot)).catch(e => toast('保存失败：' + e.message));
}
function mark(key) {
  const id = lesson().id;
  state.progress[id] ||= {};
  state.progress[id][key] = true;
  if (steps.every(([k]) => state.progress[id][k])) {
    const day = C.dayKey();
    state.days[day] ||= [];
    if (!state.days[day].includes(id)) state.days[day].push(id);
  }
  save();
}
function navButton(id, label, ico, extra = '') {
  return `<button class="nav-item ${view === id ? 'active' : ''}" data-nav="${id}">${icon(ico)}<span>${label}</span>${extra}</button>`;
}
function shell(content) {
  const labels = {today:'今日精读',library:'课程书架',words:'生词本',review:'复习卡片',stats:'学习记录',settings:'AI 设置'};
  const due = state.cards.filter(c => c.due <= C.dayKey()).length;
  const date = new Intl.DateTimeFormat('zh-CN',{month:'long',day:'numeric',weekday:'long'}).format(new Date());
  return `<div class="layout">
    <aside class="sidebar">
      <div class="brand"><div class="brand-mark">${icon('book',25)}</div><div><strong>LingoDesk</strong><small>英语精读工作台</small></div></div>
      <div class="nav-caption">学习空间</div>
      <nav>${navButton('today','今日精读','sun')}${navButton('library','课程书架','shelf')}${navButton('words','生词本','card')}${navButton('review','复习卡片','repeat',due ? `<b class="nav-count">${due}</b>` : '')}${navButton('stats','学习记录','chart')}</nav>
    ${navButton('settings','AI 设置','settings')}
    <div class="side-bottom"><div class="streak-icon">${icon('spark',20)}</div><div><strong>${C.streak(state.days)} 天连续学习</strong><small>每天一点，持续积累</small></div></div>
    </aside>
    <main class="main"><header class="topbar"><div class="crumb">学习空间 ${icon('chevron',14)} <strong>${labels[view]}</strong></div><div class="date">${icon('sun',17)} ${date}</div></header>
    <div class="content">${content}</div></main>
  </div>${modal ? modalContent() : ''}`;
}
function hero() {
  const l = lesson();
  return `<section class="hero"><div class="hero-copy"><div class="eyebrow light"><span class="dot"></span> 今日精读 · DAILY READING</div>
    <h1>${esc(l.title)}</h1><p>${esc(l.subtitle)}</p>
    <div class="hero-meta"><span>${esc(l.level)}</span><span>${esc(l.topic)}</span><span>${icon('clock',14)} 约 ${l.minutes} 分钟</span></div></div>${art}</section>`;
}
function tabs() {
  return `<div class="tabs">${[['listen','听力预习'],['read','原文精读'],['phrases','语块解析'],['quiz','理解练习'],['shadow','跟读背诵']].map(([key,label]) => `<button data-tab="${key}" class="${tab === key ? 'selected' : ''}">${label}</button>`).join('')}</div>`;
}
function wordsIn(text) {
  return String(text).split(/([A-Za-z]+(?:['’-][A-Za-z]+)*)/g).map((w,i) => i % 2 ? `<span class="word" data-word="${esc(w.toLowerCase())}" tabindex="0" role="button">${esc(w)}</span>` : esc(w)).join('');
}
function readPanel() {
  const l = lesson();
  return `<div class="panel reading"><div class="panel-head"><div><div class="section-kicker">READING</div><h2>原文精读</h2></div>
    <button class="soft-btn ${translation ? 'on' : ''}" data-action="translation">${translation ? '隐藏译文' : '显示译文'}</button></div>
    <div class="reading-tip">${icon('search',15)} 点击英文单词查看释义，收藏到生词本</div>
    <div class="passage">${l.lines.map(([en,zh],i) => `<div class="sentence"><button class="sentence-play" data-play="${i}" title="播放此句" aria-label="播放第 ${i+1} 句">${icon('volume',17)}</button><div><p>${wordsIn(en)}</p>${translation && zh ? `<div class="translation">${esc(zh)}</div>` : ''}</div><button class="sentence-analyze icon-btn" data-analyze="${i}" title="解析此句" aria-label="解析第 ${i+1} 句">${icon('spark',16)}</button></div>`).join('')}</div>
    <div class="panel-footer"><button class="soft-btn" data-action="play-all">${icon('volume',16)} 播放全文</button><button class="primary" data-action="read-done">${progress().read ? '已完成精读' : '完成精读'} ${icon('check',16)}</button></div>
  </div>`;
}
function phrasePanel() {
  const p = lesson().phrases || [];
  return `<div class="panel"><div class="section-kicker">EXPRESSIONS</div><h2>语块解析</h2>
    ${p.length ? p.map(([phrase,meaning,en,zh]) => `<div class="phrase"><strong>${esc(phrase)}</strong><span>${esc(meaning)}</span><p>${esc(en)}</p><small>${esc(zh)}</small><button class="text-btn" data-phrase="${esc(phrase)}">${icon('volume',15)} 听表达</button></div>`).join('') : '<p class="muted">这篇导入文章暂无预设语块。</p>'}
    <div class="panel-footer"><button class="primary" data-tab="quiz">进入理解练习 ${icon('chevron',16)}</button></div></div>`;
}
function quizPanel() {
  const quiz = lesson().quiz || [];
  const answers = progress().answers || {};
  return `<div class="panel"><div class="section-kicker">COMPREHENSION</div><h2>理解练习</h2>
    ${quiz.length ? quiz.map(([q,opts,correct,why],i) => `<div class="question"><strong>${i+1}. ${esc(q)}</strong>
      ${opts.map((opt,j) => `<button class="option ${answers[i] === j ? (j === correct ? 'correct' : 'incorrect') : ''}" data-answer="${i},${j}">${String.fromCharCode(65+j)}. ${esc(opt)}</button>`).join('')}
      ${answers[i] !== undefined ? `<small>${answers[i] === correct ? '回答正确。' : '再试一次。'} ${answers[i] === correct ? esc(why) : ''}</small>` : ''}</div>`).join('') : '<p class="muted">导入文章没有预设题目，可用跟读背诵完成自测。</p>'}
    <div class="panel-footer">${!quiz.length ? '<button class="soft-btn" data-action="quiz-done">标记自测完成</button>' : ''}<button class="primary" data-tab="shadow">进入跟读背诵 ${icon('chevron',16)}</button></div></div>`;
}
function shadowPanel() {
  const lines = lesson().lines;
  const i = Math.min(lineIndex, lines.length - 1);
  return `<div class="panel"><div class="section-kicker">SHADOWING</div><h2>跟读背诵</h2><p class="muted">先听原句，再模仿节奏。隐藏句子后尝试复述。</p>
    <div class="shadow-box"><small>第 ${i+1} / ${lines.length} 句</small><p>${revealed ? '••••••••••••••••••••' : esc(lines[i][0])}</p>
    <button class="soft-btn" data-play="${i}">${icon('volume',16)} 播放句子</button>
    <button class="soft-btn" data-action="reveal">${revealed ? '显示原句' : '隐藏原句'}</button></div>
    <div class="panel-footer"><button class="soft-btn" data-action="prev-line" ${i === 0 ? 'disabled' : ''}>上一句</button>
    <button class="soft-btn" data-action="next-line" ${i === lines.length-1 ? 'disabled' : ''}>下一句</button>
    <button class="primary" data-action="shadow-done">完成跟读 ${icon('check',16)}</button></div></div>`;
}
function rail() {
  const entry = C.dictionary[selectedWord] || state.cards.find(c => c.word === selectedWord)?.meaning;
  const meaning = Array.isArray(entry) ? entry.join(' · ') : entry || '';
  const saved = state.cards.some(c => c.word === selectedWord);
  return `<aside class="rail">
    <div class="panel task-panel"><div class="rail-title">${icon('check',19)} <h3>今日任务</h3><b>${doneCount()}/4</b></div>
      <div class="meter"><i style="width:${doneCount()*25}%"></i></div>
      <div class="task-list">${steps.map(([key,label],i) => `<button data-task="${key}" class="task ${progress()[key] ? 'complete' : ''}"><span class="task-num">${progress()[key] ? icon('check',14) : i+1}</span>${label}${icon('chevron',14)}</button>`).join('')}</div></div>
    <div class="panel dictionary"><div class="rail-title">${icon('card',19)} <h3>单词速查</h3></div>
      <div class="dict-word">${esc(selectedWord)} <button class="icon-btn" data-action="speak-word" title="朗读单词">${icon('volume',18)}</button></div>
      <p class="meaning">${esc(meaning || '本地词库暂无释义，可手动填写。')}</p>
      ${!meaning ? '<input id="custom-meaning" placeholder="输入中文释义" maxlength="200">' : ''}
      <button class="outline" data-action="save-word" ${saved ? 'disabled' : ''}>${icon(saved ? 'check' : 'plus',16)} ${saved ? '已加入生词本' : '加入生词本'}</button></div>
    <div class="note-hint">${icon('spark',17)} <span>先听一遍，再对照原文精读。</span></div>
  </aside>`;
}
function todayPage() {
  return `${hero()} ${tabs()} <div class="workspace"><div class="primary-col">
    ${({listen:listenPanel,read:readPanel,phrases:phrasePanel,quiz:quizPanel,shadow:shadowPanel}[tab])()}
    <div class="panel notes"><label for="note">${icon('pen',17)} 学习笔记</label><textarea id="note" placeholder="记录今天的表达、问题或心得……" rows="3">${esc(state.notes[lesson().id] || '')}</textarea><small>离开输入框后自动保存</small></div>
    </div>${rail()}</div>`;
}
function listenPanel() {
  return `<div class="panel"><div class="section-kicker">LISTENING</div><h2>听力预习</h2>
    <p class="muted">先不看原文，听一遍并尝试概括文章主旨。可以调整语速，重复播放。</p>
    <div class="listen-box">${icon('headphones',32)}<div><strong>文章朗读</strong><small>${esc(lesson().title)}</small></div></div>
    <div class="panel-footer"><button class="primary" data-action="play-all">${icon('volume',17)} 播放全文</button>
    <button class="soft-btn" data-action="stop">停止</button><button class="soft-btn" data-action="rate">语速 ${rate.toFixed(1)}×</button></div>
    <div class="panel-footer"><button class="primary" data-action="listen-done">完成预习，开始精读 ${icon('chevron',16)}</button></div></div>`;
}
function libraryPage() {
  return `<div class="page-heading"><div><div class="section-kicker">LIBRARY</div><h1>课程书架</h1><p>选择一篇文章开始精读，或导入自己的材料。</p></div>
    <button class="primary" data-action="import">${icon('plus',17)} 导入文章</button></div>
    <div class="library-grid">${allLessons().map(l => {
      const count = steps.filter(([k]) => state.progress[l.id]?.[k]).length;
      return `<article class="panel lesson-card"><div class="card-tags"><span>${esc(l.level)}</span><span>${esc(l.topic)}</span></div>
        <h2>${esc(l.title)}</h2><p>${esc(l.subtitle)}</p><div class="meter"><i style="width:${count*25}%"></i></div>
        <div class="card-end"><small>${count}/4 项任务</small><button class="text-btn" data-lesson="${esc(l.id)}">开始学习 ${icon('chevron',15)}</button></div></article>`;
    }).join('')}</div>`;
}
function wordsPage() {
  return `<div class="page-heading"><div><div class="section-kicker">VOCABULARY</div><h1>生词本</h1><p>从文章中收藏单词，积累自己的词汇。</p></div>
    <button class="primary" data-action="add-word">${icon('plus',17)} 添加单词</button></div>
    <div class="panel">${state.cards.length ? state.cards.map(c => `<div class="word-row"><div><strong>${esc(c.word)}</strong><p>${esc(c.meaning)}</p><small>${esc(c.source || '手动添加')} · 下次复习 ${esc(c.due)}</small></div>
      <div><button class="icon-btn" data-say="${esc(c.word)}" title="朗读">${icon('volume',18)}</button><button class="text-btn" data-delete="${esc(c.word)}">删除</button></div></div>`).join('') : '<div class="empty">生词本还没有内容。点击文章中的单词即可收藏。</div>'}</div>`;
}
function reviewPage() {
  const due = state.cards.filter(c => c.due <= C.dayKey());
  const card = due.find(c => c.word === reviewId) || due.find(c => c.word !== lastReviewed) || due[0];
  if (!card) return `<div class="page-heading"><div><div class="section-kicker">REVIEW</div><h1>复习卡片</h1><p>按复习日期安排词汇练习。</p></div></div><div class="panel empty">${icon('check',28)}<h2>今天没有待复习的单词</h2><p>新收藏的单词会立即加入复习。</p><button class="soft-btn" data-nav="words">查看生词本</button></div>`;
  reviewId = card.word;
  return `<div class="page-heading"><div><div class="section-kicker">REVIEW</div><h1>复习卡片</h1><p>还有 ${due.length} 张到期卡片。</p></div></div>
    <div class="panel review-card"><small>回忆单词的意思</small><h1>${esc(card.word)}</h1>
    <button class="icon-btn" data-say="${esc(card.word)}" title="朗读">${icon('volume',20)}</button>
    ${revealed ? `<p class="answer-meaning">${esc(card.meaning)}</p><div class="panel-footer centered"><button class="soft-btn" data-rate-card="again">忘记了</button><button class="primary" data-rate-card="good">记住了</button></div>` : '<div class="panel-footer centered"><button class="primary" data-action="flip">查看释义</button></div>'}</div>`;
}
function statsPage() {
  const today = C.dayKey();
  const days = Array.from({length: 14}, (_,i) => C.addDays(today, i-13));
  const completed = Object.values(state.progress).filter(p => steps.every(([k]) => p[k])).length;
  return `<div class="page-heading"><div><div class="section-kicker">PROGRESS</div><h1>学习记录</h1><p>查看本机保存的学习进度。</p></div>
    <button class="soft-btn" data-action="backup">导出备份</button></div>
    <div class="stat-grid">${[[C.streak(state.days),'连续学习天数'],[completed,'完成文章'],[state.cards.length,'生词数量']].map(([n,l]) => `<div class="panel stat"><strong>${n}</strong><span>${l}</span></div>`).join('')}</div>
    <div class="panel"><h2>近 14 天打卡</h2><div class="bars">${days.map(d => `<div class="bar-col"><div class="bar-track"><i style="height:${state.days[d]?.length ? Math.min(100, 30 + state.days[d].length*20) : 0}%"></i></div><small>${d.slice(5)}</small></div>`).join('')}</div></div>
    <div class="panel"><h2>已完成的文章</h2>${allLessons().filter(l => steps.every(([k]) => state.progress[l.id]?.[k])).map(l => `<div class="word-row"><strong>${esc(l.title)}</strong><button class="text-btn" data-lesson="${esc(l.id)}">查看</button></div>`).join('') || '<p class="muted">完成一篇文章的四项任务后会显示在这里。</p>'}</div>`;
}
function settingsPage() {
  return `<div class="page-heading"><div><div class="section-kicker">AI SETTINGS</div><h1>AI 设置</h1><p>连接兼容 Chat Completions 接口的服务，启用逐句讲解。</p></div></div>
    <div class="panel settings-panel"><form id="ai-form">
      <label>服务地址<input name="endpoint" required value="${esc(aiConfig.endpoint)}" placeholder="https://api.openai.com/v1"></label>
      <label>模型名称<input name="model" required value="${esc(aiConfig.model)}" placeholder="填写服务支持的模型名称"></label>
      <label>API 密钥<input name="key" type="password" autocomplete="off" placeholder="${aiConfig.hasKey ? '已保存，留空保留' : '如服务需要，请填写'}"></label>
      ${aiConfig.hasKey ? '<label class="check-label"><input name="clearKey" type="checkbox"> 清除已保存的密钥</label>' : ''}
      <p class="muted">密钥使用系统加密保存。仅在你主动请求解析时，句子和问题才会发送到该服务。服务可能产生费用。</p>
      <button class="primary" type="submit">保存设置</button>
    </form></div>`;
}
function modalContent() {
  const line = lesson().lines[analysisIndex] || [];
  const body = modal === 'analyze' ? `<h2>逐句解析</h2><div class="analysis-line">${esc(line[0])}</div>
    ${line[1] ? `<p class="translation">${esc(line[1])}</p>` : ''}
    <form id="analyze-form"><label>你的问题（可选）<input name="question" maxlength="1000" placeholder="例如：这句话的主干是什么？"></label>
    <small>请求后将句子和问题发送至你配置的 AI 服务。</small>
    ${aiConfig.model ? '<button class="primary" type="submit">请求 AI 解析</button>' : '<button class="primary" type="button" data-action="ai-settings">前往 AI 设置</button>'}</form>
    <div id="analysis-result" class="analysis-result" aria-live="polite"></div>` :
    modal === 'import' ? `<h2>导入文章</h2><p class="muted">粘贴英文文本，或选择 UTF-8 的 TXT / Markdown 文件。</p>
    <button class="soft-btn" data-action="pick-file">选择文件</button>
    <form id="import-form"><label>文章标题<input name="title" required maxlength="120" placeholder="例如：A Day at the Library"></label>
    <label>英文正文<textarea name="text" required rows="8" maxlength="30000" placeholder="粘贴你有权使用的英文文章"></textarea></label>
    <button class="primary" type="submit">加入课程书架</button></form>` :
    `<h2>添加单词</h2><form id="word-form"><label>英文单词或短语<input name="word" required maxlength="100"></label>
    <label>中文释义<input name="meaning" required maxlength="200"></label><button class="primary" type="submit">保存生词</button></form>`;
  return `<div class="overlay"><div class="modal" role="dialog" aria-modal="true"><button class="modal-close icon-btn" data-action="close" title="关闭">${icon('close')}</button>${body}</div></div>`;
}
function render() {
  const pages = {today:todayPage,library:libraryPage,words:wordsPage,review:reviewPage,stats:statsPage,settings:settingsPage};
  document.getElementById('app').innerHTML = shell(pages[view]());
}
function speak(text) {
  if (!text) return;
  window.desktop.speak(text, rate).then(ok => {
    if (!ok && 'speechSynthesis' in window) {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = rate; speechSynthesis.speak(u);
    } else if (!ok) toast('当前系统没有可用的朗读功能');
  }).catch(e => toast('朗读失败：' + e.message));
}
function stop() {
  window.desktop.stop();
  if ('speechSynthesis' in window) speechSynthesis.cancel();
}
function addWord(word, meaning, source) {
  word = word.trim().toLowerCase();
  if (!word || !meaning.trim()) { toast('请填写单词和释义'); return false; }
  if (state.cards.some(c => c.word === word)) { toast('该单词已在生词本中'); return false; }
  state.cards.push({word, meaning:meaning.trim(), source, stage:0, due:C.dayKey()});
  save(); toast('已加入生词本'); return true;
}
document.addEventListener('click', async event => {
  const el = event.target.closest('[data-nav],[data-tab],[data-action],[data-word],[data-play],[data-task],[data-phrase],[data-answer],[data-lesson],[data-say],[data-delete],[data-rate-card],[data-analyze]');
  if (!el) return;
  const d = el.dataset;
  if (d.nav) { stop(); view = d.nav; revealed = false; render(); if (view === 'settings') await loadAISettings(); return; }
  if (d.tab) { stop(); view = 'today'; tab = d.tab; revealed = false; render(); return; }
  if (d.word) { selectedWord = d.word; render(); return; }
  if (d.play !== undefined) { speak(lesson().lines[Number(d.play)][0]); return; }
  if (d.analyze !== undefined) { analysisIndex = Number(d.analyze); modal = 'analyze'; render(); return; }
  if (d.say) { speak(d.say); return; }
  if (d.phrase) { speak(d.phrase); return; }
  if (d.task) { stop(); tab = d.task; render(); return; }
  if (d.lesson) { stop(); state.current = d.lesson; save(); view = 'today'; tab = 'read'; lineIndex = 0; revealed = false; translation = false; render(); return; }
  if (d.answer) {
    const [i,j] = d.answer.split(',').map(Number);
    const id = lesson().id; state.progress[id] ||= {}; state.progress[id].answers ||= {};
    state.progress[id].answers[i] = j;
    if (lesson().quiz.every((q,k) => state.progress[id].answers[k] === q[2])) mark('quiz');
    else save();
    render(); return;
  }
  if (d.delete) {
    if (confirm('确定从生词本删除 “' + d.delete + '” 吗？')) {
      state.cards = state.cards.filter(c => c.word !== d.delete); save(); render();
    }
    return;
  }
  if (d.rateCard) {
    const i = state.cards.findIndex(c => c.word === reviewId);
    if (i >= 0) state.cards[i] = C.reviewCard(state.cards[i], d.rateCard);
    lastReviewed = reviewId;
    revealed = false; reviewId = null; save(); render(); return;
  }
  switch (d.action) {
    case 'translation': translation = !translation; break;
    case 'play-all': speak(lesson().lines.map(l => l[0]).join(' ')); return;
    case 'stop': stop(); return;
    case 'speak-word': speak(selectedWord); return;
    case 'rate': rate = rate === 1 ? 0.8 : rate === 0.8 ? 1.2 : 1; break;
    case 'listen-done': mark('listen'); stop(); tab = 'read'; break;
    case 'read-done': mark('read'); tab = 'phrases'; toast('精读已完成'); break;
    case 'quiz-done': mark('quiz'); toast('自测已完成'); break;
    case 'shadow-done': mark('shadow'); stop(); toast(doneCount() === 4 ? '今日文章学习完成，已打卡' : '跟读已完成'); break;
    case 'reveal': revealed = !revealed; break;
    case 'prev-line': lineIndex = Math.max(0, lineIndex-1); revealed = false; break;
    case 'next-line': lineIndex = Math.min(lesson().lines.length-1, lineIndex+1); revealed = false; break;
    case 'save-word': {
      const entry = C.dictionary[selectedWord];
      const meaning = entry ? entry.join(' · ') : document.getElementById('custom-meaning')?.value || '';
      if (addWord(selectedWord, meaning, lesson().title)) render();
      return;
    }
    case 'import': modal = 'import'; break;
    case 'add-word': modal = 'word'; break;
    case 'close': modal = ''; break;
    case 'ai-settings': modal = ''; view = 'settings'; render(); await loadAISettings(); return;
    case 'pick-file': {
      try {
        const file = await window.desktop.importFile();
        if (file) {
          const form = document.getElementById('import-form');
          form.elements.title.value = file.title.slice(0,120);
          form.elements.text.value = file.text.slice(0,30000);
        }
      } catch (e) { toast(e.message); }
      return;
    }
    case 'flip': revealed = true; break;
    case 'backup':
      try { if (await window.desktop.backup(state)) toast('备份已导出'); } catch (e) { toast(e.message); }
      return;
    default: return;
  }
  render();
});
async function loadAISettings() {
  try { aiConfig = await window.desktop.aiSettings(); if (view === 'settings') render(); }
  catch (e) { toast(e.message); }
}
document.addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);
  if (form.id === 'ai-form') {
    try {
      await window.desktop.configureAI({endpoint:data.get('endpoint'), model:data.get('model'), key:data.get('key'), clearKey:!!data.get('clearKey')});
      await loadAISettings(); toast('AI 设置已保存');
    } catch (e) { toast(e.message); }
  } else if (form.id === 'analyze-form') {
    const result = document.getElementById('analysis-result');
    result.textContent = '正在解析……';
    const button = form.querySelector('[type=submit]'); button.disabled = true;
    try {
      const text = await window.desktop.analyze({sentence:lesson().lines[analysisIndex][0], question:data.get('question')});
      result.textContent = text;
    } catch (e) { result.textContent = '解析失败：' + e.message; }
    finally { button.disabled = false; }
  } else if (form.id === 'word-form') {
    if (addWord(String(data.get('word')), String(data.get('meaning')), '手动添加')) { modal = ''; render(); }
  } else if (form.id === 'import-form') {
    const title = String(data.get('title')).trim();
    const lines = C.splitLines(String(data.get('text')).trim());
    if (!title || !lines.length) { toast('请填写标题和正文'); return; }
    const id = 'local-' + Date.now() + '-' + Math.random().toString(36).slice(2,7);
    state.imported.push({id, title, subtitle:'本地导入文章', level:'自定义', topic:'我的文章', minutes:Math.max(1,Math.ceil(lines.length/2)), lines, phrases:[], quiz:[]});
    state.current = id; save(); modal = ''; view = 'today'; tab = 'read'; lineIndex = 0; revealed = false; translation = false; render(); toast('文章已导入');
  }
});
document.addEventListener('change', event => {
  if (event.target.id === 'note') { state.notes[lesson().id] = event.target.value; save(); }
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && modal) { modal = ''; render(); }
  if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('[data-word]')) {
    event.preventDefault(); selectedWord = event.target.dataset.word; render();
  }
});
(async () => {
  try {
    const loaded = await window.desktop.load();
    state = loaded || C.initialState();
    if (state.version !== 1 || !Array.isArray(state.imported) || !Array.isArray(state.cards) || !state.progress || !state.days || !state.notes) throw new Error('学习数据格式不兼容');
    render();
    try { aiConfig = await window.desktop.aiSettings(); } catch {}
  } catch (e) {
    document.getElementById('app').innerHTML = `<div class="fatal"><h2>无法加载学习数据</h2><p>${esc(e.message)}</p><p>请备份本地数据文件后检查其格式。</p></div>`;
  }
})();
