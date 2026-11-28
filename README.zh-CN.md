# 小熊思维乐园 (Little Bear Thinking Land)

[English](./README.md) | [简体中文](./README.zh-CN.md)

面向学龄前儿童（2～4 岁）的中英双语思维启蒙游戏。零构建依赖、支持离线安装（PWA），并支持可选的 Cloudflare Pages 云端同步。

- **发布导航页**：https://xiaoxiong-game.pages.dev/
- **中文版入口**：https://xiaoxiong-game.pages.dev/xiaoxiong/
- **英文版入口**：https://xiaoxiong-game.pages.dev/xiaoxiong/?lang=en

## 界面预览

<table>
  <tr>
    <td align="center"><img src="./docs/screenshots/home.png" alt="首页 8 个故事小路" width="280"/><br/><sub><b>首页 8 个绘本故事（中英切换）</b></sub></td>
    <td align="center"><img src="./docs/screenshots/story-play.png" alt="绘本互动关卡" width="280"/><br/><sub><b>《小熊的小客人》互动关卡</b></sub></td>
    <td align="center"><img src="./docs/screenshots/parent-center.png" alt="家长中心" width="280"/><br/><sub><b>家长中心与课程设置</b></sub></td>
  </tr>
</table>

## 核心特性

- **8 个生活化绘本故事**：《小熊的小客人》《小熊去野餐》《公园寻宝》《小兔的生日派对》《海边一日游》《农场帮帮忙》《小熊英雄》《小熊的家》。
- **8 大思维能力（每项 3 级自适应难度）**：观察力、分类、比较排序、规律、空间、数感、记忆、推理联想。
- **全站双语与语音优先交互**：
  - 顶栏一键切换 `EN / 中文`（支持浏览器语言自动识别及 `?lang=en` / `?lang=zh`）。
  - 内置童声语音包（中文 `e2`、英文单词 `en1`、英文整句 `es1`）与系统语音兜底。
  - 支持「英文回声」与「中英轮替模式」。
  - **家长录我的声音**：支持 12 句高频陪伴包快速引导录制，可本地保存或通过同步码跨设备同步。
- **家长中心（按住 3 秒进入）**：每日时长控制、课程自动升降级与「重点」强化、7/30 天成长报告。

## 构建与本地试玩

在仓库根目录使用 Python 3 运行：

```sh
python3 -X utf8 src/build.py 77 --force
```

构建会生成 `src/dist/xiaoxiong-v77.zip`。解压后可通过静态 HTTP 服务在本机预览（建议支持 HTTP `Range` 请求以体验语音包按句流式加载）：

```sh
unzip -q src/dist/xiaoxiong-v77.zip -d src/dist/preview-v77
python3 -m http.server 8765 --directory src/dist/preview-v77
```

然后访问 `http://127.0.0.1:8765/xiaoxiong/`。

## 部署到 Cloudflare Pages

```sh
npx wrangler pages deploy src/dist/preview-v77 --project-name=xiaoxiong-game --branch=main
```

### 可选：开启云端保存

不配置任何绑定即可完整游玩前端所有功能与本地录音。如需开启跨设备云端保存：

1. 在 Cloudflare Pages 项目绑定 D1 数据库 `XX_DB`，并在 D1 中执行 [建表脚本](src/schema.sql)；
2. 绑定 KV 命名空间 `XX_KV`（已有旧部署可继续使用原来的 KV 绑定和同步码，旧进度会在新版客户端首次成功保存时迁入 D1，录音继续保存在 KV）。

## 开源协议

源码采用 [MIT License](./LICENSE)。`src/voice/` 中的语音包二进制文件用于运行和演示本项目，请勿手动修改 `src/voice/*.bin` 或 `*.json`（构建脚本会校验 SHA-1）。
