/* ===================== 版本 37：「小熊故事新版」并进正式版（ENG-076、104、086、106，13 第 8 节 7.38，S-37） =====================
   来源：previews/eng076-stories/parts/*（不含 7_check、8_zoom、9_lines）＋ previews/eng076-party/eng076.js ＋ after_party.js。
   检查用的代码在 tests/v37_hooks.js，测试时插在下面 V37_HOOKS 那一行（正式版里没有）。 */
/* ================= ENG-076 预览：4 个新故事（S-26 截图，S-27 可玩；设计见文档 13 第 11～14 节） =================
   海边一日游、公园寻宝、小熊去野餐、农场帮帮忙，照新生日派对（previews/eng076-party/）的做法：
   一件生活里的事、一组贯穿全程的角色和东西、每站是这件事的一步、奖励是故事里的结果，结果留在画面上。
   每站画在一张「绘本画页」里（.qst，圆角、深棕描边），能拖、能点的东西放在画页里或下面的托盘里。
   新画的东西都是手绘 SVG（文档 13 第 9 节暖暖绘本），不用 emoji。这个补丁插在派对补丁前面，名字都用 Q 开头。 */

/* ---------- S-32：正式 v36（S-28）去掉了 gHappy（小客人跳一下），派对补丁还在用；v34 有就用原来的，没有就补一个只跳一下的（送对后的回应等 S-34） ---------- */
var gHappy=(typeof gHappy==='function')?gHappy:function(box,sel){box.querySelectorAll(sel||'.guest').forEach((el,i)=>setTimeout(()=>{el.classList.remove('hop');void el.offsetWidth;el.classList.add('hop')},i*120))};

/* ---------- 画笔 ---------- */
const QO='#4B3326',QL=`stroke="${QO}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`,QLN=`fill="none" ${QL}`;
const QSLOT=`fill="rgba(251,243,228,.55)" stroke="#7A5A44" stroke-width="2.6" stroke-dasharray="6 5" stroke-linecap="round" stroke-linejoin="round"`;
const qSv=(vb,b,cls='',st='')=>`<svg viewBox="${vb}" class="${cls}" style="${st}" aria-hidden="true" overflow="visible">${b}</svg>`;
const QC={red:'#D9573B',yel:'#E3A93B',blue:'#7FA6C2',green:'#8FAE83',pink:'#E58A9A',cream:'#FBF3E4',wood:'#B97A4E',dk:'#9C6B44',sand:'#EBCB8F',sea:'#7FA6C2',grass:'#9DB98A'};
const qEyes=(x1,x2,y,r=3.6)=>`<g class="eyes" style="transform-origin:${(x1+x2)/2}px ${y}px"><circle cx="${x1}" cy="${y}" r="${r}" fill="${QO}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${QO}"/></g>`;
const qCheek=(x1,x2,y,r=4.5)=>`<circle cx="${x1}" cy="${y}" r="${r}" fill="#E88C7A" opacity=".5"/><circle cx="${x2}" cy="${y}" r="${r}" fill="#E88C7A" opacity=".5"/>`;

/* ---------- 小熊一家（13 第 15.2 节：用小熊画法放大约 1.5 倍，加帽子、胡子） ---------- */
function qBear(o={}){
  const F=o.fur||'#B9784A',M='#F1D3B0';
  return `<circle ${QL} cx="30" cy="34" r="13" fill="${F}"/><circle ${QL} cx="90" cy="34" r="13" fill="${F}"/><circle cx="30" cy="34" r="6" fill="${M}"/><circle cx="90" cy="34" r="6" fill="${M}"/>
  <ellipse ${QL} cx="60" cy="116" rx="36" ry="22" fill="${F}"/><ellipse cx="60" cy="120" rx="19" ry="12" fill="${M}"/>
  ${o.overalls?`<path ${QL} d="M32 112 Q60 104 88 112 L86 132 Q60 142 34 132 Z" fill="#6F9CC8"/><path d="M42 110 L38 98 M78 110 L82 98" stroke="#6F9CC8" stroke-width="6" stroke-linecap="round"/><circle cx="44" cy="114" r="2.6" fill="${QC.yel}"/><circle cx="76" cy="114" r="2.6" fill="${QC.yel}"/>`:''}
  ${o.dress?`<path ${QL} d="M30 102 Q60 92 90 102 Q100 122 98 134 Q60 146 22 134 Q20 122 30 102 Z" fill="${o.dress}"/><path d="M34 122 Q60 128 86 122" fill="none" stroke="${QC.cream}" stroke-width="3" stroke-dasharray="2 6" stroke-linecap="round"/>`:''}
  ${o.shirt?`<path ${QL} d="M26 108 Q60 92 94 108 Q98 128 88 132 Q60 140 32 132 Q22 128 26 108 Z" fill="${o.shirt}"/><path d="M60 100 V138" stroke="${QC.cream}" stroke-width="3" stroke-dasharray="1 7" stroke-linecap="round"/>`:''}
  <circle ${QL} cx="60" cy="66" r="36" fill="${F}"/><ellipse ${QL} cx="60" cy="80" rx="15" ry="11" fill="${M}"/>
  ${o.beard?`<path ${QL} d="M36 80 Q34 106 60 112 Q86 106 84 80 Q74 92 60 90 Q46 92 36 80 Z" fill="#F4EEE2"/><path d="M42 54 q6 -4 11 0 M67 54 q6 -4 11 0" fill="none" stroke="#F4EEE2" stroke-width="4" stroke-linecap="round"/>`:''}
  <ellipse cx="60" cy="74" rx="5.6" ry="4" fill="${QO}"/>${qEyes(46,74,62,o.big?3.6:4)}${qCheek(37,83,76,5)}
  ${o.beard?`<path d="M54 86 Q60 90 66 86" fill="none" stroke="${QO}" stroke-width="2.2" stroke-linecap="round"/>`:`<path d="M55 82 Q60 87 65 82" fill="none" stroke="${QO}" stroke-width="2.2" stroke-linecap="round"/>`}
  ${o.hat||''}`;
}
const Q_HAT_STRAW=`<g><ellipse ${QL} cx="60" cy="33" rx="46" ry="9" fill="#E9C77E"/><path ${QL} d="M36 33 Q35 7 60 7 Q85 7 84 33 Z" fill="#E9C77E"/><path d="M36.5 25 Q60 31 83.5 25" stroke="${QC.red}" stroke-width="6" fill="none"/><path d="M44 16 Q60 12 76 16" stroke="#C9A35A" stroke-width="2" fill="none"/></g>`;
const Q_HAT_SUN=`<g><path ${QL} d="M8 36 Q60 18 112 36 Q60 46 8 36 Z" fill="${QC.pink}"/><path ${QL} d="M38 32 Q38 8 60 8 Q82 8 82 32 Z" fill="${QC.pink}"/><path d="M38.5 27 Q60 33 81.5 27" stroke="${QC.cream}" stroke-width="5" fill="none"/><g transform="translate(84 22)"><circle ${QL} cx="0" cy="-6" r="5" fill="${QC.cream}"/><circle ${QL} cx="6" cy="0" r="5" fill="${QC.cream}"/><circle ${QL} cx="0" cy="6" r="5" fill="${QC.cream}"/><circle ${QL} cx="-6" cy="0" r="5" fill="${QC.cream}"/><circle cx="0" cy="0" r="4" fill="${QC.yel}"/></g></g>`;
const Q_FAM={
  cub:()=>qBear(),
  dad:()=>qBear({hat:Q_HAT_STRAW,shirt:'#7FA6C2',big:1}),
  mom:()=>qBear({hat:Q_HAT_SUN,dress:'#E3A93B',big:1}),
  grandpa:()=>qBear({hat:Q_HAT_STRAW,beard:1,overalls:1,big:1,fur:'#A86C42'})
};
// 小熊画法：宽 120 高 140。em 是「多少个 --u」；爸爸妈妈、爷爷是小熊的 1.5 倍
const qBearEl=(k,em,cls='',attr='')=>`<div class="qbear ${cls}" data-k="${k}"${attr}><span class="emo art ga" style="font-size:calc(var(--u)*${em})"><svg viewBox="0 0 120 140" aria-hidden="true" style="overflow:visible">${Q_FAM[k]()}</svg></span></div>`;
// 三位小客人（野餐）沿用小客人的画法和大小比例
const qGuest=(k,scale=1,cls='',attr='')=>{const g=GK(k);return `<div class="guest ${cls}" data-g="${k}" style="--gc:${g.c}"${attr}>${gArt(g,gU(GSZ[g.sz]*scale))}</div>`};

/* ---------- 画页：一张圆角的绘本插图（背景画在里面），东西用 % 定位、用 --u 定大小 ----------
   qo(x,y,w,body,{px,py,pw,cls,attr,a}) ：横屏 (x,y) 和宽 w；手机竖屏用 px/py/pw（不给就沿用横屏）。a='b' 时 (x,y) 是底边中点 */
function qo(x,y,w,body,o={}){
  const px=o.px??x,py=o.py??y,pw=o.pw??w;
  return `<div class="qo${o.a==='b'?' qb':''} ${o.cls||''}" style="--x:${x};--y:${y};--w:${w};--px:${px};--py:${py};--pw:${pw};${o.st||''}"${o.attr||''}>${body}</div>`;
}
const qStage=(cls,bg,inner)=>`<div class="qst ${cls}"><div class="qbg">${bg}</div>${inner}</div>`;
const qBand=b=>`<svg viewBox="0 0 1000 460" preserveAspectRatio="none" aria-hidden="true">${b}</svg>`;
const qTray=(items)=>`<div class="tray qtray">${items}</div>`;
const qPiece=(k,w,body,extra='')=>`<div class="piece dz bare qp" data-k="${k}" style="--qw:${w}"${extra}>${body}</div>`;
const qGo=(R,box,ms,f)=>{const my=token;setTimeout(()=>{if(my===token&&box.isConnected)f()},ms)};
const qSay=(key,text,ms=0)=>{const my=token;setTimeout(()=>{if(my===token)speak(key,text)},ms)};

/* ---------- 把东西放进格子（拖放成功后挪过去） ---------- */
function qPut(el,t,sel){const d=sel?t.querySelector(sel):t;el.classList.add('placed');el.classList.remove('hint','sel');el.style.transform='';d.appendChild(el);return el}

/* ---------- 故事登记 ---------- */
const Q_STORY={};   // id → {scene(i), end()}
function qStory(id,def){
  const i=STORIES.findIndex(s=>s.id===id);
  STORIES[i]=Object.assign({id,custom:true,qs:true},def);
  P_PRAISE[id]=def.praise;TASKS[id]=def.taskText;
  Q_STORY[id]=def;
}
// 页面背景：暖米色的纸（场景都画在画页里）
SCN.qpaper=()=>sBand(`<rect width="1200" height="820" fill="#F3E6D0"/>${[...Array(19).keys()].map(i=>[...Array(13).keys()].map(j=>`<circle cx="${i*64+16+(j%2)*32}" cy="${j*64+16}" r="3" fill="#E6D3B4"/>`).join('')).join('')}`);
const qOn=()=>{const st=G.story;return !!(st&&st.qs&&SCREEN==='play')};
const _q_renderQ=renderQ;
renderQ=function(R){
  const st=G.story,on=!!(st&&st.qs&&st.steps[G.i]);G.qR=R;G.qTrace=null;
  if(on){SCN_NOW='';setScene('qpaper')}
  const r=_q_renderQ(R);
  document.body.classList.toggle('qty',on);if(on)document.body.classList.add('pty');
  return r;
};
HOOKS.afterShow.push(id=>{if(id!=='play'&&id!=='end')document.body.classList.remove('qty')});
const _q_openStory=openStory;
openStory=function(st){_q_openStory(st);const s=STORY_NOW;if(s&&s.qs){SCN_NOW='';setScene(SCN[s.id]?s.id:'qpaper')}};
// S-27：故事开场（大场景图＋小熊说介绍）用这个故事自己的场景，不用派对的房间
const _q_pIntro=pIntro;
pIntro=function(st){const r=_q_pIntro(st);if(st&&st.qs){SCN_NOW='';setScene(SCN[st.id]?st.id:'qpaper')}return r};
// 点的玩法（找松果、踩石头、捡鸡蛋、拔菜、小熊的家寻物）算「点」；拖着走的（风筝线、拖拉机）算「拖」
const _q_mechGroup=mechGroup;
mechGroup=function(m){if(/^q-tap|^hidden/.test(m||''))return 'tap';if(/^q-trace/.test(m||''))return 'trace';return _q_mechGroup(m)};
// 记忆、规律的点选不放小手示范（示范会指出答案）
// 顺着走的（风筝线、拖拉机，S-27 定）：小手只沿着线走开头一小段，教「手指按住、顺着滑」这个动作，不露出走哪条；
// 每种前 2 次出现时说完题示范，以后 8 秒没碰才示范一次（和正式版拖放的规矩一样）
const _q_maybeDemo=maybeDemo;
maybeDemo=function(R,box){
  if(R&&R.qTraceDemo){G.mg=null;G.mbox=box;if(reduced)return;const my=token;let touched=false;
    box.addEventListener('pointerdown',()=>{touched=true},{capture:true});
    const go=(n,say)=>{if(my!==token||locked||!box.isConnected||$('#play').hidden)return;if(say){bear('wave');setTimeout(()=>helpSay('help_drag'),60)}qTraceDemo(box,n)};
    if((DEMO.trace||0)<2){DEMO.trace=(DEMO.trace||0)+1;store.set('xxs-demo',DEMO);setTimeout(()=>{if(!touched)go(2)},pEst(R.speech)+900)}
    else setTimeout(()=>{if(!touched)go(1,true)},pEst(R.speech)+8000);
    return}
  if(R&&R.qNoDemo){G.mg=null;G.mbox=box;return}return _q_maybeDemo(R,box)};
function qTraceDemo(box,times){
  const P=G.qTrace&&G.qTrace(true);if(!P||P.length<2||!document.body.animate)return;
  const hand=document.createElement('div');hand.className='demo-hand';hand.innerHTML=UI.hand;document.body.appendChild(hand);
  const H=(x,y,s)=>({transform:`translate(${x-14}px,${y-6}px) scale(${s})`,opacity:1});
  const n=Math.min(10,P.length-1),pts=[...Array(n+1).keys()].map(k=>P[Math.round(k*(P.length-1)/n)]);
  const fr=[{...H(pts[0][0],pts[0][1]+60,1),opacity:0},{...H(pts[0][0],pts[0][1],1),offset:.12},{...H(pts[0][0],pts[0][1],.85),offset:.22}]
    .concat(pts.slice(1).map((p,k)=>({...H(p[0],p[1],.85),offset:.22+.6*(k+1)/n})),[{...H(pts[n][0],pts[n][1],.85),opacity:0}]);
  const an=hand.animate(fr,{duration:2600,easing:'linear'});
  an.onfinish=()=>{hand.remove();if(times>1&&!locked&&box.isConnected)setTimeout(()=>qTraceDemo(box,times-1),400)};
}

/* ---------- 结尾：每个故事一张结尾画（画在 #pEnd 里），说两句 ---------- */
const _q_endScene=pEndScene;
pEndScene=function(){
  const st=G.story;_q_endScene();if(!(st&&st.qs))return;
  const box=$('#pEnd');if(!box)return;box.classList.remove('guests');box.classList.add('qend','qend-'+st.id);
  box.querySelectorAll('.p-row').forEach(x=>x.remove());
  box.insertAdjacentHTML('afterbegin',`<div class="qend-art">${Q_STORY[st.id].end()}</div>`);
  SCN_NOW='';setScene('qpaper');
  const run=pEndRun;setTimeout(()=>{if(run===pEndRun)box.classList.add('go')},400);
};
// 结尾画里的角色：嵌一个 120×140 的小熊/小客人
const qFig=(art,x,y,w)=>`<svg x="${x}" y="${y}" width="${w}" height="${w*140/120}" viewBox="0 0 120 140" overflow="visible">${art}</svg>`;


/* ---------- S-36（ENG-106，13 第 8 节 7.36）：结尾改成点开礼物盒 ----------
   顺序：结尾画＋谢谢那句（outro）说完 → 同一只大红盒子（金丝带）出来、只上下跳 → 她点开：盖子飞开、礼物升起
   → 小熊说「礼物名！」＋原来那句短夸奖 → 打开后约 1.5 秒回家按钮出来（在盒子下面一行，不和盒子重叠）。
   贴纸照常在后台记进存档（finish 里的 saveGot 不动，BOOK 格式不改），结尾页不再显示贴纸和左边的圆形册子。
   没点：约 4 秒小手示范点盒子，约 8 秒自动打开。armEndIdle 的 30 秒从盒子打开以后才开始算。
   每个故事固定一样礼物（不随机），7 个故事用同一只盒子。 */
