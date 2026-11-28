/* ================= 题目生成器：每种能力 3 级 ================= */
const GEN={
 observe:[
  ()=>{const [a,b]=shuffle(ODD),pos=ri(3);
    return{w:wE(b),cue:'',ask:'哪个不一样？',key:'obs1',speech:'看一看，哪个和别的不一样？',
      opts:[0,1,2].map(i=>opt(E(i===pos?b:a),i===pos,'图片'))}},
  ()=>{const e=rand(DIR),pos=ri(4);
    return{w:wE(e),cue:'',ask:'哪个方向不一样？',key:'obs2',speech:'哪一个方向不一样？',
      opts:[0,1,2,3].map(i=>opt(E(e,'',i===pos?'transform:scaleX(-1)':''),i===pos,'图片'))}},
  ()=>{const set=shuffle(ANIMALS).slice(0,4),t=rand(set);
    return{w:wE(t.e),cue:E(t.e,'calc(var(--u,11px)*14)','filter:brightness(0);opacity:.72'),ask:'这是谁的影子？',key:'obs3',speech:'这是谁的影子呀？',
      opts:set.map(a=>opt(E(a.e),a===t,a.n))}}
 ],
 classify:[
  ()=>{const a=rand(ANIMALS),cols=shuffle(COLORS).slice(0,3),t=rand(cols);
    return{w:wC(t.n),cue:E(a.e,'calc(var(--u,11px)*11)')+`<span class="ribbon" style="background:${t.c}"></span>`,ask:`${a.n}想要${t.n}的气球`,key:'cls1c',speech:`${a.n}想要${t.n}的气球，是哪一个呀？`,
      opts:cols.map(c=>opt(balloon(c.c),c===t,c.n+'气球','tall'))}},
  ()=>{const [m,o]=shuffle(CATS),its=shuffle(m.items).slice(0,3),odd=rand(o.items);
    const all=shuffle(its.concat([odd]));
    return{w:wE(odd),cue:'',ask:`哪个不是${m.n}？`,key:'cls2',speech:`这些里面，哪一个不是${m.n}？`,
      opts:all.map(e=>opt(E(e),e===odd,'图片'))}},
  ()=>{const sh=shuffle(SHAPES.slice(0,4)),co=shuffle(COLORS);const t={s:sh[0],c:co[0]};
    const list=shuffle([t,{s:sh[1],c:co[0]},{s:sh[0],c:co[1]},{s:sh[2],c:co[2]}]);
    return{w:wS(t.s.k),cue:`<svg viewBox="0 0 100 100" aria-hidden="true">${shapeBody(t.s.k,solid(t.c.c))}</svg>`,ask:`找到${t.c.n}的${t.s.n}`,speech:`${t.c.n}的${t.s.n}在哪里？`,   // 版本 35：要找的颜色形状从上方一行挪进目标图
      opts:list.map(x=>opt(shapeSVG(x.s.k,x.c.c),x===t,x.c.n+x.s.n))}}
 ],
 compare:[
  ()=>{const th=rand(SIZE_THINGS),px=shuffle([48,72,108]);
    return{w:'big',cue:'',ask:`哪个${th.n}最大？`,key:'big',speech:`哪个${th.n}最大呀？`,
      opts:px.map(p=>opt(E(th.e,SZR(th,p,48)),p===108,th.n))}},
  ()=>{const th=rand(SIZE_THINGS),big=Math.random()<.5,px=shuffle([32,48,72,108]),w=big?'最大':'最小',want=big?108:32;
    return{w:big?'big':'small',cue:'',ask:`哪个${th.n}${w}？`,key:big?'big':'small',speech:`仔细比一比，哪个${th.n}${w}？`,
      opts:px.map(p=>opt(E(th.e,SZR(th,p,32)),p===want,th.n))}},
  ()=>{const th=rand(SIZE_THINGS),S=[30,45,68,102],m=ri(4);
    const cue=row(S.map((p,i)=>i===m?Q:E(th.e,SZR(th,p,30))));
    const others=shuffle(S.filter((_,i)=>i!==m)).slice(0,2);const ch=shuffle([S[m]].concat(others));
    return{w:wE(th.e),cue,ask:'空格里放哪个？',key:'seq',speech:'排排队，空格里放哪一个？',
      opts:ch.map(p=>opt(E(th.e,SZR(th,p,30)),p===S[m],th.n))}}
 ],
 pattern:[
  ()=>patternRound([0,1],2,ri(2)?4:5),
  ()=>patternRound(rand([[0,0,1],[0,1,1]]),3,5),
  ()=>patternRound([0,1,2],4,rand([5,7]))
 ],
 spatial:[
  ()=>{const sh=shuffle(SHAPES).slice(0,3),t=rand(sh),c=rand(COLORS).c;
    return{w:wS(t.k),cue:shapeSVG(t.k,0,true),ask:'哪个能放进去？',key:'hole',speech:`这是${t.n}的小洞，哪个能放进去呀？`,
      opts:sh.map(s=>opt(shapeSVG(s.k,c),s===t,s.n))}},
  ()=>{const P=[{k:'on',n:'上面'},{k:'under',n:'下面'},{k:'beside',n:'旁边'}],t=rand(P);
    return{cue:E('🐱','calc(var(--u,11px)*11)'),ask:`小猫在桌子${t.n}`,key:'pos_'+t.k,speech:`哪一张图里，小猫在桌子${t.n}？`,
      opts:shuffle(P).map(p=>opt(scene(p.k),p===t,'小猫在桌子'+p.n))}},
  ()=>{const sh=shuffle(SHAPES).slice(0,3),t=rand(sh),c=rand(COLORS).c;
    return{w:wS(t.k),cue:halfSVG(t.k,'L',c,true),ask:'哪一半能拼好？',key:'half',speech:'少了一半，哪一块能拼好？',
      opts:sh.map(s=>opt(halfSVG(s.k,'R',c,false),s===t,'半块'+s.n))}}
 ],
 number:[
  ()=>{const th=rand(COUNT_THINGS);let a=1+ri(2),b=a+2+ri(2);const ks=shuffle([a,b]);
    return{w:wN(b),cue:'',ask:`哪盘${th.n}多？`,key:'more',speech:`哪个盘子里的${th.n}多？`,
      opts:ks.map(k=>opt(plate(th.e,k),k===b,k+'个'))}},
  ()=>{const th=rand(COUNT_THINGS),ks=shuffle([1,2,3]),t=rand(ks);
    return{w:wN(t),cue:`<span class="cue-cnt">${GOAL.cnt(t)}</span>`,ask:`哪盘有${NUM[t]}个${th.n}？`,key:'cnt'+t,   /* 版本 35：要几个（点数）从上方一行挪进目标图 */speech:`哪个盘子里有${NUM[t]}个${th.n}？`,
      opts:ks.map(k=>opt(plate(th.e,k),k===t,k+'个'))}},
  ()=>{const k=2+ri(3),ks=shuffle([k-1,k,k+1]);
    return{w:wN(k),cue:row(Array(k).fill(E('🐰'))),ask:'哪盘胡萝卜刚好够？',key:'enough',speech:'一只小兔一根，哪盘刚好够？',
      opts:ks.map(n=>opt(plate('🥕',n),n===k,n+'根'))}}
 ],
 memory:[
  ()=>{const [x,...rest]=shuffle(ANIMALS);const ch=shuffle([x].concat(rest.slice(0,2)));
    return{w:wE(x.e),pre:{cue:E(x.e,'calc(var(--u,11px)*15)'),ask:'记住它！',key:'mem_one',speech:`看，这是${x.n}，记住它哦！`,ms:2600},
      cue:'',ask:'刚才是哪个？',key:'mem_q1',speech:'刚才看到的是哪一个？',
      opts:ch.map(a=>opt(E(a.e),a===x,a.n))}},
  ()=>{const s=shuffle(ANIMALS),shown=s.slice(0,2),t=rand(shown);const ch=shuffle([t].concat(s.slice(2,4)));
    return{w:wE(t.e),pre:{cue:row(shown.map(a=>E(a.e,'calc(var(--u,11px)*12)'))),ask:'记住它们！',key:'mem_many',speech:'看，有两个小动物，记住它们哦！',ms:3600},
      cue:'',ask:'刚才见过哪个？',key:'mem_q2',speech:'刚才见过的是哪一个？',
      opts:ch.map(a=>opt(E(a.e),a===t,a.n))}},
  ()=>{const s=shuffle(ANIMALS),shown=s.slice(0,3),m=ri(3),miss=shown[m];
    const remain=shown.filter((_,i)=>i!==m);const ch=shuffle([miss,rand(remain),s[3]]);
    return{w:wE(miss.e),pre:{cue:row(shown.map(a=>E(a.e,'calc(var(--u,11px)*10.5)'))),ask:'记住它们！',key:'mem_many',speech:'三个好朋友来了，记住它们哦！',ms:4200},
      cue:row(shown.map((a,i)=>i===m?Q:E(a.e,'calc(var(--u,11px)*10.5)'))),ask:'谁不见了？',key:'mem_q3',speech:'咦，谁不见了？',
      opts:ch.map(a=>opt(E(a.e),a===miss,a.n))}}
 ],
 logic:[
  ()=>{const [t,...r]=shuffle(FOOD),ch=shuffle([t].concat(r.slice(0,2)));
    return{w:wE(t.f),cue:E(t.a,'calc(var(--u,11px)*12)'),ask:`${t.n}爱吃什么？`,key:'eat',speech:`${t.n}最爱吃什么呀？`,
      opts:ch.map(x=>opt(E(x.f),x===t,'食物'))}},
  ()=>{const [t,...r]=shuffle(USE),ch=shuffle([t].concat(r.slice(0,2)));
    return{w:wE(t.a),cue:E(t.c,'calc(var(--u,11px)*12)'),ask:t.q,key:'q_'+t.a,speech:t.q,
      opts:ch.map(x=>opt(E(x.a),x===t,'图片'))}},
  ()=>{const [t,...r]=shuffle(GROW),ch=shuffle([t].concat(r.slice(0,2)));
    return{w:wE(t.a),cue:E(t.c,'calc(var(--u,11px)*12)')+'<span class="qbox">→ ?</span>',ask:t.q,key:'q_'+t.a,speech:t.q,
      opts:ch.map(x=>opt(E(x.a),x===t,'图片'))}}
 ]
};
function patternRound(unit,nOpts,shown){
  const useColor=Math.random()<.5;let pool;
  if(useColor)pool=shuffle(COLORS).map(c=>({t:'c',v:c.c}));
  else pool=shuffle(rand([['🍎','🍌','🍇','🍓'],['🐶','🐱','🐰','🐻'],['⭐','🌙','☀️','☁️'],['🚗','🚌','🚲','✈️']])).map(v=>({t:'e',v}));
  const seq=[];for(let i=0;i<=shown;i++)seq.push(unit[i%unit.length]);
  const ans=seq[shown];
  const choices=shuffle([...Array(nOpts).keys()]);
  const pa=pool[ans];
  return{w:pa.t==='c'?wC(pa.v):wE(pa.v),cue:row(seq.slice(0,shown).map(i=>item(pool[i])).concat([Q])),ask:'下一个是什么？',key:'pat',speech:'找找规律，下一个应该是什么？',
    opts:choices.map(i=>opt(item(pool[i]),i===ans,'图片'))};
}

