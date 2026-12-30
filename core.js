(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.LingoCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const dictionary = {
    quiet: ['adj.', '安静的；宁静的'], power: ['n.', '力量；影响力'],
    routine: ['n.', '惯例；日常活动'], attention: ['n.', '注意力'],
    notice: ['v.', '注意到'], pace: ['n.', '速度；步调'],
    clear: ['v.', '清理；使清晰'], thought: ['n.', '想法'], crowded: ['adj.', '拥挤的'],
    arrive: ['v.', '到达'], slowly: ['adv.', '缓慢地'], benefit: ['n.', '益处'],
    community: ['n.', '社区；群体'], share: ['v.', '分享'], reliable: ['adj.', '可靠的'],
    effort: ['n.', '努力'], habit: ['n.', '习惯'], improve: ['v.', '改善；提高'],
    focus: ['v.', '专注'], rather: ['adv.', '相当；宁可'], space: ['n.', '空间'],
    practical: ['adj.', '实用的'], opportunity: ['n.', '机会'], reflect: ['v.', '反思；反映'],
    useful: ['adj.', '有用的'], prepare: ['v.', '准备'], available: ['adj.', '可获得的'],
    small: ['adj.', '小的'], change: ['n./v.', '改变'], walk: ['n./v.', '散步；行走'],
    early: ['adj./adv.', '早的；提早'], street: ['n.', '街道'], fresh: ['adj.', '新鲜的'],
    idea: ['n.', '想法'], learn: ['v.', '学习'], develop: ['v.', '发展；培养'],
    consistent: ['adj.', '持续一致的'], patient: ['adj.', '耐心的'], enough: ['adj./adv.', '足够的']
  };
  const lessons = [
    {
      id: 'morning-walk', title: 'The Quiet Power of a Morning Walk',
      subtitle: '晨间散步的宁静力量', level: 'B1', topic: '生活方式', minutes: 8,
      lines: [
        ['A short morning walk can change the way you begin your day.', '一次短暂的晨间散步，能改变你开启一天的方式。'],
        ['Instead of checking your phone immediately, you give yourself time to notice the world around you.', '你可以先花一点时间观察周围的世界，而不是立刻查看手机。'],
        ['The streets are often quieter early in the morning, and the air feels fresh.', '清晨的街道通常更加安静，空气也让人感觉清新。'],
        ['As you walk at your own pace, your thoughts have room to settle.', '当你按自己的步调行走时，思绪也有了沉淀的空间。'],
        ['A simple routine like this can help you pay attention to what matters.', '这样简单的日常活动能帮助你留意真正重要的事情。'],
        ['The benefit comes from making time for the walk, even on a busy day.', '即使在忙碌的一天里，留出散步的时间也会带来益处。']
      ],
      phrases: [
        ['instead of', '代替；而不是', 'Try walking instead of taking a taxi.', '试着步行，而不是坐出租车。'],
        ['at your own pace', '按照自己的节奏', 'You can learn at your own pace.', '你可以按照自己的节奏学习。'],
        ['pay attention to', '注意；留心', 'Pay attention to the main idea.', '留意中心思想。']
      ],
      quiz: [
        ['What does the passage mainly suggest?', ['A short walk can help start the day calmly.', 'Phones should never be used in the morning.', 'Walking is only useful on weekends.'], 0, '文章强调晨间散步能让人平静地开始一天。'],
        ['What can happen when you walk at your own pace?', ['The streets become crowded.', 'Your thoughts have room to settle.', 'You must walk faster.'], 1, '第四句提到思绪有了沉淀的空间。']
      ]
    },
    {
      id: 'shared-space', title: 'A Space for Sharing Books', subtitle: '分享书籍的社区空间', level: 'B1', topic: '社区生活', minutes: 7,
      lines: [
        ['A small shelf outside a neighborhood café has become a place to share books.', '社区咖啡馆外的一座小书架成了分享书籍的地方。'],
        ['Anyone can take a book home or leave one for someone else.', '任何人都可以带一本书回家，或留一本给别人。'],
        ['The owner checks the shelf every week to keep it tidy.', '店主每周查看书架，让它保持整洁。'],
        ['Neighbors often stop to talk about the stories they have enjoyed.', '邻居们常常停下来聊自己喜欢的故事。'],
        ['This simple idea gives people an opportunity to connect with each other.', '这个简单的想法为人们提供了相互交流的机会。']
      ],
      phrases: [
        ['leave one for', '留一个给……', 'Leave a note for your friend.', '给你的朋友留张便条。'],
        ['keep it tidy', '保持整洁', 'Please keep your desk tidy.', '请保持桌面整洁。'],
        ['an opportunity to', '做……的机会', 'It is an opportunity to learn.', '这是一个学习的机会。']
      ],
      quiz: [
        ['Where is the shelf?', ['Outside a café.', 'Inside a school.', 'At a train station.'], 0, '第一句说明书架位于咖啡馆外。'],
        ['What do neighbors do there?', ['Sell coffee.', 'Talk about stories.', 'Organize concerts.'], 1, '邻居们会聊自己喜欢的故事。']
      ]
    },
    {
      id: 'learning-habit', title: 'Building a Learning Habit', subtitle: '建立学习习惯', level: 'B1–B2', topic: '学习方法', minutes: 8,
      lines: [
        ['Learning a little every day is often easier than studying for hours once a week.', '每天学一点，往往比每周一次学习数小时更容易坚持。'],
        ['A useful first step is to choose a time that fits your daily routine.', '有用的第一步是选择一个适合日常安排的时间。'],
        ['Prepare your materials in advance so that you can begin without delay.', '提前准备好材料，这样你就可以立即开始。'],
        ['After each session, take a moment to reflect on what you have learned.', '每次学习后，花一点时间回顾所学内容。'],
        ['Over time, consistent effort can lead to meaningful progress.', '随着时间推移，持续的努力能带来显著进步。']
      ],
      phrases: [
        ['in advance', '提前', 'Prepare your questions in advance.', '提前准备好你的问题。'],
        ['without delay', '立即；毫不拖延地', 'We started without delay.', '我们立即开始了。'],
        ['lead to', '导致；带来', 'Practice can lead to progress.', '练习能带来进步。']
      ],
      quiz: [
        ['What is a useful first step?', ['Choose a suitable time.', 'Buy more books.', 'Study all night.'], 0, '第二句建议选择适合日常安排的时间。'],
        ['What should you do after each session?', ['Change your schedule.', 'Reflect on what you learned.', 'Skip the next session.'], 1, '第四句建议课后回顾。']
      ]
    }
  ];
  function dayKey(date = new Date()) {
    return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
  }
  function addDays(day, count) {
    const d = new Date(day + 'T12:00:00');
    d.setDate(d.getDate() + count);
    return dayKey(d);
  }
  function splitLines(text) {
    return (String(text).replace(/\r/g,'').match(/[^.!?\n]+[.!?]+|[^.!?\n]+(?=\n|$)/g) || [])
      .map(s => s.trim()).filter(Boolean).map(s => [s, '']);
  }
  function reviewCard(card, rating, today = dayKey()) {
    const intervals = [1, 3, 7, 14, 30, 60];
    const stage = rating === 'again' ? 0 : Math.min((card.stage || 0) + 1, intervals.length - 1);
    return { ...card, stage, due: addDays(today, rating === 'again' ? 0 : intervals[stage - 1] || 1), last: today };
  }
  function initialState() {
    return { version: 1, current: lessons[0].id, imported: [], cards: [], progress: {}, days: {}, notes: {} };
  }
  function streak(days, today = dayKey()) {
    let n = 0, day = days[today] ? today : addDays(today, -1);
    while (days[day]) { n++; day = addDays(day, -1); }
    return n;
  }
  return { dictionary, lessons, dayKey, addDays, splitLines, reviewCard, initialState, streak };
});
