/* ================= S-34：送对后的开心回应（13 第 17 节，ENG-086） =================
   两层：每放对一个＝只收到的那一位小动约 0.5 秒（不锁屏）；一站做完＝大家一起的故事结果（和夸奖同时，总节奏不变慢）。
   有故事结果的站不撒通用彩纸（R.noBurst，小客人 v36 起就是这样）；叮、角落小熊开心、夸奖、英文照旧；练一练里的老题不动。
   「减少动态效果」：全局 CSS 关掉动画和过渡，飞行直接落位，所以画面直接是结果的样子。
   一站做完的多数写在 CSS 的 .qdone 下面（parts/6_react.css），要换画的写在各故事文件里。 */

// 小回应：加一个类名，放完去掉（CSS 里 .qa-xxx，都不超过 0.6 秒）
function qAct(el,name){if(!el||!name)return;const c='qa-'+name;el.classList.remove(c);void el.getBoundingClientRect();el.classList.add(c);setTimeout(()=>el.classList.remove(c),640)}
// 飞过去：东西从 from 飞到 to（画一条小弧线），落下后 done()。不锁屏，约 0.4 秒
function qFly(from,to,html,done,o={}){
  const fin=()=>{if(done)done()};
  if(reduced||!document.body.animate||!from||!to)return fin();
  const a=from.getBoundingClientRect(),b=to.getBoundingClientRect(),f=document.createElement('div');f.className='qfly '+(o.cls||'');f.innerHTML=html;
  const w=o.w||a.width;f.style.cssText=`left:${a.left+a.width/2-w/2}px;top:${a.top+a.height/2}px;width:${w}px`;document.body.appendChild(f);
  const dx=b.left+b.width*(o.ax??.5)-a.left-a.width/2,dy=b.top+b.height*(o.ay??.3)-a.top-a.height/2,up=Math.min(dy,0)-Math.max(30,Math.abs(dx)*.18),e=o.end??.55;
  f.animate([{transform:'translate(-0px,-50%) scale(1)'},{transform:`translate(${dx*.55}px,calc(-50% + ${up}px)) scale(${(1+e)/2+.12})`,offset:.5},{transform:`translate(${dx}px,calc(-50% + ${dy}px)) scale(${e})`}],{duration:o.ms||420,easing:'ease-in-out'}).onfinish=()=>{f.remove();fin()};
}
// 有故事结果的站不撒彩纸（6 个新故事的每一站）
const _q6_renderQ=renderQ;
renderQ=function(R){const st=G.story;if(st&&(st.qs||st.party)&&st.steps[G.i])R.noBurst=true;return _q6_renderQ(R)};
// 每放对一个（拖放的站）：按玩法查表，谁收到谁动。drop 返回 'ok' 才算放对
const Q_DROP={
  /* 生日派对：第 1 站小旗荡一下是派对补丁自己的 .pin；第 3、4 站保持 */
  gift:(box,el,t)=>{const bs=[...box.querySelectorAll('.pbox')],i=bs.indexOf(t),gs=box.querySelectorAll('.pside');qAct(gs[(i*2<bs.length-1||(i*2===bs.length-1&&i%2===0))?0:1],'nod')},   // 哪份礼物离谁近就是谁送的
  photo:(box,el)=>{const g=el.querySelector('.guest'),v=g&&g.querySelector('svg');if(v)v.innerHTML=gSmile(v.innerHTML);qAct(g,'hop')},   // 冲镜头笑、跳一下
  /* 海边 */
  'q-nest':(box,el)=>{qAct(el,'press');qAct(box.querySelector('.qpar[data-k="mom"]'),'nod')},
  'q-shells':(box,el,t)=>qAct(t,'sway'),
  'q-castle':(box,el)=>qAct(el,'press'),
  'q-prints':(box,el)=>qAct(el,{dad:'hop',cub:'hop',gull:'flap',crab:'side'}[el.dataset.k]),
  'q-slip':(box,el,t)=>qAct(t.querySelector('.qpair'),'press'),
  /* 公园（松果在 2_park.js） */
  'q-map':(box,el)=>qAct(el,'press'),
  'q-homes':(box,el)=>qAct(el,{bird:'flap',fish:'tail',frog:'hop',bee:'orbit'}[el.dataset.k]),
  /* 野餐（风筝在 3_picnic.js；水果串的弹一下是 .pin） */
  'q-sandw':(box,el,t)=>qAct(t.querySelector('.qbuild').firstElementChild,'press'),
  'q-pack':(box,el,t)=>qAct(t,'sway'),
  'q-tidy':(box,el,t)=>qAct(t.querySelector('.qbk'),'sway'),
  /* 农场（鸡蛋、拔菜在 4_farm.js） */
  'q-moms':(box,el,t)=>{qAct(t.querySelector(':scope>svg'),'nuzzle');qAct(el,'press')},
  'q-pens':(box,el)=>qAct(el,'hop')
};
const _q6_bindSet=bindSet;
bindSet=function(box,cfg,sel,tsel){
  const st=G.story;
  if(st&&(st.qs||st.party)&&cfg&&cfg.drop){const d=cfg.drop;cfg.drop=(el,t)=>{const r=d(el,t),f=G.R&&Q_DROP[G.R.mech];if(r==='ok'&&f)f(box,el,t);return r}}
  return _q6_bindSet(box,cfg,sel,tsel);
};

/* ---------- 新台词清单（台词表、以后生成小熊声音用） ---------- */
// 除了每站的题目（R.speech），各站里另外会说的句子
const Q_EXTRA={
  beach:['帽子放在椅子上面。','帽子放在椅子下面。','帽子放在椅子旁边。','小桶放在椅子上面。','小桶放在椅子下面。','小桶放在椅子旁边。','小铲子放在椅子上面。','小铲子放在椅子下面。','小铲子放在椅子旁边。','小铲子放进小桶里。','看看桶上的牌子哦','再比一比大小哦','看看脚印的样子哦','看看颜色哦','看看上面的花纹哦'],
  park:['看看画能不能接上哦','这是小石头哦','看看前面的颜色哦','它住在哪里呢？再想一想','小松鼠送你一颗金松果！'],
  picnic:['看看样子，下一层是什么？','看看前面是什么水果哦','这是吃的，还是玩的？','现在换过来，能吃的装进野餐篮，好玩的装进小推车！','看看颜色哦，红色的放红篮子，黄色的放黄推车。','这是好玩的玩具哦，要装进小推车！','这是好吃的食物哦，要装进野餐篮！','这不是我们带来的哦'],
  farm:['它的妈妈是谁呢？看一看','一共两个！','一共三个！','一共四个！','看看圈里站着谁哦','嘟嘟，走不通，倒回去。']
};
if(typeof Q_EXTRA_ADD==='object')Object.assign(Q_EXTRA,Q_EXTRA_ADD);   // S-30：后加的故事（小熊英雄）自己带的句子