/* ================= 版本 32：文案表（ENG-094 第 ⑤ 项，13 第 8 节 7.10） =================
   游戏里固定的话和词都在这一张表：key → [中文, 英文]。英文现在只有 63 个「英文回声」的词（w_ 开头），其他句子英文先空着，以后加英文、换声音都改这里。
   孩子听到、看到的中文和 v31 一字不差。题目里临时拼出来的句子（「小狗想要红色的气球」）还在各自的生成器里；
   全部 663 句和画面文字用 tools/copy_table.py 导出成「文案表.csv」看。 */
const TEXT={
 // 夸奖和提示
 'p1':['真棒！',''],'p2':['答对啦！',''],'p3':['你好厉害！',''],'p4':['太棒了！',''],
 'p5':['对啦，就是它！',''],'retry':['再看看哦。',''],
 // 🔍 观察力
 'obs1':['看一看，哪个和别的不一样？',''],'obs2':['哪一个方向不一样？',''],'obs3':['这是谁的影子呀？',''],
 // 🧺 分类
 'cls2':['哪一个和别的不是一类？',''],
 // 📏 比较排序
 'big':['哪个最大呀？',''],'small':['哪个最小呀？',''],'seq':['排排队，空格里放哪一个？',''],
 // 🔁 规律
 'pat':['找找规律，下一个应该是什么？',''],
 // 🧩 空间
 'hole':['哪个能放进这个洞里？',''],'pos_on':['哪一张图里，小猫在桌子上面？',''],'pos_under':['哪一张图里，小猫在桌子下面？',''],'pos_beside':['哪一张图里，小猫在桌子旁边？',''],
 'half':['少了一半，哪一块能拼好？',''],
 // 🍓 数感
 'more':['哪个盘子里的多？',''],'cnt1':['哪个盘子里有一个？',''],'cnt2':['哪个盘子里有两个？',''],'cnt3':['哪个盘子里有三个？',''],
 'enough':['一只小兔一根，哪盘刚好够？',''],
 // 🧠 记忆
 'mem_one':['看，记住它哦！',''],'mem_many':['看，记住它们哦！',''],'mem_q1':['刚才看到的是哪一个？',''],'mem_q2':['刚才见过的是哪一个？',''],
 'mem_q3':['咦，谁不见了？',''],
 // 💡 推理联想
 'eat':['它最爱吃什么呀？',''],'q_☂️':['下雨了，要用什么？',''],'q_🧣':['天冷了，要戴什么？',''],'q_💡':['天黑了，要打开什么？',''],
 'q_🛏️':['困了，要去哪里睡觉？',''],'q_🧼':['要洗手了，用什么？',''],'q_🥄':['要喝汤了，用什么？',''],'q_🐥':['蛋宝宝孵出来，变成了谁？',''],
 'q_🦋':['毛毛虫长大了，变成了谁？',''],'q_🌻':['小芽芽长大了，变成了什么？',''],'q_💧':['冰块晒了太阳，变成了什么？',''],'q_🧒':['小宝宝长大了，变成了谁？',''],
 // 🎮 动手玩法
 'm_sort_color':['拖一拖，把一样颜色的放进同一个篮子里。',''],'m_sort_cat':['拖一拖，把它们分一分，放进对的篮子里。',''],'m_order_up':['拖一拖，把它们从小到大排好队。',''],'m_order_down':['拖一拖，把它们从大到小排好队。',''],
 'm_beads':['拖一拖，找找规律，把珠子穿到空的地方。',''],'m_holes':['拖一拖，把每个形状放回它的家。',''],'m_puzzle':['拖一拖，把拼图拼好吧。',''],'m_shadow':['拖一拖，把小动物送到它的影子上。',''],
 'm_tap':['点一点，数一数。',''],'m_share':['拖一拖，每只小兔子分一根胡萝卜。',''],'m_have':['它已经有啦，给别的小兔吧。',''],'m_flip':['先看一看，记住它们在哪里，再翻开找出一样的两张。',''],
 'm_feed':['拖一拖，它饿了，把它最爱吃的东西喂给它吧。',''],'m_conn_food':['拖一拖，把小动物和它爱吃的东西连起来。',''],'m_conn_grow':['拖一拖，把它们和长大以后的样子连起来。',''],
 // 🏡 小熊的小客人
 'g_hello':['小客人来啦！点一点，和它们打个招呼。',''],'g_eat':['小客人饿了，把好吃的拖给爱吃它的小客人。',''],'g_eat2':['小客人饿了，每位要吃两个。把好吃的拖给爱吃它的小客人。',''],'g_eat_no':['它不爱吃这个哦',''],
 'g_cups':['杯子乱啦！把杯子送回去，和围巾一样颜色。',''],'g_cups_no':['看看围巾的颜色哦',''],'g_beds':['小客人困了，把它们送到大小合适的床上。',''],'g_beds2':['小客人困了，把它们送到大小合适的床上，再放上大小合适的枕头。',''],
 'g_beds_no':['再比一比大小哦',''],'g_hide':['先记住它们，有一位小客人要躲起来啦！',''],'g_hide2':['先记住它们，小客人要躲起来啦！',''],'g_hide_no':['它还在这里呢，再想一想',''],
 'g_who':['谁不见了？点一点它。',''],'g_who2':['谁不见了？找出两位。',''],
 // 🔢 数数
 'n1':['一',''],'n2':['二',''],'n3':['三',''],'n4':['四',''],
 'n5':['五',''],
 // 🌙 小任务和睡觉
 'sleep':['小熊困啦，要去睡觉了，明天再来找小熊玩吧！',''],'task_observe':['小熊的小任务：找一找，家里有什么东西是圆圆的？',''],'task_classify':['小熊的小任务：把你的玩具按颜色分一分吧！',''],'task_compare':['小熊的小任务：和爸爸妈妈比一比，谁的鞋子大？',''],
 'task_pattern':['小熊的小任务：和爸爸妈妈一起：拍拍手，跺跺脚，拍拍手，跺跺脚！',''],'task_spatial':['小熊的小任务：把一个玩具藏到桌子下面，请爸爸妈妈来找！',''],'task_number':['小熊的小任务：数一数，家里有几把椅子？',''],'task_memory':['小熊的小任务：请爸爸妈妈拿走一个玩具，你来猜猜少了谁？',''],
 'task_logic':['小熊的小任务：想一想，下雨了出门要带什么？',''],'task_guests':['小熊的小任务：拿两个娃娃，喂它们吃饭，再哄它们睡觉。谁大？谁睡大床？',''],
 // 版本 36（ENG-103，13 第 8 节 7.28）：用她自己的奥特曼玩具，和上面那条轮流出；只写玩法，不写打斗
 'task_compare2':['小熊的小任务：把奥特曼从小到大排一排，最大的站最后！',''],'task_classify2':['小熊的小任务：红色多的奥特曼站这边，蓝色多的站那边！',''],'task_memory2':['小熊的小任务：摆三个奥特曼，闭上眼睛，请爸爸妈妈拿走一个。哪个不见了？',''],
 'task_pattern2':['小熊的小任务：奥特曼、小怪兽、奥特曼、小怪兽，下一个该谁了？',''],'task_number2':['小熊的小任务：给每个奥特曼配一个小怪兽，够不够？数一数有几个！',''],'task_spatial2':['小熊的小任务：把奥特曼藏在枕头下面、盒子里面，说说他在哪儿！',''],
 'task_observe2':['小熊的小任务：拿一个奥特曼看一看，他身上有什么颜色？家里还有什么是这个颜色？',''],'task_logic2':['小熊的小任务：奥特曼困了要睡觉，他需要什么？给他找一块小被子吧！',''],'task_guests2':['小熊的小任务：请奥特曼和小怪兽来做客，给它们分好吃的，再哄它们睡觉。谁大？谁睡大床？',''],
 // 👆 操作帮助
 'help_drag':['按住它，拖过去。',''],'help_tap':['看小手，点一点。',''],'help_choose':['选一个，点一点。',''],'help_home':['按住小房子，就能回家。',''],'help_rest':['再玩一会儿，小熊就要睡觉啦。',''],
 // ✨ 翻牌
 'flip_cover':['盖起来啦！',''],
 // 英文回声的词：颜色
 'w_red':['红色','Red'],'w_yellow':['黄色','Yellow'],'w_blue':['蓝色','Blue'],'w_green':['绿色','Green'],'w_pink':['粉色','Pink'],
 // 英文回声的词：形状
 'w_circle':['圆形','Circle'],'w_square':['正方形','Square'],'w_triangle':['三角形','Triangle'],'w_star':['星星','Star'],'w_heart':['爱心','Heart'],
 // 英文回声的词：动物
 'w_dog':['小狗','Dog'],'w_cat':['小猫','Cat'],'w_bunny':['小兔子','Bunny'],'w_bear':['小熊','Bear'],'w_panda':['熊猫','Panda'],'w_chick':['小鸡','Chick'],
 'w_elephant':['大象','Elephant'],'w_turtle':['乌龟','Turtle'],'w_giraffe':['长颈鹿','Giraffe'],'w_penguin':['企鹅','Penguin'],'w_crab':['螃蟹','Crab'],'w_snail':['蜗牛','Snail'],
 'w_monkey':['小猴子','Monkey'],'w_bee':['小蜜蜂','Bee'],'w_frog':['青蛙','Frog'],'w_duck':['小鸭子','Duck'],
 // 英文回声的词：大小
 'w_big':['大的','Big'],'w_small':['小的','Small'],
 // 英文回声的词：数字
 'w_one':['一','One'],'w_two':['两','Two'],'w_three':['三','Three'],'w_four':['四','Four'],'w_five':['五','Five'],
 // 英文回声的词：食物
 'w_apple':['苹果','Apple'],'w_banana':['香蕉','Banana'],'w_grapes':['葡萄','Grapes'],'w_strawberry':['草莓','Strawberry'],'w_orange':['橘子','Orange'],'w_watermelon':['西瓜','Watermelon'],
 'w_carrot':['胡萝卜','Carrot'],'w_fish':['小鱼','Fish'],'w_bone':['骨头','Bone'],'w_cookie':['饼干','Cookie'],'w_bamboo':['竹子','Bamboo'],'w_flower':['小花','Flower'],
 // 英文回声的词：常见物品
 'w_balloon':['气球','Balloon'],'w_car':['小汽车','Car'],'w_bus':['公共汽车','Bus'],'w_cup':['杯子','Cup'],'w_bowl':['碗','Bowl'],'w_bed':['小床','Bed'],
 'w_pillow':['枕头','Pillow'],'w_umbrella':['雨伞','Umbrella'],'w_scarf':['围巾','Scarf'],'w_spoon':['勺子','Spoon'],'w_soap':['肥皂','Soap'],'w_light':['电灯','Light'],
 'w_socks':['袜子','Socks'],'w_dress':['裙子','Dress'],'w_coat':['外套','Coat'],'w_sun':['太阳','Sun'],'w_moon':['月亮','Moon'],'w_butterfly':['蝴蝶','Butterfly'],
 // 版本 44（ENG-108，13 第 8 节 7.83、7.84）：核心词表里原来没有声音的 13 个词（清单在文档 22 第 4 节）
 'w_bird':['小鸟','Bird'],'w_pig':['小猪','Pig'],'w_sheep':['小羊','Sheep'],'w_hen':['母鸡','Hen'],'w_egg':['鸡蛋','Egg'],'w_corn':['玉米','Corn'],'w_cake':['蛋糕','Cake'],
 'w_ball':['皮球','Ball'],'w_tree':['大树','Tree'],'w_kite':['风筝','Kite'],'w_boots':['靴子','Boots'],'w_shell':['贝壳','Shell'],'w_hat':['帽子','Hat'],
 // 版本 56（ENG-120，S-65）：《小熊的家》5 站生活高频物品英文回声词
 'w_horse':['摇摇木马','Horse'],'w_milk':['牛奶','Milk'],'w_block':['积木','Block'],'w_book':['绘本','Book'],
 'w_robot':['机器人','Robot'],'w_bottle':['小水壶','Bottle'],'w_key':['钥匙','Key'],'w_hanky':['小手帕','Hanky']
};
const tx=k=>TEXT[k][0],TK=s=>s.split(' ').map(k=>[k,tx(k)]);

