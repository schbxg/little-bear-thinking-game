  else if(a==='play'){audio();playRec(it.k,true);return}
  else if(a==='next'||a==='skip'){WZ.i++;WZ.just=false}
  else if(a==='prev'){WZ.i=Math.max(0,WZ.i-1);WZ.just=false}
  else if(a==='exit'){stopRec();WZ.on=false}
  else if(a==='close'){WZ.on=false;$('#recWrap').hidden=true;drawRecCount();return}
  recMsg('');recRedraw();
}
function recMsg(t){const el=$('#recMsg');el.textContent=t||'';el.hidden=!t}
function drawRecList(){
  const box=$('#recList');box.innerHTML='';
  PHRASES.forEach(g=>{
    const h=document.createElement('h3');h.textContent=g.g;box.appendChild(h);
    if(g.note){const n=document.createElement('p');n.className='gnote';n.textContent=g.note;box.appendChild(n)}
    g.items.forEach(([k,t])=>{
      const has=!!REC[k],on=recState&&recState.key===k;
      const row=document.createElement('div');row.className='rrow';
      row.innerHTML=`<span class="txt">${t}<span class="st${has?' ok':''}">${on?'正在录音……':has?'✓ 已录':'未录'}</span></span>
        <span class="rbtns"><button type="button" class="rec${on?' on':''}" data-a="rec">${on?'■ 停止':has?'重录':'● 录音'}</button>
        <button type="button" data-a="play"${has?'':' disabled'}>▶ 试听</button>
        <button type="button" data-a="del"${has?'':' disabled'}>删除</button></span>`;
      row.querySelector('[data-a=rec]').addEventListener('click',()=>on?stopRec():startRec(k));
      row.querySelector('[data-a=play]').addEventListener('click',()=>{audio();playRec(k,true)});
      row.querySelector('[data-a=del]').addEventListener('click',async()=>{delete REC[k];delete BUF[k];if(SYNC.code)delRec(k).catch(()=>{});try{await recTx('readwrite',st=>st.delete(k))}catch(e){}recRedraw();drawRecCount()});
      box.appendChild(row);
    });
  });
}
async function startRec(key){
  if(recState)stopRec();
  recMsg('');hush();
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||!window.MediaRecorder){recMsg('这个浏览器不能录音。iPhone/iPad 请用 Safari 打开你自己的游戏网址（Cloudflare 上的那个）。');return}
  const musicWas=!!musicT;stopMusic();
  try{if(navigator.audioSession)navigator.audioSession.type='play-and-record'}catch(e){}
  let stream;
  try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}})}
  catch(e){
    try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(_){}
    if(musicWas)startMusic();
    recMsg(e&&e.name==='NotAllowedError'
      ?'没拿到麦克风权限。在 Safari 地址栏左边点「大小」（aA）图标 →「网站设置」→ 麦克风选「允许」，再点录音。在 claude.ai 上打开的游戏不能录音，请用你自己的游戏网址。'
      :'没能打开麦克风（'+(e&&e.name||'未知原因')+'），请再试一次。');
    return;
  }
  const type=['audio/mp4','audio/webm;codecs=opus','audio/webm'].find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))||'';
  let mr;try{mr=type?new MediaRecorder(stream,{mimeType:type}):new MediaRecorder(stream)}catch(e){mr=new MediaRecorder(stream)}
  const chunks=[];
  mr.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
  mr.onstop=async()=>{
    stream.getTracks().forEach(t=>t.stop());
    clearTimeout(recState&&recState.timer);recState=null;
    try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
    if(musicWas&&S.music)startMusic();
    const blob=new Blob(chunks,{type:mr.mimeType||type||'audio/mp4'});
    if(blob.size<1200){recMsg('好像没录到声音，再录一次试试。');recRedraw();return}
    const rec={buf:await blob.arrayBuffer(),type:blob.type,t:Date.now()};
    try{await decodeAB(rec.buf.slice(0))}catch(e){recMsg('这段录音没法播放，请再录一次。');recRedraw();return}
    REC[key]=rec;delete BUF[key];if(WZ.on)WZ.just=true;
    try{await recTx('readwrite',st=>st.put(rec,key))}catch(e){recMsg('录好了，但没能存到这台设备上（可能是无痕浏览模式），关掉页面后会丢失。')}
    if(SYNC.code)pushRec(key).catch(()=>{});
    try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
    recRedraw();drawRecCount();
    setTimeout(()=>{if(ac&&ac.state!=='running')ac.resume().catch(()=>{});playRec(key,true)},250);
  };
  mr.start();
  recState={key,mr,timer:setTimeout(stopRec,8000)};
  recRedraw();
}
function stopRec(){if(!recState)return;clearTimeout(recState.timer);try{if(recState.mr.state!=='inactive')recState.mr.stop()}catch(e){}}
$('#openRec').addEventListener('click',()=>{recMsg('');const n=FLAT.filter(x=>REC[x.k]).length;if(!n){WZ.on=true;WZ.intro=true}recRedraw();$('#recWrap').hidden=false});
$('#wizGo').addEventListener('click',()=>{WZ.on=true;WZ.intro=true;recMsg('');recRedraw()});
$('#recBack').addEventListener('click',()=>{stopRec();WZ.on=false;$('#recWrap').hidden=true;drawRecCount()});
let recClearArmed=false;
$('#recClear').addEventListener('click',async()=>{
  if(!recClearArmed){recClearArmed=true;$('#recClear').textContent='再点一次确认删除';return}
  recClearArmed=false;$('#recClear').textContent='全部删除';
  Object.keys(REC).forEach(k=>{delete REC[k];delete BUF[k];if(SYNC.code)delRec(k).catch(()=>{})});
  try{await recTx('readwrite',st=>st.clear())}catch(e){}
  recRedraw();drawRecCount();
});

/* ================= 按钮 ================= */
$('#stGo').addEventListener('click',()=>{audio();if(overLimit()){goSleep();return}startStory()});
$('#resetDemo').addEventListener('click',()=>{DEMO={};store.set('xxs-demo',DEMO);toast('下次遇到每种玩法会再示范一次')});
$('#bookHome').addEventListener('click',()=>{audio();show('home')});
$('#homeIc').innerHTML=UI.house;const _bookIc=$('#bookIc');if(_bookIc)_bookIc.innerHTML=UI.book;$('#stGoIc').innerHTML=UI.arrow;$('#replay').innerHTML=UI.speaker;$('#toBookIc').innerHTML=UI.book;$('#bookHomeIc').innerHTML=UI.house;$('#sleepZz').innerHTML=UI.zz;
document.body.classList.add('thA');applyText();   // 版本 30：整个游戏都用暖暖绘本画风
$('#buddy').innerHTML=BEAR_SVG;$('#endBear').innerHTML=BEAR_SVG;$('#endBear').addEventListener('click',()=>{audio();if(END_LINES.length)playEndSummary()});$('#heroBear').innerHTML=ART['🐻'];$('#sleepBear').innerHTML=ART['🐻'];
$('#buddy').addEventListener('click',()=>{bear('giggle');blip(500,900,0,.18,.08);blip(700,1200,.12,.18,.06);if(!$('#play').hidden){armIdle();replayPrompt()}});
document.addEventListener('pointerdown',()=>{if(!$('#play').hidden&&!locked){armIdle();armDemoIdle()}});
$('#replay').addEventListener('click',()=>{replayPrompt();armIdle()});
addEventListener('keydown',e=>{
  if(!$('#panelWrap').hidden||$('#play').hidden)return;
  const n=+e.key;if(n>=1&&n<=4){const b=$('#opt'+(n-1));if(b)b.click()}
});
/* 语音包要生成哪些片段：把游戏里所有会说的话列出来（供 tools/voice/harvest.py 调用，URL 带 ?voiceharvest 时才暴露）。
   新加了要说的话，记得在这里补上，然后重新生成语音包。 */