// 版本 37：新故事会说的话，给 voiceHarvest()（tools/voice/harvest.py）收集，生成正式语音包用
function v37Lines(){
  const T=new Set(),add=t=>{if(t)T.add(t)};
  p76Lines().forEach(add);
  Object.keys(Q_STORY).forEach(id=>{const st=STORIES.find(s=>s.id===id);if(!st)return;
    add(st.intro);add(st.outro);add(P_PRAISE[id]);if(TASKS[id])add('小熊的小任务：'+TASKS[id]);
    st.steps.forEach(x=>{if(typeof x[2]==='function')[1,2,3].forEach(lv=>{for(let k=0;k<40;k++){try{add(x[2](lv).speech)}catch(e){}}})});
    (Q_EXTRA[id]||[]).forEach(add)});
  G_LINES.forEach(add);
  return [...T];
}
/* ================= ENG-076 预览：新「小兔的生日派对」（S-23，设计见文档 13 第 10 节） =================
   照「小熊的小客人」的做法：三位小客人贯穿全程（小兔过生日、戴生日帽），每站是办派对的一步，奖励是故事里的结果。
   五站：挂彩旗（规律）→ 装礼物（形状）→ 猜礼物（位置记忆）→ 插蜡烛、吹蜡烛（数数）→ 拍合照（排序）；结尾一起吃蛋糕。
   新画的东西都是手绘 SVG（文档 13 第 9 节），不用 emoji。旧的生日派对五种题留在课程表「练一练」（题库没改）。 */

/* ---------- 素材 ---------- */
const PO='#4B3326',PL=`stroke="${PO}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`,PLN=`fill="none" stroke="${PO}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"`;
const PSLOT=`fill="rgba(251,243,228,.6)" stroke="#7A5A44" stroke-width="2.6" stroke-dasharray="6 5" stroke-linecap="round" stroke-linejoin="round"`;
const pSv=(vb,b,cls='',st='')=>`<svg viewBox="${vb}" class="${cls}" style="${st}" aria-hidden="true">${b}</svg>`;
// 生日帽（画在小兔两耳中间）：灰绿底、奶油色圆点、顶上一个小绒球
const P_HAT=`<g class="phat"><path ${PL} d="M48 52 L60 10 L72 52 Z" fill="#8FAE83"/><circle cx="57" cy="40" r="3" fill="#FBF3E4"/><circle cx="64" cy="28" r="2.6" fill="#FBF3E4"/><circle cx="61" cy="47" r="2.4" fill="#E3A93B"/><path ${PL} d="M46 52 Q60 58 74 52" fill="none"/><circle ${PL} cx="60" cy="9" r="5" fill="#E3A93B"/></g>`;
const pBunnyArt=(size,extra='')=>`<span class="emo art ga" style="font-size:${size}"><svg viewBox="0 0 120 140" aria-hidden="true" style="overflow:visible">${GART.rabbit(GUESTS[0].c)}${P_HAT}${extra}</svg></span>`;
// 小客人：小兔戴生日帽，其余照小客人
const pGHTML=(g,cls='',scale=1,attr='')=>`<div class="guest ${cls}" data-g="${g.k}" style="--gc:${g.c}"${attr}>${g.k==='rabbit'?pBunnyArt(gU(GSZ[0]*scale)):gArt(g,gU(GSZ[g.sz]*scale))}</div>`;
// 小熊（比小狗大，用在拍合照 ★★★）
const pBearHTML=(scale=1,cls='')=>`<div class="guest pbear ${cls}" data-g="bear"><span class="emo art ga" style="font-size:${gU(19*scale)}"><svg viewBox="0 0 120 140" aria-hidden="true" style="overflow:visible">${P_BEAR}</svg></span></div>`;
const P_BEAR=`<circle ${PL} cx="30" cy="34" r="13" fill="#B9784A"/><circle ${PL} cx="90" cy="34" r="13" fill="#B9784A"/><circle cx="30" cy="34" r="6" fill="#F1D3B0"/><circle cx="90" cy="34" r="6" fill="#F1D3B0"/>
  <ellipse ${PL} cx="60" cy="116" rx="36" ry="22" fill="#B9784A"/><ellipse cx="60" cy="120" rx="19" ry="12" fill="#F1D3B0"/>
  <circle ${PL} cx="60" cy="66" r="36" fill="#B9784A"/><ellipse ${PL} cx="60" cy="80" rx="15" ry="11" fill="#F1D3B0"/><ellipse cx="60" cy="74" rx="5.6" ry="4" fill="${PO}"/>
  <g class="eyes" style="transform-origin:60px 62px"><circle cx="46" cy="62" r="4" fill="${PO}"/><circle cx="74" cy="62" r="4" fill="${PO}"/></g><circle cx="37" cy="76" r="5" fill="#E88C7A" opacity=".5"/><circle cx="83" cy="76" r="5" fill="#E88C7A" opacity=".5"/><path d="M55 82 Q60 87 65 82" fill="none" stroke="${PO}" stroke-width="2.2" stroke-linecap="round"/>`;

// 彩旗（倒三角小旗，顶上一条折边挂在绳子上）
const flagSVG=c=>pSv('0 0 60 72',`<path ${PL} d="M6 8 H54 L30 66 Z" fill="${c}"/><path ${PL} d="M4 4 H56 V12 H4 Z" fill="#FBF3E4"/><path d="M18 24 L30 52" stroke="#FBF3E4" stroke-width="3" stroke-linecap="round" opacity=".35"/>`,'pflag');
const flagSlotSVG=()=>pSv('0 0 60 72',`<path ${PSLOT} d="M6 8 H54 L30 66 Z"/><path ${PL} d="M4 4 H56 V12 H4 Z" fill="#FBF3E4"/>`,'pflag');

