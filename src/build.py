#!/usr/bin/env python3
"""把主源码 xiaoxiong.html 打包成可上传 Cloudflare Pages 的离线安装包。

用法：python3 build.py <版本号>        例如 python3 build.py 18
需要同目录下：xiaoxiong.html、_worker.js、manifest.json、icon-180/192/512.png、安装说明.txt
输出：dist/xiaoxiong-v<版本号>.zip（最外层是 _worker.js 和 xiaoxiong/ 文件夹）

做的事：
1. 去掉只给 claude.ai 预览用的 meta 和 Google Fonts 链接（iPad 离线时也没法加载），
   换成 PWA 需要的 head（manifest、主屏图标、全屏显示）。
2. 文末加上 service worker 注册。
3. 生成 sw.js，缓存名 xiaoxiong-v<版本号>（缓存名变了，设备才会更新）。
   页面先用缓存打开，同时在后台拉新版本；下一次打开用新版本。语音文件仍先读缓存。
4. 检查源码里「版本 N」和传入的版本号一致。
"""
import hashlib, os, re, sys, zipfile
HERE = os.path.dirname(os.path.abspath(__file__))
LAST_BUILD_FILE = os.path.join(HERE, 'dist', '.last_build')
HEAD_PRE = '<!doctype html>\n<html lang="zh-CN"><head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover,user-scalable=no">\n'
HEAD_MID = '<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n<meta name="apple-mobile-web-app-title" content="思维乐园">\n<meta name="apple-mobile-web-app-status-bar-style" content="default">\n<meta name="theme-color" content="#F3E6D0">\n<link rel="manifest" href="manifest.json">\n<link rel="apple-touch-icon" href="icon-180.png">\n<link rel="icon" href="icon-192.png">\n<style>:root{color-scheme:light;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);box-sizing:border-box;height:100%}body{margin:0;font:14px system-ui,-apple-system,sans-serif}img{max-width:100%}[hidden]{display:none!important}</style>\n</head><body>\n'
TAIL = "\n<script>\nif('serviceWorker' in navigator){addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))}\n</script>\n</body></html>\n"
SW = """const CACHE='xiaoxiong-v%s';
const FILES=['./','./index.html','./manifest.json','./icon-180.png','./icon-192.png','./icon-512.png'];
async function cleanVoice(){
  try{
    const r=await fetch('./voice/packs.json',{cache:'no-cache'});
    if(!r.ok)return;
    const rc=r.clone(),j=await r.json(),packs=j&&j.packs;
    if(!Array.isArray(packs)||!packs.length)return;
    await caches.open(CACHE).then(c=>c.put('./voice/packs.json',rc)).catch(()=>{});
    const keep=new Set();
    packs.forEach(p=>{if(p&&p.file)keep.add(p.file);if(p&&p.index)keep.add(p.index)});
    if(!keep.size)return;
    const c=await caches.open('xiaoxiong-voice'),reqs=await c.keys();
    await Promise.all(reqs.map(req=>{
      const name=new URL(req.url).pathname.split('/').pop();
      if(name&&!keep.has(name))return c.delete(req);
    }));
  }catch(e){}
}
function voiceRange(hit,range){
  const m=/bytes=(\d+)-(\d*)/.exec(range||'');
  if(!m)return hit;
  return hit.arrayBuffer().then(buf=>{
    const off=+m[1],end=m[2]?+m[2]:buf.byteLength-1,last=Math.min(end,buf.byteLength-1);
    if(off<0||off>last)return new Response(null,{status:416});
    const slice=buf.slice(off,last+1);
    return new Response(slice,{status:206,headers:{
      'Content-Type':hit.headers.get('Content-Type')||'application/octet-stream',
      'Content-Range':'bytes '+off+'-'+last+'/'+buf.byteLength,
      'Content-Length':String(slice.byteLength),
      'Accept-Ranges':'bytes'
    }});
  });
}
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(Promise.all([caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&k!=='xiaoxiong-voice').map(k=>caches.delete(k)))),cleanVoice()]).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/api/')||u.pathname.endsWith('/sw.js'))return;
  // 语音包文件名带内容哈希，内容不会变。整文件进长期缓存；按句子要的那一段从缓存里切，不必等整包下完。
  if(u.pathname.includes('/voice/')&&!u.pathname.endsWith('packs.json')){
    e.respondWith((async()=>{
      const c=await caches.open('xiaoxiong-voice');
      const key=new Request(u.origin+u.pathname);
      const hit=await c.match(key);
      const range=e.request.headers.get('range');
      if(hit)return range?voiceRange(hit,range):hit;
      const res=await fetch(e.request);
      // 页面负责把完整语音包写入缓存，缓存成功后才显示「离线就绪」。
      if(res&&res.ok&&res.status===200&&!u.pathname.endsWith('.bin')){
        e.waitUntil(c.put(key,res.clone()).catch(()=>{}));
      }
      return res;
    })());
    return;
  }
  // 页面、图标、清单：先回缓存，后台再拉新的。这一次打开不等网络；新版本到了，下次打开才换上。
  e.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    const cached=await cache.match(e.request,{ignoreSearch:true});
    const refresh=fetch(e.request).then(res=>{if(res&&res.ok)cache.put(e.request,res.clone());return res}).catch(()=>null);
    if(cached){e.waitUntil(refresh);return cached}
    const res=await refresh;
    if(res)return res;
    if(e.request.mode==='navigate'){
      const home=await cache.match('./index.html');
      if(home)return home;
    }
    return new Response('',{status:504});
  })());
});
"""

