/* ================= 角色插画：统一画风的小动物 ================= */
// 每个角色是 120×120 的 SVG；眼睛放在 .eyes 里，会自动眨眼。
const ART=(()=>{
  const NAVY='#24345A',PINK='#F7A9A0',MOUTH='#6B3F2A';
  const eye=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${NAVY}"/><circle cx="${x+r*.32}" cy="${y-r*.36}" r="${r*.36}" fill="#fff"/>`;
  const eyes=(x1,x2,y,r=5.4)=>`<g class="eyes" style="transform-origin:${(x1+x2)/2}px ${y}px">${eye(x1,y,r)}${eye(x2,y,r)}</g>`;
  const eye1=(x,y,r=5.4)=>`<g class="eyes" style="transform-origin:${x}px ${y}px">${eye(x,y,r)}</g>`;
  const cheeks=(x1,x2,y,rx=6.5)=>`<ellipse cx="${x1}" cy="${y}" rx="${rx}" ry="${rx*.62}" fill="${PINK}" opacity=".85"/><ellipse cx="${x2}" cy="${y}" rx="${rx}" ry="${rx*.62}" fill="${PINK}" opacity=".85"/>`;
  const smile=(cx,cy,w=6,c=MOUTH)=>`<path d="M${cx-w} ${cy} Q${cx} ${cy+w*.95} ${cx+w} ${cy}" stroke="${c}" stroke-width="2.8" fill="none" stroke-linecap="round"/>`;
  const shade=(cx=60,cy=114,rx=30)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="4" fill="#24345A" opacity=".08"/>`;
  const svg=(body)=>`<svg viewBox="0 0 120 120" aria-hidden="true">${body}</svg>`;
  const A={};
  // 小熊
  A['🐻']=svg(`${shade()}<ellipse cx="60" cy="96" rx="27" ry="19" fill="#B9784A"/><ellipse cx="60" cy="99" rx="15" ry="11" fill="#F1D3B0"/><ellipse cx="41" cy="110" rx="9" ry="6" fill="#9E6238"/><ellipse cx="79" cy="110" rx="9" ry="6" fill="#9E6238"/>
    <circle cx="33" cy="24" r="12" fill="#B9784A"/><circle cx="33" cy="24" r="6" fill="#F1D3B0"/><circle cx="87" cy="24" r="12" fill="#B9784A"/><circle cx="87" cy="24" r="6" fill="#F1D3B0"/>
    <circle cx="60" cy="50" r="34" fill="#B9784A"/><ellipse cx="60" cy="62" rx="14" ry="10.5" fill="#F1D3B0"/><ellipse cx="60" cy="57" rx="5.5" ry="4" fill="${NAVY}"/>${eyes(47,73,46)}${cheeks(39,81,60)}${smile(60,63,5)}`);
  // 小狗
  A['🐶']=svg(`${shade()}<ellipse cx="60" cy="97" rx="25" ry="18" fill="#F4D3A1"/><ellipse cx="42" cy="110" rx="8.5" ry="5.5" fill="#E0B57E"/><ellipse cx="78" cy="110" rx="8.5" ry="5.5" fill="#E0B57E"/>
    <circle cx="60" cy="50" r="33" fill="#F4D3A1"/><ellipse cx="72" cy="42" rx="11" ry="10" fill="#E6B47A"/>
    <ellipse cx="28" cy="50" rx="10" ry="21" fill="#B9784A" transform="rotate(18 28 50)"/><ellipse cx="92" cy="50" rx="10" ry="21" fill="#B9784A" transform="rotate(-18 92 50)"/>
    <ellipse cx="60" cy="62" rx="13" ry="10" fill="#FFF1DC"/><ellipse cx="60" cy="57" rx="6" ry="4.4" fill="${NAVY}"/>${eyes(47,73,46)}${cheeks(39,81,60)}${smile(60,63,5)}<path d="M57 66 Q60 75 63 66 Z" fill="#F07C8A"/>`);
  // 小猫
  A['🐱']=svg(`${shade()}<ellipse cx="60" cy="97" rx="24" ry="18" fill="#F5A65B"/><path d="M84 100 Q104 92 98 72" stroke="#F5A65B" stroke-width="7" fill="none" stroke-linecap="round"/><ellipse cx="44" cy="110" rx="8" ry="5.5" fill="#E58E43"/><ellipse cx="76" cy="110" rx="8" ry="5.5" fill="#E58E43"/>
    <path d="M28 40 L32 10 L54 26 Z" fill="#F5A65B"/><path d="M33 34 L35 18 L47 27 Z" fill="#F7B8B0"/><path d="M92 40 L88 10 L66 26 Z" fill="#F5A65B"/><path d="M87 34 L85 18 L73 27 Z" fill="#F7B8B0"/>
    <ellipse cx="60" cy="52" rx="35" ry="31" fill="#F5A65B"/><path d="M52 24 l2 9 M60 22 v10 M68 24 l-2 9" stroke="#D9772E" stroke-width="3.5" stroke-linecap="round"/>
    <ellipse cx="60" cy="63" rx="13" ry="9" fill="#FFE6CC"/><path d="M56 58 h8 l-4 4 z" fill="#F07C8A"/>${eyes(46,74,48,5.6)}${cheeks(38,82,61)}${smile(60,63,4.5)}
    <path d="M26 58 h12 M27 64 l11 -2 M94 58 h-12 M93 64 l-11 -2" stroke="${MOUTH}" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>`);
  // 小兔子
  A['🐰']=svg(`${shade()}<ellipse cx="60" cy="98" rx="23" ry="17" fill="#FFFFFF" stroke="#D7DEE8" stroke-width="2"/><circle cx="84" cy="102" r="7" fill="#FFFFFF" stroke="#D7DEE8" stroke-width="2"/>
    <ellipse cx="45" cy="26" rx="9" ry="24" fill="#FFFFFF" stroke="#D7DEE8" stroke-width="2" transform="rotate(-8 45 26)"/><ellipse cx="45" cy="28" rx="4.5" ry="17" fill="#F7B8C4" transform="rotate(-8 45 28)"/>
    <ellipse cx="75" cy="26" rx="9" ry="24" fill="#FFFFFF" stroke="#D7DEE8" stroke-width="2" transform="rotate(8 75 26)"/><ellipse cx="75" cy="28" rx="4.5" ry="17" fill="#F7B8C4" transform="rotate(8 75 28)"/>
    <circle cx="60" cy="60" r="30" fill="#FFFFFF" stroke="#D7DEE8" stroke-width="2"/><ellipse cx="60" cy="68" rx="4.5" ry="3.4" fill="#F07C8A"/>${eyes(48,72,56)}${cheeks(40,80,68)}
    <path d="M60 71 v4 M55 75 Q60 80 65 75" stroke="${MOUTH}" stroke-width="2.4" fill="none" stroke-linecap="round"/><rect x="56.5" y="76" width="7" height="6" rx="1.5" fill="#fff" stroke="#D7DEE8" stroke-width="1.2"/>`);
  // 熊猫
  A['🐼']=svg(`${shade()}<ellipse cx="60" cy="97" rx="26" ry="19" fill="#FFFFFF" stroke="#D7DEE8" stroke-width="2"/><ellipse cx="38" cy="96" rx="8" ry="12" fill="#2B2F3A"/><ellipse cx="82" cy="96" rx="8" ry="12" fill="#2B2F3A"/><ellipse cx="44" cy="111" rx="9" ry="6" fill="#2B2F3A"/><ellipse cx="76" cy="111" rx="9" ry="6" fill="#2B2F3A"/>
    <circle cx="33" cy="24" r="12" fill="#2B2F3A"/><circle cx="87" cy="24" r="12" fill="#2B2F3A"/><circle cx="60" cy="50" r="34" fill="#FFFFFF" stroke="#D7DEE8" stroke-width="2"/>
    <ellipse cx="46" cy="47" rx="9" ry="11" fill="#2B2F3A" transform="rotate(-25 46 47)"/><ellipse cx="74" cy="47" rx="9" ry="11" fill="#2B2F3A" transform="rotate(25 74 47)"/>
    <g class="eyes" style="transform-origin:60px 47px"><circle cx="47" cy="47" r="4.2" fill="#fff"/><circle cx="73" cy="47" r="4.2" fill="#fff"/><circle cx="47.6" cy="47.5" r="2.4" fill="${NAVY}"/><circle cx="72.4" cy="47.5" r="2.4" fill="${NAVY}"/></g>
    <ellipse cx="60" cy="59" rx="5.5" ry="4" fill="#2B2F3A"/>${cheeks(36,84,62)}${smile(60,65,5)}`);
  // 小鸡
  A['🐥']=svg(`${shade(60,114,26)}<path d="M50 108 l-4 6 M50 108 l0 7 M50 108 l4 6 M70 108 l-4 6 M70 108 l0 7 M70 108 l4 6" stroke="#F08A2B" stroke-width="3.5" stroke-linecap="round"/>
    <circle cx="60" cy="66" r="40" fill="#FFD54A"/><path d="M56 26 Q58 14 64 22 Q70 12 70 26" fill="#FFD54A"/><ellipse cx="24" cy="72" rx="9" ry="15" fill="#F7C531" transform="rotate(20 24 72)"/><ellipse cx="96" cy="72" rx="9" ry="15" fill="#F7C531" transform="rotate(-20 96 72)"/>
    ${eyes(46,74,58,5.8)}${cheeks(37,83,72)}<path d="M53 68 L67 68 L60 78 Z" fill="#F08A2B" stroke="#E07418" stroke-width="1.5" stroke-linejoin="round"/>`);
  // 大象
  A['🐘']=svg(`${shade()}<ellipse cx="60" cy="98" rx="27" ry="17" fill="#9FB4CC"/><rect x="38" y="100" width="14" height="13" rx="6" fill="#8AA2BE"/><rect x="68" y="100" width="14" height="13" rx="6" fill="#8AA2BE"/>
    <ellipse cx="24" cy="52" rx="20" ry="25" fill="#8AA2BE"/><ellipse cx="26" cy="53" rx="12" ry="16" fill="#F2C4CF"/><ellipse cx="96" cy="52" rx="20" ry="25" fill="#8AA2BE"/><ellipse cx="94" cy="53" rx="12" ry="16" fill="#F2C4CF"/>
    <circle cx="60" cy="50" r="31" fill="#9FB4CC"/><path d="M54 56 Q52 86 60 92 Q66 96 71 89" stroke="#8AA2BE" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M54 70 h7 M55 79 h7" stroke="#7890B0" stroke-width="2" stroke-linecap="round"/>
    ${eyes(47,73,46)}${cheeks(39,81,58)}`);
  // 乌龟（侧面，朝左）
  A['🐢']=svg(`${shade(64,110,40)}<ellipse cx="44" cy="102" rx="8" ry="7" fill="#9ED39E"/><ellipse cx="84" cy="102" rx="8" ry="7" fill="#9ED39E"/><path d="M104 92 l10 4 l-10 4 z" fill="#9ED39E"/>
    <path d="M30 96 Q34 46 70 44 Q106 46 108 96 Z" fill="#4FA36B"/><path d="M30 96 h78" stroke="#3E8B57" stroke-width="5" stroke-linecap="round"/>
    <path d="M58 58 l12 -6 l12 6 v12 l-12 6 l-12 -6 z" fill="#7CC48F"/><path d="M42 80 l8 -10 l8 6 v14 Z M86 70 l8 6 l6 12 h-14 z" fill="#7CC48F"/>
    <ellipse cx="22" cy="76" rx="17" ry="15" fill="#9ED39E"/>${eye1(16,72,4.6)}<ellipse cx="22" cy="82" rx="4" ry="2.6" fill="${PINK}" opacity=".85"/><path d="M8 80 Q12 84 16 81" stroke="${MOUTH}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`);
  // 长颈鹿
  A['🦒']=svg(`${shade(60,114,24)}<rect x="44" y="96" width="9" height="16" rx="4" fill="#E9B23F"/><rect x="67" y="96" width="9" height="16" rx="4" fill="#E9B23F"/><ellipse cx="60" cy="94" rx="22" ry="14" fill="#F6C453"/>
    <rect x="50" y="40" width="20" height="58" rx="10" fill="#F6C453"/><circle cx="56" cy="60" r="4" fill="#C98A3B"/><circle cx="65" cy="72" r="4.5" fill="#C98A3B"/><circle cx="55" cy="84" r="4" fill="#C98A3B"/><circle cx="70" cy="90" r="3.5" fill="#C98A3B"/>
    <path d="M50 18 v-10 M70 18 v-10" stroke="#C98A3B" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="8" r="4" fill="#A86B2E"/><circle cx="70" cy="8" r="4" fill="#A86B2E"/>
    <ellipse cx="34" cy="22" rx="9" ry="5" fill="#F6C453" transform="rotate(-20 34 22)"/><ellipse cx="86" cy="22" rx="9" ry="5" fill="#F6C453" transform="rotate(20 86 22)"/>
    <ellipse cx="60" cy="30" rx="22" ry="20" fill="#F6C453"/><ellipse cx="60" cy="40" rx="14" ry="9" fill="#F3D9A8"/><circle cx="56" cy="39" r="1.8" fill="${MOUTH}"/><circle cx="64" cy="39" r="1.8" fill="${MOUTH}"/>${eyes(50,70,27,4.6)}${cheeks(43,77,36,5)}`);
  // 企鹅
  A['🐧']=svg(`${shade(60,114,26)}<ellipse cx="49" cy="111" rx="9" ry="5" fill="#F08A2B"/><ellipse cx="71" cy="111" rx="9" ry="5" fill="#F08A2B"/>
    <ellipse cx="22" cy="74" rx="8" ry="20" fill="#2E3B5C" transform="rotate(25 22 74)"/><ellipse cx="98" cy="74" rx="8" ry="20" fill="#2E3B5C" transform="rotate(-25 98 74)"/>
    <ellipse cx="60" cy="64" rx="38" ry="46" fill="#2E3B5C"/><path d="M60 40 Q44 22 32 40 Q24 70 38 96 Q60 112 82 96 Q96 70 88 40 Q76 22 60 40 Z" fill="#FFFFFF"/>
    ${eyes(48,72,50,5.4)}${cheeks(40,80,62)}<path d="M53 58 L67 58 L60 67 Z" fill="#F08A2B" stroke="#E07418" stroke-width="1.5" stroke-linejoin="round"/>`);
  // 螃蟹
  A['🦀']=svg(`${shade(60,112,38)}<path d="M30 86 l-14 12 M34 92 l-12 14 M90 86 l14 12 M86 92 l12 14" stroke="#E2553A" stroke-width="5" stroke-linecap="round"/>
    <path d="M32 70 Q14 60 18 40" stroke="#E2553A" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M88 70 Q106 60 102 40" stroke="#E2553A" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M18 40 m-12 -8 a13 13 0 1 0 22 -4 l-8 6 z" fill="#F06A4D"/><path d="M102 40 m12 -8 a13 13 0 1 1 -22 -4 l8 6 z" fill="#F06A4D"/>
    <ellipse cx="60" cy="78" rx="34" ry="24" fill="#F06A4D"/><path d="M50 56 v-14 M70 56 v-14" stroke="#E2553A" stroke-width="4" stroke-linecap="round"/>
    <g class="eyes" style="transform-origin:60px 40px"><circle cx="50" cy="40" r="7" fill="#fff"/><circle cx="70" cy="40" r="7" fill="#fff"/><circle cx="51" cy="41" r="3.8" fill="${NAVY}"/><circle cx="71" cy="41" r="3.8" fill="${NAVY}"/></g>
    ${cheeks(42,78,82,5.5)}${smile(60,82,6)}`);
  // 蜗牛（侧面，朝左）
  A['🐌']=svg(`${shade(64,108,42)}<path d="M14 104 Q14 84 30 82 L104 96 Q110 104 100 106 Z" fill="#F7D9A8"/>
    <circle cx="70" cy="66" r="32" fill="#F3A65A"/><path d="M70 66 m-4 0 a4 4 0 1 1 8 0 a10 10 0 1 1 -18 0 a16 16 0 1 1 30 0 a22 22 0 1 1 -42 0" stroke="#C9752B" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M22 84 Q16 70 12 58 M30 84 Q30 68 32 56" stroke="#E9C38A" stroke-width="3.5" stroke-linecap="round" fill="none"/><circle cx="12" cy="56" r="5" fill="#F7D9A8"/><circle cx="32" cy="54" r="5" fill="#F7D9A8"/>
    ${eye1(13,56,3)}${eye1(33,54,3)}<ellipse cx="20" cy="94" rx="4.5" ry="3" fill="${PINK}" opacity=".85"/><path d="M9 96 Q13 100 17 97" stroke="${MOUTH}" stroke-width="2" fill="none" stroke-linecap="round"/>`);
  // 小猴子
  A['🐵']=svg(`${shade()}<ellipse cx="60" cy="97" rx="24" ry="18" fill="#A86B3C"/><ellipse cx="60" cy="100" rx="13" ry="10" fill="#F3D2A8"/><path d="M84 100 Q106 100 100 78 Q96 70 90 76" stroke="#A86B3C" stroke-width="6" fill="none" stroke-linecap="round"/>
    <circle cx="25" cy="50" r="12" fill="#A86B3C"/><circle cx="25" cy="50" r="7" fill="#F3D2A8"/><circle cx="95" cy="50" r="12" fill="#A86B3C"/><circle cx="95" cy="50" r="7" fill="#F3D2A8"/>
    <circle cx="60" cy="50" r="33" fill="#A86B3C"/><path d="M60 42 Q48 26 38 42 Q32 60 42 70 Q60 82 78 70 Q88 60 82 42 Q72 26 60 42 Z" fill="#F3D2A8"/>
    ${eyes(48,72,48,5)}<circle cx="57" cy="58" r="1.8" fill="${MOUTH}"/><circle cx="63" cy="58" r="1.8" fill="${MOUTH}"/>${cheeks(40,80,62,5.5)}${smile(60,64,7)}`);
  // 小蜜蜂
  A['🐝']=svg(`${shade(60,112,26)}<ellipse cx="44" cy="40" rx="15" ry="22" fill="#D8EEFB" opacity=".9" transform="rotate(-25 44 40)"/><ellipse cx="76" cy="40" rx="15" ry="22" fill="#D8EEFB" opacity=".9" transform="rotate(25 76 40)"/>
    <ellipse cx="60" cy="72" rx="36" ry="32" fill="#FFD54A"/><path d="M30 64 Q60 56 90 64 L92 74 Q60 66 28 74 Z M30 86 Q60 78 90 86 L86 94 Q60 88 34 94 Z" fill="#2B2F3A"/>
    <path d="M50 42 Q44 26 36 24 M70 42 Q76 26 84 24" stroke="#2B2F3A" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="36" cy="24" r="4" fill="#2B2F3A"/><circle cx="84" cy="24" r="4" fill="#2B2F3A"/>
    ${eyes(48,72,52,5)}${cheeks(39,81,58,5)}${smile(60,56,5)}<path d="M60 104 l-4 8 l8 0 z" fill="#2B2F3A"/>`);
  // 青蛙
  A['🐸']=svg(`${shade()}<ellipse cx="60" cy="96" rx="28" ry="17" fill="#6CC27B"/><ellipse cx="60" cy="99" rx="17" ry="11" fill="#C8EBC2"/><ellipse cx="36" cy="110" rx="11" ry="5" fill="#57AD66"/><ellipse cx="84" cy="110" rx="11" ry="5" fill="#57AD66"/>
    <ellipse cx="60" cy="58" rx="40" ry="28" fill="#6CC27B"/><circle cx="38" cy="34" r="15" fill="#6CC27B"/><circle cx="82" cy="34" r="15" fill="#6CC27B"/><circle cx="38" cy="34" r="10" fill="#fff"/><circle cx="82" cy="34" r="10" fill="#fff"/>
    ${eyes(39,81,35,5.6)}${cheeks(32,88,62,7)}<path d="M40 64 Q60 80 80 64" stroke="#2F6B3A" stroke-width="3.2" fill="none" stroke-linecap="round"/>`);
  // 小鱼（侧面，朝左）
  A['🐟']=svg(`${shade(58,108,36)}<path d="M84 60 L112 40 Q106 60 112 80 Z" fill="#3D8FD1"/><path d="M52 34 Q64 20 76 36 Z" fill="#3D8FD1"/>
    <ellipse cx="56" cy="60" rx="42" ry="28" fill="#4FA3E0"/><path d="M66 38 Q74 60 66 82 M78 42 Q84 60 78 78" stroke="#7FC0EE" stroke-width="5" fill="none" stroke-linecap="round"/>
    ${eye1(34,54,6)}<ellipse cx="38" cy="68" rx="5" ry="3.2" fill="${PINK}" opacity=".85"/><path d="M18 64 Q22 70 27 66" stroke="${MOUTH}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M58 74 Q64 86 56 92 Q52 82 58 74 Z" fill="#3D8FD1"/>`);
  // 小鸭子（侧面，朝左）
  A['🦆']=svg(`${shade(64,112,36)}<path d="M50 104 l-6 8 h12 Z M74 104 l-6 8 h12 Z" fill="#F08A2B"/>
    <path d="M30 78 Q30 104 64 106 Q100 106 108 74 Q96 82 86 78 Q78 58 60 62 Q40 64 30 78 Z" fill="#FFD54A"/><path d="M62 78 Q80 74 90 88 Q72 96 60 88 Z" fill="#F7C531"/>
    <circle cx="40" cy="44" r="24" fill="#FFD54A"/><path d="M6 50 Q12 42 22 44 L24 54 Q14 58 6 50 Z" fill="#F08A2B"/>${eye1(34,38,5)}<ellipse cx="44" cy="52" rx="5" ry="3.2" fill="${PINK}" opacity=".85"/><path d="M38 22 Q42 12 48 20" stroke="#FFD54A" stroke-width="5" fill="none" stroke-linecap="round"/>`);
  // 猫头鹰
  A['🦉']=svg(`${shade(60,114,26)}<ellipse cx="60" cy="68" rx="36" ry="42" fill="#A0714B"/><ellipse cx="60" cy="80" rx="22" ry="26" fill="#E9CFA9"/><path d="M50 74 q4 4 8 0 M62 74 q4 4 8 0 M50 86 q4 4 8 0 M62 86 q4 4 8 0" stroke="#C9A57A" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <path d="M26 30 L36 18 L44 32 Z M94 30 L84 18 L76 32 Z" fill="#A0714B"/><circle cx="44" cy="46" r="15" fill="#fff"/><circle cx="76" cy="46" r="15" fill="#fff"/>${eyes(44,76,46,8)}
    <path d="M55 56 L65 56 L60 66 Z" fill="#F08A2B"/><ellipse cx="24" cy="74" rx="8" ry="20" fill="#8B5E3C" transform="rotate(12 24 74)"/><ellipse cx="96" cy="74" rx="8" ry="20" fill="#8B5E3C" transform="rotate(-12 96 74)"/><path d="M50 108 v6 M54 108 v6 M66 108 v6 M70 108 v6" stroke="#F08A2B" stroke-width="3" stroke-linecap="round"/>`);
  // 小狗（侧面，用于“方向不一样”）
  A['🐕']=svg(`${shade(62,112,38)}<path d="M96 70 Q112 58 108 46" stroke="#E6B47A" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="38" y="84" width="10" height="24" rx="5" fill="#E6B47A"/><rect x="80" y="84" width="10" height="24" rx="5" fill="#E6B47A"/>
    <ellipse cx="66" cy="78" rx="34" ry="18" fill="#F4D3A1"/><ellipse cx="74" cy="76" rx="12" ry="9" fill="#E6B47A"/><circle cx="34" cy="52" r="22" fill="#F4D3A1"/><ellipse cx="16" cy="60" rx="12" ry="9" fill="#FFF1DC"/><ellipse cx="7" cy="56" rx="5" ry="4" fill="${NAVY}"/>
    <ellipse cx="44" cy="54" rx="9" ry="17" fill="#B9784A" transform="rotate(-12 44 54)"/>${eye1(28,46,4.8)}<ellipse cx="28" cy="60" rx="4.5" ry="3" fill="${PINK}" opacity=".85"/>`);
  return A;
})();
/* ================= 版本 30：「暖暖绘本」画风的小动物和物品（ENG-061，文档 13 第 9 节） =================
   深棕描边、实心小圆点眼睛、淡腮红；题目里原来用 emoji 的东西都换成这里的手绘图（贴纸仍是 emoji）。
   E() 遇到 ART 里有的就画图，所以题目生成器不用改。侧面的（鱼、蜗牛、鸭子、乌龟、汽车、狗狗、公交车）都朝左，翻转后方向不一样。 */