// 礼物：皮球、小汽车、方积木、长积木。shape 是只有外形的轮廓（盒子上的影子用它）
const TOYS={
  ball:{n:'皮球',w:'ball',shape:`<circle cx="50" cy="54" r="30"/>`,
    art:`<circle ${PL} cx="50" cy="54" r="30" fill="#D9573B"/><path d="M22 46 Q50 34 78 46 L79 58 Q50 46 21 60 Z" fill="#E3A93B"/><path ${PLN} d="M22 46 Q50 34 78 46 M21 60 Q50 46 79 58"/><circle cx="38" cy="40" r="5" fill="#FBF3E4" opacity=".7"/>`},
  car:{n:'小汽车',w:'car',shape:`<path d="M10 70 V54 Q10 48 18 46 L30 44 L40 28 Q42 25 48 25 H66 Q71 25 74 30 L82 44 Q92 46 92 54 V70 Z"/><circle cx="30" cy="72" r="11"/><circle cx="72" cy="72" r="11"/>`,
    art:`<path ${PL} d="M10 70 V54 Q10 48 18 46 L30 44 L40 28 Q42 25 48 25 H66 Q71 25 74 30 L82 44 Q92 46 92 54 V70 Z" fill="#7FA6C2"/><path ${PL} d="M44 31 H55 V43 H36 Z M60 31 H68 L75 43 H60 Z" fill="#FBF3E4"/><circle ${PL} cx="30" cy="72" r="11" fill="#6B4A36"/><circle ${PL} cx="72" cy="72" r="11" fill="#6B4A36"/><circle cx="30" cy="72" r="4" fill="#FBF3E4"/><circle cx="72" cy="72" r="4" fill="#FBF3E4"/><circle cx="88" cy="54" r="3.4" fill="#E3A93B"/>`},
  block:{n:'积木',w:'block',shape:`<rect x="24" y="28" width="52" height="52" rx="5"/>`,
    art:`<rect ${PL} x="24" y="28" width="52" height="52" rx="5" fill="#E3A93B"/><path ${PL} d="M50 40 L54 49 L64 50 L56.5 56.5 L59 66 L50 61 L41 66 L43.5 56.5 L36 50 L46 49 Z" fill="#FBF3E4"/>`},
  long:{n:'长积木',w:'block',shape:`<rect x="8" y="40" width="84" height="30" rx="5"/>`,
    art:`<rect ${PL} x="8" y="40" width="84" height="30" rx="5" fill="#8FAE83"/><circle cx="28" cy="55" r="6" fill="#FBF3E4"/><circle cx="50" cy="55" r="6" fill="#FBF3E4"/><circle cx="72" cy="55" r="6" fill="#FBF3E4"/>`}
};
const toySVG=k=>pSv('0 0 100 100',TOYS[k].art,'ptoy');
const toyShadow=k=>`<g fill="${PO}" opacity=".5">${TOYS[k].shape}</g>`;
// 礼物盒：open 打开着（盒盖立在后面，盒盖上画礼物的影子）；closed 盖好、系上蝴蝶结
const P_BOXC={paper:'#7FA6C2',lid:'#6F95B2',dot:'#FBF3E4'};
function giftSVG(state,shadow,c=P_BOXC){
  const dots=(x,y,w,h)=>[...Array(6).keys()].map(i=>`<circle cx="${x+w*((i%3)+.5)/3}" cy="${y+h*(Math.floor(i/3)+.5)/2}" r="2.6" fill="${c.dot}" opacity=".75"/>`).join('');
  if(state==='closed')return pSv('0 0 100 110',`<rect ${PL} x="14" y="46" width="72" height="56" rx="4" fill="${c.paper}"/>${dots(14,46,72,56)}<rect x="45" y="46" width="10" height="56" fill="#D9573B"/><path ${PLN} d="M45 46 V102 M55 46 V102"/>
    <rect ${PL} x="9" y="34" width="82" height="16" rx="4" fill="${c.lid}"/><rect x="45" y="34" width="10" height="16" fill="#D9573B"/><path ${PLN} d="M45 34 V50 M55 34 V50"/>
    <path ${PL} d="M50 33 Q34 14 28 26 Q30 36 50 33 Q66 14 72 26 Q70 36 50 33 Z" fill="#D9573B"/><circle ${PL} cx="50" cy="32" r="4.4" fill="#D9573B"/>`,'pgift closed');
  const lid=`<g class="plid"><rect ${PL} x="16" y="4" width="68" height="52" rx="5" fill="${c.lid}"/>${shadow?`<rect x="24" y="10" width="52" height="40" rx="6" fill="#FBF3E4"/><svg x="26" y="11" width="48" height="38" viewBox="0 10 100 80">${toyShadow(shadow)}</svg>`:dots(16,4,68,52)}</g>`;
  return pSv('0 0 100 110',`${lid}<rect ${PL} x="14" y="56" width="72" height="46" rx="4" fill="${c.paper}"/>${dots(14,58,72,44)}<path ${PL} d="M14 56 H86 L82 64 H18 Z" fill="#4E6B85"/>`,'pgift open');
}
// 蛋糕：一层圆蛋糕，奶油顶、草莓；holes 是插蜡烛的小座（★/★★）
const P_CAKE_TOP={cx:100,cy:52,rx:72,ry:18};
function cakeSVG(){
  return pSv('0 0 200 150',`<ellipse ${PL} cx="100" cy="128" rx="96" ry="16" fill="#FBF3E4"/><path ${PL} d="M28 52 V112 Q100 136 172 112 V52 Z" fill="#E9B98F"/>
    <path d="M28 84 Q100 104 172 84" fill="none" stroke="#FBF3E4" stroke-width="7"/><path d="M28 84 Q100 104 172 84" ${PLN} stroke-width="1.6" opacity=".4"/>
    <path ${PL} d="M28 52 Q28 70 40 66 Q46 78 56 68 Q66 80 78 70 Q88 82 100 72 Q112 82 122 70 Q134 80 144 68 Q154 78 160 66 Q172 70 172 52 Z" fill="#FBF3E4"/>
    <ellipse ${PL} cx="100" cy="52" rx="72" ry="18" fill="#FBF3E4"/>
    ${[[40,102],[70,110],[100,113],[130,110],[160,102]].map(([x,y])=>`<path ${PL} d="M${x} ${y-8} q7 0 6 7 q-2 6 -6 7 q-4 -1 -6 -7 q-1 -7 6 -7z" fill="#D9573B"/>`).join('')}`,'pcake');
}
// 蜡烛：彩色条纹、灯芯；lit 时有小火苗
const P_CANDLE_C=['#7FA6C2','#E58A9A','#8FAE83','#E3A93B','#D9573B'];
const candleSVG=(c,lit)=>pSv('0 0 30 80',`${lit?`<g class="pflame"><path d="M15 2 Q24 14 15 22 Q6 14 15 2Z" fill="#E3A93B" stroke="#D9573B" stroke-width="2" stroke-linejoin="round"/><path d="M15 9 Q19 15 15 19 Q11 15 15 9Z" fill="#FBF3E4"/></g>`:''}<path d="M15 21 V28" stroke="${PO}" stroke-width="2.4" stroke-linecap="round"/><rect ${PL} x="8" y="28" width="14" height="48" rx="4" fill="#FBF3E4"/><path d="M8 38 L22 32 M8 50 L22 44 M8 62 L22 56 M8 74 L22 68" stroke="${c}" stroke-width="4.4" stroke-linecap="round"/><rect x="8" y="28" width="14" height="48" rx="4" ${PLN}/>`,'pcandle');
// 相机（三脚架上）
const P_CAMERA=pSv('0 0 100 130',`<path ${PLN} d="M50 70 L24 126 M50 70 L76 126 M50 70 V126" stroke-width="4"/><rect ${PL} x="12" y="26" width="76" height="46" rx="8" fill="#6B4A36"/><rect ${PL} x="22" y="18" width="22" height="12" rx="3" fill="#6B4A36"/><circle ${PL} cx="54" cy="49" r="16" fill="#FBF3E4"/><circle cx="54" cy="49" r="9" fill="#7FA6C2" stroke="${PO}" stroke-width="2.4"/><circle cx="50" cy="45" r="3" fill="#FBF3E4"/><rect x="72" y="32" width="10" height="6" rx="2" fill="#E3A93B"/>`,'pcam');
// 台阶（从低到高）：n 级，每一级的宽和高
function stepsSVG(n){
  const W=100*n,h=i=>14+i*16,H=h(n-1)+6;
  return pSv(`0 0 ${W} ${H}`,[...Array(n).keys()].map(i=>`<rect ${PL} x="${i*100+3}" y="${H-h(i)}" width="94" height="${h(i)-2}" rx="6" fill="${['#D9B48A','#C99D70','#B98A5E','#A97A50'][i]}"/><path d="M${i*100+12} ${H-h(i)+8} H${i*100+88}" stroke="#FBF3E4" stroke-width="3" stroke-linecap="round" opacity=".5"/>`).join(''),'psteps',`aspect-ratio:${W}/${H}`);
}