def to_index(src):
    lines = src.split('\n')
    title = lines[0]
    assert title.startswith('<title>'), '第一行应是 <title>'
    # 去掉 claude 预览 meta 与字体链接，直到第一个 <style>
    k = next(i for i, l in enumerate(lines) if l.startswith('<style>'))
    body = '\n'.join(lines[k:])
    return HEAD_PRE + title + '\n' + HEAD_MID + body.rstrip('\n') + '\n' + TAIL

def read_parts_bytes():
    """若存在 src/parts/ 目录，按文件名自然排序拼接所有模块原始字节；否则返回 None。"""
    parts_dir = os.path.join(HERE, 'parts')
    if not os.path.isdir(parts_dir):
        return None
    chunks = []
    for fname in sorted(os.listdir(parts_dir)):
        if fname.endswith(('.html', '.css', '.js')):
            with open(os.path.join(parts_dir, fname), 'rb') as f:
                chunks.append(f.read())
    return b''.join(chunks)

def build_source(check_version=None, force=False):
    """若存在 src/parts/ 模块化目录，校验未被手改且版本一致后拼接生成单一权威源码 src/xiaoxiong.html。"""
    out_html = os.path.join(HERE, 'xiaoxiong.html')
    assembled_bytes = read_parts_bytes()
    if assembled_bytes is not None:
        assembled_hash = hashlib.sha256(assembled_bytes).hexdigest()
        if not force and os.path.exists(out_html) and os.path.exists(LAST_BUILD_FILE):
            with open(LAST_BUILD_FILE, 'r', encoding='utf-8') as f:
                last_hash = f.read().strip()
            with open(out_html, 'rb') as f:
                cur_bytes = f.read()
            cur_hash = hashlib.sha256(cur_bytes).hexdigest()
            if last_hash and cur_hash != last_hash and cur_bytes != assembled_bytes:
                sys.exit('xiaoxiong.html 被手改过，请把改动搬进 src/parts/（确认搬完后删掉 src/dist/.last_build 或还原 xiaoxiong.html，或加 --force 覆盖）')
        src = assembled_bytes.decode('utf-8').replace('\r\n', '\n')
        if check_version is not None:
            m = re.search(r'版本 (\d+)</small>', src)   # 家长中心标题里的版本号（代码注释里也会出现「版本 N」，所以要带上 </small>）
            if not m or m.group(1) != check_version:
                sys.exit(f'源码里的版本号是 {m and m.group(1)}，和传入的 {check_version} 不一致，请先改 src/parts/03_dom.html 家长中心里的「版本 N」')
        if not os.path.exists(out_html) or open(out_html, 'rb').read() != assembled_bytes:
            with open(out_html, 'wb') as f:
                f.write(assembled_bytes)
        os.makedirs(os.path.dirname(LAST_BUILD_FILE), exist_ok=True)
        with open(LAST_BUILD_FILE, 'w', encoding='utf-8') as f:
            f.write(assembled_hash + '\n')
        return src
    src = open(out_html, 'r', encoding='utf-8').read()
    if check_version is not None:
        m = re.search(r'版本 (\d+)</small>', src)
        if not m or m.group(1) != check_version:
            sys.exit(f'源码里的版本号是 {m and m.group(1)}，和传入的 {check_version} 不一致，请先改家长中心里的「版本 N」')
    return src