function voiceHarvest(){
  const T=new Set(),add=t=>{if(t)T.add(String(t))};
  const NAME='小名';const keepName=S.kidName;S.kidName=NAME;const who=NAME+'，';
  // 题目：每个生成器多跑几遍，把随机组合都收集到
  DOMAINS.forEach(d=>[0,1,2].forEach(l=>{
    for(let i=0;i<1500;i++){const R=GEN[d.id][l]();add(R.speech);if(R.pre)add(R.pre.speech)}
    NEW[d.id][l].forEach(f=>{for(let i=0;i<400;i++){const R=f();add(R.speech);add('拖一拖，'+R.speech)}});
  }));
  add('点一点，哪个不一样？');add('拖一拖，');add('点一点，');
  PHRASES.forEach(g=>g.items.forEach(([k,t])=>add(t)));
  Object.values(EMO_NAME).forEach(add);Object.values(SHAPE_NAME).forEach(add);
  Object.values(CNT).forEach(add);
  [1,2,3,4,5].forEach(k=>COUNT_THINGS.forEach(th=>add(`一共有${NUM[k]}个${th.n}！`)));
  ['再看看哦','再比一比哦','不是这个哦，再想一想','它已经有啦，给别的小兔吧。','再想一想～'].forEach(add);
  PRAISE.forEach(add);[`${NAME}真棒！`,`${NAME}答对啦！`,`${NAME}好厉害！`,`太棒了，${NAME}！`].forEach(add);
  STORIES.forEach(st=>{add(who+st.intro);add(st.intro);add(who+st.outro);add(st.outro);
    add(`${who}我们接着玩${st.title}吧！点一点它！`);add(`${who}${st.go||'今天和小熊去'+st.title+'吧'}！点一点它！`);
    for(let k=1;k<=6;k++)add(`${who}我们接着玩${st.title}，还有 ${k} 站！`)});
  Object.values(TASKS).forEach(t=>add('小熊的小任务：'+t));
  add('把新贴纸拖到画里吧！');add('看看你的贴纸画！点小房子，就能回小熊的家。');add(`${who}贴好啦，真漂亮！点小房子，回小熊的家接着玩吧！`);
  add(`${NAME}和爸爸妈妈真棒！`);add('和爸爸妈妈一起完成啦，真棒！');
  add(`${who}小熊困啦，要去睡觉了，明天再来找小熊玩吧！`);
  ['你好呀，我是小熊，我们一起来玩吧！','你好呀，我们一起来玩吧！','你好呀，小朋友，我们一起来找一找！','这样的速度可以吗？'].forEach(add);
  // 学完一节的总结（kidSummary 的每一种句子）
  DOMAINS.forEach(d=>{add(`${who}${KID_GAME[d.id]}游戏玩完啦！`);
    add(`你的${KID_GAME[d.id]}本领变大啦，升级了！`)});
  DID_ALL().forEach(x=>{add('你'+x+'。');add('还'+x+'。');add(x+'，')});
  add(`${who}今天玩得真开心！`);
  ['每一题你都看得很仔细，一下子就做对啦！','有几题有点难，你没有放弃，和小熊一起找到了答案，下次会更厉害！','有一题你想了好久，最后做对了，真坚持！'].forEach(add);
  for(let n=0;n<=12;n++){add(`你得到了${n}张贴纸，我们去贴起来吧！`);add(`你得到了${n}张贴纸。小熊困啦，要去睡觉了，明天再来玩吧！`)}
  guestLines().forEach(add);
  v37Lines().forEach(add);   // 版本 37：新故事（新派对、海边、公园寻宝、野餐、农场、小熊英雄）和结尾礼物名
  Object.values(P_PRAISE).forEach(add);   // 版本 31：结尾的短夸奖
  // 版本 28：返回整句 [{k: 去掉标点的 key, t: 给语音合成用的带标点的句子}]，按 key 去重
  const items=new Map();T.forEach(t=>{const k=packSegs(t).map(x=>x.seg).join('');if(k&&!items.has(k))items.set(k,packNorm(t))});
  S.kidName=keepName;
  return [...items].map(([k,t])=>({k,t})).sort((a,b)=>a.k<b.k?-1:1);
}
if(/voiceharvest/.test(location.search)){window.__voiceHarvest=voiceHarvest;window.__echoWords=()=>WORDS.map(w=>({id:w.id,zh:w.zh,en:w.en}));window.__echoVerbs=()=>Object.entries(VERB_TXT).map(([id,t])=>({k:id,t,lang:'en',id}));window.__copyTable=()=>({text:TEXT,lines:voiceHarvest()})}   // 版本 32：英文回声的词、文案表（tools/voice/harvest.py、tools/copy_table.py 用）；版本 55 加高频动词
loadPackList();   // 小熊的语音包（没有 voice/packs.json 时就用系统声音）
// iPad Safari 会无视 user-scalable=no：拦下双指缩放，免得孩子把页面放大
['gesturestart','gesturechange'].forEach(ev=>document.addEventListener(ev,e=>e.preventDefault(),{passive:false}));
document.addEventListener('touchmove',e=>{if(e.touches&&e.touches.length>1&&!e.target.closest('.panel'))e.preventDefault()},{passive:false});
/* ================= 版本 31：故事互动优化 =================
   ① ENG-064 首页：下一站更大、轻轻晃；几秒没点，小手示范点它；点图直接开始第一站（不经过故事页），故事介绍放到第一站开头。
   ② ENG-065 欢迎站：没点过的小客人轻轻晃；约 3 秒没操作，小手示范点一位；点过的停下来。
   ③ ENG-067 / 087 结尾：不再让孩子去贴贴纸，贴纸自动贴进贴纸册；结尾语音只留故事结果 + 一句短夸奖（13 第 8 节 7.2）；亲子任务收进「家长看」。
   ④ ENG-091 小房子：结尾不再放像故事按钮的圆框小图；回家按钮在话说完后轻轻跳、小手示范点一下；回到首页 0.7 秒内不响应点击（见 drawHome）。
   ⑤ ENG-068 翻牌：小熊说完题目再亮牌计时；4 张亮 4 秒、6 张 5.5 秒、8 张 6 秒（★★★ 也亮）；翻错的两张停约 1.6 秒再盖回。
   ⑥ ENG-021 到点睡觉：只说一两句短告别，小结、亲子任务、加时间收进「家长看」。 */

/* ---------- 通用：说完一句再做下一步；小手点一下 ---------- */
function pWhenQuiet(cb,est){let d=false;const go=()=>{if(!d){d=true;cb()}};
  setTimeout(()=>{if(!S.voice||S.mute){go();return}if(packPlaying)packEndCbs.push(()=>setTimeout(go,200));else{const u=curU;if(u&&speaking&&u.addEventListener)u.addEventListener('end',()=>setTimeout(go,200))}},450);
  setTimeout(go,S.voice&&!S.mute?est:900);}
