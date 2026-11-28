/* ================= 首页（孩子用）：小熊 + 故事小路 + 贴纸册 ================= */
// 没走完的故事：每过一站存一次，退出、切走、被系统关掉都能接着玩（7 天内有效）。走完才算玩过，到点睡觉也不把这次算完
let RESUME=store.get('xxs-resume',null);
if(RESUME&&!RESUME.v37&&RESUME.sid!=='guests')RESUME=null;   // 版本 37：5 个故事换成新的，旧的「接着玩」站对不上，不接着玩
function resumeFor(id){return RESUME&&RESUME.sid===id&&Date.now()-RESUME.t<7*864e5&&RESUME.i>0&&RESUME.i<((RESUME.seq&&RESUME.seq.length)||5)?RESUME:null}
function saveResume(){
  if(!G.story||!G.seq)return;
  if(G.i>0&&G.i<G.seq.length){RESUME={sid:G.story.id,i:G.i,seq:G.seq.slice(),got:G.marks.slice(0,G.i),t:Date.now(),v37:1,en:G.en?1:0};store.set('xxs-resume',RESUME)}   // 版本 39：多一个 en。这一局已经用英文开始的，接着玩仍是英文
  else clearResume(G.story.id);
}
function clearResume(id){if(RESUME&&(!id||RESUME.sid===id)){RESUME=null;store.set('xxs-resume',null)}}
function nextStory(){const r=RESUME&&STORIES.find(x=>resumeFor(x.id));return r||pickStory()}
function syncPathLine(){
  const path=$('#path');if(!path||$('#home').hidden)return;
  const svg=path.querySelector('.path-svg');if(!svg)return;
  const pr=path.getBoundingClientRect();if(!pr.width||!pr.height)return;
  const pts=[...path.querySelectorAll('.node .disc')].map(d=>{const r=d.getBoundingClientRect();return[r.left+r.width/2-pr.left,r.top+r.height/2-pr.top]});
  if(pts.length<2){svg.innerHTML='';return}
  let d=`M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for(let i=1;i<pts.length;i++){const [x0,y0]=pts[i-1],[x1,y1]=pts[i],mx=(x0+x1)/2,my=(y0+y1)/2+(i%2?14:-14);d+=` Q${mx.toFixed(1)} ${my.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}`}
  svg.innerHTML=`<path d="${d}" fill="none" stroke="#E9D6B6" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#A98D6E" stroke-width="4" stroke-linecap="round" stroke-dasharray="2 14"/>`;
}
addEventListener('resize',()=>requestAnimationFrame(syncPathLine));
function drawHome(){
  const nx=nextStory(),path=$('#path');path.innerHTML='<svg class="path-svg" aria-hidden="true"></svg>';
  STORIES.forEach(st=>{
    const r=resumeFor(st.id),b=document.createElement('button');b.type='button';
    b.className='node'+(st===nx?' next':'');b.dataset.id=st.id;
    b.setAttribute('aria-label',(r?'接着玩：':'')+st.title);
    const rn=r?((r.seq&&r.seq.length)||5):0;   // 版本 30：场景小图代替 emoji；名字只给读屏；接着玩用小圆点表示走到哪了
    b.innerHTML=`<span class="disc">${thumbSVG(st)}</span><span class="lbl">${st.title}</span>`+(st===nx?`<span class="steps" aria-hidden="true">${UI.steps}</span>`:'')+
      (r?`<span class="resume"><span class="tx">接着玩 ${r.i}/${rn}</span>${[...Array(rn).keys()].map(k=>`<i class="${k<r.i?'on':''}"></i>`).join('')}</span>`:'')+(storyPlays(st)>roundMin()&&!r?`<span class="done" aria-label="玩过了">${UI.check}</span>`:'');
    b.addEventListener('click',()=>{if(Date.now()<homeGuard)return;audio();goStory(st)});   // 版本 31（ENG-064）：点图直接开始第一站；（ENG-091）刚回到首页 0.7 秒内不响应，免得连点进了故事
    path.appendChild(b);
  });
  drawBookBadge();drawMuteBadge();setScene('home');
  requestAnimationFrame(syncPathLine);
  const left=Math.max(0,Math.ceil(limitToday()-minutesToday()));
  $('#todayLine').textContent=S.dayLimit?(left>0?`家长：今天还能玩约 ${left} 分钟`:'家长：今天的时间到了（可以在睡觉画面按住加 5 分钟）'):'';
}
// 课程表（家长中心、成长报告共用）：每种能力一行——级别、推荐、重点、练一练
function recFor(id){
  const o=repData(30).dom[id],lv=shownLv(id),fixed=!!(S.lvSet&&S.lvSet[id]);
  if(o.n<5)return{lv:0,focus:false,why:'题还少，先用自动'};
  if(o.n>=6&&o.rate<.6)return{lv:lv>1?lv-1:0,focus:true,why:`最近一次答对 ${pct(o.rate)}，有点吃力：${lv>1?'先固定低一级，':''}勾上重点多练练`};
  if(o.n>=8&&o.rate>=.9&&lv<3)return{lv:0,focus:false,why:fixed?`一次答对 ${pct(o.rate)}，很熟练了：改回自动，会自己升级`:`一次答对 ${pct(o.rate)}，很熟练，自动会帮它升级`};
  return{lv:0,focus:false,why:`一次答对 ${pct(o.rate)}，保持自动就好`};
}
function setLv(id,v){S.lvSet=S.lvSet||{};if(v)S.lvSet[id]=v;else delete S.lvSet[id]}
function setFocus(id,on){S.focus=(S.focus||[]).filter(x=>x!==id);if(on)S.focus.push(id)}
function drawCourse(box){
  if(!box)return;
  const D30=repData(30);
  box.innerHTML=DOMAINS.map(d=>{
    const p=P[d.id],cur=shownLv(d.id),v=(S.lvSet&&S.lvSet[d.id])||0,f=(S.focus||[]).includes(d.id),o=D30.dom[d.id],r=recFor(d.id);
    const same=r.lv===v&&r.focus===f;
    const recTxt=(r.lv?`固定 ${'★'.repeat(r.lv)}`:'自动')+(r.focus?' + 重点':'');
    return `<div class="ct-row${f?' focus':''}" data-id="${d.id}">
      <div class="ct-name"><span class="ic">${E(d.icon)}</span><b>${d.name}</b><small><span class="mst" title="已掌握的级别">${[0,1,2].map(i=>`<i class="${p.mastered[i]?'on':''}">★</i>`).join('')}</span>现在练 ${'★'.repeat(cur)} ${d.levels[cur-1]}${o.n?` · 最近一次答对 ${pct(o.rate)}（${o.n} 题）`:''}</small></div>
      <select class="ct-lv" aria-label="${d.name}的难度"><option value="0"${!v?' selected':''}>自动</option><option value="1"${v===1?' selected':''}>固定 ★</option><option value="2"${v===2?' selected':''}>固定 ★★</option><option value="3"${v===3?' selected':''}>固定 ★★★</option></select>
      <label class="ct-f"><input type="checkbox" class="ct-focus"${f?' checked':''}>重点</label>
      <button type="button" class="ct-go">练一练</button>
      <p class="ct-rec${same?'':' diff'}">推荐：<b>${recTxt}</b>（${r.why}）${same?' ✓':'<button type="button" class="ct-apply">照推荐改</button>'}<br>生活里练：${d.life}</p>
    </div>`}).join('');
  const redraw=()=>{saveS();TODAY=null;drawAllCourse();if(!$('#home').hidden)drawHome()};
  box.querySelectorAll('.ct-row').forEach(row=>{
    const id=row.dataset.id;
    row.querySelector('.ct-lv').addEventListener('change',e=>{setLv(id,+e.target.value);redraw();toast('已调整：'+DMAP[id].name)});
    row.querySelector('.ct-focus').addEventListener('change',e=>{setFocus(id,e.target.checked);redraw()});
    row.querySelector('.ct-go').addEventListener('click',()=>{$('#repWrap').hidden=true;closePanel();audio();startDomain(id)});
    const ap=row.querySelector('.ct-apply');if(ap)ap.addEventListener('click',()=>{const r=recFor(id);setLv(id,r.lv);setFocus(id,r.focus);redraw()});
  });
}
function drawAllCourse(){drawCourse($('#ctable'));const rc=$('#repCt');if(rc&&!$('#repWrap').hidden)drawCourse(rc)}
$('#ctRec').addEventListener('click',()=>{DOMAINS.forEach(d=>{const r=recFor(d.id);setLv(d.id,r.lv);setFocus(d.id,r.focus)});saveS();TODAY=null;drawAllCourse();toast('已按推荐设置好')});
$('#ctAll').addEventListener('change',e=>{if(e.target.value==='')return;const v=+e.target.value;DOMAINS.forEach(d=>setLv(d.id,v));e.target.value='';saveS();drawAllCourse();toast(v?`全部固定为 ${'★'.repeat(v)}`:'全部改为自动')});
let greeted=false,homeGuard=0;
function greet(){
  if($('#home').hidden)return;greeted=true;
  const st=nextStory(),r=resumeFor(st.id),n=kid();
  $('#heroBear').classList.remove('wiggle');void $('#heroBear').offsetWidth;$('#heroBear').classList.add('wiggle');
  say(r?`${n?n+'，':''}我们接着玩${st.title}吧！点一点它！`:`${n?n+'，':''}${st.go||'今天和小熊去'+st.title+'吧'}！点一点它！`);
}
$('#heroBear').addEventListener('click',()=>{audio();greet()});

/* ================= 交互基础：拖动（带吸附）/ 先点再点 ================= */
let SEL=null;
function clearSel(){if(SEL){SEL.el.classList.remove('sel');SEL=null}}
function goHome(el){el.style.transition='transform .28s ease';el.style.transform='';setTimeout(()=>{el.style.transition=''},300)}
function hitTarget(cfg,x,y){
  let best=null,bd=1e9;
  cfg.targets().forEach(t=>{const r=t.getBoundingClientRect(),M=38;
    if(x>r.left-M&&x<r.right+M&&y>r.top-M&&y<r.bottom+M){const d=Math.hypot(x-(r.left+r.width/2),y-(r.top+r.height/2));if(d<bd){bd=d;best=t}}});
  return best;
}
function markOver(cfg,t){cfg.targets().forEach(x=>x.classList.toggle('over',x===t))}
function resolveDrop(el,t,cfg,x,y){
  markOver(cfg,null);
  if(!t){goHome(el);if(!cfg.free)noteEmptyDrop();return}
  const r=cfg.drop(el,t,x,y);
  if(r==='ok'){el.style.transition='';el.style.transform='';if(!cfg.free&&G)G.ptaps=0}
  else{goHome(el);if(r==='no'&&cfg.onWrong)cfg.onWrong(el,t)}
}
/* ---------- 版本 31（ENG-071，和 072、066 共用）：拖拽容错，所有拖的玩法一样 ----------
   ① 经过即记住：拖动中经过的最后一个目标，拖过头在空白处松手也算放到它上面（离开太远或拖回起点就不算）；
   ② 停留锁定：手指在一个目标上停约 0.2 秒不动，自动放上去，不用等松手；
   ③ 就近吸附：上面都没有时，松手点离哪个目标近（目标短边的 0.75 倍、至少 72px 以内）就算哪个；
   ④ 靠近发光：会放到哪个目标，那个目标就亮起来（.over）；
   ⑤ 没放到任何目标：弹回原处，不算错、不播答错音（resolveDrop）。贴纸册（cfg.free）不用这些。 */
const DRAG_TOL={margin:38,dwell:200,still:8,snap:72};
/* 版本 40（ENG-107）：手机竖屏、而且这一站有两个以上要放的地方时，必须落在那位身上。
   缝里松手弹回，不记住刚经过的那位，也不往旁边吸。只包这些站。iPad、横屏、只剩一个目标，仍用上面那套。全局容错不改。
   版本 46（ENG-112）：这一圈再向外 16 像素。只沾到一位才算；两圈叠在一起的正中仍弹回。
   版本 47（ENG-112）：手机上按拖着的那张图的中心算，不按指尖。图盖住谁，就算放到谁。 */
const TIGHT_DROP='.gseat,.gbed,.qmom,.qpen,.qh-mom,.qspot,.qhm,.pspot';
const TIGHT_PAD=16;
function tightDropNow(getTargets){
  if(!matchMedia('(orientation:portrait) and (max-width:600px)').matches)return false;
  const list=getTargets(),first=list[0];
  return list.length>=2&&!!(first&&first.matches&&first.matches(TIGHT_DROP));
}
function dragPicker(getTargets,onDwell){
  if(tightDropNow(getTargets)){
    let dwT=0,dwX=0,dwY=0,dwOn=null;
    const raw=(r,x,y)=>x>=r.left&&x<r.right&&y>=r.top&&y<r.bottom;
    const padded=(r,x,y)=>x>=r.left-TIGHT_PAD&&x<r.right+TIGHT_PAD&&y>=r.top-TIGHT_PAD&&y<r.bottom+TIGHT_PAD;
    const dist=(r,x,y)=>Math.hypot(x-(r.left+r.width/2),y-(r.top+r.height/2));
    const direct=(x,y)=>{
      const list=getTargets();let onBody=null,bd=1e9;
      list.forEach(t=>{const r=t.getBoundingClientRect();if(!raw(r,x,y))return;const d=dist(r,x,y);if(d<bd){bd=d;onBody=t}});
      if(onBody)return onBody;
      const near=list.filter(t=>padded(t.getBoundingClientRect(),x,y));
      return near.length===1?near[0]:null;
    };
    const stop=()=>{clearTimeout(dwT);dwOn=null};
    return{
      move(x,y){
        const d=direct(x,y);
        if(onDwell){
          if(!(d&&d===dwOn&&Math.hypot(x-dwX,y-dwY)<=DRAG_TOL.still)){clearTimeout(dwT);dwOn=d;dwX=x;dwY=y;if(d)dwT=setTimeout(()=>{if(dwOn===d&&d.isConnected){dwOn=null;onDwell(d,dwX,dwY)}},DRAG_TOL.dwell)}
        }
        return d;
      },
      end(x,y){stop();return direct(x,y)},
      reset(){stop()},
      cancel(){stop()},
      useCenter:true
    };
  }
  let last=null,dwT=0,dwX=0,dwY=0,dwOn=null;
  const inside=(r,x,y,M)=>x>r.left-M&&x<r.right+M&&y>r.top-M&&y<r.bottom+M;
  const dist=(r,x,y)=>Math.hypot(x-(r.left+r.width/2),y-(r.top+r.height/2));
  const direct=(x,y)=>{let best=null,bd=1e9;getTargets().forEach(t=>{const r=t.getBoundingClientRect();if(inside(r,x,y,DRAG_TOL.margin)){const d=dist(r,x,y);if(d<bd){bd=d;best=t}}});return best};
  const nearest=(x,y)=>{let best=null,bd=1e9;getTargets().forEach(t=>{const r=t.getBoundingClientRect(),lim=Math.max(DRAG_TOL.snap,Math.min(r.width,r.height)*.75);
    const d=Math.hypot(Math.max(r.left-x,0,x-r.right),Math.max(r.top-y,0,y-r.bottom));if(d<=lim&&d<bd){bd=d;best=t}});return best};
  const keepLast=(x,y)=>{if(!last||!last.isConnected||!getTargets().includes(last)){last=null;return null}const r=last.getBoundingClientRect();if(dist(r,x,y)>Math.max(r.width,r.height)*1.6+80)last=null;return last};
  const stopDwell=()=>{clearTimeout(dwT);dwOn=null};
  return{
    move(x,y){
      const d=direct(x,y);if(d)last=d;
      if(onDwell){
        if(!(d&&d===dwOn&&Math.hypot(x-dwX,y-dwY)<=DRAG_TOL.still)){clearTimeout(dwT);dwOn=d;dwX=x;dwY=y;if(d)dwT=setTimeout(()=>{if(dwOn===d&&d.isConnected){dwOn=null;onDwell(d,dwX,dwY)}},DRAG_TOL.dwell)}
      }
      return d||keepLast(x,y)||nearest(x,y);
    },
    end(x,y){stopDwell();return direct(x,y)||keepLast(x,y)||nearest(x,y)},
    reset(){stopDwell();last=null},
    cancel(){stopDwell();last=null}
  };
}
// 版本 31（ENG-025）：拖贴纸时，贴纸墙和托盘只在拖动期间不裁切、拖的那一边浮在上面，贴纸不会「跑到墙后面」（不用 :has，老 iPad 也行）
function bookDrag(el,on){const bk=$('#book'),up=el.closest('.book-tray-wrap,.book-scene');if(bk)bk.classList.toggle('st-drag',on);document.querySelectorAll('#book .st-up').forEach(x=>x.classList.remove('st-up'));if(on&&up)up.classList.add('st-up')}
function dragSpot(el,e,pk){
  if(!(pk&&pk.useCenter))return {x:e.clientX,y:e.clientY};
  const r=el.getBoundingClientRect();
  return {x:r.left+r.width/2,y:r.top+r.height/2};
}
function bindDrag(el,cfg){
  let sx=0,sy=0,pid=null,moved=false,pk=null;
  el.addEventListener('pointerdown',e=>{if((locked&&!cfg.free)||el.classList.contains('placed'))return;e.preventDefault();pid=e.pointerId;sx=e.clientX;sy=e.clientY;moved=false;
    pk=cfg.free?null:dragPicker(cfg.targets,(t,x,y)=>{   // 停留锁定：手指还按着，就替它放下
      if(pid===null||!moved)return;const id=pid;pid=null;try{el.releasePointerCapture(id)}catch(_){}
      el.classList.remove('dragging');pk=null;resolveDrop(el,t,cfg,x,y)});
    try{el.setPointerCapture(pid)}catch(_){}});
  el.addEventListener('pointermove',e=>{
    if(e.pointerId!==pid)return;const dx=e.clientX-sx,dy=e.clientY-sy;
    if(!moved&&Math.hypot(dx,dy)<8)return;
    if(!moved){moved=true;clearSel();el.classList.add('dragging');el.style.transition='none';if(cfg.free)bookDrag(el,true)}
    el.style.transform=`translate(${dx}px,${dy}px) scale(1.12)`;
    const spot=dragSpot(el,e,pk);
    if(pk){if(Math.hypot(dx,dy)<40)pk.reset();markOver(cfg,pk.move(spot.x,spot.y))}else markOver(cfg,hitTarget(cfg,e.clientX,e.clientY));
  });
  const end=e=>{
    if(e.pointerId!==pid)return;pid=null;
    if(!moved){ // 轻点：选中它，再点目标
      if(pk){pk.cancel();pk=null}
      if((locked&&!cfg.free)||el.classList.contains('placed'))return;
      if(!cfg.free)noteTapOnPiece();
      if(SEL&&SEL.el===el){clearSel();return}
      clearSel();SEL={el,cfg};el.classList.add('sel');sPop();return;
    }
    const spot=dragSpot(el,e,pk);
    el.classList.remove('dragging');if(cfg.free)bookDrag(el,false);const t=pk?pk.end(spot.x,spot.y):hitTarget(cfg,e.clientX,e.clientY);pk=null;
    resolveDrop(el,t,cfg,spot.x,spot.y);
  };
  el.addEventListener('pointerup',end);
  el.addEventListener('pointercancel',e=>{if(e.pointerId!==pid)return;pid=null;if(pk){pk.cancel();pk=null}el.classList.remove('dragging');if(cfg.free)bookDrag(el,false);markOver(cfg,null);goHome(el)});
}
function bindTarget(t,cfg){t.addEventListener('click',e=>{if(!SEL||SEL.cfg!==cfg||(locked&&!cfg.free))return;if(e.target.closest&&e.target.closest('.dz,.book-st')===SEL.el)return;const el=SEL.el;clearSel();resolveDrop(el,t,cfg,e.clientX,e.clientY)})}
function mkApi(box){
  let lastRetry=0;
  return{
    good(w){bell(1568,0,.35,.08);bell(2093,.06,.3,.05);echoDrag(w)},   // 版本 44（ENG-108）：每放对一样都说这个词，说完停一下（版本 34 是只说第一次）
    wrong(t,key,text){
      G.miss++;sSoft();bear('think');bearSay('再想一想～',1600);
      if(t){t.classList.remove('shake');void t.offsetWidth;t.classList.add('shake')}
      const n=Date.now();if(key||n-lastRetry>2500){lastRetry=n;speak(key||'retry',text||'再看看哦')}
      if(G.miss>=2&&G.hint)G.hint();
    },
    done(el,clean){winRound(el||box,clean)}
  };
}
function bindSet(box,cfg,sel,tsel){box.querySelectorAll(sel).forEach(el=>bindDrag(el,cfg));box.querySelectorAll(tsel).forEach(t=>bindTarget(t,cfg));if(box.id==='choices'||box.closest('#choices'))G.tcfg=cfg}   // 版本 35：记下能放的地方（提示亮哪里）
const hintOn=(...els)=>els.forEach(e=>e&&e.classList.add('hint'));