// 英文回声：词 → 中文／英文；游戏里的东西（emoji、颜色、形状、数字、小客人）怎么对到词
const WORDS=Object.keys(TEXT).filter(k=>k.startsWith('w_')).map(k=>({id:k.slice(2),zh:TEXT[k][0],en:TEXT[k][1]}));
const WMAP=Object.fromEntries(WORDS.map(w=>[w.id,w])),W_ZH=Object.fromEntries(WORDS.map(w=>[w.zh,w.id]));
const W_EMO={};Object.entries({dog:'🐶🐕',cat:'🐱',bunny:'🐰',bear:'🐻',panda:'🐼',chick:'🐥',elephant:'🐘',turtle:'🐢',giraffe:'🦒',penguin:'🐧',crab:'🦀',snail:'🐌',monkey:'🐵',bee:'🐝',frog:'🐸',duck:'🦆',
  apple:'🍎',banana:'🍌',grapes:'🍇',strawberry:'🍓',orange:'🍊',watermelon:'🍉',carrot:'🥕',fish:'🐟',bone:'🦴',cookie:'🍪',bamboo:'🎋',flower:'🌸',milk:'🥛',
  balloon:'🎈',car:'🚗',bus:'🚌',bed:'🛏',umbrella:'☂',scarf:'🧣',spoon:'🥄',soap:'🧼',light:'💡',socks:'🧦',dress:'👗',coat:'🧥',sun:'☀',moon:'🌙',butterfly:'🦋',star:'⭐',book:'📖',robot:'🤖',key:'🔑'}).forEach(([id,es])=>[...es].forEach(e=>W_EMO[e]=id));
