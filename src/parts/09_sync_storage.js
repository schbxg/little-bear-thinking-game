/* ================= 贴纸册 ================= */
let BOOK=normBook(store.get('xxs-book',{placed:[],tray:[]}));
const saveBook=q=>{store.set('xxs-book',BOOK);if(!q)markDirty()};
function drawBookBadge(){const n=BOOK.tray.length,b=$('#bookBadge'),btn=$('#bookBtn');if(!b||!btn)return;b.hidden=!n;b.textContent=n>99?'99+':String(n);btn.setAttribute('aria-label','贴纸册'+(n?`，有 ${n} 张新贴纸`:''))}
function openBook(){/* 版本 38（ENG-087，13 第 8 节 7.45）：孩子打不开贴纸册。存档还在，不在这里打开。 */}
function bookAllDone(){const n=kid();say(`${n?n+'，':''}贴好啦，真漂亮！点小房子，回小熊的家接着玩吧！`)}
let BOOKCFG=null;
const BOOK_BG=`<svg class="bg" viewBox="0 0 1600 900" preserveAspectRatio="none" aria-hidden="true"><rect width="1600" height="900" fill="#D3E6EE"/><path d="M0 520 Q400 440 800 500 T1600 480 V900 H0Z" fill="#B7CFA6" stroke="#4B3326" stroke-width="3"/><path d="M0 640 Q420 590 820 640 T1600 620 V900 H0Z" fill="#8FAE83" stroke="#4B3326" stroke-width="3"/></svg><svg class="bg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><circle cx="1460" cy="120" r="56" fill="#E3A93B" stroke="#4B3326" stroke-width="3"/><path d="M200 150 q30 -26 60 0 q24 -16 46 4 q-6 14 -24 14 h-70 q-20 0 -12 -18z M900 110 q30 -26 60 0 q24 -16 46 4 q-6 14 -24 14 h-70 q-20 0 -12 -18z" fill="#FBF3E4" stroke="#4B3326" stroke-width="2.6"/><g stroke="#4B3326" stroke-width="3" stroke-linejoin="round"><rect x="120" y="420" width="34" height="200" rx="8" fill="#9C6B44"/><circle cx="137" cy="380" r="90" fill="#8FAE83"/><path d="M1240 470 L1360 380 L1480 470 Z" fill="#D9573B"/><rect x="1260" y="468" width="200" height="150" fill="#F2DDBF"/><rect x="1336" y="530" width="48" height="88" rx="6" fill="#9C6B44"/><rect x="1280" y="500" width="40" height="36" fill="#CFE0EA"/></g></svg>`;
function drawBook(){
  const sc=$('#bookScene'),tr=$('#bookTray');if(!sc.querySelector('.bg'))sc.insertAdjacentHTML('afterbegin',BOOK_BG);
  sc.querySelectorAll('.book-st').forEach(e=>e.remove());tr.innerHTML='';clearSel();
  if(!BOOKCFG){
    BOOKCFG={free:true,targets:()=>[sc],drop:(el,t,x,y)=>{
      const r=sc.getBoundingClientRect();const px=Math.min(95,Math.max(5,(x-r.left)/r.width*100)),py=Math.min(92,Math.max(8,(y-r.top)/r.height*100));
      if(el.dataset.from==='tray'){const it=BOOK.tray.splice(+el.dataset.i,1)[0];if(it){BOOK.placed.push({id:it.id,e:it.e,x:px,y:py,u:Date.now()});bell(1568,0,.4,.08);if(!BOOK.tray.length)setTimeout(bookAllDone,400)}}
      else{const p=BOOK.placed[+el.dataset.i];if(p){p.x=px;p.y=py;p.u=Date.now()}}
      saveBook();setTimeout(()=>{drawBook();drawBookBadge()},0);return 'ok'}};
    bindTarget(sc,BOOKCFG);
  }
  const placedOff=Math.max(0,BOOK.placed.length-80);
  BOOK.placed.slice(placedOff).forEach((p,k)=>{const i=placedOff+k,s=document.createElement('div');s.className='book-st';s.dataset.from='placed';s.dataset.i=i;s.textContent=p.e;s.style.left=p.x+'%';s.style.top=p.y+'%';sc.appendChild(s);bindDrag(s,BOOKCFG)});
  // 托盘只摆一排放得下的数量（最多显示 40 张），贴掉一张再补上，整页不用滚动；数据本身不截断
  const fs=parseFloat(getComputedStyle(tr).fontSize)||16,stW=Math.min(64,Math.max(40,Math.min(innerWidth,innerHeight)*.07))*1.2+10,SHOW=Math.min(40,Math.max(3,Math.floor((tr.clientWidth-28)/stW)-(BOOK.tray.length*stW>tr.clientWidth-28?1:0)));
  BOOK.tray.slice(0,SHOW).forEach((it,i)=>{const s=document.createElement('div');s.className='book-st';s.dataset.from='tray';s.dataset.i=i;s.textContent=it.e;tr.appendChild(s);bindDrag(s,BOOKCFG)});
  if(BOOK.tray.length>SHOW){const m=document.createElement('span');m.className='more';m.textContent='+'+(BOOK.tray.length-SHOW);tr.appendChild(m)}
  // 贴完了：托盘收起来，「回小熊的家」放到中间跳动
  const empty=!BOOK.tray.length;tr.hidden=empty;$('#bookHome').classList.toggle('done',empty);
}

/* ================= 游戏流程 ================= */
let G={},locked=false,token=0;
const EN_STORY={guests:1,beach:1,park:1,picnic:1,farm:1,party:1,hero:1,bearhome:1};   // 版本 43：七个故事整局英文；版本 56（ENG-120）：扩到全部八个故事。练一练不在里面
/* 版本 44（ENG-108，13 第 8 节 7.83、7.84）：中文、英文轮着来。每个故事自己数：第 1 局中文，第 2 局英文，第 3 局中文……
   难度升级后，用到这种能力的故事下一局固定中文（新玩法先用中文听懂），再接着轮。
   记在这台设备上（xxs-enlog，不同步，和英文模式开关一样）：last 是这个故事上一局走到结尾时用的语言，zh 是「下一局固定中文」。
   没有 last 的（版本 43 留下的进度）按玩过的次数算：玩过单数次，下一局英文。 */
