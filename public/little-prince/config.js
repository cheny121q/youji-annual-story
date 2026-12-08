/* 只需修改本文件即可替换数据、文案与页面条件。null/undefined=缺失；0=真实为零。
   reliable[field]=false 表示统计口径不可靠；对应数据不会使用。
   date_kind: first_use | account_created。is_new_user=true 保留封面、起点、结尾、卡片。 */
window.RECAP_CONFIG = {
  demo: true,
  presentation: { showDemoLabels: false },
  countAnimation: { duration: 1200, delay: 160 },
  music: { src: "assets/eternal-hope.mp3", volume: 0.20, title: "Eternal Hope", artist: "Kevin MacLeod", source: "https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100238", license: "CC BY 4.0", licenseUrl: "https://creativecommons.org/licenses/by/4.0/" },
  data: {
    year: 2026, period_start: '2026-01-01', period_end: '2026-11-16',
    is_new_user: false, date_kind: 'first_use', first_use_date: '2021-08-23', days_together: 1911,
    active_days: 186, sent_messages: 8246, contact_count: 137,
    frequent_contact_name: '伙伴A', contact_days: 92,
    group_name: '项目协作群', group_message_count: 638,
    meeting_count: 76, file_count: 214, peak_date: '2026-09-17', peak_contact_count: 23
  },
  reliable: {},
  pages: [
    { id:'cover', layout:'cover', always:true, title:'这一年\n从一条消息开始', body:'一些想法在这里说出口，\n一些事情，从这里有了下文。', theme:'这一年，一起把故事写下去', subtitle:'我的 {{year}} 如流年度回忆', button:'翻开我的这一年', newTitle:'刚刚开始\n也值得被记住', newBody:'从第一条消息起，\n新的连接，正在慢慢发生。' },
    { id:'origin', layout:'origin', any:['first_use_date','days_together'], title:'还记得\n第一次在这里上线吗', body:'{{first_use_date}}\n你与如流第一次相遇。', accountBody:'{{first_use_date}}\n你的如流账号在这天开启。', together:'到今天，\n我们已经同行 {{days_together}} 天。', emotion:'那时还不熟悉的名字，\n后来，有些成了每天都会点开的头像。', newEmotion:'从这里出发，\n接下来的故事，慢慢写。' },
    { id:'daily', layout:'daily', any:['active_days','sent_messages'], title:'日子一天天过\n事情一件件推进', parts:[{field:'active_days',text:'你在 {{active_days}} 天里打开如流'},{field:'sent_messages',text:'发出了 {{sent_messages}} 条消息'}], intro:'这一年，', emotion:'有时是一个问题，\n有时是一个新想法。\n一来一回之间，\n事情慢慢有了方向。', zero:'这一年的连接，\n也可以从下一条消息开始。' },
    { id:'partners', layout:'partners', zeroTitle:'新的连接\n正在路上', requires:['contact_count'], title:'一个人的想法\n遇见一群人的回应', body:'这一年，\n你与 {{contact_count}} 位伙伴有过交流。', emotion:'有人帮你补上一个细节，\n有人带来另一个角度。\n原本只在脑海里的想法，\n开始有了可以一起讨论的样子。', zero:'新的伙伴，\n也许就在下一次连接里。' },
    { id:'familiar', layout:'familiar', requires:['frequent_contact_name','contact_days'], positive:['contact_days'], title:'有些头像\n点开就很熟悉', body:'你与 {{frequent_contact_name}}\n今年有 {{contact_days}} 天有消息往来。', emotion:'从需要解释背景，\n到渐渐熟悉彼此的节奏。\n这一年的默契，\n就藏在一次次沟通里。', note:'谢谢这一年，彼此有回应。' },
    { id:'team', layout:'team', requires:['group_name','group_message_count'], positive:['group_message_count'], title:'一个群聊\n装下了大家的认真', body:'{{group_name}}\n是你今年发言最多的群。\n\n你在这里，\n留下了 {{group_message_count}} 条消息。', emotion:'问题被摆出来，\n想法被接着往下说。\n大家各自带来一部分，\n事情才有了更完整的模样。' },
    { id:'meetings', layout:'meetings', requires:['meeting_count'], title:'有些事情\n聊一聊就更清楚了', body:'这一年，\n你参与了 {{meeting_count}} 场如流会议。', emotion:'文字里还没说明白的，\n在你一言、我一语之间，\n慢慢找到了共同的方向。', zero:'这一年，你的如流会议记录暂时留白。\n下一次交流，仍有新的可能。' },
    { id:'files', layout:'files', requires:['file_count'], title:'你分享的那一份\n让下一步有了着落', body:'这一年，\n你通过如流发送了 {{file_count}} 份文件。', emotion:'一份资料，一版方案，\n或者一张需要仔细看看的图。\n从你的窗口发出，\n来到另一位伙伴手里。', zero:'这一年的文件记录暂时留白。\n连接，也有许多种方式。' },
    { id:'moment', layout:'moment', requires:['peak_date','peak_contact_count'], positive:['peak_contact_count'], title:'这一年\n也有热闹的章节', body:'{{peak_date}}\n是你今年交流人数最多的一天。\n\n这一天，\n你与 {{peak_contact_count}} 位伙伴有过沟通。', emotion:'具体聊过什么，\n也许已经记不完整。\n但回头看到这个日期，\n你会想起哪一段故事？', choices:[{label:'记得这一天',reply:'原来，有些日子真的会留下回声。'},{label:'日子太满，暂时想不起来',reply:'没关系，许多认真，也藏在普通的一天。'}] },
    { id:'ending', layout:'ending', always:true, title:'这一年的你\n值得被好好记住', body:'回头看，\n这一年由许多普通的瞬间组成。\n\n一个问题被接住，\n一个想法被补充，\n一件事情有了新的进展。\n\n许多个你，\n在彼此的工作里留下回应。', emotion:'谢谢你，这一年的认真。\n下一段故事，我们继续一起写。', newTitle:'刚刚开始的故事\n我们一起写下去', newBody:'一次连接，一个新的名字。\n\n从这里开始，\n慢慢熟悉彼此的节奏。\n\n还没展开的故事，\n值得期待。', newEmotion:'下一段故事，\n我们继续一起写。', button:'看看我的年度回忆卡' },
    { id:'card', layout:'card', always:true, title:'这一年\n我与伙伴一起向前', subtitle:'{{year}} 我的如流年度回忆', body:'每一次回应，\n都让故事继续。', footer:'如流 · 让工作中的连接，留下回忆', metrics:[{field:'active_days',label:'天，在这里连接'},{field:'contact_count',label:'位，交流过的伙伴'},{field:'sent_messages',label:'条，发出的消息'}], button:'保存回忆卡', replay:'再看一遍', newTitle:'刚刚开始\n故事仍在继续', empty:'新的连接，正在发生。' }
  ]
};
