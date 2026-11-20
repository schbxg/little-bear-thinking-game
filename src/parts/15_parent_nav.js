/* ================= 版本 54（13 第 8 节 7.99）＋版本 55（ENG-119）：家长陪玩关卡调度（1.5 秒长按防误触＋真实停语音） ================= */
(()=>{
  function stopStageAudio(){
    ++token;
    seqTok++;
    packEndCbs.length=0;
    clearIdle();
    clearTimeout(demoIdleT);
    hintStopDemo();
    clearSel();
    hush();
  }
  function prevStation(){
    if(!G||!G.seq||G.i<=0)return false;
    stopStageAudio();
    G.i--;
    if(G.marks)G.marks[G.i]='';
    if(G.got)G.got=G.got.slice(0,G.i);
    saveResume();
    if(typeof drawTray==='function')drawTray();
    if(typeof nextRound==='function')nextRound();
    return true;
  }
  function nextStation(){
    if(!G||!G.seq||G.i>=G.seq.length-1)return false;
    stopStageAudio();
    G.i++;
    saveResume();
    if(typeof drawTray==='function')drawTray();
    if(typeof nextRound==='function')nextRound();
    return true;
  }
  function initStageNav(){
    if(document.getElementById('stageNavModal'))return;
    const modal=document.createElement('div');
    modal.id='stageNavModal';
    modal.className='stage-nav-modal';
    modal.hidden=true;
    modal.innerHTML=`
      <div class="stage-nav-mask"></div>
      <div class="stage-nav-card" role="dialog" aria-label="关卡调度导航">
        <div class="stage-nav-tip">🌱 家长陪玩导航</div>
        <div class="stage-nav-btns">
          <button type="button" class="snav-btn snav-prev" id="snavPrev"><span class="snav-arrow">◀</span> 上一站</button>
          <button type="button" class="snav-btn snav-home" id="snavHome"><span class="snav-ic">🏠</span> 回家</button>
          <button type="button" class="snav-btn snav-next" id="snavNext">下一站 <span class="snav-arrow">▶</span></button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    const prevBtn=modal.querySelector('#snavPrev'),homeBtn=modal.querySelector('#snavHome'),nextBtn=modal.querySelector('#snavNext'),mask=modal.querySelector('.stage-nav-mask');
    let autoTimer=null;
    function openNav(){
      if(SCREEN!=='play'||!G||!G.seq)return;
      prevBtn.classList.toggle('disabled',G.i<=0);
      nextBtn.classList.toggle('disabled',G.i>=G.seq.length-1);
      modal.hidden=false;
      modal.classList.add('open');
      clearTimeout(autoTimer);
      autoTimer=setTimeout(closeNav,4000);
    }
    function closeNav(){
      clearTimeout(autoTimer);
      modal.classList.remove('open');
      setTimeout(()=>{modal.hidden=true},200);
    }
    mask.onclick=closeNav;
    prevBtn.onclick=e=>{e.stopPropagation();if(prevBtn.classList.contains('disabled'))return;closeNav();prevStation()};
    homeBtn.onclick=e=>{e.stopPropagation();closeNav();stopStageAudio();show('home')};
    nextBtn.onclick=e=>{e.stopPropagation();if(nextBtn.classList.contains('disabled'))return;closeNav();nextStation()};
    const tr=document.getElementById('tray');
    if(tr){
      let trT=null,sx=0,sy=0;
      const cancelHold=()=>{if(trT){clearTimeout(trT);trT=null}};
      tr.addEventListener('pointerdown',e=>{
        if(SCREEN!=='play')return;
        cancelHold();
        sx=e.clientX||0;sy=e.clientY||0;
        trT=setTimeout(()=>{trT=null;openNav()},1500);
      });
      tr.addEventListener('pointermove',e=>{
        if(!trT)return;
        if(Math.hypot((e.clientX||0)-sx,(e.clientY||0)-sy)>24)cancelHold();
      });
      ['pointerup','pointercancel','pointerleave'].forEach(ev=>tr.addEventListener(ev,cancelHold));
    }
    window.addEventListener('keydown',e=>{if(SCREEN==='play'){if(e.key==='['||e.key==='PageUp')prevStation();else if(e.key===']'||e.key==='PageDown')nextStation()}});
    window.ENG110=Object.assign(window.ENG110||{},{openNav,closeNav,prevStation,nextStation,stopStageAudio,getInternal:()=>({S,P,G})});
  }
  initStageNav();
})();

show('home');
})();
</script>