let EN_LOG=store.get('xxs-enlog',null);if(!EN_LOG||typeof EN_LOG!=='object')EN_LOG={};EN_LOG.last=EN_LOG.last||{};EN_LOG.zh=EN_LOG.zh||{};
function enNext(st){
  if(typeof isEnUI==='function'&&isEnUI())return !!(st&&EN_STORY[st.id]);
  if(S.enMode!==true||!st||!EN_STORY[st.id])return false;
  const n=storyPlays(st);if(n<1||EN_LOG.zh[st.id])return false;
  const l=EN_LOG.last[st.id];return l?l==='zh':n%2===1;
}
function enLogEnd(){if(!G.story||!EN_STORY[G.story.id])return;EN_LOG.last[G.story.id]=G.en?'en':'zh';if(!G.zhNew)delete EN_LOG.zh[G.story.id];store.set('xxs-enlog',EN_LOG)}   // 这一局里刚升级的，下一局仍固定中文
function enLogUp(d){let hit=false;STORIES.forEach(st=>{if(!EN_STORY[st.id])return;if((st.steps||[]).some(x=>x[0]===d)){EN_LOG.zh[st.id]=1;hit=true;if(G&&G.story&&G.story.id===st.id)G.zhNew=true}});if(hit)store.set('xxs-enlog',EN_LOG)}
function startDaily(){openStory()}
function startDomain(id){if(overLimit()){goSleep();return}begin(Array(S.rounds).fill(id),DMAP[id].name)}
function begin(seq,label,story,from){
  G={seq,label,story:story||null,i:0,got:[],saved:0,stickers:shuffle(STICKERS),drop:{},hintRun:{},ups:[],played:[],marks:[],lastMech:'',ts:Date.now()};
  if(from){G.i=G.i0=from.i;G.marks=(from.got||[]).slice(0,from.i)}   // 接着玩：前面几站的标记接着显示（版本 22 起 got 里存的是每站的标记，不是贴纸）
  G.en=!!(story&&EN_STORY[story.id]&&(from?!!from.en:enNext(story)));   // 版本 44：这一局中文还是英文看 enNext（轮着来）。语言在这一局开始时定死。旧的接着玩没有 en，仍是中文。练一练没有故事，仍是中文
  drawTray();show('play');nextRound();
}
// 每拿到一张贴纸马上放进贴纸册：中途退出、被系统关掉都不会丢
function saveGot(){
  if(!G.got)return;const add=G.got.slice(G.saved||0).filter(Boolean);G.saved=G.got.length;
  if(add.length){BOOK.tray=BOOK.tray.concat(add.map(e=>({id:sid(),e})));saveBook()}
}
function drawTray(){
  const tr=$('#tray');tr.innerHTML='';if(!G.seq)return;
  G.seq.forEach((_,i)=>{const d=document.createElement('div');const mk=G.marks&&G.marks[i];d.className='slot'+(mk?' got':'')+(!mk&&i===G.i?' cur':'');d.textContent=mk||'';tr.appendChild(d)});   // 版本 30：圆点表示进度（标记文字由 CSS 收起）
}
function nextRound(){
  clearRoundCleanup();
  if(G.i>=G.seq.length)return finish();
  const id=G.seq[G.i],lv=levelFor(id),cs=G.story&&G.story.custom&&G.story.steps[G.i],R=G.reuse||(cs?cs[2](lv):makeRound(id,lv));G.reuse=null;   // 样板故事每一站有自己的玩法；版本 34（ENG-102）：打盹醒来重做同一题
  if(cs)G.lastMech=R.mech;
  setScene(cs?(['room','room','room','night','garden'][G.i]||'room'):sceneOf(G.story));drawTray();   // 版本 30：每个故事都有自己的场景（小客人仍是版本 29 的房间）
  const sl=$('#storyLine');if(G.story){sl.hidden=false;sl.textContent=`${G.story.icon} ${G.story.title} · 第 ${G.i+1} 站：${stepText(G.story,G.i,G.seq[G.i])}`}else sl.hidden=true;
  G.R=R;G.id=id;G.lv=lv;G.miss=0;G.played[G.i]={d:id,m:R.mech,lv};G.qShown=false;locked=true;const my=++token;
  G.mg=null;G.mbox=null;G.demoed=false;G.echoDone=false;G.ptaps=0;G.edrops=0;G.verb='';clearTimeout(demoIdleT);
  $('#tag').textContent=R.noRecord?'👋 热身':`${DMAP[id].icon} ${DMAP[id].name} · ${'★'.repeat(lv)}`+(R.mount?'':` ${DMAP[id].levels[lv-1]}`);   // 热身站不算成绩，不显示能力和星级
  if(R.pre){
    $('#cue').hidden=false;$('#cue').innerHTML=R.pre.cue;$('#ask').textContent=R.pre.ask;
    $('#choices').className='choices';
    $('#choices').innerHTML=`<div class="watch"><i style="animation:drain ${R.pre.ms}ms linear forwards"></i></div>`;
    setTimeout(()=>speak(R.pre.key,R.pre.speech),200);
    setTimeout(()=>{if(my===token)renderQ(R)},R.pre.ms);
  }else renderQ(R);
}
function renderQ(R){
  G.t0=Date.now();
  $('#cue').innerHTML=R.cue||'';$('#cue').hidden=!R.cue;$('#ask').textContent=R.ask;
  const box=$('#choices');box.innerHTML='';clearSel();G.hint=null;G.tcfg=null;hintStopDemo();
  $('#cue').classList.toggle('cuecard',!!R.cue);   // 版本 35（ENG-073 第 4b、4c）：选择题目标图放在浅色底板上
  if(S.dayLimit&&!G.warned&&limitToday()-minutesToday()<1.5){G.warned=true;const my=token;pWhenQuiet(()=>{if(my===token)helpSay('help_rest',2800)},pEst(R.speech)+1500)}   // 版本 31：等题目说完再说
  // 动作提示：小手图标 + 语音先说动作（拖的玩法说「拖一拖」；从拖的玩法换到选择题时说「点一点」）
  // 版本 64（ENG-138）：8 个故事模式（G.story）去掉孤立「拖一拖 / 点一点」前缀拼接，消除播报变声感；仅「练一练」老题（!G.story）保留
  const act=R.mount&&!['tap','flip','hide'].includes(mechGroup(R.mech))?'drag':'tap';
  G.verb=G.story?'':(act==='drag'?'拖一拖，':(G.lastAct==='drag'&&!R.mount?'点一点，':''));G.lastAct=act;
  document.body.dataset.mech=R.mount?mechGroup(R.mech):'choose';document.body.dataset.nopt=R.opts?R.opts.length:'';   // 版本 31：给布局用（竖屏单独排、分篮子时藏装饰）
  if(R.mount){box.className='choices stage';G.qShown=true;locked=false;G.hint=R.mount(box,mkApi(box))||null;armIdle();maybeDemo(R,box);setTimeout(()=>speak(R.key,G.verb+R.speech),250);return}
  box.className='choices n'+R.opts.length;
  R.opts.forEach((o,idx)=>{
    const b=document.createElement('button');b.className='card'+(o.cls?' '+o.cls:'');b.innerHTML=o.html;
    b.setAttribute('aria-label',o.label||('选项'+(idx+1)));b.id='opt'+idx;
    b.addEventListener('click',()=>pick(b,o));b.addEventListener('pointerenter',e=>{if(!locked&&e.pointerType==='mouse')sPop()});
    box.appendChild(b);
  });
  G.qShown=true;locked=false;armIdle();
  setTimeout(()=>speak(R.key,G.verb+R.speech),250);
}
function record(id,lv,first,t=Date.now()){
  // 英文小客人站和中文站一样记入最近对错，也会升级、降级。练一练没有英文站
  const d=P[id];const h=d.hist[lv];h.push(first?1:0);if(h.length>8)h.shift();
  d.last=t;d.plays++;
  const recent=h.slice(-6);
  if(!d.mastered[lv-1]&&recent.length>=6&&recent.reduce((a,b)=>a+b,0)>=5){
    d.mastered[lv-1]=true;
    if(autoOf(id)&&lv===d.lv&&d.lv<3){d.lv++;d.lvAt=Math.max(t,(d.lvAt||0)+1);(G.upIds=G.upIds||[]).push(id);enLogUp(id);G.ups.push(`${DMAP[id].name}升到 ${'★'.repeat(d.lv)}`);toast(`${DMAP[id].icon} ${DMAP[id].name}升级啦！`);sUp();}
    else if(lv===3||!autoOf(id)){toast(`${DMAP[id].icon} ${DMAP[id].name} ${'★'.repeat(lv)} 掌握啦！`)}
  }
  // 版本 63（ENG-137）：故事模式跨局温柔自动回退——当前 ★★/★★★ 最近 4 题有 3 题未一次做对，悄悄降回上一级（不弹窗、不批评）
  if(autoOf(id)&&lv===d.lv&&d.lv>1){
    const r4=h.slice(-4);
    if(r4.length>=4&&r4.reduce((a,b)=>a+b,0)<=1){
      d.lv--;
      d.lvAt=Math.max(t,(d.lvAt||0)+1);
      // ENG-143：清空的是统计窗口，不是成长记录；触发回退的这一题也不计入新窗口。
      const after=d.histAfter||(d.histAfter={});
      after[lv]=Math.max(t,after[lv]||0);
      after[d.lv]=Math.max(t,after[d.lv]||0);
      d.hist[lv]=[];
      d.hist[d.lv]=[];
      d.mastered[lv-1]=false;   // 清掉刚没稳住的这一级。lv 是这一题的级别，下一级的星留着
    }
  }
  // 本局连续两题需要提示：临时降一级（练一练仍生效）
  if(autoOf(id)){
    G.hintRun[id]=G.miss>=2?(G.hintRun[id]||0)+1:0;
    if(G.hintRun[id]>=2&&levelFor(id)>1){G.drop[id]=(G.drop[id]||0)+1;G.hintRun[id]=0}
  }
  saveP();
}
function pick(el,o){
  if(locked)return;
  if(o.correct){if(G.R&&G.R.key==='q_🧼')setTimeout(()=>playVerb('verb_wash'),100);winRound(el,undefined,G.R&&G.R.w)}
  else{
    G.miss++;sSoft();bear('think');bearSay('再想一想～',1600);el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake');
    speak('retry','再看看哦');
    setTimeout(()=>el.classList.add('dim'),450);
    if(G.miss>=2){const i=G.R.opts.findIndex(x=>x.correct);$('#opt'+i).classList.add('hint')}
  }
}
function winRound(el,clean,w){
  if(locked)return;locked=true;clearIdle();clearSel();
  if(el.classList&&el.classList.contains('card'))el.classList.add('right');
  wordPut(w);sGood();bear('happy');if(!echoWord(w)&&!echoBusy())praise();   // 版本 32（ENG-094）：有英文词时「红色！…Red!」代替夸奖；拖放题最后一个的英文还在说时也不再夸
  if(G.story&&!reduced){   // 版本 50：一站做完，小熊再笑一声，在场的角色再跳一下。练一练不跳。放错不走这里
    const joy=$('#choices');
    if(joy)joy.querySelectorAll('.guest,.qsq,.qpar,.qfam,.qeat,.qhen,.qh-me,.qh-baby,.qh-mom,.qbear,.qgp,.qbin').forEach(el=>{el.classList.remove('qa-hop');void el.offsetWidth;el.classList.add('qa-hop')});
    setTimeout(()=>{if(G&&G.story)bear('giggle')},450);
  }
  if(!(G.R&&G.R.noBurst)){const r=el.getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height/2)}   // 版本 36（13 第 17.2 节）：有故事结果的站不撒彩纸
  const cleanR=clean===undefined?G.miss===0:!!clean;
  if(!G.R||!G.R.noRecord)recordRound(cleanR);   // 热身站不算成绩
  // 版本 22：每站不再发贴纸，托盘里留一个这一站的小标记；走完一次（或者中途小熊睡觉）才得 1 张贴纸
  const my=token;G.marks[G.i]=(G.R&&G.R.mark)||DMAP[G.id].icon;
  const wait=ms=>new Promise(r=>setTimeout(r,ms));   // 版本 32：英文说完（再停 0.25 秒）才进下一题；没有英文时和以前一样 1.1 秒
  Promise.all([wait(1100),echoDone().then(()=>wait(250))]).then(()=>{if(my!==token)return;sDing();drawTray();G.i++;saveResume();setTimeout(()=>{if(my!==token)return;if(G.i<G.seq.length&&overLimit())toBed();else nextRound()},500)});
}
function toBed(){logSession(G.i);saveResume();if(G.i>(G.i0||0)){G.got=[G.stickers[0]];G.saved=0;saveGot()}G.done=true;goSleep(true)}   // 中途到点：做过至少一站就给 1 张
function flySticker(st,r,slotIdx,done){
  const slot=$('#tray').children[slotIdx];
  if(reduced||!slot||!document.body.animate){setTimeout(done,700);return}
  const s=slot.getBoundingClientRect();const f=document.createElement('div');f.className='flyer';f.textContent=st;
  f.style.left=(r.left+r.width/2-26)+'px';f.style.top=(r.top+r.height/2-26)+'px';document.body.appendChild(f);
  const dx=s.left+s.width/2-(r.left+r.width/2),dy=s.top+s.height/2-(r.top+r.height/2);
  f.animate([{transform:'translate(0,0) scale(.4)'},{transform:'translate(0,-40px) scale(1.6)',offset:.35},{transform:`translate(${dx}px,${dy}px) scale(.6)`}],{duration:1200,easing:'ease-in-out',fill:'forwards'}).onfinish=()=>{f.remove();done()};
}
/* ---------- 学完一节：用孩子听得懂的话总结，一句一句说，中间停一停 ---------- */
const KID_GAME={observe:'找一找',classify:'分一分',compare:'比一比',pattern:'找规律',spatial:'拼一拼',number:'数一数',memory:'记一记',logic:'想一想'};
// 版本 22：「你做了什么」按这一节真正玩过的题来说（题型 + 级别），对不上的时候用能力的通用说法
const KID_DID={observe:'睁大眼睛仔细找了找',classify:'动脑筋分了分',compare:'比了比大小',pattern:'找到了规律',spatial:'拼了拼、放了放',number:'认真数了数',memory:'记住了看过的东西',logic:'动脑筋想了想'};
const DID_CHOOSE={observe:['找到了不一样的那个','找到了不一样的那个','认出了影子是谁'],classify:['给小动物找对了气球','找出了不是一类的那个','找对了颜色和形状'],
  compare:['比出了谁大谁小','比出了谁大谁小','把排队的空位补上了'],pattern:['猜对了下一个是什么','猜对了下一个是什么','猜对了下一个是什么'],
  spatial:['找到了能放进去的形状','分清了上面、下面和旁边','找到了能拼好的那一半'],number:['比出了哪盘多','数对了盘子里有几个','找到了刚好够的那一盘'],
  memory:['记住了刚才见过的','记住了刚才见过的','找出了谁不见了'],logic:['知道了小动物爱吃什么','想到了什么时候用什么','知道了长大会变成什么']};
const DID_MECH=[[/^tap-hello/,'和小客人打了招呼'],[/^feed-guests/,'给小客人分好了饭'],[/^sort-guests/,'把杯子送回了小客人那里'],[/^order-beds/,'给小客人找到了合适的床'],[/^hide/,'找到了躲起来的小客人'],[/^shadow/,'帮小动物找到了自己的影子'],[/^sort-color/,'把一样颜色的放到了一起'],[/^sort-cat/,'把东西分进了对的篮子'],[/^order/,'帮它们排好了队'],
  [/^beads/,'把珠子按规律穿好了'],[/^holes/,'把形状送回了家'],[/^puzzle/,'把拼图拼好了'],[/^tap/,'一个一个数清楚了'],[/^share/,'给每只小兔分好了胡萝卜'],
  [/^flip/,'翻开卡片找到了一样的'],[/^feed-food/,'喂小动物吃到了最爱的东西'],[/^feed-use/,'想到了什么时候用什么'],[/^conn-food/,'给小动物连上了爱吃的东西'],[/^conn-grow/,'连出了长大会变成谁']];