const pEst=t=>900+String(t||'').length*300/(S.rate||.9);
function pSay(t,cb){if(!S.voice||S.mute){setTimeout(cb,900);return}say(t);pWhenQuiet(cb,pEst(t)+1500)}
function pTapHand(el,big){
  if(!el||!el.isConnected)return;
  el.classList.remove('p-nudge');void el.offsetWidth;el.classList.add('p-nudge');
  if(reduced||!document.body.animate)return;
  const a=el.getBoundingClientRect(),hand=document.createElement('div');hand.className='demo-hand p-hand'+(big?' big':'');hand.innerHTML=UI.hand;document.body.appendChild(hand);
  const ax=a.left+a.width/2-(big?16:0),ay=a.top+a.height*.55,H=(x,y,s)=>({transform:`translate(${x-14}px,${y-6}px) scale(${s})`,opacity:1});
  hand.animate([{...H(ax+30,ay+80,1),opacity:0},H(ax,ay,1),{...H(ax,ay,.8),offset:.4},{...H(ax,ay,1),offset:.55},{...H(ax,ay,.8),offset:.75},{...H(ax,ay,1),offset:.9},{...H(ax,ay,1),opacity:0}],{duration:2000,easing:'ease-in-out'}).onfinish=()=>hand.remove();
}
// 新句子：语音包里有这句、或家长选了系统声音时才说；小熊语音包还没有时不说（免得一句小熊声音、一句系统声音）
const packHas=t=>!!(PACK&&PACK.buf&&PACK.id===S.voicePack&&packCover(packSegs(t)));
const usePack=()=>!!(S.voice&&!S.mute&&PACK&&PACK.buf&&PACK.id===S.voicePack);
function pSayNew(k,t){if(!S.voice||S.mute)return;if(!REC[k]&&usePack()&&!packHas(t))return;speak(k,t)}

/* ---------- ENG-064 首页：下一站会动、小手示范；点图直接开始 ---------- */
let pHomeT=0,pHomeN=0;
function pArmHome(ms){clearTimeout(pHomeT);pHomeT=setTimeout(()=>{
  if(SCREEN!=='home'||!$('#panelWrap').hidden||!$('#repWrap').hidden||!$('#recWrap').hidden)return;
  const d=$('#path .node.next .disc');if(!d)return;pHomeN++;
  if(acted)greet();pTapHand(d,true);
  if(pHomeN<3)pArmHome(9000);
},ms)}
const _drawHome=drawHome;
drawHome=function(){_drawHome();pHomeN=0;pArmHome(4000)};
document.addEventListener('pointerdown',()=>{if(SCREEN==='home'&&pHomeN<3)pArmHome(9000)},true);

let P_INTRO=null;
function goStory(st){
  if(overLimit()){goSleep();return}
  STORY_NOW=st;P_INTRO=resumeFor(st.id)?null:st;   // 接着玩：直接回到上次那一站，不再放介绍
  startStory();
}
// 第一站开头：大场景图 + 小熊说故事介绍，说完自动进第一站（点一下场景图可以马上开始）
const _nextRound=nextRound;
nextRound=function(){
  if(P_INTRO&&G.story===P_INTRO&&G.i===0){const st=P_INTRO;P_INTRO=null;return pIntro(st)}
  P_INTRO=null;$('#play').classList.remove('p-introing');return _nextRound();
};
function pIntro(st){
  locked=true;const my=++token;clearIdle();$('#play').classList.add('p-introing');
  setScene(st.custom?'room':sceneOf(st));drawTray();
  $('#cue').hidden=true;$('#cue').innerHTML='';$('#ask').textContent='';
  const box=$('#choices');box.className='choices stage';
  box.innerHTML=`<button type="button" class="p-intro" aria-label="${st.title}">${thumbSVG(st)}</button>`;
  bear('wave');
  let gone=false;const go=()=>{if(gone||my!==token||SCREEN!=='play')return;gone=true;$('#play').classList.remove('p-introing');_nextRound()};
  box.querySelector('.p-intro').addEventListener('click',()=>{if(gone)return;sPop();hush();go()});
  pSay((kid()?kid()+'，':'')+st.intro,()=>setTimeout(go,300));
}

/* ---------- ENG-065 欢迎站：小客人轻轻晃，没动作就小手示范 ---------- */
const _gHelloStep=GUEST_STEPS[0][2];
GUEST_STEPS[0][2]=lv=>{const R=_gHelloStep(lv),m0=R.mount;R.mount=(box,api)=>{const h=m0(box,api);pHelloGuide(box,R);return h};return R};
function pHelloGuide(box,R){
  const my=token;let t=0,n=0;
  const left=()=>[...box.querySelectorAll('.guest.tapit:not(.done)')].sort((a,b)=>a.getBoundingClientRect().left-b.getBoundingClientRect().left);
  const arm=ms=>{clearTimeout(t);t=setTimeout(()=>{
    if(my!==token||SCREEN!=='play'||locked)return;const g=left()[0];if(!g)return;
    n++;pTapHand(g);if(n<3)arm(7000);
  },ms)};
  setTimeout(()=>{if(my!==token)return;box.querySelectorAll('.guest.tapit').forEach(el=>{el.classList.remove('arrive');if(!el.classList.contains('done'))el.classList.add('p-wig')})},1500);
  box.querySelectorAll('.guest.tapit').forEach(el=>el.addEventListener('click',()=>{el.classList.remove('p-wig','p-nudge');if(left().length)arm(5000);else clearTimeout(t)}));
  pWhenQuiet(()=>{if(my===token&&left().length===box.querySelectorAll('.guest.tapit').length)arm(3000)},pEst(R.speech)+600);
}
// 示范：欢迎站用上面的小手；午睡站第一次用小熊真的送一位（见 gBeds），原来的小手示范这一题就不再放
const _maybeDemo=maybeDemo;
maybeDemo=function(R,box){
  if(R&&R.mech==='tap-hello'){G.mg=null;G.mbox=box;return}
  if(R&&R.mech==='order-beds'&&R.pShow){G.mg=mechGroup(R.mech);G.mbox=box;G.demoed=true;return}
  if(R&&R.mech==='flip'&&R.pPeek){   // 翻牌：小手示范、「要不要小熊帮忙」都等亮牌结束、牌盖回以后才开始计时
    G.mg='flip';G.mbox=box;if(reduced)return;const my=token;
    R.afterPeek=()=>{if(my!==token)return;armIdle();armDemoIdle();
      if((DEMO.flip||0)>=2)return;DEMO.flip=(DEMO.flip||0)+1;store.set('xxs-demo',DEMO);G.demoed=true;
      setTimeout(()=>{if(my===token)runDemo('flip',box,2)},1200)};
    clearIdle();return;
  }
  return _maybeDemo(R,box);
};

/* ---------- ENG-067 / 087 结尾：贴纸自动贴进贴纸册 ---------- */
function placeSticker(e){
  if(BOOK.placed.length>=80){BOOK.tray=BOOK.tray.concat([{id:sid(),e}]);saveBook();return null}   // 画满了：先放托盘，不挤掉已经贴好的，数据不截断
  let best=[50,60],bd=-1;
  for(let k=0;k<60;k++){const x=8+Math.random()*84,y=30+Math.random()*58;
    const d=BOOK.placed.reduce((m,p)=>Math.min(m,Math.hypot((p.x-x)*1.5,p.y-y)),1e9);if(d>bd){bd=d;best=[x,y]}}
  const it={id:sid(),e,x:+best[0].toFixed(1),y:+best[1].toFixed(1),u:Date.now()};
  BOOK.placed.push(it);saveBook();store.set('xxs-fresh',it.id);return it;
}
saveGot=function(){
  if(!G.got)return;const add=G.got.slice(G.saved||0).filter(Boolean);G.saved=G.got.length;
  add.forEach(e=>placeSticker(e));
};
// 贴纸册里刚贴上的那张晃一晃（打开一次后就不晃了）
const _drawBook=drawBook;
drawBook=function(){_drawBook();const f=store.get('xxs-fresh',null);if(!f)return;
  $('#bookScene').querySelectorAll('.book-st[data-from="placed"]').forEach(s=>{const p=BOOK.placed[+s.dataset.i];if(p&&p.id===f)s.classList.add('p-fresh')})};
const _openBook=openBook;
openBook=function(){_openBook();setTimeout(()=>store.set('xxs-fresh',null),300)};

/* 13 第 8 节 7.2：一局结尾孩子只听 2 句——故事结果 + 一句很短的夸奖。
   「做了什么」、升级、贴纸几句不说了；亲子小任务不自动读，和「做了什么」、升级一起收进「家长看」，家长打开才看、才听。 */
