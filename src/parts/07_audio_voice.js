/* ================= 声音与语音 ================= */
/* 音频结构：音效 → 轻回声 → 压限器（防止爆音）；背景音乐单独一路，说话时自动压低 */
let ac=null,sfxBus=null,musicBus=null,master=null,voiceOut=null,speechUnlocked=false,silentEl=null;
function silentWav(){const n=4410,b=new ArrayBuffer(44+n*2),v=new DataView(b);const w=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i))};
  w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,44100,true);v.setUint32(28,88200,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
  return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))}

function audio(){
  try{
    if(!ac){
      ac=new (window.AudioContext||window.webkitAudioContext)();
      const comp=ac.createDynamicsCompressor();comp.threshold.value=-18;comp.ratio.value=4;comp.connect(ac.destination);
      master=ac.createGain();master.connect(comp);voiceOut=ac.createGain();voiceOut.connect(master);
      sfxBus=ac.createGain();musicBus=ac.createGain();sfxBus.connect(master);musicBus.connect(master);
      const d=ac.createDelay(),fb=ac.createGain(),lp=ac.createBiquadFilter(),wet=ac.createGain();
      d.delayTime.value=.17;fb.gain.value=.2;lp.type='lowpass';lp.frequency.value=2000;wet.gain.value=.22;
      sfxBus.connect(d);d.connect(lp);lp.connect(fb);fb.connect(d);lp.connect(wet);wet.connect(master);
      applyVol();
    }
    if(ac.state!=='running')ac.resume().catch(()=>{});
    unlockPackEl();
    try{if(navigator.audioSession&&!recState)navigator.audioSession.type='playback'}catch(e){}
    try{if(!navigator.audioSession&&!silentEl){silentEl=new Audio(silentWav());silentEl.setAttribute('playsinline','');const p=silentEl.play();if(p&&p.catch)p.catch(()=>{silentEl=null})}}catch(e){}
    if(!speechUnlocked&&'speechSynthesis' in window){try{const u=new SpeechSynthesisUtterance('嗯');u.volume=0;u.onstart=()=>{speechUnlocked=true};speechSynthesis.speak(u)}catch(e){}}
    if(S.music&&!S.mute)startMusic();
  }catch(e){}
}
['touchend','click'].forEach(ev=>document.addEventListener(ev,()=>{if(!S.mute)audio()},true));
function applyVol(){
  if(!ac)return;const t=ac.currentTime;
  sfxBus.gain.setTargetAtTime(S.mute?0:S.sfx/100,t,.05);
  voiceOut.gain.setTargetAtTime(S.mute?0:1,t,.05);
  musicBus.gain.setTargetAtTime(S.mute||!S.music?0:(speaking?.25:1),t,.15);
}
/* 小铃铛 / 木琴音色：正弦基音 + 少量泛音，快起慢落 */
function bell(f,t,dur,v,bus){
  if(!ac)return;bus=bus||sfxBus;
  try{
    const s=ac.currentTime+t,g=ac.createGain();g.connect(bus);
    g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.008);g.gain.exponentialRampToValueAtTime(.0008,s+dur);
    [[1,1],[2,.22],[3.01,.06]].forEach(([m,a])=>{const o=ac.createOscillator(),og=ac.createGain();o.frequency.value=f*m;og.gain.value=a;o.connect(og).connect(g);o.start(s);o.stop(s+dur+.05)});
  }catch(e){}
}
function blip(f1,f2,t,dur,v){
  if(!ac)return;
  try{const s=ac.currentTime+t,o=ac.createOscillator(),g=ac.createGain();o.type='sine';
    o.frequency.setValueAtTime(f1,s);o.frequency.exponentialRampToValueAtTime(f2,s+dur*.8);
    g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.015);g.gain.exponentialRampToValueAtTime(.0008,s+dur);
    o.connect(g).connect(sfxBus);o.start(s);o.stop(s+dur+.05)}catch(e){}
}
const C5=523.25,D5=587.33,E5=659.25,G5=783.99,A5=880,C6=1046.5,E6=1318.5,G6=1568;
const WINS=[[C5,E5,G5,C6],[G5,E5,G5,C6],[E5,G5,A5,C6],[C5,D5,E5,G5]];
/* 版本 31：提示音更欢快：点一下＝泡泡，答对＝小号嗒哒，答错＝「嗯？」（仍然温和），
   下一题＝闪闪，完成/升星＝嗒哒加鼓掌；每次音高随机变一点（-2/0/+2/+3 半音）。仍然是现场合成，没有外部文件；调用的地方没变。
   合成参数照 previews/eng069-sfx/试听页源码.html。 */
let SFX_SHIFT=1,noiseBuf=null;
const sfxVary=()=>{SFX_SHIFT=Math.pow(2,rand([-2,0,0,2,3])/12)};
const sfxT=t=>ac.currentTime+t+.02;
function sBell(f,t,dur,v){bell(f*SFX_SHIFT,t,dur,v)}
function sBlip(f1,f2,t,dur,v,type){if(!ac)return;try{f1*=SFX_SHIFT;f2*=SFX_SHIFT;const s=sfxT(t),o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';
  o.frequency.setValueAtTime(f1,s);o.frequency.exponentialRampToValueAtTime(f2,s+dur*.8);
  g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.015);g.gain.exponentialRampToValueAtTime(.0008,s+dur);
  o.connect(g).connect(sfxBus);o.start(s);o.stop(s+dur+.05)}catch(e){}}
