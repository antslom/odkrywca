// Ilustracje aplikacji: płaskie SVG rysowane w kodzie, bez zewnętrznych plików.
const art = (bg, body) =>
  `<svg viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="320" height="200" fill="${bg}"/>${body}</svg>`;

export const WORLD_ART = {
  cialo: art('#ff8f8a', `
    <circle cx="222" cy="92" r="84" fill="#ffb3a7"/>
    <path d="M222 150c-52-34-66-58-60-80 6-24 42-28 60 0 18-28 54-24 60 0 6 22-8 46-60 80z" fill="#d6293e"/>
    <path d="M178 74c4-12 18-14 26-6" stroke="#fff" stroke-width="7" stroke-linecap="round" fill="none" opacity=".8"/>
    <g fill="#d6293e"><ellipse cx="60" cy="54" rx="26" ry="18"/><ellipse cx="116" cy="112" rx="20" ry="14"/><ellipse cx="42" cy="134" rx="17" ry="12"/></g>
    <g fill="#ff8f8a"><ellipse cx="60" cy="54" rx="11" ry="7"/><ellipse cx="116" cy="112" rx="8" ry="5"/><ellipse cx="42" cy="134" rx="7" ry="4"/></g>`),
  historia: art('#f7b955', `
    <circle cx="246" cy="60" r="34" fill="#fff0c2"/>
    <path d="M0 152q40-18 80 0t80 0 80 0 80 0v48H0z" fill="#1c7c8c"/>
    <path d="M70 140h150l-22 34H96z" fill="#7a3b1e"/><path d="M70 140h150l-5 9H76z" fill="#a4552d"/>
    <path d="M144 34v108" stroke="#5b2a14" stroke-width="6"/>
    <path d="M150 44c44 8 50 52 6 74z" fill="#fff"/><path d="M138 56c-36 8-42 42-4 60z" fill="#fff4dc"/>
    <path d="M168 62v34M153 79h30" stroke="#d6293e" stroke-width="8"/>
    <path d="M144 34l26-8-26-8z" fill="#d6293e"/>
    <path d="M0 172q40-16 80 0t80 0 80 0 80 0v28H0z" fill="#135e6b"/>`),
  inzynieria: art('#ffd23f', `
    <g transform="translate(222 98)"><g fill="#e4572e">${[0, 45, 90, 135].map(a => `<rect x="-14" y="-76" width="28" height="152" rx="5" transform="rotate(${a})"/>`).join('')}<circle r="58"/></g><circle r="24" fill="#ffd23f"/></g>
    <g transform="translate(112 142)"><g fill="#17324d">${[0, 45, 90, 135].map(a => `<rect x="-9" y="-50" width="18" height="100" rx="4" transform="rotate(${a + 22})"/>`).join('')}<circle r="37"/></g><circle r="14" fill="#ffd23f"/></g>
    <path d="M26 200V44h96" stroke="#17324d" stroke-width="11" fill="none"/><path d="M26 82l38-38" stroke="#17324d" stroke-width="7"/><path d="M112 44v26" stroke="#17324d" stroke-width="4"/><path d="M98 70h28v18H98z" fill="#e4572e"/>`),
  lotnictwo: art('#58b8ec', `
    <g fill="#fff"><path d="M222 44h70a13 13 0 0 0-10-25 21 21 0 0 0-39-3 15 15 0 0 0-21 28z"/></g>
    <g transform="rotate(-14 170 104)"><path d="M62 98c40-18 150-22 190-6 18 8 14 20-6 24-50 10-140 8-184-18z" fill="#fff"/><path d="M62 98L40 58h24l34 32z" fill="#d6293e"/><path d="M158 106l-46 58h28l66-54z" fill="#d6293e"/><path d="M168 86l-26-36h20l42 36z" fill="#a91d30"/><path d="M232 90c10 1 18 5 20 11h-22z" fill="#17324d"/><g fill="#58b8ec"><circle cx="208" cy="97" r="5"/><circle cx="190" cy="97" r="5"/><circle cx="172" cy="97" r="5"/><circle cx="154" cy="97" r="5"/><circle cx="136" cy="96" r="5"/></g></g>`),
  kosmos: art('#2b2a6b', `
    <g fill="#fff">${[[30, 30, 2], [78, 66, 3], [130, 24, 2], [40, 128, 3], [286, 32, 3], [300, 150, 2], [108, 158, 2], [160, 96, 2]].map(s => `<circle cx="${s[0]}" cy="${s[1]}" r="${s[2]}"/>`).join('')}</g>
    <circle cx="74" cy="174" r="62" fill="#f28fb0"/><circle cx="54" cy="150" r="12" fill="#d96b93"/><circle cx="98" cy="168" r="8" fill="#d96b93"/>
    <g transform="rotate(28 210 100)"><path d="M210 18c34 28 34 78 20 114h-40c-14-36-14-86 20-114z" fill="#fff"/><path d="M210 18c14 12 22 26 26 40h-52c4-14 12-28 26-40z" fill="#ff5a4e"/><circle cx="210" cy="82" r="13" fill="#58b8ec" stroke="#17324d" stroke-width="5"/><path d="M186 104l-22 38 28-8zM234 104l22 38-28-8z" fill="#ff5a4e"/><path d="M196 136h28l-14 42z" fill="#ffd23f"/></g>`),
  ziemia: art('#7ccf6b', `
    <circle cx="262" cy="46" r="26" fill="#fff3a6"/>
    <path d="M0 128l66-66 48 48 40-36 90 84H0z" fill="#3f9d58"/><path d="M66 62l-22 22 16 6 10-8 14 0z" fill="#fff"/>
    <path d="M0 146q80-26 160 0t160-6v60H0z" fill="#2a7d46"/>
    <g transform="translate(214 104)"><path d="M0 62c-6-40 10-58 44-60 14 0 24 8 34 8-2 14-14 18-26 18-4 12-4 22-2 34H38l-4-18H18l-2 18z" fill="#e88a3a"/><circle cx="60" cy="12" r="3" fill="#17324d"/><path d="M2 34c-16-2-22-14-18-26 6 8 12 10 20 10z" fill="#e88a3a"/></g>`),
  bajki: art('#b58be0', `
    <circle cx="256" cy="46" r="22" fill="#fff3c9"/>
    <path d="M0 160q90-34 180-6t140-6v52H0z" fill="#6b3fa0"/>
    <path d="M86 152V78h22v14h18V64h44v28h18V78h22v74z" fill="#fff"/>
    <path d="M80 80l17-34 17 34zM182 80l17-34 17 34zM118 66l30-46 30 46z" fill="#ff6f91"/>
    <path d="M134 152v-26a14 14 0 0 1 28 0v26z" fill="#6b3fa0"/><circle cx="148" cy="84" r="8" fill="#6b3fa0"/>
    <path d="M148 20V6l18 6z" fill="#ffd23f"/>`),
  wiara: art('#8fd6c9', `
    <g stroke="#fff8d6" stroke-width="12" opacity=".75">${[-60, -40, -20, 0, 20, 40, 60].map(a => `<path d="M160 100V-90" transform="rotate(${a} 160 120)"/>`).join('')}</g>
    <path d="M0 148q80-22 160 0t160 0v52H0z" fill="#2b8a7c"/>
    <path d="M100 170v-54l60-38 60 38v54z" fill="#fff"/><path d="M88 122l72-48 72 48-7 10-65-42-65 42z" fill="#d6563c"/>
    <path d="M160 22v44M144 38h32" stroke="#17324d" stroke-width="8" stroke-linecap="round"/>
    <path d="M144 170v-24a16 16 0 0 1 32 0v24z" fill="#17324d"/><circle cx="160" cy="112" r="9" fill="#ffd23f"/>`),
};