const P_PRAISE={guests:'你真会照顾小客人！',picnic:'你帮小熊准备得真好！',park:'你找得真仔细！',party:'你帮小兔布置得真好！',beach:'你看得真仔细！',farm:'你帮了好多忙！'};
const P_PRAISE_OLD='太棒了！';   // 语音包里已有。万一新夸奖句没有小熊语音（语音包没更新），用它，免得一句小熊声音、一句系统声音
function pPraise(st){const t=st&&P_PRAISE[st.id];if(!t)return P_PRAISE_OLD;return usePack()&&!packHas(t)?P_PRAISE_OLD:t}
let P_KIDLINES=[];   // 原来会对孩子说的「做了什么」、升级，放进家长区的文字里
const _kidSummary=kidSummary;
kidSummary=function(kind){const L=_kidSummary(kind);
  P_KIDLINES=L.slice(1).filter(x=>!/贴纸/.test(x));
  if(kind==='end')return [L[0],pPraise(G.story)];
  return [L[0],SLEEP_LINE()];   // ENG-021：到点睡觉也只说两句
};
const SLEEP_LINE=()=>'小熊困啦，要去睡觉了，明天再来找小熊玩吧！';
// 总结说完：不再把亲子任务弹出来、也不读；回家按钮轻轻跳，小手示范点一下（ENG-091）
playEndSummary=function(){
  clearTimeout(endIdleT);const box=$('#endTalk');
  speakSeq(END_LINES,(i,t)=>{box.textContent=t;box.classList.remove('pop');void box.offsetWidth;box.classList.add('pop');$('#endBear').classList.add('talking')},
    ()=>{$('#endBear').classList.remove('talking');box.textContent=END_LINES[END_LINES.length-1];armEndIdle();pHomeHint()});
};
/* 版本 41（ENG-089，13 第 8 节 7.64、7.65）：找规律的小任务是拍拍手时，家长打开「家长看」才放「蹦蹦的」。结尾不自动放。 */
const CLAP_PAI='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';
const CLAP_DUO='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dOfOTT9pM7M9ecrPT8zN2Wkz57WtZQ5hdRJ55Mhj+vfHQ+9K//NkxEgt9BoYAYhgAdnqZqsoUByyma+O34ttQ5cBgOYtEM/TsDgQCwTzFM22rTJmjwyVLfx/NUtVXtwVuwrZeftdkR4BDJAiFSEzKpbWEYSIhILs2/aZlFlrOLsmZ3+r+a9W8UTjq23M2rNP6clXVWw8eMmCcjmZ0THhO5ERQQgEAKLIYRZ+1FTaqUbM3T6u//NkxBMfnB4o6YIoAP9/8//pZ6ezd+ZP6TDTDSLojOjLVCEIOHDIwyFapEM6KZWkZ2NDgoYUFDBwhhQcZynMJGMKFs5BK51GjTnYQVOaYOChwgKGCCDxQhhQUFyIo1SsZBcVQsrfaemSdXdSqi+0kYh5Bcwo8UH9CgoA0BaYPmbmPpI7+U+NbX4uo9dbquol//NkxBcgq84UwchAAHWY/n146qvX+uuq5/+296meee+r+GYZAxqGvwPtmrMEgerhg7lN1Ku2nQfBAtXlrwUU9kuTLwz0aTbkFCAPGjYqSz2Pic2poppWLo6rKuXlZmqTqZWtZnuZtKgihyqxM11VStDmhFe94QbVZQEACmH1cPFR3H8bVJexFChGUkzBkOFC//NkxBchw+YMAEBQ3FyKtEKExpNsqMKjkbSUtsyl2sjnXNGvdlMLaHMhY0lC6CauBikUOT86A+HmB1fJL0uoqg7YVUohpHqaaSSiWaQOHSHiiKjoI2l0irQle6G1H1vTVY9KQ2kmLucs2lo9mKOYWta+KeU+YQoCstDeQBwJCo7DBbJ9dihyfJNCnHNEFNs6//NkxBMaY6YVYHhKPGE1i+yM315G3TRemuib8n6K1djaSVWpXq4rFREo0cRztoxUPVjCgxGdZKRimKRK8lldbDZnPmDVIo6UjuvM1quxm7aPKvMqIhnWrtRRxNBdbRpUZd0xVZQA2BMyInupNL1KvQVn/GZfB4CW0X1I1Xf5N/OHzwqfLsnXZNVodP1IKXkc//NkxCwYctYUQGhG3W9HUuQ/SSRm/yJSaHS1MxOtrkTGrnmQTmvR53ONW94zUzUWx9sUZC57Grdh6+X4MPyPDNGuoQYEjMEQgiI7m+7maRCREQrHfrm/p5RC1Nf84iZZoVO/uryEhf9/se+d755U5bluafX+lozoOR2FzJlaq+1PQOhOnkhbnuWIBuvOfnrQ//NkxE0bQpoQAHmGAUJxnKS5lukaUaX+LcNj78z3xP/uulc9lRwejl//kdgLAChCBByA8fMBMzMqqv1bG/jMyl0uqp+zNxl/y/4zMf/qv//GZmZlVVVVVWZmaMzepaqqn7M2q9WGq1dV/jff1LVmbY9mUv1WrhgI9qzolDRUNRFiKWh31Hip4kInw14dzpZR//NkxGMaspoFbGDGAFcDR6oOYVBVTEFNRTMuMTAwVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV//NkxHsAAANIAAAAAFVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVV';
let clapTok=0,clapTimers=[],clapVoices=[],clapBufs=null,clapNoise=null;
function stopClap(){
  clapTok++;
  clapTimers.splice(0).forEach(clearTimeout);
  clapVoices.splice(0).forEach(s=>{try{s.stop()}catch(e){}});
  clapVoices=[];
  if(document.body)document.body.dataset.clap='';
}
function clapRaw(b64){const bin=atob(b64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);return u.buffer}
function clapLoad(){
  if(clapBufs)return Promise.resolve(clapBufs);
  return Promise.all([decodeAB(clapRaw(CLAP_PAI)),decodeAB(clapRaw(CLAP_DUO))]).then(bs=>{clapBufs={clap:bs[0],stomp:bs[1]};return clapBufs});
}
function clapNoiseBuf(){
  if(clapNoise)return clapNoise;
  const n=ac.sampleRate;clapNoise=ac.createBuffer(1,n,n);
  const ch=clapNoise.getChannelData(0);for(let i=0;i<n;i++)ch[i]=Math.random()*2-1;
  return clapNoise;
}
function clapBurst(t,dur,v,freq){
  const s=ac.currentTime+t,g=ac.createGain(),src=ac.createBufferSource(),bp=ac.createBiquadFilter();
  src.buffer=clapNoiseBuf();bp.type='bandpass';bp.frequency.value=freq;bp.Q.value=1.4;
  g.gain.setValueAtTime(0.0001,s);g.gain.linearRampToValueAtTime(v,s+.008);g.gain.exponentialRampToValueAtTime(.0008,s+dur);
  src.connect(bp);bp.connect(g);g.connect(sfxBus);src.start(s);src.stop(s+dur+.05);clapVoices.push(src);
}
function clapWood(f,t,v){
  [[1,1,.28],[4,.25,.08]].forEach(row=>{
    const s=ac.currentTime+t,g=ac.createGain(),o=ac.createOscillator();
    g.gain.setValueAtTime(0.0001,s);g.gain.linearRampToValueAtTime(v*row[1],s+.008);g.gain.exponentialRampToValueAtTime(.0008,s+row[2]);
    o.frequency.value=f*row[0];o.connect(g);g.connect(sfxBus);o.start(s);o.stop(s+row[2]+.05);clapVoices.push(o);
  });
}
function clapTone(f1,f2,t,dur,v){
  const s=ac.currentTime+t,o=ac.createOscillator(),g=ac.createGain();
  o.type='sine';o.frequency.setValueAtTime(f1,s);o.frequency.exponentialRampToValueAtTime(Math.max(40,f2),s+dur*.85);
  g.gain.setValueAtTime(0.0001,s);g.gain.linearRampToValueAtTime(v,s+.008);g.gain.exponentialRampToValueAtTime(.0008,s+dur);
  o.connect(g);g.connect(sfxBus);o.start(s);o.stop(s+dur+.05);clapVoices.push(o);
}
function playClapTask(){
  if(!S.voice||S.mute)return;
  audio();
  stopClap();
  const token=clapTok;
  document.body.dataset.clap='wait';
  clapLoad().then(bufs=>{
    if(token!==clapTok||!ac)return;
    const bpm=96,chants=4,lead=.21,events=[];
    for(let c=0;c<chants;c++){
      const base=c*8;
      [[0,'clap','拍拍手'],[.5,'clap',''],[2,'stomp','跺跺脚'],[2.5,'stomp',''],[4,'clap','拍拍手'],[4.5,'clap',''],[6,'stomp','跺跺脚'],[6.5,'stomp','']].forEach(row=>{
        events.push({t:(base+row[0])*60/bpm,kind:row[1],say:row[2]});
      });
    }
    events.forEach(ev=>{
      const when=ev.t+lead+.06;
      if(ev.kind==='clap'){clapBurst(when,.035,.28,2100);clapWood(880,when,.16)}
      else{clapTone(160,55,when,.16,.4);clapBurst(when,.03,.12,240)}
      if(ev.say){
        const src=ac.createBufferSource(),g=ac.createGain();
        src.buffer=bufs[ev.say==='拍拍手'?'clap':'stomp'];g.gain.value=1.5;
        src.connect(g);g.connect(voiceOut);src.start(ac.currentTime+ev.t);clapVoices.push(src);
      }
    });
    document.body.dataset.clap='1';
    clapTimers.push(setTimeout(()=>{if(token===clapTok)document.body.dataset.clap=''},chants*8*60/bpm*1000+500));
  }).catch(()=>{if(token!==clapTok)return;document.body.dataset.clap='';speak('task_pattern','小熊的小任务：'+TASKS.pattern)});
}
// 亲子任务卡挪进「家长看」里；家长打开时故事画面收起，小熊读任务
(()=>{const ps=$('#end .psum'),tk=$('#endTask');if(!ps||!tk)return;
  ps.querySelector('summary').textContent='家长看：这一局的小结和亲子小任务';
  const kd=document.createElement('p');kd.id='pKidDid';ps.appendChild(kd);const pw=document.createElement('p');pw.id='pWords';ps.appendChild(pw);ps.appendChild(tk);   // 版本 44（ENG-108）：今天的三个词
  ps.addEventListener('toggle',()=>{const pe=$('#pEnd');if(pe)pe.classList.toggle('fold',ps.open);
    if(!(ps.open&&SCREEN==='end'&&END_TASK)){stopClap();return}
    if(END_TASK==='pattern')playClapTask();else{stopClap();speak('task_'+END_TASK,'小熊的小任务：'+TASKS[END_TASK])}
    armEndIdle()});})();