const GO_='#4B3326',GL=`stroke="${GO_}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;
const gSv=(vb,b,cls='')=>`<svg viewBox="${vb}" class="${cls}" aria-hidden="true" overflow="visible">${b}</svg>`;
// 红盒子：盒身（十字金丝带，开口处深色）＋ 盖子（金蝴蝶结）分两层，盖子能单独飞开
const G_RED='#C8452F',G_RED2='#B03A26',G_GOLD='#E3A93B',G_GOLD2='#F3CF73';
const gBoxBody=()=>gSv('0 0 120 120',`<ellipse cx="60" cy="113" rx="46" ry="5" fill="${GO_}" opacity=".12"/>
  <path ${GL} d="M20 58 H100 L97 66 H23 Z" fill="#6E2418"/>
  <rect ${GL} x="18" y="58" width="84" height="54" rx="5" fill="${G_RED}"/>
  <path d="M26 66 v38" stroke="#E26A50" stroke-width="5" stroke-linecap="round" opacity=".55"/>
  <rect x="53" y="58" width="14" height="54" fill="${G_GOLD}"/><rect x="18" y="79" width="84" height="12" fill="${G_GOLD}"/>
  <path d="M53 58 V112 M67 58 V112 M18 79 H102 M18 91 H102" fill="none" ${GL}/>
  <rect ${GL} x="18" y="58" width="84" height="54" rx="5" fill="none"/>
  <path ${GL} d="M18 63 Q18 58 23 58 H97 Q102 58 102 63 L99 68 H21 Z" fill="#6E2418"/>`,'g-body');
const gBoxLid=()=>gSv('0 0 120 120',`<rect ${GL} x="12" y="44" width="96" height="20" rx="5" fill="${G_RED2}"/>
  <rect x="53" y="44" width="14" height="20" fill="${G_GOLD}"/><path d="M53 44 V64 M67 44 V64" fill="none" ${GL}/>
  <rect ${GL} x="12" y="44" width="96" height="20" rx="5" fill="none"/>
  <path ${GL} d="M58 43 L46 60 L53 61 L60 50 Z" fill="${G_GOLD}"/><path ${GL} d="M62 43 L74 60 L67 61 L60 50 Z" fill="${G_GOLD}"/>
  <path ${GL} d="M60 42 C46 18 24 20 28 34 C31 44 48 45 60 42 Z" fill="${G_GOLD}"/><path ${GL} d="M60 42 C74 18 96 20 92 34 C89 44 72 45 60 42 Z" fill="${G_GOLD}"/>
  <path d="M35 31 Q44 29 52 37 M85 31 Q76 29 68 37" fill="none" stroke="${G_GOLD2}" stroke-width="3.4" stroke-linecap="round"/>
  <ellipse ${GL} cx="60" cy="41" rx="7.5" ry="6.5" fill="${G_GOLD}"/>`,'g-lid');
// 小花：粉色五瓣、黄花心、绿茎两片叶子（13 第 9.8 节：侧面看完整的一朵，带茎和叶）
const gFlower=()=>gSv('0 0 80 104',`<path d="M40 100 Q37 74 40 46" fill="none" stroke="${GO_}" stroke-width="7.6" stroke-linecap="round"/><path d="M40 100 Q37 74 40 46" fill="none" stroke="#6F9466" stroke-width="3.6" stroke-linecap="round"/>
  <path ${GL} d="M39 84 Q22 82 14 68 Q30 66 39 80 Z" fill="#8FAE83"/><path ${GL} d="M40 78 Q56 74 66 60 Q49 60 40 74 Z" fill="#8FAE83"/>
  ${[0,72,144,216,288].map(a=>`<ellipse ${GL} cx="40" cy="18" rx="12" ry="15" fill="#E58A9A" transform="rotate(${a} 40 34)"/>`).join('')}
  ${[0,72,144,216,288].map(a=>`<ellipse cx="40" cy="13" rx="4" ry="6" fill="#F6C3CB" transform="rotate(${a} 40 34)"/>`).join('')}
  <circle ${GL} cx="40" cy="34" r="10" fill="${G_GOLD}"/><circle cx="37" cy="31" r="1.8" fill="#B9813A"/><circle cx="43" cy="31" r="1.8" fill="#B9813A"/><circle cx="40" cy="37" r="1.8" fill="#B9813A"/>`,'g-flower');
// 大星星：圆角五角星，亮黄，里面一层浅色高光，旁边两颗小闪光
const gStarPath=(cx,cy,R,r,k)=>{const P=[];for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r:R;P.push([cx+rr*Math.cos(a),cy+rr*Math.sin(a)])}
  const L=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t],f=v=>v.toFixed(1);let d='';
  P.forEach((p,i)=>{const a=P[(i+9)%10],b=P[(i+1)%10],t=i%2?k*.5:k,s=L(p,a,t),e=L(p,b,t);d+=(i?'L':'M')+f(s[0])+' '+f(s[1])+'Q'+f(p[0])+' '+f(p[1])+' '+f(e[0])+' '+f(e[1])});return d+'Z'};
const gTwinkle=(x,y,s)=>`<path d="M${x} ${y-s} Q${x+s*.2} ${y-s*.2} ${x+s} ${y} Q${x+s*.2} ${y+s*.2} ${x} ${y+s} Q${x-s*.2} ${y+s*.2} ${x-s} ${y} Q${x-s*.2} ${y-s*.2} ${x} ${y-s} Z" fill="${G_GOLD2}" stroke="${GO_}" stroke-width="2" stroke-linejoin="round"/>`;
const gStar=()=>gSv('0 0 100 100',`<path ${GL} stroke-width="3" d="${gStarPath(50,54,46,20,.18)}" fill="#F2C14E"/><path d="${gStarPath(46,50,26,11,.25)}" fill="${G_GOLD2}" opacity=".8"/>
  <path d="M38 50 Q41 43 47 40" fill="none" stroke="#FBF3E4" stroke-width="4" stroke-linecap="round"/>${gTwinkle(88,14,8)}${gTwinkle(12,88,6)}`,'g-star');
// 每个故事固定的礼物：名字（小熊说「名字！」）和画。能复用的都用现有画
const gHouse=()=>gSv('0 0 120 120',`<ellipse cx="60" cy="112" rx="48" ry="6" fill="${GO_}" opacity=".12"/>
  <rect ${GL} x="24" y="52" width="72" height="56" rx="6" fill="#FFF9ED" stroke-width="3"/>
  <path ${GL} d="M14 56 L60 18 L106 56 Z" fill="#D9573B" stroke-width="3.5"/>
  <rect ${GL} x="76" y="24" width="14" height="22" rx="2" fill="#9C6B44" stroke-width="2.5"/>
  <rect ${GL} x="46" y="70" width="28" height="38" rx="4" fill="#B97A4E" stroke-width="2.6"/>
  <circle cx="68" cy="88" r="2.5" fill="#E3A93B"/>
  <circle cx="60" cy="40" r="8" fill="#CFE0EA" stroke="${GO_}" stroke-width="2.2"/>`,'g-house');
const G_GIFT={
  guests:{n:'小花',a:()=>gFlower()},
  party:{n:'小蛋糕',a:()=>cakeSVG()},
  beach:{n:'大贝壳',a:()=>qShell()},
  park:{n:'金松果',a:()=>qCone(true)},
  picnic:{n:'草莓',a:()=>QN_FRUIT.straw},
  farm:{n:'大玉米',a:()=>qSv('0 0 100 100',QF_VEG.corn.full)},
  hero:{n:'大星星',a:()=>gStar()},
  bearhome:{n:'小木屋',a:()=>gHouse()}};
const G_LINES=Object.values(G_GIFT).map(g=>g.n+'！');
const G_T={early:3000,hand:4000,auto:8000,home:1500};   // 谢谢那句开始说 3 秒后（或说完）盒子出来；盒子出来后 4 秒小手、8 秒自动开；打开后 1.5 秒出回家按钮
let gS={run:-1};   // 这一局结尾的礼物盒状态
const gNow=()=>SCREEN==='end'&&gS.run===pEndRun?(gS.gift||null):null;
function gClear(){(gS.T||[]).forEach(clearTimeout);gS.T=[]}
function gAt(ms,f){const run=gS.run;gS.T.push(setTimeout(()=>{if(run===gS.run&&run===pEndRun&&SCREEN==='end')f()},ms))}
function gStage(){
  let s=$('#gStage');if(s)return s;
  s=document.createElement('div');s.id='gStage';s.className='g-stage';
  s.innerHTML=`<div class="g-gift" id="gGift"></div><button type="button" class="g-box" id="gBox" aria-label="打开礼物盒"><span class="g-b">${gBoxBody()}</span><span class="g-l">${gBoxLid()}</span></button>`;
  $('#endBear').after(s);
  $('#gBox').addEventListener('click',()=>{if(!gS.shown||(!reduced&&performance.now()-(gS.shownAt||0)<450))return;audio();gOpen()});
  $('#gGift').addEventListener('click',()=>{const g=gNow();if(!g||!gS.open)return;audio();const el=$('#gGift');el.classList.remove('g-tap');void el.offsetWidth;el.classList.add('g-tap');say(g.n+'！')});
  return s;
}
const _g_endScene=pEndScene;
pEndScene=function(){
  _g_endScene();
  const st=G.story,g=(st&&G_GIFT[st.id])||(!st?rand(Object.values(G_GIFT)):null),box=$('#pEnd');gClear();
  const s=gStage();s.className='g-stage';s.hidden=!g;
  const gf=$('#gGift');if(gf)gf.classList.remove('g-tap');
  if(!g||!box){gS={run:-1};return}
  gS={run:pEndRun,gift:g,T:[],shown:false,open:false,spoke:false,guests:box.classList.contains('guests')};
  box.classList.add('qgift');
  if(gf)gf.innerHTML=g.a();
  const hb=$('#pHome');if(hb){hb.classList.add('g-hold');hb.classList.remove('p-bounce')}
  $('#end').classList.add('g-on');
};
// 结尾说的话：先只说故事结果；盒子打开后再说「礼物名！」＋短夸奖。点小熊重听时按当时进行到哪一步说
const _g_play=playEndSummary;
playEndSummary=function(){
  const g=gNow();if(!g)return _g_play();
  clearTimeout(endIdleT);const box=$('#endTalk'),lines=gS.open?[END_LINES[0],g.n+'！',END_LINES[1]]:[END_LINES[0]];
  speakSeq(lines,(i,t)=>{box.textContent=t;box.classList.remove('pop');void box.offsetWidth;box.classList.add('pop');$('#endBear').classList.add('talking')},
    ()=>{$('#endBear').classList.remove('talking');if(!gNow())return;gS.outroDone=true;if(!gS.shown)gShow();if(gS.open){if(!gS.said)gSay();armEndIdle()}});
  // 谢谢那句比较长时（小客人约 8 秒），不等说完：开始说 3 秒后盒子就出来，免得回家按钮太晚
  if(!gS.shown&&!gS.early){gS.early=true;gAt(G_T.early,gShow)}
};
function gShow(){
  if(gS.shown)return;
  // 小客人：爸爸妈妈挥手说完谢谢再出盒子（挥手从 2.7 秒开始，约 1.6 秒）
  const wait=gS.guests&&!reduced?Math.max(0,4300-(performance.now()-gS.t0)):0;
  if(wait>60){gAt(wait,gShow);return}
  gS.shown=true;gS.shownAt=performance.now();const s=$('#gStage')||gStage();if(s){s.classList.add('on');if(!reduced)s.classList.add('hop')}
  bell(784,0,.25,.06);bell(1175,.1,.3,.05);
  gAt(G_T.hand,()=>{if(!gS.open)pTapHand($('#gBox'),false)});
  gAt(G_T.auto,()=>gOpen());
}
function gOpen(){
  const g=gNow();if(!g||!gS.shown||gS.open)return;
  gS.open=true;gClear();
  const s=$('#gStage')||gStage();if(s){s.classList.remove('hop');s.classList.add('open')}
  document.querySelectorAll('.p-hand').forEach(h=>h.remove());
  sGood();if(!reduced){const r=$('#gBox').getBoundingClientRect();burst(r.left+r.width/2,r.top+r.height*.3)}
  const hasOpen=playVerb('verb_open',{immediate:true,bubble:false});
  armEndIdle();   // 30 秒自动回首页从这里开始算
  if(gS.outroDone)gAt(reduced?150:(hasOpen?1050:550),gSay);   // 谢谢那句还没说完：说完再说礼物名（playEndSummary 里接着说）
  gAt(G_T.home,()=>{
    const hb=$('#pHome');if(hb){hb.classList.remove('g-hold','p-wait')}
    if(gS.guests)$('#pEnd').classList.add('gleave');   // 小客人：礼物出来以后再一起走
    gS.home=true;gHint();
  });
}
// 小熊说「礼物名！」＋原来那句短夸奖
function gSay(){
  const g=gNow();if(!g||gS.said)return;gS.said=true;const box=$('#endTalk');
  speakSeq([g.n+'！',END_LINES[1]],(i,t)=>{box.textContent=t;box.classList.remove('pop');void box.offsetWidth;box.classList.add('pop');$('#endBear').classList.add('talking')},
    ()=>{$('#endBear').classList.remove('talking');gS.spoke=true;gHint();armEndIdle()});
}
// 话说完、回家按钮也出来以后：回家按钮轻轻跳＋小手点一下（借原来的 pHomeGo，只一次）
function gHint(){if(!gS.spoke||!gS.home)return;pSpoke=pEndRun;pShown=pEndRun;pHomeGo()}
// 记下进结尾页的时刻（小客人等挥手用）
HOOKS.beforeFinish.push(()=>{gS={run:-1}});
HOOKS.afterFinish.push(()=>{if(gS.run===pEndRun)gS.t0=performance.now()-0});
HOOKS.beforeShow.push(id=>{if(id!=='end'){gClear();const s=$('#gStage');if(s)s.className='g-stage';const gf=$('#gGift');if(gf)gf.classList.remove('g-tap');$('#end').classList.remove('g-on')}});
   // 等第一站的话和排队的提示都过去，免得冲掉结尾的话（只在检查时用）

/* ================= 海边一日游（13 第 11 节）：小熊和熊爸爸、熊妈妈 ================= */
/* ---------- 素材 ---------- */
const QB_BG=(o={})=>qBand(`<rect width="1000" height="460" fill="#F6E9CF"/>
  <rect y="96" width="1000" height="${o.sea||92}" fill="${QC.sea}"/><path d="M60 128 q16 -9 32 0 q16 9 32 0 M380 118 q16 -9 32 0 q16 9 32 0 M700 136 q16 -9 32 0 q16 9 32 0" fill="none" stroke="${QC.cream}" stroke-width="3" stroke-linecap="round"/>
  <path d="M0 ${96+(o.sea||92)} Q125 ${86+(o.sea||92)} 250 ${96+(o.sea||92)} T500 ${96+(o.sea||92)} T750 ${96+(o.sea||92)} T1000 ${94+(o.sea||92)} V460 H0Z" fill="${QC.sand}"/>
  <path d="M0 ${100+(o.sea||92)} Q125 ${90+(o.sea||92)} 250 ${100+(o.sea||92)} T500 ${100+(o.sea||92)} T750 ${100+(o.sea||92)} T1000 ${98+(o.sea||92)}" fill="none" stroke="${QC.cream}" stroke-width="5" opacity=".8"/>
  ${[[120,330],[300,420],[520,350],[760,410],[900,320],[60,440]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3" fill="#D6AF6E"/>`).join('')}`);
const QB_UMB=qSv('0 0 240 250',`<path d="M118 242 L124 46" ${QLN} stroke-width="5"/><path ${QL} d="M8 78 Q120 -34 236 72 Z" fill="${QC.red}"/><path ${QL} d="M48 72 Q96 -16 122 66 M122 66 Q154 -16 196 70" fill="${QC.cream}"/><circle ${QL} cx="124" cy="10" r="6" fill="${QC.yel}"/>`,'qumb');
const QB_CHAIR=qSv('0 0 200 130',`<path d="M30 126 L58 70 M170 126 L142 70 M50 126 L150 70" ${QLN} stroke-width="5" stroke="${QC.dk}"/><path d="M50 126 L150 70" ${QLN}/>
  <rect ${QL} x="20" y="58" width="160" height="16" rx="6" fill="${QC.wood}"/><path ${QL} d="M24 60 L40 6 H160 L176 60 Z" fill="#7FA6C2"/><path d="M58 8 L52 58 M100 7 V58 M142 8 L148 58" stroke="${QC.cream}" stroke-width="10" opacity=".85"/><path ${QLN} d="M24 60 L40 6 H160 L176 60"/>`,'qchair');
const QB_HAT=qSv('0 0 100 60',`<ellipse ${QL} cx="50" cy="44" rx="46" ry="12" fill="#E9C77E"/><path ${QL} d="M26 44 Q26 8 50 8 Q74 8 74 44 Z" fill="#E9C77E"/><path d="M26.5 36 Q50 44 73.5 36" stroke="${QC.red}" stroke-width="7" fill="none"/>`,'qhat');
const qBucket=(c,sz=1)=>qSv('0 0 80 84',`<path d="M16 22 Q40 -8 64 22" ${QLN} stroke-width="3.4"/><path ${QL} d="M10 24 H70 L62 80 H18 Z" fill="${c}"/><ellipse ${QL} cx="40" cy="24" rx="30" ry="7" fill="${QC.cream}"/><path d="M14 46 H66" stroke="${QC.cream}" stroke-width="5" opacity=".6"/>`,'qbucket');
const QB_SHOVEL=qSv('0 0 50 100',`<rect ${QL} x="21" y="4" width="8" height="54" rx="4" fill="${QC.yel}"/><rect ${QL} x="14" y="2" width="22" height="10" rx="5" fill="${QC.yel}"/><path ${QL} d="M8 56 H42 L38 88 Q25 100 12 88 Z" fill="${QC.green}"/>`,'qshovel');
// 贝壳（扇贝）、小海星、小石头
const qShell=(c='#F2B7A6',big=1)=>qSv('0 0 80 72',`<g transform="translate(40 40) scale(${big}) translate(-40 -40)"><path ${QL} d="M40 66 L10 30 Q12 6 40 6 Q68 6 70 30 Z" fill="${c}"/><path d="M40 64 L26 12 M40 64 L40 8 M40 64 L54 12 M40 64 L16 22 M40 64 L64 22" fill="none" stroke="${QO}" stroke-width="1.8" opacity=".55"/><path ${QL} d="M32 62 H48 L44 70 H36 Z" fill="${c}"/></g>`,'qshell');
const qStar=(c='#E8833A',big=1)=>qSv('0 0 80 80',`<g transform="translate(40 42) scale(${big})"><path ${QL} d="M0 -32 L9 -11 L31 -10 L14 4 L20 27 L0 14 L-20 27 L-14 4 L-31 -10 L-9 -11 Z" fill="${c}"/>${[[0,-18],[10,-4],[-10,-4],[6,10],[-6,10],[0,0]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2" fill="${QC.cream}" opacity=".8"/>`).join('')}</g>`,'qstar');
const QB_STONE=qSv('0 0 80 60',`<path ${QL} d="M10 44 Q8 20 34 14 Q60 10 70 30 Q76 50 50 52 Q20 56 10 44 Z" fill="#A9A39A"/><path d="M26 26 Q34 22 42 24" stroke="${QC.cream}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>`,'qstone');
// 挂牌（桶上的小牌子：画贝壳或海星）
const qTag=b=>`<div class="qtag">${qSv('0 0 60 52',`<path d="M30 0 V8" ${QLN}/><rect ${QL} x="4" y="8" width="52" height="42" rx="8" fill="${QC.cream}"/><svg x="10" y="11" width="40" height="36" viewBox="0 0 80 76">${b}</svg>`)}</div>`;
const QB_SHELLB=`<path ${QL} d="M40 66 L10 30 Q12 6 40 6 Q68 6 70 30 Z" fill="#F2B7A6"/><path d="M40 64 L26 12 M40 64 L40 8 M40 64 L54 12" fill="none" stroke="${QO}" stroke-width="1.8" opacity=".55"/>`;
const QB_STARB=`<path ${QL} transform="translate(40 40)" d="M0 -32 L9 -11 L31 -10 L14 4 L20 27 L0 14 L-20 27 L-14 4 L-31 -10 L-9 -11 Z" fill="#E8833A"/>`;
// 沙块（小桶扣出来的）；宽 w（--u），一块比上一块至少大 1.5 倍
// 沙堡的一层（S-32，13 第 9.8 节）：上面一排城垛、中间一个拱门小窗、沙子的小点，叠起来就是一座沙堡
const qSand=()=>qSv('0 0 100 70',`<path ${QL} d="M10 66 L14 16 H24 V6 H36 V16 H44 V6 H56 V16 H64 V6 H76 V16 H86 L90 66 Z" fill="#E2BC79"/><path ${QL} d="M41 66 V50 Q41 40 50 40 Q59 40 59 50 V66 Z" fill="#B98A4E"/><path d="M15 28 H85" stroke="#C99E58" stroke-width="2.4"/>${[[24,40],[74,46],[30,56],[70,58],[20,48],[80,34]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.8" fill="#C99E58"/>`).join('')}`,'qsand');
const QB_FLAG=qSv('0 0 40 70',`<path d="M10 68 V8" ${QLN} stroke-width="3"/><path ${QL} d="M10 8 L36 18 L10 28 Z" fill="${QC.red}"/><circle cx="20" cy="18" r="3" fill="${QC.cream}"/>`,'qsflag');
// 脚印：熊爸爸（大熊掌）、海鸥（三叉小爪）、小熊（小一号熊掌）、小螃蟹（横着的两排小点）
const qPaw=(s)=>`<g transform="scale(${s})"><ellipse cx="0" cy="6" rx="9" ry="10" fill="#9E733D"/><circle cx="-9" cy="-9" r="3.6" fill="#9E733D"/><circle cx="-3" cy="-13" r="3.6" fill="#9E733D"/><circle cx="4" cy="-13" r="3.6" fill="#9E733D"/><circle cx="10" cy="-9" r="3.6" fill="#9E733D"/></g>`;
const QB_PRINT={
  dad:()=>qSv('0 0 70 120',[[46,102],[24,74],[46,46],[24,18]].map(([x,y],i)=>`<g transform="translate(${x} ${y}) rotate(${i%2?-8:8})">${qPaw(1.15)}</g>`).join(''),'qprint'),
  cub:()=>qSv('0 0 70 120',[[42,104],[28,80],[42,56],[28,32],[42,8]].map(([x,y],i)=>`<g transform="translate(${x} ${y}) rotate(${i%2?-8:8})">${qPaw(.68)}</g>`).join(''),'qprint'),
  gull:()=>qSv('0 0 70 120',[[44,104],[26,78],[44,52],[26,26]].map(([x,y])=>`<g transform="translate(${x} ${y})" stroke="#9E733D" stroke-width="3.6" stroke-linecap="round" fill="none"><path d="M0 8 V-6 M0 -6 L-7 -14 M0 -6 L0 -16 M0 -6 L7 -14"/></g>`).join(''),'qprint'),
  crab:()=>qSv('0 0 70 120',[...Array(7).keys()].map(i=>`<circle cx="${22+(i%2)*4}" cy="${8+i*17}" r="3.4" fill="#9E733D"/><circle cx="${48-(i%2)*4}" cy="${8+i*17}" r="3.4" fill="#9E733D"/>`).join(''),'qprint')
};
const QB_GULL=qSv('0 0 100 100',`<path ${QL} d="M70 74 L68 92 M58 76 L56 92" fill="none"/><path d="M62 92 l-8 4 M70 92 l-8 4" stroke="#E8833A" stroke-width="3" stroke-linecap="round"/><ellipse ${QL} cx="56" cy="60" rx="30" ry="20" fill="#FBF3E4"/><path class="qwing" ${QL} d="M40 54 Q60 36 86 58 Q66 62 46 64 Z" fill="#B9B6AE"/><circle ${QL} cx="30" cy="40" r="16" fill="#FBF3E4"/><path ${QL} d="M14 40 L0 44 L14 48 Z" fill="${QC.yel}"/><circle cx="26" cy="37" r="2.8" fill="${QO}"/>`,'qgull');
const QB_CRAB=qSv('0 0 100 80',`<path d="M24 56 l-14 10 M30 62 l-10 14 M76 56 l14 10 M70 62 l10 14" ${QLN}/><ellipse ${QL} cx="50" cy="50" rx="30" ry="20" fill="#E58E73"/><path ${QL} d="M24 44 Q8 34 14 16 Q22 24 28 22 Q22 30 30 38 Z M76 44 Q92 34 86 16 Q78 24 72 22 Q78 30 70 38 Z" fill="#E58E73"/><path d="M42 32 V22 M58 32 V22" ${QLN}/><circle cx="42" cy="20" r="4" fill="${QO}"/><circle cx="58" cy="20" r="4" fill="${QO}"/><path d="M44 56 Q50 60 56 56" ${QLN} stroke-width="2"/>`,'qcrab');
// 拖鞋：颜色、花纹（小花／小点）；左右两只左右对称
const qSlip=(c,pat,right)=>qSv('0 0 60 100',`<g ${right?'transform="translate(60 0) scale(-1 1)"':''}><path ${QL} d="M30 6 Q52 6 52 34 Q54 70 44 92 Q30 100 18 92 Q8 70 8 36 Q8 6 30 6 Z" fill="${c}"/><path ${QL} d="M10 40 Q30 26 50 40 L50 54 Q30 42 10 54 Z" fill="${QC.cream}"/>${pat==='dot'?[[30,72],[22,82],[38,82],[30,20],[20,28],[40,28]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.2" fill="${QC.cream}"/>`).join(''):pat==='flower'?[[30,74],[30,20]].map(([x,y])=>`<g transform="translate(${x} ${y})">${[0,72,144,216,288].map(a=>`<circle cx="${(6*Math.cos(a*Math.PI/180)).toFixed(1)}" cy="${(6*Math.sin(a*Math.PI/180)).toFixed(1)}" r="3.6" fill="${QC.cream}"/>`).join('')}<circle r="2.6" fill="${QC.yel}"/></g>`).join(''):''}</g>`,'qslip');
const QB_SLIPC=[['#D9573B','红'],['#7FA6C2','蓝'],['#E3A93B','黄'],['#8FAE83','绿']];

/* ---------- 每站留在沙滩上的结果（远处的小图） ---------- */
function qbKeep(i){
  const k=[];
  if(i>0)k.push(qo(7,27,9,`${qSv('0 0 240 250',`<path d="M118 242 L124 46" ${QLN} stroke-width="8"/><path ${QL} stroke-width="6" d="M8 78 Q120 -34 236 72 Z" fill="${QC.red}"/>`)}`,{cls:'qkeep',py:22,pw:7}));
  if(i>1)k.push(qo(14,33,4.5,qBucket('#7FA6C2'),{cls:'qkeep',px:17,py:27,pw:3.6}));
  if(i>2)k.push(qo(21,31,5,qSand(),{cls:'qkeep',px:26,py:26,pw:4}));
  return k.join('');
}
const Q_SUN=qSv('0 0 100 100',`<circle cx="50" cy="50" r="44" fill="#EFC36A" opacity=".9"/>`);
const qbStage=(cls,i,inner,o)=>qStage('qbeach '+cls,QB_BG(o)+qo(90,13,6.5,Q_SUN,{cls:'qkeep',px:88,py:9,pw:6})+qbKeep(i),inner);

/* ---------- 第 1 站：搭小窝（上面、下面、旁边、里面） ---------- */
const QB_THING={hat:{n:'帽子',a:()=>QB_HAT,w:10},bucket:{n:'小桶',a:()=>qBucket('#7FA6C2'),w:7},shovel:{n:'小铲子',a:()=>QB_SHOVEL,w:6}};
const QB_POS={on:'上面',under:'下面',beside:'旁边'};
function qbNest(lv){return ()=>{
  let cmds;
  const ks=shuffle(['hat','bucket','shovel']);
  if(lv===1)cmds=shuffle([{k:ks[0],p:'on'},{k:ks[1],p:'under'}]);
  else if(lv===2){const ps=shuffle(['on','under','beside']);cmds=ks.map((k,i)=>({k,p:ps[i]}))}
  else{const hp=rand(['on','beside']),bp=hp==='on'?rand(['under','beside']):'under';cmds=[{k:'hat',p:hp},{k:'bucket',p:bp},{k:'shovel',p:'in'}]}
  const line=c=>c.p==='in'?'小铲子放进小桶里。':`${QB_THING[c.k].n}放在椅子${QB_POS[c.p]}。`;
  const R={mech:'q-nest',key:'qb_nest',ask:'搭小窝',speech:'到海边啦！我们来搭小窝。',mark:'⛱️',qCmds:cmds,mount(box,api){
    pWhenQuiet(()=>speak('qb_cmd_'+cmds[0].k+'_'+cmds[0].p,line(cmds[0])),pEst(R.speech)+700);
    const zones=['on','under','beside'].map(p=>qo({on:50,under:50,beside:74}[p],{on:62,under:88,beside:88}[p],{on:22,under:16,beside:13}[p],`<div class="qz-in"></div>`,{a:'b',cls:'qz qt',attr:` data-p="${p}"`,px:{on:50,under:50,beside:77}[p],py:{on:58,under:79,beside:84}[p],pw:{on:20,under:15,beside:11}[p]})).join('');
    box.innerHTML=`<div class="mech qmech qb-nest">${qbStage('qs-nest',0,
      qo(50,86,31,QB_UMB,{a:'b',px:50,py:76,pw:34})+qo(50,90,26,QB_CHAIR,{a:'b',px:50,py:80,pw:27})+zones
      +qBearEl('dad',17,'qo qb qpar',` style="--x:16;--y:94;--px:12;--py:99;--w:17;--pw:10"`)+qBearEl('mom',17,'qo qb qpar',` style="--x:84;--y:94;--px:90;--py:99;--w:17;--pw:10"`))}
      ${qTray(cmds.map(c=>qPiece(c.k,QB_THING[c.k].w,QB_THING[c.k].a())).join(''))}</div>`;
    let n=0;const cur=()=>cmds[n];
    const cfg={targets:()=>[...box.querySelectorAll('.qz')].concat([...box.querySelectorAll('.qz .qp[data-k="bucket"]')].map(b=>b.closest('.qz'))),
      onWrong:(el,t)=>{const c=cur();api.wrong(t,'qb_cmd_'+c.k+'_'+c.p,line(c))},
      drop:(el,t)=>{const c=cur();if(!c||el.dataset.k!==c.k)return 'no';
        if(c.p==='in'){if(!t.querySelector('.qp[data-k="bucket"]'))return 'no';qPut(el,t.querySelector('.qp[data-k="bucket"]'));el.classList.add('qin')}
        else{if(t.dataset.p!==c.p)return 'no';qPut(el,t.querySelector('.qz-in'))}
        api.good(c.k==='hat'?'hat':'');n++;   // 版本 44（ENG-108）：帽子是核心词
        if(n<cmds.length)qSay('qb_cmd_'+cmds[n].k+'_'+cmds[n].p,line(cmds[n]),700);
        else qGo(R,box,500,()=>{box.querySelector('.qs-nest').classList.add('qdone');api.done(box)});
        return 'ok'}};
    bindSet(box,cfg,'.qp','.qz');
    return()=>{const c=cur();if(!c)return;const p=box.querySelector(`.tray .qp[data-k="${c.k}"]`);hintOn(p,c.p==='in'?box.querySelector('.qz .qp[data-k="bucket"]'):box.querySelector(`.qz[data-p="${c.p}"]`))};
  }};
  return R;
}}

/* ---------- 第 2 站：捡贝壳（按种类分） ---------- */
function qbShells(lv){return ()=>{
  const n=lv===1?2:3,items=[];
  const sc=['#F2B7A6','#FBF3E4','#E9C77E'],tc=['#E8833A','#D9573B','#E3A93B'];
  for(let k=0;k<n;k++){items.push({g:'shell',a:lv===3?qShell(sc[k%3],k===0?1.25:k===1?.8:1):qShell('#F2B7A6')});items.push({g:'star',a:lv===3?qStar(tc[k%3],k===0?1.2:k===1?.8:1):qStar('#E8833A')})}
  if(lv>=2)items.push({g:'stone',a:QB_STONE});
  const spots=shuffle([[12,62],[26,80],[40,64],[54,84],[66,62],[80,80],[92,64],[32,94],[72,94]]),pspots=shuffle([[12,52],[34,60],[60,54],[86,60],[18,74],[46,76],[76,74],[30,92],[64,92]]);
  const L=shuffle(items);
  const R={mech:'q-shells',key:'qb_shell',ask:'贝壳、海星分一分',speech:'捡贝壳啦！贝壳放进贝壳桶，海星放进海星桶。',mark:'🐚',mount(box,api){
    box.innerHTML=`<div class="mech qmech qb-shells">${qbStage('qs-shells',1,
      L.map((x,i)=>qo(spots[i][0],spots[i][1],x.g==='stone'?7:8.4,`<div class="piece dz bare qp" data-k="${x.g}">${x.a}</div>`,{px:pspots[i][0],py:pspots[i][1],pw:x.g==='stone'?5.6:6.4})).join('')
      +['shell','star'].map((g,i)=>qo(i?78:22,52,12,`${qTag(g==='shell'?QB_SHELLB:QB_STARB)}${qBucket(i?'#E3A93B':'#7FA6C2')}<div class="qin-b"></div>`,{a:'b',cls:'qbin qt',attr:` data-g="${g}"`,px:i?78:22,py:42,pw:11})).join(''),{sea:70})}</div>`;
    const left=()=>box.querySelectorAll('.qs-shells > .qo > .qp:not([data-k="stone"])').length;
    const cfg={targets:()=>[...box.querySelectorAll('.qbin')],onWrong:(el,t)=>api.wrong(t,'qb_shell_no','看看桶上的牌子哦'),
      drop:(el,t)=>{if(el.dataset.k==='stone')return 'no';if(el.dataset.k!==t.dataset.g)return 'no';
        const o=el.parentElement;qPut(el,t.querySelector('.qin-b'));o.remove();api.good(el.dataset.k==='shell'?'shell':'starfish');
        if(!left())qGo(R,box,400,()=>{box.querySelector('.qs-shells').classList.add('qdone');api.done(box)});return 'ok'}};
    bindSet(box,cfg,'.qp','.qbin');
    return()=>{const p=box.querySelector('.qs-shells > .qo > .qp:not([data-k="stone"])');if(p)hintOn(p,box.querySelector(`.qbin[data-g="${p.dataset.k}"]`))};
  }};
  return R;
}}

/* ---------- 第 3 站：叠沙堡（从大到小叠上去） ---------- */
function qbCastle(lv){return ()=>{
  const n=lv===1?2:lv===2?3:4,outline=lv===1;
  const W=(lv===1?[28,13.5]:lv===2?[27.5,17.5,11]:[26.9,17.9,11.9,8]),H=w=>w*.7;   // 版本 54（13 第 8 节 7.101）：★1 拉大至 2.07 倍宽/4.3 倍面积，★2/★3 阶梯分明
  const R={mech:'q-castle',key:'qb_castle',ask:'从大到小叠沙堡',speech:'堆沙堡啦！从大到小，一块一块叠上去。',mark:'🏰',mount(box,api){
    // 一摞格子：最下面最大；★ 画轮廓
    let st='';W.forEach((w,i)=>{st+=`<div class="qcs qt${i===0?' next':''}" data-i="${i}" style="--sw:${w}">${outline?`<div class="qghost">${qSand()}</div>`:''}</div>`});
    box.innerHTML=`<div class="mech qmech qb-castle">${qbStage('qs-castle',2,
      qo(50,90,30,`<div class="qstack">${st}<div class="qtop"></div></div>`,{a:'b',cls:'qstk',px:50,py:90,pw:30})
      +qo(84,74,6,`${qBucket('#7FA6C2')}`,{px:86,py:60,pw:5})+qo(90,82,4.6,`${qBucket('#E3A93B')}`,{px:90,py:70,pw:4})+qo(78,84,3.6,`${qBucket(QC.red)}`,{px:82,py:72,pw:3})
      +qBearEl('cub',11,'qo qb',` style="--x:15;--y:94;--px:14;--py:94;--w:11;--pw:9"`))}
      ${qTray(shuffle(W.map((w,i)=>({w,i}))).map(({w,i})=>qPiece('s'+i,w,qSand(),` data-i="${i}"`)).join(''))}</div>`;
    let k=0;
    const cfg={targets:()=>[...box.querySelectorAll('.qcs.next')],onWrong:(el,t)=>{api.wrong(t,'qb_castle_no','再比一比大小哦')},
      drop:(el,t)=>{if(+el.dataset.i!==k){el.classList.add('qslide');setTimeout(()=>el.classList.remove('qslide'),600);return 'no'}
        qPut(el,t);t.classList.remove('next');t.classList.add('full');api.good('');k++;
        const nx=box.querySelector(`.qcs[data-i="${k}"]`);if(nx){nx.classList.add('next');return 'ok'}
        qGo(R,box,350,()=>{box.querySelector('.qtop').innerHTML=QB_FLAG;box.querySelector('.qs-castle').classList.add('qdone');api.done(box)});return 'ok'}};
    bindSet(box,cfg,'.qp','.qcs');
    return()=>hintOn(box.querySelector(`.tray .qp[data-i="${k}"]`),box.querySelector('.qcs.next'));
  }};
  return R;
}}

/* ---------- 第 4 站：谁的脚印 ---------- */
const QB_WHO={dad:{n:'熊爸爸',a:()=>qBearEl('dad',13),w:13},gull:{n:'海鸥',a:()=>QB_GULL,w:9},cub:{n:'小熊',a:()=>qBearEl('cub',8.6),w:8.6},crab:{n:'小螃蟹',a:()=>QB_CRAB,w:8}};
function qbPrints(lv){return ()=>{
  const ks=shuffle((lv===1?['dad','gull']:lv===2?['dad','gull','cub']:['dad','gull','cub','crab']));
  const n=ks.length,xs=k=>50+(k-(n-1)/2)*(n>3?22:26),pxs=k=>50+(k-(n-1)/2)*(n>3?24:30);
  const R={mech:'q-prints',key:'qb_print',ask:'这是谁的脚印？',speech:'沙滩上有好多脚印！把它们送到自己的脚印前面。',mark:'🐾',mount(box,api){
    box.innerHTML=`<div class="mech qmech qb-prints">${qbStage('qs-prints',3,
      ks.map((k,i)=>qo(xs(i),70,8.4,`${QB_PRINT[k]()}`,{a:'b',cls:'qtrail',px:pxs(i),py:68,pw:9})+qo(xs(i),97,12,`<div class="qspot-in"></div>`,{a:'b',cls:'qspot qt',attr:` data-k="${k}"`,px:pxs(i),py:97,pw:11.5})).join(''),{sea:62})}
      ${qTray(shuffle(ks).map(k=>qPiece(k,QB_WHO[k].w,QB_WHO[k].a())).join(''))}</div>`;
    let left=n;
    const cfg={targets:()=>[...box.querySelectorAll('.qspot:not(.full)')],onWrong:(el,t)=>api.wrong(t,'qb_print_no','看看脚印的样子哦'),
      drop:(el,t)=>{if(el.dataset.k!==t.dataset.k)return 'no';qPut(el,t.querySelector('.qspot-in'));t.classList.add('full');api.good({dad:'bear',cub:'bear',gull:'bird',crab:'crab'}[el.dataset.k]);
        if(!--left)qGo(R,box,400,()=>{box.querySelector('.qs-prints').classList.add('qdone');api.done(box)});return 'ok'}};
    bindSet(box,cfg,'.qp','.qspot');
    return()=>{const p=box.querySelector('.tray .qp');if(p)hintOn(p,box.querySelector(`.qspot[data-k="${p.dataset.k}"]`))};
  }};
  return R;
}}

/* ---------- 第 5 站：找拖鞋（配成一双） ---------- */
function qbSlippers(lv){return ()=>{
  let prs;
  if(lv===1)prs=shuffle(QB_SLIPC).slice(0,2).map(c=>({c:c[0],p:''}));
  else if(lv===2)prs=shuffle(QB_SLIPC).slice(0,3).map(c=>({c:c[0],p:''}));
  else{const [a,b]=shuffle(QB_SLIPC);prs=[{c:a[0],p:'flower'},{c:a[0],p:'dot'},{c:b[0],p:''}]}
  prs=shuffle(prs).map((x,i)=>Object.assign(x,{i}));
  const R={mech:'q-slip',key:'qb_slip',ask:'把拖鞋配成一双',speech:'要回家啦！把一样的拖鞋配成一双。',mark:'🩴',mount(box,api){
    box.innerHTML=`<div class="mech qmech qb-slip">${qbStage('qs-slip',4,
      `<div class="qo qmat" style="--x:50;--y:64;--px:50;--py:52;--w:60;--pw:52"></div>`
      +prs.map((x,i)=>qo(50+(i-(prs.length-1)/2)*20,64,15,`<div class="qpair"><div class="qsl">${qSlip(x.c,x.p,false)}</div><div class="qsr"></div></div>`,{cls:'qpr qt',attr:` data-i="${i}"`,px:50+(i-(prs.length-1)/2)*30,py:52,pw:15})).join('')
      +qBearEl('dad',12,'qo qb qfam',` style="--x:9;--y:96;--px:18;--py:99;--w:12;--pw:10"`)+qBearEl('mom',12,'qo qb qfam',` style="--x:91;--y:96;--px:82;--py:99;--w:12;--pw:10"`)+qBearEl('cub',8,'qo qb qfam',` style="--x:80;--y:97;--px:50;--py:99;--w:8;--pw:7"`),{sea:58})}
      ${qTray(shuffle(prs).map(x=>qPiece('p'+x.i,6.4,qSlip(x.c,x.p,true),` data-i="${x.i}"`)).join(''))}</div>`;
    let left=prs.length;
    const cfg={targets:()=>[...box.querySelectorAll('.qpr:not(.full)')],onWrong:(el,t)=>api.wrong(t,lv===3?'qb_slip_no3':'qb_slip_no',lv===3?'看看上面的花纹哦':'看看颜色哦'),
      drop:(el,t)=>{if(el.dataset.i!==t.dataset.i)return 'no';qPut(el,t.querySelector('.qsr'));t.classList.add('full');api.good('');
        if(!--left)qGo(R,box,400,()=>{box.querySelector('.qs-slip').classList.add('qdone');playVerb('verb_wash');api.done(box)});return 'ok'}};
    bindSet(box,cfg,'.qp','.qpr');
    return()=>{const p=box.querySelector('.tray .qp');if(p)hintOn(p,box.querySelector(`.qpr[data-i="${p.dataset.i}"]`))};
  }};
  return R;
}}

/* ---------- 结尾：夕阳下一家人坐在小窝前看沙堡 ---------- */
const qbEnd=()=>`<svg viewBox="0 0 800 300" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
  <rect width="800" height="300" rx="18" fill="#F4C99A"/><circle cx="600" cy="150" r="70" fill="#E8833A" opacity=".85"/><rect y="130" width="800" height="70" fill="#C58F8B" opacity=".9"/><path d="M0 200 Q200 186 400 200 T800 198 V300 H0Z" fill="#E2BC79"/>
  <path class="qwave" d="M470 200 Q520 190 570 200 T670 200" fill="none" stroke="${QC.cream}" stroke-width="5" stroke-linecap="round"/>
  <g transform="translate(70 40) scale(.7)"><path d="M118 242 L124 46" ${QLN} stroke-width="5"/><path ${QL} d="M8 78 Q120 -34 236 72 Z" fill="${QC.red}"/><path ${QL} d="M48 72 Q96 -16 122 66 M122 66 Q154 -16 196 70" fill="${QC.cream}"/></g>
  <g transform="translate(470 172)">${[[0,0,60],[10,-28,40],[18,-48,26]].map(([x,y,w])=>`<svg x="${x}" y="${y}" width="${w}" height="${w*.7}" viewBox="0 0 100 70">${qSand().replace(/<\/?svg[^>]*>/g,'')}</svg>`).join('')}<path d="M31 -48 V-70" ${QLN}/><path ${QL} d="M31 -70 L46 -64 L31 -58Z" fill="${QC.red}"/></g>
  ${qFig(Q_FAM.dad(),110,120,90)}${qFig(Q_FAM.mom(),200,124,86)}${qFig(Q_FAM.cub(),300,170,60)}
  ${[[390,250],[404,256],[420,250],[434,256]].map(([x,y],i)=>`<g transform="translate(${x} ${y})">${qSlip(i<2?'#7FA6C2':QC.red,'',i%2).replace('<svg','<svg width="12" height="20"')}</g>`).join('')}
</svg>`;

qStory('beach',{icon:'🏖️',title:'海边一日游',go:'今天和爸爸妈妈去海边',intro:'今天小熊和爸爸妈妈去海边玩一整天！',outro:'海边真好玩！下次再来！',praise:'你真会玩沙子！',
  taskText:'洗澡或玩沙时，拿大小不同的杯子从大到小叠起来；在湿沙地上踩个脚印，猜猜是谁的；回家把鞋子一双一双摆好。',
  task:'beach',marks:['⛱️','🐚','🏰','🐾','🩴'],end:qbEnd,
  steps:[['spatial','搭小窝，放上面、放下面',lv=>qbNest(lv)()],['classify','捡贝壳，分一分',lv=>qbShells(lv)()],['compare','堆沙堡，从大到小',lv=>qbCastle(lv)()],['logic','谁的脚印，想一想',lv=>qbPrints(lv)()],['observe','找拖鞋，配一双',lv=>qbSlippers(lv)()]]});

/* ================= 公园寻宝（13 第 12 节）：帮小松鼠找回松果 ================= */
/* ---------- 素材 ---------- */
const QP_BG=(o={})=>qBand(`<rect width="1000" height="460" fill="#F3E6D0"/><path d="M0 ${o.h||150} Q250 ${(o.h||150)-30} 500 ${o.h||150} T1000 ${(o.h||150)-10} V460 H0Z" fill="#B8C9A0"/><path d="M0 ${(o.h||150)+70} Q300 ${(o.h||150)+40} 640 ${(o.h||150)+66} T1000 ${(o.h||150)+56} V460 H0Z" fill="${QC.grass}"/>
  ${[[90,400],[260,330],[480,430],[700,360],[900,420]].map(([x,y])=>`<path d="M${x} ${y} l-6 -14 M${x} ${y} l0 -16 M${x} ${y} l6 -14" stroke="#7E9F72" stroke-width="3" stroke-linecap="round"/>`).join('')}${o.extra||''}`);
// 小松鼠（120×140，大尾巴、挎小篮子）
const qSquirrel=(basket=true,hold='')=>`<path ${QL} d="M86 128 Q124 120 116 74 Q110 40 88 34 Q74 32 74 50 Q92 50 96 74 Q100 104 78 116 Z" fill="#C77A39"/><path d="M90 46 Q104 60 104 84" fill="none" stroke="#E9A15B" stroke-width="5" stroke-linecap="round" opacity=".7"/>
  <ellipse ${QL} cx="56" cy="114" rx="26" ry="22" fill="#D58842"/><ellipse cx="56" cy="118" rx="14" ry="13" fill="#F1D3B0"/>
  <path ${QL} d="M34 50 L32 26 L48 40 Z M78 50 L80 26 L64 40 Z" fill="#D58842"/><circle ${QL} cx="56" cy="64" r="28" fill="#D58842"/><ellipse ${QL} cx="56" cy="76" rx="13" ry="9" fill="#F1D3B0"/><ellipse cx="56" cy="71" rx="4.4" ry="3.2" fill="${QO}"/>${qEyes(45,67,60,3.4)}${qCheek(38,74,72,4)}
  <path d="M51 79 Q56 83 61 79" fill="none" stroke="${QO}" stroke-width="2" stroke-linecap="round"/>
  ${basket?`<g transform="translate(16 104)"><g class="qbsk"><path d="M4 6 Q20 -16 36 6" ${QLN} stroke-width="3"/><path ${QL} d="M0 6 H40 L34 30 H6 Z" fill="${QC.yel}"/><path d="M4 16 H36" stroke="#B9813A" stroke-width="2.4"/></g></g>`:''}${hold}`;
// 松果（S-32，13 第 9.8 节）：真的样子——上圆下尖的长蛋形，一层层尖尖的鳞片交错排着，顶上一小截梗
const qCone=(gold=false)=>{const f=gold?'#E9B73E':'#A8703F',d=gold?'#B9813A':'#6B4A36',t=gold?'#F6D77A':'#C99062';
  const rows=[[17,[30]],[25,[23,37]],[33,[17,30,43]],[41,[23,37]],[49,[18,30,42]],[57,[24,36]],[65,[30]]];
  const sc=rows.map(([y,xs])=>xs.map(x=>`<path d="M${x-7} ${y-4} Q${x-6} ${y+6} ${x} ${y+8} Q${x+6} ${y+6} ${x+7} ${y-4} Q${x} ${y+1} ${x-7} ${y-4} Z" fill="${t}" stroke="${d}" stroke-width="2" stroke-linejoin="round"/>`).join('')).join('');
  return qSv('0 0 60 80',`<path d="M30 9 V2" ${QLN} stroke-width="3.4"/><path ${QL} d="M30 7 Q52 12 52 36 Q50 60 30 79 Q10 60 8 36 Q8 12 30 7 Z" fill="${f}"/>${sc}<path ${QLN} d="M30 7 Q52 12 52 36 Q50 60 30 79 Q10 60 8 36 Q8 12 30 7 Z"/>${gold?`<path d="M16 22 l4 4 M44 16 l-3 4" stroke="${QC.cream}" stroke-width="3" stroke-linecap="round"/>`:''}`,'qcone')};
const QP_ROCK=qSv('0 0 60 80',`<path ${QL} d="M30 10 Q50 18 50 46 Q48 72 30 74 Q12 72 10 46 Q10 18 30 10 Z" fill="#A9A39A"/><path d="M20 30 Q28 24 36 26" stroke="${QC.cream}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/><circle cx="36" cy="52" r="3" fill="#8C867E"/><circle cx="24" cy="44" r="2.4" fill="#8C867E"/>`,'qrock');
const QP_HIDE={
  bush:qSv('0 0 120 76',`<path ${QL} d="M6 74 Q-2 46 22 40 Q24 14 50 18 Q64 2 84 16 Q108 12 108 40 Q124 52 112 74 Z" fill="#7E9F72"/><path d="M30 50 q8 -8 16 0 M66 40 q8 -8 16 0" ${QLN} stroke-width="2" opacity=".5"/>`,'qhide'),
  leaves:qSv('0 0 120 60',`${[[20,44,-20,'#D9573B'],[44,40,10,'#E3A93B'],[70,44,-30,'#C77A39'],[96,42,24,'#E3A93B'],[56,52,-5,'#D9573B'],[34,54,30,'#C77A39'],[84,54,-14,'#D9573B']].map(([x,y,r,c])=>`<path ${QL} transform="translate(${x} ${y}) rotate(${r})" d="M-16 0 Q0 -14 16 0 Q0 14 -16 0 Z" fill="${c}"/>`).join('')}`,'qhide'),
  flower:qSv('0 0 120 90',`<path d="M30 90 V44 M60 90 V30 M90 90 V48" stroke="#5E8C4E" stroke-width="5" stroke-linecap="round"/><path ${QL} d="M40 86 Q24 66 44 62 Q52 76 40 86 Z M80 86 Q96 66 76 62 Q68 76 80 86 Z" fill="#8FAE83"/>${[[30,40,'#E58A9A'],[60,26,'#FBF3E4'],[90,44,'#E58A9A']].map(([x,y,c])=>`<g transform="translate(${x} ${y})">${[0,72,144,216,288].map(a=>`<circle ${QL} cx="${(10*Math.cos(a*Math.PI/180)).toFixed(1)}" cy="${(10*Math.sin(a*Math.PI/180)).toFixed(1)}" r="8" fill="${c}"/>`).join('')}<circle cx="0" cy="0" r="6" fill="${QC.yel}"/></g>`).join('')}`,'qhide')
};
// 藏宝图（400×300）。S-32（13 第 9.8 节）：每样都画成认得出的实物，拼块拿在手里也认得出——
// 左上草丛和花、左下落叶堆、中间一条小溪和三块石头、右上池塘（荷叶上一只小青蛙）、右下结着红果子的大树（树洞前一个红叉）；红色虚线把它们连起来
const QP_MAP=`<rect x="4" y="4" width="392" height="292" rx="10" fill="#F2DDBF" ${QL}/><path d="M20 26 Q200 12 380 26 M20 274 Q200 288 380 274" stroke="#E2C49C" stroke-width="4" fill="none"/>
  <path d="M196 4 Q176 80 204 150 Q232 220 206 296" fill="none" stroke="${QC.sea}" stroke-width="44"/><path d="M180 30 q10 -6 20 0 M206 110 q10 -6 20 0 M214 240 q10 -6 20 0" ${QLN} stroke="${QC.cream}" stroke-width="3"/>
  ${[[192,128,'#D9573B'],[208,158,'#E3A93B'],[222,188,'#D9573B']].map(([x,y,c])=>`<ellipse ${QL} cx="${x}" cy="${y}" rx="17" ry="9" fill="${c}"/>`).join('')}
  <g transform="translate(36 40)"><path ${QL} d="M0 74 Q-6 44 18 38 Q20 10 50 14 Q66 -4 88 12 Q116 8 116 38 Q132 50 122 74 Z" fill="#7E9F72"/><path d="M30 52 q8 -8 16 0 M72 40 q8 -8 16 0" ${QLN} stroke-width="2" opacity=".5"/>
    ${[[24,30,'#E58A9A'],[96,26,'#FBF3E4'],[62,10,'#E58A9A']].map(([x,y,c])=>`<g transform="translate(${x} ${y})">${[0,72,144,216,288].map(a=>`<circle ${QL} cx="${(8*Math.cos(a*Math.PI/180)).toFixed(1)}" cy="${(8*Math.sin(a*Math.PI/180)).toFixed(1)}" r="6.6" fill="${c}"/>`).join('')}<circle cx="0" cy="0" r="5" fill="${QC.yel}"/></g>`).join('')}</g>
  <g transform="translate(40 196)">${[[10,50,-20,'#D9573B'],[40,44,10,'#E3A93B'],[70,50,-30,'#C77A39'],[100,46,24,'#E3A93B'],[56,62,-5,'#D9573B'],[26,66,30,'#C77A39'],[86,64,-14,'#D9573B']].map(([x,y,r,c])=>`<path ${QL} transform="translate(${x} ${y}) rotate(${r})" d="M-20 0 Q0 -16 20 0 Q0 16 -20 0 Z" fill="${c}"/><path transform="translate(${x} ${y}) rotate(${r})" d="M-16 0 H16" stroke="${QO}" stroke-width="1.6" opacity=".5"/>`).join('')}</g>
  <g transform="translate(262 34)"><ellipse ${QL} cx="56" cy="44" rx="58" ry="30" fill="${QC.sea}"/><path ${QL} d="M40 52 L70 44 Q64 30 42 30 Q18 32 16 48 Q24 62 40 60 Z" fill="#6FA35C"/>
    <g transform="translate(70 22)"><ellipse ${QL} cx="14" cy="22" rx="16" ry="11" fill="#6FA35C"/><circle ${QL} cx="6" cy="10" r="6" fill="#6FA35C"/><circle ${QL} cx="22" cy="10" r="6" fill="#6FA35C"/><circle cx="6" cy="10" r="2.4" fill="${QO}"/><circle cx="22" cy="10" r="2.4" fill="${QO}"/></g></g>
  <g transform="translate(276 150)"><path ${QL} d="M34 140 Q40 100 38 76 H74 Q72 100 78 140 Z" fill="${QC.dk}"/><circle ${QL} cx="56" cy="48" r="46" fill="${QC.green}"/><circle ${QL} cx="18" cy="66" r="22" fill="#7E9F72"/><circle ${QL} cx="96" cy="62" r="24" fill="#7E9F72"/><circle cx="40" cy="30" r="6" fill="${QC.red}"/><circle cx="74" cy="40" r="6" fill="${QC.red}"/><circle cx="54" cy="58" r="6" fill="${QC.red}"/><ellipse ${QL} cx="56" cy="104" rx="10" ry="13" fill="#5B3B28"/></g>
  <path d="M110 120 Q150 150 192 128 Q220 150 222 188 Q250 160 270 110 Q300 90 312 82 M330 108 Q342 170 332 236" fill="none" stroke="${QC.red}" stroke-width="5" stroke-dasharray="4 12" stroke-linecap="round"/>
  <path d="M320 240 l22 22 M342 240 l-22 22" stroke="${QC.red}" stroke-width="7" stroke-linecap="round"/>`;
// 拼图的块：每块是地图的一部分（viewBox 截一块）
const qMapPart=(x,y,w,h)=>`<svg viewBox="${x} ${y} ${w} ${h}" class="qmapp" style="aspect-ratio:${w}/${h}" aria-hidden="true">${QP_MAP}</svg>`;
const QP_SPLIT={
  2:[[0,0,200,300],[200,0,200,300]],
  3:[[0,0,134,300],[134,0,133,300],[267,0,133,300]],
  '3h':[[0,0,400,100],[0,100,400,100],[0,200,400,100]],
  4:[[0,0,200,150],[200,0,200,150],[0,150,200,150],[200,150,200,150]]
};
// 小窝（S-32：用树枝编的真鸟窝，不用虚线椭圆；树洞里和第 4 站小鸟的家都用它）
const QP_NESTA=qSv('0 0 100 50',`<path ${QL} d="M4 14 Q50 26 96 14 Q94 46 50 48 Q6 46 4 14 Z" fill="#D9A866"/><path ${QL} d="M4 14 Q50 2 96 14 Q50 26 4 14 Z" fill="#8A5E35"/><path d="M10 22 l22 10 M30 34 l28 -6 M56 38 l30 -12 M20 40 l40 4 M70 42 l18 -8 M14 30 l10 -2" stroke="#A87A45" stroke-width="3" stroke-linecap="round"/><path d="M2 12 l10 4 M88 10 l10 6 M40 6 l-6 -4" stroke="#A87A45" stroke-width="2.6" stroke-linecap="round"/>`,'qnesta');
// 小溪里的圆石头
const QP_STC={red:'#D9573B',yel:'#E3A93B',blue:'#7FA6C2'};
const qRiverStone=c=>qSv('0 0 80 50',`<ellipse cx="40" cy="30" rx="36" ry="16" fill="#5F87A6" opacity=".45"/><ellipse ${QL} cx="40" cy="24" rx="34" ry="16" fill="${c}"/><path d="M20 18 Q34 12 46 14" stroke="${QC.cream}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".6"/>`,'qrst');
// 小动物的家和小动物
const QP_HOME={
  bird:qSv('0 0 140 150',`<rect ${QL} x="58" y="60" width="22" height="90" rx="6" fill="${QC.dk}"/><circle ${QL} cx="70" cy="50" r="46" fill="${QC.green}"/><circle ${QL} cx="40" cy="70" r="26" fill="#7E9F72"/><circle ${QL} cx="104" cy="66" r="28" fill="#7E9F72"/><path d="M80 96 L118 86" ${QLN} stroke-width="6" stroke="${QC.dk}"/><svg x="84" y="70" width="50" height="25" viewBox="0 0 100 50">${QP_NESTA.replace(/<\/?svg[^>]*>/g,'')}</svg>`,'qhome'),
  fish:qSv('0 0 160 90',`<ellipse ${QL} cx="80" cy="54" rx="74" ry="30" fill="${QC.sea}"/><path d="M30 50 q14 -8 28 0 M96 62 q14 -8 28 0" ${QLN} stroke="${QC.cream}" stroke-width="3"/><path d="M16 40 q-6 -24 4 -34 M22 40 q2 -20 12 -28" stroke="#5E8C4E" stroke-width="4" stroke-linecap="round" fill="none"/>`,'qhome'),
  frog:qSv('0 0 150 80',`<ellipse ${QL} cx="75" cy="50" rx="70" ry="26" fill="${QC.sea}"/><path ${QL} d="M75 50 L120 38 Q110 22 75 22 Q34 22 30 46 Q40 66 75 64 Z" fill="#6FA35C"/><path d="M75 50 L44 40 M75 50 L60 26 M75 50 L96 26" stroke="#4E7F42" stroke-width="2" fill="none"/>`,'qhome'),
  bee:qSv('0 0 110 140',`<path d="M55 0 V22" ${QLN} stroke-width="4"/><path d="M20 30 H90" ${QLN} stroke-width="6" stroke="${QC.dk}"/><path ${QL} d="M55 30 Q16 34 14 76 Q14 116 55 124 Q96 116 96 76 Q94 34 55 30 Z" fill="${QC.yel}"/><path d="M18 56 H92 M14 80 H96 M20 104 H90" stroke="#B9813A" stroke-width="3"/><ellipse ${QL} cx="55" cy="96" rx="10" ry="12" fill="#5B3B28"/>`,'qhome')
};
const QP_ANI={
  bird:qSv('0 0 80 70',`<path ${QL} d="M60 40 L78 34 L72 48 Z" fill="${QC.sea}"/><ellipse ${QL} cx="40" cy="42" rx="26" ry="20" fill="#7FA6C2"/><path class="qwing" ${QL} d="M30 40 Q42 30 52 42 Q42 50 30 40 Z" fill="#5F87A6"/><path ${QL} d="M14 36 L2 40 L14 44 Z" fill="${QC.yel}"/><circle cx="24" cy="34" r="3" fill="${QO}"/><path d="M36 62 v6 M46 62 v6" ${QLN}/>`,'qani'),
  fish:qSv('0 0 90 60',`<path class="qtail" ${QL} d="M66 30 L86 16 L82 30 L86 44 Z" fill="${QC.yel}"/><path ${QL} d="M8 30 Q34 6 68 30 Q34 54 8 30 Z" fill="${QC.yel}"/><circle cx="24" cy="26" r="3.4" fill="${QO}"/><path d="M40 18 q8 12 0 24" ${QLN} stroke-width="2"/>`,'qani'),
  frog:qSv('0 0 80 70',`<ellipse ${QL} cx="40" cy="46" rx="30" ry="20" fill="#6FA35C"/><circle ${QL} cx="24" cy="24" r="11" fill="#6FA35C"/><circle ${QL} cx="56" cy="24" r="11" fill="#6FA35C"/><circle cx="24" cy="24" r="6" fill="${QC.cream}"/><circle cx="56" cy="24" r="6" fill="${QC.cream}"/><circle cx="24" cy="25" r="3" fill="${QO}"/><circle cx="56" cy="25" r="3" fill="${QO}"/><path d="M28 50 Q40 58 52 50" ${QLN}/><path ${QL} d="M10 62 Q2 66 6 58 M70 62 Q78 66 74 58" fill="none"/>`,'qani'),
  bee:qSv('0 0 80 70',`<ellipse ${QL} cx="30" cy="20" rx="12" ry="16" fill="${QC.cream}" opacity=".9"/><ellipse ${QL} cx="50" cy="20" rx="12" ry="16" fill="${QC.cream}" opacity=".9"/><ellipse ${QL} cx="40" cy="44" rx="26" ry="18" fill="${QC.yel}"/><path d="M32 28 V60 M46 27 V61" stroke="${QO}" stroke-width="6"/><circle cx="20" cy="40" r="3" fill="${QO}"/><path d="M66 44 l8 0" ${QLN}/>`,'qani')
};
const QP_ANI_N={bird:'小鸟',fish:'小鱼',frog:'小青蛙',bee:'小蜜蜂'};
// 大树和树洞（220×300）
const QP_TREE=qSv('0 0 220 300',`<path ${QL} d="M70 300 Q80 200 76 150 H144 Q140 200 150 300 Z" fill="${QC.dk}"/><path d="M96 300 Q100 230 92 180 M124 300 Q120 240 128 190" stroke="#7A5233" stroke-width="3" fill="none"/>
  <circle ${QL} cx="110" cy="90" r="86" fill="${QC.green}"/><circle ${QL} cx="40" cy="120" r="40" fill="#7E9F72"/><circle ${QL} cx="180" cy="116" r="42" fill="#7E9F72"/><circle cx="70" cy="60" r="7" fill="${QC.red}"/><circle cx="150" cy="70" r="7" fill="${QC.red}"/>`,'qtree');
// 小牌子：上面画着几颗松果（S-32：数量用实物表示，不用点点）
const qSign=n=>{const cw=24,x0=50-n*cw/2;return qSv('0 0 100 96',`<path d="M50 96 V54" ${QLN} stroke-width="6" stroke="${QC.dk}"/><rect ${QL} x="4" y="4" width="92" height="54" rx="9" fill="${QC.cream}"/>${[...Array(n).keys()].map(k=>`<svg x="${x0+k*cw+1}" y="9" width="${cw-2}" height="44" viewBox="0 0 60 80">${qCone().replace(/<\/?svg[^>]*>/g,'')}</svg>`).join('')}`,'qsign')};
/* ---------- 每站：左上角是收好的藏宝图，走完一站亮一个点 ---------- */
function qpKeep(i){
  if(i<1)return '';
  const dots=[[96,96],[206,158],[318,70],[332,250]].map(([x,y],k)=>`<circle cx="${x}" cy="${y}" r="20" fill="${k<i?QC.yel:QC.cream}" stroke="${QO}" stroke-width="5"/>`).join('');
  return qo(8,15,10,`<svg viewBox="0 0 400 300" aria-hidden="true">${QP_MAP}${dots}</svg>`,{cls:'qkeep qmapk',px:12,py:9,pw:10});
}
const qpStage=(cls,i,inner,o)=>qStage('qpark '+cls,QP_BG(o)+qpKeep(i),inner);

/* ---------- 第 1 站：拼藏宝图 ---------- */
function qpMap(lv){return ()=>{
  const key=lv===1?2:lv===2?rand([3,'3h']):4,parts=QP_SPLIT[key];
  const R={mech:'q-map',key:'qp_map',ask:'拼藏宝图',speech:'哎呀，风把藏宝图吹破了！把它拼好吧。',mark:'🗺️',mount(box,api){
    const grid=key===4?'g4':key==='3h'?'g3h':'g'+key;
    box.innerHTML=`<div class="mech qmech qp-map">${qpStage('qs-map',0,
      qo(50,52,34,`<div class="qmapf ${grid}"><div class="qmap-ghost" aria-hidden="true">${qSv('0 0 400 300',QP_MAP)}</div>${parts.map((p,i)=>`<div class="qmslot qt" data-i="${i}" style="aspect-ratio:${p[2]}/${p[3]}"></div>`).join('')}</div>`,{px:50,py:46,pw:40})
      +`<div class="qo qb qsq" style="--x:86;--y:96;--px:84;--py:99;--w:12;--pw:10">${qSv('0 0 120 140',qSquirrel())}</div>`)}
      ${qTray(shuffle(parts.map((p,i)=>({p,i}))).map(({p,i})=>qPiece('m'+i,key===4?9:key===2?9:key==='3h'?16:6.5,qMapPart(...p),` data-i="${i}"`)).join(''))}</div>`;
    let left=parts.length;
    const cfg={targets:()=>[...box.querySelectorAll('.qmslot:not(.full)')],onWrong:(el,t)=>api.wrong(t,'qp_map_no','看看画能不能接上哦'),
      drop:(el,t)=>{if(el.dataset.i!==t.dataset.i)return 'no';qPut(el,t);t.classList.add('full');api.good('map');
        if(!--left)qGo(R,box,400,()=>{box.querySelector('.qs-map').classList.add('qdone');api.done(box)});return 'ok'}};
    bindSet(box,cfg,'.qp','.qmslot');
    return()=>{const p=box.querySelector('.tray .qp');if(p)hintOn(p,box.querySelector(`.qmslot[data-i="${p.dataset.i}"]`))};
  }};
  return R;
}}

/* ---------- 第 2 站：草丛里找松果（点一下，松果跳进篮子） ---------- */
function qpCones(lv){return ()=>{
  const n=lv===1?3:lv===2?4:5,show=lv===1?.62:lv===2?.45:.3;   // 露出多少（★ 一大半，★★★ 只露个尖）
  const spots=shuffle([[12,70],[30,86],[46,64],[62,88],[76,66],[90,86],[22,52],[56,48]]).slice(0,n+(lv===3?2:1));
  const pspots=shuffle([[18,46],[50,40],[80,52],[18,66],[50,62],[82,68],[30,86],[70,86]]);
  const hides=['bush','leaves','flower'];
  // 每个藏的地方：后面一颗松果（或像松果的小石头），露出一部分
  const items=spots.map((s,i)=>({s,p:pspots[i],h:hides[i%3],what:i<n?'cone':(lv===3?'rock':'none'),side:rand([-1,0,1])}));
  const R={mech:'q-tap-cone',key:'qp_cone',ask:'找松果',speech:'草丛里藏着松果！找到了就点一点。',mark:'🌰',mount(box,api){
    box.innerHTML=`<div class="mech qmech qp-cones">${qpStage('qs-cones',1,
      items.map((x,i)=>qo(x.s[0],x.s[1],x.h==='leaves'?17:15,`${x.what!=='none'?`<button type="button" class="qpeek ${x.what==='cone'?'tapit qcn':'qrk'}" style="--sh:${show};--sd:${x.side}" aria-label="${x.what==='cone'?'松果':'小石头'}">${x.what==='cone'?qCone():QP_ROCK}</button>`:''}${QP_HIDE[x.h]}`,{a:'b',cls:'qhider',px:x.p[0],py:x.p[1],pw:x.h==='leaves'?15:13.5})).join('')
      +`<div class="qo qb qsq" style="--x:92;--y:44;--px:86;--py:28;--w:10;--pw:9">${qSv('0 0 120 140',qSquirrel())}<div class="qbasket-n"></div></div>`,{h:130})}</div>`;
    let got=0;
    box.querySelectorAll('.qpeek').forEach(b=>b.addEventListener('click',()=>{
      if(locked||b.classList.contains('done'))return;
      if(b.classList.contains('qrk')){b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');api.wrong(null,'qp_cone_no','这是小石头哦');return}
      b.classList.add('done','got');sPop();got++;speak('n'+got,CNT[got]);
      const sq=box.querySelector('.qs-cones .qsq'),bk=box.querySelector('.qbasket-n');   // S-34：松果跳进小松鼠的篮子，篮子晃一下
      qFly(b,sq,qCone(),()=>{if(!box.isConnected)return;bk.insertAdjacentHTML('beforeend',`<i>${qCone()}</i>`);qAct(sq,'bk')},{w:b.getBoundingClientRect().width,ax:.26,ay:.86,end:.4});
      if(got===n)qGo(R,box,700,()=>{box.querySelector('.qs-cones').classList.add('qdone');api.done(box)});
    }));
    // S-27：松果只露一点，孩子多半点在草丛、落叶、花上——点这一丛就算点了藏在后面的东西；空的草丛轻轻晃一下
    box.querySelectorAll('.qhider').forEach(h=>h.addEventListener('click',e=>{if(e.target.closest('.qpeek'))return;const b=h.querySelector('.qpeek');
      if(b){b.click();return}if(locked)return;const sv=h.querySelector('svg.qhide');sv.classList.remove('shake');void sv.offsetWidth;sv.classList.add('shake');sSoft()}));
    return()=>hintOn(box.querySelector('.qcn:not(.done)'));
  }};
  return R;
}}

/* ---------- 第 3 站：踩石头过小溪（规律：点下一块该踩的石头） ---------- */
function qpCreek(lv){return ()=>{
  const units={AB:[0,1],AAB:[0,0,1],ABB:[0,1,1],ABC:[0,1,2]};
  let u,dec;
  if(lv===1){u='AB';dec=1}else if(lv===2){[u,dec]=rand([['AB',2],['AB',3],['AAB',2]])}else{[u,dec]=rand([['ABC',2],['ABB',2]])}
  if(PV.unit&&units[PV.unit])u=PV.unit;
  const L=7,cols=shuffle(['red','yel','blue']).slice(0,u==='ABC'?3:2),seq=[...Array(L).keys()].map(i=>units[u][i%units[u].length]);
  const firstDec=L-dec;
  const xs=i=>10+i*(80/(L-1));
  const R={mech:'q-tap-creek',key:'qp_creek',ask:'踩石头过小溪',speech:'小熊要过小溪啦！看看石头的颜色，该踩哪一块？点一点。',mark:'🪨',qNoDemo:true,mount(box,api){
    const stones=seq.map((c,i)=>{
      if(i<firstDec)return qo(xs(i),56,8,qRiverStone(QP_STC[cols[c]]),{cls:'qrs',px:xs(i),py:56,pw:7.2});
      const other=cols.filter((_,k)=>k!==c),o2=rand(other),up=Math.random()<.5;
      return `<div class="qdec${i===firstDec?' on':''}" data-i="${i}">${[[c,1],[cols.indexOf(o2),0]].sort(()=>up?1:-1).map(([cc,ok],k)=>qo(xs(i),k?68:44,8,`<button type="button" class="qstone${ok?' tapit qok':''}" data-ok="${ok}" aria-label="石头">${qRiverStone(QP_STC[cols[cc]])}</button>`,{px:xs(i),py:k?68:44,pw:7.4})).join('')}</div>`;
    }).join('');
    box.innerHTML=`<div class="mech qmech qp-creek">${qpStage('qs-creek',2,
      `<div class="qo qriver" style="--x:50;--y:56;--px:50;--py:56;--w:300;--pw:200"></div>`+stones
      +`<div class="qo qb qhop" style="--x:${xs(firstDec-1)};--y:58;--px:${xs(firstDec-1)};--py:58;--w:7;--pw:5.8">${qSv('0 0 120 140',Q_FAM.cub())}</div>`
      +`<div class="qo qb qsq" style="--x:4;--y:96;--px:6;--py:99;--w:8;--pw:7">${qSv('0 0 120 140',qSquirrel(false))}</div>`,{h:110})}</div>`;
    let at=firstDec;const bearEl=box.querySelector('.qhop');
    const jump=(i,y)=>{bearEl.style.setProperty('--x',xs(i));bearEl.style.setProperty('--px',xs(i));bearEl.style.setProperty('--y',y);bearEl.style.setProperty('--py',y);bearEl.classList.remove('jmp');void bearEl.offsetWidth;bearEl.classList.add('jmp')};
    box.querySelectorAll('.qstone').forEach(b=>b.addEventListener('click',()=>{
      const d=b.closest('.qdec');if(locked||!d.classList.contains('on'))return;
      if(b.dataset.ok!=='1'){b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');api.wrong(null,'qp_creek_no','看看前面的颜色哦');return}
      d.classList.remove('on');d.classList.add('done');b.classList.add('chosen');jump(at,+b.parentElement.style.getPropertyValue('--y')+2);sPop();api.good(wC(QP_STC[cols[seq[at]]]));at++;
      const nx=box.querySelector(`.qdec[data-i="${at}"]`);if(nx){nx.classList.add('on');return}
      qGo(R,box,600,()=>{bearEl.style.setProperty('--x',96);bearEl.style.setProperty('--px',94);bearEl.style.setProperty('--y',94);bearEl.style.setProperty('--py',96);box.querySelector('.qsq').classList.add('qcross');api.done(box)});
    }));
    return()=>hintOn(box.querySelector('.qdec.on .qok'));
  }};
  return R;
}}

/* ---------- 第 4 站：送迷路的小动物回家 ---------- */
function qpHomes(lv){return ()=>{
  const ks=lv===1?['bird','fish']:lv===2?['bird','fish','frog']:['bird','fish','frog','bee'];
  const pos={bird:[18,90,22,24,62,22],fish:[52,94,30,64,92,32],frog:[84,94,26,36,94,26],bee:[78,40,12,82,40,12]};   // x,y,w（横屏）；px,py,pw（竖屏）
  if(lv<3){pos.frog=[84,94,26,78,94,26]}
  if(lv===1){pos.fish=[66,94,32,64,92,34]}
  const R={mech:'q-homes',key:'qp_home',ask:'送小动物回家',speech:'小动物迷路啦！把它们送回自己的家。',mark:'🏡',mount(box,api){
    box.innerHTML=`<div class="mech qmech qp-homes">${qpStage('qs-homes',3,
      ks.map(k=>{const p=pos[k];return qo(p[0],p[1],p[2],`${QP_HOME[k]}<div class="qhin"></div>`,{a:'b',cls:'qhm qt',attr:` data-k="${k}"`,px:p[3],py:p[4],pw:p[5]})}).join(''),{h:120})}
      ${qTray(shuffle(ks).map(k=>qPiece(k,9,QP_ANI[k])).join(''))}</div>`;
    let left=ks.length;
    const cfg={targets:()=>[...box.querySelectorAll('.qhm:not(.full)')],onWrong:(el,t)=>api.wrong(t,'qp_home_no','它住在哪里呢？再想一想'),
      drop:(el,t)=>{if(el.dataset.k!==t.dataset.k)return 'no';qPut(el,t.querySelector('.qhin'));t.classList.add('full');api.good(el.dataset.k);
        if(!--left)qGo(R,box,400,()=>{box.querySelector('.qs-homes').classList.add('qdone');api.done(box)});return 'ok'}};
    bindSet(box,cfg,'.qp','.qhm');
    return()=>{const p=box.querySelector('.tray .qp');if(p)hintOn(p,box.querySelector(`.qhm[data-k="${p.dataset.k}"]`))};
  }};
  return R;
}}

/* ---------- 第 5 站：松果放回树洞（数感） ---------- */
function qpHole(lv){return ()=>{
  const n=lv===1?2:3,nests=lv<3,tray=lv===1?2:lv===2?4:5;
  const R={mech:'q-hole',key:nests?'qp_hole':'qp_hole3',ask:nests?'松果放进树洞':'放得和牌子一样多',speech:nests?'到大树啦！把松果放进树洞里的小窝。':'到大树啦！小松鼠的牌子上画着几颗松果，就放几颗松果。',mark:'🌳',mount(box,api){
    box.innerHTML=`<div class="mech qmech qp-hole">${qpStage('qs-hole',4,
      qo(48,100,34,QP_TREE,{a:'b',px:50,py:100,pw:42})
      +qo(48,58,15,`<div class="qholein">${[...Array(n).keys()].map(k=>`<div class="qnest${nests?'':' free'}" data-k="${k}">${nests?QP_NESTA:''}</div>`).join('')}</div>`,{cls:'qholew qt',px:50,py:57,pw:18})
      +`<div class="qo qb qsq" style="--x:80;--y:98;--px:82;--py:99;--w:12;--pw:10">${qSv('0 0 120 140',qSquirrel(false))}</div>`
      +(nests?'':qo(87,66,13,qSign(n),{a:'b',cls:'qsignw',px:84,py:74,pw:13})),{h:110})}
      ${qTray([...Array(tray).keys()].map(i=>qPiece('c'+i,7.5,qCone())).join(''))}</div>`;
    let put=0;
    const cfg={targets:()=>put<n?[box.querySelector('.qholew')]:[],onWrong:(el,t)=>api.wrong(t),
      drop:(el,t)=>{const h=box.querySelector('.qnest:not(.full)');if(!h)return 'no';qPut(el,h);h.classList.add('full');put++;sPop();speak('n'+put,CNT[put]);
        if(put===n){G.echoDone=true;qGo(R,box,800,()=>{box.querySelector('.qs-hole').classList.add('qdone');box.querySelector('.qholew').insertAdjacentHTML('beforeend',`<div class="qgold">${qCone(true)}</div>`);speak('qp_gold','小松鼠送你一颗金松果！');api.done(box)})}
        return 'ok'}};
    bindSet(box,cfg,'.qp','.qholew');
    return()=>hintOn(box.querySelector('.tray .qp'),box.querySelector('.qholew'));
  }};
  return R;
}}

/* ---------- 结尾：小松鼠抱着金松果 ---------- */
const qpEnd=()=>`<svg viewBox="0 0 800 300" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
  <rect width="800" height="300" rx="18" fill="#F3E6D0"/><path d="M0 170 Q200 140 400 166 T800 156 V300 H0Z" fill="#B8C9A0"/><path d="M0 220 Q300 196 600 214 T800 208 V300 H0Z" fill="${QC.grass}"/>
  <g transform="translate(470 20) scale(.85)">${QP_TREE.replace(/<\/?svg[^>]*>/g,'')}</g>
  ${qFig(qSquirrel(false,`<g transform="translate(36 84) scale(.8)">${qCone(true).replace(/<\/?svg[^>]*>/g,'')}</g>`),300,120,120)}${qFig(Q_FAM.cub(),180,150,100)}
  <g transform="translate(60 200) scale(.5)">${qCone().replace(/<\/?svg[^>]*>/g,'')}</g><g transform="translate(96 214) scale(.42)">${qCone().replace(/<\/?svg[^>]*>/g,'')}</g>
  <svg x="40" y="40" width="110" height="82" viewBox="0 0 400 300">${QP_MAP}</svg>
</svg>`;

qStory('park',{icon:'🌳',title:'公园寻宝',intro:'小松鼠把过冬的松果藏在公园里，可是它忘了藏在哪儿啦！小熊拿着藏宝图，帮它找回来。',outro:'小松鼠说：谢谢小熊！宝贝找到啦！',praise:'你找得真仔细！',
  taskText:'把 3 样小玩具藏在靠枕后面、只露一点点，让孩子找出来；把一张旧卡片撕成 2～3 块再一起拼好；去公园时找一找鸟窝，说说小鸟住哪、小鱼住哪。',
  task:'park',marks:['🗺️','🌰','🪨','🏡','🌳'],end:qpEnd,
  steps:[['spatial','拼藏宝图',lv=>qpMap(lv)()],['observe','草丛里找松果',lv=>qpCones(lv)()],['pattern','踩石头过小溪',lv=>qpCreek(lv)()],['logic','送小动物回家',lv=>qpHomes(lv)()],['number','松果放回树洞',lv=>qpHole(lv)()]]});

/* ================= 小熊去野餐（13 第 13 节）：三位小客人 ================= */
/* ---------- 素材 ---------- */
// 厨房（第 1～3 站）：暖米色墙纸、木桌；草地（第 4～5 站）
const QN_KITCHEN=()=>qBand(`<rect width="1000" height="460" fill="#F2DDBF"/>${[...Array(17).keys()].map(i=>[...Array(6).keys()].map(j=>`<circle cx="${i*62+16+(j%2)*31}" cy="${j*56+20}" r="3.4" fill="#E8C49B"/>`).join('')).join('')}<rect y="310" width="1000" height="150" fill="#B97A4E"/><rect y="302" width="1000" height="16" fill="#9C6B44"/><path d="M0 370 H1000 M0 420 H1000" stroke="#A86C42" stroke-width="3"/>`);
const QN_GRASS=()=>qBand(`<rect width="1000" height="460" fill="#F3E6D0"/><path d="M0 120 Q250 90 500 118 T1000 108 V460 H0Z" fill="#B8C9A0"/><path d="M0 200 Q300 170 640 196 T1000 186 V460 H0Z" fill="${QC.grass}"/>${[[90,400],[260,330],[480,430],[700,360],[900,420]].map(([x,y])=>`<path d="M${x} ${y} l-6 -14 M${x} ${y} l0 -16 M${x} ${y} l6 -14" stroke="#7E9F72" stroke-width="3" stroke-linecap="round"/>`).join('')}`);
// 三明治的一层（100×30，侧面看）。S-32（13 第 9.8 节）：面包有烤黄的边和气孔、方角，不像火腿肠；馅是整片生菜叶、带籽番茄片、带洞奶酪片、鸡蛋片
const QN_LAYER={
  bread:{n:'面包',a:`<path ${QL} d="M3 9 Q3 4 9 4 H91 Q97 4 97 9 V22 Q97 27 91 27 H9 Q3 27 3 22 Z" fill="#C98A45"/><rect x="8" y="8.5" width="84" height="14.5" rx="2.5" fill="#F7E3B5"/>${[[18,13],[30,18],[44,12],[58,17],[70,12],[82,18],[24,20],[64,20]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="1.8" ry="1.2" fill="#E2C08D"/>`).join('')}`},
  lettuce:{n:'生菜',a:`<path ${QL} d="M-4 14 Q2 6 8 12 Q14 4 22 11 Q30 3 38 10 Q46 3 54 10 Q62 3 70 10 Q78 3 86 11 Q94 5 100 12 Q106 16 101 21 Q96 27 88 22 Q80 28 72 22 Q64 28 56 22 Q48 28 40 22 Q32 28 24 22 Q16 28 8 22 Q-2 26 -4 20 Z" fill="#8FC07A"/><path d="M4 17 Q50 12 96 17" fill="none" stroke="#D8EDC2" stroke-width="3" stroke-linecap="round"/><path d="M18 16 l-5 -5 M38 15 l-4 -6 M58 15 l4 -6 M78 16 l5 -5" stroke="#6FA35C" stroke-width="1.8" stroke-linecap="round"/>`},
  tomato:{n:'番茄',a:`${[27,73].map(x=>`<ellipse ${QL} cx="${x}" cy="15" rx="24" ry="12" fill="${QC.red}"/><ellipse cx="${x}" cy="15" rx="18" ry="8" fill="#F08A6E"/><path d="M${x} 9 V21 M${x-6} 18 L${x} 15 L${x+6} 18 M${x-6} 12 L${x} 15 L${x+6} 12" stroke="${QC.red}" stroke-width="2" fill="none"/>${[[-8,-3],[8,-3],[-8,4],[8,4],[-13,1],[13,1]].map(([dx,dy])=>`<ellipse cx="${x+dx}" cy="${15+dy}" rx="1.8" ry="1.3" fill="#FBF3E4"/>`).join('')}`).join('')}`},
  cheese:{n:'奶酪',a:`<path ${QL} d="M1 4 H99 V18 Q99 27 93 28 Q89 22 85 19 H15 Q11 22 7 28 Q1 27 1 18 Z" fill="#F2C84B"/>${[[22,11,3.6],[42,12,2.6],[60,10.5,3.4],[80,11.5,2.8],[7,20,1.8],[93,20,1.8]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="#FBF3E4" stroke="#D9A52F" stroke-width="1.6"/>`).join('')}`},
  egg:{n:'鸡蛋',a:`${[20,50,80].map(x=>`<ellipse ${QL} cx="${x}" cy="15" rx="15" ry="11" fill="#FFFDF6"/><circle cx="${x}" cy="15" r="6.4" fill="#F2B83B" stroke="#E09A2A" stroke-width="1.6"/>`).join('')}`}
};
const qLayer=k=>qSv('0 0 100 30',QN_LAYER[k].a,'qlayer');
// 侧面看的厚三明治：上下两片面包，中间露出生菜、番茄、奶酪（S-32）
const QN_SAND=qSv('0 2 90 66',`<path ${QL} d="M5 48 Q5 44 10 44 H80 Q85 44 85 48 V60 Q85 65 80 65 H10 Q5 65 5 60 Z" fill="#C98A45"/><rect x="9" y="47.5" width="72" height="12" rx="2" fill="#F7E3B5"/>
  <path ${QL} d="M2 33 H88 V39 Q88 46 84 47 Q81 42 78 40 H12 Q9 42 6 47 Q2 46 2 39 Z" fill="#F2C84B"/>
  <ellipse ${QL} cx="26" cy="31" rx="16" ry="6" fill="${QC.red}"/><ellipse ${QL} cx="62" cy="31" rx="16" ry="6" fill="${QC.red}"/><path d="M18 31 h3 M30 31 h3 M54 31 h3 M66 31 h3" stroke="#FBF3E4" stroke-width="2" stroke-linecap="round"/>
  <path ${QL} d="M-2 26 Q4 20 10 25 Q18 18 26 24 Q34 18 42 24 Q50 18 58 24 Q66 18 74 24 Q82 18 92 25 Q96 30 90 31 Q80 28 70 31 Q60 28 50 31 Q40 28 30 31 Q20 28 10 31 Q0 31 -2 26 Z" fill="#8FC07A"/>
  <path ${QL} d="M5 10 Q5 5 10 5 H80 Q85 5 85 10 V22 Q85 27 80 27 H10 Q5 27 5 22 Z" fill="#C98A45"/><rect x="9" y="9" width="72" height="13" rx="2" fill="#F7E3B5"/>${[[22,14],[38,18],[54,13],[68,18],[30,20]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="1.8" ry="1.2" fill="#E2C08D"/>`).join('')}`,'qsandw');
const QN_PLATE=qSv('0 0 120 30',`<ellipse ${QL} cx="60" cy="16" rx="56" ry="12" fill="${QC.cream}"/><ellipse cx="60" cy="14" rx="40" ry="7" fill="none" stroke="#E2C49C" stroke-width="2"/>`,'qplate');
// 水果
const QN_FRUIT={
  straw:qSv('0 0 60 64',`<path ${QL} d="M30 60 Q8 46 8 26 Q8 12 30 14 Q52 12 52 26 Q52 46 30 60 Z" fill="${QC.red}"/><path ${QL} d="M18 14 L30 4 L42 14 L30 20 Z" fill="#6FA35C"/>${[[22,30],[38,30],[30,40],[22,46],[38,46]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="1.6" ry="2.4" fill="${QC.yel}"/>`).join('')}`,'qfruit'),
  banana:qSv('0 0 60 64',`<path ${QL} d="M8 14 Q4 44 26 56 Q44 64 56 50 Q40 54 28 44 Q16 32 16 14 Z" fill="#F2D24B"/><path d="M14 22 Q14 40 30 50" fill="none" stroke="#D9B030" stroke-width="2.4" stroke-linecap="round"/><path ${QL} d="M7 15 L8 6 L16 6 L16 15 Z" fill="#8A6A3A"/><path ${QL} d="M54 48 L59 49 L57 54 Z" fill="#6B4A36"/>`,'qfruit'),
  blue:qSv('0 0 60 64',`<circle ${QL} cx="30" cy="34" r="20" fill="#5B6FA6"/><path ${QL} d="M24 18 L30 12 L36 18 L30 22 Z" fill="#3E4E7E"/><circle cx="23" cy="28" r="4" fill="${QC.cream}" opacity=".45"/>`,'qfruit')
};
const QN_FRUITN={straw:'草莓',banana:'香蕉',blue:'蓝莓'};
const QN_SKEWER=qSv('0 0 50 110',`<path d="M25 108 V4" ${QLN} stroke-width="4" stroke="#C99E58"/>${[['straw',8],['banana',38],['straw',66]].map(([k,y])=>`<svg x="7" y="${y}" width="36" height="38" viewBox="0 0 60 64">${QN_FRUIT[k].replace(/<\/?svg[^>]*>/g,'')}</svg>`).join('')}`,'qskew');
// 野餐篮、红色小推车、玩的东西
const QN_BASKET=qSv('0 0 160 120',`<path d="M30 50 Q80 -14 130 50" ${QLN} stroke-width="7" stroke="#9C6B44"/><path d="M30 50 Q80 -14 130 50" ${QLN}/><path ${QL} d="M8 48 H152 L138 114 H22 Z" fill="#D9A55A"/><path d="M14 70 H146 M18 92 H142" stroke="#B9813A" stroke-width="3"/><path d="M40 50 L44 114 M80 50 V114 M120 50 L116 114" stroke="#B9813A" stroke-width="3"/><path ${QL} d="M4 44 H156 V54 H4 Z" fill="${QC.red}"/><path d="M20 44 V54 M44 44 V54 M68 44 V54 M92 44 V54 M116 44 V54 M140 44 V54" stroke="${QC.cream}" stroke-width="7"/>`,'qbaskt');
const QN_WAGON=qSv('0 0 200 120',`<path d="M176 60 Q196 40 194 18" ${QLN} stroke-width="6"/><circle ${QL} cx="194" cy="14" r="6" fill="${QC.yel}"/><path ${QL} d="M10 40 H180 L170 90 H20 Z" fill="${QC.red}"/><path d="M18 56 H174" stroke="#B4462F" stroke-width="3"/><circle ${QL} cx="48" cy="100" r="16" fill="#6B4A36"/><circle ${QL} cx="148" cy="100" r="16" fill="#6B4A36"/><circle cx="48" cy="100" r="5" fill="${QC.cream}"/><circle cx="148" cy="100" r="5" fill="${QC.cream}"/>`,'qwagon');
// S-34：餐盒（打开的，盖子靠在后面）；halves 是里面已经放了几块三明治
const QN_LUNCH=qSv('0 0 120 76',`<path ${QL} d="M16 34 L22 6 Q23 3 27 3 H93 Q97 3 98 6 L104 34 Z" fill="#6F95B2"/><path d="M30 10 H90" stroke="${QC.cream}" stroke-width="3" stroke-linecap="round" opacity=".6"/><path ${QL} d="M6 32 H114 L106 70 Q105 73 101 73 H19 Q15 73 14 70 Z" fill="${QC.blue}"/><path d="M12 46 H108" stroke="#6F95B2" stroke-width="3"/><rect ${QL} x="50" y="26" width="20" height="12" rx="3" fill="${QC.yel}"/>`,'qlunch');
const qnLunch=(halves=0)=>`<div class="qlbox">${QN_LUNCH}<div class="qlb-in">${[...Array(halves).keys()].map(()=>QN_SAND).join('')}</div></div>`;
// S-34：盖在野餐篮上的盖子（篮子的宽度）
const QN_LID=qSv('0 0 160 44',`<path ${QL} d="M4 28 Q80 -6 156 28 L156 40 H4 Z" fill="#C9925F"/><path d="M26 20 L24 40 M56 11 V40 M104 11 V40 M134 20 L136 40" stroke="#9C6B44" stroke-width="3"/><rect ${QL} x="68" y="20" width="24" height="14" rx="3" fill="${QC.red}"/>`);
const qBall=(c1=QC.red,c2=QC.yel)=>qSv('0 0 100 100',`<circle ${QL} cx="50" cy="54" r="34" fill="${c1}"/><path d="M18 44 Q50 30 82 44 L83 60 Q50 46 17 62 Z" fill="${c2}"/><path ${QLN} d="M18 44 Q50 30 82 44 M17 62 Q50 46 83 60"/><circle cx="36" cy="38" r="5" fill="${QC.cream}" opacity=".7"/>`,'qball');
const QN_KITE=qSv('0 0 80 110',`<path ${QL} d="M40 4 L72 40 L40 84 L8 40 Z" fill="${QC.yel}"/><path d="M40 4 V84 M8 40 H72" stroke="${QO}" stroke-width="2"/><path d="M40 84 Q30 94 40 100 Q50 106 40 110" ${QLN} stroke-width="2"/><path ${QL} d="M34 94 l6 4 l-6 4 Z M44 100 l6 4 l-6 4Z" fill="${QC.red}"/>`,'qkite');
const QN_APPLE=qSv('0 0 80 80',`<path ${QL} d="M40 20 Q60 6 70 28 Q78 56 54 72 Q40 76 26 72 Q2 56 10 28 Q20 6 40 20 Z" fill="${QC.red}"/><path d="M40 20 Q42 10 46 4" ${QLN}/><path ${QL} d="M44 12 Q56 2 62 10 Q52 18 44 12 Z" fill="#6FA35C"/>`,'qapple');
const QN_ORANGE=qSv('0 0 80 80',`<circle ${QL} cx="40" cy="44" r="32" fill="#E8833A"/>${[[30,36],[48,30],[52,52],[32,56],[40,44]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.8" fill="#C46420"/>`).join('')}<path ${QL} d="M40 12 Q48 4 56 10 Q48 16 40 12 Z" fill="#6FA35C"/>`,'qorange');
const QN_CAR=qSv('0 0 100 80',`<path ${QL} d="M8 58 V44 Q8 38 16 36 L28 34 L38 18 Q40 15 46 15 H64 Q69 15 72 20 L80 34 Q92 36 92 44 V58 Z" fill="#D9573B"/><path ${QL} d="M42 21 H53 V33 H34 Z M58 21 H66 L73 33 H58 Z" fill="${QC.cream}"/><circle ${QL} cx="28" cy="60" r="11" fill="#6B4A36"/><circle ${QL} cx="70" cy="60" r="11" fill="#6B4A36"/>`,'qcar');
const QN_BOOT=qSv('0 0 70 90',`<path ${QL} d="M14 6 H44 V58 Q66 60 66 76 V84 H10 V20 Q10 6 14 6 Z" fill="${QC.yel}"/><path d="M12 22 H44" stroke="#B9813A" stroke-width="3"/><path d="M10 78 H66" stroke="#B9813A" stroke-width="4"/>`,'qboot');
const QN_THING={sandw:{n:'三明治',a:()=>QN_SAND,g:'eat',w:8},skew:{n:'水果串',a:()=>QN_SKEWER,g:'eat',w:6.2},apple:{n:'苹果',a:()=>QN_APPLE,g:'eat',w:7},orange:{n:'橙子',a:()=>QN_ORANGE,g:'eat',w:7},
  ball:{n:'皮球',a:()=>qBall(),g:'play',w:7.4},kite:{n:'风筝',a:()=>QN_KITE,g:'play',w:6.4},shovel:{n:'小铲子',a:()=>QB_SHOVEL,g:'play',w:6.2},car:{n:'小汽车',a:()=>QN_CAR,g:'play',w:8}};
const QN_COLOR={apple:'red',car:'red',kite:'red',skew:'red',orange:'yellow',ball:'yellow',sandw:'yellow',shovel:'yellow'};
// 第 3 站带上的东西，第 5 站要记住（版本 52 ENG-114 平衡颜色与种类：★ 各 2，★★ 各 3，★★★ 各 4）
const qnPacked=lv=>(lv===1?{eat:['apple','orange'],play:['car','ball']}:lv===2?{eat:['apple','orange','sandw'],play:['car','kite','ball']}:{eat:['apple','orange','sandw','skew'],play:['car','kite','shovel','ball']});

function qnKeep(i){
  const k=[];
  if(i>0)k.push(qo(7,90,9,qnLunch(2),{cls:'qkeep',px:9,py:92,pw:8}));   // S-34：三明治放进餐盒了
  if(i>1)k.push(qo(13,88,3.4,QN_SKEWER,{cls:'qkeep',px:16,py:90,pw:3}));
  return k.join('');
}
const qnStage=(cls,i,inner)=>qStage('qpicnic '+cls,(i<3?QN_KITCHEN():QN_GRASS())+(i<3?qnKeep(i):''),inner);

/* ---------- 第 1 站：照样子做三明治 ---------- */
function qnSandwich(lv){return ()=>{
  const fills=shuffle(['tomato','lettuce','cheese']);
  let plates;
  if(lv===1)plates=[{who:'',L:['bread',fills[0],'bread']}];
  else if(lv===2)plates=[{who:'',L:['bread',fills[0],fills[1],'bread']}];
  else plates=[{who:'rabbit',L:['bread','egg',fills[0],'bread']},{who:'dog',L:['bread',fills[1],fills[2],'bread']}];
  const need=[];plates.forEach(p=>p.L.slice(1).forEach(k=>need.push(k)));
  const tray=shuffle(lv===1?need.concat([fills[1]]):need);
  const R={mech:'q-sandw',key:lv===3?'qn_sandw3':'qn_sandw',ask:'照样子做三明治',speech:lv===3?'做三明治啦！小兔的、小狗的，照着样子一层一层叠。':'做三明治啦！照着小熊的样子，一层一层叠上去。',mark:'🥪',mount(box,api){
    const one=plates.length===1;
    // 横屏：★/★★ 左边样子、右边做；★★★ 两组左右排。竖屏：★★★ 上下两行
    const L=one?{sx:30,px:62,y:90,psx:28,ppx:68,py:[90]}:{sx:[16,60],px:[36,80],y:90,psx:30,ppx:72,py:[48,94]};
    const col=(p,i)=>{const sx=one?L.sx:L.sx[i],x=one?L.px:L.px[i],py=one?L.py[0]:L.py[i];
      return qo(sx,L.y,one?16:12,`<div class="qsample"><div class="qstk2">${p.L.map(k=>qLayer(k)).join('')}</div>${QN_PLATE}</div>`,{a:'b',cls:'qsamp',px:L.psx,py,pw:one?16:11})
        +(p.who?`<div class="qo qb qeat" style="--x:${sx-10};--y:96;--px:${L.psx-20};--py:${py+2};--w:6;--pw:5">${qGuest(p.who,p.who==='dog'?.45:.7)}</div>`:'')
        +qo(x,L.y,one?20:15,`<div class="qstk2 qbuild">${qLayer('bread')}</div>${QN_PLATE}`,{a:'b',cls:'qpl qt',attr:` data-i="${i}"`,px:L.ppx,py,pw:one?20:13})};
    box.innerHTML=`<div class="mech qmech qn-sandw">${qnStage('qs-sandw',0,
      plates.map(col).join('')+qo(one?90:48.8,one?88:95,one?14:9,qnLunch(0),{a:'b',cls:'qlw',px:50,py:one?36:66,pw:one?12:11})+(one?`<div class="qo qb qhidep qeat" style="--x:10;--y:96;--px:14;--py:40;--w:9;--pw:9">${qSv('0 0 120 140',Q_FAM.cub())}</div>`:''))}
      ${qTray(tray.map((k,i)=>qPiece(k,19,qLayer(k),` data-n="${i}"`)).join(''))}</div>`;
    const prog=plates.map(()=>1);
    const cfg={targets:()=>[...box.querySelectorAll('.qpl:not(.full)')],onWrong:(el,t)=>api.wrong(t,'qn_sandw_no','看看样子，下一层是什么？'),
      drop:(el,t)=>{const i=+t.dataset.i,p=plates[i];if(el.dataset.k!==p.L[prog[i]])return 'no';
        el.remove();t.querySelector('.qbuild').insertAdjacentHTML('afterbegin',qLayer(el.dataset.k));prog[i]++;api.good(el.dataset.k==='bread'?'bread':el.dataset.k==='egg'?'egg':'');
        if(prog[i]>=p.L.length){t.classList.add('full');qGo(R,box,300,()=>{t.querySelector('.qbuild').innerHTML=`<div class="qcut">${QN_SAND}${QN_SAND}</div>`})}
        if(prog.every((v,k)=>v>=plates[k].L.length))qGo(R,box,900,()=>{   // S-34：切成两半放进餐盒，吃它的那位跳一下（和夸奖同时）
          const lb=box.querySelector('.qlw .qlb-in');box.querySelector('.qs-sandw').classList.add('qdone');
          box.querySelectorAll('.qcut').forEach(c=>{const h=c.innerHTML;qFly(c,lb,h,()=>{if(!box.isConnected)return;lb.insertAdjacentHTML('beforeend',QN_SAND+QN_SAND);c.remove();qAct(lb.parentElement,'press')},{cls:'qflyc',ay:.5,end:.5});c.style.visibility='hidden'});
          playVerb('verb_yummy');api.done(box)});return 'ok'}};
    bindSet(box,cfg,'.qp','.qpl');
    return()=>{const i=prog.findIndex((v,k)=>v<plates[k].L.length);if(i<0)return;hintOn(box.querySelector(`.tray .qp[data-k="${plates[i].L[prog[i]]}"]`),box.querySelector(`.qpl[data-i="${i}"]`))};
  }};
  return R;
}}

/* ---------- 第 2 站：串水果串（规律） ---------- */
function qnSkewer(lv){return ()=>{
  const units={AB:[0,1],AAB:[0,0,1],ABB:[0,1,1],ABC:[0,1,2]};
  let u,gaps;
  if(lv===1){u='AB';gaps=1}else if(lv===2){[u,gaps]=rand([['AB',2],['AAB',1]])}else{u='ABC';gaps=2}
  if(PV.unit&&units[PV.unit])u=PV.unit;
  const fr=u==='ABC'?shuffle(['straw','banana','blue']):shuffle(['straw','banana']),L=6,seq=[...Array(L).keys()].map(i=>fr[units[u][i%units[u].length]]);
  const gp=[...Array(gaps).keys()].map(k=>L-gaps+k),need=gp.map(i=>seq[i]),extra=fr.filter(f=>!need.includes(f));
  const tray=shuffle(need.concat([extra.length?rand(extra):rand(fr)]));
  const R={mech:'q-skew',key:'qn_skew',ask:'接着串水果',speech:'串水果串啦！看看前面的水果，接着串上去。',mark:'🍓',mount(box,api){
    box.innerHTML=`<div class="mech qmech qn-skew">${qnStage('qs-skew',1,
      qo(50,58,74,`<div class="qskw"><div class="qstick"></div>${seq.map((f,i)=>`<div class="qfs${gp.includes(i)?' qgap qt':''}" data-f="${f}" data-i="${i}">${gp.includes(i)?'':QN_FRUIT[f]}</div>`).join('')}</div>`,{px:50,py:50,pw:52})
      +qo(86,86,6,`<svg viewBox="0 0 60 70" aria-hidden="true"><path ${QL} d="M8 8 H52 L46 66 H14 Z" fill="${QC.blue}"/></svg>`,{a:'b',cls:'qkeep',px:86,py:84,pw:6}))}
      ${qTray(tray.map(f=>qPiece(f,7,QN_FRUIT[f])).join(''))}</div>`;
    const cfg={targets:()=>[...box.querySelectorAll('.qfs.qgap:not(.full)')],onWrong:(el,t)=>api.wrong(t,'qn_skew_no','看看前面是什么水果哦'),
      drop:(el,t)=>{const first=box.querySelector('.qfs.qgap:not(.full)');t=first;if(el.dataset.k!==t.dataset.f)return 'no';
        el.remove();t.innerHTML=QN_FRUIT[t.dataset.f];t.classList.add('full','pin');api.good({straw:'strawberry',banana:'banana',blue:'blueberry'}[t.dataset.f]);
        if(!box.querySelector('.qfs.qgap:not(.full)'))qGo(R,box,400,()=>{box.querySelector('.qs-skew').classList.add('qdone');api.done(box)});return 'ok'}};
    bindSet(box,cfg,'.qp','.qfs.qgap');
    return()=>{const g=box.querySelector('.qfs.qgap:not(.full)');if(g)hintOn(g,box.querySelector(`.tray .qp[data-k="${g.dataset.f}"]`))};
  }};
  return R;
}}

/* ---------- 第 3 站：装篮子（版本 52 ENG-114：认知灵活性 / 中途换分法） ---------- */
function qnPack(lv){return ()=>{
  const P=qnPacked(lv),items=shuffle(P.eat.concat(P.play));
  const total=items.length,switchThreshold=lv===1?2:(lv===2?2:3);
  let placed=0,phase='color';
  const R={mech:'q-pack',key:'qn_pack',ask:'野餐分一分',
    speech:'要出发啦！我们先把东西按颜色分一分：红色的放红篮子，黄色的放黄推车。',mark:'🧺',
    mount(box,api){
      box.innerHTML=`<div class="mech qmech qn-pack">${qnStage('qs-pack',2,
        qo(30,92,22,`${QN_BASKET}<div class="p114-badge badge-red" id="p114-b-basket" title="红篮子"><div class="badge-inner-ring"></div></div><div class="qin-c"></div><div class="qlid">${QN_LID}</div>`,{a:'b',cls:'qcont qt qcont-basket',attr:' data-g="eat" data-color="red" data-cat="eat"',px:27,py:92,pw:22})
        +qo(72,92,30,`${QN_WAGON}<div class="p114-badge badge-yellow" id="p114-b-wagon" title="黄推车"><div class="badge-inner-ring"></div></div><div class="qbk">${QN_BASKET}<div class="qlid">${QN_LID}</div></div><div class="qin-c"></div>`,{a:'b',cls:'qcont qt qcont-wagon',attr:' data-g="play" data-color="yellow" data-cat="play"',px:73,py:92,pw:26})
        +ks3().map((k,i)=>`<div class="qo qb qfol" style="--x:${-8-i*9};--y:96;--px:${-8-i*14};--py:96;--w:8;--pw:7;--to:${[24,38,52][2-i]}">${qGuest(k,k==='dog'?.6:k==='cat'?.8:1)}</div>`).join(''))}
        ${qTray(items.map(k=>qPiece(k,QN_THING[k].w,QN_THING[k].a())).join(''))}
      </div>`;

      const basketEl=box.querySelector('.qcont-basket'),wagonEl=box.querySelector('.qcont-wagon');
      const badgeBasket=box.querySelector('#p114-b-basket'),badgeWagon=box.querySelector('#p114-b-wagon');

      function triggerRuleSwitch(){
        phase='switching';sUp();if(typeof sPop==='function')sPop();
        badgeBasket.classList.add('flip-badge');badgeWagon.classList.add('flip-badge');
        setTimeout(()=>{
          badgeBasket.className='p114-badge badge-eat';
          badgeBasket.innerHTML=`<div class="badge-obj">${QN_SAND}</div>`;
          badgeWagon.className='p114-badge badge-play';
          badgeWagon.innerHTML=`<div class="badge-obj">${QN_CAR}</div>`;
        },250);
        basketEl.classList.add('p114-pulse');wagonEl.classList.add('p114-pulse');
        setTimeout(()=>{basketEl.classList.remove('p114-pulse');wagonEl.classList.remove('p114-pulse')},2400);
        speak('qn_switch','现在换过来，能吃的装进野餐篮，好玩的装进小推车！');
        setTimeout(()=>{phase='category'},900);
      }

      const cfg={
        targets:()=>[...box.querySelectorAll('.qcont')],
        onWrong:(el,t)=>{},
        drop:(el,t)=>{
          if(phase==='switching')return 'no';
          const k=el.dataset.k,item=QN_THING[k];
          if(!item)return 'no';
          const color=QN_COLOR[k]||'red',isBasket=t.classList.contains('qcont-basket');

          if(phase==='color'){
            const targetColor=isBasket?'red':'yellow';
            if(color!==targetColor){
              el.classList.add('p114-shake');setTimeout(()=>el.classList.remove('p114-shake'),450);
              speak('qn_color_no','看看颜色哦，红色的放红篮子，黄色的放黄推车。');
              return 'no';
            }
            qPut(el,t.querySelector('.qin-c'));placed++;sPop();api.good(WMAP[k]?k:'');
            if(placed===switchThreshold)setTimeout(triggerRuleSwitch,700);
            return 'ok';
          }else if(phase==='category'){
            const targetCategory=isBasket?'eat':'play';
            const oldColorTarget=isBasket?'red':'yellow';
            if(item.g!==targetCategory){
              el.classList.add('p114-shake');setTimeout(()=>el.classList.remove('p114-shake'),450);
              if(color===oldColorTarget){
                if(item.g==='play'){
                  speak('qn_perseverate_toy','这是好玩的玩具哦，要装进小推车！');
                  wagonEl.classList.remove('p114-pulse');void wagonEl.offsetWidth;wagonEl.classList.add('p114-pulse');
                  badgeWagon.classList.remove('p114-hint-hop');void badgeWagon.offsetWidth;badgeWagon.classList.add('p114-hint-hop');
                }else{
                  speak('qn_perseverate_food','这是好吃的食物哦，要装进野餐篮！');
                  basketEl.classList.remove('p114-pulse');void basketEl.offsetWidth;basketEl.classList.add('p114-pulse');
                  badgeBasket.classList.remove('p114-hint-hop');void badgeBasket.offsetWidth;badgeBasket.classList.add('p114-hint-hop');
                }
              }else{
                speak('qn_pack_no','这是吃的，还是玩的？');
              }
              return 'no';
            }
            qPut(el,t.querySelector('.qin-c'));placed++;sPop();api.good(WMAP[k]?k:'');
            if(placed===total){
              qGo(R,box,400,()=>{
                const st=box.querySelector('.qs-pack');
                st.classList.add('qdone');api.done(box);
                qGo(R,box,reduced?0:260,()=>{
                  basketEl.style.visibility='hidden';
                  qFly(basketEl,wagonEl.querySelector('.qbk'),QN_BASKET+`<div class="qlid">${QN_LID}</div>`,
                    ()=>{if(box.isConnected)st.classList.add('qonw','qgo')},
                    {cls:'qflyb',ay:.5,end:.42,ms:320,w:basketEl.getBoundingClientRect().width});
                });
              });
            }
            return 'ok';
          }
          return 'no';
        }
      };
      bindSet(box,cfg,'.qp','.qcont');
      return()=>{
        const p=box.querySelector('.tray .qp');
        if(p){
          const k=p.dataset.k,it=QN_THING[k];
          if(it){
            if(phase==='color'){
              const c=QN_COLOR[k]||'red';
              hintOn(p,c==='red'?basketEl:wagonEl);
            }else{
              hintOn(p,it.g==='eat'?basketEl:wagonEl);
            }
          }
        }
      };
    }
  };
  return R;
}}

/* ---------- 第 4 站：顺着线找风筝（手指从线头顺着线滑到风筝） ---------- */
function qnKites(lv){return ()=>{
  const ks=lv===1?['rabbit','dog']:['rabbit','cat','dog'];
  const n=ks.length,perm=lv===1?[1,0]:lv===2?rand([[1,0,2],[0,2,1]]):rand([[2,0,1],[1,2,0]]);
  const gx=i=>n===2?[30,70][i]:[20,50,80][i];
  const lines=ks.map((k,i)=>{const a=gx(i),b=gx(perm[i]),w=lv===3?14:0;return{k,a,b,d:`M${a} 76 C${a} ${56-w} ${b+(b>a?-w:w)} ${46+w} ${b} 22`}});
  const R={mech:'q-trace-kite',key:'qn_kite',ask:'顺着线找风筝',speech:'风筝线缠在一起啦！从线头开始，手指顺着线滑到风筝。',mark:'🪁',qTraceDemo:true,mount(box,api){
    box.innerHTML=`<div class="mech qmech qn-kite">${qnStage('qs-kite',3,
      `<svg class="qlines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines.map((l,i)=>`<path class="ql" data-i="${i}" d="${l.d}" fill="none" stroke="#6B4A36" stroke-width="2.6" vector-effect="non-scaling-stroke" stroke-linecap="round"/>`).join('')}</svg>`
      +lines.map((l,i)=>qo(l.b,20,8,QN_KITE,{a:'b',cls:'qkt',attr:` data-i="${i}"`,px:l.b,py:20,pw:7})).join('')
      +ks.map((k,i)=>`<div class="qo qb qkg" style="--x:${gx(i)};--y:100;--px:${gx(i)};--py:100;--w:11;--pw:11">${qGuest(k,k==='dog'?.75:k==='cat'?.95:1.2)}</div>`).join('')
      +lines.map((l,i)=>`<div class="qo qhead" data-i="${i}" style="--x:${l.a};--y:76;--px:${l.a};--py:78;--w:4.4;--pw:5"></div>`).join('')
      +`<div class="qo qdot" style="--x:0;--y:0;--px:0;--py:0;--w:3.4;--pw:4" hidden></div>`)}</div>`;
    // 顺着线：在线上取 80 个点，手指只能沿着线往前（或往回）走，离线太远就弹回线头
    const svg=box.querySelector('.qlines'),dot=box.querySelector('.qdot');let cur=null,left=n;
    const pts=[...box.querySelectorAll('.ql')].map(p=>{const L=p.getTotalLength();return [...Array(81).keys()].map(k=>{const q=p.getPointAtLength(L*k/80);return [q.x,q.y]})});
    const toPx=(x,y)=>{const r=svg.getBoundingClientRect();return [r.left+x/100*r.width,r.top+y/100*r.height]};
    const setDot=(i,k)=>{const [x,y]=pts[i][k];dot.hidden=false;['--x','--px'].forEach(v=>dot.style.setProperty(v,x));['--y','--py'].forEach(v=>dot.style.setProperty(v,y))};
    box.querySelectorAll('.qhead').forEach(h=>h.addEventListener('pointerdown',e=>{if(locked||h.classList.contains('done'))return;e.preventDefault();cur={i:+h.dataset.i,k:0,id:e.pointerId};h.classList.add('on');setDot(cur.i,0);clearSel()}));
    const move=e=>{if(!cur||e.pointerId!==cur.id)return;const P=pts[cur.i];let best=cur.k,bd=1e9;
      for(let k=Math.max(0,cur.k-6);k<=Math.min(80,cur.k+10);k++){const [x,y]=toPx(...P[k]),d=Math.hypot(x-e.clientX,y-e.clientY);if(d<bd){bd=d;best=k}}
      if(bd>70){snap();return}
      cur.k=best;setDot(cur.i,best);box.querySelector(`.ql[data-i="${cur.i}"]`).style.strokeDasharray='';
      if(best>=78)win()};
    const snap=()=>{if(!cur)return;box.querySelector(`.qhead[data-i="${cur.i}"]`).classList.remove('on');dot.hidden=true;cur=null;sSoft()};
    const win=()=>{const i=cur.i;cur=null;dot.hidden=true;const h=box.querySelector(`.qhead[data-i="${i}"]`);h.classList.remove('on');h.classList.add('done');
      box.querySelector(`.ql[data-i="${i}"]`).classList.add('got');box.querySelector(`.qkt[data-i="${i}"]`).classList.add('got');sPop();api.good('kite');qAct(box.querySelectorAll('.qkg')[i],'hop');   // S-34：拿到风筝的小客人跳一下
      if(!--left)qGo(R,box,500,()=>{box.querySelector('.qs-kite').classList.add('qdone');api.done(box,true)})};
    box.addEventListener('pointermove',move);box.addEventListener('pointerup',e=>{if(cur&&e.pointerId===cur.id)snap()});box.addEventListener('pointercancel',()=>snap());
    // 示范和自动检查用：还没找到的第一根线，屏幕上的点（示范只走前 30%）
    G.qTrace=demo=>{const h=box.querySelector('.qhead:not(.done)');if(!h||!box.isConnected)return null;const P=pts[+h.dataset.i].map(p=>toPx(...p));return demo?P.slice(0,Math.ceil(P.length*.3)):P};
    return()=>hintOn(box.querySelector('.qhead:not(.done)'));
  }};
  return R;
}}

/* ---------- 第 5 站：收拾回家（把我们带来的放回小推车） ---------- */
function qnTidy(lv){return ()=>{
  const P=qnPacked(lv),all=P.eat.concat(P.play);
  const ours=shuffle(all).slice(0,lv+1),theirs=lv===3?['boot','ball2']:['boot'];
  const items=shuffle(ours.map(k=>({k,mine:1})).concat(theirs.map(k=>({k,mine:0}))));
  const art=k=>k==='boot'?QN_BOOT:k==='ball2'?qBall('#7FA6C2','#8FAE83'):QN_THING[k].a();
  const spots=shuffle([[14,64],[30,84],[46,66],[62,86],[78,64],[24,52],[56,50]]),pspots=shuffle([[18,44],[50,42],[82,46],[20,64],[52,64],[84,66],[34,84]]);
  const R={mech:'q-tidy',key:'qn_tidy',ask:'我们带来的放回去',speech:'吃饱啦，要回家了！把我们带来的东西放回小推车。',mark:'🏠',mount(box,api){
    box.innerHTML=`<div class="mech qmech qn-tidy">${qnStage('qs-tidy',4,
      `<div class="qo qcloth" style="--x:44;--y:72;--px:46;--py:62;--w:58;--pw:46"></div>`
      +items.map((x,i)=>qo(spots[i][0],spots[i][1],x.k==='boot'?6:x.k==='skew'?4.6:7,`<div class="piece dz bare qp" data-k="${x.k}" data-m="${x.mine}">${art(x.k)}</div>`,{px:pspots[i][0],py:pspots[i][1],pw:x.k==='boot'?6:x.k==='skew'?4.6:7.4})).join('')
      +qo(88,94,20,`${QN_WAGON}<div class="qbk">${QN_BASKET}</div><div class="qin-c"></div>`,{a:'b',cls:'qcont qt',attr:' data-g="all"',px:72,py:99,pw:20})
      +ks3().map((k,i)=>`<div class="qo qb" style="--x:${[6,14,22][i]};--y:40;--px:${[10,24,40][i]};--py:28;--w:6;--pw:6">${qGuest(k,.55)}</div>`).join(''))}</div>`;
    let left=ours.length;
    const cfg={targets:()=>[box.querySelector('.qcont')],onWrong:(el,t)=>{api.wrong(t,'qn_tidy_no','这不是我们带来的哦')},
      drop:(el,t)=>{if(el.dataset.m!=='1')return 'no';const o=el.parentElement;qPut(el,t.querySelector('.qin-c'));o.remove();api.good(WMAP[el.dataset.k]?el.dataset.k:'');
        if(!--left)qGo(R,box,400,()=>{box.querySelector('.qs-tidy').classList.add('qdone');api.done(box)});return 'ok'}};
    bindSet(box,cfg,'.qp','.qcont');
    return()=>hintOn(box.querySelector('.qs-tidy > .qo > .qp[data-m="1"]'),box.querySelector('.qcont'));
  }};
  return R;
}}
const ks3=()=>['rabbit','cat','dog'];

/* ---------- 结尾：小推车回到小熊家门口，三位小客人挥手 ---------- */
const qnEnd=()=>`<svg viewBox="0 0 800 300" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
  <rect width="800" height="300" rx="18" fill="#F3E6D0"/><path d="M0 200 Q300 180 600 196 T800 190 V300 H0Z" fill="${QC.grass}"/>
  <g transform="translate(560 40)"><path ${QL} d="M0 70 L90 10 L180 70 Z" fill="#B4462F"/><rect ${QL} x="14" y="68" width="152" height="120" fill="#F2DDBF"/><rect ${QL} x="70" y="104" width="44" height="84" rx="20" fill="${QC.wood}"/><circle cx="104" cy="148" r="4" fill="${QC.yel}"/><rect ${QL} x="26" y="90" width="34" height="30" fill="${QC.blue}"/></g>
  <g transform="translate(400 170) scale(.8)">${QN_WAGON.replace(/<\/?svg[^>]*>/g,'')}<g transform="translate(30 -50) scale(.8)">${QN_BASKET.replace(/<\/?svg[^>]*>/g,'')}</g></g>
  ${qFig(Q_FAM.cub(),300,160,90)}${qFig(GART.rabbit(GUESTS[0].c),60,196,60)}${qFig(GART.cat(GUESTS[1].c),130,176,80)}${qFig(GART.dog(GUESTS[2].c),210,150,100)}
</svg>`;

qStory('picnic',{icon:'🧺',title:'小熊去野餐',go:'今天和小熊一起去野餐吧',intro:'天气真好！小熊约了小兔、小猫、小狗去草地上野餐。先在家准备好吃的，再拉着小推车出发！',outro:'野餐真开心！',praise:'你帮小熊准备得真好！',
  taskText:'照着你做的样子，让孩子叠一个三明治（面包、奶酪、面包）；水果按「草莓、香蕉、草莓、香蕉」串起来；出门回来前一起检查：我们带来的都带走了吗？',
  task:'picnic',marks:['🥪','🍓','🧺','🪁','🏠'],end:qnEnd,
  steps:[['observe','照样子做三明治',lv=>qnSandwich(lv)()],['pattern','串水果串',lv=>qnSkewer(lv)()],['classify','吃的、玩的装起来',lv=>qnPack(lv)()],['spatial','顺着线找风筝',lv=>qnKites(lv)()],['memory','收拾回家',lv=>qnTidy(lv)()]]});

/* ================= 农场帮帮忙（13 第 14 节）：熊爷爷和红色拖拉机 ================= */
/* ---------- 素材 ---------- */
const QF_BG=()=>qBand(`<rect width="1000" height="460" fill="#F3E6D0"/><path d="M0 130 Q300 96 620 122 T1000 110 V460 H0Z" fill="#B8C9A0"/><path d="M0 200 Q320 172 640 192 T1000 186 V460 H0Z" fill="${QC.grass}"/>
  <path d="M0 160 H1000 M0 182 H1000" stroke="${QC.cream}" stroke-width="6" opacity=".9"/>${[...Array(12).keys()].map(i=>`<path d="M${30+i*86} 146 V196" stroke="${QC.cream}" stroke-width="9" opacity=".9"/>`).join('')}`);
const QF_BARN=qSv('0 0 220 190',`<path ${QL} d="M10 72 L110 10 L210 72 Z" fill="#B4462F"/><rect ${QL} x="20" y="70" width="180" height="116" fill="${QC.red}"/><rect ${QL} x="70" y="100" width="80" height="86" fill="${QC.cream}"/><path d="M70 100 L150 186 M150 100 L70 186" ${QLN}/><rect ${QL} x="92" y="78" width="36" height="18" fill="${QC.cream}"/>`,'qbarn');
const QF_TRACTOR=(load='')=>qSv('0 0 220 120',`<path ${QL} d="M120 70 H210 V96 H120 Z" fill="#C99E58"/><path d="M126 70 V58 H204 V70" ${QLN}/>${load}<circle ${QL} cx="138" cy="102" r="12" fill="#6B4A36"/><circle ${QL} cx="192" cy="102" r="12" fill="#6B4A36"/><path d="M110 84 H122" ${QLN} stroke-width="4"/>
  <path ${QL} d="M12 78 V56 Q12 48 22 48 H50 L58 22 H92 V78 Z" fill="${QC.red}"/><path ${QL} d="M64 30 H86 V52 H58 Z" fill="${QC.cream}"/><path d="M28 48 V30" ${QLN} stroke-width="5"/><circle ${QL} cx="76" cy="84" r="26" fill="#6B4A36"/><circle cx="76" cy="84" r="10" fill="${QC.yel}"/><circle ${QL} cx="26" cy="92" r="14" fill="#6B4A36"/><circle cx="26" cy="92" r="5" fill="${QC.yel}"/>`,'qtractor');
// 农场动物（妈妈和宝宝同一张画，宝宝画小一点）
const QF_ANI={
  hen:`<path ${QL} d="M28 18 q4 -12 10 -4 q4 -10 10 -2 q6 -8 8 4 Z" fill="${QC.red}"/><path ${QL} d="M20 50 Q14 20 40 16 Q60 16 60 40 L86 32 Q92 60 76 76 Q60 92 38 88 Q20 84 20 50 Z" fill="#FBF3E4"/><path ${QL} d="M8 36 L20 32 L20 42 Z" fill="${QC.yel}"/><path d="M22 44 q-2 8 4 10" fill="${QC.red}" stroke="${QO}" stroke-width="2"/><circle cx="30" cy="30" r="3" fill="${QO}"/><path class="qwing" ${QL} d="M46 56 Q62 44 78 58 Q68 74 48 68 Z" fill="#F0E6D4"/><path d="M40 88 v8 M56 88 v8" ${QLN}/>`,
  chick:`<circle ${QL} cx="50" cy="60" r="30" fill="#F2D06B"/><circle ${QL} cx="40" cy="34" r="18" fill="#F2D06B"/><path ${QL} d="M22 34 L14 37 L22 40 Z" fill="${QC.yel}"/><circle cx="36" cy="30" r="3" fill="${QO}"/><path d="M44 88 l-4 8 M56 88 l4 8" ${QLN}/><path d="M38 18 q2 -8 6 -2" ${QLN} stroke-width="2"/>`,
  duck:`<path ${QL} d="M24 56 Q24 30 34 22 Q44 14 52 26 Q54 40 48 50 Q70 44 90 56 Q90 82 60 88 Q26 90 24 56 Z" fill="#FBF3E4"/><path ${QL} d="M12 30 Q18 24 34 28 Q32 36 14 36 Z" fill="#E8833A"/><circle cx="40" cy="28" r="3" fill="${QO}"/><path d="M52 66 Q66 58 78 66" ${QLN}/><path ${QL} d="M44 88 l-8 8 h12 Z M62 88 l-4 8 h12 Z" fill="#E8833A"/>`,
  duckling:`<circle ${QL} cx="54" cy="62" r="28" fill="#F2D06B"/><circle ${QL} cx="40" cy="36" r="18" fill="#F2D06B"/><path ${QL} d="M10 36 Q16 30 26 32 Q26 40 12 42 Z" fill="#E8833A"/><circle cx="38" cy="31" r="3" fill="${QO}"/><path ${QL} d="M42 88 l-8 8 h12 Z M62 88 l-4 8 h12 Z" fill="#E8833A"/>`,
  pig:`<ellipse ${QL} cx="56" cy="60" rx="38" ry="26" fill="#EBA9A0"/><path d="M92 56 q8 -4 4 -10" ${QLN}/><circle ${QL} cx="26" cy="46" r="20" fill="#EBA9A0"/><path ${QL} d="M14 30 L12 18 L24 26 Z M34 28 L40 16 L42 30 Z" fill="#EBA9A0"/><ellipse ${QL} cx="14" cy="52" rx="9" ry="7" fill="#F2C2BA"/><circle cx="11" cy="52" r="1.8" fill="${QO}"/><circle cx="17" cy="52" r="1.8" fill="${QO}"/><circle cx="26" cy="40" r="3" fill="${QO}"/><path d="M36 82 v12 M50 84 v10 M70 84 v10 M82 80 v12" ${QLN} stroke-width="5" stroke="#C98A80"/>`,
  sheep:`<path ${QL} d="M30 48 Q24 30 42 30 Q50 18 64 26 Q80 18 86 34 Q100 40 94 56 Q100 74 82 78 Q72 90 56 82 Q40 90 32 76 Q16 70 24 58 Q18 52 30 48 Z" fill="#FBF3E4"/><path d="M40 82 v12 M52 84 v10 M70 84 v10 M80 80 v12" ${QLN} stroke-width="5" stroke="#6B5B50"/><ellipse ${QL} cx="22" cy="48" rx="13" ry="16" fill="#6B5B50"/><path ${QL} d="M10 40 Q2 38 4 46 Q10 48 12 44 Z" fill="#6B5B50"/><circle cx="18" cy="44" r="2.6" fill="${QC.cream}"/><path d="M22 18 q8 4 4 14" ${QLN} stroke="#E2D3BC" stroke-width="7"/>`
};
const qAni=k=>qSv('0 0 100 100',QF_ANI[{chick:'chick',piglet:'pig',lamb:'sheep',duckling:'duckling',hen:'hen',sow:'pig',ewe:'sheep',duck:'duck'}[k]],'qfa');
const QF_PAIR={chick:'hen',piglet:'sow',lamb:'ewe',duckling:'duck'};
const QF_N={chick:'小鸡',piglet:'小猪',lamb:'小羊',duckling:'小鸭',hen:'鸡妈妈',sow:'猪妈妈',ewe:'羊妈妈',duck:'鸭妈妈'};
const QF_EGG=qSv('0 0 40 50',`<ellipse ${QL} cx="20" cy="27" rx="15" ry="20" fill="#FBF3E4"/><ellipse cx="14" cy="20" rx="3" ry="5" fill="#fff" opacity=".7"/>`,'qegg');
const QF_NEST=qSv('0 0 160 60',`<path ${QL} d="M6 18 Q80 40 154 18 Q150 54 80 58 Q10 54 6 18 Z" fill="#D9B05E"/><path d="M14 26 l20 10 M40 34 l24 -6 M70 40 l30 -10 M104 36 l28 8 M30 46 l40 2 M86 50 l40 -8" stroke="#B48A3E" stroke-width="3" stroke-linecap="round"/>`,'qnest2');
const QF_HAY=qSv('0 0 120 80',`<path ${QL} d="M4 78 Q6 30 40 20 Q60 4 84 18 Q116 30 116 78 Z" fill="#E2C06A"/><path d="M20 70 l10 -30 M40 72 l4 -40 M60 70 l-2 -44 M80 72 l-6 -40 M98 70 l-10 -30" stroke="#C49B44" stroke-width="3" stroke-linecap="round"/>`,'qhay');
const QF_EGGB=qSv('0 0 100 70',`<path d="M20 30 Q50 -6 80 30" ${QLN} stroke-width="4"/><path ${QL} d="M8 30 H92 L84 66 H16 Z" fill="#D9A55A"/><path d="M12 44 H88" stroke="#B9813A" stroke-width="3"/>`,'qeggb');
// 菜园：拔起来前只露叶子；拔起来是整棵菜
const QF_VEG={
  carrot:{n:'胡萝卜',leaf:`<path d="M50 24 q-14 -14 -24 -20 M50 24 q0 -16 -2 -24 M50 24 q12 -14 24 -20" stroke="#5E8C4E" stroke-width="7" stroke-linecap="round" fill="none"/><path d="M50 24 q-14 -14 -24 -20 M50 24 q0 -16 -2 -24 M50 24 q12 -14 24 -20" stroke="#7FB06A" stroke-width="3" stroke-linecap="round" fill="none"/><path ${QL} d="M34 30 Q50 18 66 30 L54 74 Q50 80 46 74 Z" fill="#E8833A"/><path d="M40 42 h8 M53 52 h7 M44 62 h6" stroke="${QO}" stroke-width="2" stroke-linecap="round"/>`,
    full:`<path ${QL} d="M36 40 Q50 32 64 40 L54 96 Q50 102 46 96 Z" fill="#E8833A"/><path d="M50 40 q-12 -24 -22 -30 M50 40 q0 -26 -2 -36 M50 40 q10 -24 22 -30" stroke="#5E8C4E" stroke-width="6" stroke-linecap="round" fill="none"/><path d="M42 56 h8 M44 70 h7" stroke="${QO}" stroke-width="2" stroke-linecap="round"/>`},
  cabbage:{n:'白菜',leaf:`<path ${QL} d="M50 74 Q12 74 14 44 Q16 16 50 12 Q84 16 86 44 Q88 74 50 74 Z" fill="#E8F2D8"/><path ${QL} d="M50 74 Q16 70 16 40 Q30 26 44 44 Q38 62 50 74 Z M50 74 Q84 70 84 40 Q70 26 56 44 Q62 62 50 74 Z" fill="#9CC685"/><path d="M50 70 V24 M50 46 l-10 -10 M50 54 l10 -10" stroke="#C9DFAE" stroke-width="2.6" stroke-linecap="round"/>`,
    full:`<path ${QL} d="M50 98 Q22 96 24 60 Q24 30 50 20 Q76 30 76 60 Q78 96 50 98 Z" fill="#E8F2D8"/><path ${QL} d="M50 98 Q26 90 26 56 Q36 40 46 58 Q40 80 50 98 Z M50 98 Q74 90 74 56 Q64 40 54 58 Q60 80 50 98 Z" fill="#9CC685"/>`},
  pumpkin:{n:'南瓜',leaf:`<path d="M4 72 Q20 60 30 66 M70 66 Q84 58 98 70" stroke="#5E8C4E" stroke-width="4" fill="none" stroke-linecap="round"/><path ${QL} d="M78 64 Q74 48 90 46 Q96 58 84 66 Z" fill="#7FB06A"/><ellipse ${QL} cx="50" cy="52" rx="34" ry="24" fill="#E8833A"/><path d="M50 28 Q38 52 50 76 M50 28 Q62 52 50 76 M30 32 Q20 52 30 72 M70 32 Q80 52 70 72" ${QLN} stroke-width="2"/><path ${QL} d="M46 30 V16 H54 V30 Z" fill="#5E8C4E"/>`,
    full:`<ellipse ${QL} cx="50" cy="66" rx="38" ry="28" fill="#E8833A"/><path d="M50 40 Q38 66 50 94 M50 40 Q62 66 50 94 M30 46 Q22 66 32 88 M70 46 Q78 66 68 88" ${QLN} stroke-width="2"/><path ${QL} d="M46 40 V28 H54 V40 Z" fill="#5E8C4E"/>`},
  corn:{n:'玉米',leaf:`<path d="M50 76 V4" stroke="#5E8C4E" stroke-width="6" stroke-linecap="round"/><path ${QL} d="M50 64 Q22 58 10 36 Q34 44 50 56 Z M50 30 Q74 22 86 4 Q66 12 50 22 Z" fill="#7FB06A"/><g transform="translate(56 24) rotate(18)"><path ${QL} d="M0 0 Q12 4 12 24 Q11 42 0 48 Q-11 42 -12 24 Q-12 4 0 0 Z" fill="${QC.yel}"/>${[10,18,26,34].map(y=>`<path d="M-9 ${y} H9" stroke="#C99030" stroke-width="2"/>`).join('')}<path d="M0 4 V44" stroke="#C99030" stroke-width="2"/><path ${QL} d="M0 50 Q-16 40 -14 14 Q-6 34 0 38 Q6 34 14 14 Q16 40 0 50 Z" fill="#9CC685"/><path d="M0 0 q-2 -8 2 -12 M0 0 q4 -6 8 -8" stroke="#C49B44" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`,
    full:`<path ${QL} d="M50 12 Q66 20 64 56 Q62 88 50 96 Q38 88 36 56 Q34 20 50 12 Z" fill="${QC.yel}"/>${[24,36,48,60,72,84].map(y=>`<path d="M40 ${y} H60" stroke="#C99030" stroke-width="2"/>`).join('')}<path ${QL} d="M50 96 Q30 80 30 46 Q40 70 50 78 Q60 70 70 46 Q70 80 50 96 Z" fill="#7FB06A"/>`}
};
// 圈：猪圈、羊圈里站着猪妈妈、羊妈妈（栏杆挡在前面），鸡舍门口站着鸡妈妈（S-32，13 第 9.8 节：不用门上的圆章）
const qPen=(k)=>qSv('0 0 160 110',k==='hen'
  ?`<path ${QL} d="M8 50 L68 10 L128 50 Z" fill="#B4462F"/><rect ${QL} x="18" y="48" width="100" height="58" fill="#E9C27E"/><rect ${QL} x="40" y="62" width="34" height="44" rx="15" fill="#6B4A36"/><path d="M8 106 H128" ${QLN}/><svg x="24" y="40" width="68" height="68" viewBox="0 0 100 100">${QF_ANI.hen}</svg>`
  :`<svg x="${k==='sow'?28:34}" y="${k==='sow'?2:-4}" width="${k==='sow'?108:100}" height="${k==='sow'?108:100}" viewBox="0 0 100 100">${QF_ANI[k==='sow'?'pig':'sheep']}</svg>${[8,52,108,152].map(x=>`<rect ${QL} x="${x-5}" y="58" width="10" height="48" rx="3" fill="#C9925F"/>`).join('')}<path d="M3 72 H157 M3 96 H157" stroke="${QC.wood}" stroke-width="8"/><path d="M3 68 H157 M3 76 H157 M3 92 H157 M3 100 H157" stroke="${QO}" stroke-width="1.6"/>`,'qpen');
const qPenSign=k=>'';
// S-34：圈门（开着时收在一边，一站做完关上）
const QF_GATE=qSv('0 0 64 54',`${[5,22,42,59].map(x=>`<rect ${QL} x="${x-4}" y="4" width="8" height="48" rx="3" fill="#C9925F"/>`).join('')}<path d="M2 16 H62 M2 40 H62" stroke="${QC.wood}" stroke-width="7"/><path d="M6 40 L58 16" stroke="${QC.wood}" stroke-width="6"/><path d="M2 12.5 H62 M2 19.5 H62 M2 36.5 H62 M2 43.5 H62" stroke="${QO}" stroke-width="1.5"/>`);
/* ---------- 拖拉机一直停在画面一角，拖车上装着前面几站的收获 ---------- */
const qfLoadV=()=>`<g transform="translate(170 30)"><path ${QL} d="M0 40 Q8 30 16 40 L10 10 Z" fill="#E8833A"/><path ${QL} d="M14 40 Q14 18 26 16 Q38 18 38 40 Z" fill="#9CC685"/></g>`;
const qfLoad=i=>(i>1?`<g transform="translate(132 40)">${[0,1,2].map(k=>`<ellipse ${QL} cx="${k*14}" cy="22" rx="7" ry="9" fill="#FBF3E4"/>`).join('')}</g>`:'')+(i>2?qfLoadV():'');   // S-34：捡的鸡蛋从第 3 站起就在拖车上，拔的菜从第 4 站起（第 3 站看着它跳上去）
const qfStage=(cls,i,inner,noTr)=>qStage('qfarm '+cls,QF_BG()+(noTr?'':qo(88,94,18,QF_TRACTOR(qfLoad(i)),{a:'b',cls:'qkeep qtrk',px:84,py:99,pw:14})),inner);

/* ---------- 第 1 站：宝宝找妈妈 ---------- */
function qfMoms(lv){return ()=>{
  const babies=lv===1?['chick','piglet']:lv===2?['chick','piglet','lamb']:['chick','piglet','lamb','duckling'];
  const moms=shuffle(babies.map(b=>QF_PAIR[b])),n=moms.length;
  const xs=k=>(n===2?[28,62]:n===3?[18,44,70]:[13,32,51,70])[k],pxs=k=>(n<=2?[28,72]:n===3?[22,50,78]:[26,74,26,74])[k],pys=k=>n<=3?62:[44,44,78,78][k];
  const R={mech:'q-moms',key:'qf_mom',ask:'宝宝找妈妈',speech:'早上好！动物宝宝跑出来啦，送它们回到妈妈身边。',mark:'🐣',mount(box,api){
    box.innerHTML=`<div class="mech qmech qf-moms">${qfStage('qs-moms',0,
      moms.map((m,i)=>qo(xs(i),88,15,`${qAni(m)}<div class="qby"></div>`,{a:'b',cls:'qmom qt',attr:` data-m="${m}"`,px:pxs(i),py:pys(i)+12,pw:n===4?14:13})).join(''))}
      ${qTray(shuffle(babies).map(b=>qPiece(b,8.6,qAni(b))).join(''))}</div>`;
    let left=n;
    const cfg={targets:()=>[...box.querySelectorAll('.qmom:not(.full)')],onWrong:(el,t)=>api.wrong(t,'qf_mom_no','它的妈妈是谁呢？看一看'),
      drop:(el,t)=>{if(QF_PAIR[el.dataset.k]!==t.dataset.m)return 'no';qPut(el,t.querySelector('.qby'));t.classList.add('full');api.good({chick:'chick',piglet:'pig',lamb:'sheep',duckling:'duck'}[el.dataset.k]);
        if(!--left)qGo(R,box,400,()=>{box.querySelector('.qs-moms').classList.add('qdone');api.done(box)});return 'ok'}};
    bindSet(box,cfg,'.qp','.qmom');
    return()=>{const p=box.querySelector('.tray .qp');if(p)hintOn(p,box.querySelector(`.qmom[data-m="${QF_PAIR[p.dataset.k]}"]`))};
  }};
  return R;
}}

/* ---------- 第 2 站：捡鸡蛋（点一个飞进蛋篮，最后说「一共几个」） ---------- */
function qfEggs(lv){return ()=>{
  const n=lv+1,hid=lv===3;
  const R={mech:'q-tap-egg',key:'qf_egg',ask:'捡鸡蛋',speech:'鸡妈妈下蛋啦！点一点，把鸡蛋捡进篮子。',mark:'🥚',mount(box,api){
    const ex=[...Array(n).keys()].map(k=>hid&&k===n-1?null:k);
    box.innerHTML=`<div class="mech qmech qf-eggs">${qfStage('qs-eggs',1,
      qo(38,82,36,`<div class="qeggs">${ex.filter(k=>k!==null).map(k=>`<button type="button" class="qeg tapit" aria-label="鸡蛋">${QF_EGG}</button>`).join('')}</div>${QF_NEST}`,{a:'b',cls:'qnestw',px:44,py:66,pw:40})
      +qo(18,60,12,qAni('hen'),{a:'b',cls:'qhen',px:22,py:40,pw:12})
      +(hid?qo(70,84,16,`<button type="button" class="qeg qeg-h tapit" aria-label="鸡蛋">${QF_EGG}</button>${QF_HAY}`,{a:'b',cls:'qhayw',px:28,py:96,pw:16}):'')
      +qo(64,58,11,`${QF_EGGB}<div class="qeggin"></div>`,{a:'b',cls:'qeggbw',px:80,py:42,pw:11}))}</div>`;
    let got=0;
    box.querySelectorAll('.qeg').forEach(b=>b.addEventListener('click',()=>{
      if(locked||b.classList.contains('done'))return;b.classList.add('done','got');sPop();got++;speak('n'+got,CNT[got]);
      const ew=box.querySelector('.qeggbw'),ein=box.querySelector('.qeggin');   // S-34：蛋落进蛋篮
      qFly(b,ew,QF_EGG,()=>{if(!box.isConnected)return;ein.insertAdjacentHTML('beforeend',`<i>${QF_EGG}</i>`);qAct(ew,'sway')},{ay:.42,end:.7});
      if(got===n)qGo(R,box,900,()=>{speak('qf_egg_all'+n,`一共${({2:'两',3:'三',4:'四'})[n]}个！`);box.querySelector('.qs-eggs').classList.add('qdone');api.done(box,true)});
    }));
    return()=>hintOn(box.querySelector('.qeg:not(.done)'));
  }};
  return R;
}}

/* ---------- 第 3 站：爷爷要什么菜（听了记住，泡泡说完就收起来） ---------- */
function qfVeg(lv){return ()=>{
  const ORD=['carrot','cabbage','pumpkin','corn'],kinds=shuffle(ORD).slice(0,lv+1),want=kinds.slice(0,lv===1?1:2).sort((a,b)=>ORD.indexOf(a)-ORD.indexOf(b)),plots=shuffle(kinds);   // 爷爷说的顺序固定，台词少一半
  const say=`小熊，帮爷爷拿${want.map(k=>QF_VEG[k].n).join('和')}。`;
  const R={mech:'q-tap-veg',key:'qf_veg_'+want.join('_'),ask:'爷爷要什么菜？',speech:say,mark:'🥕',qNoDemo:true,mount(box,api){
    const m=plots.length,xs=k=>m===2?[42,66][k]:m===3?[34,54,74][k]:[24,38,52,66][k],pxs=k=>m===2?[32,68][k]:m===3?[22,50,78][k]:[30,70,30,70][k],pys=k=>m<=3?76:[64,64,90,90][k];
    box.innerHTML=`<div class="mech qmech qf-veg">${qfStage('qs-veg',2,
      `<div class="qo qsoil" style="--x:${m===4?45:54};--y:80;--px:50;--py:76;--w:${m*13+6};--pw:50"></div>`
      +plots.map((k,i)=>qo(xs(i),84,11,`<button type="button" class="qvg" data-k="${k}" aria-label="${enTalk()?'Tap the leaves':'点一下菜叶'}" disabled><span class="qvl">${qSv('0 0 100 76',QF_VEG[k].leaf)}</span><span class="qvf">${qSv('0 0 100 100',QF_VEG[k].full)}</span></button>`,{a:'b',px:pxs(i),py:pys(i),pw:12})).join('')
      +`<div class="qo qb qgp" style="--x:12;--y:96;--px:18;--py:42;--w:15;--pw:13">${qSv('0 0 120 140',Q_FAM.grandpa())}<div class="qbub">${want.map(k=>qSv('0 0 100 100',QF_VEG[k].full)).join('')}</div></div>`)}</div>`;
    const my=token,leaves=box.querySelectorAll('.qvg'),bubble=box.querySelector('.qgp .qbub');
    let busy=true,got=0;
    R.qHide=()=>{
      if(!busy||my!==token||SCREEN!=='play')return;
      busy=false;
      bubble.classList.add('qveg-tap');
      bubble.innerHTML=UI.hand;
      $('#ask').textContent=enTalk()?'Tap the leaves':'点一下菜叶';
      leaves.forEach(b=>{b.disabled=false});
      speak(null,'点一点。');
    };
    if(!PV.freeze)setTimeout(R.qHide,PV.look||4600);
    leaves.forEach(b=>b.addEventListener('click',()=>{
      if(locked||busy||b.classList.contains('done'))return;
      const k=b.dataset.k;b.classList.add('up');sPop();
      if(want.includes(k)){b.classList.add('done');got++;api.good(k);
        const tk=box.querySelector('.qtrk');   // S-34：「啵」地拔出来，跳上拖车，拖车晃一下；第一棵落上去时车上就多了菜
        qGo(R,box,reduced?0:170,()=>{const f=b.querySelector('.qvf');qFly(f,tk,f.innerHTML,()=>{if(!box.isConnected)return;if(!tk.dataset.v){tk.dataset.v=1;tk.querySelector('svg').insertAdjacentHTML('beforeend',qfLoadV())}qAct(tk,'sway')},{ax:.7,ay:.3,end:.5});b.classList.add('gone')});
        if(got===want.length)qGo(R,box,700,()=>{box.querySelector('.qs-veg').classList.add('qdone');box.querySelector('.qgp>svg').innerHTML=gSmile(Q_FAM.grandpa());api.done(box)})}
      else{setTimeout(()=>b.classList.remove('up'),700);api.wrong(null,R.key,say)}
    }));
    return()=>{const k=want.find(w=>!box.querySelector(`.qvg.done[data-k="${w}"]`));hintOn(box.querySelector(`.qvg[data-k="${k}"]`))};
  }};
  return R;
}}

/* ---------- 第 4 站：赶小动物回圈（不管大小，看是什么） ---------- */
function qfPens(lv){return ()=>{
  const kinds=lv===3?['sow','ewe','hen']:['sow','ewe'],per=lv===1?2:lv===2?3:2;
  const big={sow:'sow',ewe:'ewe',hen:'hen'},small={sow:'piglet',ewe:'lamb',hen:'chick'};
  const items=[];kinds.forEach(k=>{for(let j=0;j<per;j++)items.push({k,a:j%2?small[k]:big[k],sz:j%2?6.8:8.4})});
  const R={mech:'q-pens',key:'qf_pen',ask:'送小动物回家',speech:'太阳下山啦！小猪进猪圈，小羊进羊圈。',mark:'🏠',mount(box,api){
    const m=kinds.length,xs=k=>m===2?[26,62][k]:[18,46,74][k],pxs=k=>m===2?[28,72][k]:[24,74,50][k],pys=k=>m===2?70:[52,52,90][k];
    box.innerHTML=`<div class="mech qmech qf-pens">${qfStage('qs-pens',3,
      kinds.map((k,i)=>qo(xs(i),86,24,`${qPen(k)}${qPenSign(k)}<div class="qpin"></div><div class="qgate">${QF_GATE}</div>`,{a:'b',cls:'qpen qt',attr:` data-k="${k}"`,px:pxs(i),py:pys(i),pw:m===3?22:24})).join(''))}
      ${qTray(shuffle(items).map(x=>qPiece(x.k,x.sz,qAni(x.a))).join(''))}</div>`;
    let left=items.length;
    const cfg={targets:()=>[...box.querySelectorAll('.qpen.qt')],onWrong:(el,t)=>api.wrong(t,'qf_pen_no','看看圈里站着谁哦'),
      drop:(el,t)=>{if(el.dataset.k!==t.dataset.k)return 'no';qPut(el,t.querySelector('.qpin'));api.good({sow:'pig',ewe:'sheep',hen:'hen'}[el.dataset.k]);
        if(!--left)qGo(R,box,400,()=>{box.querySelector('.qs-pens').classList.add('qdone');api.done(box)});return 'ok'}};
    bindSet(box,cfg,'.qp','.qpen.qt');
    return()=>{const p=box.querySelector('.tray .qp');if(p)hintOn(p,box.querySelector(`.qpen[data-k="${p.dataset.k}"]`))};
  }};
  return R;
}}

/* ---------- 第 5 站：开拖拉机回谷仓（手指按住拖拉机沿路开；走到死路倒回来） ---------- */
// 路是 0～100 坐标里的折线；kids 是路口后的两条路；end：barn 到谷仓 / rock 大石头 / puddle 水坑
function qfRoads(lv){
  const up=Math.random()<.5;   // 每次路往哪边拐不一样
  const Y=(a)=>up?a:100-a;     // 上下翻一下
  if(lv===1)return {S:{p:[[10,Y(70)],[40,Y(70)]],kids:['A','B']},A:{p:[[40,Y(70)],[40,Y(30)],[84,Y(30)]],end:'barn'},B:{p:[[40,Y(70)],[74,Y(70)]],end:'rock'}};
  if(lv===2)return {S:{p:[[10,Y(78)],[30,Y(78)]],kids:['A','B']},A:{p:[[30,Y(78)],[30,Y(46)],[56,Y(46)]],kids:['C','D']},B:{p:[[30,Y(78)],[62,Y(78)]],end:'puddle'},
    C:{p:[[56,Y(46)],[56,Y(22)],[86,Y(22)]],end:'barn'},D:{p:[[56,Y(46)],[84,Y(46)]],end:'rock'}};
  return {S:{p:[[10,Y(82)],[18,Y(82)],[24,Y(66)],[34,Y(66)]],kids:['A','B']},A:{p:[[34,Y(66)],[44,Y(66)],[44,Y(84)],[62,Y(84)]],end:'puddle'},B:{p:[[34,Y(66)],[34,Y(44)],[52,Y(44)],[56,Y(52)],[62,Y(52)]],kids:['C','D']},
    C:{p:[[62,Y(52)],[76,Y(52)],[80,Y(64)]],end:'rock'},D:{p:[[62,Y(52)],[62,Y(24)],[86,Y(24)]],end:'barn'}};
}
function qfDrive(lv){return ()=>{
  const RD=qfRoads(lv);
  const R={mech:'q-trace-tractor',key:'qf_drive',ask:'开拖拉机回谷仓',speech:'活干完啦！手指按住拖拉机，开回谷仓。',mark:'🚜',qTraceDemo:true,mount(box,api){
    const segs=Object.entries(RD),dpath=pts=>'M'+pts.map(p=>p.join(' ')).join(' L');
    const ends=segs.filter(([,s])=>s.end).map(([,s])=>{const [x,y]=s.p[s.p.length-1];return s.end==='barn'?qo(x+6,y+6,14,QF_BARN,{a:'b',cls:'qgoal',px:x+4,py:y+5,pw:13})
      :s.end==='rock'?qo(x+3,y,7,qSv('0 0 80 60',`<path ${QL} d="M6 54 Q4 20 34 12 Q66 8 74 34 Q80 56 50 56 Z" fill="#A9A39A"/>`),{px:x+4,py:y,pw:7}):qo(x+3,y,9,qSv('0 0 100 50',`<ellipse ${QL} cx="50" cy="26" rx="46" ry="20" fill="${QC.sea}"/>`),{px:x+4,py:y,pw:9})}).join('');
    box.innerHTML=`<div class="mech qmech qf-drive">${qfStage('qs-drive',4,
      `<svg class="qroads" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${segs.map(([,s])=>`<path d="${dpath(s.p)}" fill="none" stroke="#7A5A44" stroke-width="44" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round" style="stroke-width:calc(var(--u)*5.6)"/>`).join('')}${segs.map(([,s])=>`<path d="${dpath(s.p)}" fill="none" stroke="#E2C49C" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round" style="stroke-width:calc(var(--u)*4.6)"/>`).join('')}</svg>`
      +ends+`<div class="qo qtr" style="--x:${RD.S.p[0][0]};--y:${RD.S.p[0][1]};--px:${RD.S.p[0][0]};--py:${RD.S.p[0][1]};--w:13;--pw:12">${QF_TRACTOR(qfLoad(5))}</div>`,true)}</div>`;
    // 每段路取点；手指只能沿着当前这段走，到路口按手指方向选下一段；死路倒回路口
    const S={};segs.forEach(([id,s])=>{const P=[];for(let k=0;k<s.p.length-1;k++){const [a,b]=[s.p[k],s.p[k+1]],L=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let t=0;t<L;t+=1)P.push([a[0]+(b[0]-a[0])*t/L,a[1]+(b[1]-a[1])*t/L])}P.push(s.p[s.p.length-1]);S[id]=Object.assign({},s,{P})});
    const st=box.querySelector('.qs-drive'),tr=box.querySelector('.qtr');let seg='S',k=0,drag=null,busy=false;
    const toPx=([x,y])=>{const r=st.getBoundingClientRect();return [r.left+x/100*r.width,r.top+y/100*r.height]};
    const place=()=>{const [x,y]=S[seg].P[k];['--x','--px'].forEach(v=>tr.style.setProperty(v,x));['--y','--py'].forEach(v=>tr.style.setProperty(v,y));
      const q=S[seg].P[Math.min(k+1,S[seg].P.length-1)],p=S[seg].P[Math.max(k-1,0)];tr.classList.toggle('flip',q[0]<p[0]-.01)};
    tr.addEventListener('pointerdown',e=>{if(locked||busy)return;e.preventDefault();drag=e.pointerId;tr.classList.add('on')});
    box.addEventListener('pointermove',e=>{if(drag!==e.pointerId||busy)return;
      const cand=[];const P=S[seg].P;for(let j=Math.max(0,k-4);j<=Math.min(P.length-1,k+6);j++)cand.push([seg,j]);
      if(k>=P.length-3&&S[seg].kids)S[seg].kids.forEach(c=>{for(let j=0;j<6;j++)cand.push([c,j])});
      let best=null,bd=1e9;cand.forEach(([s,j])=>{const [x,y]=toPx(S[s].P[j]),d=Math.hypot(x-e.clientX,y-e.clientY);if(d<bd){bd=d;best=[s,j]}});
      if(bd>90)return;seg=best[0];k=best[1];place();
      const s=S[seg];if(s.end&&k>=s.P.length-2){drag=null;tr.classList.remove('on');
        if(s.end==='barn'){busy=true;tr.classList.add('home');sPop();qGo(R,box,700,()=>{st.classList.add('qdone');api.done(box,true)})}
        else{busy=true;blip(500,300,0,.2,.06);speak('qf_beep','嘟嘟，走不通，倒回去。');G.miss++;   // 死路：嘟嘟倒回路口，不算错
          const back=()=>{if(k>0){k=Math.max(0,k-2);place();setTimeout(back,40)}else{const pid=Object.keys(S).find(id=>(S[id].kids||[]).includes(seg));seg=pid;k=S[pid].P.length-1;place();busy=false}};back()}}});
    const up=e=>{if(drag===e.pointerId){drag=null;tr.classList.remove('on')}};box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);
    // 示范和自动检查用：示范只走第一段（到第一个路口），检查用从起点到谷仓的整条路
    G.qTrace=(demo,dead)=>{if(!box.isConnected)return null;if(demo)return S.S.P.map(toPx);
      const route=id=>{const s=S[id];if(s.end)return (dead?s.end!=='barn':s.end==='barn')?[id]:null;for(const c of s.kids){const r=route(c);if(r)return [id].concat(r)}return null};
      return route('S').flatMap(id=>S[id].P).map(toPx)};
    return()=>hintOn(tr);
  }};
  return R;
}}

/* ---------- 结尾：拖拉机开进谷仓，爷爷摸摸小熊的头 ---------- */
const qfEnd=()=>`<svg viewBox="0 0 800 300" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
  <rect width="800" height="300" rx="18" fill="#F4DDB8"/><circle cx="700" cy="70" r="36" fill="#E8833A" opacity=".8"/><path d="M0 190 Q300 168 600 186 T800 180 V300 H0Z" fill="${QC.grass}"/>
  <g transform="translate(460 70) scale(1.05)">${QF_BARN.replace(/<\/?svg[^>]*>/g,'')}</g><g transform="translate(560 200) scale(.7)">${QF_TRACTOR(qfLoad(5)).replace(/<\/?svg[^>]*>/g,'')}</g>
  ${qFig(Q_FAM.grandpa(),160,96,140)}${qFig(Q_FAM.cub(),300,170,84)}<path d="M282 168 Q300 150 320 160" ${QLN} stroke-width="5" stroke="#A86C42"/>
  <svg x="60" y="226" width="50" height="50" viewBox="0 0 100 100">${QF_ANI.hen}</svg><svg x="400" y="230" width="56" height="56" viewBox="0 0 100 100">${QF_ANI.pig}</svg>
</svg>`;

qStory('farm',{icon:'🚜',title:'农场帮帮忙',intro:'小熊到爷爷的农场帮忙。爷爷开着红色拖拉机，今天干的活都装上拖车，最后开回谷仓！',outro:'爷爷说：谢谢你，小帮手！',praise:'你帮了好多忙！',
  taskText:'看动物绘本时问问：小羊的妈妈是谁？买菜前说好要买两样，让孩子记住，到了帮忙拿；在纸上画一条有岔路的小路，让孩子用玩具车开回家。',
  task:'farm',marks:['🐣','🥚','🥕','🏠','🚜'],end:qfEnd,
  steps:[['logic','宝宝找妈妈',lv=>qfMoms(lv)()],['number','捡鸡蛋，数一数',lv=>qfEggs(lv)()],['memory','爷爷要什么菜',lv=>qfVeg(lv)()],['classify','送小动物回圈',lv=>qfPens(lv)()],['spatial','开拖拉机回谷仓',lv=>qfDrive(lv)()]]});

/* ================= 小熊英雄（13 第 16 节，ENG-104；S-30 截图＋台词表，S-31 做成可玩） =================
   小怪兽宝宝和妈妈走散了。小熊亲手穿好英雄装、转圈变身，带它去找妈妈，路上帮了三只小猫。
   五站：变身（按颜色分）→ 修小桥（规律）→ 救小猫（长短配对）→ 撑小伞（一个对一个）→ 找妈妈（找一样的）。
   只借奥特曼的感觉（13 第 9.7 节）：不画奥特曼、不用银色、胸口不放圆形发光的东西、没有打斗和光线；
   英雄就是小熊自己：披风、面罩、靴子、手套，一套一个颜色。首页先不放（S-31 再定），用 ?go=hero&i=0～4&lv=1～3 看。 */

/* ---------- 颜色 ---------- */
// 英雄装四种颜色（13 第 9.2 节的强调色），每次玩换一种；zh 是颜色名（放对时的英文回声用）
const QH_SUITS=[{k:'blue',c:'#7FA6C2',d:'#5F86A2',zh:'蓝色'},{k:'green',c:'#8FAE83',d:'#6F9466',zh:'绿色'},{k:'yel',c:'#E3A93B',d:'#B9822A',zh:'黄色'},{k:'red',c:'#D9573B',d:'#AE4128',zh:'红色'}];
const qhSuitK=k=>QH_SUITS.find(s=>s.k===k);
const qhSuit=()=>{if(!G.qhSuit){const q=PV_H.suit;G.qhSuit=q!=null&&QH_SUITS[q]?QH_SUITS[q].k:QH_SUITS[(storyPlays(G.story||{id:'hero'}))%4].k}return qhSuitK(G.qhSuit)};
const PV_H={suit:null};
// 怪兽：宝宝和妈妈一样是灰绿色、背上黄点点；别的妈妈换颜色或花纹
const QH_MON={green:{c:'#8FAE83',d:'#6F9466'},pink:{c:'#E58A9A',d:'#C46B7B'},blue:{c:'#7FA6C2',d:'#5F86A2'},yel:{c:'#E3A93B',d:'#B9822A'}};
// 三只小猫的毛色：橘色、灰色、奶白（花纹深一点）
const QH_CATS=[{k:'orange',f:'#E9A15B',s:'#C77A39'},{k:'gray',f:'#A9A39A',s:'#7E776E'},{k:'white',f:'#F4EEE2',s:'#D2BFA0'}];
// 桥板、小伞
const QH_PLANK=[{k:'red',c:'#D9573B',zh:'红色'},{k:'yel',c:'#E3A93B',zh:'黄色'},{k:'blue',c:'#7FA6C2',zh:'蓝色'}];
const QH_UMB=['#D9573B','#E3A93B','#7FA6C2','#8FAE83','#E58A9A'];

/* ---------- 星星 ---------- */
function qhStar(cx,cy,r,fill,extra=''){
  const p=[...Array(10).keys()].map(i=>{const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.48:r;return `${(cx+rr*Math.cos(a)).toFixed(1)} ${(cy+rr*Math.sin(a)).toFixed(1)}`});
  return `<path ${QL} d="M${p.join(' L')} Z" fill="${fill}" ${extra}/>`;
}

/* ---------- 小熊英雄（小熊画法 120×140 放在中间，披风往右边飘） ----------
   o.c 颜色；o.mask/boots/gloves：1 穿上、'slot' 画虚线空位、0 不画；o.cape：'flow' 往右飘、'shield' 举起来挡雨、0 没披风；o.lit 大星星亮 */
const QH_VB='-12 0 184 152';
function qhMaskP(){return 'M26 60 Q28 44 46 48 Q60 53 74 48 Q92 44 94 60 Q92 74 76 72 Q60 66 44 72 Q28 74 26 60 Z'}
const QH_EYEH=`<path d="M37 61 Q46 52 55 61 Q46 67 37 61 Z M65 61 Q74 52 83 61 Q74 67 65 61 Z" fill="${QC.cream}" stroke="${QO}" stroke-width="2" stroke-linejoin="round"/>`;
const QH_BOOTL='M33 121 H55 V143 H27 Q22 143 23 137 Q24 132 33 132 Z',QH_BOOTR='M65 121 H87 V132 Q96 132 97 137 Q98 143 93 143 H65 Z';
function qhGlove(x,dir,fill,attr){return `<path ${attr} d="M${x-9} 108 Q${x-10} 98 ${x} 97 Q${x+10} 98 ${x+9} 108 Q${x+9} 121 ${x} 121 Q${x-9} 121 ${x-9} 108 Z" fill="${fill}"/><ellipse ${attr} cx="${x+dir*8}" cy="103" rx="4" ry="5.4" fill="${fill}"/>`}
function qhHero(o={}){
  const s=qhSuitK(o.k)||qhSuit(),c=s.c,d=s.d;let b='';
  // 披风（在身子后面）：往右飘的那一角上有一颗大星星
  if(o.cape==='flow')b+=`<g class="qh-cape"><path ${QL} d="M43 95 Q28 120 33 143 Q90 152 122 141 Q152 134 166 110 Q142 112 129 100 Q102 92 77 95 Z" fill="${c}"/><path d="M48 108 Q46 126 50 140 M118 108 Q132 116 150 116" fill="none" stroke="${d}" stroke-width="3" stroke-linecap="round" opacity=".6"/>${qhStar(136,121,12,o.lit?'#F2C14E':QC.cream,'class="qh-bigstar"')}</g>`;
  b+=qBear();
  if(o.cape==='shield')b+=`<path ${QL} d="M77 95 Q86 58 132 54 Q176 54 186 90 Q174 84 162 92 Q150 82 138 92 Q126 82 114 92 Q100 86 90 100 Z" fill="${c}"/>${qhStar(146,72,11,o.lit?'#F2C14E':QC.cream)}<ellipse ${QL} cx="94" cy="94" rx="9" ry="10" fill="${o.gloves===1?c:'#B9784A'}"/>`;
  if(o.cape)b+=`<path d="M41 96 Q60 108 79 96" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round"/><path d="M41 96 Q60 108 79 96" ${QLN}/>${qhStar(60,104,5.6,QC.cream)}`;
  // 面罩（眼罩那种，眼睛从洞里露出来）、靴子、手套
  if(o.mask===1)b+=`<path ${QL} d="${qhMaskP()}" fill="${c}"/><path d="M94 58 Q104 56 110 66 M94 62 Q100 70 104 78" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round"/>${QH_EYEH}${qEyes(46,74,61,3.6)}`;
  else if(o.mask==='slot')b+=`<path class="qh-slot" ${QSLOT} d="${qhMaskP()}"/>${qEyes(46,74,62,4)}`;
  if(o.boots===1)b+=`<path ${QL} d="${QH_BOOTL}" fill="${c}"/><path ${QL} d="${QH_BOOTR}" fill="${c}"/><path d="M33 127 H55 M65 127 H87" stroke="${d}" stroke-width="4"/>`;
  else if(o.boots==='slot')b+=`<path class="qh-slot" ${QSLOT} d="${QH_BOOTL}"/><path class="qh-slot" ${QSLOT} d="${QH_BOOTR}"/>`;
  if(o.gloves===1)b+=(o.pose?'':qhGlove(18,1,c,QL))+(o.cape==='shield'?'':qhGlove(102,-1,c,QL));
  else if(o.gloves==='slot')b+=qhGlove(18,1,'none',QSLOT)+qhGlove(102,-1,'none',QSLOT);
  // S-34 英雄姿势（13 第 17.4 节）：左手举过头顶，握拳；戴手套时拳头是英雄装的颜色
  if(o.pose)b+=`<g class="qh-arm">${aArm('#B9784A','M34 108 Q16 92 11 62',10)}<path ${QL} d="M2 50 Q2 38 12 37 Q23 38 22 50 Q22 62 12 63 Q2 62 2 50 Z" fill="${o.gloves===1?c:'#B9784A'}"/><path d="M7 41 V48 M12.5 40 V48 M18 41 V48" fill="none" stroke="${QO}" stroke-width="1.8" stroke-linecap="round" opacity=".7"/></g>`;
  return b;
}
// S-34 英雄姿势（13 第 17.4 节）：只在第 2～4 站做完时，换成举手的画，身子前倾、披风飘、大星星亮一下约 0.8 秒，和左上角亮一颗星同时；减少动态效果时直接是这个样子
const qhO=lv=>({mask:1,boots:1,gloves:lv>1?1:0});
function qhPose(box,o){const me=box.querySelector('.qh-me'),v=me&&me.querySelector('svg.qh-hero');if(!v)return;v.outerHTML=qSv(v.getAttribute('viewBox'),qhHero({...o,cape:'flow',lit:1,pose:1}),'qh-hero');me.classList.add('qh-pose');drawTray()}
const qhHeroSv=(o,cls='')=>qSv(o.cape==='shield'?'-12 0 214 152':QH_VB,qhHero(o),'qh-hero '+cls);

/* ---------- 小怪兽（宝宝和妈妈同一张画）：圆滚滚的友好小恐龙，头上两个小圆角，背上一排软软的小圆三角，短尾巴 ----------
   m：QH_MON 的颜色；pat：dots 点点 / stripes 条纹；pc 花纹颜色；ex：cry 哭 / happy 笑 / smile 笑眯眯 / pose 比英雄姿势 */
function qhMon(o={}){
  const m=QH_MON[o.m||'green'],pc=o.pc||'#F2C14E',ex=o.ex||'happy';
  const sp=(x,y,a)=>`<path ${QL} transform="translate(${x} ${y}) rotate(${a})" d="M-9 5 Q-3 -16 0 -16 Q3 -16 9 5 Z" fill="${m.d}"/>`;
  let b=[[60,28,-40],[50,44,-62],[44,66,-48],[33,77,-62],[27,92,-80]].map(p=>sp(...p)).join('');
  b+=`<path ${QL} d="M36 110 Q10 120 4 100 Q18 104 30 96 Z" fill="${m.c}"/>`;   // 尾巴
  b+=`<ellipse ${QL} cx="54" cy="132" rx="11" ry="8" fill="${m.c}"/><ellipse ${QL} cx="90" cy="132" rx="11" ry="8" fill="${m.c}"/>`;
  b+=`<ellipse ${QL} cx="70" cy="98" rx="44" ry="36" fill="${m.c}"/><ellipse cx="82" cy="106" rx="22" ry="22" fill="#F4EAD2"/>`;
  b+=o.pat==='stripes'?`<path d="M34 82 Q46 88 44 102 M38 108 Q50 112 52 124 M50 72 Q60 80 60 90" fill="none" stroke="${pc}" stroke-width="6" stroke-linecap="round"/>`
    :`<circle cx="44" cy="88" r="5.4" fill="${pc}"/><circle cx="57" cy="76" r="4.4" fill="${pc}"/><circle cx="40" cy="107" r="4.8" fill="${pc}"/><circle cx="56" cy="96" r="3.6" fill="${pc}"/><circle cx="52" cy="118" r="3.8" fill="${pc}"/>`;
  b+=`<path ${QL} d="M70 26 Q72 8 80 10 Q84 14 80 27 Z M96 26 Q100 9 107 12 Q110 17 104 29 Z" fill="#F1D3B0"/>`;   // 两个小圆角
  b+=`<circle ${QL} cx="86" cy="54" r="32" fill="${m.c}"/>`;
  b+=o.pat==='stripes'?`<path d="M62 40 Q70 44 68 54" fill="none" stroke="${pc}" stroke-width="5" stroke-linecap="round"/>`:`<circle cx="66" cy="42" r="3.6" fill="${pc}"/><circle cx="62" cy="57" r="3" fill="${pc}"/>`;
  // 脸（朝右一点）
  if(ex==='cry')b+=`<path d="M76 52 Q81 48 86 52 M96 52 Q101 48 106 52" ${QLN}/><path d="M80 57 Q77 64 80 67 Q83 64 80 57 Z M102 57 Q99 64 102 67 Q105 64 102 57 Z" fill="#9CC3E0" stroke="#5F86A2" stroke-width="1.6"/><path d="M85 72 Q91 66 97 72" ${QLN}/>`;
  else if(ex==='smile')b+=`<path d="M75 52 Q81 45 87 52 M95 52 Q101 45 107 52" ${QLN}/><path d="M84 64 Q91 72 98 64" ${QLN}/>`;
  else b+=`${qEyes(81,101,51,3.8)}<path d="M84 63 Q91 71 98 63" ${QLN}/>`;
  b+=qCheek(74,108,62,4.4);
  // 小手：比英雄姿势时右手举起来
  b+=`<ellipse ${QL} cx="56" cy="98" rx="7" ry="10" transform="rotate(20 56 98)" fill="${m.c}"/>`;
  b+=ex==='pose'?`<ellipse ${QL} cx="116" cy="70" rx="7" ry="12" transform="rotate(35 116 70)" fill="${m.c}"/>`:`<ellipse ${QL} cx="108" cy="98" rx="7" ry="10" transform="rotate(-20 108 98)" fill="${m.c}"/>`;
  return b;
}
const qhMonSv=(o,cls='')=>qSv('0 0 140 142',qhMon(o),'qh-mon '+cls);
// 小猫：小客人小猫的画法，不戴围巾，换毛色
function qhCat(k){const f=QH_CATS.find(x=>x.k===k)||QH_CATS[0];return GART.cat('#000').replace(aScarf('#000',32,88,94,0),'').split('#E9A15B').join(f.f).split('#C77A39').join(f.s)}
const qhCatSv=(k,cls='')=>qSv('0 0 120 140',qhCat(k),'qh-cat '+cls);

/* ---------- 英雄装（衣柜里挂着的，单独一件） ---------- */
const QH_GEAR={
  mask:(c,d)=>qSv('6 40 108 44',`<path d="M26 58 Q16 56 10 66 M26 62 Q20 70 16 78 M94 58 Q104 56 110 66 M94 62 Q100 70 104 78" fill="none" stroke="${QO}" stroke-width="6.6" stroke-linecap="round"/><path d="M26 58 Q16 56 10 66 M26 62 Q20 70 16 78 M94 58 Q104 56 110 66 M94 62 Q100 70 104 78" fill="none" stroke="${c}" stroke-width="3.4" stroke-linecap="round"/><path ${QL} d="${qhMaskP()}" fill="${c}"/>${QH_EYEH}`),
  boots:(c,d)=>qSv('18 114 84 34',`<path ${QL} d="${QH_BOOTL}" fill="${c}"/><path ${QL} d="${QH_BOOTR}" fill="${c}"/><path d="M33 127 H55 M65 127 H87" stroke="${d}" stroke-width="4"/>`),
  gloves:(c,d)=>qSv('0 92 64 34',`${qhGlove(18,1,c,QL)}${qhGlove(46,-1,c,QL)}<path d="M10 116 H26 M38 116 H54" stroke="${d}" stroke-width="3"/>`)
};
const QH_GEAR_N={mask:'面罩',boots:'靴子',gloves:'手套'};
// 衣柜：两扇门开着，里面一根挂衣杆、一层放鞋的隔板
const QH_WARD=qSv('0 0 260 200',`<rect ${QL} x="22" y="8" width="216" height="180" rx="8" fill="#B97A4E"/><rect ${QL} x="32" y="18" width="196" height="160" rx="4" fill="#8A5A3A"/>
  <path d="M36 40 H224" stroke="#C9A06A" stroke-width="5" stroke-linecap="round"/><path d="M32 134 H228" stroke="#C9925F" stroke-width="7"/><path d="M32 134 H228" ${QLN} stroke-width="1.6"/>
  <path ${QL} d="M22 10 L4 20 V180 L22 188 Z" fill="#C9925F"/><path ${QL} d="M238 10 L256 20 V180 L238 188 Z" fill="#C9925F"/><circle cx="13" cy="100" r="3.4" fill="${QO}"/><circle cx="247" cy="100" r="3.4" fill="${QO}"/>
  <rect ${QL} x="40" y="188" width="18" height="9" fill="#9C6B44"/><rect ${QL} x="202" y="188" width="18" height="9" fill="#9C6B44"/>`,'qh-ward');
// 桥板、梯子、伞、乌云、彩虹、大蘑菇
const qhPlank=(c)=>qSv('0 0 40 70',`<rect ${QL} x="3" y="3" width="34" height="64" rx="5" fill="${c}"/><path d="M12 12 Q14 34 11 58 M27 10 Q25 30 28 50" fill="none" stroke="${QO}" stroke-width="1.6" opacity=".35" stroke-linecap="round"/><circle cx="20" cy="10" r="2.2" fill="${QO}"/><circle cx="20" cy="60" r="2.2" fill="${QO}"/>`,'qh-plank');
function qhLadder(L){const H=L*10,n=Math.max(2,Math.round(L/3.2));return qSv(`0 0 38 ${H}`,`<path d="M8 2 V${H-2} M30 2 V${H-2}" stroke="${QO}" stroke-width="9" stroke-linecap="round"/><path d="M8 2 V${H-2} M30 2 V${H-2}" stroke="#C9925F" stroke-width="4.6" stroke-linecap="round"/>${[...Array(n).keys()].map(k=>{const y=(H-4)*(k+.5)/n+2;return `<path d="M8 ${y} H30" stroke="${QO}" stroke-width="7" stroke-linecap="round"/><path d="M8 ${y} H30" stroke="#E2C49C" stroke-width="3" stroke-linecap="round"/>`}).join('')}`,'qh-ladder',`aspect-ratio:38/${H}`)}
const qhUmb=(c,closed)=>closed?qSv('0 0 100 100',`<path ${QL} d="M50 14 Q62 40 56 70 H44 Q38 40 50 14 Z" fill="${c}"/><path d="M50 70 V90 Q50 98 42 96" ${QLN} stroke-width="4"/><circle cx="50" cy="12" r="3.4" fill="${QO}"/>`,'qh-umb')
  :qSv('0 0 100 100',`<path ${QL} d="M6 50 Q8 12 50 10 Q92 12 94 50 Q86 44 78 50 Q70 44 62 50 Q56 44 50 50 Q44 44 38 50 Q30 44 22 50 Q14 44 6 50 Z" fill="${c}"/><path d="M50 12 Q36 28 38 50 M50 12 Q64 28 62 50" ${QLN} stroke-width="1.8" opacity=".55"/><path d="M50 50 V86 Q50 96 40 94" ${QLN} stroke-width="4"/><circle cx="50" cy="8" r="3.4" fill="${QO}"/>`,'qh-umb');
const QH_USLOT=qSv('0 0 100 100',`<path ${QSLOT} d="M6 50 Q8 12 50 10 Q92 12 94 50 Q86 44 78 50 Q70 44 62 50 Q56 44 50 50 Q44 44 38 50 Q30 44 22 50 Q14 44 6 50 Z"/>`,'qh-uslotsv');
const QH_CLOUD=qSv('0 0 200 90',`<path ${QL} d="M30 78 Q4 78 8 56 Q12 36 36 40 Q40 12 72 14 Q96 2 116 20 Q144 8 160 32 Q190 30 192 56 Q194 80 166 78 Z" fill="#8E96A0"/><path d="M40 60 Q60 66 80 60 M110 62 Q130 68 150 60" fill="none" stroke="#6F7780" stroke-width="3" stroke-linecap="round"/>`,'qh-cloud');
const QH_RAINBOW=qSv('0 0 300 150',['#D9573B','#E8833A','#E3A93B','#8FAE83','#7FA6C2'].map((c,k)=>`<path d="M${20+k*13} 150 A${130-k*13} ${130-k*13} 0 0 1 ${280-k*13} 150" fill="none" stroke="${c}" stroke-width="13"/>`).join('')+`<path d="M14 150 A136 136 0 0 1 286 150 M79 150 A71 71 0 0 1 221 150" ${QLN}/>`,'qh-rainbow');
const QH_MUSH=qSv('0 0 100 100',`<path ${QL} d="M38 56 Q34 84 30 96 H70 Q66 84 62 56 Z" fill="#F4EAD2"/><path ${QL} d="M6 58 Q8 12 50 10 Q92 12 94 58 Q50 70 6 58 Z" fill="${QC.red}"/><circle cx="30" cy="34" r="7" fill="${QC.cream}"/><circle cx="58" cy="26" r="6" fill="${QC.cream}"/><circle cx="74" cy="46" r="6.4" fill="${QC.cream}"/><circle cx="44" cy="52" r="4.6" fill="${QC.cream}"/>`,'qh-mush');

/* ---------- 背景 ---------- */
const QH_BG={
  room:()=>qBand(`<rect width="1000" height="460" fill="#F2DDBF"/>${[...Array(14).keys()].map(i=>[...Array(5).keys()].map(j=>`<circle cx="${i*76+30+(j%2)*38}" cy="${j*72+30}" r="4" fill="#E6CBA4"/>`).join('')).join('')}<rect y="350" width="1000" height="110" fill="#D9B48A"/><path d="M0 350 H1000" stroke="${QO}" stroke-width="2.6"/>${[...Array(9).keys()].map(i=>`<path d="M${i*120+40} 352 V460" stroke="#C49A6C" stroke-width="3"/>`).join('')}`),
  river:()=>qBand(`<rect width="1000" height="460" fill="#F3E6D0"/><path d="M0 110 Q300 86 620 106 T1000 96 V460 H0Z" fill="#B8C9A0"/><path d="M0 150 Q500 130 1000 150 V460 H0Z" fill="${QC.grass}"/><path d="M250 140 Q300 300 230 460 H770 Q700 300 750 140 Q500 126 250 140 Z" fill="${QC.sea}"/><path d="M250 140 Q300 300 230 460 M750 140 Q700 300 770 460" ${QLN}/>${[...Array(9).keys()].map(i=>`<path d="M${330+(i%3)*120} ${190+Math.floor(i/3)*90} q14 -8 28 0 q14 8 28 0" fill="none" stroke="${QC.cream}" stroke-width="4" stroke-linecap="round" opacity=".7"/>`).join('')}`),
  tree:()=>qBand(`<rect width="1000" height="460" fill="#F3E6D0"/><path d="M0 330 Q500 310 1000 330 V460 H0Z" fill="${QC.grass}"/><path d="M0 330 Q500 310 1000 330" ${QLN}/>${[...Array(16).keys()].map(i=>`<path d="M${30+i*64} 380 q4 -12 8 0 M${60+i*64} 420 q4 -12 8 0" fill="none" stroke="#7E9C6C" stroke-width="3" stroke-linecap="round"/>`).join('')}`),
  rain:()=>qBand(`<rect width="1000" height="460" fill="#D9DCD6"/><path d="M0 330 Q500 310 1000 330 V460 H0Z" fill="#8FA97E"/><path d="M0 330 Q500 310 1000 330" ${QLN}/>`),
  valley:()=>qBand(`<rect width="1000" height="460" fill="#F3E6D0"/><path d="M-40 260 Q120 110 300 250 Q420 120 600 240 Q760 100 1040 250 V460 H-40Z" fill="#B8C9A0"/><path d="M0 330 Q500 300 1000 330 V460 H0Z" fill="${QC.grass}"/><path d="M0 330 Q500 300 1000 330" ${QLN}/>`)
};
const qhStage=(cls,bg,inner)=>qStage('qhero '+cls,QH_BG[bg](),inner);
const qhFig=(body,cls,x,y,w,o={})=>qo(x,y,w,body,Object.assign({a:'b',cls},o));

/* ---------- 第 1 站：变身（把和披风一样颜色的面罩、靴子、手套给小熊穿上，穿齐了点星星） ---------- */
function qhSuitUp(lv){return ()=>{
  const s=qhSuit(),kinds=lv===1?['mask','boots']:['mask','boots','gloves'],others=shuffle(QH_SUITS.filter(x=>x.k!==s.k));
  let items=kinds.map(k=>({k,s}));
  if(lv===1)items.push({k:rand(kinds),s:others[0]});
  else if(lv===2)shuffle(kinds).slice(0,2).forEach((k,j)=>items.push({k,s:others[j]}));
  else kinds.forEach(k=>others.slice(0,2).forEach(o=>items.push({k,s:o})));
  const rows=['mask','gloves','boots'].map(k=>shuffle(items.filter(x=>x.k===k))).filter(r=>r.length);
  const say=lv===1?'小熊要变身啦！把和披风一样颜色的面罩、靴子，给小熊穿上。':'小熊要变身啦！把和披风一样颜色的面罩、靴子、手套，给小熊穿上。';
  const R={mech:'q-hero-suit',key:'qh_suit'+(lv===1?1:2),ask:'给小熊穿英雄装',speech:say,mark:'⭐',mount(box,api){
    const on={mask:'slot',boots:'slot',gloves:lv>1?'slot':0};
    const RY={mask:[32,17],gloves:[51,31],boots:[73,46]},GW={mask:[11,10],gloves:[9,8],boots:[10,9]};
    const pieces=rows.map((row,ri)=>row.map((it,j)=>{const k=it.k,n=row.length,x=28+(j-(n-1)/2)*13,px=50+(j-(n-1)/2)*24;
      return qo(x,RY[k][0],GW[k][0],qPiece(k,GW[k][0],QH_GEAR[k](it.s.c,it.s.d),` data-c="${it.s.k}"`),{px,py:RY[k][1],pw:GW[k][1]})}).join('')).join('');
    box.innerHTML=`<div class="mech qmech qh-suit">${qhStage('qs-suit','room',
      qo(28,50,44,QH_WARD,{px:50,py:30,pw:44,cls:'qh-wardw'})+pieces
      +qhFig(qhHeroSv({cape:'flow',...on}),'qh-me qt',71,95,27,{px:44,py:99,pw:26})
      +qhFig(qhMonSv({ex:'cry'}),'qh-baby',91,95,12,{px:85,py:99,pw:12}))}</div>`;
    const me=box.querySelector('.qh-me'),draw=lit=>{me.innerHTML=qhHeroSv({cape:'flow',lit,...on})};
    let left=kinds.length,ready=false;
    const cfg={targets:()=>ready?[]:[me],onWrong:(el,t)=>api.wrong(t,'qh_suit_no','看看披风的颜色哦'),
      drop:(el,t)=>{if(el.dataset.c!==s.k)return 'no';on[el.dataset.k]=1;el.closest('.qo').remove();draw();sPop();api.good(el.dataset.k==='boots'?'boots':W_ZH[s.zh]||'');
        if(!--left)qGo(R,box,700,()=>{
          /* 版本 42（主线 5，S-44）：听到「变身」再点。话说完星星才亮。说完之前点一下，只轻轻晃，不算错。 */
          qSay('qh_tap','穿好啦！点一点星星，变身！');
          const my=token,arm=()=>{if(my!==token||!box.isConnected||ready)return;ready=true;me.classList.add('qh-ready')};
          qGo(R,box,80,()=>{
            if(my!==token)return;
            if(!S.voice||S.mute){arm();return}
            if(packPlaying)packEndCbs.push(()=>qGo(R,box,280,arm));
            else{const u=curU;if(u&&u.addEventListener)u.addEventListener('end',()=>qGo(R,box,280,arm))}
            qGo(R,box,4500,arm);
          });
        });return 'ok'}};
    bindSet(box,cfg,'.qp','.qh-me');
    me.addEventListener('click',()=>{if(locked||me.classList.contains('qh-spin'))return;
      if(!ready){me.classList.remove('qh-wait');void me.offsetWidth;me.classList.add('qh-wait');return}
      me.classList.remove('qh-ready');me.classList.add('qh-spin');sUp();speak('qh_go','变身！');draw(true);qhBurst(me);
      qGo(R,box,1500,()=>{box.querySelector('.qs-suit').classList.add('qdone');box.querySelector('.qh-baby').innerHTML=qhMonSv({ex:'happy'});api.done(box,G.miss===0)})});
    return()=>{if(ready){hintOn(me);return}const p=[...box.querySelectorAll('.qp')].find(p=>p.dataset.c===s.k);if(p)hintOn(p,me)};
  }};
  return R;
}}

// S-31 变身动画：转一圈的同时，身边飞出 8 颗小星星（奶油色和黄色），披风往上飘一下；约 1.5 秒
function qhBurst(me){
  if(reduced)return;const b=document.createElement('div');b.className='qh-burst';b.setAttribute('aria-hidden','true');
  b.innerHTML=[...Array(8).keys()].map(k=>`<i style="--a:${k*45+22}deg;--d:${k%2?.12:0}s">${qSv('0 0 40 40',qhStar(20,20,15,k%2?QC.cream:'#F2C14E'))}</i>`).join('');
  me.appendChild(b);setTimeout(()=>b.remove(),1700);
}

/* ---------- 第 2 站：修小桥（桥板按颜色规律接着铺） ---------- */
function qhBridge(lv){return ()=>{
  const units={AB:[0,1],AAB:[0,0,1],ABB:[0,1,1],ABC:[0,1,2]};let u,gaps;
  if(lv===1){u='AB';gaps=1}else if(lv===2){[u,gaps]=rand([['AB',2],['AAB',1]])}else{[u,gaps]=rand([['ABB',2],['ABC',2]])}
  if(PV.unit&&units[PV.unit])u=PV.unit;
  const cols=shuffle(QH_PLANK).slice(0,u==='ABC'?3:2),N=8,seq=[...Array(N).keys()].map(i=>units[u][i%units[u].length]),need=seq.slice(N-gaps);
  const extra=[...new Set(units[u])].find(c=>!need.includes(c))??need[0];
  const tray=shuffle(need.concat([extra]));
  const R={mech:'q-hero-bridge',key:'qh_bridge',ask:'修小桥',speech:'要过小河啦，小桥缺了几块板！看看颜色，接着铺上去。',mark:'🌉',qNoDemo:false,mount(box,api){
    box.innerHTML=`<div class="mech qmech qh-bridge">${qhStage('qs-bridge','river',
      qo(50,66,54,`<div class="qh-deck">${seq.map((c,i)=>i<N-gaps?`<div class="qh-pl">${qhPlank(cols[c].c)}</div>`:`<div class="qh-pl qh-gap qt" data-i="${i}"></div>`).join('')}</div>`,{px:52,py:72,pw:40,cls:'qh-bridgew'})
      +qhFig(qhHeroSv({cape:'flow',mask:1,boots:1,gloves:lv>1?1:0,lit:1}),'qh-me qh-walk',10,64,14,{px:11,py:60,pw:11})
      +qhFig(qhMonSv({ex:'happy'}),'qh-baby qh-walk',14,82,7.4,{px:8,py:86,pw:7.4}))}
      ${qTray(tray.map(c=>qPiece('p'+c,6.2,qhPlank(cols[c].c),` data-c="${c}"`)).join(''))}</div>`;
    let left=gaps;
    const cfg={targets:()=>[...box.querySelectorAll('.qh-gap:not(.full)')],onWrong:(el,t)=>api.wrong(t,'qh_bridge_no','看看前面的颜色哦'),
      drop:(el,t)=>{if(+el.dataset.c!==seq[+t.dataset.i])return 'no';qPut(el,t);t.classList.add('full');blip(420,520,0,.12,.05);api.good(W_ZH[cols[+el.dataset.c].zh]||'');
        if(!--left){   // S-34：走到对岸（约 1 秒）后英雄姿势；总时间和原来差不多
          qGo(R,box,200,()=>{box.querySelector('.qs-bridge').classList.add('qdone');[0,1,2,3].forEach(k=>setTimeout(()=>blip(300+k*40,360,0,.1,.04),k*220))});
          qGo(R,box,700,()=>{api.done(box);qGo(R,box,reduced?0:520,()=>qhPose(box,qhO(lv)))})}
        return 'ok'}};
    bindSet(box,cfg,'.qp','.qh-gap');
    return()=>{const g=box.querySelector('.qh-gap:not(.full)');if(!g)return;const p=[...box.querySelectorAll('.tray .qp')].find(p=>+p.dataset.c===seq[+g.dataset.i]);hintOn(p,g)};
  }};
  return R;
}}

/* ---------- 第 3 站：救小猫（给每只小猫搭一把刚好够到它那根树枝的梯子） ---------- */
// 长度用 --u 算；相邻长短至少差 1.5 倍（13 第 8 节 7.11）
const QH_LADS={1:[9,22],2:[8,13,21],3:[7,11,17,26]};
const qhCats=()=>G.qhCats||(G.qhCats=shuffle(QH_CATS.map(x=>x.k)));
function qhTree(lv){return ()=>{
  const lens=QH_LADS[lv],nc=lv===1?2:3,want=lv===3?shuffle(lens).slice(0,3):lens.slice(),spots=lv===1?[0,2]:[0,1,2];
  const br=shuffle(want).map((L,j)=>({L,s:spots[j],cat:qhCats()[j]}));
  const TX=[48,60,90],PTX=[42,58,92],GY=93,PGY=95;   // 树枝头的横向位置（横屏 / 手机竖屏）；地面
  const yL=L=>GY-L*100/44,yP=L=>PGY-L*100/60;
  const branch=(x,y,tx)=>`<path d="M${tx} ${y+2} Q${(x+tx)/2} ${y-1} ${x} ${y}" fill="none" stroke="${QO}" vector-effect="non-scaling-stroke" stroke-linecap="round" style="stroke-width:calc(var(--u)*2.2)"/><path d="M${tx} ${y+2} Q${(x+tx)/2} ${y-1} ${x} ${y}" fill="none" stroke="#9C6B44" vector-effect="non-scaling-stroke" stroke-linecap="round" style="stroke-width:calc(var(--u)*1.6)"/>`;
  const treeSv=(cls,T,tx,y)=>`<svg class="qh-tree ${cls}" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M${tx-3.5} 100 L${tx-2.6} 10 H${tx+2.6} L${tx+3.5} 100 Z" fill="#9C6B44" stroke="${QO}" vector-effect="non-scaling-stroke" stroke-width="2.6" stroke-linejoin="round"/>${br.map(b=>branch(T[b.s],y(b.L)+1,tx)).join('')}</svg>`;
  const R={mech:'q-hero-ladder',key:'qh_ladder',ask:'救小猫',speech:'小猫爬上树，下不来啦！给每只小猫搭一把梯子。',mark:'🐱',mount(box,api){
    const ladders=shuffle(lens);
    box.innerHTML=`<div class="mech qmech qh-ladders">${qhStage('qs-tree','tree',
      `<div class="qo qh-crown" style="--x:74;--y:14;--w:40;--px:70;--py:12;--pw:34">${qSv('0 0 200 110',`<path ${QL} d="M20 92 Q-6 70 20 46 Q20 12 62 16 Q86 -6 120 10 Q160 2 176 34 Q206 52 186 82 Q176 104 140 98 Q100 112 64 100 Q34 108 20 92 Z" fill="#7FA36C"/><path d="M50 50 q10 -8 20 0 M110 40 q10 -8 20 0 M140 70 q10 -8 20 0 M70 80 q10 -8 20 0" fill="none" stroke="#5E8452" stroke-width="3" stroke-linecap="round"/>`)}</div>`
      +treeSv('qh-land',TX,74,yL)+treeSv('qh-port',PTX,74,yP)
      +br.map(b=>qo(TX[b.s],GY,6.6,`<div class="qh-lslot" style="--L:${b.L}"></div>`,{a:'b',cls:'qh-foot qt',attr:` data-len="${b.L}" data-s="${b.s}"`,px:PTX[b.s],py:PGY,pw:6.6})
        +qo(TX[b.s],yL(b.L)+1.5,7.2,qhCatSv(b.cat),{a:'b',cls:'qh-kit',attr:` data-s="${b.s}"`,px:PTX[b.s],py:yP(b.L)+1,pw:7.4})).join('')
      +ladders.map((L,j)=>qo(19+j*6.5,GY,3.8,qPiece('l'+L,3.8,qhLadder(L),` data-len="${L}"`),{a:'b',cls:'qh-ladw',px:8+j*8.6,py:PGY,pw:3.8})).join('')
      +qhFig(qhHeroSv({cape:'flow',mask:1,boots:1,gloves:lv>1?1:0,lit:1}),'qh-me qh-noport',6.5,93,11)
      +qhFig(qhMonSv({ex:'happy'}),'qh-baby qh-noport',13,93,6))}</div>`;
    let left=br.length;
    const cfg={targets:()=>[...box.querySelectorAll('.qh-foot:not(.full)')],onWrong:(el,t)=>{el.classList.remove('qh-wob');void el.offsetWidth;el.classList.add('qh-wob');api.wrong(null,'qh_ladder_no','再比一比长短哦')},
      drop:(el,t)=>{if(el.dataset.len!==t.dataset.len)return 'no';const w=el.closest('.qo');qPut(el,t.querySelector('.qh-lslot'));t.classList.add('full');if(w)w.remove();sPop();api.good('cat');
        const kit=box.querySelector(`.qh-kit[data-s="${t.dataset.s}"]`);qGo(R,box,350,()=>{kit.classList.add('qh-down');kit.style.setProperty('--y',GY);kit.style.setProperty('--py',PGY)});
        if(!--left)qGo(R,box,1700,()=>{box.querySelector('.qs-tree').classList.add('qdone');api.done(box);qhPose(box,qhO(lv))});return 'ok'}};
    bindSet(box,cfg,'.qp','.qh-foot');
    return()=>{const t=box.querySelector('.qh-foot:not(.full)');if(!t)return;hintOn(box.querySelector(`.qp[data-len="${t.dataset.len}"]`),t)};
  }};
  return R;
}}

/* ---------- 第 4 站：撑小伞（一只小猫一把伞；★★★ 小怪兽宝宝也要一把，没有伞位） ---------- */
function qhRain(lv){return ()=>{
  const who=qhCats().slice(0,lv===1?2:3).map(k=>({k}));if(lv===3)who.push({k:'baby'});
  const n=who.length,nu=lv===1?2:n+1,umbs=shuffle(QH_UMB).slice(0,nu);
  const say=lv===3?'下雨啦！给小猫和小怪兽宝宝，一人撑一把小伞。':'下雨啦！给每只小猫撑一把小伞。';
  const R={mech:'q-hero-umb',key:lv===3?'qh_umb3':'qh_umb',ask:'撑小伞',speech:say,mark:'☂️',mount(box,api){
    const xs=k=>n===2?[28,50][k]:n===3?[22,40,58][k]:[16,33,50,67][k],pxs=k=>n===2?[28,72][k]:n===3?[18,50,82][k]:[14,38,62,86][k];
    box.innerHTML=`<div class="mech qmech qh-rainst">${qhStage('qs-rain','rain',
      `<div class="qo qh-rainbw" style="--x:50;--y:46;--w:60;--px:50;--py:36;--pw:50">${QH_RAINBOW}</div>`
      +qo(30,16,26,QH_CLOUD,{px:30,py:10,pw:26,cls:'qh-cl1'})+qo(66,12,20,QH_CLOUD,{px:72,py:20,pw:20,cls:'qh-cl2'})
      +`<div class="qh-drops">${[...Array(26).keys()].map(k=>`<i style="--dx:${(k*37)%100};--dd:${(k*0.13)%1.2}s"></i>`).join('')}</div>`
      +who.map((w,i)=>qo(xs(i),93,w.k==='baby'?10.6:10,`<div class="qh-uslot${lv===3?' qh-noslot':''}">${QH_USLOT}</div>${w.k==='baby'?qhMonSv({ex:'happy'}):qhCatSv(w.k)}`,{a:'b',cls:'qh-kid qt',attr:` data-i="${i}"`,px:pxs(i),py:96,pw:w.k==='baby'?10:9.6})).join('')
      +(lv<3?qhFig(qhHeroSv({cape:'shield',mask:1,boots:1,gloves:lv>1?1:0,lit:1})+`<div class="qh-under">${qhMonSv({ex:'happy'})}</div>`,'qh-me qh-shield',85,93,25,{px:66,py:71,pw:28})
        :qhFig(qhHeroSv({cape:'flow',mask:1,boots:1,gloves:1,lit:1}),'qh-me',87,93,15,{px:80,py:71,pw:15})))}
      ${qTray(umbs.map((c,j)=>qPiece('u'+j,7.4,qhUmb(c),` data-c="${c}"`)).join(''))}</div>`;
    let got=0;
    const cfg={targets:()=>[...box.querySelectorAll('.qh-kid')],onWrong:(el,t)=>api.wrong(t,'qh_umb_has','它已经有伞啦'),
      drop:(el,t)=>{if(t.classList.contains('full'))return 'no';qPut(el,t.querySelector('.qh-uslot'));t.classList.add('full');sPop();got++;api.good('umbrella');
        if(got===n){const my=token;qGo(R,box,500,()=>{let k=0;const cnt=()=>{if(my!==token)return;k++;speak('n'+k,CNT[k]);hintOn(box.querySelectorAll('.qh-kid')[k-1]);if(k<n)setTimeout(cnt,700);else setTimeout(()=>{if(my!==token)return;speak('qh_each','一人一把！');
          box.querySelectorAll('.qh-kid .qp').forEach(p=>{p.innerHTML=qhUmb(p.dataset.c,true)});box.querySelector('.qs-rain').classList.add('qdone');api.done(box);qhPose(box,qhO(lv))},800)};cnt()})}
        return 'ok'}};
    bindSet(box,cfg,'.qp','.qh-kid');
    return()=>{const t=box.querySelector('.qh-kid:not(.full)');if(t)hintOn(box.querySelector('.tray .qp'),t)};
  }};
  return R;
}}

/* ---------- 第 5 站：找妈妈（把小怪兽宝宝送到和它一样的妈妈身边） ---------- */
function qhMoms(lv){return ()=>{
  const me={m:'green',pat:'dots',pc:'#F2C14E'},oth=shuffle(['pink','blue','yel']);
  let moms=[me];
  if(lv===1)moms.push({m:rand(['pink','blue']),pat:'dots',pc:QC.cream});
  else if(lv===2)moms.push({m:oth[0],pat:'dots',pc:oth[0]==='yel'?QC.cream:'#F2C14E'},{m:oth[1],pat:'dots',pc:oth[1]==='yel'?QC.cream:'#F2C14E'});
  else moms.push({m:'green',pat:'stripes',pc:'#F2C14E'},{m:rand(['pink','blue']),pat:'dots',pc:'#F2C14E'});
  moms=shuffle(moms.map((o,j)=>Object.assign({id:j},o)));
  const R={mech:'q-hero-mom',key:'qh_mom',ask:'找妈妈',speech:'到小怪兽山谷啦！把小怪兽宝宝送到它妈妈身边。',mark:'💚',mount(box,api){
    const n=moms.length,xs=k=>n===2?[38,72][k]:[30,55,80][k],pxs=k=>n===2?[28,72][k]:[18,50,82][k];
    box.innerHTML=`<div class="mech qmech qh-momst">${qhStage('qs-moms','valley',
      qo(12,70,9,QH_MUSH,{a:'b',px:10,py:54,pw:9})+qo(94,62,7,QH_MUSH,{a:'b',px:92,py:46,pw:7})
      +moms.map((o,i)=>qo(xs(i),94,n===2?21:19,`${qhMonSv({...o,ex:'smile'})}<div class="qh-hug"></div>`,{a:'b',cls:'qh-mom qt',attr:` data-id="${o.id}"`,px:pxs(i),py:97,pw:n===2?22:17.6})).join('')
      +qhFig(qhHeroSv({cape:'flow',mask:1,boots:1,gloves:lv>1?1:0,lit:1}),'qh-me qh-noport',9,94,12))}
      ${qTray(qPiece('baby',10,qhMonSv({ex:'happy'})))}</div>`;
    const cfg={targets:()=>[...box.querySelectorAll('.qh-mom')],onWrong:(el,t)=>{t.classList.remove('qh-no');void t.offsetWidth;t.classList.add('qh-no');api.wrong(null,lv===3?'qh_mom_pat':'qh_mom_col',lv===3?'看看背上的花纹哦':'看看颜色哦')},
      drop:(el,t)=>{if(t.dataset.id!=='0')return 'no';qPut(el,t.querySelector('.qh-hug'));el.innerHTML=qhMonSv({ex:'pose'});t.classList.add('full','qh-yay');sPop();api.good();
        qGo(R,box,1300,()=>{box.querySelector('.qs-moms').classList.add('qdone');api.done(box,G.miss===0)});return 'ok'}};
    bindSet(box,cfg,'.qp','.qh-mom');
    return()=>hintOn(box.querySelector('.tray .qp'),box.querySelector('.qh-mom[data-id="0"]'));
  }};
  return R;
}}

/* ---------- 进度：左上角一件小披风，背后 5 颗小星星，做完一站亮一颗（代替进度圆点） ---------- */
const _qh_drawTray=drawTray;
drawTray=function(){
  if(!(G&&G.story&&G.story.id==='hero'))return _qh_drawTray();
  const tr=$('#tray');if(!tr)return;const s=qhSuit(),n=G.seq.length;
  tr.innerHTML=`<div class="qh-prog" aria-label="小披风上的星星">${qSv(`0 0 ${40+n*44} 64`,`<path ${QL} d="M8 8 H${32+n*44} Q${22+n*44} 32 ${36+n*44} 58 Q${(40+n*44)/2} 66 4 58 Q18 32 8 8 Z" fill="${s.c}"/><path d="M8 9 H${32+n*44}" stroke="${s.d}" stroke-width="5"/>${[...Array(n).keys()].map(i=>qhStar(42+i*44,34,14,(G.marks&&G.marks[i])||G.i>=n?'#F2C14E':QC.cream,(G.marks&&G.marks[i])||G.i>=n?'':'opacity=".75"')).join('')}`)}</div>`;
};

HOOKS.afterFinish.push(()=>{if(G&&G.story&&G.story.id==='hero')drawTray()});

/* ---------- 结尾：怪兽妈妈抱着宝宝；小熊解下披风，变回小熊，披风上 5 颗星星一起亮 ---------- */
const qhEnd=()=>{const s=qhSuit();return `<svg viewBox="0 0 800 300" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
  <rect width="800" height="300" rx="18" fill="#F3E6D0"/><path d="M-20 200 Q120 90 280 190 Q400 100 560 180 Q700 90 820 190 V300 H-20Z" fill="#B8C9A0"/>
  <g transform="translate(250 6) scale(1.1)">${QH_RAINBOW.replace(/<\/?svg[^>]*>/g,'')}</g><path d="M0 240 Q400 216 800 240 V300 H0Z" fill="${QC.grass}"/>
  <svg x="40" y="170" width="60" height="60" viewBox="0 0 100 100">${QH_MUSH.replace(/<\/?svg[^>]*>/g,'')}</svg>
  <svg x="430" y="40" width="250" height="254" viewBox="0 0 140 142">${qhMon({ex:'smile'})}</svg>
  <svg x="545" y="128" width="118" height="120" viewBox="0 0 140 142" class="qwave">${qhMon({ex:'pose'})}</svg>
  ${qFig(qBear(),220,140,124)}
  <g transform="translate(332 186)"><path ${QL} d="M6 4 H78 Q84 4 86 10 L104 84 Q56 98 4 86 L0 10 Q0 4 6 4 Z" fill="${s.c}"/><path d="M6 6 H80" stroke="${s.d}" stroke-width="6"/>${[[22,30],[52,26],[80,40],[32,62],[66,66]].map(([x,y])=>qhStar(x,y,10,'#F2C14E')).join('')}</g>
  <ellipse ${QL} cx="334" cy="196" rx="10" ry="11" fill="#B9784A"/>
  ${[0,1,2].map(k=>`<svg x="${120+k*36}" y="${226-(k%2)*6}" width="44" height="52" viewBox="0 0 120 140">${qhCat(qhCats()[k])}</svg>`).join('')}
</svg>`};

// S-31：开场大图（小熊家门口，小怪兽宝宝在哭；小熊已经系上今天的披风）和开场背景（小熊的家）
THUMB.hero=()=>`<rect width="200" height="200" fill="#F2DDBF"/>${[[30,30],[90,24],[150,40],[60,80],[170,96]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.4" fill="#E8C49B"/>`).join('')}<rect y="150" width="200" height="50" fill="#D9B48A"/><path d="M0 150 H200" stroke="${QO}" stroke-width="2.6"/>
  <rect ${QL} x="128" y="34" width="58" height="116" rx="6" fill="#B97A4E"/><rect ${QL} x="136" y="44" width="42" height="44" rx="4" fill="#C9925F"/><circle cx="176" cy="104" r="3.4" fill="${QO}"/>
  <svg x="-2" y="60" width="118" height="97" viewBox="-12 0 184 152">${qhHero({cape:'flow',k:qhSuit().k})}</svg><svg x="112" y="96" width="62" height="64" viewBox="0 0 140 142">${qhMon({ex:'cry'})}</svg>`;
if(SCN.room&&!SCN.hero)SCN.hero=SCN.room;

STORIES.push({id:'hero'});   // 新故事：先占一个位置（qStory 按 id 找位置替换）
qStory('hero',{icon:'⭐',title:'小熊英雄',go:'小怪兽宝宝在哭鼻子，我们去帮帮它',intro:'小怪兽宝宝和妈妈走散了，在小熊家门口哭鼻子。小熊说：别怕，我来帮你！',outro:'怪兽妈妈说：谢谢你，小熊英雄！',praise:'你真是个小英雄！',
  taskText:'用一条毛巾当披风，和孩子一起喊「变身」，披上以后去帮一个小忙：把鞋子一双一双摆好，或者把玩具送回家。拿出奥特曼玩具问问：他是什么颜色的？家里还有什么东西是这个颜色？',
  task:'hero',marks:['⭐','🌉','🐱','☂️','💚'],end:qhEnd,
  steps:[['classify','变身',lv=>qhSuitUp(lv)()],['pattern','修小桥',lv=>qhBridge(lv)()],['compare','救小猫',lv=>qhTree(lv)()],['number','撑小伞',lv=>qhRain(lv)()],['observe','找妈妈',lv=>qhMoms(lv)()]]});
// 版本 37（13 第 8 节 7.38）：小熊英雄放在首页最后一个位置，和别的故事一样轮流（不再从首页拿出来）
// 台词表用：除了每站的题目，各站里另外会说的句子
const Q_EXTRA_ADD={
  hero:['看看披风的颜色哦','穿好啦！点一点星星，变身！','变身！','看看前面的颜色哦','再比一比长短哦','它已经有伞啦','一人一把！','看看颜色哦','看看背上的花纹哦'],
  bearhome:['外套！','袜子！','围巾！','小雨靴！','小黄鸭！','小汽车！','摇摇木马！','皮球！','香蕉！','草莓！','勺子！','牛奶！','红积木！','小熊绘本！','三角积木！','小铁皮人！','小水壶！','钥匙！','小手帕！','拖鞋留在家里，出门不用带哦。']
};



