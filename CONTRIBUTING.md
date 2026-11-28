# Contributing to Little Bear Thinking Land

Thank you for helping improve **Little Bear Thinking Land**! Because this project targets toddlers and preschoolers (ages 2–4), every contribution should prioritize clarity, gentle feedback, and zero-frustration touch/click interactions.

## Project Layout

All application source lives in `src/parts/` and is concatenated into a single offline-ready `xiaoxiong/index.html` by `src/build.py`:

- `02a_base.css` – `02d_bearhome_v54.css`: Warm picture-book theme, layout, and story styles.
- `03_dom.html`: App shell, screens (`home`, `storyScr`, `play`, `end`, `sleep`), Parent Center, Growth Report, and Voice Recorder modals.
- `04_core_state.js`: 8 thinking domains (`DOMAINS`) and shared materials.
- `05_art_svg.js`: Hand-crafted SVG illustrations (`ART`).
- `06_domains_questions.js`: Domain question generators.
- `07_audio_voice.js`: Web Audio synthesized SFX, voice pack loader (`e2`, `en1`, `es1`), Web Speech fallback, and parent recorder.
- `08_interaction_engine.js`: Home path, drag/tap interaction engine, and story runner.
- `09_sync_storage.js`: Progress persistence, Growth Report, Parent Center, and Cloudflare sync.
- `10_story_guests.js` – `13_story_party_feedback.js`: The 8 story scripts.
- `14_bilingual_en.js`: English story mappings (`EN_TXT`, `EN_MAP`) and full-site `ZH / EN` UI localization (`applyUILang`).
- `15_parent_nav.js`: Companion stage-jump navigation.

## Development Workflow

1. Edit source files under `src/parts/` or `src/portal.html`.
2. Ensure the version number in `src/parts/03_dom.html` (`版本 N`) matches the build argument.
3. Build and syntax-check:

```sh
python3 -X utf8 src/build.py 77 --force
```

4. Verify no JavaScript syntax errors in the generated `src/xiaoxiong.html` and test both `?lang=zh` and `?lang=en` in a browser.

## Important Rules

- **Do NOT hand-edit `src/voice/*.bin` or `src/voice/*.json`**. `src/build.py` verifies SHA-1 hashes of the voice packs and will reject modified pack files. If you add new spoken lines, add their English mapping in `14_bilingual_en.js` (`EN_TXT` / `EN_MAP`) and note any missing audio keys in your PR.
- **Keep kid-facing screens distraction-free**: Avoid dense text, harsh red error flashes, or external links inside child screens.
- **Backward compatibility**: Preserve `localStorage` (`xxs-*`) and cloud sync (`_worker.js` / `schema.sql`) schemas so existing families do not lose progress.

## Good First Issues

- Adding new picture-book SVG props to `05_art_svg.js`
- Improving English translations or adding a new UI language in `14_bilingual_en.js`
- Designing new toddler-friendly mini-interactions or stories following `11_story_6new.js`
- Accessibility & tablet/phone layout refinements