/* ---------- 第 1 站：挂彩旗（规律） ---------- */
const P_FLAGC=COLORS.slice(0,3);   // 家长 2026-10-28 选：彩旗只用红、黄、蓝（不用绿，红绿放在一起最难分）
// ★ AB 空最后 1 面；★★ AB 空 2 面，或 AAB/ABB 空 1 面；★★★ AAB/ABB 或 ABC，空 2 面。一串 6 面，空的都在后面（接着挂）
function pFlags(lv){return ()=>{
  const units={AB:[0,1],AAB:[0,0,1],ABB:[0,1,1],ABC:[0,1,2]};
  let u,gaps;
  if(lv===1){u='AB';gaps=1}else if(lv===2){[u,gaps]=rand([['AB',2],['AAB',1],['ABB',1]])}else{[u,gaps]=rand([['AAB',2],['ABB',2],['ABC',2]])}
  if(PV.unit&&units[PV.unit])u=PV.unit;
  const unit=units[u],L=6,cols=shuffle(P_FLAGC),seq=[...Array(L).keys()].map(i=>unit[i%unit.length]);
  const gp=[...Array(gaps).keys()].map(k=>L-gaps+k);
  // 托盘：空了几面就放几面对的，再加一面「不对」的颜色（规律里有的颜色），★ 就是红黄各一面
  const used=[...new Set(unit)],extra=used.filter(c=>!gp.map(i=>seq[i]).includes(c));
  const tray=shuffle(gp.map(i=>seq[i]).concat(extra.length?[rand(extra)]:[rand(used)]));
  const sag=lv===1?.16:.2,y=i=>4*sag*((i+.5)/L)*(1-(i+.5)/L);
  const R={mech:'flag',key:'p_flag',ask:'接着挂彩旗',speech:'挂彩旗啦！看看颜色，接着挂上去。',mark:'🚩',pUnit:u,pSeq:seq.map(c=>cols[c].c),mount(box,api){
    box.innerHTML=`<div class="mech pmech pflags-m"><div class="pbunting" style="--sag:${sag}"><svg class="prope" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><path d="M0 2 Q50 ${2+80*sag*2/2} 100 2" fill="none" stroke="${PO}" stroke-width="2.6" vector-effect="non-scaling-stroke"/></svg>
      ${seq.map((c,i)=>`<div class="pfslot${gp.includes(i)?' pgap':''}" data-c="${c}" style="--y:${y(i).toFixed(3)};--i:${i}">${gp.includes(i)?flagSlotSVG():flagSVG(cols[c].c)}</div>`).join('')}</div>
      <div class="tray">${tray.map(c=>`<div class="piece dz bare pfp" data-c="${c}">${flagSVG(cols[c].c)}</div>`).join('')}</div></div>`;
    const cfg={targets:()=>[...box.querySelectorAll('.pfslot.pgap:not(.full)')],onWrong:(el,t)=>api.wrong(t,'p_flag_no','看看前面的颜色哦'),
      drop:(el,t)=>{
        // 要按顺序挂：最左边那个空的先挂
        const first=box.querySelector('.pfslot.pgap:not(.full)');if(t!==first)t=first;
        if(el.dataset.c!==t.dataset.c)return 'no';
        t.innerHTML=flagSVG(cols[+el.dataset.c].c);t.classList.add('full','pin');el.remove();api.good(wC(cols[+el.dataset.c].c));
        if(!box.querySelector('.pfslot.pgap:not(.full)'))setTimeout(()=>{box.querySelector('.pbunting').classList.add('flutter');blip(600,300,0,.25,.06);api.done(box)},300);return 'ok'}};
    bindSet(box,cfg,'.piece','.pfslot.pgap');
    return()=>{const g=box.querySelector('.pfslot.pgap:not(.full)');if(g)hintOn(g,box.querySelector(`.tray .piece[data-c="${g.dataset.c}"]`))};
  }};
  return R;
}}