function didOf(id,p){
  if(!p||p.d!==id)return KID_DID[id];
  if(/-choose$/.test(p.m))return(DID_CHOOSE[id]||[])[p.lv-1]||KID_DID[id];
  const hit=DID_MECH.find(([re])=>re.test(p.m));return hit?hit[1]:KID_DID[id];
}
const DID_ALL=()=>[...new Set([].concat(Object.values(KID_DID),...Object.values(DID_CHOOSE),DID_MECH.map(x=>x[1])))];
function kidSummary(kind){
  const n=kid(),who=n?n+'，':'',done=G.seq.slice(0,kind==='sleep'?G.i:G.seq.length),ids=[...new Set(done)];
  const mine=LOGD.r.filter(x=>x.t>=G.ts),lines=[];
  // ① 开头：故事的结局，或者是哪个小游戏
  if(kind==='end')lines.push(G.story?who+G.story.outro:`${who}${KID_GAME[ids[0]]}游戏玩完啦！`);
  else lines.push(`${who}今天玩得真开心！`);
  // ② 做了什么：说具体的事，不说能力名词
  const pl=G.played||[];   // 每一站真正出的题（接着玩时，之前几站没有记录，用通用说法）
  const did=[...new Set(ids.slice(0,3).map(id=>didOf(id,pl[done.indexOf(id)])))];
  if(did.length)lines.push('你'+(did.length>1?did.slice(0,-1).join('，')+'，还'+did[did.length-1]:did[0])+'。');
  // ③ 夸过程：仔细、坚持、不放弃
  const clean=mine.filter(x=>x.ok).length,hard=mine.filter(x=>x.x>=2).length,retry=mine.filter(x=>!x.ok).length;
  if(mine.length&&clean===mine.length)lines.push('每一题你都看得很仔细，一下子就做对啦！');
  else if(hard>=2)lines.push('有几题有点难，你没有放弃，和小熊一起找到了答案，下次会更厉害！');
  else if(retry)lines.push('有一题你想了好久，最后做对了，真坚持！');
  // ④ 升级
  const up=[...new Set((G.upIds||[]))];
  if(up.length)lines.push(`你的${KID_GAME[up[0]]}本领变大啦，升级了！`);
  // ⑤ 结尾
  lines.push(kind==='end'?'这一局玩完啦，我们去看看小熊准备的礼物吧！':'小熊困啦，要去睡觉了，明天再来玩吧！');
  return lines;
}
let seqTok=0;
function speakSeq(lines,onLine,done){
  const my=++seqTok;let i=0;
  const next=()=>{
    if(my!==seqTok)return;
    if(i>=lines.length){done&&done();return}
    const t=lines[i];onLine&&onLine(i,t);let fin=false;
    const go=()=>{if(fin||my!==seqTok)return;fin=true;i++;setTimeout(next,750)};   // 每句之间停一停
    const est=800+t.length*290/(S.rate||.9);
    if(S.voice&&!S.mute){say(t);if(packPlaying)packEndCbs.push(()=>setTimeout(go,100));else setTimeout(()=>{const u=curU;if(u&&u.addEventListener)u.addEventListener('end',()=>setTimeout(go,100))},250);setTimeout(go,est+2500)}
    else setTimeout(go,est);
  };
  next();
}
let END_LINES=[],END_TASK=null;
function playEndSummary(){
  clearTimeout(endIdleT);const box=$('#endTalk'),my=token;
  speakSeq(END_LINES,(i,t)=>{box.textContent=t;box.classList.remove('pop');void box.offsetWidth;box.classList.add('pop');$('#endBear').classList.add('talking')},
    ()=>{$('#endBear').classList.remove('talking');box.textContent=END_LINES[END_LINES.length-1];
      $('#endTask').hidden=false;setTimeout(()=>{if(my===token&&SCREEN==='end'&&END_TASK)speak('task_'+END_TASK,'小熊的小任务：'+TASKS[END_TASK])},700);armEndIdle()});
}
function finish(){
  HOOKS.beforeFinish.forEach(fn=>fn());
  G.got=[G.stickers[0]];G.saved=0;   // 保留后台进度字段兼容
  show('end');
  $('#endTitle').textContent=G.story?G.story.title:'闯关完成！';
  const es=$('#endStickers');if(es)es.innerHTML='';
  const names=[...new Set(G.seq)].map(id=>DMAP[id].name).join('、');
  saveGot();G.done=true;
  if(G.story){enLogEnd();clearResume(G.story.id);STORY_LOG.last=G.story.id;STORY_LOG.plays[G.story.id]=storyPlays(G.story)+1;store.set('xxs-story',STORY_LOG);markDirty()}   // 走完才算玩过（打 ✓）
  logSession(G.seq.length);
  const mine=LOGD.r.filter(x=>x.t>=G.ts),okN=mine.filter(x=>x.ok).length,mm=Math.max(1,Math.round((Date.now()-G.ts)/6e4));
  $('#endSum').textContent=(G.story?G.story.outro+' ':'')+`今天练了：${names}`+(G.ups.length?`。${G.ups.join('，')}！`:'。')+` 这局 ${mine.length} 题里有 ${okN} 题一次就做对，用时约 ${mm} 分钟，详细情况在家长中心的成长报告里。今天表现真棒，玩累了就去喝口水、看看窗外吧。`;
  clearTimeout(endIdleT);
  sGood();bear('happy');
  const td=showTask('#endTask',G.story&&G.story.task?[G.story.task]:[...new Set(G.seq)]),my2=token;
  END_LINES=kidSummary('end');END_TASK=td;$('#endTask').hidden=true;   // 亲子任务等总结说完再出现
  setTimeout(()=>{if(my2===token&&SCREEN==='end')playEndSummary()},700);
  if(!reduced)for(let k=0;k<3;k++)setTimeout(()=>burst(innerWidth*(.25+.25*k),innerHeight*.35),k*250);
  HOOKS.afterFinish.forEach(fn=>fn());
}
let SCREEN='home',acted=false,endIdleT=0;
function show(id){
  HOOKS.beforeShow.forEach(fn=>fn(id));
  const prev=SCREEN;SCREEN=id;
  if(id==='end')setScene(sceneOf(G.story));else if(id==='book')setScene('room');else if(id==='sleep')setScene('sleep');   // 版本 30：结尾用这个故事的场景，贴纸册在小熊家，睡觉页是夜里
  ['home','storyScr','play','end','book','sleep'].forEach(s=>$('#'+s).hidden=s!==id);
  if(id!=='play'){delete document.body.dataset.mech;delete document.body.dataset.nopt}
  $('#buddySay').hidden=true;
  $('#homeBtn').hidden=id==='home';$('#homeBtn').classList.toggle('gated',id==='play');
  $('#homeBtn').setAttribute('aria-label',id==='play'?'按住回到小熊的家':'回到小熊的家');
  $('#buddy').hidden=id!=='play'&&id!=='storyScr';
  if(id!=='play'){clearRoundCleanup();clearIdle()}
  if(id!=='end')clearTimeout(endIdleT);
  if(prev!==id)stopClap();
  if(prev!==id&&(prev==='end'||prev==='sleep'))seqTok++;
  if(prev==='play'&&id!=='play'&&G.seq&&!G.done){saveGot();saveResume()}   // 中途离开：贴纸已存好，记下可以接着玩的位置
  if(id==='home'){homeGuard=prev!=='home'?Date.now()+700:0;if(G.seq)logSession(G.i);token++;hush();G={};clearSel();$('#tray').innerHTML='';drawHome();if(acted&&prev!=='home')setTimeout(greet,350)}
  HOOKS.afterShow.forEach(fn=>fn(id));
}
// 结束页没人操作，30 秒后自动回到小熊的家（下一个故事在那里跳动）
function armEndIdle(){clearTimeout(endIdleT);endIdleT=setTimeout(()=>{if(SCREEN==='end')show('home')},30000)}
document.addEventListener('pointerdown',e=>{
  if(SCREEN==='end')armEndIdle();
  if(!acted){acted=true;if(SCREEN==='home'&&!(e.target.closest&&e.target.closest('button,#heroBear')))setTimeout(()=>{audio();greet()},120)}
},true);
let toastT=0;
function toast(t){if(document.body.classList.contains('nt')&&$('#panelWrap').hidden&&$('#repWrap').hidden&&$('#recWrap').hidden)return;const el=$('#toast');el.textContent=t;el.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>el.hidden=true,2600)}

/* ================= 彩带 ================= */
const cv=$('#fx'),cx=cv.getContext('2d');let parts=[],raf=0;
function fit(){const d=devicePixelRatio||1;cv.width=innerWidth*d;cv.height=innerHeight*d;cx.setTransform(d,0,0,d,0,0)}fit();addEventListener('resize',fit);
function burst(x,y){
  if(reduced)return;
  const cols=['#D9573B','#E3A93B','#8FAE83','#7FA6C2','#E58A9A','#F2C14E'];
  for(let i=0;i<46;i++){const a=Math.random()*Math.PI*2,sp=4+Math.random()*7;parts.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp-5,r:5+Math.random()*7,c:rand(cols),rot:Math.random()*6,vr:(Math.random()-.5)*.3,life:70+Math.random()*30,star:Math.random()<.5})}
  if(!raf)raf=requestAnimationFrame(tick);
}
function starPath(r){cx.beginPath();for(let i=0;i<10;i++){const rr=i%2?r*.45:r,a=Math.PI/5*i-Math.PI/2;cx.lineTo(rr*Math.cos(a),rr*Math.sin(a))}cx.closePath();cx.fill()}
function tick(){
  cx.clearRect(0,0,innerWidth,innerHeight);
  parts=parts.filter(p=>p.life-->0);
  parts.forEach(p=>{p.vy+=.25;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.rot+=p.vr;cx.save();cx.globalAlpha=Math.min(1,p.life/30);cx.translate(p.x,p.y);cx.rotate(p.rot);cx.fillStyle=p.c;if(p.star)starPath(p.r);else cx.fillRect(-p.r/2,-p.r/3,p.r,p.r*.66);cx.restore()});
  raf=parts.length?requestAnimationFrame(tick):0;if(!raf)cx.clearRect(0,0,innerWidth,innerHeight);
}

/* ================= 云端保存（Cloudflare）：合并同步 ================= */
// 原则：每台设备都保留完整的本机数据；同步时“取回 → 合并 → 上传”，所以多台设备同时玩、断网玩都不会丢。
const newRecSync=()=>({upload:new Set(),download:new Set(),remove:new Set(),checked:false});
var SYNC={code:store.get('xxs-sync-code',''),last:store.get('xxs-sync-last',0),dirty:false,change:0,busy:false,queued:null,t:0,msg:'',joinArmed:'',rec:newRecSync()};
var RDEL=store.get('xxs-recdel',{});   // 删除过的录音：{句子编号: 删除时间}
function markDirty(){store.set('xxs-local-at',Date.now());if(typeof SYNC==='undefined'||!SYNC||!SYNC.code)return;SYNC.change++;SYNC.dirty=true;clearTimeout(SYNC.t);SYNC.t=setTimeout(()=>syncNow(false),8000)}
function syncErr(e){
  const m=String(e&&e.message||e);
  if(m==='no_kv')return 'Cloudflare 上还没有绑定数据存储（KV）。请按说明在 Cloudflare 里设置好，再重新上传一次安装包。';
  if(m==='no_db')return 'Cloudflare 上还没有绑定进度数据库（D1）。请按安装说明第六节设置，再重新上传安装包。';
  if(m==='no_sync_revision')return '云端保存需要新版游戏和服务端。请确认网站已部署新版，再联网重新打开游戏。';
  if(m==='sync_conflict')return '其他设备正在同步。本机进度已保存，请稍后重试。';
  if(m==='no_worker')return '这个网址还不支持云端保存。请上传新版安装包（里面有 _worker.js），并用你自己的 Cloudflare 网址打开游戏。';
  if(m==='bad_code')return '同步码格式不对，应该是 12 位，像 ABCD-EFGH-JKMN 这样。';
  if(m==='not_found_data')return '云端没有找到这个同步码的数据，请检查有没有输错。';
  if(/Failed to fetch|NetworkError|Load failed|network/i.test(m))return '暂时连不上云端（可能没联网）。数据已经存在这台设备上，联网后会自动合并上去。';
  return '同步出错了（'+m+'），稍后会自动再试。';
}
async function api(path,opt,code){
  let r;
  try{r=await fetch('api/'+path,Object.assign({cache:'no-store'},opt||{},{headers:Object.assign({'X-Sync-Code':code||SYNC.code},(opt&&opt.headers)||{})}))}
  catch(e){throw new Error('network')}
  const ct=r.headers.get('content-type')||'';
  if(!r.ok){
    if(ct.includes('json')){let j={};try{j=await r.json()}catch(_){}throw new Error(j.error||('HTTP '+r.status))}
    throw new Error('no_worker');
  }
  if(path.startsWith('data')&&!ct.includes('json'))throw new Error('no_worker');
  return r;
}
let RESET_AT=+store.get('xxs-reset-at',0)||0;   // 版本 25：最近一次清空学习进度的时间（会同步）
// 家长设置自己的时间：只在姓名、每日时长、难度、重点、题数、语音包变了才更新。答题只动 at，不再把另一台的设置盖掉
let SET_AT=store.get('xxs-settings-at',null);
if(SET_AT===null){
  SET_AT=settingsSig()===settingsSig(defaultSettings())?0:(+store.get('xxs-local-at',0)||1);
  store.set('xxs-settings-at',SET_AT);
}
function settingsSig(s=S){return JSON.stringify({d:s.diff,r:s.rounds,l:s.lvSet||{},f:[...(s.focus||[])].sort(),n:s.kidName||'',y:s.dayLimit,v:s.voicePack||''})}
let setSig=settingsSig();
function bumpSettings(){const sig=settingsSig();if(sig===setSig)return;setSig=sig;SET_AT=Math.max(Date.now(),SET_AT+1);store.set('xxs-settings-at',SET_AT)}
function adoptSettings(st){setSig=settingsSig();if(st>SET_AT){SET_AT=st;store.set('xxs-settings-at',SET_AT)}}
const settingsAt=x=>x.ST??x.at??0;   // 旧快照没有 ST，新快照的 ST=0 表示尚未改过家长设置
function snapshot(){return{v:2,at:+store.get('xxs-local-at',0)||Date.now(),ST:SET_AT||0,RS:RESET_AT,
  S:{diff:S.diff,rounds:S.rounds,lvSet:S.lvSet||{},focus:S.focus||[],kidName:S.kidName||'',dayLimit:S.dayLimit,voicePack:S.voicePack},
  P,BOOK:normBook(BOOK),STORY_LOG,LOG:LOGD,RD:RDEL}}

