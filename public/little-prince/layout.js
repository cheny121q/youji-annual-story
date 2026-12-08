/* 排版使用 375×812 CSS px。x/y/w/font 可独立调整；变量来自 config.js。
   x>=24、x+w<=351、y>=60、底部内容<=762。背景是 750×1624 二倍图。 */
window.PAINT_LAYOUT = [
 {id:'cover',bg:'01',blocks:[
  {kind:'image',src:'assets/cover-title-2026-no-glow.webp',intrinsicWidth:1685,intrinsicHeight:934,alt:'2026 年度回忆',x:24,y:82,w:327,font:14,cls:'cover-title'},
  {text:'这一年，从一条消息开始',x:24,y:252,w:327,font:24,cls:'title',align:'center'},
  {text:'一些想法在这里说出口，\n一些事情，从这里有了下文。',x:24,y:294,w:327,font:13,align:'center'},
  {kind:'button',action:'next',text:'翻开我的这一年  ›',x:60,y:668,w:255,font:17,cls:'painted-cta'}]},
 {id:'origin',bg:'02',blocks:[
  {text:'还记得\n第一次在这里上线吗',lineSizes:[31,27],x:24,y:104,w:327,font:29,cls:'title',align:'center'},
  {text:'{{first_use_date}}',field:'first_use_date',x:24,y:198,w:327,font:18,align:'center',accent:1},
  {text:'你与如流第一次相遇',field:'first_use_date',x:24,y:232,w:327,font:17,align:'center'},
  {text:'我们已经同行 {{days_together}} 天',field:'days_together',x:24,y:267,w:327,font:18,align:'center'},
  {text:'那时还不熟悉的名字，\n后来，有些成了每天都会点开的头像。',x:24,y:315,w:327,font:13,align:'center'}]},
 {id:'daily',bg:'03',blocks:[
  {text:'这一年，你在 {{active_days}} 天里打开如流',field:'active_days',x:24,y:145,w:327,font:14},
  {text:'发出了 {{sent_messages}} 条消息',field:'sent_messages',x:24,y:179,w:327,font:14},
  {text:'日子一天天过\n事情一件件推进',lineSizes:[30,32],x:24,y:239,w:327,font:29,cls:'title'},
  {text:'有时是一个问题，有时是一个新想法。\n一来一回之间，事情慢慢有了方向。',x:24,y:334,w:327,font:13}]},
 {id:'partners',bg:'04',light:true,blocks:[
  {text:'一个人的想法\n遇见了一群人的回应',lineSizes:[27,29],x:24,y:119,w:327,font:29,cls:'title',align:'center'},
  {text:'这一年',x:24,y:224,w:327,font:16,align:'center'},
  {text:'你与 {{contact_count}} 位伙伴有过交流',field:'contact_count',x:24,y:252,w:327,font:16,align:'center'},
  {text:'有人补上细节，有人带来新的角度。\n脑海里的想法，\n开始有了可以一起讨论的样子。',x:24,y:302,w:327,font:13,align:'center'}]},
 {id:'familiar',bg:'05',light:true,blocks:[
  {text:'你与 {{frequent_contact_name}}',field:'frequent_contact_name',x:24,y:127,w:327,font:21,cls:'title'},
  {text:'今年有 {{contact_days}} 天有消息往来',field:'contact_days',x:24,y:169,w:327,font:18},
  {text:'从解释背景，到熟悉彼此的节奏。\n这一年的默契，藏在一次次沟通里。',x:24,y:222,w:327,font:12},
  {text:'有些头像\n点开就很熟悉',lineSizes:[36,30],x:24,y:602,w:327,font:30,cls:'title'},
  {text:'谢谢这一年，彼此有回应。',x:24,y:708,w:327,font:14}]},
 {id:'team',bg:'06',light:true,blocks:[
  {text:'一个群聊',x:24,y:131,w:327,font:41,cls:'title'},
  {text:'装下了许多人的认真',x:24,y:190,w:327,font:24,cls:'title'},
  {text:'「{{group_name}}」',field:'group_name',x:24,y:525,w:327,font:22,cls:'title'},
  {text:'是你今年发言最多的群',x:24,y:560,w:327,font:15},
  {text:'你在这里留下了 {{group_message_count}} 条消息',field:'group_message_count',x:24,y:596,w:327,font:14},
  {text:'大家各自带来一部分，\n事情才有了更完整的模样。',x:24,y:648,w:327,font:14}]},
 {id:'meetings',bg:'07',blocks:[
  {text:'这一年\n你参与了 {{meeting_count}} 场如流会议',field:'meeting_count',x:24,y:111,w:327,font:16},
  {text:'有些事情\n聊一聊就更清楚了',lineSizes:[32,29],x:24,y:211,w:327,font:29,cls:'title'},
  {text:'文字里还没说明白的，\n在你一言、我一语之间，\n慢慢找到了共同的方向。',x:24,y:313,w:327,font:13}]},
 {id:'files',bg:'08',blocks:[
  {text:'这一年\n你通过如流发送了 {{file_count}} 份文件',field:'file_count',x:24,y:132,w:327,font:14,align:'center'},
  {text:'你分享的那一份\n让下一步有了着落',lineSizes:[28,31],x:24,y:186,w:327,font:29,cls:'title',align:'center'},
  {text:'一份资料，一版方案，\n或者一张需要仔细看看的图。\n从你的窗口发出，来到伙伴手里。',x:24,y:310,w:327,font:13,align:'center'}]},
 {id:'moment',bg:'09',blocks:[
  {text:'{{peak_date}}',field:'peak_date',x:24,y:125,w:327,font:27,cls:'title',color:'#ffdb73',date:'short'},
  {text:'是你今年交流人数最多的一天',x:24,y:169,w:327,font:18,cls:'title'},
  {text:'这一天，你与 {{peak_contact_count}} 位伙伴有过沟通',field:'peak_contact_count',x:24,y:209,w:327,font:13},
  {text:'回头看到这个日期，\n你会想起哪一段故事？',x:24,y:263,w:327,font:13},
  {text:'这一年\n也有热闹的章节',lineSizes:[23,29],x:24,y:565,w:327,font:25,cls:'title'},
  {kind:'choices',x:24,y:643,w:327,font:11}]},
 {id:'ending',bg:'10',blocks:[
  {text:'这一年的你\n值得被好好记住',lineSizes:[26,32],x:24,y:147,w:327,font:29,cls:'title',align:'center'},
  {text:'一个问题被接住，\n一个想法被补充，\n一件事情有了新的进展。\n\n许多个你，\n在彼此的工作里留下回应。',x:24,y:246,w:327,font:13,align:'center'},
  {text:'谢谢你，这一年的认真。\n下一段故事，我们继续一起写。',x:24,y:380,w:327,font:13,align:'center'},
  {kind:'button',action:'next',text:'看看我的年度回忆卡  ›',x:60,y:668,w:255,font:15,cls:'painted-cta'}]},
 {id:'card',bg:'11',blocks:[
  {kind:'image',src:'assets/card-surface.webp',asset:'surface',intrinsicWidth:940,intrinsicHeight:1672,x:12,y:67,w:351,font:14,cls:'card-surface'},
  {text:'{{year}} 我的年度回忆',x:43,y:368,w:289,font:25,cls:'title',color:'#0c2c66',align:'center'},
  {kind:'image',src:'assets/card-flourish.webp',asset:'flourish',intrinsicWidth:2172,intrinsicHeight:724,x:65,y:384,w:245,font:14,cls:'card-flourish'},
  {text:'这一年\n我与伙伴一起向前',lineSizes:[18,21],x:43,y:436,w:289,font:20,cls:'title',color:'#0c2c66',align:'center'},
  {kind:'stats',x:43,y:507,w:289,font:12},
  {text:'每一次回应，都让故事继续。',x:43,y:586,w:289,font:13,color:'#0c2c66',align:'center'},
  {text:'如流 · 让工作中的连接，留下回忆',x:43,y:612,w:289,font:8,color:'#725e42',align:'center'},
  {kind:'button',action:'save',icon:'download',text:'保存回忆卡',x:43,y:670,w:151,font:14,cls:'blue'},
  {kind:'button',action:'save-video',icon:'download',text:'保存视频',x:204,y:670,w:128,font:14,cls:'outline'}]}
];