export const HERO = `<svg class="scene" viewBox="0 0 1200 380" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <circle cx="1010" cy="96" r="58" fill="var(--sun)"/>
  <g fill="var(--cloud)"><path d="M70 126h180a32 32 0 0 0-22-60 52 52 0 0 0-98-8 38 38 0 0 0-60 68z"/><path d="M820 196h130a24 24 0 0 0-16-46 40 40 0 0 0-74-6 28 28 0 0 0-40 52z" opacity=".8"/></g>
  <path d="M0 300q160-80 330-30t330-20 280 10 260-40v160H0z" fill="var(--hill1)"/>
  <g transform="translate(-156 22)"><path d="M196 282v-52h14v10h12v-22h30v22h12v-10h14v100h-82z" fill="#fff"/><path d="M190 232l13-26 13 26zM258 232l13-26 13 26zM216 220l21-36 21 36z" fill="#e4572e"/></g>
  <g transform="translate(920 170)"><path d="M0 0c20 18 22 50 14 78h-28C-22 50-20 18 0 0z" fill="#fff"/><path d="M0 0c9 8 14 18 17 28h-34C-14 18-9 8 0 0z" fill="#e4572e"/><circle cy="44" r="7" fill="#17324d"/><path d="M-15 58l-14 28 18-6zM15 58l14 28-18-6z" fill="#e4572e"/></g>
  <g transform="translate(1060 196)"><path d="M0 70V28l26-18 26 18v42z" fill="#fff"/><path d="M-6 32L26 8l32 24-4 6L26 18-2 38z" fill="#17324d"/><path d="M26-16V8M17-7h18" stroke="#17324d" stroke-width="4"/><path d="M19 70V56a7 7 0 0 1 14 0v14z" fill="#e4572e"/></g>
  <path d="M0 336q200-70 420-24t420-14 360 6v96H0z" fill="var(--hill2)"/>
</svg>`;