/* ---------- 合并规则 ---------- */
const sid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
// 旧版贴纸没有编号：按内容生成固定编号，保证两台设备算出来一样
function normBook(B){
  B=B||{};
  const placed=(B.placed||[]).map(p=>p&&p.id?p:{id:'P'+p.e+'_'+Math.round(p.x*10)+'_'+Math.round(p.y*10),e:p.e,x:p.x,y:p.y,u:p.u||0});
  const tray=(B.tray||[]).map((t,i)=>t&&typeof t==='object'?t:{id:'T'+i+'_'+t,e:t});
  return{placed,tray};
}
function mergeBook(a,b){
  a=normBook(a);b=normBook(b);
  const P=new Map();[...a.placed,...b.placed].forEach(p=>{const q=P.get(p.id);if(!q||(p.u||0)>(q.u||0))P.set(p.id,p)});
  const T=new Map();[...a.tray,...b.tray].forEach(t=>{if(!P.has(t.id)&&!T.has(t.id))T.set(t.id,t)});
  const byId=(x,y)=>x.id<y.id?-1:x.id>y.id?1:0;
  return{placed:[...P.values()].sort((x,y)=>(x.u||0)-(y.u||0)||byId(x,y)),tray:[...T.values()].sort(byId)};
}
function mergeLog(a,b){
  const r=new Map(),s=new Map();
  const roundKey=x=>x.uid||x.t+'|'+x.d+'|'+x.m,sessionKey=x=>x.uid||String(x.s);
  const byKey=(x,y)=>x<y?-1:x>y?1:0;
  [a,b].forEach(L=>{if(!L)return;(L.r||[]).forEach(x=>r.set(roundKey(x),x));(L.s||[]).forEach(x=>s.set(sessionKey(x),x))});
  return{r:[...r.values()].sort((x,y)=>x.t-y.t||byKey(roundKey(x),roundKey(y))).slice(-2000),
    s:[...s.values()].sort((x,y)=>x.s-y.s||byKey(sessionKey(x),sessionKey(y))).slice(-400)};
}
function mergeP(pa,pb,log){
  const out=blankP();
  DOMAINS.forEach(d=>{
    const o=out[d.id],a=(pa&&pa[d.id])||o,b=(pb&&pb[d.id])||o;
    const ta=a.lvAt||0,tb=b.lvAt||0;
    // 两边都没有难度决定时沿用旧规则；同一时刻有冲突时取较温和的星级。
    o.lv=ta>tb?a.lv:tb>ta?b.lv:ta?Math.min(a.lv,b.lv):Math.max(a.lv||1,b.lv||1);
    if(ta||tb)o.lvAt=Math.max(ta,tb);
    o.last=Math.max(a.last||0,b.last||0);o.plays=Math.max(a.plays||0,b.plays||0);
    const src=(a.last||0)>=(b.last||0)?a:b;
    [1,2,3].forEach(L=>{
      const ha=a.histAfter?.[L]||0,hb=b.histAfter?.[L]||0,after=Math.max(ha,hb);
      if(after)(o.histAfter||(o.histAfter={}))[L]=after;
      o.mastered[L-1]=(ha===after&&!!a.mastered?.[L-1])||(hb===after&&!!b.mastered?.[L-1]);
      const fromLog=log.r.filter(x=>x.d===d.id&&x.lv===L&&(!after||x.t>after)).slice(-8).map(x=>x.ok?1:0);
      o.hist[L]=fromLog.length||after?fromLog:((src.hist&&src.hist[L])||[]).slice(-8);
    });
  });
  return out;
}
// 版本 25：清空学习进度。RS 是最近一次清空的时间（所有设备取最大）。
// 还没见过这次清空的一边（RS 比它小），它的级别和故事次数作废；所有设备上清空以前的答题记录都不算（游玩时长记录保留，免得清空后多玩）。
function mergeSnap(a,b){
  const R=Math.max(a.RS||0,b.RS||0),fresh=x=>(x.RS||0)>=R;
  const newer=(a.at||0)>=(b.at||0)?a:b,LOG=mergeLog(a.LOG,b.LOG);
  if(R)LOG.r=LOG.r.filter(x=>x.t>=R);
  const plays={};[a,b].forEach(x=>{if(!fresh(x))return;const p=(x.STORY_LOG&&x.STORY_LOG.plays)||{};for(const k in p)plays[k]=Math.max(plays[k]||0,p[k])});
  const RD=Object.assign({},a.RD||{});for(const k in (b.RD||{}))RD[k]=Math.max(RD[k]||0,b.RD[k]);
  const stA=settingsAt(a),stB=settingsAt(b),sWin=stA>=stB&&stA!==0?a:b;
  return{v:2,at:Math.max(a.at||0,b.at||0),ST:Math.max(stA,stB),RS:R,S:Object.assign({},(sWin.S)||{}),P:mergeP(fresh(a)?a.P:null,fresh(b)?b.P:null,LOG),BOOK:mergeBook(a.BOOK,b.BOOK),
    STORY_LOG:{last:((fresh(newer)?newer:{}).STORY_LOG||{}).last||'',plays},LOG,RD};
}
const sameData=(x,y)=>{const f=o=>{const c=Object.assign({},o);delete c.at;delete c.v;return JSON.stringify(c)};return !!x&&!!y&&f(x)===f(y)};
function applyMerged(m){
  const s=m.S||{};
  if(s.diff)S.diff=s.diff;if(s.rounds)S.rounds=s.rounds;if(s.lvSet)S.lvSet=s.lvSet;if(s.focus)S.focus=s.focus;migrateDiff();
  if(typeof s.voicePack==='string'&&s.voicePack!==S.voicePack){S.voicePack=s.voicePack;if(S.voicePack)loadPack(S.voicePack);else stopPack()}
  if(typeof s.kidName==='string')S.kidName=s.kidName;if(s.dayLimit!==undefined)S.dayLimit=s.dayLimit;saveS(true);adoptSettings(settingsAt(m));
  P=m.P;saveP(true);BOOK=m.BOOK;saveBook(true);STORY_LOG=m.STORY_LOG;store.set('xxs-story',STORY_LOG);
  if((m.RS||0)>RESET_AT){RESET_AT=m.RS;store.set('xxs-reset-at',RESET_AT);clearResume()}   // 别的设备清空了学习进度
  LOGD=m.LOG;store.set('xxs-log',LOGD);RDEL=m.RD||{};store.set('xxs-recdel',RDEL);
  // 别的设备删掉的录音，这里也删掉（之后重新录的不受影响）
  for(const k in RDEL)if(REC[k]&&(REC[k].t||0)<RDEL[k]){delete REC[k];delete BUF[k];recTx('readwrite',st=>st.delete(k)).catch(()=>{})}
  TODAY=null;
  if(!$('#home').hidden)drawHome();
  if(!$('#panelWrap').hidden)drawReport();
  if(!$('#book').hidden)drawBook();
  drawRecCount();
}

/* ---------- 录音：按句子同步，以最后录的为准 ---------- */
async function trackRec(kind,key,work){
  const state=SYNC.rec,issues=state[kind];
  try{await work();issues.delete(key)}catch(e){issues.add(key)}
  if(!SYNC.busy&&state===SYNC.rec)drawSync();
}
async function pushRec(key){
  const r=REC[key];if(!r)return;
  await trackRec('upload',key,()=>api('rec/'+encodeURIComponent(key),{method:'PUT',headers:{'content-type':r.type||'audio/mp4','X-Rec-Time':String(r.t||1)},body:r.buf.slice(0)}));
}
const removeCloudRec=key=>trackRec('remove',key,()=>api('rec/'+encodeURIComponent(key),{method:'DELETE'}));
async function delRec(key){RDEL[key]=Date.now();store.set('xxs-recdel',RDEL);markDirty();SYNC.rec.upload.delete(key);await removeCloudRec(key)}
async function syncRecs(list,state){
  const srv={};(list||[]).forEach(x=>{const k=typeof x==='string'?x:x.k;srv[k]=typeof x==='string'?1:(x.t||1)});
  for(const k of state.download)if(!srv[k]||RDEL[k]>=srv[k]||(REC[k]?.t||0)>=srv[k])state.download.delete(k);
  for(const k of state.remove)if(!srv[k]||!(RDEL[k]>=srv[k]))state.remove.delete(k);
  for(const k of state.upload)if(!REC[k]||RDEL[k]>REC[k].t||srv[k]>=REC[k].t)state.upload.delete(k);
  for(const k in srv){
    if(state!==SYNC.rec)return;
    if(RDEL[k]&&RDEL[k]>=srv[k]){await removeCloudRec(k);continue}
    if(REC[k]&&(REC[k].t||0)>=srv[k])continue;
    await trackRec('download',k,async()=>{const r=await api('rec/'+encodeURIComponent(k));
      const rec={buf:await r.arrayBuffer(),type:r.headers.get('content-type')||'audio/mp4',t:+(r.headers.get('X-Rec-Time')||srv[k])||srv[k]};
      if(state!==SYNC.rec||(REC[k]?.t||0)>=rec.t||RDEL[k]>=rec.t)return;
      await recTx('readwrite',st=>st.put(rec,k));
      if(state===SYNC.rec&&(REC[k]?.t||0)<rec.t&&!(RDEL[k]>=rec.t)){REC[k]=rec;delete BUF[k]}
    });
  }
  for(const k of Object.keys(REC)){
    if(state!==SYNC.rec)return;
    if(RDEL[k]&&(REC[k].t||0)<RDEL[k])continue;
    if(!srv[k]||(REC[k].t||0)>srv[k])await pushRec(k);
  }
  state.checked=true;
  drawRecCount();
}