/* ================= 新玩法 ================= */
const CNT={1:'一',2:'二',3:'三',4:'四',5:'五'};
// 分进篮子
const basketSVG=()=>`<svg viewBox="0 0 200 120" class="bk-svg" aria-hidden="true"><ellipse ${AOL} cx="100" cy="18" rx="94" ry="14" fill="#7A5A44"/><path ${AOL} d="M6 18 Q100 40 194 18 L178 108 Q100 124 22 108 Z" fill="#E3A93B"/><path d="M14 46 Q100 66 186 46 M19 72 Q100 92 181 72 M22 96 Q100 114 178 96" fill="none" stroke="#B9813A" stroke-width="3"/><path d="M44 28 L50 114 M76 32 L78 119 M124 32 L122 119 M156 28 L150 114" fill="none" stroke="#B9813A" stroke-width="3"/><path d="M6 18 Q100 40 194 18" fill="none" stroke="${AO}" stroke-width="9" stroke-linecap="round"/><path d="M6 18 Q100 40 194 18" fill="none" stroke="#C98E3A" stroke-width="5" stroke-linecap="round"/></svg>`;
function mSort(kind){return ()=>{
  let bins,items,key,ask,speech;
  if(kind==='cat2'){
    const [a,b]=shuffle(CATS);
    bins=[{g:'0',label:`${E(a.items[0])}<span class="tx">${a.n}</span>`},{g:'1',label:`${E(b.items[0])}<span class="tx">${b.n}</span>`}];
    items=shuffle(shuffle(a.items.slice(1)).slice(0,3).map(e=>({g:'0',html:E(e),w:wE(e)})).concat(shuffle(b.items.slice(1)).slice(0,3).map(e=>({g:'1',html:E(e),w:wE(e)}))));
    key='m_sort_cat';ask='分一分，放进对的篮子';speech=`把${a.n}和${b.n}分一分，放进对的篮子里。`;
  }else{
    const cols=shuffle(COLORS).slice(0,kind==='color3'?3:2);
    bins=cols.map((c,i)=>({g:String(i),label:`<span class="swatch" style="background:${c.c}"></span><span class="tx">${c.n}</span>`,c:c.c}));
    items=[];cols.forEach((c,i)=>shuffle(SHAPES).slice(0,2).forEach(s=>items.push({g:String(i),html:shapeSVG(s.k,c.c),w:wC(c.n)})));items=shuffle(items);
    key='m_sort_color';ask='一样颜色的放一起';speech='把一样颜色的放进同一个篮子里。';
  }
  return{mech:'sort-'+kind,key,ask,speech,mount(box,api){
    // 版本 31（ENG-072、093 第 9 条）：画成真的篮子（暖暖绘本），篮子前面挂一张大类别图（约篮子宽度的一半）；放进去的东西落在篮子里
    box.innerHTML=`<div class="mech"><div class="bins n${bins.length}">${bins.map(b=>`<div class="bin basket" data-g="${b.g}"><div class="bin-in"></div><div class="bk-body">${basketSVG()}<i class="bk-str" aria-hidden="true"></i><div class="bin-lab">${b.label}</div></div></div>`).join('')}</div><div class="tray">${items.map(it=>`<div class="piece dz" data-g="${it.g}" data-w="${it.w||''}">${it.html}</div>`).join('')}</div></div>`;
    const cfg={targets:()=>[...box.querySelectorAll('.bin')],onWrong:(el,t)=>api.wrong(t),
      drop:(el,t)=>{if(el.dataset.g!==t.dataset.g)return 'no';t.querySelector('.bin-in').appendChild(el);el.classList.add('placed');el.classList.remove('hint');api.good(el.dataset.w);if(!box.querySelector('.tray .piece'))api.done(box);return 'ok'}};
    bindSet(box,cfg,'.piece','.bin');
    return()=>{const p=box.querySelector('.tray .piece');if(p)hintOn(p,box.querySelector(`.bin[data-g="${p.dataset.g}"]`))};
  }};
}}
// 排排队
function mOrder(n,desc){return ()=>{
  const th=rand(SIZE_THINGS),SZ=n===3?[48,72,108]:[32,48,72,108],word=desc?'从大到小':'从小到大';
  const items=shuffle(SZ.map((p,r)=>({p,r})));const want=i=>desc?n-1-i:i;
  return{mech:'order'+n+(desc?'d':''),key:desc?'m_order_down':'m_order_up',ask:`${word}排好队`,speech:`把${th.n}${word}排好队。`,mount(box,api){
    box.innerHTML=`<div class="mech ord${n}${n===3?' sil':' steps'}"><div class="slots">${SZ.map((_,i)=>`<div class="slotx" data-i="${i}" style="--st:${(desc?n-1-i:i)+1}">${n===3?`<span class="ord-sil" aria-hidden="true">${E(th.e,SZR(th,SZ[want(i)],SZ[0]))}</span>`:''}</div>`).join('')}</div><div class="tray">${items.map(x=>`<div class="piece dz bare" data-r="${x.r}">${E(th.e,SZR(th,x.p,SZ[0]))}</div>`).join('')}</div></div>`;
    const cfg={targets:()=>[...box.querySelectorAll('.slotx:not(.full)')],onWrong:(el,t)=>api.wrong(t,'retry','再比一比哦'),
      drop:(el,t)=>{if(+el.dataset.r!==want(+t.dataset.i))return 'no';t.appendChild(el);t.classList.add('full');el.classList.add('placed');el.classList.remove('hint');api.good(+el.dataset.r===0?'small':+el.dataset.r===n-1?'big':'');if(!box.querySelector('.tray .piece'))api.done(box);return 'ok'}};
    bindSet(box,cfg,'.piece','.slotx');   // 版本 35（ENG-093 第 5 条）：★ 空位里画一样大的淡淡轮廓；★★/★★★ 空位一样大，下面画台阶只提示方向；「小 ➜ 大」不再显示
    return()=>{const s=box.querySelector('.slotx:not(.full)');if(s)hintOn(s,box.querySelector(`.tray .piece[data-r="${want(+s.dataset.i)}"]`))};
  }};
}}
// 穿珠子
function mBeads(unitArg,gaps,extra){return ()=>{
  const unit=typeof unitArg==='function'?unitArg():unitArg,cols=shuffle(COLORS),L=8,seq=[];
  for(let i=0;i<L;i++)seq.push(unit[i%unit.length]);
  const gp=shuffle([...Array(L).keys()].filter(i=>i>=unit.length)).slice(0,gaps);
  const tray=shuffle(gp.map(i=>seq[i]).concat([...Array(extra)].map(()=>ri(Math.min(4,unit.length+1)))));
  return{mech:'beads',key:'m_beads',ask:'把珠子穿到空的地方',speech:'找找规律，把珠子穿到空的地方。',mount(box,api){
    box.innerHTML=`<div class="mech"><div class="necklace">${seq.map((c,i)=>gp.includes(i)?`<div class="gap" data-c="${c}"></div>`:`<div class="bead" style="background:${cols[c].c}"></div>`).join('')}</div><div class="tray">${tray.map(c=>`<div class="piece dz beadp" data-c="${c}"><span class="dot" style="background:${cols[c].c}"></span></div>`).join('')}</div></div>`;
    const cfg={targets:()=>[...box.querySelectorAll('.gap:not(.full)')],onWrong:(el,t)=>api.wrong(t),
      drop:(el,t)=>{if(el.dataset.c!==t.dataset.c)return 'no';t.appendChild(el);t.classList.add('full');el.classList.add('placed');el.classList.remove('hint');api.good(wC(cols[+el.dataset.c].c));if(!box.querySelector('.gap:not(.full)'))api.done(box);return 'ok'}};
    bindSet(box,cfg,'.piece','.gap');
    return()=>{const g=box.querySelector('.gap:not(.full)');if(g)hintOn(g,box.querySelector(`.tray .piece[data-c="${g.dataset.c}"]`))};
  }};
}}
// 形状塞洞 / 影子配对（同一套：把东西放到它的“家”）
function mHome(kind,n){return ()=>{
  const isShadow=kind==='shadow';
  const set=isShadow?shuffle(ANIMALS).slice(0,n):shuffle(SHAPES).slice(0,n),c=rand(COLORS).c,pcs=shuffle(set);
  const id=x=>isShadow?x.e:x.k;
  const homeHTML=x=>isShadow?E(x.e,'','filter:brightness(0);opacity:.55'):shapeSVG(x.k,0,true);
  const pieceHTML=x=>isShadow?E(x.e):shapeSVG(x.k,c);
  return{mech:kind,key:isShadow?'m_shadow':'m_holes',ask:isShadow?'送小动物回到影子上':'把形状放回家',speech:isShadow?'把小动物送到它的影子上。':'把每个形状放回它的家。',mount(box,api){
    box.innerHTML=`<div class="mech"><div class="homes n${n}">${set.map(x=>`<div class="home" data-k="${id(x)}">${homeHTML(x)}</div>`).join('')}</div><div class="tray">${pcs.map(x=>`<div class="piece dz" data-k="${id(x)}">${pieceHTML(x)}</div>`).join('')}</div></div>`;
    const cfg={targets:()=>[...box.querySelectorAll('.home:not(.full)')],onWrong:(el,t)=>api.wrong(t),
      drop:(el,t)=>{if(el.dataset.k!==t.dataset.k)return 'no';t.appendChild(el);t.classList.add('full');el.classList.add('placed');el.classList.remove('hint');api.good(isShadow?wE(el.dataset.k):wS(el.dataset.k));if(!box.querySelector('.home:not(.full)'))api.done(box);return 'ok'}};
    bindSet(box,cfg,'.piece','.home');
    return()=>{const p=box.querySelector('.tray .piece');if(p)hintOn(p,box.querySelector(`.home[data-k="${p.dataset.k}"]`))};
  }};
}}
// 拼图（暖暖绘本风：#4B3326 描边 + 暖色盘，与 8 大故事完全统一）
const PICS=[
 `<rect width="300" height="300" fill="#F3E6D0"/><path d="M0 205 Q150 185 300 205 V300 H0Z" fill="#9DB98A" stroke="#4B3326" stroke-width="3"/><circle cx="245" cy="56" r="28" fill="#EBB43A" stroke="#4B3326" stroke-width="3"/><rect x="136" y="72" width="22" height="36" rx="4" fill="#9C6B44" stroke="#4B3326" stroke-width="3"/><rect x="62" y="132" width="128" height="96" rx="8" fill="#FBF3E4" stroke="#4B3326" stroke-width="3.5"/><polygon points="46,136 126,68 206,136" fill="#D9573B" stroke="#4B3326" stroke-width="3.5" stroke-linejoin="round"/><rect x="110" y="168" width="32" height="60" rx="4" fill="#B97A4E" stroke="#4B3326" stroke-width="3"/><circle cx="135" cy="198" r="3" fill="#EBB43A"/><rect x="74" y="150" width="26" height="24" rx="4" fill="#CFE0EA" stroke="#4B3326" stroke-width="2.8"/><rect x="152" y="150" width="26" height="24" rx="4" fill="#CFE0EA" stroke="#4B3326" stroke-width="2.8"/><rect x="234" y="166" width="16" height="62" rx="4" fill="#9C6B44" stroke="#4B3326" stroke-width="3"/><circle cx="242" cy="146" r="34" fill="#8FAE83" stroke="#4B3326" stroke-width="3.2"/><circle cx="228" cy="136" r="5" fill="#D9573B"/><circle cx="254" cy="152" r="5" fill="#D9573B"/>`,
 `<rect width="300" height="300" fill="#9CC0D6"/><path d="M0 245 Q150 232 300 245 V300 H0Z" fill="#EBCB8F" stroke="#4B3326" stroke-width="3"/><path d="M36 270 Q24 230 44 196 Q58 230 50 270Z" fill="#8FAE83" stroke="#4B3326" stroke-width="3" stroke-linejoin="round"/><path d="M256 270 Q242 222 264 186 Q278 222 270 270Z" fill="#8FAE83" stroke="#4B3326" stroke-width="3" stroke-linejoin="round"/><polygon points="72,150 24,108 24,192" fill="#D9573B" stroke="#4B3326" stroke-width="3.2" stroke-linejoin="round"/><path d="M126 98 Q158 72 174 102Z" fill="#EBB43A" stroke="#4B3326" stroke-width="3" stroke-linejoin="round"/><ellipse cx="152" cy="150" rx="84" ry="54" fill="#D9573B" stroke="#4B3326" stroke-width="3.5"/><path d="M124 98 Q138 150 124 202 M146 96 Q158 150 146 204" fill="none" stroke="#FBF3E4" stroke-width="10" stroke-linecap="round"/><circle cx="196" cy="138" r="6" fill="#4B3326"/><circle cx="188" cy="154" r="6" fill="#E88C7A" opacity=".6"/><circle cx="240" cy="72" r="10" fill="#FBF3E4" fill-opacity=".6" stroke="#4B3326" stroke-width="2.8"/><circle cx="258" cy="42" r="6.5" fill="#FBF3E4" fill-opacity=".6" stroke="#4B3326" stroke-width="2.4"/>`,
 `<rect width="300" height="300" fill="#D3E6EE"/><circle cx="58" cy="58" r="26" fill="#EBB43A" stroke="#4B3326" stroke-width="3"/><path d="M0 198 Q100 162 200 192 T300 186 V210 H0Z" fill="#B7CFA6" stroke="#4B3326" stroke-width="2.6"/><rect y="202" width="300" height="98" fill="#9E9589" stroke="#4B3326" stroke-width="3"/><rect x="22" y="248" width="48" height="8" rx="4" fill="#FBF3E4"/><rect x="126" y="248" width="48" height="8" rx="4" fill="#FBF3E4"/><rect x="230" y="248" width="48" height="8" rx="4" fill="#FBF3E4"/><path d="M52 154 H248 Q260 154 260 168 V204 Q260 212 248 212 H52 Q40 212 40 204 V168 Q40 154 52 154Z" fill="#6F9CC8" stroke="#4B3326" stroke-width="3.5"/><path d="M88 154 L112 110 H188 L214 154 Z" fill="#6F9CC8" stroke="#4B3326" stroke-width="3.5" stroke-linejoin="round"/><path d="M108 150 L124 120 H148 V150 Z M158 150 V120 H182 L198 150 Z" fill="#CFE0EA" stroke="#4B3326" stroke-width="2.6" stroke-linejoin="round"/><circle cx="96" cy="212" r="24" fill="#6B4A36" stroke="#4B3326" stroke-width="3.2"/><circle cx="204" cy="212" r="24" fill="#6B4A36" stroke="#4B3326" stroke-width="3.2"/><circle cx="96" cy="212" r="9" fill="#FBF3E4"/><circle cx="204" cy="212" r="9" fill="#FBF3E4"/>`,
 `<rect width="300" height="300" fill="#FBF3E4"/><path d="M0 232 Q150 214 300 232 V300 H0Z" fill="#8FAE83" stroke="#4B3326" stroke-width="3"/><rect x="142" y="148" width="14" height="104" rx="5" fill="#6E9466" stroke="#4B3326" stroke-width="3"/><ellipse cx="118" cy="208" rx="26" ry="12" transform="rotate(-14 118 208)" fill="#8FAE83" stroke="#4B3326" stroke-width="3"/><ellipse cx="178" cy="190" rx="26" ry="12" transform="rotate(14 178 190)" fill="#8FAE83" stroke="#4B3326" stroke-width="3"/>${[...Array(10).keys()].map(i=>`<ellipse cx="150" cy="64" rx="14" ry="28" transform="rotate(${i*36} 150 120)" fill="#EBB43A" stroke="#4B3326" stroke-width="3"/>`).join('')}<circle cx="150" cy="120" r="32" fill="#9C6B44" stroke="#4B3326" stroke-width="3.5"/><circle cx="140" cy="112" r="3.5" fill="#FBF3E4"/><circle cx="160" cy="114" r="3.5" fill="#FBF3E4"/><circle cx="148" cy="128" r="3.5" fill="#FBF3E4"/><ellipse cx="234" cy="60" rx="18" ry="14" fill="#E58A9A" stroke="#4B3326" stroke-width="2.8"/><ellipse cx="262" cy="60" rx="18" ry="14" fill="#E58A9A" stroke="#4B3326" stroke-width="2.8"/><rect x="245" y="48" width="6" height="26" rx="3" fill="#4B3326"/>`
];
function mPuzzle(cols,rows){return ()=>{
  const pic=rand(PICS),N=cols*rows,w=300/cols,h=300/rows;
  const piece=i=>{const c=i%cols,r=Math.floor(i/cols);return `<svg viewBox="${c*w} ${r*h} ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">${pic}</svg>`};
  return{mech:'puzzle'+N,key:'m_puzzle',ask:'把拼图拼好',speech:'把拼图拼好吧。',mount(box,api){
    box.innerHTML=`<div class="mech pzm" style="--cols:${cols};--rows:${rows}"><div class="pz"><div class="pz-ghost"><svg viewBox="0 0 300 300" aria-hidden="true">${pic}</svg></div>${[...Array(N).keys()].map(i=>`<div class="pz-slot" data-i="${i}"></div>`).join('')}</div><div class="tray">${shuffle([...Array(N).keys()]).map(i=>`<div class="piece dz pz-piece" data-i="${i}">${piece(i)}</div>`).join('')}</div></div>`;
    const cfg={targets:()=>[...box.querySelectorAll('.pz-slot:not(.full)')],onWrong:(el,t)=>api.wrong(t),
      drop:(el,t)=>{if(el.dataset.i!==t.dataset.i)return 'no';t.appendChild(el);t.classList.add('full');el.classList.add('placed');el.classList.remove('hint');api.good();if(!box.querySelector('.pz-slot:not(.full)'))api.done(box);return 'ok'}};
    bindSet(box,cfg,'.piece','.pz-slot');
    return()=>{const p=box.querySelector('.tray .piece');if(p)hintOn(p,box.querySelector(`.pz-slot[data-i="${p.dataset.i}"]`))};
  }};
}}
// 点一点，数一数
function mTap(lo,hi){return ()=>{
  const th=rand(COUNT_THINGS),k=lo+ri(hi-lo+1);
  return{mech:'tap',key:'m_tap',ask:`点一点，数一数${th.n}`,speech:`点一点，数一数，有几个${th.n}？`,mount(box,api){
    box.innerHTML=`<div class="mech"><div class="tapline">${[...Array(k)].map(()=>`<button type="button" class="tapit">${E(th.e)}<b class="num" hidden></b></button>`).join('')}</div><div class="tapcount" aria-live="polite"></div></div>`;
    let c=0;
    box.querySelectorAll('.tapit').forEach(b=>b.addEventListener('click',()=>{
      if(locked||b.classList.contains('done'))return;
      c++;b.classList.add('done');const nb=b.querySelector('.num');nb.textContent=c;nb.hidden=false;
      bell(523.25*Math.pow(1.122,c),0,.4,.12);speak('n'+c,CNT[c]);
      if(c===k){const my=token;setTimeout(()=>{if(my!==token)return;box.querySelector('.tapcount').textContent=`一共 ${k} 个！`;say(`一共有${NUM[k]}个${th.n}！`);echoWord(wN(k),{enOnly:true,afterSpeech:true});setTimeout(()=>{if(my===token)api.done(box,true)},1600)},650)}
    }));
    return()=>{const b=box.querySelector('.tapit:not(.done)');if(b)hintOn(b)};
  }};
}}
// 分一分（一一对应）
function mShare(lo,hi,extra){return ()=>{
  const k=lo+ri(hi-lo+1);
  return{mech:'share',key:'m_share',ask:'每只小兔分一根胡萝卜',speech:'每只小兔子分一根胡萝卜。',mount(box,api){
    box.innerHTML=`<div class="mech"><div class="share-row">${[...Array(k)].map((_,i)=>`<div class="friend">${E('🐰')}<div class="plate2" data-i="${i}"></div></div>`).join('')}</div><div class="tray">${[...Array(k+extra)].map(()=>`<div class="piece dz">${E('🥕')}</div>`).join('')}</div></div>`;
    const cfg={targets:()=>[...box.querySelectorAll('.plate2')],
      onWrong:(el,t)=>api.wrong(t,'m_have','它已经有啦，给别的小兔吧。'),
      drop:(el,t)=>{if(t.classList.contains('full'))return 'no';t.appendChild(el);t.classList.add('full');el.classList.add('placed');el.classList.remove('hint');api.good('carrot');
        t.parentElement.querySelector('.emo').classList.add('yay');if(!box.querySelector('.plate2:not(.full)'))api.done(box);return 'ok'}};
    bindSet(box,cfg,'.piece','.plate2');
    return()=>hintOn(box.querySelector('.plate2:not(.full)'),box.querySelector('.tray .piece'));
  }};
}}
// 翻牌配对
function mFlip(pairs,peek){return ()=>{
  const its=shuffle(ANIMALS).slice(0,pairs),cards=shuffle(its.concat(its));
  return{mech:'flip',key:'m_flip',ask:peek?'先看一看，再翻开找一样的':'翻开卡片，找一样的',speech:peek?'先看一看，记住它们在哪里，再翻开找出一样的两张。':'翻开卡片，找出一样的两张。',mount(box,api){
    box.innerHTML=`<div class="mech"><div class="flipgrid" style="--fc:${pairs===3?3:4}">${cards.map(a=>`<button type="button" class="fcard${peek?' up':''}" data-e="${a.e}"><span class="f-back"></span><span class="f-front">${E(a.e)}</span></button>`).join('')}</div></div>`;
    let open=[],matched=0,miss=0,busy=!!peek;const my=token;
    if(peek)setTimeout(()=>{if(my!==token)return;box.querySelectorAll('.fcard').forEach(b=>b.classList.remove('up'));setTimeout(()=>busy=false,150)},peek);
    box.querySelectorAll('.fcard').forEach(b=>b.addEventListener('click',()=>{
      if(busy||locked||b.classList.contains('up'))return;
      b.classList.add('up');sPop();open.push(b);
      if(open.length<2)return;
      busy=true;const [x,y]=open;open=[];
      if(x.dataset.e===y.dataset.e){
        setTimeout(()=>{x.classList.add('got');y.classList.add('got');api.good(wE(x.dataset.e));matched++;busy=false;if(matched===pairs)api.done(box,miss<=pairs-1)},350);
      }else{
        miss++;setTimeout(()=>{x.classList.remove('up');y.classList.remove('up');busy=false;if(miss===3)speak('retry','再看看哦')},950);
      }
    }));
    return null;
  }};
}}
// 喂小动物
function mFeed(kind){return ()=>{
  let eater,bubble,opts,okv,key,ask,speech;
  if(kind==='food'){const [t,...r]=shuffle(FOOD);eater=t.a;bubble=E('❤️');opts=shuffle([t].concat(r.slice(0,2))).map(x=>({e:x.f,ok:x===t}));key='m_feed';ask=`喂${t.n}吃最爱的东西`;speech=`${t.n}饿了，把它最爱吃的东西喂给它吧。`}
  else{const [t,...r]=shuffle(USE);eater='🐻';bubble=E(t.c);opts=shuffle([t].concat(r.slice(0,2))).map(x=>({e:x.a,ok:x===t}));key='q_'+t.a;ask=t.q;speech=t.q+'拿给小熊吧。'}
  return{mech:'feed-'+kind,key,ask,speech,mount(box,api){
    box.innerHTML=`<div class="mech feed"><div class="eater">${E(eater)}<span class="bubble">${bubble}</span></div><div class="tray">${opts.map(o=>`<div class="piece dz" data-ok="${o.ok?1:0}" data-w="${o.ok?wE(o.e):''}">${E(o.e)}</div>`).join('')}</div></div>`;
    const eat=box.querySelector('.eater');
    const cfg={targets:()=>[eat],onWrong:(el,t)=>api.wrong(t,'retry','不是这个哦，再想一想'),
      drop:(el)=>{if(el.dataset.ok!=='1')return 'no';el.classList.add('placed','eaten');eat.classList.add('chomp');bell(392,0,.2,.12);bell(523,.12,.3,.12);echoWord(el.dataset.w);setTimeout(()=>api.done(eat),500);return 'ok'}};
    bindSet(box,cfg,'.piece','.eater');
    return()=>hintOn(box.querySelector('.piece[data-ok="1"]'),eat);
  }};
}}
let roundCleanup=null;
function clearRoundCleanup(){if(roundCleanup){roundCleanup();roundCleanup=null}}