/* ---------- 第 2 站：装礼物（形状、轮廓） ---------- */
// ★ 2 份，★★ 3 份，★★★ 4 份（方积木和长积木一起出现，形状更像）
function pGifts(lv){return ()=>{
  const ks=lv===1?shuffle(['ball','car','block']).slice(0,2):lv===2?['ball','car','block']:['ball','car','block','long'];
  const boxes=shuffle(ks),pieces=shuffle(ks);
  return{mech:'gift',key:'p_gift',ask:'把礼物装进盒子',speech:'小猫、小狗送礼物来啦！看看盒盖上的影子，把礼物装进去。',mark:'🎁',mount(box,api){
    box.innerHTML=`<div class="mech pmech pgifts-m"><div class="pgiftrow n${ks.length}">${pGHTML(GK('cat'),'pside',.8)}${boxes.map(k=>`<div class="pbox" data-k="${k}">${giftSVG('open',k)}</div>`).join('')}${pGHTML(GK('dog'),'pside',.8)}</div>
      <div class="tray">${pieces.map(k=>`<div class="piece dz bare ptp" data-k="${k}">${toySVG(k)}</div>`).join('')}</div></div>`;
    const cfg={targets:()=>[...box.querySelectorAll('.pbox:not(.full)')],onWrong:(el,t)=>api.wrong(t,'p_gift_no','看看影子的样子哦'),
      drop:(el,t)=>{if(el.dataset.k!==t.dataset.k)return 'no';el.remove();t.classList.add('full');t.innerHTML=giftSVG('closed');t.classList.add('pop');api.good(TOYS[t.dataset.k].w);
        if(!box.querySelector('.pbox:not(.full)'))setTimeout(()=>{gHappy(box,'.pside');api.done(box)},400);return 'ok'}};
    bindSet(box,cfg,'.piece','.pbox');
    return()=>{const p=box.querySelector('.tray .piece');if(p)hintOn(p,box.querySelector(`.pbox[data-k="${p.dataset.k}"]`))};
  }};
}}

/* ---------- 第 3 站：猜礼物（位置记忆） ---------- */
// ★ 2 个盒子藏 1 样；★★ 3 个盒子藏 1 样；★★★ 3 个盒子藏 2 样（问其中一样）。盒子不挪动；说完「先看好」后再看约 2 秒
function pGuess(lv){return ()=>{
  const nb=lv===1?2:3,ni=lv>=3?2:1,toys=shuffle(['ball','car','block']).slice(0,ni);
  const at=shuffle([...Array(nb).keys()]).slice(0,ni),ask=PV.guessAsk!=null?toys[PV.guessAsk%ni]:rand(toys),askAt=at[toys.indexOf(ask)];
  const q={ball:'皮球在哪个盒子里？点一点。',car:'小汽车在哪个盒子里？点一点。',block:'积木在哪个盒子里？点一点。'}[ask];
  const speech=ni>1?'小熊变魔术啦！先看好，礼物藏进哪个盒子。':'小熊变魔术啦！先看好，礼物藏进哪个盒子。';
  const R={mech:'guess',key:'p_guess',ask:'礼物在哪个盒子里？',speech,mark:'🎁',pAt:at,pToys:toys,pAsk:ask,mount(box,api){
    box.innerHTML=`<div class="mech pmech pguess-m"><div class="pguessrow n${nb}">
        <div class="pbun">${pGHTML(GUESTS[0],'',1.5)}<div class="pthink" data-k="${ask}" hidden><span class="pdot1"></span><span class="pdot2"></span><div class="pthink-in">${toySVG(ask)}</div></div></div>
        ${[...Array(nb).keys()].map(i=>{const k=toys[at.indexOf(i)];return `<button type="button" class="pgbox" data-i="${i}" aria-label="盒子${i+1}"><span class="pgtoy" data-k="${k||''}">${k?toySVG(k):''}</span>${giftSVG('open','',{paper:'#E3A93B',lid:'#D29A2E',dot:'#FBF3E4'}).replace('pgift open','pgift open nolid')}<span class="pgcl">${giftSVG('closed','',{paper:'#E3A93B',lid:'#D29A2E',dot:'#FBF3E4'})}</span></button>`}).join('')}
      </div></div>`;
    const my=token;let miss=0,busy=true;
    const hideNow=()=>{if(my!==token)return;box.querySelector('.pguessrow').classList.add('hid');blip(600,300,0,.25,.06);
      setTimeout(()=>{if(my!==token)return;busy=false;box.querySelector('.pthink').hidden=false;speak('p_q_'+ask,q);R.pAsked=true},900)};
    R.pHide=hideNow;
    if(!PV.freeze)setTimeout(hideNow,PV.look||4800);   // 版本 24 捉迷藏的做法：说完「先看好」后再看约 2 秒
    box.querySelectorAll('.pgbox').forEach(b=>b.addEventListener('click',()=>{
      if(busy||locked||b.classList.contains('got'))return;
      if(+b.dataset.i===askAt){busy=true;b.classList.add('got');sPop();playVerb('verb_open');api.good(TOYS[ask].w);
        const bun=box.querySelector('.pbun');setTimeout(()=>{if(my!==token)return;bun.classList.add('hug');box.querySelector('.pthink').hidden=true;gHappy(box,'.pbun .guest');api.done(box,miss===0)},700)}
      else{miss++;b.classList.remove('shake');void b.offsetWidth;b.classList.add('shake');api.wrong(null,'p_guess_no','不在这里哦，再想一想')}
    }));
    return()=>{const b=box.querySelector(`.pgbox[data-i="${askAt}"]`);if(b)hintOn(b)};
  }};
  return R;
}}

