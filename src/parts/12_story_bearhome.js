/* ================= 小熊的家（13 第 18 节，ENG-082；S-61 正式接入；v55 ENG-118；v56 ENG-120；v65 ENG-139；v66 S-84 ENG-140＋ENG-142 画风版式统一与起居动线重做） ================= */
function playPop() {
    if (typeof sPop === 'function') sPop();
    else if (typeof bell === 'function') bell(1200, 0, 0.2, 0.05);
  }

  function playSuccess() {
    if (typeof playHappySfx === 'function') playHappySfx();
    else if (typeof bell === 'function') bell(1568, 0, 0.5, 0.1);
  }

  // 轻跳发光引导正确目标容器（双容器归类拖错时温和提示，零挫败）
  function bhHintContainer(box, sel) {
    if (!box || !sel) return;
    const t = box.querySelector(sel);
    if (!t) return;
    t.classList.remove('bh-container-hint');
    void t.offsetWidth;
    t.classList.add('bh-container-hint');
    setTimeout(() => t.classList.remove('bh-container-hint'), 1100);
  }

  // 点拖合一交互引擎：支持灵敏 Tap（< 35px）防手抖；长距离拖拽（>= 35px）须落入或朝向正确目标容器才收纳，双容器站拖向错误容器时温和弹回并高亮正确容器
  function bindItemInteractive(el, targetSelector, onFound, box) {
    let sx = 0, sy = 0, dsx = 0, dsy = 0, stageScale = 1, isDragging = false, handledTime = 0, rejectedAt = 0, active = false;

    const triggerFound = () => {
      const now = Date.now();
      if (now - handledTime < 280) return;
      handledTime = now;
      el.classList.remove('bh-pressing', 'bh-dragging');
      onFound();
    };

    const bounceBack = (hintSel) => {
      rejectedAt = Date.now();
      el._bhTx = 0; el._bhTy = 0;
      el.style.transition = 'translate 0.3s cubic-bezier(0.2, 0.8, 0.3, 1)';
      el.style.translate = '0px 0px';
      if (hintSel) {
        playPop();
        bhHintContainer(box, hintSel);
      }
      setTimeout(() => {
        el.style.transition = '';
        el.style.translate = '';
      }, 300);
    };

    el.addEventListener('pointerdown', (e) => {
      sx = e.clientX || (e.touches && e.touches[0] ? e.touches[0].clientX : 0);
      sy = e.clientY || (e.touches && e.touches[0] ? e.touches[0].clientY : 0);
      dsx = sx; dsy = sy;
      active = true;
      isDragging = false;
      el._bhTx = 0; el._bhTy = 0;
      const stage = document.getElementById('bh-scene-stage');
      const sRect = stage ? stage.getBoundingClientRect() : null;
      stageScale = sRect && sRect.width > 0 ? (800 / sRect.width) : 1;
      if (el.parentNode && el.parentNode.lastElementChild !== el) el.parentNode.appendChild(el);
      el.classList.add('bh-pressing');
      try { el.setPointerCapture(e.pointerId); } catch (_) {}
    });

    el.addEventListener('pointermove', (e) => {
      if (!active) return;
      const cx = e.clientX || (e.touches && e.touches[0] ? e.touches[0].clientX : 0);
      const cy = e.clientY || (e.touches && e.touches[0] ? e.touches[0].clientY : 0);
      const dxScreen = cx - sx;
      const dyScreen = cy - sy;
      const dist = Math.hypot(dxScreen, dyScreen);

      if (!isDragging && dist > 8) {
        isDragging = true;
        dsx = cx; dsy = cy;
        el.classList.add('bh-dragging');
      }

      if (isDragging) {
        const tx = (cx - dsx) * stageScale;
        const ty = (cy - dsy) * stageScale;
        el._bhTx = tx; el._bhTy = ty;
        el.style.translate = `${tx}px ${ty}px`;
      }
    });

    const finishPointer = (e) => {
      if (!active) return;
      active = false;
      el.classList.remove('bh-pressing', 'bh-dragging');
      try { el.releasePointerCapture(e.pointerId); } catch (_) {}
      if (e.type === 'pointercancel') { bounceBack(); return; }
      const cx = e.clientX != null ? e.clientX : (e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientX : sx);
      const cy = e.clientY != null ? e.clientY : (e.changedTouches && e.changedTouches[0] ? e.changedTouches[0].clientY : sy);
      const dx = cx - sx, dy = cy - sy;
      const dist = Math.hypot(dx, dy);

      // 1. 灵敏 Tap 判定（位移 < 35px 防手抖）：直接触发收纳（或干扰项提示）
      if (dist < 35) {
        triggerFound();
        return;
      }

      // 干扰项长距离拖拽直接弹回并提示
      if (el.dataset.target === 'false') {
        bounceBack();
        triggerFound();
        return;
      }

      // 2. 长距离拖拽（>= 35px）松手吸附与双容器归类判定（ENG-118 / ENG-142）
      const ownSel = el.dataset.container || targetSelector;
      const isMulti = !!(el.dataset.container && targetSelector && targetSelector.includes(','));
      let accept = false;
      let droppedWrong = false;

      // 双容器站：若松手落在另一个错误容器上，直接拒绝并轻跳高亮正确容器
      if (isMulti && box) {
        const wrongEls = [...box.querySelectorAll(targetSelector)].filter(t => !t.matches(ownSel));
        for (const wEl of wrongEls) {
          const wRect = wEl.getBoundingClientRect();
          if (cx >= wRect.left - 30 && cx <= wRect.right + 30 && cy >= wRect.top - 30 && cy <= wRect.bottom + 30) {
            droppedWrong = true;
            break;
          }
        }
      }

      if (!droppedWrong && ownSel) {
        const targets = (box || document).querySelectorAll(ownSel);
        targets.forEach(targetEl => {
          if (accept) return;
          const tRect = targetEl.getBoundingClientRect();
          const pad = isMulti ? 55 : 85;
          const inTarget = (cx >= tRect.left - pad && cx <= tRect.right + pad &&
                            cy >= tRect.top - pad && cy <= tRect.bottom + pad);
          if (inTarget) { accept = true; return; }
          const tx = tRect.left + tRect.width / 2, ty = tRect.top + tRect.height / 2;
          const vx = tx - sx, vy = ty - sy, vLen = Math.hypot(vx, vy);
          if (dist >= 60 && vLen > 10) {
            const cos = (dx * vx + dy * vy) / (dist * vLen);
            const startDist = vLen, endDist = Math.hypot(tx - cx, ty - cy);
            if (cos > (isMulti ? 0.65 : 0.45) && endDist < startDist - 25) accept = true;
          }
        });
      }

      if (accept) {
        triggerFound();
      } else {
        bounceBack(droppedWrong ? ownSel : '');
      }
    };

    el.addEventListener('pointerup', finishPointer);
    el.addEventListener('pointercancel', finishPointer);

    // 备用兜底点击（兼容测试工具直接 el.click()，同时拦截拖拽弹回后浏览器合成的 click）
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      if (Date.now() - rejectedAt < 450 || Date.now() - handledTime < 320) return;
      triggerFound();
    });
  }

  // 版本 56（ENG-120）＋版本 66（S-84）：《小熊的家》5 站生活物品对应英文回声词表 ID（均已在 en1 中）
  const BH_WORD = {
    coat: 'coat', socks: 'socks',
    banana: 'banana', straw: 'strawberry', spoon: 'spoon', milk: 'milk',
    duck: 'duck', car: 'car', horse: 'horse', ball: 'ball',
    block_sq: 'block', book: 'book', block_tr: 'block', robot: 'robot',
    scarf: 'scarf', boots: 'boots', bottle: 'bottle'
  };

  // 版本 66（ENG-140）：顶部进度槽迷你手绘 SVG 缩略图（零系统 Emoji，暖暖绘本深棕描边）
  const BH_MINI_SVG = {
    coat: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M16 10 L32 10 L40 20 L35 25 L33 21 L33 38 L15 38 L15 21 L13 25 L8 20 Z" fill="#7FA6C2" stroke="#4B3326" stroke-width="2.6" stroke-linejoin="round"/><line x1="24" y1="12" x2="24" y2="38" stroke="#4B3326" stroke-width="2.2"/><circle cx="28" cy="20" r="2" fill="#E3A93B"/><circle cx="28" cy="28" r="2" fill="#E3A93B"/></svg>`,
    socks: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M15 9 L25 9 L25 26 L33 30 Q36 33 33 37 Q30 39 24 36 L15 31 Z" fill="#E3A93B" stroke="#4B3326" stroke-width="2.6" stroke-linejoin="round"/><line x1="15" y1="15" x2="25" y2="15" stroke="#D9573B" stroke-width="3"/><line x1="15" y1="21" x2="25" y2="21" stroke="#FBF3E4" stroke-width="2.5"/></svg>`,
    banana: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 32 Q24 12 39 24 Q26 28 10 32 Z" fill="#F2C14E" stroke="#4B3326" stroke-width="2.6" stroke-linejoin="round"/><path d="M10 32 L7 34" stroke="#8FAE83" stroke-width="3" stroke-linecap="round"/></svg>`,
    straw: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 14 C31 8 40 14 36 25 C32 35 24 40 24 40 C24 40 16 35 12 25 C8 14 17 8 24 14 Z" fill="#D9573B" stroke="#4B3326" stroke-width="2.6" stroke-linejoin="round"/><path d="M18 12 L24 15 L30 12 L24 8 Z" fill="#8FAE83" stroke="#4B3326" stroke-width="2"/><circle cx="20" cy="23" r="1.4" fill="#F2C14E"/><circle cx="28" cy="22" r="1.4" fill="#F2C14E"/><circle cx="24" cy="30" r="1.4" fill="#F2C14E"/></svg>`,
    spoon: `<svg viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="16" cy="22" rx="9" ry="6" fill="#CFE0EA" stroke="#4B3326" stroke-width="2.6"/><line x1="25" y1="22" x2="40" y2="26" stroke="#4B3326" stroke-width="4" stroke-linecap="round"/></svg>`,
    milk: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="15" y="16" width="18" height="24" rx="5" fill="#FFF9ED" stroke="#4B3326" stroke-width="2.6"/><rect x="18" y="9" width="12" height="7" rx="2.5" fill="#7FA6C2" stroke="#4B3326" stroke-width="2.4"/><rect x="16" y="24" width="16" height="8" fill="#CFE0EA"/></svg>`,
    duck: `<svg viewBox="0 0 48 48" aria-hidden="true"><ellipse cx="22" cy="30" rx="13" ry="10" fill="#F2C14E" stroke="#4B3326" stroke-width="2.5"/><circle cx="27" cy="18" r="9" fill="#F2C14E" stroke="#4B3326" stroke-width="2.5"/><circle cx="30" cy="16" r="2" fill="#4B3326"/><ellipse cx="37" cy="20" rx="5.5" ry="3" fill="#E85D3B" stroke="#4B3326" stroke-width="2"/></svg>`,
    car: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 28 Q13 15 24 15 Q35 15 39 28 L42 32 L6 32 Z" fill="#D9573B" stroke="#4B3326" stroke-width="2.5" stroke-linejoin="round"/><rect x="16" y="19" width="15" height="8" rx="3" fill="#CFE0EA" stroke="#4B3326" stroke-width="2"/><circle cx="14" cy="33" r="5" fill="#4B3326"/><circle cx="34" cy="33" r="5" fill="#4B3326"/></svg>`,
    horse: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M16 12 Q28 8 33 20 L27 33 L13 30 Z" fill="#8FAE83" stroke="#4B3326" stroke-width="2.5" stroke-linejoin="round"/><circle cx="23" cy="17" r="2" fill="#4B3326"/><path d="M8 36 Q24 44 40 36" stroke="#4B3326" stroke-width="3.2" fill="none" stroke-linecap="round"/></svg>`,
    ball: `<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="15" fill="#E3A93B" stroke="#4B3326" stroke-width="2.6"/><path d="M16 11 Q24 24 16 37" stroke="#D9573B" stroke-width="3" fill="none"/><path d="M32 11 Q24 24 32 37" stroke="#7FA6C2" stroke-width="3" fill="none"/></svg>`,
    block_sq: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="11" y="12" width="26" height="26" rx="4" fill="#D9573B" stroke="#4B3326" stroke-width="2.6"/><path d="M24 18 L25.8 22.5 L30.5 22.5 L26.7 25.3 L28 30 L24 27.2 L20 30 L21.3 25.3 L17.5 22.5 L22.2 22.5 Z" fill="#F2C14E"/></svg>`,
    book: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="12" y="8" width="24" height="32" rx="4" fill="#F2C14E" stroke="#4B3326" stroke-width="2.6"/><rect x="12" y="8" width="6" height="32" rx="2" fill="#D9573B" stroke="#4B3326" stroke-width="2"/><circle cx="26" cy="23" r="6" fill="#B9784A" stroke="#4B3326" stroke-width="2"/></svg>`,
    block_tr: `<svg viewBox="0 0 48 48" aria-hidden="true"><polygon points="24,10 9,37 39,37" fill="#F2C14E" stroke="#4B3326" stroke-width="2.6" stroke-linejoin="round"/></svg>`,
    robot: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="14" y="11" width="20" height="14" rx="4" fill="#7FA6C2" stroke="#4B3326" stroke-width="2.4"/><circle cx="20" cy="18" r="2" fill="#FFF9ED"/><circle cx="28" cy="18" r="2" fill="#FFF9ED"/><rect x="12" y="27" width="24" height="14" rx="4" fill="#CFE0EA" stroke="#4B3326" stroke-width="2.4"/></svg>`,
    scarf: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 14 Q24 8 38 14 Q41 19 36 22 Q24 16 12 22 Z" fill="#D9573B" stroke="#4B3326" stroke-width="2.5" stroke-linejoin="round"/><path d="M14 20 L25 20 L24 40 L13 40 Z" fill="#D9573B" stroke="#4B3326" stroke-width="2.5" stroke-linejoin="round"/><rect x="14" y="27" width="10" height="4" fill="#E3A93B"/></svg>`,
    boots: `<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M14 11 L26 11 L26 27 L37 27 Q41 27 41 34 L12 34 Q10 34 10 29 Z" fill="#D9573B" stroke="#4B3326" stroke-width="2.6" stroke-linejoin="round"/><rect x="11" y="34" width="30" height="4.5" rx="2" fill="#E3A93B" stroke="#4B3326" stroke-width="2"/></svg>`,
    bottle: `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="14" y="16" width="20" height="24" rx="7" fill="#F2C14E" stroke="#4B3326" stroke-width="2.6"/><rect x="17" y="9" width="14" height="8" rx="3" fill="#D9573B" stroke="#4B3326" stroke-width="2.4"/><circle cx="24" cy="28" r="3.5" fill="#D9573B"/></svg>`
  };

  // 暖暖绘本极淡纸张质感底纹 defs（所有场景共用）
  const BH_PAPER_DEFS = `
    <defs>
      <pattern id="bh-paper-dot" width="28" height="28" patternUnits="userSpaceOnUse">
        <circle cx="6" cy="8" r="1.1" fill="#9C6B44" opacity="0.22"/>
        <circle cx="20" cy="19" r="0.9" fill="#4B3326" opacity="0.14"/>
      </pattern>
    </defs>`;

  // 通用大场景寻物渲染器（去框去字去 Emoji，迷你 SVG 槽位＋统一暖暖绘本反馈节奏）
  function renderHiddenObjectStation(config) {
    return (lv) => () => {
      const activeLv = lv || 1;
      const itemsToFind = config.getItems(activeLv);
      let foundKeys = new Set();
      let hintTimer = null;
      let idleSeconds = 0;

      return {
        mech: 'hidden-object',
        key: config.key,
        ask: config.ask,
        speech: config.speech,
        noRecord: true,
        noBurst: true,
        qNoDemo: true,
        mark: config.mark,

        mount(box, api) {
          box.innerHTML = `
            <div class="bh-room-wrap" id="bh-stage-wrap">
              <!-- 顶部纯图形迷你手绘 SVG 提示槽（零文字、零系统 Emoji） -->
              <div class="bh-target-card" aria-label="${config.ask}">
                <div class="bh-target-slots" id="bh-slots">
                  ${itemsToFind.map(it => `
                    <div class="bh-target-item" id="slot-${it.id}" data-id="${it.id}" aria-label="${it.name}">
                      ${BH_MINI_SVG[it.id] || ''}
                    </div>
                  `).join('')}
                </div>
              </div>

              <!-- 无边框全屏沉浸绘本场景 -->
              <div class="bh-scene-stage" id="bh-scene-stage">
                ${config.getSvg(activeLv, itemsToFind)}
              </div>
            </div>
          `;

          const stage = box.querySelector('#bh-scene-stage');

          function resetIdle() {
            idleSeconds = 0;
            box.querySelectorAll('.bh-item').forEach(el => {
              el.classList.remove('wobble', 'hint-glow');
            });
          }

          if (hintTimer) clearInterval(hintTimer);
          hintTimer = setInterval(() => {
            if (!box.isConnected || SCREEN !== 'play') { clearInterval(hintTimer); return; }
            idleSeconds++;
            if (idleSeconds === 5) {
              itemsToFind.forEach(it => {
                if (!foundKeys.has(it.id)) {
                  const el = box.querySelector('#item-' + it.id);
                  if (el) el.classList.add('wobble');
                }
              });
            } else if (idleSeconds >= 9) {
              itemsToFind.forEach(it => {
                if (!foundKeys.has(it.id)) {
                  const el = box.querySelector('#item-' + it.id);
                  if (el) el.classList.add('hint-glow');
                }
              });
            }
          }, 1000);

          // 点击顶部迷你图标，对应场景物品晃动发光提醒
          box.querySelectorAll('.bh-target-item').forEach(slot => {
            slot.addEventListener('click', (e) => {
              e.stopPropagation();
              const id = slot.dataset.id;
              if (!id || foundKeys.has(id)) return;
              const targetEl = box.querySelector('#item-' + id);
              if (targetEl) {
                targetEl.classList.remove('wobble', 'hint-glow');
                void targetEl.offsetWidth;
                targetEl.classList.add('wobble', 'hint-glow');
                playPop();
                setTimeout(() => targetEl.classList.remove('wobble'), 1400);
              }
            });
          });

          // 绑定所有场景物品交互（带真实收纳飞入动画＋双容器归类引导）
          box.querySelectorAll('.bh-item').forEach(el => {
            const itemId = el.dataset.id;
            const isTarget = el.dataset.target === 'true';
            const targetContainerSelector = config.targetContainerSelector || null;

            bindItemInteractive(el, targetContainerSelector, () => {
              resetIdle();
              if (foundKeys.has(itemId)) return;

              if (isTarget) {
                foundKeys.add(itemId);
                el.classList.add('bh-found');
                playPop();

                const slot = box.querySelector('#slot-' + itemId);
                if (slot) slot.classList.add('found');

                el.style.pointerEvents = 'none';
                el.style.filter = 'drop-shadow(0 0 18px #E3A93B)';
                const cSel = el.dataset.container || targetContainerSelector;
                const targetEl = cSel ? box.querySelector(cSel) : null;
                const sRect = stage ? stage.getBoundingClientRect() : null;
                const scale = sRect && sRect.width > 0 ? (800 / sRect.width) : 1;
                const curTx = el._bhTx || 0, curTy = el._bhTy || 0;
                if (targetEl && sRect) {
                  const eRect = el.getBoundingClientRect();
                  const tRect = targetEl.getBoundingClientRect();
                  const fdx = (tRect.left + tRect.width / 2) - (eRect.left + eRect.width / 2);
                  const fdy = (tRect.top + tRect.height / 2) - (eRect.top + eRect.height / 2);
                  el.style.transition = 'translate 0.32s cubic-bezier(0.2, 0.85, 0.35, 1), scale 0.32s ease, opacity 0.24s ease 0.1s';
                  el.style.translate = `${curTx + fdx * scale}px ${curTy + fdy * scale}px`;
                  el.style.scale = '0.45';
                  el.style.opacity = '0';
                } else {
                  el.style.transition = 'scale 0.3s ease, opacity 0.24s ease 0.08s';
                  el.style.scale = '1.2';
                  el.style.opacity = '0';
                }

                setTimeout(() => {
                  if (config.onItemFound) {
                    config.onItemFound(box, itemId, el);
                  }
                }, 240);

                const nm = el.dataset.name, w = BH_WORD[itemId] || '';
                bell(1568, 0, 0.35, 0.08);
                bell(2093, 0.06, 0.3, 0.05);
                const echoed = w ? echoDrag(w) : false;
                if (!echoed && !(typeof enTalk === 'function' && enTalk()) && !echoBusy() && nm) {
                  bearSay(nm + '！', 1600);
                  say(nm + '！');
                }

                if (foundKeys.size >= itemsToFind.length) {
                  clearInterval(hintTimer);
                  const my = token;
                  if (typeof starBurst === 'function') starBurst();
                  playSuccess();
                  if (typeof bear === 'function') bear('happy');
                  setTimeout(() => {
                    if (my !== token) return;
                    if (api && api.done) api.done(box, true);
                  }, 650);
                }
              } else {
                el.classList.add('bh-soft-shake');
                playPop();
                setTimeout(() => el.classList.remove('bh-soft-shake'), 400);
                if (itemId === 'slippers') {
                  speak('bh_slip_no','拖鞋留在家里，出门不用带哦。');
                } else if (typeof speak === 'function' && el.dataset.tip) {
                  speak('bh_tip_' + itemId, el.dataset.tip);
                }
              }
            }, box);
          });

          stage.addEventListener('click', (e) => {
            if (e.target.closest && e.target.closest('.bh-item, .bh-target-card')) return;
            resetIdle();
            stage.classList.add('bh-soft-shake');
            playPop();
            setTimeout(() => stage.classList.remove('bh-soft-shake'), 400);
          });

          return () => {
            if (hintTimer) clearInterval(hintTimer);
          };
        }
      };
    };
  }

  // ================= 5 站房间具体实现（早起 → 早餐 → 客厅 → 游戏角归类 → 玄关穿戴出门） =================

  // 第 1 站：卧室起床穿居家衣物（外套、袜子；复用统一暖暖绘本 Q_FAM.cub()）
  const bhStepBed = renderHiddenObjectStation({
    key: 'bh_bed',
    ask: '找出小熊要穿的衣服',
    speech: '小熊起床啦！找出要穿的，给小熊穿上吧。',
    mark: '🧥',
    targetContainerSelector: '#bh-bear-target',
    getItems: (lv) => {
      if (lv === 1) {
        return [{ id: 'coat', name: '外套' }];
      }
      return [
        { id: 'coat', name: '外套' },
        { id: 'socks', name: '袜子' }
      ];
    },
    onItemFound: (box, id) => {
      const target = box.querySelector('#bh-bear-target');
      if (target) {
        target.classList.remove('bh-soft-shake');
        void target.offsetWidth;
        target.classList.add('bh-soft-shake');
      }
      const dressed = box.querySelector('#bear-' + id + '-dressed');
      if (dressed) {
        dressed.style.display = 'block';
        dressed.classList.add('bh-pop-appear');
      }
    },
    getSvg: (lv, items) => `
      <svg class="bh-scene-svg" viewBox="0 0 800 540" preserveAspectRatio="xMidYMid meet">
        ${BH_PAPER_DEFS}
        <rect width="800" height="370" fill="#F2DDBF"/>
        <g opacity="0.14" fill="#9C6B44">
          ${[...Array(12).keys()].map(x => [...Array(6).keys()].map(y => `<circle cx="${50 + x * 65}" cy="${40 + y * 55}" r="3"/>`).join('')).join('')}
        </g>
        <rect y="370" width="800" height="170" fill="#D9B48A"/>
        <line x1="0" y1="370" x2="800" y2="370" stroke="#4B3326" stroke-width="4"/>
        <line x1="0" y1="450" x2="800" y2="450" stroke="#B97A4E" stroke-width="2.5" stroke-dasharray="16 10"/>

        <!-- 墙上小挂钟 -->
        <circle cx="695" cy="105" r="36" fill="#FBF3E4" stroke="#4B3326" stroke-width="3.5"/>
        <circle cx="695" cy="105" r="4.5" fill="#D9573B"/>
        <line x1="695" y1="105" x2="695" y2="83" stroke="#4B3326" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="695" y1="105" x2="713" y2="105" stroke="#4B3326" stroke-width="3" stroke-linecap="round"/>

        <!-- 温暖地毯 -->
        <ellipse cx="450" cy="452" rx="215" ry="64" fill="#E8D7BE" stroke="#4B3326" stroke-width="3"/>
        <ellipse cx="450" cy="452" rx="180" ry="48" fill="#FBF3E4" stroke="#8FAE83" stroke-width="2.5" stroke-dasharray="10 8"/>

        <!-- 左侧小床 -->
        <g id="bh-bed-frame">
          <ellipse cx="185" cy="396" rx="155" ry="14" fill="rgba(75,51,38,0.14)"/>
          <rect x="35" y="160" width="35" height="240" rx="8" fill="#9C6B44" stroke="#4B3326" stroke-width="4"/>
          <rect x="70" y="240" width="240" height="140" fill="#FBF3E4" stroke="#4B3326" stroke-width="3.5" rx="10"/>
          <ellipse cx="120" cy="270" rx="40" ry="24" fill="#E3A93B" stroke="#4B3326" stroke-width="3"/>
          <path d="M140 250 L310 250 Q330 250 330 270 L330 385 Q330 395 310 395 L140 395 Z" fill="#8FAE83" stroke="#4B3326" stroke-width="4"/>
          <path d="M140 250 L140 300 Q200 305 310 300 L310 250 Z" fill="#7A9A70" stroke="#4B3326" stroke-width="3"/>
        </g>

        <!-- 【寻物目标 1】：雾蓝色居家小外套（搭在床边） -->
        <g class="bh-item" id="item-coat" data-id="coat" data-target="true" data-name="外套" transform="translate(88, 215)">
          <rect x="-18" y="-16" width="168" height="165" fill="#ffffff" opacity="0.001" pointer-events="all"/>
          <ellipse cx="66" cy="134" rx="50" ry="10" fill="rgba(75,51,38,0.14)"/>
          <path d="M36 16 L96 16 L126 52 L106 72 L96 58 L96 126 L36 126 L36 58 L26 72 L6 52 Z" fill="#7FA6C2" stroke="#4B3326" stroke-width="4" stroke-linejoin="round"/>
          <path d="M48 16 Q66 32 84 16" fill="#FBF3E4" stroke="#4B3326" stroke-width="3.2" stroke-linejoin="round"/>
          <line x1="66" y1="26" x2="66" y2="126" stroke="#4B3326" stroke-width="3.2"/>
          <circle cx="78" cy="54" r="5" fill="#E3A93B" stroke="#4B3326" stroke-width="2.2"/>
          <circle cx="78" cy="80" r="5" fill="#E3A93B" stroke="#4B3326" stroke-width="2.2"/>
          <circle cx="78" cy="106" r="5" fill="#E3A93B" stroke="#4B3326" stroke-width="2.2"/>
          <rect x="43" y="88" width="16" height="18" rx="4" fill="#6D94B0" stroke="#4B3326" stroke-width="2.2"/>
          <rect x="73" y="88" width="16" height="18" rx="4" fill="#6D94B0" stroke="#4B3326" stroke-width="2.2"/>
        </g>

        <!-- 【寻物目标 2】：一对芥末黄条纹小袜子（露在地毯边） -->
        ${items.some(x => x.id === 'socks') ? `
        <g class="bh-item" id="item-socks" data-id="socks" data-target="true" data-name="袜子" transform="translate(245, 365)">
          <rect x="-15" y="-15" width="155" height="125" fill="#ffffff" opacity="0.001" pointer-events="all"/>
          <ellipse cx="64" cy="95" rx="54" ry="10" fill="rgba(75,51,38,0.14)"/>
          <!-- 左袜 -->
          <path d="M18 12 L46 12 L46 58 L68 68 Q76 74 68 86 Q60 92 44 84 L18 70 Z" fill="#E3A93B" stroke="#4B3326" stroke-width="3.8" stroke-linejoin="round"/>
          <line x1="19" y1="26" x2="45" y2="26" stroke="#D9573B" stroke-width="6"/>
          <line x1="19" y1="38" x2="45" y2="38" stroke="#FBF3E4" stroke-width="5"/>
          <!-- 右袜 -->
          <g transform="translate(48, 8)">
            <path d="M18 12 L46 12 L46 58 L68 68 Q76 74 68 86 Q60 92 44 84 L18 70 Z" fill="#E3A93B" stroke="#4B3326" stroke-width="3.8" stroke-linejoin="round"/>
            <line x1="19" y1="26" x2="45" y2="26" stroke="#D9573B" stroke-width="6"/>
            <line x1="19" y1="38" x2="45" y2="38" stroke="#FBF3E4" stroke-width="5"/>
          </g>
        </g>` : ''}

        <!-- 统一暖暖绘本小熊主角（复用 Q_FAM.cub()＋圆润小脚掌） -->
        <g id="bh-bear-target" transform="translate(465, 225)">
          <ellipse cx="90" cy="218" rx="64" ry="12" fill="rgba(75,51,38,0.16)"/>
          <g transform="scale(1.5)">
            <ellipse cx="42" cy="138" rx="12" ry="7.5" fill="#B9784A" stroke="#4B3326" stroke-width="2.4"/>
            <ellipse cx="78" cy="138" rx="12" ry="7.5" fill="#B9784A" stroke="#4B3326" stroke-width="2.4"/>
            ${typeof Q_FAM !== 'undefined' ? Q_FAM.cub() : ''}
            <!-- 穿好后的雾蓝小外套 -->
            <g id="bear-coat-dressed" style="display:none;">
              <path d="M26 100 Q60 92 94 100 Q100 124 90 134 Q60 142 30 134 Q20 124 26 100 Z" fill="#7FA6C2" stroke="#4B3326" stroke-width="2.6" stroke-linejoin="round"/>
              <line x1="60" y1="98" x2="60" y2="137" stroke="#4B3326" stroke-width="2.2"/>
              <circle cx="67" cy="110" r="2.5" fill="#E3A93B"/>
              <circle cx="67" cy="122" r="2.5" fill="#E3A93B"/>
            </g>
            <!-- 穿好后的条纹小袜子 -->
            <g id="bear-socks-dressed" style="display:none;">
              <ellipse cx="42" cy="138" rx="13" ry="8" fill="#E3A93B" stroke="#4B3326" stroke-width="2.4"/>
              <line x1="34" y1="138" x2="50" y2="138" stroke="#D9573B" stroke-width="3"/>
              <ellipse cx="78" cy="138" rx="13" ry="8" fill="#E3A93B" stroke="#4B3326" stroke-width="2.4"/>
              <line x1="70" y1="138" x2="86" y2="138" stroke="#D9573B" stroke-width="3"/>
            </g>
          </g>
        </g>
        <rect width="800" height="540" fill="url(#bh-paper-dot)" opacity="0.4" pointer-events="none"/>
      </svg>
    `
  });

  // 第 2 站：厨房早餐（吃早饭，去牛奶瓶 MILK 印刷字）
  const bhStepKitchen = renderHiddenObjectStation({
    key: 'bh_kitchen',
    ask: '找出准备早餐的东西',
    speech: '小熊饿啦！把早餐要用的东西，放进盘子里吧。',
    mark: '🍌',
    targetContainerSelector: '#bh-breakfast-plate',
    getItems: (lv) => {
      const all = [
        { id: 'banana', name: '香蕉' },
        { id: 'straw', name: '草莓' },
        { id: 'spoon', name: '勺子' },
        { id: 'milk', name: '牛奶' }
      ];
      return all.slice(0, lv === 1 ? 2 : (lv === 2 ? 3 : 4));
    },
    onItemFound: (box, id) => {
      const plate = box.querySelector('#bh-breakfast-plate');
      if (plate) {
        plate.classList.remove('bh-soft-shake');
        void plate.offsetWidth;
        plate.classList.add('bh-soft-shake');
      }
      const storedItem = box.querySelector('#stored-' + id);
      if (storedItem) {
        storedItem.style.display = 'block';
        storedItem.classList.add('bh-pop-appear');
      }
    },
    getSvg: (lv, items) => `
      <svg class="bh-scene-svg" viewBox="0 0 800 540" preserveAspectRatio="xMidYMid meet">
        ${BH_PAPER_DEFS}
        <rect width="800" height="370" fill="#FBF3E4"/>
        <g opacity="0.14" stroke="#9C6B44" stroke-width="1.5">
          ${[...Array(16).keys()].map(x => `<line x1="${x * 50}" y1="0" x2="${x * 50}" y2="370"/>`).join('')}
          ${[...Array(8).keys()].map(y => `<line x1="0" y1="${y * 50}" x2="800" y2="${y * 50}"/>`).join('')}
        </g>
        <rect y="370" width="800" height="170" fill="#D9B48A"/>
        <line x1="0" y1="370" x2="800" y2="370" stroke="#4B3326" stroke-width="4"/>

        <!-- 厨房冰箱 -->
        <g id="bh-fridge" transform="translate(80, 110)">
          <ellipse cx="65" cy="264" rx="70" ry="12" fill="rgba(75,51,38,0.14)"/>
          <rect width="130" height="260" rx="16" fill="#8FAE83" stroke="#4B3326" stroke-width="4"/>
          <line x1="0" y1="95" x2="130" y2="95" stroke="#4B3326" stroke-width="3.5"/>
          <rect x="14" y="35" width="12" height="35" rx="4" fill="#FBF3E4" stroke="#4B3326" stroke-width="2.5"/>
          <rect x="14" y="125" width="12" height="55" rx="4" fill="#FBF3E4" stroke="#4B3326" stroke-width="2.5"/>
        </g>

        <!-- 餐桌与白色大早餐盘 -->
        <g id="bh-kitchen-table" transform="translate(245, 290)">
          <ellipse cx="225" cy="182" rx="230" ry="16" fill="rgba(75,51,38,0.14)"/>
          <rect x="0" y="55" width="450" height="120" rx="10" fill="#B97A4E" stroke="#4B3326" stroke-width="4"/>
          <polygon points="10,55 440,55 425,125 25,125" fill="#FBF3E4" stroke="#4B3326" stroke-width="3"/>

          <!-- 大果盘（真收纳展示层） -->
          <g id="bh-breakfast-plate" transform="translate(225, 85)">
            <ellipse cx="0" cy="0" rx="125" ry="32" fill="#FFFFFF" stroke="#4B3326" stroke-width="4"/>
            <ellipse cx="0" cy="0" rx="100" ry="24" fill="#F5E8D3" stroke="#D9B48A" stroke-width="2" stroke-dasharray="6 4"/>
            <g id="stored-banana" style="display:none;" transform="translate(-45, -18)">
              <path d="M0 20 Q35 -5 70 12 Q40 16 0 20 Z" fill="#F2C14E" stroke="#4B3326" stroke-width="3"/>
            </g>
            <g id="stored-straw" style="display:none;" transform="translate(20, -18)">
              <path d="M15 8 C22 0 34 8 30 18 C26 28 15 35 15 35 C15 35 4 28 0 18 C-4 8 8 0 15 8 Z" fill="#D9573B" stroke="#4B3326" stroke-width="2.5"/>
              <circle cx="12" cy="18" r="1.5" fill="#F2C14E"/>
              <circle cx="20" cy="16" r="1.5" fill="#F2C14E"/>
            </g>
            <g id="stored-spoon" style="display:none;" transform="translate(-85, -5)">
              <ellipse cx="10" cy="8" rx="12" ry="8" fill="#CFE0EA" stroke="#4B3326" stroke-width="2.5"/>
              <line x1="20" y1="8" x2="45" y2="12" stroke="#4B3326" stroke-width="3.5" stroke-linecap="round"/>
            </g>
            <g id="stored-milk" style="display:none;" transform="translate(60, -25)">
              <rect x="0" y="8" width="22" height="32" rx="4" fill="#FFF9ED" stroke="#4B3326" stroke-width="2.5"/>
              <rect x="2" y="18" width="18" height="9" fill="#7FA6C2"/>
            </g>
          </g>
        </g>

        <!-- 【寻物目标 1】：黄香蕉 -->
        <g class="bh-item" id="item-banana" data-id="banana" data-target="true" data-name="香蕉" transform="translate(285, 315)">
          <rect x="-15" y="-15" width="165" height="125" fill="#ffffff" opacity="0.001" pointer-events="all"/>
          <path d="M22 65 Q65 18 120 42 Q75 42 22 65 Z" fill="#E8B83D" stroke="#4B3326" stroke-width="3.5" stroke-linejoin="round"/>
          <path d="M15 75 Q68 25 125 55 Q78 58 15 75 Z" fill="#F2C14E" stroke="#4B3326" stroke-width="4" stroke-linejoin="round"/>
          <path d="M12 75 L4 78 L8 84 L16 80 Z" fill="#8FAE83" stroke="#4B3326" stroke-width="2.5"/>
          <circle cx="125" cy="55" r="2.5" fill="#4B3326"/>
        </g>

        <!-- 【寻物目标 2】：红草莓 -->
        <g class="bh-item" id="item-straw" data-id="straw" data-target="true" data-name="草莓" transform="translate(555, 320)">
          <rect x="-15" y="-15" width="125" height="135" fill="#ffffff" opacity="0.001" pointer-events="all"/>
          <path d="M40 24 C55 8 80 20 72 45 C64 68 40 85 40 85 C40 85 16 68 8 45 C0 20 25 8 40 24 Z" fill="#D9573B" stroke="#4B3326" stroke-width="4" stroke-linejoin="round"/>
          <path d="M40 22 L32 10 L40 16 L48 10 Z" fill="#8FAE83" stroke="#4B3326" stroke-width="2.5"/>
          <path d="M40 16 L40 6" stroke="#4B3326" stroke-width="3" stroke-linecap="round"/>
          <circle cx="28" cy="38" r="2" fill="#F2C14E"/>
          <circle cx="48" cy="36" r="2" fill="#F2C14E"/>
          <circle cx="38" cy="50" r="2" fill="#F2C14E"/>
          <circle cx="26" cy="56" r="2" fill="#F2C14E"/>
          <circle cx="50" cy="54" r="2" fill="#F2C14E"/>
          <circle cx="38" cy="68" r="2" fill="#F2C14E"/>
        </g>

        <!-- 【寻物目标 3】：小汤勺 (★★/★★★) -->
        ${items.some(x => x.id === 'spoon') ? `
        <g class="bh-item" id="item-spoon" data-id="spoon" data-target="true" data-name="勺子" transform="translate(295, 395)">
          <rect x="-15" y="-15" width="110" height="90" fill="#ffffff" opacity="0.001" pointer-events="all"/>
          <ellipse cx="25" cy="20" rx="18" ry="12" fill="#CFE0EA" stroke="#4B3326" stroke-width="3"/>
          <line x1="42" y1="20" x2="85" y2="28" stroke="#4B3326" stroke-width="5" stroke-linecap="round"/>
        </g>` : ''}

        <!-- 【寻物目标 4】：手绘牛奶瓶（无英文印刷字，改蓝腰封＋波浪奶纹） (★★★) -->
        ${items.some(x => x.id === 'milk') ? `
        <g class="bh-item" id="item-milk" data-id="milk" data-target="true" data-name="牛奶" transform="translate(630, 225)">
          <rect x="-15" y="-15" width="105" height="145" fill="#ffffff" opacity="0.001" pointer-events="all"/>
          <rect x="15" y="30" width="46" height="72" rx="12" fill="#FFF9ED" stroke="#4B3326" stroke-width="3.5"/>
          <rect x="23" y="14" width="30" height="16" rx="5" fill="#7FA6C2" stroke="#4B3326" stroke-width="3"/>
          <path d="M17 58 Q28 52 38 58 Q48 64 59 58 L59 78 L17 78 Z" fill="#CFE0EA"/>
          <circle cx="38" cy="68" r="5" fill="#FFF9ED" stroke="#7FA6C2" stroke-width="2"/>
        </g>` : ''}
        <rect width="800" height="540" fill="url(#bh-paper-dot)" opacity="0.35" pointer-events="none"/>
      </svg>
    `
  });

  // 第 3 站：客厅收拾玩具（去玩具筐 TOYS 印刷字）
  const bhStepLiving = renderHiddenObjectStation({
    key: 'bh_living',
    ask: '找出散落的小玩具',
    speech: '客厅乱糟糟啦！找出散落的玩具，收进玩具筐。',
    mark: '🧸',
    targetContainerSelector: '#bh-toy-basket',
    getItems: (lv) => {
      const all = [
        { id: 'duck', name: '小黄鸭' },
        { id: 'car', name: '小汽车' },
        { id: 'horse', name: '摇摇木马' },
        { id: 'ball', name: '皮球' }
      ];
      return all.slice(0, lv === 1 ? 2 : (lv === 2 ? 3 : 4));
    },
    onItemFound: (box, id) => {
      const toyBasket = box.querySelector('#bh-toy-basket');
      if (toyBasket) {
        toyBasket.classList.remove('bh-soft-shake');
        void toyBasket.offsetWidth;
        toyBasket.classList.add('bh-soft-shake');
      }
      const storedItem = box.querySelector('#stored-' + id);
      if (storedItem) {
        storedItem.style.display = 'block';
        storedItem.classList.add('bh-pop-appear');
      }
    },
    getSvg: (lv, items) => `
      <svg class="bh-scene-svg" viewBox="0 0 800 540" preserveAspectRatio="xMidYMid meet">
        ${BH_PAPER_DEFS}
        <rect width="800" height="360" fill="#F2DDBF"/>
        <rect y="360" width="800" height="180" fill="#D9B48A"/>
        <line x1="0" y1="360" x2="800" y2="360" stroke="#4B3326" stroke-width="4"/>

        <!-- 窗户与小太阳 -->
        <rect x="90" y="45" width="180" height="160" rx="24" fill="#D3E6EE" stroke="#4B3326" stroke-width="4"/>
        <circle cx="220" cy="90" r="28" fill="#E3A93B"/>
        <path d="M80 35 Q130 90 80 220 L55 220 L55 35 Z" fill="#E3A93B" stroke="#4B3326" stroke-width="3.5"/>
        <path d="M280 35 Q230 90 280 220 L305 220 L305 35 Z" fill="#E3A93B" stroke="#4B3326" stroke-width="3.5"/>

        <!-- 米色大沙发 -->
        <g id="bh-sofa" transform="translate(160, 200)">
          <ellipse cx="205" cy="172" rx="220" ry="14" fill="rgba(75,51,38,0.14)"/>
          <rect x="0" y="0" width="410" height="130" rx="32" fill="#E8D4BB" stroke="#4B3326" stroke-width="4"/>
          <rect x="-28" y="55" width="50" height="110" rx="22" fill="#DFCAAE" stroke="#4B3326" stroke-width="3.5"/>
          <rect x="388" y="55" width="50" height="110" rx="22" fill="#DFCAAE" stroke="#4B3326" stroke-width="3.5"/>
          <rect x="10" y="95" width="390" height="70" rx="18" fill="#FBF3E4" stroke="#4B3326" stroke-width="3.5"/>
          <rect x="35" y="60" width="70" height="65" rx="16" fill="#D9573B" stroke="#4B3326" stroke-width="3.5" transform="rotate(-8 70 90)"/>
          <rect x="310" y="60" width="70" height="65" rx="16" fill="#7FA6C2" stroke="#4B3326" stroke-width="3.5" transform="rotate(10 345 90)"/>
        </g>

        <!-- 茶几 -->
        <g id="bh-table" transform="translate(250, 380)">
          <ellipse cx="120" cy="88" rx="115" ry="12" fill="rgba(75,51,38,0.14)"/>
          <ellipse cx="120" cy="20" rx="130" ry="36" fill="#B97A4E" stroke="#4B3326" stroke-width="4"/>
          <line x1="30" y1="36" x2="18" y2="85" stroke="#4B3326" stroke-width="6" stroke-linecap="round"/>
          <line x1="210" y1="36" x2="222" y2="85" stroke="#4B3326" stroke-width="6" stroke-linecap="round"/>
        </g>

        <!-- 右侧编织收纳筐（去 TOYS 英文印刷字，改暖暖编织纹＋星星木徽章） -->
        <g id="bh-toy-basket" transform="translate(635, 335)">
          <ellipse cx="68" cy="140" rx="60" ry="12" fill="rgba(75,51,38,0.16)"/>
          <path d="M10 20 L125 20 L110 135 L25 135 Z" fill="#9C6B44" stroke="#4B3326" stroke-width="4" stroke-linejoin="round"/>
          <rect x="4" y="12" width="128" height="16" rx="8" fill="#B97A4E" stroke="#4B3326" stroke-width="3.5"/>
          <line x1="20" y1="55" x2="115" y2="55" stroke="#D9B48A" stroke-width="3" stroke-dasharray="10 8"/>
          <line x1="24" y1="88" x2="111" y2="88" stroke="#D9B48A" stroke-width="3" stroke-dasharray="10 8"/>
          <circle cx="68" cy="108" r="15" fill="#FBF3E4" stroke="#4B3326" stroke-width="2.5"/>
          <path d="M68 98 L70.5 104 L77 104.5 L72 108.5 L73.5 115 L68 111.5 L62.5 115 L64 108.5 L59 104.5 L65.5 104 Z" fill="#E3A93B"/>

          <g id="stored-duck" style="display:none;" transform="translate(18, -22)">
            <ellipse cx="30" cy="30" rx="24" ry="20" fill="#F2C14E" stroke="#4B3326" stroke-width="3"/>
            <circle cx="36" cy="24" r="3.5" fill="#4B3326"/>
            <ellipse cx="48" cy="30" rx="12" ry="6" fill="#E85D3B" stroke="#4B3326" stroke-width="2.5"/>
          </g>
          <g id="stored-car" style="display:none;" transform="translate(60, -18)">
            <path d="M5 25 Q18 5 45 5 L50 25 Z" fill="#D9573B" stroke="#4B3326" stroke-width="3"/>
            <circle cx="20" cy="25" r="8" fill="#4B3326"/>
            <circle cx="20" cy="25" r="3" fill="#FBF3E4"/>
          </g>
          <g id="stored-horse" style="display:none;" transform="translate(35, -30)">
            <path d="M10 25 Q20 5 35 15 L25 35 Z" fill="#8FAE83" stroke="#4B3326" stroke-width="2.5"/>
          </g>
          <g id="stored-ball" style="display:none;" transform="translate(80, -4)">
            <circle cx="15" cy="15" r="18" fill="#E3A93B" stroke="#4B3326" stroke-width="2.5"/>
          </g>
        </g>

        <!-- 【寻物目标 1】：小黄鸭 -->
        <g class="bh-item" id="item-duck" data-id="duck" data-target="true" data-name="小黄鸭" transform="translate(180, 235)">
          <rect x="-15" y="-15" width="135" height="135" fill="#ffffff" opacity="0.001" pointer-events="all"/>
          <ellipse cx="45" cy="55" rx="36" ry="28" fill="#F2C14E" stroke="#4B3326" stroke-width="4"/>
          <path d="M24 50 Q36 68 54 54" stroke="#D29A2E" stroke-width="3.5" fill="none" stroke-linecap="round"/>
          <path d="M12 50 Q4 42 16 38" stroke="#4B3326" stroke-width="3.5" fill="#F2C14E"/>
          <circle cx="58" cy="32" r="22" fill="#F2C14E" stroke="#4B3326" stroke-width="4"/>
          <circle cx="66" cy="28" r="4.5" fill="#4B3326"/>
          <circle cx="68" cy="26" r="1.5" fill="#fff"/>
          <ellipse cx="84" cy="36" rx="16" ry="8" fill="#E85D3B" stroke="#4B3326" stroke-width="3.5"/>
          <line x1="72" y1="36" x2="98" y2="36" stroke="#4B3326" stroke-width="2"/>
        </g>

        <!-- 【寻物目标 2】：小汽车 -->
        <g class="bh-item" id="item-car" data-id="car" data-target="true" data-name="小汽车" transform="translate(315, 395)">
          <rect x="-15" y="-15" width="165" height="115" fill="#ffffff" opacity="0.001" pointer-events="all"/>
          <ellipse cx="64" cy="70" rx="58" ry="9" fill="rgba(75,51,38,0.14)"/>
          <path d="M10 40 Q25 10 65 10 Q105 10 118 40 L125 55 L2 55 Z" fill="#D9573B" stroke="#4B3326" stroke-width="4" stroke-linejoin="round"/>
          <path d="M30 38 Q38 18 64 18 L64 38 Z" fill="#CFE0EA" stroke="#4B3326" stroke-width="2.8"/>
          <path d="M68 38 L68 18 Q94 18 102 38 Z" fill="#CFE0EA" stroke="#4B3326" stroke-width="2.8"/>
          <circle cx="120" cy="46" r="6" fill="#F2C14E" stroke="#4B3326" stroke-width="2.5"/>
          <circle cx="25" cy="55" r="15" fill="#4B3326"/>
          <circle cx="25" cy="55" r="6" fill="#FBF3E4"/>
          <circle cx="100" cy="55" r="15" fill="#4B3326"/>
          <circle cx="100" cy="55" r="6" fill="#FBF3E4"/>
        </g>

        <!-- 【寻物目标 3】：摇摇木马 (★★/★★★) -->
        ${items.some(x => x.id === 'horse') ? `
        <g class="bh-item" id="item-horse" data-id="horse" data-target="true" data-name="摇摇木马" transform="translate(50, 160)">
          <rect x="-15" y="-15" width="145" height="145" fill="#ffffff" opacity="0.001" pointer-events="all"/>
          <path d="M20 10 Q45 0 58 30 L45 70 L10 60 Z" fill="#8FAE83" stroke="#4B3326" stroke-width="3.5" stroke-linejoin="round"/>
          <circle cx="36" cy="24" r="4" fill="#4B3326"/>
          <path d="M0 85 Q40 105 85 85" stroke="#4B3326" stroke-width="5" fill="none" stroke-linecap="round"/>
        </g>` : ''}

        <!-- 【寻物目标 4】：皮球 (★★★) -->
        ${items.some(x => x.id === 'ball') ? `
        <g class="bh-item" id="item-ball" data-id="ball" data-target="true" data-name="皮球" transform="translate(530, 345)">
          <rect x="-15" y="-15" width="130" height="130" fill="#ffffff" opacity="0.001" pointer-events="all"/>
          <ellipse cx="45" cy="92" rx="34" ry="8" fill="rgba(75,51,38,0.14)"/>
          <circle cx="45" cy="45" r="45" fill="#E3A93B" stroke="#4B3326" stroke-width="3.5"/>
          <path d="M22 6 Q45 45 22 84" stroke="#D9573B" stroke-width="5" fill="none"/>
          <path d="M68 6 Q45 45 68 84" stroke="#7FA6C2" stroke-width="5" fill="none"/>
        </g>` : ''}
        <rect width="800" height="540" fill="url(#bh-paper-dot)" opacity="0.35" pointer-events="none"/>
      </svg>
    `
  });

  // 第 4 站：游戏角双容器归类（修正台词矛盾＋地毯积木叠成小高塔＋拖错容器弹回高亮引导）
  const bhStepPlay = renderHiddenObjectStation({
    key: 'bh_play',
    ask: '积木放地毯，绘本放书架',
    speech: '玩好啦！把积木放回地毯，把绘本放回书架吧。',
    mark: '🧩',
    targetContainerSelector: '#bh-play-carpet, #bh-bookshelf',
    getItems: (lv) => {
      const all = [
        { id: 'block_sq', name: '红积木' },
        { id: 'book', name: '小熊绘本' },
        { id: 'block_tr', name: '三角积木' },
        { id: 'robot', name: '小铁皮人' }
      ];
      return all.slice(0, lv === 1 ? 2 : (lv === 2 ? 3 : 4));
    },
    onItemFound: (box, id) => {
      const storedItem = box.querySelector('#stored-' + id);
      if (storedItem) {
        storedItem.style.display = 'block';
        storedItem.classList.add('bh-pop-appear');
      }
      const parentId = (id === 'block_sq' || id === 'block_tr') ? '#bh-play-carpet' : '#bh-bookshelf';
      const parentEl = box.querySelector(parentId);
      if (parentEl) {
        parentEl.classList.remove('bh-soft-shake');
        void parentEl.offsetWidth;
        parentEl.classList.add('bh-soft-shake');
      }
    },
    getSvg: (lv, items) => `
      <svg class="bh-scene-svg" viewBox="0 0 800 540" preserveAspectRatio="xMidYMid meet">
        ${BH_PAPER_DEFS}
        <rect width="800" height="370" fill="#F2DDBF"/>
        <rect y="370" width="800" height="170" fill="#D9B48A"/>
        <line x1="0" y1="370" x2="800" y2="370" stroke="#4B3326" stroke-width="4"/>

        <!-- 游戏小帐篷 -->
        <g id="bh-tent" transform="translate(75, 160)">
          <ellipse cx="90" cy="214" rx="85" ry="12" fill="rgba(75,51,38,0.14)"/>
          <polygon points="90,10 10,210 170,210" fill="#FBF3E4" stroke="#4B3326" stroke-width="4" stroke-linejoin="round"/>
          <polygon points="90,10 70,210 110,210" fill="#E8D7BE" stroke="#4B3326" stroke-width="3"/>
          <circle cx="90" cy="10" r="8" fill="#D9573B" stroke="#4B3326" stroke-width="2.5"/>
        </g>

        <!-- 绿色椭圆地毯（积木叠成小高塔收纳层） -->
        <g id="bh-play-carpet" transform="translate(420, 448)">
          <ellipse cx="0" cy="0" rx="175" ry="50" fill="#8FAE83" stroke="#4B3326" stroke-width="3.5"/>
          <ellipse cx="0" cy="0" rx="145" ry="36" fill="none" stroke="#FBF3E4" stroke-width="2" stroke-dasharray="8 6" opacity="0.7"/>
          <!-- 底座：红积木 -->
          <g id="stored-block_sq" style="display:none;" transform="translate(-28, -44)">
            <rect width="56" height="48" rx="6" fill="#D9573B" stroke="#4B3326" stroke-width="3.2"/>
            <path d="M28 14 L30.5 21 L38 21 L32 25.5 L34 32 L28 28 L22 32 L24 25.5 L18 21 L25.5 21 Z" fill="#F2C14E"/>
          </g>
          <!-- 塔尖：三角积木真正叠在红积木上方 -->
          <g id="stored-block_tr" style="display:none;" transform="translate(-32, -92)">
            <polygon points="32,4 4,50 60,50" fill="#F2C14E" stroke="#4B3326" stroke-width="3.2" stroke-linejoin="round"/>
          </g>
        </g>

        <!-- 玩具书架（绘本与铁皮人收纳层） -->
        <g id="bh-bookshelf" transform="translate(505, 195)">
          <ellipse cx="105" cy="184" rx="110" ry="12" fill="rgba(75,51,38,0.14)"/>
          <rect width="210" height="180" rx="12" fill="#9C6B44" stroke="#4B3326" stroke-width="4"/>
          <line x1="0" y1="90" x2="210" y2="90" stroke="#4B3326" stroke-width="3.5"/>
          <rect x="25" y="20" width="18" height="60" rx="3" fill="#8FAE83" stroke="#4B3326" stroke-width="2.5"/>
          <rect x="48" y="15" width="22" height="65" rx="3" fill="#E8B83D" stroke="#4B3326" stroke-width="2.5"/>
          <g id="stored-book" style="display:none;" transform="translate(28, 104)">
            <rect width="60" height="66" rx="5" fill="#F2C14E" stroke="#4B3326" stroke-width="3"/>
            <rect width="12" height="66" rx="3" fill="#D9573B"/>
            <circle cx="36" cy="33" r="10" fill="#B9784A"/>
          </g>
          <g id="stored-robot" style="display:none;" transform="translate(122, 112)">
            <rect x="2" y="0" width="26" height="18" rx="4" fill="#7FA6C2" stroke="#4B3326" stroke-width="2.5"/>
            <rect x="0" y="20" width="30" height="28" rx="4" fill="#CFE0EA" stroke="#4B3326" stroke-width="2.5"/>
          </g>
        </g>

        <!-- 【寻物目标 1】：红积木（去地毯） -->
        <g class="bh-item" id="item-block_sq" data-id="block_sq" data-target="true" data-container="#bh-play-carpet" data-name="红积木" transform="translate(190, 320)">
          <rect x="-15" y="-15" width="135" height="135" fill="#ffffff" opacity="0.001" pointer-events="all"/>
          <polygon points="20,25 75,10 95,25 40,40" fill="#E85D3B" stroke="#4B3326" stroke-width="3.5" stroke-linejoin="round"/>
          <polygon points="20,25 40,40 40,90 20,75" fill="#B83A20" stroke="#4B3326" stroke-width="3.5" stroke-linejoin="round"/>
          <polygon points="40,40 95,25 95,75 40,90" fill="#D9573B" stroke="#4B3326" stroke-width="3.5" stroke-linejoin="round"/>
          <path d="M68 50 L70 56 L76 56 L71 60 L73 66 L68 62 L63 66 L65 60 L60 56 L66 56 Z" fill="#F2C14E"/>
        </g>

        <!-- 【寻物目标 2】：小熊绘本（去书架） -->
        <g class="bh-item" id="item-book" data-id="book" data-target="true" data-container="#bh-bookshelf" data-name="小熊绘本" transform="translate(270, 395)">
          <rect x="-15" y="-15" width="135" height="145" fill="#ffffff" opacity="0.001" pointer-events="all"/>
          <rect x="15" y="10" width="70" height="95" rx="6" fill="#F2C14E" stroke="#4B3326" stroke-width="4"/>
          <rect x="15" y="10" width="14" height="95" rx="4" fill="#D9573B" stroke="#4B3326" stroke-width="3"/>
          <circle cx="54" cy="50" r="16" fill="#B9784A" stroke="#4B3326" stroke-width="2.5"/>
          <circle cx="44" cy="38" r="6" fill="#B9784A" stroke="#4B3326" stroke-width="2"/>
          <circle cx="64" cy="38" r="6" fill="#B9784A" stroke="#4B3326" stroke-width="2"/>
          <circle cx="50" cy="48" r="2" fill="#4B3326"/>
          <circle cx="58" cy="48" r="2" fill="#4B3326"/>
          <ellipse cx="54" cy="54" rx="4" ry="2.5" fill="#4B3326"/>
          <circle cx="72" cy="24" r="4" fill="#E85D3B"/>
        </g>

        <!-- 【寻物目标 3】：三角积木（去地毯） (★★/★★★) -->
        ${items.some(x => x.id === 'block_tr') ? `
        <g class="bh-item" id="item-block_tr" data-id="block_tr" data-target="true" data-container="#bh-play-carpet" data-name="三角积木" transform="translate(110, 415)">
          <rect x="-15" y="-15" width="125" height="115" fill="#ffffff" opacity="0.001" pointer-events="all"/>
          <polygon points="45,15 10,75 80,75" fill="#F2C14E" stroke="#4B3326" stroke-width="3.5" stroke-linejoin="round"/>
        </g>` : ''}

        <!-- 【寻物目标 4】：小铁皮人（去书架） (★★★) -->
        ${items.some(x => x.id === 'robot') ? `
        <g class="bh-item" id="item-robot" data-id="robot" data-target="true" data-container="#bh-bookshelf" data-name="小铁皮人" transform="translate(625, 365)">
          <rect x="-15" y="-15" width="115" height="135" fill="#ffffff" opacity="0.001" pointer-events="all"/>
          <rect x="20" y="20" width="40" height="30" rx="6" fill="#7FA6C2" stroke="#4B3326" stroke-width="3"/>
          <circle cx="32" cy="35" r="3" fill="#FBF3E4"/>
          <circle cx="48" cy="35" r="3" fill="#FBF3E4"/>
          <rect x="15" y="55" width="50" height="40" rx="6" fill="#CFE0EA" stroke="#4B3326" stroke-width="3"/>
        </g>` : ''}
        <rect width="800" height="540" fill="url(#bh-paper-dot)" opacity="0.35" pointer-events="none"/>
      </svg>
    `
  });

  // 第 5 站：玄关穿戴出门（围巾、小雨靴穿在小熊身上＋小水壶装进书包，★★★ 保留拖鞋干扰项）
  const bhStepDoor = renderHiddenObjectStation({
    key: 'bh_door',
    ask: '穿好围巾雨靴，装好小书包',
    speech: '准备出门啦！穿好要穿的，把东西装进小书包吧。',
    mark: '🎒',
    targetContainerSelector: '#bh-door-bear, #bh-bear-bag',
    getItems: (lv) => {
      if (lv === 1) {
        return [
          { id: 'scarf', name: '围巾' },
          { id: 'bottle', name: '小水壶' }
        ];
      }
      return [
        { id: 'scarf', name: '围巾' },
        { id: 'boots', name: '小雨靴' },
        { id: 'bottle', name: '小水壶' }
      ];
    },
    onItemFound: (box, id) => {
      const parentId = (id === 'bottle') ? '#bh-bear-bag' : '#bh-door-bear';
      const parentEl = box.querySelector(parentId);
      if (parentEl) {
        parentEl.classList.remove('bh-soft-shake');
        void parentEl.offsetWidth;
        parentEl.classList.add('bh-soft-shake');
      }
      const storedItem = box.querySelector('#stored-' + id);
      if (storedItem) {
        storedItem.style.display = 'block';
        storedItem.classList.add('bh-pop-appear');
      }
    },
    getSvg: (lv, items) => `
      <svg class="bh-scene-svg" viewBox="0 0 800 540" preserveAspectRatio="xMidYMid meet">
        ${BH_PAPER_DEFS}
        <rect width="800" height="370" fill="#F2DDBF"/>
        <rect y="370" width="800" height="170" fill="#C8A078"/>
        <line x1="0" y1="370" x2="800" y2="370" stroke="#4B3326" stroke-width="4"/>

        <!-- 大木门 -->
        <g id="bh-front-door" transform="translate(530, 58)">
          <rect width="205" height="345" rx="14" fill="#B97A4E" stroke="#4B3326" stroke-width="4"/>
          <rect x="24" y="24" width="157" height="100" rx="8" fill="#CFE0EA" stroke="#4B3326" stroke-width="3"/>
          <line x1="102" y1="24" x2="102" y2="124" stroke="#4B3326" stroke-width="2.5"/>
          <line x1="24" y1="74" x2="181" y2="74" stroke="#4B3326" stroke-width="2.5"/>
          <circle cx="34" cy="185" r="12" fill="#E3A93B" stroke="#4B3326" stroke-width="3"/>
        </g>

        <!-- 衣帽架 -->
        <line x1="120" y1="70" x2="120" y2="395" stroke="#4B3326" stroke-width="8" stroke-linecap="round"/>
        <line x1="80" y1="120" x2="160" y2="100" stroke="#4B3326" stroke-width="4.5" stroke-linecap="round"/>
        <line x1="80" y1="185" x2="160" y2="165" stroke="#4B3326" stroke-width="4.5" stroke-linecap="round"/>
        <ellipse cx="120" cy="400" rx="40" ry="8" fill="rgba(75,51,38,0.16)"/>

        <!-- 换鞋小木凳与黄色小书包（装水壶目标） -->
        <rect x="210" y="330" width="145" height="65" rx="10" fill="#9C6B44" stroke="#4B3326" stroke-width="4"/>
        <g id="bh-bear-bag" transform="translate(238, 252)">
          <rect x="0" y="12" width="88" height="82" rx="22" fill="#E3A93B" stroke="#4B3326" stroke-width="4"/>
          <path d="M26 12 Q44 -8 62 12" stroke="#4B3326" stroke-width="4" fill="none"/>
          <line x1="20" y1="48" x2="68" y2="48" stroke="#D9573B" stroke-width="3.5"/>
          <g id="stored-bottle" style="display:none;" transform="translate(62, 12)">
            <rect width="24" height="40" rx="6" fill="#F2C14E" stroke="#4B3326" stroke-width="2.5"/>
            <rect x="3" y="-5" width="18" height="8" rx="2" fill="#D9573B"/>
          </g>
        </g>

        <!-- 玄关准备出门的统一绘本小熊（穿围巾、穿雨靴目标） -->
        <g id="bh-door-bear" transform="translate(380, 232)">
          <ellipse cx="78" cy="190" rx="56" ry="11" fill="rgba(75,51,38,0.16)"/>
          <g transform="scale(1.3)">
            <ellipse cx="42" cy="138" rx="12" ry="7.5" fill="#B9784A" stroke="#4B3326" stroke-width="2.4"/>
            <ellipse cx="78" cy="138" rx="12" ry="7.5" fill="#B9784A" stroke="#4B3326" stroke-width="2.4"/>
            ${typeof Q_FAM !== 'undefined' ? Q_FAM.cub() : ''}
            <path d="M26 100 Q60 92 94 100 Q100 124 90 134 Q60 142 30 134 Q20 124 26 100 Z" fill="#7FA6C2" stroke="#4B3326" stroke-width="2.6" stroke-linejoin="round"/>
            <!-- 穿好后的红黄条纹围巾 -->
            <g id="stored-scarf" style="display:none;">
              <path d="M30 92 Q60 108 90 92 Q94 104 80 110 L76 132 L62 132 L65 106 Q38 108 30 92 Z" fill="#D9573B" stroke="#4B3326" stroke-width="2.6" stroke-linejoin="round"/>
              <line x1="65" y1="114" x2="76" y2="114" stroke="#E3A93B" stroke-width="3.5"/>
              <line x1="64" y1="124" x2="75" y2="124" stroke="#E3A93B" stroke-width="3.5"/>
            </g>
            <!-- 穿好后的小红雨靴 -->
            <g id="stored-boots" style="display:none;">
              <rect x="30" y="128" width="22" height="18" rx="5" fill="#D9573B" stroke="#4B3326" stroke-width="2.4"/>
              <rect x="68" y="128" width="22" height="18" rx="5" fill="#D9573B" stroke="#4B3326" stroke-width="2.4"/>
              <rect x="30" y="142" width="22" height="4.5" fill="#E3A93B"/>
              <rect x="68" y="142" width="22" height="4.5" fill="#E3A93B"/>
            </g>
          </g>
        </g>

        <!-- 【寻物目标 1】：温暖条纹长围巾（挂在衣帽架上 → 穿到小熊身上） -->
        <g class="bh-item" id="item-scarf" data-id="scarf" data-target="true" data-container="#bh-door-bear" data-name="围巾" transform="translate(55, 110)">
          <rect x="-15" y="-12" width="128" height="160" fill="#ffffff" opacity="0.001" pointer-events="all"/>
          <path d="M18 28 Q52 10 86 28 Q94 40 82 46 Q52 28 22 46 Q12 40 18 28 Z" fill="#D9573B" stroke="#4B3326" stroke-width="3.8" stroke-linejoin="round"/>
          <path d="M56 40 L52 114 L80 114 L84 38 Z" fill="#C4482F" stroke="#4B3326" stroke-width="3.4" stroke-linejoin="round"/>
          <rect x="54" y="64" width="27" height="11" fill="#E3A93B"/>
          <rect x="53" y="90" width="27" height="11" fill="#E3A93B"/>
          <path d="M24 42 Q28 84 22 130 L52 130 Q58 84 52 40 Z" fill="#D9573B" stroke="#4B3326" stroke-width="3.8" stroke-linejoin="round"/>
          <path d="M25 66 L53 64 L54 78 L24 80 Z" fill="#E3A93B"/>
          <path d="M23 98 L53 96 L52 110 L22 112 Z" fill="#E3A93B"/>
        </g>

        <!-- 【寻物目标 2】：儿童小水壶（挂在衣帽架下钩 → 装进书包） -->
        <g class="bh-item" id="item-bottle" data-id="bottle" data-target="true" data-container="#bh-bear-bag" data-name="小水壶" transform="translate(152, 180)">
          <rect x="-15" y="-15" width="115" height="140" fill="#ffffff" opacity="0.001" pointer-events="all"/>
          <rect x="10" y="28" width="52" height="76" rx="16" fill="#F2C14E" stroke="#4B3326" stroke-width="3.8"/>
          <rect x="18" y="12" width="36" height="18" rx="6" fill="#D9573B" stroke="#4B3326" stroke-width="3.2"/>
          <circle cx="36" cy="21" r="3.5" fill="#FBF3E4"/>
          <path d="M-4 42 Q36 90 76 42" stroke="#E85D3B" stroke-width="4" fill="none"/>
          <circle cx="36" cy="66" r="7.5" fill="#D9573B"/>
        </g>

        <!-- 【寻物目标 3】：亮红小雨靴（摆在玄关地板 → 穿到小熊脚上） (★★/★★★) -->
        ${items.some(x => x.id === 'boots') ? `
        <g class="bh-item" id="item-boots" data-id="boots" data-target="true" data-container="#bh-door-bear" data-name="小雨靴" transform="translate(565, 392)">
          <rect x="-15" y="-15" width="150" height="120" fill="#ffffff" opacity="0.001" pointer-events="all"/>
          <ellipse cx="66" cy="84" rx="58" ry="10" fill="rgba(75,51,38,0.16)"/>
          <path d="M10 15 L40 15 L40 54 L68 54 Q79 54 79 68 L8 68 Q2 68 2 58 L10 15 Z" fill="#D9573B" stroke="#4B3326" stroke-width="3.8" stroke-linejoin="round"/>
          <rect x="8" y="10" width="34" height="7" rx="3" fill="#E3A93B" stroke="#4B3326" stroke-width="2.4"/>
          <rect x="2" y="68" width="77" height="11" rx="4" fill="#E3A93B" stroke="#4B3326" stroke-width="2.8"/>
          <g transform="translate(46, -8)">
            <path d="M10 15 L40 15 L40 54 L68 54 Q79 54 79 68 L8 68 Q2 68 2 58 L10 15 Z" fill="#D9573B" stroke="#4B3326" stroke-width="3.8" stroke-linejoin="round"/>
            <rect x="8" y="10" width="34" height="7" rx="3" fill="#E3A93B" stroke="#4B3326" stroke-width="2.4"/>
            <rect x="2" y="68" width="77" height="11" rx="4" fill="#E3A93B" stroke="#4B3326" stroke-width="2.8"/>
          </g>
        </g>` : ''}

        <!-- 干扰项：居家绿拖鞋 (★★★) -->
        ${lv === 3 ? `
        <g class="bh-item" id="item-slippers" data-id="slippers" data-target="false" data-name="拖鞋" data-tip="拖鞋留在家里，出门不用带哦。" transform="translate(215, 428)">
          <rect x="-12" y="-12" width="110" height="78" fill="#ffffff" opacity="0.001" pointer-events="all"/>
          <ellipse cx="42" cy="40" rx="42" ry="9" fill="rgba(75,51,38,0.14)"/>
          <ellipse cx="34" cy="24" rx="30" ry="15" fill="#8FAE83" stroke="#4B3326" stroke-width="3"/>
          <path d="M14 20 Q34 10 54 20" fill="none" stroke="#FBF3E4" stroke-width="3"/>
          <ellipse cx="52" cy="34" rx="30" ry="15" fill="#8FAE83" stroke="#4B3326" stroke-width="3"/>
          <path d="M32 30 Q52 20 72 30" fill="none" stroke="#FBF3E4" stroke-width="3"/>
        </g>` : ''}
        <rect width="800" height="540" fill="url(#bh-paper-dot)" opacity="0.35" pointer-events="none"/>
      </svg>
    `
  });

  // 3. 故事 5 站清单整合（理顺为早起 → 早餐 → 客厅 → 游戏角归类 → 玄关穿戴出门）
  const BEAR_HOME_STEPS = [
    ['observe', '起床啦，找一找要穿的衣服', lv => bhStepBed(lv)()],
    ['classify', '准备吃早餐，把早餐摆进盘子', lv => bhStepKitchen(lv)()],
    ['spatial', '客厅乱糟糟，把玩具收进筐里', lv => bhStepLiving(lv)()],
    ['logic', '玩好啦，把积木和绘本分类收好', lv => bhStepPlay(lv)()],
    ['memory', '准备出门啦，穿好衣服装好书包', lv => bhStepDoor(lv)()]
  ];

  // 4. 将《小熊的家》作为第 8 个故事注入 STORIES（结尾穿戴整齐见前 7 故事同款暖暖绘本小兔、小狗）
  if (SCN.room && !SCN.bearhome) SCN.bearhome = SCN.room;
  STORIES.push({ id: 'bearhome' });
  qStory('bearhome', {
    icon: '🏡',
    title: '小熊的家',
    go: '今天帮小熊找东西吧',
    intro: '今天小熊准备出门啦，好多东西找不到，我们帮它找一找吧！',
    outro: '都准备好啦，出门玩去吧！小熊说：谢谢你！',
    praise: '你找得真仔细！',
    taskText: '和孩子一起把穿过的衣服折好放进衣柜，或者把散落的玩具收回玩具箱。',
    custom: true,
    qs: true,
    task: 'bearhome',
    steps: BEAR_HOME_STEPS,
    marks: ['🧥', '🍌', '🧸', '🧩', '🎒'],
    end: () => `
      <svg viewBox="0 0 800 320" class="qend-bg" preserveAspectRatio="xMidYMid meet" style="width:100%;height:100%;display:block;">
        <rect width="800" height="320" fill="#E8F4F8"/>
        <circle cx="715" cy="56" r="32" fill="#F2C14E" stroke="#4B3326" stroke-width="3"/>
        <path d="M0 190 Q400 165 800 185 L800 320 L0 320 Z" fill="#8FAE83" stroke="#4B3326" stroke-width="3"/>
        <path d="M0 245 Q400 225 800 240 L800 320 L0 320 Z" fill="#A2C396" stroke="#4B3326" stroke-width="2"/>
        <!-- 温馨小木屋 -->
        <g transform="translate(75, 42) scale(0.92)">
          <rect x="35" y="30" width="20" height="35" fill="#9C6B44" stroke="#4B3326" stroke-width="3" rx="3"/>
          <path d="M10 75 L95 12 L180 75 Z" fill="#D9573B" stroke="#4B3326" stroke-width="4" stroke-linejoin="round"/>
          <rect x="25" y="73" width="140" height="105" rx="8" fill="#FBF3E4" stroke="#4B3326" stroke-width="4"/>
          <circle cx="95" cy="50" r="16" fill="#CFE0EA" stroke="#4B3326" stroke-width="3"/>
          <rect x="75" y="105" width="44" height="73" rx="5" fill="#B97A4E" stroke="#4B3326" stroke-width="3.5"/>
          <circle cx="110" cy="140" r="3" fill="#E3A93B"/>
        </g>
        <!-- 小熊穿戴整齐（外套＋围巾＋小红雨靴＋黄色小书包）出门 -->
        <g transform="translate(345, 118) scale(1.12)">
          <ellipse cx="60" cy="146" rx="46" ry="8" fill="rgba(75,51,38,0.16)"/>
          <!-- 背后露出的黄色小书包 -->
          <rect x="18" y="92" width="84" height="44" rx="14" fill="#E3A93B" stroke="#4B3326" stroke-width="2.6"/>
          ${typeof Q_FAM !== 'undefined' ? Q_FAM.cub() : ''}
          <path d="M26 100 Q60 92 94 100 Q100 124 90 134 Q60 142 30 134 Q20 124 26 100 Z" fill="#7FA6C2" stroke="#4B3326" stroke-width="2.6" stroke-linejoin="round"/>
          <!-- 书包肩带 -->
          <path d="M38 98 L36 130 M82 98 L84 130" stroke="#E3A93B" stroke-width="5" stroke-linecap="round"/>
          <!-- 红黄条纹围巾 -->
          <path d="M30 92 Q60 108 90 92 Q94 104 80 110 L76 130 L62 130 L65 106 Q38 108 30 92 Z" fill="#D9573B" stroke="#4B3326" stroke-width="2.6" stroke-linejoin="round"/>
          <line x1="65" y1="114" x2="76" y2="114" stroke="#E3A93B" stroke-width="3.2"/>
          <!-- 小红雨靴 -->
          <rect x="30" y="128" width="22" height="18" rx="5" fill="#D9573B" stroke="#4B3326" stroke-width="2.4"/>
          <rect x="68" y="128" width="22" height="18" rx="5" fill="#D9573B" stroke="#4B3326" stroke-width="2.4"/>
          <rect x="30" y="142" width="22" height="4.5" fill="#E3A93B"/>
          <rect x="68" y="142" width="22" height="4.5" fill="#E3A93B"/>
        </g>
        <!-- 前 7 故事同款暖暖绘本小兔、小狗来接小熊一起玩 -->
        ${typeof qFig === 'function' && typeof GART !== 'undefined' && typeof GUESTS !== 'undefined' ? `
          ${qFig(GART.rabbit(GUESTS[0].c), 525, 165, 86)}
          ${qFig(GART.dog(GUESTS[2].c), 625, 130, 124)}
        ` : ''}
      </svg>
    `
  });