/* ---------- 同步：取回 → 合并 → 上传 ---------- */
async function syncNow(withRecs){
  if(!SYNC.code)return;
  if(SYNC.busy){SYNC.queued=!!(SYNC.queued||withRecs);return}
  const state=SYNC.rec;
  SYNC.busy=true;drawSync();
  try{
    for(let attempt=0;attempt<4;attempt++){
      const res=await (await api(withRecs?'data':'data?recs=0')).json();
      if(state!==SYNC.rec)return;
      if(!Number.isSafeInteger(res.revision))throw new Error('no_sync_revision');
      const change=SYNC.change,local=snapshot();
      const merged=res.data?mergeSnap(local,res.data):local;
      if(res.data)applyMerged(merged);
      store.set('xxs-local-at',merged.at);
      if(res.revision===0||!sameData(merged,res.data)){
        try{
          await api('data',{method:'PUT',headers:{'content-type':'application/json','If-Match':'"'+res.revision+'"'},body:JSON.stringify(merged)});
        }catch(e){
          if(state!==SYNC.rec)return;
          if(e.message==='sync_conflict'&&attempt<3)continue;
          throw e;
        }
      }
      if(state!==SYNC.rec)return;
      if(change===SYNC.change)SYNC.dirty=false;
      SYNC.last=Date.now();store.set('xxs-sync-last',SYNC.last);SYNC.msg='';
      if(withRecs)await syncRecs(res.recs||[],state);
      return;
    }
  }catch(e){if(state===SYNC.rec)SYNC.msg=syncErr(e)}
  finally{SYNC.busy=false;drawSync();if(SYNC.queued!==null){const queued=SYNC.queued;SYNC.queued=null;setTimeout(()=>syncNow(queued),500)}}
}
// 旧名字保留，方便别处调用
const pullData=()=>syncNow(true);
function newCode(){const A='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',b=new Uint8Array(12);crypto.getRandomValues(b);const c=[...b].map(x=>A[x%32]).join('');return c.slice(0,4)+'-'+c.slice(4,8)+'-'+c.slice(8)}
function normCode(t){const c=String(t||'').toUpperCase().replace(/[^A-Z0-9]/g,'');return c.length===12?c.slice(0,4)+'-'+c.slice(4,8)+'-'+c.slice(8):''}
function drawSync(){
  const on=!!SYNC.code;
  $('#syncOff').hidden=on||!$('#syncJoin').hidden;$('#syncOn').hidden=!on;
  $('#syncCodeBig').hidden=!on;$('#syncCodeBig').textContent=SYNC.code;
  const t=SYNC.last?new Date(SYNC.last).toLocaleString('zh-CN',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'}):'';
  $('#syncStatus').textContent=on?('已开启。下面是你的同步码，请截图或抄下来。多台设备用同一个同步码，进度会自动合并。'+(t?' 上次进度同步：'+t:'')+(SYNC.busy?' · 正在同步…':'')):'未开启。学习进度和录音目前只存在这台设备上。';
  const issues=recSyncIssues(),rec=$('#syncRecStatus');
  rec.hidden=!on;rec.className=issues.length?'rec-msg':'muted';
  rec.textContent=issues.length?issues.join(' '):SYNC.rec.checked?'录音：上次检查已同步。':'录音：本次打开后尚未完成检查。';
  $('#syncNow').textContent=issues.length?'重试同步':'立即同步';
  const m=$('#syncMsg');m.textContent=SYNC.msg||'';m.hidden=!SYNC.msg;
}
function recSyncIssues(){
  const {upload,download,remove}=SYNC.rec,issues=[];
  if(upload.size)issues.push('有录音未备份到云端；上传失败不会删除本机录音。');
  if(download.size)issues.push('有云端录音未能存到这台设备。');
  if(remove.size)issues.push('有录音未能从云端删除。');
  return issues;
}
$('#syncNew').addEventListener('click',async()=>{
  const code=newCode();SYNC.code=code;SYNC.rec=newRecSync();SYNC.msg='';drawSync();
  let err='';
  try{const r=await (await api('data',{},code)).json();if(!Number.isSafeInteger(r.revision))throw new Error('no_sync_revision')}catch(e){err=String(e&&e.message)}
  if(['no_kv','no_db','no_worker','no_sync_revision','bad_code'].includes(err)){SYNC.code='';SYNC.msg=syncErr(new Error(err));drawSync();return}
  store.set('xxs-sync-code',code);
  if(err){SYNC.msg=syncErr(new Error(err));drawSync();return}   // 没联网：先开着，联网后自动上传
  await syncNow(true);
});
$('#syncJoinBtn').addEventListener('click',()=>{$('#syncJoin').hidden=false;SYNC.joinArmed='';$('#syncLink').textContent='连接';drawSync();$('#syncInput').focus()});
$('#syncJoinCancel').addEventListener('click',()=>{$('#syncJoin').hidden=true;SYNC.msg='';drawSync()});
$('#syncLink').addEventListener('click',async()=>{
  const code=normCode($('#syncInput').value);
  if(!code){SYNC.msg=syncErr(new Error('bad_code'));drawSync();return}
  let res;
  try{res=await (await api('data',{},code)).json();if(!Number.isSafeInteger(res.revision))throw new Error('no_sync_revision')}catch(e){SYNC.msg=syncErr(e);drawSync();return}
  if(!res.data){SYNC.msg=syncErr(new Error('not_found_data'));drawSync();return}
  if(SYNC.joinArmed!==code){
    SYNC.joinArmed=code;const rN=((res.data.LOG&&res.data.LOG.r)||[]).length;
    SYNC.msg=`找到了：云端有答题记录 ${rN} 条、录音 ${(res.recs||[]).length} 句。连接后，云端和本机的学习进度与录音会自动合并，不会丢失。确定的话请再点一次「确认连接」。`;
    $('#syncLink').textContent='确认连接';drawSync();return;
  }
  SYNC.code=code;SYNC.rec=newRecSync();store.set('xxs-sync-code',code);SYNC.joinArmed='';SYNC.msg='';
  $('#syncJoin').hidden=true;$('#syncInput').value='';$('#syncLink').textContent='连接';
  await syncNow(true);
  if(!SYNC.msg&&SYNC.rec.checked&&!recSyncIssues().length)toast('☁️ 已经和云端合并好了');
});
$('#syncNow').addEventListener('click',()=>syncNow(true));
let syncStopArmed=false;
$('#syncStop').addEventListener('click',()=>{
  if(!syncStopArmed){syncStopArmed=true;$('#syncStop').textContent='再点一次确认关闭';return}
  syncStopArmed=false;$('#syncStop').textContent='在这台设备上关闭';
  SYNC.code='';SYNC.rec=newRecSync();store.set('xxs-sync-code','');SYNC.msg='已在这台设备上关闭。云端的数据还在，以后输入同步码可以再连接。';drawSync();
});
document.addEventListener('visibilitychange',()=>{
  if(!SYNC.code)return;
  if(document.hidden){if(SYNC.dirty)syncNow(false)}   // 切出去前尽量合并上传；来不及也没关系，本机数据还在，下次打开会补上
  else syncNow(true);
});
setTimeout(()=>syncNow(true),1200);
addEventListener('online',()=>syncNow(true));

/* ================= 成长报告：记录 ================= */
var LOGD=store.get('xxs-log',{r:[],s:[]});
// 答题记录整份重写会卡住答对那一下。攒 3 题或 8 秒再写；切到后台、一局结束立刻写。进度和贴纸仍是马上写。
let logTimer=0,logPend=0;
function saveLog(now){
  if(LOGD.r.length>2000)LOGD.r=LOGD.r.slice(-2000);
  if(LOGD.s.length>400)LOGD.s=LOGD.s.slice(-400);
  if(!now){
    logPend++;
    if(logPend<3){if(!logTimer)logTimer=setTimeout(()=>saveLog(true),8000);return}
  }
  logPend=0;clearTimeout(logTimer);logTimer=0;
  store.set('xxs-log',LOGD);markDirty();
}
const flushLog=()=>{if(logPend||logTimer)saveLog(true)};
addEventListener('visibilitychange',()=>{if(document.hidden)flushLog()});
addEventListener('pagehide',flushLog);
const MECH_NAME={choose:'选一选',sort:'分篮子',order:'排排队',beads:'穿珠子',holes:'形状塞洞',shadow:'找影子',puzzle:'拼图',tap:'点一点数',share:'分一分',flip:'翻牌',feed:'喂小动物',conn:'连一连',hide:'捉迷藏'};
const DRAG=new Set(['sort','order','beads','holes','shadow','puzzle','share','feed','conn']);
function mechGroup(m){m=m||'';if(m.endsWith('-choose'))return 'choose';return m.replace(/[-\d].*$/,'')}
// 每完成一题记一条：哪种能力、几级、什么玩法、是否一次答对、错了几次、用时
function recordRound(clean){const t=Date.now();record(G.id,G.lv,clean,t);logRound(clean,t)}
function logRound(clean,t=Date.now()){
  if(!G.id)return;
  const row={uid:sid(),t,d:G.id,lv:G.lv,m:mechGroup(G.R&&G.R.mech),ok:clean?1:0,x:G.miss||0,ms:Math.min(t-(G.t0||t),180000)};
  if(enTalk())row.en=1;   // 标一下这题是英文站。升级和成长报告都算它。没有这个字段的旧记录仍算中文
  LOGD.r.push(row);
  saveLog();
}
// 每局（含中途退出）记一条：开始、结束、完成几题
function logSession(n){if(!G.seq||!G.ts||G.logged)return;G.logged=true;if(n<1){saveLog(true);return}LOGD.s.push({uid:sid(),s:G.ts,e:Date.now(),n,st:G.story?G.story.id:'',lb:G.label||''});saveLog(true)}
const dayKey=t=>{const d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const sesMin=x=>Math.min(30,Math.max(0,(x.a!=null?x.a:(x.e-x.s))/6e4));   // 版本 31（ENG-001）：有 a（前台真正在玩的毫秒数）就用它；老记录用开始到结束
function shownLv(id){return (S.lvSet&&S.lvSet[id])||(S.diff!=='auto'?+S.diff:P[id].lv)}

/* ================= 成长报告：分析 ================= */
let REP_DAYS=7;
function repData(days){
  const now=Date.now(),from=days?now-days*864e5:0,prevFrom=days?from-days*864e5:0;
  const Rall=LOGD.r.filter(x=>x.t>=from),Rpall=days?LOGD.r.filter(x=>x.t>=prevFrom&&x.t<from):[];
  const R=Rall,Rp=Rpall;   // 英文小客人站的一次答对也算进正确率、能力和「哪里要多练」
  const SS=LOGD.s.filter(x=>x.s>=from);
  const rate=a=>a.length?a.filter(x=>x.ok).length/a.length:null;
  const dom={};
  DOMAINS.forEach(d=>{const a=R.filter(x=>x.d===d.id),p=Rp.filter(x=>x.d===d.id);
    dom[d.id]={n:a.length,ok:a.filter(x=>x.ok).length,rate:rate(a),prev:p.length>=4?rate(p):null,hint:a.length?a.filter(x=>x.x>=2).length/a.length:0,
      sec:a.length?Math.round(a.reduce((s,x)=>s+x.ms,0)/a.length/1000):0}});
  const kinds={choose:R.filter(x=>x.m==='choose'),drag:R.filter(x=>DRAG.has(x.m)),tap:R.filter(x=>x.m==='tap'||x.m==='flip')};
  const daily=[];const d0=new Date();d0.setHours(0,0,0,0);
  for(let i=13;i>=0;i--){const s0=d0.getTime()-i*864e5,e0=s0+864e5;daily.push({t:s0,m:LOGD.s.filter(x=>x.s>=s0&&x.s<e0).reduce((a,x)=>a+sesMin(x),0)})}
  const dayMins={};SS.forEach(x=>{const k=dayKey(x.s);dayMins[k]=(dayMins[k]||0)+sesMin(x)});
  const mins=SS.reduce((a,x)=>a+sesMin(x),0);
  return{days,R,n:R.length,ok:R.filter(x=>x.ok).length,rate:rate(R),mins,sessions:SS.length,daysPlayed:new Set(Rall.map(x=>dayKey(x.t))).size,dom,kinds,daily,maxDay:Math.max(0,...Object.values(dayMins))};
}
const pct=v=>v==null?'—':Math.round(v*100)+'%';
function repStatus(o){
  if(o.n<5)return{c:'na',t:'数据还不够'};
  if(o.rate<.6&&o.n>=6)return{c:'warn',t:'! 需要多练'};
  if(o.prev!=null&&o.rate-o.prev>=.15)return{c:'up',t:'↑ 进步明显'};
  if(o.rate>=.85&&o.n>=8)return{c:'good',t:'✓ 强项'};
  return{c:'ok',t:'稳步练习中'};
}
function repAdvice(D){
  const out=[],manual=id=>!!((S.lvSet&&S.lvSet[id])||S.diff!=='auto');
  if(D.n<30)out.push(['info','再多玩几次，结论会更可靠',`这段时间完成了 ${D.n} 题。一般积累到 30 题以上，每种能力有 5 题以上，下面的判断才比较可信。`]);
  DOMAINS.forEach(d=>{
    const o=D.dom[d.id],lv=shownLv(d.id);
    if(o.n>=6&&o.rate<.6)out.push(['warn',`${d.icon} ${d.name}：先放慢一点`,`一次答对 ${pct(o.rate)}（${o.ok}/${o.n} 题）${o.hint>.3?'，常常需要提示才完成':''}。`+(lv>1?`建议在下面的课程表里把它固定为「${'★'.repeat(lv-1)}」并勾上「重点」，`:'建议保持入门难度、勾上「重点」，')+`并在生活里多玩一玩：${d.life}。`]);
    else if(o.n>=8&&o.rate>=.9&&lv<3&&manual(d.id))out.push(['good',`${d.icon} ${d.name}：可以加一点难度`,`一次答对 ${pct(o.rate)}，已经很熟练了。可以在下面的课程表里改回「自动」，它会自己升级。`]);
    else if(o.prev!=null&&o.n>=5&&o.rate-o.prev>=.15)out.push(['good',`${d.icon} ${d.name}：进步明显`,`一次答对从 ${pct(o.prev)} 提高到 ${pct(o.rate)}。夸孩子的时候说具体一点，比如「你一下子就找到一样颜色的了」，比「真聪明」更有用。`]);
  });
  const ch=D.kinds.choose,dr=D.kinds.drag,rr=a=>a.filter(x=>x.ok).length/a.length;
  if(ch.length>=6&&dr.length>=6&&rr(ch)-rr(dr)>=.25)out.push(['warn','拖动操作还不太熟练',`「选一选」一次答对 ${pct(rr(ch))}，拖动类玩法只有 ${pct(rr(dr))}。差距多半来自手指操作，不一定是不会想。可以告诉孩子「先点一下东西，再点它要去的地方」，或者握着孩子的手示范一两次。`]);
  const enough=DOMAINS.filter(d=>D.dom[d.id].n>=5).length;
  if(D.days===7&&D.n>=10&&enough<4&&LOGD.r.length>D.n)out.push(['info','这一周每种能力的题数还比较少',`只有 ${enough} 种能力做满了 5 题，单看一周容易被偶然情况影响。可以点上面的「最近 30 天」看更完整的情况。`]);
  const none=DOMAINS.filter(d=>D.dom[d.id].n===0);
  if(D.n>=15&&none.length)out.push(['info','有几种能力这段时间没练到',`${none.map(d=>d.icon+d.name).join('、')}。可以在下面的课程表里勾上「重点」，每个故事最后会多一站这项练习。`]);
  if(D.maxDay>40)out.push(['warn','注意屏幕时间',`有一天累计玩了约 ${Math.round(D.maxDay)} 分钟。世界卫生组织建议 2～4 岁孩子每天久坐看屏幕不超过 1 小时，越少越好。建议每次 10 分钟左右，玩完一起做点线下游戏。`]);
  else if(D.days===7&&D.daysPlayed>=4)out.push(['good','节奏很好',`这周有 ${D.daysPlayed} 天在玩，每天时间也不长，保持这样的节奏就很好。`]);
  return out.slice(0,7);
}

/* ================= 成长报告：页面 ================= */
function renderReport(){
  const D=repData(REP_DAYS),el=$('#repBody');
  document.querySelectorAll('#repRange button').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.d===REP_DAYS)));
  const maxM=Math.max(10,...D.daily.map(x=>x.m)),peak=D.daily.reduce((a,x,i)=>x.m>D.daily[a].m?i:a,0);
  const daily=D.daily.map((x,i)=>{const h=x.m?Math.max(3,x.m/maxM*100):0,d=new Date(x.t),lab=`${d.getMonth()+1}月${d.getDate()}日：${x.m?Math.round(x.m)+' 分钟':'没玩'}`;
    return `<div class="dcol" title="${lab}" aria-label="${lab}"><div class="dbar-wrap">${i===peak&&x.m?`<span class="dpeak">${Math.round(x.m)}</span>`:''}<div class="dbar${x.m?'':' zero'}" style="height:${h}%"></div></div><span class="dlab">${d.getDate()}</span></div>`}).join('');
  const rows=DOMAINS.map(d=>{const o=D.dom[d.id],st=repStatus(o),lv=shownLv(d.id),w=o.rate==null?0:Math.round(o.rate*100);
    const tip=`${d.name}：一次答对 ${o.ok}/${o.n} 题${o.n?`，平均每题 ${o.sec} 秒`:''}`;
    return `<div class="drow${o.n<5?' low':''}" title="${tip}"><span class="dname">${E(d.icon)} ${d.name}<small>${'★'.repeat(lv)}</small></span><span class="dtrack"><span class="dfill" style="width:${w}%"></span></span><span class="dval">${o.n?pct(o.rate):'—'}<small>${o.n} 题</small></span><span class="chip-s ${st.c}">${st.t}</span></div>`}).join('');
  const kind=(lab,a)=>{if(!a.length)return '';const r=a.filter(x=>x.ok).length/a.length;return `<div class="drow k" title="${lab}：一次答对 ${a.filter(x=>x.ok).length}/${a.length} 题"><span class="dname">${lab}</span><span class="dtrack"><span class="dfill" style="width:${Math.round(r*100)}%"></span></span><span class="dval">${pct(r)}<small>${a.length} 题</small></span><span></span></div>`};
  const adv=repAdvice(D).map(([c,t,b])=>`<li class="adv ${c}"><b>${t}</b><span>${b}</span></li>`).join('');
  const rangeName=REP_DAYS?`最近 ${REP_DAYS} 天`:'全部记录';
  el.innerHTML=`
    <div class="stat4">
      <div class="stat"><b>${D.daysPlayed}</b><span>玩了几天</span></div>
      <div class="stat"><b>${Math.round(D.mins)}</b><span>一共几分钟${D.sessions?`<br>每局约 ${Math.max(1,Math.round(D.mins/D.sessions))} 分钟`:''}</span></div>
      <div class="stat"><b>${D.n}</b><span>完成几题</span></div>
      <div class="stat"><b>${pct(D.rate)}</b><span>一次就答对</span></div>
    </div>
    <section class="rsec"><h3>最近 14 天每天玩了多久（分钟）</h3><div class="daily">${daily}</div></section>
    <section class="rsec"><h3>各项能力 · ${rangeName}</h3><p class="rnote">条越长，说明不用提示、一次就做对的比例越高；颜色浅的条题数还少，仅供参考。★ 是现在练习的难度。把手指放在某一行上，可以看到具体题数和平均用时。</p><div class="dlist">${rows}</div></section>
    ${D.n?`<section class="rsec"><h3>不同操作方式</h3><p class="rnote">如果拖动类明显比选一选低，多半是手指操作还不熟，不一定是不会想。</p><div class="dlist">${kind('选一选',D.kinds.choose)}${kind('拖动类（分篮子、排队、拼图、连线等）',D.kinds.drag)}${kind('点按类（点数、翻牌）',D.kinds.tap)}</div></section>`:''}
    <section class="rsec"><h3>给家长的建议</h3><ul class="advs">${adv||'<li class="adv info"><b>还没有记录</b><span>玩几局之后，这里会出现具体建议。</span></li>'}</ul></section>
    <section class="rsec"><h3>课程表：按报告调整</h3><p class="rnote">和家长中心里的课程表是同一张。推荐全部用「自动」；某一项吃力时，按「推荐」固定低一级并勾上「重点」——勾了重点的能力，每个故事最后会多一站。改动马上生效。</p><div class="ctable" id="repCt"></div></section>
    <p class="disclaim">这份报告根据孩子在游戏里的答题记录生成，反映的是“这些玩法玩得怎么样”，不是智力测评或发育诊断。2～4 岁孩子的发展节奏差别很大，某一项暂时弱一点很常见。如果你对孩子的发育有担心，可以请儿保医生做正规的发育筛查，比如由家长填写的 ASQ-3 问卷（适用于 1～66 个月）。</p>`;
  drawCourse(el.querySelector('#repCt'));
}
function reportText(){
  const D=repData(REP_DAYS),d=new Date();
  const lines=[`小熊思维乐园 · 成长报告（${REP_DAYS?'最近 '+REP_DAYS+' 天':'全部记录'}，${d.getFullYear()}/${d.getMonth()+1}/${d.getDate()} 导出）`,
    `玩了 ${D.daysPlayed} 天，共约 ${Math.round(D.mins)} 分钟，${D.sessions} 局，完成 ${D.n} 题，一次就答对 ${pct(D.rate)}。`,
    '各项能力（一次答对率 / 题数 / 平均用时 / 当前难度 / 状态）：'];
  DOMAINS.forEach(x=>{const o=D.dom[x.id];lines.push(`- ${x.name}：${o.n?pct(o.rate):'—'} / ${o.n} 题 / ${o.n?o.sec+' 秒':'—'} / ${'★'.repeat(shownLv(x.id))}${(S.lvSet&&S.lvSet[x.id])?'（固定）':''} / ${repStatus(o).t}${o.prev!=null?`（上期 ${pct(o.prev)}）`:''}`)});
  const k=D.kinds,r=a=>a.length?pct(a.filter(x=>x.ok).length/a.length)+`（${a.length} 题）`:'—';
  lines.push(`操作方式：选一选 ${r(k.choose)}，拖动类 ${r(k.drag)}，点按类 ${r(k.tap)}`);
  if((S.focus||[]).length)lines.push('重点练习：'+S.focus.map(id=>DMAP[id].name).join('、'));
  lines.push('建议：');repAdvice(D).forEach(([c,t,b],i)=>lines.push(`${i+1}.【${t.replace(/^\S+\s/,'')}】${b}`));
  return lines.join('\n');
}
function openReport(){REP_DAYS=7;renderReport();$('#repWrap').hidden=false;$('#repWrap .panel').scrollTop=0}
$('#openRep').addEventListener('click',openReport);
$('#repClose').addEventListener('click',()=>{$('#repWrap').hidden=true;$('#repCopyBox').hidden=true;drawReport()});
document.querySelectorAll('#repRange button').forEach(b=>b.addEventListener('click',()=>{REP_DAYS=+b.dataset.d;renderReport()}));
$('#repCopy').addEventListener('click',()=>{
  const t=reportText(),box=$('#repCopyBox');
  const fallback=()=>{box.hidden=false;box.value=t;box.focus();box.select();toast('已选中文字，请长按选择「拷贝」')};
  try{navigator.clipboard.writeText(t).then(()=>toast('已复制，可以粘贴给家人或 Claude 帮忙分析'),fallback)}catch(e){fallback()}
});