let pEndRun=0,pSpoke=0,pShown=0;
// 版本 33（ENG-099）：家长不戴围巾、毛色比宝宝稍深；兔妈妈、狗妈妈头上戴蝴蝶结，猫爸爸戴领结和小帽子（颜色跟自己家宝宝的围巾一样）
const P_FUR={rabbit:{'#FBF3E4':'#F0E1C8'},cat:{'#E9A15B':'#D58842','#C77A39':'#B0632A'},dog:{'#E2C08D':'#CCA572','#D2A56E':'#B88A55','#9C6B44':'#845636','#FBF3E4':'#EEE1CA'}};
const pBow=(x,y,c,r=0)=>`<g transform="rotate(${r} ${x} ${y})"><path ${AOL} d="M${x} ${y} L${x-12} ${y-8} Q${x-15} ${y} ${x-12} ${y+8} Z" fill="${c}"/><path ${AOL} d="M${x} ${y} L${x+12} ${y-8} Q${x+15} ${y} ${x+12} ${y+8} Z" fill="${c}"/><circle ${AOL} cx="${x}" cy="${y}" r="3.6" fill="${c}"/></g>`;
const P_ACC={rabbit:c=>pBow(60,49,c),dog:c=>pBow(72,33,c,14),
 cat:c=>`<path ${AOL} d="M60 99 L45 91 L45 107 Z" fill="${c}"/><path ${AOL} d="M60 99 L75 91 L75 107 Z" fill="${c}"/><rect ${AOL} x="56" y="95" width="8" height="8" rx="2" fill="${c}"/>
  <ellipse ${AOL} cx="60" cy="38" rx="19" ry="4.5" fill="#6B4A36"/><path ${AOL} d="M49 37 L50 17 Q60 14 70 17 L71 37 Z" fill="#6B4A36"/><path d="M49.6 30 L70.4 30 L70.6 34.5 L49.4 34.5 Z" fill="${c}"/>`};
const pParArt=(g,size)=>{let s=GART[g.k]('P_NOSCARF').replace(/<path [^>]*fill="P_NOSCARF"\/>/g,'');
  Object.entries(P_FUR[g.k]||{}).forEach(([a,b])=>{s=s.split(a).join(b)});
  return `<span class="emo art ga" style="font-size:${size};--bd:${(-Math.random()*4.5).toFixed(2)}s"><svg viewBox="0 0 120 140" aria-hidden="true" style="overflow:visible">${s}${P_ACC[g.k](g.c)}</svg></span>`};