// 连线
function mConnect(kind){return ()=>{
  const pool=kind==='food'?FOOD.map(x=>({l:x.a,r:x.f})):GROW.map(x=>({l:x.c,r:x.a}));
  const ps=shuffle(pool).slice(0,3),right=shuffle(ps);
  return{mech:'conn-'+kind,key:kind==='food'?'m_conn_food':'m_conn_grow',ask:'连一连',speech:kind==='food'?'把小动物和它爱吃的东西连起来。':'把它们和长大以后的样子连起来。',mount(box,api){
    box.innerHTML=`<div class="mech"><div class="conn"><svg class="lines" aria-hidden="true"></svg><div class="ccol">${ps.map((p,i)=>`<button type="button" class="cnode L" data-i="${i}">${E(p.l)}</button>`).join('')}</div><div class="ccol">${right.map(p=>`<button type="button" class="cnode R" data-i="${ps.indexOf(p)}" data-w="${wE(p.r)}">${E(p.r)}</button>`).join('')}</div></div></div>`;
    // 版本 31（ENG-071）：两边都能当起点（从右往左拖也算）；拖拽容错和其他拖的玩法共用 dragPicker（经过即记住、停 0.2 秒锁定、就近吸附、靠近发光、空处松手弹回不算错）
    const wrap=box.querySelector('.conn'),svg=box.querySelector('.lines'),done=[];let tmp=null,from=null;
    const ctr=el=>{const a=wrap.getBoundingClientRect(),r=el.getBoundingClientRect();return[r.left+r.width/2-a.left,r.top+r.height/2-a.top]};
    const redraw=()=>{if(!wrap.isConnected)return;
      svg.innerHTML=done.map(i=>{const[a,b]=ctr(box.querySelector(`.L[data-i="${i}"]`)),[c,d]=ctr(box.querySelector(`.R[data-i="${i}"]`));return `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}" class="ok"/>`}).join('')+(tmp?`<line x1="${tmp[0]}" y1="${tmp[1]}" x2="${tmp[2]}" y2="${tmp[3]}" class="tmp"/>`:'')};
    addEventListener('resize',redraw);
    const other=n=>[...box.querySelectorAll(n.classList.contains('L')?'.R:not(.done)':'.L:not(.done)')];
    const clearOver=()=>box.querySelectorAll('.cnode').forEach(r=>r.classList.remove('over'));
    const tryPair=(a,b)=>{
      const L=a.classList.contains('L')?a:b,R=L===a?b:a;tmp=null;clearOver();
      if(L.dataset.i===R.dataset.i){done.push(L.dataset.i);L.classList.add('done');R.classList.add('done');api.good(R.dataset.w);redraw();if(done.length===ps.length)api.done(wrap)}
      else{redraw();api.wrong(b)}
    };
    const cancelDrag=[];
    box.querySelectorAll('.cnode').forEach(N=>{
      let pid=null,moved=false,sx=0,sy=0,pk=null;
      const stop=()=>{pid=null;pk&&pk.cancel();pk=null;clearOver()};
      cancelDrag.push(()=>{if(pid===null)return;const id=pid;stop();try{N.releasePointerCapture(id)}catch(_){}});
      N.addEventListener('pointerdown',e=>{if(locked||N.classList.contains('done'))return;e.preventDefault();pid=e.pointerId;moved=false;sx=e.clientX;sy=e.clientY;
        pk=dragPicker(()=>other(N),t=>{if(pid===null||!moved)return;const id=pid;stop();try{N.releasePointerCapture(id)}catch(_){}tryPair(N,t)});
        try{N.setPointerCapture(pid)}catch(_){}});
      N.addEventListener('pointermove',e=>{if(e.pointerId!==pid)return;if(!moved&&Math.hypot(e.clientX-sx,e.clientY-sy)<8)return;moved=true;
        const a=wrap.getBoundingClientRect(),[x0,y0]=ctr(N);tmp=[x0,y0,e.clientX-a.left,e.clientY-a.top];redraw();
        if(Math.hypot(e.clientX-sx,e.clientY-sy)<40)pk.reset();const c=pk.move(e.clientX,e.clientY);box.querySelectorAll('.cnode').forEach(r=>r.classList.toggle('over',r===c))});
      N.addEventListener('pointerup',e=>{if(e.pointerId!==pid)return;const t=moved?pk.end(e.clientX,e.clientY):null,wasMoved=moved;stop();
        if(!wasMoved){   // 轻点：先点一边，再点另一边
          if(N.classList.contains('done'))return;
          if(from&&from!==N&&from.classList.contains('L')!==N.classList.contains('L')){const a=from;from=null;a.classList.remove('sel');tryPair(a,N);return}
          box.querySelectorAll('.cnode').forEach(x=>x.classList.remove('sel'));from=N;N.classList.add('sel');sPop();return}
        if(t)tryPair(N,t);else{tmp=null;redraw()}});   // 没连到任何卡片：线弹回，不算错
      N.addEventListener('pointercancel',()=>{stop();tmp=null;redraw()});
    });
    roundCleanup=()=>{removeEventListener('resize',redraw);cancelDrag.forEach(cancel=>cancel())};
    return()=>{const L=box.querySelector('.L:not(.done)');if(L)hintOn(L,box.querySelector(`.R[data-i="${L.dataset.i}"]`))};
  }};
}}
/* ================= 样板故事「小熊的小客人」（版本 23，见文档 13 第 4 节） =================
   同一组三位小客人贯穿 5 站；每站的奖励是故事里的结果，走完整个故事得 1 张贴纸 */