/* ================= 点什么都有反应：晃一晃，说名字 ================= */
const EMO_NAME={'🐶':'小狗','🐱':'小猫','🐰':'小兔子','🐻':'小熊','🐼':'熊猫','🐥':'小鸡','🐘':'大象','🐢':'乌龟','🦒':'长颈鹿','🐧':'企鹅','🦀':'螃蟹','🐌':'蜗牛',
 '🍎':'苹果','🍉':'西瓜','🎈':'气球','🚗':'小汽车','🐟':'小鱼','🍓':'草莓','🍪':'饼干','🐵':'小猴子','🐝':'小蜜蜂','🦴':'骨头','🥕':'胡萝卜','🍌':'香蕉','🎋':'竹子','🌸':'小花',
 '☂️':'雨伞','🧣':'围巾','💡':'电灯','🛏️':'小床','🧼':'肥皂','🥄':'勺子','🌧️':'下雨啦','❄️':'雪花','🌙':'月亮','😴':'困了','👐':'小手','🥣':'小碗','🥚':'鸡蛋','🐛':'毛毛虫',
 '🌱':'小芽芽','🧊':'冰块','👶':'小宝宝','🦋':'蝴蝶','🌻':'向日葵','💧':'水滴','🧒':'小朋友','🍇':'葡萄','🍊':'橘子','🐸':'青蛙','🚌':'公共汽车','🚓':'警车','🚕':'出租车',
 '🚜':'拖拉机','🚒':'消防车','👕':'衣服','👗':'裙子','👖':'裤子','🧦':'袜子','🧥':'外套','🩳':'短裤','⚽':'足球','🦆':'小鸭子','🐕':'狗狗','🦉':'猫头鹰','⭐':'星星','☀️':'太阳',
 '☁️':'白云','✈️':'飞机','🚲':'自行车','🦁':'狮子','🐯':'老虎','🦊':'狐狸','🐨':'考拉','🐷':'小猪','🐮':'奶牛','🐙':'章鱼','🦄':'独角兽','🐳':'鲸鱼','🐞':'瓢虫','🌈':'彩虹',
 '🚀':'火箭','🍭':'棒棒糖','🐬':'海豚','🦖':'恐龙','🐠':'热带鱼','🐿️':'小松鼠','🦔':'小刺猬','🍰':'蛋糕','🎁':'礼物','🌳':'大树','🏡':'房子'};
const SHAPE_NAME=Object.fromEntries(SHAPES.map(s=>[s.k,s.n]));
let lastName=0;
document.addEventListener('click',e=>{
  const t=e.target;if(!t.closest)return;
  if(t.closest('.card,.tapit,.fcard,button.chip,.big-btn,.panel,.guest,.gopt'))return;   // 这些点击另有用途
  const el=t.closest('.emo,.book-st,.piece[data-k]');if(!el)return;
  if(el.closest('.home')||/brightness/.test(el.style&&el.style.filter||''))return;   // 影子不报名字，免得泄露答案
  el.classList.remove('wiggle');void el.offsetWidth;el.classList.add('wiggle');
  const n=Date.now();if(n-lastName<700)return;lastName=n;
  const name=el.matches('.piece[data-k]')&&SHAPE_NAME[el.dataset.k]?SHAPE_NAME[el.dataset.k]:(EMO_NAME[(el.dataset&&el.dataset.e)||el.textContent.trim()]||EMO_NAME[((el.dataset&&el.dataset.e)||el.textContent.trim()).replace(/\uFE0F/g,'')]);
  if(name){blip(660,880,0,.12,.05);say(name)}
});

/* ================= 新玩法第一次出现：小手示范 ================= */
let DEMO=store.get('xxs-demo',{});
function maybeDemo(R,box){
  const g=mechGroup(R.mech);G.mg=g;G.mbox=box;if(g==='choose'||reduced)return;
  armDemoIdle();
  if((DEMO[g]||0)>=2)return;   // 每种玩法前 2 次出现都示范
  DEMO[g]=(DEMO[g]||0)+1;store.set('xxs-demo',DEMO);G.demoed=true;
  const my=token;setTimeout(()=>{if(my===token)runDemo(g,box,2)},g==='flip'?3300:1700);
}
// 孩子不知道怎么弄时，再示范一次（每题最多一次）：没动作约 9 秒（版本 35 起由「提示放进场景」的步骤来做）、连着点能拖的东西、拖到空白处松手
let demoIdleT=0;
function armDemoIdle(){clearTimeout(demoIdleT)}   // 版本 35：原来 8 秒没动的示范并进「提示放进场景」的 9 秒那一步
function helpDemo(line){
  if(locked||G.demoed||!G.mbox||!G.mbox.isConnected||$('#play').hidden||reduced)return;
  G.demoed=true;bear('wave');runDemo(G.mg,G.mbox,1);if(line)setTimeout(()=>helpSay(line),60);   // 版本 31：说出来（和气泡同一句）
}
function noteTapOnPiece(){if(SCREEN!=='play')return;G.ptaps=(G.ptaps||0)+1;if(G.ptaps>=3)helpDemo('help_drag')}
function noteEmptyDrop(){if(SCREEN!=='play')return;G.edrops=(G.edrops||0)+1;if(G.edrops>=2)helpDemo('help_drag')}   // 版本 31（ENG-027）：不再说「虚线框」（目标早已是盘子、篮子、床）；小手示范直接指给她看
function runDemo(g,box,times){
  if(locked||!box.isConnected||!document.body.animate)return;
  let src=null,dst=null;
  if(g==='tap')src=box.querySelector('.tapit:not(.done)');
  else if(g==='flip')src=box.querySelector('.fcard:not(.up)');
  else{if(!G.hint)return;G.hint();const hs=[...box.querySelectorAll('.hint')];hs.forEach(h=>h.classList.remove('hint'));src=hs.find(h=>h.matches('.piece,.cnode.L'));dst=hs.find(h=>h!==src)||null}
  if(!src)return;
  if(dst){hintDemoReal(g,box,src,dst,times);return}   // 版本 35（ENG-075）：拿真东西示范，见「提示放进场景」
  bearSay(HELP.help_tap,2600);
  const a=src.getBoundingClientRect(),hand=document.createElement('div');hand.className='demo-hand';hand.innerHTML=UI.hand;document.body.appendChild(hand);
  const ax=a.left+a.width/2,ay=a.top+a.height/2;
  const H=(x,y,s)=>({transform:`translate(${x-14}px,${y-6}px) scale(${s})`,opacity:1});
  const frames=[{...H(ax,ay+60,1),opacity:0},H(ax,ay,1),{...H(ax,ay,.8),offset:.45},{...H(ax,ay,1),offset:.6},{...H(ax,ay,.8),offset:.8},{...H(ax,ay,1),opacity:0}];
  const an=hand.animate(frames,{duration:1800,easing:'ease-in-out'});
  an.onfinish=()=>{hand.remove();if(times>1&&!locked)setTimeout(()=>runDemo(g,box,times-1),400)};
}

