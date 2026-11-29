/* ===================== 版本 43：英文模式扩到七个故事（ENG-096，13 第 8 节 7.73，S-46） =====================
   家长中心一个开关，默认关，只存在这台设备上，不同步。小客人、海边、公园、野餐、农场、生日派对、小熊英雄，
   版本 44（ENG-108）起：每个故事第 1 局中文、第 2 局英文，之后轮着来（enNext），不再是「满 2 次以后一直英文」。
   英文那一局从首页邀请到结尾都是英文，中途不换语言。练一练仍是中文。
   难度仍走课程表。首页难度条从版本 44 起收到家长中心。已定的短句不改；同一种题同一句。新句子仍不超过 6 个词，声音仍是 F1 Ana（es1）。
   礼物「小花」「草莓」「大星星」和数数用 en1。英文站不升级；答题记录多一个 en。没有这个字段的旧记录仍算中文。成长报告不单列英文。 */
window.__ensaid=[];window.__enmiss=[];
const EN_TXT={
  praise1:'Yay!',praise2:'Good job!',praise3:'You did it!',try:'Try again!',
  help_drag:'Hold it. Drag it.',help_tap:'Look. Tap it.',help_home:'Hold the house to go home.',help_rest:'One more, then sleep time.',
  resume_home:"Let's keep playing! Tap it.",resume_story:"Let's keep going!",fun_day:'What a fun day!',sleep:'Bear is sleepy. See you tomorrow!',
  home_invite:'Knock, knock! Tap it.',intro:"Friends are here! Let's play.",
  outro_parents:'Mommy Bunny, Daddy Cat and Mommy Dog are here!',outro_bye:'Thank you! Bye-bye!',
  hello:'Tap them. Say hello!',hi_rabbit:"Hi! I'm Bunny.",hi_cat:"Hi! I'm Cat.",hi_dog:"Hi! I'm Dog.",
  eat:'Lunch time! Feed your friends.',eat2:'Lunch time! Two for each.',cups:'Cups! Find the same color.',
  beds:'Nap time! Big bed, small bed.',beds2:'Nap time! Beds and pillows.',
  hide_look:'Look! Someone will hide.',hide_look2:'Look! Two will hide.',hide_who:'Who is gone? Tap it.',hide_who2:'Who is gone? Find two.',
  invite_picnic:'Picnic day! Tap it.',intro_picnic:'Sunny day! Picnic time!',outro_picnic:'Picnic time! Yummy, yummy!',
  invite_park:'Treasure hunt! Tap it.',intro_park:"Let's find the treasure!",outro_park:'We found the treasure!',
  invite_party:'Party time! Tap it.',intro_party:"It's Bunny's birthday!",outro_party:'The party is ready! Thank you!',
  invite_beach:'Beach day! Tap it.',intro_beach:"Let's play at the beach!",outro_beach:'Fun at the beach! Bye-bye!',
  invite_farm:'Farm day! Tap it.',intro_farm:"Let's help on the farm!",outro_farm:'All done! Good helper!',
  invite_hero:"Let's help the baby! Tap it.",intro_hero:"Don't cry. I'll help!",outro_hero:'Thank you, little hero!',
  puzzle:"Let's finish the puzzle!",order_up:'Small to big! Line them up.',order_down:'Big to small! Line them up.',
  next:'What comes next?',count:'Count with me! Tap them.',shadow_drag:'Put it on its shadow.',flip_find:'Find two the same.',
  mem_look1:'Look! Remember it.',mem_look2:'Look! Remember them.',mem_which:'Which one did you see?',cat_sort:'Sort them into the baskets.',
  nest:"Let's build a little nest.",put_on:'Put it on the chair.',put_under:'Put it under the chair.',put_beside:'Put it by the chair.',put_in:'Put it in the bucket.',
  prints:'Match the footprints.',cones:'Find the pinecones! Tap.',homes:'Take them back home.',hole:'Put them in the nests.',hole3:'Put this many pinecones.',
  gold:'A gold pinecone for you!',sandw:'Make it look the same.',kite:'Follow the string.',tidy:'Put our things in the wagon.',
  fmoms:'Take the babies to Mommy.',pens:'Put them in their pens.',drive:'Drive the tractor home.',beep:'Beep! Go back.',
  suit:'Same color as the cape.',star_tap:'All set! Tap the star!',transform:'Transform!',ladder:'Give each cat a ladder.',
  umb:'One umbrella for each cat.',umb2:'One umbrella for each.',each:'One for each!',hmom:'Take the baby to Mommy.',
  cake:'Put the candles on.',cake3:'Put on three candles.',blow:'Blow out the candles! Tap.',hbd:'Happy birthday!',snap:'Click!',
  gift_cake:'Cake!',gift_shell:'Shell!',gift_pine:'Pinecone!',gift_corn:'Corn!',
  help_choose:'Pick one. Tap it.',
  no_eat:'Not this food.',look_scarf:'Look at the scarf.',look_size:'Look at the size.',still_here:"It's still here.",
  look_sign:'Look at the sign.',look_print:'Look at the print.',look_color:'Look at the color.',look_pattern:'Look at the pattern.',
  pic_fit:'Does it fit?',its_rock:"That's a rock.",where_live:'Where does it live?',look_fruit:'Look at the fruit.',
  food_toy:'Food or a toy?',not_ours:'Not ours.',who_mom:'Who is Mommy?',who_pen:'Look in the pen.',
  verb_open:'Open!',verb_wash:'Wash, wash!',verb_yummy:'Yummy, yummy!',verb_sleep:'Sleep, sleep!',
  sort_color:'Sort them by color!',switch_rule:'Now sort food and toys!',toy_wagon:'Toys go in the wagon!',food_basket:'Food goes in the basket!',
  invite_bearhome:"Let's help Bear! Tap it.",intro_bearhome:"Let's help Bear get ready!",outro_bearhome:"All ready! Let's go play!",
  bh_bed:"Wake up! Let's get dressed.",bh_living:'Put the toys in the basket.',bh_kitchen:'Breakfast time! Fill the plate.',
  bh_play:'Clean up toys and books!',bh_door:'Get ready to go out!',bh_slip_no:'Slippers stay at home.',gift_house:'Little house!',
  look_cape:'Look at the cape.',look_long:'Which is longer?',has_umb:'It has one.',look_back:'Look at the back.',
  look_shadow:'Look at the shadow.',not_here:'Not in here.'
};
const EN_MAP={
  '今天有小客人来小熊家玩点一点它':'home_invite','今天有三位小客人来小熊家玩我们一起照顾它们吧':'intro',
  '小客人来啦点一点和它们打个招呼':'hello','你好我是小兔':'hi_rabbit','你好我是小猫':'hi_cat','你好我是小狗':'hi_dog',
  '小客人饿了把好吃的拖给爱吃它的小客人':'eat','小客人饿了每位要吃两个把好吃的拖给爱吃它的小客人':'eat2',
  '杯子乱啦把杯子送回去和围巾一样颜色':'cups','小客人困了把它们送到大小合适的床上':'beds','小客人困了把它们送到大小合适的床上再放上大小合适的枕头':'beds2',
  '先记住它们有一位小客人要躲起来啦':'hide_look','先记住它们小客人要躲起来啦':'hide_look2','谁不见了点一点它':'hide_who','谁不见了找出两位':'hide_who2',
  '兔妈妈猫爸爸狗妈妈来接小客人啦小客人说谢谢小熊谢谢你':['outro_parents','outro_bye'],
  '你真会照顾小客人':'praise3','小花':'flower',
  '今天和爸爸妈妈去海边点一点它':'invite_beach','今天小熊和爸爸妈妈去海边玩一整天':'intro_beach','海边真好玩下次再来':'outro_beach','你真会玩沙子':'praise3',
  '今天和小熊去公园寻宝吧点一点它':'invite_park','小松鼠把过冬的松果藏在公园里可是它忘了藏在哪儿啦小熊拿着藏宝图帮它找回来':'intro_park','小松鼠说谢谢小熊宝贝找到啦':'outro_park','你找得真仔细':'praise3',
  '今天和小熊一起去野餐吧点一点它':'invite_picnic','天气真好小熊约了小兔小猫小狗去草地上野餐先在家准备好吃的再拉着小推车出发':'intro_picnic','野餐真开心':'outro_picnic','你帮小熊准备得真好':'praise3',
  '今天和小熊去农场帮帮忙吧点一点它':'invite_farm','小熊到爷爷的农场帮忙爷爷开着红色拖拉机今天干的活都装上拖车最后开回谷仓':'intro_farm','爷爷说谢谢你小帮手':'outro_farm','你帮了好多忙':'praise3',
  '今天是小兔的生日点一点它':'invite_party','今天是小兔的生日我们一起帮小熊把派对办好吧':'intro_party','小兔说谢谢大家今天真开心':'outro_party','你真会办派对':'praise3',
  '小怪兽宝宝在哭鼻子我们去帮帮它点一点它':'invite_hero','小怪兽宝宝和妈妈走散了在小熊家门口哭鼻子小熊说别怕我来帮你':'intro_hero','怪兽妈妈说谢谢你小熊英雄':'outro_hero','你真是个小英雄':'praise3',
  '今天帮小熊找东西吧点一点它':'invite_bearhome','今天小熊准备出门啦好多东西找不到我们帮它找一找吧':'intro_bearhome','都准备好啦出门玩去吧小熊说谢谢你':'outro_bearhome',
  '小熊起床啦找出要穿的给小熊穿上吧':'bh_bed','客厅乱糟糟啦找出散落的玩具收进玩具筐':'bh_living','小熊饿啦把早餐要用的东西放进盘子里吧':'bh_kitchen',
  '玩好啦把积木放回地毯把绘本放回书架吧':'bh_play','准备出门啦穿好要穿的把东西装进小书包吧':'bh_door','拖鞋留在家里出门不用带哦':'bh_slip_no','小木屋':'gift_house',
  '到海边啦我们来搭小窝':'nest','小铲子放进小桶里':'put_in','捡贝壳啦贝壳放进贝壳桶海星放进海星桶':'cat_sort',
  '堆沙堡啦从大到小一块一块叠上去':'order_down','沙滩上有好多脚印把它们送到自己的脚印前面':'prints','要回家啦把一样的拖鞋配成一双':'flip_find',
  '哎呀风把藏宝图吹破了把它拼好吧':'puzzle','草丛里藏着松果找到了就点一点':'cones','小熊要过小溪啦看看石头的颜色该踩哪一块点一点':'next',
  '小动物迷路啦把它们送回自己的家':'homes','到大树啦把松果放进树洞里的小窝':'hole','到大树啦小松鼠的牌子上画着几颗松果就放几颗松果':'hole3','小松鼠送你一颗金松果':'gold',
  '做三明治啦照着小熊的样子一层一层叠上去':'sandw','做三明治啦小兔的小狗的照着样子一层一层叠':'sandw','串水果串啦看看前面的水果接着串上去':'next',
  '要出发啦吃的放进野餐篮玩的放进小推车':'cat_sort','要出发啦我们先把东西按颜色分一分红色的放红篮子黄色的放黄推车':'sort_color',
  '现在换过来能吃的装进野餐篮好玩的装进小推车':'switch_rule','看看颜色哦红色的放红篮子黄色的放黄推车':'look_color',
  '这是好玩的玩具哦要装进小推车':'toy_wagon','这是好吃的食物哦要装进野餐篮':'food_basket',
  '风筝线缠在一起啦从线头开始手指顺着线滑到风筝':'kite','吃饱啦要回家了把我们带来的东西放回小推车':'tidy',
  '早上好动物宝宝跑出来啦送它们回到妈妈身边':'fmoms','鸡妈妈下蛋啦点一点把鸡蛋捡进篮子':'count','太阳下山啦小猪进猪圈小羊进羊圈':'pens',
  '活干完啦手指按住拖拉机开回谷仓':'drive','嘟嘟走不通倒回去':'beep',
  '小熊要变身啦把和披风一样颜色的面罩靴子给小熊穿上':'suit','小熊要变身啦把和披风一样颜色的面罩靴子手套给小熊穿上':'suit',
  '穿好啦点一点星星变身':'star_tap','变身':'transform','要过小河啦小桥缺了几块板看看颜色接着铺上去':'next','小猫爬上树下不来啦给每只小猫搭一把梯子':'ladder',
  '下雨啦给每只小猫撑一把小伞':'umb','下雨啦给小猫和小怪兽宝宝一人撑一把小伞':'umb2','一人一把':'each','到小怪兽山谷啦把小怪兽宝宝送到它妈妈身边':'hmom',
  '挂彩旗啦看看颜色接着挂上去':'next','小猫小狗送礼物来啦看看盒盖上的影子把礼物装进去':'shadow_drag','小熊变魔术啦先看好礼物藏进哪个盒子':'mem_look2',
  '蛋糕来啦把蜡烛插到蛋糕上':'cake','蛋糕来啦插三根蜡烛':'cake3','吹蜡烛啦点一点吹灭蜡烛':'blow','祝你生日快乐':'hbd','拍照啦大家从小到大站到台阶上':'order_up','咔嚓':'snap',
  '小蛋糕':'gift_cake','大贝壳':'gift_shell','金松果':'gift_pine','大玉米':'gift_corn','草莓':'echo:strawberry','大星星':'echo:star',
  '一':'echo:one','二':'echo:two','三':'echo:three','四':'echo:four','五':'echo:five','一共两个':'echo:two','一共三个':'echo:three','一共四个':'echo:four',
  '它不爱吃这个哦':'no_eat','看看围巾的颜色哦':'look_scarf','再比一比大小哦':'look_size','它还在这里呢再想一想':'still_here','再想一想':'try','再看看哦':'try',
  '看看桶上的牌子哦':'look_sign','看看脚印的样子哦':'look_print','看看颜色哦':'look_color','看看上面的花纹哦':'look_pattern','看看画能不能接上哦':'pic_fit','这是小石头哦':'its_rock',
  '看看前面的颜色哦':'look_color','它住在哪里呢再想一想':'where_live','看看样子下一层是什么':'next','看看前面是什么水果哦':'look_fruit','这是吃的还是玩的':'food_toy','这不是我们带来的哦':'not_ours',
  '它的妈妈是谁呢看一看':'who_mom','看看圈里站着谁哦':'who_pen','看看披风的颜色哦':'look_cape','再比一比长短哦':'look_long','它已经有伞啦':'has_umb','看看背上的花纹哦':'look_back',
  '看看影子的样子哦':'look_shadow','不在这里哦再想一想':'not_here',
  '按住它拖过去':'help_drag','看小手点一点':'help_tap','点一点':'help_tap','选一个点一点':'help_choose','按住小房子就能回家':'help_home','再玩一会儿小熊就要睡觉啦':'help_rest',
  '今天玩得真开心':'fun_day','小熊困啦要去睡觉了明天再来找小熊玩吧':'sleep'
};
const EN_RE=[
  [/^我们接着玩.+吧点一点它$/,'resume_home'],[/^我们接着玩.+还有\d+站$/,'resume_story'],
  [/^(帽子|小桶|小铲子)放在椅子上面$/,'put_on'],[/^(帽子|小桶|小铲子)放在椅子下面$/,'put_under'],[/^(帽子|小桶|小铲子)放在椅子旁边$/,'put_beside'],
  [/^小熊帮爷爷拿[^和]+$/,'mem_look1'],[/^小熊帮爷爷拿.+和.+$/,'mem_look2'],
  [/^(皮球|小汽车|积木)在哪个盒子里点一点$/,'mem_which']
];
const EN_PR=new Set(['真棒','答对啦','好厉害','你好厉害','太棒了','对啦就是它']);
let enPi=0;
function enKey(t){let s=String(t||'');const n=kid();if(n)s=s.split(n).join('');s=s.replace(/[，。！？、；：～…,.!?~\s「」]/g,'');while(/^(拖一拖|点一点)./.test(s))s=s.slice(3);return s}
function enMap(t){
  const k=enKey(t);if(!k)return null;
  let id=EN_MAP[k];
  if(!id)for(const [re,v] of EN_RE){if(re.test(k)){id=v;break}}
  if(!id&&EN_PR.has(k))id=['praise1','praise2','praise3'][enPi++%3];
  return id||null;
}
function enTxt(id){return [].concat(id).map(i=>EN_TXT[i]||'').filter(Boolean).join(' ')}
function enTalk(){return !!(G&&G.en&&G.story&&EN_STORY[G.story.id]&&!(SCREEN==='play'&&G.i>=((G.story.steps&&G.story.steps.length)||0)))}
function enHome(){
  if(isEnUI()&&(SCREEN==='home'||SCREEN==='storyScr'))return true;
  if(S.enMode!==true||(SCREEN!=='home'&&SCREEN!=='storyScr'))return false;
  const st=nextStory();if(!st||!EN_STORY[st.id])return false;
  const r=resumeFor(st.id);return r?!!r.en:enNext(st);
}
function enShould(t){
  if(enTalk())return true;
  if(!enHome())return false;
  const id=enMap(t),one=Array.isArray(id)?id[0]:id;
  return one==='home_invite'||one==='intro'||one==='resume_home'||one==='resume_story'||(typeof one==='string'&&(one.indexOf('invite_')===0||one.indexOf('intro_')===0));
}
function enBody(){document.body.classList.toggle('enmode',enTalk()||enHome()||isEnUI())}
async function loadEs(){
  if(S.enMode!==true&&!isEnUI())return false;const p=ESINFO;if(!p)return false;
  if(ES&&ES.id===p.id&&(ES.idxReady||ES.loading)){if(ES.idxReady&&!ES.offlineReady)pullBin(ES);return !!ES.idxReady}
  const want=p.id;ES={id:p.id,idx:{},dec:{},buf:null,loading:true,file:'voice/'+p.file};
  try{
    const ix=await fetch('voice/'+p.index).then(r=>{if(!r.ok)throw 0;return r.json()});
    if(!ES||ES.id!==want)return false;
    ES.idx=ix;bindPack(ES,p);drawPackState();return true;
  }catch(e){if(ES&&ES.id===want){ES.loading=false;ES.failed=true}drawPackState();return false}
}
const esEl=(()=>{try{const a=new Audio();a.setAttribute('playsinline','');a.preload='auto';return a}catch(e){return null}})();
function esDone(my){if(my!==packTok)return;packSrcs=[];packPlaying=false;speaking=false;applyVol();fireSpeechEnd()}
function esElPlay(ids,my){
  if(!esEl){window.__enmiss.push(ids.join('+'));esDone(my);return}
  let i=0;
  const next=()=>{
    if(my!==packTok)return;
    if(i>=ids.length)return esDone(my);
    const id=ids[i++];
    sliceURL(ES,id).then(url=>{
      if(my!==packTok)return;
      esEl.onended=()=>{if(my===packTok)setTimeout(next,450)};
      esEl.onerror=()=>{if(my!==packTok)return;esEl.onended=esEl.onerror=null;window.__enmiss.push(id);esDone(my)};
      try{esEl.src=url;const p=esEl.play();if(p&&p.catch)p.catch(()=>{window.__enmiss.push(id);esDone(my)})}catch(e){window.__enmiss.push(id);esDone(my)}
    }).catch(()=>{if(my===packTok){window.__enmiss.push(id);esDone(my)}});
  };
  next();
}
function sayEn(ids){
  ids=[].concat(ids).filter(Boolean);if(!ids.length)return;
  window.__ensaid.push(ids.join('+'));
  if(!S.voice||S.mute)return;
  try{speechSynthesis.cancel()}catch(e){}
  if(curSrc){try{curSrc.onended=null;curSrc.stop()}catch(e){}curSrc=null}
  stopPack();const my=packTok;
  if(!(ES&&ES.idxReady&&ac&&ids.every(i=>ES.idx[i]))){window.__enmiss.push(ids.join('+'));return}   // 没有整句包就安静，不改用中文或别的声音
  packPlaying=true;speaking=true;applyVol();lastSpeech='英文整句 '+ids.join('+');
  setTimeout(()=>esDone(my),9000);
  if(ES.mode==='el'){esElPlay(ids,my);return}
  if(ac.state!=='running')ac.resume().catch(()=>{});
  Promise.all(ids.map(i=>enBuf(ES,i,.09))).then(bufs=>{   // 版本 39：整句多留 0.03 秒，Thank 的轻声开头才不会被剪掉
    if(my!==packTok)return;let at=ac.currentTime+.03;
    bufs.forEach((x,i)=>{const src=ac.createBufferSource(),g=ac.createGain();src.buffer=x.b;g.gain.value=1.4;src.connect(g);g.connect(voiceOut);src.start(at,x.off,x.dur);packSrcs.push(src);at+=x.dur+.45;
      if(i===bufs.length-1)src.onended=()=>esDone(my)});
  }).catch(e=>{if(my!==packTok)return;ES.mode='el';ES.err=String((e&&(e.name||e.message))||e);esElPlay(ids,my)});
}
const _enStop=stopPack;
stopPack=function(){_enStop();if(esEl){try{esEl.onended=esEl.onerror=null;esEl.pause()}catch(e){}}};
const _enSay=say;
say=function(t){
  if(!enShould(t))return _enSay(t);
  const id=enMap(t);
  if(id==='flower'||(typeof id==='string'&&id.indexOf('echo:')===0)){const w=id==='flower'?'flower':id.slice(5);window.__ensaid.push(w);echoWord(w,{enOnly:true});return}
  if(id)return sayEn(id);
  if(String(t||'').trim())window.__enmiss.push(String(t));
};
HOOKS.beforeSpeak.push((key,text)=>{
  if(!enTalk()||/^task_/.test(key||''))return false;   // 家长小任务仍是中文；不播家长录音
  if(key==='g_cups_no')enFlash();
  say(text);
  if(SCREEN==='play'&&G.R&&G.R.mount&&G.qShown&&HINT.tok!==token&&key===G.R.key){HINT.tok=token;const my=token;
    pWhenQuiet(()=>{if(my===token&&SCREEN==='play'&&!locked)hintGlow(hintTargets(),2000)},pEst(enTxt(enMap(text))||text)+400)}
  return true;
});
const _enPraise=praise;
praise=function(){if(!enTalk())return _enPraise();const id=['praise1','praise2','praise3'][enPi++%3];bearSay(EN_TXT[id]);sayEn(id)};
const _enBear=bearSay;
bearSay=function(text,ms){
  if(!enTalk()&&!enHome())return _enBear(text,ms);
  const s=String(text||''),m=s.match(/！([A-Za-z][A-Za-z ]*!)$/);
  if(m)return _enBear(m[1],ms);
  if(/^[A-Za-z]/.test(s))return _enBear(s,ms);
  const id=enMap(s);
  if(id==='flower'||(typeof id==='string'&&id.indexOf('echo:')===0)){const w=WMAP[id==='flower'?'flower':id.slice(5)];return _enBear(w?w.en+'!':s,ms)}
  if(id)return _enBear(enTxt(id),ms);
  if(enTalk())return;
  return _enBear(text,ms);
};
const _enDrag=echoDrag;
echoDrag=function(w){
  if(!enTalk())return _enDrag(w);
  if(!w||G.noEcho)return false;
  wordPut(w);
  if(G.R&&G.R.mech==='order-beds'&&(w==='bunny'||w==='cat'||w==='dog')){const g=GUESTS.find(x=>wG(x.k)===w);if(!g||g.sz===1)return false;w=g.sz===0?'small':'big'}   // 中间那张床只叮
  return echoWord(w,{enOnly:true});   // 每放对一个都说；同一个词不重复
};
function enFlash(){document.querySelectorAll('#choices .guest').forEach(g=>{const c=(g.style.getPropertyValue('--gc')||'').trim();if(!c)return;
  g.querySelectorAll('svg path[fill="'+c+'"]').forEach(s=>{s.classList.remove('enflash');void s.getBBox();s.classList.add('enflash')})})}