const GUESTS=[{k:'rabbit',e:'🐰',n:'小兔',c:'#E58A9A',cn:'粉色',food:'🥕',sz:0},{k:'cat',e:'🐱',n:'小猫',c:'#6F9CC8',cn:'蓝色',food:'🐟',sz:1},{k:'dog',e:'🐶',n:'小狗',c:'#E3B23B',cn:'黄色',food:'🦴',sz:2}];
const GSZ=[7.4,10.55,15.6];   // 版本 30（ENG-062）：整体高度 1 : 1.5 : 2，原来 8.6 / 10.6 / 12.8 看着差不多高
const gU=k=>`calc(var(--u,11px)*var(--gk,1)*${k})`;   // 版本 31：--gk 让手机竖屏能把小客人整体放大（比例不变）
const gHTML=(g,cls='',extra='',scale=1)=>`<div class="guest ${cls}" data-g="${g.k}" style="--gc:${g.c};animation-delay:${/data-d="(\d)"/.test(extra)?RegExp.$1*.35:0}s"${extra}>${gArt(g,gU(GSZ[g.sz]*scale))}</div>`;
const GK=k=>GUESTS.find(g=>g.k===k);
// 版本 29：「暖暖绘本」画风的小客人和物品（文档 13 第 9 节）。深棕描边，围巾画在身上
const AO='#4B3326',AOL=`stroke="${AO}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`;
const aEyes=(x1,x2,y,r)=>`<g class="eyes" style="transform-origin:${(x1+x2)/2}px ${y}px"><circle cx="${x1}" cy="${y}" r="${r}" fill="${AO}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${AO}"/></g>`;
const aScarf=(c,x1,x2,y,d)=>`<path ${AOL} d="M${x1} ${y} Q60 ${y+12} ${x2} ${y} L${x2} ${y+10} Q60 ${y+22} ${x1} ${y+10} Z" fill="${c}"/><path ${AOL} d="M${x2-14+d} ${y+8} l8 18 l-12 2 z" fill="${c}"/>`;
const GART={
 rabbit:c=>`<ellipse ${AOL} cx="46" cy="40" rx="10" ry="16" fill="#FBF3E4"/><ellipse ${AOL} cx="74" cy="40" rx="10" ry="16" fill="#FBF3E4"/><ellipse cx="46" cy="41" rx="4.5" ry="10" fill="#F2B7A6"/><ellipse cx="74" cy="41" rx="4.5" ry="10" fill="#F2B7A6"/>
  <ellipse ${AOL} cx="60" cy="118" rx="32" ry="20" fill="#FBF3E4"/><circle ${AOL} cx="60" cy="74" r="28" fill="#FBF3E4"/>${aScarf(c,36,84,96,0)}
  ${aEyes(50,70,72,3.4)}<path d="M57 80 h6 l-3 3z" fill="#E58A9A"/><path d="M55 86 Q60 90 65 86" fill="none" stroke="${AO}" stroke-width="2" stroke-linecap="round"/><circle cx="43" cy="82" r="4.5" fill="#E88C7A" opacity=".5"/><circle cx="77" cy="82" r="4.5" fill="#E88C7A" opacity=".5"/>`,
 cat:c=>`<path ${AOL} d="M34 54 L38 18 L62 40 Z" fill="#E9A15B"/><path ${AOL} d="M86 54 L82 18 L58 40 Z" fill="#E9A15B"/><path d="M40 44 L42 28 L52 38Z" fill="#F2B7A6"/><path d="M80 44 L78 28 L68 38Z" fill="#F2B7A6"/>
  <ellipse ${AOL} cx="60" cy="118" rx="34" ry="20" fill="#E9A15B"/><circle ${AOL} cx="60" cy="68" r="32" fill="#E9A15B"/><path d="M52 40 v10 M60 38 v12 M68 40 v10" fill="none" stroke="#C77A39" stroke-width="2.6" stroke-linecap="round"/>${aScarf(c,32,88,94,0)}
  ${aEyes(48,72,66,3.6)}<ellipse cx="60" cy="76" rx="4" ry="3" fill="#D9573B"/><path d="M54 81 Q57 85 60 81 Q63 85 66 81" fill="none" stroke="${AO}" stroke-width="2" stroke-linecap="round"/><path d="M30 74 h-12 M30 80 h-12 M90 74 h12 M90 80 h12" fill="none" stroke="${AO}" stroke-width="1.6" stroke-linecap="round"/>`,
 dog:c=>`<ellipse ${AOL} cx="60" cy="118" rx="38" ry="20" fill="#E2C08D"/><circle ${AOL} cx="60" cy="64" r="34" fill="#E2C08D"/><ellipse ${AOL} cx="27" cy="62" rx="11" ry="22" transform="rotate(14 27 62)" fill="#9C6B44"/><ellipse ${AOL} cx="93" cy="62" rx="11" ry="22" transform="rotate(-14 93 62)" fill="#9C6B44"/>
  <ellipse cx="72" cy="54" rx="10" ry="9" fill="#D2A56E"/><ellipse ${AOL} cx="60" cy="78" rx="15" ry="11" fill="#FBF3E4"/>${aScarf(c,28,92,96,0)}
  ${aEyes(48,72,58,3.8)}<ellipse cx="60" cy="72" rx="5.5" ry="4" fill="${AO}"/><path d="M55 80 Q60 85 65 80" fill="none" stroke="${AO}" stroke-width="2" stroke-linecap="round"/>`};
const gArt=(g,size)=>`<span class="emo art ga" style="font-size:${size};--bd:${(-Math.random()*4.5).toFixed(2)}s"><svg viewBox="0 0 120 140" aria-hidden="true" style="overflow:visible">${GART[g.k](g.c)}</svg></span>`;
const AFOOD={'🥕':`<path ${AOL} d="M30 34 Q50 26 64 40 L40 88 Q34 92 32 86 Z" transform="rotate(-20 50 60)" fill="#E8833A"/><path d="M54 28 q-4 -18 6 -22 M60 30 q6 -16 18 -14 M50 30 q-12 -12 -20 -6" fill="none" stroke="#5E8C4E" stroke-width="5" stroke-linecap="round"/><path d="M36 52 h8 M34 64 h7" fill="none" stroke="${AO}" stroke-width="1.8" stroke-linecap="round"/>`,
 '🐟':`<path ${AOL} d="M68 50 L90 34 L86 50 L90 66 Z" fill="#7FA6C2"/><path ${AOL} d="M14 50 Q40 22 70 50 Q40 78 14 50 Z" fill="#7FA6C2"/><circle cx="30" cy="46" r="3.5" fill="${AO}"/><path d="M44 38 q6 12 0 24" fill="none" stroke="${AO}" stroke-width="1.8" stroke-linecap="round"/>`,
 '🦴':`<path ${AOL} d="M26 50 a9 9 0 1 1 6 -14 l36 0 a9 9 0 1 1 6 14 a9 9 0 1 1 -6 14 l-36 0 a9 9 0 1 1 -6 -14 Z" fill="#FBF3E4"/>`,
 '🍌':`<path ${AOL} d="M22 30 Q20 74 62 80 Q84 82 90 70 Q60 70 44 52 Q34 40 34 26 Z" fill="#E3B23B"/><path ${AOL} d="M22 30 l-2 -10 l10 -2 l4 8" fill="#9C6B44"/><path d="M40 54 Q54 68 74 72" fill="none" stroke="${AO}" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>`};
const gFood=f=>AFOOD[f]?`<svg viewBox="0 0 100 100" class="afood" aria-hidden="true" style="width:78%;height:78%">${AFOOD[f]}</svg>`:E(f);
const ATREE=`<svg viewBox="0 0 200 300" class="ga-tree" aria-hidden="true"><rect ${AOL} x="84" y="160" width="32" height="130" rx="6" fill="#9C6B44"/><circle ${AOL} cx="100" cy="110" r="78" fill="#8FAE83"/><circle ${AOL} cx="56" cy="150" r="44" fill="#7E9F72"/><circle ${AOL} cx="148" cy="146" r="46" fill="#7E9F72"/><circle cx="80" cy="80" r="8" fill="#D9573B"/><circle cx="130" cy="110" r="8" fill="#D9573B"/><circle cx="100" cy="150" r="8" fill="#D9573B"/></svg>`;

function cupSVG(c,bowl){return bowl?`<svg viewBox="0 0 60 60" class="cup"><path ${AOL} d="M7 26 H53 Q51 51 30 51 Q9 51 7 26Z" fill="${c}"/><path d="M14 33 H46" stroke="${AO}" stroke-width="1.4" opacity=".5"/></svg>`
  :`<svg viewBox="0 0 60 60" class="cup"><path d="M42 22 Q55 23 52 34 Q50 41 40 40" fill="none" stroke="${AO}" stroke-width="5" stroke-linecap="round"/><path ${AOL} d="M14 13 H43 L39 50 Q38 53 35 53 H22 Q19 53 18 50Z" fill="${c}"/><path d="M17 22 H40" stroke="${AO}" stroke-width="1.4" opacity=".5"/></svg>`}
/* 版本 31（ENG-092、093 第 1～3、13 条）：午睡站改成从床尾看过去的竖床。送上床后小客人闭眼躺下、头枕在枕头上、盖好被子；
   枕头在床垫靠床头那头；床和枕头大小 1 : 1.7 : 2.6（最小的枕头不小于 40px，手机也是）；空位画成「躺着的小客人＋枕头」淡轮廓，画在床垫上。 */
const BEDW=[8.5,14.5,22],BEDMIN=[63,107,163];   // 床宽（--u 的倍数）；最小像素宽，保证最小的枕头 ≥ 40px
const bedW=sz=>`max(${BEDMIN[sz]}px,${gU(BEDW[sz])})`;
const P_PATH='M18 39 Q17 25 50 26 Q83 25 82 39 Q83 53 50 52 Q17 53 18 39Z';
const SLOTL=`fill="rgba(251,243,228,.55)" stroke="#7A5A44" stroke-width="2.6" stroke-dasharray="6 5" stroke-linecap="round"`;
// 闭眼的小客人（只取头和上身，下面盖被子）
const gSleepArt=g=>GART[g.k](g.c).replace(/<g class="eyes"[^>]*>(.*?)<\/g>/,(m,inner)=>{const cs=[...inner.matchAll(/cx="([\d.]+)" cy="([\d.]+)"/g)].map(x=>[+x[1],+x[2]]);
  return cs.map(([x,y])=>`<path d="M${x-4.5} ${y} Q${x} ${y+4} ${x+4.5} ${y}" fill="none" stroke="${AO}" stroke-width="2.4" stroke-linecap="round"/>`).join('')});