const pDark=c=>{const n=parseInt(c.slice(1),16),f=v=>Math.round(v*.78);return '#'+[n>>16&255,n>>8&255,n&255].map(f).map(v=>v.toString(16).padStart(2,'0')).join('')};
HOOKS.afterFinish.push(()=>{
  $('#endTitle').textContent=G.story?G.story.title:'玩完啦';
  pEndScene();
});
// 回家按钮：话说完、按钮也出来以后，轻轻跳 + 小手点一下（只一次）
function pHomeHint(){pSpoke=pEndRun;pHomeGo()}
function pHomeGo(){
  const hb=$('#pHome');if(!hb||SCREEN!=='end'||pSpoke!==pEndRun||pShown!==pEndRun||hb.classList.contains('p-bounce'))return;
  hb.classList.add('p-bounce');setTimeout(()=>{if(SCREEN==='end')pTapHand(hb,true)},600);
}
function pEndScene(){
  const run=++pEndRun,st=G.story,sticker=(G.got||[]).filter(Boolean)[0]||'';
  let box=$('#pEnd');
  if(!box){box=document.createElement('div');box.id='pEnd';box.className='p-end';$('#endTalkBox').before(box);
    const hb=document.createElement('button');hb.type='button';hb.className='big-btn icon-btn p-home';hb.id='pHome';hb.setAttribute('aria-label','回小熊的家');hb.innerHTML=`<span class="gi">${UI.house}</span>`;
    hb.addEventListener('click',()=>{audio();show('home')});$('#toBook').after(hb)}
  const guests=!!(st&&st.custom);
  box.className='p-end'+(guests?' guests':' other');
  // ENG-091：其他故事不再放圆框场景小图（和首页的故事按钮一模一样，孩子会以为能点）；背景已经是这个故事的场景
  const scene=guests?`<div class="p-row">${GUESTS.map((g,i)=>`<div class="p-pair" data-g="${g.k}" style="--i:${i}"><div class="p-kid">${gArt(g,'calc(var(--u)*var(--pk))')}</div><div class="p-par">${pParArt(g,'calc(var(--u)*var(--pp))')}</div></div>`).join('')}</div>`:'';
  box.innerHTML=`${scene}<div class="p-book" aria-hidden="true">${UI.book}</div><div class="p-st" aria-hidden="true">${sticker}</div>`;
  const hb=$('#pHome');hb.classList.add('p-wait');hb.classList.remove('p-bounce');
  const T=(ms,f)=>setTimeout(()=>{if(run===pEndRun&&SCREEN==='end')f()},ms);
  const showHome=()=>{hb.classList.remove('p-wait');pShown=run;pHomeGo()};
  const fly=()=>{
    const s=box.querySelector('.p-st'),bk=box.querySelector('.p-book');if(!s||!bk)return;
    if(reduced||!document.body.animate||!sticker){s.remove();bk.classList.add('got');return}
    s.classList.add('on');
    T(1000,()=>{const a=s.getBoundingClientRect(),b=bk.getBoundingClientRect();
      s.animate([{transform:'translate(-50%,-50%) scale(1)'},{transform:`translate(calc(-50% + ${b.left+b.width/2-(a.left+a.width/2)}px),calc(-50% + ${b.top+b.height/2-(a.top+a.height/2)}px)) scale(.3)`,opacity:.9}],{duration:1100,easing:'cubic-bezier(.5,0,.3,1)',fill:'forwards'}).onfinish=()=>{s.remove();bk.classList.remove('got');void bk.offsetWidth;bk.classList.add('got');bell(1568,0,.35,.08);bell(2093,.08,.3,.05)}});
  };
  const ps=$('#end .psum');if(ps)ps.open=false;$('#endTask').hidden=false;
  $('#pKidDid').textContent=P_KIDLINES.length?'原来结尾会对孩子说的：'+P_KIDLINES.join(''):'';
  $('#pWords').textContent=words3Text();
  if(reduced){box.classList.add('left');fly();showHome();return}
  if(guests){
    T(300,()=>box.classList.add('arrive'));        // 爸爸妈妈来接
    T(2700,()=>box.classList.add('wave'));         // 说谢谢、挥挥手
    T(5400,()=>box.classList.add('leave'));        // 一起走了
    T(7200,fly);
    T(8400,showHome);
  }else{
    T(1200,fly);
    T(3000,showHome);
  }
}

/* ---------- ENG-068 翻牌（记一记）：小熊说完题目再亮牌计时；翻错停约 1.6 秒 ---------- */
const P_PEEK={2:4000,3:5500,4:6000};
mFlip=function(pairs){return ()=>{
  const its=shuffle(ANIMALS).slice(0,pairs),cards=shuffle(its.concat(its)),ms=P_PEEK[pairs]||4000;
  const R={mech:'flip',key:'m_flip',ask:'先看一看，再翻开找一样的',speech:'先看一看，记住它们在哪里，再翻开找出一样的两张。',pPeek:ms,mount(box,api){
    box.innerHTML=`<div class="mech"><div class="flipgrid" style="--fc:${pairs===3?3:4}">${cards.map(a=>`<button type="button" class="fcard up p-peek" data-e="${a.e}"><span class="f-back"></span><span class="f-front">${E(a.e)}</span></button>`).join('')}</div></div>`;
    let open=[],matched=0,miss=0,busy=true;const my=token;
    pWhenQuiet(()=>{if(my!==token)return;
      setTimeout(()=>{if(my!==token)return;
        box.querySelectorAll('.fcard').forEach(b=>b.classList.remove('up','p-peek'));
        blip(420,200,0,.16,.07);pSayNew('flip_cover','盖起来啦！');
        setTimeout(()=>{busy=false;if(R.afterPeek)R.afterPeek()},400);
      },ms)},pEst(R.speech)+800);
    box.querySelectorAll('.fcard').forEach(b=>b.addEventListener('click',()=>{
      if(busy||locked||b.classList.contains('up'))return;
      b.classList.add('up');sPop();open.push(b);
      if(open.length<2)return;
      busy=true;const [x,y]=open;open=[];
      if(x.dataset.e===y.dataset.e){
        setTimeout(()=>{x.classList.add('got');y.classList.add('got');api.good(wE(x.dataset.e));matched++;busy=false;if(matched===pairs)api.done(box,miss<=pairs-1)},350);
      }else{
        miss++;setTimeout(()=>{x.classList.remove('up');y.classList.remove('up');busy=false;if(miss===3)speak('retry','再看看哦')},2000);   // 翻开后停约 1.6 秒再盖回（v30 约 0.6 秒）
      }
    }));
    return null;
  }};
  return R;
}};
NEW.memory=[[mFlip(2)],[mFlip(3)],[mFlip(4)]];

/* ---------- ENG-021 到点睡觉：短告别，其他收进「家长看」 ---------- */
goSleep=function(withSummary){
  show('sleep');
  const n=kid(),ps=$('#sleepPsum');if(ps)ps.open=false;
  const td=showTask('#sleepTask',G&&G.seq?[...new Set(G.seq)]:null),my=token;SLEEP_TASK=td;
  const lines=withSummary&&G.seq&&G.i>0?kidSummary('sleep'):[`${n?n+'，':''}${SLEEP_LINE()}`];
  $('#sleepSum').textContent=withSummary&&P_KIDLINES.length?'这一局对孩子没说的小结：'+P_KIDLINES.join(''):'';
  const hb=$('#sleepHome');hb.classList.add('p-wait');hb.classList.remove('p-bounce');
  speakSeq(lines,(i,t)=>{$('#sleepText').textContent=t},()=>{if(my!==token||SCREEN!=='sleep')return;$('#sleepText').textContent=lines[lines.length-1];
    hb.classList.remove('p-wait');hb.classList.add('p-bounce');setTimeout(()=>{if(SCREEN==='sleep')pTapHand(hb,true)},600)});
};
let SLEEP_TASK=null;
$('#sleepPsum').addEventListener('toggle',()=>{
  if(!($('#sleepPsum').open&&SCREEN==='sleep'&&SLEEP_TASK)){stopClap();return}
  if(SLEEP_TASK==='pattern')playClapTask();else{stopClap();speak('task_'+SLEEP_TASK,'小熊的小任务：'+TASKS[SLEEP_TASK])}
});
$('#sleepHomeIc').innerHTML=UI.house;
$('#sleepHome').addEventListener('click',()=>{audio();show('home')});
/* ================= 版本 31：计时、操作帮助、每站星星 ================= */

/* ---------- ENG-001：游戏时长只算前台真正在玩的时间，每秒存一次，刷新、被系统关掉也不丢 ----------
   记在每局的 a（毫秒，同步时只多一个字段，老设备照旧用开始到结束）；切到后台、打开家长中心/报告/录音时暂停；跨过半夜分成两段。 */
let ACT_ON=0;   // 这一段从什么时候开始算（0 = 暂停中）
/* 版本 34（ENG-102，家长 2026-10-26 定）：放下手机不玩不再计时。
   ① 计时按「最近有没有碰屏幕」算：两次触摸之间的空档最多只算 90 秒（留给听小熊说话、看画面想一想），超出的不算；
   ② 做题页约 3 分钟没人碰，小熊趴下打盹（DOZE）：停掉小熊说话和背景音乐，计时停，不说话、不加新语音；
   ③ 碰一下屏幕就回到刚才那一题（重新出这一题、小熊再说一遍；翻牌重新亮牌），唤醒的那一下不算答题点击；
   ④ 打盹时页面被关掉、刷新：走原来的「接着玩」；xxs-live 补记的时长也只算有效时间。只在做题页打盹；首页、结尾、睡觉画面、贴纸册不打盹。 */
