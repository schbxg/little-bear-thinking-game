<script>
(()=>{
const $=s=>document.querySelector(s);
const rand=a=>a[Math.floor(Math.random()*a.length)];
const ri=n=>Math.floor(Math.random()*n);
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=ri(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const HOOKS={beforeShow:[],afterShow:[],beforeSpeak:[],afterSpeak:[],beforeFinish:[],afterFinish:[]};
const TEST_CFG=(/[?&]test=1(?:&|$)/.test(location.search)&&window.__XX_TEST__)||{};

/* ================= 课程体系 ================= */
const DOMAINS=[
 {id:'observe',name:'观察力',icon:'🔍',what:'仔细看，找出差别和轮廓',levels:['看图找目标','仔细辨细节','多线索寻物'],life:'散步时玩"我看见一个红色的……"；看绘本时问"小猫藏在哪里？"'},
 {id:'classify',name:'分类',icon:'🧺',what:'按颜色、种类、两个特征来分组',levels:['按颜色归类','按种类归类','多特征与规则切换'],life:'收玩具时按颜色或种类放进不同的筐；买菜时说说哪些是水果'},
 {id:'compare',name:'比较排序',icon:'📏',what:'比大小，按顺序排队',levels:['比大小配对','三档比大小','按顺序排好'],life:'把碗或杯子按大小套起来；比一比爸爸和宝宝的鞋'},
 {id:'pattern',name:'规律',icon:'🔁',what:'发现重复的规律，猜下一个',levels:['AB 重复规律','AAB / ABB 规律','ABC 规律'],life:'用积木或珠子摆"红黄红黄"；拍手、跺脚做节奏游戏'},
 {id:'spatial',name:'空间',icon:'🧩',what:'形状、上下位置、拼合',levels:['形状与拼合','上下里外位置','多片拼图'],life:'玩形状盒和 2～4 片拼图；说"把球放到桌子下面"'},
 {id:'number',name:'数感',icon:'🍓',what:'多和少、点数、一一对应',levels:['一一对应分一分','数一数（1～3）','刚好够（含自控）'],life:'分水果"一人一个"；上楼梯时一起数台阶'},
 {id:'memory',name:'记忆',icon:'🧠',what:'看过以后记住、回想',levels:['记住 1～2 样','翻牌找一对','谁不见了与出门检查'],life:'把 3 个玩具盖住偷偷拿走一个，问"谁不见了"；睡前聊聊今天做了什么'},
 {id:'logic',name:'推理联想',icon:'💡',what:'事物之间的关系、生活常识、变化',levels:['谁喜欢什么','什么场合用什么','因果与变化'],life:'问"下雨了要带什么？"；种一颗豆子，一起看它慢慢长大'}
];
const DMAP=Object.fromEntries(DOMAINS.map(d=>[d.id,d]));

/* ================= 素材 ================= */
const COLORS=[{n:'红色',c:'#D9573B'},{n:'黄色',c:'#EBB43A'},{n:'蓝色',c:'#4F86C6'},{n:'绿色',c:'#6FA35C'}];   // 版本 30：暖暖绘本配色，四种颜色明暗也拉开，方便分辨
const ANIMALS=[{e:'🐶',n:'小狗'},{e:'🐱',n:'小猫'},{e:'🐰',n:'小兔子'},{e:'🐻',n:'小熊'},{e:'🐼',n:'熊猫'},{e:'🐥',n:'小鸡'},{e:'🐘',n:'大象'},{e:'🐢',n:'乌龟'},{e:'🦒',n:'长颈鹿'},{e:'🐧',n:'企鹅'},{e:'🦀',n:'螃蟹'},{e:'🐌',n:'蜗牛'}];
const SHAPES=[{k:'circle',n:'圆形'},{k:'square',n:'正方形'},{k:'triangle',n:'三角形'},{k:'star',n:'星星'},{k:'heart',n:'爱心'}];
const SIZE_THINGS=[{e:'🍎',n:'苹果',a:.77},{e:'🐘',n:'大象',a:.81},{e:'🚗',n:'小汽车',a:.62},{e:'🐟',n:'小鱼',a:.67}];
// 版本 31（ENG-093 第 4 条）：比大小、排排队相邻两档至少差 1.5 倍；最小一档画出来的短边不小于 40px（a 是画出来的短边占字号的比例）。
// 西瓜、气球画出来又扁又细，最小一档只有 26～30px，从比大小里拿掉（别的玩法照常用）
// --szf：手机竖屏选择题卡片里把下限放小一点（默认 1px）；--szk：手机竖屏排排队放进空位后整体缩小（默认 1）。各项都和 p 成正比，相邻倍数不变
const SZR=(th,p,pmin)=>{const f=Math.ceil(40/(1.16*(th.a||.75)));return `calc(var(--szk,1) * max(${SZU(p)},calc(var(--szf,1px) * ${Math.round(f*p/pmin)})))`};
const ODD=['🐶','🐱','🐰','🐻','🐸','🐥','🍎','🍌','🚗','⚽','🌸','🐟'];
const DIR=['🐟','🐌','🦆','🐢','🚗','🐕','🚌'];
const CATS=[
 {n:'水果',items:['🍎','🍌','🍇','🍓','🍊','🍉']},
 {n:'小动物',items:['🐶','🐱','🐰','🐻','🐸','🐼']},
 {n:'车',items:['🚗','🚌','🚓','🚕','🚜','🚒']},
 {n:'衣服',items:['👕','👗','👖','🧦','🧥','🩳']}];
const COUNT_THINGS=[{e:'🍓',n:'草莓'},{e:'🍎',n:'苹果'},{e:'🍪',n:'饼干'}];
const NUM={1:'一',2:'两',3:'三',4:'四',5:'五'};
const FOOD=[{a:'🐶',n:'小狗',f:'🦴'},{a:'🐰',n:'小兔子',f:'🥕'},{a:'🐱',n:'小猫',f:'🐟'},{a:'🐵',n:'小猴子',f:'🍌'},{a:'🐼',n:'熊猫',f:'🎋'},{a:'🐝',n:'小蜜蜂',f:'🌸'}];
const USE=[{c:'🌧️',q:'下雨了，要用什么？',a:'☂️'},{c:'❄️',q:'天冷了，要戴什么？',a:'🧣'},{c:'🌙',q:'天黑了，要打开什么？',a:'💡'},{c:'😴',q:'困了，要去哪里睡觉？',a:'🛏️'},{c:'👐',q:'要洗手了，用什么？',a:'🧼'},{c:'🥣',q:'要喝汤了，用什么？',a:'🥄'}];
const GROW=[{c:'🥚',q:'蛋宝宝孵出来，变成了谁？',a:'🐥'},{c:'🐛',q:'毛毛虫长大了，变成了谁？',a:'🦋'},{c:'🌱',q:'小芽芽长大了，变成了什么？',a:'🌻'},{c:'🧊',q:'冰块晒了太阳，变成了什么？',a:'💧'},{c:'👶',q:'小宝宝长大了，变成了谁？',a:'🧒'}];
const STICKERS=['🦁','🐯','🐵','🦊','🐨','🐷','🐮','🐙','🦄','🐳','🦋','🐞','🌈','⭐','🚀','🌻','🍭','🐬'];