function bedSVG(sz,st={}){   // st：g 躺着的小客人，pill 'fixed'（★/★★ 床上本来就有）| 'slot'（★★★ 等着放）| 'on'（放好了），slot 显示小客人空位
  const pill=st.pill||'fixed';
  const pillow=pill==='slot'?`<path d="${P_PATH}" ${SLOTL}/>`:`<path ${AOL} d="${P_PATH}" fill="#F7E6C4"/><path d="M30 33 Q50 30 70 33" fill="none" stroke="${AO}" stroke-width="1.4" opacity=".35"/>`;
  const guest=st.g?`<svg x="22" y="6.6" width="56" height="50.4" viewBox="10 14 100 90" overflow="hidden">${gSleepArt(st.g)}</svg>`:'';
  const blanket=st.g?`<path ${AOL} d="M11 61 Q30 50 50 54 Q70 50 89 61 V112 Q50 118 11 112 Z" fill="#8FAE83"/><path d="M26 74 Q50 68 74 74 M24 88 Q50 82 76 88" fill="none" stroke="#FBF3E4" stroke-width="2" stroke-dasharray="4 6" stroke-linecap="round" opacity=".8"/>`
    :`<path ${AOL} d="M11 84 Q50 79 89 84 V112 Q50 118 11 112 Z" fill="#8FAE83"/><path d="M11 84 Q50 79 89 84 V92 Q50 87 11 92 Z" fill="#A9C39C" stroke="${AO}" stroke-width="1.6"/>`;
  const ghost=st.slot&&!st.g?`<g class="bslot"><ellipse cx="50" cy="70" rx="25" ry="20" ${SLOTL}/><circle cx="50" cy="38" r="15" ${SLOTL}/></g>`:'';
  return `<svg viewBox="0 0 100 130" class="bedsvg" style="width:${bedW(sz)}" aria-hidden="true"><g ${AOL}><rect x="6" y="2" width="88" height="30" rx="12" fill="#9C6B44"/><rect x="10" y="20" width="80" height="98" rx="10" fill="#FBF3E4"/><rect x="5" y="112" width="90" height="15" rx="6" fill="#B97A4E"/></g>${pillow}${ghost}${guest}${blanket}</svg>`;
}
const pillowSVG=sz=>`<svg viewBox="15 23 70 32" class="pillow" style="width:max(${Math.round(BEDMIN[sz]*.64)}px,${gU(+(BEDW[sz]*.64).toFixed(2))})" aria-hidden="true"><path ${AOL} d="${P_PATH}" fill="#F7E6C4"/><path d="M30 33 Q50 30 70 33" fill="none" stroke="${AO}" stroke-width="1.4" opacity=".35"/></svg>`;
const G_HELLO_LINES=GUESTS.map(g=>`你好，我是${g.n}！`);
/* ---------- 版本 36（ENG-086、093 第 6～8 条，13 第 17 节）：小客人送对后的姿势：举手、摸肚子、手里拿杯子 ---------- */
const GFUR={rabbit:'#FBF3E4',cat:'#E9A15B',dog:'#E2C08D'};
const aArm=(c,d,w=11)=>`<path d="${d}" fill="none" stroke="${AO}" stroke-width="${w+5.2}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const GSH={rabbit:88,cat:92,dog:96};   // 肩膀的 x（身子越大越靠外）
const gSmile=s=>s.replace(/<g class="eyes"[^>]*>(.*?)<\/g>/,(m,inner)=>[...inner.matchAll(/cx="([\d.]+)" cy="([\d.]+)"/g)].map(x=>{const a=+x[1],b=+x[2];return `<path d="M${a-5} ${b+1.5} Q${a} ${b-5} ${a+5} ${b+1.5}" fill="none" stroke="${AO}" stroke-width="2.6" stroke-linecap="round"/>`}).join(''));
const inCup=(x,y,w,c,b)=>`<svg x="${x}" y="${y}" width="${w}" height="${w}" viewBox="0 0 60 60" overflow="visible">${cupSVG(c,b).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</svg>`;
function gPoseArt(g,pose,st={}){
  const f=GFUR[g.k],sh=GSH[g.k],base=GART[g.k](g.c);
  if(pose==='wave')return `${base}<g class="gwave" style="transform-origin:${sh}px 114px">${aArm(f,`M${sh} 114 Q${sh+14} 104 ${sh+21} 84`)}</g>`;
  if(pose==='belly'){const a=120-sh;return `${gSmile(base)}<g class="grub">${aArm(f,`M${a+5} 108 Q${a+6} 120 55 122`,9)}</g>${aArm(f,`M${sh-5} 108 Q${sh-6} 122 66 125`,9)}`}
  // hold：st.cup、st.bowl 拿着的东西（颜色取围巾色），两样都有时一手一样；杯子挡住围巾尾巴，这个姿势不画尾巴
  const both=st.cup&&st.bowl,W=both?42:({rabbit:52,cat:50,dog:48})[g.k],c=g.c,a=120-sh,items=[],mid=60-W/2;
  if(st.cup)items.push(inCup(both?18:mid-1,both?92:90,W,c,false));
  if(st.bowl)items.push(inCup(both?60:mid,both?94:90,W,c,true));
  const y=both?116:114,lx=both?24:mid+9,rx=both?96:mid+W-7;
  return `${base.replace(/<path [^>]*d="M[\d.]+ [\d.]+ l8 18 l-12 2 z"[^>]*\/>/,'')}<g class="gheld"><g class="gheld-in${st.pop?' pop':''}">${items.join('')}</g>${aArm(f,`M${a-2} 106 Q${a-6} 118 ${lx} ${y}`,9)}${aArm(f,`M${sh+2} 106 Q${sh+6} 118 ${rx} ${y}`,9)}</g>`;
}
const gPose=(el,pose,st)=>{const g=GK(el.dataset.g),v=el.querySelector('svg');if(g&&v)v.innerHTML=gPoseArt(g,pose,st)};
// 一站做完大家一起（13 第 17 节）：减少动态效果时动画不播，留下的就是结果的样子
function gCheer(box,sel,pose){box.querySelectorAll(sel).forEach(el=>{gPose(el,pose);el.classList.add('g-'+pose)})}
// 吃到：食物飞到嘴边、变小没了，嚼两下，一共不到 0.6 秒，不锁屏
const GMOUTH={rabbit:86/140,cat:81/140,dog:80/140};
function gEatIt(el,guest){queueMicrotask(()=>{
  const gone=()=>{el.style.visibility='hidden';guest.classList.remove('chomp');void guest.offsetWidth;guest.classList.add('chomp')};
  if(reduced||!el.animate)return gone();
  const a=el.getBoundingClientRect(),m=guest.querySelector('svg').getBoundingClientRect(),dx=m.left+m.width/2-a.left-a.width/2,dy=m.top+m.height*GMOUTH[guest.dataset.g]-a.top-a.height/2;
  el.classList.add('eating');
  el.animate([{transform:'none'},{transform:`translate(${dx}px,${dy}px) scale(.5)`,offset:.8},{transform:`translate(${dx}px,${dy}px) scale(.12)`,opacity:.2}],{duration:270,easing:'ease-in'}).onfinish=gone;
})}
// 干杯：两边的往中间碰一下，轻叮一声（只用现有的音）
function gClink(box){
  const gs=[...box.querySelectorAll('.guest')];if(reduced||!document.body.animate||gs.length<3)return;
  box.querySelector('.gscene').classList.add('clinking');
  const r=gs.map(e=>e.getBoundingClientRect()),m=r[1],d=[Math.max(0,m.left-r[0].right+m.width*.2),0,Math.min(0,m.right-r[2].left-m.width*.2)];
  gs.forEach((e,i)=>{const T=`translate(${d[i]}px,-5%)`;e.animate([{transform:'none'},{transform:T,offset:.42},{transform:T,offset:.58},{transform:'none'}],{duration:1000,easing:'ease-in-out'})});
  sBell(2093,.42,.5,.07);
}
// 捉迷藏：被找到的从树后跳出来
function gPeek(box,el){
  el.classList.remove('gone');const tree=box.querySelector('.bush');if(reduced||!el.animate||!tree)return;
  const a=el.getBoundingClientRect(),b=tree.getBoundingClientRect();
  el.animate([{transform:`translateX(${b.left+b.width/2-a.left-a.width/2}px) scale(.7)`,opacity:.2},{transform:'translateY(-16%)',opacity:1,offset:.65},{transform:'none'}],{duration:540,easing:'ease-out'});
}
// 第 1 站：欢迎（热身，没有对错）
function gHello(){return ()=>({mech:'tap-hello',key:'g_hello',ask:'和小客人打招呼',speech:'小客人来啦！点一点，和它们打个招呼。',noRecord:true,noBurst:true,mark:'👋',
  mount(box,api){
    box.innerHTML=`<div class="mech"><div class="gscene">${shuffle(GUESTS).map((g,i)=>gHTML(g,'tapit arrive',' data-d="'+i+'"',1.15)).join('')}</div></div>`;
    box.querySelectorAll('.guest').forEach(el=>el.addEventListener('click',()=>{
      if(locked||el.classList.contains('done'))return;el.classList.add('done');sPop();
      el.classList.remove('hop');void el.offsetWidth;el.classList.add('hop');
      const g=GK(el.dataset.g);speak('g_hi_'+g.k,`你好，我是${g.n}！`);
      if(!box.querySelector('.guest:not(.done)'))setTimeout(()=>{gCheer(box,'.guest','wave');api.done(box,true)},1500);
    }));
    return null;
  }})}
// 第 2 站：吃饭（一个对一个；★★ 多一样没人吃的；★★★ 每位吃两个）
// 版本 36（ENG-093 第 6 条）：加矮桌，盘子跟着个头大小；吃到的食物没了，虚线圈还在就是还要吃
const GPLATE=[8.6,10.6,13];
function gEat(lv){return ()=>{
  const need=lv>=3?2:1,foods=[];GUESTS.forEach(g=>{for(let k=0;k<need;k++)foods.push({f:g.food,g:g.k})});if(lv===2)foods.push({f:'🍌',g:''});
  const speech=need>1?'小客人饿了，每位要吃两个。把好吃的拖给爱吃它的小客人。':'小客人饿了，把好吃的拖给爱吃它的小客人。';
  return{mech:'feed-guests',key:'g_eat'+(need>1?'2':''),ask:need>1?'每位吃两个':'给小客人分饭',speech,noBurst:true,mark:'😋',mount(box,api){
    box.innerHTML=`<div class="mech"><div class="gscene geat">${GUESTS.map(g=>`<div class="gseat" data-g="${g.k}" data-need="${need}">${gHTML(g)}<div class="gplate n${need}" style="--pw:${gU(GPLATE[g.sz]*(need>1?1.45:1))}">${'<i></i>'.repeat(need)}</div></div>`).join('')}<div class="gtable" aria-hidden="true"></div></div><div class="tray">${shuffle(foods).map(x=>`<div class="piece dz" data-g="${x.g}" data-w="${wE(x.f)}">${gFood(x.f)}</div>`).join('')}</div></div>`;
    const cfg={targets:()=>[...box.querySelectorAll('.gseat:not(.full)')],onWrong:(el,t)=>api.wrong(t,'g_eat_no','它不爱吃这个哦'),
      drop:(el,t)=>{if(el.dataset.g!==t.dataset.g)return 'no';const slot=t.querySelector('.gplate i:empty');if(!slot)return 'no';
        slot.appendChild(el);el.classList.add('placed');el.classList.remove('hint');api.good(el.dataset.w);
        gEatIt(el,t.querySelector('.guest'));if(!t.querySelector('.gplate i:empty'))t.classList.add('full');
        if(!box.querySelector('.gseat:not(.full)'))setTimeout(()=>{gCheer(box,'.guest','belly');playVerb('verb_yummy');api.done(box)},620);return 'ok'}};
    bindSet(box,cfg,'.piece','.gseat');
    return()=>{const t=box.querySelector('.gseat:not(.full)');if(t)hintOn(box.querySelector(`.tray .piece[data-g="${t.dataset.g}"]`),t)};
  }};
}}
// 第 3 站：收杯子（按颜色：★ 2 个，★★ 3 个，★★★ 杯子和碗各 3 个）
// 版本 45（ENG-095）：英文局收完杯子，再找一次一样的大写字母。版本 52（ENG-115）扩充 C/M/B/D。图本身就是字母。
const LETTER_SVG={
A:'<svg viewBox="0 0 400 400" aria-hidden="true"><path d="M62 340 L200 32 L338 340 Z" fill="#D9573B" stroke="#4B3326" stroke-width="12" stroke-linejoin="round"/><path d="M150 236 C150 196 250 196 250 236 V340 H150 Z" fill="#FBF3E4" stroke="#4B3326" stroke-width="10" stroke-linejoin="round"/><circle cx="228" cy="286" r="8" fill="#E3A93B" stroke="#4B3326" stroke-width="3"/><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M86 328 L200 62 L314 328" stroke="#4B3326" stroke-width="22"/><path d="M86 328 L200 62 L314 328" stroke="#E3A93B" stroke-width="12"/><path d="M132 214 H268" stroke="#4B3326" stroke-width="18"/><path d="M132 214 H268" stroke="#E3A93B" stroke-width="10"/></g><path d="M46 346 H354" fill="none" stroke="#4B3326" stroke-width="12" stroke-linecap="round"/></svg>',
O:'<svg viewBox="0 0 400 400" aria-hidden="true"><circle cx="200" cy="200" r="108" fill="none" stroke="#4B3326" stroke-width="76"/><circle cx="200" cy="200" r="108" fill="none" stroke="#E3A93B" stroke-width="60"/><path d="M96 214 A 108 108 0 1 1 304 214" fill="none" stroke="#E07A88" stroke-width="44" stroke-linecap="round"/><g fill="#E07A88"><ellipse cx="118" cy="214" rx="10" ry="18"/><ellipse cx="200" cy="96" rx="12" ry="16"/><ellipse cx="286" cy="168" rx="9" ry="16"/></g><g stroke="#4B3326" stroke-width="5" stroke-linecap="round"><path d="M150 128 l16 10"/><path d="M188 112 l8 16"/><path d="M236 118 l14 12"/><path d="M268 150 l16 6"/><path d="M132 168 l12 14"/></g><path d="M146 150 A 70 70 0 0 1 230 128" fill="none" stroke="#FBF3E4" stroke-width="8" stroke-linecap="round" opacity="0.8"/></svg>',
X:'<svg viewBox="0 0 400 400" aria-hidden="true"><g stroke="#4B3326" stroke-width="56" stroke-linecap="round" fill="none"><path d="M102 84 L298 300"/><path d="M298 84 L102 300"/></g><g stroke="#C48A5A" stroke-width="36" stroke-linecap="round" fill="none"><path d="M102 84 L298 300"/><path d="M298 84 L102 300"/></g><g fill="#E3A93B" stroke="#4B3326" stroke-width="8"><circle cx="102" cy="84" r="30"/><circle cx="298" cy="84" r="30"/><circle cx="102" cy="300" r="30"/><circle cx="298" cy="300" r="30"/></g><ellipse cx="200" cy="192" rx="28" ry="18" fill="none" stroke="#4B3326" stroke-width="8"/><ellipse cx="200" cy="192" rx="16" ry="10" fill="none" stroke="#4B3326" stroke-width="6"/></svg>',
S:'<svg viewBox="0 0 400 400" aria-hidden="true"><g fill="none" stroke="#4B3326" stroke-width="64" stroke-linecap="round"><path d="M250 142 C250 70 118 70 118 134 C118 198 282 178 282 244 C282 324 118 324 130 270"/></g><g fill="none" stroke="#8FAE83" stroke-width="42" stroke-linecap="round"><path d="M250 142 C250 70 118 70 118 134 C118 198 282 178 282 244 C282 324 118 324 130 270"/></g><circle cx="268" cy="128" r="40" fill="#8FAE83" stroke="#4B3326" stroke-width="10"/><circle cx="282" cy="118" r="10" fill="#FBF3E4" stroke="#4B3326" stroke-width="4"/><circle cx="286" cy="118" r="5" fill="#4B3326"/><path d="M306 124 L338 112 M306 130 L338 142" fill="none" stroke="#D9573B" stroke-width="6" stroke-linecap="round"/><path d="M118 270 L96 292" fill="none" stroke="#4B3326" stroke-width="16" stroke-linecap="round"/><path d="M118 270 L96 292" fill="none" stroke="#8FAE83" stroke-width="8" stroke-linecap="round"/></svg>',
T:'<svg viewBox="0 0 400 400" aria-hidden="true"><rect x="168" y="148" width="64" height="196" rx="28" fill="#C48A5A" stroke="#4B3326" stroke-width="12"/><path d="M188 190 H212 M188 214 H212 M188 238 H212" fill="none" stroke="#4B3326" stroke-width="6" stroke-linecap="round" opacity="0.45"/><rect x="52" y="70" width="296" height="86" rx="28" fill="#E3A93B" stroke="#4B3326" stroke-width="12"/><rect x="286" y="82" width="50" height="62" rx="12" fill="#E7E1D6" stroke="#4B3326" stroke-width="8"/></svg>',
C:'<svg viewBox="0 0 400 400" aria-hidden="true"><g fill="#E3A93B" stroke="#4B3326" stroke-width="16" stroke-linejoin="round"><path d="M265 72 C135 52 75 152 75 192 C75 232 135 332 265 312 C185 287 145 227 145 192 C145 157 185 97 265 72 Z"/></g><path d="M255 86 C155 70 105 155 105 192 C105 229 155 314 255 298" fill="none" stroke="#F1D3B0" stroke-width="10" stroke-linecap="round" opacity="0.75"/><path d="M260 74 C272 62 290 56 304 60 C300 70 286 80 272 82 Z" fill="#8FAE83" stroke="#4B3326" stroke-width="8" stroke-linejoin="round"/><circle cx="265" cy="312" r="7" fill="#4B3326"/><g transform="translate(305, 175) scale(0.65)" opacity="0.85"><path d="M40 0 A30 30 0 1 0 40 60 A20 20 0 1 1 40 0 Z" fill="#E3A93B" stroke="#4B3326" stroke-width="4"/></g></svg>',
M:'<svg viewBox="0 0 400 400" aria-hidden="true"><path d="M50 322 L125 82 L200 222 L275 82 L350 322 Z" fill="#8FAE83" stroke="#4B3326" stroke-width="16" stroke-linejoin="round"/><path d="M102 132 L125 82 L148 132 Q136 122 125 128 Q114 122 102 132 Z" fill="#FBF3E4" stroke="#4B3326" stroke-width="8" stroke-linejoin="round"/><path d="M252 132 L275 82 L298 132 Q286 122 275 128 Q264 122 252 132 Z" fill="#FBF3E4" stroke="#4B3326" stroke-width="8" stroke-linejoin="round"/><g fill="none" stroke="#4B3326" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M72 312 L125 104 L200 234 L275 104 L328 312"/></g><path d="M60 322 H340" fill="none" stroke="#4B3326" stroke-width="14" stroke-linecap="round"/></svg>',
B:'<svg viewBox="0 0 400 400" aria-hidden="true"><path d="M112 68 C190 68 265 88 265 138 C265 188 190 198 112 198 Z" fill="#E86E65" stroke="#4B3326" stroke-width="14" stroke-linejoin="round"/><path d="M150 90 C195 90 235 105 242 135" fill="none" stroke="#FFAAA5" stroke-width="8" stroke-linecap="round"/><polygon points="106,132 100,138 106,144" fill="#E86E65" stroke="#4B3326" stroke-width="4"/><path d="M112 196 C198 196 285 208 285 260 C285 315 198 328 112 328 Z" fill="#E3A93B" stroke="#4B3326" stroke-width="14" stroke-linejoin="round"/><path d="M155 220 C215 220 255 235 262 265" fill="none" stroke="#FCE8B3" stroke-width="8" stroke-linecap="round"/><polygon points="106,254 100,260 106,266" fill="#E3A93B" stroke="#4B3326" stroke-width="4"/><rect x="98" y="60" width="28" height="275" rx="14" fill="#8FAE83" stroke="#4B3326" stroke-width="12"/><circle cx="112" cy="62" r="14" fill="#D9573B" stroke="#4B3326" stroke-width="8"/><ellipse cx="112" cy="198" r="8" fill="#4B3326"/></svg>',
D:'<svg viewBox="0 0 400 400" aria-hidden="true"><path d="M112 62 C240 62 295 125 295 196 C295 267 240 325 112 325 Z" fill="#FFFDF9" stroke="#4B3326" stroke-width="14" stroke-linejoin="round"/><path d="M112 196 C190 196 245 196 295 196" fill="none" stroke="#D9573B" stroke-width="6" stroke-dasharray="10 8" opacity="0.6"/><path d="M150 95 C230 115 265 155 270 196" fill="none" stroke="#7FA6C2" stroke-width="6" stroke-linecap="round" opacity="0.65"/><path d="M150 295 C230 275 265 235 270 196" fill="none" stroke="#7FA6C2" stroke-width="6" stroke-linecap="round" opacity="0.65"/><path d="M75 320 L230 320 C215 348 105 348 75 320 Z" fill="#D9B48A" stroke="#4B3326" stroke-width="10" stroke-linejoin="round"/><rect x="98" y="55" width="24" height="275" rx="12" fill="#B38A5B" stroke="#4B3326" stroke-width="12"/><polygon points="104,50 48,65 104,80" fill="#D9573B" stroke="#4B3326" stroke-width="6" stroke-linejoin="round"/><path d="M50 360 Q75 352 100 360 T150 360 T200 360 T250 360" fill="none" stroke="#7FA6C2" stroke-width="5" stroke-linecap="round"/></svg>'
};
function gCups(lv){return ()=>{
  const items=[];const gs=lv===1?shuffle(GUESTS).slice(0,2):GUESTS;gs.forEach(g=>{items.push({g,b:false});if(lv>=3)items.push({g,b:true})});
  const held=lv===1?GUESTS.filter(g=>!gs.includes(g)):[];
  return{mech:'sort-guests',key:'g_cups',ask:'一样颜色的放一起',speech:'杯子乱啦！把杯子送回去，和围巾一样颜色。',noBurst:true,mark:'🥛',mount(box,api){
    box.innerHTML=`<div class="mech"><div class="gscene">${GUESTS.map(g=>`<div class="gseat" data-g="${g.k}">${gHTML(g)}<div class="gcups"></div></div>`).join('')}</div><div class="tray">${shuffle(items).map(x=>`<div class="piece dz" data-g="${x.g.k}"${x.b?' data-b="1"':''}>${cupSVG(x.g.c,x.b)}</div>`).join('')}</div></div>`;
    const hold=(t,pop)=>gPose(t.querySelector('.guest'),'hold',{cup:!!t.dataset.cup,bowl:!!t.dataset.bowl,pop});
    held.forEach(g=>{const t=box.querySelector(`.gseat[data-g="${g.k}"]`);t.dataset.cup='1';hold(t)});   // ★：第三位本来就拿着杯子
    let letters=false,want='';
    const showLetters=()=>{
      if(!box.isConnected)return;
      const mech=box.querySelector('.mech');if(mech)delete mech.dataset.letwait;
      letters=true;
      const pool=['A','O','X','S','T','C','M','B','D'];
      want=pool[Math.floor(Math.random()*pool.length)];
      const n=lv===1?2:3,rest=shuffle(pool.filter(x=>x!==want)).slice(0,n-1),choices=shuffle([want].concat(rest));
      const scene=box.querySelector('.gscene');scene.className='gscene glets';
      scene.innerHTML=`<div class="glet" data-let="${want}">${LETTER_SVG[want]}</div>`;
      box.querySelector('.tray').innerHTML=choices.map(id=>`<div class="piece dz let" data-let="${id}">${LETTER_SVG[id]}</div>`).join('');
      const lcfg={targets:()=>[...box.querySelectorAll('.glet:not(.full)')],onWrong:(el,t)=>api.wrong(t,'retry','再看看哦'),
        drop:(el,t)=>{if(el.dataset.let!==t.dataset.let)return 'no';t.appendChild(el);el.classList.add('placed');el.classList.remove('hint');t.classList.add('full');api.good();setTimeout(()=>api.done(box),350);return 'ok'}};
      bindSet(box,lcfg,'.piece','.glet');
      bearSay(EN_TXT.flip_find,2400);sayEn('flip_find');
    };
    const cfg={targets:()=>[...box.querySelectorAll('.gseat')],onWrong:(el,t)=>api.wrong(t,'g_cups_no','看看围巾的颜色哦'),
      drop:(el,t)=>{if(letters||el.dataset.g!==t.dataset.g)return 'no';t.querySelector('.gcups').appendChild(el);el.classList.add('placed');el.classList.remove('hint');t.dataset[el.dataset.b?'bowl':'cup']='1';hold(t,true);api.good(W_ZH[GK(el.dataset.g).cn]);
        if(!box.querySelector('.tray .piece')){if(G&&G.en){const mech=box.querySelector('.mech');if(mech)mech.dataset.letwait='1';setTimeout(()=>{if(box.isConnected){gClink(box);setTimeout(showLetters,1100)}},350)}else setTimeout(()=>{gClink(box);api.done(box)},350)}return 'ok'}};
    bindSet(box,cfg,'.piece','.gseat');
    return()=>{
      if(!letters){const p=box.querySelector('.tray .piece');if(p)hintOn(p,box.querySelector(`.gseat[data-g="${p.dataset.g}"]`));return}
      const p=box.querySelector(`.tray .piece[data-let="${want}"]`);if(p)hintOn(p,box.querySelector('.glet'));
    };
  }};
}}
// 第 4 站：午睡（比大小：★ 大和小 2 张床，★★ 3 张，★★★ 3 张床再配 3 个枕头）
// 版本 31：床拉开、接得住的范围大（ENG-066）；竖床、躺下、枕头、空位轮廓（ENG-092、093）；第一次玩时小熊先把小狗送上大床（ENG-066）
function gBeds(lv){return ()=>{
  const gs=lv===1?[GUESTS[0],GUESTS[2]]:GUESTS,pill=lv>=3;
  const beds=shuffle(gs.map(g=>g.sz));
  const pieces=gs.map(g=>({html:gHTML(g,'','',.86),g:g.k,sz:g.sz,kind:'g'})).concat(pill?gs.map(g=>({html:pillowSVG(g.sz),sz:g.sz,kind:'p'})):[]);
  const speech=pill?'小客人困了，把它们送到大小合适的床上，再放上大小合适的枕头。':'小客人困了，把它们送到大小合适的床上。';
  const R={mech:'order-beds',key:'g_beds'+(pill?'2':''),ask:'大小合适的床',speech,noBurst:true,mark:'😴',mount(box,api){
    const art=t=>{const sz=+t.dataset.sz,gk=t.dataset.g;t.querySelector('.gbed-art').innerHTML=bedSVG(sz,{g:gk?GK(gk):null,pill:pill?(t.dataset.p?'on':'slot'):'fixed',slot:true})};
    box.innerHTML=`<div class="mech"><div class="gbeds n${beds.length}">${beds.map(sz=>`<div class="gbed" data-sz="${sz}"><span class="gbed-zz" aria-hidden="true">${UI.zz}</span><div class="gbed-art"></div><div class="gbed-on"></div></div>`).join('')}</div><div class="tray">${shuffle(pieces).map(x=>`<div class="piece dz bare" data-sz="${x.sz}" data-kind="${x.kind}"${x.g?` data-g="${x.g}"`:''}>${x.html}</div>`).join('')}</div></div>`;
    box.querySelectorAll('.gbed').forEach(art);
    const ready=b=>b.dataset.g&&(!pill||b.dataset.p);
    const cfg={targets:()=>[...box.querySelectorAll('.gbed')],onWrong:(el,t)=>api.wrong(t,'g_beds_no','再比一比大小哦'),
      drop:(el,t)=>{const k=el.dataset.kind;if(el.dataset.sz!==t.dataset.sz||(k==='g'?t.dataset.g:t.dataset.p))return 'no';
        t.querySelector('.gbed-on').appendChild(el);el.classList.add('placed');el.classList.remove('hint');
        if(k==='g')t.dataset.g=el.dataset.g;else t.dataset.p='1';art(t);api.good(k==='g'?wG(el.dataset.g):'pillow');
        if(ready(t))t.classList.add('full');
        if(!box.querySelector('.tray .piece'))setTimeout(()=>{box.querySelectorAll('.gbed').forEach(b=>b.classList.add('sleep'));playVerb('verb_sleep');api.done(box)},350);return 'ok'}};
    bindSet(box,cfg,'.piece','.gbed');
    R.pShow=!(DEMO['beds-show']>=1)&&!reduced&&!!document.body.animate&&!!box.querySelector('.tray .piece[data-kind="g"][data-sz="2"]');
    if(R.pShow){const my=token;pWhenQuiet(()=>{if(my===token)pBedShow(box,cfg)},pEst(speech)+600)}
    return()=>{const p=box.querySelector('.tray .piece');if(p)hintOn(p,box.querySelector(`.gbed[data-sz="${p.dataset.sz}"]`))};
  }};
  return R;
}}
// 第一次玩午睡站：小手带着小狗送上大床（不算孩子做的），再让孩子送别的；记在示范次数里，以后不再示范
function pBedShow(box,cfg){
  if(SCREEN!=='play'||!box.isConnected)return;
  const dog=box.querySelector('.tray .piece[data-kind="g"][data-sz="2"]'),bed=box.querySelector('.gbed[data-sz="2"]');
  if(!dog||!bed){armDemoIdle();return}
  DEMO['beds-show']=1;store.set('xxs-demo',DEMO);
  locked=true;clearSel();bear('wave');
  const tgt=bed.querySelector('.bedsvg')||bed,a=dog.getBoundingClientRect(),b=tgt.getBoundingClientRect();
  const dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height*.4-(a.top+a.height/2),my=token,D=2600;
  const hand=document.createElement('div');hand.className='demo-hand p-hand';hand.innerHTML=UI.hand;document.body.appendChild(hand);
  const ax=a.left+a.width/2,ay=a.top+a.height*.6,H=(x,y,s,o=1)=>({transform:`translate(${x-14}px,${y-6}px) scale(${s})`,opacity:o});
  hand.animate([H(ax,ay+70,1,0),{...H(ax,ay,1),offset:.15},{...H(ax,ay,.85),offset:.25},{...H(ax+dx,ay+dy,.85),offset:.85},{...H(ax+dx,ay+dy,1),offset:.92},H(ax+dx,ay+dy,1,0)],{duration:D,easing:'ease-in-out'}).onfinish=()=>hand.remove();
  dog.classList.add('p-moving');
  dog.animate([{transform:'translate(0,0)'},{transform:'translate(0,0)',offset:.25},{transform:'translate(0,-14px) scale(1.08)',offset:.35},{transform:`translate(${dx}px,${dy}px) scale(1.02)`,offset:.85},{transform:`translate(${dx}px,${dy}px)`}],{duration:D,easing:'ease-in-out'}).onfinish=()=>{
    dog.classList.remove('p-moving');if(my!==token||!box.isConnected)return;
    locked=false;G.noEcho=true;cfg.drop(dog,bed);G.noEcho=false;dog.style.transform='';bear('happy');   // 版本 32：小熊示范放的不说英文
    G.demoed=false;armDemoIdle();
  };
}
// 第 5 站：捉迷藏（记忆：★ 2 个里选，★★ 3 个里选，★★★ 藏了 2 位）
function gHide(lv){return ()=>{
  const nh=lv>=3?2:1,hide=shuffle(GUESTS).slice(0,nh),stay=GUESTS.filter(g=>!hide.includes(g));
  const opts=lv===1?shuffle(hide.concat(shuffle(stay).slice(0,1))):shuffle(GUESTS.slice());
  return{mech:'hide',key:'g_hide'+(nh>1?'2':''),ask:'谁不见了？',speech:nh>1?'先记住它们，小客人要躲起来啦！':'先记住它们，有一位小客人要躲起来啦！',noBurst:true,mark:'🙈',mount(box,api){
    box.innerHTML=`<div class="mech"><div class="gscene ghide">${GUESTS.map(g=>gHTML(g)).join('')}<div class="bush" style="width:${gU(17)}">${ATREE}</div></div><div class="gopts" hidden>${opts.map(g=>`<button type="button" class="gopt" data-g="${g.k}" aria-label="${g.n}">${gArt(g,gU(7.4))}</button>`).join('')}</div></div>`;
    const my=token;let found=0,miss=0;
    setTimeout(()=>{if(my!==token)return;hide.forEach(g=>box.querySelector(`.ghide .guest[data-g="${g.k}"]`).classList.add('gone'));
      setTimeout(()=>{if(my!==token)return;box.querySelector('.gopts').hidden=false;speak(nh>1?'g_who2':'g_who',nh>1?'谁不见了？找出两位。':'谁不见了？点一点它。')},900)},4800);   // 版本 24：小熊说完「先记住它们」后再看约 2 秒
    box.querySelectorAll('.gopt').forEach(b=>b.addEventListener('click',()=>{
      if(locked||b.classList.contains('got'))return;
      if(hide.some(g=>g.k===b.dataset.g)){b.classList.add('got');sPop();gPeek(box,box.querySelector(`.ghide .guest[data-g="${b.dataset.g}"]`));api.good(wG(b.dataset.g));found++;
        if(found===nh)setTimeout(()=>api.done(box,miss===0),600)}
      else{miss++;b.classList.add('dim');api.wrong(b,'g_hide_no','它还在这里呢，再想一想')}
    }));
    return()=>{const b=[...box.querySelectorAll('.gopt')].find(x=>hide.some(g=>g.k===x.dataset.g)&&!x.classList.contains('got'));if(b)hintOn(b)};
  }};
}}
const GUEST_STEPS=[['observe','小客人来啦，看一看、打个招呼',()=>gHello()()],['number','吃饭啦，数一数、分一分',lv=>gEat(lv)()],['classify','收杯子，分一分、找一找',lv=>gCups(lv)()],['compare','午睡啦，比一比大小',lv=>gBeds(lv)()],['memory','捉迷藏，记一记',lv=>gHide(lv)()]];
// 说话的清单（给 voiceHarvest 用）
function guestLines(){const T=G_HELLO_LINES.slice();[1,2,3].forEach(lv=>GUEST_STEPS.forEach(s=>{for(let k=0;k<6;k++)T.push(s[2](lv).speech)}));
  T.push('它不爱吃这个哦','看看围巾的颜色哦','再比一比大小哦','它还在这里呢，再想一想','谁不见了？找出两位。','谁不见了？点一点它。');return T}

// 每种能力每一级可用的新玩法（会和原来的选择题交替出现）
const NEW={
  observe:[[mHome('shadow',2)],[mHome('shadow',3)],[mHome('shadow',4)]],
  classify:[[mSort('color2')],[mSort('cat2')],[mSort('color3')]],
  compare:[[mOrder(3,false)],[mOrder(4,false)],[mOrder(4,true)]],
  pattern:[[mBeads([0,1],1,1)],[mBeads(()=>rand([[0,0,1],[0,1,1]]),2,1)],[mBeads([0,1,2],2,2)]],
  spatial:[[mHome('holes',2)],[mHome('holes',3),mPuzzle(2,1)],[mPuzzle(2,2)]],
  number:[[mTap(2,3)],[mTap(3,5),mShare(2,3,0)],[mShare(3,4,1)]],
  memory:[[mFlip(2,2600)],[mFlip(3,2600)],[mFlip(4,0)]],
  logic:[[mFeed('food')],[mFeed('use'),mConnect('food')],[mConnect('grow')]]
};
function makeRound(id,lv){
  const pool=[GEN[id][lv-1]].concat(NEW[id][lv-1]);let R,tries=0;
  do{R=rand(pool)();if(!R.mech)R.mech=id+'-choose';tries++}while(pool.length>1&&R.mech===G.lastMech&&tries<6);
  G.lastMech=R.mech;return R;
}

/* ================= 版本 30：整个游戏统一「暖暖绘本」画风 + 孩子页面少字（ENG-061、ENG-057，文档 13 第 9 节、文档 18） =================
   ① UI：按钮图标（房子、贴纸册、小手、喇叭、箭头、勾）都是手绘 SVG，不用 emoji。
   ② 场景：每个故事一张背景（setScene），画在 #scnbg 里；小客人沿用版本 29 的房间背景。
   ③ 首页、故事页的场景小图（THUMB）。
   ④ 中性目标示意（goalFor）：放在小手旁边，告诉孩子「要做什么」，不标出正确选项在哪里，也不改变判题（文档 18）。
      版本 35（ENG-075）：上方这一行整个去掉了；GOAL 里只有「数一数」的点数（cnt）还用在选择题的目标图里。 */
const UO='#4B3326',UL=`stroke="${UO}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"`,ULN=`fill="none" stroke="${UO}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"`;
const UI={
  house:`<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M14 38 L40 16 L66 38" ${ULN} stroke-width="5"/><path d="M22 36 V64 H58 V36" ${ULN} stroke-width="5"/><rect x="34" y="46" width="12" height="18" rx="3" fill="${UO}"/></svg>`,
  book:`<svg viewBox="0 0 80 80" aria-hidden="true"><rect ${UL} x="18" y="12" width="44" height="56" rx="4" fill="#E3A93B"/><rect ${UL} x="14" y="16" width="8" height="48" rx="3" fill="#D9573B"/><path ${UL} d="M42 26 L45.5 34 L54 34.8 L47.6 40.4 L49.5 48.8 L42 44.4 L34.5 48.8 L36.4 40.4 L30 34.8 L38.5 34 Z" fill="#FBF3E4"/></svg>`,
  hand:`<svg viewBox="0 0 80 80" aria-hidden="true"><path d="M24 14 A13 13 0 0 1 46 14" fill="none" stroke="#D9573B" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="4 5"/><path ${UL} d="M30 58 V28 a5 5 0 0 1 10 0 V44 M40 40 a5 5 0 0 1 10 0 V46 M50 42 a5 5 0 0 1 10 0 V56 Q60 72 46 74 H40 Q30 74 26 64 L20 54 a5 5 0 0 1 8 -5 Z" fill="#FBF3E4"/></svg>`,
  speaker:`<svg viewBox="0 0 80 80" aria-hidden="true"><path ${UL} d="M12 31 H25 L42 17 V63 L25 49 H12 Z" fill="#E3A93B"/><path d="M51 30 Q57 40 51 50 M59 23 Q70 40 59 57" ${ULN} stroke-width="4"/></svg>`,
  arrow:`<svg viewBox="0 0 80 80" aria-hidden="true"><path ${UL} d="M12 30 H42 V14 L70 40 L42 66 V50 H12 Z" fill="#FBF3E4" stroke-width="4"/></svg>`,
  check:`<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M10 21 L17 28 L30 13" fill="none" stroke="${UO}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  steps:`<svg viewBox="0 0 90 60" aria-hidden="true"><g fill="#9C6B44" opacity=".75"><ellipse cx="10" cy="48" rx="6" ry="8" transform="rotate(-40 10 48)"/><ellipse cx="26" cy="56" rx="6" ry="8" transform="rotate(-40 26 56)"/><ellipse cx="40" cy="26" rx="6" ry="8" transform="rotate(-40 40 26)"/><ellipse cx="56" cy="34" rx="6" ry="8" transform="rotate(-40 56 34)"/><ellipse cx="70" cy="6" rx="6" ry="8" transform="rotate(-40 70 6)"/><ellipse cx="86" cy="14" rx="6" ry="8" transform="rotate(-40 86 14)"/></g></svg>`,
  zz:`<svg viewBox="0 0 60 60" aria-hidden="true"><path d="M30 8 H50 L30 30 H50" ${ULN} stroke-width="4"/><path d="M12 32 H24 L12 46 H24" ${ULN} stroke-width="3.4"/></svg>`
};
/* ---------- 场景（背景）：大块的地面/墙用拉伸的 SVG，树、房子、角色按原比例放在边上，不挡题目 ---------- */
const sBand=b=>`<svg class="band" viewBox="0 0 1200 820" preserveAspectRatio="none" aria-hidden="true">${b}</svg>`;
const sDeco=(cls,vb,b)=>`<svg class="deco ${cls}" viewBox="${vb}" aria-hidden="true">${b}</svg>`;
const S_SUN=`<circle cx="50" cy="50" r="44" fill="#EFC36A" opacity=".85"/>`;
const S_CLOUD=`<path d="M10 52 q30 -26 60 0 q24 -16 46 4 q-6 14 -24 14 h-70 q-20 0 -12 -18z" fill="#FBF3E4" ${UL} stroke-width="2"/>`;
const S_TREE=`<rect ${UL} x="58" y="110" width="24" height="130" rx="8" fill="#9C6B44"/><circle ${UL} cx="70" cy="90" r="64" fill="#8FAE83"/><circle cx="46" cy="70" r="7" fill="#D9573B"/><circle cx="92" cy="104" r="7" fill="#D9573B"/><circle cx="72" cy="52" r="7" fill="#D9573B"/>`;
const S_HILLS=`<rect width="1200" height="820" fill="#F3E6D0"/><path d="M0 330 Q260 270 560 312 T1200 300 V820 H0Z" fill="#B8C9A0"/><path d="M0 420 Q320 372 650 402 T1200 392 V820 H0Z" fill="#9DB98A"/>`;
const SCN={
  home:()=>sBand(`${S_HILLS}<path d="M-20 700 C90 680 230 500 350 495 S500 640 600 630 S720 480 790 485 S900 640 980 630 S1100 470 1220 460" fill="none" stroke="#E9D6B6" stroke-width="58" stroke-linecap="round"/><g fill="#D9573B"><circle cx="420" cy="780" r="6"/><circle cx="760" cy="760" r="6"/><circle cx="1000" cy="790" r="6"/></g>`)
    +sDeco('sun','0 0 100 100',S_SUN)+sDeco('cloud c1','0 0 130 80',S_CLOUD)+sDeco('cloud c2','0 0 130 80',S_CLOUD),
  picnic:()=>sBand(`${S_HILLS}<path ${UL} d="M200 560 H1000 L1110 820 H90 Z" fill="#FBF3E4"/>${[...Array(14).keys()].map(i=>`<path d="M${200+i*57} 560 L${90+i*73} 820" stroke="#EBA08A" stroke-width="22" opacity=".8"/>`).join('')}${[0,1,2,3].map(i=>`<path d="M${200-27*i} ${560+65*i+30} H${1000+27*i}" stroke="#EBA08A" stroke-width="20" opacity=".55"/>`).join('')}<path d="M200 560 H1000 L1110 820 H90 Z" fill="none" ${UL}/><g fill="#E3A93B"><circle cx="300" cy="790" r="6"/><circle cx="1000" cy="782" r="5"/></g>`)
    +sDeco('sun','0 0 100 100',S_SUN)+sDeco('cloud c1','0 0 130 80',S_CLOUD)+sDeco('tree tl','0 0 140 250',S_TREE)
    +sDeco('prop br','0 0 140 110',`<path d="M30 40 Q70 -10 110 40" ${ULN} stroke-width="4"/><path ${UL} d="M14 40 H126 L114 96 Q70 108 26 96 Z" fill="#E3A93B"/><path d="M22 60 H118 M24 78 H116" ${ULN} stroke-width="1.8"/>`),
  park:()=>sBand(`${S_HILLS}<path d="M420 820 Q520 600 600 420 Q680 600 780 820 Z" fill="#E9D6B6"/><g fill="#E3A93B"><circle cx="160" cy="760" r="7"/><circle cx="1060" cy="730" r="7"/></g><g fill="#FBF3E4"><circle cx="230" cy="790" r="7"/><circle cx="980" cy="790" r="7"/></g>`)
    +sDeco('cloud c2','0 0 130 80',S_CLOUD)
    +sDeco('tree tl big','0 0 200 260',`<rect ${UL} x="86" y="120" width="26" height="140" rx="8" fill="#9C6B44"/><circle ${UL} cx="64" cy="100" r="56" fill="#8FAE83"/><circle ${UL} cx="136" cy="90" r="50" fill="#8FAE83"/><circle ${UL} cx="100" cy="52" r="52" fill="#8FAE83"/>`)
    +sDeco('prop br','0 0 200 110',`<path d="M10 50 H190 M20 22 H180" fill="none" stroke="${UO}" stroke-width="14" stroke-linecap="round"/><path d="M10 50 H190 M20 22 H180" fill="none" stroke="#B97A4E" stroke-width="9" stroke-linecap="round"/><path d="M30 50 V100 M170 50 V100" ${ULN} stroke-width="8"/>`),
  party:()=>sBand(`<rect width="1200" height="820" fill="#F2DDBF"/>${[...Array(19).keys()].map(i=>[...Array(10).keys()].map(j=>`<circle cx="${i*64+16+(j%2)*32}" cy="${j*64+16}" r="4" fill="#E8C49B"/>`).join('')).join('')}<rect y="600" width="1200" height="220" fill="#D9B48A"/><rect y="592" width="1200" height="14" fill="#B98A5E"/><path d="M0 680 H1200 M0 760 H1200" stroke="#C49B6E" stroke-width="3"/><path d="M260 680 V760 M700 760 V820 M1000 680 V760 M480 606 V680" stroke="#C49B6E" stroke-width="3"/>`)
    +sDeco('bunting','0 0 1200 120',`<path d="M0 20 Q600 90 1200 20" ${ULN} stroke-width="2.4"/>${[...Array(12).keys()].map(i=>{const x=40+i*100,y=20+70*Math.sin(Math.PI*(x/1200))*.8;return `<path ${UL} d="M${x-22} ${y} L${x} ${y+50} L${x+22} ${y} Z" fill="${['#8FAE83','#E3A93B','#7FA6C2','#D9573B'][i%4]}"/>`}).join('')}`)
    +sDeco('prop bl2','0 0 140 120',`<rect ${UL} x="20" y="40" width="100" height="74" rx="6" fill="#8FAE83"/><rect ${UL} x="10" y="26" width="120" height="20" rx="5" fill="#8FAE83"/><path d="M70 26 V114" fill="none" stroke="#FBF3E4" stroke-width="10"/><path ${UL} d="M70 26 q-22 -24 -32 -6 q10 12 32 6 q22 -24 32 -6 q-10 12 -32 6" fill="#FBF3E4"/>`)
    +sDeco('kid br','0 0 120 140',`<path ${UL} d="M50 50 L62 14 L72 50 Z" fill="#8FAE83"/><circle ${UL} cx="62" cy="13" r="5" fill="#FBF3E4"/>${GART.rabbit('#E58A9A').replace('cx="44" cy="30" rx="10" ry="26"','cx="44" cy="40" rx="10" ry="16"').replace('cx="76" cy="30" rx="10" ry="26"','cx="76" cy="40" rx="10" ry="16"').replace(/cy="32" rx="4.5" ry="17"/g,'cy="41" rx="4.5" ry="10"')}`),
  beach:()=>sBand(`<rect width="1200" height="820" fill="#F3E6D0"/><rect y="270" width="1200" height="190" fill="#7FA6C2"/><path d="M60 320 q20 -12 40 0 q20 12 40 0 M420 310 q20 -12 40 0 q20 12 40 0 M780 330 q20 -12 40 0 q20 12 40 0 M1000 300 q20 -12 40 0 q20 12 40 0" fill="none" stroke="#FBF3E4" stroke-width="3" stroke-linecap="round"/><path d="M0 432 Q150 412 300 432 T600 432 T900 432 T1200 428 V820 H0Z" fill="#FBF3E4"/><path d="M0 444 Q150 426 300 444 T600 444 T900 444 T1200 440 V820 H0Z" fill="#EBCB8F"/><g fill="#D7B377"><circle cx="480" cy="720" r="4"/><circle cx="700" cy="760" r="4"/><circle cx="260" cy="700" r="3"/><circle cx="960" cy="700" r="4"/></g>`)
    +sDeco('sun','0 0 100 100',S_SUN)+sDeco('cloud c1','0 0 130 80',S_CLOUD)
    +sDeco('umb tl','0 0 240 260',`<path d="M110 250 L128 40" ${ULN} stroke-width="5"/><path ${UL} d="M10 70 Q120 -40 240 60 Z" fill="#D9573B"/><path ${UL} d="M50 63 Q100 -24 125 58 M125 58 Q155 -24 200 60" fill="#FBF3E4"/>`)
    +sDeco('kid br','0 0 120 90',`<g transform="translate(60 52)" ${UL}><ellipse cx="0" cy="0" rx="34" ry="22" fill="#E58E73"/><path d="M-28 -6 q-20 -14 -12 -32 q4 10 12 8 M28 -6 q20 -14 12 -32 q-4 10 -12 8" fill="#E58E73"/><path d="M-22 16 l-10 12 M-8 20 l-4 14 M8 20 l4 14 M22 16 l10 12" fill="none"/><circle cx="-9" cy="-6" r="3" fill="${UO}" stroke="none"/><circle cx="9" cy="-6" r="3" fill="${UO}" stroke="none"/></g>`),
  farm:()=>sBand(`<rect width="1200" height="820" fill="#F3E6D0"/><path d="M0 330 Q300 280 620 316 T1200 300 V820 H0Z" fill="#B8C9A0"/><path d="M0 420 Q320 388 640 412 T1200 404 V820 H0Z" fill="#9DB98A"/><path d="M300 400 H1200 M300 430 H1200" fill="none" stroke="#FBF3E4" stroke-width="8"/>${[...Array(9).keys()].map(i=>`<path d="M${310+i*110} 380 V450" stroke="#FBF3E4" stroke-width="12"/>`).join('')}<path d="M300 400 H1200 M300 430 H1200" fill="none" stroke="${UO}" stroke-width="1.4" opacity=".5"/><g fill="#E3A93B"><circle cx="980" cy="780" r="6"/><circle cx="260" cy="770" r="5"/></g>`)
    +sDeco('sun','0 0 100 100',S_SUN)+sDeco('cloud c2','0 0 130 80',S_CLOUD)
    +sDeco('barn tl','0 0 220 190',`<path ${UL} d="M10 72 L110 10 L210 72 Z" fill="#B4462F"/><rect ${UL} x="20" y="70" width="180" height="116" fill="#D9573B"/><rect ${UL} x="76" y="104" width="68" height="82" fill="#FBF3E4"/><path d="M76 104 L144 186 M144 104 L76 186" ${ULN}/><rect ${UL} x="92" y="78" width="36" height="20" fill="#FBF3E4"/>`)
    +sDeco('kid br','0 0 100 100',`<g ${UL}><ellipse cx="52" cy="66" rx="30" ry="24" fill="#E3A93B"/><circle cx="40" cy="40" r="20" fill="#E3A93B"/><path d="M20 40 L10 44 L20 48 Z" fill="#D9573B"/><path d="M58 62 q12 -10 22 0" fill="none"/><path d="M44 90 v8 M60 90 v8" fill="none"/></g><circle cx="34" cy="36" r="3" fill="${UO}"/>`),
  book:()=>'',sleep:()=>''
};
// 场景名：小客人用版本 29 的房间（room / night / garden 由 CSS 画），其他故事各用自己的
let SCN_NOW='';
function setScene(k){
  k=k||'home';document.body.dataset.scn=k;if(k===SCN_NOW)return;SCN_NOW=k;
  const el=$('#scnbg');if(el)el.innerHTML=SCN[k]?SCN[k]():'';
}
const sceneOf=st=>!st?'home':(st.custom?'room':(SCN[st.id]?st.id:'home'));
/* ---------- 首页、故事页的场景小图（200×200） ---------- */
const shortRabbit=c=>GART.rabbit(c).replace('cx="44" cy="30" rx="10" ry="26"','cx="44" cy="40" rx="10" ry="16"').replace('cx="76" cy="30" rx="10" ry="26"','cx="76" cy="40" rx="10" ry="16"').replace(/cy="32" rx="4.5" ry="17"/g,'cy="41" rx="4.5" ry="10"');
const tg=(art,x,y,w)=>`<svg x="${x}" y="${y}" width="${w}" height="${w*140/120}" viewBox="0 0 120 140" overflow="visible">${art}</svg>`;
const THUMB={
  guests:()=>`<rect width="200" height="200" fill="#F2DDBF"/>${[[30,30],[90,24],[150,40],[60,80],[130,96],[20,120],[176,120]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.4" fill="#E8C49B"/>`).join('')}<rect y="146" width="200" height="54" fill="#D9B48A"/>${tg(shortRabbit('#E58A9A'),16,98,44)}${tg(GART.cat('#6F9CC8'),62,78,62)}${tg(GART.dog('#E3B23B'),118,52,82)}`,
  picnic:()=>`<rect width="200" height="200" fill="#F3E6D0"/><circle cx="160" cy="44" r="18" fill="#EFC36A"/><path d="M0 92 Q100 70 200 90 V200 H0Z" fill="#9DB98A"/><path ${UL} d="M48 116 H152 L188 182 H12 Z" fill="#FBF3E4"/>${[0,1,2,3,4,5,6].map(i=>`<path d="M${52+i*16} 118 L${18+i*28} 180" stroke="#EBA08A" stroke-width="7" opacity=".85"/>`).join('')}<path d="M44 134 H156 M36 152 H164 M28 168 H172" stroke="#EBA08A" stroke-width="6" opacity=".55"/><path ${ULN} d="M48 116 H152 L188 182 H12 Z"/><path ${ULN} d="M128 92 Q146 66 164 92"/><path ${UL} d="M120 92 H172 L166 122 Q146 128 126 122 Z" fill="#E3A93B"/><path ${UL} d="M66 128 C56 120 44 126 45 138 C46 152 58 158 66 154 C74 158 86 152 87 138 C88 126 76 120 66 128Z" fill="#D9573B"/><path ${ULN} d="M66 128 Q66 120 70 116"/>`,
  park:()=>`<rect width="200" height="200" fill="#F3E6D0"/><path d="M0 116 Q100 100 200 114 V200 H0Z" fill="#9DB98A"/><rect ${UL} x="70" y="96" width="18" height="70" rx="6" fill="#9C6B44"/><circle ${UL} cx="60" cy="84" r="34" fill="#8FAE83"/><circle ${UL} cx="100" cy="76" r="32" fill="#8FAE83"/><circle ${UL} cx="80" cy="50" r="30" fill="#8FAE83"/><path d="M120 146 H186 M124 132 H182" fill="none" stroke="${UO}" stroke-width="12" stroke-linecap="round"/><path d="M120 146 H186 M124 132 H182" fill="none" stroke="#B97A4E" stroke-width="7" stroke-linecap="round"/><path ${ULN} d="M130 146 V168 M176 146 V168" stroke-width="5"/><circle ${UL} cx="40" cy="176" r="7" fill="#E3A93B"/><circle ${UL} cx="100" cy="184" r="7" fill="#FBF3E4"/>`,
  party:()=>`<rect width="200" height="200" fill="#F2DDBF"/>${[[30,110],[90,120],[160,104],[20,150],[180,150]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.4" fill="#E8C49B"/>`).join('')}<rect y="160" width="200" height="40" fill="#D9B48A"/><path d="M0 40 Q100 70 200 40" fill="none" stroke="${UO}" stroke-width="2.4"/><g ${UL}><path d="M30 48 L42 74 L54 54 Z" fill="#8FAE83"/><path d="M76 58 L88 84 L100 61 Z" fill="#E3A93B"/><path d="M122 59 L134 84 L146 57 Z" fill="#8FAE83"/><path d="M164 50 L176 74 L188 45 Z" fill="#E3A93B"/><rect x="56" y="128" width="88" height="34" rx="5" fill="#FBF3E4"/><rect x="72" y="104" width="56" height="26" rx="5" fill="#F2B7A6"/><rect x="97" y="86" width="6" height="18" fill="#7FA6C2"/></g><path d="M100 74 Q106 81 100 86 Q94 81 100 74Z" fill="#E3A93B"/>`,
  beach:()=>`<rect width="200" height="200" fill="#F3E6D0"/><rect y="78" width="200" height="46" fill="#7FA6C2"/><path d="M20 96 q10 -6 20 0 q10 6 20 0 M120 92 q10 -6 20 0 q10 6 20 0" fill="none" stroke="#FBF3E4" stroke-width="2.4" stroke-linecap="round"/><path d="M0 118 Q50 108 100 118 T200 116 V200 H0Z" fill="#EBCB8F"/><g ${UL}><path d="M66 176 L78 70" fill="none" stroke-width="4"/><path d="M22 84 Q76 30 132 80 Z" fill="#D9573B"/><circle cx="148" cy="156" r="22" fill="#FBF3E4"/><path d="M148 134 Q134 156 148 178 Q128 174 126 156 Q128 138 148 134Z" fill="#D9573B"/><path d="M148 134 Q162 156 148 178 Q168 174 170 156 Q168 138 148 134Z" fill="#E3A93B"/></g>`,
    bearhome:()=>`<rect width="200" height="200" fill="#F2DDBF"/><rect x="135" y="40" width="26" height="42" fill="#9C6B44" stroke="#4B3326" stroke-width="3.5" rx="3"/><path d="M20 95 L100 32 L180 95 Z" fill="#D9573B" stroke="#4B3326" stroke-width="4.5" stroke-linejoin="round"/><rect x="36" y="93" width="128" height="88" fill="#FBF3E4" stroke="#4B3326" stroke-width="4" rx="8"/><circle cx="100" cy="72" r="15" fill="#CFE0EA" stroke="#4B3326" stroke-width="3"/><line x1="100" y1="57" x2="100" y2="87" stroke="#4B3326" stroke-width="2.5"/><line x1="85" y1="72" x2="115" y2="72" stroke="#4B3326" stroke-width="2.5"/><rect x="80" y="116" width="40" height="65" fill="#B97A4E" stroke="#4B3326" stroke-width="3.5" rx="5"/><circle cx="112" cy="148" r="3.5" fill="#E3A93B" stroke="#4B3326" stroke-width="1.5"/><circle cx="54" cy="166" r="10" fill="#8FAE83" stroke="#4B3326" stroke-width="2"/><circle cx="146" cy="166" r="10" fill="#8FAE83" stroke="#4B3326" stroke-width="2"/><circle cx="54" cy="158" r="5" fill="#D9573B"/><circle cx="146" cy="158" r="5" fill="#E3A93B"/>`,
farm:()=>`<rect width="200" height="200" fill="#F3E6D0"/><circle cx="160" cy="46" r="18" fill="#EFC36A"/><path d="M0 128 Q100 112 200 126 V200 H0Z" fill="#9DB98A"/><g ${UL}><path d="M30 80 L80 44 L130 80 Z" fill="#B4462F"/><rect x="36" y="78" width="88" height="76" fill="#D9573B"/><rect x="62" y="108" width="36" height="46" fill="#FBF3E4"/><path d="M62 108 L98 154 M98 108 L62 154" fill="none"/></g><path d="M130 138 H200 M130 152 H200" fill="none" stroke="#FBF3E4" stroke-width="6"/><path d="M140 128 V162 M166 128 V162 M192 128 V162" fill="none" stroke="#FBF3E4" stroke-width="8"/>`
};
const thumbSVG=st=>`<svg viewBox="0 0 200 200" aria-hidden="true">${(THUMB[st.id]||THUMB.picnic)()}</svg>`;
/* ---------- 中性目标示意（版本 30～34 放在小手旁边；版本 35 起那一行去掉，只有 cnt 还用作选择题的目标图） ---------- */
const gW=(w,b)=>`<svg viewBox="0 0 ${w} 56" style="width:calc(var(--gh) * ${(w/56).toFixed(2)})" aria-hidden="true">${b}</svg>`;
const gRing=(cx,cy,r)=>`<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#D9573B" stroke-width="2.6" stroke-dasharray="5 5"/>`;
const gDot=(cx,cy,r,c='#C9AE86')=>`<circle ${UL} cx="${cx}" cy="${cy}" r="${r}" fill="${c}"/>`;
const gArrowR=(x1,x2,y)=>`<path ${ULN} d="M${x1} ${y} H${x2} M${x2-6} ${y-6} L${x2} ${y} L${x2-6} ${y+6}"/>`;
const GOAL={
  odd:()=>gW(84,`${gDot(18,42,10)}${gDot(66,42,10)}<path ${UL} d="M42 6 L53 25 H31 Z" fill="#D9573B"/>${gRing(42,18,16)}`),
  dir:()=>gW(110,`${[18,52].map(x=>gArrowR(x-12,x+12,30)).join('')}<path ${ULN} d="M98 30 H74 M80 24 L74 30 L80 36"/>${gRing(86,30,18)}`),
  big:()=>gW(104,`${gDot(22,34,10,'#D9573B')}${gDot(70,28,19,'#D9573B')}${gRing(70,28,26)}`),
  small:()=>gW(104,`${gDot(30,34,9,'#D9573B')}${gDot(76,28,19,'#D9573B')}${gRing(30,34,15)}`),
  more:()=>gW(118,`<ellipse ${UL} cx="26" cy="30" rx="22" ry="16" fill="#FBF3E4"/>${gDot(26,30,5,'#D9573B')}<ellipse ${UL} cx="88" cy="30" rx="22" ry="16" fill="#FBF3E4"/>${gDot(80,26,5,'#D9573B')}${gDot(96,26,5,'#D9573B')}${gDot(88,36,5,'#D9573B')}<ellipse cx="88" cy="30" rx="28" ry="22" fill="none" stroke="#D9573B" stroke-width="2.4" stroke-dasharray="5 5"/>`),
  cnt:n=>gW(76,`<ellipse ${UL} cx="38" cy="32" rx="34" ry="17" fill="#FBF3E4"/><ellipse cx="38" cy="32" rx="25" ry="11" fill="none" stroke="#C9AE86" stroke-width="1.6"/>${[[[38,30]],[[28,30],[48,30]],[[24,30],[38,30],[52,30]]][n-1].map(([x,y])=>gDot(x,y,5.5,'#D9573B')).join('')}`),   // 版本 35：挪进目标图后画成扁一点的盘子（以前圆盘＋一个点像眼睛）
  pos:k=>gW(80,`<rect ${UL} x="14" y="20" width="44" height="7" rx="2" fill="#B97A4E"/><path ${ULN} d="M20 27 V50 M52 27 V50"/>${gDot(...{on:[36,10],under:[36,44],beside:[70,44]}[k],7,'#D9573B')}`),
  mem:()=>gW(60,`<rect ${UL} x="10" y="6" width="40" height="44" rx="8" fill="#FBF3E4" stroke-dasharray="6 5"/><text x="30" y="40" text-anchor="middle" font-size="30" font-family="ZCOOL XiaoWei,serif" fill="${UO}">?</text>`),
  sort:()=>gW(110,`${gDot(14,22,7,'#D9573B')}${gDot(30,36,7,'#6F9CC8')}${gArrowR(44,60,30)}<path ${UL} d="M66 26 H106 L100 50 H72 Z" fill="#E3A93B"/>${gDot(80,20,6,'#D9573B')}${gDot(94,20,6,'#D9573B')}`),
  order:d=>gW(110,`${(d?[16,12,8]:[8,12,16]).map((r,i)=>gDot(20+i*32,46-r,r,'#D9573B')).join('')}`),
  beads:()=>gW(118,`<path d="M6 30 H112" stroke="#9C6B44" stroke-width="3"/>${[['#D9573B',16],['#E3A93B',40],['#D9573B',64]].map(([c,x])=>gDot(x,30,10,c)).join('')}<circle cx="94" cy="30" r="11" fill="#FBF3E4" stroke="#D9573B" stroke-width="2.6" stroke-dasharray="4 4"/>`),
  holes:()=>gW(112,`${gDot(18,28,12,'#D9573B')}${gArrowR(38,58,28)}<rect ${UL} x="66" y="6" width="44" height="44" rx="6" fill="#D9B48A"/><circle cx="88" cy="28" r="12" fill="#6B4A33"/>`),
  shadow:()=>{const a=ART['🐰'].replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'');return gW(112,`<svg x="0" y="2" width="44" height="52" viewBox="0 0 120 120">${a}</svg>${gArrowR(46,62,30)}<svg x="68" y="2" width="44" height="52" viewBox="0 0 120 120"><g style="filter:brightness(0)" opacity=".55">${a}</g></svg>`)},
  puzzle:()=>gW(112,`<path ${UL} d="M6 14 H26 Q26 6 32 6 Q38 6 38 14 H46 V46 H6 Z" fill="#8FAE83"/>${gArrowR(52,68,30)}<rect x="74" y="8" width="34" height="40" rx="4" fill="#FBF3E4" stroke="#D9573B" stroke-width="2.6" stroke-dasharray="5 5"/>`),
  tap:()=>gW(110,`${[18,52,86].map((x,i)=>`${gDot(x,32,11,'#D9573B')}<text x="${x}" y="14" text-anchor="middle" font-size="14" font-weight="700" fill="${UO}">${i+1}</text>`).join('')}`),
  share:()=>gW(104,`${[22,52,82].map(x=>`${gDot(x,14,8,'#FBF3E4')}<path ${ULN} d="M${x} 24 V34" stroke-dasharray="3 4"/>${gDot(x,44,7,'#E8833A')}`).join('')}`),
  flip:()=>gW(96,`<rect ${UL} x="8" y="6" width="34" height="44" rx="6" fill="#D9573B"/><rect ${UL} x="54" y="6" width="34" height="44" rx="6" fill="#FBF3E4"/>${gDot(71,28,9,'#E3A93B')}`),
  feed:()=>gW(110,`${gDot(16,30,10,'#E8833A')}${gArrowR(32,52,30)}<circle ${UL} cx="82" cy="30" r="22" fill="#F1D3B0"/><path ${UL} d="M72 32 Q82 44 92 32 Z" fill="#D9573B"/>`),
  conn:()=>gW(104,`${gDot(16,16,9,'#E3A93B')}${gDot(16,42,9,'#6F9CC8')}${gDot(88,16,9,'#6F9CC8')}${gDot(88,42,9,'#E3A93B')}<path d="M26 16 L78 42" stroke="#D9573B" stroke-width="3.4" stroke-linecap="round" stroke-dasharray="1 7"/>`),
  hello:()=>gW(60,`<g transform="rotate(-18 30 30)"><path ${UL} d="M22 52 Q10 46 12 30 L12 18 Q12 14 16 14 Q20 14 20 18 V28 V10 Q20 6 24 6 Q28 6 28 10 V26 V8 Q28 4 32 4 Q36 4 36 8 V26 V12 Q36 8 40 8 Q44 8 44 12 V36 Q44 50 32 54 Z" fill="#F1D3B0"/></g>`),
  plate:()=>gW(110,`${gDot(16,30,10,'#E8833A')}${gArrowR(32,52,30)}<ellipse ${UL} cx="84" cy="34" rx="24" ry="14" fill="#FBF3E4"/><circle cx="84" cy="32" r="8" fill="none" stroke="#D9573B" stroke-width="2.6" stroke-dasharray="4 4"/>`),
  cups:()=>gW(104,`${['#E58A9A','#6F9CC8','#E3B23B'].map((c,i)=>`<path ${UL} d="M${10+i*32} 18 H${32+i*32} L${29+i*32} 48 H${13+i*32} Z" fill="${c}"/>`).join('')}`),
  beds:()=>gW(112,`<rect ${UL} x="4" y="34" width="34" height="12" rx="4" fill="#8FAE83"/><rect ${UL} x="50" y="22" width="58" height="24" rx="6" fill="#8FAE83"/>${gDot(20,26,7,'#FBF3E4')}${gDot(78,14,10,'#FBF3E4')}`),
  hide:()=>gW(80,`<rect ${UL} x="34" y="30" width="10" height="24" fill="#9C6B44"/><circle ${UL} cx="39" cy="24" r="20" fill="#8FAE83"/><text x="68" y="40" text-anchor="middle" font-size="28" font-family="ZCOOL XiaoWei,serif" fill="${UO}">?</text>`)
};
/* ---------- 孩子页面显示文字吗（家长中心「显示文字」，默认不显示，只存在这台设备上） ---------- */
function applyText(){document.body.classList.toggle('nt',!S.showText)}

