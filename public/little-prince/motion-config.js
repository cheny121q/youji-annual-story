/* All times in milliseconds, positions normalized to the artwork viewport.
   Layered assets are opt-in pairs: never add a foreground without a clean plate. */
window.RECAP_MOTION_CONFIG = {
  transition: 1100, hold: 7200, entry: 850, stagger: 90, counter: 1200,
  originalArt: { flowerDegrees:.24, flowerPeriod:8, breathePixels:.9, breathePeriod:4.8, scarfDegrees:.85, scarfPeriod:5.2, floatPixels:3, cloudBackPixels:3, cloudFrontPixels:5, flightStart:.12, swap:.77, arrive:.92, halo:.95 },
  typography: { lift:9, dataDelay:120, bodyDelay:220, controlDelay:550, controlDuration:450, counterDelay:220 },
  stages: { textOut:.24, backgroundStart:.22, backgroundSpan:.56, textInStart:.63, textInSpan:.30, entryStart:.58 },
  cardHandoff: { span:.22, maxLead:330 },
  foreground: { swayDegrees:1.4, swaySpeed:.6, breatheScale:.004, breatheSpeed:.8, floatPixels:3, floatSpeed:.5 },
  gesture: { distance: 48, flickDistance: 24, velocity: .38, wheel: 70, wheelQuiet: 180 },
  camera: { scale: 1.045, zoom: .012, x: .006, y: .004, period: 24000 },
  scenes: {
    cover:    { effect:'letter',   anchor:[.29,.57], count:11, drift:1 },
    origin:   { effect:'palm',     anchor:[.48,.57], count:9, drift:-1 },
    daily:    { effect:'messages', anchor:[.62,.59], count:8, drift:1 },
    partners: { effect:'orb',      anchor:[.55,.64], count:10, drift:-1 },
    familiar: { effect:'pollen',   anchor:[.66,.49], count:11, drift:1 },
    team:     { effect:'comet',    anchor:[.59,.40], count:9, drift:-1 },
    meetings: { effect:'path',     anchor:[.60,.65], count:9, drift:1 },
    files:    { effect:'courier',  anchor:[.47,.62], count:10, drift:-1 },
    moment:   { effect:'memory',   anchor:[.62,.58], count:8, drift:1 },
    ending:   { effect:'dawn',     anchor:[.50,.58], count:9, drift:-1 },
    card:     { effect:'keepsake', anchor:[.50,.25], count:6, drift:1 }
  },
  bridges: [
    {from:'cover',to:'origin',kind:'letter',start:[.29,.57],end:[.48,.57],bend:[.8,.24],label:'信封的光，落向掌心'},
    {from:'origin',to:'daily',kind:'meteor',start:[.48,.57],end:[.72,.56],bend:[.73,.18],label:'掌心星星升起，化作消息流星'},
    {from:'daily',to:'partners',kind:'orb',start:[.72,.56],end:[.55,.64],bend:[.24,.40],label:'消息光点汇成透明星球'},
    {from:'partners',to:'familiar',kind:'bloom',start:[.55,.64],end:[.66,.49],bend:[.83,.35],label:'星球金光展开，落入花朵'},
    {from:'familiar',to:'team',kind:'star',start:[.66,.49],end:[.59,.40],bend:[.25,.24],label:'花中星光飞起，接住飞行星星'},
    {from:'team',to:'meetings',kind:'trail',start:[.59,.40],end:[.60,.65],bend:[.98,.39],label:'大星星的尾迹，延伸成会议路径'},
    {from:'meetings',to:'files',kind:'courier',start:[.60,.65],end:[.47,.62],bend:[.86,.35],label:'沿路径的光点，交给星星信使'},
    {from:'files',to:'moment',kind:'envelope',start:[.47,.62],end:[.30,.18],bend:[.83,.37],label:'信封掠过镜头，照亮回忆日期'},
    {from:'moment',to:'ending',kind:'dawn',start:[.62,.58],end:[.50,.58],bend:[.45,.18],label:'星空渐亮，进入晨光'},
    {from:'ending',to:'card',kind:'card',start:[.50,.50],end:[.50,.24],bend:[.50,.35],label:'这一年的场景，收进回忆卡'}
  ],
  layeredAssets: {
    // familiar: { cleanBackground:'assets/layers/05-clean.png', foreground:[{src:'assets/layers/05-flower.png',x:0,y:0,w:1,motion:'sway'}] }
  }
};