function sBrass(f,t,dur,v){if(!ac)return;try{f*=SFX_SHIFT;const s=sfxT(t),g=ac.createGain(),lp=ac.createBiquadFilter();lp.type='lowpass';lp.Q.value=1;   // 小号：圆润的铜管，滤波器打开再收回
  lp.frequency.setValueAtTime(500,s);lp.frequency.linearRampToValueAtTime(2600,s+.06);lp.frequency.exponentialRampToValueAtTime(1100,s+dur);
  g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.04);g.gain.setValueAtTime(v*.8,s+dur*.6);g.gain.exponentialRampToValueAtTime(.0008,s+dur);
  lp.connect(g).connect(sfxBus);
  [-5,5].forEach(dt=>{const o=ac.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=dt;o.connect(lp);o.start(s);o.stop(s+dur+.05)})}catch(e){}}
function sNoise(t,dur,v,freq,q){if(!ac)return;try{if(!noiseBuf){const n=ac.sampleRate;noiseBuf=ac.createBuffer(1,n,n);const ch=noiseBuf.getChannelData(0);for(let i=0;i<n;i++)ch[i]=Math.random()*2-1}
  const s=sfxT(t),src=ac.createBufferSource(),bp=ac.createBiquadFilter(),g=ac.createGain();src.buffer=noiseBuf;bp.type='bandpass';bp.frequency.value=freq;bp.Q.value=q||1;
  g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.003);g.gain.exponentialRampToValueAtTime(.0008,s+dur);
  src.connect(bp).connect(g).connect(sfxBus);src.start(s,Math.random()*.5);src.stop(s+dur+.05)}catch(e){}}
const PENTA6=[1046.5,1174.7,1318.5,1568,1760,2093,1977];
function sSparkle(t,n,v,gap){for(let i=0;i<n;i++)sBell(rand(PENTA6)*(Math.random()<.4?2:1),t+i*(gap||.05),.5,v*(1-i/n*.5))}
function sApplause(t,dur,v){if(speaking)v*=.5;for(let i=0;i<55;i++){const x=Math.random();sNoise(t+x*x*dur,.035,v*(1-x*.7)*(.5+Math.random()*.5),1200+Math.random()*1800,1.5)}}   // 小熊在说话时鼓掌小声一半
const sGood=()=>{sfxVary();sBrass(G5,0,.13,.15);[C5,E5,G5].forEach(f=>sBrass(f,.15,.7,.11));sBell(C6*2,.18,.8,.06);sSparkle(.25,6,.06)};   // 小号嗒哒
const sUp=()=>{sfxVary();sBrass(G5,0,.14,.15);[C5,E5,G5,C6].forEach(f=>sBrass(f,.17,1.1,.1));sSparkle(.25,8,.05);sApplause(.35,1.8,.22)};   // 嗒哒加鼓掌
const sSoft=()=>{sfxVary();sBlip(330,392,0,.18,.1,'triangle');sBlip(392,494,.2,.26,.09,'triangle')};   // 嗯？
const sDing=()=>{sfxVary();[G6,C6*2,2637].forEach((f,i)=>sBell(f,i*.06,.6,.08))};   // 闪闪
let lastPop=0;
const sPop=()=>{const n=performance.now();if(n-lastPop<180)return;lastPop=n;sfxVary();sBlip(420,1150,0,.09,.09)};   // 泡泡

/* 背景音乐：五声音阶的八音盒小曲，音量很低 */
const MEL=[C5,E5,G5,A5,G5,E5,D5,E5,C5,D5,E5,G5,E5,D5,C5,0];
const BASS=[130.81,196,220,196];
let musicT=0,nextT=0,step=0;
function startMusic(){
  if(!ac||musicT)return;nextT=ac.currentTime+.1;step=0;
  musicT=setInterval(()=>{while(nextT<ac.currentTime+.35){const f=MEL[step%16];if(f)bell(f,nextT-ac.currentTime,1.3,.045,musicBus);if(step%4===0)bell(BASS[(step/4)%4],nextT-ac.currentTime,1.8,.05,musicBus);nextT+=.44;step++}},100);
  applyVol();
}
function stopMusic(){clearInterval(musicT);musicT=0}