const enObs=new MutationObserver(ms=>{if(!enTalk())return;ms.forEach(m=>{
  if(m.type==='childList')m.addedNodes.forEach(n=>{const gh=n.querySelector&&(n.matches&&n.matches('.ghide')?n:n.querySelector('.ghide'));if(gh&&!gh.enhop){gh.enhop=1;const my=token;
    gh.querySelectorAll('.guest').forEach((g,i)=>setTimeout(()=>{if(my!==token)return;g.classList.remove('enhop');void g.offsetWidth;g.classList.add('enhop')},500+i*1000))}});
  if(m.type==='attributes'){const g=m.target;if(!g.classList||!g.classList.contains('gone')||g.enwalk||!g.closest||!g.closest('.ghide'))return;
    const bush=g.closest('.ghide').querySelector('.bush');if(!bush||!g.animate)return;
    g.enwalk=1;g.style.transition='none';g.classList.remove('gone');
    const a=g.getBoundingClientRect(),b=bush.getBoundingClientRect(),dx=(b.left+b.width/2)-(a.left+a.width/2),dy=(b.top+b.height*.6)-(a.top+a.height/2);
    const k=[...g.parentElement.querySelectorAll('.guest')].filter(x=>x.enwalk).length-1;
    const an=g.animate([{transform:'none',opacity:1},{transform:'translate('+dx*.5+'px,'+(dy*.5-12)+'px)',opacity:1,offset:.35},{transform:'translate('+dx*.85+'px,'+(dy*.85)+'px) scale(.85)',opacity:1,offset:.75},{transform:'translate('+dx+'px,'+dy+'px) scale(.6)',opacity:0}],{duration:1400,delay:k*450,easing:'ease-in-out',fill:'forwards'});
    an.onfinish=()=>{g.classList.add('gone');an.cancel();requestAnimationFrame(()=>{g.style.transition='';g.enwalk=0})}}
})});
enObs.observe(document.getElementById('choices')||document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
HOOKS.afterShow.push(()=>{enBody()});
window.__enmap=enMap;
window.__en=()=>({on:S.enMode===true,lang:isEnUI()?'en':'zh',round:!!(G&&G.en),talk:enTalk(),home:enHome(),said:window.__ensaid.slice(),miss:window.__enmiss.slice()});

/* ===================== 全站中英双语（ZH / EN UI） ===================== */
let qLang=(/[?&]lang=(en|zh)(?:&|$)/i.exec(location.search)||[])[1]?.toLowerCase()||'';
function isEnUI(){
  const l=qLang||S.lang||'';
  if(l==='en')return true;
  if(l==='zh')return false;
  return !/^zh/i.test(navigator.language||'zh');
}
const EN_STORY_META={
  guests:{title:"Bear's Little Guests",intro:"Three little friends are visiting Bear! Let's take care of them.",outro:"Mommy Bunny, Daddy Cat and Mommy Dog are here! Bye-bye!"},
  picnic:{title:"Bear's Picnic",intro:"Sunny day! Bear is going on a picnic with friends. Let's pack up!",outro:"Picnic time! Yummy, yummy!"},
  park:{title:"Treasure Hunt",intro:"Little Squirrel hid pinecones in the park! Let's help Bear find them.",outro:"We found the treasure! Squirrel says thank you!"},
  party:{title:"Bunny's Birthday",intro:"It's Bunny's birthday! Let's help Bear get the party ready.",outro:"The party is ready! Bunny says thank you!"},
  beach:{title:"Beach Day",intro:"Bear is going to the beach with Mom and Dad!",outro:"Fun at the beach! Bye-bye!"},
  farm:{title:"Farm Helper",intro:"Bear is helping on Grandpa's farm! Let's load the tractor.",outro:"All done! Grandpa says good helper!"},
  hero:{title:"Hero Bear",intro:"Little Monster got lost! Bear says: Don't cry, I'll help!",outro:"Thank you, little hero!"},
  bearhome:{title:"Bear's Home",intro:"Bear is getting ready to go out! Let's help find everything.",outro:"All ready! Let's go play!"}
};
const EN_DOMAINS={
  observe:{name:'Observation',what:'Look closely to spot differences and shapes',levels:['Find the target','Spot small details','Multi-clue search'],life:'Play "I spy something red..." on walks or ask "Where is the cat hiding?"'},
  classify:{name:'Sorting',what:'Group by color, category, or two rules',levels:['Sort by color','Sort by category','Switch rules'],life:'Sort toys into bins by color or type when tidying up'},
  compare:{name:'Comparing',what:'Compare sizes and line up in order',levels:['Big & small pairs','Three-size match','Order by size'],life:'Nest bowls by size or compare shoes in the family'},
  pattern:{name:'Patterns',what:'Spot repeating patterns and guess next',levels:['AB pattern','AAB / ABB pattern','ABC pattern'],life:'Make "red-yellow-red-yellow" block rows or clap-stomp rhythms'},
  spatial:{name:'Spatial',what:'Shapes, positions, and puzzle pieces',levels:['Shape matching','On / under / beside','Multi-piece puzzles'],life:'Play with shape sorters and 2-4 piece puzzles'},
  number:{name:'Counting',what:'More & fewer, counting, one-to-one',levels:['One-to-one sharing','Count 1 to 3','Exact amounts'],life:'Share fruit "one for each" and count steps on stairs'},
  memory:{name:'Memory',what:'Remember what you saw and recall it',levels:['Remember 1-2 items','Memory flip pairs','What is missing?'],life:'Hide one of 3 toys under a cloth and ask "Which one is gone?"'},
  logic:{name:'Reasoning',what:'Connections, everyday sense, and cause',levels:['Who likes what','Everyday tools','Growth & change'],life:'Ask "What do we bring when it rains?" or sprout a bean together'}
};
const ZH_SNAP=new WeakMap(),ZH_ATTR=new WeakMap();
function i18nEl(el,enVal,prop='textContent'){
  if(!el)return;
  if(!ZH_SNAP.has(el))ZH_SNAP.set(el,el[prop]);
  el[prop]=isEnUI()?enVal:ZH_SNAP.get(el);
}
function i18nAttr(el,attr,enVal){
  if(!el)return;
  let m=ZH_ATTR.get(el);if(!m){m={};ZH_ATTR.set(el,m)}
  if(!(attr in m))m[attr]=el.getAttribute(attr)||'';
  el.setAttribute(attr,isEnUI()?enVal:m[attr]);
}
function applyUILang(){
  const en=isEnUI();
  document.documentElement.lang=en?'en':'zh-CN';
  document.title=en?'Little Bear Thinking Land':'小熊思维乐园';
  const lb=$('#langBtn');
  if(lb){lb.textContent=en?'中文':'EN';lb.setAttribute('aria-label',en?'切换到中文':'Switch to English')}
  i18nEl($('#home h1'),'Little Bear Thinking Land');
  i18nAttr($('#homeBtn'),'aria-label',"Back to Bear's Home");
  i18nAttr($('#path'),'aria-label',"Bear's Stories");
  i18nEl($('#muteBadge'),'🔇 Sound muted (turn on in Parent Center)');
  i18nAttr($('#parentBtn'),'title','Parents: Hold 3s to open Parent Center');
  const pb=$('#parentBtn');
  if(pb){
    if(!ZH_SNAP.has(pb))ZH_SNAP.set(pb,pb.innerHTML);
    pb.innerHTML=en?'<span class="fill"></span>Parents (Hold 3s)':ZH_SNAP.get(pb);
  }
  i18nEl($('#stGoT'),'Go!');
  i18nAttr($('#stGo'),'aria-label','Go!');
  i18nAttr($('#replay'),'aria-label','Hear again');
  i18nEl($('#endTitle'),'Great job!');
  i18nAttr($('#endBear'),'aria-label','Bear, say it again');
  i18nEl($('#end .psum summary'),'For Parents: Round Summary');
  i18nEl($('#sleep h1'),'Bear is sleepy');
  i18nAttr($('#sleepHome'),'aria-label',"Back to Bear's Home");
  i18nEl($('#sleepPsum summary'),'For Parents: Summary, Activity & +5 Min');
  const sm=$('#sleepMore');
  if(sm){if(!ZH_SNAP.has(sm))ZH_SNAP.set(sm,sm.innerHTML);sm.innerHTML=en?'<span class="fill"></span>Parents: +5 Min (Hold 3s)':ZH_SNAP.get(sm)}
  i18nAttr($('#buddy'),'aria-label','Bear, tap to hear again');
  i18nEl($('#repTitle'),'Growth Report');
  i18nEl($('#repRange button[data-d="7"]'),'Last 7 Days');
  i18nEl($('#repRange button[data-d="30"]'),'Last 30 Days');
  i18nEl($('#repRange button[data-d="0"]'),'All Time');
  i18nEl($('#repCopy'),'Copy Text Summary');
  i18nEl($('#repClose'),'Close');
  i18nEl($('#recTitle'),'Record My Voice');
  i18nEl($('#recIntro'),'Tap Record and speak, then tap Stop (max 8s). Without Cloud Sync, clips stay on this device; with Cloud Sync, they back up to your Cloudflare.');
  i18nEl($('#wizCore'),'⭐ Record 12 Core Phrases (~3 min, Recommended)');
  i18nEl($('#wizGo'),'Record All Step-by-Step');
  i18nEl($('#wizStart > span.muted'),'Or pick individual phrases below');
  i18nEl($('#recClear'),'Delete All');
  i18nEl($('#recBack'),'Done, Back');
  const ph=$('#panel .panel-head h2');
  if(ph){if(!ZH_SNAP.has(ph))ZH_SNAP.set(ph,ph.innerHTML);ph.innerHTML=en?'Parent Center <small style="font-size:12px;color:var(--ink-soft);font-weight:500">v78</small>':ZH_SNAP.get(ph)}
  i18nAttr($('#panelClose'),'aria-label','Close Parent Center');
  i18nEl($('.ptab[data-ptab="daily"]'),'Daily');
  i18nEl($('.ptab[data-ptab="course"]'),'Course & Report');
  i18nEl($('.ptab[data-ptab="sync"]'),'Backup & Voice');
  const legends=[...document.querySelectorAll('#panel fieldset > legend')];
  const legEn=['Child & Time','Sound & Bilingual','Display & Practice','Curriculum','Cloud Sync','My Voice Recordings'];
  legends.forEach((l,i)=>{if(legEn[i])i18nEl(l,legEn[i])});
  i18nEl($('label[for="kidName"]'),"Child's Nickname");
  i18nAttr($('#kidName'),'placeholder','e.g. Mia');
  i18nEl($('label[for="dayLimit"]'),'Daily Time Limit');
  const dlOpts=[...document.querySelectorAll('#dayLimit option')];
  ['No limit','10 min','12 min','15 min','20 min'].forEach((t,i)=>i18nEl(dlOpts[i],t));
  i18nEl($('label[for="uiLang"]'),'Language');
  const ulOpts=[...document.querySelectorAll('#uiLang option')];
  ['Auto (Browser)','中文','English'].forEach((t,i)=>i18nEl(ulOpts[i],t));
  i18nEl($('label[for="voiceSel"]'),'Voice');
  i18nEl($('#tryVoice'),'Test');
  i18nEl($('label[for="rate"]'),'Speed');
  i18nEl($('label[for="sfx"]'),'SFX Volume');
  i18nEl($('#trySfx'),'Test');
  i18nEl($('#muteAll + span b'),'Mute All');
  i18nEl($('#voice + span b'),'Read Prompts Aloud');
  i18nEl($('#music + span b'),'Soft Background Music');
  i18nEl($('#echo + span b'),'English Echo');
  i18nEl($('#echo + span small'),'Say English words after Chinese matches (e.g. "Red!"). Local only.');
  i18nEl($('#enMode + span b'),'ZH/EN Alternating Mode');
  i18nEl($('#enMode + span small'),'Alternate Chinese and English rounds across all 8 stories. Local only.');
  i18nEl($('#showText + span b'),'Show Prompt Text on Screen');
  i18nEl($('#showText + span small'),'Off by default (voice + visuals). Turn on when muted or reading along.');
  i18nEl($('#r9 + span b'),'9 Rounds per Practice');
  i18nEl($('#r9 + span small'),'Default 6 rounds (stories always have 5 stops, +1 if Focus is checked).');
  i18nEl($('#openRep span b'),'View Growth Report');
  i18nEl($('#openRep span small'),'Progress, strengths, areas to practice, and curriculum tips');
  i18nEl($('#ctRec'),'Apply Recommended');
  i18nEl($('#syncNew'),'Enable Cloud Sync');
  i18nEl($('#syncJoinBtn'),'I Have a Sync Code');
  i18nEl($('#syncLink'),'Connect');
  i18nEl($('#syncJoinCancel'),'Cancel');
  i18nEl($('#syncNow'),'Sync Now');
  i18nEl($('#syncStop'),'Turn Off on This Device');
  i18nEl($('#openRec'),'Record Voice');
  i18nEl($('#panelAdv summary'),'Advanced Diagnostics & Reset');
  i18nEl($('#reset'),'Reset Progress');
  i18nEl($('#panel .actions button[type="submit"]'),'Done');
  i18nEl($('#resetDemo'),'Show Hand Guide Again');
  enBody();
}
const _origDrawHome=drawHome;
drawHome=function(){
  _origDrawHome();
  if(!isEnUI())return;
  document.querySelectorAll('#path .node').forEach(b=>{
    const m=EN_STORY_META[b.dataset.id];if(!m)return;
    const lbl=b.querySelector('.lbl');if(lbl)lbl.textContent=m.title;
    const tx=b.querySelector('.resume .tx');if(tx)tx.textContent=tx.textContent.replace('接着玩','Continue');
    const al=b.getAttribute('aria-label')||'';
    b.setAttribute('aria-label',al.startsWith('接着玩：')?'Continue: '+m.title:m.title);
  });
  const left=Math.max(0,Math.ceil(limitToday()-minutesToday()));
  $('#todayLine').textContent=S.dayLimit?(left>0?`Parents: ~${left} min left today`:"Parents: Time's up for today (hold +5 min on sleep screen)"):'';
};
const _origOpenStory=openStory;
openStory=function(st){
  _origOpenStory(st);
  if(!isEnUI()||!st)return;
  const m=EN_STORY_META[st.id];
  if(m){$('#stTitle').textContent=m.title;$('#stIntro').textContent=m.intro}
};
const _origRenderReport=renderReport;
renderReport=function(){
  _origRenderReport();
  if(!isEnUI())return;
  const D=repData(REP_DAYS),el=$('#repBody');
  const stats=el.querySelectorAll('.stat4 .stat span');
  if(stats[0])stats[0].textContent='Days Played';
  if(stats[1])stats[1].innerHTML='Total Minutes'+(D.sessions?`<br>~${Math.max(1,Math.round(D.mins/D.sessions))} min/session`:'');
  if(stats[2])stats[2].textContent='Questions Done';
  if(stats[3])stats[3].textContent='First-Try Accuracy';
  const h3s=el.querySelectorAll('.rsec h3');
  if(h3s[0])h3s[0].textContent='Daily Play Time (Last 14 Days, min)';
  if(h3s[1])h3s[1].textContent=`Skills · ${REP_DAYS?'Last '+REP_DAYS+' Days':'All Time'}`;
  const notes=el.querySelectorAll('.rsec .rnote');
  if(notes[0])notes[0].textContent='Longer bars show higher first-try accuracy without hints. Lighter bars have fewer questions so far. ★ shows current level.';
  el.querySelectorAll('.dlist .drow:not(.k)').forEach((row,i)=>{
    const dom=DOMAINS[i],ed=dom&&EN_DOMAINS[dom.id];if(!ed)return;
    const dn=row.querySelector('.dname');
    if(dn){const sm=dn.querySelector('small')?.outerHTML||'';dn.innerHTML=`${E(dom.icon)} ${ed.name}${sm}`}
    const ch=row.querySelector('.chip-s');
    if(ch){
      const m={'数据还不够':'Need more data','! 需要多练':'! Practice more','↑ 进步明显':'↑ Improving','✓ 强项':'✓ Strength','稳步练习中':'On track'};
      if(m[ch.textContent])ch.textContent=m[ch.textContent];
    }
  });
  const disc=el.querySelector('.disclaim');
  if(disc)disc.textContent='This report reflects in-game practice only and is not a clinical developmental assessment. Children ages 2-4 grow at very different paces.';
  drawCourse(el.querySelector('#repCt'));
};
const _origGoSleep=goSleep;
goSleep=function(withSummary){
  _origGoSleep(withSummary);
  if(!isEnUI())return;
  const n=kid();
  $('#sleepText').textContent=`${n?n+', ':''}Bear is sleepy! Time for bed, see you tomorrow!`;
};
const _origDrawCourse=drawCourse;
drawCourse=function(box){
  _origDrawCourse(box);
  if(!isEnUI()||!box)return;
  box.querySelectorAll('.ct-row').forEach(row=>{
    const d=EN_DOMAINS[row.dataset.id];if(!d)return;
    const b=row.querySelector('.ct-name b');if(b)b.textContent=d.name;
    const lv=shownLv(row.dataset.id);
    const sm=row.querySelector('.ct-name small');
    if(sm){
      const mst=sm.querySelector('.mst')?.outerHTML||'';
      sm.innerHTML=`${mst}Practicing ${'★'.repeat(lv)} ${d.levels[lv-1]||''}`;
    }
    const sel=row.querySelector('.ct-lv');
    if(sel){
      ['Auto','Fixed ★','Fixed ★★','Fixed ★★★'].forEach((t,i)=>{if(sel.options[i])sel.options[i].textContent=t});
    }
    const foc=row.querySelector('.ct-foc');
    if(foc&&foc.lastChild&&foc.lastChild.nodeType===3)foc.lastChild.textContent=' Focus';
  });
};
const _origOpenPanel=openPanel;
openPanel=function(){
  _origOpenPanel();
  applyUILang();
  if(isEnUI()){
    $('#syncStop').textContent='Turn Off on This Device';
    $('#reset').textContent='Reset Progress';
  }
};
if($('#langBtn'))$('#langBtn').addEventListener('click',()=>{
  const next=isEnUI()?'zh':'en';
  qLang='';S.lang=next;
  store.set('xxs-settings',S);
  applyUILang();
  if(isEnUI()){loadEs();loadEcho()}
  if(!$('#home').hidden)drawHome();
  if(!$('#panelWrap').hidden)openPanel();
});
if($('#uiLang'))$('#uiLang').addEventListener('change',e=>{
  qLang='';S.lang=e.target.value;
  store.set('xxs-settings',S);
  applyUILang();
  if(isEnUI()){loadEs();loadEcho()}
  if(!$('#home').hidden)drawHome();
  if(!$('#panelWrap').hidden)drawCourse($('#ctable'));
});
applyUILang();
if(isEnUI()){loadEs();loadEcho()}