/* ================= 小熊说话的气泡、叫孩子的小名 ================= */
let sayT=0;
function bearSay(text,ms){const b=$('#buddySay');if(!b||$('#buddy').hidden)return;b.textContent=text;b.hidden=false;b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');clearTimeout(sayT);sayT=setTimeout(()=>b.hidden=true,ms||2200)}
const kid=()=>(S.kidName||'').trim();
function praiseLine(){const n=kid();return n?rand([`${n}真棒！`,`${n}答对啦！`,`${n}好厉害！`,`太棒了，${n}！`]):rand(PRAISE)}
function praise(){
  const line=praiseLine(),pk=['p1','p2','p3','p4','p5'].filter(k=>REC[k]);
  bearSay(line);
  // 有家长录音：多半用爸爸妈妈的声音；设置了小名：偶尔用系统声音叫名字
  if(pk.length&&!(kid()&&Math.random()<.35)&&playRec(rand(pk)))return;
  say(line);
}

/* ================= 亲子小任务 ================= */
const TASK_DS=['guests','observe','classify','compare','pattern','spatial','number','memory','logic'];
const TASKS=Object.fromEntries(TASK_DS.flatMap(d=>[d,d+'2']).map(d=>[d,tx('task_'+d).replace(/^小熊的小任务：/,'')]));   // 版本 32：从文案表取；版本 36：d＋'2' 是奥特曼玩具版（ENG-103）
// 版本 36（ENG-103）：一种能力两条轮流出（原则 5「变化一点点」），每种能力分开记；先出奥特曼版，原来那条她已经见过
function nextTask(d){if(!TASKS[d+'2'])return d;const a=store.get('xxs-taskalt',{})||{},two=!a[d];a[d]=two?1:0;store.set('xxs-taskalt',a);return two?d+'2':d}
let TASK_NOW=null;
function showTask(boxSel,domains){
  const ds=domains&&domains.length?domains:DOMAINS.map(d=>d.id);
  const d=nextTask(rand(ds));TASK_NOW={d,done:false};
  const box=$(boxSel);box.hidden=false;
  box.innerHTML=`<div class="task-h">🐻 小熊的小任务 <small>请爸爸妈妈陪着一起做，做完后家长按住下面的按钮</small></div><p class="task-t">${TASKS[d]}</p><button type="button" class="task-done"><span class="fill"></span>✓ 我们完成啦（家长按住）</button>`;
  const btn=box.querySelector('.task-done');
  holdable(btn,()=>{
    if(TASK_NOW.done)return;TASK_NOW.done=true;
    btn.textContent='★ 完成啦！真棒！';btn.disabled=true;if(typeof starBurst==='function')starBurst();sUp();burst(innerWidth/2,innerHeight*.6);say(kid()?`${kid()}和爸爸妈妈真棒！`:'和爸爸妈妈一起完成啦，真棒！');
  },1500);
  return d;
}

/* ================= 每日时长：到点小熊去睡觉 ================= */
function minutesToday(){
  const k=dayKey(Date.now());let m=LOGD.s.filter(x=>dayKey(x.s)===k).reduce((a,x)=>a+sesMin(x),0);
  if(G.ts&&!G.logged)m+=Math.min(30,actNow()/6e4);   // 版本 31：只算前台在玩的时间
  return m;
}
function limitToday(){if(!S.dayLimit)return Infinity;const k=dayKey(Date.now());return S.dayLimit+((S.extra&&S.extra.day===k)?S.extra.min:0)}
const overLimit=()=>minutesToday()>=limitToday();
function goSleep(withSummary){
  show('sleep');
  const m=Math.round(minutesToday()),n=kid();
  const td=showTask('#sleepTask',G&&G.seq?[...new Set(G.seq)]:null),my=token;
  const task=()=>{if(my===token&&!$('#sleep').hidden)speak('task_'+td,'小熊的小任务：'+TASKS[td])};
  if(withSummary&&G.seq&&G.i>0){   // 玩到一半时间到了：先用孩子听得懂的话总结，再说睡觉
    const lines=kidSummary('sleep');
    speakSeq(lines,(i,t)=>{$('#sleepText').textContent=t},()=>{$('#sleepText').textContent=lines.join('');setTimeout(task,600)});
    return;
  }
  const sl=`${n?n+'，':''}小熊困啦，要去睡觉了，明天再来找小熊玩吧！`;$('#sleepText').textContent=sl;   // 版本 28：屏幕上的字和小熊说的一样（几分钟对孩子没意义，家长看首页小字）
  speak('sleep',sl);
  setTimeout(task,5200);
}
// 在开始新的一局之前检查
function guardStart(fn){return(...a)=>{if(overLimit()){goSleep();return}fn(...a)}}
holdable($('#sleepMore'),()=>{const k=dayKey(Date.now());S.extra={day:k,min:((S.extra&&S.extra.day===k)?S.extra.min:0)+5};saveS();toast('已为今天加 5 分钟');show('home')},3000);

/* ================= 家长中心 ================= */
function drawReport(){drawAllCourse()}
// 读题的声音：小熊的语音包（所有设备一样，静音模式也能播）在前，这台设备自带的系统声音在后
function fillVoices(){
  const sel=$('#voiceSel');sel.innerHTML='';sel.disabled=false;
  if(PACKS&&PACKS.length){
    const g=document.createElement('optgroup');g.label='小熊的声音（推荐）';
    PACKS.forEach(p=>{const o=document.createElement('option');o.value='pack:'+p.id;o.textContent=packLabel(p);g.appendChild(o)});sel.appendChild(g);
  }
  const g2=document.createElement('optgroup');g2.label='这台设备自带的声音';
  if(voices.length)voices.forEach((v,i)=>{const o=document.createElement('option');o.value='sys:'+v.name;o.textContent=(i===0?'推荐 · ':'')+v.name.replace(/^Microsoft\s+/,'').replace(/\s*-\s*Chinese.*$/,'');g2.appendChild(o)});
  else{const o=document.createElement('option');o.value='sys:';o.textContent='没有找到中文语音';g2.appendChild(o)}
  sel.appendChild(g2);
  const usePack=S.voicePack&&PACKS&&PACKS.find(p=>p.id===S.voicePack);
  sel.value=usePack?'pack:'+S.voicePack:'sys:'+(zhVoice?zhVoice.name:'');
  fillVoiceTip();
}
function fillVoiceTip(){
  const el=$('#voiceTip');if(!el)return;
  const usePack=S.voicePack&&PACKS&&PACKS.find(p=>p.id===S.voicePack);
  const miss=store.get('xxs-voice-miss',[]).length;
  if(usePack){
    const pk=PACK?.id===S.voicePack?PACK:null;
    const detail=pk?.idxReady?'你录过的句子仍用你的声音。':pk?.failed?'暂用系统声音，恢复联网后会重试。':'索引加载前先用系统声音。';
    el.textContent=`小熊的声音 · ${packStatus(pk)}。 ${detail}${miss?`（有 ${miss} 句还没有小熊语音，会用系统声音读）`:''}`;
    return;
  }
  if(!voices.length){el.textContent='这台设备没有找到普通话语音。'+(PACKS?'可以在上面选「小熊的声音」。':'');return}
  const best=voices[0].name;
  el.textContent=(PACKS?'正在用这台设备自带的声音（静音模式下没有声音）。想要更好听、所有设备一样的声音，可以选上面的「小熊的声音」。':'')+
    (/xiaoxiao|xiaoyi|natural|neural|google|ting|premium|enhanced/i.test(best)?'':'这台设备的中文声音比较机械：iPad 可以在「设置 → 辅助功能 → 朗读内容 → 声音」里下载带「优化音质」的普通话声音。');
}
function drawDiag(){
  const el=$('#diag');if(!el)return;
  const ss='speechSynthesis' in window;
  const describe=pk=>packStatus(pk)+(pk?.idxReady?' '+Object.keys(pk.idx).length+' 段':'')+(pk?.mode==='el'?' · 用音频播放':'');
  const bearPack=PACK?.id===S.voicePack?PACK:null;
  const bearVoice=bearPack?[
    bearPack.id+' '+describe(bearPack),
    '播放成功 '+(bearPack.okN||0)+' 次',
    bearPack.err&&'解码出错：'+bearPack.err,
    bearPack.err2&&'播放出错：'+bearPack.err2
  ].filter(Boolean).join(' · '):S.voicePack?'未就绪':'未使用';
  el.textContent=[
    '状态：音效 '+(ac?ac.state:'未启动'),
    '读题 '+(ss?(speechUnlocked?'已解锁':'未解锁'):'不支持'),
    '中文声音 '+voices.length+' 个'+(zhVoice?'（'+zhVoice.name+'）':''),
    navigator.audioSession?'会话 '+navigator.audioSession.type:'无会话接口',
    '最近一次读题：'+lastSpeech,
    '小熊语音：'+bearVoice,
    '英文回声：'+(echoOn()||S.enMode===true?describe(EN):'关'),
    '英文整句：'+(S.enMode===true?describe(ES):'关'),
    '缺语音 '+store.get('xxs-voice-miss',[]).length+' 句'
  ].join(' · ');
}
let panelTab='daily';
function setPanelTab(tab){
  panelTab=tab||'daily';
  document.querySelectorAll('#panel .ptab').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.ptab===panelTab)));
  document.querySelectorAll('#panel .ptab-pane').forEach(p=>p.hidden=p.dataset.pane!==panelTab);
  const p=$('#panel');if(p)p.scrollTop=0;
  if(panelTab==='sync')drawDiag();
}
document.querySelectorAll('#panel .ptab').forEach(b=>{
  b.addEventListener('click',()=>setPanelTab(b.dataset.ptab));
  b.addEventListener('keydown',e=>{
    const tabs=[...document.querySelectorAll('#panel .ptab')],i=tabs.indexOf(b);
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();const nx=tabs[(i+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length];nx.focus();setPanelTab(nx.dataset.ptab)}
  });
});
const advFold=$('#panelAdv');if(advFold)advFold.addEventListener('toggle',()=>{if(advFold.open)drawDiag()});
function openPanel(){
  syncStopArmed=false;$('#syncStop').textContent='在这台设备上关闭';drawSync();
  setTimeout(drawDiag,50);
  $('#voice').checked=S.voice;$('#muteAll').checked=!!S.mute;$('#r9').checked=S.rounds===9;$('#kidName').value=S.kidName||'';$('#dayLimit').value=String(S.dayLimit||0);
  $('#music').checked=S.music;$('#echo').checked=echoOn();$('#enMode').checked=S.enMode===true;if($('#uiLang'))$('#uiLang').value=S.lang||'';$('#showText').checked=!!S.showText;$('#rate').value=S.rate;$('#sfx').value=S.sfx;fillVoices();
  resetArmed=false;$('#reset').textContent='清空进度';
  setPanelTab(panelTab);
  drawReport();$('#panelWrap').hidden=false;
}
// 家长门：要按住一段时间才生效（孩子随手一点不会触发）。键盘回车直接生效，方便家长用电脑。
// 手指滑出按钮仍算按住。老系统捕获不住时，才用 pointerleave 取消。
function holdable(btn,fn,ms){
  let t=0,pid=null;ms=ms||800;btn.style.setProperty('--hold',ms+'ms');btn.style.touchAction='none';
  const end=()=>{clearTimeout(t);t=0;btn.classList.remove('holding');const id=pid;pid=null;if(id!=null)try{if(btn.hasPointerCapture(id))btn.releasePointerCapture(id)}catch(e){}};
  btn.addEventListener('contextmenu',e=>e.preventDefault());
  btn.addEventListener('pointerdown',e=>{
    if(e.button)return;end();pid=e.pointerId;try{btn.setPointerCapture(pid)}catch(e2){}
    btn.classList.add('holding');t=setTimeout(()=>{end();fn()},ms);
  });
  btn.addEventListener('pointerup',e=>{if(pid==null||e.pointerId===pid)end()});
  btn.addEventListener('pointercancel',e=>{if(pid==null||e.pointerId===pid)end()});
  btn.addEventListener('lostpointercapture',e=>{if(pid!=null&&e.pointerId===pid)end()});   // 松开捕获会同步再进一次，pid 已空就直接返回
  btn.addEventListener('pointerleave',e=>{if(pid!=null&&btn.hasPointerCapture&&btn.hasPointerCapture(pid))return;if(pid==null||e.pointerId===pid)end()});
  btn.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn()}});
}
holdable($('#parentBtn'),openPanel,3000);
// 🏠：做题时要按住 1.5 秒（防误触，退出后可以接着玩），其他页面点一下就回家。手指滑出小房子仍算按住。
(()=>{
  const b=$('#homeBtn');let t=0,raf=0,t0=0,pid=null,homeHelpT=0;const MS=1500;
  b.style.touchAction='none';
  const stop=()=>{clearTimeout(t);t=0;cancelAnimationFrame(raf);raf=0;b.style.setProperty('--p',0);const id=pid;pid=null;if(id!=null)try{if(b.hasPointerCapture(id))b.releasePointerCapture(id)}catch(e){}};
  const tick=()=>{b.style.setProperty('--p',Math.min(1,(performance.now()-t0)/MS));raf=requestAnimationFrame(tick)};
  b.addEventListener('contextmenu',e=>e.preventDefault());
  b.addEventListener('pointerdown',e=>{
    if(SCREEN!=='play'||e.button)return;
    stop();pid=e.pointerId;try{b.setPointerCapture(pid)}catch(e2){}
    t0=performance.now();tick();t=setTimeout(()=>{stop();show('home')},MS);
    if(!$('#buddy').hidden)bearSay(HELP.help_home,1800);
  });
  b.addEventListener('pointerup',e=>{
    if(pid!=null&&e.pointerId!==pid)return;
    const early=SCREEN==='play'&&t&&performance.now()-t0<MS-50;   // 版本 31（ENG-026）：没按够就松手，说一次怎么回家（8 秒内不重复）
    stop();
    if(early&&Date.now()-homeHelpT>8000){homeHelpT=Date.now();helpSay('help_home',2200)}
  });
  b.addEventListener('pointercancel',e=>{if(pid==null||e.pointerId===pid)stop()});
  b.addEventListener('lostpointercapture',e=>{if(pid!=null&&e.pointerId===pid)stop()});
  b.addEventListener('pointerleave',e=>{if(pid!=null&&b.hasPointerCapture&&b.hasPointerCapture(pid))return;if(pid==null||e.pointerId===pid)stop()});
  b.addEventListener('click',e=>{if(SCREEN!=='play'||e.detail===0)show('home')});   // e.detail===0：键盘回车
})();
function syncPanelFields(){
  S.voice=$('#voice').checked;S.rounds=$('#r9').checked?9:6;S.kidName=$('#kidName').value.trim().slice(0,6);S.dayLimit=+$('#dayLimit').value;
  saveS();
}
function closePanel(){
  syncPanelFields();$('#panelWrap').hidden=true;if(!$('#home').hidden)drawHome();
}
$('#panel').addEventListener('submit',e=>{e.preventDefault();closePanel()});
$('#panelClose').addEventListener('click',closePanel);
{let maskDown=false;const pw=$('#panelWrap');pw.addEventListener('pointerdown',e=>{maskDown=e.target===pw});pw.addEventListener('click',e=>{if(maskDown&&e.target===pw)closePanel();maskDown=false})}
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  if(!$('#recWrap').hidden){stopRec();WZ.on=false;$('#recWrap').hidden=true;drawRecCount()}
  else if(!$('#repWrap').hidden){$('#repWrap').hidden=true;$('#repCopyBox').hidden=true;drawReport()}
  else if(!$('#panelWrap').hidden)closePanel();
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!$('#panelWrap').hidden)syncPanelFields()});
/* 设置项全量即时生效 */
$('#kidName').addEventListener('change',()=>{const v=$('#kidName').value.trim().slice(0,6);if(v===S.kidName)return;S.kidName=v;saveS();if(!$('#home').hidden)drawHome();toast(v?`小名已保存为「${v}」`:'已清除小名')});
$('#dayLimit').addEventListener('change',e=>{S.dayLimit=+e.target.value;saveS();TODAY=null;if(!$('#home').hidden)drawHome();toast(S.dayLimit?`每日时长已设为 ${S.dayLimit} 分钟`:'已设为不限制时长')});
$('#r9').addEventListener('change',e=>{S.rounds=e.target.checked?9:6;saveS();toast(`「练一练」已设为每局 ${S.rounds} 题`)});
/* 声音设置即时生效，方便边调边听 */
$('#voiceSel').addEventListener('change',async e=>{
  const v=e.target.value;audio();
  if(v.startsWith('pack:')){S.voicePack=v.slice(5);saveS();fillVoiceTip();const ok=await loadPack(S.voicePack);fillVoiceTip();if(ok)say('你好呀，我是小熊，我们一起来玩吧！')}
  else{S.voicePack='';stopPack();S.voiceName=v.slice(4);zhVoice=voices.find(x=>x.name===S.voiceName)||voices[0]||null;saveS();fillVoiceTip();say('你好呀，我们一起来玩吧！')}
});
$('#tryVoice').addEventListener('click',()=>{setTimeout(drawDiag,1200);setTimeout(drawDiag,3200);const v=S.voice;S.voice=true;say('你好呀，小朋友，我们一起来找一找！');S.voice=v});
$('#rate').addEventListener('change',e=>{S.rate=+e.target.value;saveS();const v=S.voice;S.voice=true;say('这样的速度可以吗？');S.voice=v});
$('#sfx').addEventListener('input',e=>{S.sfx=+e.target.value;applyVol();saveS()});
$('#trySfx').addEventListener('click',()=>{audio();sGood();setTimeout(drawDiag,600)});
$('#voice').addEventListener('change',e=>{S.voice=e.target.checked;saveS();if(!S.voice)hush()});
$('#showText').addEventListener('change',e=>{S.showText=e.target.checked;store.set('xxs-settings',S);applyText()});   // 版本 30：只存在这台设备上，不同步
$('#echo').addEventListener('change',e=>{S.echo=e.target.checked;store.set('xxs-settings',S);if(S.echo)loadEcho().then(drawDiag);drawDiag()});   // 版本 32：英文回声，只存在这台设备上，不同步
$('#enMode').addEventListener('change',e=>{S.enMode=!!e.target.checked;store.set('xxs-settings',S);if(S.enMode){loadEs();loadEcho().then(drawDiag)}enBody();drawDiag()});   // 版本 39：英文模式，只存在这台设备上，不同步。这一局已经开始的语言不改
$('#music').addEventListener('change',e=>{S.music=e.target.checked;saveS();audio();if(S.music)startMusic();else stopMusic();applyVol()});
// 静音只在家长中心里开关：屏幕上不放孩子一点就静音的按钮
function drawMuteBadge(){const m=$('#muteBadge');if(m)m.hidden=!S.mute}
$('#muteAll').addEventListener('change',e=>{S.mute=e.target.checked;saveS();audio();if(S.mute)hush();else if(S.music)startMusic();applyVol();drawMuteBadge()});
let resetArmed=false;
$('#reset').addEventListener('click',()=>{
  if(!resetArmed){resetArmed=true;$('#reset').textContent=SYNC.code?'再点一次确认：所有设备的学习进度都会清空':'再点一次确认清空';return}
  // 版本 25：清空每种能力的级别、成长报告的答题记录、故事进度（✓ 和接着玩）；贴纸册、录音、设置、今天玩过的时长保留
  RESET_AT=Date.now();store.set('xxs-reset-at',RESET_AT);
  P=blankP();saveP(true);LOGD.r=[];saveLog(true);STORY_LOG={last:'',plays:{}};store.set('xxs-story',STORY_LOG);EN_LOG={last:{},zh:{}};store.set('xxs-enlog',EN_LOG);clearResume();TODAY=null;markDirty();
  resetArmed=false;$('#reset').textContent='已清空';drawReport();drawHome();toast(SYNC.code?'已清空，会同步到其他设备':'已清空学习进度');
});