(()=>{
  const O='#4B3326',L=`stroke="${O}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`,LN=`fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"`;
  const sv=b=>`<svg viewBox="0 0 120 120" aria-hidden="true">${b}</svg>`;
  const eyes=(x1,x2,y,r=3.8)=>`<g class="eyes" style="transform-origin:${(x1+x2)/2}px ${y}px"><circle cx="${x1}" cy="${y}" r="${r}" fill="${O}"/><circle cx="${x2}" cy="${y}" r="${r}" fill="${O}"/></g>`;
  const eye1=(x,y,r=3.8)=>`<g class="eyes" style="transform-origin:${x}px ${y}px"><circle cx="${x}" cy="${y}" r="${r}" fill="${O}"/></g>`;
  const blush=(x1,x2,y,r=5)=>`<circle cx="${x1}" cy="${y}" r="${r}" fill="#E88C7A" opacity=".5"/><circle cx="${x2}" cy="${y}" r="${r}" fill="#E88C7A" opacity=".5"/>`;
  const smile=(cx,cy,w=5)=>`<path d="M${cx-w} ${cy} Q${cx} ${cy+w*.9} ${cx+w} ${cy}" ${LN} stroke-width="2.4"/>`;
  const sh=(cx=60,cy=112,rx=30)=>`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="4.5" fill="${O}" opacity=".16"/>`;
  const A={};
  /* ---------- 小动物（正面） ---------- */
  A['🐻']=sv(`${sh()}<circle ${L} cx="32" cy="26" r="12" fill="#B9784A"/><circle ${L} cx="88" cy="26" r="12" fill="#B9784A"/><circle cx="32" cy="26" r="5.5" fill="#F1D3B0"/><circle cx="88" cy="26" r="5.5" fill="#F1D3B0"/>
    <ellipse ${L} cx="60" cy="96" rx="28" ry="18" fill="#B9784A"/><ellipse cx="60" cy="99" rx="15" ry="10" fill="#F1D3B0"/>
    <circle ${L} cx="60" cy="52" r="32" fill="#B9784A"/><ellipse ${L} cx="60" cy="64" rx="14" ry="10.5" fill="#F1D3B0"/><ellipse cx="60" cy="59" rx="5.2" ry="3.8" fill="${O}"/>${eyes(47,73,49)}${blush(39,81,62)}${smile(60,66,5)}`);
  A['🐶']=sv(`${sh()}<ellipse ${L} cx="60" cy="98" rx="27" ry="16" fill="#E2C08D"/><circle ${L} cx="60" cy="54" r="33" fill="#E2C08D"/><ellipse cx="73" cy="44" rx="10" ry="9" fill="#D2A56E"/>
    <ellipse ${L} cx="27" cy="54" rx="11" ry="21" transform="rotate(14 27 54)" fill="#9C6B44"/><ellipse ${L} cx="93" cy="54" rx="11" ry="21" transform="rotate(-14 93 54)" fill="#9C6B44"/>
    <ellipse ${L} cx="60" cy="68" rx="15" ry="11" fill="#FBF3E4"/><ellipse cx="60" cy="62" rx="5.5" ry="4" fill="${O}"/>${eyes(47,73,48)}${blush(38,82,62)}${smile(60,70,4.5)}`);
  A['🐱']=sv(`${sh()}<path ${L} d="M86 100 Q106 92 100 72" fill="none" stroke-width="7"/><path d="M86 100 Q106 92 100 72" fill="none" stroke="#E9A15B" stroke-width="3.4" stroke-linecap="round"/><ellipse ${L} cx="60" cy="98" rx="26" ry="16" fill="#E9A15B"/>
    <path ${L} d="M30 46 L34 12 L58 32 Z" fill="#E9A15B"/><path ${L} d="M90 46 L86 12 L62 32 Z" fill="#E9A15B"/><path d="M37 36 L38 22 L48 30Z" fill="#F2B7A6"/><path d="M83 36 L82 22 L72 30Z" fill="#F2B7A6"/>
    <circle ${L} cx="60" cy="56" r="32" fill="#E9A15B"/><path d="M52 28 v9 M60 26 v11 M68 28 v9" ${LN} stroke="#C77A39"/>
    <ellipse cx="60" cy="66" rx="4" ry="3" fill="#D9573B"/><path d="M54 71 Q57 75 60 71 Q63 75 66 71" ${LN} stroke-width="2.2"/>${eyes(48,72,54)}${blush(38,82,66)}<path d="M28 62 h-12 M28 69 h-12 M92 62 h12 M92 69 h12" ${LN} stroke-width="1.8"/>`);
  A['🐰']=sv(`${sh()}<ellipse ${L} cx="46" cy="22" rx="9" ry="18" fill="#FBF3E4"/><ellipse ${L} cx="74" cy="22" rx="9" ry="18" fill="#FBF3E4"/><ellipse cx="46" cy="24" rx="4" ry="11" fill="#F2B7A6"/><ellipse cx="74" cy="24" rx="4" ry="11" fill="#F2B7A6"/>
    <ellipse ${L} cx="60" cy="99" rx="25" ry="15" fill="#FBF3E4"/><circle ${L} cx="60" cy="62" r="29" fill="#FBF3E4"/>
    ${eyes(50,70,59,3.6)}<path d="M57 67 h6 l-3 3z" fill="#E58A9A"/><path d="M55 73 Q60 77 65 73" ${LN} stroke-width="2.2"/>${blush(42,78,70)}`);
  A['🐼']=sv(`${sh()}<circle ${L} cx="32" cy="26" r="12" fill="${O}"/><circle ${L} cx="88" cy="26" r="12" fill="${O}"/><ellipse ${L} cx="60" cy="97" rx="28" ry="17" fill="#FBF3E4"/><ellipse cx="36" cy="96" rx="8" ry="11" fill="${O}"/><ellipse cx="84" cy="96" rx="8" ry="11" fill="${O}"/>
    <circle ${L} cx="60" cy="54" r="33" fill="#FBF3E4"/><ellipse cx="46" cy="51" rx="9" ry="11" transform="rotate(-25 46 51)" fill="${O}"/><ellipse cx="74" cy="51" rx="9" ry="11" transform="rotate(25 74 51)" fill="${O}"/>
    <g class="eyes" style="transform-origin:60px 51px"><circle cx="47" cy="51" r="3.4" fill="#FBF3E4"/><circle cx="73" cy="51" r="3.4" fill="#FBF3E4"/></g><ellipse cx="60" cy="63" rx="5" ry="3.6" fill="${O}"/>${blush(37,83,66)}${smile(60,69,4.5)}`);
  A['🐥']=sv(`${sh(60,112,26)}<path d="M50 104 l-5 8 M50 104 v9 M50 104 l5 8 M70 104 l-5 8 M70 104 v9 M70 104 l5 8" ${LN} stroke="#C9752B" stroke-width="3.4"/>
    <path ${L} d="M54 26 Q56 12 62 20 Q68 10 68 26" fill="#E3A93B"/><circle ${L} cx="60" cy="64" r="40" fill="#EBB43A"/><path ${L} d="M24 62 Q14 76 26 86 Q34 78 30 64Z" fill="#E3A93B"/><path ${L} d="M96 62 Q106 76 94 86 Q86 78 90 64Z" fill="#E3A93B"/>
    ${eyes(47,73,56)}${blush(38,82,70)}<path ${L} d="M53 64 L67 64 L60 74 Z" fill="#D9573B"/>`);
  A['🐘']=sv(`${sh()}<ellipse ${L} cx="22" cy="52" rx="19" ry="25" fill="#A9B7C6"/><ellipse cx="24" cy="53" rx="11" ry="15" fill="#E8B9B8"/><ellipse ${L} cx="98" cy="52" rx="19" ry="25" fill="#A9B7C6"/><ellipse cx="96" cy="53" rx="11" ry="15" fill="#E8B9B8"/>
    <ellipse ${L} cx="60" cy="98" rx="27" ry="15" fill="#A9B7C6"/><circle ${L} cx="60" cy="50" r="31" fill="#A9B7C6"/>
    <path d="M60 60 Q56 86 64 94 Q70 98 74 90" fill="none" stroke="${O}" stroke-width="15" stroke-linecap="round"/><path d="M60 60 Q56 86 64 94 Q70 98 74 90" fill="none" stroke="#A9B7C6" stroke-width="9" stroke-linecap="round"/>
    ${eyes(47,73,46)}${blush(39,81,58)}`);
  A['🐢']=sv(`${sh(64,110,40)}<ellipse ${L} cx="42" cy="100" rx="8" ry="7" fill="#B7CFA6"/><ellipse ${L} cx="86" cy="100" rx="8" ry="7" fill="#B7CFA6"/><path ${L} d="M106 88 l10 4 l-10 5 z" fill="#B7CFA6"/>
    <path ${L} d="M30 94 Q34 44 70 42 Q108 44 110 94 Z" fill="#8FAE83"/><path d="M56 58 l13 -6 l13 6 v12 l-13 6 l-13 -6 z" fill="#B7CFA6" stroke="${O}" stroke-width="2"/><path d="M30 94 H110" ${LN}/>
    <ellipse ${L} cx="22" cy="74" rx="16" ry="14" fill="#B7CFA6"/>${eye1(16,70)}<circle cx="23" cy="80" r="4" fill="#E88C7A" opacity=".5"/><path d="M8 78 Q12 82 16 79" ${LN} stroke-width="2.2"/>`);
  A['🦒']=sv(`${sh(60,114,24)}<rect ${L} x="44" y="94" width="9" height="18" rx="4" fill="#E3B23B"/><rect ${L} x="67" y="94" width="9" height="18" rx="4" fill="#E3B23B"/><ellipse ${L} cx="60" cy="94" rx="22" ry="12" fill="#EBC468"/>
    <rect ${L} x="50" y="38" width="20" height="58" rx="10" fill="#EBC468"/><circle cx="56" cy="58" r="4" fill="#B97A4E"/><circle cx="65" cy="70" r="4.5" fill="#B97A4E"/><circle cx="55" cy="82" r="4" fill="#B97A4E"/>
    <path d="M50 16 v-8 M70 16 v-8" ${LN} stroke-width="3.4"/><circle ${L} cx="50" cy="8" r="4" fill="#9C6B44"/><circle ${L} cx="70" cy="8" r="4" fill="#9C6B44"/>
    <ellipse ${L} cx="33" cy="22" rx="9" ry="5" transform="rotate(-20 33 22)" fill="#EBC468"/><ellipse ${L} cx="87" cy="22" rx="9" ry="5" transform="rotate(20 87 22)" fill="#EBC468"/>
    <ellipse ${L} cx="60" cy="30" rx="22" ry="20" fill="#EBC468"/><ellipse ${L} cx="60" cy="40" rx="13" ry="8" fill="#F3D9A8"/><circle cx="56" cy="39" r="1.8" fill="${O}"/><circle cx="64" cy="39" r="1.8" fill="${O}"/>${eyes(51,69,26,3.4)}${blush(43,77,34,4)}`);
  A['🐧']=sv(`${sh(60,114,26)}<ellipse ${L} cx="48" cy="110" rx="10" ry="5" fill="#E3A93B"/><ellipse ${L} cx="72" cy="110" rx="10" ry="5" fill="#E3A93B"/>
    <ellipse ${L} cx="22" cy="72" rx="8" ry="20" transform="rotate(25 22 72)" fill="#55627A"/><ellipse ${L} cx="98" cy="72" rx="8" ry="20" transform="rotate(-25 98 72)" fill="#55627A"/>
    <ellipse ${L} cx="60" cy="64" rx="37" ry="45" fill="#55627A"/><path d="M60 38 Q44 22 32 40 Q24 70 38 94 Q60 110 82 94 Q96 70 88 40 Q76 22 60 38 Z" fill="#FBF3E4"/>
    ${eyes(48,72,52)}${blush(40,80,62)}<path ${L} d="M53 58 L67 58 L60 67 Z" fill="#E3A93B"/>`);
  A['🦀']=sv(`${sh(60,112,38)}<path d="M32 86 l-14 12 M36 92 l-12 14 M88 86 l14 12 M84 92 l12 14" ${LN} stroke-width="4"/>
    <path d="M32 70 Q14 60 18 42" fill="none" stroke="${O}" stroke-width="9" stroke-linecap="round"/><path d="M32 70 Q14 60 18 42" fill="none" stroke="#D9573B" stroke-width="4.5" stroke-linecap="round"/><path d="M88 70 Q106 60 102 42" fill="none" stroke="${O}" stroke-width="9" stroke-linecap="round"/><path d="M88 70 Q106 60 102 42" fill="none" stroke="#D9573B" stroke-width="4.5" stroke-linecap="round"/>
    <path ${L} d="M8 30 a12 12 0 0 1 22 2 l-10 5 l10 6 a12 12 0 0 1 -22 -13 Z" fill="#D9573B"/><path ${L} d="M112 30 a12 12 0 0 0 -22 2 l10 5 l-10 6 a12 12 0 0 0 22 -13 Z" fill="#D9573B"/>
    <path d="M50 56 v-14 M70 56 v-14" ${LN}/><ellipse ${L} cx="60" cy="78" rx="34" ry="23" fill="#D9573B"/>
    <g class="eyes" style="transform-origin:60px 40px"><circle ${L} cx="50" cy="40" r="6" fill="#FBF3E4"/><circle ${L} cx="70" cy="40" r="6" fill="#FBF3E4"/><circle cx="50" cy="41" r="2.8" fill="${O}"/><circle cx="70" cy="41" r="2.8" fill="${O}"/></g>
    <circle cx="44" cy="82" r="4.5" fill="#F2B7A6" opacity=".6"/><circle cx="76" cy="82" r="4.5" fill="#F2B7A6" opacity=".6"/>${smile(60,82,6)}`);
  A['🐌']=sv(`${sh(64,108,42)}<path ${L} d="M12 104 Q12 84 28 82 L106 96 Q112 106 100 106 Z" fill="#F1D3B0"/>
    <circle ${L} cx="70" cy="64" r="31" fill="#E9A15B"/><path d="M70 64 m-4 0 a4 4 0 1 1 8 0 a10 10 0 1 1 -18 0 a16 16 0 1 1 30 0 a22 22 0 1 1 -42 0" ${LN} stroke="#9C6B44"/>
    <path d="M20 84 Q14 70 10 58 M28 84 Q28 68 30 56" ${LN}/><circle ${L} cx="10" cy="56" r="4.5" fill="#F1D3B0"/><circle ${L} cx="30" cy="54" r="4.5" fill="#F1D3B0"/>
    ${eye1(19,74,3.2)}<circle cx="24" cy="92" r="4" fill="#E88C7A" opacity=".5"/><path d="M8 94 Q12 98 16 95" ${LN} stroke-width="2.2"/>`);
  A['🐵']=sv(`${sh()}<ellipse ${L} cx="60" cy="98" rx="25" ry="15" fill="#9C6B44"/><path d="M84 100 Q106 100 100 78 Q96 70 90 76" fill="none" stroke="${O}" stroke-width="9" stroke-linecap="round"/><path d="M84 100 Q106 100 100 78 Q96 70 90 76" fill="none" stroke="#9C6B44" stroke-width="4" stroke-linecap="round"/>
    <circle ${L} cx="25" cy="52" r="12" fill="#9C6B44"/><circle cx="25" cy="52" r="6.5" fill="#F1D3B0"/><circle ${L} cx="95" cy="52" r="12" fill="#9C6B44"/><circle cx="95" cy="52" r="6.5" fill="#F1D3B0"/>
    <circle ${L} cx="60" cy="52" r="32" fill="#9C6B44"/><path ${L} d="M60 44 Q48 28 38 44 Q32 62 42 72 Q60 84 78 72 Q88 62 82 44 Q72 28 60 44 Z" fill="#F1D3B0"/>
    ${eyes(49,71,50,3.6)}<circle cx="57" cy="60" r="1.8" fill="${O}"/><circle cx="63" cy="60" r="1.8" fill="${O}"/>${blush(42,78,64,4.5)}${smile(60,66,6)}`);
  A['🐝']=sv(`${sh(60,112,26)}<ellipse ${L} cx="42" cy="38" rx="14" ry="20" transform="rotate(-25 42 38)" fill="#FBF3E4" opacity=".95"/><ellipse ${L} cx="78" cy="38" rx="14" ry="20" transform="rotate(25 78 38)" fill="#FBF3E4" opacity=".95"/>
    <path d="M50 42 Q44 26 36 24 M70 42 Q76 26 84 24" ${LN}/><circle cx="36" cy="24" r="4" fill="${O}"/><circle cx="84" cy="24" r="4" fill="${O}"/>
    <ellipse ${L} cx="60" cy="72" rx="35" ry="31" fill="#EBB43A"/><path d="M30 64 Q60 56 90 64 L92 73 Q60 65 28 73 Z M30 86 Q60 78 90 86 L86 94 Q60 88 34 94 Z" fill="#6B4A36"/>
    ${eyes(49,71,54,3.4)}${blush(40,80,62,4.5)}${smile(60,60,4.5)}<path ${L} d="M60 103 l-4 8 l8 0 z" fill="#6B4A36"/>`);
  A['🐸']=sv(`${sh()}<ellipse ${L} cx="60" cy="96" rx="28" ry="16" fill="#8FAE83"/><ellipse cx="60" cy="99" rx="16" ry="10" fill="#D7E4C4"/><ellipse ${L} cx="34" cy="108" rx="11" ry="5" fill="#7E9F72"/><ellipse ${L} cx="86" cy="108" rx="11" ry="5" fill="#7E9F72"/>
    <ellipse ${L} cx="60" cy="58" rx="40" ry="27" fill="#8FAE83"/><circle ${L} cx="38" cy="34" r="14" fill="#8FAE83"/><circle ${L} cx="82" cy="34" r="14" fill="#8FAE83"/><circle cx="38" cy="34" r="8.5" fill="#FBF3E4"/><circle cx="82" cy="34" r="8.5" fill="#FBF3E4"/>
    ${eyes(39,81,35,4.2)}${blush(30,90,62,6)}<path d="M40 64 Q60 78 80 64" ${LN}/>`);
  A['🐟']=sv(`${sh(58,104,36)}<path ${L} d="M82 60 L110 40 Q104 60 110 80 Z" fill="#6F9CC8"/><path ${L} d="M48 36 Q62 20 76 38 Z" fill="#6F9CC8"/>
    <path ${L} d="M10 60 Q30 30 62 32 Q88 34 92 60 Q88 86 62 88 Q30 90 10 60 Z" fill="#8FB4D6"/><path d="M64 40 Q72 60 64 80 M76 44 Q82 60 76 76" ${LN} stroke-width="2.4" stroke="#5E87B5"/>
    ${eye1(32,54,4.2)}<circle cx="36" cy="68" r="4.5" fill="#E88C7A" opacity=".5"/><path d="M14 64 Q18 69 23 66" ${LN} stroke-width="2.2"/>`);
  A['🦆']=sv(`${sh(64,112,36)}<path ${L} d="M50 104 l-6 8 h12 Z M74 104 l-6 8 h12 Z" fill="#E3A93B"/>
    <path ${L} d="M30 78 Q30 104 64 106 Q100 106 108 72 Q96 82 86 78 Q78 58 60 62 Q40 64 30 78 Z" fill="#FBF3E4"/><path ${L} d="M62 78 Q80 74 90 88 Q72 96 60 88 Z" fill="#F2DDBF"/>
    <circle ${L} cx="40" cy="44" r="23" fill="#FBF3E4"/><path ${L} d="M4 50 Q10 41 20 44 L22 54 Q12 58 4 50 Z" fill="#E3A93B"/>${eye1(34,38)}<circle cx="45" cy="52" r="4.5" fill="#E88C7A" opacity=".5"/>`);
  A['🦉']=sv(`${sh(60,114,26)}<path ${L} d="M26 32 L34 14 L46 30 Z M94 32 L86 14 L74 30 Z" fill="#9C6B44"/><ellipse ${L} cx="60" cy="68" rx="36" ry="42" fill="#9C6B44"/><ellipse cx="60" cy="80" rx="22" ry="25" fill="#E9CFA9"/>
    <path d="M50 74 q4 4 8 0 M62 74 q4 4 8 0 M50 86 q4 4 8 0 M62 86 q4 4 8 0" ${LN} stroke-width="2" stroke="#B98A5E"/>
    <ellipse ${L} cx="24" cy="74" rx="8" ry="20" transform="rotate(12 24 74)" fill="#7A5236"/><ellipse ${L} cx="96" cy="74" rx="8" ry="20" transform="rotate(-12 96 74)" fill="#7A5236"/>
    <circle ${L} cx="44" cy="46" r="14" fill="#FBF3E4"/><circle ${L} cx="76" cy="46" r="14" fill="#FBF3E4"/>${eyes(44,76,46,5)}<path ${L} d="M55 56 L65 56 L60 66 Z" fill="#E3A93B"/><path d="M50 108 v6 M56 108 v6 M64 108 v6 M70 108 v6" ${LN} stroke="#E3A93B" stroke-width="3.4"/>`);
  A['🐕']=sv(`${sh(62,112,38)}<path d="M96 70 Q112 58 108 46" fill="none" stroke="${O}" stroke-width="9" stroke-linecap="round"/><path d="M96 70 Q112 58 108 46" fill="none" stroke="#E2C08D" stroke-width="4" stroke-linecap="round"/>
    <rect ${L} x="40" y="84" width="11" height="24" rx="5" fill="#D2A56E"/><rect ${L} x="80" y="84" width="11" height="24" rx="5" fill="#D2A56E"/>
    <ellipse ${L} cx="68" cy="78" rx="33" ry="18" fill="#E2C08D"/><ellipse cx="76" cy="74" rx="11" ry="8" fill="#D2A56E"/>
    <circle ${L} cx="34" cy="52" r="21" fill="#E2C08D"/><ellipse ${L} cx="15" cy="60" rx="12" ry="9" fill="#FBF3E4"/><ellipse cx="6" cy="56" rx="4.5" ry="3.6" fill="${O}"/>
    <ellipse ${L} cx="44" cy="52" rx="9" ry="17" transform="rotate(-12 44 52)" fill="#9C6B44"/>${eye1(28,46)}<circle cx="27" cy="60" r="4" fill="#E88C7A" opacity=".5"/>`);
  /* ---------- 天气、天空 ---------- */
  A['☀️']=sv(`<g ${LN} stroke-width="5">${[0,45,90,135,180,225,270,315].map(a=>`<path d="M60 14 V4" transform="rotate(${a} 60 60)"/>`).join('')}</g><g stroke="#E3A93B" stroke-width="2" stroke-linecap="round" fill="none">${[0,45,90,135,180,225,270,315].map(a=>`<path d="M60 14 V4" transform="rotate(${a} 60 60)"/>`).join('')}</g>
    <circle ${L} cx="60" cy="60" r="34" fill="#EBB43A"/>${eyes(49,71,56,3.4)}${blush(42,78,66,4.5)}${smile(60,66,6)}`);
  A['☁️']=sv(`<path ${L} d="M24 84 Q8 84 9 69 Q10 55 26 56 Q26 36 46 34 Q60 22 76 34 Q96 30 100 50 Q114 54 112 70 Q110 84 96 84 Z" fill="#FBF3E4"/><path d="M30 70 Q40 66 48 70" ${LN} stroke-width="2" opacity=".35"/>`);
  A['🌧️']=sv(`<path ${L} d="M24 64 Q8 64 9 50 Q10 36 26 37 Q26 18 46 16 Q60 4 76 16 Q96 12 100 31 Q114 35 112 50 Q110 64 96 64 Z" fill="#C9C4BA"/>
    ${[[34,78],[56,86],[78,78],[46,102],[70,104]].map(([x,y])=>`<path ${L} d="M${x} ${y} q-6 10 0 14 q6 -4 0 -14 Z" fill="#6F9CC8"/>`).join('')}`);
  A['❄️']=sv(`<g ${LN} stroke-width="9">${[0,60,120].map(a=>`<path d="M60 14 V106" transform="rotate(${a} 60 60)"/>`).join('')}</g><g fill="none" stroke="#BFD6E6" stroke-width="4.5" stroke-linecap="round">${[0,60,120].map(a=>`<path d="M60 14 V106" transform="rotate(${a} 60 60)"/>`).join('')}</g>
    <g ${LN} stroke-width="3">${[0,60,120,180,240,300].map(a=>`<path d="M48 26 L60 36 L72 26" transform="rotate(${a} 60 60)"/>`).join('')}</g><circle ${L} cx="60" cy="60" r="8" fill="#FBF3E4"/>`);
  A['⭐']=sv(`<path ${L} d="M60 10 L73 42 L108 44 L81 66 L90 100 L60 81 L30 100 L39 66 L12 44 L47 42 Z" fill="#EBB43A"/><path d="M50 50 Q54 46 58 48" ${LN} stroke="#FBF3E4" stroke-width="4"/>`);
  A['🌙']=sv(`<path ${L} d="M74 12 A50 50 0 1 0 108 82 A40 40 0 1 1 74 12 Z" fill="#EBB43A"/>${eye1(50,64,3.4)}<path d="M54 76 Q60 80 66 76" ${LN} stroke-width="2.4"/><circle cx="44" cy="72" r="4.5" fill="#E88C7A" opacity=".5"/>`);
  A['🌈']=sv(`<g fill="none" stroke-linecap="round">${[['#D9573B',44],['#EBB43A',36],['#8FAE83',28],['#6F9CC8',20]].map(([c,r])=>`<path d="M${60-r} 92 A${r} ${r} 0 0 1 ${60+r} 92" stroke="${O}" stroke-width="11"/><path d="M${60-r} 92 A${r} ${r} 0 0 1 ${60+r} 92" stroke="${c}" stroke-width="6"/>`).join('')}</g>`);
  A['💧']=sv(`<path ${L} d="M60 10 Q30 52 30 74 Q30 104 60 104 Q90 104 90 74 Q90 52 60 10 Z" fill="#8FB4D6"/><path d="M44 70 Q44 84 54 90" ${LN} stroke="#FBF3E4" stroke-width="5"/>`);
  A['🧊']=sv(`<path ${L} d="M28 40 L60 26 L94 40 L94 82 L60 98 L28 82 Z" fill="#CFE0EA"/><path ${L} d="M28 40 L60 54 L94 40 M60 54 V98" fill="none"/><path d="M40 52 L40 66 M72 64 L84 58" ${LN} stroke="#FBF3E4" stroke-width="4"/>`);
  /* ---------- 植物、生长 ---------- */
  A['🌱']=sv(`<path ${L} d="M24 100 Q60 88 96 100 L92 108 H28 Z" fill="#9C6B44"/><path d="M60 98 V58" ${LN} stroke-width="4"/>
    <path ${L} d="M60 62 Q34 64 26 40 Q52 34 60 62 Z" fill="#8FAE83"/><path ${L} d="M60 58 Q66 30 94 28 Q94 56 60 58 Z" fill="#A8C496"/>`);
  A['🌸']=sv(`<path d="M60 70 V112" ${LN} stroke-width="4"/><path ${L} d="M60 96 Q78 84 88 92 Q78 104 60 100Z" fill="#8FAE83"/>
    ${[0,72,144,216,288].map(a=>`<ellipse ${L} cx="60" cy="30" rx="15" ry="19" transform="rotate(${a} 60 52)" fill="#F2B7A6"/>`).join('')}<circle ${L} cx="60" cy="52" r="11" fill="#EBB43A"/>`);
  A['🌻']=sv(`<path d="M60 74 V114" ${LN} stroke-width="5"/><path ${L} d="M60 100 Q40 86 30 94 Q42 108 60 104Z" fill="#8FAE83"/>
    ${[...Array(12).keys()].map(i=>`<ellipse ${L} cx="60" cy="14" rx="7" ry="14" transform="rotate(${i*30} 60 44)" fill="#EBB43A"/>`).join('')}<circle ${L} cx="60" cy="44" r="18" fill="#9C6B44"/><g fill="#6B4A36">${[[54,38],[64,36],[58,48],[68,46],[52,48]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="2.2"/>`).join('')}</g>`);
  A['🎋']=sv(`<g ${L}><rect x="40" y="8" width="14" height="106" rx="6" fill="#8FAE83"/><rect x="66" y="22" width="12" height="92" rx="5" fill="#A8C496"/></g><path d="M40 40 H54 M40 74 H54 M66 54 H78 M66 86 H78" ${LN}/>
    <path ${L} d="M54 30 Q74 18 92 24 Q76 38 54 34 Z" fill="#8FAE83"/><path ${L} d="M40 60 Q22 50 10 58 Q24 70 40 64 Z" fill="#A8C496"/><path ${L} d="M78 70 Q96 62 110 70 Q94 82 78 74 Z" fill="#8FAE83"/>`);
  A['🥚']=sv(`${sh(60,108,26)}<path ${L} d="M60 12 Q30 14 26 62 Q24 104 60 104 Q96 104 94 62 Q90 14 60 12 Z" fill="#FBF3E4"/><path d="M42 40 Q40 52 42 60" ${LN} stroke="#F1D3B0" stroke-width="5"/>`);
  A['🐛']=sv(`${sh(60,104,46)}${[[92,80,15],[72,84,15],[52,84,15],[32,80,15]].map(([x,y,r])=>`<circle ${L} cx="${x}" cy="${y}" r="${r}" fill="#A8C496"/>`).join('')}<path d="M40 96 v8 M60 98 v8 M80 98 v8" ${LN}/>
    <circle ${L} cx="22" cy="58" r="20" fill="#8FAE83"/><path d="M14 40 Q10 28 4 26 M28 38 Q30 26 36 22" ${LN}/><circle cx="4" cy="26" r="3.4" fill="${O}"/><circle cx="36" cy="22" r="3.4" fill="${O}"/>${eyes(15,29,56,3.2)}<path d="M15 66 Q22 71 29 66" ${LN} stroke-width="2.2"/>`);
  A['🦋']=sv(`<path ${L} d="M58 56 Q40 14 14 24 Q4 46 24 60 Q8 80 26 96 Q46 100 58 70 Z" fill="#E58A9A"/><path ${L} d="M62 56 Q80 14 106 24 Q116 46 96 60 Q112 80 94 96 Q74 100 62 70 Z" fill="#E58A9A"/>
    <circle cx="30" cy="40" r="7" fill="#EBB43A"/><circle cx="90" cy="40" r="7" fill="#EBB43A"/><circle cx="34" cy="80" r="5" fill="#FBF3E4"/><circle cx="86" cy="80" r="5" fill="#FBF3E4"/>
    <ellipse ${L} cx="60" cy="64" rx="6" ry="30" fill="#6B4A36"/><path d="M58 36 Q50 20 44 18 M62 36 Q70 20 76 18" ${LN}/>`);
  /* ---------- 吃的 ---------- */
  A['🍎']=sv(`${sh(60,110,28)}<path ${L} d="M60 36 C38 22 12 34 14 62 C16 92 38 108 60 100 C82 108 104 92 106 62 C108 34 82 22 60 36Z" fill="#D9573B"/><path d="M60 36 Q60 22 66 12" ${LN}/><path ${L} d="M65 22 Q80 8 92 18 Q79 32 65 22Z" fill="#8FAE83"/><ellipse cx="36" cy="52" rx="6" ry="12" fill="#FBF3E4" opacity=".55"/>`);
  A['🍌']=sv(`<path ${L} d="M24 26 Q18 82 70 92 Q98 96 106 80 Q70 78 50 58 Q36 42 38 22 Z" fill="#EBB43A"/><path ${L} d="M24 26 l-3 -12 l12 -2 l5 10" fill="#9C6B44"/><path d="M42 58 Q58 76 84 82" ${LN} stroke-width="2" opacity=".5"/>`);
  A['🍇']=sv(`<path d="M60 22 Q62 10 72 6" ${LN}/><path ${L} d="M62 18 Q80 6 92 16 Q80 28 62 18Z" fill="#8FAE83"/>
    ${[[42,34],[60,32],[78,34],[34,52],[52,52],[70,52],[86,52],[44,70],[62,70],[78,70],[52,88],[70,88],[61,104]].map(([x,y])=>`<circle ${L} cx="${x}" cy="${y}" r="11" fill="#8E6A9E"/>`).join('')}<circle cx="48" cy="48" r="3" fill="#FBF3E4" opacity=".6"/>`);
  A['🍓']=sv(`<path ${L} d="M60 30 Q20 26 20 54 Q22 88 60 108 Q98 88 100 54 Q100 26 60 30 Z" fill="#D9573B"/><path ${L} d="M36 32 L48 20 L60 30 L72 20 L84 32 L60 40 Z" fill="#8FAE83"/><path d="M60 22 V10" ${LN}/>
    <g fill="#FBF3E4">${[[42,52],[60,50],[78,52],[50,68],[70,68],[60,84],[38,70],[82,70]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="2" ry="3"/>`).join('')}</g>`);
  A['🍊']=sv(`${sh(60,110,28)}<circle ${L} cx="60" cy="64" r="42" fill="#E8833A"/><path d="M60 22 Q62 14 68 10" ${LN}/><path ${L} d="M64 20 Q78 8 90 16 Q78 28 64 20Z" fill="#8FAE83"/><circle cx="40" cy="50" r="7" fill="#FBF3E4" opacity=".45"/><g fill="#C9692A">${[[70,60],[52,80],[78,82],[44,64]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.8"/>`).join('')}</g>`);
  A['🍉']=sv(`<path ${L} d="M8 46 H112 Q110 104 60 106 Q10 104 8 46 Z" fill="#8FAE83"/><path ${L} d="M16 46 H104 Q100 94 60 96 Q20 94 16 46 Z" fill="#E87F72"/><path d="M16 46 H104" ${LN}/><path d="M18 52 Q60 104 102 52" fill="none" stroke="#FBF3E4" stroke-width="3"/>
    <g fill="${O}">${[[40,60],[60,58],[80,60],[50,74],[70,74],[60,86]].map(([x,y])=>`<ellipse cx="${x}" cy="${y}" rx="2.6" ry="4"/>`).join('')}</g>`);
  A['🍪']=sv(`${sh(60,108,34)}<circle ${L} cx="60" cy="60" r="44" fill="#D9B48A"/><circle cx="60" cy="60" r="36" fill="#E2C08D"/><g fill="#6B4A36">${[[44,44],[70,40],[80,64],[56,62],[40,74],[64,84],[84,46]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5"/>`).join('')}</g>`);
  A['🥕']=sv(`<path ${L} d="M36 30 Q60 22 78 40 L44 102 Q36 108 34 98 Z" transform="rotate(-18 56 64)" fill="#E8833A"/><path d="M64 28 q-4 -18 6 -22 M72 30 q6 -16 20 -14 M58 30 q-12 -12 -22 -6" ${LN} stroke="#5E8C4E" stroke-width="6"/><path d="M42 56 h10 M40 72 h9" ${LN} stroke-width="2"/>`);
  A['🦴']=sv(`<path ${L} d="M30 60 a11 11 0 1 1 8 -17 l44 0 a11 11 0 1 1 8 17 a11 11 0 1 1 -8 17 l-44 0 a11 11 0 1 1 -8 -17 Z" fill="#FBF3E4"/>`);
  A['🥣']=sv(`${sh(60,104,38)}<path d="M46 52 Q56 36 52 22 M62 52 Q72 36 68 22" ${LN} stroke="#C9AE86" stroke-width="3.4"/><path ${L} d="M12 54 H108 Q104 98 60 100 Q16 98 12 54 Z" fill="#6F9CC8"/><path ${L} d="M12 54 H108" /><ellipse cx="60" cy="54" rx="46" ry="6" fill="#F7E6C4" stroke="${O}" stroke-width="3"/><path d="M28 70 H92" ${LN} stroke="#FBF3E4" stroke-width="3" opacity=".7"/>`);
  A['🥄']=sv(`<g transform="rotate(-35 60 60)"><ellipse ${L} cx="60" cy="30" rx="18" ry="24" fill="#E8E1D4"/><rect ${L} x="55" y="50" width="10" height="62" rx="5" fill="#E8E1D4"/><ellipse cx="54" cy="26" rx="5" ry="9" fill="#FBF3E4"/></g>`);
  /* ---------- 生活用品 ---------- */
  A['☂️']=sv(`<path d="M60 56 V100 Q60 112 50 110 Q42 108 44 100" ${LN} stroke-width="4"/><path ${L} d="M8 58 Q12 14 60 12 Q108 14 112 58 Q100 50 86 58 Q74 50 60 58 Q46 50 34 58 Q20 50 8 58 Z" fill="#D9573B"/><path d="M60 12 Q46 30 34 58 M60 12 Q74 30 86 58" ${LN} stroke-width="2.4"/><path d="M60 12 V4" ${LN}/>`);
  A['🧣']=sv(`<path ${L} d="M22 34 Q60 20 98 34 L98 52 Q60 40 22 52 Z" fill="#D9573B"/><path ${L} d="M70 46 L76 104 L56 106 L52 48 Z" fill="#D9573B"/><path d="M56 106 l-2 8 M62 106 v8 M70 105 l2 8 M76 104 l3 8" ${LN} stroke-width="2.6"/><path d="M30 38 V48 M44 34 V45 M80 34 V45 M92 38 V48 M58 60 L72 58 M60 80 L74 78" ${LN} stroke="#FBF3E4" stroke-width="4"/>`);
  A['💡']=sv(`<path d="M44 16 L36 8 M60 10 V0 M76 16 L84 8" ${LN} stroke="#E3A93B"/><path ${L} d="M60 16 Q30 16 30 48 Q30 64 44 76 V86 H76 V76 Q90 64 90 48 Q90 16 60 16 Z" fill="#EBB43A"/><path d="M52 76 V60 Q60 52 68 60 V76" ${LN} stroke-width="2.4"/>
    <rect ${L} x="44" y="86" width="32" height="12" rx="3" fill="#C9AE86"/><rect ${L} x="48" y="98" width="24" height="10" rx="3" fill="#C9AE86"/><path d="M44 36 Q46 28 54 26" ${LN} stroke="#FBF3E4" stroke-width="4"/>`);
  A['🛏️']=sv(`${sh(60,106,50)}<rect ${L} x="10" y="30" width="14" height="72" rx="5" fill="#9C6B44"/><rect ${L} x="96" y="56" width="14" height="46" rx="5" fill="#9C6B44"/><rect ${L} x="18" y="60" width="86" height="22" rx="8" fill="#FBF3E4"/>
    <path ${L} d="M48 60 H100 Q104 60 104 66 V80 Q104 84 98 84 H48Z" fill="#8FAE83"/><path ${L} d="M24 62 Q24 50 36 50 Q46 50 46 60 Z" fill="#F7E6C4"/><rect ${L} x="16" y="80" width="92" height="10" rx="4" fill="#B97A4E"/>`);
  A['🧼']=sv(`${sh(56,108,40)}<rect ${L} x="16" y="56" width="80" height="46" rx="16" fill="#F2B7A6"/><path d="M28 70 Q36 64 46 66" ${LN} stroke="#FBF3E4" stroke-width="4"/>
    <circle ${L} cx="84" cy="34" r="16" fill="#E3EEF4"/><circle ${L} cx="58" cy="30" r="10" fill="#E3EEF4"/><circle ${L} cx="104" cy="58" r="8" fill="#E3EEF4"/><circle cx="80" cy="29" r="4" fill="#FBF3E4"/>`);
  A['👐']=sv(`${[30,90].map((x,i)=>`<g transform="translate(${x} 60) scale(${i?-1:1} 1)"><path ${L} d="M-6 46 Q-22 40 -20 18 L-22 -10 Q-22 -16 -16 -16 Q-11 -16 -11 -10 L-10 8 L-10 -26 Q-10 -32 -4 -32 Q2 -32 2 -26 L2 4 L4 -30 Q4 -36 10 -36 Q16 -36 16 -30 L15 6 L18 -22 Q18 -28 24 -28 Q30 -28 29 -22 L26 24 Q24 42 10 48 Z" fill="#F1D3B0"/></g>`).join('')}`);
  A['😴']=sv(`<circle ${L} cx="54" cy="66" r="42" fill="#EBB43A"/><path d="M32 60 Q40 66 48 60 M60 60 Q68 66 76 60" ${LN}/><ellipse cx="54" cy="86" rx="7" ry="5" fill="${O}"/>${blush(30,78,74,6)}
    <path d="M86 12 H104 L86 32 H104" ${LN} stroke-width="4"/><path d="M76 34 H88 L76 46 H88" ${LN}/>`);
  /* ---------- 衣服 ---------- */
  A['👕']=sv(`<path ${L} d="M42 14 Q60 26 78 14 L108 32 L96 54 L86 48 V106 H34 V48 L24 54 L12 32 Z" fill="#6F9CC8"/><path d="M42 14 Q60 34 78 14" ${LN}/><path d="M44 72 H76" ${LN} stroke="#FBF3E4" stroke-width="6"/>`);
  A['👗']=sv(`<path ${L} d="M44 10 H76 L74 40 Q72 48 78 52 L104 104 Q60 114 16 104 L42 52 Q48 48 46 40 Z" fill="#E58A9A"/><path d="M42 52 Q60 60 78 52" ${LN}/><path d="M44 10 Q60 22 76 10" ${LN}/><g fill="#FBF3E4">${[[44,80],[62,74],[78,86],[54,96],[34,96],[86,100]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="3.4"/>`).join('')}</g>`);
  A['👖']=sv(`<path ${L} d="M30 10 H90 L98 108 H70 L60 44 L50 108 H22 Z" fill="#5E87B5"/><path d="M30 22 H90" ${LN}/><path d="M60 22 V44" ${LN}/><path d="M38 30 Q44 40 52 32 M82 30 Q76 40 68 32" ${LN} stroke-width="2.2"/>`);
  A['🧦']=sv(`${[[16,0],[52,8]].map(([x,y],i)=>`<g transform="translate(${x} ${y})"><path ${L} d="M8 6 H36 V64 Q36 70 42 74 L48 78 Q56 86 48 96 Q42 104 30 98 L10 86 Q4 82 6 74 Z" fill="${i?'#8FAE83':'#EBB43A'}"/><path d="M8 18 H36 M8 32 H36" ${LN} stroke="#FBF3E4" stroke-width="5"/></g>`).join('')}`);
  A['🧥']=sv(`<path ${L} d="M40 10 L60 24 L80 10 L104 24 L112 92 L96 94 L92 56 L90 110 H30 L28 56 L24 94 L8 92 L16 24 Z" fill="#D9573B"/><path d="M60 24 V110" ${LN}/><path ${L} d="M40 10 L60 24 L52 38 Z M80 10 L60 24 L68 38 Z" fill="#B5513A"/>
    <g fill="#FBF3E4" stroke="${O}" stroke-width="2"><circle cx="68" cy="52" r="4"/><circle cx="68" cy="70" r="4"/><circle cx="68" cy="88" r="4"/></g>`);
  A['🩳']=sv(`<path ${L} d="M22 24 H98 L106 88 H70 L60 56 L50 88 H14 Z" fill="#8FAE83"/><path d="M22 36 H98" ${LN}/><path d="M60 36 V56" ${LN}/><path d="M36 50 Q44 60 52 50" ${LN} stroke-width="2.2"/>`);
  /* ---------- 人 ---------- */
  A['👶']=sv(`${sh()}<ellipse ${L} cx="60" cy="100" rx="26" ry="14" fill="#F7E6C4"/><circle ${L} cx="60" cy="56" r="36" fill="#F1D3B0"/><path d="M58 22 Q50 14 56 8 Q62 14 60 22" ${LN} fill="#9C6B44"/>
    ${eyes(47,73,54,3.6)}${blush(38,82,66,6)}<path d="M54 70 Q60 76 66 70" ${LN} stroke-width="2.4"/><ellipse ${L} cx="22" cy="58" rx="6" ry="8" fill="#F1D3B0"/><ellipse ${L} cx="98" cy="58" rx="6" ry="8" fill="#F1D3B0"/>`);
  A['🧒']=sv(`${sh()}<path ${L} d="M30 112 Q30 88 60 86 Q90 88 90 112 Z" fill="#6F9CC8"/><ellipse ${L} cx="22" cy="54" rx="6" ry="8" fill="#F1D3B0"/><ellipse ${L} cx="98" cy="54" rx="6" ry="8" fill="#F1D3B0"/><circle ${L} cx="60" cy="52" r="36" fill="#F1D3B0"/>
    <path ${L} d="M24 50 Q22 14 60 14 Q98 14 96 50 Q84 30 64 34 Q44 30 24 50 Z" fill="#6B4A36"/>${eyes(47,73,56,3.6)}${blush(38,82,68,6)}${smile(60,70,6)}`);
  /* ---------- 车（侧面，朝左） ---------- */
  const wheel=(x,y,r=11)=>`<circle ${L} cx="${x}" cy="${y}" r="${r}" fill="#6B4A36"/><circle cx="${x}" cy="${y}" r="${r*.4}" fill="#E8E1D4"/>`;
  A['🚗']=sv(`${sh(60,104,48)}<path ${L} d="M10 84 Q8 64 24 62 L36 40 Q40 34 50 34 H80 Q88 34 92 40 L104 62 Q112 64 112 76 V84 Z" fill="#D9573B"/><path ${L} d="M40 60 L48 44 H62 V60 Z M70 60 V44 H80 L88 60 Z" fill="#CFE0EA"/><circle cx="14" cy="72" r="4" fill="#EBB43A"/>${wheel(34,88)}${wheel(88,88)}`);
  A['🚌']=sv(`${sh(60,104,52)}<rect ${L} x="8" y="26" width="104" height="62" rx="12" fill="#7FA6C2"/><path d="M8 74 H112" ${LN}/>${[22,44,66,88].map(x=>`<rect ${L} x="${x}" y="36" width="16" height="20" rx="3" fill="#CFE0EA"/>`).join('')}<rect ${L} x="8" y="36" width="8" height="30" rx="2" fill="#CFE0EA"/><circle cx="12" cy="80" r="3.4" fill="#EBB43A"/>${wheel(30,90)}${wheel(92,90)}`);
  A['🚓']=sv(`${sh(60,104,48)}<rect ${L} x="52" y="22" width="16" height="10" rx="3" fill="#6F9CC8"/><path ${L} d="M10 84 Q8 64 24 62 L36 40 Q40 32 50 32 H80 Q88 32 92 40 L104 62 Q112 64 112 76 V84 Z" fill="#FBF3E4"/><path d="M10 72 H112" fill="none" stroke="#5E87B5" stroke-width="8"/><path ${L} d="M40 60 L48 44 H62 V60 Z M70 60 V44 H80 L88 60 Z" fill="#CFE0EA"/>${wheel(34,88)}${wheel(88,88)}`);
  A['🚕']=sv(`${sh(60,104,48)}<rect ${L} x="46" y="20" width="28" height="12" rx="3" fill="#FBF3E4"/><path ${L} d="M10 84 Q8 64 24 62 L36 40 Q40 32 50 32 H80 Q88 32 92 40 L104 62 Q112 64 112 76 V84 Z" fill="#EBB43A"/><path d="M14 74 H108" fill="none" stroke="${O}" stroke-width="4" stroke-dasharray="6 6"/><path ${L} d="M40 60 L48 44 H62 V60 Z M70 60 V44 H80 L88 60 Z" fill="#CFE0EA"/>${wheel(34,88)}${wheel(88,88)}`);
  A['🚒']=sv(`${sh(60,104,54)}<path ${L} d="M6 88 V54 Q6 44 16 44 H34 V30 H50 V44 H114 V88 Z" fill="#D9573B"/><rect ${L} x="12" y="50" width="18" height="16" rx="3" fill="#CFE0EA"/><path ${L} d="M44 24 H112 M44 36 H112 M52 24 V36 M64 24 V36 M76 24 V36 M88 24 V36 M100 24 V36" fill="none"/><path d="M40 70 H112" ${LN} stroke="#FBF3E4" stroke-width="4"/><rect ${L} x="38" y="22" width="8" height="8" rx="2" fill="#6F9CC8"/>${wheel(28,90)}${wheel(92,90)}`);
  A['🚜']=sv(`${sh(60,108,50)}<rect ${L} x="58" y="26" width="34" height="38" rx="4" fill="#8FAE83"/><rect ${L} x="64" y="32" width="22" height="18" rx="3" fill="#CFE0EA"/><path ${L} d="M10 82 V58 Q10 52 16 52 H62 V82 Z" fill="#8FAE83"/><rect ${L} x="24" y="36" width="6" height="16" fill="#6B4A36"/>
    <circle ${L} cx="82" cy="82" r="24" fill="#6B4A36"/><circle ${L} cx="82" cy="82" r="10" fill="#EBB43A"/><circle ${L} cx="26" cy="92" r="14" fill="#6B4A36"/><circle cx="26" cy="92" r="5" fill="#EBB43A"/>`);
  A['🚲']=sv(`<circle ${L} cx="28" cy="78" r="22" fill="none"/><circle ${L} cx="92" cy="78" r="22" fill="none"/><circle cx="28" cy="78" r="4" fill="${O}"/><circle cx="92" cy="78" r="4" fill="${O}"/>
    <path d="M28 78 L48 46 H82 L92 78 M48 46 L62 78 L82 46 M62 78 H28" fill="none" stroke="${O}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><path d="M28 78 L48 46 H82 L92 78 M48 46 L62 78 L82 46 M62 78 H28" fill="none" stroke="#D9573B" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/>
    <path d="M44 38 H58 M82 46 L78 30 L70 28" ${LN} stroke-width="4"/>`);
  A['✈️']=sv(`<path ${L} d="M8 60 Q8 50 22 48 L98 46 Q112 46 114 56 Q112 66 98 66 L22 68 Q8 68 8 60 Z" fill="#CFE0EA"/><path ${L} d="M50 50 L76 18 H88 L76 50 Z M50 66 L76 98 H88 L76 66 Z" fill="#7FA6C2"/><path ${L} d="M98 46 L108 28 H116 L112 50 Z" fill="#7FA6C2"/>
    ${[30,44,58].map(x=>`<circle cx="${x}" cy="56" r="3.6" fill="#6F9CC8"/>`).join('')}<path d="M14 54 Q12 60 16 62" ${LN} stroke-width="2.2"/>`);
  A['⚽']=sv(`${sh(60,110,30)}<circle ${L} cx="60" cy="60" r="44" fill="#FBF3E4"/><path ${L} d="M60 42 L76 54 L70 72 H50 L44 54 Z" fill="#6B4A36"/><path d="M60 42 V18 M76 54 L98 46 M70 72 L84 92 M50 72 L36 92 M44 54 L22 46" ${LN} stroke-width="2.6"/>
    <path ${L} d="M48 18 Q60 14 72 18 L60 26 Z" fill="#6B4A36"/><path ${L} d="M100 52 Q104 66 98 78 L92 64 Z" fill="#6B4A36"/><path ${L} d="M20 52 Q16 66 22 78 L28 64 Z" fill="#6B4A36"/>`);
  A['🎈']=sv(`<path d="M60 88 Q52 100 62 116" ${LN} stroke-width="2.4"/><path ${L} d="M54 86 H66 L60 94 Z" fill="#D9573B"/><ellipse ${L} cx="60" cy="46" rx="34" ry="40" fill="#D9573B"/><ellipse cx="46" cy="30" rx="6" ry="11" fill="#FBF3E4" opacity=".5"/>`);
  A['❤️']=sv(`<path ${L} d="M60 104 C24 80 8 60 8 40 C8 22 22 10 38 10 C50 10 56 18 60 26 C64 18 70 10 82 10 C98 10 112 22 112 40 C112 60 96 80 60 104Z" fill="#D9573B"/><ellipse cx="34" cy="36" rx="6" ry="10" fill="#FBF3E4" opacity=".5"/>`);
  window.__ART30=A;
  Object.assign(ART,A);
})();

/* ================= 画图小工具 ================= */
const E=(e,size,style='')=>{let st=`${size?`font-size:${size};`:''}${style}`;if(st&&!st.trim().endsWith(';'))st+=';';
  return ART[e]?`<span class="emo art" data-e="${e}" style="${st}--bd:${(-Math.random()*4.5).toFixed(2)}s">${ART[e]}</span>`:`<span class="emo" style="${st}">${e}</span>`};
const dot=c=>`<span class="dot" style="background:${c}"></span>`;
let uid=0;
function shapeBody(k,attrs){
  if(k==='circle')return `<circle cx="50" cy="50" r="42" ${attrs}/>`;
  if(k==='square')return `<rect x="10" y="10" width="80" height="80" rx="8" ${attrs}/>`;
  if(k==='triangle')return `<path d="M50 8 L94 88 L6 88 Z" stroke-linejoin="round" ${attrs}/>`;
  if(k==='star'){let p=[];for(let i=0;i<10;i++){const r=i%2?19:44,a=Math.PI/5*i-Math.PI/2;p.push((50+r*Math.cos(a)).toFixed(1)+','+(54+r*Math.sin(a)).toFixed(1))}return `<polygon points="${p.join(' ')}" stroke-linejoin="round" ${attrs}/>`}
  return `<path d="M50 88 C20 66 6 48 6 32 C6 18 17 8 30 8 C40 8 47 14 50 22 C53 14 60 8 70 8 C83 8 94 18 94 32 C94 48 80 66 50 88Z" ${attrs}/>`;
}
const HOLE='fill="#D9B48A" stroke="#9C6B44" stroke-width="4" stroke-dasharray="9 7"';
const solid=c=>`fill="${c}" stroke="#4B3326" stroke-width="3" stroke-linejoin="round"`;
const shapeSVG=(k,fill,hole)=>`<svg viewBox="0 0 100 100" aria-hidden="true">${shapeBody(k,hole?HOLE:solid(fill))}</svg>`;
function halfSVG(k,side,fill,withHole){
  const id='h'+(++uid);const x=side==='L'?0:50;
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="${id}"><rect x="${x}" y="0" width="50" height="100"/></clipPath></defs>${withHole?shapeBody(k,HOLE):''}<g clip-path="url(#${id})">${shapeBody(k,solid(fill))}</g></svg>`;
}
const balloon=c=>`<svg viewBox="0 0 100 140" aria-hidden="true"><path d="M50 102 Q42 118 52 138" stroke="#4B3326" stroke-width="2.5" fill="none" stroke-linecap="round"/><path d="M43 96 L57 96 L50 106Z" fill="${c}" stroke="#4B3326" stroke-width="2.6" stroke-linejoin="round"/><ellipse cx="50" cy="52" rx="38" ry="46" fill="${c}" stroke="#4B3326" stroke-width="3"/><ellipse cx="35" cy="33" rx="8" ry="14" fill="#FBF3E4" opacity=".5"/></svg>`;
const SZU=p=>`calc(var(--u,11px)*${(p/8.5).toFixed(2)})`;
function plate(e,k){const fs=k<=2?'calc(var(--u,11px)*6.4)':k<=4?'calc(var(--u,11px)*5)':'calc(var(--u,11px)*4)';return `<div class="plate" style="font-size:${fs}">${E(e).repeat(k)}</div>`}   // 版本 30：盘子里的东西也是手绘图
function scene(pos){
  const p={on:'left:63%;top:50%',under:'left:63%;top:90%',beside:'left:17%;top:90%'}[pos];
  return `<div class="scene"><div class="top"></div><div class="leg" style="left:38%"></div><div class="leg" style="left:84%"></div><div class="floor"></div><span class="pet" style="${p}">${E('🐱')}</span></div>`;
}
const item=it=>it.t==='c'?dot(it.v):E(it.v);
const row=(arr)=>`<div class="row-items">${arr.join('')}</div>`;
const Q='<span class="qbox">?</span>';
const opt=(html,correct,label,cls)=>({html,correct,label,cls});