const IDLE_CAP=90e3,DOZE_MS=180e3;
let LAST_TOUCH=Date.now(),DOZE=false;
const actPaused=()=>document.hidden||DOZE||!$('#panelWrap').hidden||!$('#repWrap').hidden||!$('#recWrap').hidden;
function actNow(){if(!ACT_ON)return G.act||0;const end=Math.min(Date.now(),LAST_TOUCH+IDLE_CAP);return (G.act||0)+Math.max(0,end-ACT_ON)}
function actSync(){
  if(!G.ts||G.logged){ACT_ON=0;return}
  const run=!actPaused()&&Date.now()-LAST_TOUCH<IDLE_CAP;
  if(run&&!ACT_ON)ACT_ON=Date.now();else if(!run&&ACT_ON){G.act=actNow();ACT_ON=0}
}
const actTouch=()=>{LAST_TOUCH=Date.now();actSync()};
document.addEventListener('pointerdown',actTouch,true);document.addEventListener('keydown',actTouch,true);
function dozeCheck(){if(!DOZE&&SCREEN==='play'&&G.R&&G.qShown&&!locked&&!G.logged&&!document.hidden&&$('#panelWrap').hidden&&$('#repWrap').hidden&&$('#recWrap').hidden&&Date.now()-LAST_TOUCH>=DOZE_MS)dozeOn()}
function dozeOn(){
  DOZE=true;actSync();++token;clearIdle();clearTimeout(demoIdleT);clearSel();
  try{stopPack()}catch(e){}hush();stopMusic();
  const d=document.createElement('div');d.id='doze';d.className='doze';d.setAttribute('role','button');d.setAttribute('aria-label','小熊在打盹，碰一下接着玩');
  d.innerHTML=`<div class="sleep-bear doze-bear" aria-hidden="true"><span class="sb">${ART['🐻']}</span><span class="zz">${$('#sleepZz').innerHTML}</span></div>`;
  d.addEventListener('click',e=>{e.stopPropagation();dozeOff()});
  document.body.appendChild(d);
}
function dozeOff(){
  const d=$('#doze');if(d)d.remove();if(!DOZE)return;DOZE=false;LAST_TOUCH=Date.now();actSync();audio();
  if(S.music&&!S.mute)startMusic();
  if(SCREEN==='play'&&G.R&&G.i<G.seq.length){locked=true;G.reuse=G.R;nextRound()}
}
function actSave(){
  if(!G.ts||G.logged||!G.seq){if(store.get('xxs-live',null))store.set('xxs-live',null);return}
  const now=Date.now();
  if(dayKey(now)!==dayKey(G.ts)){   // 跨过半夜：前一天那段先记下来，今天从 0 点重新算
    const mid=new Date(now);mid.setHours(0,0,0,0);const a=actNow(),after=Math.min(a,now-mid.getTime());
    if(G.i>0||a-after>=6e4){LOGD.s.push({s:G.ts,e:mid.getTime()-1,n:G.i||0,a:Math.round(a-after),st:G.story?G.story.id:'',lb:G.label||''});saveLog()}
    G.ts=mid.getTime();G.act=after;if(ACT_ON)ACT_ON=now;
  }
  store.set('xxs-live',{s:G.ts,a:Math.round(actNow()),n:G.i||0,st:G.story?G.story.id:'',lb:G.label||'',t:now});
}
logSession=function(n){
  if(!G.seq||!G.ts||G.logged)return;const a=Math.round(actNow());G.logged=true;ACT_ON=0;store.set('xxs-live',null);
  if(n<1&&a<6e4)return;   // 一题没做、不到 1 分钟的不记
  LOGD.s.push({s:G.ts,e:Date.now(),n,a,st:G.story?G.story.id:'',lb:G.label||''});saveLog();
};
// 上次玩到一半被刷新、被系统关掉：把那一段补记上
(()=>{const L=store.get('xxs-live',null);
  if(L&&L.s&&!LOGD.s.some(x=>x.s===L.s)&&(L.n>=1||L.a>=6e4)){LOGD.s.push({s:L.s,e:L.t||L.s+(L.a||0),n:L.n||0,a:L.a||0,st:L.st||'',lb:L.lb||''});saveLog()}
  store.set('xxs-live',null)})();
setInterval(()=>{actSync();actSave();dozeCheck()},1000);
document.addEventListener('visibilitychange',()=>{actSync();actSave()});
['#panelWrap','#repWrap','#recWrap'].forEach(id=>{const el=$(id);if(el&&window.MutationObserver)new MutationObserver(actSync).observe(el,{attributes:true,attributeFilter:['hidden']})});

/* ---------- ENG-026～028：孩子卡住时，操作帮助也用声音说（和气泡同一句）；小熊语音包里没有这句就只显示气泡，不混用系统声音 ---------- */
function helpSay(k,ms){const t=HELP[k]||k;bearSay(t,ms||2600);if(!REC[k]&&usePack()&&!packHas(t))return;speak(k,t)}

/* ---------- ENG-090：每站做完弹出三颗满星（庆祝完成，对错只在成长报告里给家长看），约 1.3 秒，不挡下一站 ---------- */
const STAR3=`<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 7 L62 36 L93 38 L69 58 L77 89 L50 72 L23 89 L31 58 L7 38 L38 36 Z" fill="#E3A93B" stroke="#4B3326" stroke-width="5" stroke-linejoin="round"/><path d="M38 40 Q44 34 50 33" fill="none" stroke="#FBF3E4" stroke-width="5" stroke-linecap="round" opacity=".8"/></svg>`;
function starBurst(){
  const old=$('#starBurst');if(old)old.remove();
  const el=document.createElement('div');el.id='starBurst';el.className='star-burst'+(reduced?' still':'');el.setAttribute('aria-hidden','true');
  el.innerHTML=[0,1,2].map(i=>`<span style="--i:${i}">${STAR3}</span>`).join('');
  document.body.appendChild(el);setTimeout(()=>el.remove(),1500);
}
const _winRound=winRound;
winRound=function(el,clean,w){if(locked)return;_winRound(el,clean,w);starBurst()};
/* ================= 版本 35：提示放进场景 =================
   ① 做题页上方「小手图标＋目标示意」一行去掉（家长打开「显示文字」也不显示），喇叭挪到右上角（CSS）。
   ② 要放的地方不再一直闪虚线框，只在三个时候亮：小熊说完题暖暖地亮两下；没动作时亮一下；拿起东西时能放的地方淡淡亮着（最近的更亮）。要拿的东西照旧轻轻晃。
   ③ 没动作时一步一步来（小熊说话时不计时，碰一下屏幕从头算；计时由 armIdle 打开、clearIdle 关掉）：
      拖放约 4 秒要拿的东西挨个跳＋要放的地方亮；约 9 秒小手拿真东西示范＋「按住它，拖过去。」；约 17 秒小熊再说一遍题目。
      选择题约 5 秒卡片挨个跳＋「选一个，点一点。」；约 14 秒再说一遍题目。去掉原来 15 秒的「要不要小熊帮忙？」和 8 秒的示范。
      小手示范每题最多一次（G.demoed）；每种玩法前 2 次的示范照旧（maybeDemo）。
   ④ 示范用真东西：拿到要放的地方、停一下、再自己回来（连线是小手拉一条虚线），不用半透明影子（runDemo → hintDemoReal）。
   ⑤ 排排队台阶见 mOrder；⑥ 选择题目标图底板见 renderQ（.cuecard）。 */