/* ---------- 第 4 站：插蜡烛、吹蜡烛（数数） ---------- */
// ★ 2 个座、一个座插一根；★★ 3 个座，托盘里多 1 根；★★★ 没有座，「插三根蜡烛」。插好后点一根灭一根，小熊数「1、2、3」
function pCake(lv){return ()=>{
  const n=lv===1?2:3,holes=lv<3,tray=lv===1?2:lv===2?4:5;
  const cs=shuffle(P_CANDLE_C).slice(0,tray);
  const speech=holes?'蛋糕来啦！把蜡烛插到蛋糕上。':'蛋糕来啦！插三根蜡烛。';
  const pos=k=>{const xs=n===2?[-.32,.32]:[-.5,0,.5];return xs[k]};
  const R={mech:'cake',key:holes?'p_cake':'p_cake3',ask:holes?'把蜡烛插到蛋糕上':'插三根蜡烛',speech,mark:'🎂',mount(box,api){
    box.innerHTML=`<div class="mech pmech pcake-m"><div class="pparty">
        <div class="pguests">${pGHTML(GK('cat'),'',.8)}${pGHTML(GK('dog'),'',.8)}</div>
        <div class="pbunf">${pGHTML(GUESTS[0],'',1.15)}</div><div class="pcakewrap">${cakeSVG()}<div class="ptop">${[...Array(n).keys()].map(k=>`<div class="phole${holes?'':' free'}" data-k="${k}" style="--x:${pos(k)}"></div>`).join('')}</div></div>
      </div><div class="tray">${cs.map((c,i)=>`<div class="piece dz bare pcp" data-c="${c}">${candleSVG(c,false)}</div>`).join('')}</div></div>`;
    let placed=0,blown=0;const my=token;
    const top=box.querySelector('.ptop'),wrap=box.querySelector('.pcakewrap');
    const cfg={targets:()=>holes?[...box.querySelectorAll('.phole:not(.full)')]:(placed<n?[wrap]:[]),onWrong:(el,t)=>api.wrong(t),
      drop:(el,t)=>{
        let h=t;if(!holes)h=box.querySelector('.phole:not(.full)');if(!h)return 'no';
        h.classList.add('full');h.innerHTML=candleSVG(el.dataset.c,false);h.dataset.c=el.dataset.c;el.remove();placed++;
        sPop();bell(523.25*Math.pow(1.122,placed),0,.4,.12);speak('n'+placed,CNT[placed]);
        if(placed===n){G.echoDone=true;setTimeout(()=>{if(my===token)blowPhase()},900)}
        return 'ok'}};
    const blowPhase=()=>{
      box.querySelector('.pcake-m').classList.add('blowing');
      box.querySelectorAll('.phole.full').forEach(h=>{h.innerHTML=`<button type="button" class="pcd" aria-label="蜡烛">${candleSVG(h.dataset.c,true)}</button>`});
      speak('p_blow','吹蜡烛啦！点一点，吹灭蜡烛。');R.pBlow=true;
      /* 版本 51（ENG-111，13 第 8 节 7.94）：吹蜡烛自控（抑制冲动）。
         小熊说完口令前点蜡烛只晃不灭；播完出现微光提示才吹灭 */
      let ready=false,timer=null;
      const arm=()=>{if(!box.isConnected||ready)return;if(timer){clearTimeout(timer);timer=null}ready=true;box.querySelectorAll('.pcd').forEach(b=>b.classList.add('candle-ready'))};
      timer=setTimeout(arm,2400);   // 兜底防卡死
      if(!S.voice||S.mute)setTimeout(arm,600);
      else if(packPlaying){packEndCbs.push(()=>setTimeout(arm,240))}
      else{const u=curU;if(u&&u.addEventListener)u.addEventListener('end',()=>setTimeout(arm,240),{once:true})}
      box.querySelectorAll('.pcd').forEach(b=>b.addEventListener('click',()=>{
        if(locked||b.classList.contains('out'))return;
        if(!ready){b.classList.remove('candle-wait');void b.offsetWidth;b.classList.add('candle-wait');return}
        b.classList.add('out');b.innerHTML=candleSVG(b.closest('.phole').dataset.c,false)+'<i class="puff"></i>';blown++;
        blip(300,120,0,.12,.05);speak('n'+blown,CNT[blown]);
        if(blown===n)setTimeout(()=>{if(my!==token)return;box.querySelector('.pcake-m').classList.add('cheer');gHappy(box,'.pguests .guest');speak('p_hbd','祝你生日快乐！');api.done(box,true)},800);
      }));
    };
    R.pBlowNow=blowPhase;
    if(PV.blow)setTimeout(()=>{if(my!==token)return;const ps=[...box.querySelectorAll('.tray .piece')];for(let k=0;k<n;k++){const h=box.querySelectorAll('.phole')[k];h.classList.add('full');h.dataset.c=ps[k].dataset.c;ps[k].remove()}placed=n;blowPhase()},400);   // 检查用：直接到吹蜡烛
    bindSet(box,cfg,'.piece',holes?'.phole':'.pcakewrap');
    return()=>{if(R.pBlow){const b=box.querySelector('.pcd:not(.out)');if(b)hintOn(b);return}const p=box.querySelector('.tray .piece');if(p)hintOn(p,holes?box.querySelector('.phole:not(.full)'):wrap)};
  }};
  return R;
}}