/* ================= 小熊的一天：故事 ================= */
const STORIES=[
 {id:'guests',icon:'🏡',title:'小熊的小客人',go:'今天有小客人来小熊家玩',intro:'今天有三位小客人来小熊家玩，我们一起照顾它们吧！',outro:'兔妈妈、猫爸爸、狗妈妈来接小客人啦！小客人说：谢谢小熊，谢谢你！',custom:true,task:'guests',steps:GUEST_STEPS,marks:['👋','😋','🥛','😴','🙈']},   // 版本 23 样板故事
 {id:'picnic',icon:'🧺',title:'小熊去野餐',go:'今天和小熊一起去野餐吧',intro:'今天天气真好，小熊要去野餐啦！我们一起帮它准备吧。',outro:'野餐准备好啦，小熊和朋友们吃得好开心！',steps:[['classify','准备野餐，先分一分、找一找'],['number','朋友们来了，数一数'],['compare','铺好野餐布，比一比大小'],['logic','小动物们有问题，帮它们想一想'],['pattern','吃饱啦，找找规律']]},
 {id:'park',icon:'🌳',title:'公园寻宝',intro:'小熊来到公园，听说这里藏着宝贝，我们一起去找找看！',outro:'宝贝都找到啦，你的眼睛真亮！',steps:[['observe','走进公园，仔细看一看'],['spatial','在草地上，拼一拼、找位置'],['memory','在大树下，记一记'],['number','坐下歇一歇，数一数'],['pattern','快到终点啦，找找规律']]},
 {id:'party',icon:'🎂',title:'小兔的生日派对',intro:'今天是小兔的生日，小熊要去帮忙布置派对！',outro:'派对布置好啦，小兔说谢谢你！',steps:[['pattern','布置派对，找找规律'],['number','客人来了，数一数'],['classify','帮小兔收拾，分一分、找一找'],['memory','派对上，记一记'],['compare','切蛋糕前，比一比大小']]},
 {id:'beach',icon:'🏖️',title:'海边一日游',intro:'小熊和爸爸妈妈去海边，沙滩上有好多好玩的！',outro:'海边玩得真开心，我们下次再来！',steps:[['observe','到海边啦，仔细看一看'],['compare','在沙滩上，比一比大小'],['spatial','堆沙子时，拼一拼、找位置'],['logic','坐下休息，想一想'],['memory','回家前，记一记']]},
 {id:'farm',icon:'🚜',title:'农场帮帮忙',intro:'小熊到爷爷的农场帮忙，小动物们都在等它！',outro:'农场的活都干完啦，爷爷夸小熊是好帮手！',steps:[['logic','小动物们有问题，帮它们想一想'],['classify','帮爷爷收拾，分一分、找一找'],['observe','在农场里，仔细看一看'],['number','在菜园里，数一数'],['spatial','最后，拼一拼、找位置']]}
];
let STORY_LOG=store.get('xxs-story',{last:'',plays:{}});
// 版本 19：故事小路按顺序走——下一站是最左边这一轮还没玩过的故事；5 个都玩过就开始新一轮
const storyPlays=s=>STORY_LOG.plays[s.id]||0;
const roundMin=()=>Math.min(...STORIES.map(storyPlays));
function pickStory(){const m=roundMin();return STORIES.find(s=>storyPlays(s)===m)}
// 一个故事的站：5 站故事 + 勾了「重点」的能力加一站（多个重点轮流来）
function storySeq(s){
  const seq=s.steps.map(x=>x[0]),fo=(S.focus||[]).filter(id=>DMAP[id]);
  if(fo.length)seq.push(fo[STORIES.reduce((a,x)=>a+storyPlays(x),0)%fo.length]);
  return seq;
}
// 版本 22：每站的文字只写场景和「这种能力一定会做的事」。这一站出什么题是从题库里随机抽的，不能写具体的东西（比如「贝壳」「影子」）
const stepText=(s,i,d)=>(s.steps[i]&&s.steps[i][1])||`加油站：再练一练${DMAP[d].name}`;
let TODAY=null,STORY_NOW=null;
function openStory(st){
  if(overLimit()){goSleep();return}
  const s=STORY_NOW=st||nextStory(),r=resumeFor(s.id),seq=r&&r.seq||storySeq(s);
  $('#stIc').innerHTML=thumbSVG(s);$('#stTitle').textContent=s.title;$('#stIntro').textContent=s.intro;   // 版本 30：大场景图；五站用圆圈（做完的打勾，下一站红圈）
  const cur=r?r.i:0;
  $('#stStops').innerHTML=seq.map((d,i)=>`<li class="${r&&i<r.i?'got':''}${i===cur?' cur':''}${i>=s.steps.length?' extra':''}" title="${DMAP[d].name}"><span>${r&&i<r.i?UI.check:''}</span><small>${i>=s.steps.length?'+':i+1}</small></li>`).join('');
  $('#stGoT').textContent=r?'接着玩！':'出发！';$('#stGo').setAttribute('aria-label',r?'接着玩':'出发');
  show('storyScr');setScene(sceneOf(s));say((kid()?kid()+'，':'')+(r?`我们接着玩${s.title}，还有 ${seq.length-r.i} 站！`:s.intro));
}
function startStory(){
  const s=STORY_NOW||nextStory(),r=resumeFor(s.id);
  clearResume();   // 接着玩时，过了下一站会重新记；换了别的故事，旧的进度就不要了（贴纸早已存好）
  begin(r&&r.seq||storySeq(s),'今日闯关',s,r);if(s===TODAY)TODAY=null;STORY_NOW=null;
}

