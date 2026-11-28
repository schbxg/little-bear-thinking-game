# Little Bear Thinking Land (小熊思维乐园)

[English](./README.md) | [简体中文](./README.zh-CN.md)

An ad-free, offline-ready **bilingual (English / Chinese) preschool thinking game** (ages 2–4) built as a zero-build static PWA with optional Cloudflare Pages cloud sync.

- **Live Portal**: https://xiaoxiong-game.pages.dev/
- **Play in English**: https://xiaoxiong-game.pages.dev/xiaoxiong/?lang=en
- **Play in Chinese**: https://xiaoxiong-game.pages.dev/xiaoxiong/?lang=zh

## Screenshots

<table>
  <tr>
    <td align="center"><img src="./docs/screenshots/home.png" alt="8 Picture-Book Stories Home" width="280"/><br/><sub><b>8-Story Home Path (EN / 中文)</b></sub></td>
    <td align="center"><img src="./docs/screenshots/story-play.png" alt="Interactive Story Scene" width="280"/><br/><sub><b>Picture-Book Interaction</b></sub></td>
    <td align="center"><img src="./docs/screenshots/parent-center.png" alt="Parent Center" width="280"/><br/><sub><b>Parent Center & Controls</b></sub></td>
  </tr>
</table>

## Features

- **8 Picture-Book Stories**: *Bear's Little Guests*, *Bear's Picnic*, *Treasure Hunt*, *Bunny's Birthday*, *Beach Day*, *Farm Helper*, *Hero Bear*, and *Bear's Home*.
- **8 Thinking Domains (3 adaptive levels each)**: Observation, Sorting, Comparing, Patterns, Spatial, Counting, Memory, and Reasoning.
- **Bilingual & Voice-First UX**:
  - Full-site English / Chinese UI switching (`EN / 中文` button or `?lang=en` / `?lang=zh`).
  - Pre-packed child-friendly voiceovers (`e2` Mandarin, `en1` English words, `es1` English sentences) plus Web Speech fallback.
  - **English Echo** & **ZH/EN Alternating Mode** for bilingual exposure.
  - **Parent Voice Recording**: Record custom phrases (including a 12-phrase quick companion pack) stored locally in IndexedDB or synced via Cloudflare.
- **Parent Center (Hold 3s to open)**: Daily time limits, curriculum auto-leveling & focus domains, 7/30-day Growth Report, and encrypted sync-code backup.

## Repository Structure

```text
src/
├── build.py                # Single-file HTML & release zip packager
├── portal.html             # Release & playtest portal page
├── manifest.json           # PWA manifest
├── sw.js                   # Service Worker for offline caching
├── _worker.js              # Cloudflare Pages Advanced Mode worker (/api/* sync)
├── schema.sql              # Cloudflare D1 schema for cloud progress sync
├── voice/                  # Pre-generated voice packs (packs.json + .bin/.json)
└── parts/                  # Modular HTML, CSS, SVG art, questions, stories, and i18n
    ├── 01_head.html
    ├── 02a_base.css / 02b_phone.css / 02c_stories.css / 02d_bearhome_v54.css
    ├── 03_dom.html
    ├── 04_core_state.js    # Domains, curriculum, shared materials
    ├── 05_art_svg.js       # Picture-book SVG illustrations
    ├── 06_domains_questions.js
    ├── 07_audio_voice.js   # Web Audio SFX, voice packs, TTS fallback, recorder
    ├── 08_interaction_engine.js
    ├── 09_sync_storage.js  # Local storage, Growth Report, Parent Center, Cloud Sync
    ├── 10_story_guests.js
    ├── 11_story_6new.js
    ├── 12_story_bearhome.js
    ├── 13_story_party_feedback.js
    ├── 14_bilingual_en.js  # English story map & full-site ZH/EN UI i18n
    └── 15_parent_nav.js
```

## Local Build & Preview

Requires **Python 3** (no Node build pipeline required):

```sh
python3 -X utf8 src/build.py 77 --force
```

This generates `src/dist/xiaoxiong-v77.zip`. Unzip it and serve it over any HTTP server (ideally supporting `Range` requests for partial `.bin` voice pack streaming):

```sh
unzip -q src/dist/xiaoxiong-v77.zip -d src/dist/preview-v77
python3 -m http.server 8765 --directory src/dist/preview-v77
```

Then open `http://127.0.0.1:8765/xiaoxiong/` (or `?lang=en`).

## Deploying to Cloudflare Pages

You can deploy the extracted build directory directly via Wrangler or the Cloudflare Dashboard:

```sh
npx wrangler pages deploy src/dist/preview-v77 --project-name=xiaoxiong-game --branch=main
```

### Optional Cloud Sync Setup

Static gameplay and local recordings work out of the box without any bindings. To enable cross-device **Cloud Sync**:

1. Create a **D1** database, run [`src/schema.sql`](./src/schema.sql), and bind it to your Pages project as `XX_DB`.
2. Create a **KV** namespace and bind it as `XX_KV`.

## License

Code is licensed under the [MIT License](./LICENSE). Voice pack binaries in `src/voice/` are pre-generated assets bundled for running and demonstrating this project; please do not hand-edit `src/voice/*.bin` or `*.json` (the build script validates SHA-1 checksums).