/* ---------- 第 5 站：拍合照（从小到大排序） ---------- */
// ★ 小兔、小狗 2 位，台阶上有轮廓；★★ 3 位；★★★ 3 位加小熊（小熊最大）。轮廓只在 ★（13 第 8 节 7.20 第 ⑤ 项）
function pPhoto(lv){return ()=>{
  const who=(lv===1?[GUESTS[0],GUESTS[2]]:GUESTS.slice()).map(g=>({k:g.k,g,sc:.78})).concat(lv>=3?[{k:'bear',sc:.78}]:[]);
  const n=who.length,outline=lv===1;
  const art=(x,cls='')=>x.k==='bear'?pBearHTML(x.sc,cls):pGHTML(x.g,cls,x.sc);
  const R={mech:'photo',key:'p_photo',ask:'从小到大站好',speech:'拍照啦！大家从小到大，站到台阶上。',mark:'📷',mount(box,api){
    box.innerHTML=`<div class="mech pmech pphoto-m n${n}"><div class="pstage">
        <div class="pstair n${n}">${who.map((x,i)=>`<div class="pcol" style="--i:${i}"><div class="pspot" data-i="${i}">${outline?`<div class="pghost">${art(x,'ghost')}</div>`:''}<div class="pon"></div></div><div class="pstep"></div></div>`).join('')}</div>
        <div class="pcamw">${P_CAMERA}</div>
      </div><div class="tray">${shuffle(who.map((x,i)=>({x,i}))).map(({x,i})=>`<div class="piece dz bare pgp" data-i="${i}">${art(x)}</div>`).join('')}</div><div class="pflash"></div></div>`;
    const cfg={targets:()=>[...box.querySelectorAll('.pspot:not(.full)')],onWrong:(el,t)=>api.wrong(t,'g_beds_no','再比一比大小哦'),
      drop:(el,t)=>{if(el.dataset.i!==t.dataset.i)return 'no';t.querySelector('.pon').appendChild(el);t.classList.add('full');el.classList.add('placed');el.classList.remove('hint');
        const x=who[+el.dataset.i];api.good(x.k==='bear'?'bear':wG(x.k));
        if(!box.querySelector('.pspot:not(.full)'))setTimeout(()=>pSnap(box,who,api),500);return 'ok'}};
    bindSet(box,cfg,'.piece','.pspot');
    return()=>{const p=box.querySelector('.tray .piece');if(p)hintOn(p,box.querySelector(`.pspot[data-i="${p.dataset.i}"]`))};
  }};
  return R;
}}
// 「咔嚓」：闪一下白光，出来一张大家的照片
function pSnap(box,who,api){
  const my=token;speak('p_snap','咔嚓！');blip(1800,900,0,.08,.08);
  const f=box.querySelector('.pflash');f.classList.remove('on');void f.offsetWidth;f.classList.add('on');
  const ph=document.createElement('div');ph.className='pphoto';
  ph.innerHTML=`<div class="pphoto-in">${who.map(x=>x.k==='bear'?pBearHTML(.5):pGHTML(x.g,'',.5)).join('')}</div>`;
  setTimeout(()=>{if(my!==token)return;box.querySelector('.pstage').appendChild(ph);gHappy(box,'.pspot .guest');api.done(box,true)},600);
}

const PARTY_STEPS=[['pattern','挂彩旗，找找规律',lv=>pFlags(lv)()],['spatial','装礼物，找一样的影子',lv=>pGifts(lv)()],['memory','猜礼物，记一记',lv=>pGuess(lv)()],['number','插蜡烛、吹蜡烛，数一数',lv=>pCake(lv)()],['compare','拍合照，从小到大排一排',lv=>pPhoto(lv)()]];

/* ---------- 把首页的生日派对换成新的（同一个位置） ---------- */
const PV={unit:null,guessAsk:null,look:0,freeze:false};
(()=>{const i=STORIES.findIndex(s=>s.id==='party');
  STORIES[i]={id:'party',icon:'🎂',title:'小兔的生日派对',go:'今天是小兔的生日',intro:'今天是小兔的生日！我们一起帮小熊把派对办好吧！',outro:'小兔说：谢谢大家！今天真开心！',custom:true,party:true,task:'party',steps:PARTY_STEPS,marks:['🚩','🎁','🎁','🎂','📷']};
  P_PRAISE.party='你真会办派对！';
  TASKS.party='给一个娃娃过生日：用积木当蛋糕，插几根筷子当蜡烛，和孩子一起数 1、2、3，再「呼」地吹灭；然后把娃娃们从小到大排好，拍一张合照。';
})();
// 场景：小熊家（沿用小客人的房间）；挂好彩旗以后，墙上一直挂着这一串
let P_BUNT=null;
SCN.proom=()=>P_BUNT?`<svg class="deco pwallb" viewBox="0 0 600 90" aria-hidden="true"><path d="M0 8 Q300 70 600 8" ${PLN}/>${P_BUNT.map((c,i)=>{const t=(i+.5)/P_BUNT.length,x=t*600,y=8+124*t*(1-t);return `<g transform="translate(${x-20} ${y-4}) rotate(${(t-.5)*-24} 20 0)"><path ${PL} d="M2 2 H38 L20 40 Z" fill="${c}"/></g>`}).join('')}</svg>`:'';
// 每一站开始时（renderQ）换成派对的场景；故事介绍那一下不算（pIntro 直接调原来的 nextRound，所以挂在 renderQ 上）
const _p_renderQ=renderQ;
renderQ=function(R){
  const st=G.story,on=!!(st&&st.party&&st.steps[G.i]);
  document.body.classList.toggle('pty',on);
  if(on){if(G.i===0)P_BUNT=null;else if(!P_BUNT)P_BUNT=pBuntFor();SCN_NOW='';setScene('proom')}
  return _p_renderQ(R);
};
function pBuntFor(){const c=shuffle(P_FLAGC).slice(0,2).map(x=>x.c);return [0,1,0,1,0,1,0,1].map(i=>c[i])}
const _p_win=winRound;
winRound=function(el,clean,w){if(G.story&&G.story.party&&G.i===0&&G.R&&G.R.pSeq){const s=G.R.pSeq;P_BUNT=s.concat(s).slice(0,10)}return _p_win(el,clean,w)};
HOOKS.afterShow.push(id=>{if(id!=='play'&&id!=='end')document.body.classList.remove('pty');pBar()});
// 新玩法的「点和拖」：挂彩旗、装礼物、插蜡烛、拍合照是拖；猜礼物是点
const _p_mechGroup=mechGroup;
mechGroup=function(m){if(m==='guess')return 'hide';return _p_mechGroup(m)};
// 猜礼物不放小手示范（示范会指出礼物在哪个盒子里）
const _p_maybeDemo=maybeDemo;
maybeDemo=function(R,box){if(R&&R.mech==='guess'){G.mg=null;G.mbox=box;return}return _p_maybeDemo(R,box)};