/* ================= 录我的声音：录音（核心 12 句陪伴包 + 全量分步引导） ================= */
const CORE_REC_KEYS=['p1','p2','p3','p4','p5','retry','help_drag','help_tap','help_choose','help_home','help_rest','sleep'];
const FLAT=PHRASES.flatMap(g=>g.items.map(([k,t])=>({k,t,g:g.g})));
const CORE_FLAT=CORE_REC_KEYS.map(k=>FLAT.find(x=>x.k===k)).filter(Boolean);
const WZ={on:false,intro:true,i:0,just:false,mode:'core'};
const wizList=()=>WZ.mode==='core'?CORE_FLAT:FLAT;
function drawRecCount(){
  const n=PHRASES.reduce((a,g)=>a+g.items.filter(([k])=>REC[k]).length,0);
  const cn=CORE_FLAT.filter(x=>REC[x.k]).length;
  const el=$('#recCount');if(el)el.textContent=`高频陪伴包已录 ${cn} / ${CORE_FLAT.length} 句（全部已录 ${n} / ${PHRASE_TOTAL} 句）。录过的句子用你的声音读，没录的用小熊的声音读。`;
}
function recRedraw(){
  $('#wizBox').hidden=!WZ.on;$('#recList').hidden=WZ.on;$('#wizStart').hidden=WZ.on;$('#recIntro').hidden=WZ.on;
  if(WZ.on)drawWiz();else drawRecList();
}
function drawWiz(){
  const box=$('#wizBox'),list=wizList(),done=list.filter(x=>REC[x.k]).length,isCore=WZ.mode==='core';
  if(WZ.intro){
    box.innerHTML=`<div class="wz">
      <p class="wz-text" style="font-size:clamp(22px,5.6vw,30px)">${isCore?'⭐ 3 分钟高频陪伴包（12 句）':'用你的声音给孩子读全部台词'}</p>
      <ol class="wz-steps">
        <li><span class="n" style="background:#E8453C">1</span><span>屏幕上会出现一句话。点<b>红色大按钮</b>，然后对着手机把这句话说出来。</span></li>
        <li><span class="n" style="background:#24345A">2</span><span>说完点<b>「说完了，点我停止」</b>。忘了点也没关系，8 秒后会自动停。</span></li>
        <li><span class="n" style="background:#3BB273">3</span><span>手机会自动放一遍刚才的录音。满意就点<b>「好的，下一句」</b>，不满意就点<b>「重录」</b>。</span></li>
      </ol>
      <p class="wz-note">· 第一次录音时 Safari 会问「是否允许使用麦克风」，请点<b>「允许」</b>。<br>· 找个安静的地方，手机离嘴一拃远，用平时跟孩子说话的开心语气就好。<br>· ${isCore?`这 ${list.length} 句是夸奖、帮忙和晚安，孩子每局都会听到，录完就很有陪伴感！`:`一共 ${list.length} 句，可以随时退出，下次接着录。`}<br>· 没开云端保存时，录音只存在这台设备上；开了云端保存会自动同步到其他设备。</p>
      <button type="button" class="wz-big" data-a="begin">${done?`接着录（已录 ${done} / ${list.length} 句）`:'开始录第一句'}</button>
      <button type="button" class="link" data-a="exit">不用引导，按分组挑着录</button></div>`;
  }else if(WZ.i>=list.length){
    box.innerHTML=`<div class="wz">
      <p class="wz-text">🎉 ${isCore?'陪伴包录完啦！':'全部录完啦！'}</p>
      <p class="wz-tip">${isCore?`12 句高频陪伴台词已录 ${done} / ${list.length} 句，孩子玩的时候最常听到这些声音！`:`一共录了 ${done} / ${list.length} 句。孩子玩的时候，这些句子都会用你的声音来读。`}</p>
      ${isCore?'<button type="button" class="wz-big" style="background:var(--good);box-shadow:0 6px 0 #2A8656" data-a="close">完成，返回家长中心</button><button type="button" class="link" data-a="toall">我还想继续录故事句子</button>':'<button type="button" class="wz-big" style="background:var(--good);box-shadow:0 6px 0 #2A8656" data-a="close">完成</button><button type="button" class="link" data-a="exit">看全部分组，挑几句重录</button>'}</div>`;
  }else{
    const it=list[WZ.i],on=!!(recState&&recState.key===it.k),has=!!REC[it.k];
    const tip=on?'正在录音……把上面这句话说出来，说完点下面的按钮。'
      :(WZ.just&&has)?'录好了，刚才自动放了一遍。满意就点「好的，下一句」；不满意就点红色按钮重录。'
      :has?'这句已经录过了。可以听一听，或者点红色按钮重录。'
      :'点下面的红色按钮，然后对着手机说出上面这句话。';
    box.innerHTML=`<div class="wz">
      <div class="wz-top"><span>${isCore?'高频陪伴包 · ':''}第 ${WZ.i+1} / ${list.length} 句 · ${it.g}　（已录 ${done} 句）</span><div class="wz-bar"><i style="width:${Math.round(done/list.length*100)}%"></i></div></div>
      <p class="wz-say">请对着手机说：</p>
      <p class="wz-text">${it.t}</p>
      <p class="wz-tip">${tip}</p>
      <button type="button" class="wz-big${on?' on':''}" data-a="rec">${on?'■ 说完了，点我停止':has?'● 重录这句':'● 开始录音'}</button>
      <div class="wz-row">${on?'':`${has?'<button type="button" data-a="play">▶ 再听一遍</button><button type="button" class="go" data-a="next">✓ 好的，下一句</button>':'<button type="button" data-a="skip">跳过这句</button>'}${WZ.i>0?'<button type="button" data-a="prev">上一句</button>':''}`}</div>
      ${on?'':'<button type="button" class="link" data-a="exit">先不录了，按分组挑着录</button>'}</div>`;
  }
  box.querySelectorAll('[data-a]').forEach(b=>b.addEventListener('click',()=>wizAct(b.dataset.a)));
}
function wizAct(a){
  const list=wizList(),it=list[WZ.i];
  if(a==='begin'){WZ.intro=false;const f=list.findIndex(x=>!REC[x.k]);WZ.i=f<0?0:f;WZ.just=false}
  else if(a==='toall'){WZ.mode='all';WZ.intro=false;const f=FLAT.findIndex(x=>!REC[x.k]);WZ.i=f<0?0:f;WZ.just=false}
  else if(a==='rec'){if(recState&&recState.key===it.k){stopRec();return}WZ.just=false;startRec(it.k);return}