def main():
    args = sys.argv[1:]
    force = '--force' in args
    pos = [a for a in args if a != '--force']
    if len(pos) != 1 or not pos[0].isdigit():
        sys.exit('用法：python3 build.py <版本号> [--force]')
    v = pos[0]
    src = build_source(check_version=v, force=force)
    os.makedirs(os.path.join(HERE, 'dist'), exist_ok=True)
    out = os.path.join(HERE, 'dist', f'xiaoxiong-v{v}.zip')
    with zipfile.ZipFile(out, 'w', zipfile.ZIP_DEFLATED) as z:
        z.write(os.path.join(HERE, '_worker.js'), '_worker.js')
        portal_path = os.path.join(HERE, 'portal.html')
        if os.path.exists(portal_path):
            with open(portal_path, 'r', encoding='utf-8') as f:
                portal_html = re.sub(r'推荐日常玩 · v\d+', f'推荐日常玩 · v{v}', f.read())
            z.writestr('portal.html', portal_html.encode('utf-8'))
            z.writestr('index.html', portal_html.encode('utf-8'))
        z.writestr('xiaoxiong/', '')
        z.writestr('xiaoxiong/sw.js', SW % v)
        z.writestr('xiaoxiong/index.html', to_index(src))
        for f in ['manifest.json', '安装说明.txt', 'schema.sql', 'icon-180.png', 'icon-192.png', 'icon-512.png']:
            z.write(os.path.join(HERE, f), 'xiaoxiong/' + f)
        # 小熊语音包（tools/voice/make_voice.py 生成在 src/voice/）：packs.json 和它列出的文件
        vdir = os.path.join(HERE, 'voice'); pj = os.path.join(vdir, 'packs.json'); note = '没有语音包，游戏会用系统声音'
        if os.path.exists(pj):
            import json
            packs = json.load(open(pj, encoding='utf-8')).get('packs', [])
            z.write(pj, 'xiaoxiong/voice/packs.json')
            total = 0
            for p in packs:
                # 版本 28：核对语音包没有被改动。文件名里的哈希是内容 sha1 的前 10 位；索引的最后一段要正好到文件末尾。
                # （把 .bin 传到家长电脑时，传输工具曾往 MP3 里插入额外信息，导致每一句的位置都错开、听起来被截断）
                import hashlib
                bp = os.path.join(vdir, p['file'])
                if os.path.exists(bp):
                    data = open(bp, 'rb').read()
                    want = p['file'].split('.')[1]
                    if hashlib.sha1(data).hexdigest()[:len(want)] != want:
                        sys.exit(f"{p['file']} 的内容和文件名里的校验码对不上（文件被改动过），不能打包。请重新传一份没被改动的语音包。")
                    idx = json.load(open(os.path.join(vdir, p['index']), encoding='utf-8'))
                    end = max((o + l for o, l in idx.values()), default=0)
                    if end != len(data):
                        sys.exit(f"{p['file']} 的长度（{len(data)}）和索引（{end}）对不上，不能打包")
                for f in (p['file'], p['index']):
                    fp = os.path.join(vdir, f)
                    if not os.path.exists(fp):
                        sys.exit(f'packs.json 里列的 {f} 不存在，请重新生成语音包')
                    z.write(fp, 'xiaoxiong/voice/' + f, compress_type=zipfile.ZIP_STORED if f.endswith('.bin') else zipfile.ZIP_DEFLATED)
                    total += os.path.getsize(fp)
            note = f"语音包 {len(packs)} 种（{'、'.join(p['id'] for p in packs)}），共 {total/1e6:.1f} MB"
    print('已生成', out, '｜', note)

if __name__ == '__main__':
    main()