/* ---------- 结尾：大家一起吃蛋糕，小兔说谢谢 ---------- */
const P_PLATE=pSv('0 0 60 40','<ellipse '+PL+' cx="30" cy="30" rx="26" ry="8" fill="#FBF3E4"/><path '+PL+' d="M18 28 L30 10 L42 28 Z" fill="#E9B98F"/><path d="M22 20 L38 20" stroke="#FBF3E4" stroke-width="4"/><path '+PL+' d="M27 12 q3 -6 6 0 z" fill="#D9573B"/>');
const _p_endScene=pEndScene;
pEndScene=function(){
  const st=G.story;if(!(st&&st.party))return _p_endScene();
  _p_endScene();
  const box=$('#pEnd');if(!box)return;box.classList.remove('guests');box.classList.add('pend');
  box.querySelectorAll('.p-row').forEach(x=>x.remove());
  const g=(x,sc)=>`<div class="pend-g">${pGHTML(x,'',sc)}<div class="pplate">${P_PLATE}</div></div>`;
  const scene=`<div class="pend-row"><div class="pend-table"></div><div class="pend-cake">${cakeSVG()}</div>${g(GK('cat'),.9)}${g(GUESTS[0],1.15)}${g(GK('dog'),.9)}</div>`;
  box.insertAdjacentHTML('afterbegin',scene);
  const run=pEndRun;setTimeout(()=>{if(run===pEndRun)box.classList.add('eat')},400);setTimeout(()=>{if(run===pEndRun)box.classList.add('thank')},2200);
};

/* ---------- 家长用：首页左上角的难度（版本 37 起对 6 个新故事都有效，见下面 after_party） ---------- */
const PARTY_IDS=['pattern','spatial','memory','number','compare'];
function pLv(){return (S.lvSet&&S.lvSet.pattern)||0}
function pSetLv(lv){S.lvSet=S.lvSet||{};PARTY_IDS.forEach(d=>{if(lv)S.lvSet[d]=lv;else delete S.lvSet[d]});saveS(true);pBar()}
function pBar(){
  let bar=$('#p76bar');
  if(!bar){bar=document.createElement('div');bar.id='p76bar';bar.setAttribute('aria-label','家长用：生日派对的难度');
    bar.innerHTML='<span>派对</span><b data-l="0">自动</b><b data-l="1">★</b><b data-l="2">★★</b><b data-l="3">★★★</b><em></em><b class="go">开始 ▶</b>';
    document.body.appendChild(bar);
    bar.addEventListener('click',e=>{const x=e.target.closest('b');if(!x)return;e.stopPropagation();
      if(x.dataset.l!=null){pSetLv(+x.dataset.l);sPop()}else if(x.classList.contains('go')){audio();goStory(STORIES.find(s=>s.id==='party'))}});}
  bar.hidden=SCREEN!=='home';const l=pLv();bar.querySelectorAll('b[data-l]').forEach(b=>b.classList.toggle('on',+b.dataset.l===l));
}
// 默认「自动」（跟着课程表走，和正式版一样）；家长点 ★/★★/★★★ 才固定难度

/* ---------- 新台词清单（生成小熊声音用，见 make_p76_voice.py） ---------- */
function p76Lines(){
  const T=new Set(),add=t=>{if(t)T.add(t)},st=STORIES.find(x=>x.id==='party');
  add(st.intro);add(st.outro);add(P_PRAISE.party);add('小熊的小任务：'+TASKS.party);
  PARTY_STEPS.forEach(x=>[1,2,3].forEach(lv=>{for(let k=0;k<8;k++)add(x[2](lv).speech)}));
  ['看看前面的颜色哦','看看影子的样子哦','不在这里哦，再想一想','皮球在哪个盒子里？点一点。','小汽车在哪个盒子里？点一点。','积木在哪个盒子里？点一点。','吹蜡烛啦！点一点，吹灭蜡烛。','祝你生日快乐！','咔嚓！','再比一比大小哦','一','二','三'].forEach(add);
  return [...T];
}


/* ---------- S-27：首页左上角家长用的「难度 自动/★/★★/★★★」对新故事都有效（插在新派对补丁后面，改掉派对那一版） ---------- */
const Q_ALL_IDS=Object.keys(DMAP);   // 8 种能力：5 个故事的站各练哪种都跟着这一个切换
pLv=function(){const v=S.lvSet||{},a=Q_ALL_IDS.map(d=>v[d]||0);return a.every(x=>x===a[0])?a[0]:0};
pSetLv=function(lv){S.lvSet=S.lvSet||{};Q_ALL_IDS.forEach(d=>{if(lv)S.lvSet[d]=lv;else delete S.lvSet[d]});saveS(true);pBar()};
// 版本 44（ENG-109，13 第 8 节 7.83）：首页左上角的难度条去掉，孩子的首页不再有一点就生效的设置。
// 同样的功能在家长中心课程表的「所有故事的难度」里（过家长门才进得去）。pSetLv 留着，测试在用
pBar=function(){const bar=$('#p76bar');if(bar)bar.remove()};

/* ---------- S-32：派对第 2 站的积木画成真积木（13 第 9.8 节）：上面一排小圆凸点；影子跟着外形走（玩法还是看盒盖上的影子） ---------- */
TOYS.block.shape=`<rect x="24" y="36" width="52" height="46" rx="4"/>${[37,63].map(x=>`<rect x="${x-8}" y="26" width="16" height="12" rx="3"/>`).join('')}`;
TOYS.block.art=`${[37,63].map(x=>`<rect ${PL} x="${x-8}" y="26" width="16" height="12" rx="3" fill="#E3A93B"/>`).join('')}<rect ${PL} x="24" y="36" width="52" height="46" rx="4" fill="#E3A93B"/><path d="M30 44 V74" stroke="#F2C66A" stroke-width="5" stroke-linecap="round"/>`;
TOYS.long.shape=`<rect x="8" y="46" width="84" height="30" rx="4"/>${[20,40,60,80].map(x=>`<rect x="${x-7}" y="37" width="14" height="11" rx="3"/>`).join('')}`;
TOYS.long.art=`${[20,40,60,80].map(x=>`<rect ${PL} x="${x-7}" y="37" width="14" height="11" rx="3" fill="#8FAE83"/>`).join('')}<rect ${PL} x="8" y="46" width="84" height="30" rx="4" fill="#8FAE83"/><path d="M14 54 H86" stroke="#B5CDA9" stroke-width="4" stroke-linecap="round"/>`;

/* V37_HOOKS */