const wE=e=>W_EMO[String(e||'').replace(/️/g,'')]||'';   // 东西（emoji）
const wC=c=>{const x=COLORS.find(k=>k.c===c||k.n===c);return x?W_ZH[x.n]:(W_ZH[c]||'')};   // 颜色（色值或中文名）
const wS=k=>['circle','square','triangle','star','heart'].includes(k)?k:'';   // 形状
const wN=n=>['','one','two','three','four','five'][n]||'';   // 数字
const wG=g=>({rabbit:'bunny',cat:'cat',dog:'dog'})[g]||'';   // 小客人
const PRAISE=TK('p1 p2 p3 p4 p5').map(x=>x[1]);

/* ================= 录我的声音：句子清单 ================= */
// 版本 31（ENG-026～028）：孩子卡住时说的 4 句操作帮助，语音和气泡同一句（v28 预览里的另外两句「点大箭头」「新的一页」已经用不上：故事页去掉了、贴纸自动贴）
const HELP_LINES=TK('help_drag help_tap help_choose help_home help_rest');   // 版本 35：加「选一个，点一点。」（选择题没动作时，ENG-075）
const HELP=Object.fromEntries(HELP_LINES);
const PHRASES=[
 {g:'夸奖和提示',items:TK('p1 p2 p3 p4 p5 retry')},
 {g:'🔍 观察力',items:TK('obs1 obs2 obs3')},
 {g:'🧺 分类',items:TK('cls2'),note:'「小猫想要红色的气球」「找到红色的圆形」这类题要说出具体颜色和形状，不能录，会用小熊的声音读。'},
 {g:'📏 比较排序',items:TK('big small seq')},
 {g:'🔁 规律',items:TK('pat')},
 {g:'🧩 空间',items:TK('hole pos_on pos_under pos_beside half')},
 {g:'🍓 数感',items:TK('more cnt1 cnt2 cnt3 enough')},
 {g:'🧠 记忆',items:TK('mem_one mem_many mem_q1 mem_q2 mem_q3')},
 {g:'💡 推理联想',items:TK('eat q_☂️ q_🧣 q_💡 q_🛏️ q_🧼 q_🥄 q_🐥 q_🦋 q_🌻 q_💧 q_🧒')},
 {g:'🎮 动手玩法',items:TK('m_sort_color m_sort_cat m_order_up m_order_down m_beads m_holes m_puzzle m_shadow m_tap m_share m_have m_flip m_feed m_conn_food m_conn_grow')},
 {g:'🏡 小熊的小客人',items:TK('g_hello g_eat g_eat2 g_eat_no g_cups g_cups_no g_beds g_beds2 g_beds_no g_hide g_hide2 g_hide_no g_who g_who2')},
 {g:'🔢 数数',items:TK('n1 n2 n3 n4 n5')},
 {g:'🌙 小任务和睡觉',items:TK('sleep task_observe task_classify task_compare task_pattern task_spatial task_number task_memory task_logic task_guests task_observe2 task_classify2 task_compare2 task_pattern2 task_spatial2 task_number2 task_memory2 task_logic2 task_guests2')},
 {g:'📖 新故事（版本 37）',items:[['p_blow','吹蜡烛啦！点一点，吹灭蜡烛。'],['p_hbd','祝你生日快乐！'],['p_snap','咔嚓！'],['p_flag_no','看看前面的颜色哦'],['p_gift_no','看看影子的样子哦'],['p_guess_no','不在这里哦，再想一想'],['qb_shell_no','看看桶上的牌子哦'],['qb_castle_no','再比一比大小哦'],['qb_print_no','看看脚印的样子哦'],['qp_gold','小松鼠送你一颗金松果！'],['qp_map_no','看看画能不能接上哦'],['qp_cone_no','这是小石头哦'],['qp_creek_no','看看前面的颜色哦'],['qp_home_no','它住在哪里呢？再想一想'],['qn_sandw_no','看看样子，下一层是什么？'],['qn_skew_no','看看前面是什么水果哦'],['qn_pack_no','这是吃的，还是玩的？'],['qn_switch','现在换过来，能吃的装进野餐篮，好玩的装进小推车！'],['qn_color_no','看看颜色哦，红色的放红篮子，黄色的放黄推车。'],['qn_perseverate_toy','这是好玩的玩具哦，要装进小推车！'],['qn_perseverate_food','这是好吃的食物哦，要装进野餐篮！'],['qn_tidy_no','这不是我们带来的哦'],['qf_beep','嘟嘟，走不通，倒回去。'],['qf_mom_no','它的妈妈是谁呢？看一看'],['qf_pen_no','看看圈里站着谁哦'],['qh_go','变身！'],['qh_each','一人一把！'],['qh_suit_no','看看披风的颜色哦'],['qh_bridge_no','看看前面的颜色哦'],['qh_ladder_no','再比一比长短哦'],['qh_umb_has','它已经有伞啦'],['task_beach','小熊的小任务：洗澡或玩沙时，拿大小不同的杯子从大到小叠起来；在湿沙地上踩个脚印，猜猜是谁的；回家把鞋子一双一双摆好。'],['task_park','小熊的小任务：把 3 样小玩具藏在靠枕后面、只露一点点，让孩子找出来；把一张旧卡片撕成 2～3 块再一起拼好；去公园时找一找鸟窝，说说小鸟住哪、小鱼住哪。'],['task_picnic','小熊的小任务：照着你做的样子，让孩子叠一个三明治（面包、奶酪、面包）；水果按「草莓、香蕉、草莓、香蕉」串起来；出门回来前一起检查：我们带来的都带走了吗？'],['task_farm','小熊的小任务：看动物绘本时问问：小羊的妈妈是谁？买菜前说好要买两样，让孩子记住，到了帮忙拿；在纸上画一条有岔路的小路，让孩子用玩具车开回家。'],['task_hero','小熊的小任务：用一条毛巾当披风，和孩子一起喊「变身」，披上以后去帮一个小忙：把鞋子一双一双摆好，或者把玩具送回家。拿出奥特曼玩具问问：他是什么颜色的？家里还有什么东西是这个颜色？'],['task_party','小熊的小任务：给一个娃娃过生日：用积木当蛋糕，插几根筷子当蜡烛，和孩子一起数 1、2、3，再「呼」地吹灭；然后把娃娃们从小到大排好，拍一张合照。'],['task_bearhome','小熊的小任务：和孩子一起把穿过的衣服折好放进衣柜，或者把散落的玩具收回玩具箱。']]},   // 版本 37：6 个新故事里会说的提示、小任务，家长也能录（原句写在各个故事的代码里，tests/phrasecheck.py 核对一致）
 {g:'🏡 小熊的家（版本 53）',items:[['bh_bed','小熊起床啦！找出要穿的，给小熊穿上吧。'],['bh_living','客厅乱糟糟啦！找出散落的玩具，收进玩具筐。'],['bh_kitchen','小熊饿啦！把早餐要用的东西，放进盘子里吧。'],['bh_play','玩好啦！把积木放回地毯，把绘本放回书架吧。'],['bh_door','准备出门啦！穿好要穿的，把东西装进小书包吧。'],['bh_slip_no','拖鞋留在家里，出门不用带哦。']]},
 {g:'👆 操作帮助',items:TK('help_drag help_tap help_choose help_home help_rest')},
 {g:'✨ 翻牌',items:TK('flip_cover')}
];
const PHRASE_TOTAL=PHRASES.reduce((n,g)=>n+g.items.length,0);