export const PLANE = `<svg class="plane" viewBox="0 0 190 120" aria-hidden="true">
  <path d="M10 44l-6-30h22l18 28z" fill="#a91d30"/>
  <path d="M8 52c30-14 96-20 134-10 16 4 22 14 20 22-4 14-24 18-50 18C70 82 28 74 8 52z" fill="#d6293e"/>
  <path d="M100 42c4-14 26-14 32 0z" fill="#17324d"/><circle cx="114" cy="26" r="11" fill="#ffcf9c"/><path d="M102 24a12 12 0 0 1 24-1l-8-1v5h-8l-1-4z" fill="#7a3b1e"/>
  <path d="M72 16h78" stroke="#ffd23f" stroke-width="11" stroke-linecap="round"/><path d="M84 18l-6 50M138 18l4 50" stroke="#17324d" stroke-width="4"/>
  <path d="M62 72h84" stroke="#ffd23f" stroke-width="12" stroke-linecap="round"/>
  <path d="M96 80l-6 20M124 80l6 20" stroke="#17324d" stroke-width="5"/><circle cx="110" cy="102" r="12" fill="#17324d"/><circle cx="110" cy="102" r="4" fill="#fff"/>
  <circle cx="166" cy="60" r="7" fill="#17324d"/><ellipse class="prop" cx="172" cy="60" rx="4" ry="34" fill="#17324d" opacity=".55"/>
</svg>`;

const i = d => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ICON = {
  back: i('<path d="M15 5l-7 7 7 7"/>'),
  search: i('<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>'),
  heart: i('<path d="M12 20C5 15 3 11.500 3.500 8.500 4.200 5 9 4 12 8c3-4 7.800-3 8.500.5C21 11.500 19 15 12 20z"/>'),
  lock: i('<rect x="5" y="11" width="14" height="9" rx="2.500"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>'),
  check: i('<path d="M5 13l4.500 4.500L19 7"/>'),
  play: '<svg class="ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.500v15a1 1 0 0 0 1.500.9l12-7.500a1 1 0 0 0 0-1.800l-12-7.500A1 1 0 0 0 7 4.500z"/></svg>',
};