const HINT_STEPS={drag:[4000,9000,17000],choose:[5000,14000]};
function hintBox(){const b=$('#choices');return b&&b.isConnected?b:null}
function hintPieces(){const b=hintBox();if(!b)return [];return [...b.querySelectorAll('.mech .piece:not(.placed):not(.eaten),.cnode.L:not(.done),.tapit:not(.done),.fcard:not(.up):not(.got)')]}
function hintTargets(){const b=hintBox();if(!b)return [];if(b.querySelector('.conn'))return [...b.querySelectorAll('.cnode.R:not(.done)')];try{return G.tcfg?G.tcfg.targets().filter(t=>t.isConnected):[]}catch(e){return []}}
function hintCards(){const b=hintBox();return b?[...b.querySelectorAll('.card')]:[]}
function hintGlow(els,ms){els.forEach(t=>{t.classList.remove('hint-glow');void t.offsetWidth;t.classList.add('hint-glow')});setTimeout(()=>els.forEach(t=>t.classList.remove('hint-glow')),ms||1900)}
function hintHop(els,gap){els.forEach((el,i)=>setTimeout(()=>{if(!el.isConnected)return;el.classList.remove('hint-hop');void el.offsetWidth;el.classList.add('hint-hop');setTimeout(()=>el.classList.remove('hint-hop'),700)},i*(gap||160)))}
const hintQuiet=()=>!speaking&&!(typeof packPlaying!=='undefined'&&packPlaying)&&!(typeof echoBusy==='function'&&echoBusy());
function hintTick(){
  const now=Date.now(),dt=Math.min(1000,now-(HINT.lastT||now));HINT.lastT=now;
  if(!HINT.on||SCREEN!=='play'||!G.R||!G.qShown||locked||DOZE||document.hidden||!$('#panelWrap').hidden)return;
  if(!hintQuiet()||HINT.busy)return;
  HINT.idle+=dt;
  const choose=!G.R.mount,st=choose?HINT_STEPS.choose:HINT_STEPS.drag;
  if(HINT.stage<st.length&&HINT.idle>=st[HINT.stage])hintStep(choose,HINT.stage++);
}
function hintStep(choose,k){
  if(choose){
    if(k===0){hintHop(hintCards(),180);bear('wave');setTimeout(()=>{if(SCREEN==='play'&&!locked)helpSay('help_choose',2600)},120)}
    else{bear('wave');replayPrompt()}
    return;
  }
  const mg=mechGroup(G.R.mech);
  if(k===0){const ps=hintPieces();hintHop(ps.slice(0,6),160);if(mg!=='tap'&&mg!=='flip'&&mg!=='hide')setTimeout(()=>hintGlow(hintTargets(),1800),Math.min(ps.length,6)*160+150);sPop()}
  else if(k===1){if(G.demoed||mg==='hide'){HINT.idle=Math.max(HINT.idle,HINT_STEPS.drag[2]-3000);return}G.mg=mg;G.mbox=hintBox();helpDemo(mg==='tap'||mg==='flip'?'help_tap':'help_drag')}
  else{bear('wave');replayPrompt()}
}
setInterval(hintTick,250);
document.addEventListener('pointerdown',()=>{if(SCREEN!=='play')return;HINT.idle=0;HINT.stage=0;hintStopDemo()},true);
// 小熊说完题目，能放的地方亮两下（每题一次）
HOOKS.afterSpeak.push((key,text)=>{
  if(SCREEN==='play'&&G.R&&G.R.mount&&G.qShown&&HINT.tok!==token&&key===G.R.key){HINT.tok=token;const my=token;
    pWhenQuiet(()=>{if(my===token&&SCREEN==='play'&&!locked)hintGlow(hintTargets(),2000)},pEst(text)+400)}
});
// 拿起东西时，能放的地方都淡淡亮着（最近的那个由拖拽本身加 .over，更亮）
document.addEventListener('pointerdown',e=>{if(SCREEN!=='play')return;const p=e.target.closest&&e.target.closest('#choices .piece:not(.placed),#choices .cnode:not(.done)');if(!p)return;
  const ts=p.classList.contains('cnode')?[...document.querySelectorAll(p.classList.contains('L')?'#choices .cnode.R:not(.done)':'#choices .cnode.L:not(.done)')]:hintTargets();
  ts.forEach(t=>t.classList.add('hint-cand'))},true);
const hintEndDrag=()=>document.querySelectorAll('.hint-cand').forEach(t=>t.classList.remove('hint-cand'));
document.addEventListener('pointerup',()=>setTimeout(hintEndDrag,30),true);document.addEventListener('pointercancel',hintEndDrag,true);
// 小手示范用真的东西：东西被拿到要放的地方，停一下，再自己回来；连线时小手拉一条虚线
function hintStopDemo(){HINT.anims.forEach(a=>{try{a.cancel()}catch(e){}});HINT.anims=[];document.querySelectorAll('.demo-hand.hint-hand,.hint-dline').forEach(x=>x.remove());document.querySelectorAll('.hint-moving').forEach(x=>x.classList.remove('hint-moving'));HINT.busy=false}
function hintDemoReal(g,box,src,dst,times){
  bearSay(HELP.help_drag,2600);hintStopDemo();HINT.busy=true;const id=++HINT.did,my=token;
  const a=src.getBoundingClientRect(),b=(dst.querySelector('.bedsvg,.bk-body,.bin-in')||dst).getBoundingClientRect();
  const ax=a.left+a.width/2,ay=a.top+a.height/2,bx=b.left+b.width/2,by=b.top+b.height/2,dx=bx-ax,dy=by-ay,D=2900;
  const hand=document.createElement('div');hand.className='demo-hand hint-hand';hand.innerHTML=UI.hand;document.body.appendChild(hand);
  const H=(x,y,s,o=1)=>({transform:`translate(${x-14}px,${y-6}px) scale(${s})`,opacity:o});
  HINT.anims.push(hand.animate([H(ax,ay+60,1,0),{...H(ax,ay,1),offset:.12},{...H(ax,ay,.85),offset:.2},{...H(bx,by,.85),offset:.58},{...H(bx,by,1),offset:.64},{...H(bx,by,1,0),offset:.72},H(bx,by,1,0)],{duration:D,easing:'ease-in-out'}));
  if(g==='conn'){
    const wrap=box.querySelector('.conn'),svg=box.querySelector('.conn .lines');
    if(wrap&&svg){const w=wrap.getBoundingClientRect(),ln=document.createElementNS('http://www.w3.org/2000/svg','line');
      ln.setAttribute('class','hint-dline');ln.setAttribute('x1',ax-w.left);ln.setAttribute('y1',ay-w.top);ln.setAttribute('x2',bx-w.left);ln.setAttribute('y2',by-w.top);svg.appendChild(ln);
      const L=Math.hypot(dx,dy);ln.style.strokeDasharray=`${L}`;
      HINT.anims.push(ln.animate([{strokeDashoffset:L,opacity:1},{strokeDashoffset:L,opacity:1,offset:.2},{strokeDashoffset:0,opacity:1,offset:.58},{strokeDashoffset:0,opacity:1,offset:.75},{strokeDashoffset:0,opacity:0}],{duration:D,easing:'ease-in-out'}))}
  }else{
    src.classList.add('hint-moving');
    HINT.anims.push(src.animate([{transform:'translate(0,0)'},{transform:'translate(0,0)',offset:.14},{transform:'translate(0,-10px) scale(1.1)',offset:.22},{transform:`translate(${dx}px,${dy}px) scale(1.05)`,offset:.58},{transform:`translate(${dx}px,${dy}px) scale(1.05)`,offset:.72},{transform:'translate(0,0)'}],{duration:D,easing:'ease-in-out'}));
    hintGlow([dst],D);
  }
  setTimeout(()=>{if(id!==HINT.did)return;const keep=HINT.busy;hintStopDemo();if(keep&&my===token&&times>1&&!locked)setTimeout(()=>runDemo(g,box,times-1),400)},D+30);
}
const _hintShow=show;show=function(id){_hintShow(id);if(id!=='play')hintStopDemo()};