/* ================= 设置与进度 ================= */
const defaultSettings=()=>({voicePack:'e2',echo:true,diff:'auto',voice:true,rounds:6,sfx:70,music:false,rate:.9,voiceName:'',mute:false,lvSet:{},focus:[],kidName:'',dayLimit:12,extra:null});
let S=Object.assign(defaultSettings(),store.get('xxs-settings',{}));
function blankP(){const p={};DOMAINS.forEach(d=>p[d.id]={lv:1,hist:{1:[],2:[],3:[]},mastered:[false,false,false],last:0,plays:0});return p}
let P=Object.assign(blankP(),store.get('xxs-progress',{}));
// 版本 19：「全局难度」并进课程表——旧的全局难度转成每种能力各自固定
function migrateDiff(){if(S.diff&&S.diff!=='auto'){S.lvSet=S.lvSet||{};DOMAINS.forEach(d=>{if(!S.lvSet[d.id])S.lvSet[d.id]=+S.diff});S.diff='auto';store.set('xxs-settings',S);return true}return false}
migrateDiff();
const autoOf=id=>!(S.lvSet&&S.lvSet[id])&&S.diff==='auto';   // 这种能力是不是「自动」
const saveS=q=>{store.set('xxs-settings',S);if(!q){bumpSettings();markDirty()}},saveP=q=>{store.set('xxs-progress',P);if(!q)markDirty()};
const stars=id=>P[id].mastered.filter(Boolean).length;
function levelFor(id){
  if(S.lvSet&&S.lvSet[id])return S.lvSet[id];
  if(S.diff!=='auto')return +S.diff;
  return Math.max(1,P[id].lv-((G.drop&&G.drop[id])||0));
}