/* 语音：自动挑这台电脑上最自然的普通话声音（排除粤语） */
let voices=[],zhVoice=null,speaking=false,curU=null,lastSpeech='还没读过';
function vScore(v){
  const n=v.name,l=(v.lang||'').toLowerCase();
  if(/hk|yue|cantonese/i.test(l+n))return -1;
  if(!/^zh|cmn/.test(l))return -1;
  let s=10;
  if(/xiaoxiao/i.test(n))s+=100;else if(/xiaoyi|xiaohan|xiaomo|xiaochen/i.test(n))s+=90;
  if(/natural|neural|premium|enhanced/i.test(n))s+=40;
  if(/online/i.test(n))s+=15;
  if(/google/i.test(n))s+=50;
  if(/ting-?ting|lili|yu-?shu/i.test(n))s+=45;
  if(/huihui|yaoyao|kangkang/i.test(n))s+=10;
  if(/cn/.test(l))s+=8;
  return s;
}
function loadVoices(){
  try{voices=speechSynthesis.getVoices().filter(v=>vScore(v)>=0).sort((a,b)=>vScore(b)-vScore(a));
    zhVoice=voices.find(v=>v.name===S.voiceName)||voices[0]||null;
    if(!$('#panelWrap').hidden)fillVoices();
    if(voices.length){const w=$('#voiceWarn');if(w&&!/App/.test(w.textContent))w.hidden=true}
  }catch(e){}
}
try{loadVoices();speechSynthesis.onvoiceschanged=loadVoices;setTimeout(loadVoices,800)}catch(e){}
function checkVoiceSupport(){
  const el=$('#voiceWarn');if(!el)return;
  const inApp=/MicroMessenger|QQ\/|Weibo|DingTalk|AlipayClient/i.test(navigator.userAgent);
  let msg='';
  if(!('speechSynthesis' in window))msg=inApp?'现在是在微信等 App 里打开的，这里不能读题。请点右上角「…」，选「在浏览器打开」。':'这个浏览器不支持读题。iPhone/iPad 请用 Safari，安卓手机请用 Chrome。';
  else if(PACK&&PACK.idxReady&&PACK.id===S.voicePack)msg='';   // 版本 24：小熊的语音包能用，就不提示设备没有中文语音
  else if(!voices.length)msg=inApp?'在微信等 App 里打开时可能没有读题声音，建议点右上角「…」选「在浏览器打开」。':'这台设备没找到普通话语音，所以没有读题声音（音效正常）。安卓手机：设置里搜索「文字转语音」，把语言设为中文；iPhone：设置 → 辅助功能 → 朗读内容 → 声音，下载中文语音。';
  el.textContent=msg;el.hidden=!msg;
}
setTimeout(checkVoiceSupport,1500);
function say(t){
  if(!S.voice||S.mute)return;
  if(playPack(t))return;   // 有小熊的语音包、并且这句话的每个片段都有，就用小熊的声音
  sayTTS(t);
}
function sayTTS(t){   // 系统朗读（小熊的声音用不了时兜底）
  stopRecPlay();
  try{
    const busy=speechSynthesis.speaking||speechSynthesis.pending;
    if(busy)speechSynthesis.cancel();
    if(speechSynthesis.paused)speechSynthesis.resume();
    const go=(plain)=>{
      const isEnSpeech=(typeof isEnUI==='function'&&isEnUI())||/^[A-Za-z0-9\s,.!?'"-]+$/.test(String(t||'').trim());
      const u=new SpeechSynthesisUtterance(t);curU=u;let started=false;
      u.lang=isEnSpeech?'en-US':((!plain&&zhVoice)?zhVoice.lang:'zh-CN');if(!isEnSpeech&&!plain&&zhVoice)u.voice=zhVoice;
      u.rate=S.rate;u.pitch=1.08;u.volume=1;
      u.onstart=()=>{started=true;speaking=true;speechUnlocked=true;lastSpeech=(plain?'默认声音':'所选声音')+'开口了';applyVol()};
      u.onend=()=>{if(curU===u){speaking=false;applyVol()}};
      u.onerror=e=>{lastSpeech='出错：'+(e&&e.error||'未知')+(plain?'（默认声音）':'');if(curU===u){speaking=false;applyVol()}
        if(!plain&&!started&&curU===u&&e&&e.error!=='interrupted'&&e.error!=='canceled')go(true)};
      speechSynthesis.speak(u);
      if(!plain)setTimeout(()=>{if(!started&&curU===u){lastSpeech='所选声音没开口，改用默认声音';try{speechSynthesis.cancel()}catch(e){}go(true)}},1500);
    };
    if(busy)setTimeout(()=>go(false),120);else go(false);
  }catch(e){}
}
const hush=()=>{try{speechSynthesis.cancel()}catch(e){}stopRecPlay();try{stopClap()}catch(e){}speaking=false;applyVol()};
/* 家长录音：存在这台设备的 IndexedDB 里；开了云端保存才会同步到家长自己的 Cloudflare */
const REC={},BUF={};let curSrc=null,recState=null;
function stopRecPlay(){if(curSrc){try{curSrc.onended=null;curSrc.stop()}catch(e){}curSrc=null}stopPack()}
function playRec(key,force){
  const r=REC[key];if(!r||!ac||S.mute||(!S.voice&&!force))return false;
  try{speechSynthesis.cancel()}catch(e){}stopRecPlay();
  if(ac.state!=='running')ac.resume().catch(()=>{});
  const go=b=>{const src=ac.createBufferSource(),g=ac.createGain();src.buffer=b;g.gain.value=1.5;src.connect(g);g.connect(voiceOut);
    curSrc=src;speaking=true;applyVol();src.onended=()=>{if(curSrc===src){curSrc=null;speaking=false;applyVol()}};src.start()};
  if(BUF[key]){go(BUF[key]);return true}
  decodeAB(r.buf.slice(0)).then(b=>{BUF[key]=b;go(b)}).catch(()=>{delete BUF[key]})
  return true;
}
function speak(key,text){
  for(const fn of HOOKS.beforeSpeak)if(fn(key,text)===true)return;
  if(!(key&&REC[key]&&playRec(key)))say(text);
  HOOKS.afterSpeak.forEach(fn=>fn(key,text));
}
// 版本 26：解码音频。老一些的 iOS Safari 只认回调写法、不返回 Promise，两种都接住；出错把原因带出来
function decodeAB(ab){return new Promise((res,rej)=>{let done=false;const ok=b=>{if(!done){done=true;res(b)}},bad=e=>{if(!done){done=true;rej(e||new Error('解码失败'))}};
  try{const p=ac.decodeAudioData(ab,ok,bad);if(p&&p.then)p.then(ok,bad)}catch(e){bad(e)}})}
/* ---------- 小熊的语音包（版本 21）：提前生成好的儿童音色，静音模式下也能播 ----------
   一句话按标点切成片段，每个片段在语音包里查；全部都有才用小熊的声音，否则整句交给系统朗读（不混用）。
   孩子的小名不在语音包里：小熊说话时跳过名字，气泡里照样显示。
   语音包由 tools/voice/make_voice.py 生成到 voice/：packs.json + 每种声音的 .bin（音频拼在一起）和 .json（索引）。 */
let EPACK=null,ESINFO=null,ES=null,PACKS=null,PACK=null,packTok=0,packSrcs=[],packPlaying=false,packEndCbs=[];
const segKey=s=>s.replace(/\s+/g,'');
// 去掉小名、开头的标点；以「和」开头时补上「你」。
function packNorm(t){
  let s=String(t||'');const n=kid();if(n)s=s.split(n).join('');
  s=s.replace(/^[，。！？、；：～…,.!?~\s]+/,'');if(n&&/^和/.test(s))s='你'+s;return s;
}
function packSegs(t){
  let s=String(t||'');const n=kid();if(n)s=s.split(n).join('');
  s=s.replace(/^[，。！？、；：～…,.!?~\s]+/,'');
  const parts=s.split(/([，。！？、；：～…,.!?~]+)/),out=[];
  for(let i=0;i<parts.length;i+=2){
    let seg=segKey(parts[i]||'');const punc=parts[i+1]||'';if(!seg)continue;
    if(n&&!out.length&&/^和/.test(seg))seg='你'+seg;
    out.push({seg,pause:/[。！？.!?]/.test(punc)?.3:(punc?.14:.05)});
  }
  return out;
}
function noteMiss(t){try{const m=store.get('xxs-voice-miss',[]);const k=String(t).slice(0,80);if(!m.includes(k)){m.push(k);store.set('xxs-voice-miss',m.slice(-200))}}catch(e){}}
// 版本 26：iPhone 上 Web Audio 解码小熊语音失败时，改用 <audio> 直接播放 MP3（iOS 一定支持，静音模式也能听到）
const packEl=(()=>{try{const a=new Audio();a.setAttribute('playsinline','');a.preload='auto';return a}catch(e){return null}})();let packElUnlocked=false;
function unlockPackEl(){if(!packEl||packElUnlocked||packPlaying)return;packElUnlocked=true;try{packEl.src=silentWav();const p=packEl.play();if(p&&p.catch)p.catch(()=>{if(!packPlaying)packElUnlocked=false})}catch(e){packElUnlocked=false}}
// 整包还没到时，按索引只取这一句的字节。服务器若忽略 Range 把整文件返回来，就顺手当整包留下。
function pkSlice(pk,off,len){
  if(pk.buf)return Promise.resolve(pk.buf.slice(off,off+len));
  const hit=pk.parts&&pk.parts.get(off);if(hit)return hit;
  // 整包正在下时，普通的 Range 会排在整包后面。这一句单独发，不必等十几兆下完。
  const p=fetch(pk.file,{cache:'no-store',headers:{Range:'bytes='+off+'-'+(off+len-1)}}).then(r=>{
    if(!r.ok)throw 0;
    return r.arrayBuffer().then(buf=>{
      if(r.status===200&&buf.byteLength===pk.size){pk.buf=buf;pk.parts=null;return buf.slice(off,off+len)}
      if(r.status!==206||buf.byteLength!==len)throw 0;
      return buf;
    });
  });
  pk.parts=pk.parts||new Map();pk.parts.set(off,p);
  p.then(()=>{},()=>{if(pk.parts)pk.parts.delete(off)});
  return p;
}
function sliceURL(pk,k){
  pk.url=pk.url||{};if(pk.url[k])return Promise.resolve(pk.url[k]);
  const span=pk.idx[k];if(!span)return Promise.reject(0);
  return pkSlice(pk,span[0],span[1]).then(ab=>{if(!pk.url[k])pk.url[k]=URL.createObjectURL(new Blob([ab],{type:'audio/mpeg'}));return pk.url[k]});
}
function packIsActive(pk){
  const enUI=typeof isEnUI==='function'&&isEnUI();
  return (pk===PACK&&pk.id===S.voicePack)||(pk===EN&&(echoOn()||S.enMode===true||enUI))||(pk===ES&&(S.enMode===true||enUI));
}
async function pullBin(pk){
  if(!pk?.idxReady||!packIsActive(pk)||pk.offlineReady||pk.pulling)return;
  clearTimeout(pk.retryTimer);
  pk.pulling=true;
  drawPackState();
  try{
    if(!pk.buf){
      const response=await fetch(pk.file);
      if(response.status!==200)throw new Error('下载未完成');
      const buf=await response.arrayBuffer();
      if(buf.byteLength!==pk.size)throw new Error('语音包大小不符');
      pk.buf=buf;pk.parts=null;
    }
    // 首次打开时 Service Worker 可能还没接管，页面也能完成离线缓存。
    const cache=await caches.open('xiaoxiong-voice');
    await Promise.all([
      cache.match(pk.file).then(hit=>hit||cache.put(pk.file,new Response(pk.buf,{headers:{'Content-Type':'application/octet-stream'}}))),
      cache.match(pk.indexFile).then(hit=>hit||cache.put(pk.indexFile,new Response(JSON.stringify(pk.idx),{headers:{'Content-Type':'application/json'}}))),
    ]);
    pk.offlineReady=true;
    pk.pullFailed=false;
  }catch(e){
    pk.pullFailed=true;
    const delay=[5000,15000,30000][pk.retries++];
    if(delay&&navigator.onLine!==false&&packIsActive(pk))pk.retryTimer=setTimeout(()=>pullBin(pk),delay);
  }finally{
    pk.pulling=false;
    drawPackState();
  }
}
// 索引到了就能读题。整包晚 1.5 秒再下，免得和第一句抢带宽；下完后离线也能播。
function bindPack(pk,p){
  pk.file='voice/'+p.file;
  pk.indexFile='voice/'+p.index;
  pk.size=Math.max(...Object.values(pk.idx).map(([off,len])=>off+len));
  pk.idxReady=true;pk.loading=false;pk.retries=0;
  pk.retryTimer=setTimeout(()=>pullBin(pk),1500);
}
function packStatus(pk){
  if(!pk)return '未就绪';
  if(pk.offlineReady)return '离线就绪';
  if(pk.pulling)return '可按句联网播放，正在准备离线语音';
  if(pk.pullFailed)return pk.buf?'已下载，离线缓存未完成':'可按句联网播放，整包下载未完成';
  if(pk.idxReady)return '可按句联网播放，等待下载整包';
  return pk.failed?'索引加载失败':pk.loading?'正在加载索引':'未就绪';
}
function playPackEl(segs,my,t){
  if(!packEl){packPlaying=false;speaking=false;sayTTS(t);return}
  let i=0;
  const fail=e=>{if(my!==packTok)return;packEl.onended=packEl.onerror=null;PACK.err2=String((e&&(e.name||e.message))||e);packPlaying=false;speaking=false;applyVol();sayTTS(t)};
  const next=()=>{
    if(my!==packTok)return;
    if(i>=segs.length){packPlaying=false;speaking=false;PACK.okN=(PACK.okN||0)+1;applyVol();fireSpeechEnd();return}
    const x=segs[i++];
    sliceURL(PACK,x.seg).then(url=>{
      if(my!==packTok)return;
      packEl.onended=()=>{if(my===packTok)setTimeout(next,x.pause*1000)};
      packEl.onerror=()=>fail(new Error('音频播放出错'));
      try{packEl.src=url;const p=packEl.play();if(p&&p.catch)p.catch(fail)}catch(e){fail(e)}
    }).catch(fail);
  };
  next();
}
function stopPack(){packTok++;packSrcs.forEach(s=>{try{s.onended=null;s.stop()}catch(e){}});packSrcs=[];if(packEl){try{packEl.onended=packEl.onerror=null;packEl.pause()}catch(e){}}if(packPlaying){packPlaying=false;speaking=false;applyVol();fireSpeechEnd()}}
function fireSpeechEnd(){const c=packEndCbs;packEndCbs=[];c.forEach(f=>{try{f()}catch(e){}})}
// 生成的每段声音前后都带一段静音（前约 0.2 秒、后约 1 秒），拼成一句话会停顿太久：解码时找出真正有声音的部分，只播这一段
// 版本 27：剪得温和一些——阈值从 0.012 降到 0.003；版本 62 适配晓晓 HD 轻起音，再降至 0.0015（约 -56 dB），前留 0.06 秒、后留 0.15 秒
function trimInfo(b,lead){
  const d=b.getChannelData(0),sr=b.sampleRate,thr=.0015,pad=lead==null?.06:lead;let i=0,j=d.length-1;
  while(i<d.length&&Math.abs(d[i])<thr)i++;while(j>i&&Math.abs(d[j])<thr)j--;
  if(i>=j)return{b,off:0,dur:b.duration};
  const off=Math.max(0,i/sr-pad),end=Math.min(b.duration,j/sr+.15);return{b,off,dur:end-off};
}
function packBuf(k){
  if(PACK.dec[k])return Promise.resolve(PACK.dec[k]);
  const [off,len]=PACK.idx[k];return pkSlice(PACK,off,len).then(ab=>decodeAB(ab.slice(0))).then(b=>PACK.dec[k]=trimInfo(b));
}
// 版本 28：整句优先。语音包里的 key 是去掉标点的句子或片段；从左到右找能覆盖整句的最长的几块（最好就是整句一块），拼接只用来兜底
function packCover(segs){
  const n=segs.length,best=new Array(n+1).fill(null);best[n]=[];
  for(let i=n-1;i>=0;i--){let key='';
    const keys=[];for(let j=i;j<n;j++){key+=segs[j].seg;keys.push([j+1,key])}
    for(let q=keys.length-1;q>=0;q--){const [j,k]=keys[q];if(PACK.idx[k]&&best[j]){best[i]=[{seg:k,pause:segs[j-1].pause}].concat(best[j]);break}}
  }
  return best[0];
}
function playPack(t){
  if(!PACK||!PACK.idxReady||PACK.id!==S.voicePack||!ac||S.mute||!S.voice)return false;   // 家长选了系统声音时不用语音包
  const raw=packSegs(t);if(!raw.length)return false;
  const segs=packCover(raw);if(!segs){noteMiss(t);return false}
  try{speechSynthesis.cancel()}catch(e){}
  if(curSrc){try{curSrc.onended=null;curSrc.stop()}catch(e){}curSrc=null}
  stopPack();const my=packTok;packPlaying=true;speaking=true;applyVol();lastSpeech='小熊语音 '+PACK.id;
  if(PACK.mode==='el'){playPackEl(segs,my,t);return true}
  if(ac.state!=='running')ac.resume().catch(()=>{});
  Promise.all(segs.map(x=>packBuf(x.seg))).then(bufs=>{
    if(my!==packTok)return;
    let at=ac.currentTime+.03;
    bufs.forEach((x,i)=>{const src=ac.createBufferSource(),g=ac.createGain();src.buffer=x.b;g.gain.value=1.4;src.connect(g);g.connect(voiceOut);src.start(at,x.off,x.dur);packSrcs.push(src);at+=x.dur+segs[i].pause;
      if(i===bufs.length-1)src.onended=()=>{if(my!==packTok)return;packSrcs=[];packPlaying=false;speaking=false;PACK.okN=(PACK.okN||0)+1;applyVol();fireSpeechEnd()}});
  }).catch(e=>{if(my!==packTok)return;PACK.err=String((e&&(e.name||e.message))||e);if(e===0||(e&&e.name==='TypeError')){packPlaying=false;speaking=false;applyVol();sayTTS(t);return}PACK.bad=(PACK.bad||0)+1;PACK.mode='el';playPackEl(segs,my,t)});   // 解码失败：这一句改用 <audio> 播，以后也都用 <audio>。句子还没取到就改用系统声音，不把以后都锁死在 <audio>
  return true;
}
function packLabel(p){return '小熊 · '+p.name}
async function loadPackList(){
  try{const r=await fetch('voice/packs.json',{cache:'no-cache'});if(r.ok){const j=await r.json();const all=(j&&j.packs)||[];EPACK=all.find(p=>p.kind==='echo')||null;ESINFO=all.find(p=>p.kind==='ensent')||null;PACKS=all.filter(p=>p.kind!=='echo'&&p.kind!=='ensent');if(!PACKS.length)PACKS=null}}catch(e){}   // 版本 32：kind:'echo' 是英文回声包；版本 39：kind:'ensent' 是英文整句。都不出现在「读题的声音」里
  if(PACKS&&PACKS.length&&S.voicePack&&!PACKS.find(p=>p.id===S.voicePack))S.voicePack=PACKS[0].id;
  if(S.voicePack)loadPack(S.voicePack);
  loadEcho();   // 版本 32：英文回声开着才下载英文包；版本 39：英文模式开着也要下载（小花、大小用 en1）
  loadEs();   // 版本 39：英文模式开着才下载英文整句包 es1
  if(!$('#panelWrap').hidden)fillVoices();
}
async function loadPack(id){
  const p=PACKS&&PACKS.find(x=>x.id===id);if(!p){PACK=null;return false}
  if(PACK&&PACK.id===id&&(PACK.idxReady||PACK.loading)){if(PACK.idxReady&&!PACK.offlineReady)pullBin(PACK);return !!PACK.idxReady}
  const want=id;PACK={id,idx:{},dec:{},buf:null,loading:true,file:'voice/'+p.file};drawPackState();
  try{
    const ix=await fetch('voice/'+p.index).then(r=>{if(!r.ok)throw 0;return r.json()});
    if(!PACK||PACK.id!==want)return false;
    PACK.idx=ix;bindPack(PACK,p);drawPackState();checkVoiceSupport();return true;
  }catch(e){if(PACK&&PACK.id===want){PACK.loading=false;PACK.failed=true}drawPackState();return false}
}
function drawPackState(){if($('#panelWrap').hidden)return;fillVoiceTip();drawDiag()}
addEventListener('online',()=>{
  if(!PACKS){loadPackList();return}
  if(S.voicePack&&!PACK?.idxReady)loadPack(S.voicePack);
  if(!EN?.idxReady)loadEcho();
  if(!ES?.idxReady)loadEs();
  for(const pk of [PACK,EN,ES])if(pk?.idxReady){pk.retries=0;pullBin(pk)}
});
/* ---------- 版本 32（ENG-094，13 第 8 节 7.10）：英文回声 ----------
   做对后小熊先说中文词，停 0.5 秒，再说英文词（「红色！…Red!」）。英文声音 F1 Ana（edge-tts en-US-AnaNeural，-10%），
   单独放在一个小语音包 en1 里（packs.json 里 kind:'echo'，不出现在「读题的声音」里），不动 e2。
   en1 里还放了 e2 没有的 11 个中文词（红色、黄色……枕头，同样的 e2 参数生成），中文词先用 e2，e2 没有才用 en1。
   家长中心「英文回声」默认开，只存在这台设备上（S.echo，不同步）；关掉就不下载 en1，做对后和 v31 一样。
   拖放题每放对一个都说；和这一题里上一个英文词相同时只叮一声。孩子放得快时最多再排一个，再多的只叮一声。 */
const ECHO_GAP=.5;
const ECHO_PAUSE=typeof TEST_CFG.echoPause==='number'&&TEST_CFG.echoPause>=0?TEST_CFG.echoPause:1500;   // 版本 44（ENG-108，13 第 8 节 7.84）：每个词说完停大约 1.5 秒，等她跟着说。不出提示，她不说也照常往下走
const CORE_W='bunny cat dog bear fish bird pig sheep hen apple banana strawberry carrot egg corn cake red blue yellow green pink big small one two three four five cup bed car star umbrella flower ball tree kite boots shell hat'.split(' ');   // 核心词表 40 个（文档 22 第 4 节）
let EN=null;   // {idx,buf,dec,loading,failed}
const echoOn=()=>S.echo!==false;
const echoPackInfo=()=>EPACK;
async function loadEcho(){
  const enUI=typeof isEnUI==='function'&&isEnUI();
  if(!echoOn()&&S.enMode!==true&&!enUI)return false;const p=echoPackInfo();if(!p)return false;
  if(EN&&EN.id===p.id&&(EN.idxReady||EN.loading)){if(EN.idxReady&&!EN.offlineReady)pullBin(EN);return !!EN.idxReady}
  const want=p.id;EN={id:p.id,idx:{},dec:{},buf:null,loading:true,file:'voice/'+p.file};
  try{
    const ix=await fetch('voice/'+p.index).then(r=>{if(!r.ok)throw 0;return r.json()});
    if(!EN||EN.id!==want)return false;
    EN.idx=ix;bindPack(EN,p);drawPackState();return true;
  }catch(e){if(EN&&EN.id===want){EN.loading=false;EN.failed=true}drawPackState();return false}
}
const echoReady=()=>!!(EN&&EN.idxReady&&ac&&S.voice&&!S.mute&&(echoOn()||enTalk()));   // 版本 39：英文小客人局里，回声开关关着也说英文词；中文局仍要开关开着
function enBuf(pk,k,lead){
  const ck=lead==null?k:k+'\0'+lead;
  if(pk.dec[ck])return Promise.resolve(pk.dec[ck]);
  const [off,len]=pk.idx[k];return pkSlice(pk,off,len).then(ab=>decodeAB(ab.slice(0))).then(b=>pk.dec[ck]=trimInfo(b,lead));
}
function enURL(pk,k){return sliceURL(pk,k)}
// 中文词从哪里来：e2 有就用 e2（和点东西报名字是同一段声音），没有用 en1 里补的；家长选了设备自带的声音时用系统朗读
function zhPart(w){
  if(PACK&&PACK.idxReady&&PACK.id===S.voicePack&&PACK.idx[w.zh])return [PACK,w.zh];
  if(EN.idx[w.zh]&&(S.voicePack||!voices.length))return [EN,w.zh];
  return null;
}
// 说一个词：opt.enOnly 只说英文（数一数：小熊刚说完「一共有三个草莓！」，等它说完、停 0.5 秒再说「Three!」）
function sayEcho(w,opt){
  opt=opt||{};
  return new Promise(res=>{
    if(!echoReady()||!EN.idx[w.en])return res(false);
    let fin=false;const end=v=>{if(!fin){fin=true;res(v)}};
    const go=()=>{
      if(!echoReady())return end(false);
      const zh=opt.enOnly?null:zhPart(w),parts=(zh?[zh]:[]).concat([[EN,w.en]]);
      let lead=0;
      if(!opt.enOnly&&!zh){sayTTS(w.zh+'！');lead=.4+w.zh.length*.3/(S.rate||.9)}   // 系统声音读中文，估个时长再说英文
      else stopPack();
      const my=packTok;packPlaying=true;speaking=true;applyVol();lastSpeech='英文回声 '+w.en;
      packEndCbs.push(()=>end(true));
      setTimeout(()=>end(false),(lead+5)*1000);   // 保险：怎么样都不会一直等
      if(PACK&&PACK.mode==='el'||EN.mode==='el'){echoEl(parts,my,lead);return}
      if(ac.state!=='running')ac.resume().catch(()=>{});
      Promise.all(parts.map(([pk,k])=>enBuf(pk,k))).then(bufs=>{
        if(my!==packTok)return;
        let at=ac.currentTime+.03+lead;
        bufs.forEach((x,i)=>{const src=ac.createBufferSource(),g=ac.createGain();src.buffer=x.b;g.gain.value=1.4;src.connect(g);g.connect(voiceOut);src.start(at,x.off,x.dur);packSrcs.push(src);at+=x.dur+ECHO_GAP;
          if(i===bufs.length-1)src.onended=()=>{if(my!==packTok)return;packSrcs=[];packPlaying=false;speaking=false;applyVol();fireSpeechEnd()}});
      }).catch(e=>{if(my!==packTok)return;if(e===0||(e&&e.name==='TypeError')){packPlaying=false;speaking=false;applyVol();fireSpeechEnd();return}EN.mode='el';EN.err=String((e&&(e.name||e.message))||e);echoEl(parts,my,lead)});   // 解码失败（老 iPhone）：改用 <audio> 播。这一句还没取到就不改播放方式
    };
    if(opt.afterSpeech){const t0=Date.now();const wq=()=>{if(fin)return;if(!speaking||Date.now()-t0>4000)setTimeout(go,ECHO_GAP*1000);else setTimeout(wq,80)};setTimeout(wq,60)}
    else go();
  });
}
function echoEl(parts,my,lead){
  if(!packEl){packPlaying=false;speaking=false;applyVol();fireSpeechEnd();return}
  let i=0;
  const next=()=>{
    if(my!==packTok)return;
    if(i>=parts.length){packPlaying=false;speaking=false;applyVol();fireSpeechEnd();return}
    const [pk,k]=parts[i++];
    sliceURL(pk,k).then(url=>{
      if(my!==packTok)return;
      packEl.onended=()=>{if(my===packTok)setTimeout(next,ECHO_GAP*1000)};
      packEl.onerror=()=>{if(my!==packTok)return;packEl.onended=packEl.onerror=null;packPlaying=false;speaking=false;applyVol();fireSpeechEnd()};
      try{packEl.src=url;const p=packEl.play();if(p&&p.catch)p.catch(packEl.onerror)}catch(e){packEl.onerror()}
    }).catch(()=>{if(my!==packTok)return;packPlaying=false;speaking=false;applyVol();fireSpeechEnd()});
  };
  setTimeout(next,lead*1000);
}
// 一题里的回声排队：同词只叮、最多再排一个；换题自动清空
let ECHO={tok:-1,q:Promise.resolve(),busy:0,last:''};
function echoWord(id,opt){
  if(!id||!echoReady())return false;const w=WMAP[id];if(!w||!EN.idx[w.en])return false;
  if(ECHO.tok!==token)ECHO={tok:token,q:Promise.resolve(),busy:0,last:''};
  if(ECHO.last===id||ECHO.busy>=2)return false;
  if(ECHO.wake)ECHO.wake();
  ECHO.last=id;ECHO.busy++;const my=token,E_=ECHO;
  wordPut(id);
  E_.q=E_.q.then(()=>{if(my!==token)return;bearSay(opt&&opt.enOnly?`${w.en}!`:`${w.zh}！${w.en}!`,2200);return sayEcho(w,opt)}).then(ok=>ok&&my===token?new Promise(r=>{if(E_.hasVerb||E_.busy>1)setTimeout(r,350);else{const tid=setTimeout(()=>{E_.wake=null;r()},ECHO_PAUSE);E_.wake=()=>{clearTimeout(tid);E_.wake=null;setTimeout(r,200)}}}):0).then(()=>{E_.busy--},()=>{E_.busy--});
  return true;
}
const echoBusy=()=>ECHO.tok===token&&ECHO.busy>0;
// 版本 55（ENG-117）：4 个高频生活动词（Open / Wash / Yummy / Sleep）绑定因果互动节点
const VERB_TXT={verb_open:'Open!',verb_wash:'Wash, wash!',verb_yummy:'Yummy, yummy!',verb_sleep:'Sleep, sleep!'};
function sayVerbRaw(id){
  return new Promise(res=>{
    const txt=VERB_TXT[id];if(!txt||S.mute||!S.voice)return res(false);
    const useEs=enTalk()&&ES&&ES.idxReady&&ES.idx&&ES.idx[id];
    const pk=useEs?ES:(echoReady()&&EN&&EN.idx&&EN.idx[id]?EN:null);
    if(!pk||!ac)return res(false);
    if(enTalk()||(SCREEN==='end'&&G&&G.en))window.__ensaid.push(id);
    stopPack();const my=packTok;packPlaying=true;speaking=true;applyVol();lastSpeech='高频动词 '+txt;
    let fin=false;const end=v=>{if(!fin){fin=true;res(v)}};
    packEndCbs.push(()=>end(true));setTimeout(()=>end(false),4000);
    if(pk.mode==='el'){echoEl([[pk,id]],my,0);return}
    if(ac.state!=='running')ac.resume().catch(()=>{});
    enBuf(pk,id,useEs?.09:.06).then(x=>{
      if(my!==packTok)return;
      const src=ac.createBufferSource(),g=ac.createGain();src.buffer=x.b;g.gain.value=1.4;src.connect(g);g.connect(voiceOut);
      src.start(ac.currentTime+.03,x.off,x.dur);packSrcs.push(src);
      src.onended=()=>{if(my!==packTok)return;packSrcs=[];packPlaying=false;speaking=false;applyVol();fireSpeechEnd()};
    }).catch(e=>{if(my!==packTok)return;if(e===0||(e&&e.name==='TypeError')){packPlaying=false;speaking=false;applyVol();fireSpeechEnd();return}pk.mode='el';pk.err=String((e&&(e.name||e.message))||e);echoEl([[pk,id]],my,0)});
  });
}
function playVerb(id,opt){
  opt=opt||{};const txt=VERB_TXT[id];if(!txt||S.mute||!S.voice)return false;
  const ok=(enTalk()&&ES&&ES.idxReady&&ES.idx&&ES.idx[id])||(echoReady()&&EN&&EN.idx&&EN.idx[id]);
  if(!ok)return false;
  if(opt.immediate){if(opt.bubble!==false)bearSay(txt,1800);sayVerbRaw(id);return true}
  if(ECHO.tok!==token)ECHO={tok:token,q:Promise.resolve(),busy:0,last:''};
  ECHO.hasVerb=true;if(ECHO.wake)ECHO.wake();
  ECHO.busy++;const my=token,E_=ECHO;
  E_.q=E_.q.then(()=>{if(my!==token)return;if(opt.bubble!==false)bearSay(txt,1800);return sayVerbRaw(id)}).then(r=>r&&my===token?new Promise(w=>setTimeout(w,150)):0).then(()=>{E_.busy--},()=>{E_.busy--});
  return true;
}
// 版本 34（ENG-097，13 第 8 节 7.15 第 ① 项）：中文模式里一题要放好几个的（分篮子、喂小客人、送床、排队、分胡萝卜、连线、翻牌……），
// 只在第一个有英文词的放对时说「中文！…English!」，后面放对只叮一声、发光动画照旧；选择题、数一数、喂食（只放一个）不变。
// 版本 44（ENG-108，13 第 8 节 7.83）：中文局也是每放对一样都说，说完停一下。ZH_ECHO 是中文局说什么：
// 'A' 每题第一样说「中文！…English!」，后面每样只说英文词；'B' 每样都说「中文！…English!」；'C' 每样只说英文词
const ZH_ECHO='A';
function echoDrag(w){if(w)wordPut(w);if(!w||G.noEcho)return false;const first=!G.echoDone,ok=echoWord(w,ZH_ECHO==='C'||(ZH_ECHO==='A'&&!first)?{enOnly:true}:undefined);if(ok)G.echoDone=true;return ok}
// 这一局她亲手放对、点对的词（结尾「今天的三个词」从这里挑）。没开声音也记
/* 版本 44（ENG-108，13 第 8 节 7.83、7.84）：结尾「家长看」里的「今天的三个词」。从这一局她亲手放对的核心词里挑三个，
   尽量不和上一局重复（上一局挑的记在这台设备上 xxs-w3，不同步）。英文回声和英文模式都关着时不显示。 */
function words3(){
  if(G.w3)return G.w3;
  const got=(G.words||[]).filter(w=>CORE_W.includes(w));if(!got.length||(!echoOn()&&S.enMode!==true))return G.w3=[];
  const last=store.get('xxs-w3',[]),a=shuffle(got.filter(w=>!last.includes(w))),b=shuffle(got.filter(w=>last.includes(w)));
  G.w3=a.concat(b).slice(0,3);store.set('xxs-w3',G.w3);return G.w3;
}
function words3Text(){const w=words3();return w.length?`今天的${w.length===3?'三个':''}词：${w.map(id=>`${WMAP[id].en.toLowerCase()}（${WMAP[id].zh}）`).join('、')}。这一局她亲手放对过。平时指着真的东西说给她听，停一下，等她跟着说。`:''}
function wordPut(id){if(!id||!G||!WMAP[id])return;G.words=G.words||[];if(!G.words.includes(id))G.words.push(id)}
const echoDone=()=>ECHO.tok===token?ECHO.q:Promise.resolve();

function idb(){return new Promise((res,rej)=>{const q=indexedDB.open('xxs-voice',1);q.onupgradeneeded=()=>q.result.createObjectStore('rec');q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)})}
async function recTx(mode,fn){const db=await idb();return new Promise((res,rej)=>{const tx=db.transaction('rec',mode);const r=fn(tx.objectStore('rec'));tx.oncomplete=()=>res(r&&r.result);tx.onerror=()=>rej(tx.error)})}
async function recLoadAll(){
  try{const db=await idb();const st=db.transaction('rec').objectStore('rec');const c=st.openCursor();
    c.onsuccess=()=>{const cur=c.result;if(cur){REC[cur.key]=cur.value;cur.continue()}else drawRecCount()}}catch(e){}
}
recLoadAll();