/* ================= 陪伴小熊 ================= */
// 版本 30：陪玩小熊换成暖暖绘本画法（深棕描边、实心眼睛），挥手的爪子和眨眼保持原来的 class
const BEAR_SVG=`<svg viewBox="0 0 120 120" aria-hidden="true"><g class="b-paw"><circle cx="106" cy="94" r="11" fill="#B9784A" stroke="#4B3326" stroke-width="2.6"/></g><g stroke="#4B3326" stroke-width="2.6" stroke-linejoin="round"><circle cx="28" cy="30" r="15" fill="#B9784A"/><circle cx="92" cy="30" r="15" fill="#B9784A"/><circle cx="60" cy="64" r="42" fill="#B9784A"/><ellipse cx="60" cy="80" rx="20" ry="15" fill="#F1D3B0"/></g><circle cx="28" cy="30" r="7" fill="#F1D3B0"/><circle cx="92" cy="30" r="7" fill="#F1D3B0"/><g class="b-eyes"><circle cx="45" cy="58" r="5" fill="#4B3326"/><circle cx="75" cy="58" r="5" fill="#4B3326"/></g><ellipse cx="60" cy="73" rx="7" ry="5" fill="#4B3326"/><path d="M52 83 Q60 90 68 83" stroke="#4B3326" stroke-width="2.6" fill="none" stroke-linecap="round"/><circle cx="34" cy="76" r="6" fill="#E88C7A" opacity=".5"/><circle cx="86" cy="76" r="6" fill="#E88C7A" opacity=".5"/></svg>`;
let bearT=0,idleT=0;
function bear(state){const b=$('#buddy');if(!b)return;b.classList.remove('happy','think','wave','giggle');void b.offsetWidth;if(state&&state!=='idle')b.classList.add(state);clearTimeout(bearT);bearT=setTimeout(()=>b.classList.remove('happy','think','wave','giggle'),1600)}
const HINT={on:false,idle:0,stage:0,lastT:0,anims:[],busy:false,tok:-1,did:0};   // 版本 35（ENG-075）：没动作时的提示步骤，见「提示放进场景」
function clearIdle(){clearTimeout(idleT);HINT.on=false}
function armIdle(){clearIdle();HINT.on=true;HINT.idle=0;HINT.stage=0;HINT.lastT=Date.now()}   // 版本 35（ENG-075）：没动作时一步一步来，见「提示放进场景」；去掉 15 秒的「要不要小熊帮忙？」
function replayPrompt(){if(!G.R)return;
  if(G.R.mech==='hide'&&document.querySelector('#choices .ghide .guest.gone')){const two=G.R.key==='g_hide2';return speak(two?'g_who2':'g_who',two?'谁不见了？找出两位。':'谁不见了？点一点它。')}   // 版本 34（ENG-098）：已经躲好了，再提示说「谁不见了」，不再说「先记住它们」
  (!G.qShown&&G.R.pre)?speak(G.R.pre.key,G.R.pre.speech):speak(G.R.key,(G.verb||'')+G.R.speech)}

